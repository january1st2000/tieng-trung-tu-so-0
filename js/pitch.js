/* Đo cao độ giọng nói ngay trên máy: không mạng, không lưu gì. Chỉ nhận dãy mẫu âm thanh và trả về số, nên kiểm thử được bằng Node.
 * Phần nhận xét bằng lời nằm ở speech.js. Cách đo và ngưỡng: docs/giai-doan-3-2/PHUONG_PHAP.md */
{
  const TT = (globalThis.TT = globalThis.TT || {});
  const LOW = 65, HIGH = 520, RATE = 8000, HOP = 0.01, WIN = 0.032; // Hz, Hz, mẫu mỗi giây, giây, giây
  const db = x => 20 * Math.log10(Math.max(x, 1e-7)), mid = xs => { const a = [...xs].sort((x, y) => x - y); return a.length ? a[a.length >> 1] : 0; };
  const at = (sorted, q) => sorted[Math.min(sorted.length - 1, Math.max(0, Math.floor(q * sorted.length)))] ?? 0;

  // Hạ tốc độ lấy mẫu về 8 kHz, có lọc trước để tiếng xì của s, sh không gập xuống dải giọng.
  const down = (x, sr) => {
    if (sr <= RATE) return { x, sr };
    const step = sr / RATE, half = Math.ceil(step * 4), n = Math.floor(x.length / step), out = new Float32Array(n), w = new Float32Array(2 * half + 1), fc = 0.45 / step;
    let sum = 0; for (let i = -half; i <= half; i++) { const s = i ? Math.sin(2 * Math.PI * fc * i) / (Math.PI * i) : 2 * fc; sum += w[i + half] = s * (0.5 + 0.5 * Math.cos((Math.PI * i) / (half + 1))); }
    for (let k = 0; k < n; k++) { const c = Math.round(k * step); let s = 0; for (let i = Math.max(-half, -c); i <= half && c + i < x.length; i++) s += x[c + i] * w[i + half]; out[k] = s / sum; }
    return { x: out, sr: RATE };
  };

  /* Cao độ từng 10 ms. Mỗi khung lấy vài ứng viên theo hàm hiệu chuẩn hóa (YIN), rồi chọn đường đi ít nhảy nhất qua cả đoạn (Viterbi) để tránh nhảy quãng tám.
   * Trả về { hop, f: Hz (0 là không có tiếng thanh), r: độ to, c: độ lệch chu kỳ (0 là đều hẳn, 1 là ồn) } */
  TT.trackPitch = (samples, rate) => {
    const { x, sr } = down(samples, rate), hop = Math.round(HOP * sr), win = Math.round(WIN * sr), min = Math.floor(sr / HIGH), max = Math.ceil(sr / LOW), n = Math.max(0, Math.floor((x.length - win - max) / hop) + 1);
    const cand = [], r = new Float32Array(n), d = new Float32Array(max + 2);
    for (let k = 0; k < n; k++) {
      const o = k * hop; let mean = 0, e = 0; for (let i = 0; i < win; i++) mean += x[o + i]; mean /= win; for (let i = 0; i < win; i++) e += (x[o + i] - mean) ** 2; r[k] = Math.sqrt(e / win);
      const cs = []; if (r[k] > 1e-4) {
        let run = 0; d[0] = 1;
        for (let t = 1; t <= max; t++) { let s = 0; for (let i = 0; i < win; i++) { const v = x[o + i] - x[o + i + t]; s += v * v; } run += s; d[t] = run ? (s * t) / run : 1; }
        for (let t = Math.max(2, min); t < max; t++) if (d[t] < 0.75 && d[t] <= d[t - 1] && d[t] < d[t + 1]) { const a = d[t - 1], b = d[t], c = d[t + 1], q = a - 2 * b + c; cs.push([sr / (t + (q ? (0.5 * (a - c)) / q : 0)), b]); }
      }
      cand.push(cs.sort((a, b) => a[1] - b[1]).slice(0, 5));
    }
    // cost: độ lệch chu kỳ + ưu tiên nhẹ chu kỳ ngắn hơn; 0,48 là giá của “không có tiếng thanh”. Giọng rè ở cuối thanh 3, thanh 4 lệch khá nhiều nên phải nới; tiếng ồn thì gauge loại theo độ tin.
    let prev = [[0, 0]]; const back = [];
    for (let k = 0; k < n; k++) {
      const now = [[0, 0.48], ...cand[k].map(([f, c]) => [f, c + 0.06 * Math.log2(HIGH / f), c])], ptr = [];
      const next = now.map(([f, c]) => { let best = Infinity, w = 0; prev.forEach(([g, p], j) => { const v = p + (f && g ? 1.6 * Math.abs(Math.log2(f / g)) : f || g ? 0.12 : 0); if (v < best) { best = v; w = j; } }); ptr.push(w); return [f, best + c]; });
      back.push([now, ptr]); prev = next;
    }
    const f = new Float32Array(n), c = new Float32Array(n).fill(1); let j = 0; prev.forEach((p, i) => { if (p[1] < prev[j][1]) j = i; });
    for (let k = n - 1; k >= 0; k--) { f[k] = back[k][0][j][0]; c[k] = back[k][0][j][2] ?? 1; j = back[k][1][j]; }
    return { hop: HOP, f, r, c };
  };

  /* Bản ghi có đủ tín hiệu để nhận xét không. why: 'im' im lặng, 'nho' quá nhỏ, 'nhieu' ồn, 'khong-giong' không giống tiếng người, 'ngan' quá ngắn, 'vo' tiếng bị vỡ.
   * runs: các đoạn có thanh, mỗi đoạn [khung đầu, khung cuối]. */
  TT.gauge = (samples, tr) => {
    const { f, r, c } = tr, n = r.length; if (!n) return { ok: false, why: 'ngan', runs: [] };
    let clip = 0; for (let i = 0; i < samples.length; i++) if (Math.abs(samples[i]) > 0.985) clip++;
    const s = [...r].sort((a, b) => a - b), floor = at(s, 0.1), top = at(s, 0.98), snr = db(top) - db(floor);
    if (db(top) < -58) return { ok: false, why: 'im', runs: [], snr };
    const gate = Math.max(top * 0.063, Math.min(floor * 2, top * 0.35)), on = i => f[i] > 0 && r[i] >= gate, runs = [], sure = (a, b) => { let s = 0, good = 0; for (let i = a; i <= b; i++) { s += c[i]; if (c[i] < 0.25) good++; } return s / (b - a + 1) < 0.42 && good >= 3; }; // 0,063 là thấp hơn chỗ to nhất 24 dB
    for (let i = 0; i < n; i++) if (on(i)) { const a = i; while (i + 1 < n && on(i + 1)) i++; if (i - a >= 3 && sure(a, i)) runs.push([a, i]); }
    const voiced = runs.reduce((x, [a, b]) => x + b - a + 1, 0), info = { runs, snr, voiced: voiced * HOP, floor, top, gate };
    if (voiced * HOP < 0.08) return { ok: false, why: db(top) < -46 ? 'nho' : 'nhieu', ...info };
    // Còi, tiếng máy: cao độ đứng yên tuyệt đối, giọng người không làm được.
    const st = runs.flatMap(([a, b]) => Array.from({ length: b - a - 3 }, (_, i) => Math.abs(12 * Math.log2(f[a + i + 2] / f[a + i + 1])))); if (st.length && mid(st) < 0.004) return { ok: false, why: 'khong-giong', ...info };
    if (db(top) < -46) return { ok: false, why: 'nho', ...info };
    if (snr < 9 && n * HOP > voiced * HOP + 0.15) return { ok: false, why: 'nhieu', ...info };
    if (clip / samples.length > 0.02) return { ok: false, why: 'vo', ...info };
    return { ok: true, why: '', ...info };
  };

  /* ---------- Hình của một tiếng ---------- */
  const st = (TT.semitone = (a, b) => 12 * Math.log2(a / b)), N = 11, size = runs => runs.reduce((x, [a, b]) => x + b - a + 1, 0); // N: số điểm của một đường
  /* Lấy phần có thanh trong khoảng khung [from, to], bỏ hai mép rất nhỏ tiếng, kéo về 11 điểm, tính bằng nửa cung so với trung bình của chính tiếng đó.
   * Nhờ vậy giọng nam hay nữ, cao hay thấp đều so được. ref: cao độ trung bình (Hz). up: từ chỗ thấp nhất đi lên bao nhiêu; dn: trước đó đi xuống bao nhiêu. */
  TT.contour = (tr, runs, from = 0, to = Infinity) => {
    let rs = runs.map(([a, b]) => ({ a: Math.max(a, from), b: Math.min(b, to), k: 0 })).filter(r => r.b - r.a >= 2); if (!rs.length) return null;
    // Nối các đoạn đứt quanh đoạn dài nhất. Lệch đúng một quãng tám là máy đo nhầm thì kéo về; lệch quá nhiều mà không phải quãng tám thì bỏ.
    const big = rs.reduce((x, y) => (y.b - y.a > x.b - x.a ? y : x)), keep = [big], glue = (list, edge, near) => { let last = big; for (const r of list) { const gap = st(tr.f[r[near]], tr.f[last[edge]]) - last.k, o = Math.round(gap / 12) * 12; if (Math.abs(gap) > 7 && (!o || Math.abs(gap - o) > 3)) return; r.k = o && Math.abs(gap) > 7 ? -o : 0; keep.push(r); last = r; } };
    const at_ = rs.indexOf(big); glue(rs.slice(0, at_).reverse(), 'a', 'b'); glue(rs.slice(at_ + 1), 'b', 'a'); rs = keep.sort((x, y) => x.a - y.a);
    let ps = rs.flatMap(r => Array.from({ length: r.b - r.a + 1 }, (_, i) => [r.a + i, Math.log2(tr.f[r.a + i]) + r.k / 12, tr.r[r.a + i]])), loud = Math.max(...ps.map(p => p[2])) * 0.18, x = 0, y = ps.length;
    while (y - x > 6 && ps[x][2] < loud) x++; while (y - x > 6 && ps[y - 1][2] < loud) y--;
    ps = ps.slice(x, y); if (ps.length < 6) return null;
    const cut = Math.floor(ps.length * 0.05), p = ps.slice(cut, ps.length - cut), t0 = p[0][0], t1 = p.at(-1)[0], ys = [];
    for (let i = 0, k = 0; i < N; i++) { const t = t0 + ((t1 - t0) * i) / (N - 1); while (k < p.length - 1 && p[k + 1][0] < t) k++; const [x0, y0] = p[k], [x1, y1] = p[Math.min(k + 1, p.length - 1)]; ys.push(x1 > x0 ? y0 + ((y1 - y0) * (t - x0)) / (x1 - x0) : y0); }
    const m = ys.reduce((a, b) => a + b, 0) / N, c = ys.map(v => 12 * (v - m)), low = Math.min(...c), i = c.indexOf(low), top = Math.max(...c.slice(0, i + 1)), j = c.indexOf(top), dur = (t1 - t0 + 1) * tr.hop;
    // body: độ lệch khi bỏ hai điểm đầu, vì phụ âm m, n, l, r kéo giọng thấp xuống lúc mới bật tiếng. rate: tốc độ rơi, nửa cung mỗi giây.
    const body = c.slice(2);
    return { c, ref: 2 ** m, dur, voiced: ps.length * tr.hop, start: t0, end: t1, range: Math.max(...c) - low, body: Math.max(...body) - Math.min(...body), low: i, up: Math.max(...c.slice(i)) - low, late: c[N - 1] - Math.min(...c.slice(3, 8)), dn: top - low, rate: i > j ? (top - low) / (((i - j) / (N - 1)) * dur) : 0 };
  };
  /* Các cụm tiếng. Hai đoạn thuộc một cụm nếu cách nhau dưới 0,2 giây, hoặc tới 0,4 giây mà ở giữa vẫn còn tiếng rè (thanh 3 hay vỡ giọng ở đáy). Đọc một tiếng hai lần thì ra hai cụm gần bằng nhau. */
  TT.bursts = (tr, runs, gate) => {
    const out = []; for (const r of runs) { const g = out.at(-1), a = g?.at(-1)[1], gap = r[0] - a; let noise = 0; if (g) for (let i = a + 1; i < r[0]; i++) if (tr.r[i] >= gate) noise++; if (g && (gap <= 20 || (gap <= 40 && noise / gap > 0.6))) g.push(r); else out.push([r]); }
    return out.map(g => ({ runs: g, size: size(g) })).sort((x, y) => y.size - x.size);
  };

  /* Đường này giống thanh nào. Trả về { tone: 1..4 hoặc 0 nếu lưng chừng, shape }.
   * voice: cao độ thường của người nói (Hz) nếu đã biết, dùng để nhận ra thanh 3 chỉ xuống thấp mà không lên. Giữa các ngưỡng có khoảng trống cố ý: rơi vào đó thì không kết luận. */
  TT.toneOf = (s, voice) => {
    const { range, body, up, dn, low, rate, late, voiced } = s, h = voice ? st(s.ref, voice) : null, deep = h !== null && h < -4;
    const tilt = s.c[N - 1] - s.c[2];
    if (body < 1.5 && range < 3.5 && Math.abs(tilt) < 1.1) return deep || voiced < 0.16 ? { tone: 0, shape: deep ? 'thap' : 'lo-mo' } : { tone: 1, shape: 'ngang' };
    if (dn >= 5 && up < dn * 0.35 && rate >= 18 && !deep) return { tone: 4, shape: 'xuong' };
    if (up >= 2.6 && late >= 2.2 && low <= 5 && dn < Math.min(2.8, up * 0.55)) return deep ? { tone: 3, shape: 'gay' } : dn < 1.8 || h !== null ? { tone: 2, shape: 'len' } : { tone: 0, shape: 'vong' }; // thanh 2 thường võng nhẹ rồi mới lên. Thanh 3 cũng vậy nhưng thấp hơn hẳn, chưa biết giọng thì chưa phân biệt được
    if (dn >= 1.8 && up >= 1.8 && low >= 2 && low <= 9) return { tone: 3, shape: 'gay' };
    if (up >= 2.6 && late >= 2.2 && dn < 1.8 && low <= 6) return { tone: 2, shape: 'len' };
    if (dn >= 2.6 && up < 1.8 && low >= 5) return deep ? { tone: 3, shape: 'thap' } : rate >= 16 ? { tone: 4, shape: 'xuong' } : { tone: 0, shape: 'xuong-cham' };
    return { tone: 0, shape: body < 2.6 ? (s.c[N - 1] > s.c[2] ? 'len-nhe' : 'xuong-nhe') : 'lo-mo' };
  };

  /* ---------- So hai cách đọc cùng một câu ---------- */
  // Màu âm từng 10 ms: 14 dải tần 150–3800 Hz, bỏ độ to chung, để biết đang đọc tới âm nào.
  const FFT = 256, BANDS = 14;
  const edges = Array.from({ length: BANDS + 2 }, (_, i) => { const m = x => 2595 * Math.log10(1 + x / 700), a = m(150), b = m(3800); return Math.round(((700 * (10 ** ((a + ((b - a) * i) / (BANDS + 1)) / 2595) - 1)) / RATE) * FFT); });
  const fft = (re, im) => { const n = re.length; for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; } } for (let len = 2; len <= n; len <<= 1) { const w = (-2 * Math.PI) / len; for (let i = 0; i < n; i += len) for (let k = 0; k < len / 2; k++) { const c = Math.cos(w * k), s = Math.sin(w * k), a = i + k, b = a + len / 2, x = re[b] * c - im[b] * s, y = re[b] * s + im[b] * c; re[b] = re[a] - x; im[b] = im[a] - y; re[a] += x; im[a] += y; } } };
  const color = (samples, rate, n) => {
    const { x, sr } = down(samples, rate), hop = Math.round(HOP * sr), out = [];
    for (let k = 0; k < n; k++) {
      const re = new Float64Array(FFT), im = new Float64Array(FFT); for (let i = 0; i < FFT; i++) { const v = (x[k * hop + i] || 0) - 0.95 * (x[k * hop + i - 1] || 0); re[i] = v * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (FFT - 1))); } fft(re, im);
      out.push(Array.from({ length: BANDS }, (_, b) => { let s = 1e-9; for (let j = edges[b]; j <= Math.max(edges[b + 2], edges[b] + 1); j++) s += re[j] ** 2 + im[j] ** 2; return Math.log(s); }));
    }
    const top = Math.max(...out.map(v => Math.max(...v)), -20); for (const v of out) for (let b = 0; b < BANDS; b++) v[b] = Math.max(v[b], top - 9); // chỗ im thì phẳng
    // Bỏ màu riêng của từng giọng và từng micro: trừ trung bình cả câu.
    const mean = Array.from({ length: BANDS }, (_, b) => out.reduce((s, v) => s + v[b], 0) / n), dev = Math.sqrt(out.reduce((s, v) => s + v.reduce((q, y, b) => q + (y - mean[b]) ** 2, 0), 0) / (n * BANDS)) || 1;
    return out.map(v => v.map((y, b) => (y - mean[b]) / dev));
  };
  /* Dóng bản ghi (u) theo bản mẫu (m): khung thứ i của mẫu ứng với khung nào của người đọc.
   * cost: độ khác trung bình trên đường dóng. Câu khác nội dung thì cao hẳn, lúc đó không nhận xét từng tiếng. */
  TT.align = (m, u) => {
    const A = color(m.x, m.rate, m.n), B = color(u.x, u.rate, u.n), I = A.length, J = B.length, D = new Float32Array(I * J).fill(Infinity), P = new Uint8Array(I * J);
    const dist = (a, b) => { let s = 0; for (let i = 0; i < BANDS; i++) s += (a[i] - b[i]) ** 2; return Math.sqrt(s / BANDS); };
    for (let i = 0; i < I; i++) for (let j = 0; j < J; j++) {
      const d = dist(A[i], B[j]); if (!i && !j) { D[0] = d; continue; }
      const a = i && j ? D[(i - 1) * J + j - 1] + d : Infinity, b = i ? D[(i - 1) * J + j] + d * 1.15 : Infinity, c = j ? D[i * J + j - 1] + d * 1.15 : Infinity, best = Math.min(a, b, c); D[i * J + j] = best; P[i * J + j] = best === a ? 0 : best === b ? 1 : 2;
    }
    const lo = new Int32Array(I).fill(J), hi = new Int32Array(I); let i = I - 1, j = J - 1, len = 0; const cost = D[I * J - 1];
    for (;;) { lo[i] = Math.min(lo[i], j); hi[i] = Math.max(hi[i], j); len++; if (!i && !j) break; const p = P[i * J + j]; if (p !== 2) i--; if (p !== 1) j--; }
    return { cost: cost / len, at: Array.from(lo, (l, k) => (l + hi[k]) / 2) };
  };
}

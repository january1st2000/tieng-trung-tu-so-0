/* Nhận xét phát âm: từ số đo của pitch.js ra lời khuyên tiếng Việt. Không đụng tới micro, màn hình hay kho dữ liệu.
 * Mọi nhận xét chỉ là gợi ý. Không đủ bằng chứng thì trả về “chưa đủ tín hiệu” hoặc “chưa chắc”, không bao giờ trả về “sai”.
 * Cách làm, số đo và giới hạn: docs/giai-doan-3-2/PHUONG_PHAP.md */
{
  const TT = (globalThis.TT = globalThis.TT || {});
  const HAN = /[\u4e00-\u9fff]/g;

  /* ---------- Thanh khi nói ---------- */
  /* Tách câu thành từng tiếng, kèm thanh viết (t, 0 là thanh nhẹ) và các thanh được chấp nhận khi nói liền (ok).
   * why: '33' hai thanh 3 liền nhau, 'bu' 不 đổi thanh, 'yi' 一 đổi thanh, 'nhe' thanh nhẹ, 'thap' thanh 3 đứng trước tiếng khác thì chỉ xuống thấp, không lên lại.
   * Trả về null nếu chữ và pinyin không khớp số tiếng. */
  TT.syllables = (zh, py) => {
    const ws = zh.split(' '), ps = py.split(' '), out = []; if (ws.length !== ps.length) return null;
    for (const [i, w] of ws.entries()) {
      const hs = w.match(HAN) || [], ys = TT.readPinyin(ps[i]) || []; if (!hs.length) continue;
      if (hs.length === ys.length + 1 && hs.at(-1) === '儿') hs.splice(-2, 2, hs.at(-2) + '儿'); // 哪儿 là một tiếng
      if (hs.length !== ys.length) return null;
      hs.forEach((h, k) => out.push({ zh: h, py: ys[k].s, t: ys[k].t, stop: k === hs.length - 1 && /[，。！？、,.!?…：；]$/.test(w) }));
    }
    out.forEach((x, i) => {
      const next = x.stop ? null : out[i + 1]; x.ok = [x.t]; x.why = '';
      if (!x.t) x.why = 'nhe';
      else if (x.zh === '不') { if (next?.t === 4) x.ok = [2]; if (x.ok[0] === 2) x.why = 'bu'; }
      else if (x.zh === '一') { if (x.t !== 1) x.why = 'yi'; }
      else if (x.t === 3 && next?.t === 3) { x.ok = next && !next.stop && out[i + 2]?.t === 3 ? [2, 3] : [2]; x.why = '33'; } // chuỗi ba thanh 3 trở lên có nhiều cách ngắt
      else if (x.t === 3 && next) x.why = 'thap';
    });
    return out;
  };
  const NOTE = {
    33: x => `${x.zh} viết thanh 3, nhưng đứng trước một thanh 3 khác nên nói thành thanh 2, đi lên.`,
    bu: () => '不 đứng trước thanh 4 nên đọc bú, thanh 2, đi lên.',
    yi: x => (x.t === 2 ? '一 đứng trước thanh 4 nên đọc yí, thanh 2, đi lên.' : '一 đứng trước thanh 1, 2, 3 nên đọc yì, thanh 4, đi xuống.'),
    nhe: x => `${x.zh} là thanh nhẹ: đọc ngắn và khẽ. Trang không so cao độ của tiếng này.`,
    thap: x => `${x.zh} là thanh 3 đứng trước tiếng khác: chỉ cần xuống thấp, không cần lên lại.`,
  };
  TT.toneNotes = ss => ss.filter(x => x.why && x.why !== 'thap').map(x => ({ zh: x.zh, why: x.why, text: NOTE[x.why](x) })).filter((n, i, a) => a.findIndex(m => m.text === n.text) === i);

  /* ---------- Chưa đủ tín hiệu ---------- */
  TT.NO_SIGNAL = {
    im: 'Trang không nghe thấy tiếng nào. Kiểm tra micro có đang bị tắt không, rồi ghi lại.',
    nho: 'Tiếng nhỏ quá. Đưa micro gần miệng hơn, cách khoảng một gang tay, rồi ghi lại.',
    nhieu: 'Xung quanh ồn hoặc chưa rõ tiếng bạn. Thử chỗ yên hơn, nói to hơn một chút.',
    'khong-giong': 'Trang chỉ nghe thấy tiếng máy đều đều, chưa nghe thấy giọng bạn. Thử ghi lại.',
    ngan: 'Bản ghi ngắn quá. Bấm ghi, đọc trọn rồi mới bấm dừng.',
    vo: 'Tiếng to quá nên bị vỡ. Để micro xa ra một chút rồi ghi lại.',
    lap: 'Trang nghe thấy nhiều hơn một tiếng. Mỗi lần ghi chỉ đọc một tiếng thôi nhé.',
    khac: 'Bản ghi chưa khớp với câu mẫu, có thể do đọc thiếu, thừa chữ hoặc ngắt quãng. Nghe lại mẫu rồi đọc trọn câu.',
    may: 'Trình duyệt này chưa phân tích được bản ghi. Bạn vẫn nghe lại và tự so với mẫu được.',
  };

  /* ---------- Một âm tiết ---------- */
  const WANT = { 1: 'cao và ngang, giữ đều từ đầu tới cuối', 2: 'đi lên, như đang hỏi lại “Hả?”', 3: 'xuống thật thấp rồi nhích lên', 4: 'rơi nhanh từ cao xuống, dứt khoát như ra lệnh' };
  TT.TONE_WANT = WANT;
  const SEEN = { ngang: 'gần như đi ngang', len: 'đi lên', gay: 'xuống rồi lại lên', xuong: 'đi xuống', 'xuong-cham': 'xuống chậm', thap: 'nằm ở chỗ thấp', 'len-nhe': 'nhích lên một chút', 'xuong-nhe': 'nhích xuống một chút', vong: 'võng xuống một chút rồi lên' };
  const HELP = {
    '1>2': 'Đừng để giọng nhích lên ở cuối. Giữ đều như đang ngân một nốt “a…”.',
    '1>3': 'Vào giọng cao ngay từ đầu, cao hơn thanh ngang tiếng Việt một chút, rồi giữ nguyên.',
    '1>4': 'Đừng để giọng rơi xuống. Giữ cao và đều tới hết tiếng.',
    '2>1': 'Bắt đầu ở mức vừa rồi kéo giọng lên, gần giống dấu sắc nhưng kéo dài hơn.',
    '2>3': 'Đừng xuống trước khi lên. Đi thẳng từ mức vừa lên cao.',
    '2>4': 'Bạn đang đi xuống, thanh 2 thì ngược lại. Thử hỏi “Hả?” rồi đọc lại với đúng hơi đó.',
    '3>1': 'Hạ giọng xuống thấp hẳn, thấp như dấu huyền, giữ ở đáy một chút rồi mới nhích lên.',
    '3>2': 'Đừng lên ngay. Hạ xuống đáy trước, ở đó một chút, rồi mới nhích lên, gần giống dấu hỏi.',
    '3>4': 'Đừng dừng ở chỗ rơi. Xuống chậm hơn, giữ ở đáy rồi nhích lên, gần giống dấu hỏi.',
    '4>1': 'Bắt đầu cao rồi thả giọng rơi hẳn xuống, dứt khoát như nói “Không!”.',
    '4>2': 'Bạn đang đi lên, thanh 4 thì ngược lại. Bắt đầu thật cao rồi thả rơi xuống.',
    '4>3': 'Rơi thẳng một mạch rồi dừng, đừng kéo lên lại ở cuối.',
  };
  /* x: { samples, rate }. want: thanh cần đọc, 1..4. voice: cao độ thường của người nói nếu đã biết.
   * state: 'chua-du' chưa đủ tín hiệu (why nói vì sao) | 'gan' gần với mẫu | 'chinh' cần điều chỉnh | 'chua-chac' đo được nhưng lưng chừng. */
  TT.checkTone = (x, want, voice) => {
    const tr = TT.trackPitch(x.samples, x.rate), g = TT.gauge(x.samples, tr); if (!g.ok) return { state: 'chua-du', why: g.why, text: TT.NO_SIGNAL[g.why] };
    const bs = TT.bursts(tr, g.runs, g.gate), s = TT.contour(tr, bs[0].runs); if (!s) return { state: 'chua-du', why: 'ngan', text: TT.NO_SIGNAL.ngan };
    if ((bs[1] && bs[1].size >= 12 && bs[1].size > bs[0].size * 0.6) || s.dur > 1.6) return { state: 'chua-du', why: 'lap', text: TT.NO_SIGNAL.lap };
    const seen = TT.toneOf(s, voice), out = { curve: s.c, ref: s.ref, seen: seen.tone, shape: seen.shape }, look = SEEN[seen.shape];
    if (seen.tone === want) return { ...out, state: 'gan', text: `Giọng bạn ${look}, gần với mẫu thanh ${want}.` };
    // Chưa biết giọng người đọc cao hay thấp thì chưa tách được thanh 3 chỉ xuống thấp với thanh 4.
    if (want === 3 && seen.tone === 4 && !voice) return { ...out, state: 'chua-chac', text: 'Giọng bạn đi xuống, đúng nửa đầu của thanh 3. Trang chưa thấy đoạn nhích lên ở cuối. Xuống thấp hẳn, giữ một chút rồi lên nhẹ.' };
    if (!seen.tone) return { ...out, state: 'chua-chac', text: `${look ? `Giọng bạn ${look}. ` : ''}Trang chưa chắc đây là thanh nào. Thanh ${want} cần ${WANT[want]}. Nghe lại mẫu rồi thử đọc rõ hơn.` };
    return { ...out, state: 'chinh', text: `Giọng bạn ${look}, nghe giống thanh ${seen.tone} hơn. ${HELP[`${want}>${seen.tone}`]}` };
  };
  // Đường mẫu để vẽ, là trung vị đo từ giọng người thật trong kho Audio-CMN, xem tài liệu.
  TT.TONE_CURVE = { 1: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], 2: [-1.8, -2.1, -1.8, -1.7, -1.5, -1.1, -0.3, 0.8, 1.9, 3.2, 4.8], 3: [2.3, 1.5, 0.4, -0.8, -1.6, -1.9, -1.9, -1.3, -0.3, 1.2, 3.2], 4: [2.9, 2.9, 2.8, 2.4, 1.7, 0.7, -0.6, -2, -3.2, -4, -4.4] };

  /* ---------- Từ và câu ---------- */
  const prep = x => { const tr = TT.trackPitch(x.samples, x.rate), g = TT.gauge(x.samples, tr); return { x: x.samples, rate: x.rate, n: tr.f.length, tr, g }; };
  // Cắt khoảng lặng hai đầu để dóng cho đúng.
  const crop = p => {
    const { gate, floor } = p.g, on = [...p.tr.r].map((r, i) => (r >= Math.max(gate * 0.5, floor * 1.8) ? i : -1)).filter(i => i >= 0), a = Math.max(0, on[0] - 5), b = Math.min(p.n - 1, on.at(-1) + 5), k = p.x.length / p.n;
    return { ...p, from: a, x: p.x.subarray(Math.floor(a * k), Math.ceil((b + 1) * k)), n: b - a + 1 };
  };
  const mid = xs => { const a = [...xs].sort((x, y) => x - y); return a[a.length >> 1]; };
  const tilt = c => (c.c[8] + c.c[9]) / 2 - (c.c[1] + c.c[2]) / 2;
  /* So một tiếng của người đọc (b) với chính tiếng đó trong mẫu (a). Chỉ kết luận khi mẫu thể hiện rõ thanh, và người đọc vừa lệch xa mẫu vừa đi khác hướng của thanh đó.
   * Người bản ngữ nói liền cũng hay lướt thanh 4 thành ngang và không xuống hẳn ở thanh 3, nên hai kiểu lệch ấy không bị nhắc.
   * ra, rb: cao độ giữa của mẫu và của người đọc trong cả câu, để so chỗ bắt đầu cao hay thấp mà không phụ thuộc giọng nam nữ. Ngưỡng đặt từ phép đo trong tài liệu. */
  const compare = (ok, a, b, ra, rb) => {
    if (ok.length > 1 || a.voiced < 0.07 || b.voiced < 0.07) return '';
    const t = ok[0], x = tilt(a), y = tilt(b), h = (c, r, k) => c.c[k] + TT.semitone(c.ref, r), turn = y - x, from = h(b, rb, 1) - h(a, ra, 1), high = TT.semitone(b.ref, rb) - TT.semitone(a.ref, ra);
    if (t === 1) return Math.abs(x) > 2.5 ? '' : turn < -4.5 && y < -3 ? '1>4' : from < -5.5 && y > 2 ? '1>2' : Math.abs(turn) < 3 && Math.abs(high) < 4 ? 'gan' : '';
    if (t === 2) return x < 1.5 ? '' : turn < -5 && y < -2 ? '2>4' : from > 6 && y < 1.5 ? '2>1' : y > 1 && Math.abs(from) < 4.5 ? 'gan' : '';
    if (t === 4) return x > -3 ? '' : from < -5.5 && y > 1.5 ? '4>2' : y < -2 && Math.abs(from) < 5 ? 'gan' : '';
    if (t === 3) return TT.semitone(a.ref, ra) > -2 ? '' : high > 6 && y > 2 ? '3>2' : high < 3.5 ? 'gan' : '';
    return '';
  };
  /* Đường giọng của một tiếng trong câu. Mốc giữa hai tiếng có thể lệch vài phần trăm giây, nên mẩu giọng của tiếng bên cạnh lấn vào thì bỏ:
   * đoạn liền nằm vắt qua mép mà phần lớn ở bên ngoài thì thuộc về tiếng kia, miễn là bên trong còn một đoạn dài hơn. */
  const cut = (p, x, y) => {
    const rs = p.g.runs.filter(([a, b]) => b >= x && a <= y), spill = (n, [a, b], rest) => n < (b - a + 1) / 2 && rest.some(([c, d]) => Math.min(d, y) - Math.max(c, x) + 1 > n), f = rs[0], l = rs.at(-1);
    if (rs.length > 1 && f[0] < x && spill(f[1] - x + 1, f, rs.slice(1))) x = rs[1][0];
    if (rs.length > 1 && l[1] > y && l[0] > x && spill(y - l[0] + 1, l, rs.slice(0, -1))) y = rs.at(-2)[1];
    return TT.contour(p.tr, p.g.runs, x, y);
  };
  const TIP = { '1>4': ['đang rơi xuống', 'giữ cao và ngang'], '1>2': ['vào thấp rồi mới lên', 'vào cao ngay và giữ ngang'], '2>4': ['đang đi xuống', 'kéo giọng đi lên'], '2>1': ['vào cao quá nên không còn chỗ để lên', 'bắt đầu thấp hơn rồi kéo lên'], '4>2': ['vào thấp rồi đi lên', 'vào thật cao rồi thả rơi xuống'], '3>2': ['đang ở cao và đi lên', 'hạ giọng xuống thấp'] };
  /* u, m: { samples, rate } của người đọc và của mẫu. marks: giây bắt đầu từng tiếng trong mẫu. ss: TT.syllables.
   * Trả về thêm: lines hai đường cao độ đã dóng để vẽ, each kết quả từng tiếng, seen số tiếng đủ bằng chứng. */
  TT.checkSpeech = (u, m, ss, marks) => {
    const U = prep(u); if (!U.g.ok) return { state: 'chua-du', why: U.g.why, text: TT.NO_SIGNAL[U.g.why] };
    const M = prep(m); if (!M.g.ok) return { state: 'chua-du', why: 'may', text: TT.NO_SIGNAL.may };
    const a = crop(M), b = crop(U); if (b.n < a.n * 0.35) return { state: 'chua-du', why: 'ngan', text: TT.NO_SIGNAL.ngan }; if (b.n > a.n * 3.5) return { state: 'chua-du', why: 'khac', text: TT.NO_SIGNAL.khac };
    /* Từ ngắn ít âm để dóng nên hai người đọc cùng một từ cũng khác nhau hơn, mức chấp nhận phải rộng hơn. */ const al = TT.align(a, b); if (al.cost > (ss.length < 4 ? 0.66 : 0.6)) return { state: 'chua-du', why: 'khac', cost: al.cost, text: TT.NO_SIGNAL.khac };
    const pitch = p => 2 ** mid(p.g.runs.flatMap(([x, y]) => [...p.tr.f.slice(x, y + 1)].map(Math.log2))), ra = pitch(M), rb = pitch(U), to = i => { const k = Math.round(i) - a.from; return k < 0 ? b.from : Math.round(b.from + al.at[Math.min(k, al.at.length - 1)]); };
    const each = !marks || marks.length !== ss.length ? [] : ss.map((s, i) => {
      if (!s.t || marks[i] === null) return { ...s, r: '' };
      const x = Math.round((marks[i] - 0.02) * 100), end = s.stop || i + 1 === ss.length ? x + 45 : (marks[i + 1] ?? marks[i] + 0.3) * 100 - 2, y = Math.round(Math.min(end, x + 45)), ca = cut(M, x, y), cb = cut(U, to(x), to(y));
      const r = ca && cb ? compare(s.ok, ca, cb, ra, rb) : '', next = s.stop ? null : ss[i + 1];
      return { ...s, r: next && !next.t && /[12]>4/.test(r) ? '' : r }; // tiếng đứng trước thanh nhẹ bị kéo xuống theo, không phải lỗi
    });
    const bad = each.filter(e => TIP[e.r]), good = each.filter(e => e.r === 'gan'), seen = bad.length + good.length, rate = b.n / a.n;
    const line = (p, r, at) => Array.from({ length: a.n }, (_, i) => { const k = at(i); return p.g.runs.some(([x, y]) => k >= x && k <= y) ? TT.semitone(p.tr.f[k], r) : null; });
    const out = { cost: al.cost, each, seen, ref: rb, rate, lines: [line(M, ra, i => i + a.from), line(U, rb, i => to(i + a.from))] };
    const pace = rate > 1.8 ? ' Bạn đọc chậm hơn mẫu nhiều, khi quen rồi thử nối các tiếng liền hơn.' : '';
    // Lệch ở quá nhiều tiếng thường là do dóng nhầm hay ồn, không đủ chắc để chỉ ra từng tiếng.
    if (bad.length > Math.max(2, seen * 0.5)) return { ...out, state: 'chua-chac', text: `Đường giọng của bạn khác mẫu ở nhiều chỗ nên trang chưa chỉ ra được từng tiếng. Nghe lại từng cụm ngắn rồi đọc chậm hơn.` };
    if (bad.length) return { ...out, state: 'chinh', tips: bad.slice(0, 2).map(e => ({ zh: e.zh, text: `${e.zh}: giọng bạn ${TIP[e.r][0]}, mẫu ở đây là thanh ${e.ok[0]}, nên ${TIP[e.r][1]}.${NOTE[e.why] && e.why !== 'nhe' ? ` ${NOTE[e.why](e)}` : ''}` })), text: `Nên chỉnh ${bad.length > 1 ? 'hai chỗ' : 'một chỗ'}:${pace}`.replace(/:$/, ':') };
    if (seen < Math.max(1, Math.ceil(ss.filter(s => s.t).length * 0.3))) return { ...out, state: 'chua-chac', text: `Trang nghe được bạn đọc, nhưng chưa đủ rõ để nhận xét từng thanh. So hai đường bên dưới, hoặc nghe mẫu rồi nghe lại mình.${pace}` };
    return { ...out, state: 'gan', text: `Trong ${seen} tiếng trang nghe đủ rõ, giọng bạn đi gần giống mẫu.${pace}` };
  };
}

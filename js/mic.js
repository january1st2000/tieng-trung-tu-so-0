/* Micro, giải mã và nghe lại, dùng chung cho phần Nói của bài học và màn Luyện phát âm.
 * Bản ghi chỉ nằm trong bộ nhớ của trang đang mở: không gửi đi, không vào nhật ký, không vào bản sao lưu. Đổi câu, đổi màn hay rời trang là mất. */
{
  const TT = (globalThis.TT = globalThis.TT || {});

  // Giải mã một bản ghi hoặc file mẫu thành dãy mẫu âm thanh. Trình duyệt không làm được thì báo lỗi, nơi gọi sẽ chuyển sang tự nghe đối chiếu.
  const decode = async buf => {
    const C = globalThis.OfflineAudioContext || globalThis.webkitOfflineAudioContext; if (!C) throw Error('Không giải mã được');
    let c; try { c = new C(1, 1, 16000); } catch { c = new C(1, 1, 44100); } // Safari cũ không nhận 16 kHz
    const b = await new Promise((ok, no) => { const p = c.decodeAudioData(buf, ok, no); p?.then?.(ok, no); });
    const n = b.numberOfChannels, x = new Float32Array(b.length); for (let k = 0; k < n; k++) { const d = b.getChannelData(k); for (let i = 0; i < x.length; i++) x[i] += d[i] / n; }
    return { samples: x, rate: b.sampleRate };
  };
  const kept = new Map(); // vài file mẫu gần nhất, để ghi lại không phải tải lại
  TT.readSample = async what => {
    const f = TT.audio.file(what); if (kept.has(f)) return kept.get(f);
    const r = await fetch(TT.PACK ? await TT.PACK.url(f) : f); if (!r.ok) throw Error('Không tải được câu mẫu'); const x = await decode(await r.arrayBuffer());
    if (kept.size > 5) kept.delete(kept.keys().next().value); kept.set(f, x); return x;
  };
  TT.readClip = async blob => decode(await blob.arrayBuffer());

  const takes = new Set();
  // Có tiếng khác phát lên: đừng để giọng mẫu lọt vào bản ghi rồi được khen là gần mẫu.
  TT.hushTakes = () => { for (const t of takes) t.hush(); };
  const NO_MIC = 'Máy này không có micro. Bạn vẫn luyện được: nghe mẫu, đọc to theo rồi bấm xác nhận.', UNABLE = 'Trình duyệt này chưa ghi âm được. Bạn vẫn luyện được: nghe mẫu, đọc to theo rồi bấm xác nhận.', BLOCKED = 'Trình duyệt chưa cho trang dùng micro. Bạn vẫn luyện được: nghe mẫu, đọc to theo rồi bấm xác nhận.', AWAY = 'Trang đã dừng ghi vì bạn chuyển sang màn hình khác. Khi sẵn sàng thì ghi lại.', OVER = 'Trang đã dừng ghi để phát tiếng. Nghe xong thì ghi lại.';

  /* Một chỗ luyện nói: ghi, dừng, xem kết quả, nghe lại. play là hàm phát mẫu của trang, change được gọi mỗi khi cần vẽ lại (kèm việc vừa xảy ra).
   * Mỗi lần đổi câu thì gọi drop(): micro tắt, bản ghi và kết quả cũ mất, việc đang chờ (xin quyền, phân tích) khi xong sẽ tự bỏ. */
  TT.createTake = ({ play, change }) => {
    let rec = null, stream = null, asking = false, turn = 0, timer = 0, mine = null, listen = 0;
    const t = { note: '', clip: null, busy: false, result: null };
    const hush = () => { clearTimeout(timer); stream?.getTracks().forEach(x => x.stop()); stream = null; };
    const forget = () => { mine?.pause(); if (t.clip) URL.revokeObjectURL(t.clip); t.clip = null; t.result = null; t.busy = false; };
    const drop = () => { turn++; listen++; asking = false; if (rec) { rec.onstop = null; if (rec.state === 'recording') rec.stop(); } rec = null; hush(); forget(); };
    const on = () => rec?.state === 'recording';
    /* check(âm thanh) trả về kết quả nhận xét; done(kết quả) để ghi tiến độ. max: giây, để micro không mở mãi khi quên bấm dừng. */
    const toggle = async ({ check, done, max = 30 }) => {
      if (on()) return rec.stop();
      if (asking) return; // đang chờ xin quyền, bấm thêm không mở thêm micro
      asking = true; const me = turn; listen++; TT.audio.stop(); mine?.pause();
      try {
        if (!navigator.mediaDevices?.getUserMedia || !globalThis.MediaRecorder) throw Error('Không ghi được');
        const got = await navigator.mediaDevices.getUserMedia({ audio: true });
        if (me !== turn) return got.getTracks().forEach(x => x.stop()); // đã sang câu khác trong lúc chờ
        stream = got; const parts = [], tape = (rec = new MediaRecorder(stream));
        tape.ondataavailable = e => { if (e.data.size) parts.push(e.data); };
        tape.onstop = async () => {
          if (rec !== tape || me !== turn) return;
          hush(); forget(); rec = null; const blob = new Blob(parts, { type: tape.mimeType }); t.clip = parts.length ? URL.createObjectURL(blob) : null; t.busy = true; change('ghi');
          await new Promise(r => setTimeout(r, 30)); // để dòng “đang xem” kịp hiện
          let r; try { r = parts.length ? await check(await TT.readClip(blob)) : { state: 'chua-du', why: 'ngan', text: TT.NO_SIGNAL.ngan }; } catch { r = { state: 'chua-du', why: 'may', text: TT.NO_SIGNAL.may }; }
          if (me !== turn || on() || asking) return; // đã đổi câu, hoặc đã bấm ghi lại
          t.busy = false; t.result = r; done?.(r); change('xem');
        };
        tape.start(); t.note = ''; timer = setTimeout(() => { if (on()) rec.stop(); }, max * 1000);
      } catch (e) {
        if (me !== turn) return;
        hush(); rec = null; t.note = { NotFoundError: NO_MIC, NotAllowedError: BLOCKED, SecurityError: BLOCKED }[e?.name] || UNABLE;
      } finally { if (me === turn) asking = false; }
      change('micro');
    };
    // Phát mẫu rồi phát giọng mình. heard được gọi khi nghe hết giọng mình.
    const compare = async (what, btn, heard) => {
      const c = t.clip, me = ++listen; if (!c) return; const a = (mine ||= new Audio());
      a.src = c; a.muted = true; a.play().then(() => { a.pause(); a.currentTime = 0; }, () => {}); // xin phép phát ngay lúc bấm, iPhone không cho xin sau
      try { if (!(await play(what, btn))) return; } catch { /* đã báo lỗi, vẫn cho nghe giọng mình */ }
      if (me !== listen || c !== t.clip) return;
      a.onended = () => { if (me === listen && c === t.clip) heard?.(); };
      a.muted = false; a.currentTime = 0; a.play().catch(() => {});
    };
    const quiet = why => { drop(); t.note = why; change('micro'); };
    document.addEventListener('visibilitychange', () => { if (document.hidden && on()) quiet(AWAY); });
    addEventListener('hashchange', drop); addEventListener('pagehide', drop); // đổi màn hay đóng trang thì trả micro ngay
    takes.add(t); return Object.assign(t, { on, drop, toggle, compare, hush: () => { mine?.pause(); if (on()) quiet(OVER); } });
  };

  /* ---------- Giọng của người đang đọc ---------- */
  // Cao độ thường của người nói, chỉ giữ trong bộ nhớ. Cần để phân biệt “xuống thấp” với “đi xuống”. Suy từ các lần đọc đã rõ, trừ đi độ cao vốn có của từng thanh.
  const LIFT = { 1: 3.5, 2: -1, 3: -6, 4: 1 }, refs = [];
  TT.voice = { add: (ref, tone) => { refs.push(Math.log2(ref) - (LIFT[tone] || 0) / 12); if (refs.length > 15) refs.shift(); }, get: () => (refs.length < 2 ? undefined : 2 ** [...refs].sort((a, b) => a - b)[refs.length >> 1]), clear: () => { refs.length = 0; } };
}

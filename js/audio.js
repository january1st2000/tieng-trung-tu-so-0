/* Phát âm thanh đi kèm trang. File lỗi thì thử giọng tiếng Trung của máy. */
{
  const TT = (globalThis.TT = globalThis.TT || {});
  // Tên file câu là mã băm của chữ, tránh tên file chữ Hán dài. TT.hash ở core.js.
  TT.sentenceKey = zh => TT.hash(zh.replace(/ /g, ''));
  TT.wordKey = zh => [...zh].map(c => c.codePointAt(0).toString(16)).join('-');

  const src = x => (x.syl ? `audio/am/${x.syl}.mp3` : x.word ? `audio/tu/${TT.wordKey(x.word)}.mp3` : `audio/cau/${TT.sentenceKey(x.sentence)}.mp3`);
  const speak = (text, rate) => new Promise((ok, no) => {
    const synth = globalThis.speechSynthesis;
    const voice = synth && synth.getVoices().find(v => /^(zh|cmn)/i.test(v.lang) && !/HK|TW|yue/i.test(v.lang));
    if (!voice || !text) return no(new Error('Không có giọng tiếng Trung'));
    const u = new SpeechSynthesisUtterance(text);
    u.voice = voice; u.lang = voice.lang; u.rate = rate; u.onend = ok; u.onerror = no;
    synth.cancel(); synth.speak(u);
  });

  let el = null, now = null;
  TT.audio = {
    file: src, // tên file của một âm
    rate: 1, // 1 là tốc độ của bản thu, chậm rãi cho người học; chọn được 0.75 và 1.25
    // x: {word:'你好'} | {syl:'ma1', say:'妈'} | {sentence:'你 好！'}. Trả về Promise, giá trị true khi phát hết câu, lỗi khi không phát được bằng cách nào.
    play(x, { slow = false } = {}) {
      TT.audio.stop();
      // Dùng chung một thẻ audio: iPhone chỉ cho thẻ đã được người dùng bấm phát tiếp các câu sau.
      const a = (el ||= new Audio()), me = (now = {}), file = src(x);
      const url = TT.PACK ? TT.PACK.url(file) : file; // PACK chỉ có ở bản đóng gói, xem tools/build-preview.js
      return new Promise((ok, no) => {
        me.end = () => { clearTimeout(slowNet); ok(false); }; // bị câu khác chen vào: xong, nhưng chưa phát hết
        const fail = e => { if (now === me) no(e); };
        a.onended = () => { if (now === me) ok(true); }; a.onerror = () => fail(new Error('Không tải được âm thanh'));
        // Đã bỏ cuộc thì gỡ luôn file đang tải, để nó không vang lên đè lên giọng thay thế.
        const slowNet = setTimeout(() => { if (now !== me || a.readyState >= 3) return; me.late = true; a.pause(); a.removeAttribute('src'); a.load(); fail(new Error('Mạng chậm quá, chưa tải được âm thanh')); }, 15000);
        a.onplaying = () => clearTimeout(slowNet);
        // Đổi tốc độ nhưng giữ cao độ, nếu không thì thanh điệu nghe sai.
        const start = u => { if (now !== me || me.late) return; // late: gói tải xong sau khi giọng thay thế đã đọc
          a.src = u; a.preservesPitch = a.webkitPreservesPitch = true; a.playbackRate = slow ? 0.7 : TT.audio.rate; a.play().catch(fail); };
        typeof url === 'string' ? start(url) : url.then(start, fail);
      }).catch(e => { if (e.name === 'NotAllowedError') throw e; if (now !== me) return false; return speak(x.word || x.sentence || x.say, slow ? 0.6 : 0.85).then(() => now === me, () => { if (now !== me) return false; throw e; }); });
    },
    stop() { const me = now; now = null; me?.end?.(); el?.pause(); globalThis.speechSynthesis?.cancel(); },
  };
}

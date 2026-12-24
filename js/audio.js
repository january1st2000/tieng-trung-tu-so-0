/* Phát âm thanh đi kèm trang. File lỗi thì thử giọng tiếng Trung của máy. */
{
  const TT = (globalThis.TT = globalThis.TT || {});
  // Mã băm ngắn (FNV-1a) để đặt tên file cho câu, tránh tên file chữ Hán dài.
  const hash = t => { let h = 0x811c9dc5; for (const c of t) h = Math.imul(h ^ c.codePointAt(0), 0x01000193) >>> 0; return h.toString(16).padStart(8, '0'); };
  TT.sentenceKey = zh => hash(zh.replace(/ /g, ''));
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
    rate: 1, // 1 là chậm rãi cho người học, 1.15 là tốc độ nói tự nhiên
    // x: {word:'你好'} | {syl:'ma1', say:'妈'} | {sentence:'你 好！'}. Trả về Promise, giá trị true khi phát hết câu, lỗi khi không phát được bằng cách nào.
    play(x, { slow = false } = {}) {
      TT.audio.stop();
      // Dùng chung một thẻ audio: iPhone chỉ cho thẻ đã được người dùng bấm phát tiếp các câu sau.
      const a = (el ||= new Audio()), me = (now = {}), file = src(x);
      const url = TT.PACK ? TT.PACK.url(file) : file; // PACK chỉ có ở bản đóng gói, xem tools/build-preview.js
      return new Promise((ok, no) => {
        me.end = () => ok(false); // bị câu khác chen vào: xong, nhưng chưa phát hết
        const fail = e => { if (now === me) no(e); };
        a.onended = () => { if (now === me) ok(true); }; a.onerror = () => fail(new Error('Không tải được âm thanh'));
        const start = u => { if (now !== me) return; a.src = u; a.playbackRate = slow ? 0.7 : TT.audio.rate; a.play().catch(fail); };
        typeof url === 'string' ? start(url) : url.then(start, fail);
      }).catch(e => { if (e.name === 'NotAllowedError') throw e; if (now !== me) return; return speak(x.word || x.sentence || x.say, slow ? 0.6 : 0.85).catch(() => { throw e; }); });
    },
    stop() { const me = now; now = null; me?.end?.(); el?.pause(); globalThis.speechSynthesis?.cancel(); },
  };
}

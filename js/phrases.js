/* Kho cụm từ giao tiếp: tải khi cần, tìm kiếm, phân loại. Nội dung ở content-phrases.js. Cụm từ không tính vào số từ HSK và không vào lịch ôn. */
{
  const TT = (globalThis.TT = globalThis.TT || {});
  TT.TYPES = { don: 'Từ đơn', ghep: 'Từ ghép', cum: 'Cụm từ', cau: 'Câu giao tiếp' };
  TT.typeOf = x => (x.kind === 'cum' || x.kind === 'cau' ? x.kind : [...x.zh].length > 1 ? 'ghep' : 'don');
  TT.POLITE = { than: 'Thân mật', thuong: 'Dùng được với hầu hết mọi người', 'lich-su': 'Lịch sự, trang trọng' };

  // File nặng nên chỉ tải khi mở màn Từ vựng hoặc Cụm từ. Tải hỏng thì lần sau thử lại.
  let loading;
  TT.needPhrases = () => (TT.PHRASES ? Promise.resolve(open()) : (loading ||= new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'js/content-phrases.js'; s.onload = () => ok(open()); s.onerror = () => { s.remove(); loading = null; no(Error('Không tải được kho cụm từ')); }; document.head.append(s); })));
  // Từ chỉ có trong kho cụm từ cũng bấm vào xem nghĩa được.
  const open = () => { for (const [zh, py, hv, vi] of TT.PHRASE_GLOSS) TT.GLOSS[zh] ||= { zh, py, hv, vi }; return TT.PHRASES; };

  /* ---------- Tìm ---------- */
  const flat = t => t.toLowerCase().replace(/đ/g, 'd').normalize('NFD').replace(/[\u0300-\u036f]/g, ''), words = t => ` ${t.toLowerCase().normalize('NFC').replace(/[^\p{L}\p{N}]+/gu, ' ').trim()} `, han = t => t.replace(/[^\u4e00-\u9fff]/g, ''), u = s => s.replace(/v/g, 'u');
  /* Các thanh được chấp nhận cho từng tiếng: thanh ghi trong bài, và thanh khi nói liền.
   * Hai thanh 3 liền nhau thì tiếng trước đọc thanh 2 (nǐ hǎo nói thành ní hǎo). 一 và 不 thì nhận cả thanh gốc lẫn thanh đã đổi. */
  TT.toneSets = (ps, zh = '') => { const cs = [...han(zh)]; return ps.map((p, i) => new Set([p.t, ...(p.t === 3 && ps[i + 1]?.t === 3 ? [2] : []), ...(cs.length === ps.length && cs[i] === '一' ? [1, 2, 4, 0] : cs.length === ps.length && cs[i] === '不' ? [2, 4, 0] : [])])); };
  const cache = new Map(), info = x => { if (!cache.has(x)) { const py = TT.readPinyin(x.py) || []; cache.set(x, { zh: han(x.zh), py, tones: TT.toneSets(py, x.zh), all: u(py.map(p => p.s).join('')), vi: [x.vi, ...(x.also || [])].map(words), bare: [x.vi, ...(x.also || [])].map(t => flat(words(t))) }); } return cache.get(x); };
  // Điểm: 100 trùng khớp, 70 khớp từ đầu, 45 có trong câu, 30 đúng âm nhưng lệch thanh. Trùng khớp luôn đứng trước gần đúng.
  const score = (x, q) => {
    const i = info(x), rank = (list, t) => (list.some(v => v === t) ? 98 : list.some(v => v.startsWith(t)) ? 68 : list.some(v => v.includes(t)) ? 44 : list.some(v => v.includes(t.trimEnd()) && t.trim().length > 2) ? 28 : 0);
    if (q.zh) return i.zh === q.zh ? 100 : i.zh.startsWith(q.zh) ? 70 : i.zh.includes(q.zh) ? 45 : 0;
    let s = 0; const n = q.py?.length;
    if (n) {
      const sound = at => q.py.every((p, k) => i.py[at + k] && (p.s === i.py[at + k].s || u(p.s) === u(i.py[at + k].s))), tone = at => q.py.every((p, k) => !p.t || !i.py[at + k].t || i.tones[at + k].has(p.t)), full = n === i.py.length;
      if (sound(0)) s = !tone(0) ? (full ? 30 : 20) : full ? 100 : 70; else if (!q.toned && i.all.startsWith(q.all)) s = 55; else if (n > 1 || q.toned) for (let k = 1; k + n <= i.py.length; k++) if (sound(k) && tone(k)) s = Math.max(s, 45);
    }
    if (!s && q.tight.length > 3 && i.bare.some(v => v.replace(/ /g, '').startsWith(q.tight))) s = 40; // gõ liền không cách: xinchao
    return q.digits ? s : Math.max(s, q.marked ? rank(i.vi, q.words) : rank(i.bare, flat(q.words)));
  };
  TT.searchPhrases = (query, list = TT.PHRASES || []) => {
    const t = query.trim(); if (!t) return list.map(x => ({ x, s: 0 }));
    const py = /[\u4e00-\u9fff]/.test(t) ? null : TT.readPinyin(t), w = words(t); if (w.trim() === '') return [];
    const q = { zh: han(t), py, toned: py?.some(p => p.t), all: py && u(py.map(p => p.s).join('')), digits: /\d/.test(t), marked: flat(w) !== w, words: w, tight: flat(w).replace(/ /g, '') };
    return list.map(x => ({ x, s: score(x, q) })).filter(r => r.s).sort((a, b) => b.s - a.s || han(a.x.zh).length - han(b.x.zh).length);
  };
}

// In ra danh sách âm thanh cần có, dạng JSON.  Tên file câu là mã băm của chữ, xem TT.sentenceKey trong js/audio.js
for (const f of require('./content-files.js')) require(`../js/${f}.js`); require('../js/content-phrases.js'); require('../js/core.js'); require('../js/audio.js');
const TT = globalThis.TT, { sylOf } = (require('../js/learn.js'), TT), words = new Map(), syls = new Set(), sent = {};
const zh = (t, py, v) => { const text = t.replace(/ /g, ''), k = TT.sentenceKey(t); if (sent[k] && sent[k].text !== text) throw Error('Trùng tên tệp câu ' + k + ': ' + text); if (!sent[k]) sent[k] = { text, voice: v, zh: t, py }; };
for (const l of TT.LESSONS) {
  l.words.forEach(w => { words.set(w.zh, w.py); zh(w.ex[0], w.ex[1], 'A'); });
  (l.review || []).forEach(r => { zh(r.ex[0], r.ex[1], 'A'); if (r.py) syls.add(sylOf(r.py)); }); // chữ có hai âm: thêm âm thứ hai
  l.dialog.lines.forEach(d => zh(d[1], d[2], d[0]));
  l.skills.hear.forEach(d => zh(d[1], d[2], d[0]));
  l.skills.read.forEach(d => zh(d[0], d[1], 'A'));
  l.compare?.forEach(c => c.rows.forEach(r => zh(r.ex[0], r.ex[1], 'A')));
  l.grammar.forEach(g => { g.ex.forEach(e => zh(e[0], e[1], 'A')); [g.fix, g.bt].forEach(e => zh(e.zh, e.py, 'A')); });
}
for (const x of TT.PHRASES) { zh(x.zh, x.py, 'A'); x.reply.forEach(r => zh(r[0], r[1], 'B')); x.talk.forEach(d => zh(d[1], d[2], d[0])); }
for (const e of [...TT.EXTRA, ...TT.PHRASE_GLOSS]) words.set(e[0], e[1]);
for (const l of TT.INTRO) {
  for (const b of l.blocks) {
    [...(b.sounds || []), ...(b.tones || []), ...(b.duo || []).flat()].forEach(s => syls.add(s.syl));
    (b.pairs || []).forEach(p => words.set(p[0], p[1]));
  }
  l.quiz.forEach(q => q.syl && syls.add(q.syl));
}
for (const i of TT.MIXER.initials) for (const f of Object.keys(TT.MIXER.finals)) for (const t of [1, 2, 3, 4]) syls.add(i + f + t);
console.log(JSON.stringify({ words: [...words], syls: [...syls], sent }));

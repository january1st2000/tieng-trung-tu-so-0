// Gom nét viết của mọi chữ Hán được vẽ trên trang: js/strokes.js (chữ trên trang chủ và bài Làm quen), js/strokes-hsk1.js, -hsk2, -hsk3 (từ của từng cấp).  Chạy: node tools/build-strokes.js
const fs = require('fs'), path = require('path');
for (const f of require('./content-files.js')) require(`../js/${f}.js`);
const { LESSONS, INTRO, catalog } = globalThis.TT, levels = catalog.hsk.map(v => v.id);
const words = lv => LESSONS.filter(l => l.level === lv).flatMap(l => [l.sign, ...l.words.map(w => w.zh)]);
const parts = {
  '': ['你好', ...INTRO.flatMap(l => [l.sign, ...l.blocks.flatMap(b => [...(b.sounds || []), ...(b.tones || []), ...(b.duo || []).flat()].map(s => s.zh || '').concat((b.pairs || []).map(p => p[0])))]), ...LESSONS.filter(l => l.level === 'hsk1').map(l => l.sign)],
  ...Object.fromEntries(levels.map(id => [id, words(id)])),
};
const seen = new Set(), chars = {}, NOTE = '/* Sinh tự động bởi tools/build-strokes.js. Dữ liệu nét: Arphic Public License, xem vendor/ARPHICPL.txt */\n';
for (const [k, text] of Object.entries(parts)) chars[k] = [...new Set(text.join(''))].filter(c => /\p{Script=Han}/u.test(c) && !seen.has(c) && seen.add(c));
const data = cs => '{\n' + cs.map(c => `${JSON.stringify(c)}:${JSON.stringify(JSON.parse(fs.readFileSync(path.join(__dirname, '../node_modules/hanzi-writer-data', c + '.json'))))}`).join(',\n') + '\n}';
const write = (name, text) => fs.writeFileSync(path.join(__dirname, '../js', name), NOTE + text);
write('strokes.js', `(globalThis.TT = globalThis.TT || {}).STROKES = ${data(chars[''])};\n// Chữ nào nằm ở file nào, để biết khi nào cần tải thêm.\nglobalThis.TT.NETS = ${JSON.stringify(Object.fromEntries(levels.map(id => [id, chars[id].join('')])))};\n`);
for (const k of levels) write(`strokes-${k}.js`, `globalThis.TT.addStrokes(${data(chars[k])});\n`);
console.log(Object.values(chars).map(x => x.length).join(' + '), 'chữ');

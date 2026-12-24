// Gom nét viết của mọi chữ Hán có trong nội dung vào js/strokes.js.  Chạy: node tools/build-strokes.js
const fs = require('fs'), path = require('path');
for (const f of ['content', 'content-hsk2', 'content-hsk3']) require(`../js/${f}.js`);
const { LESSONS, INTRO, EXTRA } = globalThis.TT;
const text = [
  ...LESSONS.flatMap(l => [l.sign, ...l.words.map(w => w.zh)]), ...EXTRA.map(e => e[0]),
  ...INTRO.flatMap(l => [l.sign, ...l.blocks.flatMap(b => (b.sounds || b.tones || []).map(s => s.zh || ''))]),
].join('');
const chars = [...new Set(text)].filter(c => /\p{Script=Han}/u.test(c));
const out = {};
for (const c of chars) out[c] = JSON.parse(fs.readFileSync(path.join(__dirname, '../node_modules/hanzi-writer-data', c + '.json')));
fs.writeFileSync(path.join(__dirname, '../js/strokes.js'),
  '/* Sinh tự động bởi tools/build-strokes.js. Dữ liệu nét: Arphic Public License, xem vendor/ARPHICPL.txt */\n' +
  '(globalThis.TT = globalThis.TT || {}).STROKES = {\n' + chars.map(c => `${JSON.stringify(c)}:${JSON.stringify(out[c])}`).join(',\n') + '\n};\n');
console.log(chars.length, 'chữ');

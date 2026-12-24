// Danh sách câu cần mốc thời gian từng tiếng, cho tools/build-marks.py.  node tools/marks-list.js > marks-list.json
const path = require('path'), fs = require('fs'), root = path.join(__dirname, '..');
for (const f of [...require('./content-files.js'), 'word-info', 'core', 'learn', 'audio', 'speech', 'speech-items']) require(path.join(root, 'js', f + '.js'));
const TT = globalThis.TT, out = {};
const add = (src, zh, py) => { const ss = TT.syllables(zh, py), f = TT.audio.file(src === 'tu' ? { word: zh } : { sentence: zh }); if (!ss) throw Error('Không tách được: ' + zh); if (!fs.existsSync(path.join(root, f))) throw Error('Thiếu ' + f); out[f] = { zh: ss.map(s => s.zh) }; };
for (const l of TT.LESSONS) for (const [, zh, py] of l.dialog.lines) add('cau', zh, py);
for (const g of TT.SANDHI) for (const [src, zh, py] of g.items) add(src, zh, py);
console.log(JSON.stringify(out));

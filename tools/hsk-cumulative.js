// Học hết từng cấp trên trang thì còn thiếu thẻ của từ chuẩn nào (danh sách HSK 2.0, bản 2012, tính cộng dồn).
//   node tools/hsk-cumulative.js <thư mục có L1.txt L2.txt L3.txt>      thoát với mã 1 nếu còn thiếu
const fs = require('fs'), path = require('path'), dir = process.argv[2];
if (!dir) { console.error('Cách dùng: node tools/hsk-cumulative.js <thư mục có L1.txt L2.txt L3.txt>'); process.exit(2); }
for (const f of require('./content-files.js')) require(`../js/${f}.js`);
const { LESSONS } = globalThis.TT, std = new Set(), have = new Set();
let bad = 0;
for (const { id } of globalThis.TT.catalog.hsk) {
  const n = +id.slice(3);
  for (const x of fs.readFileSync(path.join(dir, `L${n}.txt`), 'utf8').replace(/^\ufeff/, '').trim().split(/\r?\n/)) std.add(x.split('\t')[0].trim());
  const ls = LESSONS.filter(l => l.level === `hsk${n}`), sizes = ls.map(l => l.words.length);
  ls.forEach(l => l.words.forEach(w => have.add(w.zh)));
  const miss = [...std].filter(w => !have.has(w)); bad += miss.length;
  console.log(`Hết HSK ${n} (${ls.length} bài, ${Math.min(...sizes)} đến ${Math.max(...sizes)} từ mới mỗi bài): có thẻ ${std.size - miss.length}/${std.size} từ chuẩn cộng dồn, còn thiếu: ${miss.join(' ') || 'không'}`);
}
process.exit(bad ? 1 : 0);

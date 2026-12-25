// Ghi cấp HSK 3.0 vào js/word-info.js và viết lại docs/hsk-3-0/DOI_CHIEU_TU.md. Chạy lại mỗi khi thêm hoặc chuyển từ: node tools/build-hsk3.js
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
for (const f of [...require('./content-files.js'), 'word-info']) require(`../js/${f}.js`);
const T = globalThis.TT, rows = require('./hsk3/match.js')(T.LESSONS), N = [1, 2, 3], info = {}, lv = {};
for (const r of rows) if (r.card) lv[r.card.zh] = Math.min(lv[r.card.zh] || 9, r.level);
const cards = T.LESSONS.flatMap(l => l.words.map(w => w.zh)), out = cards.filter(zh => !lv[zh]);
for (const zh of cards) { const [old = 0, pos = ''] = T.INFO[zh] || []; info[zh] = [old, pos, lv[zh] || 0]; }
const sum = n => { const x = rows.filter(r => r.level <= n); return [x.filter(r => r.card && r.card.at <= n).length, x.length]; }, all = Object.fromEntries(N.map(n => ['hsk' + n, sum(n)]));
const file = path.join(root, 'js/word-info.js');
fs.writeFileSync(file, `/* Sinh tự động bởi tools/build-word-info.js và tools/build-hsk3.js: từ → [cấp theo danh sách HSK cũ (2012), từ loại, cấp theo đề cương HSK 3.0]. 0 là không có trong ba cấp đầu.
 * TT.HSK3: học hết từng cấp trên trang thì gặp bao nhiêu mục, trên tổng số mục cộng dồn của đề cương HSK 3.0. */
TT.INFO = ${JSON.stringify(info)};
TT.HSK3 = ${JSON.stringify(all)};
`);
const miss = n => rows.filter(r => r.level === n && !r.card), late = rows.filter(r => r.card && r.card.at > r.level), pc = ([a, b]) => `${(100 * a / b).toFixed(1).replace('.', ',')}%`;
const md = ['# Đối chiếu 63 bài với danh sách từ HSK 3.0, cấp 1 đến 3', '', 'File này do `tools/build-hsk3.js` sinh ra từ nội dung thật của trang. Không sửa tay.', '',
  'Danh sách: đề cương HSK 3.0 bản tháng 11/2025, 1.000 mục cho ba cấp. Ngày 25/12/2026 đã mở file gốc của đơn vị tổ chức thi và so bằng mắt đủ 1.000 mục (chữ, cấp, pinyin). Không lệch mục nào, chỉ khác thứ tự ở vài chỗ.', '',
  'Số sau chữ (như 打1) là cách đề cương tách các nghĩa của cùng một chữ. Chữ có hai cách đọc, như 只 (zhī, zhǐ), tính là hai mục, thẻ của trang dạy cách đọc nào thì chỉ tính mục đó.', '',
  '| Học hết | Cần | Đã dạy | Tỷ lệ |', '| --- | --- | --- | --- |', ...N.map(n => `| HSK ${n} | ${all['hsk' + n][1]} | ${all['hsk' + n][0]} | ${pc(all['hsk' + n])} |`), '',
  '| Cấp trong đề cương | Số mục | Dạy ở cấp đó hoặc sớm hơn | Dạy ở cấp muộn hơn | Chưa có thẻ học |', '| --- | --- | --- | --- | --- |',
  ...N.map(n => { const t = rows.filter(r => r.level === n).length, a = late.filter(r => r.level === n).length, m = miss(n).length; return `| HSK ${n} | ${t} | ${t - a - m} | ${a} | ${m} |`; }),
  ...N.flatMap(n => ['', `## HSK ${n}: chưa có thẻ học (${miss(n).length})`, '', miss(n).map(r => `${r.word} ${r.py}`).join('、')]),
  '', `## Đang dạy muộn hơn chuẩn mới (${late.length})`, '', '| Từ | Đề cương | Đang dạy ở |', '| --- | --- | --- |', ...late.map(r => `| ${r.word} | HSK ${r.level} | ${r.card.lesson} |`),
  '', `## Đang dạy nhưng nằm ngoài cấp 1 đến 3 (${out.length})`, '', 'Giữ lại, ghi là từ mở rộng. Vài từ có dạng gần giống trong đề cương, như 熊猫 và 大熊猫, 照相机 và 相机, 红 và 红色.', '', out.join('、'), ''];
fs.writeFileSync(path.join(root, 'docs/hsk-3-0/DOI_CHIEU_TU.md'), md.join('\n'));
console.log(JSON.stringify(all), 'thiếu', N.map(n => miss(n).length), 'muộn', late.length, 'ngoài', out.length);
const have = new Set(cards.join('')); console.log('thiếu nhưng toàn chữ đã dạy:', N.flatMap(miss).filter(r => [...r.zh].every(c => have.has(c))).length);

// Ghi cấp HSK 3.0 vào js/word-info.js và viết lại docs/hsk-3-0/DOI_CHIEU_TU.md. Chạy lại mỗi khi thêm hoặc chuyển từ, sửa câu mẫu: node tools/build-hsk3.js
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
for (const f of [...require('./content-files.js'), 'word-info']) require(`../js/${f}.js`);
const T = globalThis.TT, match = require('./hsk3/match.js'), rows = match(T.LESSONS), extra = match.extra(T.LESSONS), N = [1, 2, 3], info = {}, lv = {}, senses = {}, { taught } = match;
for (const r of rows) if (r.card) lv[r.card.zh] = Math.min(lv[r.card.zh] || 9, r.level);
const cards = T.LESSONS.flatMap(l => l.words.map(w => w.zh)), out = cards.filter(zh => !lv[zh]);
for (const zh of cards) { const [old = 0, pos = ''] = T.INFO[zh] || []; info[zh] = [old, pos, lv[zh] || 0]; }
// Thẻ nào ứng với từ hai nghĩa, hai cách đọc hoặc hai cấp trở lên trong đề cương thì ghi đủ từng nghĩa.
const POS = { 名: 'danh từ', 动: 'động từ', 形: 'tính từ', 副: 'phó từ', 量: 'lượng từ', 数: 'số từ', 代: 'đại từ', 介: 'giới từ', 连: 'liên từ', 助: 'trợ từ', 后缀: 'hậu tố', 前缀: 'tiền tố', 数量: 'số lượng từ', 叹: 'thán từ' };
const CODE = { the: 3, ke: 2, neu: 1, cau: 0, khong: 0 };
for (const zh of cards) { const all = [...rows, ...extra].filter(r => r.zh === zh).sort((a, b) => a.level - b.level); if (all.length > 1) senses[zh] = all.map(r => [r.py, r.pos.split('、').map(p => POS[p] || p).join(', '), r.vi, r.level, CODE[r.st], r.lesson]); }
const at = (n, k) => rows.filter(r => r.level <= n && r.at && r.at <= n && k(r)).length, total = n => rows.filter(r => r.level <= n).length, all = Object.fromEntries(N.map(n => ['hsk' + n, [at(n, taught), total(n), at(n, r => r.st === 'the')]]));
const file = path.join(root, 'js/word-info.js');
fs.writeFileSync(file, `/* Sinh tự động bởi tools/build-word-info.js và tools/build-hsk3.js: từ → [cấp theo danh sách HSK cũ (2012), từ loại, cấp thấp nhất trong đề cương HSK 3.0 mà thẻ này dạy]. 0 là không có trong ba cấp đầu.
 * TT.SENSES: từ có nhiều nghĩa, cách đọc hoặc cấp → [pinyin, từ loại, nghĩa, cấp HSK 3.0, 3 = thẻ dạy | 2 = giảng thêm ở bài | 1 = mới nhắc nghĩa | 0 = chưa dạy, bài].
 * TT.HSK3: học hết từng cấp trên trang thì gặp bao nhiêu mục, trên tổng số mục cộng dồn của đề cương HSK 3.0, trong đó bao nhiêu mục có thẻ riêng. */
TT.INFO = ${JSON.stringify(info)};
TT.SENSES = ${JSON.stringify(senses)};
TT.HSK3 = ${JSON.stringify(all)};
`);
const pc = (a, b) => `${(100 * a / b).toFixed(1).replace('.', ',')}%`, of = (n, k) => rows.filter(r => r.level === n && k(r)), late = rows.filter(r => r.at > r.level), lateCard = late.filter(r => r.card), lateCards = new Set(lateCard.map(r => r.card.zh)).size, names = x => x.length ? x.map(r => `${r.word} ${r.py}`).join('、') : 'Không có.';
const WHAT = { the: 'Có thẻ', ke: 'Giảng bổ sung', neu: 'Mới nhắc nghĩa', cau: 'Mới gặp trong câu', khong: 'Chưa có' }, cell = r => `| ${r.word} | ${r.py} | HSK ${r.level} | ${r.pos} | ${r.vi} | ${WHAT[r.st]} | ${r.lesson || ''} | ${(r.ex || '').replace(/^[^:]+: /, (r.ex || '').startsWith(r.lesson + ':') ? '' : '$&').replace(/ /g, '')} |`;
const { SENSES } = match, judged = SENSES.map(s => ({ ...s }));
const md = [`# Đối chiếu ${T.LESSONS.length + 4} bài với danh sách từ HSK 3.0, cấp 1 đến 3`, '', 'File này do `tools/build-hsk3.js` sinh ra từ nội dung thật của trang. Không sửa tay.', '',
  'Danh sách: đề cương HSK 3.0 bản tháng 11/2025, 1.000 mục cho ba cấp. Ngày 25/12/2026 đã mở file gốc của đơn vị tổ chức thi và so bằng mắt đủ 1.000 mục (chữ, cấp, pinyin). Không lệch mục nào, chỉ khác thứ tự ở vài chỗ.', '',
  'Số sau chữ (như 打1) là cách đề cương tách các nghĩa của cùng một chữ. Mỗi nghĩa, mỗi cách đọc là một mục riêng và phải có bằng chứng riêng. Trùng chữ và pinyin chưa đủ để tính là đã dạy.', '',
  '## Năm tình trạng', '', '| Tình trạng | Nghĩa là | Tính vào số đã dạy |', '| --- | --- | --- |', '| Có thẻ | Từ có thẻ riêng, vào lịch ôn, có câu mẫu đúng nghĩa đó | Có |', '| Giảng bổ sung | Không có thẻ riêng cho nghĩa này, nhưng có lời giảng và câu mẫu trong bài | Có, đếm riêng |', '| Mới nhắc nghĩa | Nghĩa có ghi trên thẻ hoặc trong lời giảng, chưa có câu mẫu | Không |', '| Mới gặp trong câu | Chữ có xuất hiện trong câu, không có lời giảng | Không |', `| Chưa có | Không có trong ${T.LESSONS.length + 4} bài | Không |`, '',
  '## Học hết từng cấp', '', '| Học hết | Cần | Mục có thẻ | Số thẻ riêng biệt | Mục giảng bổ sung | Đã dạy | Tỷ lệ |', '| --- | --- | --- | --- | --- | --- | --- |', ...N.map(n => { const [a, b, c] = all['hsk' + n], cards = new Set(rows.filter(r => r.level <= n && r.card && r.at <= n).map(r => r.card.zh)).size; return `| HSK ${n} | ${b} | ${c} | ${cards} | ${a - c} | ${a} | ${pc(a, b)} |`; }), '',
  'Số thẻ có thể ít hơn số mục, vì 花1 “tiêu, tốn” và 花2 “hoa” dùng chung một thẻ 花. Tỷ lệ này chỉ nói về độ phủ từ vựng. Nó không nói gì về ngữ pháp, chữ viết tay hay bốn kỹ năng.', '',
  '| Cấp trong đề cương | Số mục | Dạy đúng cấp hoặc sớm hơn | Dạy muộn hơn | Mới nhắc nghĩa | Mới gặp trong câu | Chưa có |', '| --- | --- | --- | --- | --- | --- | --- |',
  ...N.map(n => `| HSK ${n} | ${of(n, () => 1).length} | ${of(n, r => r.at && r.at <= n).length} | ${of(n, r => r.at > n).length} | ${of(n, r => r.st === 'neu').length} | ${of(n, r => r.st === 'cau').length} | ${of(n, r => r.st === 'khong').length} |`),
  ...N.flatMap(n => { const m = of(n, r => !taught(r)); return ['', `## HSK ${n}: chưa dạy (${m.length})`, '', `Mới nhắc nghĩa: ${names(m.filter(r => r.st === 'neu'))}`, '', `Mới gặp trong câu: ${names(m.filter(r => r.st === 'cau'))}`, '', `Chưa có: ${names(m.filter(r => r.st === 'khong'))}`]; }),
  '', `## Đang dạy muộn hơn chuẩn mới (${late.length} mục)`, '', `Gồm ${lateCard.length} mục có thẻ, nằm trên ${lateCards} thẻ, và ${late.length - lateCard.length} mục chỉ giảng bổ sung. Hai mục 花1 “tiêu, tốn” và 花2 “hoa” dùng chung một thẻ 花, nên số thẻ ít hơn số mục một.`, '', '| Từ | Đề cương | Đang dạy ở | Cách dạy |', '| --- | --- | --- | --- |', ...late.map(r => `| ${r.word} | HSK ${r.level} | ${r.lesson} | ${WHAT[r.st]} |`),
  '', '## Các mục phải xét từng nghĩa', '', 'Nguồn: `tools/hsk3/senses.tsv`, người làm đọc từng câu rồi ghi tay. Mỗi lần chạy, công cụ kiểm lại: câu mẫu có thật trong bài, đúng cách đọc, lời giảng có thật. Dòng có cấp cao hơn mục chính là phần đề cương ghi trong ngoặc, như 给 1（2）: động từ ở cấp 1, giới từ ở cấp 2. Các phần đó không cộng vào 1.000. Phần thuộc cấp 4 trở lên chưa xét.', '',
  '| Mục | Pinyin | Cấp | Từ loại | Nghĩa | Tình trạng | Bài | Câu mẫu |', '| --- | --- | --- | --- | --- | --- | --- | --- |', ...judged.map(cell),
  '', `## Có thẻ nhưng chưa phủ hết từ loại (${match.partial.length})`, '', 'Đề cương ghi một mục với nhiều từ loại. Trang có thẻ cho mục đó, còn các nghĩa dưới đây chưa có câu mẫu. Mục vẫn tính là có thẻ.', '', '| Mục | Cấp | Từ loại | Nghĩa còn thiếu |', '| --- | --- | --- | --- |', ...match.partial.map(p => `| ${p.word} | HSK ${p.level} | ${p.pos} | ${p.vi} |`),
  '', '## Ngoại lệ khi so pinyin', '', 'Pinyin phải trùng cả thanh. Chỉ các mục này được khác, vì từ điển CC-CEDICT và trang ghi thanh nhẹ hoặc cách đọc quen dùng:', '', '| Mục | Đề cương | Trang | Lý do |', '| --- | --- | --- | --- |', ...Object.entries(match.PINYIN).map(([zh, [a, b, why]]) => `| ${zh} | ${a} | ${b} | ${why} |`), '', `Hai mục chỉ khác chữ 儿 ở cuối, và chỉ đúng hai cặp này được chấp nhận: ${Object.entries(match.SAME).map(([a, [b, x, y]]) => `${a} ${x} với thẻ ${b} ${y}`).join('; ')}.`,
  '', `## Đang dạy nhưng nằm ngoài cấp 1 đến 3 (${out.length})`, '', 'Giữ lại, ghi là từ mở rộng. Vài từ có dạng gần giống trong đề cương, như 熊猫 và 大熊猫, 照相机 và 相机, 红 và 红色.', '', out.join('、'), ''];
fs.writeFileSync(path.join(root, 'docs/hsk-3-0/DOI_CHIEU_TU.md'), md.join('\n'));
console.log(JSON.stringify(all), 'chưa dạy', N.map(n => of(n, r => !taught(r)).length), 'muộn', late.length, 'mục', lateCard.length, 'mục có thẻ', lateCards, 'thẻ', 'ngoài', out.length);

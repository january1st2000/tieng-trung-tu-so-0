// Bảng độ phủ HSK 2.0 (bản 2012), in ra Markdown.  node tools/hsk-table.js <thư mục có L1.txt L2.txt L3.txt> > bảng cho docs/audit-v2.5/HSK_COVERAGE.md
const fs = require('fs'), path = require('path');
for (const f of require('./content-files.js')) require(`../js/${f}.js`);
const T = globalThis.TT, dir = process.argv[2], std = {}, LV = T.catalog.hsk.map(v => +v.id.slice(3)), pc = (a, b) => `${(100 * a / b).toFixed(1).replace('.', ',')}%`;
for (const n of LV) for (const x of fs.readFileSync(path.join(dir, `L${n}.txt`), 'utf8').replace(/^\ufeff/, '').trim().split(/\r?\n/)) std[x.split('\t')[0]] ??= n;
const cards = T.LESSONS.flatMap(l => l.words.map(w => ({ zh: w.zh, at: +l.level[3], id: l.id }))), at = {}; for (const c of cards) at[c.zh] ??= c;
const list = n => Object.keys(std).filter(w => std[w] === n), upto = n => Object.keys(std).filter(w => std[w] <= n), here = n => [...new Set(cards.filter(c => c.at === n).map(c => c.zh))];
const row = xs => `| ${xs.join(' | ')} |`, tb = (h, rs) => [row(h), row(h.map(() => '---')), ...rs.map(row)].join('\n');
console.log(`# Độ phủ từ vựng HSK 1 đến ${LV.at(-1)}

Sinh bởi \`tools/hsk-table.js\`. Chuẩn so sánh: danh sách HSK 2.0 bản sửa đổi 2012, lấy từ kho hskhsk.com (GitHub \`glxxyz/hskhsk.com\`, tệp “HSK Official With Definitions 2012 L1 đến L${LV.at(-1)}”). Đối chiếu thêm với kho \`drkameleon/complete-hsk-vocabulary\` (giấy phép MIT).

Mốc từ chuẩn cộng dồn theo từng cấp là ${T.catalog.hsk.map(v => v.target).join(', ')}. Sau khi loại các mục trùng, danh sách đối chiếu có ${upto(LV.at(-1)).length} từ duy nhất.

## Tổng số

${tb(['Cấp trên trang', 'Lượt thẻ từ', 'Từ duy nhất', 'Bị trùng', 'Đúng cấp', 'Thuộc cấp thấp hơn', 'Thuộc cấp cao hơn', 'Ngoài danh sách'], [...LV.map(n => { const c = cards.filter(x => x.at === n), u = here(n), f = g => u.filter(g).length; return [`HSK ${n}`, c.length, u.length, c.length - u.length, f(w => std[w] === n), f(w => std[w] < n), f(w => std[w] > n), f(w => !std[w])]; }), (() => { const u = Object.keys(at); return ['Tổng cộng', cards.length, u.length, cards.length - u.length, '', '', '', u.filter(w => !std[w]).length]; })()])}

## Độ phủ

“Đã dạy khi học hết cấp” tính các từ có thẻ học ở cấp đó hoặc cấp dưới trên trang.

${tb(['Danh sách chuẩn', 'Số mục', 'Có thẻ ở đâu đó trên trang', 'Đã dạy khi học hết cấp cùng tên', 'Còn thiếu hẳn'], LV.flatMap(n => { const f = (name, ws) => { const any = ws.filter(w => at[w]).length, by = ws.filter(w => at[w]?.at <= n).length; return [name, ws.length, `${any} (${pc(any, ws.length)})`, `${by} (${pc(by, ws.length)})`, ws.length - any]; }; return [f(`Riêng HSK ${n}`, list(n)), ...(n > 1 ? [f(`Cộng dồn HSK 1 đến ${n}`, upto(n))] : [])]; }))}

## Từ chuẩn được dạy ở cấp cao hơn trên trang

${LV.slice(0, -1).map(n => `**Chuẩn HSK ${n}, ${list(n).filter(w => at[w]?.at > n).length} từ:** ${list(n).filter(w => at[w]?.at > n).map(w => `${w} (${at[w].id})`).join(', ')}.`).join('\n\n')}

Trang xếp bài theo tình huống giao tiếp nên một số từ chuẩn tới muộn hơn. Màn Từ vựng có bộ lọc “Danh sách HSK chuẩn” để học đủ danh sách của từng cấp trước khi thi.

## Từ ngoài danh sách

${LV.map(n => `**HSK ${n}:** ${here(n).filter(w => !std[w]).join(' ')}.`).join('\n\n')}

Các từ này giữ lại vì hội thoại công việc và đời sống cần tới.

## Chưa xác minh

- Danh sách trên lấy từ hai kho cộng đồng, không tải trực tiếp từ cơ quan tổ chức kỳ thi. Hai kho xếp lệch cấp vài chục từ; khi lệch, trang theo tệp “Official 2012”.
- Độ phủ ngữ pháp: chưa có danh sách ngữ pháp HSK 2.0 nào đủ tin cậy để đối chiếu, nên không ghi phần trăm.
- Độ phủ HSK 3.0 (chuẩn mới): xem docs/audit/HSK_COVERAGE.md. Trang không nhắm tới chuẩn này.`);

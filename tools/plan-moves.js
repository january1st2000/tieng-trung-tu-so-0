// Tính ảnh hưởng của việc chuyển từ sang HSK 1 ở chặng 2, kiểm bản phân bổ đề xuất, viết docs/hsk-3-0/ANH_HUONG_CHUYEN_TU.md. Không đổi nội dung trang. Chạy: node tools/plan-moves.js
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
const LIMIT = { hsk1: [10, 16], hsk2: [10, 15], hsk3: [6, 13] }, ALL = 10; // đúng mức ở tests/content.test.js; test riêng canh để hai nơi không lệch nhau
const impact = lessons => {
  const match = require('./hsk3/match.js'), rows = match(lessons), plan = require('./hsk3/plan-2.json'), flat = match.SAME, name = r => flat[r.zh] || r.zh;
  const up = rows.filter(r => r.level === 1 && r.card && r.card.at > 1), add = rows.filter(r => r.level === 1 && !r.card), next = rows.filter(r => r.level === 2 && !r.card), bad = [], words = t => t.split(' ');
  const table = lessons.filter(l => up.some(r => r.card.lesson === l.id)).map(l => {
    const out = up.filter(r => r.card.lesson === l.id).map(r => r.card.zh), rev = (l.review || []).length, before = l.words.length, after = before - out.length, [least, most] = LIMIT[l.level], fill = plan.bu[l.id] ? words(plan.bu[l.id]) : [];
    // Từ chuyển đi vẫn nằm trong bài dưới dạng gặp lại, nên tổng số từ của bài không giảm.
    return { id: l.id, title: l.title, before, out, after, rev, least, most, low: after < least, fill, end: after + fill.length, all: after + fill.length + rev + out.length };
  });
  for (const t of table) { if (t.end < t.least || t.end > t.most || t.all < ALL) bad.push(`${t.id}: còn ${t.end} từ mới, cần ${t.least} đến ${t.most}`); if (!t.low && t.fill.length) bad.push(`${t.id} không cần bù`); }
  for (const id in plan.bu) if (!table.some(t => t.id === id && t.low)) bad.push(`${id} không nằm trong nhóm thiếu`);
  const fills = Object.values(plan.bu).flatMap(words), want = [...up.map(r => r.card.zh), ...add.map(name)].sort(), got = plan.moi.flatMap(x => words(x[2])).sort();
  if (JSON.stringify(want) !== JSON.stringify(got)) bad.push(`bài mới thiếu: ${want.filter(z => !got.includes(z))}; thừa hoặc lặp: ${got.filter((z, i) => !want.includes(z) || got.indexOf(z) !== i)}`);
  if (new Set(fills).size !== fills.length) bad.push('từ bù bị lặp'); for (const z of fills) if (!next.some(r => name(r) === z)) bad.push(`${z} không phải từ HSK 2 đang thiếu thẻ`);
  for (const [id, , t] of plan.moi) { const n = words(t).length; if (n < LIMIT.hsk1[0] || n > LIMIT.hsk1[1]) bad.push(`${id}: ${n} từ`); }
  return { up, add, next, table, plan, fills, bad };
};
module.exports = { impact, LIMIT, ALL };
if (require.main === module) {
  for (const f of require('./content-files.js')) require(`../js/${f}.js`);
  const L = globalThis.TT.LESSONS, { up, add, next, table, plan, fills, bad } = impact(L); if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
  const low = table.filter(t => t.low), of = v => L.filter(l => l.level === v), cards = v => of(v).reduce((n, l) => n + l.words.length, 0), gone = v => up.filter(r => L.find(l => l.id === r.card.lesson).level === v).length, words = t => t.split(' ');
  const md = ['# Ảnh hưởng của việc chuyển từ ở chặng 2', '', 'File này do `tools/plan-moves.js` sinh ra từ nội dung thật và bản phân bổ đề xuất `tools/hsk3/plan-2.json`. **Đây là đề xuất, chưa duyệt, chưa làm.** Chưa có từ nào được chuyển.', '',
    '## Kết luận', '', `- Phải đưa ${up.length} thẻ từ lên HSK 1. Các thẻ này nằm ở ${table.length} bài.`, `- Nếu chỉ chuyển đi mà không bù, ${low.length} bài tụt dưới số từ mới tối thiểu: ${low.map(t => t.id).join(', ')}.`, `- Cần bù ${fills.length} từ. Đề cương HSK 2 còn ${next.length} mục trang chưa có thẻ, đủ để bù mà không phải bịa thêm từ.`, '- Vì vậy chặng 2 phải chuyển từ và bù từ HSK 2 trong cùng một lần đưa lên trang. Giữ nguyên mức tối thiểu trong kiểm thử: 10 từ mới một bài ở HSK 1 và HSK 2, 6 ở HSK 3.', '',
    '## Từng bài bị ảnh hưởng', '', '| Bài | Tên | Từ mới bây giờ | Chuyển đi | Còn lại | Tối thiểu | Bù | Sau khi bù | Từ chuyển lên HSK 1 | Từ bù đề xuất |', '| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |',
    ...table.map(t => `| ${t.id} | ${t.title} | ${t.before} | ${t.out.length} | ${t.low ? `**${t.after}**` : t.after} | ${t.least} | ${t.fill.length || ''} | ${t.end} | ${t.out.join(' ')} | ${t.fill.join(' ')} |`), '',
    'Từ chuyển đi vẫn xuất hiện ở bài cũ trong mục gặp lại, có câu mẫu, không tạo thẻ thứ hai. Hội thoại và bài đọc cũ giữ nguyên.', '',
    '## Số thẻ từng cấp', '', '| Cấp | Bài bây giờ | Thẻ bây giờ | Bài sau chặng 2 | Thẻ sau chặng 2 |', '| --- | --- | --- | --- | --- |',
    `| HSK 1 | ${of('hsk1').length} | ${cards('hsk1')} | ${of('hsk1').length + plan.moi.length} | ${cards('hsk1') + up.length + add.length} |`, `| HSK 2 | ${of('hsk2').length} | ${cards('hsk2')} | ${of('hsk2').length} | ${cards('hsk2') - gone('hsk2') + fills.length} |`, `| HSK 3 | ${of('hsk3').length} | ${cards('hsk3')} | ${of('hsk3').length} | ${cards('hsk3') - gone('hsk3')} |`, '',
    `Số thẻ mới phải soạn: ${add.length} ở HSK 1 và ${fills.length} ở HSK 2. HSK 2 còn ${next.length - fills.length} mục để lại cho chặng 3.`, '',
    `## ${plan.moi.length} bài HSK 1 đề xuất`, '', `Gồm ${up.length} thẻ chuyển lên và ${add.length} từ chưa có thẻ. Tên bài và cách chia có thể đổi khi soạn.`, '', '| Bài | Chủ đề | Số từ | Chuyển lên | Từ mới soạn |', '| --- | --- | --- | --- | --- |', ...plan.moi.map(([id, title, t]) => { const all = words(t), a = all.filter(z => up.some(r => r.card.zh === z)); return `| ${id} | ${title} | ${all.length} | ${a.join(' ')} | ${all.filter(z => !a.includes(z)).join(' ')} |`; }), ''];
  fs.writeFileSync(path.join(root, 'docs/hsk-3-0/ANH_HUONG_CHUYEN_TU.md'), md.join('\n') + '\n' + fs.readFileSync(path.join(__dirname, 'hsk3/plan-2-rules.md'), 'utf8'));
  console.log(`${up.length} thẻ, ${table.length} bài, ${low.length} bài thiếu: ${low.map(t => `${t.id} ${t.after}`).join(', ')}; bù ${fills.length}`);
}

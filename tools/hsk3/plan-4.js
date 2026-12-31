// Kiểm kế hoạch chặng 4 với nội dung thật của trang và viết docs/hsk-3-0/BANG_CHANG_4.md.  node tools/hsk3/plan-4.js
//   plan-4-lessons.tsv  bài dự kiến, tình huống, mục ngữ pháp của từng bài
//   plan-4-words.tsv    mục từ HSK 3 còn thiếu: the = thẻ mới, giang = nghĩa mới giảng trên thẻ đã có. Từ loại chép từ đề cương 11/2025
//   plan-4-needs.tsv    mục ngữ pháp nào phải đợi từ nào đã dạy
// Đợt nào soạn xong thì mục của đợt đó hiện “Đã giảng”; tổng số của kế hoạch không đổi. Đây là kế hoạch, không sửa giáo trình. Có chỗ sai thì dừng và báo.
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '../..');
for (const f of require('../content-files.js')) require(`../../js/${f}.js`);
const T = globalThis.TT, match = require('./match.js'), parse = text => text.trimEnd().split('\n').slice(1).map(l => l.split('\t')), load = f => fs.readFileSync(path.join(__dirname, f), 'utf8');
const FILES = { lessons: 'plan-4-lessons.tsv', words: 'plan-4-words.tsv', needs: 'plan-4-needs.tsv', grammar: 'grammar.tsv', list: 'words.tsv' };
// over: chữ thay cho một bảng, để kiểm thử thử bảng sai mà không đụng tới file thật. Trả về { errs, md, line }.
// 72 mục ngữ pháp chưa giảng đủ khi lập kế hoạch (bản 78bb5a2). Danh sách cố định: soạn xong rồi vẫn phải thấy đủ 72 mục trong bảng bài.
const TODO = '1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 21 22 23 24 26 29 30 31 32 34 35 36 37 38 40 41 42 43 45 46 47 51 52 53 54 55 56 57 58 59 60 62 63 64 65 66 68 69 71 73 76 77 78 79 80 83 84 88 90 92 94 95 96'.split(' ');
const plan = (over = {}) => {
const read = k => parse(over[k] ?? load(FILES[k]));
const lessons = read('lessons').map(([id, dot, title, scene, np]) => ({ id, dot, title, scene, np: np.split(' ') })), words = read('words').map(([no, word, py, pos, how, id, dot]) => ({ no, word, zh: word.replace(/\d$/, ''), py, pos, how, id, dot }));
const needs = read('needs').map(([n, w]) => [n, w.split(' ')]), grammar = read('grammar').filter(r => r[0] === '3').map(([, no, name, st, , , , , note]) => ({ no, name, st, note: note || '' }));
const errs = [], ok = (c, m) => { if (!c) errs.push(m); }, once = (xs, what) => { for (const x of new Set(xs)) ok(xs.filter(y => y === x).length === 1, `${what} ${x} xuất hiện nhiều lần`); };
const rows = match(T.LESSONS), missing = rows.filter(r => r.level === 3 && !match.taught(r)), key = r => r.word + ' ' + r.py, cards = new Set(T.LESSONS.flatMap(l => l.words.map(w => w.zh))), at = id => lessons.findIndex(l => l.id === id);
// STT là số thứ tự của mục trong đề cương, tức vị trí dòng trong words.tsv. Tra theo chữ, chỉ số nghĩa và pinyin.
const official = new Map(read('list').map(([level, word, py], i) => [word + ' ' + py, { no: String(i + 1), level }]));
ok(official.size === 1000, `words.tsv có ${official.size} mục khác nhau, đúng ra là 1000`);
for (const w of words) { const o = official.get(key(w)); if (o) ok(w.no === o.no, `${key(w)}: STT ghi “${w.no}”, đúng ra là ${o.no}`); }
once(words.map(w => w.no), 'STT'); words.forEach((w, i) => ok(!i || +words[i - 1].no < +w.no, `${key(w)}: STT ${w.no} đứng sai thứ tự, sau ${words[i - 1]?.no}`));
for (const w of words) ok(['the', 'giang'].includes(w.how) && w.pos, `${key(w)}: thiếu cách làm hoặc từ loại`);
// Từ: đủ mọi mục còn thiếu, mỗi mục một lần, đúng cách làm.
once(words.map(key), 'mục'); once(words.filter(w => w.how === 'the').map(w => w.zh), 'thẻ');
for (const r of missing) ok(words.some(w => key(w) === key(r)), `thiếu ${key(r)} trong kế hoạch`);
const left = words.filter(w => missing.some(r => key(r) === key(w)));
for (const w of words) { ok(rows.some(r => r.level === 3 && key(r) === key(w)), `${key(w)} không có trong HSK 3`); ok(at(w.id) >= 0 && lessons[at(w.id)].dot === w.dot, `${key(w)}: sai bài hoặc đợt`); }
for (const w of left) ok(cards.has(w.zh) === (w.how === 'giang'), `${key(w)}: ${cards.has(w.zh) ? 'chữ này đã có thẻ, chỉ được giảng thêm nghĩa' : 'chưa có thẻ'}`);
// Bài: mã nối tiếp, số thẻ trong mức mà content.test.js đang đòi (6 đến 13).
const last = Math.max(...T.LESSONS.filter(l => /^hsk3-/.test(l.id)).map(l => +l.id.slice(5))), size = l => words.filter(w => w.id === l.id && w.how === 'the').length;
lessons.forEach((l, i) => { ok(l.id === `hsk3-${31 + i}`, `mã bài ${l.id} không nối tiếp`); ok(size(l) >= 6 && size(l) <= 13, `${l.id}: ${size(l)} thẻ`); });
// Ngữ pháp: đủ mọi mục chưa giảng, và không đứng trước từ mà nó cần. Mục chia hai bài thì xong ở bài sau.
const planned = grammar.filter(g => lessons.some(l => l.np.includes(g.no))), open = grammar.filter(g => g.st !== 'da-giang'), done = no => Math.max(...lessons.map((l, i) => (l.np.includes(no) ? i : -1)));
for (const no of new Set([...TODO, ...open.map(g => g.no)])) ok(done(no) >= 0, `thiếu mục ngữ pháp ${no}`);
for (const l of lessons) for (const no of l.np) ok(grammar.some(g => g.no === no), `${l.id}: không có mục ngữ pháp ${no}`);
for (const l of lessons) for (const no of new Set(l.np)) ok(l.np.filter(x => x === no).length === 1, `${l.id}: mục ngữ pháp ${no} ghi hai lần`);
for (const no of new Set(lessons.flatMap(l => l.np))) ok(no === '12' || lessons.filter(l => l.np.includes(no)).length === 1, `mục ngữ pháp ${no} nằm ở nhiều bài`); // chỉ mục 12 (các lượng từ) chủ ý chia hai bài
once(needs.map(n => n[0]), 'mục cần từ'); for (const [no] of needs) ok(planned.some(g => g.no === no), `bảng cần từ: ${no} không phải mục ngữ pháp trong kế hoạch`);
for (const [no, ws] of needs) for (const w of ws) { const [, zh, py = ''] = w.match(/^([\u4e00-\u9fff]+\d?)(.*)$/), t = words.find(x => x.word === zh && (!py || x.py === py)); ok(t && at(t.id) <= done(no), `mục ${no} đứng trước từ ${w}`); }
if (errs.length) return { errs };
const sum = (xs, f) => xs.reduce((a, x) => a + f(x), 0), ST = { 'chua-du': 'Giảng chưa đủ', 'moi-gap': 'Mới gặp', 'chua-co': 'Chưa có', 'da-giang': 'Đã giảng' }, uniq = ls => new Set(ls.flatMap(l => l.np)).size;
const strokes = fs.readdirSync(path.join(root, 'js')).filter(f => /^strokes/.test(f)).map(f => fs.readFileSync(path.join(root, 'js', f), 'utf8')).join(''), noStroke = zh => [...zh].filter(c => !strokes.includes(c));
const md = ['# Bảng phân bổ chặng 4', '', 'File này do `tools/hsk3/plan-4.js` sinh ra từ các bảng `tools/hsk3/plan-4-*.tsv`. Không sửa tay. Đọc cùng [kế hoạch chặng 4](KE_HOACH_CHANG_4.md).', '',
  '| Đợt | Bài | Thẻ mới | Nghĩa giảng trên thẻ cũ | Mục từ | Mục ngữ pháp xong trong đợt |', '| --- | --- | --- | --- | --- | --- |',
  ...['A', 'B'].map(d => { const ls = lessons.filter(l => l.dot === d), ws = words.filter(w => w.dot === d); return `| ${d} | ${ls.length} | ${ws.filter(w => w.how === 'the').length} | ${ws.filter(w => w.how === 'giang').length} | ${ws.length} | ${planned.filter(g => lessons[done(g.no)].dot === d).length} |`; }),
  `| Cộng | ${lessons.length} | ${words.filter(w => w.how === 'the').length} | ${words.filter(w => w.how === 'giang').length} | ${words.length} | ${planned.length} |`, '',
  ...lessons.flatMap(l => { const ws = words.filter(w => w.id === l.id); return [`## ${l.id}. ${l.title} (đợt ${l.dot})`, '', `Tình huống: ${l.scene}.`, '', `Thẻ mới (${size(l)}): ${ws.filter(w => w.how === 'the').map(w => `${w.word} ${w.py}`).join(', ')}`, '',
    ...(ws.some(w => w.how === 'giang') ? [`Nghĩa giảng trên thẻ đã có: ${ws.filter(w => w.how === 'giang').map(w => `${w.word} ${w.py} (${w.pos})`).join(', ')}`, ''] : []), ...(noStroke(ws.map(w => w.zh).join('')).length ? [`Chữ chưa có dữ liệu nét: ${[...new Set(noStroke(ws.map(w => w.zh).join('')))].join(' ')}`, ''] : []),
    '| Mục | Nội dung trong đề cương | Hiện nay | Còn thiếu gì |', '| --- | --- | --- | --- |', ...l.np.map(no => { const g = grammar.find(x => x.no === no), two = lessons.filter(x => x.np.includes(no)); return `| ${no} | ${g.name} | ${ST[g.st]} | ${g.note || 'Cả mục'}${two.length > 1 ? ` (chia ở ${two.map(x => x.id).join(' và ')})` : ''} |`; }), '']; }),
  '## 222 mục từ', '', '| STT | Mục | Pinyin | Từ loại | Cách làm | Bài |', '| --- | --- | --- | --- | --- | --- |', ...words.map(w => `| ${w.no} | ${w.word} | ${w.py} | ${w.pos} | ${w.how === 'the' ? 'Thẻ mới' : 'Giảng trên thẻ đã có'} | ${w.id} |`)];
return { errs, md: md.join('\n') + '\n', line: `kế hoạch đủ: ${words.length} mục từ (${words.filter(w => w.how === 'the').length} thẻ, ${words.filter(w => w.how === 'giang').length} nghĩa), ${planned.length} mục ngữ pháp, ${lessons.length} bài; còn phải làm ${left.length} mục từ và ${open.length} mục ngữ pháp; bài HSK 3 cuối hiện nay hsk3-${last}; tổng thẻ sau chặng 4: ${cards.size + left.filter(w => w.how === 'the').length}` };
};
module.exports = Object.assign(plan, { FILES, load, OUT: path.join(root, 'docs/hsk-3-0/BANG_CHANG_4.md') });
if (require.main === module) {
  const { errs, md, line } = plan(); if (errs.length) { console.error(errs.join('\n')); process.exit(1); }
  fs.writeFileSync(module.exports.OUT, md); console.log(line);
}

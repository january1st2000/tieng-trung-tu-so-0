// Ghép 1.000 mục từ cấp 1–3 của đề cương HSK 3.0 với nội dung thật của trang.
//   words.tsv   đề cương HSK 3.0 (11/2025), lấy từ github.com/itsyujay/hsk3-vocabulary (CC BY 4.0). Đã so mắt đủ 1.000 mục với file gốc ngày 25/12/2026.
//   senses.tsv  những mục phải đọc bằng mắt mới kết luận được: chữ nhiều cách đọc hoặc nhiều nghĩa, từ mà đề cương ghi ở hai cấp (như 给 1（2）), từ được giảng mà không có thẻ.
//               Từ loại và cấp thêm so với file gốc ngày 25/12/2026. Mỗi dòng “đã dạy” phải có câu mẫu thật và chỗ giảng thật, file này kiểm lại từng dòng.
//   senses-d87b444.tsv  bảng senses.tsv của bản d87b444, trước khi chuyển từ. Chỉ dùng cùng bố cục cũ, để danh sách chuyển từ đã duyệt vẫn kiểm lại được.
//   partial.tsv mục đã có thẻ, nhưng thẻ và câu mẫu chưa phủ hết từ loại mà đề cương ghi. Vẫn tính là có thẻ, báo cáo liệt kê riêng để bổ sung.
// Tình trạng: the = có thẻ riêng; ke = không có thẻ riêng nhưng đã giảng nghĩa và có câu mẫu; neu = mới nhắc nghĩa, chưa có câu mẫu; cau = mới gặp trong câu; khong = chưa có.
const fs = require('fs'), path = require('path');
const table = f => { const [head, ...rows] = fs.readFileSync(path.join(__dirname, f), 'utf8').trimEnd().split('\n').map(x => x.split('\t')); return rows.map(r => Object.fromEntries(head.map((h, i) => [h, r[i] || '']))); };
const HSK3 = fs.readFileSync(path.join(__dirname, 'words.tsv'), 'utf8').trim().split('\n').slice(1).map(x => { const [level, word, py] = x.split('\t'); return { level: +level, word, py }; });
const senses = f => table(f).map(s => ({ word: s['mục'], py: s.pinyin, level: +s['cấp'], extra: s['phần'] === 'them', pos: s['từ loại'], vi: s['nghĩa'], st: s['tình trạng'], lesson: s['bài'], ex: s['câu mẫu'], why: s['chỗ giảng'] })), SENSES = senses('senses.tsv'), OLD = senses('senses-d87b444.tsv');
// Cùng một từ, chỉ khác chữ 儿 ở cuối: mục → thẻ của trang, pinyin của đề cương, pinyin của trang. Chỉ đúng cặp này được bỏ qua, mọi cách đọc khác vẫn là sai.
const SAME = { 面条儿: ['面条', 'miàntiáor', 'miàntiáo'], 聊天儿: ['聊天', 'liáotiānr', 'liáotiān'] };
// Đề cương ghi đủ thanh, còn từ điển (CC-CEDICT) và trang ghi thanh nhẹ (边 đọc nhẹ khi đứng sau 东, 西…) hoặc cách đọc khi nghe điện thoại. Ngoài các từ này, pinyin phải trùng cả thanh.
const PINYIN = { 喂: ['wèi', 'wéi', 'đọc wéi khi nghe điện thoại'], 学生: ['xuéshēng', 'xuésheng', 'thanh nhẹ'], 别人: ['biérén', 'biéren', 'thanh nhẹ'], 聪明: ['cōngmíng', 'cōngming', 'thanh nhẹ'], 关系: ['guānxì', 'guānxi', 'thanh nhẹ'], 边: ['biān', 'bian', 'đọc nhẹ khi đứng sau 东, 西, 南, 北'] };
const bare = w => w.replace(/\d$/, ''), plain = p => p.toLowerCase().normalize('NFC').replace(/[\s’'-]/g, ''), TAUGHT = ['the', 'ke'];
const own = l => [...l.words.map(w => w.ex), ...(l.review || []).map(r => r.ex), ...l.grammar.flatMap(g => [...g.ex, ...(g.fix ? [[g.fix.zh, g.fix.py]] : []), ...(g.bt ? [[g.bt.zh, g.bt.py]] : [])]), ...(l.compare || []).flatMap(c => c.rows.map(r => r.ex)), ...l.dialog.lines.map(x => x.slice(1)), ...l.skills.read, ...l.skills.hear.map(x => x.slice(1))];
// Mục có trong SAME thì xét riêng trước: chỉ nhận đúng cặp đã khai, kể cả khi trang ghi y hệt đề cương, vì chữ trên thẻ là 面条 chứ không phải 面条儿.
const reads = (zh, std, site) => SAME[zh] ? plain(SAME[zh][1]) === plain(std) && plain(SAME[zh][2]) === plain(site) : std.split('/').some(q => plain(q) === plain(site)) || (!!PINYIN[zh] && plain(PINYIN[zh][0]) === plain(std) && plain(PINYIN[zh][1]) === plain(site));
const siteWord = zh => SAME[zh]?.[0] || zh;
const solid = zh => zh.replace(/[^\u4e00-\u9fff]/g, '');

const match = (lessons, SENSES = match.SENSES) => {
  const bad = m => { throw Error('tools/hsk3: ' + m); }, cards = {}, by = {}, seen = new Set(), at = id => lessons.find(l => l.id === id);
  for (const l of lessons) { for (const w of l.words) cards[w.zh] = { l, w }; for (const [zh] of own(l)) for (const part of zh.split(/[，。？！、：；“”]/)) { const t = part.trim().split(/\s+/).map(solid); for (let i = 0; i < t.length; i++) for (let j = i, z = ''; j < t.length && j < i + 4; j++) seen.add(z += t[j]); } } // gộp cả từ mà bài tách làm hai, như 你 好
  for (const x of HSK3) (by[bare(x.word)] ||= []).push(x);
  const card = zh => cards[siteWord(zh)], levelOf = id => +at(id).level.slice(3);
  // Kiểm từng dòng của senses.tsv với nội dung bài.
  for (const s of SENSES) {
    const name = `${s.word} ${s.py}${s.extra ? ` (cấp ${s.level})` : ''}`, zh = bare(s.word), c = card(zh);
    if (!HSK3.some(x => x.word === s.word && x.py === s.py && (s.extra ? x.level < s.level : x.level === s.level))) bad(`không có trong đề cương: ${name}`);
    if (!['the', 'ke', 'neu', 'cau', 'khong'].includes(s.st)) bad(`tình trạng lạ: ${name}`);
    if (['the', 'ke', 'neu'].includes(s.st) && !at(s.lesson)) bad(`thiếu bài dạy: ${name}`);
    if (s.st === 'the' && (!c || c.l.id !== s.lesson || !reads(zh, s.py, c.w.py))) bad(`thẻ không khớp, có thể từ đã chuyển bài: ${name}`);
    if (s.st !== 'the' && s.st !== 'khong' && s.why && !JSON.stringify([at(s.lesson).grammar, at(s.lesson).compare, at(s.lesson).review]).includes(JSON.stringify(s.why).slice(1, -1))) bad(`không thấy lời giảng ở ${s.lesson}: ${name}`);
    if (s.st === 'ke' && !s.why) bad(`thiếu chỗ giảng: ${name}`);
    if (TAUGHT.includes(s.st)) {
      const [, id, text] = s.ex.match(/^([a-z0-9-]+): (.+)$/) || bad(`thiếu câu mẫu: ${name}`), x = at(id) && own(at(id)).find(e => e[0] === text); if (!x) bad(`không có câu “${text}” ở ${id}: ${name}`);
      if (!solid(text).includes(zh)) bad(`câu mẫu không có từ: ${name}`);
      const i = text.split(' ').findIndex(t => solid(t) === zh); if (i >= 0 && !reads(zh, s.py, x[1].split(' ')[i])) bad(`câu mẫu đọc ${x[1].split(' ')[i]}: ${name}`);
    } else if (s.ex) bad(`chưa dạy mà ghi câu mẫu: ${name}`);
  }
  const row = (x, s) => {
    const zh = bare(x.word), c = card(zh);
    if (!s && (by[zh].length > 1 || /\d$/.test(x.word))) bad(`${x.word} ${x.py} có nhiều nghĩa hoặc cách đọc, cần một dòng trong senses.tsv`);
    if (s) return { ...x, zh, pos: s.pos, vi: s.vi, st: s.st, card: s.st === 'the' ? { zh: c.w.zh, lesson: c.l.id, at: levelOf(c.l.id) } : null, lesson: s.lesson, at: TAUGHT.includes(s.st) ? levelOf(s.lesson) : 0 };
    if (!c) return { ...x, zh, st: seen.has(zh) ? 'cau' : 'khong', card: null, lesson: '', at: 0 };
    if (!reads(zh, x.py, c.w.py)) bad(`cách đọc lệch: ${x.word} ${x.py}, trang ghi ${c.w.py}`);
    return { ...x, zh, st: 'the', card: { zh: c.w.zh, lesson: c.l.id, at: levelOf(c.l.id) }, lesson: c.l.id, at: levelOf(c.l.id) };
  };
  return HSK3.map(x => row(x, SENSES.find(s => !s.extra && s.word === x.word && s.py === x.py)));
};
// Phần nghĩa mà đề cương xếp ở cấp cao hơn mục chính, như 给 1（2）. Không phải mục riêng nên không cộng vào 1.000.
match.extra = lessons => { match(lessons); return SENSES.filter(s => s.extra).map(s => ({ ...s, zh: bare(s.word), at: TAUGHT.includes(s.st) ? +lessons.find(l => l.id === s.lesson).level.slice(3) : 0 })); };
match.partial = table('partial.tsv').map(s => ({ word: s['mục'], py: s.pinyin, level: +s['cấp'], pos: s['từ loại'], vi: s['nghĩa còn thiếu'] }));
for (const p of match.partial) if (!HSK3.some(x => bare(x.word) === p.word && x.py === p.py && x.level === p.level)) throw Error('tools/hsk3/partial.tsv: không có trong đề cương: ' + p.word);
match.taught = r => TAUGHT.includes(r.st);
Object.assign(match, { SENSES, OLD, SAME, reads, bare, siteWord, PINYIN, HSK3 });
module.exports = match;

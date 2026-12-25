// Kiểm danh sách của chặng 2 (tools/hsk3/moves-2.tsv), tính ảnh hưởng tới từng bài, viết docs/hsk-3-0/ANH_HUONG_CHUYEN_TU.md. Không đổi nội dung trang, chỉ kiểm nội dung trang có đúng danh sách không. Chạy: node tools/plan-moves.js
// Ba nhóm không trộn vào nhau: chuyen = thẻ đang có, đổi bài; them = mục HSK 1 chưa có thẻ riêng; bu = từ HSK 2 bù cho bài bị thiếu.
// Mốc so sánh là bố cục d87b444 cất trong js/mock-bank.js, không phải nội dung hiện tại, nên chuyển từ thật rồi thì danh sách vẫn không đổi.
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
const LIMIT = { hsk1: [10, 16], hsk2: [10, 15], hsk3: [6, 13] }, ALL = 10; // đúng mức ở tests/content.test.js; test riêng canh để hai nơi không lệch nhau
const match = require('./hsk3/match.js'), { bare, siteWord, reads } = match, plan = require('./hsk3/plan-2.json');
const [, ...lines] = fs.readFileSync(path.join(__dirname, 'hsk3/moves-2.tsv'), 'utf8').trimEnd().split('\n'), KIND = ['chuyen', 'them', 'bu'];
const moves = lines.map(l => { const [kind, word, py, level, vi, from, to] = l.split('\t'); return { kind, word, py, level: +level, vi, from, to, zh: siteWord(bare(word)), name: `${word} ${py}` }; }), of = k => moves.filter(m => m.kind === k);
const baseline = () => { const { world, frozen } = require('../tests/lib/world.js'); return world(frozen(1)).LESSONS; };
const impact = (lessons = baseline()) => {
  const bad = [], by = Object.fromEntries(lessons.map(l => [l.id, l])), cardOf = zh => { const l = lessons.find(l => l.words.some(w => w.zh === zh)); return l && { lesson: l.id, w: l.words.find(w => w.zh === zh) }; };
  const [up, add, fills] = KIND.map(of); for (const m of moves) if (!KIND.includes(m.kind)) bad.push(`nhóm lạ: ${m.kind}`);
  const keys = moves.map(m => `${m.name} ${m.level}`); if (new Set(keys).size !== keys.length) bad.push('có mục bị lặp');
  for (const m of moves) if (!match.HSK3.some(x => x.word === m.word && x.py === m.py && x.level === m.level) || m.level !== (m.kind === 'bu' ? 2 : 1)) bad.push(`${m.name}: không đúng mục HSK ${m.level} của đề cương`);
  // Thẻ chuyển đi phải đúng chữ, đúng cách đọc, đúng nghĩa và đúng bài ở bản mốc.
  for (const m of up) { const c = cardOf(m.zh); if (c?.lesson !== m.from || !reads(bare(m.word), m.py, c.w.py) || c.w.vi !== m.vi) bad.push(`${m.name}: không khớp thẻ ở ${m.from} của bản mốc`); }
  // Mục nào cũng phải có nghĩa, vì người soạn bài và lần đối chiếu sau đều dựa vào đó để biết là nghĩa nào của chữ.
  for (const m of moves) if (!m.vi) bad.push(`${m.name}: chưa ghi nghĩa`);
  // Mục mới trùng chữ với thẻ đang có thì khác nghĩa hoặc khác cách đọc: không được chuyển thẻ kia, cũng không được tạo thẻ thứ hai, vì lịch ôn lưu theo chữ.
  const same = [...add, ...fills].filter(m => cardOf(m.zh)).map(m => ({ ...m, card: cardOf(m.zh) })); for (const m of same) if (reads(bare(m.word), m.py, m.card.w.py) || m.vi === m.card.w.vi) bad.push(`${m.name}: trang đã có thẻ cùng cách đọc hoặc cùng nghĩa, không phải mục mới`);
  const isCard = m => !same.some(x => x.name === m.name);
  const table = lessons.filter(l => up.some(m => m.from === l.id)).map(l => {
    const out = up.filter(m => m.from === l.id).map(m => m.zh), rev = (l.review || []).length, before = l.words.length, after = before - out.length, [least, most] = LIMIT[l.level], fill = fills.filter(m => m.to === l.id).map(m => m.zh);
    // Từ chuyển đi vẫn nằm trong bài dưới dạng gặp lại, nên tổng số từ của bài không giảm.
    return { id: l.id, title: l.title, before, out, after, rev, least, most, low: after < least, fill, end: after + fill.length, all: after + fill.length + rev + out.length };
  });
  for (const t of table) { if (t.end < t.least || t.end > t.most || t.all < ALL) bad.push(`${t.id}: còn ${t.end} từ mới, cần ${t.least} đến ${t.most}`); if (!t.low && t.fill.length) bad.push(`${t.id} không cần bù`); }
  for (const m of fills) if (!table.some(t => t.id === m.to && t.low)) bad.push(`${m.name}: ${m.to} không nằm trong nhóm thiếu`);
  const fresh = plan.moi.map(([id, title]) => { const a = up.filter(m => m.to === id), b = add.filter(m => m.to === id), n = a.length + b.filter(isCard).length; if (n < LIMIT.hsk1[0] || n > LIMIT.hsk1[1]) bad.push(`${id}: ${n} từ mới`); return { id, title, up: a, add: b, n }; });
  for (const m of [...up, ...add]) if (!fresh.some(l => l.id === m.to)) bad.push(`${m.name}: không có bài ${m.to}`);
  return { up, add, fills, same, table, fresh, isCard, bad, by };
};
// Danh sách ghi tay phải trùng với kết quả đối chiếu từng nghĩa trên một bố cục chưa chuyển từ. Trả về các chỗ lệch.
const agree = lessons => {
  const rows = match(lessons, match.OLD), key = r => `${r.word} ${r.py}`, want = { chuyen: rows.filter(r => r.level === 1 && r.card && r.card.at > 1).map(key), them: rows.filter(r => r.level === 1 && !r.card).map(key) }, spare = rows.filter(r => r.level === 2 && !r.card).map(key), bad = [];
  for (const k in want) { const got = of(k).map(m => m.name); bad.push(...want[k].filter(x => !got.includes(x)).map(x => `${k} thiếu ${x}`), ...got.filter(x => !want[k].includes(x)).map(x => `${k} thừa ${x}`)); }
  return { bad: [...bad, ...of('bu').filter(m => !spare.includes(m.name)).map(m => `bu: ${m.name} không phải mục HSK 2 đang thiếu thẻ`)], spare: spare.length };
};
// Nội dung thật đã đúng danh sách chưa: thẻ nào cũng nằm ở đúng một bài, đúng bài đã duyệt, đúng cách đọc. Thẻ chuyển còn phải giữ nguyên chữ, cách đọc, âm Hán Việt, nghĩa, và được gặp lại ở bài cũ. Câu mẫu được đổi khi câu cũ dùng từ chưa học.
const done = (lessons, old = baseline()) => {
  const bad = [], cards = {}, was = Object.fromEntries(old.flatMap(l => l.words.map(w => [w.zh, w]))), { isCard } = impact(old); for (const l of lessons) for (const w of l.words) (cards[w.zh] ||= []).push({ id: l.id, w });
  for (const m of moves) {
    if (!isCard(m)) { const s = match.SENSES.find(s => s.word === m.word && s.py === m.py && !s.extra); if (s?.st !== 'ke' || s.lesson !== m.to) bad.push(`${m.name}: phải được giảng ở ${m.to}`); if (cards[m.zh]?.some(c => c.id === m.to)) bad.push(`${m.name}: không được tạo thẻ thứ hai`); continue; }
    const c = cards[m.zh] || []; if (c.length !== 1 || c[0].id !== m.to) { bad.push(`${m.name}: phải có đúng một thẻ ở ${m.to}, đang ở ${c.map(x => x.id).join(' ') || 'không bài nào'}`); continue; }
    if (!reads(bare(m.word), m.py, c[0].w.py)) bad.push(`${m.name}: thẻ đọc ${c[0].w.py}`);
    if (m.kind === 'chuyen') { for (const k of ['zh', 'py', 'hv', 'vi']) if (c[0].w[k] !== was[m.zh][k]) bad.push(`${m.name}: thẻ bị đổi ${k} khi chuyển`); if (!lessons.find(l => l.id === m.from).review?.some(r => r.zh === m.zh)) bad.push(`${m.name}: ${m.from} không còn gặp lại từ này`); }
  }
  return bad;
};
module.exports = { impact, agree, done, moves, baseline, plan, LIMIT, ALL };
if (require.main === module) {
  const L = baseline(), { up, add, fills, same, table, fresh, isCard, bad, by } = impact(L), { bad: off, spare } = agree(L), live = require('../tests/lib/world.js').world().LESSONS, now = done(live, L), card = (ls, zh) => ls.flatMap(l => l.words).find(w => w.zh === zh), reworded = up.filter(m => card(live, m.zh).ex[0] !== card(L, m.zh).ex[0]); if (bad.length + off.length + now.length) { console.error([...bad, ...off, ...now].join('\n')); process.exit(1); }
  const low = table.filter(t => t.low), at = v => L.filter(l => l.level === v), cards = v => at(v).reduce((n, l) => n + l.words.length, 0), gone = v => up.filter(m => by[m.from].level === v).length, newCards = add.filter(isCard).length, told = match(L, match.OLD).filter(r => r.level === 1 && r.st === 'ke'), list = ms => ms.map(m => m.word).join(' ');
  const md = ['# Ảnh hưởng của việc chuyển từ ở chặng 2', '', 'File này do `tools/plan-moves.js` sinh ra từ danh sách ghi tay `tools/hsk3/moves-2.tsv`. **Chủ dự án duyệt phương án này ngày 25/12/2026. Nội dung đã soạn xong trên nhánh chặng 2, chưa đưa lên trang đang chạy.** Mỗi lần chạy, công cụ so nội dung thật với danh sách: thẻ nào cũng phải nằm ở đúng một bài, đúng bài đã duyệt.', '',
    'Mỗi dòng của danh sách ghi mục, pinyin, cấp, nghĩa, bài cũ, bài mới. Công cụ so từng dòng theo chữ, cách đọc và nghĩa với bố cục của bản d87b444. Mốc này cố định, nên số liệu “bây giờ” bên dưới là số trước chặng 2 và không đổi khi nội dung trang thay đổi.', '',
    '## Ba nhóm việc, không cộng lẫn', '', '| Nhóm | Số lượng | Nằm ở | Việc phải làm | Lịch ôn cũ |', '| --- | --- | --- | --- | --- |',
    `| Chuyển thẻ đang có lên HSK 1 | ${up.length} thẻ | ${table.length} bài cũ | Đổi bài, giữ nguyên thẻ | Giữ nguyên, vì lưu theo chữ |`,
    `| Mục HSK 1 chưa có thẻ riêng | ${add.length} mục, trong đó ${told.length} mục đã giảng bổ sung | ${fresh.length} bài mới | Soạn ${newCards} thẻ và ${add.length - newCards} mục giảng không tạo thẻ | Không liên quan |`,
    `| Từ HSK 2 bù cho bài bị thiếu | ${fills.length} từ | ${low.length} bài HSK 2 | Soạn mới | Không liên quan |`, '',
    `- ${told.length} mục đã có lời giảng và câu mẫu nhưng chưa có thẻ: ${told.map(r => `${r.word} (${r.lesson})`).join(', ')}. ${add.length - told.length} mục còn lại chưa có lời giảng kèm câu mẫu.`,
    `- Nếu chỉ chuyển đi mà không bù, ${low.length} bài tụt dưới số từ mới tối thiểu: ${low.map(t => t.id).join(', ')}.`, `- Đề cương HSK 2 còn ${spare} mục trang chưa có thẻ, đủ để bù ${fills.length} từ mà không phải bịa thêm từ.`, '- Vì vậy chặng 2 phải làm cả ba nhóm trong cùng một lần đưa lên trang. Giữ nguyên mức tối thiểu trong kiểm thử: 10 từ mới một bài ở HSK 1 và HSK 2, 6 ở HSK 3.', '',
    '## Mục mới trùng chữ với thẻ đang có', '', 'Lịch ôn, ghi chú, lỗi sai lưu theo chữ Hán. Nếu tạo thẻ thứ hai cùng chữ, người đã học thẻ cũ bị tính là đã biết từ mới, và lịch ôn hai từ lẫn vào nhau.', '', '| Mục mới | Nghĩa | Bài | Thẻ đang có | Cách làm |', '| --- | --- | --- | --- | --- |',
    ...same.map(m => `| ${m.name} | ${m.vi} | ${m.to} | ${m.zh} ${m.card.w.py} “${m.card.w.vi}” ở ${m.card.lesson} | Không chuyển thẻ cũ, không tạo thẻ mới. Giảng trong phần ngữ pháp của ${m.to}, có câu mẫu |`), '',
    '## Nhóm 1: từng bài có thẻ chuyển đi, và nhóm 3: từ bù', '', '| Bài | Tên | Từ mới bây giờ | Chuyển đi | Còn lại | Tối thiểu | Bù | Sau khi bù | Thẻ chuyển lên HSK 1 | Từ bù đề xuất |', '| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |',
    ...table.map(t => `| ${t.id} | ${t.title} | ${t.before} | ${t.out.length} | ${t.low ? `**${t.after}**` : t.after} | ${t.least} | ${t.fill.length || ''} | ${t.end} | ${t.out.join(' ')} | ${t.fill.join(' ')} |`), `| Cộng | ${table.length} bài | | ${up.length} | | | ${fills.length} | | | |`, '',
    'Từ chuyển đi vẫn xuất hiện ở bài cũ trong mục gặp lại, có câu mẫu, không tạo thẻ thứ hai. Hội thoại và bài đọc cũ giữ nguyên.', '', `${up.length} thẻ giữ nguyên chữ, cách đọc, âm Hán Việt và nghĩa. ${reworded.length} thẻ được thay câu mẫu trên thẻ, vì câu cũ dùng từ người học HSK 1 chưa gặp: ${reworded.map(m => m.zh).join(' ')}. Câu cũ vẫn còn ở mục gặp lại của bài cũ.`, '',
    `## Nhóm 1 và nhóm 2: ${fresh.length} bài HSK 1`, '', 'Đã soạn đúng cách chia này. Riêng bai-20 đổi tên thành “Gặp bác sĩ”, vì hsk3-13 đã tên là “Đi khám bệnh”.', '', '| Bài | Chủ đề | Từ mới của bài | Thẻ chuyển lên | Mục phải soạn |', '| --- | --- | --- | --- | --- |', ...fresh.map(l => `| ${l.id} | ${l.title} | ${l.n} | ${list(l.up)} | ${l.add.map(m => m.word + (isCard(m) ? '' : ` (${m.py}, chỉ giảng)`)).join(' ')} |`), `| Cộng | | ${up.length + newCards} | ${up.length} thẻ | ${add.length} mục |`, '',
    '## Nghĩa của các mục phải soạn', '', `${add.length + fills.length} mục của nhóm 2 và nhóm 3 đều đã ghi nghĩa. **Nghĩa do AI soạn, chưa có giáo viên duyệt.** 95 nghĩa bổ sung sau cùng đã so từng dòng với bộ từ điển mở complete-hsk-vocabulary (lấy nghĩa từ CC-CEDICT), trừ năm mục bộ đó không có: 这个, 那个, 哪个, 没事, 你好. Nghĩa in trên thẻ có thể ngắn hơn bảng này. Câu mẫu, lời giảng cũng do AI soạn. Âm thanh từ đơn lấy từ kho người đọc khi kho có, còn lại là giọng máy.`, '',
    '| Nhóm | Mục | Pinyin | Cấp | Nghĩa | Bài |', '| --- | --- | --- | --- | --- | --- |', ...[...add, ...fills].map(m => `| ${m.kind === 'bu' ? '3, từ bù' : isCard(m) ? '2, soạn thẻ' : '2, chỉ giảng'} | ${m.word} | ${m.py} | ${m.level} | ${m.vi} | ${m.to} |`), '',
    '## Số thẻ từng cấp', '', '| Cấp | Bài bây giờ | Thẻ bây giờ | Chuyển đi hoặc đến | Thẻ soạn mới | Bài sau chặng 2 | Thẻ sau chặng 2 |', '| --- | --- | --- | --- | --- | --- | --- |',
    ...[['hsk1', up.length, newCards, fresh.length], ['hsk2', -gone('hsk2'), fills.length, 0], ['hsk3', -gone('hsk3'), 0, 0]].map(([v, m, n, k]) => `| HSK ${v[3]} | ${at(v).length} | ${cards(v)} | ${m > 0 ? '+' : ''}${m} | ${n || ''} | ${at(v).length + k} | ${cards(v) + m + n} |`), '',
    `HSK 2 còn ${spare - fills.length} mục để lại cho chặng 3.`, ''];
  fs.writeFileSync(path.join(root, 'docs/hsk-3-0/ANH_HUONG_CHUYEN_TU.md'), md.join('\n') + '\n' + fs.readFileSync(path.join(__dirname, 'hsk3/plan-2-rules.md'), 'utf8'));
  console.log(`chuyển ${up.length} thẻ từ ${table.length} bài; thêm ${add.length} mục (${newCards} thẻ); bù ${fills.length} từ cho ${low.length} bài`);
}

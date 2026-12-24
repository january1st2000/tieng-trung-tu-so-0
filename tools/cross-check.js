// Trích toàn bộ kiến thức của 63 bài thành một cơ sở dữ liệu và dò mâu thuẫn chéo giữa các bài.
//   node tools/cross-check.js [file.json]      in báo cáo Markdown ra màn hình, ghi cơ sở dữ liệu vào file.json nếu có
// Máy chỉ tìm chỗ đáng ngờ. Đa âm, đa nghĩa phải do người đọc quyết định: chỗ đã xét ghi ở tools/cross-check-ok.json.
const fs = require('fs'), path = require('path'), { pinyin } = require('pinyin-pro');
for (const f of require('./content-files.js')) require('../js/' + f + '.js');
require('../js/core.js'); require('../js/audio.js');
const T = globalThis.TT, L = T.LESSONS, bare = z => z.replace(/ /g, ''), han = z => z.replace(/[^\u4e00-\u9fff]/g, '');
const OK = fs.existsSync(path.join(__dirname, 'cross-check-ok.json')) ? JSON.parse(fs.readFileSync(path.join(__dirname, 'cross-check-ok.json'))) : {};

/* ---------- Trích xuất ---------- */
const words = L.flatMap((l, n) => l.words.map(w => ({ ...w, level: l.level, lesson: l.id, n, audio: `audio/tu/${T.wordKey(w.zh)}.mp3` })));
const sents = [], add = (l, n, where, [zh, py, vi], more) => sents.push({ lesson: l.id, level: l.level, n, where, zh, py, vi, audio: `audio/cau/${T.sentenceKey(zh)}.mp3`, ...more });
L.forEach((l, n) => {
  l.words.forEach(w => add(l, n, 'ví dụ của ' + w.zh, w.ex));
  l.dialog.lines.forEach(([who, ...s], i) => add(l, n, `hội thoại câu ${i + 1}`, s, { who }));
  l.grammar.forEach(g => { g.ex.forEach((s, i) => add(l, n, `ngữ pháp “${g.title}” ví dụ ${i + 1}`, s)); add(l, n, `ngữ pháp “${g.title}” câu sửa`, [g.fix.zh, g.fix.py, g.fix.vi]); add(l, n, `ngữ pháp “${g.title}” bài luyện`, [g.bt.zh, g.bt.py, g.bt.vi]); });
  l.compare?.forEach(c => c.rows.forEach(r => add(l, n, `bảng phân biệt “${c.title}”`, r.ex)));
  l.skills.hear.forEach(([who, ...s], i) => add(l, n, `đoạn nghe câu ${i + 1}`, s, { who }));
  l.skills.read.forEach((s, i) => add(l, n, `đoạn đọc câu ${i + 1}`, s));
});
const grammar = L.flatMap((l, n) => l.grammar.map(g => ({ lesson: l.id, level: l.level, n, title: g.title, pattern: g.pattern, body: g.body, note: g.note || '', more: g.more, bad: g.fix.bad, good: g.fix.zh, why: g.fix.why, quiz: { q: g.bt.q, right: g.bt.zh, wrong: g.bt.no, why: g.bt.why } })));
const questions = [
  ...T.INTRO.flatMap(l => l.quiz.map(q => ({ lesson: l.id, kind: 'làm quen', q: q.q, right: q.a, options: q.options, why: q.why }))),
  ...grammar.map(g => ({ lesson: g.lesson, kind: 'ngữ pháp', q: g.quiz.q, right: g.quiz.right, options: [g.quiz.right, ...g.quiz.wrong], why: g.quiz.why })),
  ...L.flatMap(l => [['nghe', 'hq', 'hear'], ['đọc', 'rq', 'read']].flatMap(([kind, k, src]) => l.skills[k].map(([q, at, right, ...no]) => ({ lesson: l.id, kind, q, right, options: [right, ...no], why: l.skills[src][at].at(-1) })))),
];
const db = { words, glossOnly: Object.values(T.GLOSS).filter(g => !words.some(w => w.zh === g.zh)), sentences: sents, grammar, questions };
if (process.argv[2]) fs.writeFileSync(process.argv[2], JSON.stringify(db, null, 1));

/* ---------- Dò chéo ---------- */
const out = [], sec = (title, how, rows) => { const key = title.split('.')[0], ok = OK[key] || {}, open = rows.filter(r => !ok[r[0]]), seen = rows.filter(r => ok[r[0]]); out.push({ key, title, how, open, seen: seen.map(r => [...r, ok[r[0]]]) }); };
const group = (xs, f) => { const m = new Map(); for (const x of xs) { const k = f(x); m.set(k, [...(m.get(k) || []), x]); } return m; };
const where = xs => [...new Set(xs.map(x => `${x.lesson}`))].slice(0, 6).join(', ');

// 1. pinyin của một từ trong các câu
const toks = sents.flatMap(s => { const p = s.py.split(' '); return s.zh.split(' ').map((t, i) => ({ w: T.bare(t), py: (p[i] || '').toLowerCase(), s, i, lesson: s.lesson })).filter(x => x.w); });
sec('1. Một từ, nhiều pinyin trong câu', 'So pinyin từng từ trong mọi câu với chú thích của từ đó.', [...group(toks, t => t.w)].flatMap(([w, xs]) => { const g = group(xs, x => x.py), std = T.GLOSS[w]?.py.toLowerCase().replace(/ /g, ''); return [...g].filter(([p]) => p.replace(/ /g, '') !== std).map(([p, ys]) => [`${w}/${p}`, `chuẩn ${std}`, `${ys.length} chỗ: ${where(ys)}`, bare(ys[0].s.zh)]); }));
// 2. nghĩa
sec('2. Từ dạy và chú thích lệch nghĩa hoặc pinyin', 'So thẻ từ với bảng chú thích dùng khi bấm vào từ.', words.filter(w => { const g = T.GLOSS[w.zh]; return !g || g.vi !== w.vi || g.py !== w.py; }).map(w => [w.zh, w.lesson, `${w.py} ${w.vi}`, `${T.GLOSS[w.zh]?.py} ${T.GLOSS[w.zh]?.vi}`]));
sec('3. Cùng câu, khác bản dịch hoặc pinyin', 'Gom các câu có chữ Hán giống hệt nhau.', [...group(sents, s => han(s.zh))].filter(([, xs]) => new Set(xs.map(x => x.vi.toLowerCase().replace(/[.!?]/g, ''))).size > 1 || new Set(xs.map(x => x.py.toLowerCase().replace(/ /g, ''))).size > 1).map(([z, xs]) => [z, xs.map(x => `${x.lesson}: ${x.vi}`).join(' / '), [...new Set(xs.map(x => x.py))].length > 1 ? 'pinyin cũng khác' : '']));
// 4. câu bị coi là sai mà lại dùng đúng nơi khác
const good = new Map(sents.map(s => [han(s.zh), s])), bads = grammar.flatMap(g => [[g.bad, 'câu sai hay gặp', g], ...g.quiz.wrong.map(b => [b, 'đáp án sai', g])]);
sec('4. Câu ghi là sai nhưng là câu đúng ở chỗ khác', 'Đáp án sai có thể đúng ngữ pháp mà sai nghĩa; phải đọc từng câu hỏi.', bads.filter(([b]) => good.has(han(b))).map(([b, k, g]) => [han(b), `${g.lesson}, ${k}`, `câu hỏi: ${g.quiz.q}`, `đúng ở ${good.get(han(b)).lesson}, ${good.get(han(b)).where}`]));
// 5. quy tắc tuyệt đối
const ABS = /(?:chỉ|luôn|mọi|không bao giờ|không được|bắt buộc|phải|tất cả|đều|không dùng|không đặt|không thể|không có)[^.;:]*/gi;
sec('5. Quy tắc viết theo lối tuyệt đối', 'Mọi câu giảng có chữ chỉ, luôn, phải, không dùng… để người đọc so với ví dụ ở các bài khác.', grammar.flatMap(g => [['giảng', g.body], ['lưu ý', g.note], ['điều kiện', g.more], ['vì sao', g.why], ['bài luyện', g.quiz.why]].flatMap(([k, t]) => (t.split(/(?<=[.;])\s/).filter(x => x.match(ABS))).map(x => [`${g.lesson}|${g.title}|${k}|${T.hash(x)}`, x]))));
// 6. từ gặp trước khi học
const first = new Map(words.map(w => [w.zh, w])), early = new Map();
for (const t of toks) { const w = first.get(t.w); if (w && w.n > t.s.n) { const k = `${t.s.lesson}/${t.w}`; early.set(k, [k, `dạy ở ${w.lesson}`, `${(early.get(k)?.[2] || 0) * 1 + 1}`, bare(t.s.zh)]); } }
sec('6. Từ dùng trước bài dạy', 'Bấm vào từ vẫn hiện nghĩa. Bộ kiểm thử cho tối đa hai từ mỗi bài.', [...early.values()]);
// 7. đa âm
const POLY = '了得地着过还长行都教为好会没重要只种空系相差发当中間间数乐觉调转分假干背便划更倒';
sec('7. Chữ đa âm: các cách đọc trên trang', 'Mỗi cách đọc của một chữ đa âm và từ chứa nó, để đọc lại theo ngữ cảnh.', [...POLY].flatMap(c => { const m = group(toks.filter(t => t.w.includes(c)), t => { const cs = [...t.w], ps = pinyin(t.w, { type: 'array' }); return T.GLOSS[t.w] ? `${t.w}(${T.GLOSS[t.w].py})` : `${t.w}(${ps.join('')})`; }); return m.size ? [[c, [...m].map(([k, xs]) => `${k}×${xs.length}`).join(', ')]] : []; }));
// 8. pinyin máy độc lập
sec('8. Pinyin câu khác thư viện độc lập', 'So với pinyin-pro sau khi bỏ dấu thanh và gộp vần 儿. Dấu thanh được đối chiếu riêng trong tests/content.test.js.', sents.filter(s => { const n = t => T.strip(t.toLowerCase()).replace(/[^a-zü]/g, ''), auto = n(pinyin(han(s.zh))).replace(/(dian|na|zhe|hui)er/g, '$1r').replace(/shui(?=$|yi|de|jiao|dou)/g, x => (/谁/.test(s.zh) ? 'shei' : x)); return auto !== n(s.py).replace(/shei/g, 'shei'); }).map(s => [han(s.zh), `${s.lesson}, ${s.where}`, s.py, pinyin(han(s.zh))]));
// 9. câu hỏi
sec('9. Câu hỏi trùng lựa chọn hoặc hai đáp án giống nghĩa', '', questions.filter(q => new Set(q.options.map(o => o.toLowerCase().replace(/ /g, ''))).size < q.options.length).map(q => [`${q.lesson}/${q.q}`, q.options.join(' / ')]));
// 10. nghĩa chồng nhau
sec('10. Hai từ khác nhau có cùng nghĩa tiếng Việt', 'Cần giải thích khác biệt hoặc tránh đứng chung một câu hỏi.', [...group(words, w => w.vi.toLowerCase())].filter(([, xs]) => xs.length > 1).map(([v, xs]) => [xs.map(x => x.zh).join('/'), v, xs.map(x => x.lesson).join(', ')]));
sec('11. Từ không có nghĩa khi bấm vào', '', [...new Set(toks.filter(t => !T.GLOSS[t.w]).map(t => t.w))].map(w => [w]));
sec('12. File âm thanh thiếu', '', [...words, ...sents].filter(x => !fs.existsSync(path.join(__dirname, '..', x.audio))).map(x => [x.zh, x.lesson]));

const c = t => String(t).replace(/\|/g, '¦').replace(/\n/g, ' '), tb = (h, rows) => rows.map(r => `| ${[...r, ...Array(h - r.length).fill('')].map(c).join(' | ')} |`).join('\n');
const table = (rows, head) => { const h = Math.max(...rows.map(r => r.length)); return `| ${Array.from({ length: h }, (_, i) => head[i] || '').join(' | ')} |\n|${' --- |'.repeat(h)}\n${tb(h, rows)}`; };
const by = lv => [lv.toUpperCase().replace('HSK', 'HSK '), L.filter(l => l.level === lv).length, words.filter(w => w.level === lv).length, grammar.filter(g => g.level === lv).length, sents.filter(s => s.level === lv).length];
console.log(`# Kiểm định chéo

Sinh tự động bởi \`tools/cross-check.js\`. Phần nhận định của người soát nằm ở CONTENT_CORRECTIONS.md.

## Số liệu trích từ mã nguồn

${table([['Làm quen', T.INTRO.length, '', '', ''], ...['hsk1', 'hsk2', 'hsk3'].map(by), ['Tổng', T.INTRO.length + L.length, words.length, grammar.length, sents.length]], ['Cấp độ', 'Bài học', 'Lượt thẻ từ', 'Câu luyện ngữ pháp', 'Câu tiếng Trung'])}

Từ duy nhất ${new Set(words.map(w => w.zh)).size}, từ chỉ có chú thích ${db.glossOnly.length}, câu hỏi soạn sẵn ${questions.length}. Từ loại của từng từ nằm ở js/word-info.js.

## Kết quả dò

${table(out.map(s => [s.title, s.open.length, s.seen.length]), ['Phép dò', 'Còn phải xét', 'Đã xét, giữ nguyên'])}

${out.map(s => `### ${s.title}\n\n${s.how}\n\n${s.open.length ? table(s.open, ['Mục']) : 'Không còn mục nào phải xét.'}${s.seen.length ? `\n\nĐã xét:\n\n${table(s.seen, ['Mục'])}` : ''}`).join('\n\n')}
`);
if (require.main === module) process.stderr.write(out.map(s => `${s.title}: ${s.open.length} (${s.seen.length} đã xét)`).join('\n') + '\n');

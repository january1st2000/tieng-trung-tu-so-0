// Xuất nội dung từng bài ra Markdown để người soát đọc.  node tools/dump-lessons.js <thư mục ra>
// In kèm số đếm thật của toàn giáo trình, dùng cho docs/audit.
const fs = require('fs'), path = require('path');
for (const f of require('./content-files.js')) require(`../js/${f}.js`); require('../js/core.js');
const TT = globalThis.TT, out = path.resolve(process.argv[2]), n = { bài: 0, từ: 0, 'cấu trúc ngữ pháp': 0, 'ví dụ của từ': 0, 'ví dụ ngữ pháp': 0, 'hội thoại': 0, 'câu thoại': 0, 'câu đoạn nghe': 0, 'câu đoạn đọc': 0, 'câu hỏi nghe, đọc': 0, 'câu hỏi làm quen': 0 };
fs.mkdirSync(out, { recursive: true });
const rows = [], put = (l, t) => { fs.writeFileSync(path.join(out, l.id + '.md'), t); n.bài++; };
for (const l of TT.INTRO) { n['câu hỏi làm quen'] += l.quiz.length; put(l, `# ${l.id} ${l.title}\n${l.goal}\n\n` + JSON.stringify({ blocks: l.blocks, quiz: l.quiz }, null, 1)); }
for (const l of TT.LESSONS) {
  const s = l.skills, ex = e => `${e[0]} | ${e[1]} | ${e[2]}`;
  n.từ += l.words.length; n['ví dụ của từ'] += l.words.length; n['cấu trúc ngữ pháp'] += l.grammar.length; n['ví dụ ngữ pháp'] += l.grammar.flatMap(g => g.ex).length;
  n['hội thoại']++; n['câu thoại'] += l.dialog.lines.length; n['câu đoạn nghe'] += s.hear.length; n['câu đoạn đọc'] += s.read.length; n['câu hỏi nghe, đọc'] += s.hq.length + s.rq.length;
  const q = ([t, at, ok, ...no]) => `- ${t} → ĐÚNG: ${ok} | sai: ${no.join(' ; ')} | căn cứ câu ${at}`;
  put(l, `# ${l.id} (${l.level}, bài ${l.no}) ${l.title}\nMục tiêu: ${l.goal}\nBiển: ${l.sign}\n${l.tip ? 'Lưu ý đọc: ' + l.tip + '\n' : ''}
## Từ mới (chữ | pinyin | nghĩa | Hán Việt || ví dụ)\n${l.words.map(w => `- ${w.zh} | ${w.py} | ${w.vi} | ${w.hv || '—'} || ${ex(w.ex)}`).join('\n')}${l.review?.length ? `\n## Từ gặp lại (vai trò)\n${l.review.map(r => `- ${r.zh}${r.py ? ' ' + r.py + ' ' + r.vi : ''} (${r.role}) || ${ex(r.ex)}`).join('\n')}` : ''}
## Hội thoại: ${l.dialog.scene}\n${l.dialog.lines.map(d => `${d[0]}: ${ex(d.slice(1))}`).join('\n')}
## Ngữ pháp\n${l.grammar.map(g => `### ${g.title}\nCông thức: ${g.pattern}\n${g.body}\n${g.more || ''}\n${g.ex.map(e => '- ' + ex(e)).join('\n')}\nCâu “chưa đúng”: ${g.fix.bad} → ${ex([g.fix.zh, g.fix.py, g.fix.vi])} | vì: ${g.fix.why}\nBài tập: ${g.bt.q} → ĐÚNG: ${ex([g.bt.zh, g.bt.py, g.bt.vi])} | nhiễu: ${g.bt.no.join(' ; ')} | vì: ${g.bt.why}`).join('\n')}${(l.compare || []).map(c => `\n## Phân biệt: ${c.title || ''}\n${c.rows.map(r => `- ${r.zh || r.w || ''}: ${r.vi || r.use || ''} || ${ex(r.ex)}`).join('\n')}\n${c.note || ''}`).join('')}
## Nghe\n${s.hear.map((d, i) => `${i}. ${d[0]}: ${ex(d.slice(1))}`).join('\n')}\n${s.hq.map(q).join('\n')}
## Đọc\n${s.read.map((d, i) => `${i}. ${ex(d)}`).join('\n')}\n${s.rq.map(q).join('\n')}\n`);
}
fs.writeFileSync(path.join(out, 'tu-phu.md'), '# Từ phụ (không dạy riêng, chỉ có chú thích)\n' + TT.EXTRA.map(e => '- ' + e.filter(Boolean).join(' | ')).join('\n') + '\n');
console.log(n);

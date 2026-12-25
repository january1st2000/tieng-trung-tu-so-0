// Kiểm bảng ngữ pháp tools/hsk3/grammar.tsv với nội dung thật rồi viết docs/hsk-3-0/DOI_CHIEU_NGU_PHAP.md. Chạy: node tools/build-grammar.js
// Cột “giảng ở”: np:bài/số là phần giảng, pb:bài/số là bảng phân biệt, the:bài/từ là thẻ từ. Cột “đã tìm”: mẫu tìm trong mọi câu của 59 bài giao tiếp, phải không ra câu nào.
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
const ST = { 'da-giang': 'Đã giảng', 'giang-muon': 'Giảng muộn', 'moi-gap': 'Mới gặp', 'chua-du': 'Giảng chưa đủ', 'chua-co': 'Chưa có' };
const [head, ...lines] = fs.readFileSync(path.join(__dirname, 'hsk3/grammar.tsv'), 'utf8').trimEnd().split('\n').map(l => l.split('\t')), rows = lines.map(l => Object.fromEntries(head.map((h, i) => [h, l[i] || ''])));
const flat = t => t.replace(/ /g, ''), id = r => `HSK ${r['cấp']} mục ${r['mục']}`;
const sentences = l => [...l.words.map(w => w.ex), ...(l.review || []).map(r => r.ex), ...l.grammar.flatMap(g => [...g.ex, ...(g.fix ? [[g.fix.zh]] : []), ...(g.bt ? [[g.bt.zh]] : [])]), ...(l.compare || []).flatMap(c => c.rows.map(r => r.ex)), ...l.dialog.lines.map(x => x.slice(1)), ...l.skills.read, ...l.skills.hear.map(x => x.slice(1))].map(x => flat(x[0]));
const audit = lessons => {
  const by = Object.fromEntries(lessons.map(l => [l.id, l])), all = lessons.flatMap(l => sentences(l).map(t => [l.id, t])), level = l => +by[l].level.slice(3), bad = [];
  const out = rows.map(r => {
    const err = m => bad.push(`${id(r)}: ${m}`), st = r['tình trạng'], refs = r['giảng ở'].split(' ').filter(Boolean).map(x => {
      const [, kind, lesson, what] = x.match(/^(np|pb|the):([a-z0-9-]+)\/(.+)$/) || [], l = by[lesson]; if (!l) return err(`không hiểu ${x}`);
      const hit = kind === 'np' ? l.grammar[what - 1] : kind === 'pb' ? (l.compare || [])[what - 1] : l.words.find(w => w.zh === what); if (!hit) return err(`không có ${x}`);
      return { kind, lesson, level: level(lesson), name: kind === 'the' ? `thẻ ${what} “${hit.vi}”` : `${kind === 'np' ? 'phần giảng' : 'bảng'} “${hit.title}”`, exercise: kind === 'np' && !!hit.bt };
    }).filter(Boolean);
    if (!ST[st]) err(`tình trạng lạ ${st}`);
    if (['da-giang', 'giang-muon', 'chua-du'].includes(st) && !refs.length) err('thiếu chỗ giảng'); if (['moi-gap', 'chua-co'].includes(st) && refs.length) err('đã có chỗ giảng thì không thể ghi là mới gặp hoặc chưa có');
    const late = refs.some(x => x.level > +r['cấp']); if (st === 'da-giang' && late) err('có phần giảng ở cấp muộn hơn'); if (st === 'giang-muon' && !late) err('mọi phần giảng đều đúng cấp');
    if (st === 'chua-du' && !/[Tt]hiếu|[Cc]hưa|Mới/.test(r['ghi chú'])) err('chưa ghi còn thiếu gì');
    if (st === 'chua-co' ? r['câu mẫu'] : !r['câu mẫu']) err('câu mẫu không hợp với tình trạng');
    if (r['câu mẫu']) { const [l, t] = r['câu mẫu'].split(': '); if (!by[l] || !sentences(by[l]).includes(flat(t))) err(`không có câu “${t}” ở ${l}`); }
    if (r['đã tìm']) { const re = new RegExp(r['đã tìm']), hit = all.filter(x => re.test(x[1])); if (hit.length) err(`ghi là chưa có, nhưng tìm thấy ${hit.slice(0, 3).map(x => x.join(' ')).join('; ')}`); } else if (st === 'chua-co' && !r['ghi chú']) err('chưa ghi đã tìm thế nào');
    return { ...r, st, refs, exercise: refs.length ? [...new Set(refs.filter(x => x.exercise).map(x => x.lesson))] : [] };
  });
  return { rows: out, bad };
};
module.exports = { audit, ST };
if (require.main === module) {
  for (const f of require('./content-files.js')) require(`../js/${f}.js`);
  const { rows: got, bad } = audit(globalThis.TT.LESSONS); if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
  const n = (v, st) => got.filter(r => (!v || +r['cấp'] === v) && (!st || r.st === st)).length, K = Object.keys(ST), cell = t => t.replace(/\|/g, '\\|');
  const where = r => r.refs.map(x => `${x.lesson}: ${x.name}`).join('<br>'), practice = r => !r.refs.length ? '' : r.exercise.length ? r.exercise.join(', ') : r.refs.every(x => x.kind === 'the') ? 'Câu hỏi về từ' : 'Chưa có bài tập riêng';
  const md = ['# Đối chiếu ngữ pháp với đề cương HSK 3.0, cấp 1 đến 3', '', 'File này do `tools/build-grammar.js` sinh ra từ bảng ghi tay `tools/hsk3/grammar.tsv`. Muốn sửa thì sửa bảng ghi tay rồi chạy lại.', '',
    'Danh sách 244 mục (70, 78, 96) đã so bằng mắt với file gốc ngày 25/12/2026. Hai chỗ bản chép cộng đồng khác file gốc: HSK 3 mục 6 thừa 打开 và 看见, HSK 1 mục 63 gọi 了 bằng tên khác. Bảng dưới theo file gốc.', '',
    'Tình trạng do AI đọc từng phần giảng và từng câu rồi ghi. Chưa có giáo viên xem lại. Đề cương đánh số các cách dùng của cùng một chữ (呢1, 呢2, 呢3) mà không kèm ví dụ, nên các mục đó xét theo cách hiểu thông thường.', '',
    '- **Đã giảng**: mọi phần của mục có lời giảng và câu mẫu, ở đúng cấp hoặc sớm hơn.', '- **Giảng muộn**: đủ lời giảng, nhưng ít nhất một phần nằm ở cấp cao hơn đề cương.', '- **Giảng chưa đủ**: có lời giảng cho một phần. Ghi chú nói rõ còn thiếu gì.', '- **Mới gặp**: có câu mẫu, chưa có lời giảng.', '- **Chưa có**: không có lời giảng lẫn câu mẫu.', '',
    'Lời giảng là phần giảng ngữ pháp, bảng phân biệt, hoặc thẻ từ khi mục chỉ là danh sách từ. Công cụ kiểm từng dòng: chỗ giảng và câu mẫu có thật, cấp của chỗ giảng khớp với tình trạng. Với mục “Chưa có”, công cụ tìm lại mẫu câu trong mọi câu của 59 bài giao tiếp và phải không thấy.', '',
    `| Cấp | Số mục | ${K.map(k => ST[k]).join(' | ')} |`, `| --- | --- | ${K.map(() => '---').join(' | ')} |`, ...[1, 2, 3].map(v => `| HSK ${v} | ${n(v)} | ${K.map(k => n(v, k)).join(' | ')} |`), `| Cộng | ${n()} | ${K.map(k => n(0, k)).join(' | ')} |`, '',
    'Cột Bài tập ghi bài có câu luyện riêng cho phần giảng đó. “Câu hỏi về từ” nghĩa là chỉ có câu hỏi nghĩa và mặt chữ của thẻ.',
    ...[1, 2, 3].flatMap(v => ['', `## HSK ${v}`, '', '| Mục | Nội dung | Tình trạng | Giảng ở | Câu mẫu | Bài tập | Ghi chú |', '| --- | --- | --- | --- | --- | --- | --- |', ...got.filter(r => +r['cấp'] === v).map(r => `| ${[r['mục'], r['nội dung'], ST[r.st], where(r), r['câu mẫu'], practice(r), r['ghi chú']].map(cell).join(' | ')} |`)]), ''];
  fs.writeFileSync(path.join(root, 'docs/hsk-3-0/DOI_CHIEU_NGU_PHAP.md'), md.join('\n'));
  for (const v of [1, 2, 3, 0]) console.log(v || 'cộng', n(v), K.map(k => `${ST[k]} ${n(v, k)}`).join(', '));
}

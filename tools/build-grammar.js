// Kiểm bảng ngữ pháp tools/hsk3/grammar.tsv với nội dung thật rồi viết docs/hsk-3-0/DOI_CHIEU_NGU_PHAP.md. Chạy: node tools/build-grammar.js
// Cột “giảng ở”: np:bài/số là phần giảng, pb:bài/số là bảng phân biệt, the:bài/từ là thẻ từ. Cột “đã tìm”: mẫu tìm trong mọi câu của các bài giao tiếp, phải không ra câu nào.
// Cột “bài tập”: bài/số của phần giảng có câu luyện đúng mục này. Ghi tay từng mục, không suy ra từ cột “giảng ở”: một phần giảng nhắc nhiều điểm nhưng câu luyện thường chỉ luyện một điểm.
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
const ST = { 'da-giang': 'Đã giảng', 'giang-muon': 'Giảng muộn', 'moi-gap': 'Mới gặp', 'chua-du': 'Giảng chưa đủ', 'chua-co': 'Chưa có' };
const [head, ...lines] = fs.readFileSync(path.join(__dirname, 'hsk3/grammar.tsv'), 'utf8').trimEnd().split('\n').map(l => l.split('\t')), rows = lines.map(l => Object.fromEntries(head.map((h, i) => [h, l[i] || ''])));
const flat = t => t.replace(/ /g, ''), id = r => `HSK ${r['cấp']} mục ${r['mục']}`;
const sentences = l => [...l.words.map(w => w.ex), ...(l.review || []).map(r => r.ex), ...l.grammar.flatMap(g => [...g.ex, ...(g.fix ? [[g.fix.zh]] : []), ...(g.bt ? [[g.bt.zh]] : [])]), ...(l.compare || []).flatMap(c => c.rows.map(r => r.ex)), ...l.dialog.lines.map(x => x.slice(1)), ...l.skills.read, ...l.skills.hear.map(x => x.slice(1))].map(x => flat(x[0]));
// Chữ mà đáp án đúng của câu luyện phải có: một trong các từ nếu mục là danh sách từ, đủ mọi vế nếu mục là khung câu có dấu ……. Mục chỉ gọi tên loại câu thì không có gì để so.
const needs = t => {
  const [, a, b] = t.match(/^(?:(.*?)：)?(.*)$/), han = x => x.match(/[\u4e00-\u9fff]+/g) || [];
  if (/……/.test(b) && !/[/+]/.test(b)) return { every: han(b.split('：').pop().replace(/（.*?）/g, '')) }; // chỉ lấy khung câu, bỏ lời gọi tên đứng trước dấu hai chấm
  return /(名词|动词|代词|量词|副词|助词)$|^引出|^连接/.test(a || '') || (!a && /、/.test(b) && !/作.语/.test(b)) ? { some: [...han(b.replace(/（.*?）/g, '')), ...han(b.replace(/[（）]/g, ''))] } : {};
};
// Các từ mà một mục danh sách kể ra, để kiểm từng từ có nơi dạy. Mục gọi tên loại câu, loại cụm hay cách diễn đạt thì không phải danh sách từ.
const listed = t => { const [, a, b] = t.match(/^(?:(.*?)：)?(.*)$/); return /短语|句$|作.语|表示法|[+]|……/.test(b) || (a ? !/词$|^引出|^连接/.test(a) : !/、|^.{1,3}$/.test(b)) ? [] : b.replace(/（.*?）/g, '').split(/[、/]/).map(w => w.replace(/[^\u4e00-\u9fff]/g, '')).filter(Boolean); };
const taught = (kind, x) => flat(kind === 'np' ? [x.title, x.pattern, x.body, x.note, x.more, ...x.ex.map(e => e[0]), x.fix?.zh].join('|') : kind === 'pb' ? [x.title, ...x.rows.flatMap(r => [r.pattern, r.when, r.ex[0]])].join('|') : x.zh);
// Mục ghi thành công thức có dấu + thì câu mẫu và đáp án câu luyện phải đủ từng thành phần, không chỉ có chữ của mục. Mẫu ghi tay, chỉ nhận từ vựng đang dùng trong các câu đó. Thêm bài tập cho mục công thức khác thì phải thêm mẫu.
const NUM = '[一两三四五六七八九十]+[个本张条杯件位只家块]', FORM = {
  '1.41': /.(一下|[一两三]次)/, '1.54': /^.*(前|后|里|外|上|下|旁|东|西|南|北)(面|边)是./, '1.55': new RegExp(`(里|外|上|下|前|后|面|边|中间).*有${NUM}.`), '1.58': new RegExp(`^.+给(我们|我|你|他|妹妹|弟弟)${NUM}.`), '1.64': /(在|正在)(打|买|找|看|洗|开)./, '1.65': /(在|正在)(打|买|找|看|洗|开).+呢$/, '1.68': /第[一二三四五六七八九十]+[个本课天]?./,
  '2.48': /(做|坐|喝|吃|听|看|学)(错|懂|好|会|完)/, '2.52': /(唱|写|说|做|跑)得(很|不|真|非常)./, '2.61': /^[^比]+比[^比]+(贵|冷|热|高|大)$/, '2.62': new RegExp(`比.+(贵|冷|热|高|大|小)(得多|多了|一点儿|[一两三四五六七八九十]+岁)$`),
  '2.49': /[进出上下回过拿][来去]/, '2.50': /[走跑](上|下|进|出|过|回)[^来去]/, '2.51': /[走拿跑](上|下|进|出|过|回|起)[来去]/, '2.54': /(大|小)[一两三四五六七八九十]+岁$/, '2.60': /(口|上|里|面|边)(坐|站|写|放)着../, '2.63': /有.+(这么|那么)(高|大|冷|热|远)(吗|了)?$/,
  '2.64': /比[^比]+(走|唱|吃)得(快|好)$|(走|唱|吃)得比.+(快|好)$/, '2.67': new RegExp(`(送|卖)给(我|你|他|妈妈)${NUM}.`), '2.73': /(下|听|唱)着./, '2.75': /在[一二三四五六七八九十]+楼$/, '2.77': /[十百千万]多[个名]./, '2.78': /[一两三四五六七八九十](个|年)多/,
  '2.66': /^.+(请|让|叫)(我们|我|你|他|同事|朋友|客户)(喝|吃|看|写)(茶|咖啡|药|晚饭|书|电影|作业|汉字|名字)/, '2.72': /(开|坐|站|穿|拿)着/, '3.61': /(听|看|买|吃|做)(得|不)(懂|见|到|完)/, '3.63': /.(极了|坏了)/, '3.67': /把.+(放|挂|写|送)(在|到)./,
  '3.70': /^.+被[^了]+(走|完|吃|坏)了/, '3.72': /(坐|站|笑|听)着(看|说|吃|做)/, '3.74': /^[^跟]+跟[^跟]+[^不]一样$/, '3.75': /(跟|和).+一样(高|大|热|冷|贵)/, '3.81': /(唱|做|写|说|打|开).{1,3}\1得./,
  '3.59': /[哭笑唱]起来了?$|爱上(了|它)./, '3.60': /(坚持|说|学|练)下[去来](吧|了)?$/, '3.34': /(一[个句页])\1地./, '3.47': /一[个杯次].*[也都](不|没)/, '3.57': /(记住|拿走|找到|关上)/, '3.62': /(热|冷|远|辣|贵)得很$/, '3.68': /^.+把[^给]+(送|借)?给(我|同学|邻居|妈妈)了?$/, '3.69': /把.+(扫|洗|搬|打扫)(干净|进来|出去|得.+)/,
  '3.73': /^[^比]+比[^比]+[还更](高|难|贵|有意思)$/, '3.76': /^[^比]+不比[^比]+(高|冷|慢)$/, '3.77': /^[^比]+比.+[多少早晚](跑|到|来|喝)了?[一两三四五六七八九十]+(分钟|百米|杯.+)$/,
  '3.8': /(谁|什么|哪儿|哪个)[都也].|(谁|什么|哪儿|哪个).*就.*\2/, '3.58': /(想|说)[起出]了?.|(写|收)下./, '3.65': /怎样(查|解决|学习|去)/, '3.71': /^[^被]+被(拿|吃|喝|骑|打)(走|错|完|坏|开)了$/,
  '3.78': /(上|面|边|里|班)(来|跑出来|跑下来|走过来)了[一两三][只个辆]./, '3.79': /(上|面|边|里|公司)(飞走|走|少)了[一两三][只个本]./,
};
// Cùng một chữ 来, 去, 起来 mà ba nhóm mục dùng ba nghĩa khác nhau: chỉ hướng, bắt đầu, kéo dài. Câu mẫu phải đúng nghĩa của mục, nên động từ được ghi tay. Mục loại này có câu mẫu mà chưa ghi mẫu thì báo lỗi.
const TO = '(出来|出去|过来|过去|回来|回去|进来|进去|起来|上来|上去|下来|下去)', MOVE = '[站走跑拿带搬跳飞坐爬送寄]', SENSE = {
  '2.49': /[进出上下回过]([来去])/, '2.50': new RegExp(MOVE + '[上下进出过回](?![来去])'), '2.51': new RegExp(MOVE + TO), '3.58': /[收写]下|[说想]起|想出/, '3.59': /[哭笑唱说下吃跑聊]起来|爱上/, '3.60': /(坚持|说|学|练)下[去来]/,
};
// list: bảng thay cho grammar.tsv, để kiểm thử thử dòng ghi sai.
const audit = (lessons, list = rows) => {
  const by = Object.fromEntries(lessons.map(l => [l.id, l])), all = lessons.flatMap(l => sentences(l).map(t => [l.id, t])), level = l => +by[l].level.slice(3), bad = [];
  const out = list.map(r => {
    const err = m => { bad.push(`${id(r)}: ${m}`); }, st = r['tình trạng'], refs = r['giảng ở'].split(' ').filter(Boolean).map(x => {
      const [, kind, lesson, what] = x.match(/^(np|pb|the):([a-z0-9-]+)\/(.+)$/) || [], l = by[lesson]; if (!l) return err(`không hiểu ${x}`);
      const hit = kind === 'np' ? l.grammar[what - 1] : kind === 'pb' ? (l.compare || [])[what - 1] : l.words.find(w => w.zh === what); if (!hit) return err(`không có ${x}`);
      return { kind, lesson, level: level(lesson), text: taught(kind, hit), what, name: kind === 'the' ? `thẻ ${what} “${hit.vi}”` : `${kind === 'np' ? 'phần giảng' : 'bảng'} “${hit.title}”` };
    }).filter(Boolean);
    const drills = r['bài tập'].split(' ').filter(Boolean).map(x => { const [lesson, n] = x.split('/'), g = by[lesson]?.grammar[n - 1]; if (!g?.bt) return err(`không có bài tập ${x}`); return { lesson, level: level(lesson), title: g.title, zh: flat(g.bt.zh) }; }).filter(Boolean), { some, every } = needs(r['nội dung']);
    for (const d of drills) if ((some && !some.some(w => d.zh.includes(w))) || (every && !every.every(w => d.zh.includes(w)))) err(`bài tập “${d.zh}” của ${d.lesson} không có chữ nào của mục`);
    // Học tới cấp nào phải luyện được ở cấp đó. Chỉ mục có chỗ giảng nằm ở cấp cao hơn mới được dẫn sang bài luyện của cấp ấy.
    const top = Math.max(+r['cấp'], ...refs.map(x => x.level)); for (const d of drills) if (d.level > top) err(`bài tập ở ${d.lesson} thuộc HSK ${d.level}, muộn hơn cấp của mục`);
    if (drills.length && (/[+]/.test(r['nội dung']) || FORM[`${r['cấp']}.${r['mục']}`])) {
      const form = FORM[`${r['cấp']}.${r['mục']}`]; if (!form) err('mục công thức có bài tập mà chưa ghi mẫu để kiểm');
      else for (const t of [...drills.map(d => d.zh), flat(r['câu mẫu'].split(': ')[1] || '')]) if (!form.test(t.replace(/[，。？！]/g, ''))) err(`“${t}” thiếu thành phần của công thức`);
    }
    if (/趋向补语\d?：.*(意义|引申)用法/.test(r['nội dung']) && r['câu mẫu']) { const form = SENSE[`${r['cấp']}.${r['mục']}`], t = flat(r['câu mẫu'].split(': ')[1] || ''); if (!form) err('mục về bổ ngữ xu hướng có câu mẫu mà chưa ghi mẫu nghĩa để kiểm'); else for (const x of [t, ...drills.map(d => d.zh)]) if (!form.test(x)) err(`“${x}” không đúng nghĩa của mục`); }
    if (drills.length && !refs.length) err('có bài tập mà không có chỗ giảng');
    // Đã nhận là giảng đủ thì từng từ của danh sách phải có thẻ được dẫn, hoặc được nhắc trong phần giảng, bảng phân biệt được dẫn. Chỉ có mặt trong câu luyện thì chưa tính.
    if (['da-giang', 'giang-muon'].includes(st)) for (const w of listed(r['nội dung'])) if (!refs.some(x => (x.kind === 'the' ? x.what === w : x.text.includes(w)))) err(`chưa dẫn nơi dạy ${w}`);
    if (!ST[st]) err(`tình trạng lạ ${st}`);
    if (['da-giang', 'giang-muon', 'chua-du'].includes(st) && !refs.length) err('thiếu chỗ giảng'); if (['moi-gap', 'chua-co'].includes(st) && refs.length) err('đã có chỗ giảng thì không thể ghi là mới gặp hoặc chưa có');
    const late = refs.some(x => x.level > +r['cấp']); if (st === 'da-giang' && late) err('có phần giảng ở cấp muộn hơn'); if (st === 'giang-muon' && !late) err('mọi phần giảng đều đúng cấp');
    if (st === 'chua-du' && !/[Tt]hiếu|[Cc]hưa|Mới/.test(r['ghi chú'])) err('chưa ghi còn thiếu gì');
    if (st === 'chua-co' ? r['câu mẫu'] : !r['câu mẫu']) err('câu mẫu không hợp với tình trạng');
    if (r['câu mẫu']) { const [l, t] = r['câu mẫu'].split(': '); if (!by[l] || !sentences(by[l]).includes(flat(t))) err(`không có câu “${t}” ở ${l}`); }
    if (r['đã tìm']) { const re = new RegExp(r['đã tìm']), hit = all.filter(x => re.test(x[1])); if (hit.length) err(`ghi là chưa có, nhưng tìm thấy ${hit.slice(0, 3).map(x => x.join(' ')).join('; ')}`); } else if (st === 'chua-co' && !r['ghi chú']) err('chưa ghi đã tìm thế nào');
    return { ...r, st, refs, drills };
  });
  return { rows: out, bad };
};
module.exports = { audit, table: rows, ST, FORM, SENSE, listed };
if (require.main === module) {
  for (const f of require('./content-files.js')) require(`../js/${f}.js`);
  const { rows: got, bad } = audit(globalThis.TT.LESSONS); if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
  const n = (v, st) => got.filter(r => (!v || +r['cấp'] === v) && (!st || r.st === st)).length, K = Object.keys(ST), LESSONS = globalThis.TT.LESSONS.length, cell = t => t.replace(/\|/g, '\\|');
  const where = r => r.refs.map(x => `${x.lesson}: ${x.name}`).join('<br>'), practice = r => !r.refs.length ? '' : r.drills.length ? r.drills.map(d => `${d.lesson}: ${d.zh}`).join('<br>') : r.refs.every(x => x.kind === 'the') ? 'Câu hỏi về từ' : 'Chưa có bài tập riêng';
  const md = ['# Đối chiếu ngữ pháp với đề cương HSK 3.0, cấp 1 đến 3', '', 'File này do `tools/build-grammar.js` sinh ra từ bảng ghi tay `tools/hsk3/grammar.tsv`. Muốn sửa thì sửa bảng ghi tay rồi chạy lại.', '',
    'Danh sách 244 mục (70, 78, 96) đã so bằng mắt với file gốc ngày 25/12/2026. Cột Nội dung chỉ chép chữ của file gốc (trang in 383 đến 391): tên phần, dấu hai chấm, rồi nội dung. Số nhỏ ghi cạnh chữ (了2, 呢3) là số nghĩa của đề cương. Mọi nhận xét của dự án nằm ở cột Ghi chú.', '',
    'Hai chỗ cần biết khi đọc file gốc. HSK 1 mục 63: trang in 385 gọi 了2 là 动态助词, trong khi trang in 383 xếp 了2 vào 语气助词. Bảng giữ nguyên chữ của từng trang. HSK 3 mục 6: bản chép cộng đồng thừa 打开 và 看见, file gốc không có.', '',
    'Tình trạng do AI đọc từng phần giảng và từng câu rồi ghi. Chưa có giáo viên xem lại. Đề cương đánh số các cách dùng của cùng một chữ (呢1, 呢2, 呢3) mà không kèm ví dụ, nên các mục đó xét theo cách hiểu thông thường.', '',
    '- **Đã giảng**: mọi phần của mục có lời giảng và câu mẫu, ở đúng cấp hoặc sớm hơn.', '- **Giảng muộn**: đủ lời giảng, nhưng ít nhất một phần nằm ở cấp cao hơn đề cương.', '- **Giảng chưa đủ**: có lời giảng cho một phần. Ghi chú nói rõ còn thiếu gì.', '- **Mới gặp**: có câu mẫu, chưa có lời giảng.', '- **Chưa có**: không có lời giảng lẫn câu mẫu.', '',
    `Lời giảng là phần giảng ngữ pháp, bảng phân biệt, hoặc thẻ từ khi mục chỉ là danh sách từ. Công cụ kiểm từng dòng: chỗ giảng và câu mẫu có thật, cấp của chỗ giảng khớp với tình trạng, từng từ của mục danh sách từ có thẻ hoặc phần giảng được dẫn. Mục ghi thành công thức (có dấu +) mà có bài tập thì cả câu mẫu lẫn đáp án phải đủ từng thành phần của công thức. Với mục “Chưa có”, công cụ tìm lại mẫu câu trong mọi câu của ${LESSONS} bài giao tiếp và phải không thấy.`, '',
    `| Cấp | Số mục | ${K.map(k => ST[k]).join(' | ')} |`, `| --- | --- | ${K.map(() => '---').join(' | ')} |`, ...[1, 2, 3].map(v => `| HSK ${v} | ${n(v)} | ${K.map(k => n(v, k)).join(' | ')} |`), `| Cộng | ${n()} | ${K.map(k => n(0, k)).join(' | ')} |`, '',
    'Cột Bài tập ghi đáp án đúng của câu luyện có luyện chính mục đó, do người ghi bảng chọn cho từng mục. Phần giảng có câu luyện nhưng câu ấy luyện điểm khác thì ghi “Chưa có bài tập riêng”. Mục gồm nhiều từ có thể mới luyện một vài từ. Bài tập không được nằm ở cấp cao hơn mục, trừ mục có chỗ giảng ở cấp cao hơn. “Câu hỏi về từ” nghĩa là chỉ có câu hỏi nghĩa và mặt chữ của thẻ.',
    ...[1, 2, 3].flatMap(v => ['', `## HSK ${v}`, '', '| Mục | Nội dung | Tình trạng | Giảng ở | Câu mẫu | Bài tập | Ghi chú |', '| --- | --- | --- | --- | --- | --- | --- |', ...got.filter(r => +r['cấp'] === v).map(r => `| ${[r['mục'], r['nội dung'], ST[r.st], where(r), r['câu mẫu'], practice(r), r['ghi chú']].map(cell).join(' | ')} |`)]), ''];
  fs.writeFileSync(path.join(root, 'docs/hsk-3-0/DOI_CHIEU_NGU_PHAP.md'), md.join('\n'));
  for (const v of [1, 2, 3, 0]) console.log(v || 'cộng', n(v), K.map(k => `${ST[k]} ${n(v, k)}`).join(', '));
}

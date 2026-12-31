/* Kiểm số liệu HSK 3.0. Đáp án ở tests/fixtures/hsk3-golden.json do người đọc bài rồi viết tay, không lấy từ công cụ đang được kiểm.
 * Phần đếm lại ở đây cũng viết riêng, chỉ dùng chung hai file nguồn: đề cương (words.tsv) và nội dung bài. */
const { test } = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const { world, move, frozen, ROOT } = require('./lib/world.js');
const G = require('./fixtures/hsk3-golden.json'), read = f => fs.readFileSync(path.join(ROOT, f), 'utf8'), match = require('../tools/hsk3/match.js'), TT = world(), rows = match(TT.LESSONS), WAS = world(T => frozen(1)(T)), wasRows = match(WAS.LESSONS, match.OLD), plain = x => JSON.parse(JSON.stringify(x));
const SYL = read('tools/hsk3/words.tsv').trim().split('\n').slice(1).map(l => l.split('\t')), L = id => TT.LESSONS.find(l => l.id === id), card = zh => TT.LESSONS.flatMap(l => l.words).find(w => w.zh === zh);

test('đề cương có đúng 300, 200, 500 mục, không mục nào trùng', () => {
  assert.deepEqual([1, 2, 3].map(n => SYL.filter(r => +r[0] === n).length), [300, 200, 500]); assert.equal(new Set(SYL.map(r => r[1] + ' ' + r[2])).size, 1000);
});
test('đáp án viết tay: từng nghĩa, từng cách đọc của 11 chữ dễ nhầm', () => {
  for (const [word, py, level, st, lesson] of G.senses) {
    const hit = rows.filter(r => r.word === word && r.py === py); assert.equal(hit.length, 1, `${word} ${py}`);
    assert.deepEqual([hit[0].level, hit[0].st, hit[0].lesson], [level, st, lesson], `${word} ${py}`); assert.ok(SYL.some(r => +r[0] === level && r[1] === word && r[2] === py));
  }
  // Mọi mục của 11 chữ này trong đề cương đều có trong đáp án, không sót nghĩa nào.
  const chars = '只得地过还长会点花站'.split('').concat('过去'); for (const r of SYL) if (chars.includes(r[1].replace(/\d$/, ''))) assert.ok(G.senses.some(g => g[0] === r[1] && g[1] === r[2]), r.join(' '));
});
test('đáp án viết tay: câu mẫu có thật trong bài và đọc đúng âm', () => {
  for (const [zh, py, id, text] of G.examples) {
    const l = L(id), all = [...l.words.map(w => w.ex), ...(l.review || []).map(r => r.ex), ...l.grammar.flatMap(g => g.ex)], x = all.find(e => e[0] === text); assert.ok(x, `${id}: ${text}`);
    const i = text.split(' ').findIndex(t => t.replace(/[^\u4e00-\u9fff]/g, '') === zh); assert.equal(x[1].split(' ')[i], py, text);
  }
  // 站 nghĩa “đứng” chỉ gặp từ bài hsk3-40, nơi giảng nghĩa này. Ở bài trước đó 站 luôn là trạm, ga.
  const all = TT.LESSONS.filter(l => l.id !== 'hsk3-40').flatMap(l => [...l.words.map(w => w.ex[0]), ...l.grammar.flatMap(g => g.ex.map(e => e[0])), ...l.dialog.lines.map(d => d[1]), ...l.skills.read.map(r => r[0]), ...l.skills.hear.map(h => h[1])]).filter(t => /(^| )站[，。？！]?( |$)/.test(t));
  assert.ok(all.length); for (const t of all) assert.match(t, /地铁 站|(公共汽车|火车|下 一|这) 站/, t);
});
test('đáp án viết tay: ngoại lệ về pinyin, chữ 儿, từ gặp lại, từ bị tách trong câu, từ chưa có', () => {
  for (const [word, level, st, lesson] of G.exceptions) { const r = rows.find(x => x.word === word); assert.deepEqual([r.level, r.st, r.lesson], [level, st, lesson], word); }
});
test('đáp án viết tay: bộ lọc cấp HSK mới giữ đủ các cấp của một từ', () => {
  for (const [zh, levels] of Object.entries(G.levels)) assert.deepEqual(plain(TT.newLevels(zh)), levels, zh);
  assert.deepEqual(plain(TT.LESSONS.flatMap(l => l.words.map(w => w.zh)).filter(zh => TT.newLevels(zh).length > 1)).sort(), [...G.twoLevels].sort());
});
test('đếm lại độc lập: số mục đã dạy, số có thẻ khớp với trang, báo cáo và kế hoạch', () => {
  // Đếm riêng: mục có một nghĩa duy nhất thì so chữ với thẻ; mục nhiều nghĩa hoặc không có thẻ mà có giảng thì lấy từ bảng ghi tay.
  const judged = read('tools/hsk3/senses.tsv').trim().split('\n').slice(1).map(l => l.split('\t')), at = {}; for (const l of TT.LESSONS) for (const w of l.words) at[w.zh] = +l.level.slice(3);
  const alias = { 面条儿: '面条', 聊天儿: '聊天' }, score = {}, own = {}; for (const n of [1, 2, 3]) { score['hsk' + n] = [0, 0, 0]; own[n] = new Set(); }
  for (const [level, word, py] of SYL) {
    const j = judged.find(r => r[0] === word && r[1] === py && r[2] === level && r[3] === 'chinh'), st = j ? j[6] : at[alias[word] || word] ? 'the' : '', when = j ? (['the', 'ke'].includes(st) ? +L(j[7]).level.slice(3) : 0) : at[alias[word] || word] || 0;
    for (const n of [1, 2, 3]) if (+level <= n) { const s = score['hsk' + n]; s[1]++; if (when && when <= n) { s[0]++; if (st === 'the') { s[2]++; own[n].add(alias[word] || word.replace(/\d$/, '')); } } }
  }
  assert.deepEqual(plain(TT.HSK3), score, 'chạy lại node tools/build-hsk3.js');
  const vn = x => (100 * x).toFixed(1).replace('.', ',') + '%', doc = read('docs/hsk-3-0/DOI_CHIEU_TU.md');
  for (const n of [1, 2, 3]) { const [a, b, c] = score['hsk' + n]; assert.ok(doc.includes(`| HSK ${n} | ${b} | ${c} | ${own[n].size} | ${a - c} | ${a} | ${vn(a / b)} |`), `DOI_CHIEU_TU.md, HSK ${n}`); assert.ok(read('docs/hsk-3-0/KE_HOACH.md').includes(`| HSK ${n} | ${n === 3 ? '1.000' : b} | ${c} | ${own[n].size} | ${a - c} | ${a} | ${vn(a / b)} |`), `KE_HOACH.md, HSK ${n}`); }
  const { audit, ST } = require('../tools/build-grammar.js'), g = audit(TT.LESSONS).rows, N = k => g.filter(r => r.st === k).length;
  assert.ok(read('docs/hsk-3-0/KE_HOACH.md').includes(`${N('da-giang')} mục đã giảng, ${N('giang-muon')} mục giảng muộn, ${N('chua-du')} mục giảng chưa đủ, ${N('moi-gap')} mục mới gặp trong câu, ${N('chua-co')} mục chưa có`), 'KE_HOACH.md, ngữ pháp');
});
test('dữ liệu trang khớp với thẻ: cấu trúc TT.INFO cũ còn nguyên, nghĩa nào ghi “thẻ dạy” thì đúng bài có thẻ', () => {
  const zhs = TT.LESSONS.flatMap(l => l.words.map(w => w.zh)); assert.deepEqual(Object.keys(TT.INFO).sort(), [...zhs].sort());
  for (const zh of zhs) { const x = TT.INFO[zh]; assert.equal(x.length, 3); assert.ok([0, 1, 2, 3].includes(x[0]) && typeof x[1] === 'string' && [0, 1, 2, 3].includes(x[2]), zh); if (x[2]) assert.ok(TT.newLevels(zh).includes(x[2]), zh); }
  for (const [zh, list] of Object.entries(TT.SENSES)) { assert.ok(card(zh), zh); for (const [py, pos, vi, level, how, at] of list) { assert.ok(py && pos && vi && [1, 2, 3].includes(level)); if (how === 3) assert.ok(L(at).words.some(w => w.zh === zh), zh); if (how) assert.ok(L(at), zh); else assert.equal(at, '', zh); } }
  // Chữ nào có từ hai mục trở lên trong đề cương mà trang có thẻ thì phải có bảng nghĩa.
  const n = {}; for (const r of SYL) n[r[1].replace(/\d$/, '')] = (n[r[1].replace(/\d$/, '')] || 0) + 1; for (const zh in n) if (n[zh] > 1 && card(zh)) assert.equal(TT.SENSES[zh].length >= n[zh], true, zh);
});
test('bảng ghi tay sai thì công cụ dừng lại, không âm thầm tính là đã dạy', () => {
  const broken = change => { const T = world(); change(T); return () => match(T.LESSONS); }, less = (T, id) => T.LESSONS.find(l => l.id === id);
  assert.throws(broken(T => { const l = less(T, 'hsk3-14'); l.review = l.review.filter(r => r.zh !== '长'); }), /长 zhǎng/);
  assert.throws(broken(T => { less(T, 'hsk3-24').review.find(r => r.zh === '还').ex = ['你 还 要 什么？', 'nǐ hái yào shénme', '']; }), /还 huán/);
  assert.throws(broken(T => move(T, '站', 'hsk2-14')), /站1 zhàn/); // chuyển bài thì phải đọc lại và sửa bảng
  assert.throws(broken(T => { less(T, 'hsk3-1').words.find(w => w.zh === '聪明').py = 'cóngming'; }), /cách đọc lệch: 聪明/); // sai thanh thì không được bỏ qua
});
test('trên bản mốc, chuyển 晚上 lên HSK 1: số đã dạy ở HSK 1 tăng đúng một, tổng ba cấp không đổi', () => {
  const T = world(T => frozen(1)(T)), n = (r, k) => r.filter(x => match.taught(x) && x.level <= k && x.at <= k).length; move(T, '晚上', 'bai-8'); const after = match(T.LESSONS, match.OLD);
  assert.deepEqual([1, 2, 3].map(k => n(after, k) - n(wasRows, k)), [1, 0, 0]);
});
test('ngoại lệ 儿 chỉ nhận đúng hai cặp 面条儿 với 面条, 聊天儿 với 聊天; sai một thanh là báo', () => {
  assert.deepEqual(plain(match.SAME), { 面条儿: ['面条', 'miàntiáor', 'miàntiáo'], 聊天儿: ['聊天', 'liáotiānr', 'liáotiān'] });
  for (const [zh, a, b] of [['面条儿', 'miàntiáor', 'miàntiáo'], ['聊天儿', 'liáotiānr', 'liáotiān']]) { assert.ok(match.reads(zh, a, b)); for (const [x, y] of [[a, 'miàntiào'], [a, 'liáotián'], ['miàntiàor', b], [a, 'zhǐ'], [a, ''], [a, a], [b, b], [b, a]]) assert.ok(!match.reads(zh, x, y), `${zh} ${x} ${y}`); }
  assert.ok(!match.reads('面条儿', 'liáotiānr', 'liáotiān')); assert.ok(!match.reads('一点儿', 'yìdiǎnr', 'yìdiǎn'));
  for (const [id, zh, py] of [['bai-16', '面条', 'miàntiào'], ['hsk3-8', '聊天', 'liáotián']]) { const T = world(); T.LESSONS.find(l => l.id === id).words.find(w => w.zh === zh).py = py; assert.throws(() => match(T.LESSONS), new RegExp('cách đọc lệch: ' + zh)); }
});
test('dạy muộn hơn chuẩn: bản mốc có 92 mục trên 91 thẻ; sau chặng 3 HSK 1 và HSK 2 không còn mục nào; 花1 và 花2 dùng chung thẻ 花 nên số thẻ ít hơn một', () => {
  const count = rows => { const late = rows.filter(r => r.card && r.card.at > r.level), n = v => late.filter(r => r.level === v), cards = l => new Set(l.map(r => r.card.zh)).size; assert.deepEqual(rows.filter(r => r.card?.zh === '花').map(r => r.word), ['花1', '花2']); return [late.length, cards(late), n(1).length, cards(n(1)), n(2).length, cards(n(2))]; };
  assert.deepEqual(count(wasRows), [92, 91, 61, 61, 31, 30]); assert.deepEqual(count(rows), [0, 0, 0, 0, 0, 0]);
  assert.ok(read('docs/hsk-3-0/KE_HOACH.md').includes('**92 mục có thẻ nhưng dạy muộn hơn chuẩn mới, nằm trên 91 thẻ**')); assert.ok(read('docs/hsk-3-0/DOI_CHIEU_TU.md').includes('Gồm 0 mục có thẻ, nằm trên 0 thẻ')); for (const f of ['KE_HOACH', 'DOI_CHIEU_TU', 'CHANG_1_1', 'ANH_HUONG_CHUYEN_TU', 'CHANG_2', 'CHANG_3']) assert.doesNotMatch(read(`docs/hsk-3-0/${f}.md`), /92 thẻ/, f);
});
test('HSK 1 đủ chuẩn mới: 300 trên 300 mục, 299 mục có thẻ riêng ở HSK 1, riêng lượng từ 只 zhī giảng không tạo thẻ; 70 trên 70 mục ngữ pháp đã giảng', () => {
  const one = rows.filter(r => r.level === 1); assert.equal(one.length, 300); assert.ok(one.every(r => match.taught(r) && r.at === 1)); assert.deepEqual(one.filter(r => r.st !== 'the').map(r => [r.word, r.py, r.st, r.lesson]), [['只', 'zhī', 'ke', 'bai-15']]);
  // Đếm lại không qua công cụ: chữ nào của HSK 1 cũng có thẻ ở một bài HSK 1.
  const own = new Set(TT.LESSONS.filter(l => l.level === 'hsk1').flatMap(l => l.words.map(w => w.zh))), alias = { 面条儿: '面条' }; assert.deepEqual(SYL.filter(r => +r[0] === 1).map(r => r[1].replace(/\d$/, '')).filter(zh => !own.has(alias[zh] || zh)), ['只']);
  const g = require('../tools/build-grammar.js').audit(TT.LESSONS).rows.filter(r => +r['cấp'] === 1); assert.equal(g.length, 70); assert.deepEqual(g.filter(r => r.st !== 'da-giang').map(r => r['mục']), []); assert.ok(g.every(r => r.refs.length && r.refs.every(x => x.level === 1) && r['câu mẫu']));
  // Mục nào cũng có câu luyện, và câu luyện nằm ngay trong 22 bài HSK 1.
  for (const r of g) for (const d of r.drills) assert.equal(TT.LESSONS.find(l => l.id === d.lesson).level, 'hsk1', `mục ${r['mục']} dẫn sang ${d.lesson}`);
  assert.deepEqual(g.filter(r => !r.drills.length).map(r => +r['mục']), G.noDrill1);
});
test('HSK 2 đủ chuẩn mới: 500 trên 500 mục, bốn mục giảng mà không tạo thẻ; 78 trên 78 mục ngữ pháp đã giảng, mục nào cũng có câu luyện ngay trong HSK 1 và 2', () => {
  const two = rows.filter(r => r.level <= 2); assert.equal(two.length, 500); assert.ok(two.every(r => match.taught(r) && r.at && r.at <= r.level)); assert.deepEqual(two.filter(r => r.st !== 'the').map(r => [r.word, r.py, r.lesson]), [['只', 'zhī', 'bai-15'], ['点2', 'diǎn', 'hsk2-23'], ['过', 'guò', 'hsk2-23'], ['过去1', 'guòqù', 'hsk2-20']]);
  // Đếm lại không qua công cụ: chữ nào của HSK 1 và 2 cũng có thẻ ở một bài HSK 1 hoặc 2, trừ 只 và 过去, hai chữ có thẻ mang nghĩa khác ở HSK 3.
  const own = new Set(TT.LESSONS.filter(l => l.level !== 'hsk3').flatMap(l => l.words.map(w => w.zh))), alias = { 面条儿: '面条' }; assert.deepEqual(SYL.filter(r => +r[0] <= 2).map(r => r[1].replace(/\d$/, '')).filter(zh => !own.has(alias[zh] || zh)), ['只', '过去']);
  const g = require('../tools/build-grammar.js').audit(TT.LESSONS).rows.filter(r => +r['cấp'] === 2); assert.equal(g.length, 78); assert.deepEqual(g.filter(r => r.st !== 'da-giang' || !r.drills.length || !r['câu mẫu']).map(r => r['mục']), []); assert.ok(g.every(r => r.refs.every(x => x.level <= 2) && r.drills.every(d => d.level <= 2)));
  // Mỗi hướng ghép của mục 51 có một câu riêng, đúng mười ba hướng của đề cương.
  const dirs = '出来 出去 过来 过去 回来 回去 进来 进去 起来 上来 上去 下来 下去'.split(' '), table = L('hsk2-21').compare[0].rows.map(r => r.ex[0]); assert.equal(table.length, 13); for (const d of dirs) assert.equal(table.filter(t => new RegExp(`[走跑拿买] ${d}`).test(t)).length, 1, d);
});
test('ngữ pháp: đủ 244 mục, mỗi mục có bằng chứng thật, báo cáo đúng với bảng ghi tay', () => {
  const { audit, ST } = require('../tools/build-grammar.js'), { rows: g, bad } = audit(TT.LESSONS), doc = read('docs/hsk-3-0/DOI_CHIEU_NGU_PHAP.md'); assert.deepEqual(bad, []);
  assert.deepEqual([1, 2, 3].map(v => g.filter(r => +r['cấp'] === v).length), [70, 78, 96]); for (const v of [1, 2, 3]) assert.deepEqual(g.filter(r => +r['cấp'] === v).map(r => +r['mục']), Array.from({ length: [70, 78, 96][v - 1] }, (_, i) => i + 1));
  for (const v of [1, 2, 3]) assert.ok(doc.includes(`| HSK ${v} | ${[70, 78, 96][v - 1]} | ${Object.keys(ST).map(k => g.filter(r => +r['cấp'] === v && r.st === k).length).join(' | ')} |`), `HSK ${v}: chạy lại node tools/build-grammar.js`);
  // Năm dòng người duyệt chỉ ra, đáp án viết tay sau khi đọc lại bài.
  for (const [v, n, st] of G.grammar) assert.equal(g.find(r => +r['cấp'] === v && +r['mục'] === n).st, st, `HSK ${v} mục ${n}`);
  // Tên mục theo đúng trang in, nhận xét của dự án chỉ nằm ở ghi chú.
  const at = (v, n) => g.find(r => +r['cấp'] === v && +r['mục'] === n); assert.equal(at(1, 63)['nội dung'], '变化态：用动态助词“了2”表示'); assert.match(at(1, 63)['ghi chú'], /385.*动态助词.*383.*语气助词/); for (const r of g) assert.doesNotMatch(r['nội dung'], /[ăâđêôơưàáảãạèéẻẽẹìíỉĩịòóỏõọùúủũụ]/i, r['nội dung']);
  // 在 chỉ thời gian: đếm riêng ở đây. Bản mốc không có câu nào. Mục 21 chỉ được ghi là đã giảng khi có câu thật.
  const texts = TT.LESSONS.flatMap(l => [...l.words.map(w => w.ex), ...(l.review || []).map(r => r.ex), ...l.grammar.flatMap(x => x.ex), ...l.dialog.lines.map(d => d.slice(1)), ...l.skills.read, ...l.skills.hear.map(h => h.slice(1))]).map(x => x[0]); assert.deepEqual(plain(texts).filter(t => /(^| )在 ([零一二三四五六七八九十两]+ (点|月|号|年|天)|今天|明天|昨天|星期.|早上|上午|中午|下午|晚上|周末)/.test(t)), ['他 在 晚上 工作， 白天 睡觉。', '我们 在 上午 十 点 休息。']); assert.equal(at(1, 21).st, 'da-giang');
  // Bài tập gắn theo từng mục, đáp án viết tay. Mục không có câu luyện riêng thì phải nói là chưa có.
  for (const [v, n, want] of G.drills) assert.deepEqual(at(v, n).drills.map(d => d.zh), want, `HSK ${v} mục ${n}`);
  // Bằng chứng sai thì phải báo.
  const T3 = world(); T3.LESSONS.find(l => l.id === 'bai-13').grammar.splice(1, 1); assert.ok(audit(T3.LESSONS).bad.some(b => /HSK 1 mục 21/.test(b)));
  const T4 = world(); T4.LESSONS.find(l => l.id === 'bai-16').grammar[0].bt.zh = '我 看 这 本 书。'; assert.ok(audit(T4.LESSONS).bad.some(b => /HSK 1 mục 6: bài tập/.test(b)));
  // Mục công thức: đáp án phải đủ thành phần. 杯子里面没有水 thiếu cụm số lượng, 医生让我在家休息 thiếu tân ngữ thứ hai.
  const { FORM } = require('../tools/build-grammar.js'), plus = g.filter(r => r['nội dung'].includes('+') && r.drills.length); assert.equal(plus.length, 49); /* HSK 1: 7, HSK 2: 18, HSK 3: 7 mục cũ và 13 mục của đợt 4A (34, 47, 57, 59, 60, 62, 68, 69, 73, 76, 77, 78, 79) và 4 mục của đợt 4B (8, 58, 65, 71), đếm tay */ assert.deepEqual(at(1, 55).drills.map(d => d.zh), ['家里有三个人。']); assert.deepEqual(at(2, 66).drills.map(d => d.zh), ['老师让我写汉字。']);
  for (const [k, yes, no] of [['3.74', '她的手机跟我的一样', '今天跟昨天一样热'], ['3.74', '我的手机跟你的一样', '她的手机跟我的不一样'], ['1.55', '桌子上面有两个电脑', '杯子里面没有水'], ['1.55', '银行旁边有一个超市', '杯子里面有水'], ['1.58', '老师给我们三本书', '给我一个杯子'], ['1.54', '学校后面是医院', '前边有医院'], ['1.65', '他正在看书呢', '他正在看书'], ['1.68', '这是第二课', '这是二课'], ['2.66', '他请同事看电影', '医生让我在家休息'], ['2.62', '这个比那个贵一点儿', '这个比那个贵'], ['3.81', '哥哥唱歌唱得不好听', '哥哥唱得不好听'], ['2.52', '我的字写得不漂亮', '我写字'], ['2.49', '你进来吧', '你进教室'], ['2.50', '他走出车站', '他走出来了'], ['2.51', '请帮我拿上来', '他走上车'], ['2.54', '妹妹比我小三岁', '妹妹比我小'], ['2.60', '床上坐着一个孩子', '她坐着看书'], ['2.63', '今年没有去年那么冷', '今年没有去年的书'], ['2.64', '弟弟吃得比我快', '弟弟吃得快'], ['2.67', '爸爸送给我一个电脑', '爸爸给我一个电脑'], ['2.73', '他们唱着歌', '他们唱歌'], ['2.75', '他的公司在二楼', '他的公司有两个楼'], ['2.77', '公司有二十多个人', '公司有二十个人'], ['2.78', '她等了三个多小时', '她等了三个小时'], ['3.34', '字要一个一个地写', '字要一个地写'], ['3.47', '我一个人也不认识', '我也不认识一个人'], ['3.57', '我找到笔记了', '我找笔记了'], ['3.59', '大家都唱起来了', '他上爱了运动'], ['3.60', '我想学下去', '他走下去了'], ['3.62', '他家离学校远得很', '他家离学校很远'], ['3.68', '姐姐把旧手机送给我了', '姐姐送给我旧手机'], ['3.69', '请把椅子搬出去', '请把椅子给我'], ['3.73', '网球比羽毛球还难', '网球比羽毛球难'], ['3.76', '坐地铁不比开车慢', '坐地铁比开车慢'], ['3.77', '我比你多跑五分钟', '我比你跑得多'], ['3.78', '前面来了一辆车', '前面有一辆车'], ['3.79', '桌子上少了一本书', '桌子上有一本书'], ['3.8', '谁都喜欢她', '谁喜欢她'], ['3.8', '你吃什么我就吃什么', '你吃什么我就吃饭'], ['3.58', '他想出了一个办法', '他想了一个办法'], ['3.65', '这个词怎样查', '这个词怎么查'], ['3.71', '蛋糕被吃完了', '蛋糕被弟弟吃了'], ['3.71', '自行车被骑走了', '自行车被骑'], ['3.63', '孩子们饿坏了', '孩子们很饿']]) { assert.ok(FORM[k].test(yes), k + yes); assert.ok(!FORM[k].test(no), k + no); }
  const T5 = world(); T5.LESSONS.find(l => l.id === 'bai-15').grammar[2].bt.zh = '我 给 妹妹 苹果。'; assert.ok(audit(T5.LESSONS).bad.some(b => /HSK 1 mục 58: .*thiếu thành phần/.test(b)));
  const T = world(); T.LESSONS.find(l => l.id === 'hsk2-23').grammar.splice(2, 1); assert.ok(audit(T.LESSONS).bad.some(b => /HSK 2 mục 24/.test(b)));
  // Ghi “Chưa có” mà trong bài lại có câu thì phải báo. Sau đợt 4B không còn mục nào ghi như vậy, nên thử bằng một bảng sửa sẵn: 的话 có ở nhiều bài thì bị báo, mẫu không có ở đâu thì không.
  const { table } = require('../tools/build-grammar.js'), none = seek => table.map(r => (r['cấp'] === '3' && r['mục'] === '31' ? { ...r, 'tình trạng': 'chua-co', 'giảng ở': '', 'câu mẫu': '', 'bài tập': '', 'ghi chú': '', 'đã tìm': seek } : r));
  assert.ok(audit(TT.LESSONS, none('的话[，。就]')).bad.some(b => /HSK 3 mục 31: ghi là chưa có, nhưng tìm thấy/.test(b))); assert.deepEqual(audit(TT.LESSONS, none('的话的话')).bad, []); assert.ok(audit(TT.LESSONS, none('')).bad.some(b => /mục 31: chưa ghi đã tìm/.test(b)));
});
test('ngữ pháp: từng từ của mục danh sách phải dẫn tới nơi dạy từ đó; bỏ 您 ở mục 9 hoặc 四, 七, 八 ở mục 11 thì công cụ báo', () => {
  const { audit, listed } = require('../tools/build-grammar.js'), g = audit(TT.LESSONS).rows, at = n => g.find(r => +r['cấp'] === 1 && +r['mục'] === n), cards = n => at(n).refs.filter(x => x.kind === 'the').map(x => `${x.lesson}/${x.what}`);
  assert.ok(cards(9).includes('bai-1/您')); for (const w of ['四', '七', '八']) assert.ok(cards(11).includes('bai-4/' + w), w);
  // Đáp án viết tay theo trang in của đề cương.
  assert.deepEqual(listed(at(9)['nội dung']), '我 你 您 他 她 我们 你们 他们 她们 它 它们 大家'.split(' ')); assert.deepEqual(listed(at(11)['nội dung']), '一 二 两 三 四 五 六 七 八 九 零 十 百 半 千'.split(' ')); assert.deepEqual(listed(at(15)['nội dung']), '非常 很 太 真 有点儿'.split(' ')); assert.deepEqual([31, 46, 58, 62, 70].flatMap(n => listed(at(n)['nội dung'])), []);
  const doc = read('docs/hsk-3-0/DOI_CHIEU_NGU_PHAP.md').split('\n'); assert.ok(doc.find(l => l.startsWith('| 9 | 人称代词')).includes('bai-1: thẻ 您')); assert.ok(doc.find(l => l.startsWith('| 11 | 一、二/两')).includes('bai-4: thẻ 七'));
  const Module = require('module'), file = path.join(ROOT, 'tools/build-grammar.js'), real = fs.readFileSync, m = new Module(file); m.filename = file; m.paths = module.paths;
  try { fs.readFileSync = (f, ...a) => (String(f).endsWith('grammar.tsv') ? String(real(f, ...a)).replace(/ the:bai-1\/您| the:bai-4\/[四七八]/g, '') : real(f, ...a)); m._compile(real(file, 'utf8'), file); } finally { fs.readFileSync = real; }
  assert.deepEqual(m.exports.audit(world().LESSONS).bad, ['HSK 1 mục 9: chưa dẫn nơi dạy 您', 'HSK 1 mục 11: chưa dẫn nơi dạy 四', 'HSK 1 mục 11: chưa dẫn nơi dạy 七', 'HSK 1 mục 11: chưa dẫn nơi dạy 八']);
});
test('ngữ pháp: bài luyện không nằm ở cấp cao hơn mục; trả bảng ghi tay về như 4ed044c thì công cụ báo đúng năm mục HSK 1', () => {
  const { audit } = require('../tools/build-grammar.js'), level = Object.fromEntries(TT.LESSONS.map(l => [l.id, +l.level[3]]));
  for (const r of audit(TT.LESSONS).rows) if (r.st === 'da-giang') for (const d of r.drills) assert.ok(level[d.lesson] <= +r['cấp'], `HSK ${r['cấp']} mục ${r['mục']}: ${d.lesson}`);
  const Module = require('module'), file = path.join(ROOT, 'tools/build-grammar.js'), real = fs.readFileSync, m = new Module(file), was = { 16: 'hsk2-4/1', 31: 'hsk3-13/1', 32: 'hsk2-5/1', 33: 'hsk2-14/1', 48: 'hsk3-2/2' }; m.filename = file; m.paths = module.paths;
  const back = t => String(t).split('\n').map(l => { const c = l.split('\t'); if (c[0] === '1' && was[c[1]]) c[7] = was[c[1]]; return c.join('\t'); }).join('\n');
  try { fs.readFileSync = (f, ...a) => (String(f).endsWith('grammar.tsv') ? back(real(f, ...a)) : real(f, ...a)); m._compile(real(file, 'utf8'), file); } finally { fs.readFileSync = real; }
  assert.deepEqual(m.exports.audit(world().LESSONS).bad, ['HSK 1 mục 16: bài tập ở hsk2-4 thuộc HSK 2, muộn hơn cấp của mục', 'HSK 1 mục 31: bài tập ở hsk3-13 thuộc HSK 3, muộn hơn cấp của mục', 'HSK 1 mục 32: bài tập ở hsk2-5 thuộc HSK 2, muộn hơn cấp của mục', 'HSK 1 mục 33: bài tập ở hsk2-14 thuộc HSK 2, muộn hơn cấp của mục', 'HSK 1 mục 48: bài tập ở hsk3-2 thuộc HSK 3, muộn hơn cấp của mục']);
});
test('bản mốc d87b444, số mục và số thẻ không lẫn: 614 mục có thẻ nằm trên 613 thẻ, 12 mục giảng bổ sung; 77 mục HSK 1 chưa có thẻ riêng, 6 mục đã giảng', () => {
  const rows = wasRows, card = rows.filter(r => r.card); assert.equal(card.length, 614); assert.equal(new Set(card.map(r => r.card.zh)).size, 613); assert.equal(rows.filter(r => r.st === 'ke').length, 12); assert.deepEqual(card.filter(r => r.card.zh === '花').map(r => r.word), ['花1', '花2']);
  const no = rows.filter(r => r.level === 1 && !r.card); assert.equal(no.length, 77); assert.deepEqual(no.filter(r => r.st === 'ke').map(r => r.word).sort(), ['边', '不要', '们', '你们', '他们', '有点儿'].sort());
  assert.ok(read('docs/hsk-3-0/KE_HOACH.md').includes('| HSK 3 | 1.000 | 614 | 613 | 12 | 626 |'));
  // Sau chặng 2, tính tay: 614 + 76 thẻ HSK 1 + 28 thẻ HSK 2 = 718. Sáu mục giảng bổ sung đã có thẻ, thêm 只 zhī: 12 − 6 + 1 = 7.
  // Sau chặng 3, tính tay: 718 + 49 thẻ HSK 2 + 2 từ bù HSK 3 = 769. Thêm hai nghĩa chỉ giảng là 点2 và 过去1 (过 guò đã tính từ trước): 7 + 2 = 9.
  // Sau đợt 4A, tính tay: 769 + 119 thẻ HSK 3 = 888. Thêm bốn nghĩa chỉ giảng là 得 dé, 得 děi, 地 dì, 站2: 9 + 4 = 13. Cộng 901.
  // Sau đợt 4B: 888 + 98 thẻ = 986. Thêm một nghĩa chỉ giảng là 会2: 13 + 1 = 14. Cộng 1000, tức đủ mọi mục từ của đề cương.
  assert.ok(read('docs/hsk-3-0/DOI_CHIEU_TU.md').includes('| HSK 3 | 1000 | 986 | 985 | 14 | 1000 |'));
  for (const f of ['CHANG_1_1', 'KE_HOACH', 'ANH_HUONG_CHUYEN_TU', 'CHANG_2']) assert.ok(!/614 thẻ|77 mục HSK 1 cần bổ sung|HSK 1 trang chưa có/.test(read(`docs/hsk-3-0/${f}.md`)), f);
});
test('P1-03: 起来 chỉ hướng và 起来 chỉ sự bắt đầu có câu mẫu riêng; đổi lẫn hai câu thì công cụ báo', () => {
  const G = require('../tools/build-grammar.js'), rows = G.audit(world().LESSONS).rows, at = (l, n) => rows.find(r => +r['cấp'] === l && +r['mục'] === n), doc = read('docs/hsk-3-0/DOI_CHIEU_NGU_PHAP.md').split('\n');
  assert.equal(at(2, 51)['câu mẫu'], 'hsk2-21: 他从楼上走下来了。'); assert.equal(at(3, 59)['câu mẫu'], 'hsk3-38: 他爱上了这个城市。'); assert.equal(at(3, 60)['câu mẫu'], 'hsk3-37: 汉语很难，可是我想学下去。'); assert.deepEqual([at(2, 51).st, at(3, 59).st, at(3, 60).st], ['da-giang', 'da-giang', 'da-giang']); assert.ok(!G.SENSE['3.60'].test('他从楼上走下来了。')); assert.ok(!G.SENSE['3.59'].test('你说下去吧。'));
  assert.ok(!G.SENSE['2.51'].test('孩子突然哭起来了。')); assert.ok(!G.SENSE['3.59'].test('老师来了，大家都站起来了。')); assert.ok(G.SENSE['2.51'].test('他从房间里走出来了。'));
  assert.equal(doc.filter(l => l.includes('他爱上了这个城市。')).length, 1); assert.ok(G.SENSE['3.59'].test('孩子突然哭起来了。')); assert.ok(doc.some(l => l.startsWith('| 51 | 趋向') && l.includes('他从楼上走下来了')));
  // Chạy đúng công cụ trên bảng ghi tay bị trả về như cũ: phải báo lỗi.
  const Module = require('module'), fs = require('fs'), path = require('path'), file = path.join(__dirname, '../tools/build-grammar.js'), real = fs.readFileSync, m = new Module(file); m.filename = file; m.paths = module.paths;
  try { fs.readFileSync = (f, ...a) => { const t = real(f, ...a); return String(f).endsWith('grammar.tsv') ? String(t).replace('hsk2-21: 他从楼上走下来了。', 'hsk3-26: 孩子突然哭起来了。') : t; }; m._compile(real(file, 'utf8'), file); } finally { fs.readFileSync = real; }
  assert.ok(m.exports.audit(world().LESSONS).bad.some(b => /HSK 2 mục 51: .*không đúng nghĩa/.test(b)));
  const c = world().LESSONS.find(l => l.id === 'hsk3-26').compare[2].rows; assert.equal(c.length, 4); assert.match(c[2].when, /Hướng/); assert.match(c[3].when, /bắt đầu/);
});
test('P2-03: cả 166 mục của danh sách chặng 2 đều có nghĩa, tài liệu in đủ 105 mục phải soạn; thiếu nghĩa thì công cụ báo', () => {
  const { impact, moves } = require('../tools/plan-moves.js'), doc = read('docs/hsk-3-0/ANH_HUONG_CHUYEN_TU.md'); assert.equal(moves.length, 166); assert.deepEqual(moves.filter(m => !m.vi.trim()).map(m => m.name), []);
  const mine = moves.filter(m => m.kind !== 'chuyen'); assert.equal(mine.length, 105); for (const m of mine) assert.ok(doc.includes(`| ${m.word} | ${m.py} | ${m.level} | ${m.vi} | ${m.to} |`), m.name); assert.match(doc, /chưa có giáo viên duyệt/);
  const m = moves.find(x => x.name === '早饭 zǎofàn'), was = m.vi; try { m.vi = ''; assert.deepEqual(impact().bad, ['早饭 zǎofàn: chưa ghi nghĩa']); } finally { m.vi = was; } assert.deepEqual(impact().bad, []);
});
test('ảnh hưởng của chặng 2: đúng 61 từ, 19 bài, 8 bài thiếu; bản đã duyệt bù đủ mà không hạ mức tối thiểu', () => {
  const { impact, agree, baseline, LIMIT, ALL } = require('../tools/plan-moves.js'), x = impact(), doc = read('docs/hsk-3-0/ANH_HUONG_CHUYEN_TU.md'); assert.deepEqual(x.bad, []);
  // Ba nhóm khóa theo nghĩa trên bản mốc, khớp với kết quả đối chiếu từng nghĩa.
  assert.deepEqual(agree(baseline()), { bad: [], spare: 80 }); assert.deepEqual([x.up.length, x.table.length, x.add.length, x.fresh.length, x.fills.length, new Set(x.fills.map(m => m.to)).size], [61, 19, 77, 10, 28, 8]);
  assert.ok(x.add.some(m => m.name === '只 zhī' && m.to === 'bai-15')); assert.ok(!x.up.some(m => m.zh === '只')); for (const t of ['| Chuyển thẻ đang có lên HSK 1 | 61 thẻ | 19 bài cũ |', '| Mục HSK 1 chưa có thẻ riêng | 77 mục, trong đó 6 mục đã giảng bổ sung | 10 bài mới |', '边 (hsk3-21), 不要 (hsk3-7), 们 (bai-12), 你们 (bai-12), 他们 (bai-12), 有点儿 (hsk3-5)', '| Từ HSK 2 bù cho bài bị thiếu | 28 từ | 8 bài HSK 2 |']) assert.ok(doc.includes(t), t);
  // Nội dung đổi thì danh sách không trôi theo: chuyển hẳn 晚上 đi, danh sách vẫn thế, còn bố cục mới bị báo lệch.
  const T = world(T => { frozen(1)(T); move(T, '晚上', 'bai-6'); }); assert.ok(impact(T.LESSONS).bad.some(b => /晚上/.test(b))); assert.equal(impact().up.length, 61);
  assert.deepEqual([x.up.length, x.table.length], [G.impact.words, G.impact.lessons]); assert.deepEqual(Object.fromEntries(x.table.filter(t => t.low).map(t => [t.id, t.after])), G.impact.low);
  for (const t of x.table) assert.ok(doc.includes(`| ${t.id} | ${t.title} | ${t.before} | ${t.out.length} | ${t.low ? `**${t.after}**` : t.after} | ${t.least} |`), t.id);
  // Mức tối thiểu ở công cụ này phải đúng là mức mà kiểm thử nội dung đang giữ.
  const rule = read('tests/content.test.js').match(/\{ hsk1: \[\d+, \d+\][^}]*\}/)[0]; assert.deepEqual(vm.runInNewContext(`JSON.stringify(${rule})`), JSON.stringify(LIMIT)); assert.deepEqual(LIMIT, { hsk1: [10, 16], hsk2: [10, 15], hsk3: [6, 13] }); assert.equal(ALL, 10); assert.match(read('tests/content.test.js'), /all >= 10/);
});

/* ---------- Kế hoạch chặng 4 ---------- */
const plan4 = require('../tools/hsk3/plan-4.js'), wordRows = () => plan4.load(plan4.FILES.words).trimEnd().split('\n').map(l => l.split('\t')), errsOf = rows => plan4({ words: rows.map(r => r.join('\t')).join('\n') }).errs;
test('kế hoạch chặng 4 đủ 222 mục từ, 72 mục ngữ pháp, và bảng đã sinh khớp với dữ liệu', () => {
  const r = plan4(); assert.deepEqual(r.errs, []); assert.equal(wordRows().length - 1, 222); assert.match(r.line, /217 thẻ, 5 nghĩa\), 72 mục ngữ pháp, 19 bài; còn phải làm 0 mục từ và 0 mục ngữ pháp; bài HSK 3 cuối hiện nay hsk3-49; tổng thẻ sau chặng 4: 1095$/);
  assert.equal(fs.readFileSync(plan4.OUT, 'utf8'), r.md, 'chạy lại node tools/hsk3/plan-4.js');
});
test('P2-03: kế hoạch chặng 4 báo lỗi khi STT trùng, sai, hoán đổi, lệch cả đoạn hoặc viết không chuẩn', () => {
  const change = f => { const rows = wordRows(); f(rows); return errsOf(rows); }, has = (e, re) => assert.ok(e.some(x => re.test(x)), JSON.stringify(e.slice(0, 5)));
  for (const i of [1, 2, 111, 221, 222]) { // đầu, giữa, cuối bảng
    const j = i === 222 ? 221 : i + 1, name = wordRows()[i][1];
    has(change(r => { r[i][0] = r[j][0]; }), /^STT \d+ xuất hiện nhiều lần$/); // trùng
    has(change(r => { r[i][0] = '999'; }), new RegExp(`^${name} .*STT ghi “999”, đúng ra là`)); // sai
    const e = change(r => { [r[i][0], r[j][0]] = [r[j][0], r[i][0]]; }); assert.equal(e.filter(x => /đúng ra là/.test(x)).length, 2, 'hoán đổi phải báo cả hai mục'); // hoán đổi số
    for (const bad of ['', 'abc', '0', '-5', ' ' + wordRows()[i][0], '0' + wordRows()[i][0], wordRows()[i][0] + '.0']) assert.ok(change(r => { r[i][0] = bad; }).length, `STT “${bad}” phải bị báo`);
  }
  assert.equal(change(r => { for (const x of r.slice(1)) x[0] = String(+x[0] + 1); }).filter(x => /đúng ra là/.test(x)).length, 222, 'lệch cả cột');
  has(change(r => { [r[1], r[2]] = [r[2], r[1]]; }), /đứng sai thứ tự/); // đổi chỗ cả dòng
  has(change(r => { const [a, b] = [r[1], r[2]]; [a[1], a[2], b[1], b[2]] = [b[1], b[2], a[1], a[2]]; }), /đúng ra là/); // giữ số, đổi chữ
});
test('kế hoạch chặng 4 báo lỗi khi mục ngữ pháp thiếu, ghi hai lần, nằm ở hai bài hoặc đứng trước từ nó cần', () => {
  const T4 = plan4.load(plan4.FILES.lessons), swap = (id, f) => plan4({ lessons: T4.trimEnd().split('\n').map(l => { const r = l.split('\t'); if (r[0] === id) r[4] = f(r[4]); return r.join('\t'); }).join('\n') }).errs, has = (e, re) => assert.ok(e.some(x => re.test(x)), JSON.stringify(e));
  has(swap('hsk3-49', x => x.replace('46 ', '')), /^thiếu mục ngữ pháp 46$/); has(swap('hsk3-49', x => x + ' 56'), /56 ghi hai lần/); has(swap('hsk3-49', x => x + ' 1'), /mục ngữ pháp 1 nằm ở nhiều bài/); has(swap('hsk3-49', x => x + ' 97'), /không có mục ngữ pháp 97/);
  const early = T4.trimEnd().split('\n').map(l => { const r = l.split('\t'); if (r[0] === 'hsk3-47') r[4] = r[4].replace(' 58', ''); if (r[0] === 'hsk3-43') r[4] += ' 58'; return r.join('\t'); }).join('\n'); assert.deepEqual(plan4({ lessons: early }).errs, ['mục 58 đứng trước từ 起']);
});

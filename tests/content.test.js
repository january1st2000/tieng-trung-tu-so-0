const test = require('node:test');
const assert = require('node:assert/strict');
const { pinyin, customPinyin } = require('pinyin-pro');
for (const f of require('../tools/content-files.js')) require(`../js/${f}.js`);
require('../js/content-phrases.js');
const { INTRO, LESSONS, EXTRA, GLOSS, PHRASES, PHRASE_GLOSS, bare } = globalThis.TT;

const sentences = LESSONS.flatMap(l => [
  ...l.words.map(w => [l.id + ' ' + w.zh, ...w.ex]),
  ...(l.review || []).map(r => [l.id + ' gặp lại ' + r.zh, ...r.ex]),
  ...l.dialog.lines.map(d => [l.id + ' thoại', d[1], d[2], d[3]]),
  ...l.grammar.flatMap(g => [...g.ex, [g.fix.zh, g.fix.py, g.fix.vi], [g.bt.zh, g.bt.py, g.bt.vi]].map(e => [l.id + ' ngữ pháp', ...e])),
  ...(l.compare || []).flatMap(c => c.rows.map(r => [l.id + ' phân biệt', ...r.ex])),
  ...l.skills.hear.map(d => [l.id + ' nghe', d[1], d[2], d[3]]),
  ...l.skills.read.map(d => [l.id + ' đọc', ...d]),
]);
// Thư viện ghi thanh gốc; từ điển chuẩn (现代汉语词典) ghi thanh nhẹ ở các từ này. Đã soát tay từng từ.
const NEUTRAL = [['xièxiè', 'xièxie'], ['kèqì', 'kèqi'], ['míngzì', 'míngzi'], ['xuéshēng', 'xuésheng'],
  ['duōshǎo', 'duōshao'], ['nǎér', 'nǎr'], ['péngyǒu', 'péngyou'],   ['zhèér', 'zhèr'], ['nàér', 'nàr'], ['diǎnér', 'diǎnr'], ['diǎner', 'diǎnr'], ['huìer', 'huìr'], ['huìér', 'huìr'], ['háiér', 'háir'], ['wánér', 'wánr'],
  ['xiǎopéngyou', 'xiǎopéngyǒu'], ['xiǎoxuésheng', 'xiǎoxuéshēng'], ['zhōngxuésheng', 'zhōngxuéshēng'], ['dàxuésheng', 'dàxuéshēng'], ['liúxuésheng', 'liúxuéshēng']]; // năm từ cuối: đề cương HSK 3.0 và 现代汉语词典 ghi đủ thanh
// Thanh nhẹ hoặc chữ nhiều cách đọc mà thư viện chọn chưa đúng. Đã soát tay từng từ; mọi khác biệt khác đều bị báo lỗi.
customPinyin({
  听不懂普通话: 'tīng bu dǒng pǔ tōng huà',
  看中国: 'kàn zhōng guó', 不漂亮: 'bú piào liang', 不应该: 'bù yīng gāi',
  东西: 'dōng xi', 早上: 'zǎo shang', 晚上: 'wǎn shang', 先生: 'xiān sheng', 父亲: 'fù qin', 母亲: 'mǔ qin', 妻子: 'qī zi', 裤子: 'kù zi',
  裙子: 'qún zi', 还是: 'hái shi', 时候: 'shí hou', 差不多: 'chà bu duō', 地方: 'dì fang', 东边: 'dōng bian', 西边: 'xī bian', 南边: 'nán bian', 边: 'biān', 里边: 'lǐ bian', 外边: 'wài bian', 前边: 'qián bian', 后边: 'hòu bian', 这边: 'zhè biān', 那边: 'nà biān', 包子: 'bāo zi', 饺子: 'jiǎo zi', 网上: 'wǎng shang',
  一只: 'yì zhī', 两只: 'liǎng zhī', 三只: 'sān zhī', 觉: 'jiào', 小时觉: 'xiǎo shí jiào', 睡觉: 'shuì jiào', 觉得: 'jué de', 旁边: 'páng biān', 一边: 'yì biān', 因为: 'yīn wèi', 看不懂: 'kàn bu dǒng', 听不懂他: 'tīng bu dǒng tā', 行李箱: 'xíng li xiāng',
  箱子: 'xiāng zi', 舒服: 'shū fu', 事情: 'shì qing', 对不起: 'duì bu qǐ', 没关系: 'méi guān xi', 有空: 'yǒu kòng', 生意: 'shēng yi', 麻烦: 'má fan',
  没有空调: 'méi yǒu kōng tiáo', 了: 'le', 受不了: 'shòu bu liǎo', 厉害: 'lì hai', 教: 'jiāo', 过: 'guo', 过奖: 'guò jiǎng',
  喂: 'wéi', 教室: 'jiào shì', 意思: 'yì si', 有意思: 'yǒu yì si', 左边: 'zuǒ bian', 右边: 'yòu bian', 眼睛: 'yǎn jing', 告诉: 'gào su', 葡萄: 'pú tao', 清楚: 'qīng chu',
  明白: 'míng bai', 月亮: 'yuè liang', 经过: 'jīng guò', 故事: 'gù shi', 别人: 'bié ren', 难过: 'nán guò', 过去: 'guò qù', 关系: 'guān xi', 了解: 'liǎo jiě', 只: 'zhǐ', 地: 'de', 地铁: 'dì tiě', 地图: 'dì tú', 听不清楚: 'tīng bu qīng chu', 看不清楚: 'kàn bu qīng chu', 大城市: 'dà chéng shì', 主要是: 'zhǔ yào shì', 谁: 'shéi', 得: 'de', 走路: 'zǒu lù',
  过来: 'guò lái', 过年: 'guò nián', 过生日: 'guò shēng rì', 走过: 'zǒu guò', 看看: 'kàn kan', 问问: 'wèn wen', 走走: 'zǒu zou',
  // HSK 3 bài 41 đến 49. Thư viện đọc nhầm 外地, 地点 (地 thành de), 过节 (过 thành guo), 没收 (thành mò). 不 đứng giữa động từ và bổ ngữ đọc nhẹ, 子 là đuôi ghép đọc nhẹ. Thanh của thẻ theo đề cương HSK 3.0.
  外地: 'wài dì', 地点: 'dì diǎn', 过节: 'guò jié', 没收到: 'méi shōu dào', 分不开: 'fēn bu kāi', 离不开: 'lí bu kāi', 完不成: 'wán bu chéng', 爱人: 'ài ren', 子: 'zi', 电子: 'diàn zǐ',
  // HSK 3 bài 31 đến 40. Thanh theo đề cương HSK 3.0; các dạng nhắc đôi và 爱上 đọc nhẹ tiếng cuối.
  一块儿: 'yí kuàir', 勺子: 'sháo zi', 干: 'gàn', 干净: 'gān jìng', 留学生: 'liú xué shēng', 得到: 'dé dào', 得分: 'dé fēn', 得了第: 'dé le dì', 得了十分: 'dé le shí fēn', 得了五分: 'dé le wǔ fēn', 我得: 'wǒ děi', 你得: 'nǐ děi', 们得: 'men děi', 马路得: 'mǎ lù děi',
  草地: 'cǎo dì', 大人: 'dà ren', 聊聊: 'liáo liao', 尝尝: 'cháng chang', 假: 'jià', 爱上: 'ài shang', 地上: 'dì shàng', 马路上: 'mǎ lù shàng', 干杯: 'gān bēi', 我得了: 'wǒ dé le', 过马路得: 'guò mǎ lù děi', 一句一句: 'yí jù yí jù', 一页一页: 'yí yè yí yè', 一个一个: 'yí gè yí gè', 扫地: 'sǎo dì', 把地: 'bǎ dì', 过马路: 'guò mǎ lù', 凉快: 'liáng kuai',
  过新年: 'guò xīn nián', 听不懂: 'tīng bu dǒng', 现在不在: 'xiàn zài bú zài', 过敏: 'guò mǐn', 拜拜: 'bái bái', 长得: 'zhǎng de', 还书: 'huán shū',
});
const flat = s => s.toLowerCase().replace(/[\s'’]/g, '').replaceAll('nàge', 'nàgè').replaceAll('nǎge', 'nǎgè'); // 那个, 哪个 đọc ge hay gè đều đúng
// 里, 上 sau danh từ đọc nhẹ, thư viện luôn ghi thanh gốc: trả về thanh gốc trước khi so.
const full = (zh, py) => { const p = py.split(' '); return zh.split(' ').map((t, i) => ({ 里: ['li', 'lǐ'], 上: ['shang', 'shàng'] }[bare(t)]?.[0] === p[i] ? { li: 'lǐ', shang: 'shàng' }[p[i]] : p[i])).join(' '); };

test('đủ 4 bài làm quen, 22 bài HSK 1, 24 bài HSK 2, 49 bài HSK 3', () => {
  assert.equal(INTRO.length, 4);
  // Mã bài là chìa khóa lưu tiến độ của người học: không được đổi mã bài đã có.
  const ids = (p, n) => Array.from({ length: n }, (_, i) => p + (i + 1));
  assert.deepEqual(LESSONS.map(l => l.id), [...ids('bai-', 22), ...ids('hsk2-', 24), ...ids('hsk3-', 49)]);
  assert.deepEqual([...new Set(LESSONS.map(l => l.level))], TT.LEVELS.slice(1).map(x => x.id));
  LESSONS.forEach(l => {
    // Từ mới của bài, và tổng số từ của bài kể cả từ gặp lại.
    const [least, most] = { hsk1: [10, 16], hsk2: [10, 15], hsk3: [6, 13] }[l.level], all = l.words.length + (l.review || []).length;
    assert.ok(l.words.length >= least && l.words.length <= most && all >= 10, `${l.id}: ${l.words.length} từ mới, ${all} từ cả bài`);
    assert.ok(l.dialog.lines.length >= 4 && l.dialog.lines.length <= 8, l.id + ' thoại');
    assert.ok(l.grammar.length >= 1);
  });
});

test('không từ nào bị dạy hai lần', () => {
  const ids = LESSONS.flatMap(l => l.words.map(w => w.zh));
  assert.equal(new Set(ids).size, ids.length);
});

test('index.html nạp đủ các file nội dung, đúng thứ tự', () => {
  const html = require('node:fs').readFileSync(require('node:path').join(__dirname, '../index.html'), 'utf8');
  assert.deepEqual([...html.matchAll(/js\/((?:content|skills-)[^"]*)\.js/g)].map(m => m[1]), require('../tools/content-files.js'));
});

test('trong một bài không có hai từ trùng nghĩa', () => {
  for (const l of LESSONS) {
    const all = l.words.map(w => w.vi.split(/[,;(]/)[0].trim());
    assert.deepEqual(all.filter((x, i) => all.indexOf(x) !== i), [], l.id);
  }
});

test('câu trong bài chỉ dùng từ đã học, đang học hoặc từ phụ', () => {
  // Từ của bài sau xuất hiện sớm thì vẫn bấm xem nghĩa được, nhưng không quá hai từ mỗi bài.
  const seen = new Set(EXTRA.map(e => e[0]));
  for (const l of LESSONS) {
    l.words.forEach(w => seen.add(w.zh));
    const early = new Set(sentences.filter(s => s[0].split(' ')[0] === l.id).flatMap(s => s[1].split(' ').map(bare)).filter(t => !seen.has(t)));
    assert.ok(early.size <= 2, `${l.id}: ${[...early]}`);
  }
});

test('mỗi từ có đủ pinyin, nghĩa, ví dụ chứa chính từ đó', () => {
  for (const l of LESSONS) for (const w of l.words) {
    assert.ok(w.py && w.vi && w.ex.length === 3 && w.ex.every(Boolean), w.zh);
    assert.ok(w.ex[0].replace(/\s/g, '').includes(w.zh), 'ví dụ thiếu ' + w.zh);
  }
});

test('bài nào cũng có bài nghe, bài đọc mới và câu hỏi rõ ràng', () => {
  for (const l of LESSONS) {
    const { hear, hq, read, rq } = l.skills, old = new Set([...l.dialog.lines.map(d => d[1]), ...l.words.map(w => w.ex[0]), ...l.grammar.flatMap(g => g.ex.map(e => e[0]))].map(bare));
    assert.ok(hear.length >= 4 && hear.length <= 6 && read.length === 4, l.id);
    assert.ok(new Set(hear.map(x => x[0])).size === 2 && hear.every(x => /^[AB]$/.test(x[0]) && x[3]), l.id);
    assert.ok([...hear.map(x => x[1]), ...read.map(x => x[0])].filter(zh => old.has(bare(zh))).length <= (l.id === 'bai-1' ? 3 : 2), l.id + ': đoạn nghe, đọc trùng câu đã học');
    for (const [qs, lines] of [[hq, hear], [rq, read]]) {
      assert.equal(qs.length, 2, l.id);
      for (const [q, at, ...o] of qs) assert.ok(q.endsWith('?') && lines[at] && o.length === 3 && o.every(Boolean) && new Set(o).size === 3, l.id + ': ' + q);
    }
  }
});

test('số từ trong câu khớp số cụm pinyin, từ nào cũng có chú thích', () => {
  for (const [at, zh, py] of sentences) {
    assert.equal(zh.split(' ').length, py.split(' ').length, at + ': ' + zh);
    for (const t of zh.split(' ')) assert.ok(GLOSS[bare(t)], at + ': thiếu chú thích ' + bare(t));
  }
});

test('pinyin khớp thư viện độc lập', () => {
  const bad = [];
  const check = (at, zh, py) => {
    const text = zh.replace(/\s/g, '');
    const want = NEUTRAL.reduce((t, [a, b]) => t.replaceAll(a, b), flat(bare(pinyin(text, { separator: '' }))));
    if (want !== flat(py)) bad.push(`${at}: ${text}\n    viết  ${flat(py)}\n    chuẩn ${want}`);
  };
  for (const l of LESSONS) for (const w of l.words) check(l.id, w.zh, w.py);
  for (const e of EXTRA) check('phụ', e[0], e[1]);
  for (const [at, zh, py] of sentences) check(at, zh, full(zh, py));
  for (const g of PHRASE_GLOSS) check('cụm từ', g[0], g[1]);
  for (const p of PHRASES) for (const [zh, py] of [[p.zh, p.py], ...p.reply, ...p.talk.map(t => t.slice(1))]) check('cụm từ ' + p.id, zh, full(zh, py));
  assert.equal(bad.length, 0, '\n' + bad.join('\n'));
});

test('mỗi cấu trúc ngữ pháp có công thức, giải thích, hai ví dụ, câu sai và câu đúng, một bài tập', () => {
  const S = s => s.replace(/\s/g, '');
  for (const l of LESSONS) for (const g of l.grammar) {
    const at = `${l.id} ${g.title}`, { bt, fix } = g;
    assert.ok(g.pattern && g.body && g.more && g.ex.length >= 2, at);
    assert.ok(fix.bad && fix.vi && fix.why && S(fix.bad) !== S(fix.zh), at);
    assert.ok(bt.q && bt.vi && bt.why && bt.no.length === 2 && new Set([bt.zh, ...bt.no].map(S)).size === 3, at);
    assert.ok(!/luôn luôn|bắt buộc|chỉ được phép/i.test(g.body + g.more), at + ': nói tuyệt đối');
  }
});

test('bảng phân biệt: từ nào nêu ở tên bảng cũng có dòng giải thích riêng', () => {
  const missing = LESSONS.flatMap(l => (l.compare || []).flatMap(c => (c.title.split(':')[0].match(/[\u4e00-\u9fff]+/g) || []).filter(w => !/^Tả rõ|^Động từ/.test(c.title) && !c.rows.some(r => (r.pattern + r.ex[0]).replace(/ /g, '').includes(w))).map(w => `${l.id} ${w}`)));
  assert.deepEqual([...missing], []);
  const rows = LESSONS.find(l => l.id === 'bai-21').compare[0].rows; assert.deepEqual(['好看', '好听', '好吃', '好玩儿'].map(w => rows.filter(r => r.pattern.startsWith(w + ':')).length), [1, 1, 1, 1]);
});
test('làm quen dạy đủ 36 vần và 21 phụ âm đầu', () => {
  const py = i => INTRO[i].blocks.flatMap(b => [...(b.sounds || []), ...(b.duo || []).flat()]).map(s => s.py);
  const missing = (want, have) => want.split(' ').filter(x => !have.includes(x));
  assert.deepEqual(missing('b p m f d t n l g k h j q x zh ch sh r z c s', py(2)), []);
  assert.deepEqual(missing('a o e i u ü ai ei ao ou er an en ang eng ong ia ie iao iu ian in iang ing iong ua uo uai ui uan un uang ueng üe üan ün', py(3)), []);
});

test('câu hỏi làm quen: đáp án nằm trong lựa chọn, không trùng', () => {
  for (const l of INTRO) {
    assert.ok(l.quiz.length >= 3);
    for (const q of l.quiz) {
      assert.ok(q.options.includes(q.a), q.q);
      assert.equal(new Set(q.options).size, q.options.length);
    }
  }
});

test('mọi chữ có nét viết, mọi từ, âm và câu có file âm thanh', () => {
  const fs = require('node:fs'), path = require('node:path');
  require('../js/strokes.js'); globalThis.TT.addStrokes = more => { for (const c of Object.keys(more)) { assert.ok(!globalThis.TT.STROKES[c], c + ' lặp'); globalThis.TT.STROKES[c] = more[c]; } };
  for (const l of [...globalThis.TT.INTRO, ...LESSONS.filter(l => l.level === 'hsk1')]) for (const c of l.sign) assert.ok(globalThis.TT.STROKES[c], 'chữ trên trang chủ phải có sẵn: ' + c);
  for (const k of ['hsk1', 'hsk2', 'hsk3']) { require(`../js/strokes-${k}.js`); for (const c of globalThis.TT.NETS[k]) assert.ok(globalThis.TT.STROKES[c], c); }
  const list = JSON.parse(require('node:child_process').execFileSync('node', [path.join(__dirname, '../tools/audio-list.js')]));
  require('../js/core.js'); require('../js/audio.js');
  const { STROKES, wordKey } = globalThis.TT;
  const files = [
    ...list.words.map(([w]) => `tu/${wordKey(w)}`), ...list.syls.map(s => `am/${s}`), ...Object.keys(list.sent).map(k => `cau/${k}`)];
  for (const f of files) assert.ok(fs.statSync(path.join(__dirname, '../audio', f + '.mp3')).size > 1200, f);
  const onDisk = ['tu', 'am', 'cau'].flatMap(d => fs.readdirSync(path.join(__dirname, '../audio', d)));
  assert.equal(onDisk.length, files.length, 'có file âm thanh thừa');
  for (const l of LESSONS) for (const c of l.sign + l.words.map(w => w.zh).join('')) assert.ok(STROKES[c], c);
});

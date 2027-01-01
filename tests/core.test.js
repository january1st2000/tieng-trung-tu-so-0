const test = require('node:test');
const assert = require('node:assert/strict');
for (const f of [...require('../tools/content-files.js'), 'word-info']) require(`../js/${f}.js`);
require('../js/core.js'); require('../js/store.js'); require('../js/learn.js'); require('../js/record.js'); require('../js/plan.js');
const TT = globalThis.TT;

const D = '2026-12-24';
const fakeStorage = (init = {}) => ({
  m: { ...init }, get length() { return Object.keys(this.m).length; }, key(i) { return Object.keys(this.m)[i] ?? null; }, getItem(k) { return this.m[k] ?? null; }, setItem(k, v) { this.m[k] = v; }, removeItem(k) { delete this.m[k]; },
});

test('ngày tính theo giờ địa phương, 23h và 1h sáng là hai ngày', () => {
  assert.equal(TT.today(new Date(2026, 11, 31, 23, 0)), '2026-12-31');
  assert.equal(TT.today(new Date(2027, 0, 1, 1, 0)), '2027-01-01');
  assert.equal(TT.addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(TT.addDays('2028-02-28', 1), '2028-02-29');
});

test('lịch ôn đi đúng 1, 2, 4, 8, 16, 35, 90 ngày rồi giữ 90', () => {
  let c = TT.grade(undefined, true, D, true), day = D; // tự nhận là nhớ bằng thẻ thì bắt đầu ở mức 1
  const gaps = [];
  for (let i = 0; i < 8; i++) {
    const n = Math.round((new Date(c.due) - new Date(day)) / 864e5);
    gaps.push(n); day = c.due; c = TT.grade(c, true, day);
  }
  assert.deepEqual(gaps, [1, 2, 4, 8, 16, 35, 90, 90]);
});

test('sai thì về mức đầu và ôn lại ngày mai', () => {
  assert.deepEqual(TT.grade({ level: 4, due: D }, false, D), { level: 1, due: '2026-12-25', miss: 1 });
});

test('ôn trước hạn: đúng thì giữ nguyên, sai thì về mức đầu', () => {
  const c = { level: 3, due: '2026-12-30' };
  assert.deepEqual(TT.grade(c, true, D), c);
  assert.equal(TT.grade(c, false, D).level, 1);
});

test('từ đến hạn gồm cả từ quá hạn, bỏ từ chưa tới hạn và từ lạ', () => {
  const cards = { 你: { level: 1, due: '2026-12-20' }, 好: { level: 1, due: D }, 我: { level: 1, due: '2026-12-25' }, zzz: { level: 1, due: D } };
  assert.deepEqual(TT.dueIds({ cards }, D), ['你', '好']);
});

test('lưu và đọc lại tiến độ', () => {
  const st = fakeStorage();
  const a = TT.createStore(st);
  a.state.done['bai-1'] = D; a.save();
  assert.equal(TT.createStore(st).state.done['bai-1'], D);
  a.reset();
  assert.deepEqual(TT.createStore(st).state.done, {});
});

test('dữ liệu hỏng hoặc sai kiểu thì bắt đầu lại, không sập', () => {
  for (const bad of ['{hỏng', 'null', '[]', '5', '{"cards":7,"done":null}', '{"cards":{"你":null,"好":{"level":99,"due":"x"}}}']) {
    const s = TT.createStore(fakeStorage({ 'tieng-trung-v1': bad }));
    assert.deepEqual(s.state.cards, {}, bad);
    assert.deepEqual(s.state.done, {}, bad);
  }
});

test('không lưu được thì vẫn chạy và báo persistent = false', () => {
  const s = TT.createStore({ getItem() { throw Error('chặn'); }, setItem() { throw Error('chặn'); }, removeItem() { throw Error('chặn'); } });
  assert.equal(s.persistent, false);
  s.state.done.x = D; s.save(); s.reset();
  assert.equal(TT.createStore(null).persistent, false);
});

test('câu hỏi: 4 lựa chọn khác nhau, có đáp án, chỉ một đáp án đúng', () => {
  const pool = TT.LESSONS.flatMap(l => l.words);
  for (const l of TT.LESSONS) for (let i = 0; i < 40; i++) {
    const quiz = TT.makeQuiz(l.words.length < 8 ? TT.wordsIn(l) : l.words, pool, { count: 8 });
    assert.equal(quiz.length, 8);
    assert.equal(new Set(quiz.map(q => q.word.zh)).size, 8);
    for (const q of quiz) {
      assert.equal(q.options.length, 4, q.kind + q.word.zh);
      assert.equal(new Set(q.options.map(o => o.label)).size, 4, q.word.zh);
      assert.equal(q.options.filter(o => o.ok).length, 1);
      const wrong = q.options.filter(o => !o.ok);
      if (q.kind === 'listen') for (const o of wrong) assert.notEqual(o.word.py, q.word.py);
      if (q.kind === 'tone') for (const o of q.options) assert.ok(TT.strip(o.label) === TT.strip(q.word.py));
    }
  }
});

test('kiểm tra cuối cấp: 30 câu, không trùng từ, mỗi câu một đáp án đúng, 10 câu nghe', () => {
  for (const v of ['hsk1', 'hsk2', 'hsk3']) for (let i = 0; i < 40; i++) {
    const words = TT.LESSONS.filter(l => l.level === v).flatMap(l => l.words), exam = TT.makeExam(words);
    assert.equal(exam.length, 30); assert.equal(new Set(exam.map(q => q.word.zh)).size, 30);
    for (const q of exam) {
      assert.equal(new Set(q.options.map(o => o.label)).size, 4, q.word.zh); assert.equal(q.options.filter(o => o.ok).length, 1);
      if (q.zh) assert.equal(q.options.find(o => o.ok).label, q.word.ex[2]);
    }
    assert.equal(exam.filter(q => q.kind === 'hear').length, 10);
    assert.ok(TT.makeExam(words, { audio: false }).every(q => !['hear', 'listen', 'tone'].includes(q.kind)));
  }
});

test('từ gần nghĩa không cùng nằm trong một câu hỏi', () => {
  const W = Object.fromEntries(TT.LESSONS.flatMap(l => l.words).map(w => [w.zh, w]));
  for (const [a, b] of [['懂', '明白'], ['会', '要'], ['二', '两']]) assert.ok(TT.sameSense(W[a], W[b]), a + b);
  assert.ok(!TT.sameSense(W['二'], W['满意'])); // “hai” và “hài lòng”
});

test('他 và 她 đọc giống nhau nên không bao giờ cùng nằm trong một câu nghe', () => {
  const l = TT.LESSONS[1], ta = l.words.filter(x => x.py === 'tā');
  assert.equal(ta.length, 2);
  for (let i = 0; i < 200; i++) for (const q of TT.makeQuiz(l.words, l.words, { count: 10 }))
    if (q.kind === 'listen' && q.word.py === 'tā') assert.equal(q.options.filter(o => o.word.py === 'tā').length, 1);
});

test('không có âm thanh thì không ra câu nghe', () => {
  for (let i = 0; i < 50; i++)
    assert.ok(TT.makeQuiz(TT.LESSONS[0].words, TT.LESSONS[0].words, { count: 10, audio: false }).every(q => q.kind !== 'listen' && q.kind !== 'tone'));
});

test('hash lạ thì về trang chủ', () => {
  assert.equal(TT.route('#bai-3').id, 'bai-3');
  for (const h of ['', '#', '#bai-99', '#constructor', '#../x']) assert.equal(TT.route(h).view, 'home');
  assert.equal(TT.route('#on-tap').view, 'review');
  assert.equal(TT.route('#thi-hsk2').level.id, 'hsk2');
  for (const h of ['#thi-', '#thi-lam-quen', '#thi-hsk9']) assert.equal(TT.route(h).view, 'home');
});

test('bài kế tiếp: theo cấp đã xếp, hết thì quay về cấp dưới, cấp lạ thì từ đầu', () => {
  const path = [{ id: 'a', level: 'lam-quen' }, { id: 'b', level: 'hsk1' }, { id: 'c', level: 'hsk2' }, { id: 'd', level: 'hsk2' }];
  const next = (start, ...done) => TT.nextLesson(path, { start, done: Object.fromEntries(done.map(x => [x, D])) })?.id;
  assert.equal(next(''), 'a'); assert.equal(next('', 'a'), 'b'); assert.equal(next('hsk2'), 'c');
  assert.equal(TT.nextLesson(path, { start: '', last: 'b', done: { b: D } }).id, 'c');
  assert.equal(next('hsk2', 'c', 'd'), 'a'); assert.equal(next('hsk9'), 'a'); assert.equal(next('', 'a', 'b', 'c', 'd'), undefined);
});

test('tiến độ lưu từ bản cũ (chưa có cấp) vẫn đọc được', () => {
  const s = TT.createStore(fakeStorage({ 'tieng-trung-v1': JSON.stringify({ cards: { 你: { level: 3, due: D } }, done: { 'bai-1': D }, last: 'bai-1', pinyin: false }) }));
  assert.deepEqual(s.state, { ...TT.blank(), cards: { 你: { level: 3, due: D } }, done: { 'bai-1': D }, skills: {}, seen: {}, tests: {}, speak: {}, last: 'bai-1', start: '', from: '', place: '', pinyin: false });
});

/* ---------- 4 kỹ năng ---------- */
test('xếp câu: chấp nhận đổi chỗ chủ ngữ và thời gian, không chấp nhận sai trật tự', () => {
  assert.ok(TT.checkOrder(['今天', '我', '去', '学校'], '我 今天 去 学校。'));
  assert.ok(TT.checkOrder(['我', '今天', '去', '学校'], '今天 我 去 学校。'));
  assert.ok(!TT.checkOrder(['我', '去', '学校', '今天'], '我 今天 去 学校。'));
  const both = (x, y, ok = true) => assert.equal(TT.checkOrder(x.split(' '), y), ok, x);
  both('我 下 个 星期 不 工作', '下 个 星期 我 不 工作。'); both('我 和 她 今天 中午 去 吃 中国 菜', '今天 中午 我 和 她 去 吃 中国 菜。');
  both('我 每 个 星期 都 游泳', '每 个 星期 我 都 游泳。'); both('他 又 瘦 又 高', '他 又 高 又 瘦。');
  both('我 要 菜 和 米饭', '我 要 米饭 和 菜。'); both('她 和 我 是 朋友', '我 和 她 是 朋友。'); both('我 米饭 和 菜 要', '我 要 米饭 和 菜。', false); both('下 个 我 星期 不 工作', '下 个 星期 我 不 工作。', false);
  assert.ok(!TT.checkOrder(['我', '学校', '去'], '我 去 学校。'));
});

/* Bài xếp câu của các bài bổ sung. Đáp án HSK 1 (viet-hsk1.json) viết tay, không lấy từ bộ chấm. Đáp án HSK 2 và HSK 3 (viet-hsk2.json, viet-hsk3.json) là danh sách in từ bộ chấm, đọc và sửa từng dòng rồi mới khóa lại; các câu sai viết tay. */
const ORD = require('./fixtures/viet-hsk1.json'), ORD2 = require('./fixtures/viet-hsk2.json'), ORD3 = require('./fixtures/viet-hsk3.json'), joined = ts => ts.join('');
const arrange = l => { const all = [...l.words.map(w => w.ex), ...l.grammar.flatMap(g => g.ex), ...l.dialog.lines.map(x => x.slice(1)), ...l.skills.read, ...l.skills.hear.map(x => x.slice(1))].map(x => x[0]), seen = new Set();
  return all.filter(zh => { const n = zh.split(' ').length, k = TT.bare(zh); return n >= 3 && n <= 9 && !/[，。！？：、] /.test(zh) && !seen.has(k) && seen.add(k); }); };
const each = function* (a, k = a.length) { if (k < 2) { yield a; return; } for (let i = 0; i < k; i++) { yield* each(a, k - 1); const j = k % 2 ? 0 : i; [a[j], a[k - 1]] = [a[k - 1], a[j]]; } };
test('xếp câu: năm câu đúng mà Codex báo bị chấm sai ở bài 22', () => {
  for (const [zh, t] of [['明年 我 想 去 中国。', '我 明年 想 去 中国'], ['星期天 我们 不 上课。', '我们 星期天 不 上课'], ['他 二 零 二 零 年 来 中国。', '二 零 二 零 年 他 来 中国'], ['明年 我 回 国 工作。', '我 明年 回 国 工作'], ['你 明年 做 什么？', '明年 你 做 什么']]) {
    assert.ok(arrange(TT.LESSONS.find(l => l.id === 'bai-22')).some(x => TT.bare(x) === TT.bare(zh)), 'câu phải có thật trong bài: ' + zh); assert.ok(TT.checkOrder(t.split(' '), zh), t);
  }
});
for (const [name, ORDS, ids] of [['bài 13 đến 22', ORD, /^bai-(1[3-9]|2[0-2])$/], ['HSK 2 bài 18 đến 24', ORD2, /^hsk2-(1[89]|2[0-4])$/], ['HSK 3 bài 31 đến 49', ORD3, /^hsk3-(3[1-9]|4[0-9])$/]]) test(`xếp câu, ${name}: thử mọi cách xếp, chỉ nhận đúng những trật tự đã soát`, () => {
  for (const l of TT.LESSONS.filter(l => ids.test(l.id))) {
    const want = new Map(ORDS.câu[l.id].map(x => [x[0], x])), pool = arrange(l); assert.deepEqual([...want.keys()].filter(k => !pool.some(zh => joined(zh.split(' ').map(TT.bare)) === k)), [], l.id + ': câu trong bảng phải có trong bài');
    for (const zh of pool) {
      const ts = zh.split(' ').map(TT.bare), key = joined(ts), ok = new Set(want.get(key) || [key]), got = new Set(); assert.deepEqual([...TT.orders(zh)].map(x => x.replace(/ /g, '')).sort(), [...ok].sort(), key);
      if (ts.length <= 7) { for (const p of each([...ts])) if (TT.checkOrder(p, zh)) got.add(joined(p)); assert.deepEqual([...got].sort(), [...ok].sort(), key); }
    }
  }
  for (const [zh, ...bad] of ORDS.sai) {
    const s = TT.LESSONS.flatMap(arrange).find(x => joined(x.split(' ').map(TT.bare)) === zh); assert.ok(s, 'không có câu ' + zh); const all = new Set([...TT.orders(s)].map(x => x.replace(/ /g, '')));
    for (const t of bad) { assert.deepEqual([...t].sort(), [...zh].sort(), t + ' phải cùng chữ với câu mẫu'); assert.ok(!all.has(t), 'nhận nhầm ' + t); }
  }
});
test('xếp câu: 和 chỉ đổi chỗ trọn cụm, không nhận câu ghép lẫn hai cụm', () => {
  const no = (t, zh) => assert.ok(!TT.checkOrder(t.split(' '), zh), t), yes = (t, zh) => assert.ok(TT.checkOrder(t.split(' '), zh), t), a = '我 有 一 个 哥哥 和 两 个 妹妹。', b = '我 想 吃 米饭 和 中国 菜。', c = '今天 我 和 妈妈 买 衣服。';
  yes('我 有 两 个 妹妹 和 一 个 哥哥', a); no('我 有 一 个 两 和 哥哥 个 妹妹', a); yes('我 想 吃 中国 菜 和 米饭', b); no('我 想 吃 中国 和 米饭 菜', b); yes('我 和 妈妈 今天 买 衣服', c); no('妈妈 我 和 今天 买 衣服', c);
  no('下班 我 以后 去 跑步', '下班 以后 我 去 跑步。'); yes('我 下班 以后 去 跑步', '下班 以后 我 去 跑步。');
});
test('xếp câu: mọi trật tự được nhận đều dùng đúng các ô chữ của câu; câu trong TT.ORDERS đều có thật', () => {
  const all = TT.LESSONS.flatMap(arrange), have = new Set(all.map(TT.bare)); assert.ok(all.length > 700);
  for (const zh of all) { const want = zh.split(' ').map(TT.bare).sort().join(' '); for (const o of TT.orders(zh)) assert.equal(o.split(' ').sort().join(' '), want, o); }
  for (const k in TT.ORDERS) assert.ok([...have].some(h => h === k || h === TT.bare(k)), 'câu thừa trong TT.ORDERS: ' + k);
});

test('chép câu: nhận chữ Hán, pinyin có dấu hoặc không dấu', () => {
  const ok = t => TT.checkTyped(t, '她 是 我 的 女儿。', 'Tā shì wǒ de nǚ’ér.');
  for (const t of ['她是我的女儿', '她 是 我 的 女儿。', '他是我的女儿', 'ta shi wo de nver', 'Ta shi wo de nü er', 'tā shì wǒ de nǚ’ér.', 'ta shi wo de nuer']) assert.ok(ok(t), t);
  for (const t of ['', '   ', '...', '123', '她是我的儿子', 'ta shi wo de', '她是']) assert.ok(!ok(t), t);
});

test('bài viết của mọi bài học: đủ 4 câu xếp, 3 câu chép, không câu nào giống nhau', () => {
  for (const l of TT.LESSONS) for (let i = 0; i < 5; i++) {
    const ts = TT.makeWriting(l), of = k => ts.filter(t => t.kind === k);
    assert.equal(of('order').length, 4, l.id); assert.equal(of('type').length, 3, l.id);
    assert.equal(new Set(ts.map(t => t.zh)).size, 7, l.id);
    for (const t of of('order')) {
      assert.ok(t.tiles.length >= 3 && t.tiles.length <= 9, l.id);
      assert.ok(!TT.checkOrder(t.tiles, t.zh), 'đã xếp sẵn: ' + t.zh);
      assert.ok(TT.checkOrder(t.zh.split(' ').map(TT.bare), t.zh));
    }
    for (const t of of('type')) { assert.ok(TT.checkTyped(t.zh, t.zh, t.py)); assert.ok(TT.checkTyped(t.py, t.zh, t.py)); }
  }
  // Câu xếp lấy trước, có thể lấy cả bốn câu ngắn. Phần còn lại vẫn phải đủ ba câu chép dù máy xáo thế nào, nên đếm thẳng, không chỉ thử vài lần.
  for (const l of TT.LESSONS) { const short = [...new Map([...l.words.map(w => w.ex), ...l.grammar.flatMap(g => g.ex), ...l.dialog.lines.map(x => x.slice(1)), ...l.skills.read, ...l.skills.hear.map(x => x.slice(1))].map(x => [TT.bare(x[0]), x[0]])).values()].filter(zh => !/[，。！？：、] /.test(zh)).map(zh => zh.split(' ').length).filter(n => n >= 2 && n <= 5); assert.ok(short.length - Math.min(4, short.filter(n => n >= 4).length) >= 3, `${l.id}: thiếu câu ngắn để nghe rồi chép`); }
  assert.ok(TT.makeWriting(TT.LESSONS[0], { audio: false }).every(t => t.kind === 'order'), 'mất tiếng thì không ra câu nghe');
});

test('lưu kỹ năng đã luyện, bỏ dữ liệu sai kiểu; đường dẫn mở thẳng một kỹ năng', () => {
  const s = TT.createStore(fakeStorage({ 'tieng-trung-v1': '{"skills":{"bai-1":["nghe",7],"bai-2":"x"},"done":{}}' }));
  assert.deepEqual(s.state.skills, { 'bai-1': ['nghe'] });
  const r = TT.route('#bai-3/noi');
  assert.deepEqual([r.view, r.id, r.skill], ['lesson', 'bai-3', 'noi']);
  assert.equal(TT.route('#bai-3/xyz').skill, undefined);
  assert.equal(TT.route('#bai-3').skill, undefined);
  assert.deepEqual([TT.route('#bai-3/ngu-phap').part, TT.route('#bai-3/kiem-tra').part, TT.route('#bai-3/').part, TT.route('#bai-3/viet').part], [2, 4, undefined, undefined]);
});

/* ---------- Phiên làm bài, chấm điểm ---------- */
const R = TT.run, answer = (r, v) => { if (R.set(r, v === 's' ? 's' : { ok: v, p: 0 })) r.i++; };
const doRun = (...vs) => { const r = R.create('k', 'c', vs.map((_, i) => ({ id: i }))); vs.forEach(v => answer(r, v)); return r; };

test('chấm điểm: đúng 4, bỏ qua 2 câu nghe thì chưa đạt và không phải “đúng hết”', () => {
  const t = R.tally(doRun(true, true, true, true, 's', 's'));
  assert.deepEqual([t.total, t.right, t.wrong, t.skip, t.left], [6, 4, 0, 2, 0]);
  assert.deepEqual([t.hitRate, t.doneRate, t.score].map(TT.percent), ['100%', '66,7%', '66,7%']);
  assert.equal(t.passed, false); assert.equal(t.complete, false);
});

test('ngưỡng đạt: đủ câu và đúng từ 80%', () => {
  const p = (right, wrong, skip = 0) => TT.score({ total: right + wrong + skip, right, wrong, skip }).passed;
  assert.equal(TT.PASS_RATE, 0.8);
  assert.ok(p(8, 2)); assert.ok(p(4, 1)); assert.ok(!p(7, 3)); assert.ok(!p(9, 0, 1)); assert.ok(!p(0, 0)); assert.ok(p(24, 6)); assert.ok(!p(23, 7));
});

test('trả lời hai lần cho một câu chỉ tính một lần', () => {
  const r = R.create('k', 'c', [{}, {}]);
  assert.ok(R.set(r, { ok: false, p: 1 })); assert.ok(!R.set(r, { ok: true, p: 0 })); assert.ok(!R.set(r, 's'));
  assert.deepEqual([R.tally(r).right, R.tally(r).wrong, R.tally(r).left], [0, 1, 1]);
});

test('làm lại: câu bỏ qua được tính điểm, câu sai chỉ để luyện, không cộng trùng', () => {
  const r = doRun(true, false, 's', true, true);
  assert.deepEqual(R.need(r), [1, 2]);
  R.redo(r); assert.equal(R.cur(r), 1); answer(r, true); answer(r, true);
  const t = R.tally(r);
  assert.deepEqual([t.right, t.wrong, t.skip, t.total], [4, 1, 0, 5]); assert.ok(t.passed);
  assert.deepEqual(R.need(r), []);
  const q = doRun(false, false); R.redo(q); answer(q, false); answer(q, true); assert.deepEqual(R.need(q), [0]);
  R.redo(q); answer(q, true); assert.deepEqual(R.need(q), []); assert.equal(R.tally(q).right, 0);
});

test('câu hỏi lại trong lượt ôn không tính vào điểm', () => {
  const r = doRun(false, true); R.add(r, [{ again: true }]); answer(r, true);
  assert.deepEqual([R.tally(r).total, R.tally(r).right], [2, 1]);
});

test('lưu phiên rồi mở lại: cùng câu hỏi, cùng thứ tự đáp án, cùng vị trí', () => {
  const st = fakeStorage(), byId = Object.fromEntries(TT.LESSONS.flatMap(l => l.words).map(w => [w.zh, w])), l = TT.LESSONS[0];
  const run = R.create('bai-1/kiem-tra', TT.version(l), TT.makeTest(l, l.words)); answer(run, true); answer(run, 's');
  const labels = q => q.options.map(o => o.label + o.ok);
  TT.createStore(st).runs.save({ ...run, list: run.list.map(TT.packQuiz) });
  const back = TT.createStore(st).runs.load('bai-1/kiem-tra', TT.version(l)), list = back.list.map(q => TT.openQuiz(q, byId));
  assert.deepEqual(list.map(labels), run.list.map(labels)); assert.equal(back.i, 2); assert.deepEqual(back.ans, run.ans); assert.equal(list[0].word, run.list[0].word);
  assert.ok(back.at > 0 && back.id === run.id);
  assert.equal(TT.createStore(st).runs.load('bai-1/kiem-tra', 'giáo trình mới'), null, 'giáo trình đổi thì không dùng phiên cũ');
  assert.equal(TT.openQuiz(TT.packQuiz({ kind: 'meaning', word: { zh: '不có' }, options: [{ label: 'x', ok: true }] }), byId), null);
});

test('phiên hỏng thì bỏ, không sập', () => {
  for (const bad of ['{', 'null', '[]', '{"key":"a","id":"x","list":[1],"ans":[],"todo":[0],"i":0,"re":{}}', '{"key":"a","id":"x","list":[],"ans":[],"todo":[5],"i":0,"re":{}}', '{"key":"a"}'])
    assert.equal(TT.createStore(fakeStorage({ 'tieng-trung-phien/a': bad })).runs.load('a'), null, bad);
});

test('hai tab: nhận ra bản mới hơn của tab kia, tiến độ hai tab không đè nhau', () => {
  const st = fakeStorage(), a = TT.createStore(st), b = TT.createStore(st);
  const ra = R.create('k', 'c', [{}, {}]); a.runs.save(ra); const rb = b.runs.load('k');
  answer(ra, true); a.runs.save(ra);
  assert.equal(b.runs.ahead(rb).i, 1); assert.equal(a.runs.ahead(ra), null);
  a.update(s => { s.done['bai-1'] = D; }); b.update(s => { s.done['bai-2'] = D; });
  assert.deepEqual(TT.createStore(st).state.done, { 'bai-1': D, 'bai-2': D });
});

test('hết dung lượng: bỏ phiên cũ nhất để giữ tiến độ; hết hẳn thì báo', () => {
  const st = fakeStorage(), set = st.setItem; let room = 3000;
  st.setItem = function (k, v) { const used = Object.entries(this.m).reduce((n, [a, b]) => n + (a === k ? 0 : a.length + b.length), 0); if (used + k.length + v.length > room) throw Error('hết chỗ'); set.call(this, k, v); };
  const s = TT.createStore(st);
  for (let i = 0; i < 6; i++) { const r = R.create('p' + i, 'c', [{ t: 'x'.repeat(500) }]); assert.ok(s.runs.save(r)); }
  assert.ok(s.runs.load('p5')); assert.ok(!st.getItem('tieng-trung-phien/p0'));
  s.state.notes.你 = 'y'.repeat(1000); assert.ok(s.save()); assert.ok(s.persistent); assert.equal(TT.createStore(st).state.notes.你.length, 1000);
  room = 10; s.state.last = 'bai-2'; assert.ok(!s.save()); assert.ok(!s.persistent); assert.ok(s.full);
});

test('dữ liệu hỏng được cất riêng, không xóa mất', () => {
  const st = fakeStorage({ 'tieng-trung-v1': '{hỏng' }), s = TT.createStore(st);
  assert.ok(s.damaged); s.save(); assert.equal(st.getItem('tieng-trung-v1-hong'), '{hỏng'); assert.ok(!TT.createStore(fakeStorage()).damaged);
});

/* ---------- Trạng thái bài, luyện nói ---------- */
test('trạng thái bài: đủ các mức, bài xong từ bản cũ vẫn là đã xong', () => {
  const l = TT.LESSONS[0], S = o => TT.status(l, { ...TT.createStore(null).state, ...o }, D), T = (right, wrong, skip = 0) => ({ [l.id]: { right, wrong, skip, total: right + wrong + skip, day: D, passed: TT.score({ total: right + wrong + skip, right, wrong, skip }).passed } });
  assert.equal(S({}), 'moi'); assert.equal(S({ seen: { [l.id]: ['tu'] } }), 'xem'); assert.equal(S({ seen: { [l.id]: ['tu'] }, begun: { [l.id]: D } }), 'dang');
  assert.equal(S({ seen: { [l.id]: ['noi'] }, speak: { [l.id]: { mau: ['x', 'x'] } } }), 'xem'); assert.equal(S({ speak: { [l.id]: { mau: ['x', 'xn'] } } }), 'dang'); assert.equal(S({ tests: { [l.id + '/nghe']: T(1, 1)[l.id] } }), 'dang');
  assert.equal(S({ seen: { [l.id]: ['tu', 'hoi-thoai', 'ngu-phap'] }, skills: { [l.id]: ['nghe', 'noi', 'doc', 'viet'] } }), 'noi-dung');
  assert.equal(S({ tests: T(5, 5) }), 'chua-dat'); assert.equal(S({ tests: T(10, 0), done: { [l.id]: D } }), 'dat');
  assert.equal(S({ tests: T(10, 0), done: { [l.id]: D }, cards: { 你: { level: 1, due: D } } }), 'on'); assert.equal(S({ done: { [l.id]: D } }), 'cu');
  assert.ok(TT.waiting(T(8, 0, 2)[l.id])); assert.ok(!TT.waiting(T(4, 4, 2)[l.id])); assert.ok(!TT.waiting(T(8, 2)[l.id])); assert.ok(!TT.waiting(undefined));
});

test('luyện nói: chỉ xem hoặc chỉ nghe thì chưa tính, phải nghe mẫu rồi đọc hoặc ghi âm', () => {
  for (const [f, ok] of [['', 0], ['x', 0], ['xn', 0], ['xg', 0], ['xt', 0], ['xnt', 1], ['xng', 1], ['xgn', 1], ['xkt', 1]]) assert.equal(TT.said(f), !!ok, f);
  const ls = [['A'], ['B'], ['A']], c = sp => TT.spoken(ls, sp).complete;
  assert.ok(!c({ mau: ['x', 'x', 'x'] })); assert.ok(!c({ mau: ['xnt', 'xnt'] })); assert.ok(c({ mau: ['xnt', 'xng', 'xnt'] }));
  assert.ok(c({ B: ['', 'xnt'] })); assert.ok(!c({ A: ['xnt', '', 'x'] })); assert.ok(!c());
});

/* ---------- Lịch ôn theo thời gian ---------- */
test('lịch ôn với đồng hồ giả: ngày 1, 3, 7, 15, 31, 66', () => {
  const words = TT.LESSONS[0].words.map(w => w.zh), st = { cards: Object.fromEntries(words.map(w => [w, TT.grade(undefined, true, D, true)])) }, due = n => TT.dueIds(st, TT.addDays(D, n)).length;
  assert.equal(due(0), 0); assert.equal(due(1), words.length);
  let asked = 0;
  for (let n = 1; n <= 90; n++) { const day = TT.addDays(D, n), ids = TT.dueIds(st, day); if (ids.length) asked++; for (const w of ids) st.cards[w] = TT.grade(st.cards[w], true, day); if ([3, 7, 15, 31, 66].includes(n)) assert.equal(ids.length, words.length, 'ngày ' + n); }
  assert.equal(asked, 6); assert.ok(words.every(w => st.cards[w].level === 7));
  // Nghỉ 90 ngày: từ vẫn chờ, trả lời đúng chỉ lên một mức, sai về mức đầu.
  const c = { level: 2, due: TT.addDays(D, 2) }, late = TT.addDays(D, 90);
  assert.deepEqual(TT.grade(c, true, late), { level: 3, due: TT.addDays(late, 4) }); assert.deepEqual(TT.grade(c, false, late), { level: 1, due: TT.addDays(late, 1), miss: 1 });
});

test('trả lời hai lần trong một ngày, lùi múi giờ một ngày: lịch không nhảy hai mức', () => {
  const a = TT.grade({ level: 2, due: D }, true, D); assert.equal(TT.grade(a, true, D), a); assert.equal(TT.grade(a, true, TT.addDays(D, -1)), a);
  let c = { level: 3, due: D }; for (let i = 1; i <= 3; i++) c = TT.grade({ ...c, due: D }, false, D); assert.equal(c.miss, 3); assert.equal(TT.grade({ ...c, due: D }, true, D).miss, 3);
});

/* ---------- Xếp cấp ---------- */
const ALLW = TT.LESSONS.flatMap(l => l.words.map(w => Object.assign(w, { level: l.level })));
// Giả lập một người học: know(q) là xác suất biết câu đó, không biết thì bấm “chưa biết” hoặc đoán.
const placed = (know, { guess = false, deaf = false } = {}) => {
  const rs = []; let stage = 'hsk1', n = 0;
  for (;;) {
    const r = { stage, right: 0, wrong: 0 }; rs.push(r);
    for (const q of TT.makePlacement(stage, ALLW)) { n++; if (deaf && ['hear', 'tone', 'sound'].includes(q.kind)) continue; r[Math.random() < (know(q) || (guess ? 0.25 : 0)) ? 'right' : 'wrong']++; }
    const at = TT.placement(rs); if (!at.more) return { ...at, n }; stage = at.more;
  }
};
const most = (know, opt) => { const c = {}; for (let i = 0; i < 400; i++) { const k = placed(know, opt).start; c[k] = (c[k] || 0) + 1; } return c; };
test('xếp cấp: đủ 8 câu mỗi chặng, đủ từ, đọc, nghe, trải đều các bài', () => {
  for (const v of ['hsk1', 'hsk2', 'hsk3']) for (let i = 0; i < 30; i++) {
    const qs = TT.makePlacement(v, ALLW), n = ks => qs.filter(q => ks.includes(q.kind)).length;
    assert.equal(qs.length, 8); assert.deepEqual([n(['meaning', 'reverse']), n(['read']), n(['hear'])], [4, 2, 2]);
    for (const q of qs) { assert.equal(q.word.level, v); assert.equal(new Set(q.options.map(o => o.label)).size, 4); assert.equal(q.options.filter(o => o.ok).length, 1); }
    assert.equal(new Set(qs.map(q => q.word.zh)).size, 8);
  }
  for (let i = 0; i < 50; i++) for (const q of TT.makePlacement('pinyin', ALLW)) { assert.equal(new Set(q.options.map(o => o.label)).size, 4); assert.equal(q.options.filter(o => o.ok).length, 1); }
});
test('xếp cấp: mười kiểu người học', () => {
  const lv = { hsk1: 1, hsk2: 2, hsk3: 3 }, upTo = n => q => (lv[q.stage] <= n || q.stage === 'pinyin' ? 1 : 0);
  assert.deepEqual(most(() => 0), { 'lam-quen': 400 }); // chưa biết gì, hoặc bấm “chưa biết” hết
  assert.deepEqual(most(q => (q.stage === 'pinyin' ? 1 : 0)), { hsk1: 400 }); // chỉ biết pinyin
  assert.ok(most(q => (q.stage === 'hsk1' ? 0.5 : q.stage === 'pinyin' ? 1 : 0)).hsk1 > 300); // biết một phần HSK 1
  assert.deepEqual(most(upTo(1)), { hsk2: 400 }); assert.deepEqual(most(upTo(2)), { hsk3: 400 }); assert.deepEqual(most(upTo(3)), { hsk3: 400 });
  assert.equal(placed(upTo(3)).above, true); assert.equal(placed(upTo(3)).n, 24); assert.equal(placed(() => 0).n, 12);
  const g = most(() => 0, { guess: true }); assert.ok(((g.hsk2 || 0) + (g.hsk3 || 0)) / 400 < 0.03, 'đoán bừa không lên cấp: ' + JSON.stringify(g));
  assert.deepEqual(most(upTo(1), { deaf: true }), { hsk2: 400 }); assert.deepEqual(most(() => 0, { deaf: true }), { 'lam-quen': 400 }); // không nghe được
});
test('xếp cấp: gợi ý bài sớm nhất có từ chưa biết, bài kế tiếp theo gợi ý', () => {
  const hs = TT.LESSONS.filter(l => l.level === 'hsk2'), miss = [hs[8].words[0].zh, hs[4].words[2].zh];
  assert.equal(TT.placeLesson('hsk2', miss), hs[4].id); assert.equal(TT.placeLesson('lam-quen', []), 'lam-quen-1'); assert.equal(TT.placeLesson('hsk3', []), 'hsk3-1');
  assert.equal(TT.nextLesson([...TT.INTRO, ...TT.LESSONS], { start: 'hsk2', from: hs[4].id, last: '', done: {}, tests: {} }).id, hs[4].id);
});

test('kiểm tra cuối bài: 8 từ và câu ngữ pháp của bài, mỗi câu một đáp án', () => {
  for (const l of TT.LESSONS) for (let i = 0; i < 5; i++) {
    const qs = TT.makeTest(l, l.words), g = qs.filter(q => q.kind === 'np');
    assert.equal(qs.length - g.length, 8); assert.equal(g.length, Math.min(2, l.grammar.length), l.id);
    for (const q of g) { assert.equal(q.options.length, 3); assert.equal(q.options.filter(o => o.ok).length, 1); assert.equal(q.options.find(o => o.ok).label, q.zh); }
  }
});
test('đường dẫn: thẻ, ôn từ theo cách, xếp cấp', () => {
  assert.deepEqual([TT.route('#bai-1/the').part, TT.route('#bai-1/the').cards], [0, true]); assert.equal(TT.route('#on-tap/the').mode, 'the'); assert.equal(TT.route('#on-tap/x').mode, undefined); assert.equal(TT.route('#xep-cap').view, 'placement');
});

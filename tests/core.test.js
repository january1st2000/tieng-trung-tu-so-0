const test = require('node:test');
const assert = require('node:assert/strict');
for (const f of require('../tools/content-files.js')) require(`../js/${f}.js`);
require('../js/core.js');
const TT = globalThis.TT;

const D = '2026-12-24';
const fakeStorage = (init = {}) => ({
  m: { ...init }, getItem(k) { return this.m[k] ?? null; }, setItem(k, v) { this.m[k] = v; }, removeItem(k) { delete this.m[k]; },
});

test('ngày tính theo giờ địa phương, 23h và 1h sáng là hai ngày', () => {
  assert.equal(TT.today(new Date(2026, 11, 31, 23, 0)), '2026-12-31');
  assert.equal(TT.today(new Date(2027, 0, 1, 1, 0)), '2027-01-01');
  assert.equal(TT.addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(TT.addDays('2028-02-28', 1), '2028-02-29');
});

test('lịch ôn đi đúng 1, 2, 4, 8, 16 ngày rồi giữ 16', () => {
  let c = TT.grade(undefined, true, D), day = D;
  const gaps = [];
  for (let i = 0; i < 6; i++) {
    const n = Math.round((new Date(c.due) - new Date(day)) / 864e5);
    gaps.push(n); day = c.due; c = TT.grade(c, true, day);
  }
  assert.deepEqual(gaps, [1, 2, 4, 8, 16, 16]);
});

test('sai thì về mức đầu và ôn lại ngày mai', () => {
  assert.deepEqual(TT.grade({ level: 4, due: D }, false, D), { level: 1, due: '2026-12-25' });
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
    const quiz = TT.makeQuiz(l.words, pool, { count: 8 });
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

test('xếp cấp: đúng từ 4 trên 5 câu mới lên', () => {
  assert.deepEqual(TT.placement([1]), { start: 'lam-quen' }); assert.deepEqual(TT.placement([3]), { start: 'hsk1' });
  assert.deepEqual(TT.placement([4]), { more: 'hsk2' }); assert.deepEqual(TT.placement([5, 0]), { start: 'hsk2' });
  assert.deepEqual(TT.placement([5, 4, 3]), { start: 'hsk3' }); assert.deepEqual(TT.placement([5, 4, 4]), { start: 'hsk3', above: true });
});

test('tiến độ lưu từ bản cũ (chưa có cấp) vẫn đọc được', () => {
  const s = TT.createStore(fakeStorage({ 'tieng-trung-v1': JSON.stringify({ cards: { 你: { level: 3, due: D } }, done: { 'bai-1': D }, last: 'bai-1', pinyin: false }) }));
  assert.deepEqual(s.state, { cards: { 你: { level: 3, due: D } }, done: { 'bai-1': D }, skills: {}, last: 'bai-1', start: '', pinyin: false });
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

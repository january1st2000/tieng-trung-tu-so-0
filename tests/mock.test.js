const test = require('node:test');
const assert = require('node:assert/strict');
for (const f of [...require('../tools/content-files'), 'word-info', 'core', 'store', 'learn', 'plan', 'mock-bank', 'mock']) require('../js/' + f + '.js');
const TT = globalThis.TT, M = TT.mock, min = 60000;
const levels = ['hsk1', 'hsk2', 'hsk3'];
const solution = q => q.tiles ? q.lines[0][0].split(' ').map(t => q.tiles.indexOf(TT.bare(t))) : q.answer;

test('thi thử có đường dẫn riêng, giữ nguyên kiểm tra cuối cấp', () => {
  assert.equal(TT.route('#thi-thu').view, 'mock');
  for (const level of levels) {
    assert.equal(TT.route('#thi-thu/' + level).level, level);
    assert.equal(TT.route('#thi-' + level).view, 'exam');
  }
  assert.equal(TT.route('#thi-thu/hsk4').view, 'home');
});

const specs = [
  [[20, 15, 3], [20, 17, 0]],
  [[35, 25, 3], [25, 22, 0]],
  [[40, 35, 5], [30, 30, 0], [10, 15, 0]],
];
levels.forEach((level, index) => {
  const parts = M.plan(level);
  test(level + ' sinh đủ câu từng kỹ năng, không trùng ngữ liệu, đáp án chấm được', () => {
    assert.deepEqual(parts.map(p => [p.count, p.minutes, p.review]), specs[index]);
    const versions = new Set();
    for (let seed = 0; seed < 40; seed++) {
      const { run, questions } = M.start(level, 0, seed);
      versions.add(run.cv);
      assert.equal(questions.length, [40, 60, 80][index]);
      const seen = new Set();
      questions.forEach((q, i) => {
        const skill = parts.findIndex(p => i < p.start + p.count);
        assert.ok([['match', 'listen', 'sound', 'dialogue'], ['meaning', 'cloze', 'sentence', 'passage'], ['order', 'write']][skill].includes(q.kind));
        const text = q.lines.map(l => TT.bare(l[0])).join('|');
        assert.ok(!seen.has(text), text);
        seen.add(text);
        const source = TT.LESSONS.find(l => l.id === q.lesson);
        assert.ok(source && +source.level[3] <= +level[3]);
        if (q.evidence !== undefined || q.tiles) assert.equal(source.level, level);
        else assert.ok(source.words.some(w => TT.INFO[w.zh][0] === index + 1 &&
          (['sound', 'meaning'].includes(q.kind) ? w.zh : w.ex[0]) === q.lines[0][0]));
        if (q.opts) {
          assert.ok(q.opts.length >= 2 && q.opts[q.answer]);
          assert.equal(q.opts.length, new Set(q.opts).size);
        }
        if (q.evidence !== undefined) assert.ok(q.lines[q.evidence]);
        if (q.tiles) assert.ok(!TT.checkOrder(q.tiles, q.lines[0][0]));
        if (q.gap) assert.equal(q.gap.replace('____', q.opts ? q.opts[q.answer] : q.answer), q.lines[0][0]);
        run.ans[i] = solution(q);
        assert.ok(M.correct(q, run.ans[i]), text);
      });
      assert.equal(M.grade(questions, run, parts).total, parts.length * 100);
      assert.ok(M.restore(level, run));
    }
    assert.equal(versions.size, 40);
  });
  test(level + ' tính điểm theo kỹ năng, kể cả bỏ trống và đúng sát mốc', () => {
    const { run, questions } = M.start(level, 0, 100);
    const grade = () => M.grade(questions, run, parts);
    assert.equal(grade().total, 0);
    for (const p of parts) for (let i = p.start; i < p.start + p.count * 0.6; i++) run.ans[i] = solution(questions[i]);
    assert.equal(grade().total, parts.length * 60);
    assert.ok(grade().passed);
    run.ans[0] = null;
    assert.equal(grade().passed, false);
    assert.ok(grade().weak.length);
    assert.equal(grade().skills[0].blank, parts[0].count * 0.4 + 1);
  });
  test(level + ' tính giờ theo hạn tuyệt đối qua cả lượt soát và khi tab ngủ', () => {
    const { run } = M.start(level, 0, 1);
    const end = run.deadline, total = [35, 50, 85][index] * min;
    assert.equal(M.expire(run, parts, end - 1), false);
    assert.ok(M.expire(run, parts, end));
    assert.ok(run.review);
    assert.equal(run.deadline, end + specs[index][0][2] * min);
    M.expire(run, parts, total - 1);
    assert.equal(run.section, parts.length - 1);
    assert.equal(run.i, parts.at(-1).start);
    assert.equal(run.closed, false);
    assert.ok(M.expire(run, parts, total));
    assert.equal(run.closed, true);
    assert.equal(M.expire(run, parts, total + min), false);
  });
});

test('phiên thi thử dùng đúng số câu đã trả lời, không tính câu nhảy qua hay lượt hết giờ', () => {
  const { run } = M.start('hsk1');
  run.i = 8; run.ans[0] = 0; run.ans[8] = 1;
  const sessions = () => TT.sessions({ [run.key]: run }, TT.blank(), TT.today());
  const [s] = sessions();
  assert.equal(s.hash, 'thi-thu/hsk1');
  assert.equal(s.at, 9);
  assert.equal(s.done, 2);
  assert.equal(s.total, 40);
  run.deadline = Date.now() - 45 * min;
  assert.equal(sessions().length, 0);
  assert.ok(Number.isInteger(M.summary('hsk1', run).score));
  assert.equal(run.closed, false);
  assert.equal(M.summary('hsk5', run), null);
});

test('nộp sớm không cộng giờ thừa, xếp dở và gõ sai không được điểm', () => {
  const { run, questions } = M.start('hsk3', 0, 102);
  const parts = M.plan('hsk3');
  M.submit(run, parts, min);
  assert.equal(run.deadline, 31 * min);
  assert.equal(run.i, 40);
  M.submit(run, parts, 2 * min);
  assert.equal(run.i, 70);
  assert.equal(run.deadline, 17 * min);
  run.ans[70] = [0, 1];
  run.ans[75] = '错';
  assert.equal(M.grade(questions, run, parts).skills[2].blank, 9);
  assert.equal(M.grade(questions, run, parts).total, 0);
  M.submit(run, parts, 3 * min);
  assert.ok(run.closed);
});

test('lưu, sao lưu và khôi phục đúng đề, giữ đáp án đầu tiên và cờ, lọc phiên hỏng', () => {
  const storage = {
    m: {}, get length() { return Object.keys(this.m).length; }, key(i) { return Object.keys(this.m)[i]; },
    getItem(k) { return this.m[k] ?? null; }, setItem(k, v) { this.m[k] = v; }, removeItem(k) { delete this.m[k]; },
  };
  const store = TT.createStore(storage), { run, questions } = M.start('hsk3', 0, 31415);
  run.ans[0] = 0; run.flags[2] = true;
  store.runs.save(run);
  const saved = store.check(JSON.stringify(store.pack())).data.runs[run.key];
  assert.deepEqual(M.restore('hsk3', saved), { run, questions });
  assert.equal(M.restore('hsk3', { ...saved, qs: undefined, seed: 1983 }), null);
  assert.equal(M.restore('hsk3', { ...saved, cv: '00000000' }), null);
  assert.equal(M.restore('hsk3', { ...saved, deadline: null }), null);
  saved.ans[70] = [0, 0];
  assert.equal(M.restore('hsk3', saved), null);
  store.reset();
  assert.equal(store.runs.load(run.key), null);
});

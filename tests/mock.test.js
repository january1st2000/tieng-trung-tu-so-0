const test = require('node:test');
const assert = require('node:assert/strict');
for (const f of [...require('../tools/content-files'), 'word-info', 'core', 'store', 'learn', 'plan', 'mock']) require('../js/' + f + '.js');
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
  assert.equal(M.restore('hsk3', { ...saved, seed: 1983 }), null);
  assert.equal(M.restore('hsk3', { ...saved, deadline: null }), null);
  saved.ans[70] = [0, 0];
  assert.equal(M.restore('hsk3', saved), null);
  store.reset();
  assert.equal(store.runs.load(run.key), null);
});

for (const f of ['content-phrases', 'audio', 'pictures', 'papers']) require('../js/' + f + '.js');
const fs = require('node:fs');
const patterns = [
  [['hearCheck', 'hearPic', 'hearScene', 'hearChoice'], ['readCheck', 'readPic', 'reply', 'gap']],
  [['hearCheck', 'hearScene', 'hearChoice', 'hearLong'], ['readPic', 'gap', 'judge', 'reply']],
  [['hearScene', 'hearJudge', 'hearChoice', 'hearLong'], ['reply', 'gap', 'passage'], ['order', 'write']],
];
test('mô phỏng · kiểm định ma trận, mã, ngữ liệu, pinyin, tranh, bản thu và lời giải của 180 câu', () => {
  const ids = new Set(), stimuli = new Set(), lessons = new Set();
  const clean = s => s.replace(/[^\u4e00-\u9fff]/g, '');
  const collect = x => {
    if (typeof x === 'string') lessons.add(clean(x));
    else if (x && typeof x === 'object') Object.values(x).forEach(collect);
  };
  collect(TT.LESSONS);
  // Có dùng câu thu sẵn, nhưng không lấy lại nguyên hội thoại hoặc bài đọc làm đề.
  const full = new Set([...TT.LESSONS.flatMap(l => [l.dialog.lines, l.skills.hear]), ...TT.PHRASES.map(x => x.talk)]
    .map(dialog => dialog.map(d => clean(d[1])).join('|')));
  for (const [ix, level] of levels.entries()) {
    const p = TT.papers[level], parts = M.plan(level), ends = M.timeline(level);
    assert.equal(p.questions.length, [40, 60, 80][ix]);
    assert.equal(p.repeats, 2);
    assert.equal(ends.at(-1), 0);
    for (const [s, part] of parts.entries()) {
      const types = p.questions.slice(part.start, part.start + part.count).map(q => q.kind);
      assert.deepEqual([...new Set(types)], patterns[ix][s]);
      const size = [[5, 5, 5, 5], [10, 10, 10, 5], [5, 5, 5, 10], [10, 10, 10, 10], [10, 10, 10], [5, 5]];
      const counts = size[ix === 0 ? 0 : ix === 1 ? s + 1 : s + 3];
      assert.deepEqual(types, patterns[ix][s].flatMap((kind, j) => Array(counts[j]).fill(kind)));
    }
    for (const [i, q] of p.questions.entries()) {
      assert.ok(!ids.has(q.id) && q.id.startsWith(p.code + '-'), q.id); ids.add(q.id);
      assert.ok(q.why?.length > 15 && M.names[q.kind], q.id);
      assert.ok(TT.LESSONS.some(l => l.id === q.lesson && l.level[3] <= level[3]), q.id);
      if (q.opts) {
        assert.ok(Number.isInteger(q.answer) && q.opts[q.answer], q.id);
        assert.equal(q.opts.length, new Set(q.opts).size, q.id);
      } else if (q.tiles) {
        assert.ok(!TT.checkOrder(q.tiles, q.lines[0][0]));
        assert.equal(new Set(q.tiles).size, q.tiles.length);
        for (const alt of q.alternatives || []) {
          const words = alt.split(' ').map(TT.bare);
          assert.deepEqual([...words].sort(), [...q.tiles].sort());
          assert.ok(M.correct(q, words.map(w => q.tiles.indexOf(w))));
        }
      } else {
        assert.ok(q.hint && q.gap.replace('____', q.answer) === q.lines[0][0]);
      }
      for (const item of [q.picture, q.prompt, ...q.opts || []].filter(Boolean)) {
        if (item.startsWith('@')) assert.match(TT.picture(item), /<svg.*aria-label=/, q.id);
        else if (ix < 2 && clean(item)) assert.ok(TT.paperPinyin[item], q.id);
      }
      let stimulus;
      if (i < parts[0].count) {
        assert.ok(q.seconds > 0 && ends[i] - (ends[i - 1] ?? -parts[0].minutes * min) > q.seconds * p.repeats * 1000 + 5000);
        for (const [zh, py, vi] of q.lines) {
          assert.ok(zh && py && vi, q.id);
          assert.ok(fs.statSync(__dirname + '/../audio/cau/' + TT.sentenceKey(zh) + '.mp3').size > 0, q.id);
        }
        stimulus = q.lines.map(l => clean(l[0])).join('|');
        assert.ok(!full.has(stimulus), q.id);
      } else {
        stimulus = clean(q.prompt?.replace('（ ）', q.opts?.[q.answer]) || q.lines[0][0]);
        assert.ok(!lessons.has(stimulus), q.id + ' ' + stimulus);
      }
      assert.ok(!stimuli.has(stimulus), q.id + ' ' + stimulus);
      stimuli.add(stimulus);
    }
  }
  assert.equal(ids.size, 180);
});

for (const level of levels) {
  test(level + ' mô phỏng · trắng, sai hết, ngay dưới mốc, đúng mốc và trọn điểm', () => {
    const { run, questions } = M.start(level, 0, 1, true), parts = M.plan(level);
    const grade = () => M.grade(questions, run, parts);
    assert.equal(grade().total, 0);
    run.ans = questions.map(q => q.opts ? (q.answer + 1) % q.opts.length : q.tiles ? q.tiles.map((_, i) => i) : '错');
    assert.equal(grade().total, 0);
    assert.equal(grade().skills.reduce((sum, p) => sum + p.blank, 0), 0);
    for (const p of parts) for (let i = p.start; i < p.start + p.count * .6; i++) run.ans[i] = solution(questions[i]);
    assert.equal(grade().total, grade().pass);
    run.ans[0] = null;
    assert.ok(!grade().passed);
    run.ans = questions.map(solution);
    assert.equal(grade().total, grade().max);
    assert.ok(M.restore(level, run, true));
  });
  test(level + ' mô phỏng · tải lại, ngủ qua câu, qua phần, không lẫn chế độ hoặc phiên bản', () => {
    const { run } = M.start(level, 0, 1, true), parts = M.plan(level), ends = M.timeline(level);
    const practice = M.start(level, 0, 1).run;
    assert.equal(TT.route('#' + M.link(level, true)).simulation, true);
    assert.notEqual(run.key, practice.key);
    assert.ok(M.restore(level, practice));
    assert.equal(M.restore(level, practice, true), null);
    for (const changes of [{ paper: 'v0' }, { key: practice.key }, { clip: 80 }, { clip: -1 }, { cv: 'old' }])
      assert.equal(M.restore(level, { ...run, ...changes }, true), null);
    run.clip = 1; run.flags[0] = true; run.ans[0] = 0;
    const copy = JSON.parse(JSON.stringify(run));
    assert.deepEqual(M.restore(level, copy).run, run);
    assert.equal(M.sync(copy, ends, run.deadline + ends[0] - 1), false);
    assert.equal(copy.clip, 1);
    assert.ok(M.sync(copy, ends, run.deadline + ends[4]));
    assert.equal(copy.i, 5); assert.equal(copy.clip, 0);
    assert.equal(copy.deadline, run.deadline);
    assert.ok(M.expire(copy, parts, run.deadline)); assert.ok(copy.review);
    assert.ok(!M.listening(copy)); assert.equal(copy.ans[0], 0);
    assert.ok(M.expire(copy, parts, parts.reduce((s, p) => s + p.minutes + p.review, 0) * min));
    assert.ok(copy.closed); assert.ok(!M.expire(copy, parts, 999 * min));
  });
}

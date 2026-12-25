// Hồi quy giai đoạn 2.5: năm lỗi BUG-01 đến BUG-05 và 25 tình huống bắt buộc, phần tính toán.  node --test tests/regress.test.js
// Phần chạy trên trình duyệt nằm ở tests/regress-browser.js. Bảng tình huống nào nằm ở đâu: docs/audit-v2.5/REGRESSION_TESTS.md
const test = require('node:test'), assert = require('node:assert/strict');
for (const f of require('../tools/content-files.js')) require(`../js/${f}.js`);
for (const f of ['word-info', 'core', 'store', 'learn', 'record', 'plan']) require(`../js/${f}.js`);
const TT = globalThis.TT, D = '2026-12-24', add = n => TT.addDays(D, n), L = id => TT.LESSONS.find(l => l.id === id), ALL = TT.LESSONS.flatMap(l => l.words), W = zh => ALL.find(w => w.zh === zh);
const fake = (init = {}) => ({ m: { ...init }, get length() { return Object.keys(this.m).length; }, key(i) { return Object.keys(this.m)[i] ?? null; }, getItem(k) { return this.m[k] ?? null; }, removeItem(k) { delete this.m[k]; }, setItem(k, v) { this.m[k] = String(v); } });
const py = zh => ({ kind: 'py', word: W(zh), zh, py: W(zh).py, vi: W(zh).vi }), pickQ = zh => ({ kind: 'meaning', word: W(zh), options: [{ label: W(zh).vi, ok: true, word: W(zh) }, { label: W('茶').vi, word: W('茶') }] });
const say = (st, id, more) => TT.answer(st, { id, sid: id.split(':')[0], day: D, lesson: 'bai-1', skill: 'nghe', type: 'chep', q: py('好'), tries: 1, ...more });
const last = st => st.log.at(-1), codes = st => [last(st).firstResult, last(st).finalResult], day = st => st.days[D];

/* ---------- Kết quả của một câu ---------- */
test('01 đúng ngay lần đầu: CORRECT, không vào sổ lỗi', () => {
  const st = TT.blank(); say(st, 'a:0', { ok: true, typed: 'hǎo', srs: 'co', ms: 4200 });
  assert.deepEqual(codes(st), ['CORRECT', 'CORRECT']); assert.deepEqual(day(st).k.nghe, [1, 1]); assert.deepEqual(st.wrong, {}); assert.equal(st.cards.好.level, 2);
  const e = last(st); assert.deepEqual([e.eventId, e.sessionId, e.lessonId, e.levelId, e.skill, e.exerciseType, e.wordId, e.userAnswer, e.correctAnswer, e.hintCount, e.attemptCount, e.durationMs], ['a:0', 'a', 'bai-1', 'hsk1', 'nghe', 'chep', '好', 'hǎo', 'hǎo', 0, 1, 4200]); assert.ok(!isNaN(Date.parse(e.timestamp)));
});
test('02 BUG-01 đúng sau khi dùng gợi ý: không tính sai, không vào sổ lỗi, giữ câu trả lời, mức nhớ thấp hơn đúng độc lập', () => {
  const st = TT.blank(); say(st, 'a:0', { ok: true, hints: 3, typed: 'hǎo', srs: 'co' });
  assert.deepEqual(codes(st), ['CORRECT_WITH_HINT', 'CORRECT_WITH_HINT']); assert.deepEqual(st.wrong, {}); assert.deepEqual(day(st).k.nghe, [1, 1]); assert.equal(day(st).r.INCORRECT, undefined); assert.equal(last(st).userAnswer, 'hǎo'); assert.equal(last(st).hintCount, 3);
  assert.equal(st.cards.好.level, 1); assert.equal(TT.wordState('好', st), 'hoc');
  for (let i = 0; i < 6; i++) say(st, `b${i}:0`, { ok: true, hints: 1, srs: 'co', day: add(2 + 2 * i) }); assert.equal(st.cards.好.level, 1, 'chỉ đúng nhờ gợi ý thì không bao giờ thành đã ghi nhớ');
});
test('02 đúng nhờ gợi ý không xóa lỗi cũ và không được tính vào ba lần đúng liên tiếp', () => {
  const st = TT.blank(); say(st, 'a:0', { ok: false, typed: 'hāo' }); for (let i = 0; i < 5; i++) say(st, `b${i}:0`, { ok: true, hints: 1 });
  const w = Object.values(st.wrong)[0]; assert.deepEqual([w.n, w.run, w.ok, w.goi, w.fixed], [1, 0, 0, 5, undefined]);
});
test('03 sai rồi sửa đúng: lần đầu vẫn là sai, lần cuối là đúng sau khi sửa, sổ lỗi giữ câu trả lời sai', () => {
  const st = TT.blank(); say(st, 'a:0', { ok: false, typed: 'hāo', srs: 'co' }); say(st, 'a:0', { ok: true, typed: 'hǎo', tries: 2, srs: 'co' });
  assert.equal(st.log.length, 1); assert.deepEqual(codes(st), ['INCORRECT', 'CORRECT_AFTER_RETRY']); assert.equal(last(st).userAnswer, 'hāo'); assert.equal(last(st).attemptCount, 2); assert.deepEqual(day(st).k.nghe, [1, 0]);
  const w = Object.values(st.wrong)[0]; assert.deepEqual([w.n, w.mine, w.sua, w.fixed], [1, 'hāo', 1, undefined]); assert.equal(st.cards.好.level, 1);
});
test('04 sai nhiều lần liền trong một câu chỉ là một lỗi; sai ở lượt khác mới là lỗi thứ hai', () => {
  const st = TT.blank(); for (let i = 1; i <= 4; i++) say(st, 'a:0', { ok: false, typed: 'hào' + i, tries: i });
  assert.equal(Object.values(st.wrong)[0].n, 1); assert.equal(last(st).attemptCount, 4); assert.equal(Object.values(st.wrong)[0].mine, 'hào1'); assert.deepEqual(day(st).k.nghe, [1, 0]);
  say(st, 'b:0', { ok: false, typed: 'hao' }); assert.equal(Object.values(st.wrong)[0].n, 2); assert.equal(st.log.length, 2);
});
test('05 bỏ qua: không thành sai, không vào sổ lỗi, không hạ mức nhớ; trả lời sau thì tính là lần đầu', () => {
  const st = TT.blank(); st.cards.好 = { level: 3, due: D }; say(st, 'a:0', { skip: true, srs: 'co' });
  assert.deepEqual(codes(st), ['SKIPPED', 'SKIPPED']); assert.deepEqual(st.wrong, {}); assert.deepEqual(day(st).k, {}); assert.equal(st.cards.好.level, 3); assert.equal(TT.stats(st, D).answered, 0);
  say(st, 'a:0', { skip: true }); assert.equal(day(st).r.SKIPPED, 1); say(st, 'a:0', { ok: true, typed: 'hǎo' }); assert.equal(st.log.length, 1); assert.deepEqual(codes(st), ['CORRECT', 'CORRECT']); assert.deepEqual(day(st).k.nghe, [1, 1]);
});
test('06 xem đáp án: không tính đúng, không tính sai, không vào sổ lỗi; sai rồi mới xem thì lần đầu vẫn là sai', () => {
  const st = TT.blank(); say(st, 'a:0', { ok: false, shown: true, hints: 3, tries: 0, srs: 'co' });
  assert.deepEqual(codes(st), ['REVEALED', 'REVEALED']); assert.deepEqual(st.wrong, {}); assert.deepEqual(day(st).k, {}); assert.equal(st.cards.好.due, add(1));
  say(st, 'b:0', { ok: false, typed: 'hāo' }); say(st, 'b:0', { ok: false, shown: true, tries: 1 }); assert.deepEqual(codes(st), ['INCORRECT', 'REVEALED']); assert.equal(Object.values(st.wrong)[0].n, 1); assert.deepEqual(day(st).k.nghe, [1, 0]);
});
test('07 08 gửi lại cùng một câu (tải lại trang, bấm liên tục, tab khác): không thêm bản ghi, không cộng điểm', () => {
  for (const e of [{ ok: true }, { ok: false, typed: 'x' }, { ok: true, hints: 2 }, { skip: true }, { shown: true, ok: false, tries: 0 }]) { const st = TT.blank(); say(st, 'a:0', { ...e, srs: 'co' }); const once = JSON.stringify(st); for (let i = 0; i < 5; i++) assert.equal(say(st, 'a:0', { ...e, srs: 'co' }), null); assert.equal(JSON.stringify(st), once, JSON.stringify(e)); }
});
test('03 09 làm lại câu sai trong lượt: điểm lần đầu giữ nguyên, số lần thử nằm trong phiên nên tải lại vẫn đếm tiếp', () => {
  const R = TT.run; let r = R.create('k', 'c', [1, 2]); assert.equal(R.attempt(r), 1); R.set(r, { ok: false, r: 'INCORRECT', f: 'INCORRECT' }); r.i++; R.attempt(r); R.set(r, { ok: true, r: 'CORRECT', f: 'CORRECT' }); r.i++;
  R.redo(r); r = JSON.parse(JSON.stringify(r)); assert.deepEqual(r.todo.map(k => k), [0]); assert.equal(R.attempt(r), 2); R.set(r, { ok: true }); R.settle(r, 0, 'CORRECT');
  const t = R.tally(r); assert.deepEqual([t.right, t.wrong, t.fixed], [1, 1, 1]); assert.equal(TT.resultOf(r, 0), 'CORRECT_AFTER_RETRY'); assert.equal(TT.resultOf(r, 1), 'CORRECT');
});
test('điểm của bài: câu nhờ gợi ý có trong số đúng, câu xem đáp án tính là đã làm nhưng không đúng cũng không sai', () => {
  const r = TT.run.create('k', 'c', [1, 2, 3, 4, 5]); r.ans = [{ ok: true, r: 'CORRECT' }, { ok: true, r: 'CORRECT_WITH_HINT' }, { ok: false, r: 'REVEALED' }, { ok: false, r: 'INCORRECT' }, 's'];
  const t = TT.run.tally(r); assert.deepEqual([t.right, t.hint, t.shown, t.wrong, t.skip, t.left], [2, 1, 1, 1, 1, 0]); assert.equal(t.passed, false);
});

/* ---------- Kế hoạch ngày ---------- */
const doing = () => { const st = TT.blank(); for (const l of TT.INTRO) st.done[l.id] = add(-9); for (const id of ['bai-1', 'bai-2', 'bai-3']) { st.done[id] = add(-3); st.begun[id] = add(-3); for (const w of L(id).words) st.cards[w.zh] = { level: 4, due: add(5) }; } st.last = 'bai-3'; return st; };
test('13 14 BUG-02 hai câu nghe chép bài 1 không làm tăng nhiệm vụ nghe bài 4, cũng không tăng nhiệm vụ kiểm tra', () => {
  for (const min of TT.MINUTES) {
    const st = doing(); st.plan = TT.makePlan(st, min, D); for (let i = 0; i < 2; i++) say(st, `a:${i}`, { ok: true });
    for (const t of TT.planView(st, D).items) if (t.lessonId !== 'bai-1' || t.exerciseType !== 'chep') assert.equal(t.completedCount, 0, `${min}: ${t.taskId}`);
  }
});
test('BUG-02 một câu chỉ thuộc nhiều nhất một nhiệm vụ, với mọi bài và mọi dạng', () => {
  for (const min of TT.MINUTES) {
    const st = doing(), p = (st.plan = TT.makePlan(st, min, D));
    for (const l of TT.path()) for (const type of [...Object.keys(TT.TASKS), 'thi', 'rieng']) { const e = { day: D, exerciseType: type, lessonId: l.id, firstResult: 'CORRECT' }, n = p.items.filter(t => t.date === D && e.exerciseType === t.exerciseType && (!t.lessonId || t.lessonId === l.id)).length; assert.ok(n <= 1, `${min} ${l.id} ${type}`); assert.equal(!!TT.taskOf(p, e), n === 1); }
  }
});
test('BUG-02 mục tiêu không bao giờ nhiều hơn số câu bài học thật sự có, và làm hết thì nhiệm vụ xong', () => {
  const real = { bai: l => l.quiz.length, the: l => l.words.length, 'ngu-phap': l => TT.grammarQuiz(l).length, nghe: l => l.skills.hq.length, chep: l => TT.makeDictation(l, '').length, doc: l => l.skills.rq.length, viet: l => TT.makeWriting(l).length, noi: l => l.dialog.lines.length, 'kiem-tra': l => TT.makeTest(l, ALL).length };
  for (const l of TT.path()) { const st = TT.blank(); for (const y of TT.path()) { if (y === l) break; st.done[y.id] = add(-3); } for (const min of TT.MINUTES) for (const t of TT.makePlan(st, min, D).items) if (t.lessonId) assert.ok(t.targetCount <= real[t.exerciseType](TT.path().find(x => x.id === t.lessonId)), `tới ${l.id}, ${min} phút: ${t.taskId} cần ${t.targetCount}`); }
  const st = doing(); st.plan = TT.makePlan(st, 30, D); const t = st.plan.items.find(x => x.exerciseType === 'nghe'); for (let i = 0; i < t.targetCount; i++) TT.answer(st, { id: `n:${i}`, sid: 'n', day: D, lesson: t.lessonId, skill: 'nghe', type: 'nghe', ok: i % 2 === 0, p: 0, q: { kind: 'x', q: 'c' + i, zh: '', options: [{ label: 'a', ok: true }, { label: 'b' }] } });
  assert.ok(TT.planView(st, D).items.find(x => x.taskId === t.taskId).done);
});
test('BUG-02 tổng số phút đúng 5, 10, 15, 30, 60; mỗi nhiệm vụ đủ thông tin nhận dạng; đổi thời gian không mất tiến độ', () => {
  for (const min of [5, 10, 15, 30, 60]) { const p = TT.makePlan(doing(), min, D); assert.equal(p.items.reduce((n, t) => n + t.minutes, 0), min); for (const t of p.items) assert.ok(t.taskId && t.exerciseType && t.skillId && t.date === D && t.targetCount > 0, JSON.stringify(t)); assert.equal(new Set(p.items.map(t => t.taskId)).size, p.items.length); }
  const st = doing(); st.plan = TT.makePlan(st, 15, D); const t = st.plan.items.find(x => x.exerciseType === 'the'); for (let i = 0; i < 3; i++) TT.answer(st, { id: `t:${i}`, sid: 't', day: D, lesson: t.lessonId, type: 'the', self: true, ok: true, q: { kind: 'the', word: L(t.lessonId).words[i] } });
  st.plan = TT.makePlan(st, 30, D); assert.equal(TT.planView(st, D).items.find(x => x.taskId === t.taskId).completedCount, 3);
});
test('15 học lại bài đã xong: bài vẫn xong, kết quả tốt nhất giữ nguyên, bộ đếm bài không đổi', () => {
  const st = doing(), was = TT.progress(st, D).total; TT.result(st, 'bai-1', TT.score({ total: 10, right: 10, wrong: 0, skip: 0 }), 'x', add(-3)); TT.result(st, 'bai-1', TT.score({ total: 10, right: 2, wrong: 8, skip: 0 }), 'y', D);
  assert.deepEqual(TT.progress(st, D).total, was); assert.equal(TT.status(L('bai-1'), st, D), 'dat');
});
test('16 điểm gần nhất và điểm tốt nhất nằm riêng, làm kém hơn không đè điểm tốt', () => {
  const st = TT.blank(), t = (right, wrong) => TT.score({ total: 10, right, wrong, skip: 0 }); TT.result(st, 'bai-1', t(9, 1), 'a', D); TT.result(st, 'bai-1', t(4, 6), 'b', add(1)); TT.result(st, 'bai-1', t(10, 0), 'c', add(2)); TT.result(st, 'bai-1', t(8, 2), 'd', add(3));
  assert.deepEqual([st.tests['bai-1'].right, st.late['bai-1'].right, st.late['bai-1'].n, st.hist.length], [10, 8, 4, 4]);
});

/* ---------- Phiên học dở ---------- */
const run = (key, list, more = {}) => { const [id, part = '', kind = ''] = key.split('/'), r = TT.run.create(key, TT.runCv(key, kind), list); return Object.assign(r, { w: 1, at: 1 }, more); };
test('10 11 BUG-03 nhiều phiên dở cùng lúc, phiên có làm việc gần nhất đứng đầu; chỉ mở ra xem thì không phải phiên', () => {
  const chep = l => TT.makeDictation(L(l), '').slice(0, 6).map(TT.packQuestion), a = run('bai-1/chep', chep('bai-1'), { i: 2, w: 100 }), b = run('hsk2-3/chep', chep('hsk2-3'), { i: 4, w: 300 }), c = run('hsk3-9/chep', chep('hsk3-9'), { w: 900, at: 900 }); a.ans[0] = a.ans[1] = { ok: true };
  const s = TT.sessions({ a, b, c }, TT.blank(), D); assert.deepEqual(s.map(x => x.key), ['hsk2-3/chep', 'bai-1/chep']); assert.deepEqual([s[1].at, s[1].total, s[1].name, s[1].lessonId, s[1].levelId, s[1].skillId], [3, 6, 'Nghe chép', 'bai-1', 'hsk1', 'nghe']); assert.equal((s[1].rate * 100).toFixed(1), '33.3');
  c.pad = { typed: 'ni', tray: [], picks: [] }; assert.equal(TT.sessions({ a, b, c }, TT.blank(), D)[0].key, 'hsk3-9/chep', 'đang gõ dở cũng là đang làm');
  a.closed = true; assert.ok(!TT.sessions({ a }, TT.blank(), D).length); b.cv = 'nội dung cũ'; assert.ok(!TT.sessions({ b }, TT.blank(), D).length, 'bài đã đổi nội dung thì không mời học tiếp phiên không mở lại được');
});
test('BUG-03 bài đã xong mà còn phiên dở thì vẫn nằm trong danh sách đang dở; bài tiếp theo của lộ trình là chuyện khác', () => {
  const st = doing(), a = run('bai-1/chep', TT.makeDictation(L('bai-1'), '').map(TT.packQuestion), { i: 2, w: 100 }), s = TT.sessions({ a }, st, D);
  assert.deepEqual(TT.openLessons(st, s, D).map(l => l.id), ['bai-1']); assert.equal(TT.nextLesson(TT.path(), st).id, 'bai-4');
});
test('BUG-02 BUG-03 nút Làm tiếp trỏ đúng phiên của chính nhiệm vụ, không lẫn sang bài khác', () => {
  const st = doing(); st.plan = TT.makePlan(st, 60, D); const t = st.plan.items.find(x => x.exerciseType === 'chep'), a = run('hsk3-20/chep/py', TT.makeDictation(L('hsk3-20'), 'py').map(TT.packQuestion), { i: 1, w: 9 }), b = run(`${t.lessonId}/chep/xep`, TT.makeDictation(L(t.lessonId), 'xep').map(TT.packQuestion), { i: 1, w: 5 });
  const v = TT.planView(st, D, TT.sessions({ a, b }, st, D)).items.find(x => x.taskId === t.taskId); assert.equal(v.at, `${t.lessonId}/chep/xep`); assert.equal(v.sessionId, b.id); assert.equal(TT.route('#' + v.at).kind, 'xep'); assert.ok(v.questionId);
});

/* ---------- Dữ liệu ---------- */
const lived = (from = 0, tag = 'm') => { const st = TT.blank(); for (let i = 0; i < 12; i++) TT.answer(st, { id: `${tag}${i}:0`, sid: `${tag}${i}`, q: pickQ(ALL[i + from].zh), ok: i % 3 !== 0, p: i % 3 ? 0 : 1, day: add(-(i % 4)), now: Date.UTC(2026, 11, 20, 1, i), lesson: 'bai-1', type: 'kiem-tra', srs: 'co', tries: 1 }); TT.result(st, 'bai-1', TT.score({ total: 12, right: 8, wrong: 4, skip: 0 }), tag, D); TT.addTime(st, D, 90); return st; };
const same = st => { const x = TT.fromLog(st.log); for (const [d, v] of Object.entries(x.days)) { assert.deepEqual(st.days[d].k, v.k, d); for (const [k, n] of Object.entries(v.r)) assert.equal(st.days[d].r[k], n, `${d} ${k}`); } for (const [id, n] of Object.entries(x.wrong)) assert.equal(st.wrong[id].n, n, id); };
test('12 hai tab cùng gửi một câu, rồi mỗi tab làm một câu khác: câu chung tính một lần, câu riêng không mất', () => {
  const m = fake(), a = TT.createStore(m), b = TT.createStore(m); a.update(s => { say(s, 'r:0', { ok: false, typed: 'x' }); }); b.update(s => { say(s, 'r:0', { ok: false, typed: 'x' }); }); b.update(s => { say(s, 'r:1', { ok: true, q: py('你') }); }); a.update(s => { say(s, 'r:2', { ok: true, q: py('吗') }); }); b.reload();
  assert.equal(b.state.log.length, 3); assert.deepEqual(b.state.days[D].k.nghe, [3, 2]); assert.equal(Object.values(b.state.wrong)[0].n, 1); same(b.state);
});
test('12 hai tab cùng mở: mỗi giây chỉ được tính một lần', () => {
  const m = fake(), a = TT.createStore(m), b = TT.createStore(m); let sum = 0; const t0 = 1.8e12; for (let i = 1; i <= 60; i++) { sum += a.tick(10000, t0 + i * 10000); sum += b.tick(10000, t0 + i * 10000 + 4000); }
  assert.ok(sum <= 604000 && sum >= 600000, String(sum)); assert.equal(a.tick(10000, t0 + 580000), 0, 'đồng hồ lùi một chút thì không tính lại');
});
test('17 xuất rồi nhập nhiều lần: giống hệt, không nhân đôi', () => {
  const s = TT.createStore(fake()); s.state = lived(); s.save(); const text = JSON.stringify(s.pack()), was = JSON.stringify(s.state); for (let i = 0; i < 4; i++) { const c = s.check(text); assert.equal(c.info.lost, 0); assert.ok(s.restore(c.data, i % 2 ? 'thay' : 'gop').ok); } assert.deepEqual(s.state, JSON.parse(was)); same(s.state);
});
test('18 hợp nhất hai bản: hai máy học khác nhau trong cùng ngày thì cộng đủ, câu chung chỉ tính một lần, thứ tự gộp không ảnh hưởng', () => {
  const a = lived(0, 'a'), b = lived(6, 'b'); for (const st of [a, b]) say(st, 'chung:0', { ok: false, typed: 'x', now: 1.7e12 }); const x = TT.merge(a, b), y = TT.merge(b, a);
  assert.equal(x.log.length, 25); same(x); same(y); assert.deepEqual(x.days, y.days); assert.deepEqual(TT.merge(x, b), x); assert.deepEqual(TT.merge(TT.merge(x, a), b), x); assert.equal(x.hist.length, 2);
});
test('19 dữ liệu bản đầu (v1) và giai đoạn 2 (v2): đọc đủ, bản giao diện cũ vẫn mở được, không bịa ngày học', () => {
  const v1 = { cards: { 你: { level: 3, due: D } }, done: { 'bai-1': add(-9) }, tests: { 'bai-1': { right: 9, wrong: 1, skip: 0, total: 10, day: add(-9), passed: true } }, seen: Object.fromEntries(TT.LESSONS.map(l => [l.id, ['tu']])), last: 'bai-1' };
  const s = TT.createStore(fake({ 'tieng-trung-v1': JSON.stringify(v1) })), x = TT.stats(s.state, D); assert.equal(x.days, 0); assert.ok(x.before); assert.equal(x.touched, 1); assert.equal(x.exams, 1); assert.ok(s.state.done['bai-1']);
  const v2 = { v: 2, days: { [D]: { s: 60, k: { nghe: [5, 3] } } }, words: { 你: { a: D, l: D, q: 0, run: 1, last: 'd', n: [3, 1] } }, wrong: {}, hist: [{ id: 'q', k: 'bai-1', right: 9, wrong: 1, skip: 0, total: 10, day: D, passed: true }], plan: { day: D, min: 15, items: [{ k: 'nghe', n: 5, min: 3, at: 'bai-4/nghe' }] } };
  const m = fake({ 'tieng-trung-v1': JSON.stringify(v1), 'tieng-trung-v2': JSON.stringify(v2) }), t = TT.createStore(m); assert.deepEqual(t.state.days[D].k.nghe, [5, 3]); assert.equal(t.state.words.你.n[0], 3); assert.equal(t.state.hist.length, 1); assert.equal(t.state.plan, null, 'kế hoạch kiểu cũ thì lập lại'); t.save(); assert.equal(JSON.parse(m.getItem('tieng-trung-v2')).v, 3); assert.deepEqual(TT.createStore(m).state, t.state);
});
test('19 BUG-01 gỡ dấu “Không trả lời” sai do lỗi cũ ghi vào, giữ nguyên lỗi thật; nâng cấp hai lần không đổi thêm', () => {
  const w = (zh, more) => ({ q: { kind: 'py', word: zh, zh, py: W(zh).py, vi: W(zh).vi }, right: zh, lesson: 'bai-1', skill: 'nghe', first: D, last: D, n: 1, run: 0, ok: 0, ...more });
  const v2 = { v: 2, days: { [D]: { s: 60, k: { nghe: [3, 0] } } }, words: { 好: { a: D, l: D, q: 0, run: 0, last: 's', g: [0, 1] }, 你: { a: D, l: D, q: 0, run: 0, last: 's', g: [0, 1] } }, wrong: { 'py/好': w('好', { mine: '' }), 'py/你': w('你', { mine: 'ni4' }), 'py/吗': w('吗', { mine: '', n: 3 }) } };
  const m = fake({ 'tieng-trung-v1': '{}', 'tieng-trung-v2': JSON.stringify(v2) }), s = TT.createStore(m); assert.ok(!s.state.wrong['py/好']); assert.equal(s.state.wrong['py/你'].mine, 'ni4'); assert.equal(s.state.wrong['py/吗'].n, 2); assert.deepEqual(s.state.days[D].k.nghe, [3, 1]); assert.equal(TT.wordState('好', s.state), 'hoc'); assert.equal(TT.wordState('你', s.state), 'sai');
  s.save(); assert.deepEqual(TT.createStore(m).state, s.state); const c = TT.createStore(fake()).check(JSON.stringify({ app: 'tieng-trung-tu-so-0', version: 2, savedAt: '2026-12-24T00:00:00Z', day: D, state: { ...TT.blank(), ...v2 }, runs: {} })); assert.ok(!c.data.state.wrong['py/好'], 'file sao lưu bản cũ cũng được sửa');
});
test('19 bản sao lưu phiên bản mới hơn thì từ chối', () => { const s = TT.createStore(fake()); s.state = lived(); assert.ok(s.check(JSON.stringify({ ...s.pack(), version: TT.VERSION + 1 })).error); });
test('BUG-05 mở trang bài học không phải là đã tiếp xúc từ; chạm vào từ hoặc trả lời mới tính', () => {
  const st = TT.blank(); for (const l of TT.LESSONS) st.seen[l.id] = ['tu', 'hoi-thoai', 'ngu-phap']; assert.equal(TT.stats(st, D).touched, 0); st.cards.茶 = TT.unasked(D); assert.equal(TT.stats(st, D).touched, 0); assert.equal(TT.wordState('茶', st), 'cho');
  TT.meet(st, '水', D); TT.meet(st, '水', add(1)); TT.meet(st, 'không có', D); assert.equal(TT.stats(st, D).touched, 1); assert.equal(st.met.水, D); say(st, 'a:0', { ok: true }); assert.equal(TT.stats(st, D).touched, 2);
});

/* ---------- Sổ lỗi sai ---------- */
test('22 BUG-04 吗 gõ ma1: đáp án là pinyin ma, thanh nhẹ, có loại lỗi và lời giải thích', () => {
  const st = TT.blank(); say(st, 'a:0', { q: py('吗'), ok: false, typed: 'ma1' }); const w = Object.values(st.wrong)[0], d = TT.diagnose(w);
  assert.equal(w.right, 'ma'); assert.equal(last(st).correctAnswer, 'ma'); assert.equal(TT.pinyinText(w.right), 'ma (thanh nhẹ)'); assert.equal(TT.mineText(w.mine), 'ma1 (mā)'); assert.deepEqual(d.errors.map(e => TT.ERRORS[e]), ['Sai thanh điệu']); assert.match(d.why.join(' '), /thanh nhẹ/); assert.match(d.why.join(' '), /trợ từ/);
});
test('22 loại lỗi: thanh điệu, thanh mẫu, vận mẫu, chữ, nghĩa, ngữ pháp, trật tự, thiếu, thừa', () => {
  const k = (q, mine) => TT.diagnose({ q, mine }).errors.sort().join(' '), s = { zh: '我 想 喝 茶。', py: 'wǒ xiǎng hē chá', vi: 'Tôi muốn uống trà.' };
  assert.equal(k(py('好'), 'hāo'), 'thanh'); assert.equal(k(py('好'), 'gǎo'), 'thanh-mau'); assert.equal(k(py('好'), 'hǒu'), 'van-mau'); assert.equal(k(py('好'), 'hao'), 'thanh'); assert.equal(k(py('学生'), 'xué'), 'thieu'); assert.equal(k(py('好'), 'nǐ hǎo'), 'thua');
  assert.equal(k({ kind: 'han', ...s }, '我想喝水'), 'chu'); assert.equal(k({ kind: 'han', ...s }, '我喝茶'), 'thieu'); assert.equal(k({ kind: 'type', ...s, py: undefined }, '我很想喝茶'), 'thua'); assert.equal(k({ kind: 'xep', ...s, tiles: [] }, '我 喝 想 茶'), 'trat-tu'); assert.equal(k(pickQ('水'), W('茶').vi), 'nghia');
  const np = (no, mine) => ({ kind: 'np', ...s, options: [{ label: s.zh, ok: true }, { label: no }] }); assert.equal(k(np('我 喝 想 茶。'), '我 喝 想 茶。'), 'trat-tu'); assert.equal(k(np('我 喝 茶。'), '我 喝 茶。'), 'ngu-phap thieu'); assert.equal(k(np('我 想 喝 茶 吗。'), '我 想 喝 茶 吗。'), 'ngu-phap thua');
});
test('22 mọi câu hỏi của cả 63 bài, sai kiểu nào cũng có đáp án đúng dạng, loại lỗi và lời giải thích', () => {
  let n = 0; const bad = [], one = (where, q, mine) => { n++; const d = TT.diagnose({ q: { ...q, word: q.word?.zh || q.word }, mine }), r = TT.rightOf(q); if (!r || !d.errors.length || !d.errors.every(e => TT.ERRORS[e]) || !d.why.length || d.why.some(x => !x.trim() || /undefined|null|NaN/.test(x))) bad.push(`${where} ${q.kind} ${mine}: ${JSON.stringify(d)}`); if (['py', 'thanh'].includes(q.kind) && /[\u4e00-\u9fff]/.test(r)) bad.push(`${where} ${q.kind} đáp án ${r}`); };
  for (const l of TT.INTRO) for (const q of l.quiz) for (const o of q.options) if (o !== q.a) one(l.id, { kind: 'intro', q: q.q, syl: q.syl, why: q.why, options: q.options.map(x => ({ label: x, ok: x === q.a })) }, o);
  for (const l of TT.LESSONS) {
    for (const q of [...TT.makeTest(l, ALL), ...TT.grammarQuiz(l), ...TT.makeQuiz(l.words, ALL), ...[[l.skills.hq, l.skills.hear], [l.skills.rq, l.skills.read]].flatMap(([qs, lines]) => qs.map(([q, at, ...o]) => ({ kind: 'intro', q, zh: lines[at].at(-3), py: lines[at].at(-2), options: o.map((label, i) => ({ label, ok: i === 0 })) })))]) { for (const o of q.options) if (!o.ok) one(l.id, q, o.label); one(l.id, q, ''); }
    for (const k of Object.keys(TT.DICT)) for (const q of TT.makeDictation(l, k)) for (const m of k === 'fill' ? q.options.filter(o => !o.ok).map(o => o.label) : k === 'xep' ? [q.tiles.join(' ')] : k === 'han' ? ['我', q.zh + '我'] : ['ma1', 'x', q.py + ' ma']) one(l.id, q, m);
    for (const q of TT.makeWriting(l)) one(l.id, q, q.kind === 'order' ? q.tiles.join(' ') : '我');
  }
  assert.ok(n > 5000, String(n)); assert.deepEqual(bad.slice(0, 8), []); console.log(`# đã thử ${n} câu trả lời sai`);
});

/* ---------- Giáo trình và số liệu ---------- */
test('24 bộ đếm trên bảng thống kê khớp với nhật ký gốc sau 3.000 lượt ngẫu nhiên', () => {
  let seed = 11; const rnd = n => (seed = (seed * 16807) % 2147483647) % n, st = TT.blank(); let real = 0, right = 0;
  for (let i = 0; i < 3000; i++) { const id = `r${rnd(300)}:${rnd(4)}`, old = st.log.find(e => e.eventId === id), kind = rnd(6), n = (old?.attemptCount || 0) + rnd(2); TT.answer(st, { id, sid: id, q: rnd(2) ? pickQ(ALL[rnd(200)].zh) : py(ALL[rnd(200)].zh), day: add(-rnd(5)), lesson: 'bai-1', type: 'chep', ok: kind < 3, skip: kind === 4, shown: kind === 5, hints: kind === 2 ? 1 : 0, p: kind < 3 ? 0 : 1, typed: 'x', tries: kind === 5 ? n : Math.max(1, n), srs: 'co' }); }
  for (const e of st.log) if (['CORRECT', 'CORRECT_WITH_HINT', 'INCORRECT'].includes(e.firstResult)) { real++; if (e.firstResult !== 'INCORRECT') right++; } const s = TT.stats(st, D);
  assert.equal(s.answered, real); assert.equal(s.right, right); assert.equal(new Set(st.log.map(e => e.eventId)).size, st.log.length);
});
test('23 độ phủ HSK cộng dồn: hết HSK 1 đủ 150 từ, hết HSK 2 đủ 300, hết HSK 3 đủ 600 mục của danh sách', () => {
  const std = Object.fromEntries(Object.entries(TT.INFO).map(([zh, x]) => [zh, x[0]])), have = new Set(); let late = [];
  for (const [v, n] of [['hsk1', 1], ['hsk2', 2], ['hsk3', 3]]) { for (const l of TT.LESSONS) if (l.level === v) for (const w of l.words) have.add(w.zh); late.push(...Object.keys(std).filter(zh => std[zh] && std[zh] <= n && !have.has(zh))); }
  assert.deepEqual(late, []); assert.deepEqual([1, 2, 3].map(n => Object.values(std).filter(x => x === n).length), [150, 151, 297]);
});
test('HSK 3.0: danh sách đủ 300, 200, 500 mục; cấp và số liệu trên trang khớp với nội dung thật; cấp cũ giữ nguyên', () => {
  const rows = require('../tools/hsk3/match.js')(TT.LESSONS), upto = n => rows.filter(r => r.level <= n);
  assert.deepEqual([1, 2, 3].map(n => rows.filter(r => r.level === n).length), [300, 200, 500]);
  for (const n of [1, 2, 3]) assert.deepEqual(TT.HSK3['hsk' + n], [upto(n).filter(r => r.card?.at <= n).length, upto(n).length], 'chạy lại node tools/build-hsk3.js');
  const lv = {}; for (const r of rows) if (r.card) lv[r.card.zh] = Math.min(lv[r.card.zh] || 9, r.level); for (const l of TT.LESSONS) for (const w of l.words) assert.equal(TT.INFO[w.zh]?.[2], lv[w.zh] || 0, w.zh);
  const of = w => rows.filter(r => r.zh === w).map(r => [r.py, r.card?.zh || null]); assert.deepEqual(of('只'), [['zhī', null], ['zhǐ', '只']]); assert.deepEqual(of('地'), [['de', '地'], ['dì', null]]);
  assert.equal(TT.INFO['晚上'][0], 2); assert.equal(TT.INFO['晚上'][2], 1); assert.equal(TT.INFO['名片'][2], 0);
});
test('23 từ gặp lại không tạo thêm thẻ nhớ; mọi mục đều trỏ về từ đã dạy trước đó', () => { const at = zh => TT.LESSONS.indexOf(TT.lessonOf(zh)); for (const l of TT.LESSONS) for (const r of l.review || []) { assert.ok(at(r.zh) >= 0 && at(r.zh) < TT.LESSONS.indexOf(l), `${l.id} ${r.zh}`); assert.ok(['on', 'van-dung', 'mo-rong'].includes(r.role)); assert.ok(TT.bare(r.ex[0]).includes(r.zh) || r.ex[0].split(' ').some(t => TT.bare(t) === r.zh)); } });
test('chuyển từ sang bài sớm hơn: bài đã xong giữ nguyên, từ đã học giữ nguyên thẻ, chỉ mời học từ chưa gặp', () => {
  const st = TT.blank(); st.done['bai-10'] = D; for (const w of L('bai-10').words) if (w.zh !== '能') st.cards[w.zh] = { level: 4, due: D }; assert.deepEqual(TT.addedWords(st).map(w => w.zh), ['能']); assert.ok(TT.advice(st, D).some(a => a.at === 'on-tap/bo-sung')); assert.ok(st.done['bai-10']); TT.answer(st, { id: 'x:0', q: { kind: 'the', word: W('能') }, self: true, ok: true, srs: 'co', day: D, lesson: '' }); assert.deepEqual(TT.addedWords(st), []);
});
test('25 mọi đường dẫn bài, phần, dạng nghe chép đều mở đúng chỗ; đường dẫn lạ về trang chủ', () => {
  for (const l of TT.path()) { assert.equal(TT.route('#' + l.id).lesson.id, l.id); if (l.words) for (const p of ['the', 'hoi-thoai', 'ngu-phap', 'nghe', 'chep', 'noi', 'doc', 'viet', 'kiem-tra', ...Object.keys(TT.DICT).map(k => 'chep/' + k)]) { const r = TT.route(`#${l.id}/${p}`); assert.equal(r.lesson?.id, l.id, `${l.id}/${p}`); assert.equal(r.view, 'lesson'); if (p.startsWith('chep/')) assert.equal(r.kind, p.slice(5)); } }
  assert.equal(TT.route('#bai-99').view, 'home');
});

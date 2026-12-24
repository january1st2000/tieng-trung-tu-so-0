// Lỗi do người kiểm thử độc lập tìm ra ở mốc M8. Số trong tên là số lỗi trong docs/audit-v2.5/REGRESSION_TESTS.md.  node --test tests/regress-m8.test.js
const test = require('node:test'), assert = require('node:assert/strict');
for (const f of require('../tools/content-files.js')) require(`../js/${f}.js`);
for (const f of ['word-info', 'core', 'store', 'learn', 'record', 'plan']) require(`../js/${f}.js`);
const TT = globalThis.TT, D = '2026-12-24', add = n => TT.addDays(D, n), L = id => TT.LESSONS.find(l => l.id === id), W = zh => TT.LESSONS.flatMap(l => l.words).find(w => w.zh === zh), copy = x => JSON.parse(JSON.stringify(x));
const fake = (init = {}) => ({ m: { ...init }, get length() { return Object.keys(this.m).length; }, key(i) { return Object.keys(this.m)[i] ?? null; }, getItem(k) { return this.m[k] ?? null; }, removeItem(k) { delete this.m[k]; }, setItem(k, v) { this.m[k] = String(v); } });
const q = (zh, kind = 'py') => ({ kind, word: W(zh), zh, py: W(zh).py, vi: W(zh).vi });
const say = (st, id, more) => TT.answer(st, { id, sid: id.split(':')[0], day: D, lesson: 'bai-1', skill: 'nghe', type: 'chep', q: q('好'), tries: 1, ...more });
const at = h => new Date(`${D}T${h}:00Z`), task = (type, lesson, n) => ({ exerciseType: type, lessonId: lesson, targetCount: n, date: D });

test('1 hai tab: tab kia chỉ thấy ngăn đầu vừa đổi mà ghi kế hoạch thì không được xóa nhật ký và sổ lỗi', () => {
  const real = fake(), stale = fake(); // stale: những gì tab 1 đang nhìn thấy, tới chậm hơn
  const one = TT.createStore({ ...stale, get length() { return stale.length; }, key: i => stale.key(i), getItem: k => stale.getItem(k), removeItem: k => real.removeItem(k), setItem: (k, v) => real.setItem(k, v) }), two = TT.createStore(real);
  two.update(st => say(st, 'a:0', { ok: false, typed: 'x', srs: 'co' })); stale.m[TT.KEY] = real.m[TT.KEY];
  one.update(st => { st.plan = TT.makePlan(st, 15, D); });
  const st = TT.createStore(real).state; assert.equal(st.log.length, 1); assert.equal(Object.keys(st.wrong).length, 1); assert.deepEqual(st.days[D].k.nghe, [1, 0]); assert.equal(st.plan.min, 15);
});
test('2 thi cuối cấp: mọi câu sai còn nguyên trong sổ lỗi sau khi đọc lại, có đủ nghĩa', () => {
  for (const v of ['hsk1', 'hsk2', 'hsk3']) {
    const s = fake(), a = TT.createStore(s), list = TT.makeExam(TT.LESSONS.filter(l => l.level === v).flatMap(l => l.words)); a.update(st => list.forEach((x, i) => TT.answer(st, { id: 'a:' + i, sid: 'a', q: x, ok: false, p: x.options.findIndex(o => !o.ok), day: D, type: 'thi', tries: 1 })));
    const n = Object.keys(a.state.wrong).length, b = TT.createStore(s).state; assert.ok(n >= 25); assert.equal(Object.keys(b.wrong).length, n, v); for (const w of Object.values(b.wrong)) if (['hear', 'read'].includes(w.q.kind)) assert.ok(w.q.vi);
  }
});
test('4 làm lại cùng một câu không tính hai lần; bài phải làm trọn thì tính theo lượt đi xa nhất', () => {
  const st = TT.blank(); for (const r of ['a', 'b', 'c']) say(st, r + ':0', { ok: true }); assert.equal(TT.taskCount(st, task('chep', 'bai-1', 6)), 1);
  for (const [r, ws] of [['d', '你好吗我'], ['e', '他她们你好']]) [...ws].forEach((zh, i) => W(zh) && say(st, `${r}:${i}`, { ok: true, type: 'kiem-tra', q: q(zh) }));
  const by = r => st.log.filter(e => e.sessionId === r).length; assert.equal(TT.taskCount(st, task('kiem-tra', 'bai-1', 10)), Math.max(by('d'), by('e')));
});
test('4 làm một nửa hôm qua, nửa còn lại hôm nay trong cùng lượt: nhiệm vụ hôm nay vẫn xong được', () => {
  const st = TT.blank(); for (let i = 0; i < 5; i++) say(st, 'a:' + i, { ok: true, type: 'kiem-tra', day: add(-1) }); assert.equal(TT.taskCount(st, task('kiem-tra', 'bai-1', 10)), 0);
  for (let i = 5; i < 10; i++) say(st, 'a:' + i, { ok: true, type: 'kiem-tra' }); assert.equal(TT.taskCount(st, task('kiem-tra', 'bai-1', 10)), 10);
});
test('4 luyện lỗi sai: mục tiêu không vượt số câu khác nhau thật sự có, kể cả khi đổi số phút sau lúc đã luyện', () => {
  const st = TT.blank(); for (const zh of ['好', '你']) say(st, zh + ':0', { ok: false, typed: 'x', q: q(zh) }); for (const zh of ['好', '你']) say(st, `z${zh}:0`, { ok: true, q: q(zh), type: 'loi-sai', lesson: undefined });
  const t = TT.makePlan(st, 60, D).items.find(i => i.exerciseType === 'loi-sai'); assert.equal(t.targetCount, 2);
});
test('6 BUG-05 câu nghe bỏ qua không làm từ thành đã tiếp xúc hay đang học', () => {
  const st = TT.blank(); say(st, 'a:0', { skip: true, srs: 'co' }); const s = TT.stats(st, D); assert.deepEqual([s.touched, s.learning], [0, 0]);
});
test('7 gộp file cùng ngày: lần trả lời sau quyết định lịch ôn, dù mức thấp hơn', () => {
  const a = TT.blank(); say(a, 'a:0', { ok: true, srs: 'co', now: at('02:00') }); const b = copy(a); say(b, 'b:0', { ok: false, typed: 'x', srs: 'co', now: at('09:00') });
  assert.equal(b.cards.好.level, 1); assert.equal(TT.merge(b, a).cards.好.level, 1); assert.equal(TT.merge(a, b).cards.好.level, 1);
});
test('8 gộp hai máy ra cùng một kết quả dù gộp theo chiều nào', () => {
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, ws = L('bai-1').words.map(w => w.zh);
  for (let round = 0; round < 40; round++) {
    const make = (name, st, from) => { let t = +at(from); for (let i = 0; i < 12; i++) { const zh = ws[Math.floor(rnd() * ws.length)]; t += 1 + Math.floor(rnd() * 18e5); say(st, `${name}:${i}`, { ok: rnd() > 0.5, typed: 'x' + name, srs: 'co', q: q(zh), now: new Date(t) }); } TT.result(st, 'bai-1', TT.score({ total: 9, right: Math.floor(rnd() * 10), wrong: 0, skip: 0 }), name, D, at(`${10 + Math.floor(rnd() * 10)}:${10 + round}`)); return st; };
    const base = make('goc', TT.blank(), '01:00'), a = make('may-a', copy(base), '08:00'), b = make('may-b', copy(base), '08:00'), same = st => Object.fromEntries(['cards', 'words', 'wrong', 'days', 'late', 'tests', 'hist', 'log', 'mix'].map(k => [k, st[k]]));
    assert.deepEqual(same(TT.merge(a, b)), same(TT.merge(b, a)), 'vòng ' + round); assert.deepEqual(same(TT.merge(TT.merge(a, b), b)), same(TT.merge(a, b)));
  }
});
test('8 kết quả gần nhất sau khi gộp là lần làm sau trong ngày', () => {
  const t = r => TT.score({ total: 9, right: r, wrong: 9 - r, skip: 0 }), a = TT.blank(), b = TT.blank(); TT.result(a, 'bai-1', t(7), 'x', D, at('02:00')); TT.result(b, 'bai-1', t(4), 'y', D, at('09:00'));
  assert.equal(TT.merge(a, b).late['bai-1'].right, 4); assert.equal(TT.merge(b, a).late['bai-1'].right, 4); assert.equal(TT.merge(a, b).tests['bai-1'].right, 7);
});
test('12 chữ người học nhập có dấu nháy, dấu nhọn: sổ lỗi và phiên dở giữ nguyên văn', () => {
  const typed = 'ni3 "hao" <b>x</b> & `y`', s = fake(), a = TT.createStore(s); a.update(st => say(st, 'a:0', { ok: false, typed })); assert.equal(Object.values(TT.createStore(s).state.wrong)[0].mine, typed);
  a.runs.save({ ...TT.run.create('bai-1/chep/py', 'c', [{ kind: 'py', zh: '好', py: 'hǎo', vi: 'tốt' }]), pad: { typed, tray: [], picks: [], hint: 0, tried: true, how: 'sai', first: typed, mark: typed } });
  const b = TT.createStore(fake()), c = b.check(JSON.stringify(a.pack())); assert.equal(c.info.lost, 0); b.restore(c.data, 'gop'); assert.equal(b.runs.load('bai-1/chep/py').pad.typed, typed); assert.equal(Object.values(b.state.wrong)[0].mine, typed);
});
test('13 gộp file cũ không làm sống lại lượt đã làm xong', () => {
  const s = fake(), a = TT.createStore(s), r = { ...TT.run.create('on-tap/trac-nghiem', D, ['a', 'b', 'c']), i: 1 }; r.ans[0] = { ok: true }; a.update(st => say(st, 'a:0', { ok: true })); a.runs.save(r); const file = JSON.stringify(a.pack());
  a.runs.end(r); a.restore(a.check(file).data, 'gop'); assert.equal(a.runs.load('on-tap/trac-nghiem'), null); assert.equal(a.runs.ahead(r).ended, true);
});
test('14 việc đã làm trong ngày mà kế hoạch mới không còn nhắc tới thì vẫn liệt kê được', () => {
  const st = TT.blank(), l = TT.INTRO[0]; l.quiz.forEach((x, i) => TT.answer(st, { id: 'a:' + i, sid: 'a', q: x, ok: true, day: D, lesson: l.id, skill: 'np', type: 'bai', tries: 1 })); st.done[l.id] = D; st.plan = TT.makePlan(st, 30, D);
  assert.deepEqual(TT.extraWork(st, D).map(x => [x.exerciseType, x.lessonId, x.count]), [['bai', l.id, l.quiz.length]]);
});
test('15 16 kết quả từng câu: thẻ tự chấm nằm riêng, mỗi câu chỉ đếm một lần', () => {
  const st = TT.blank(); say(st, 'the:0', { self: true, ok: true, q: { kind: 'the', word: W('好') } }); assert.equal(TT.stats(st, D).results.CORRECT, undefined); assert.equal(TT.stats(st, D).answered, 0);
  say(st, 'a:0', { ok: false, typed: 'x' }); say(st, 'a:0', { ok: false, shown: true, tries: 1 }); say(st, 'b:0', { skip: true }); say(st, 'b:0', { ok: true });
  const r = TT.stats(st, D).results; assert.deepEqual([r.INCORRECT, r.REVEALED, r.SKIPPED, r.CORRECT], [1, undefined, undefined, 1]); assert.equal(r.INCORRECT + r.CORRECT, TT.stats(st, D).answered);
});
test('19 gõ chữ Hán vào ô pinyin, gõ pinyin vào ô chữ Hán: nói đúng là sai dạng, không phải sai nghĩa', () => {
  assert.deepEqual(TT.diagnose({ q: q('好'), mine: '好' }).errors, ['dang']); assert.ok(TT.diagnose({ q: q('好', 'han'), mine: 'hao' }).errors.includes('dang')); assert.match(TT.diagnose({ q: q('好'), mine: '好' }).why[0], /pinyin/);
});
test('20 trình duyệt chặn lưu: phiên dở vẫn thấy được trong cùng lần mở', () => {
  const no = () => { throw Error('chặn'); }, a = TT.createStore({ get length() { return 0; }, key: no, getItem: no, setItem: no, removeItem: no }); const r = TT.run.create('bai-1/chep/py', 'c', [1, 2]); r.ans[0] = { ok: true }; r.i = 1; a.runs.save(r); assert.equal(Object.keys(a.runs.all()).length, 1);
});

test('M8-16 làm lại câu sai của cùng một lượt vào hôm sau: điểm, ngày và giờ của lượt đó giữ nguyên; làm nốt câu bỏ qua thì mới sửa', () => {
  const s = TT.createStore(null).state, t = { right: 6, wrong: 3, skip: 0, total: 9, passed: false };
  TT.result(s, 'bai-2', t, 'luot-1', '2026-12-01', 1000);
  const before = JSON.stringify([s.tests, s.late, s.hist]);
  TT.result(s, 'bai-2', t, 'luot-1', '2026-12-02', 9000);
  assert.equal(JSON.stringify([s.tests, s.late, s.hist]), before);
  TT.result(s, 'bai-2', { ...t, right: 7, wrong: 2 }, 'luot-1', '2026-12-02', 9500);
  assert.equal(s.hist.length, 1); assert.equal(s.late['bai-2'].right, 7); assert.equal(s.late['bai-2'].day, '2026-12-02');
});

test('M8 BUG-02 nghe chép: số câu giao không nhiều hơn dạng ít câu nhất, để chọn dạng nào cũng làm xong được', () => {
  for (const l of TT.LESSONS) {
    const st = TT.createStore(null).state; for (const x of TT.path()) { if (x === l) break; st.done[x.id] = '2026-01-01'; } st.start = 'hsk1';
    const least = Math.min(...['', ...Object.keys(TT.DICT)].map(k => TT.makeDictation(l, k || undefined).length));
    for (const m of TT.MINUTES) for (const i of TT.makePlan(st, m, '2026-12-24').items) if (i.exerciseType === 'chep' && i.lessonId === l.id) assert.ok(i.targetCount <= least, `${l.id}: giao ${i.targetCount}, có dạng chỉ ${least} câu`);
  }
});

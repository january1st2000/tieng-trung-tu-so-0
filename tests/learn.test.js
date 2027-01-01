// Nhật ký học, trạng thái, thống kê, sao lưu, tìm từ, nghe chép.  node --test tests/learn.test.js
const test = require('node:test'), assert = require('node:assert/strict');
for (const f of require('../tools/content-files.js')) require(`../js/${f}.js`);
for (const f of ['core', 'store', 'learn', 'record', 'plan']) require(`../js/${f}.js`);
const TT = globalThis.TT;
// Một câu trả lời đơn giản để đếm: kỹ năng và đúng sai.
TT.count = (st, day, skill, ok) => (skill === 'noi' ? TT.practiced(st, { id: `noi${Math.random()}`, lesson: 'bai-1', skill: 'noi', type: 'noi', question: 'x', day }) : TT.answer(st, { q: { kind: 'x', q: 'câu', zh: '', options: [{ label: 'a', ok: true }, { label: 'b' }] }, ok, p: ok ? 0 : 1, day, skill }));
const D = '2026-12-24', add = n => TT.addDays(D, n), L = id => TT.LESSONS.find(l => l.id === id), ALL = TT.LESSONS.flatMap(l => l.words), W = zh => ALL.find(w => w.zh === zh);
const fake = (init = {}, room = Infinity) => ({
  m: { ...init }, room, get length() { return Object.keys(this.m).length; }, key(i) { return Object.keys(this.m)[i] ?? null; }, getItem(k) { return this.m[k] ?? null; }, removeItem(k) { delete this.m[k]; },
  setItem(k, v) { const used = Object.entries(this.m).reduce((n, [a, b]) => n + (a === k ? 0 : a.length + b.length), 0); if (used + k.length + v.length > this.room) throw Error('QuotaExceededError'); this.m[k] = String(v); },
});
let seed = 7; const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
// Làm bài kiểm tra cuối bài như trên trang: want(q, i) trả về true, false hoặc 's'.
let turn = 0;
const exam = (st, l, want, day = D) => {
  const qs = TT.makeTest(l, ALL, { rand }), n = { right: 0, wrong: 0, skip: 0 };
  qs.forEach((q, i) => { const a = want(q, i, qs), ok = a === true; n[a === 's' ? 'skip' : ok ? 'right' : 'wrong']++; TT.answer(st, { q, ok, p: q.options.findIndex(o => !!o.ok === ok), skip: a === 's', day, lesson: l.id, srs: 'co' }); });
  const t = TT.score({ total: qs.length, ...n }); TT.begin(st, l.id, l.id + '/kiem-tra', day); TT.result(st, l.id, t, 'luot' + ++turn, day);
  for (const w of l.words) st.cards[w.zh] ||= TT.unasked(day);
  if (t.passed) st.done[l.id] ||= day;
  return { t, qs };
};

/* ---------- Tiến độ và trạng thái ---------- */
test('tiến độ theo cấp: 1 bài HSK 1 xong, đang học HSK 3 bài 5', () => {
  const st = TT.blank(); st.done['bai-1'] = D; TT.begin(st, 'hsk3-5', 'hsk3-5/nghe', D);
  const p = TT.progress(st, D);
  assert.deepEqual(p.total, { all: 99, done: 1 }); assert.deepEqual(p.levels.map(v => [v.name, v.done, v.all]), [['Làm quen', 0, 4], ['HSK 1', 1, 22], ['HSK 2', 0, 24], ['HSK 3', 0, 49]]);
  assert.equal(p.now.title, 'Xin nghỉ ốm'); assert.equal(p.now.no, 5);
});
test('chỉ mở bài ra xem thì là Đã xem, không thành bài đang học', () => {
  const st = TT.blank(); st.seen['hsk3-5'] = ['tu', 'hoi-thoai']; st.place = 'hsk3-5';
  assert.equal(TT.status(L('hsk3-5'), st, D), 'xem'); assert.equal(TT.current(st), null); assert.equal(Object.keys(st.days).length, 0);
  TT.begin(st, 'hsk3-5', 'hsk3-5', D); assert.equal(TT.status(L('hsk3-5'), st, D), 'dang'); assert.equal(TT.current(st).id, 'hsk3-5');
});
test('làm lại kém hơn thì giữ kết quả tốt nhất, lưu riêng lần gần nhất, bài đã đạt vẫn đạt', () => {
  const st = TT.blank(), l = L('bai-4');
  exam(st, l, () => true); exam(st, l, (q, i) => i < 3, add(1));
  assert.equal(st.tests['bai-4'].right, 10); assert.ok(st.tests['bai-4'].passed); assert.equal(st.late['bai-4'].right, 3); assert.equal(st.late['bai-4'].n, 2); assert.equal(st.hist.length, 2); assert.ok(st.done['bai-4']);
  assert.notEqual(TT.status(l, st, D), 'chua-dat');
});
test('làm nốt câu nghe đã bỏ qua thì sửa đúng lượt cũ, không thành hai lượt', () => {
  const st = TT.blank(), t = (right, wrong, skip) => TT.score({ total: 10, right, wrong, skip });
  TT.result(st, 'bai-1', t(8, 0, 2), 'a', D); assert.ok(TT.waiting(st.late['bai-1'])); TT.result(st, 'bai-1', t(9, 1, 0), 'a', D);
  assert.equal(st.hist.length, 1); assert.equal(st.late['bai-1'].n, 1); assert.ok(st.tests['bai-1'].passed);
});

/* ---------- Từ vựng ---------- */
for (const [name, k] of [['0%', 0], ['30%', 3], ['80%', 8], ['100%', 10]]) test(`làm bài đạt ${name}: từng từ có trạng thái riêng`, () => {
  const st = TT.blank(), l = L('bai-4'), { t, qs } = exam(st, l, (q, i) => i < k); assert.equal(t.right, k); assert.equal(t.passed, k >= 8);
  const asked = qs.filter(q => q.word), zh = f => asked.filter(q => f(qs.indexOf(q))).map(q => q.word.zh);
  for (const x of zh(i => i < k)) { assert.equal(TT.wordState(x, st), 'dung', x); assert.equal(st.cards[x].due, add(2)); }
  for (const x of zh(i => i >= k)) { assert.equal(TT.wordState(x, st), 'sai', x); assert.equal(st.cards[x].due, add(1)); }
  const rest = l.words.filter(w => !asked.some(q => q.word === w)); assert.equal(rest.length, l.words.length - 8);
  for (const w of rest) { assert.equal(st.cards[w.zh].level, 0); assert.ok(!['dung', 'nho', 'lau', 'hoc'].includes(TT.wordState(w.zh, st)), 'từ chưa hỏi không được coi là nhớ'); }
  assert.equal(Object.keys(st.wrong).length, 10 - k);
});
test('bỏ qua hết câu nghe: từ bị bỏ qua có trạng thái riêng, không tính sai và không vào nhật ký điểm', () => {
  const st = TT.blank(), l = L('bai-7'), ear = q => ['listen', 'tone'].includes(q.kind), { t, qs } = exam(st, l, q => (ear(q) ? 's' : true));
  const skipped = qs.filter(ear); assert.ok(skipped.length); assert.equal(t.wrong, 0); assert.ok(!t.passed);
  for (const q of skipped) { assert.equal(TT.wordState(q.word.zh, st), 'qua'); assert.equal(st.cards[q.word.zh].level, 0); }
  assert.equal(TT.stats(st, D).answered, qs.length - skipped.length); assert.equal(Object.keys(st.wrong).length, 0);
  assert.ok(TT.advice(st, D).some(a => /câu nghe chưa làm/.test(a.text) && a.at === 'bai-7/kiem-tra'));
});
test('từ sai nhiều lần thành Thường xuyên nhầm, chờ ngắn hơn; đúng ba lần liền thì thoát', () => {
  const st = TT.blank(), q = { kind: 'meaning', word: W('水'), options: [{ label: 'nước', ok: true, word: W('水') }, { label: 'trà', ok: false, word: W('茶') }] }, go = (ok, day) => TT.answer(st, { q, ok, p: ok ? 0 : 1, day, srs: 'co' });
  for (let i = 0; i < 4; i++) go(false, add(i)); assert.equal(TT.wordState('水', st), 'nham'); assert.equal(st.cards.水.miss, 3);
  go(true, add(4)); assert.equal(TT.wordState('水', st), 'nham'); assert.equal(st.cards.水.due, add(5), 'từ hay nhầm chờ bằng nửa thời gian');
  go(true, add(5)); go(true, add(7)); assert.notEqual(TT.wordState('水', st), 'nham');
  assert.equal(st.mix['水|茶'], 4); assert.ok(TT.advice(st, add(7)).some(a => /nhầm (水 và 茶|茶 và 水) 4 lần/.test(a.text)));
});
test('đúng đều đặn thì lên Đã ghi nhớ rồi Ghi nhớ lâu dài, khoảng cách giãn dần', () => {
  const st = TT.blank(), q = { kind: 'reverse', word: W('茶'), options: [{ label: '茶', ok: true, word: W('茶') }] }; let day = D; const seen = [], gaps = [];
  for (let i = 0; i < 6; i++) { TT.answer(st, { q, ok: true, p: 0, day, srs: 'co' }); seen.push(TT.wordState('茶', st)); const due = st.cards.茶.due; gaps.push(Math.round((new Date(due) - new Date(day)) / 864e5)); day = due; }
  assert.deepEqual(gaps, [2, 4, 8, 16, 35, 90]); assert.deepEqual(seen, ['dung', 'dung', 'nho', 'nho', 'lau', 'lau']);
});
test('khả năng của từng từ tách theo nghĩa, mặt chữ, nghe, viết; ít dữ liệu thì chưa kết luận', () => {
  const st = TT.blank(), go = (kind, ok) => TT.answer(st, { q: { kind, word: W('水'), zh: '水', options: [{ label: 'x', ok: true }] }, ok, p: 0, day: D });
  go('meaning', true); go('meaning', true); go('listen', false); go('listen', false); go('han', true);
  const a = Object.fromEntries(TT.ability('水', st).map(x => [x.k, x.level])); assert.deepEqual(a, { c: null, n: 'tot', g: 'yeu', v: null });
});
test('dữ liệu bản cũ không có lịch sử từng từ: thẻ cũ vẫn có trạng thái, không bịa ngày học', () => {
  const s = TT.createStore(fake({ 'tieng-trung-v1': JSON.stringify({ cards: { 你: { level: 1, due: D }, 好: { level: 4, due: D }, 我: { level: 7, due: D }, 很: { level: 2, due: D, miss: 3 } }, done: { 'bai-1': D } }) }));
  assert.deepEqual(['你', '好', '我', '很', '吗'].map(z => TT.wordState(z, s.state)), ['hoc', 'nho', 'lau', 'nham', 'moi']);
  const x = TT.stats(s.state, D); assert.equal(x.days, 0); assert.equal(x.rate, null); assert.equal(x.due, 4); assert.equal(TT.growth(s.state, [D])[0].n, 4);
});

/* ---------- Lỗi sai ---------- */
test('sổ lỗi sai: gộp cùng câu, đếm số lần, đúng ba lần liền thì khắc phục nhưng còn lịch sử', () => {
  const st = TT.blank(), q = { kind: 'np', q: 'Câu nào đúng?', zh: '我 不 去。', py: 'wǒ bú qù', vi: 'Tôi không đi.', why: 'x', options: [{ label: '我 不 去。', ok: true }, { label: '我 没 去。', ok: false }] };
  const go = (ok, n) => TT.answer(st, { q, ok, p: ok ? 0 : 1, day: add(n), lesson: 'bai-3', skill: 'np' }), one = () => Object.values(st.wrong)[0];
  go(true, 0); assert.equal(Object.keys(st.wrong).length, 0); go(false, 0); go(false, 1); assert.deepEqual([one().n, one().mine, one().right, one().first, one().last], [2, '我 没 去。', '我 不 去。', D, add(1)]);
  go(true, 2); go(true, 3); assert.ok(!one().fixed); assert.equal(TT.mistakes(st).length, 1); go(true, 4); assert.equal(one().fixed, add(4)); assert.equal(TT.mistakes(st).length, 0); assert.equal(TT.mistakes(st, { fixed: true })[0].ok, 3);
  go(false, 9); assert.ok(!one().fixed); assert.equal(one().n, 3); assert.equal(one().first, D);
  assert.equal(TT.mistakes(st, { level: 'hsk1', lesson: 'bai-3', skill: 'np' }).length, 1); assert.equal(TT.mistakes(st, { level: 'hsk2' }).length, 0);
});

/* ---------- Thống kê ---------- */
test('chuỗi ngày: nhiều ngày liên tục, đứt quãng, hôm nay chưa học, đồng hồ lùi', () => {
  const st = TT.blank(); for (let i = 0; i < 400; i++) TT.addTime(st, add(-i), 60);
  assert.deepEqual(TT.streak(st, D), { now: 400, best: 400, days: 400 }); assert.equal(TT.streak(st, add(1)).now, 400); assert.equal(TT.streak(st, add(2)).now, 0);
  delete st.days[add(-3)]; assert.deepEqual(TT.streak(st, D), { now: 3, best: 396, days: 399 });
  assert.equal(TT.streak(st, add(-10)).now, 390, 'đồng hồ lùi thì không đếm ngày ở tương lai'); assert.equal(TT.streak(TT.blank(), D).now, 0);
});
test('thống kê chỉ từ dữ liệu thật; ít câu thì chưa đánh giá; nói không có điểm', () => {
  const st = TT.blank(); let s = TT.stats(st, D); assert.equal(s.rate, null); assert.equal(s.touched, 0); assert.deepEqual(TT.advice(st, D), []);
  for (let i = 0; i < 19; i++) TT.count(st, D, 'nghe', i % 2 === 0); for (let i = 0; i < 50; i++) TT.count(st, D, 'noi');
  let k = Object.fromEntries(TT.skillStats(st).map(x => [x.k, x])); assert.equal(k.nghe.n, 19); assert.equal(k.nghe.rate, null); assert.equal(k.noi.n, 50); assert.equal(k.noi.rate, null);
  TT.count(st, D, 'nghe', true); k = Object.fromEntries(TT.skillStats(st).map(x => [x.k, x])); assert.equal(k.nghe.rate, 11 / 20); assert.equal(TT.stats(st, D).answered, 20);
});
test('kế hoạch ngày: đủ phút, việc xong nhận ra từ nhật ký, người mới và người học dở', () => {
  const sum = p => p.items.reduce((n, i) => n + i.minutes, 0), fine = (p, who) => { assert.equal(sum(p), p.min, `${who} ${p.min}`); assert.equal(new Set(p.items.map(i => i.taskId)).size, p.items.length); assert.ok(p.items.every(i => i.targetCount > 0 && i.minutes > 0 && TT.route('#' + i.at).view !== 'home'), JSON.stringify(p.items)); };
  for (const min of TT.MINUTES) { const p = TT.makePlan(TT.blank(), min, D); fine(p, 'người mới'); assert.equal(p.items[0].at, TT.INTRO[0].id); }
  const st = TT.blank(); for (const l of TT.INTRO) st.done[l.id] = D; exam(st, L('bai-1'), () => true, add(-3)); exam(st, L('bai-2'), (q, i) => i < 5, add(-3)); st.done['bai-2'] = D; st.last = 'bai-2';
  for (const min of TT.MINUTES) fine(TT.makePlan(st, min, D), 'đang học');
  const end = TT.blank(); for (const l of TT.path()) end.done[l.id] = add(-9); for (const w of ALL) end.cards[w.zh] = { level: 5, due: add(5) }; for (const min of TT.MINUTES) fine(TT.makePlan(end, min, D), 'học hết');
  for (const l of TT.LESSONS) { const x = TT.blank(); for (const y of TT.path()) { if (y === l) break; x.done[y.id] = add(-3); } for (const min of TT.MINUTES) fine(TT.makePlan(x, min, D), 'tới ' + l.id); }
  st.plan = TT.makePlan(st, 15, D); assert.equal(TT.planView(st, add(1)), null);
  const on = () => TT.planView(st, D).items[0]; assert.equal(on().exerciseType, 'on-tap'); assert.equal(on().completedCount, 0); const go = i => TT.answer(st, { id: `on:${i}`, q: { kind: 'meaning', word: ALL[i], options: [] }, ok: true, day: D, type: 'on-tap' });
  for (let i = 0; i < 4; i++) go(i); go(3); assert.equal(on().completedCount, 4); assert.ok(!on().done); for (let i = 4; i < 40; i++) go(i); assert.ok(on().done); assert.equal(on().completedCount, on().targetCount);
});

/* ---------- Lưu, chuyển dữ liệu, sao lưu ---------- */
const lived = () => { const st = TT.blank(); for (let i = 0; i < 6; i++) exam(st, TT.LESSONS[i], (q, j) => j % 4 !== 0, add(-20 + i)); st.fav = ['你']; st.mine = ['水']; st.notes.你 = 'ghi <b>chú</b> & "riêng"'; TT.addTime(st, D, 300); return st; };
const filled = () => { const m = fake(), s = TT.createStore(m); s.state = lived(); s.save(); s.runs.save({ ...TT.run.create('bai-9/kiem-tra', 'c', [{ kind: 'x', options: [] }]), i: 1 }); return { m, s }; };
test('dữ liệu bản cũ: đọc đủ, giữ bản gốc, bản cũ của trang vẫn đọc được sau khi ghi', () => {
  const old = JSON.stringify({ cards: { 你: { level: 3, due: D } }, done: { 'bai-1': D }, tests: { 'bai-1': { right: 9, wrong: 1, skip: 0, total: 10, day: D, passed: true } }, seen: { 'bai-2': ['tu'] }, skills: {}, speak: {}, last: 'bai-1', start: '', from: '', place: 'bai-2', pinyin: false });
  const m = fake({ 'tieng-trung-v1': old }), s = TT.createStore(m); assert.equal(m.getItem('tieng-trung-v1-goc'), old);
  assert.equal(TT.current(s.state), null, 'bài mới chỉ mở ra xem ở bản cũ không thành bài đang học'); s.update(st => TT.begin(st, 'bai-2', 'bai-2', D));
  const v1 = JSON.parse(m.getItem('tieng-trung-v1')); assert.deepEqual(Object.keys(v1).sort(), Object.keys(JSON.parse(old)).sort()); assert.deepEqual(v1.cards, { 你: { level: 3, due: D } }); assert.equal(JSON.parse(m.getItem('tieng-trung-v2')).v, 3);
  m.setItem('tieng-trung-v1', JSON.stringify({ ...v1, last: 'bai-3' })); assert.equal(TT.createStore(m).state.begun['bai-2'], D, 'tab còn chạy bản cũ ghi vào thì phần mới không mất');
});
test('xuất rồi nhập ở máy khác: mọi thứ giống hệt', () => {
  const { s } = filled(), text = JSON.stringify(s.pack()), other = TT.createStore(fake()), c = other.check(text); assert.ok(c.data, c.error); assert.equal(c.info.lost, 0); assert.equal(c.info.done, 0); assert.equal(c.info.notes, 1);
  assert.ok(other.restore(c.data, 'thay').ok); assert.deepEqual(other.state, s.state); assert.deepEqual(other.runs.all(), s.runs.all());
});
test('nhập một file nhiều lần, hoặc gộp hai máy: không nhân đôi lịch sử, không mất gì', () => {
  const { s } = filled(), text = JSON.stringify(s.pack()), before = JSON.stringify(s.state);
  for (let i = 0; i < 3; i++) assert.ok(s.restore(s.check(text).data, 'gop').ok); assert.equal(JSON.stringify(s.state.hist), JSON.stringify(JSON.parse(before).hist)); assert.deepEqual(s.state, JSON.parse(before));
  const b = TT.createStore(fake()); b.state = TT.blank(); exam(b.state, TT.LESSONS[0], () => true, add(-1)); b.state.done['bai-1'] = add(-1); b.state.notes.你 = 'máy hai'; b.save(); const more = b.state.hist.length;
  assert.ok(b.restore(b.check(text).data, 'gop').ok); assert.equal(b.state.hist.length, s.state.hist.length + more); assert.ok(b.state.done['bai-1']); assert.ok(b.state.tests['bai-1'].passed); assert.match(b.state.notes.你, /máy hai/); assert.match(b.state.notes.你, /ghi/); const once = JSON.stringify(b.state); b.restore(b.check(text).data, 'gop'); assert.equal(JSON.stringify(b.state), once);
});
test('hoàn tác lần nhập: trở lại đúng như trước, kể cả khi máy đang trống', () => {
  const { s } = filled(), text = JSON.stringify(s.pack()), b = TT.createStore(fake()); b.state.fav = ['好']; b.save(); b.restore(b.check(text).data, 'thay'); assert.ok(b.canUndo()); assert.ok(b.undo().ok); assert.deepEqual(b.state, { ...TT.blank(), fav: ['好'] }); assert.ok(!b.canUndo());
  const c = TT.createStore(fake()); c.restore(c.check(text).data, 'thay'); assert.ok(c.undo().ok); assert.deepEqual(c.state, TT.blank());
});
test('file hỏng, lạ, mới hơn hoặc rỗng thì từ chối và không đụng dữ liệu đang có', () => {
  const { m, s } = filled(), before = JSON.stringify(m.m), ok = s.pack();
  for (const bad of ['', '   ', '{', 'null', '[]', '7', '"x"', '{"a":1}', JSON.stringify(ok).slice(0, 500), JSON.stringify({ ...ok, app: 'khác' }), JSON.stringify({ ...ok, version: 99 }), JSON.stringify({ ...ok, version: undefined }), JSON.stringify({ ...ok, state: [] }), JSON.stringify({ ...ok, state: null, runs: {} }), JSON.stringify({ ...ok, state: { cards: { a: 1 } }, runs: {} }), 'x'.repeat(8e6 + 1)]) { const c = s.check(bad); assert.ok(c.error && !c.data, String(bad).slice(0, 60)); }
  assert.equal(JSON.stringify(m.m), before);
});
test('file có mã độc hoặc kiểu lạ: chỉ giữ phần sạch', () => {
  const { s } = filled(), x = JSON.parse(JSON.stringify(s.pack())), evil = '<img src=x onerror=alert(1)>';
  x.state.place = `"><script>1</script>`; x.state.fav = ['你', evil, 5]; x.state.done[evil] = D; x.state.wrong['a/b'] = { q: { kind: 'np', q: evil }, first: D, last: D, n: 1 }; x.state.hist.push({ id: evil, k: 'a', right: 1, wrong: 0, skip: 0, total: 1, day: D }); x.state.days['2026-99-99'] = { s: 5 }; x.state.cards.好 = { level: 99, due: D };
  x.state.plan = { day: D, min: 5, items: [{ k: 'on', n: 1, min: 5, at: evil }] }; x.runs.bad = { key: 'bad', id: 'z', list: [{ q: evil }], ans: [null], todo: [0], i: 0, re: {} }; x.state = JSON.parse(JSON.stringify(x.state).replace('{', '{"__proto__":{"pwn":1},'));
  const c = s.check(JSON.stringify(x)); assert.ok(c.data); const out = JSON.stringify({ ...c.data, state: { ...c.data.state, notes: {} } }); assert.ok(!/[<>]/.test(out), out.match(/.{30}[<>].{30}/)?.[0]); assert.deepEqual(c.data.state.fav, ['你']); assert.ok(!c.data.runs.bad); assert.equal(c.data.state.plan, null); assert.equal({}.pwn, undefined); assert.ok(c.info.lost > 0); assert.equal(TT.esc('<b a="1">\'&'), '&#60;b a=&#34;1&#34;&#62;&#39;&#38;');
});
test('bản gốc v1 chép tay cũng nhập được', () => { const c = TT.createStore(fake()).check('{"cards":{"你":{"level":3,"due":"2026-12-24"}},"done":{"bai-1":"2026-12-20"}}'); assert.ok(c.data); assert.equal(c.info.done, 1); assert.equal(c.data.state.cards.你.level, 3); });
test('máy gần đầy: nhập không vừa thì trả lại nguyên trạng', () => {
  const { m, s } = filled(), used = () => Object.entries(m.m).reduce((n, [a, b]) => n + a.length + b.length, 0), big = lived(); for (let i = 0; i < 400; i++) big.hist.push({ id: 'x' + i, k: 'bai-1', right: 1, wrong: 0, skip: 0, total: 1, day: D, passed: true });
  const own = JSON.stringify(s.state), text = JSON.stringify({ ...s.pack(), state: big });
  m.room = used() + 100; assert.match(s.restore(s.check(text).data, 'thay').error, /hết chỗ/); assert.deepEqual(TT.createStore(m).state, JSON.parse(own));
  m.room = used() * 2 + 3000; const r = s.restore(s.check(text).data, 'thay'); assert.match(r.error || '', /trả lại/); assert.deepEqual(TT.createStore(m).state, JSON.parse(own)); assert.ok(TT.createStore(m).runs.load('bai-9/kiem-tra'));
});
test('ba năm học đều vẫn nhỏ hơn giới hạn 5 triệu ký tự của trình duyệt', () => {
  const st = TT.blank(); let n = 0; for (let i = 0; i < 1100; i++) { TT.addTime(st, add(-i), 900); st.days[add(-i)].k = Object.fromEntries(['nghe', 'noi', 'doc', 'viet', 'np', 'the', 'on', 'loi'].map(k => [k, [30, 20]])); st.days[add(-i)].r = { CORRECT: 90, INCORRECT: 30, SKIPPED: 5, CORRECT_WITH_HINT: 9 }; }
  for (const l of TT.LESSONS) for (let r = 0; r < 3; r++) exam(st, l, () => rand() > 0.4); for (const w of ALL) st.notes[w.zh] = 'ghi chú dài chừng này chữ cho mỗi từ'; while (st.hist.length < 1500) st.hist.push({ ...st.hist[n], id: 'h' + n++ });
  const m = fake(), s = TT.createStore(m); s.state = st; s.save(); const size = s.size(); assert.ok(size < 2.2e6, String(size)); console.log(`# dữ liệu ba năm: ${size} ký tự`);
  const t = performance.now(); for (let i = 0; i < 10; i++) s.update(x => { x.pinyin = !x.pinyin; }); console.log(`# mỗi lần ghi: ${((performance.now() - t) / 10).toFixed(1)} ms`);
});
test('hai tab cùng ghi: không tab nào đè mất phần của tab kia', () => { const m = fake(), a = TT.createStore(m), b = TT.createStore(m); a.update(s => { s.fav.push('你'); TT.count(s, D, 'nghe', true); }); b.update(s => { s.notes.好 = 'x'; TT.count(s, D, 'nghe', true); }); a.reload(); assert.deepEqual(a.state.fav, ['你']); assert.equal(a.state.notes.好, 'x'); assert.deepEqual(a.state.days[D].k.nghe, [2, 2]); });

/* ---------- Tìm từ ---------- */
test('tìm từ: chữ, pinyin có dấu, không dấu, số, nghĩa có dấu và không dấu, Hán Việt', () => {
  const top = q => TT.searchWords(q)[0]?.zh, has = (q, zh) => assert.ok(TT.searchWords(q).some(w => w.zh === zh), `${q} phải ra ${zh}, được ${TT.searchWords(q).slice(0, 8).map(w => w.zh)}`);
  for (const q of ['学生', 'xuéshēng', 'xuésheng', 'xuesheng', 'xue2sheng', 'xue2 sheng5', 'xue sheng', 'học sinh', 'hoc sinh']) has(q, '学生');
  has('ni3', '你'); has('nǐ', '你'); has('ni', '你'); assert.ok(!TT.searchWords('ni4').some(w => w.zh === '你')); has('nv3 er2', '女儿'); has('nü3er2', '女儿'); has('nuer', '女儿'); has('nǚ’ér', '女儿'); has('shi2hou', '时候'); assert.equal(top('nước'), '水'); has('nuoc', '水'); has('越南', '越南'); has('viet nam', '越南'); has('Việt Nam', '越南'); assert.equal(TT.searchWords('zzzz').length, 0); assert.equal(TT.searchWords('').length, 1095); assert.equal(TT.searchWords('<b>').length, 0);
  for (const w of ALL) { assert.ok(TT.searchWords(w.py).some(x => x.zh === w.zh), `${w.py} ra ${w.zh}`); const ps = TT.readPinyin(w.py); assert.ok(ps, w.py); assert.ok(TT.searchWords(ps.map(p => p.s + (p.t || 5)).join('')).some(x => x.zh === w.zh), `số ${w.py}`); assert.ok(TT.searchWords(w.vi.split(/[,;(]/)[0]).some(x => x.zh === w.zh), w.vi); }
});
test('tách pinyin: số tiếng khớp số chữ ở mọi từ, trừ âm cuộn lưỡi', () => { for (const w of ALL) { const n = TT.readPinyin(w.py).length, c = [...w.zh].length; assert.ok(n === c || (/儿/.test(w.zh) && n === c - 1), `${w.zh} ${w.py} ${JSON.stringify(TT.readPinyin(w.py))}`); } });

/* ---------- Nghe chép ---------- */
test('chấm chữ Hán: đúng, sai, thiếu, thừa từng chữ', () => {
  const g = (t, z) => TT.gradeHan(t, z), ks = r => r.cells.map(c => c.k).join(' '); assert.ok(g('你好！', '你 好！').ok); assert.equal(ks(g('你号', '你 好')), 'dung sai'); assert.equal(ks(g('我喝茶', '我 想 喝 茶。')), 'dung thieu dung dung'); assert.equal(ks(g('我想想喝茶', '我 想 喝 茶。').cells.filter(c => c.k === 'thua').length ? { cells: [{ k: 'thua' }] } : { cells: [] }), 'thua'); assert.ok(g('她是老师', '他 是 老师。').ok); assert.ok(!g('', '你').ok); assert.ok(!g('abc', '你').ok);
});
test('chấm pinyin: dấu hoặc số đều được, tách sai âm và sai thanh, thiếu thanh thì chưa đúng hẳn', () => {
  const g = (t, p, need) => TT.gradePinyin(t, p, need), ks = r => r.cells.map(c => c.k).join(' ');
  for (const t of ['nǐ hǎo', 'ni3 hao3', 'ni3hao3', 'nǐhǎo', 'NI3 HAO3']) assert.ok(g(t, 'nǐ hǎo').ok, t);
  assert.ok(!g('ni hao', 'nǐ hǎo').ok); assert.equal(ks(g('ni hao', 'nǐ hǎo')), 'chua-thanh chua-thanh'); assert.ok(g('ni hao', 'nǐ hǎo', false).ok);
  assert.equal(ks(g('ni2 hao3', 'nǐ hǎo')), 'sai-thanh dung'); assert.equal(ks(g('li3 hao3', 'nǐ hǎo')), 'sai-am dung'); assert.equal(ks(g('hao3', 'nǐ hǎo')), 'thieu dung'); assert.equal(ks(g('ni3 hen3 hao3', 'nǐ hǎo')), 'dung thua dung');
  assert.ok(g('ma1ma', 'māma').ok); assert.ok(g('ma1ma5', 'māma').ok); assert.ok(g('nv3', 'nǚ').ok); assert.ok(g('nü3', 'nǚ').ok); assert.ok(g('na3r', 'nǎr').ok, ks(g('na3r', 'nǎr'))); assert.ok(g('nar3', 'nǎr').ok); assert.ok(g('!!!', 'nǐ').bad);
  for (const w of ALL) { assert.ok(g(w.py, w.py).ok, w.py); assert.ok(g(TT.readPinyin(w.py).map(x => x.s + (x.t || 5)).join(' '), w.py).ok, w.py); }
  assert.equal(TT.showPinyin({ s: 'nv', t: 3 }), 'nǚ'); assert.equal(TT.showPinyin({ s: 'liu', t: 4 }), 'liù'); assert.equal(TT.showPinyin({ s: 'shui', t: 3 }), 'shuǐ'); assert.equal(TT.showPinyin({ s: 'dou', t: 1 }), 'dōu');
});
test('nghe chép: cả 95 bài đủ năm dạng, câu nào cũng có đáp án và tự chấm đúng', () => {
  for (const l of TT.LESSONS) for (const k of Object.keys(TT.DICT)) {
    const qs = TT.makeDictation(l, k, { rand }); assert.ok(qs.length >= 3, `${l.id} ${k} ${qs.length}`);
    for (const q of qs) { assert.ok(q.zh && q.py && q.vi); if (k === 'han') assert.ok(TT.gradeHan(q.zh, q.zh).ok); if (k === 'py' || k === 'thanh') assert.ok(TT.gradePinyin(q.py, q.py).ok, q.py); if (k === 'fill') { assert.equal(q.options.length, 4); assert.equal(q.options.filter(o => o.ok).length, 1); } if (k === 'xep') assert.ok(!TT.checkOrder(q.tiles, q.zh)); }
  }
});

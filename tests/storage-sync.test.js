const { test } = require('node:test');
const assert = require('node:assert/strict');
const { world, storage } = require('./lib/world');
const T = world(), BACK = 'tieng-trung-truoc-khi-nhap', day = '2026-12-28';
const copy = x => JSON.parse(JSON.stringify(x));
const data = lesson => ({ state: { ...T.blank(), done: { [lesson]: day } }, runs: {} });

test('Xuất ngay trước storage event lấy đủ tiến độ hai tab và giữ ảnh chụp độc lập', () => {
  const d = storage(), a = T.createStore(d), b = T.createStore(d);
  assert.ok(b.update(s => { s.done['bai-1'] = day; s.notes.你 = 'B'; }));
  const file = a.pack();
  assert.equal(file.state.notes.你, 'B');
  a.update(s => { s.notes.你 = 'sau'; });
  assert.equal(file.state.notes.你, 'B');
  assert.equal(b.check(JSON.stringify(file)).info.lost, 0);
});

test('Ghi xen giữa đọc và lưu cùng ngăn, không ghi đè thẻ và ghi chú tab kia', () => {
  const d = storage(), a = T.createStore(d), b = T.createStore(d);
  assert.ok(a.update(s => {
    s.pinyin = false; s.notes.你 = 'A';
    assert.ok(b.update(t => { t.cards.好 = { level: 2, due: day }; t.notes.好 = 'B'; }));
  }));
  const s = T.createStore(d).state;
  assert.equal(s.pinyin, false); assert.equal(s.cards.好?.level, 2);
  assert.deepEqual(copy(s.notes), { 你: 'A', 好: 'B' });
});

test('Hết chỗ ở A, B ghi thêm, xuất trước khi thử lại và hoàn tác đều giữ cả hai', () => {
  const d = storage(), a = T.createStore(d), b = T.createStore(d), set = d.setItem;
  d.setItem = (k, v) => { if (k === T.MORE) throw Error('quota'); set(k, v); };
  assert.equal(a.update(s => { s.notes.你 = 'A'; }), false);
  d.setItem = set;
  b.update(s => { s.notes.好 = 'B'; s.done['bai-1'] = day; });
  const held = copy(d.m), file = a.pack();
  assert.deepEqual(copy(file.state.notes), { 你: 'A', 好: 'B' });
  assert.deepEqual(d.m, held); assert.equal(a.persistent, false);
  assert.ok(a.restore(data('bai-2'), 'thay').ok);
  assert.ok(a.undo().ok);
  assert.deepEqual(copy(a.state.notes), { 你: 'A', 好: 'B' });
  assert.equal(a.state.done['bai-1'], day);
});

test('Không hồi sinh dữ liệu đã thay khi một tab khác đang giữ ghi chú chưa lưu', () => {
  const d = storage(), a = T.createStore(d), b = T.createStore(d), set = d.setItem;
  a.update(s => { s.done['bai-1'] = day; s.notes.我 = 'cũ'; });
  d.setItem = (k, v) => { if (k === T.MORE) throw Error('quota'); set(k, v); };
  assert.equal(a.update(s => { s.notes.你 = 'mới'; }), false);
  d.setItem = set;
  assert.ok(b.restore(data('bai-2'), 'thay').ok);
  assert.ok(a.save());
  assert.deepEqual(copy(a.state.done), { 'bai-2': day });
  assert.deepEqual(copy(a.state.notes), { 你: 'mới' });
});

test('Từ chối hoàn tác hỏng, quá mới hoặc bị mất mục, không thay đổi bất cứ ngăn nào', () => {
  const d = storage(), s = T.createStore(d), blank = copy(s.pack());
  s.update(t => { t.done['bai-1'] = day; });
  for (const bad of [{ app: blank.app }, { ...blank, version: T.VERSION + 1 }, { ...blank, state: {} },
    { ...blank, state: { done: { 'bai-2': day, 'bai-3': 'hỏng' } } }, { ...blank, runs: { bad: {} } }]) {
    d.setItem(BACK, JSON.stringify(bad)); const before = copy(d.m);
    assert.ok(s.undo().error); assert.deepEqual(d.m, before); assert.equal(s.state.done['bai-1'], day);
  }
});

test('Bản chỉ có cài đặt vẫn khôi phục được, hoàn tác về máy trống hợp lệ', () => {
  const a = T.createStore(storage()), b = T.createStore(storage());
  a.update(s => { s.set.min = 30; s.pinyin = false; });
  const file = b.check(JSON.stringify(a.pack()));
  assert.ok(file.data); assert.ok(b.restore(file.data, 'thay').ok);
  assert.equal(b.state.set.min, 30); assert.equal(b.state.pinyin, false);
  assert.ok(b.undo().ok); assert.deepEqual(copy(b.state), copy(T.blank()));
});

test('Lỗi giữa khôi phục khi bản hoàn tác mới lớn hơn, phải trả đủ ngăn cũ và BACK', () => {
  const d = storage(), a = T.createStore(d);
  assert.ok(a.restore(data('bai-1'), 'thay').ok);
  a.update(s => { s.notes.你 = 'x'.repeat(900); });
  const before = copy(d.m), set = d.setItem, used = () => Object.values(d.m).join('').length;
  let cap = Infinity;
  d.setItem = (k,v) => {
    if (k === T.MORE && v.includes('FAIL')) { cap = Object.values(before).join('').length; throw Error('quota'); }
    if (used() + v.length - (d.getItem(k) || '').length > cap) throw Error('quota');
    set(k,v);
  };
  const f = data('bai-2'); f.state.notes.你 = 'FAIL';
  assert.ok(a.restore(f, 'thay').error); assert.deepEqual(d.m, before);
});

test('Tab B ghi sau ngăn thứ nhất, A gặp lỗi không được trả lùi dữ liệu của B', () => {
  const d = storage(), a = T.createStore(d), b = T.createStore(d), set = d.setItem;
  let once = true;
  d.setItem = (k, v) => {
    set(k, v);
    if (once && k === T.KEY) {
      once = false;
      assert.ok(b.update(s => { s.done['bai-2'] = day; s.notes.好 = 'B'; }));
    }
  };
  assert.equal(a.update(s => { s.done['bai-1'] = day; s.notes.你 = 'A'; }), false);
  assert.equal(T.createStore(d).state.done['bai-2'], day);
  assert.equal(T.createStore(d).state.notes.好, 'B');
  assert.ok(a.save());
  assert.deepEqual(copy(T.createStore(d).state.notes), { 你: 'A', 好: 'B' });
});

test('nhật ký giữa các tab không phình mãi khi học nhiều ngày', () => {
  const { world, storage } = require('./lib/world'), T = world(), clock = T.constructor.constructor('return globalThis')();
  const d = storage(), s = T.createStore(d), real = Date.now(), left = () => Array.from({ length: d.length }, (_, i) => d.key(i)).filter(k => /-cong\//.test(k));
  for (let i = 1; i <= 200; i++) { clock.Date.now = () => real + i * 120000; assert.equal(s.update(x => { x.notes['水'] = 'ghi chú ' + i; }), true); }
  assert.ok(left().length <= 65, 'còn ' + left().length + ' khóa'); assert.ok(left().every(k => !/undefine/.test(k)));
  assert.equal(T.createStore(d).state.notes['水'], 'ghi chú 200');
});

// Tab vừa mở có thể còn đọc bản kho cũ: phiên trông như vẫn còn trong khi tab khác vừa nhập đè. Mở trang xong chưa được bỏ bản giữ ngay.
test('Mở trang chậm, kho đọc được còn cũ: bản giữ của tab đã đóng chưa bị bỏ, và phiên về lại khi kho cập nhật', () => {
  const key = 'thi-thu/hsk2', K = 'tieng-trung-phien/' + key, G = 'tieng-trung-v1-phien-giu/tab-cu/' + key, run = JSON.stringify({ key, id: 'x', i: 5, n: 3, at: Date.now() - 5000 });
  const d = storage({ [K]: run, [G]: '\n' + run }); T.createStore(d);
  assert.equal(d.getItem(G), '\n' + run, 'bản giữ còn sau khi mở trang');
  d.removeItem(K); d.setItem(BACK, '{"savedAt":"2026-12-31T00:00:00.000Z"}'); T.createStore(d);
  assert.equal(d.getItem(K), run, 'phiên về lại');
});

test('Được trả khóa mà còn thấy giao dịch của tab kia thêm một lúc (WebKit): bản chờ vẫn được dọn, không cần thao tác nào nữa', async () => {
  const W = world(TT => { TT.constructor.constructor('return globalThis')().navigator = { locks: { request: async (name, fn) => fn() } }; }), d = storage(), real = d.getItem, P = 'tieng-trung-v1-dang-nhap', L = 'tieng-trung-v1-phien-cho/thi-thu/hsk2', R = 'tieng-trung-phien/thi-thu/hsk2';
  const s = W.createStore(d), run = W.mock.start('hsk2', Date.now(), 554).run; run.i = 3;
  const until = Date.now() + 400; d.getItem = k => (k === P && Date.now() < until ? 'giao dịch đã xong ở tab kia' : real(k));
  assert.ok(s.runs.save(run)); assert.ok(d.m[L], 'phải đi qua bản chờ'); await new Promise(r => setTimeout(r, 1500));
  assert.equal(d.m[L], undefined); assert.equal(JSON.parse(d.m[R]).i, 3);
});

const locked = () => world(TT => { TT.constructor.constructor('return globalThis')().navigator = { locks: { request: async (name, fn) => fn() } }; });
const later = ms => new Promise(r => setTimeout(r, ms)), PEND = 'tieng-trung-v1-dang-nhap', HSK2 = 'tieng-trung-phien/thi-thu/hsk2';
test('Mở lại trang lúc tab kia đang nhập, được trả khóa mà còn thấy giao dịch cũ (WebKit): không hoàn nguyên lần nhập đã xong', async () => {
  const d = storage(), set = d.setItem, A = locked(), a = A.createStore(d); a.update(s => { s.done['bai-1'] = day; }); let raw;
  d.setItem = (k, v) => { if (k === PEND) raw = v; set(k, v); }; assert.ok(a.restore(data('bai-2'), 'thay').ok); d.setItem = set; assert.ok(raw); assert.equal(d.m[PEND], undefined);
  const until = Date.now() + 120, view = { ...d, get length() { return d.length; }, getItem: k => (k === PEND && Date.now() < until ? raw : d.getItem(k)) };
  const b = locked().createStore(view); await later(1200);
  assert.deepEqual(Object.keys(A.createStore(d).state.done), ['bai-2'], 'lần nhập đã xong phải còn'); assert.ok(d.m[BACK], 'bản hoàn tác phải còn'); assert.ok(b.update(s => { s.notes.你 = 'B'; }), 'trang mở lại vẫn lưu được');
});
test('Lần nhập bị bỏ dở thật thì trang mở sau vẫn hoàn nguyên', async () => {
  const d = storage(), set = d.setItem, a = locked().createStore(d); a.update(s => { s.done['bai-1'] = day; }); const was = copy(d.m); let raw;
  d.setItem = (k, v) => { if (k === PEND) raw = v; set(k, v); }; assert.ok(a.restore(data('bai-2'), 'thay').ok); d.setItem = set; d.m[PEND] = raw; // tab bị tắt ngay trước khi bỏ dấu
  const W = locked(); W.createStore(d); await later(1200); assert.equal(d.m[PEND], undefined); assert.equal(d.m['tieng-trung-v1'], was['tieng-trung-v1']);
});
test('Tab kia hoàn nguyên, đặt lại bản cũ của phiên và trả cả dấu mốc về như trước: phiên vừa lưu vẫn trở lại', async () => {
  const W = locked(), d = storage(), s = W.createStore(d), run = W.mock.start('hsk2', Date.now() - 9000, 554).run; run.i = 2; assert.ok(s.runs.save(run)); await later(700); const old = d.m[HSK2];
  run.i = 5; assert.ok(s.runs.save(run)); d.m[HSK2] = old; await later(900); assert.equal(JSON.parse(d.m[HSK2]).i, 5);
  // Rời trang ngay sau khi lưu: bản giữ nằm trên máy, trang mở sau nhận.
  const good = d.m[HSK2], g = { ...JSON.parse(good), i: 7, at: Date.now() }; d.m['tieng-trung-v1-phien-giu/ab/thi-thu/hsk2'] = '\n' + JSON.stringify(g); W.createStore(d); assert.equal(JSON.parse(d.m[HSK2]).i, 7);
});
test('Phiên người học đã bỏ thì bản giữ không làm nó hiện lại', async () => {
  const W = locked(), d = storage(), s = W.createStore(d), run = W.mock.start('hsk2', Date.now(), 554).run; run.i = 5; assert.ok(s.runs.save(run)); delete d.m[HSK2]; await later(900); assert.equal(d.m[HSK2], undefined);
});

/* ---------- Bộ nhớ gần đầy ---------- */
// WebKit đếm theo byte: chuỗi có một chữ ngoài Latin-1 thì mọi ký tự tính hai byte. Chromium và Firefox đếm theo ký tự.
const bytes = s => s.length * (/[^\x00-\xff]/.test(s) ? 2 : 1), chars = s => s.length;
const tight = (d, unit, room) => { const size = m => Object.entries(m).reduce((n, [k, v]) => n + unit(k) + unit(v), 0), max = size(d.m) + room, set = d.setItem; d.setItem = (k, v) => { if (size({ ...d.m, [k]: String(v) }) > max) throw Error('quota'); set(k, v); }; return () => { d.setItem = set; }; };
const JOT = 'tieng-trung-v1-cong/', jots = d => Object.keys(d.m).filter(k => k.startsWith(JOT)), reply = (W, s, id, n = 0) => s.update(st => W.answer(st, { id, sid: 'a', q: { kind: 'meaning', word: W.LESSONS[0].words[n], options: [{ label: 'bạn', ok: true }] }, ok: true, p: 1, lesson: 'bai-2', type: 'kiem-tra', srs: 'co', day, now: Date.now() }));
test('Còn 2.000 byte kiểu WebKit thì vẫn lưu được một câu; thiếu chỗ thì không đổi chữ nào; nhật ký gọn vẫn đọc đúng', () => {
  for (const unit of [bytes, chars]) { let least = null; for (let room = 0; room <= 2600; room += 100) {
    const d = storage(), a = T.createStore(d); a.update(s => { s.done['bai-2'] = day; s.notes.你 = 'ghi chú'; }); for (const k of jots(d)) delete d.m[k]; const s = T.createStore(d), before = copy(d.m), free = tight(d, unit, room), ok = reply(T, s, 'x:0'); free();
    if (!ok) { assert.deepEqual(d.m, before, 'còn ' + room); assert.equal(s.state.log.length, 1); assert.ok(s.full); assert.equal(least, null, 'nhiều chỗ hơn mà lại không lưu được'); continue; }
    least ??= room; const n = T.createStore(d).state; assert.equal(n.log.length, 1); assert.equal(Object.keys(n.cards).length, 1);
    // Một tab cũ ghi đè ngăn chính: nhật ký, kể cả dạng gọn, phải đủ để lấy lại.
    for (const k of Object.keys(before)) d.m[k] = before[k]; const back = T.createStore(d).state; assert.deepEqual(copy([back.cards, back.words, back.log, back.notes]), copy([n.cards, n.words, n.log, n.notes]), 'còn ' + room);
  } assert.ok(least !== null && least <= 2000, `${unit === bytes ? 'WebKit' : 'Chromium'} cần ${least}`); }
});
const aged = d => { jots(d).forEach((k, i) => { d.m[JOT + (Date.now() - 200000 + i).toString(36) + '-cu' + i] = d.m[k]; delete d.m[k]; }); };
test('Hết chỗ thì bỏ nhật ký cũ đã thừa trước, không cắt lịch sử học, không bỏ phiên', () => {
  const d = storage(), a = T.createStore(d); for (let i = 0; i < 400; i++) reply(T, a, 'e' + i, i % 9); aged(d); assert.ok(jots(d).length > 30); const run = { key: 'bai-1', id: 'r', cv: 'x', list: [1], ans: [{ ok: true, p: 1 }], todo: [0], i: 1, re: {}, closed: true }; d.m['tieng-trung-phien/bai-1'] = JSON.stringify(run);
  const s = T.createStore(d), free = tight(d, bytes, 100); assert.ok(reply(T, s, 'moi')); free(); assert.equal(T.createStore(d).state.log.length, 401); assert.ok(d.m['tieng-trung-phien/bai-1']); assert.equal(s.full, false); assert.equal(jots(d).length, 1);
});
test('Hết chỗ: nhật ký cũ còn phần chưa vào ngăn chính, hoặc vừa ghi trong một phút, thì không bỏ', () => {
  const d = storage(), a = T.createStore(d); a.update(s => { s.done['bai-1'] = day; }); const old = copy(d.m); a.update(s => { s.notes.好 = 'chỉ còn trong nhật ký'; }); for (const k of Object.keys(d.m)) if (!k.startsWith(JOT)) { if (k in old) d.m[k] = old[k]; else delete d.m[k]; } aged(d); assert.ok(!Object.entries(d.m).some(([k, v]) => !k.startsWith(JOT) && v.includes('chỉ còn')));
  const s = T.createStore(d), del = d.removeItem; let free = tight(d, chars, 0), cut = 0; d.removeItem = k => { if (k.startsWith(JOT)) cut++; del(k); }; /* đóng trang ngay sau khi xóa là mất */ const n = jots(d).length, ok = reply(T, s, 'x'); free(); d.removeItem = del; assert.equal(ok, false); assert.equal(cut, 0, 'không được xóa dù chỉ tạm thời'); assert.equal(jots(d).length, n); assert.equal(T.createStore(d).state.notes.好, 'chỉ còn trong nhật ký');
  const e = storage(), b = T.createStore(e); for (let i = 0; i < 5; i++) reply(T, b, 'n' + i); const c = T.createStore(e), was = copy(e.m); rm = e.removeItem; free = tight(e, chars, 50); cut = 0; e.removeItem = k => { if (k.startsWith(JOT)) cut++; rm(k); }; assert.equal(reply(T, c, 'x'), false); free(); assert.equal(cut, 0, 'nhật ký mới trong một phút: tab chậm còn cần'); assert.deepEqual(e.m, was);
});
test('Bỏ hết nhật ký cũ mà vẫn không đủ chỗ thì trả lại nguyên từng chữ', () => {
  const d = storage(), a = T.createStore(d); reply(T, a, 'e'); aged(d); const s = T.createStore(d), was = copy(d.m), free = tight(d, chars, 0); assert.equal(s.update(st => { st.notes.你 = 'dài '.repeat(220); st.notes.好 = 'dài '.repeat(220); st.notes.大 = 'dài '.repeat(220); }), false); free(); assert.deepEqual(d.m, was);
});

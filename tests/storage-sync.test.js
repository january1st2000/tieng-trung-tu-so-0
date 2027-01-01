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

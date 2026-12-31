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

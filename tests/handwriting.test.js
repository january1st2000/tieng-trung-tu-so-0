const test = require('node:test'), assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const { world, storage, ROOT } = require('./lib/world');
const T = world(), day = '2026-12-26', copy = x => JSON.parse(JSON.stringify(x));
const same = (x, y) => assert.deepEqual(copy(x), copy(y));
// Đề cương trang in 374, thứ tự gốc của stage-3-planning/chu-viet.tsv.
const chars = '爱八爸百半比边不茶打大地的点对多儿二分哥个工口国过还汉好和很后会几家间叫姐今男九可来了两六妈吗么没们名那你年七去人日三少上什生十时是书说四岁他她天同为文我五午习下小现写学要也一以有语月在长这中子女字作';
// Nhận diện nền theo bài bổ sung, không suy mốc từ kết quả đếm thẻ.
const stage3 = T.LESSONS.some(l => l.id === 'hsk2-24');
const stage4a = T.LESSONS.some(l => l.id === 'hsk3-38');
const stage4b = T.LESSONS.some(l => l.id === 'hsk3-47');
const missing = stage4b ? '爸儿哥工汉姐今妈么什生同文午习现以语作' : stage4a ? '爸儿哥工汉姐今妈么什生同文午习现以语中子作' : stage3 ? '爸儿哥工汉姐今可妈么什生同文午习现以语中子作' : '爸打儿哥工汉姐今可妈么什生时同文午习现以语中子作';

test('100 chữ đúng thứ tự, mỗi chữ có âm đúng ô, đủ nét và mở được qua đường dẫn', () => {
  const c = { TT: { addStrokes: data => Object.assign(c.TT.STROKES, data) } };
  for (const file of ['strokes', 'strokes-hsk1', 'strokes-hsk2']) vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'js', file + '.js'), 'utf8'), c);
  assert.equal(Object.keys(T.HANZI).join(''), chars);
  assert.equal(new Set(T.writeOrder.map(x => x.zh)).size, 100);
  for (let i = 1; i <= 24; i++) assert.equal(T.writeOrder.filter(x => x.group === i).length, i % 6 ? 4 : 5);
  for (const [i, zh] of [...chars].entries()) {
    const x = T.HANZI[zh], d = c.TT.STROKES[zh];
    assert.equal(x.no, i + 1); assert.ok(x.vi);
    assert.equal(x.cue[x.pos], zh); assert.equal(x.cuePy, x.sound.split(' ')[x.pos]);
    assert.equal(x.py, zh === '边' ? 'biān' : x.cuePy);
    assert.equal(T.route('#luyen-viet/' + encodeURIComponent(zh)).zh, zh);
    assert.ok(d.strokes.length && d.strokes.length === d.medians.length);
    assert.ok(d.medians.every(line => line.length > 1 && line.flat().every(Number.isFinite)));
  }
  for (const bad of ['constructor', '%', '爸爸', '英']) assert.equal(T.route('#luyen-viet/' + bad).zh, undefined);
  same(['爸', '地', '过', '还', '长', '子'].map(k => T.HANZI[k].py), ['bà', 'de', 'guo', 'hái', 'cháng', 'zi']);
  assert.equal(T.HANZI.爸.pos, 1);
  assert.equal(T.HANZI.边.sound.replaceAll(' ', ''), T.GLOSS.左边.py);
  assert.equal(T.HANZI.边.py, T.GLOSS.边.py);
  assert.equal(T.HANZI.边.cuePy, 'bian');
  assert.equal(T.HANZI.名.sound, 'míng zi');
  assert.equal(T.HANZI.后.sound, 'hòu miàn');
  for (const c of '名后') assert.equal(T.HANZI[c].sound.replaceAll(' ', ''), T.GLOSS[T.HANZI[c].cue].py);
});

test('TT.wrote lưu đủ 100 chữ, chia 81/19 ở 4B, 79/21 ở 4A, 78/22 ở chặng 3 và 76/24 ở chặng 2', () => {
  const disk = storage(), store = T.createStore(disk);
  assert.equal([...chars].filter(c => !T.lessonOf(c)).join(''), missing);
  assert.ok(T.GLOSS.打 && T.GLOSS.生 && !T.GLOSS.爸);
  assert.ok(store.update(s => { for (const c of chars) assert.ok(T.wrote(s, c, c !== '你', day)); }));
  const s = T.createStore(disk).state;
  assert.equal(Object.values(s.writing).map(x => x.zh).join(''), chars);
  assert.equal(Object.keys(s.words).length, stage4b ? 81 : stage4a ? 79 : stage3 ? 78 : 76);
  if (stage4b) for (const c of '中子') { assert.ok(T.lessonOf(c)); same(s.words[c].v, [1, 0]); }
  if (stage4a) { assert.equal(T.lessonOf('可').id,'hsk3-38'); same(s.words.可.v,[1,0]); }
  if (stage3) {
    assert.equal(T.lessonOf('打').id, 'hsk2-22'); assert.equal(T.lessonOf('时').id, 'hsk2-23');
    same(s.words.打.v, [1, 0]); same(s.words.时.v, [1, 0]);
  }
  for (const c of missing) assert.equal(s.words[c], undefined);
  same(s.words.你.v, [0, 1]); same(s.words.爱.v, [1, 0]); same(s.cards, {});
  same(s.met, {}); same(s.notes, {}); same(s.log, []);
});

test('100 chữ qua ba cách luyện, sao lưu, gộp hai lần, tự đánh giá sau sao lưu và ôn khác ngày', () => {
  const store = T.createStore(storage()), ids = [];
  store.update(s => {
    for (const zh of chars) {
      T.recordWriting(s, zh, 'ime', { day, ok: true });
      assert.equal(T.writeStats(s)[zh].due, undefined);
      const trace = T.recordWriting(s, zh, 'trace', { day, ok: true });
      s.writing[trace].at = 1;
      ids.push(T.recordWriting(s, zh, 'free', { day }));
    }
  });
  const before = JSON.stringify(store.pack());
  store.update(s => { for (const id of ids) s.writing[id].self = false; });
  const other = T.createStore(storage());
  for (const file of [before, JSON.stringify(store.pack()), before]) {
    const x = other.check(file);
    assert.equal(x.info.lost, 0); assert.equal(x.info.writing, 300);
    assert.ok(other.restore(x.data, 'gop').ok);
  }
  same(other.state.writing, store.state.writing);
  same(other.state.words, {}); same(other.state.cards, {});
  const stats = T.writeStats(other.state);
  for (const zh of chars) {
    const { trace, ime, free, self, lastSelf, due } = stats[zh];
    same([trace, ime, free, self, lastSelf, due], [1, 1, 1, 1, false, '2026-12-27']);
  }
  other.update(s => T.recordWriting(s, '生', 'trace', { day: '2026-12-27', ok: true }));
  assert.equal(T.writeStats(other.state).生.due, '2026-12-28');
  for (const [day, due] of [['2026-12-28', '2026-12-31'], ['2026-12-31', '2027-01-07']]) {
    other.update(s => T.recordWriting(s, '生', 'trace', { day, ok: true }));
    assert.equal(T.writeStats(other.state).生.due, due);
  }
  assert.equal(T.writeStats(other.state).爸.due, '2026-12-27');
});

test('Bản cũ có lịch ôn, vở ghi, điểm, thẻ từ ghép và đề rút gọn 554, gộp hoặc thay rồi hoàn tác', () => {
  const disk = storage(), from = T.createStore(disk);
  from.update(s => {
    s.cards.学生 = { level: 2, due: day }; s.notes.学生 = 'Giữ ghi chú'; s.done['bai-1'] = day;
    s.words.你 = { a: day, l: day, q: 0, run: 0, last: 'q', v: [8, 1] };
    s.mock.hsk2 = [{ id: 'a', day, score: 140, max: 200 }];
  });
  const { run } = T.mock.start('hsk2', 1.8e12, 554);
  run.ans[0] = 0; run.i = 1; delete run.qs;
  assert.ok(from.runs.save(run));
  const old = copy(from.pack()); delete old.state.writing;
  assert.equal(old.version, 3); assert.equal(disk.getItem(T.WRITE), null);
  const store = T.createStore(disk);
  same(store.state.writing, {});
  const data = store.check(JSON.stringify(old)).data;
  store.update(s => T.recordWriting(s, '生', 'free', { day }));
  const after = copy(store.pack());
  assert.equal(after.version, 4);
  assert.ok(store.restore(data, 'gop').ok);
  for (const k of ['cards', 'notes', 'words', 'mock', 'done', 'writing']) same(store.state[k], after.state[k]);
  assert.ok(store.restore(data, 'thay').ok);
  same(store.state.writing, {}); assert.equal(disk.getItem(T.WRITE), null);
  assert.ok(store.undo().ok); same(store.state, after.state); same(store.pack().runs, old.runs);
  assert.ok(T.mock.restore('hsk2', store.pack().runs[run.key]));
  store.reset(); assert.equal(disk.getItem(T.WRITE), null);
});

test('Ghi ngăn viết thất bại giữ nguyên mọi ngăn và hoàn tác, gộp lượt tab khác khi có chỗ', () => {
  const disk = storage(), a = T.createStore(disk), b = T.createStore(disk);
  a.update(s => { s.done['bai-1'] = day; });
  assert.ok(a.restore({ state: T.blank(), runs: {} }, 'thay').ok);
  const before = copy(disk.m), set = disk.setItem;
  disk.setItem = (k, v) => { if (k === T.WRITE) throw Error('quota'); set(k, v); };
  assert.equal(a.update(s => T.recordWriting(s, '爸', 'free', { day })), false);
  same(disk.m, before); assert.ok(a.canUndo()); assert.equal(a.check(JSON.stringify(a.pack())).info.writing, 1);
  disk.setItem = set;
  assert.ok(b.update(s => T.recordWriting(s, '爸', 'free', { day })));
  assert.ok(a.save()); assert.equal(T.writeStats(T.createStore(disk).state).爸.free, 2);
  assert.ok(a.undo().ok); assert.equal(a.state.done['bai-1'], day);
});

test('Không nhận mã lạ, ngày hỏng, vị trí sai, kiểu lạ hoặc kết quả không hợp lệ trong sao lưu', () => {
  const store = T.createStore(storage()), pack = store.pack();
  const id = T.recordWriting(pack.state, '打', 'trace', { day, ok: true });
  const log = pack.state.writing;
  const bad = [{ zh: '木' }, { pos: 2 }, { mode: 'test' }, { ok: 1 }, { day: '2026-02-30' }, { py: '<img>' }, { tries: 0 }];
  bad.forEach((v, i) => { log['hw-test-' + i] = { ...log[id], ...v }; });
  log.constructor = log[id];
  const x = store.check(JSON.stringify(pack));
  assert.equal(x.info.lost, bad.length + 1); same(Object.keys(x.data.state.writing), [id]);
});

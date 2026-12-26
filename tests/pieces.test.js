const test = require('node:test'), assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const { world, storage, ROOT } = require('./lib/world');
const answers = require('./pieces-key.json'), T = world(), P = T.pieces;
const copy = x => JSON.parse(JSON.stringify(x)), same = (a, b) => assert.deepEqual(copy(a), copy(b));

test('8 nhóm × 5 câu có pinyin, đúng một mảnh trong 6 lựa chọn, không che cả chữ', () => {
  const ctx = { TT: { addStrokes: d => Object.assign(ctx.TT.STROKES, d) } };
  for (const f of ['strokes', 'strokes-hsk1', 'strokes-hsk2']) vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'js', f + '.js'), 'utf8'), ctx);
  assert.equal(T.route('#luyen-viet/manh').view, 'pieces');
  assert.equal(P.groups.length, 8);
  assert.equal(P.groups.map(x => x.chars).join(''), Object.keys(answers).join(''));
  for (const g of P.groups) {
    assert.equal(g.chars.length, 5);
    assert.equal(Object.keys(g.parts).length, 6);
    for (const c of g.chars) {
      const x = P.items[c], d = ctx.TT.STROKES[c];
      assert.ok(T.HANZI[c] && x.vi && x.tip && x.position && x.rest);
      assert.equal(x.cue.split(c).length, 2);
      assert.equal(x.cue.length, x.py.split(' ').length);
      assert.equal(g.parts[answers[c]], x);
      assert.ok(x.first >= 1 && x.count >= 2 && x.first - 1 + x.count <= d.strokes.length && x.count < d.strokes.length);
    }
  }
  assert.equal(P.items.地.py, 'dì tú'); assert.equal(T.HANZI.地.py, 'de');
  assert.ok(!P.groups[0].parts.女 && !P.groups[4].parts.亻);
});

test('Chấm theo mã mảnh cho mọi vị trí A–F, thử cả 5 phương án sai từng câu', () => {
  for (const [index, g] of P.groups.entries()) {
    for (const c of g.chars) {
      const r = P.start(index, c);
      for (let k = 0; k < 6; k++) {
        r.options = r.options.slice(1) + r.options[0];
        for (const p of r.options) {
          r.picks = p;
          assert.equal(P.correct(r, 0), p === answers[c]);
          assert.equal(P.missed(r), p === answers[c] ? '' : c);
        }
      }
    }
  }
});

test('Hai tab, bấm lặp, tải lại giữa câu và tự ôn không đếm trùng, không tính viết tay', () => {
  const d = storage(), a = T.createStore(d), b = T.createStore(d);
  let id;
  a.update(s => { id = T.startPieces(s, 0); });
  const r = a.state.pieces[id], c = r.order[0], wrong = [...r.options].find(x => x !== answers[c]);
  b.update(s => assert.ok(T.pickPiece(s, id, 0, wrong, true)));
  assert.equal(T.createStore(d).state.pieces[id].draft, wrong);
  assert.equal(P.stats(b.state)[0].total, 0);
  a.update(s => assert.ok(T.pickPiece(s, id, 0, wrong)));
  b.update(s => assert.equal(T.pickPiece(s, id, 0, answers[c]), false));
  b.update(s => {
    for (let i = 1; i < 5; i++) assert.ok(T.pickPiece(s, id, i, answers[r.order[i]]));
    assert.equal(T.pickPiece(s, id, 5, wrong), false);
    const retry = T.startPieces(s, 0, P.missed(s.pieces[id]));
    assert.ok(T.pickPiece(s, retry, 0, answers[c]));
  });
  const st = T.createStore(d).state, g = P.stats(st)[0];
  same([g.total, g.right, g.done, g.last[c], g.counts[c]], [6, 5, 2, true, { total: 2, right: 1 }]);
  for (const k of ['writing', 'words', 'cards', 'mock', 'notes', 'tests']) same(st[k], {});
  assert.equal(T.writeStats(st)[c].last, undefined);
});

test('Bản 3 và 4 vẫn nhập được, bản 5 giữ câu dở, gộp hai chiều, thay, hoàn tác và xóa', () => {
  const a = T.createStore(storage()), d = storage(), b = T.createStore(d);
  a.update(s => { s.done['bai-1'] = T.today(); });
  const v3 = copy(a.pack()); delete v3.state.pieces; delete v3.state.writing;
  a.update(s => T.recordWriting(s, '爸', 'free'));
  const v4 = copy(a.pack()); delete v4.state.pieces;
  let id;
  a.update(s => { id = T.startPieces(s, 1); });
  const r = a.state.pieces[id], snapshot = copy(a.pack());
  a.update(s => {
    T.pickPiece(s, id, 0, r.options[0]);
    T.pickPiece(s, id, 1, r.options[1], true);
  });
  const v5 = copy(a.pack());
  same([v3.version, v4.version, v5.version], [3, 4, 5]);
  const load = (pack, how) => {
    const c = b.check(JSON.stringify(pack)); assert.equal(c.info.lost, 0); assert.ok(b.restore(c.data, how).ok);
  };
  for (const pack of [v3, v4, snapshot, v5, snapshot, v5]) load(pack, 'gop');
  same(b.state, a.state); assert.equal(P.stats(b.state)[1].total, 1);
  load(v4, 'thay'); assert.equal(d.getItem(T.PIECES), null); same(b.state.writing, v4.state.writing);
  assert.ok(b.undo().ok); same(b.state, a.state);
  b.reset(); assert.equal(d.getItem(T.PIECES), null);
});

test('Loại đáp án giả, mảnh lặp, mảnh ngoài nhóm, lượt thừa câu hoặc sai ngày trong file nhập', () => {
  const store = T.createStore(storage()), id = T.startPieces(store.state, 2);
  const pack = copy(store.pack()), map = pack.state.pieces, r = map[id];
  const bad = [{ group: 100 }, { group: '2' }, { order: '你' }, { order: '字字' }, { order: null },
    { picks: '<b>' }, { picks: r.options }, { options: '山山山山山山' }, { options: '亻' + r.options.slice(1) },
    { draft: '水' }, { at: -1 }, { day: '2026-02-29' }, { draft: r.options[0], picks: r.options.slice(1) }];
  bad.forEach((x, i) => { map['pc-bad-' + i] = { ...r, ...x }; });
  const out = store.check(JSON.stringify(pack));
  assert.equal(out.info.lost, bad.length); same(Object.keys(out.data.state.pieces), [id]);
});

test('Hết chỗ khi ghi mảnh hoặc khôi phục, giữ nguyên bản trên máy và bản hoàn tác', () => {
  const d = storage(), a = T.createStore(d), b = T.createStore(storage());
  a.update(s => { s.done['bai-1'] = T.today(); });
  b.update(s => T.recordWriting(s, '生', 'free'));
  assert.ok(a.restore(a.check(JSON.stringify(b.pack())).data, 'thay').ok);
  const before = copy(d.m), set = d.setItem;
  d.setItem = (k, v) => { if (k === T.PIECES) throw Error('quota'); set(k, v); };
  b.update(s => T.startPieces(s, 3));
  assert.ok(a.restore(a.check(JSON.stringify(b.pack())).data, 'thay').error);
  same(d.m, before);
  assert.equal(a.update(s => T.startPieces(s, 5)), false);
  same(d.m, before); assert.equal(a.pack().version, 5); assert.ok(a.canUndo());
  d.setItem = set; assert.ok(a.save()); assert.ok(a.undo().ok);
  assert.equal(a.state.done['bai-1'], T.today()); same(a.state.pieces, {});
});

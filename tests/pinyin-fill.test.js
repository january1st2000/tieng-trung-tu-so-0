const test = require('node:test'), assert = require('node:assert/strict');
const { world, storage } = require('./lib/world');
const T = world(), F = T.pinyinFill, copy = x => JSON.parse(JSON.stringify(x));
const same = (x, y) => assert.deepEqual(copy(x), copy(y));
const chars = '爱八爸百半比边不茶打大地的点对多儿二分哥个工口国过还汉好和很后会几家间叫姐今男九可来了两六妈吗么没们名那你年七去人日三少上什生十时是书说四岁他她天同为文我五午习下小现写学要也一以有语月在长这中子女字作';
const sound = q => q.syllables[q.text.split('□')[0].replace(/，/g, '').length];

test('20 nhóm, mỗi nhóm 5 chữ thuộc bảng 100, mỗi câu một ô có âm và không lộ đáp án', () => {
  assert.equal(T.route('#luyen-viet/dien').view, 'fillHanzi');
  assert.equal(sound(F.items.边), 'bian');
  for (const q of Object.values(F.items)) {
    const text = q.full.replace(/[，。？]/g, '');
    for (const word of ['名字','后面','左边']) if (text.includes(word)) {
      const i = text.indexOf(word);
      assert.equal(q.syllables.slice(i,i+2).join(''), T.GLOSS[word].py);
    }
  }
  assert.equal(F.items.边.syllables.slice(-2).join(''), T.GLOSS.左边.py);
  assert.equal(F.sets.length, 20); assert.equal(F.sets.join(''), chars);
  assert.equal(Object.keys(F.items).length, 100);
  for (const c of chars) {
    const q = F.items[c];
    assert.equal(q.zh, c); assert.ok(T.HANZI[c] && q.vi && q.why);
    assert.equal(q.text.split('□').length, 2); assert.ok(!q.text.includes(c));
    assert.equal(q.text.replace(/[，。？]/g, '').length, q.syllables.length);
    assert.ok(q.syllables.every(x => /^\p{Letter}+$/u.test(x)));
    assert.equal(q.full, q.text.replace('□', c));
    const expected = { 个: 'ge', 少: 'shao', 字: 'zi' }[c] || T.HANZI[c].cuePy;
    assert.equal(sound(q).toLowerCase(), expected.toLowerCase(), c);
  }
});

test('100 câu so đúng một chữ Hán sau chuẩn hóa, từ chối rỗng, nhiều chữ, dấu và pinyin', () => {
  for (const [g, group] of F.sets.entries()) {
    const r = F.start(g, group, 'type');
    for (const [i, c] of [...r.order].entries()) {
      for (const bad of ['', ' ', null, '<b>', '猫猫', '妈。', 'a', 'mā', 3, '□', '口亻']) {
        assert.equal(F.act(r, i, 'type', bad), false); assert.equal(r.results.length, i);
      }
      assert.ok(F.act(r, i, 'type', '  ' + c + '  '));
      assert.equal(F.act(r, i, 'type', c), false);
    }
    assert.equal(r.results, '+++++'); assert.equal(F.retry(r), '');
  }
  assert.equal(F.char(' 𠀀 '), '𠀀');
});

test('Phân biệt 他/她, 地/的, 五/午, 时/十 và chữ ngoài danh mục, không nhận nhờ đồng âm', () => {
  for (const pair of ['他她', '她他', '地的', '的地', '五午', '午五', '时十', '十时', '在再', '名明', '字子', '他猫']) {
    const [c, similar] = pair, r = F.start(F.sets.findIndex(s => s.includes(c)), c, 'type');
    assert.ok(F.act(r, 0, 'type', similar));
    assert.equal(r.results, '-'); assert.equal(F.retry(r), c);
  }
  assert.match(F.items.她.full, /姐姐/); assert.match(F.items.他.full, /哥哥/);
});

test('Viết tay tự đối chiếu khóa câu, tách tự đánh giá, gõ và xem đáp án', () => {
  const d = storage(), a = T.createStore(d);
  let id;
  a.update(s => { id = T.startFill(s, 0); });
  const r = a.state.fills[id];
  assert.equal(F.act(r, 0, 'self', true), false);
  a.update(s => assert.ok(T.answerFill(s, id, 0, 'compare')));
  const b = T.createStore(d);
  b.update(s => {
    for (const name of ['type', 'show', 'mode', 'compare']) assert.equal(T.answerFill(s, id, 0, name, 'type'), false);
    assert.ok(T.answerFill(s, id, 0, 'self', true));
    assert.ok(T.answerFill(s, id, 1, 'compare'));
    assert.ok(T.answerFill(s, id, 1, 'self', false));
    assert.ok(T.answerFill(s, id, 2, 'show'));
    assert.ok(T.answerFill(s, id, 3, 'mode', 'type'));
    assert.ok(T.answerFill(s, id, 3, 'type', r.order[3]));
    assert.ok(T.answerFill(s, id, 4, 'type', '猫'));
  });
  a.update(s => assert.equal(T.answerFill(s, id, 0, 'self', false), false));
  const end = a.state.fills[id]; assert.equal(end.results, 'YN?+-');
  assert.equal(F.retry(end), r.order[1] + r.order[2] + r.order[4]);
  same(F.tally(F.stats(a.state)[0].codes), { typed: 2, right: 1, drawn: 2, yes: 1, revealed: 1 });
  for (const key of ['cards', 'words', 'pieces', 'writing', 'mock', 'tests']) same(a.state[key], {});
});

test('Bản 6 giữ lựa chọn và câu dở, gộp hai chiều, thay bằng v5 và hoàn tác', () => {
  const a = T.createStore(storage()), disk = storage(), b = T.createStore(disk);
  assert.equal(a.pack().version, 3);
  a.update(s => T.recordWriting(s, '生', 'free'));
  assert.equal(a.pack().version, 4);
  a.update(s => T.startPieces(s, 2));
  const old = copy(a.pack()); delete old.state.fills; assert.equal(old.version, 5);
  let id;
  a.update(s => { id = T.startFill(s, 14, undefined, 'type'); });
  const early = copy(a.pack());
  a.update(s => {
    T.answerFill(s, id, 0, 'type', s.fills[id].order[0]);
    T.answerFill(s, id, 1, 'draft', '她');
  });
  const latest = copy(a.pack()); assert.equal(latest.version, 6);
  const load = (p, how) => {
    const data = b.check(JSON.stringify(p));
    assert.equal(data.info.lost, 0); assert.ok(b.restore(data.data, how).ok);
  };
  for (const x of [early, latest, early, latest]) load(x, 'gop');
  same(b.state, latest.state);
  load(old, 'thay'); assert.equal(disk.getItem(T.FILL), null);
  assert.ok(b.undo().ok); same(b.state, latest.state);
  assert.equal(T.createStore(disk).state.fills[id].draft, '她');
  b.reset(); assert.equal(disk.getItem(T.FILL), null);
});

test('Loại dữ liệu điền chữ hỏng và chuỗi không an toàn khi nhập', () => {
  const a = T.createStore(storage()), id = T.startFill(a.state, 0);
  const p = copy(a.pack()), m = p.state.fills, r = m[id];
  const bad = [{ group: -1 }, { order: '爱爱' }, { order: '校' }, { mode: 'other' }, { draft: '爱' },
    { mode: 'type', draft: '<img>' }, { mode: 'type', shown: true }, { results: '++++++' }, { results: 'abc' },
    { day: '2026-02-31' }, { at: 1.1 }, { results: 'YYYYY', shown: true }];
  bad.forEach((v, i) => { m['pf-bad-' + i] = { ...r, ...v }; });
  const checked = a.check(JSON.stringify(p));
  assert.equal(checked.info.lost, bad.length); same(Object.keys(checked.data.state.fills), [id]);
});

test('Không ghi được ngăn mới vẫn giữ dữ liệu trên máy và bản hoàn tác', () => {
  const d = storage(), a = T.createStore(d);
  a.update(s => { s.done['bai-1'] = T.today(); });
  assert.ok(a.restore({ state: T.blank(), runs: {} }, 'thay').ok);
  const before = copy(d.m), set = d.setItem;
  d.setItem = (k, v) => { if (k === T.FILL) throw Error('quota'); set(k, v); };
  assert.equal(a.update(s => T.startFill(s, 0)), false);
  same(d.m, before); assert.ok(a.canUndo());
  assert.equal(a.check(JSON.stringify(a.pack())).info.fills, 1);
  d.setItem = set; assert.ok(a.save()); assert.ok(a.undo().ok);
  assert.equal(a.state.done['bai-1'], T.today());
});

test('Hai tab cùng câu 56, bản cũ không được thay chữ đang gõ hoặc chấm đè', () => {
  const d = storage(), a = T.createStore(d), b = T.createStore(d);
  let id;
  a.update(s => { id = T.startFill(s, 0, undefined, 'type'); });
  const seen = copy(a.state.fills[id]);
  b.update(s => assert.ok(T.answerFill(s, id, 0, 'draft', '爱', seen)));
  for (const action of ['draft', 'type', 'show', 'mode']) {
    a.update(s => assert.equal(T.answerFill(s, id, 0, action, action === 'mode' ? 'ink' : '八', seen), false));
  }
  const fresh = T.createStore(d).state.fills[id];
  same([fresh.draft, fresh.results, fresh.mode], ['爱', '', 'type']);
  a.update(s => assert.ok(T.answerFill(s, id, 0, 'type', '爱', fresh)));
  assert.equal(T.createStore(d).state.fills[id].results.length, 1);
});

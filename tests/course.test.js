const test = require('node:test'), assert = require('node:assert/strict');
const fs = require('node:fs'), vm = require('node:vm'), path = require('node:path');
const files = require('../tools/content-files'), expand = require('./scale-fixture');
function curriculum(full) {
  const env = vm.createContext({});
  for (const file of [...files, 'word-info', 'core', 'store', 'learn', 'record', 'plan', 'mock']) {
    if (full && file === 'content-catalog') expand(env.TT);
    vm.runInContext(fs.readFileSync(path.join(__dirname, '../js', file + '.js'), 'utf8'), env);
  }
  return env.TT;
}
const actual = curriculum(false), scaled = curriculum(true);
const memory = () => {
  const m = new Map();
  return { get length() { return m.size; }, key: i => [...m.keys()][i], getItem: k => m.get(k) ?? null,
    setItem: (k, v) => m.set(k, v), removeItem: k => m.delete(k) };
};

test('danh mục · tách cấp trong kế hoạch khỏi bài, thống kê, xếp cấp và đường dẫn đã mở', () => {
  const T = actual;
  assert.equal(T.COURSE.reduce((n, v) => n + v.count, 0), 268);
  assert.equal(T.COURSE.at(-1).target, 5000);
  assert.equal(T.progress(T.blank(), T.today()).total.all, T.catalog.path.length);
  assert.equal(T.PLACE.max, T.catalog.hsk.length * 8);
  assert.deepEqual([...T.courseFiles(T.COURSE)], files);
  for (const v of T.COURSE.filter(v => !v.published)) {
    for (const f of [...v.files, v.skills]) assert.ok(!files.includes(f));
    for (const hash of [v.id + '-1', 'thi-' + v.id, 'thi-thu/' + v.id]) assert.equal(T.route('#' + hash).view, 'home');
    assert.equal(T.runCv('thi-' + v.id), undefined);
  }
});

test('danh mục · phát hiện sai mã, thiếu bài, nhảy cấp và từ mới trùng', () => {
  const { buildCatalog, COURSE, INTRO, LESSONS } = actual;
  const broken = lesson => buildCatalog(COURSE, INTRO, [lesson, ...LESSONS.slice(1)]);
  assert.throws(() => broken({ ...LESSONS[0], id: 'bai-2' }), /Sai mã/);
  assert.throws(() => buildCatalog(COURSE, INTRO, LESSONS.slice(0, -1)), /Thiếu bài/);
  assert.throws(() => buildCatalog(COURSE.filter(v => v.id !== 'hsk2'), INTRO, LESSONS), /thứ tự/);
  assert.throws(() => broken({ ...LESSONS[0], words: [...LESSONS[0].words, LESSONS[0].words[0]] }), /trùng/);
});

test('giả lập 268 bài · chuyển cấp, tra cứu, lịch ôn, xếp cấp và kiểm tra cuối HSK 4–6', () => {
  const T = scaled, c = T.catalog, state = T.blank(), day = T.today();
  assert.equal(c.path.length, 268);
  assert.ok(c.words.length >= 5000);
  assert.equal(T.PLACE.max, 48);
  for (const l of c.path.slice(0, 63)) state.done[l.id] = day;
  assert.equal(T.nextLesson(c.path, state).id, 'hsk4-1');
  const pg = T.progress(state, day);
  assert.equal(pg.total.done, 63);
  assert.equal(pg.levels.length, 7);
  assert.equal(T.stats(state, day).levels.length, 6);
  for (let n = 4; n <= 6; n++) {
    const id = 'hsk' + n, ls = c.byLevel.get(id), ws = ls.flatMap(l => l.words);
    assert.equal(T.placement([{ stage: 'hsk' + (n - 1), right: 8, wrong: 0 }]).more, id);
    assert.equal(T.makePlacement(id, c.words).length, 8);
    assert.equal(T.makeExam(ws).length, 30);
    assert.equal(T.route('#thi-' + id).level.id, id);
    assert.equal(T.runCv('thi-' + id), T.version(ws));
    assert.equal(T.route('#' + ls.at(-1).id + '/nghe').skill, 'nghe');
    assert.equal(T.route('#thi-thu/' + id).view, 'home');
  }
  assert.equal(T.placement([{ stage: 'hsk6', right: 8, wrong: 0 }]).above, true);
  const last = c.words.at(-1);
  assert.equal(T.searchWords(last.zh)[0], last);
  assert.ok(T.searchWords(last.vi).includes(last));
  assert.equal(T.lessonOf(last.zh).id, 'hsk6-100');
  assert.equal(T.route('#tu-vung/' + encodeURIComponent(last.zh)).zh, last.zh);
});

test('giả lập 5.000+ từ · giữ cả thẻ cuối, yêu thích, danh sách riêng, ghi chú, điểm và lượt cũ', () => {
  const T = scaled, day = T.today(), db = memory(), store = T.createStore(db);
  const old = actual.createStore(memory()), run = actual.mock.start('hsk2', Date.now(), 9).run;
  run.ans[0] = 0; old.runs.save(run);
  old.state.done['bai-1'] = day;
  old.state.tests['thi-hsk1'] = { day, right: 30, total: 30, wrong: 0, skip: 0, passed: true };
  assert.ok(store.restore(store.check(JSON.stringify(old.pack())).data, 'thay').ok);
  const words = T.catalog.words.map(w => w.zh), last = words.at(-1);
  store.update(st => {
    for (const zh of words) {
      st.cards[zh] = { level: 4, due: day };
      st.words[zh] = { a: day, l: day, last: 'd', q: 1, run: 1, n: [1, 0] };
    }
    st.fav = [...words]; st.mine = [...words]; st.notes[last] = 'Thẻ cuối';
  });
  const reopened = T.createStore(db), backup = JSON.stringify(reopened.pack()), next = T.createStore(memory());
  assert.ok(next.restore(next.check(backup).data, 'thay').ok);
  assert.equal(T.dueIds(next.state, day).length, words.length);
  assert.equal(Object.keys(next.state.words).length, words.length);
  assert.equal(next.state.fav.length, words.length);
  assert.equal(next.state.mine.at(-1), last);
  assert.equal(next.state.notes[last], 'Thẻ cuối');
  assert.equal(next.state.done['bai-1'], day);
  assert.equal(next.state.tests['thi-hsk1'].right, 30);
  assert.equal(T.mock.restore('hsk2', next.runs.load(run.key)).run.ans[0], 0);
});

test('âm thanh · không tải trước, thử lại, kiểm tra Range và dùng lại gói nếu máy chủ trả 200', async () => {
  const requests = [], blobs = [], INDEX = { a: ['tu', 1, 2], b: ['tu', 3, 1], c: ['tu', 0, 1] };
  const env = { TT: {}, INDEX, URL: { createObjectURL: b => (blobs.push(b), 'blob:' + blobs.length) },
    fetch: async (name, opts) => {
      requests.push([name, opts.headers.Range]);
      if (requests.length === 1) throw Error('offline');
      if (requests.length === 2) return new Response('12', { status: 206, headers: { 'Content-Range': 'bytes 0-1/4' } });
      if (requests.length === 3) return new Response('12', { status: 206, headers: { 'Content-Range': 'bytes 1-2/4' } });
      return new Response('0123');
    } };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../tools/audio-pack.js'), 'utf8'), env);
  const { url } = env.TT.PACK;
  assert.equal(requests.length, 0);
  await assert.rejects(url('a'), /offline/);
  await assert.rejects(url('a'), /Sai đoạn/);
  assert.equal(url('a'), url('a'));
  assert.equal(await url('a'), 'blob:1');
  assert.equal(url('a'), 'blob:1');
  assert.deepEqual(requests[2], ['audio/tu.mp3', 'bytes=1-2']);
  await url('b'); await url('c');
  assert.equal(requests.length, 4);
  assert.deepEqual(await Promise.all(blobs.map(b => b.text())), ['12', '3', '0']);
});

test('đóng gói · giữ đủ tài nguyên và khôi phục chính xác từng MP3 từ gói tối đa 4 MiB', t => {
  const root = path.join(__dirname, '..'), out = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'tt-preview-'));
  t.after(() => fs.rmSync(out, { recursive: true, force: true }));
  require('node:child_process').execFileSync(process.execPath, [path.join(root, 'tools/build-preview.js'), out]);
  const html = fs.readFileSync(path.join(out, 'index.html'), 'utf8');
  assert.match(html, /js\/pack\.js[\s\S]+js\/audio\.js/);
  for (const [, f] of html.matchAll(/(?:src|href)="((?:fonts|css|js|vendor)\/[^"]+)"/g)) assert.ok(fs.existsSync(path.join(out, f)), f);
  for (const f of ['speech-marks', 'content-phrases', ...actual.catalog.hsk.map(v => 'strokes-' + v.id)])
    assert.ok(fs.existsSync(path.join(out, 'js', f + '.js')), f);
  const pack = fs.readFileSync(path.join(out, 'js/pack.js'), 'utf8');
  const index = JSON.parse(pack.match(/const INDEX = (.+);/)[1]);
  const blocks = new Map();
  for (const dir of ['am', 'tu', 'cau']) {
    for (const f of fs.readdirSync(path.join(root, 'audio', dir)).filter(x => x.endsWith('.mp3'))) {
      const file = 'audio/' + dir + '/' + f, [name, start, size] = index[file];
      if (!blocks.has(name)) blocks.set(name, fs.readFileSync(path.join(out, 'audio', name + '.mp3')));
      const bytes = blocks.get(name);
      assert.ok(bytes.length <= 4 * 1024 * 1024, name);
      assert.ok(bytes.subarray(start, start + size).equals(fs.readFileSync(path.join(root, file))), file);
      delete index[file];
    }
  }
  assert.deepEqual(index, {});
});

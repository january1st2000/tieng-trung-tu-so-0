/* Giáo trình đổi thì dữ liệu của người học vẫn còn: điểm và lượt thi thử, phiên học dở, lịch ôn, bản sao lưu.
 * Mỗi phép thử dựng hai bản của trang: bản cũ tạo dữ liệu, bản đã chuyển từ đọc lại dữ liệu đó. */
const test = require('node:test'), assert = require('node:assert/strict');
const { world: load, frozen, move, storage } = require('./lib/world.js');
const LEVELS = ['hsk1', 'hsk2', 'hsk3'], copy = x => JSON.parse(JSON.stringify(x)), same = (a, b, m) => assert.deepEqual(copy(a), copy(b), m);
const world = change => load(T => { frozen(1)(T); change?.(T); }); // luôn xuất phát từ bản d87b444
const old = world(), RUN = 'tieng-trung-phien/', NOW = 1.8e12;
const only = world(T => move(T, '晚上', 'bai-8'));
// Kịch bản rộng: mọi từ mà đề cương mới xếp thấp hơn cấp đang dạy đều chuyển xuống cấp đó cùng một lúc.
const many = world(T => { for (const r of require('../tools/hsk3/match.js')(T.LESSONS)) if (r.card && r.card.at > r.level) { const to = T.LESSONS.filter(l => l.level === 'hsk' + r.level); if (T.LESSONS.find(l => l.id === r.card.lesson).words.some(w => w.zh === r.card.zh)) move(T, r.card.zh, to[(r.word.codePointAt(0) + r.word.length) % to.length].id); } });
const live = load(); // giáo trình hiện tại
const golden = require('./fixtures/mock-bank-1.json').runs;
// Lượt thi đúng dạng mà bản đang chạy trên mạng ghi ra: có hạt giống và cv, không có bộ câu hỏi.
const bare = (level, seed, more = {}) => { const { run, questions } = old.mock.start(level, NOW, seed); questions.forEach((q, i) => { if (i % 3) run.ans[i] = q.opts ? (i % 2 ? q.answer : 0) : null; }); const r = copy({ ...run, ...more }); delete r.qs; return r; };
const store = (T, m = {}) => { const s = storage(m); return Object.assign(T.createStore(s), { m }); };

test('kịch bản chuyển từ có thật sự chuyển', () => {
  assert.equal(old.lessonOf('晚上').level, 'hsk2'); assert.equal(only.lessonOf('晚上').level, 'hsk1');
  assert.ok(many.LESSONS.flatMap(l => l.words.map(w => w.zh + l.level)).filter(k => !old.LESSONS.some(l => l.words.some(w => w.zh + l.level === k))).length > 50);
});
for (const level of LEVELS) test(`${level}: 100 lượt thi của bản d87b444 mở lại được sau khi chuyển từ, đúng câu hỏi và đúng điểm`, () => {
  for (const [seed, cv] of golden[level]) {
    const r = bare(level, seed); assert.equal(r.cv, cv, 'phải sinh ra đúng đề của bản d87b444');
    const was = old.mock.restore(level, copy(r));
    for (const T of [only, many, live]) { const now = T.mock.restore(level, copy(r)); assert.ok(now, `${level} ${seed}`); same(now.questions, was.questions); assert.equal(T.mock.grade(now.questions, now.run, T.mock.plan(level)).total, old.mock.grade(was.questions, was.run, old.mock.plan(level)).total); }
  }
});
test('lượt thi mới mang theo bộ câu hỏi: sửa câu mẫu, sửa bài đọc, bỏ hẳn một từ vẫn mở lại và làm tiếp được', () => {
  const changed = world(T => { for (const l of T.LESSONS) { for (const w of l.words) w.ex = [w.ex[0].replace(/。$/, '！'), w.ex[1], w.ex[2] + ' nhé']; l.skills = { ...l.skills, rq: l.skills.rq.map(q => ['Câu khác?', ...q.slice(1)]) }; } T.LESSONS.find(l => l.id === 'hsk2-2').words.pop(); });
  for (const level of LEVELS) {
    const { run } = old.mock.start(level, NOW, 5); run.ans[0] = 0; const s = copy(run), now = changed.mock.restore(level, s); assert.ok(now); same(now.questions, run.qs);
    const st = store(changed, { [RUN + run.key]: JSON.stringify(run) }), packed = st.check(JSON.stringify(st.pack())); assert.equal(packed.info.lost, 0); assert.ok(changed.mock.restore(level, packed.data.runs[run.key]), 'qua bản sao lưu cũng còn');
    const bad = copy(run); bad.qs[3].prompt = 'sửa tay'; bad.seed = 1; assert.equal(changed.mock.restore(level, bad), null, 'bộ câu hỏi bị sửa thì không nhận');
  }
});

const history = [{ day: '2026-12-20', score: 90 }, { day: '2026-12-18', score: 70 }, { day: '2026-12-18', score: 70 }];
test('điểm trong phiên thi của bản trước được chép sang ngăn riêng, kể cả khi đề không mở lại được, và không bị nhân đôi', () => {
  for (const [T, more] of [[only, {}], [many, {}], [only, { cv: 'khongkhop' }], [only, { ans: [] }]]) {
    const r = { ...bare('hsk2', 9, { closed: true, history }), ...more }, st = store(T, { [RUN + r.key]: JSON.stringify(r) }), want = [['2026-12-20', 90, 200], ['2026-12-18', 70, 200], ['2026-12-18', 70, 200]];
    const got = s => copy(s.state.mock.hsk2.map(h => [h.day, h.score, h.max])); assert.deepEqual(got(st), want); assert.equal(st.state.mock.hsk2[0].id, r.id);
    for (let i = 0; i < 3; i++) { st.keepScores(); assert.deepEqual(got(store(T, st.m)), want); }
    delete st.m[RUN + r.key]; assert.deepEqual(got(store(T, st.m)), want, 'mất phiên thi thì điểm vẫn còn');
  }
});
test('thi thêm lượt mới, bản cũ và bản mới của trang ghi xen kẽ: đủ lượt, không thừa', () => {
  const r = bare('hsk2', 9, { closed: true, history }), st = store(only, { [RUN + r.key]: JSON.stringify(r) }), n = () => st.state.mock.hsk2.length;
  const { run, questions } = only.mock.start('hsk2', NOW, 77); run.closed = true; const h = only.mock.record(run, questions, only.mock.plan('hsk2'), NOW + 60000);
  st.addScore('hsk2', h); st.addScore('hsk2', h); assert.equal(n(), 4); same([h.max, h.parts, h.score], [200, [0, 0], 0]);
  // Tab còn mở bản cũ của trang thi xong một lượt nữa, chép theo lịch sử cũ.
  st.m[RUN + r.key] = JSON.stringify(bare('hsk2', 10, { id: 'luot-tab-cu', closed: true, history: [{ day: '2027-01-16', score: 110 }, { day: h.day, score: h.score }, ...history] })); st.keepScores(); st.keepScores();
  assert.equal(n(), 5); assert.ok(st.state.mock.hsk2.some(x => x.id === 'luot-tab-cu' && x.score === 110));
});
test('sao lưu của bản trước (điểm chỉ có trong phiên thi) nhập vào bản đã chuyển từ: gộp hay thay đều giữ điểm, nhập lại không nhân đôi', () => {
  const r = bare('hsk2', 9, { closed: true, history }), file = JSON.stringify({ app: 'tieng-trung-tu-so-0', version: 3, savedAt: new Date(NOW).toISOString(), day: '2026-12-21', state: { cards: { 晚上: { level: 3, due: '2026-12-30' } } }, runs: { [r.key]: r } });
  for (const how of ['gop', 'thay']) {
    const mine = bare('hsk2', 30, { id: 'may-nay', closed: true, at: 9e15, history: [{ day: '2026-12-24', score: 130 }] }), st = store(only, { [RUN + r.key]: JSON.stringify(mine) });
    for (let i = 0; i < 3; i++) assert.ok(st.restore(st.check(file).data, how).ok);
    same(st.state.mock.hsk2.map(h => h.score), how === 'gop' ? [130, 90, 70, 70] : [90, 70, 70]); same(st.state.cards['晚上'], { level: 3, due: '2026-12-30' });
  }
});
test('gộp điểm hai máy: chiều nào cũng như nhau; điểm hỏng bị lọc; xóa tiến độ thì xóa cả điểm', () => {
  const a = { ...only.blank(), mock: { hsk1: [{ id: 'x', day: '2026-12-02', at: 5, score: 100, max: 200, parts: [50, 50] }, { id: 'cu-2026-12-01-80-1', day: '2026-12-01', score: 80, max: 200 }] } }, b = { ...only.blank(), mock: { hsk1: [{ id: 'cu-2026-12-02-100-1', day: '2026-12-02', score: 100, max: 200 }, { id: 'y', day: '2026-12-01', at: 3, score: 80, max: 200 }], hsk3: [{ id: 'z', day: '2026-12-01', at: 1, score: 200, max: 300 }] } };
  const m = only.merge(a, b).mock; same(m, only.merge(b, a).mock); same(m, only.merge(only.merge(a, b), b).mock); same(m.hsk1.map(h => h.id), ['x', 'y']); assert.equal(m.hsk3.length, 1);
  const st = store(only, { [only.MOCK]: JSON.stringify({ v: 3, mock: { hsk1: [{ id: '<b>', day: '2026-12-01', score: 1, max: 200 }, { id: 'a', day: '2026-13-01', score: 1, max: 200 }, { id: 'b', day: '2026-12-01', score: 201, max: 200 }, null, { id: 'c', day: '2026-12-01', score: 7, max: 200 }], hsk9: [] } }) });
  same(st.state.mock, { hsk1: [{ id: 'c', day: '2026-12-01', score: 7, max: 200 }] }); st.reset(); same(store(only, st.m).state.mock, {});
});
test('ngân hàng cũ dựng được cả phần nội dung đã sửa, nhờ bản chép trong words và skills', () => {
  const was = old.LESSONS.find(l => l.id === 'hsk2-2'), w = was.words[0], T = world(T => { const l = T.LESSONS.find(x => x.id === 'hsk2-2'); l.words[0].ex = ['好 。', 'hǎo', 'x']; l.skills = { ...l.skills, hq: [] }; });
  const lost = golden.hsk2.filter(([seed]) => !T.mock.restore('hsk2', bare('hsk2', seed))).length; assert.ok(lost > 0, 'chưa chép thì có lượt không dựng lại được');
  const U = world(T => { const l = T.LESSONS.find(x => x.id === 'hsk2-2'); l.words[0].ex = ['好 。', 'hǎo', 'x']; l.skills = { ...l.skills, hq: [] }; });
  U.BANKS[0].words[w.zh] = { ...w, lv: old.INFO[w.zh][0] }; U.BANKS[0].skills['hsk2-2'] = was.skills;
  for (const [seed] of golden.hsk2) assert.ok(U.mock.restore('hsk2', bare('hsk2', seed)));
});

/* ---------- Phiên học khác ---------- */
const part = (T, key, list, more = {}) => { const [, , kind = ''] = key.split('/'), r = T.run.create(key, T.runCv(key, kind), list); return Object.assign(copy(r), { i: 2, w: 5, at: 5 }, more); };
const doing = () => {
  const l = old.LESSONS.find(x => x.id === 'hsk2-2'), hsk2 = old.LESSONS.filter(x => x.level === 'hsk2').flatMap(x => x.words), all = old.LESSONS.flatMap(x => x.words.map(w => ({ ...w, level: x.level }))), pack = qs => qs.map(q => old.packQuiz(q));
  return [
    part(old, 'xep-cap', pack(old.makePlacement('hsk2', all))), part(old, 'thi-hsk2', pack(old.makeExam(hsk2))), part(old, 'hsk2-2/kiem-tra', pack(old.makeTest(l, hsk2))), part(old, 'bai-8/kiem-tra', pack(old.makeTest(old.LESSONS.find(x => x.id === 'bai-8'), hsk2))),
    part(old, 'hsk2-2/the', l.words.map(w => w.zh)), part(old, 'hsk2-2/viet', copy(old.makeWriting(l)), { pad: { typed: '', tray: [], picks: [] } }), part(old, 'hsk2-2/chep/han', copy(old.makeDictation(l, 'han').map(old.packQuestion)), { pad: { typed: 'x', tray: [], picks: [] } }), part(old, 'hsk2-2/chep', copy(old.makeDictation(l).map(old.packQuestion)), { pad: { typed: '', tray: [], picks: [] } }),
    part(old, 'hsk2-2/ngu-phap', pack(old.grammarQuiz(l)), { i: 1 }),
  ];
};
test('xếp cấp, kiểm tra cuối bài, cuối cấp, thẻ, viết, nghe chép đang làm dở: chuyển từ xong vẫn làm tiếp được', () => {
  for (let n = 0; n < 10; n++) for (const r of doing()) for (const T of [only, many]) {
    const kind = r.key.split('/')[2] || ''; assert.ok(T.runLives(r, T.runCv(r.key, kind)), r.key);
    if (r.list.length > r.i) assert.deepEqual(copy(T.sessions({ [r.key]: r }, T.blank(), '2026-12-25').map(s => s.key)), [r.key], r.key);
  }
  assert.notEqual(old.runCv('hsk2-2/kiem-tra'), only.runCv('hsk2-2/kiem-tra')); assert.notEqual(old.runCv('xep-cap'), only.runCv('xep-cap'));
});
test('câu hỏi có chữ vừa bị sửa, hoặc từ đã bỏ, thì không làm tiếp lượt cũ', () => {
  const l = old.LESSONS.find(x => x.id === 'hsk2-2'), zh = l.words[0].zh, r = part(old, 'hsk2-2/kiem-tra', [old.packQuiz({ kind: 'meaning', word: l.words[0], options: [{ label: l.words[0].vi, ok: true, word: l.words[0] }, { label: 'khác', ok: false }] })], { i: 0 }); r.ans[0] = null;
  assert.ok(old.runLives(r, 'x'.repeat(8)));
  const fixed = world(T => { T.LESSONS.find(x => x.id === 'hsk2-2').words[0].vi = 'nghĩa đã sửa'; }), gone = world(T => { T.LESSONS.find(x => x.id === 'hsk2-2').words.shift(); });
  assert.ok(!fixed.runLives(r, fixed.runCv(r.key))); assert.ok(!gone.runLives(r, gone.runCv(r.key))); assert.ok(!old.runLives({ ...r, list: [zh, 'không có từ này'], ans: [null, null], todo: [0, 1] }, 'y'.repeat(8)));
});
test('lịch ôn, nhật ký, lỗi sai, ghi chú, bài đã xong giữ nguyên từng chữ sau khi chuyển từ; từ chuyển vào bài đã xong được nhắc học thêm', () => {
  const st = store(old), day = '2026-12-25', w = old.LESSONS.find(l => l.id === 'hsk2-2').words.find(x => x.zh === '晚上'), q = old.makeQuiz([w], old.LESSONS.flatMap(l => l.words), { audio: false })[0];
  st.update(s => { old.answer(s, { id: 'a:0', sid: 'a', q, ok: false, p: 1, lesson: 'hsk2-2', type: 'kiem-tra', srs: 'co', day, now: NOW }); s.done['hsk2-2'] = day; s.tests['hsk2-2'] = { right: 9, wrong: 1, skip: 0, total: 10, day, passed: true }; s.notes['晚上'] = 'ghi chú'; s.fav = ['晚上']; });
  const before = copy(st.m), T = store(only, copy(st.m)); same(T.state, st.state); T.update(() => {}); for (const k of Object.keys(before)) assert.equal(T.m[k], before[k], k);
  same(only.dueIds(T.state, '2027-01-30'), old.dueIds(st.state, '2027-01-30')); assert.ok(Object.keys(T.state.wrong).length); assert.equal(only.addedWords(T.state).some(x => x.zh === '晚上'), false);
  const fresh = only.blank(); fresh.done['bai-8'] = day; assert.ok(only.addedWords(fresh).some(x => x.zh === '晚上'));
});

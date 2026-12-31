/* Giáo trình đổi thì dữ liệu của người học vẫn còn: điểm và lượt thi thử, phiên học dở, lịch ôn, bản sao lưu.
 * Mỗi phép thử dựng hai bản của trang: bản cũ tạo dữ liệu, bản đã chuyển từ đọc lại dữ liệu đó. */
const test = require('node:test'), assert = require('node:assert/strict');
const { world: load, frozen, move, storage } = require('./lib/world.js');
const LEVELS = ['hsk1', 'hsk2', 'hsk3'], copy = x => JSON.parse(JSON.stringify(x)), same = (a, b, m) => assert.deepEqual(copy(a), copy(b), m);
const world = change => load(T => { frozen(1)(T); change?.(T); }); // luôn xuất phát từ bản d87b444
const old = world(), RUN = 'tieng-trung-phien/', NOW = 1.8e12;
const only = world(T => move(T, '晚上', 'bai-8')), bai6 = world(T => move(T, '晚上', 'bai-6')); // bai6: đúng ca Codex tái hiện, 100/100 lượt HSK 2 từng mất
// Kịch bản rộng: mọi từ mà đề cương mới xếp thấp hơn cấp đang dạy đều chuyển xuống cấp đó cùng một lúc.
// Cấp mới đọc thẳng từ đề cương, không qua công cụ đối chiếu, để sau này sửa bảng nghĩa không ảnh hưởng tới phép thử.
const LEVEL = {}; for (const line of require('node:fs').readFileSync(require('node:path').join(__dirname, '../tools/hsk3/words.tsv'), 'utf8').trim().split('\n').slice(1)) { const [n, w] = line.split('\t'), zh = w.replace(/\d$/, ''); LEVEL[zh] = Math.min(LEVEL[zh] || 9, +n); }
const many = world(T => { for (const zh of T.LESSONS.flatMap(l => l.words.map(w => w.zh))) { const now = T.LESSONS.find(l => l.words.some(w => w.zh === zh)), n = LEVEL[zh]; if (n && n < +now.level.slice(3)) { const to = T.LESSONS.filter(l => l.level === 'hsk' + n); move(T, zh, to[(zh.codePointAt(0) + zh.length) % to.length].id); } } });
// Kịch bản sát chặng 2 nhất, dựng đúng theo danh sách khóa theo nghĩa tools/hsk3/moves-2.tsv trên bản mốc d87b444. Ba nhóm làm riêng:
//   chuyen: 61 thẻ đổi bài, giữ nguyên thẻ; them: 77 mục HSK 1 chưa có thẻ riêng, mục nào trùng chữ với thẻ đang có thì chỉ giảng, không tạo thẻ; bu: 28 từ HSK 2 cho 8 bài.
// Thẻ mới và bài mới ở đây chỉ là khung cho phép thử, không phải nội dung thật.
const PLAN = require('../tools/plan-moves.js'), IMPACT = PLAN.impact(old.LESSONS);
const stage2 = world(T => {
  const L = id => T.LESSONS.find(l => l.id === id), base = L('bai-12'), at = T.LESSONS.indexOf(base) + 1, card = m => ({ zh: m.zh, py: m.py, vi: m.vi || `thẻ thử ${m.word}`, ex: [m.zh + ' 。', m.py, 'câu thử'] });
  T.LESSONS.splice(at, 0, ...IMPACT.fresh.map(({ id, title, up, add }, i) => ({ ...base, id, no: 13 + i, title, review: [], words: [
    ...up.map(m => { const from = L(m.from), k = from.words.findIndex(w => w.zh === m.zh && w.vi === m.vi), [w] = from.words.splice(k, 1); assert.ok(k >= 0, m.name); from.review = [...(from.review || []), { zh: w.zh, role: 'van-dung', ex: w.ex }]; return w; }),
    ...add.filter(IMPACT.isCard).map(card)] })));
  for (const m of IMPACT.fills) L(m.to).words.push(card(m));
});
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
    for (const T of [only, bai6, many, stage2, live]) { const now = T.mock.restore(level, copy(r)); assert.ok(now, `${level} ${seed}`); same(now.questions, was.questions); assert.equal(T.mock.grade(now.questions, now.run, T.mock.plan(level)).total, old.mock.grade(was.questions, was.run, old.mock.plan(level)).total); }
  }
});
test('sửa cách chấm bài xếp câu không làm đổi đề cũ: đề HSK 3 của bản đã phát hành vẫn dựng lại được dù TT.checkOrder trả lời thế nào', () => {
  for (const reply of [() => true, () => false]) {
    const T = load(); T.checkOrder = reply;
    for (const [seed, cv] of golden.hsk3.slice(0, 10)) { const now = T.mock.restore('hsk3', copy(bare('hsk3', seed))); assert.ok(now, `hạt giống ${seed}`); assert.equal(T.version(now.questions), cv); }
  }
});
// 7 ký tự đầu của commit gộp PR 12 trên main. Để null tới khi PR 12 được gộp thật, rồi điền đúng mã mà lệnh node tools/build-mock-bank.js --them <mã> đã ghi.
const REV4 = '3bf6b5b';
test('khóa mốc, phiên bản sinh đề và số bài của mọi ngân hàng', () => {
  same(live.BANKS.map(b => [b.id, b.rev, b.generator, b.lessons.length]), [
    [1, 'd87b444', 1, 59], [2, '69fdc19', 1, 59], [3, 'dd17711', 2, 69], ...(REV4 ? [[4, REV4, 2, 76]] : []),
  ]);
  const stage = live.BANKS.find(b => b.id === 3);
  assert.equal(Object.keys(stage.orders).length, 20);
  assert.ok(stage.orders.开会.includes('下午 两 点 我们 开会'));
});
// Ngân hàng của chặng 3. Khi chưa có mã phát hành thì dựng tạm trong bộ nhớ từ nội dung của PR 12 (78bb5a2) để biết trước nó mở được đề hay không. Bản tạm không nằm trong js/mock-bank.js.
const stage3 = REV4 ? live.BANKS.find(b => b.id === 4) : (() => { try { return require('../tools/build-mock-bank.js').bank({ id: 4, rev: '78bb5a2', generator: 2 }); } catch { return null; } })();
test('đề HSK 3 của chặng 3 mở lại được sau khi thêm bài 31 trở đi, đúng câu hỏi, và chỉ nhờ ngân hàng của chính bản đó', t => {
  if (!stage3) return t.skip('bản sao này không có commit 78bb5a2 trong lịch sử git');
  assert.equal(stage3.lessons.length, 76); assert.equal(Object.keys(stage3.orders).length, 20);
  const runs = require('./fixtures/mock-bank-4.json').runs, T = load(), without = load(); T.BANKS = [stage3]; without.BANKS = without.BANKS.filter(b => b.id !== 4);
  for (const level of LEVELS) for (const [seed, cv] of runs[level]) {
    const now = T.mock.restore(level, bare(level, seed, { cv })); assert.ok(now, `${level} ${seed}`); assert.equal(T.version(now.questions), cv);
    if (level === 'hsk3') assert.equal(without.mock.restore(level, bare(level, seed, { cv })), null, `${level} ${seed}: không có ngân hàng 4 thì không được dựng ra đề khác`);
  }
});
test('lệnh khóa ngân hàng chỉ nhận commit gộp đã nằm trên main', () => {
  const { released } = require('../tools/build-mock-bank.js');
  for (const sha of [undefined, 'abc', 'khong-phai', '0000000']) assert.throws(() => released(sha));
});
test('hai ngân hàng cũ tự dựng lại được 100 lượt mỗi cấp', () => {
  for (const id of [1, 2]) { const T = load(); T.BANKS = T.BANKS.filter(b => b.id === id); for (const level of LEVELS) for (const [seed, cv] of golden[level]) { const now = T.mock.restore(level, bare(level, seed)); assert.ok(now, `ngân hàng ${id} ${level} ${seed}`); assert.equal(T.version(now.questions), cv); } }
});
for (const [seed, oldCv, stageCv] of [[554, '6623c6b5', '3dc17dc6'], [943, 'b0c53855', 'acd7f43f']]) {
  test('seed ' + seed + ': khôi phục đề rút gọn chặng 2 sau khi chuyển thẻ và đổi cách chấm', () => {
    const level = 'hsk3', { run, questions } = load(frozen(3)).mock.start(level, NOW, seed);
    assert.equal(run.cv, stageCv);
    const i = questions.findIndex(q => q.tiles && q.lines[0][0] === '我们 下午 两 点 开会。');
    assert.ok(i >= 0);
    same(questions[i].tiles, ['开会', '点', '两', '下午', '我们']);
    run.ans[0] = 0;
    run.ans[i] = [4, 3, 2, 1, 0];
    run.flags[i] = true;
    run.section = 2;
    run.i = i;
    const compact = copy(run);
    delete compact.qs;
    const T = load(t => move(t, '班', 'hsk2-17'));
    const b = T.BANKS.find(x => x.id === 3);
    T.checkOrder = () => false;
    // Cùng bố cục, thuật toán cũ không tạo ra đúng ô của chặng 2.
    T.BANKS = [{ ...b, generator: 1 }];
    assert.equal(T.mock.restore(level, copy(compact)), null);
    T.BANKS = [{ ...b, generator: 999 }];
    assert.equal(T.mock.restore(level, copy(compact)), null);
    same(T.mock.restore(level, copy(run)).questions, questions);
    T.BANKS = [b];
    assert.ok(T.mock.regrows(level, run));
    const st = store(T, { [RUN + run.key]: JSON.stringify(compact) });
    const saved = T.mock.restore(level, st.runs.load(run.key));
    assert.ok(saved);
    same(saved.questions, questions);
    same(saved.run, run);
    assert.equal(T.mock.correct(saved.questions[i], saved.run.ans[i]), false);
    T.checkOrder = () => true;
    assert.equal(T.mock.correct(saved.questions[i], saved.run.ans[i]), true);
    same(T.mock.restore(level, copy(compact)).questions, questions);
    assert.equal(T.mock.restore(level, { ...compact, cv: 'khong-khop' }), null);
  });
  test('seed ' + seed + ': hai ngân hàng chưa có trường generator vẫn mở đúng đề trước chặng 2', () => {
    // cv từ mã thật của d87b444 và 69fdc19. frozen(1) chỉ đổi bố cục,
    // nên không dùng bộ chấm hiện tại để tính cv tham chiếu.
    const run = bare('hsk3', seed, { cv: oldCv });
    for (const id of [1, 2]) {
      const T = load(), { generator, rev, ...legacy } = T.BANKS.find(b => b.id === id);
      T.BANKS = [legacy];
      const saved = T.mock.restore('hsk3', copy(run));
      assert.ok(saved);
      assert.equal(T.version(saved.questions), run.cv);
      const q = saved.questions.find(x => x.tiles && x.lines[0][0] === '我们 下午 两 点 开会。');
      same(q.tiles, ['下午', '两', '点', '我们', '开会']);
    }
  });
}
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
  st.m[RUN + r.key] = JSON.stringify(bare('hsk2', 10, { id: 'luot-tab-cu', closed: true, history: [{ day: '2027-01-16', score: 110 }, { day: h.day, score: h.score, id: h.id }, ...history] })); st.keepScores(); st.keepScores(); // bản cũ chép nguyên từng dòng nên mã còn đó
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
/* ---------- Hết dung lượng và mã lượt thi ---------- */
// Bộ nhớ có giới hạn như trình duyệt: ghi quá chỗ thì báo lỗi, chỗ cũ còn nguyên.
const tight = m => { const s = storage(m), set = s.setItem; s.room = Infinity; s.used = () => Object.entries(s.m).reduce((n, [k, v]) => n + k.length + v.length, 0); s.setItem = function (k, v) { if (this.used() - (k in this.m ? k.length + this.m[k].length : 0) + k.length + String(v).length > this.room) throw Error('QuotaExceededError'); set.call(this, k, v); }; return s; };
test('hết chỗ: keepScores() báo lỗi, không xóa phiên thi cũ, không đổi một chữ nào; có chỗ lại thì chép đủ', () => {
  for (const [slack, more] of [[0, { closed: true }], [60, { closed: true }], [60, { closed: false }], [60, { closed: true, cv: 'khongkhop' }]]) {
    const r = bare('hsk2', 9, { ...more, history }), other = part(old, 'hsk2-2/the', old.LESSONS.find(l => l.id === 'hsk2-2').words.map(w => w.zh)), st0 = store(old); st0.update(s => { s.done['bai-1'] = '2026-12-01'; s.cards['晚上'] = { level: 3, due: '2027-01-01' }; });
    const m = { ...copy(st0.m), [RUN + r.key]: JSON.stringify(r), [RUN + other.key]: JSON.stringify(other), 'tieng-trung-v1-goc': '{"cards":{}}' }, s = tight(m), before = copy(m); s.room = s.used() + slack; // slack 60: còn đủ chỗ cho phép thử ghi của trang, không đủ cho điểm
    const st = only.createStore(s); assert.equal(st.keepScores(), false); assert.equal(st.stuck, true, 'trang phải báo'); same(s.m, before, 'không được đổi gì trong bộ nhớ');
    same(st.state.done, { 'bai-1': '2026-12-01' }); assert.equal(st.persistent, slack > 0); assert.equal(st.allScores().hsk2.length, 3, 'điểm vẫn xem được từ phiên cũ'); same(st.state.mock, {}, 'không được coi là đã chép');
    assert.equal(st.check(JSON.stringify(st.pack())).data.state.mock.hsk2.length, 3, 'bản sao lưu tải về có đủ điểm');
    s.room = Infinity; store(only, s.m).addScore('hsk2', { id: 'tab-khac', day: '2027-02-01', at: 9, score: 40, max: 200 }); // tab khác thi xong một lượt trong lúc đó
    assert.equal(st.keepScores(), true); assert.equal(st.stuck, false); assert.equal(store(only, s.m).state.mock.hsk2.length, 4); assert.equal(s.m[RUN + r.key], before[RUN + r.key], 'phiên cũ còn nguyên chữ');
  }
});
test('hết chỗ lúc đang học: chỉ bỏ phiên đã làm trọn hoặc chưa làm gì, không bao giờ bỏ phiên thi thử hay phiên đang dở; nhập sao lưu hỏng giữa chừng thì trả lại nguyên từng chữ', () => {
  const r = bare('hsk2', 9, { closed: true, at: 1, history }), w = old.LESSONS.find(l => l.id === 'hsk2-2').words.map(x => x.zh), runs = Object.fromEntries([['the', { closed: true, ans: w.map(() => ({ ok: true, p: 1 })) }], ['doc', { i: 0 }], ['viet', {}]].map(([k, more]) => { const x = part(old, 'hsk2-2/' + k, w, more); return [RUN + x.key, JSON.stringify(x)]; }));
  const s = tight({ [RUN + r.key]: JSON.stringify(r), [RUN + r.key + '/cu']: JSON.stringify({ ...r, key: r.key + '/cu' }), ...runs }); s.room = s.used(); const st = only.createStore(s); for (let i = 0; i < 40; i++) st.update(x => { x.notes[w[i % w.length] + i] = 'ghi chú dài '.repeat(9); });
  assert.ok(s.m[RUN + r.key] && s.m[RUN + r.key + '/cu']); assert.ok(!(RUN + 'hsk2-2/the' in s.m), 'phiên đã làm trọn thì được bỏ'); assert.ok(!(RUN + 'hsk2-2/doc' in s.m), 'phiên chưa làm gì thì được bỏ'); assert.equal(s.m[RUN + 'hsk2-2/viet'], runs[RUN + 'hsk2-2/viet'], 'phiên đang dở phải còn'); assert.equal(st.allScores().hsk2.length, 3);
  const a = tight({ [RUN + r.key]: JSON.stringify(r), ...runs, 'tieng-trung-ho-so': '{hỏng' }), sa = only.createStore(a), before = copy(a.m), big = { ...only.blank(), notes: { 你: 'x'.repeat(4000) } }; a.room = a.used() * 2 + 1500;
  assert.ok(sa.restore({ state: big, runs: {} }, 'gop').error); for (const k of Object.keys(before)) assert.equal(a.m[k], before[k], k);
});
test('hai lượt cùng ngày cùng điểm là hai lượt; ghi lại, tải lại, nhập lại sao lưu bao nhiêu lần cũng vẫn hai', () => {
  const day = '2027-01-15', h = (id, at) => ({ id, day, at, score: 0, max: 200, parts: [0, 0] }), ids = st => copy(st.allScores().hsk2.map(x => x.id)).sort();
  const st = store(only); st.addScore('hsk2', h('luot-a', 10)); st.addScore('hsk2', h('luot-b', 20)); st.addScore('hsk2', h('luot-b', 20)); assert.deepEqual(ids(st), ['luot-a', 'luot-b']);
  // Bản trước chấm một lượt, bản này chấm lượt sau, trùng cả ngày lẫn điểm.
  const r = bare('hsk2', 9, { id: 'luot-c', closed: true, history: [{ day, score: 0 }] }), mix = store(only, { [RUN + r.key]: JSON.stringify(r) }); mix.addScore('hsk2', h('luot-d', 30)); assert.deepEqual(ids(mix), ['luot-c', 'luot-d']);
  // Trước đó nữa còn một lượt không ghi mã.
  const q = { ...r, history: [{ day, score: 0 }, { day, score: 0 }] }, three = store(only, { [RUN + q.key]: JSON.stringify(q) }); three.addScore('hsk2', h('luot-d', 30)); assert.equal(ids(three).length, 3);
  for (const x of [st, mix, three]) { const want = ids(x), file = JSON.stringify(x.pack()); for (const how of ['gop', 'thay', 'gop', 'gop']) { assert.ok(x.restore(x.check(file).data, how).ok); assert.deepEqual(ids(x), want, how); assert.deepEqual(ids(store(only, copy(x.m))), want); } const fresh = store(only); for (let i = 0; i < 3; i++) { fresh.restore(fresh.check(file).data, 'gop'); assert.deepEqual(ids(fresh), want, 'máy khác'); } }
});
test('sao lưu cũ (điểm không mã) nhập vào máy đã có chính lượt đó: không nhân đôi, theo thứ tự nào cũng vậy', () => {
  // Bản cũ của trang: lượt A rồi lượt B, cùng ngày cùng điểm. Sao lưu lúc xong A có phiên A; sao lưu lúc xong B chỉ còn A dưới dạng dòng không mã.
  const day = '2026-12-20', A = bare('hsk2', 9, { id: 'luot-a', at: 1, closed: true, history: [{ day, score: 90 }] }), B = bare('hsk2', 10, { id: 'luot-b', at: 2, closed: true, history: [{ day, score: 90 }, { day, score: 90 }] });
  const file = r => JSON.stringify({ app: 'tieng-trung-tu-so-0', version: 3, savedAt: new Date(NOW).toISOString(), day, state: {}, runs: { [r.key]: r } }), n = st => st.allScores().hsk2.length;
  for (const order of [[A, B], [B, A], [A, B, A, B], [B, B, A, A, B]]) { const st = store(only); for (const r of order) assert.ok(st.restore(st.check(file(r)).data, 'gop').ok); assert.equal(n(st), 2, order.map(r => r.id).join()); for (let i = 0; i < 3; i++) { st.restore(st.check(JSON.stringify(st.pack())).data, 'gop'); st.keepScores(); } assert.equal(n(st), 2); }
});
test('gộp điểm ngẫu nhiên 3.000 lần: không phụ thuộc chiều, gộp lại không đổi, lượt có mã không bao giờ mất', () => {
  let seed = 5; const rnd = n => (seed = (seed * 16807) % 2147483647) % n, days = ['2026-12-01', '2026-12-02'], item = () => { const day = days[rnd(2)], score = rnd(2) * 10, k = rnd(4), max = 200;
    return k === 0 ? { id: `cu-${day}-${score}-${1 + rnd(2)}`, day, score, max, ...(rnd(2) && { truoc: ['r' + rnd(5)] }) } : k === 1 ? { id: 'r' + rnd(5), cu: true } : { id: 'm' + rnd(5), at: 1 + rnd(9) }; };
  const fix = {}, real = x => { if (x.day) return x; fix[x.id] ||= { day: days[rnd(2)], score: rnd(2) * 10, at: x.at }; const f = fix[x.id]; return { id: x.id, day: f.day, ...(x.at && { at: f.at }), score: f.score, max: 200, ...(x.cu && { cu: true }) }; };
  const list = () => ({ ...only.blank(), mock: { hsk2: Object.values(Object.fromEntries(Array.from({ length: rnd(6) }, () => real(item())).map(x => [x.id, x]))) } });
  for (let i = 0; i < 3000; i++) { const a = list(), b = list(), m = only.merge(a, b).mock; same(m, only.merge(b, a).mock, String(i)); same(only.merge({ ...a, mock: m }, b).mock, m, String(i)); same(only.merge({ ...a, mock: m }, { ...a, mock: m }).mock, m); const got = (m.hsk2 || []).map(h => h.id); for (const h of [...a.mock.hsk2, ...b.mock.hsk2]) if (!h.id.startsWith('cu-')) assert.ok(got.includes(h.id)); assert.equal(new Set(got).size, got.length); }
});
test('gộp điểm hai máy: chiều nào cũng như nhau; điểm hỏng bị lọc; xóa tiến độ thì xóa cả điểm', () => {
  const a = { ...only.blank(), mock: { hsk1: [{ id: 'x', day: '2026-12-02', at: 5, score: 100, max: 200, parts: [50, 50] }, { id: 'cu-2026-12-01-80-1', day: '2026-12-01', score: 80, max: 200 }] } }, b = { ...only.blank(), mock: { hsk1: [{ id: 'cu-2026-12-02-100-1', day: '2026-12-02', score: 100, max: 200 }, { id: 'y', day: '2026-12-01', at: 3, score: 80, max: 200 }], hsk3: [{ id: 'z', day: '2026-12-01', at: 1, score: 200, max: 300 }] } };
  const m = only.merge(a, b).mock; same(m, only.merge(b, a).mock); same(m, only.merge(only.merge(a, b), b).mock); // Dòng không mã cùng ngày cùng điểm có thể là một lượt khác. Lượt có mã mới không được nuốt nó: thà giữ cả hai còn hơn mất một lượt.
  same(m.hsk1.map(h => h.id).sort(), ['cu-2026-12-01-80-1', 'cu-2026-12-02-100-1', 'x', 'y']); assert.equal(m.hsk3.length, 1);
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

/* ---------- Bộ nhớ gần đầy: các ca P0 Codex tái hiện trên 5669785 ---------- */
// Phiên nghe chép dạng cũ, đang ở câu 3 trên 6, chữ đang gõ là 你好.
const chepCu = (kind = 'han', typed = '你好') => { const l = old.LESSONS.find(x => x.id === 'hsk2-2'); let list; do list = copy(old.makeDictation(l, kind).map(old.packQuestion)); while (list.length < 6); return { ...copy(old.run.create('hsk2-2/chep', old.runCv('hsk2-2/chep/' + kind, kind), list)), i: 2, n: 7, w: 5, at: 5, pad: { typed, tray: [], picks: [], hint: 0, tried: false, how: '', first: '' } }; };
const full = (m, slack, T = bai6) => { const s = tight(m); s.room = s.used() + slack; const said = []; const st = T.createStore(s); return { s, st, said }; };
test('P0-01: mở lại lượt thi HSK 2 cũ (seed 22) khi chỉ còn 56 ký tự: không xóa phiên nghe chép dở, bản cũ còn nguyên chữ, sao lưu có đáp án mới', () => {
  for (const T of [bai6, stage2]) {
    const r = bare('hsk2', 22), d = { ...chepCu(), key: 'hsk2-2/chep/han' }, m = { [RUN + r.key]: JSON.stringify(r), [RUN + d.key]: JSON.stringify(d) }; r.ans[0] = null; m[RUN + r.key] = JSON.stringify(r);
    const { s, st } = full(m, 56, T), { run } = T.mock.restore('hsk2', st.runs.load(r.key)); let told = 0; st.runs.tell = () => { told++; };
    assert.ok(JSON.stringify(run).length > JSON.stringify(r).length + 15000, 'bộ câu hỏi làm phiên lớn hẳn lên'); run.ans[0] = 1;
    assert.equal(st.runs.save(run), false); assert.ok(told, 'trang phải được báo ngay'); same(st.runs.late(), [r.key]); same(s.m, m, 'không đổi một chữ nào trong bộ nhớ');
    assert.equal(st.runs.load(r.key).ans[0], 1, 'mở lại trong trang thì thấy đáp án mới nhất'); assert.equal(st.runs.ahead(run), null, 'bản cũ trên máy không được coi là mới hơn');
    const file = JSON.stringify(st.pack()), pack = JSON.parse(file); assert.equal(pack.runs[r.key].ans[0], 1, 'bản sao lưu lấy đáp án trong RAM'); assert.equal(pack.runs[d.key].pad.typed, '你好');
    const other = store(T); assert.ok(other.restore(other.check(file).data, 'gop').ok); assert.equal(T.mock.restore('hsk2', other.runs.load(r.key)).run.ans[0], 1, 'nhập sang máy khác vẫn làm tiếp được');
    // Ghi gọn: bộ câu hỏi sinh lại được nên đáp án vẫn xuống máy, đóng trang cũng không mất.
    assert.ok(T.mock.regrows('hsk2', run)); assert.equal(st.runs.save(run, false, [], ['qs']), true); same(st.runs.late(), []); assert.equal(st.runs.low, true); assert.equal(s.m[RUN + d.key], m[RUN + d.key]);
    const again = T.createStore(s), back = T.mock.restore('hsk2', again.runs.load(r.key)); assert.equal(back.run.ans[0], 1); same(back.questions, run.qs);
    s.room = Infinity; assert.equal(st.runs.save(run), true); assert.equal(st.runs.low, false); assert.ok(JSON.parse(s.m[RUN + r.key]).qs, 'có chỗ thì ghi đủ');
  }
});
test('P0-01: không ghi được thì mọi thứ đã bỏ để lấy chỗ được trả lại, lịch sử trong RAM không bị cắt', () => {
  const w = old.LESSONS.find(l => l.id === 'hsk2-2').words.map(x => x.zh), done = part(old, 'hsk2-2/the', w, { closed: true, ans: w.map(() => ({ ok: true, p: 1 })) }), d = { ...chepCu(), key: 'hsk2-2/chep/han' }, st0 = store(old);
  st0.update(x => { x.done['bai-1'] = '2026-12-01'; x.hist = Array.from({ length: 260 }, (_, i) => ({ id: 'l' + i, k: 'bai-1', day: '2026-12-01', right: 9, wrong: 1, skip: 0, total: 10 })); });
  const m = { ...copy(st0.m), [RUN + done.key]: JSON.stringify(done), [RUN + d.key]: JSON.stringify(d), 'tieng-trung-v1-goc': '{"cards":{}}' }, { s, st } = full(m, 60), hist = st.state.hist.length;
  assert.equal(st.runs.save({ ...d, key: 'hsk2-2/viet', pad: { typed: 'x'.repeat(9000), tray: [], picks: [] } }), false); same(s.m, m, 'phiên đã làm trọn được trả lại');
  assert.equal(st.update(x => { x.notes.你 = 'x'.repeat(60000); }), false); assert.equal(st.full, true); same(s.m, m); assert.equal(st.state.hist.length, hist); assert.equal(st.pack().state.hist.length, hist); assert.equal(st.pack().state.notes.你.length, 60000, 'sao lưu có cả phần chưa ghi được');
});
test('bản trong RAM chưa ghi được: tab khác làm tiếp hoặc làm xong thì theo tab đó; nhập sao lưu hỏng giữa chừng thì vẫn còn', () => {
  const d = { ...chepCu(), key: 'hsk2-2/chep/han' }, k = RUN + d.key, mine = { ...copy(d), i: 3, pad: { ...d.pad, typed: '我'.repeat(100) } };
  const set = () => { const x = full({ [k]: JSON.stringify(d) }, 56); assert.equal(x.st.runs.save(copy(mine)), false); return x; };
  { const { s, st } = set(); s.m[k] = JSON.stringify({ ...d, i: 5, n: 20 }); assert.equal(st.runs.load(d.key).i, 5); } { const { s, st } = set(); s.m[k] = JSON.stringify({ key: d.key, id: d.id, ended: true, at: 9e15 }); assert.equal(st.runs.load(d.key), null); }
  // Có chỗ lại: lưu tiến độ thôi cũng ghi nốt phiên còn kẹt; nhưng không đè lên bản tab khác vừa làm tiếp.
  { const { s, st } = set(); s.room = Infinity; assert.ok(st.update(x => { x.done['bai-1'] = '2026-12-01'; })); same(st.runs.late(), []); assert.equal(st.runs.low, false); assert.equal(JSON.parse(s.m[k]).pad.typed, mine.pad.typed); }
  { const { s, st } = set(), theirs = JSON.stringify({ ...d, i: 5, n: 20 }); s.m[k] = theirs; s.room = Infinity; assert.ok(st.update(() => {})); assert.ok(st.save()); same(st.runs.late(), []); assert.equal(s.m[k], theirs); }
  { const { s, st } = set(), before = copy(s.m); s.room = s.used() * 2 + 1800; const r = st.restore({ state: { ...only.blank(), notes: { 你: 'x'.repeat(9000) } }, runs: {} }, 'gop'); assert.ok(r.error); same(st.runs.late(), [d.key]); assert.equal(st.runs.load(d.key).pad.typed, mine.pad.typed); assert.equal(s.m[k], before[k]); }
  { const { s, st } = set(), file = JSON.stringify(st.pack()); s.room = Infinity; assert.ok(st.restore(st.check(file).data, 'thay').ok); same(st.runs.late(), []); assert.equal(JSON.parse(s.m[k]).pad.typed, mine.pad.typed); }
});
/* P0-03, Codex tái hiện trên ec1c9d3: ngăn đầu ghi được, ngăn sau hỏng, lưu báo thất bại mà máy giữ một nửa. */
const ROOM = [0, 2, 10, 120, 300, 2000], DAY = '2026-12-25', BOX = ['tieng-trung-v1', 'tieng-trung-v2', 'tieng-trung-nhat-ky', 'tieng-trung-ke-hoach', 'tieng-trung-thi-thu'], UNDO = 'tieng-trung-truoc-khi-nhap';
const nhap = () => { const s = tight({}), st = old.createStore(s), o = store(old); st.update(x => { x.done['bai-1'] = DAY; }); o.update(x => { x.done['bai-2'] = DAY; x.notes.你 = 'ghi chú'; }); assert.ok(st.restore(st.check(JSON.stringify(o.pack())).data, 'thay').ok); assert.ok(st.canUndo()); return { s, st }; };
const dung = (st, id = 'a:0') => { const w = old.LESSONS.flatMap(l => l.words).find(x => x.zh === '你'); return st.update(x => old.answer(x, { id, sid: id.split(':')[0], q: { kind: 'meaning', word: w, options: [{ label: w.vi, ok: true, word: w }] }, ok: true, p: 1, lesson: 'bai-2', type: 'kiem-tra', srs: 'co', day: DAY, now: NOW })); };
// Lưu xong thì máy có đủ mọi ngăn; lưu hỏng thì máy không đổi một chữ. Không có trạng thái ở giữa. Cả hai trường hợp, bản hoàn tác nguyên từng chữ.
const tron = (ok, s, st, before, why) => {
  if (!ok) { same(s.m, before, why + ': lưu hỏng thì không ngăn nào được đổi'); assert.equal(st.full, true, 'trang phải báo'); assert.equal(st.persistent, false); }
  else { same(old.createStore(tight(copy(s.m))).state, st.state, why + ': lưu xong thì mở lại phải thấy đủ'); assert.equal(st.persistent, true); }
  assert.equal(s.m[UNDO], before[UNDO], why + ': bản hoàn tác phải nguyên từng chữ'); assert.equal(st.canUndo(), UNDO in before);
  assert.ok(st.state.cards.你 && st.state.log.length, 'RAM giữ bản mới nhất'); const x = st.check(JSON.stringify(st.pack())).data.state; assert.ok(x.cards.你 && x.log.length && x.done['bai-2'] && x.notes.你, 'sao lưu có đủ phần vừa làm');
};
test('P0-03: trả lời đúng thẻ 你 lần đầu khi còn 0, 2, 10, 120, 300, 2.000 ký tự: lưu đủ mọi ngăn hoặc không đổi gì, bản hoàn tác luôn còn nguyên và dùng được', () => {
  const seen = new Set(); for (const undo of [true, false]) for (const room of ROOM) {
    const { s, st } = nhap(); if (!undo) delete s.m[UNDO]; s.room = s.used() + room; const before = copy(s.m); let told = 0; st.runs.tell = () => { told++; }; const ok = dung(st); seen.add(`${undo} ${ok}`); tron(ok, s, st, before, `còn ${room}`);
    if (!ok) { assert.ok(told, 'báo ngay'); assert.equal(st.canUndo(), undo); same(Object.keys(old.createStore(tight(copy(s.m))).state.cards), [], 'lịch ôn không được ghi khi nhật ký chưa ghi'); }
    // Có chỗ lại: lần lưu kế tiếp ghi đủ cả phần trước đó, không tính hai lần.
    s.room = Infinity; assert.ok(dung(st)); const now = old.createStore(tight(copy(s.m))).state; assert.equal(now.log.length, 1); assert.ok(now.cards.你); assert.equal(st.persistent, true); if (!ok) assert.equal(st.full, false);
    assert.equal(s.m[UNDO], before[UNDO]); if (undo) { assert.ok(st.undo().ok); same(Object.keys(old.createStore(s).state.done), ['bai-1']); same(Object.keys(st.state.cards), []); }
  }
  same([...seen].sort(), ['false false', 'false true', 'true false', 'true true'], 'có và không có bản hoàn tác đều phải gặp cả lần lưu được lẫn lần lưu hỏng');
});
test('P0-03: ngăn thứ k không ghi được thì mọi ngăn ghi trước đó trở về như cũ; quét mọi mức trống từ 0 đến 2.000 ký tự', () => {
  for (const [k, box] of BOX.entries()) {
    const { s, st } = nhap(), set = s.setItem; s.m['tieng-trung-v1-goc'] = '{"cards":{}}'; const before = copy(s.m), wrote = []; s.setItem = function (key, v) { if (key === box && v !== before[box]) throw Error('QuotaExceededError'); if (BOX.includes(key)) wrote.push(key); set.call(this, key, v); };
    assert.equal(st.update(x => { x.cards.你 = { level: 2, due: '2027-01-01' }; x.notes.好 = 'mới'; x.log = [{ eventId: 'e', sessionId: 'e', timestamp: '2026-12-25T00:00:00.000Z' }]; x.plan = { day: DAY, items: [{ k: 'x' }] }; x.mock = { hsk1: [{ id: 'm', day: DAY, score: 9, max: 200 }] }; }), false, box); same(s.m, before, box); if (k) assert.ok(wrote.includes(BOX[0]), 'ngăn đầu có thật sự được ghi rồi mới trả lại'); assert.equal(st.state.cards.你.level, 2); assert.equal(st.state.notes.好, 'mới');
  }
  const { s: s0 } = nhap(), m0 = copy(s0.m); let ok = 0, bad = 0; for (let room = 0; room <= 2000; room += 5) { const s = tight(copy(m0)), st = old.createStore(s); s.room = s.used() + room; const before = copy(s.m), done = dung(st); done ? ok++ : bad++; tron(done, s, st, before, `còn ${room}`); } assert.ok(ok > 20 && bad > 5, `${ok} ${bad}`);
});
test('P0-03: máy còn phiên đã xong, bản cất đời đầu và lịch sử dài: được dọn những thứ đó để lưu bài mới, không bao giờ dọn bản hoàn tác', () => {
  const { s, st } = nhap(); st.update(x => { x.log = Array.from({ length: 900 }, (_, i) => ({ eventId: 'e' + i, sessionId: 'e', timestamp: new Date(NOW - 1e9 + i * 1000).toISOString() })); }); s.m['tieng-trung-v1-goc'] = '{"cards":{}}';
  const xong = old.run.create('bai-3/the', 'cv', [1], { closed: true }); xong.ans = [{ ok: true, p: 1 }]; assert.ok(st.runs.save(xong)); s.room = s.used(); const undo = s.m[UNDO];
  assert.ok(dung(st)); assert.equal(s.m[UNDO], undo); assert.equal(st.canUndo(), true); assert.equal(st.full, true, 'đã phải dọn thì báo sắp hết chỗ'); assert.ok(!(RUN + 'bai-3/the' in s.m)); assert.ok(old.createStore(tight(copy(s.m))).state.cards.你);
  s.room = s.used(); st.update(x => { x.notes.好 = 'y'.repeat(900); x.notes.我 = 'y'.repeat(900); }); st.runs.save(old.run.create('bai-4/the', 'cv', Array(200).fill('x'))); assert.equal(s.m[UNDO], undo, 'ghi phiên cũng không dọn bản hoàn tác');
});
test('P0-03: nhập sao lưu hỏng thì vẫn hoàn tác được lần nhập trước; từng lưu hỏng rồi nhập thì trang theo bản vừa nhập', () => {
  { const { s, st } = nhap(), before = copy(s.m); s.room = s.used() + 1500; assert.ok(st.restore({ state: { ...old.blank(), notes: { 你: 'x'.repeat(4000) } }, runs: {} }, 'thay').error); same(s.m, before); s.room = Infinity; assert.ok(st.undo().ok); same(Object.keys(st.state.done), ['bai-1']); }
  { const { s, st } = nhap(), o = store(old); o.update(x => { x.done['bai-7'] = DAY; }); s.room = s.used(); assert.equal(st.update(x => { x.notes.好 = 'y'.repeat(9000); }), false); s.room = Infinity; assert.ok(st.restore(st.check(JSON.stringify(o.pack())).data, 'thay').ok); same(Object.keys(st.state.done), ['bai-7']); assert.equal(st.full, false); st.update(x => { x.done['bai-9'] = DAY; }); same(Object.keys(old.createStore(s).state.done), ['bai-7', 'bai-9']); }
});
test('P0-03: tab này lưu hỏng, tab kia lưu được: có chỗ lại thì giữ phần của cả hai', () => {
  const s = tight({}), a = old.createStore(s); a.update(x => { x.done['bai-1'] = DAY; }); s.room = s.used(); assert.equal(a.update(x => { for (const zh of ['你', '我', '他']) x.notes[zh] = 'y'.repeat(900); x.done['bai-3'] = DAY; }), false);
  s.room = Infinity; const b = old.createStore(s); b.update(x => { x.done['bai-2'] = DAY; x.cards.好 = { level: 2, due: '2027-01-01' }; }); assert.ok(a.update(x => { x.done['bai-4'] = DAY; }));
  const now = old.createStore(s).state; same(Object.keys(now.done).sort(), ['bai-1', 'bai-2', 'bai-3', 'bai-4']); assert.equal(now.cards.好.level, 2); assert.equal(now.notes.他.length, 900);
});
/* P0-04, Codex tái hiện: hai tab cùng phiên, số lần ghi n bằng nhau, tab hết chỗ ghi bù đè mất bản của tab kia. */
const P = 'tieng-trung-phien/', CHEP = 'hsk2-2/chep/han', onDisk = (s, k = CHEP) => JSON.parse(s.m[P + k]);
const haiTab = (make = () => old.run.create(CHEP, 'cv', [1, 2, 3, 4, 5, 6], { pad: { typed: '你好', tray: [], picks: [], hint: 0, tried: false } })) => { const s = tight({}), A = old.createStore(s), B = old.createStore(s), r = make(); A.runs.save(r); A.runs.save(r); return { s, A, B, a: A.runs.load(r.key), b: B.runs.load(r.key) }; };
test('P0-04: tab A hết chỗ gõ 你好吗, tab B lưu 明天, cùng n = 3: ghi bù không đè bản của B, A được báo và còn chữ của mình', () => {
  const { s, A, B, a, b } = haiTab(); s.room = s.used(); a.pad.typed = '你好吗'; assert.equal(A.runs.save(a), false); b.pad.typed = '明天'; assert.ok(B.runs.save(b)); assert.deepEqual([a.n, b.n], [3, 3]);
  const theirs = s.m[P + CHEP]; assert.equal(A.pack().runs[CHEP].pad.typed, '明天', 'sao lưu theo bản đã lưu của tab kia'); s.room = Infinity; assert.ok(A.update(x => { x.done['bai-2'] = DAY; })); assert.equal(s.m[P + CHEP], theirs, 'máy giữ nguyên từng chữ của B'); assert.equal(A.runs.late().length, 0);
  // Trang A đang mở phiên này thì lần bấm kế tiếp chuyển sang bản của B, kèm chữ chưa lưu của A, chỉ báo một lần.
  assert.equal(A.runs.ahead(a).pad.typed, '明天'); assert.match(old.movedOn(A.runs, CHEP), /tab khác.*“你好吗”/); assert.doesNotMatch(old.movedOn(A.runs, CHEP), /你好吗/); assert.equal(old.movedOn(A.runs, CHEP, true), '');
  // Từ đó A làm tiếp bình thường, và B lại thấy A.
  const c = A.runs.load(CHEP); c.pad.typed = '明天见'; assert.ok(A.runs.save(c)); assert.equal(B.runs.ahead(b).pad.typed, '明天见');
});
test('P0-04: bấm trước khi có chỗ, hoặc A ghi nhiều lần hơn B, thì bản của B vẫn không bị đè', () => {
  for (const more of [1, 5]) { const { s, A, B, a, b } = haiTab(); s.room = s.used(); for (let i = 0; i < more; i++) { a.pad.typed = '你好吗' + i; assert.equal(A.runs.save(a), false); } b.pad.typed = '明天'; assert.ok(B.runs.save(b)); assert.equal(A.runs.ahead(a).pad.typed, '明天', `A ghi ${more} lần`); s.room = Infinity; A.runs.flush(); assert.equal(onDisk(s).pad.typed, '明天'); }
  // B làm xong hẳn hoặc làm lại từ đầu cũng vậy.
  { const { s, A, B, a, b } = haiTab(); s.room = s.used(); a.pad.typed = '你好吗'; A.runs.save(a); B.runs.end(b); assert.ok(A.runs.ahead(a).ended); s.room = Infinity; A.runs.flush(); assert.equal(onDisk(s).ended, true); }
  { const { s, A, B, a } = haiTab(); s.room = s.used(); a.pad.typed = '你好吗'; A.runs.save(a); B.runs.drop(CHEP); const n = old.run.create(CHEP, 'cv', [7], { pad: { typed: '新', tray: [], picks: [] } }); assert.ok(B.runs.save(n)); s.room = Infinity; A.runs.flush(); assert.equal(onDisk(s).id, n.id); assert.equal(A.runs.ahead(a).id, n.id); }
});
test('P0-04: không có tab nào làm thêm, hoặc tab kia chỉ mở ra xem, thì phần chưa lưu của tab này vẫn được ghi bù đủ', () => {
  for (const peek of [false, true]) { const { s, A, B, a, b } = haiTab(); s.room = s.used(); a.pad.typed = '你好吗'; assert.equal(A.runs.save(a), false); if (peek) assert.ok(B.runs.save(b, true)); assert.equal(A.runs.ahead(a), null); assert.equal(A.pack().runs[CHEP].pad.typed, '你好吗'); s.room = Infinity; A.runs.flush(); assert.equal(onDisk(s).pad.typed, '你好吗'); assert.equal(A.runs.ahead(a), null); assert.equal(B.runs.ahead(b).pad.typed, '你好吗', 'tab kia phải thấy bản mới'); assert.equal(old.movedOn(A.runs, CHEP, true), ''); a.pad.typed += '？'; assert.ok(A.runs.save(a)); assert.equal(B.runs.load(CHEP).pad.typed, '你好吗？'); }
});
test('P0-04: đề thi mở ở hai tab: câu của cả hai đều được giữ, cùng một câu thì theo bản đã lưu; đã sang phần thi khác thì không ghép', () => {
  const thi = () => { const { run } = old.mock.start('hsk2', NOW, 22); return run; }, K2 = 'thi-thu/hsk2';
  { const { s, A, B, a, b } = haiTab(thi); s.room = s.used() - 500; a.ans[0] = 1; a.ans[1] = 1; a.flags[2] = true; assert.equal(A.runs.save(a), false); s.room = Infinity; b.ans[1] = 0; b.ans[3] = 0; assert.ok(B.runs.save(b)); s.room = Infinity;
    for (const how of ['trang', 'ghi bù']) { const x = how === 'trang' ? A.pack().runs[K2] : (A.runs.flush(), onDisk(s, K2)); assert.deepEqual([...x.ans.slice(0, 4), x.flags[2]], [1, 0, null, 0, true], how); assert.ok(x.qs, 'còn bộ câu hỏi'); }
    assert.deepEqual(copy(A.runs.ahead(a).ans.slice(0, 4)), [1, 0, null, 0], 'trang A chuyển sang bản đã ghép'); assert.ok(old.mock.restore('hsk2', A.runs.load(K2))); }
  { const { s, A, B, a, b } = haiTab(thi); s.room = s.used() - 500; a.ans[0] = 1; assert.equal(A.runs.save(a), false); s.room = Infinity; b.ans[1] = 0; b.review = true; assert.ok(B.runs.save(b)); s.room = Infinity; A.runs.flush(); assert.deepEqual([onDisk(s, K2).ans[0], onDisk(s, K2).ans[1]], [null, 0]); }
});
// Chạy đúng mã js/dictation.js với một trang giả tối thiểu.
const dictation = (T, st, said = []) => { const ctx = { TT: Object.assign(Object.create(T), { audio: { rate: 1, stop() {} } }) }; new Function('globalThis', 'document', require('node:fs').readFileSync(require('node:path').join(__dirname, '../js/dictation.js'), 'utf8'))(ctx, { hidden: true });
  const byId = Object.fromEntries(T.LESSONS.flatMap(l => l.words.map(w => [w.zh, w]))), el = { innerHTML: '', getBoundingClientRect: () => ({ top: 99 }), scrollIntoView() {} }, ui = { $: () => null, store: st, byId, play: () => Promise.resolve(false), line: () => '', SPEAKER: '', say: x => said.push(x), rate: () => '', setPath() {}, answered() {}, quiz: { board: () => '', again: () => '' } }, dic = ctx.TT.createDictation(ui), l = T.LESSONS.find(x => x.id === 'hsk2-2');
  return { dic, el, said, open: kind => dic.lesson(el, l, { record() {}, onward: () => '', kind }) }; };
test('P0-02: đổi khóa hsk2-2/chep sang hsk2-2/chep/han khi gần đầy: khóa cũ chỉ bị bỏ sau khi khóa mới ghi xong, chữ gõ thêm vẫn xuống máy', () => {
  for (const T of [only, bai6, stage2]) for (const way of [undefined, 'han']) {
    const r = chepCu(), from = RUN + 'hsk2-2/chep', to = RUN + 'hsk2-2/chep/han', { s, st } = full({ [from]: JSON.stringify(r) }, 56, T), x = dictation(T, st);
    x.open(way); assert.match(x.el.innerHTML, /Câu 3 trên 6/); assert.ok(s.m[from], 'khóa nguồn còn'); assert.ok(!(to in s.m)); assert.equal(JSON.parse(s.m[from]).pad.typed, '你好'); assert.equal(st.runs.low, true, 'trang phải báo sắp hết chỗ');
    x.dic.typing('你好吗'); assert.equal(JSON.parse(s.m[from]).pad.typed, '你好吗', 'chữ mới vẫn ghi được vào khóa cũ'); same(Object.keys(st.pack().runs), ['hsk2-2/chep'], 'sao lưu không có hai bản của một phiên'); assert.equal(st.pack().runs['hsk2-2/chep'].pad.typed, '你好吗');
    // Tải lại trang: vẫn mở tiếp đúng chỗ.
    const y = dictation(T, T.createStore(s)); y.open(way); assert.match(y.el.innerHTML, /Câu 3 trên 6/); assert.equal(JSON.parse(s.m[from]).pad.typed, '你好吗');
    // Có chỗ lại: chuyển xong mới bỏ khóa cũ.
    s.room = Infinity; y.dic.typing('你好吗我'); assert.ok(!(from in s.m)); const now = JSON.parse(s.m[to]); assert.deepEqual([now.id, now.i, now.pad.typed], [r.id, 2, '你好吗我']);
  }
  // Đầy hẳn, không ghi thêm được chữ nào: bản trên máy nguyên vẹn, chữ mới nằm trong RAM và trong bản sao lưu.
  const r = chepCu(), from = RUN + 'hsk2-2/chep', { s, st } = full({ [from]: JSON.stringify(r) }, 0), x = dictation(bai6, st); x.open('han'); x.dic.typing('你'.repeat(40)); const kept = JSON.parse(s.m[from]); assert.deepEqual([kept.id, kept.i, kept.pad.typed], [r.id, 2, '你好']); same(st.runs.late(), ['hsk2-2/chep']); assert.equal(st.pack().runs['hsk2-2/chep'].pad.typed, '你'.repeat(40));
});
test('P0-02: chọn dạng trộn không ghi đè phiên dở của bản trước đang nằm ở khóa hsk2-2/chep', () => {
  const r = chepCu(), from = RUN + 'hsk2-2/chep', to = RUN + 'hsk2-2/chep/han';
  { const { s, st } = full({ [from]: JSON.stringify(r) }, 1e6), x = dictation(bai6, st); x.open('py'); x.dic.pick(''); assert.equal(JSON.parse(s.m[to]).pad.typed, '你好', 'được dời sang khóa của nó'); assert.notEqual(JSON.parse(s.m[from]).id, r.id); }
  { const { s, st } = full({ [from]: JSON.stringify(r) }, 56), x = dictation(bai6, st); x.open('py'); x.dic.pick(''); assert.equal(JSON.parse(s.m[from]).id, r.id); assert.equal(JSON.parse(s.m[from]).pad.typed, '你好'); assert.match(x.said.join(), /hết chỗ/); assert.match(x.el.innerHTML, /Câu 3 trên 6/); }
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
  for (let n = 0; n < 10; n++) for (const r of doing()) for (const T of [only, bai6, many, stage2, live]) {
    const kind = r.key.split('/')[2] || ''; assert.ok(T.runLives(r, T.runCv(r.key, kind)), r.key);
    if (r.list.length > r.i) assert.deepEqual(copy(T.sessions({ [r.key]: r }, T.blank(), '2026-12-25').map(s => s.key)), [r.key], r.key);
  }
  assert.notEqual(old.runCv('hsk2-2/kiem-tra'), only.runCv('hsk2-2/kiem-tra')); assert.notEqual(old.runCv('xep-cap'), only.runCv('xep-cap'));
});
test('nghe chép của bản trước lưu dưới tên cũ: chuyển 晚上 xong vẫn mở đúng câu 3 trên 6 và chữ đang gõ; không nhận nhầm dạng khác', () => {
  const l = old.LESSONS.find(x => x.id === 'hsk2-2');
  for (const kind of ['han', 'py', 'thanh', 'fill', 'xep']) {
    let list; do list = copy(old.makeDictation(l, kind).map(old.packQuestion)); while (list.length < 6); const cv = old.runCv('hsk2-2/chep/' + kind, kind), r = { ...copy(old.run.create('hsk2-2/chep', cv, list)), i: 2, w: 5, at: 5, pad: { typed: 'chữ đang gõ', tray: [], picks: [], hint: 1 } };
    for (const T of [only, bai6, many, stage2, live]) {
      const st = store(T, { [RUN + r.key]: JSON.stringify(r) }), now = T.runCv('hsk2-2/chep/' + kind, kind); assert.notEqual(now, cv); assert.equal(st.runs.load('hsk2-2/chep', now), null, 'so dấu y hệt thì mất phiên');
      const got = T.openRun(st.runs, 'hsk2-2/chep', now); assert.ok(got, kind); assert.deepEqual([got.i, got.list.length, got.pad.typed, got.pad.hint], [2, 6, 'chữ đang gõ', 1]);
      for (const k of ['', 'han', 'py', 'thanh', 'fill', 'xep']) if (k !== kind) assert.equal(T.openRun(st.runs, 'hsk2-2/chep', T.runCv('hsk2-2/chep/' + k, k)), null, `${kind} mở thành ${k}`);
    }
  }
  const src = require('node:fs').readFileSync(require('node:path').join(__dirname, '../js/dictation.js'), 'utf8'); assert.equal(src.match(/TT\.openRun\(runs, opt\.was, opt\.cv\)/g).length, 1); assert.ok(src.match(/TT\.openRun\(runs, at\(''\)/g).length >= 1);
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
test('mô phỏng chặng 2 đúng ba nhóm: 61 thẻ từ 19 bài, 77 mục HSK 1, 28 từ bù cho 8 bài; 只 zhǐ không bị chuyển nhầm thay cho lượng từ 只 zhī', () => {
  const cards = T => Object.fromEntries(T.LESSONS.flatMap(l => l.words.map(w => [w.zh, [l.id, w.py, w.vi]]))), a = cards(old), b = cards(stage2), all = stage2.LESSONS.flatMap(l => l.words.map(w => w.zh)); assert.equal(new Set(all).size, all.length, 'không chữ nào có hai thẻ');
  const gone = Object.keys(a).filter(zh => a[zh][0] !== b[zh]?.[0]); assert.equal(gone.length, 61); assert.equal(new Set(gone.map(zh => a[zh][0])).size, 19); for (const zh in a) assert.deepEqual(b[zh].slice(1), a[zh].slice(1), zh); assert.ok(gone.every(zh => /^bai-(1[3-9]|2[0-2])$/.test(b[zh][0])));
  assert.deepEqual(copy(b['只']), ['hsk3-27', 'zhǐ', 'chỉ']); assert.ok(!gone.includes('只')); assert.deepEqual(copy(IMPACT.same.map(m => [m.name, m.to, m.card.lesson])), [['只 zhī', 'bai-15', 'hsk3-27']]);
  const fresh = Object.keys(b).filter(zh => !a[zh]), up = fresh.filter(zh => b[zh][0].startsWith('bai-')), fill = fresh.filter(zh => b[zh][0].startsWith('hsk2-')); assert.deepEqual([IMPACT.add.length, up.length, fill.length, new Set(fill.map(zh => b[zh][0])).size], [77, 76, 28, 8]);
  for (const l of stage2.LESSONS) assert.ok(l.words.length >= (l.level === 'hsk3' ? 6 : 10), l.id); assert.deepEqual(['hsk1', 'hsk2', 'hsk3'].map(v => stage2.LESSONS.filter(l => l.level === v).reduce((n, l) => n + l.words.length, 0)), [172 + 61 + 76, 183, 335]);
  // Người đã học 只 “chỉ” và cả 61 từ: lịch ôn y nguyên, đọc và nghĩa y nguyên.
  const st = store(old); st.update(s => { for (const zh of ['只', ...gone]) s.cards[zh] = { level: 4, due: '2027-02-03' }; s.notes['只'] = 'chỉ'; }); const T = store(stage2, copy(st.m)); same(T.state, st.state); same(stage2.dueIds(T.state, '2027-02-03').sort(), old.dueIds(st.state, '2027-02-03').sort()); assert.equal(stage2.lessonOf('只').id, 'hsk3-27');
});
test('mô phỏng chặng 2: 63 bài cũ còn nguyên mã, bài đã xong, điểm, lịch ôn; người ở HSK 2 không bị kéo về HSK 1', () => {
  const day = '2026-12-25', at = T => copy(T.LESSONS.map(l => l.id)), st = store(old); assert.deepEqual(at(stage2).filter(id => at(old).includes(id)), at(old)); assert.deepEqual([stage2.INTRO.length, stage2.LESSONS.length], [4, 69]);
  st.update(s => { for (const l of old.LESSONS.slice(0, 15)) { s.done[l.id] = day; s.tests[l.id] = { right: 9, wrong: 1, skip: 0, total: 10, day, passed: true }; for (const w of l.words) s.cards[w.zh] = { level: 3, due: '2027-01-01' }; } s.last = 'hsk2-3'; });
  const before = copy(st.m), T = store(stage2, copy(st.m)); same(T.state, st.state); T.update(() => {}); for (const k of Object.keys(before)) assert.equal(T.m[k], before[k], k);
  const path = T => [...T.INTRO, ...T.LESSONS]; assert.equal(stage2.nextLesson(path(stage2), T.state).id, 'hsk2-4'); same(stage2.dueIds(T.state, '2027-01-02'), old.dueIds(st.state, '2027-01-02'));
  const v = stage2.progress(T.state, day).levels.find(x => x.id === 'hsk1'); assert.deepEqual([v.done, v.all], [12, 22]); // bài cũ vẫn tính là xong, bài mới hiện là chưa học
  T.update(s => { s.last = 'bai-12'; }); assert.equal(stage2.nextLesson(path(stage2), T.state).id, 'bai-13');
});
test('nội dung thật của chặng 2, 3 và 4: đúng danh sách đã duyệt, 63 bài cũ nguyên mã, thêm đúng bai-13 đến bai-22, hsk2-18 đến hsk2-24 và hsk3-31 đến hsk3-49', () => {
  assert.deepEqual(PLAN.done(live.LESSONS, old.LESSONS), []); const ids = T => copy(T.LESSONS.map(l => l.id)), want = [...Array.from({ length: 10 }, (_, i) => `bai-${13 + i}`), ...Array.from({ length: 7 }, (_, i) => `hsk2-${18 + i}`), ...Array.from({ length: 19 }, (_, i) => `hsk3-${31 + i}`)];
  assert.deepEqual(ids(live).filter(id => !ids(old).includes(id)), want); assert.deepEqual(ids(live).filter(id => ids(old).includes(id)), ids(old)); assert.deepEqual(ids(live).slice(12, 23), [...want.slice(0, 10), 'hsk2-1']); assert.deepEqual(ids(live).slice(38, 47), ['hsk2-17', ...want.slice(10, 17), 'hsk3-1']); assert.deepEqual(ids(live).slice(-20), ['hsk3-30', ...want.slice(17)]);
  const cards = T => Object.fromEntries(T.LESSONS.flatMap(l => l.words.map(w => [w.zh, [w.py, w.hv, w.vi]]))), a = cards(old), b = cards(live); assert.deepEqual([Object.keys(a).length, Object.keys(b).length], [723, 1095]); for (const zh in a) assert.deepEqual(copy(b[zh]), copy(a[zh]), zh); // mã từ, cách đọc, nghĩa của 723 thẻ cũ không đổi
  // Cấp và từ loại in trên trang của từ cũng không đổi. 只 đang có thẻ là 只 zhǐ (phó từ), không phải lượng từ 只 zhī.
  const info = require('./fixtures/info-69fdc19.json'); assert.equal(Object.keys(info).length, 723); for (const zh in info) assert.deepEqual(copy(live.INFO[zh].slice(0, 2)), info[zh], zh); assert.equal(live.INFO['只'][1], 'phó từ');
  // Công cụ phải bắt được khi một thẻ nằm sai bài, bị nhân đôi hoặc bị đổi nghĩa.
  assert.ok(PLAN.done(load(T => move(T, '晚上', 'bai-14')).LESSONS, old.LESSONS).some(b => /晚上/.test(b))); assert.ok(PLAN.done(load(T => { T.LESSONS.find(l => l.id === 'bai-15').words.push({ zh: '只', py: 'zhī', vi: 'con' }); }).LESSONS, old.LESSONS).some(b => /只/.test(b))); assert.ok(PLAN.done(load(T => { T.LESSONS.find(l => l.id === 'bai-13').words.find(w => w.zh === '晚上').vi = 'khác'; }).LESSONS, old.LESSONS).some(b => /đổi vi/.test(b)));
});
test('mở nội dung thật của chặng 2 bằng dữ liệu cũ: học xong cả 63 bài, hoặc đang ở HSK 2, thì không mất gì và không bị kéo về HSK 1', () => {
  const day = '2026-12-25', path = T => [...T.INTRO, ...T.LESSONS], learned = n => { const st = store(old); st.update(s => { for (const l of old.LESSONS.slice(0, n)) { s.done[l.id] = day; s.tests[l.id] = { right: 9, wrong: 1, skip: 0, total: 10, day, passed: true }; for (const w of l.words) s.cards[w.zh] = { level: 3, due: '2027-01-01' }; s.last = l.id; } s.notes['晚上'] = 'ghi chú'; s.fav = ['手机']; }); return st; };
  for (const n of [5, 12, 13, 15, 29, 59]) {
    const st = learned(n), before = copy(st.m), T = store(live, copy(st.m)); same(T.state, st.state); T.update(() => {}); for (const k of Object.keys(before)) assert.equal(T.m[k], before[k], `${n} bài: ${k}`);
    same(live.dueIds(T.state, '2027-01-02').sort(), old.dueIds(st.state, '2027-01-02').sort()); const v = live.progress(T.state, day).levels.find(x => x.id === 'hsk1'); assert.deepEqual([v.done, v.all], [Math.min(n, 12), 22]);
    const next = live.nextLesson(path(live), T.state); if (n < 59) assert.equal(next.id, { 5: 'bai-6', 12: 'bai-13', 13: 'hsk2-2', 15: 'hsk2-4', 29: 'hsk2-18' }[n]); else assert.equal(next.id, 'hsk3-31'); // xong hsk3-30 thì học tiếp các bài bổ sung ở sau, không quay về đầu
  }
});
// Chặng 3: xuất phát từ bố cục của ngân hàng 3 (dd17711), đúng bản đang chạy trên mạng trước chặng này.
const before3 = load(frozen(3)), MOVES3 = require('node:fs').readFileSync(require('node:path').join(__dirname, '../tools/hsk3/moves-3.tsv'), 'utf8').trim().split('\n').slice(1).map(l => { const [kind, word, py, level, vi, from, to] = l.split('\t'); return { kind, word, zh: word.replace(/\d$/, ''), py, level: +level, vi, from, to }; });
test('nội dung thật của chặng 3: đúng 30 thẻ chuyển ứng với 31 mục, 49 thẻ mới, 3 nghĩa giảng thêm, 2 từ bù; không thẻ cũ nào đổi mã, cách đọc hay nghĩa', () => {
  const kind = k => MOVES3.filter(m => m.kind === k), at = T => Object.fromEntries(T.LESSONS.flatMap(l => l.words.map(w => [w.zh, { id: l.id, py: w.py, hv: w.hv, vi: w.vi, ex: w.ex[0] }]))), a = at(before3), b = at(live), late = zh => /^hsk3-(3[1-9]|4[0-9])$/.test(b[zh].id); assert.deepEqual(['chuyen', 'them', 'giang', 'bu'].map(k => kind(k).length), [31, 49, 3, 2]);
  const moved = Object.keys(a).filter(zh => a[zh].id !== b[zh]?.id), up = [...new Set(kind('chuyen').map(m => m.zh))]; assert.equal(Object.keys(a).length, 827); assert.deepEqual(moved.sort(), up.sort()); assert.equal(moved.length, 30); for (const m of kind('chuyen')) assert.deepEqual([a[m.zh].id, b[m.zh].id], [m.from, m.to], m.word);
  for (const zh in a) for (const k of ['py', 'hv', 'vi']) assert.equal(b[zh][k], a[zh][k], `${zh} ${k}`); for (const zh in before3.INFO) if (a[zh]) assert.deepEqual(copy(live.INFO[zh].slice(0, 2)), copy(before3.INFO[zh].slice(0, 2)), zh);
  assert.deepEqual(Object.keys(b).filter(zh => !a[zh] && !late(zh)).sort(), [...kind('them'), ...kind('bu')].map(m => m.zh).sort()); for (const m of [...kind('them'), ...kind('bu')]) assert.equal(b[m.zh].id, m.to, m.word);
  // Nghĩa thêm của 点, 过, 过去: không có thẻ thứ hai, thẻ cũ ở nguyên chỗ.
  for (const m of kind('giang')) { assert.equal(b[m.zh].id, a[m.zh].id, m.word); assert.notEqual(b[m.zh].id, m.to); }
  // Bài cũ vẫn cho gặp lại từ đã chuyển, với đúng câu mẫu cũ của nó.
  for (const zh of moved) { const r = live.LESSONS.find(l => l.id === a[zh].id).review.find(r => r.zh === zh); assert.equal(r?.ex[0], a[zh].ex, zh); }
});
test('đang học dở bản trước chặng 3 rồi mở bản mới: không mất dữ liệu, không bị kéo về bài bổ sung khi đang ở HSK 3', () => {
  const day = '2026-12-26', path = T => [...T.INTRO, ...T.LESSONS], learned = n => { const st = store(before3); st.update(s => { for (const l of before3.LESSONS.slice(0, n)) { s.done[l.id] = day; s.tests[l.id] = { right: 9, wrong: 1, skip: 0, total: 10, day, passed: true }; for (const w of l.words) s.cards[w.zh] = { level: 3, due: '2027-01-01' }; s.last = l.id; } s.notes['花'] = 'ghi chú'; s.fav = ['站', '点']; }); return st; };
  for (const [n, want] of [[22, 'hsk2-1'], [30, 'hsk2-9'], [39, 'hsk2-18'], [40, 'hsk3-2'], [60, 'hsk3-22'], [69, 'hsk3-31']]) {
    const st = learned(n), was = copy(st.m), T = store(live, copy(st.m)); same(T.state, st.state); T.update(() => {}); for (const k of Object.keys(was)) assert.equal(T.m[k], was[k], `${n} bài: ${k}`);
    same(live.dueIds(T.state, '2027-01-02').sort(), before3.dueIds(st.state, '2027-01-02').sort()); assert.equal(live.nextLesson(path(live), T.state).id, want, `${n} bài`);
    const v = live.progress(T.state, day).levels.find(x => x.id === 'hsk2'); assert.deepEqual([v.done, v.all], [Math.min(Math.max(n - 22, 0), 17), 24]);
  }
});
// Đợt 4A: thẻ của bản 78bb5a2 (chặng 3 đã nghiệm thu) chụp từ đúng commit đó. Đợt này chỉ thêm bài ở cuối, không chuyển thẻ nào.
test('nội dung thật của đợt 4A: 878 thẻ của bản 78bb5a2 nguyên bài, cách đọc, nghĩa, cấp cũ và từ loại; thêm đúng 119 thẻ của kế hoạch, mỗi thẻ đúng bài', () => {
  const was = require('./fixtures/the-78bb5a2.json'), now = Object.fromEntries(live.LESSONS.flatMap(l => l.words.map(w => [w.zh, [l.id, w.py, w.hv, w.vi, ...live.INFO[w.zh].slice(0, 2)]]))); assert.equal(Object.keys(was).length, 878);
  for (const zh in was) assert.deepEqual(copy(now[zh]), was[zh], zh);
  const rows = require('node:fs').readFileSync(require('node:path').join(__dirname, '../tools/hsk3/plan-4-words.tsv'), 'utf8').trim().split('\n').slice(1).map(l => l.split('\t')).filter(r => r[6] === 'A'), dot4b = zh => /^hsk3-4[1-9]$/.test(now[zh][0]), plain = x => x.toLowerCase().replace(/[\s’]/g, ''); assert.equal(rows.length, 123);
  const cards = rows.filter(r => r[4] === 'the'), told = rows.filter(r => r[4] === 'giang'); assert.deepEqual(Object.keys(now).filter(zh => !was[zh] && !dot4b(zh)).sort(), cards.map(r => r[1].replace(/\d$/, '')).sort()); assert.equal(cards.length, 119);
  for (const r of cards) assert.equal(now[r[1].replace(/\d$/, '')][0], r[5], r[1]);
  // Bốn nghĩa giảng trên thẻ cũ: thẻ ở nguyên bài cũ, còn bài mới cho gặp lại với câu mẫu riêng.
  assert.deepEqual(told.map(r => [r[1], plain(r[2]), r[5]]), [['得', 'dé', 'hsk3-37'], ['得', 'děi', 'hsk3-40'], ['地', 'dì', 'hsk3-34'], ['站2', 'zhàn', 'hsk3-40']]); for (const r of told) assert.ok(live.LESSONS.find(l => l.id === r[5]).review.some(x => x.zh === r[1].replace(/\d$/, '')), r[1]);
});
// Đợt 4B: thẻ của bản 252de53 (đợt 4A) chụp từ đúng commit đó. Đợt này cũng chỉ thêm bài ở cuối.
test('nội dung thật của đợt 4B: 997 thẻ của bản 252de53 nguyên bài, cách đọc, nghĩa, cấp cũ và từ loại; thêm đúng 98 thẻ của kế hoạch, mỗi thẻ đúng bài', () => {
  const was = require('./fixtures/the-252de53.json'), now = Object.fromEntries(live.LESSONS.flatMap(l => l.words.map(w => [w.zh, [l.id, w.py, w.hv, w.vi, ...live.INFO[w.zh].slice(0, 2)]]))); assert.equal(Object.keys(was).length, 997); for (const zh in was) assert.deepEqual(copy(now[zh]), was[zh], zh);
  const rows = require('node:fs').readFileSync(require('node:path').join(__dirname, '../tools/hsk3/plan-4-words.tsv'), 'utf8').trim().split('\n').slice(1).map(l => l.split('\t')).filter(r => r[6] === 'B'), cards = rows.filter(r => r[4] === 'the'), told = rows.filter(r => r[4] === 'giang'); assert.deepEqual([rows.length, cards.length], [99, 98]);
  assert.deepEqual(Object.keys(now).filter(zh => !was[zh]).sort(), cards.map(r => r[1].replace(/\d$/, '')).sort()); for (const r of cards) assert.equal(now[r[1].replace(/\d$/, '')][0], r[5], r[1]);
  assert.deepEqual(told.map(r => [r[1], r[5]]), [['会2', 'hsk3-48']]); assert.equal(now['会'][0], 'bai-3'); assert.ok(live.LESSONS.find(l => l.id === 'hsk3-48').review.some(x => x.zh === '会'));
});
test('học hết 86 bài của bản 252de53 rồi mở bản có đợt 4B: tiến độ, lịch ôn, phiên dở ở bài cũ và bài 4A còn nguyên, bài gợi ý là hsk3-41', () => {
  const day = '2026-12-31', before = live.LESSONS.filter(l => !/^hsk3-4[1-9]$/.test(l.id)), st = store(live); assert.equal(before.length, 86);
  st.update(s => { for (const l of [...live.INTRO, ...before]) { s.done[l.id] = day; for (const w of l.words || []) s.cards[w.zh] = { level: 3, due: '2027-01-01' }; s.last = l.id; } s.notes['会'] = 'ghi chú'; s.fav = ['会', '只']; });
  for (const id of ['bai-3', 'hsk3-38']) { const r = live.run.create(id + '/the', live.runCv(id + '/the'), live.LESSONS.find(x => x.id === id).words.map(w => w.zh)); r.i = 2; assert.ok(st.runs.save(r)); } st.runs.flush?.();
  const was = copy(st.m), T = store(live, copy(st.m)); same(T.state, st.state); T.update(() => {}); for (const k of Object.keys(was)) assert.equal(T.m[k], was[k], k); for (const id of ['bai-3', 'hsk3-38']) assert.equal(T.runs.load(id + '/the').i, 2, id);
  assert.equal(live.nextLesson([...live.INTRO, ...live.LESSONS], T.state).id, 'hsk3-41'); const p = live.progress(T.state, day); assert.deepEqual([p.total.done, p.total.all], [90, 99]); assert.equal(live.dueIds(T.state, '2027-01-02').length, 997, 'từ chưa học thì chưa vào lịch ôn');
});
test('học hết 76 bài của bản trước đợt 4A rồi mở bản mới: tiến độ, lịch ôn, ghi chú, phiên dở còn nguyên, bài gợi ý là hsk3-31', () => {
  const day = '2026-12-30', before = live.LESSONS.filter(l => !/^hsk3-(3[1-9]|4[0-9])$/.test(l.id)), st = store(live); assert.equal(before.length, 76);
  st.update(s => { for (const l of [...live.INTRO, ...before]) { s.done[l.id] = day; s.tests[l.id] = { right: 9, wrong: 1, skip: 0, total: 10, day, passed: true }; for (const w of l.words || []) s.cards[w.zh] = { level: 3, due: '2027-01-01' }; s.last = l.id; } s.notes['得'] = 'ghi chú'; s.fav = ['站', '地']; });
  const l = live.LESSONS.find(x => x.id === 'hsk2-17'), run = live.run.create('hsk2-17/the', live.runCv('hsk2-17/the'), l.words.map(w => w.zh)); run.i = 2; assert.ok(st.runs.save(run)); st.runs.flush?.();
  const was = copy(st.m), T = store(live, copy(st.m)); same(T.state, st.state); T.update(() => {}); for (const k of Object.keys(was)) assert.equal(T.m[k], was[k], k); assert.equal(T.runs.load('hsk2-17/the').i, 2);
  assert.equal(live.nextLesson([...live.INTRO, ...live.LESSONS], T.state).id, 'hsk3-31'); const p = live.progress(T.state, day); assert.deepEqual([p.total.done, p.total.all], [80, 99]); assert.ok(!live.dueIds(T.state, '2027-01-02').some(zh => live.LESSONS.some(l => /^hsk3-(3[1-9]|4[0-9])$/.test(l.id) && l.words.some(w => w.zh === zh))), 'từ chưa học thì chưa vào lịch ôn');
});
test('21 bài có từ chuyển đi: phiên dở, lịch ôn, ghi chú của bản cũ qua sao lưu, nhập thay, nhập gộp hai lần và hoàn tác đều còn nguyên', () => {
  const day = '2026-12-26', homes = [...new Set(MOVES3.filter(m => m.kind === 'chuyen').map(m => m.from))], up = [...new Set(MOVES3.filter(m => m.kind === 'chuyen').map(m => m.zh))]; assert.equal(homes.length, 21);
  const a = store(before3); a.update(s => { for (const l of before3.LESSONS) { if (!homes.includes(l.id) || homes.indexOf(l.id) % 2) { s.done[l.id] = day; s.tests[l.id] = { right: 9, wrong: 1, skip: 0, total: 10, day, passed: true }; } l.words.forEach((w, i) => { s.cards[w.zh] = { level: i % 5, due: `2026-12-${20 + i % 9}` }; }); } for (const zh of up) s.notes[zh] = 'ghi chú ' + zh; s.fav = up.slice(0, 9); });
  // Mỗi bài một phiên thẻ và một phiên nghe chép đang ở câu 3, có câu trả lời và chữ đang gõ.
  for (const id of homes) { const l = before3.LESSONS.find(x => x.id === id), the = before3.run.create(id + '/the', before3.runCv(id + '/the'), l.words.map(w => w.zh)); the.i = 2; the.ans[0] = { ok: true }; the.ans[1] = { ok: false }; assert.ok(a.runs.save(the)); const k = id + '/chep/han', c = before3.run.create(k, before3.runCv(k, 'han'), copy(before3.makeDictation(l, 'han').map(before3.packQuestion)), { pad: { typed: '我们', tray: [], picks: [], hint: 0, tried: false } }); c.i = 2; assert.ok(a.runs.save(c)); }
  a.runs.flush?.(); const text = JSON.stringify(a.pack()), was = copy(a.state), runs = Object.fromEntries(Object.entries(a.m).filter(([k]) => k.startsWith(RUN))); assert.equal(Object.keys(runs).length, 42);
  const intact = (st, name) => { for (const f of ['cards', 'done', 'tests', 'notes', 'fav']) same(st.state[f], was[f], `${name}: ${f}`); for (const k in runs) same(JSON.parse(st.m[k]), JSON.parse(runs[k]), `${name}: ${k}`); same(live.dueIds(st.state, '2026-12-27').sort(), before3.dueIds(was, '2026-12-27').sort(), name); };
  const open = store(live, copy(a.m)); intact(open, 'mở thẳng'); for (const id of homes) for (const k of ['/the', '/chep/han']) assert.equal(open.runs.load(id + k)?.i, 2, id + k);
  const thay = store(live); thay.update(s => { s.notes['你'] = 'của máy này'; }); const data = thay.check(text).data; assert.ok(thay.restore(copy(data), 'thay').ok); intact(thay, 'nhập thay'); assert.ok(thay.undo().ok); same(thay.state.notes, { 你: 'của máy này' });
  const gop = store(live); for (let n = 1; n <= 2; n++) { assert.ok(gop.restore(gop.check(text).data, 'gop').ok); intact(gop, `nhập gộp lần ${n}`); }
});
test('mã bài sinh theo thứ tự: thêm bài ở cuối cấp thì mã cũ giữ nguyên, chèn vào giữa thì mọi mã phía sau bị lệch', () => {
  const ids = require('./fixtures/lesson-ids.json'); assert.deepEqual(copy([...live.INTRO, ...live.LESSONS].filter(l => ids[l.id]).map(l => [l.id, l.title])), Object.entries(ids), '63 mã bài cũ phải còn nguyên, đúng bài'); assert.equal(Object.keys(ids).length, 63);
  const one = () => ({ title: 'Bài thử', scene: '', words: [], lines: [], grammar: [] }), T = world(T => T.addLevel('hsk1', [], [one(), one()])); // xuất phát từ bản 63 bài
  assert.deepEqual(T.LESSONS.slice(-2).map(l => l.id).join(), 'bai-13,bai-14');
  // Cùng một đoạn mã, nhưng bài thử đứng trước hai bài thật: bài thật bị đổi mã. Đây là lý do cấm chèn vào giữa.
  const at = world(T => T.addLevel('hsk1', [], [one(), { ...one(), title: 'Bài thật' }])); assert.equal(at.LESSONS.at(-1).id, 'bai-14');
});

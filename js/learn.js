/* Nhật ký học và mọi con số suy ra từ nó: lịch ôn, trạng thái bài và từ, lỗi sai, thống kê, gợi ý, kế hoạch trong ngày.
 * Chỉ tính từ việc người học đã làm thật. Thiếu dữ liệu thì trả về null để giao diện nói “chưa đủ dữ liệu”. */
{
  const TT = (globalThis.TT = globalThis.TT || {});
  const PATH = () => [...TT.INTRO, ...TT.LESSONS], levelOf = l => l.level || 'lam-quen';
  let ids, home; // từ → bài dạy từ đó
  const WORD = () => (home ||= Object.fromEntries(TT.LESSONS.flatMap(l => l.words.map(w => [w.zh, l]))));
  TT.lessonOf = zh => WORD()[zh];

  /* ---------- Lịch ôn ---------- */
  TT.GAPS = [1, 2, 4, 8, 16, 35, 90]; // số ngày chờ của mức 1 → 7
  TT.HARD = 3; // quên từ ba lần trở lên là từ hay quên
  const GAPS = TT.GAPS;
  // Mức 0: có trong bài đã kiểm tra nhưng chưa được hỏi, mai hỏi thử. Lần đầu trả lời đúng khi kiểm tra thì vào mức 2, tự nhận là nhớ (thẻ) hoặc sai thì mức 1.
  // Trả lời đúng trước hạn thì không nhảy mức. miss đếm số lần quên; từ hay quên thì chờ bằng nửa thời gian.
  TT.grade = (card, ok, day, self = false) => {
    if (ok && card?.level && card.due > day) return card;
    const old = card?.level || 0, level = !ok ? 1 : old ? Math.min(old + 1, GAPS.length) : self ? 1 : 2, miss = (card?.miss || 0) + (ok || !old ? 0 : 1);
    const gap = ok && miss >= TT.HARD ? Math.max(1, Math.ceil(GAPS[level - 1] / 2)) : GAPS[level - 1];
    return { level, due: TT.addDays(day, gap), ...(miss && { miss }) };
  };
  TT.unasked = day => ({ level: 0, due: TT.addDays(day, 1) });
  // Từ đến hạn: quá hạn lâu nhất ra trước, cùng ngày thì từ nhớ kém ra trước.
  TT.dueIds = (state, day) => {
    ids ||= new Set(Object.keys(WORD())); const c = state.cards;
    return Object.keys(c).filter(id => ids.has(id) && c[id].due <= day).sort((a, b) => (c[a].due < c[b].due ? -1 : c[a].due > c[b].due ? 1 : c[a].level - c[b].level || (c[b].miss || 0) - (c[a].miss || 0)));
  };

  /* ---------- Trạng thái của từng từ ---------- */
  TT.WORD_STATES = { moi: 'Chưa tiếp xúc', xem: 'Đã xem', hoc: 'Đang học', dung: 'Đã trả lời đúng', sai: 'Đã trả lời sai', qua: 'Đã bỏ qua', nham: 'Thường xuyên nhầm', nho: 'Đã ghi nhớ', lau: 'Ghi nhớ lâu dài' };
  const sum = (w, i) => ['n', 'c', 'g', 'v', 't'].reduce((x, k) => x + (w[k]?.[i] || 0), 0);
  TT.wordState = (zh, state) => {
    const c = state.cards[zh], w = state.words[zh], right = w ? sum(w, 0) : 0, wrong = w ? sum(w, 1) : 0, misses = Math.max(wrong, c?.miss || 0);
    if (misses >= TT.HARD && (w?.run || 0) < 3 && !(c?.level >= 4)) return 'nham';
    if (w?.last === 's') return 'sai';
    if (c?.level >= 6) return 'lau'; // đã nhớ qua lần chờ 16 ngày
    if (c?.level >= 4) return 'nho'; // đã nhớ qua lần chờ 4 ngày
    if (right) return wrong || !(sum({ ...w, t: undefined }, 0)) ? 'hoc' : 'dung';
    if (w?.q) return 'qua';
    if (c?.level) return 'hoc'; // thẻ từ bản cũ, không rõ đã trả lời thế nào
    return c || state.seen[WORD()[zh]?.id]?.includes('tu') ? 'xem' : 'moi'; // c mà mức 0: đã học bài, chưa hỏi tới
  };
  // Từng khả năng của một từ. Dưới 2 lần trả lời thì chưa kết luận.
  TT.ABILITY = { c: 'Nhớ mặt chữ', n: 'Hiểu nghĩa', g: 'Nghe ra', v: 'Viết được' };
  TT.ability = (zh, state) => Object.entries(TT.ABILITY).map(([k, name]) => { const [r, w] = state.words[zh]?.[k] || [0, 0], n = r + w; return { k, name, n, r, level: n < 2 ? null : r / n >= 0.8 ? 'tot' : r / n >= 0.5 ? 'tam' : 'yeu' }; });

  /* ---------- Trạng thái bài học ---------- */
  TT.STATUS = { moi: 'Chưa học', xem: 'Đã xem', dang: 'Đang học', 'noi-dung': 'Đã hoàn thành nội dung', 'chua-dat': 'Chưa đạt kiểm tra', dat: 'Đã đạt kiểm tra', cu: 'Đã xong', on: 'Cần ôn tập' };
  // Bài đã học thật: có dấu bắt đầu, hoặc (dữ liệu bản cũ) đã luyện một kỹ năng, đã nói, đã làm bài tập.
  TT.begun = (l, state) => !!(state.begun[l.id] || state.skills[l.id]?.length || Object.entries(state.speak[l.id] || {}).some(([k, v]) => k !== 'cv' && v.some(f => /[ntg]/.test(f || ''))) || Object.keys(state.tests).some(k => k === l.id || k.startsWith(l.id + '/')));
  TT.status = (l, state, day) => {
    const test = state.tests[l.id], seen = state.seen[l.id] || [], done = state.skills[l.id] || [];
    if (state.done[l.id]) return l.words?.some(w => state.cards[w.zh]?.due <= day) ? 'on' : test?.passed ? 'dat' : 'cu'; // cu: xong từ trước khi có cách chấm mới
    if (test) return 'chua-dat';
    if (l.words && ['tu', 'hoi-thoai', 'ngu-phap'].every(p => seen.includes(p)) && ['nghe', 'noi', 'doc', 'viet'].every(k => done.includes(k))) return 'noi-dung';
    return TT.begun(l, state) ? 'dang' : seen.length ? 'xem' : 'moi';
  };
  // Chỉ còn thiếu câu nghe vì máy không phát được tiếng, các câu đã làm thì đạt: cho đi tiếp, phần nghe làm sau.
  TT.waiting = t => !!t && !t.passed && t.skip > 0 && t.right + t.wrong + t.skip === t.total && TT.score({ ...t, total: t.right + t.wrong }).passed;
  // Bài đang học: chỗ có học thật gần nhất của một bài chưa đạt. Chỉ mở ra xem thì không tính.
  TT.current = state => {
    const [id] = String(state.place || '').split('/'), l = PATH().find(x => x.id === id);
    return l && !state.done[id] && TT.begun(l, state) && !TT.waiting(state.late[id] || state.tests[id]) ? l : null;
  };
  // Mọi bộ đếm trên trang lấy từ đây nên không thể lệch nhau.
  TT.progress = (state, day) => {
    const all = PATH(), st = Object.fromEntries(all.map(l => [l.id, TT.status(l, state, day)])), n = (ls, f) => ls.filter(f).length;
    const part = ls => ({ all: ls.length, done: n(ls, l => state.done[l.id]) });
    return {
      total: part(all), levels: TT.LEVELS.map(v => ({ id: v.id, name: v.name, ...part(all.filter(l => levelOf(l) === v.id)) })), now: TT.current(state), status: st,
      passed: n(all, l => state.tests[l.id]?.passed), failed: n(all, l => st[l.id] === 'chua-dat'), review: n(all, l => st[l.id] === 'on'), content: n(all, l => st[l.id] === 'noi-dung'),
    };
  };

  /* ---------- Ghi nhật ký ---------- */
  // Kỹ năng và khả năng mà mỗi loại câu hỏi đo được.
  const SKILL = { meaning: 'doc', reverse: 'doc', read: 'doc', listen: 'nghe', tone: 'nghe', sound: 'nghe', hear: 'nghe', np: 'np', order: 'viet', type: 'viet', han: 'nghe', py: 'nghe', fill: 'nghe', xep: 'nghe', thanh: 'nghe' };
  const ABILITY = { meaning: 'n', reverse: 'c', listen: 'g', tone: 'g', sound: 'g', han: 'v', py: 'g', thanh: 'g' };
  TT.skillOf = (q, fall) => SKILL[q.kind] || (q.syl ? 'nghe' : fall || 'np');
  const today = (state, day) => (state.days[day] ||= { s: 0, k: {} });
  const add = (o, k, i, n = 1) => { const p = (o[k] ||= [0, 0]); p[i] += n; return p; };
  TT.begin = (state, id, hash, day) => { state.begun[id] ||= day; if (hash) state.place = hash; today(state, day); };
  TT.addTime = (state, day, s) => { today(state, day).s += s; };
  // Số việc đã làm trong ngày theo từng loại: [số câu, số câu đúng]. Nói và thẻ là tự làm, tự chấm nên không có số đúng.
  TT.count = (state, day, k, ok) => { const p = add(today(state, day).k, k, 0); if (ok) p[1]++; };

  const FIX = 3; // đúng liên tiếp chừng này lần thì coi như đã khắc phục
  TT.FIX = FIX;
  TT.wrongId = q => `${q.kind}/${q.word ? (q.word.zh || q.word) : TT.hash((q.q || '') + (q.zh || '') + (q.syl || ''))}`;
  /* Một câu trả lời. e: { q, ok, p, skip, self, day, lesson, skill, plan, srs }
   *   q     câu hỏi đang mở (q.word là từ thật, chưa gói)
   *   ok    đúng hay sai; skip là bỏ qua; self là tự chấm bằng thẻ
   *   srs   'co' ghi vào lịch ôn, 'sai' chỉ ghi khi sai, bỏ trống thì không đụng tới lịch */
  TT.answer = (state, e) => {
    const { q, ok, day } = e, w = q.word, skill = e.self ? 'the' : TT.skillOf(q, e.skill), ab = e.self ? 't' : ABILITY[q.kind];
    const d = today(state, day);
    if (w && (ab || e.skip)) {
      const x = (state.words[w.zh] ||= { a: day, l: day, q: 0, run: 0, last: 'q' }); x.l = day > x.l ? day : x.l;
      if (e.skip) { x.q++; if (x.last !== 's') x.last = 'q'; }
      else { add(x, ab, ok ? 0 : 1); x.run = ok ? x.run + 1 : 0; x.last = ok ? 'd' : 's'; }
    }
    if (e.skip) return;
    const p = add(d.k, skill, 0); if (ok && !e.self) p[1]++;
    if (e.plan) { const r = add(d.k, e.plan, 0); if (ok) r[1]++; }
    if (w && (e.srs === 'co' || (e.srs === 'sai' && !ok))) state.cards[w.zh] = TT.grade(state.cards[w.zh], ok, day, e.self);
    if (e.self) return;
    const id = TT.wrongId(q), old = state.wrong[id];
    if (ok) {
      if (!old) return;
      old.ok++; old.run++; old.rev = day; if (old.run >= FIX) old.fixed ||= day;
    } else {
      const pick = q.options?.[e.p], right = q.options?.find(o => o.ok);
      const { fixed, ...keep } = old || {};
      state.wrong[id] = { ok: 0, first: day, ...keep, q: TT.packQuestion(q), mine: e.typed ?? pick?.label ?? '', right: right?.label ?? q.zh ?? '', lesson: e.lesson || (w && TT.lessonOf(w.zh)?.id) || keep.lesson || '', skill, last: day, n: (old?.n || 0) + 1, run: 0, ...(old && { rev: day }) };
      if (pick?.word && w && pick.word.zh !== w.zh) { const k = `${w.zh}|${pick.word.zh}`; state.mix[k] = (state.mix[k] || 0) + 1; }
    }
  };
  // Tự viết theo nét một chữ đơn, sai dưới ba nét thì tính là viết được.
  TT.wrote = (state, zh, ok, day) => { if (!WORD()[zh]) return; const x = (state.words[zh] ||= { a: day, l: day, q: 0, run: 0, last: 'q' }); x.l = day; today(state, day); add(x, 'v', ok ? 0 : 1); };
  TT.packQuestion = q => { const { again, stage, ...x } = q; return q.options ? TT.packQuiz(x) : { ...x, ...(x.word && { word: x.word.zh || x.word }) }; };
  // Kết quả một bài: giữ riêng lần tốt nhất, lần gần nhất và lịch sử. Cùng một lượt làm (id) mà làm nốt câu bỏ qua thì sửa dòng cũ, không thêm dòng mới.
  TT.result = (state, key, t, id, day) => {
    const r = { right: t.right, wrong: t.wrong, skip: t.skip, total: t.total, day, passed: t.passed }, same = state.hist.findIndex(h => h.id === id && h.k === key), old = state.late[key];
    if (same < 0) state.hist.push({ id, k: key, ...r }); else state.hist[same] = { id, k: key, ...r };
    state.late[key] = { ...r, n: (old?.n || (state.tests[key] ? 1 : 0)) + (same < 0 ? 1 : 0) || 1 };
    if (TT.better(state.tests[key], r)) state.tests[key] = r;
  };

  /* ---------- Lỗi sai ---------- */
  TT.mistakes = (state, { fixed = false, level = '', lesson = '', skill = '', sort = 'moi' } = {}) => {
    const lv = Object.fromEntries(PATH().map(l => [l.id, levelOf(l)]));
    return Object.entries(state.wrong).map(([id, w]) => ({ id, ...w, level: lv[w.lesson] || '' }))
      .filter(w => !!w.fixed === fixed && (!level || w.level === level) && (!lesson || w.lesson === lesson) && (!skill || w.skill === skill))
      .sort((a, b) => (sort === 'nhieu' ? b.n - a.n : 0) || (a.last > b.last ? -1 : a.last < b.last ? 1 : b.n - a.n));
  };

  /* ---------- Thống kê ---------- */
  const studied = state => Object.keys(state.days).sort();
  TT.streak = (state, day) => {
    const ds = studied(state).filter(d => d <= day), set = new Set(ds); let now = 0, best = 0, run = 0, prev = '';
    for (const d of ds) { run = prev && TT.addDays(prev, 1) === d ? run + 1 : 1; best = Math.max(best, run); prev = d; }
    // Hôm nay chưa học thì chuỗi vẫn còn cho tới hết ngày.
    for (let d = set.has(day) ? day : TT.addDays(day, -1); set.has(d); d = TT.addDays(d, -1)) now++;
    return { now, best, days: ds.length };
  };
  const GRADED = ['nghe', 'doc', 'viet', 'np'];
  const tally = (state, ds, keys = GRADED) => ds.reduce(([n, r], d) => { for (const k of keys) { const p = state.days[d]?.k[k]; if (p) { n += p[0]; r += p[1]; } } return [n, r]; }, [0, 0]);
  TT.range = (day, n) => Array.from({ length: n }, (_, i) => TT.addDays(day, i - n + 1));
  TT.ENOUGH = 20; // số câu ít nhất để nói về mức nắm vững của một kỹ năng
  TT.skillStats = (state, days) => {
    const ds = days || studied(state);
    return [['nghe', 'Nghe'], ['noi', 'Nói'], ['doc', 'Đọc'], ['viet', 'Viết']].map(([k, name]) => { const [n, r] = tally(state, ds, [k]); return { k, name, n, right: k === 'noi' ? null : r, rate: k === 'noi' || n < TT.ENOUGH ? null : r / n }; });
  };
  TT.stats = (state, day) => {
    const s = TT.streak(state, day), ds = studied(state).filter(d => d <= day), [n, r] = tally(state, ds), words = Object.keys(WORD()), by = {};
    for (const zh of words) { const k = TT.wordState(zh, state); by[k] = (by[k] || 0) + 1; }
    const known = zh => ['nho', 'lau'].includes(TT.wordState(zh, state));
    return {
      ...s, seconds: ds.reduce((x, d) => x + state.days[d].s, 0), answered: n, right: r, rate: n ? r / n : null,
      touched: words.length - (by.moi || 0), known: (by.nho || 0) + (by.lau || 0), learning: ['hoc', 'dung', 'sai', 'nham', 'qua'].reduce((x, k) => x + (by[k] || 0), 0), due: TT.dueIds(state, day).length, by, total: words.length,
      levels: TT.LEVELS.slice(1).map(v => { const ws = words.filter(zh => WORD()[zh].level === v.id); return { id: v.id, name: v.name, all: ws.length, known: ws.filter(known).length, met: ws.filter(zh => state.words[zh] || state.cards[zh]?.level).length }; }),
    };
  };
  TT.daily = (state, days) => days.map(d => { const [n, r] = tally(state, [d]); return { day: d, min: Math.round((state.days[d]?.s || 0) / 60), n, r, on: !!state.days[d] }; });
  // Số từ đã có câu trả lời đầu tiên, cộng dồn theo ngày. Từ học ở bản cũ không có ngày thì tính vào điểm đầu.
  TT.growth = (state, days) => {
    const first = Object.entries(state.words).filter(([zh, w]) => WORD()[zh] && sum(w, 0) + sum(w, 1)).map(([, w]) => w.a), old = Object.keys(state.cards).filter(zh => WORD()[zh] && state.cards[zh].level && !state.words[zh]).length;
    return days.map(d => ({ day: d, n: old + first.filter(a => a <= d).length }));
  };

  /* ---------- Gợi ý ---------- */
  // Mỗi gợi ý kèm con số đã dùng để đưa ra nó.
  TT.advice = (state, day) => {
    const out = [], due = TT.dueIds(state, day).length, l = id => PATH().find(x => x.id === id), name = x => (x.no ? `bài ${x.no}, ${TT.LEVELS.find(v => v.id === x.level).name}: ${x.title}` : `bài “${x.title}”`);
    if (due) out.push({ text: `Bạn có ${due} từ đến hạn ôn.`, act: 'Ôn từ', at: 'on-tap' });
    const pairs = {}; for (const [k, n] of Object.entries(state.mix)) { const key = k.split('|').sort().join('|'); pairs[key] = (pairs[key] || 0) + n; }
    const [mix] = Object.entries(pairs).filter(([k, n]) => n >= 2 && k.split('|').every(z => WORD()[z])).sort((a, b) => b[1] - a[1]);
    if (mix) { const [a, b] = mix[0].split('|'); out.push({ text: `Bạn đã nhầm ${a} và ${b} ${mix[1]} lần.`, act: `Xem ${a}`, at: `tu-vung/${encodeURIComponent(a)}`, zh: [a, b] }); }
    const fail = Object.keys(state.late).map(k => [l(k), state.late[k]]).filter(([x, t]) => x && !state.done[x.id] && !t.passed && !t.skip).sort((a, b) => (a[1].day > b[1].day ? -1 : 1))[0];
    if (fail) { const n = PATH()[PATH().indexOf(fail[0]) + 1]; out.push({ text: `Lần kiểm tra gần nhất của ${name(fail[0])} đúng ${fail[1].right} trên ${fail[1].total} câu. Nên ôn lại${n ? ' trước khi sang bài sau' : ''}.`, act: 'Mở bài này', at: fail[0].id }); }
    const ear = Object.entries(state.late).filter(([k, t]) => t.skip && l(k.split('/')[0]))[0];
    if (ear) out.push({ text: `Bạn còn ${ear[1].skip} câu nghe chưa làm ở ${name(l(ear[0].split('/')[0]))}.`, act: 'Làm nốt', at: ear[0].includes('/') || !l(ear[0]).no ? ear[0] : ear[0] + '/kiem-tra' });
    const week = TT.skillStats(state, TT.range(day, 7)).filter(x => x.rate !== null).sort((a, b) => a.rate - b.rate);
    if (week.length > 1 && week[0].rate < week.at(-1).rate - 0.05) out.push({ text: `Tuần này kỹ năng ${week[0].name.toLowerCase()} đúng ${TT.percent(week[0].rate)}, thấp nhất trong ${week.length} kỹ năng đủ dữ liệu.`, act: `Luyện ${week[0].name.toLowerCase()}`, at: `${TT.practice(state).id}/${week[0].k}` });
    const bad = TT.mistakes(state).length;
    if (bad >= 5) out.push({ text: `Sổ lỗi sai còn ${bad} câu chưa khắc phục.`, act: 'Luyện lỗi sai', at: 'loi-sai' });
    return out;
  };
  // Bài để luyện kỹ năng: bài đang học, bài vừa kiểm tra, rồi mới tới bài đầu của cấp đã xếp.
  TT.practice = state => { const now = TT.current(state); return (now?.words && now) || TT.LESSONS.find(l => l.id === state.last) || TT.LESSONS.find(l => l.level === state.start) || TT.LESSONS[0]; };

  /* ---------- Hôm nay học gì ---------- */
  // Phút cho mỗi việc, theo thời gian người học chọn. Việc không có gì để làm (không có từ đến hạn…) thì nhường phút cho việc khác.
  const SHARE = { 5: { on: 3, moi: 2 }, 10: { on: 3, moi: 4, nghe: 3 }, 15: { on: 3, moi: 4, nghe: 3, doc: 2, noi: 2, thi: 1 }, 30: { on: 6, loi: 3, moi: 6, nghe: 5, doc: 4, noi: 4, viet: 2 }, 60: { on: 10, loi: 6, moi: 10, nghe: 10, doc: 8, noi: 8, viet: 8 } };
  TT.PLAN = { on: 'Ôn từ cũ', loi: 'Luyện lỗi sai', moi: 'Học từ mới', np: 'Ngữ pháp', nghe: 'Luyện nghe', doc: 'Luyện đọc', noi: 'Luyện nói', viet: 'Luyện viết', thi: 'Kiểm tra nhanh' };
  const PACE = { on: 5, loi: 3, moi: 3, np: 2, nghe: 1.5, doc: 1.5, noi: 2, viet: 1.5, thi: 5 }; // số câu hoặc từ mỗi phút, ước lượng để chia phần
  const UNIT = { on: 'từ', moi: 'thẻ', noi: 'câu' };
  TT.makePlan = (state, min, day) => {
    const share = { ...SHARE[min] }, due = TT.dueIds(state, day).length, bad = TT.mistakes(state).length, path = PATH(), next = TT.current(state) || TT.nextLesson(path, state), prac = next?.words ? next : TT.practice(state);
    const items = [], give = (k, to) => { if (share[k]) { share[to] = (share[to] || 0) + share[k]; delete share[k]; } };
    if (!due) give('on', next ? 'moi' : 'nghe');
    if (!bad) give('loi', 'nghe' in share ? 'nghe' : 'moi');
    if (!next) give('moi', 'nghe'); // hết bài mới
    const weak = TT.skillStats(state, TT.range(day, 14)).filter(x => x.rate !== null && share[x.k]).sort((a, b) => a.rate - b.rate)[0];
    if (weak && weak.rate < 0.8) { const rich = Object.keys(share).filter(k => ['nghe', 'doc', 'noi', 'viet'].includes(k) && k !== weak.k && share[k] > 1).sort((a, b) => share[b] - share[a])[0]; if (rich) { share[rich]--; share[weak.k]++; } }
    if (next && !next.words) { // bài làm quen: gộp hết phần luyện vào chính bài đó
      let rest = 0; for (const k of ['moi', 'nghe', 'doc', 'noi', 'viet', 'thi']) { rest += share[k] || 0; delete share[k]; }
      share.bai = rest;
    }
    const had = k => state.days[day]?.k[k]?.[0] || 0, seen = next?.words && TT.begun(next, state) && next.words.every(w => state.words[w.zh] || state.cards[w.zh]);
    for (const k of ['on', 'loi', 'bai', 'moi', 'nghe', 'doc', 'noi', 'viet', 'thi']) {
      const m = share[k]; if (!m) continue;
      if (k === 'on') items.push({ k, min: m, n: Math.min(due, Math.round(m * PACE.on)), at: 'on-tap/trac-nghiem', had: had('on') });
      else if (k === 'loi') items.push({ k, min: m, n: Math.min(bad, Math.round(m * PACE.loi)), at: 'loi-sai/luyen', had: had('loi') });
      else if (k === 'bai') items.push({ k: 'moi', min: m, n: Math.min(next.quiz.length, Math.max(3, m)), at: next.id, had: had('nghe') + had('np'), t: next.title });
      else if (k === 'moi') items.push(seen ? { k: 'np', min: m, n: Math.min(3, next.grammar.length), at: `${next.id}/ngu-phap`, had: had('np'), t: next.title } : { k, min: m, n: Math.min(next.words.length, Math.round(m * PACE.moi)), at: `${next.id}/the`, had: had('the'), t: next.title });
      else if (k === 'thi') items.push({ k, min: m, n: Math.round(m * PACE.thi), at: due > 10 ? 'on-tap/trac-nghiem' : `${prac.id}/${seen ? 'kiem-tra' : 'ngu-phap'}`, had: tally(state, [day])[0], t: prac.title });
      else items.push({ k, min: m, n: k === 'noi' ? Math.min(prac.dialog.lines.length, m * PACE.noi) : Math.max(2, Math.round(m * PACE[k])), at: `${prac.id}/${k === 'nghe' && m >= 5 ? 'chep' : k}`, had: had(k), t: prac.title });
    }
    return { day, min, items };
  };
  // Việc nào xong thì biết từ nhật ký trong ngày, không phải do bấm đánh dấu.
  TT.planView = (state, day) => {
    const p = state.plan; if (!p || p.day !== day) return null;
    const k = state.days[day]?.k || {}, now = i => { const x = n => k[n]?.[0] || 0; return i.k === 'thi' ? tally(state, [day])[0] : i.k === 'moi' ? (/^lq|^lam/.test(i.at) || !i.at.includes('/') ? x('nghe') + x('np') : x('the')) : x(i.k); };
    const items = p.items.map(i => { const did = Math.max(0, Math.min(i.n, now(i) - i.had)); return { ...i, name: TT.PLAN[i.k], did, unit: UNIT[i.k] || 'câu', done: did >= i.n }; }), on = items.filter(i => !i.off);
    return { min: p.min, items, left: on.filter(i => !i.done).reduce((x, i) => x + i.min, 0), done: on.length > 0 && on.every(i => i.done) };
  };

  /* ---------- Tìm từ ---------- */
  const flat = t => t.toLowerCase().replace(/đ/g, 'd').normalize('NFD').replace(/u\u0308/g, 'v').replace(/[\u0300-\u036f]/g, '');
  // nǐ hǎo, ni3 hao3, ni hao đều đưa về một dạng: chữ không dấu và dãy thanh (0 là không ghi, 5 là thanh nhẹ).
  const MARK = { '\u0304': 1, '\u0301': 2, '\u030c': 3, '\u0300': 4 };
  const V = '(?:iang|iong|uang|ueng|iao|ian|ing|uai|uan|ang|eng|ong|ai|ei|ao|ou|an|en|er|ia|ie|iu|in|ua|uo|ui|un|ve|van|vn|ue|a|o|e|i|u|v)', SYL = new RegExp(`^(?:(?:zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw])?${V}r?|ng|m|n)$`);
  // Tách một cụm pinyin liền thành từng tiếng; dấu ’ và khoảng trắng là chỗ ngắt chắc chắn.
  const syllables = x => { if (!x) return []; const go = (at, memo = {}) => { if (at === x.length) return []; if (at in memo) return memo[at]; for (let n = Math.min(6, x.length - at); n > 0; n--) if (SYL.test(x.slice(at, at + n))) { const next = x[at + n]; if (next && /[aeiouv]/.test(next) && n > 1 && SYL.test(x.slice(at, at + n - 1)) && go(at + n - 1, memo)) continue; const rest = go(at + n, memo); if (rest) return (memo[at] = [n, ...rest]); } return (memo[at] = null); }; return go(0); };
  TT.readPinyin = text => {
    const out = [];
    for (const part of text.toLowerCase().normalize('NFC').split(/[\s'’\-·.,!?;:，。！？、…“”]+/).filter(Boolean)) {
      const nfd = part.normalize('NFD').replace(/u\u0308/g, 'v').replace(/u:/g, 'v').replace(/([\u0300-\u030c])\u0308/g, '$1');
      let base = ''; const tone = {};
      for (const c of nfd) { if (MARK[c]) tone[base.length - 1] = MARK[c]; else if (/[a-z]/.test(c)) base += c; else if (/[0-5]/.test(c) && base) { tone['s' + base.length] = +c || 5; } else return null; }
      // số thanh cũng là chỗ ngắt tiếng
      const cuts = Object.keys(tone).filter(k => k[0] === 's').map(k => +k.slice(1)), pieces = []; let from = 0;
      for (const at of [...new Set([...cuts, base.length])]) { if (at > from) pieces.push([from, base.slice(from, at)]); from = at; }
      for (const [start, x] of pieces) {
        if (x === 'r' && out.length) { out.at(-1).s += 'r'; continue; } // na3r: thanh ghi trước chữ r
        const ns = syllables(x); if (!ns) return null; let at = start;
        for (const n of ns) { let t = 0; for (let i = at; i < at + n; i++) if (tone[i]) t = tone[i]; if (at + n === start + x.length && tone['s' + (start + x.length)]) t = tone['s' + (start + x.length)]; out.push({ s: base.slice(at, at + n), t }); at += n; }
      }
    }
    return out;
  };
  let index;
  TT.searchWords = (query, list = TT.LESSONS.flatMap(l => l.words)) => {
    const q = query.trim(); if (!q) return list;
    index ||= new Map(TT.LESSONS.flatMap(l => l.words).map(w => [w.zh, { vi: ' ' + flat(w.vi), viRaw: ' ' + w.vi.toLowerCase().normalize('NFC'), hv: ' ' + flat(w.hv || ''), hvRaw: ' ' + (w.hv || '').toLowerCase().normalize('NFC'), py: TT.readPinyin(w.py) || [] }]));
    if (/[\u4e00-\u9fff]/.test(q)) { const z = q.replace(/[^\u4e00-\u9fff]/g, ''); return list.filter(w => w.zh.includes(z)).sort((a, b) => (b.zh === z) - (a.zh === z) || a.zh.length - b.zh.length); }
    const low = q.toLowerCase().normalize('NFC'), bare = flat(q), marked = low.normalize('NFD') !== flat(q) || /đ/.test(low), ps = TT.readPinyin(q), toned = ps?.some(x => x.t), digits = /\d/.test(q);
    const score = w => {
      const x = index.get(w.zh); let s = 0;
      if (ps?.length && x.py.length >= ps.length) {
        const same = (a, b) => (a.s === b.s || (a.s.replace(/v/g, 'u') === b.s.replace(/v/g, 'u') && !/v/.test(a.s))) && (!a.t || a.t === b.t || !b.t), all = x.py.map(p => p.s).join(''), qs = ps.map(p => p.s).join('');
        if (ps.every((p, i) => same(p, x.py[i]))) s = x.py.length === ps.length ? 100 : 60;
        else if (!toned && all.replace(/v/g, 'u').startsWith(qs.replace(/v/g, 'u'))) s = 55;
        else if (toned && x.py.some((_, i) => i && ps.every((p, j) => x.py[i + j] && same(p, x.py[i + j])))) s = 40;
      }
      if (digits && ps?.length) return s;
      const hit = (raw, plain, base) => (marked ? (raw.includes(' ' + low) || raw.includes('(' + low) ? base : 0) : plain.includes(' ' + bare) || plain.includes('(' + bare) ? base - 2 : 0);
      const whole = (raw, plain) => (marked ? raw : plain).split(/[,;()]/).some(p => p.trim() === (marked ? low : bare)) ? 40 : 0;
      const vi = hit(x.viRaw, x.vi, 50), hv = hit(x.hvRaw, x.hv, 45);
      return Math.max(s, vi && vi + whole(x.viRaw, x.vi), hv && hv + whole(x.hvRaw, x.hv));
    };
    return list.map(w => [w, score(w)]).filter(x => x[1]).sort((a, b) => b[1] - a[1]).map(x => x[0]);
  };

  /* ---------- Chấm nghe chép ---------- */
  // So từng tiếng (hoặc từng chữ) bằng cách dóng hai dãy, trả về danh sách ô: dung, sai, thieu, thua.
  const align = (a, b, eq, near = () => false) => {
    const n = a.length, m = b.length, d = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: m + 1 }, (_, j) => (i ? (j ? 0 : i) : j)));
    for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) d[i][j] = Math.min(d[i - 1][j - 1] + (eq(a[i - 1], b[j - 1]) ? 0 : near(a[i - 1], b[j - 1]) ? 0.6 : 1.1), d[i - 1][j] + 1, d[i][j - 1] + 1);
    const out = []; let i = n, j = m;
    while (i || j) {
      if (i && j && Math.abs(d[i][j] - d[i - 1][j - 1] - (eq(a[i - 1], b[j - 1]) ? 0 : near(a[i - 1], b[j - 1]) ? 0.6 : 1.1)) < 1e-9) { out.unshift([a[i - 1], b[j - 1]]); i--; j--; }
      else if (i && Math.abs(d[i][j] - d[i - 1][j] - 1) < 1e-9) out.unshift([a[--i], null]);
      else out.unshift([null, b[--j]]);
    }
    return out;
  };
  TT.gradeHan = (text, zh) => {
    const han = t => [...t].filter(c => /[\u4e00-\u9fff]/.test(c)), same = (a, b) => a === b || (/[她它他]/.test(a) && /[她它他]/.test(b)); // nghe không phân biệt được 他, 她, 它
    const cells = align(han(zh), han(text), same).map(([a, b]) => (a && b ? { k: same(a, b) ? 'dung' : 'sai', want: a, got: b } : a ? { k: 'thieu', want: a, got: '' } : { k: 'thua', want: '', got: b }));
    return { cells, ok: cells.length > 0 && cells.every(c => c.k === 'dung') };
  };
  // Thanh đọc nhẹ: gõ 5, 0 hoặc không ghi đều được. need: bắt buộc ghi thanh.
  TT.gradePinyin = (text, py, need = true) => {
    const want = TT.readPinyin(py) || [], got = TT.readPinyin(text);
    if (!got || !got.length) return { cells: [], ok: false, bad: true };
    const snd = (a, b) => a.s === b.s || a.s.replace(/v/g, 'u') === b.s, tone = (a, b) => (a.t || 5) === (b.t || 5);
    const cells = align(want, got, (a, b) => snd(a, b) && tone(a, b), snd).map(([a, b]) => !a ? { k: 'thua', want: '', got: TT.showPinyin(b) } : !b ? { k: 'thieu', want: TT.showPinyin(a), got: '' }
      : { k: snd(a, b) ? (tone(a, b) ? 'dung' : !b.t ? 'chua-thanh' : 'sai-thanh') : tone(a, b) ? 'sai-am' : 'sai', want: TT.showPinyin(a), got: TT.showPinyin(b) });
    return { cells, ok: cells.every(c => c.k === 'dung' || (!need && c.k === 'chua-thanh')) };
  };
  TT.showPinyin = ({ s, t }) => {
    const x = s.replace(/v/g, 'ü'); if (!t || t === 5) return x;
    const at = /a|e/.test(x) ? x.search(/a|e/) : x.includes('ou') ? x.indexOf('o') : Math.max(...['i', 'o', 'u', 'ü'].map(v => x.lastIndexOf(v)));
    return at < 0 ? x : (x.slice(0, at + 1) + ['\u0304', '\u0301', '\u030c', '\u0300'][t - 1] + x.slice(at + 1)).normalize('NFC');
  };
  /* Bộ câu nghe chép của một bài: gõ chữ, gõ pinyin, chọn thanh, điền từ, xếp câu. kinds lọc theo dạng. */
  TT.DICT = { han: 'Nghe rồi gõ chữ Hán', py: 'Nghe rồi gõ pinyin', thanh: 'Nghe rồi chọn thanh', fill: 'Nghe rồi điền từ còn thiếu', xep: 'Nghe rồi xếp câu' };
  TT.makeDictation = (l, kind, { rand = Math.random, count = 6 } = {}) => {
    const sents = [], seen = new Set();
    for (const s of [...l.words.map(w => w.ex), ...l.grammar.flatMap(g => g.ex), ...l.dialog.lines.map(x => x.slice(1)), ...l.skills.hear.map(x => x.slice(1))]) { const k = TT.bare(s[0]); if (!seen.has(k)) { seen.add(k); sents.push(s); } }
    const pick = (f, n) => TT.shuffle(sents.filter(f), rand).slice(0, n), len = s => s[0].split(' ').length, base = ([zh, py, vi]) => ({ zh, py, vi }), ws = TT.shuffle(l.words, rand);
    const whole = w => ({ zh: w.zh, py: w.py, vi: w.vi, word: w });
    const make = {
      han: n => [...ws.slice(0, Math.ceil(n / 2)).map(w => ({ kind: 'han', ...whole(w) })), ...pick(s => len(s) >= 2 && len(s) <= 6, Math.floor(n / 2)).map(s => ({ kind: 'han', ...base(s) }))],
      py: n => [...ws.slice(-Math.ceil(n / 2)).map(w => ({ kind: 'py', ...whole(w) })), ...pick(s => len(s) >= 2 && len(s) <= 5, Math.floor(n / 2)).map(s => ({ kind: 'py', ...base(s) }))],
      thanh: n => { const list = ws.filter(w => { const p = TT.readPinyin(w.py) || []; return [...w.zh].length === p.length && p.length <= 3 && p.some(x => x.t); }).slice(0, n); return list.map(w => ({ kind: 'thanh', ...whole(w) })); },
      fill: n => pick(s => len(s) >= 4 && len(s) <= 12 && l.words.some(w => s[0].split(' ').map(TT.bare).includes(w.zh)), n).map(s => {
        const ts = s[0].split(' ').map(TT.bare), at = TT.shuffle(ts.map((_, i) => i).filter(i => l.words.some(w => w.zh === ts[i])), rand)[0], a = l.words.find(w => w.zh === ts[at]), o = [a];
        for (const w of TT.shuffle([...l.words, ...TT.LESSONS.filter(x => x.level === l.level).flatMap(x => x.words)], rand)) if (o.length < 4 && !o.some(x => x.zh === w.zh || x.py === w.py)) o.push(w);
        return { kind: 'fill', ...base(s), at, options: TT.shuffle(o, rand).map(w => ({ label: w.zh, ok: w === a })) };
      }),
      xep: n => {
        const good = pick(s => len(s) >= 4 && len(s) <= 9 && !/[，。！？：、] /.test(s[0]), n), more = pick(s => len(s) >= 3 && len(s) <= 9 && !good.includes(s), n - good.length); // vài bài đầu ít câu dài
        return [...good, ...more].map(s => { const w = s[0].split(' ').map(TT.bare); let tiles, i = 0; do tiles = TT.shuffle(w, rand); while (TT.checkOrder(tiles, s[0]) && ++i < 20); return { kind: 'xep', ...base(s), tiles }; });
      },
    };
    return kind ? make[kind](count) : TT.shuffle(Object.values(make).flatMap(f => f(2)), rand);
  };
}

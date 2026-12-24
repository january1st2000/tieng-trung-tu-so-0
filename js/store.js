/* Lưu dữ liệu học trên máy người học: tiến độ, phiên làm dở, sao lưu, khôi phục. Không gửi gì ra ngoài.
 * Hai ngăn chính:
 *   tieng-trung-v1  phần có từ bản đầu (lịch ôn, bài đã xong, điểm). Giữ nguyên hình dạng để bản cũ của trang vẫn đọc được.
 *   tieng-trung-v2  phần thêm (lịch sử từng từ, nhật ký ngày, lỗi sai, ghi chú, cài đặt). Bản cũ không biết ngăn này nên không xóa mất.
 * Cách chuyển dữ liệu cũ và lý do không dùng IndexedDB: docs/audit-v2/DATA_MIGRATION.md */
{
  const TT = (globalThis.TT = globalThis.TT || {});
  const KEY = 'tieng-trung-v1', MORE = 'tieng-trung-v2', BACK = 'tieng-trung-truoc-khi-nhap';
  const RUN = 'tieng-trung-phien/'; // mỗi phiên làm bài dở nằm ở một ngăn riêng, để hai tab không ghi đè lên nhau
  TT.KEY = KEY; TT.MORE = MORE;
  TT.VERSION = 2; // phiên bản dữ liệu
  const CAP = { hist: 1500, wrong: 800, note: 1000, words: 3000 };

  /* ---------- Lọc dữ liệu đọc vào ---------- */
  const obj = x => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});
  const days = new Map(), isDay = x => { if (typeof x !== 'string' || x.length !== 10) return false; let ok = days.get(x); if (ok === undefined) days.set(x, (ok = /^\d{4}-\d\d-\d\d$/.test(x) && TT.addDays(x, 0) === x)); return ok; };
  const count = x => Number.isInteger(x) && x >= 0 && x < 1e9;
  const KEYS = /^[^<>"&`\\]{1,120}$/, plain = x => typeof x === 'string' && x.length <= 600 && !/[<>"&`]/.test(x); // chữ sẽ được vẽ ra trang nên không nhận ký tự của HTML
  const each = (raw, fix, key = KEYS) => { const o = {}; for (const [k, v] of Object.entries(obj(raw))) { if (!key.test(k) || k === '__proto__') continue; const x = fix(v, k); if (x !== undefined) o[k] = x; } return o; };
  const texts = v => (Array.isArray(v) ? v.filter(plain) : undefined);
  const day = d => (isDay(d) ? d : undefined);
  const word = x => plain(x) && TT.LESSONS.some(l => l.words.some(w => w.zh === x));
  const wordsOf = v => [...new Set(Array.isArray(v) ? v.filter(word) : [])];
  const pair = v => (Array.isArray(v) && v.length === 2 && v.every(count) ? [v[0], v[1]] : undefined);
  const score = t => (t && isDay(t.day) && ['right', 'wrong', 'skip', 'total'].every(k => count(t[k])) ? { right: t.right, wrong: t.wrong, skip: t.skip, total: t.total, day: t.day, passed: t.passed === true } : undefined);
  const safe = x => (typeof x === 'string' ? plain(x) : Array.isArray(x) ? x.length < 400 && x.every(safe) : x && typeof x === 'object' ? Object.entries(x).every(([k, v]) => KEYS.test(k) && safe(v)) : true);
  const ABIL = ['n', 'c', 'g', 'v', 't']; // nghĩa, mặt chữ, nghe, viết, tự chấm bằng thẻ
  const SKILLS = ['nghe', 'noi', 'doc', 'viet', 'np', 'the'];
  // Câu hỏi trong sổ lỗi sai phải đủ phần để vẽ lại được, nếu không thì bỏ: file sao lưu có thể bị sửa hỏng.
  const text = (q, ...ks) => ks.every(k => typeof q[k] === 'string'), opts = q => Array.isArray(q.options) && q.options.some(o => o?.ok) && q.options.every(o => typeof o?.label === 'string');
  const SHAPE = { np: q => text(q, 'q', 'zh', 'py', 'vi') && opts(q), hear: q => text(q, 'zh', 'py', 'vi') && opts(q), read: q => text(q, 'zh', 'py', 'vi') && opts(q), intro: q => text(q, 'q') && opts(q), fill: q => text(q, 'zh', 'py', 'vi') && opts(q) && Number.isInteger(q.at) };
  for (const k of ['meaning', 'reverse', 'listen', 'tone', 'sound']) SHAPE[k] = q => text(q, 'word') && opts(q);
  for (const k of ['type', 'han', 'py', 'thanh']) SHAPE[k] = q => text(q, 'zh', 'py', 'vi');
  for (const k of ['order', 'xep']) SHAPE[k] = q => text(q, 'zh', 'py', 'vi') && Array.isArray(q.tiles) && q.tiles.every(x => typeof x === 'string');
  const wrongItem = w => {
    if (!w || !safe(w.q) || !Object.hasOwn(SHAPE, String(obj(w.q).kind)) || !SHAPE[w.q.kind](w.q) || !isDay(w.first) || !isDay(w.last) || !count(w.n) || !w.n || !obj(w.q).kind) return undefined;
    return { q: w.q, mine: plain(w.mine) ? w.mine : '', right: plain(w.right) ? w.right : '', lesson: plain(w.lesson) ? w.lesson : '', skill: SKILLS.includes(w.skill) ? w.skill : 'doc', first: w.first, last: w.last, n: w.n, ok: count(w.ok) ? w.ok : 0, run: count(w.run) ? w.run : 0, ...(isDay(w.rev) && { rev: w.rev }), ...(isDay(w.fixed) && { fixed: w.fixed }) };
  };
  const cleanMain = raw => {
    const o = obj(raw), str = k => (plain(o[k]) ? o[k] : '');
    return {
      cards: each(o.cards, c => (c && isDay(c.due) && count(c.level) && c.level <= TT.GAPS.length ? { level: c.level, due: c.due, ...(count(c.miss) && c.miss && { miss: c.miss }) } : undefined)),
      done: each(o.done, day),
      skills: each(o.skills, texts),
      seen: each(o.seen, texts), // các phần đã mở của từng bài
      tests: each(o.tests, score), // kết quả tốt nhất của từng bài kiểm tra, bài luyện
      speak: each(o.speak, v => each(v, texts)), // dấu của từng câu luyện nói, xem TT.said
      last: str('last'), start: str('start'), from: str('from'), place: str('place'), pinyin: o.pinyin !== false,
    };
  };
  const cleanMore = raw => {
    const o = obj(raw), set = obj(o.set), plan = obj(o.plan);
    return {
      begun: each(o.begun, day), // bài đã học thật, và ngày bắt đầu
      late: each(o.late, t => { const x = score(t); return x && { ...x, n: count(t.n) && t.n ? t.n : 1 }; }), // kết quả lần gần nhất, n là số lượt đã làm
      words: each(o.words, w => {
        if (!w || !isDay(w.a) || !isDay(w.l)) return undefined;
        const r = { a: w.a, l: w.l, q: count(w.q) ? w.q : 0, run: count(w.run) ? w.run : 0, last: ['d', 's', 'q'].includes(w.last) ? w.last : 'q' };
        for (const k of ABIL) { const p = pair(w[k]); if (p) r[k] = p; }
        return r;
      }),
      days: each(o.days, d => ({ s: count(d?.s) ? Math.min(d.s, 86400) : 0, k: each(d?.k, pair, new RegExp(`^(${SKILLS.join('|')}|on|loi)$`)) }), /^\d{4}-\d\d-\d\d$/),
      hist: (Array.isArray(o.hist) ? o.hist : []).map(h => { const s = score(h); return s && plain(h.id) && plain(h.k) ? { id: h.id, k: h.k, ...s } : null; }).filter(Boolean),
      wrong: each(o.wrong, wrongItem),
      mix: each(o.mix, n => (count(n) && n ? n : undefined)), // “A|B”: số lần chọn B khi đáp án là A
      fav: wordsOf(o.fav), mine: wordsOf(o.mine),
      notes: each(o.notes, t => (typeof t === 'string' && t.trim() ? t.slice(0, CAP.note) : undefined)), // chữ tự do, chỉ vẽ ra qua TT.esc
      set: { min: [5, 10, 15, 30, 60].includes(set.min) ? set.min : 15, speed: [0.75, 1, 1.25].includes(set.speed) ? set.speed : 1 },
      plan: isDay(plan.day) && safe(plan) && Array.isArray(plan.items) && plan.items.every(i => i && plain(i.k) && count(i.n) && count(i.min) && plain(i.at)) ? { day: plan.day, min: plan.min, items: plan.items.map(i => ({ k: i.k, n: i.n, min: i.min, at: i.at, had: count(i.had) ? i.had : 0, ...(plain(i.t) && { t: i.t }), ...(i.off === true && { off: true }) })) } : null,
    };
  };
  TT.esc = t => String(t).replace(/[&<>"'`]/g, c => `&#${c.charCodeAt(0)};`);
  TT.blank = () => ({ ...cleanMain(null), ...cleanMore(null) });
  const clean = (main, more) => ({ ...cleanMain(main), ...cleanMore(more) });
  const MAIN = Object.keys(cleanMain(null));
  const split = st => [Object.fromEntries(MAIN.map(k => [k, st[k]])), { v: TT.VERSION, ...Object.fromEntries(Object.entries(st).filter(([k]) => !MAIN.includes(k))) }];
  // Lịch sử dài quá thì bỏ phần cũ nhất. Lỗi sai thì bỏ câu đã khắc phục trước.
  const trim = (st, cap = CAP) => {
    if (st.hist.length > cap.hist) st.hist = st.hist.slice(-cap.hist);
    const ids = Object.keys(st.wrong);
    if (ids.length > cap.wrong) for (const id of ids.sort((a, b) => !st.wrong[a].fixed - !st.wrong[b].fixed || (st.wrong[a].last < st.wrong[b].last ? -1 : 1)).slice(0, ids.length - cap.wrong)) delete st.wrong[id];
  };

  TT.createStore = storage => {
    const store = { state: TT.blank(), persistent: true, damaged: false, full: false };
    let was = []; // chữ đã đọc hoặc ghi lần cuối: không ai đổi thì khỏi đọc lại từ đầu
    const parse = (key, raw) => { try { return JSON.parse(raw); } catch { // hỏng thì cất bản gốc sang ngăn khác rồi bắt đầu lại, không xóa
      store.damaged = true; try { storage.setItem(key + '-hong', raw); } catch { /* hết chỗ */ } return null; } };
    const read = () => { const now = [storage.getItem(KEY), storage.getItem(MORE)]; if (now[0] === was[0] && now[1] === was[1]) return store.state; was = now; return clean(parse(KEY, now[0]), parse(MORE, now[1])); };
    try { store.state = read(); } catch { /* trình duyệt chặn */ }
    try { storage.setItem(KEY + '-thu', '1'); storage.removeItem(KEY + '-thu'); } catch { store.persistent = false; }
    // Lần đầu gặp dữ liệu của bản cũ: giữ một bản nguyên gốc trước khi ghi gì vào.
    try { const old = storage.getItem(KEY); if (old && !storage.getItem(MORE) && !storage.getItem(KEY + '-goc')) storage.setItem(KEY + '-goc', old); } catch { /* hết chỗ thì thôi, dữ liệu cũ vẫn nằm nguyên */ }
    const runs = (store.runs = createRuns(storage));
    store.save = () => {
      trim(store.state);
      let texts = split(store.state).map(x => JSON.stringify(x));
      // Hết dung lượng thì bỏ bớt phiên làm dở cũ nhất, rồi tới lịch sử cũ, vì tiến độ quan trọng hơn.
      for (let step = 0; ; ) try {
        [KEY, MORE].forEach((k, i) => { if (storage.getItem(k) !== texts[i]) storage.setItem(k, texts[i]); });
        was = texts;
        store.persistent = true; store.full = step > 1; return true;
      } catch {
        if (runs.dropOldest()) continue;
        if (++step > 2) { store.full = !!storage; return (store.persistent = false); }
        if (step === 1) { try { storage.removeItem(BACK); storage.removeItem(KEY + '-goc'); } catch { /* bị chặn */ } continue; }
        trim(store.state, { hist: 200, wrong: 200 }); texts = split(store.state).map(x => JSON.stringify(x));
      }
    };
    store.reload = () => { if (store.persistent) try { store.state = read(); } catch { store.persistent = false; } };
    // Sửa tiến độ: đọc lại bản mới nhất trước khi ghi, vì tab khác có thể vừa ghi.
    store.update = fn => { store.reload(); fn(store.state); return store.save(); };
    store.reset = () => { was = []; store.state = TT.blank(); runs.clear(); for (const k of [KEY, MORE]) try { storage.removeItem(k); } catch { store.persistent = false; } };

    /* ---------- Sao lưu và khôi phục ---------- */
    store.pack = (now = new Date()) => ({ app: 'tieng-trung-tu-so-0', version: TT.VERSION, savedAt: now.toISOString(), day: TT.today(now), state: store.state, runs: runs.all() });
    // Trả về { error } hoặc { data, info }. Chỉ đọc chữ, không chạy gì trong file.
    store.check = text => {
      if (typeof text !== 'string' || !text.trim()) return { error: 'File trống, không có gì để nhập.' };
      if (text.length > 8e6) return { error: 'File lớn quá mức một bản sao lưu bình thường, nên trang không đọc.' };
      let x; try { x = JSON.parse(text); } catch { return { error: 'File không đọc được. Có thể file bị cắt mất một phần, hoặc không phải bản sao lưu.' }; }
      const old = obj(x).cards && !x.app; // dữ liệu thô của bản đầu, chép tay từ trình duyệt
      if (!old && obj(x).app !== 'tieng-trung-tu-so-0') return { error: 'Đây không phải bản sao lưu của trang này.' };
      if (!old && !count(x.version)) return { error: 'Bản sao lưu thiếu số phiên bản, nên trang không dám nhập.' };
      if (!old && x.version > TT.VERSION) return { error: 'Bản sao lưu này tạo từ bản mới hơn của trang. Hãy tải lại trang rồi nhập lại.' };
      const raw = old ? x : x.state;
      if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { error: 'Bản sao lưu thiếu phần dữ liệu học.' };
      const state = clean(raw, old ? null : raw), kept = {}; let lost = 0;
      const size = r => ['cards', 'done', 'tests', 'words', 'wrong', 'days', 'notes', 'begun', 'late'].reduce((n, k) => n + Object.keys(obj(r[k])).length, 0) + ['hist', 'fav', 'mine'].reduce((n, k) => n + (Array.isArray(r[k]) ? r[k].length : 0), 0);
      lost += size(raw) - size(state);
      for (const [k, r] of Object.entries(obj(x.runs))) if (KEYS.test(k) && fits(r, k) && safe(r)) kept[k] = r; else lost++;
      if (!size(state) && !Object.keys(kept).length) return { error: lost ? 'Dữ liệu trong file sai cấu trúc, không khôi phục được mục nào.' : 'Bản sao lưu này chưa có tiến độ nào.' };
      return { data: { state, runs: kept }, info: { day: isDay(x.day) ? x.day : '', at: typeof x.savedAt === 'string' && !isNaN(Date.parse(x.savedAt)) ? x.savedAt : '', lost, ...TT.sum(state) } };
    };
    // how: 'gop' gộp vào dữ liệu đang có, 'thay' thay hẳn. Luôn cất bản hiện tại trước; hỏng giữa chừng thì trả lại như cũ.
    store.restore = ({ state, runs: rs }, how) => {
      store.reload();
      const before = JSON.stringify(store.pack());
      try { storage.setItem(BACK, before); if (storage.getItem(BACK) !== before) throw Error('chưa ghi'); } catch { return { error: 'Máy hết chỗ để cất bản hiện tại. Hãy tải bản sao lưu về trước, rồi xóa bớt dữ liệu trình duyệt.' }; }
      const put = (st, list) => {
        was = [];
        for (const k of [KEY, MORE]) storage.removeItem(k);
        runs.clear();
        split(st).forEach((x, i) => storage.setItem([KEY, MORE][i], JSON.stringify(x)));
        for (const r of list) storage.setItem(RUN + r.key, JSON.stringify(r));
      };
      const own = runs.all(), now = store.state, next = how === 'thay' ? state : TT.merge(now, state);
      const list = how === 'thay' ? rs : { ...rs, ...Object.fromEntries(Object.entries(own).filter(([k, r]) => !rs[k] || (r.at || 0) >= (rs[k].at || 0))) };
      trim(next);
      try { put(next, Object.values(list)); } catch {
        try { put(now, Object.values(own)); } catch { /* bản cất vẫn còn trong ngăn BACK */ }
        store.reload(); return { error: 'Máy không đủ chỗ cho dữ liệu này. Trang đã trả lại như trước khi nhập.' };
      }
      store.reload(); return { ok: true };
    };
    store.canUndo = () => { try { return !!storage.getItem(BACK); } catch { return false; } };
    store.undo = () => {
      let raw; try { raw = storage.getItem(BACK); } catch { return { error: 'Trình duyệt chặn đọc dữ liệu.' }; }
      const x = store.check(raw || ''), empty = !x.data && (() => { try { return JSON.parse(raw).app === 'tieng-trung-tu-so-0'; } catch { return false; } })();
      if (!x.data && !empty) return x;
      const r = store.restore(x.data || { state: TT.blank(), runs: {} }, 'thay');
      if (r.ok) try { storage.removeItem(BACK); } catch { /* bị chặn */ }
      return r;
    };
    // Số ký tự đang dùng, để màn Cài đặt cho biết còn rộng hay sắp đầy.
    store.size = () => { let n = 0; try { for (let i = 0; i < storage.length; i++) { const k = storage.key(i); if (k?.startsWith('tieng-trung')) n += k.length + storage.getItem(k).length; } } catch { /* bị chặn */ } return n; };
    return store;
  };

  /* ---------- Gộp hai bản dữ liệu ---------- */
  // Nhập đi nhập lại cùng một file thì kết quả không đổi: số đếm lấy bên lớn hơn chứ không cộng, danh sách thì lấy hợp.
  const later = (a, b) => (!a ? b : !b ? a : b > a ? b : a), sooner = (a, b) => (!a ? b : !b ? a : b < a ? b : a);
  const both = (a, b, fn) => { const o = { ...a }; for (const [k, v] of Object.entries(b)) o[k] = k in o ? fn(o[k], v, k) : v; return o; };
  const top = (a = [0, 0], b = [0, 0]) => (a[0] + a[1] >= b[0] + b[1] ? a : b);
  const union = (a, b) => [...new Set([...a, ...b])];
  TT.better = (a, b) => !a || (b.passed !== a.passed ? b.passed : b.right / b.total !== a.right / a.total ? b.right / b.total > a.right / a.total : b.skip <= a.skip); // b có thay được a không
  TT.merge = (a, b) => {
    const when = (st, zh) => st.words[zh]?.l || '';
    return {
      cards: both(a.cards, b.cards, (x, y, zh) => { const s = when(a, zh), t = when(b, zh), z = s > t ? x : t > s ? y : x.level >= y.level ? x : y, miss = Math.max(x.miss || 0, y.miss || 0); return { level: z.level, due: z.due, ...(miss && { miss }) }; }),
      done: both(a.done, b.done, sooner), begun: both(a.begun, b.begun, sooner),
      skills: both(a.skills, b.skills, union), seen: both(a.seen, b.seen, union),
      tests: both(a.tests, b.tests, (x, y) => (TT.better(x, y) && JSON.stringify(x) !== JSON.stringify(y) ? y : x)),
      late: both(a.late, b.late, (x, y) => ({ ...(y.day > x.day ? y : x), n: Math.max(x.n, y.n) })),
      speak: both(a.speak, b.speak, (x, y) => (x.cv?.[0] === y.cv?.[0] ? both(x, y, (p, q, k) => (k === 'cv' ? p : Array.from({ length: Math.max(p.length, q.length) }, (_, i) => union(p[i] || '', q[i] || '').join('')))) : x)),
      last: a.last || b.last, start: a.start || b.start, from: a.from || b.from, place: a.place || b.place, pinyin: a.pinyin,
      words: both(a.words, b.words, (x, y) => { const z = y.l > x.l ? y : x, r = { a: sooner(x.a, y.a), l: later(x.l, y.l), q: Math.max(x.q, y.q), run: z.run, last: z.last }; for (const k of ABIL) if (x[k] || y[k]) r[k] = top(x[k], y[k]); return r; }),
      days: both(a.days, b.days, (x, y) => ({ s: Math.max(x.s, y.s), k: both(x.k, y.k, top) })),
      hist: [...new Map([...a.hist, ...b.hist].map(h => [h.id, h])).values()].sort((x, y) => (x.day < y.day ? -1 : x.day > y.day ? 1 : 0)),
      wrong: both(a.wrong, b.wrong, (x, y) => { const z = y.last > x.last || (y.last === x.last && (y.rev || '') > (x.rev || '')) ? y : x, r = { ...z, first: sooner(x.first, y.first), n: Math.max(x.n, y.n), ok: Math.max(x.ok, y.ok) }; const rev = later(x.rev, y.rev); if (rev) r.rev = rev; return r; }),
      mix: both(a.mix, b.mix, (x, y) => Math.max(x, y)), fav: union(a.fav, b.fav), mine: union(a.mine, b.mine),
      notes: both(a.notes, b.notes, (x, y) => (x.includes(y) ? x : y.includes(x) ? y : `${x}\n${y}`.slice(0, CAP.note))),
      set: a.set, plan: a.plan || b.plan,
    };
  };
  // Vài con số để người học nhận ra bản sao lưu là của mình.
  TT.sum = st => ({ done: Object.keys(st.done).length, words: Object.keys(st.cards).length, days: Object.keys(st.days).length, tests: st.hist.length, wrong: Object.keys(st.wrong).length, notes: Object.keys(st.notes).length, fav: st.fav.length });

  /* ---------- Phiên làm bài ---------- */
  // Một phiên: { key, id, cv, list, ans, todo, i, re, n, at }. ans[k] là {ok, p} khi đã trả lời, 's' khi bỏ qua, null khi chưa làm.
  // todo là các câu của lượt đang làm, i là vị trí trong lượt. re giữ câu trả lời khi làm lại câu sai, không tính vào điểm.
  const KEEP = 400; // số phiên giữ lại, đủ cho mọi phần của 63 bài
  const fits = (r, key) => !!r && r.key === key && typeof r.id === 'string' && Array.isArray(r.list) && Array.isArray(r.ans) && r.ans.length === r.list.length && Array.isArray(r.todo) && r.todo.every(k => Number.isInteger(k) && k in r.list) && count(r.i) && r.i <= r.todo.length && !!r.re && typeof r.re === 'object';
  const createRuns = storage => {
    const mem = new Map(); // dùng khi trình duyệt không cho lưu
    const keys = () => { const ks = []; try { for (let i = 0; i < storage.length; i++) { const k = storage.key(i); if (k?.startsWith(RUN)) ks.push(k); } } catch { /* bị chặn */ } return ks; };
    // Khi cần chỗ thì bỏ phiên mới mở mà chưa làm gì trước, rồi tới phiên đã làm trọn, cuối cùng mới tới phiên dở. Cùng loại thì bỏ cái cũ nhất.
    const rank = k => { try {
      const r = JSON.parse(storage.getItem(k)), idle = r.ended || !(r.i || r.pos || r.ans.some(Boolean) || r.pad?.tried || r.pad?.typed || r.pad?.tray.length);
      return [idle ? 0 : r.closed && !r.ans.includes('s') ? 1 : 2, r.at || 0, k];
    } catch { return [0, 0, k]; } };
    const dropOldest = but => { const ks = keys().filter(k => k !== RUN + but).map(rank).sort((a, b) => a[0] - b[0] || a[1] - b[1]); if (!ks.length) return false; storage.removeItem(ks[0][2]); return true; };
    return {
      dropOldest,
      all() { const o = {}; for (const k of keys()) try { const key = k.slice(RUN.length), r = JSON.parse(storage.getItem(k)); if (fits(r, key) && (r.i || r.pos || r.pad || r.ans.some(Boolean))) o[key] = r; } catch { /* hỏng thì bỏ */ } return o; },
      load(key, cv) {
        let r = mem.get(key);
        try { r = JSON.parse(storage.getItem(RUN + key)) || r; } catch { /* hỏng hoặc bị chặn */ }
        return fits(r, key) && (cv === undefined || r.cv === cv) ? r : null; // giáo trình đã đổi thì phiên cũ không dùng nữa
      },
      save(r) {
        r.n = (r.n || 0) + 1; r.at = Date.now(); mem.set(r.key, JSON.parse(JSON.stringify(r)));
        for (;;) try { storage.setItem(RUN + r.key, JSON.stringify(r)); break; } catch { let more = false; try { more = dropOldest(r.key); } catch { /* bị chặn */ } if (!more) return false; }
        if (keys().length > KEEP) dropOldest(r.key);
        return true;
      },
      // Lượt ôn đã xong: để lại một dấu nhỏ, tab khác đang mở lượt này biết mà không chấm lại.
      end(r) { mem.delete(r.key); try { storage.setItem(RUN + r.key, JSON.stringify({ key: r.key, id: r.id, ended: true, at: Date.now() })); } catch { this.drop(r.key); } },
      // Bản mới hơn do tab khác ghi, dấu {ended} nếu tab khác đã làm xong, hoặc null.
      ahead(r) { try { const raw = JSON.parse(storage.getItem(RUN + r.key)); if (raw?.ended) return raw; } catch { /* hỏng hoặc bị chặn */ } const now = this.load(r.key); return now && (now.id !== r.id || (now.n || 0) > (r.n || 0)) ? now : null; },
      drop(key) { mem.delete(key); try { storage.removeItem(RUN + key); } catch { /* bị chặn */ } },
      clear() { mem.clear(); for (const k of keys()) try { storage.removeItem(k); } catch { /* bị chặn */ } },
    };
  };
}

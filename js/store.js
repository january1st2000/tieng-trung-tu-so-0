/* Lưu dữ liệu học trên máy người học: tiến độ, phiên làm dở, sao lưu, khôi phục. Không gửi gì ra ngoài.
 * Tám ngăn chính:
 *   tieng-trung-v1  phần có từ bản đầu (lịch ôn, bài đã xong, điểm). Giữ nguyên hình dạng để bản cũ của trang vẫn đọc được.
 *   tieng-trung-v2  phần thêm (lịch sử từng từ, nhật ký ngày, lỗi sai, ghi chú, cài đặt). Bản cũ không biết ngăn này nên không xóa mất.
 *   tieng-trung-ke-hoach  kế hoạch hôm nay. Nằm riêng vì trang chủ tự ghi nó, trong khi một tab khác có thể đang ghi bài học.
 *   tieng-trung-thi-thu  điểm các lượt thi thử đã xong. Tách khỏi phiên thi, nên đề không mở lại được thì điểm vẫn còn.
 *   tieng-trung-nhat-ky  từng câu đã trả lời (từ phiên bản dữ liệu 3). Nằm riêng để bản trước của trang có ghi cũng không làm mất.
 *   tieng-trung-viet-chu  lượt luyện chữ độc lập với thẻ từ. Chỉ tạo khi có lượt luyện.
 *   tieng-trung-manh-chu  các lượt chọn mảnh, gồm cả lượt dở.
 *   tieng-trung-dien-chu  luyện câu 56–60, không lưu hình vẽ.
 * Cách chuyển dữ liệu cũ: docs/audit-v2/DATA_MIGRATION.md và docs/audit-v2.5/DATA_CONSISTENCY.md */
{
  const TT = (globalThis.TT = globalThis.TT || {});
  const KEY = 'tieng-trung-v1', MORE = 'tieng-trung-v2', LOG = 'tieng-trung-nhat-ky', PLAN = 'tieng-trung-ke-hoach', MOCK = 'tieng-trung-thi-thu', CLOCK = 'tieng-trung-dong-ho', BACK = 'tieng-trung-truoc-khi-nhap';
  const RUN = 'tieng-trung-phien/'; // mỗi phiên làm bài dở nằm ở một ngăn riêng, để hai tab không ghi đè lên nhau
  TT.KEY = KEY; TT.MORE = MORE; TT.LOG = LOG; TT.PLAN = PLAN; TT.MOCK = MOCK; TT.RUN = RUN; TT.BACK = BACK;
  const WRITE = TT.WRITE = 'tieng-trung-viet-chu';
  const BOX_VERSION = 3; // không đổi định dạng các ngăn cũ
  const PIECES = TT.PIECES = 'tieng-trung-manh-chu';
  const WRITE_VERSION = 4;
  const FILL = TT.FILL = 'tieng-trung-dien-chu', PIECE_VERSION = 5;
  TT.VERSION = 6; // Chỉ nâng phiên bản bản sao lưu khi có dữ liệu trong ngăn mới.
  const CAP = { log: 1500, hist: 1500, wrong: 800, note: 1000, words: 3000 };

  /* ---------- Lọc dữ liệu đọc vào ---------- */
  // Điểm thi thử: cấp → [{ id, day, at, score, max, parts }], lượt mới nhất đứng đầu. id là mã của lượt thi (run.id): hai lượt cùng ngày, cùng điểm vẫn là hai lượt.
  // Bản trước cất tối đa 5 điểm trong chính phiên thi, chỉ có ngày và điểm. Đưa sang đây thì mã bắt đầu bằng “cu-”, đánh số từ lượt cũ nhất của ngày đó. Thêm ba dấu để không đếm nhầm:
  //   truoc: các lượt thi chắc chắn không phải là dòng này, vì dòng này nằm trong lịch sử của chúng.
  //   cu:    lượt do bản trước chấm, nên về sau có thể gặp lại nó dưới dạng một dòng không mã.
  //   la:    dòng không mã đã nhận ra là chính lượt này.
  const FULL = { hsk1: 200, hsk2: 200, hsk3: 300 }, KEEP_MOCK = 200, isOld = h => h.id.startsWith('cu-'), name = x => plain(x) && !!x;
  const mockItem = h => (h && name(h.id) && isDay(h.day) && count(h.max) && h.max >= 100 && h.max <= 1000 && count(h.score) && h.score <= h.max ? { id: h.id, day: h.day, ...(Number.isSafeInteger(h.at) && h.at > 0 && { at: h.at }), score: h.score, max: h.max, ...(Array.isArray(h.parts) && h.parts.length < 9 && h.parts.every(n => count(n) && n <= 100) && { parts: [...h.parts] }),
    ...(isOld(h) ? Array.isArray(h.truoc) && h.truoc.length < 99 && h.truoc.every(name) && { truoc: [...h.truoc] } : { ...(h.cu === true && { cu: true }), ...(name(h.la) && { la: h.la }) }) } : null);
  // Gộp theo mã. Chỉ lượt do bản trước chấm mới nhận một dòng không mã cùng ngày cùng điểm là mình, và mỗi lượt nhận nhiều nhất một dòng. Gộp lại bao nhiêu lần cũng không thừa, không thiếu.
  const mergeScores = (a = [], b = []) => {
    const real = new Map(), line = new Map(), best = (x, y) => ((!!x.at !== !!y.at ? x.at : JSON.stringify(x) >= JSON.stringify(y)) ? x : y);
    for (const h of [...a, ...b]) {
      const m = isOld(h) ? line : real, x = m.get(h.id);
      if (m === line) { const t = [...new Set([...(x?.truoc || []), ...(h.truoc || [])])].sort(); m.set(h.id, { ...(x || h), ...(t.length && { truoc: t }) }); }
      else if (!x) m.set(h.id, { ...h }); else { const la = [x.la, h.la].filter(Boolean).sort()[0]; m.set(h.id, { ...best(x, h), ...((x.cu || h.cu) && { cu: true }), ...(la && { la }) }); }
    }
    for (const h of real.values()) if (h.la) line.delete(h.la);
    const order = (x, y) => x.length - y.length || (x < y ? -1 : 1), lines = [...line.values()].sort((x, y) => order(x.id, y.id)), owner = new Map();
    const claim = (h, seen) => lines.some(l => { if (seen.has(l.id) || l.day !== h.day || l.score !== h.score || l.truoc?.includes(h.id)) return false; seen.add(l.id); if (owner.has(l.id) && !claim(owner.get(l.id), seen)) return false; owner.set(l.id, h); return true; });
    for (const h of [...real.values()].filter(h => h.cu && !h.la).sort((x, y) => order(x.id, y.id))) claim(h, new Set());
    for (const [id, h] of owner) { h.la = id; line.delete(id); }
    return [...real.values(), ...line.values()].sort((x, y) => (x.day !== y.day ? (x.day > y.day ? -1 : 1) : (y.at || 0) - (x.at || 0) || (x.id < y.id ? -1 : 1))).slice(0, KEEP_MOCK);
  };
  const mergeMock = (a, b) => { const o = {}; for (const k of Object.keys(FULL)) { const xs = mergeScores(a[k], b[k]); if (xs.length) o[k] = xs; } return o; };
  // Điểm nằm trong các phiên thi, kể cả phiên hỏng hoặc phiên mà đề không còn mở lại được.
  const mockIn = runs => {
    const o = {};
    for (const [lv, max] of Object.entries(FULL)) {
      const r = obj(obj(runs)['thi-thu/' + lv]), hs = Array.isArray(r.history) ? r.history : [], n = {}, truoc = name(r.id) ? [r.id] : [];
      // Đi từ dòng cũ nhất, để lượt mới thêm vào đầu không làm đổi số của dòng cũ.
      o[lv] = hs.map((h, i) => [h, i]).reverse().map(([h, i]) => {
        const k = `cu-${h?.day}-${h?.score}-`, id = h?.id;
        if (id && !(name(id) && id.startsWith('cu-'))) return mockItem({ day: h.day, score: h.score, max, id }); // bản này ghi sẵn mã
        if (!id && i === 0 && r.closed === true) return mockItem({ day: h?.day, score: h?.score, max, id: r.id, cu: true });
        const no = id ? +id.slice(k.length) || 0 : (n[k] || 0) + 1; n[k] = Math.max(n[k] || 0, no); return mockItem({ day: h?.day, score: h?.score, max, id: id || k + no, truoc });
      }).filter(Boolean).reverse();
    }
    return o;
  };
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
  const score = t => (t && isDay(t.day) && ['right', 'wrong', 'skip', 'total'].every(k => count(t[k])) ? { right: t.right, wrong: t.wrong, skip: t.skip, total: t.total, ...(count(t.shown) && t.shown && { shown: t.shown }), ...(count(t.hint) && t.hint && { hint: t.hint }), day: t.day, passed: t.passed === true, ...(Number.isSafeInteger(t.at) && t.at > 0 && { at: t.at }) } : undefined);
  const safe = x => (typeof x === 'string' ? plain(x) : Array.isArray(x) ? x.length < 400 && x.every(safe) : x && typeof x === 'object' ? Object.entries(x).every(([k, v]) => KEYS.test(k) && safe(v)) : true);
  const ABIL = ['n', 'c', 'g', 'v', 't']; // nghĩa, mặt chữ, nghe, viết, tự chấm bằng thẻ
  const SKILLS = ['nghe', 'noi', 'doc', 'viet', 'np', 'the'];
  // Câu hỏi trong sổ lỗi sai phải đủ phần để vẽ lại được, nếu không thì bỏ: file sao lưu có thể bị sửa hỏng.
  const text = (q, ...ks) => ks.every(k => typeof q[k] === 'string'), opts = q => Array.isArray(q.options) && q.options.some(o => o?.ok) && q.options.every(o => typeof o?.label === 'string');
  const SHAPE = { np: q => text(q, 'q', 'zh', 'py', 'vi') && opts(q), hear: q => text(q, 'zh', 'py') && opts(q), read: q => text(q, 'zh', 'py') && opts(q), intro: q => text(q, 'q') && opts(q), fill: q => text(q, 'zh', 'py', 'vi') && opts(q) && Number.isInteger(q.at) };
  for (const k of ['meaning', 'reverse', 'listen', 'tone', 'sound']) SHAPE[k] = q => text(q, 'word') && opts(q);
  for (const k of ['type', 'han', 'py', 'thanh']) SHAPE[k] = q => text(q, 'zh', 'py', 'vi');
  for (const k of ['order', 'xep']) SHAPE[k] = q => text(q, 'zh', 'py', 'vi') && Array.isArray(q.tiles) && q.tiles.every(x => typeof x === 'string');
  const wrongItem = w => {
    if (!w || !safe(w.q) || !Object.hasOwn(SHAPE, String(obj(w.q).kind)) || !SHAPE[w.q.kind](w.q) || !isDay(w.first) || !isDay(w.last) || !count(w.n) || !w.n || !obj(w.q).kind) return undefined;
    return { q: ['hear', 'read'].includes(w.q.kind) && !w.q.vi ? { ...w.q, vi: TT.rightOf(w.q) } : w.q, mine: typeof w.mine === 'string' ? w.mine.slice(0, 600) : '', /* chữ tự do, chỉ vẽ ra qua TT.esc */ right: plain(w.right) ? w.right : '', lesson: plain(w.lesson) ? w.lesson : '', skill: SKILLS.includes(w.skill) ? w.skill : 'doc', first: w.first, last: w.last, n: w.n, ok: count(w.ok) ? w.ok : 0, run: count(w.run) ? w.run : 0, ...(count(w.goi) && w.goi && { goi: w.goi }), ...(count(w.sua) && w.sua && { sua: w.sua }), ...(isDay(w.rev) && { rev: w.rev }), ...(isDay(w.fixed) && { fixed: w.fixed }) };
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
  // Một sự kiện trong nhật ký, xem record.js. Thiếu mã, thiếu ngày hoặc kết quả lạ thì bỏ.
  const TEXTS = ['eventId', 'sessionId', 'lessonId', 'levelId', 'skill', 'exerciseType', 'questionId', 'wordId'], COUNTS = ['hintCount', 'attemptCount', 'durationMs'];
  const event = e => {
    if (!e || !plain(e.eventId) || !e.eventId || !isDay(e.day) || !Object.hasOwn(TT.RESULTS, String(e.firstResult)) || !Object.hasOwn(TT.RESULTS, String(e.finalResult)) || typeof e.timestamp !== 'string' || isNaN(Date.parse(e.timestamp))) return null;
    const o = {}; for (const k of TEXTS) o[k] = plain(e[k]) ? e[k] : ''; for (const k of ['userAnswer', 'correctAnswer']) o[k] = typeof e[k] === 'string' ? e[k].slice(0, 120) : '';
    o.firstResult = e.firstResult; o.finalResult = e.finalResult; for (const k of COUNTS) o[k] = count(e[k]) ? e[k] : 0;
    return { ...o, timestamp: e.timestamp, day: e.day, ...(e.skipped === true && { skipped: true }) };
  };
  const cleanLog = x => { const seen = new Set(); return (Array.isArray(x) ? x : []).map(event).filter(e => e && !seen.has(e.eventId) && seen.add(e.eventId)); };
  const task = i => i && ['taskId', 'exerciseType', 'skillId', 'at'].every(k => plain(i[k]) && i[k]) && plain(i.lessonId) && plain(i.levelId) && count(i.targetCount) && count(i.minutes) && isDay(i.date);
  // Dữ liệu phiên bản 2: câu nghe chép đúng nhờ gợi ý bị ghi là sai với câu trả lời trống (lỗi BUG-01). Bản đó chỉ để trống đúng trong trường hợp này, nên sửa lại được.
  const TYPED = ['han', 'py', 'thanh', 'fill', 'xep', 'type'];
  const repair = raw => {
    const o = JSON.parse(JSON.stringify(raw));
    for (const [id, w] of Object.entries(obj(o.wrong))) {
      if (w?.mine !== '' || !TYPED.includes(w.q?.kind) || !count(w.n) || !w.n) continue;
      if (w.n > 1) { w.n--; continue; } // còn lần sai thật trước đó
      if (w.ok) continue;
      delete o.wrong[id]; const p = obj(obj(o.days)[w.last]).k?.[w.skill]; if (pair(p) && p[1] < p[0]) p[1]++;
      const x = obj(o.words)[w.q.word], ab = x && pair(x[TT.abilityOf(w.q)]); if (ab && ab[1]) { x[TT.abilityOf(w.q)][1]--; x.goi = (count(x.goi) ? x.goi : 0) + 1; if (x.last === 's') x.last = 'g'; }
    }
    return o;
  };
  const cleanFills = raw => each(raw, x => {
    if (!TT.pinyinFill?.valid(x) || !isDay(x.day) || !Number.isSafeInteger(x.at) || x.at < 0) return;
    const { group, order, mode, draft, shown, results, day, at } = x;
    return { group, order, mode, draft, shown, results, day, at };
  }, /^pf-[a-z0-9-]{1,80}$/);
  const cleanPieces = raw => each(raw, x => {
    if (!TT.pieces?.valid(x) || !isDay(x.day) || !Number.isSafeInteger(x.at) || x.at < 0) return;
    const { group, order, options, picks, day, at } = x;
    return { group, order, options, picks, day, at, ...(x.times && { times: x.times }), ...(x.draft && { draft: x.draft }) };
  }, /^pc-[a-z0-9-]{1,80}$/);
  const cleanWriting = raw => each(raw, x => {
    if (!x || typeof x.zh !== 'string' || !Object.hasOwn(TT.HANZI || {}, x.zh) ||
        !isDay(x.day) || !Number.isSafeInteger(x.at) || x.at < 0 || !count(x.tries) || !x.tries ||
        !['trace', 'free', 'ime'].includes(x.mode) || !plain(x.cue) || !plain(x.py) || !x.py ||
        !count(x.pos) || x.cue[x.pos] !== x.zh) return;
    const { zh, day, at, mode, tries, cue, py, pos, ok, self } = x;
    const event = { zh, day, at, mode, tries, cue, py, pos };
    if (mode !== 'free') return typeof ok === 'boolean' ? { ...event, ok } : undefined;
    if (self === undefined || typeof self === 'boolean') return { ...event, ...(self !== undefined && { self }) };
  }, /^hw-[a-z0-9-]{1,80}$/);
  const cleanMore = (src, version) => {
    const raw = src && (version ?? src.v ?? 2) < 3 ? repair(obj(src)) : src, o = obj(raw), set = obj(o.set), plan = obj(o.plan);
    return {
      begun: each(o.begun, day), // bài đã học thật, và ngày bắt đầu
      late: each(o.late, t => { const x = score(t); return x && { ...x, n: count(t.n) && t.n ? t.n : 1 }; }), // kết quả lần gần nhất, n là số lượt đã làm
      words: each(o.words, w => {
        if (!w || !isDay(w.a) || !isDay(w.l)) return undefined;
        const r = { a: w.a, l: w.l, q: count(w.q) ? w.q : 0, run: count(w.run) ? w.run : 0, last: ['d', 's', 'q', 'g'].includes(w.last) ? w.last : 'q', ...(count(w.goi) && w.goi && { goi: w.goi }), ...(count(w.xem) && w.xem && { xem: w.xem }) };
        for (const k of ABIL) { const p = pair(w[k]); if (p) r[k] = p; }
        return r;
      }),
      days: each(o.days, (d,id) => isDay(id) && d && typeof d === 'object' && !Array.isArray(d) ? ({ s: count(d?.s) ? Math.min(d.s, 86400) : 0, k: each(d?.k, pair, new RegExp(`^(${SKILLS.join('|')}|on|loi)$`)), r: each(d?.r, n => (count(n) && n ? n : undefined), /^[A-Z_]+$/) }) : undefined, /^\d{4}-\d\d-\d\d$/),
      hist: (Array.isArray(o.hist) ? o.hist : []).map(h => { const s = score(h); return s && plain(h.id) && plain(h.k) ? { id: h.id, k: h.k, ...s } : null; }).filter(Boolean),
      wrong: each(o.wrong, wrongItem),
      mix: each(o.mix, n => (count(n) && n ? n : undefined)), // “A|B”: số lần chọn B khi đáp án là A
      mock: each(o.mock, v => { const xs = (Array.isArray(v) ? v : []).map(mockItem).filter(Boolean); return xs.length ? mergeScores(xs) : undefined; }, /^hsk[123]$/), // điểm các lượt thi thử
      met: each(o.met, day), // từ người học đã tự chạm tới, và ngày đầu tiên
      log: cleanLog(o.log), writing: cleanWriting(o.writing), pieces: cleanPieces(o.pieces), fills: cleanFills(o.fills),
      fav: wordsOf(o.fav), mine: wordsOf(o.mine),
      notes: each(o.notes, t => (typeof t === 'string' && t.trim() ? t.slice(0, CAP.note) : undefined)), // chữ tự do, chỉ vẽ ra qua TT.esc
      set: { min: [5, 10, 15, 30, 60].includes(set.min) ? set.min : 15, speed: [0.75, 1, 1.25].includes(set.speed) ? set.speed : 1 },
      plan: isDay(plan.day) && count(plan.min) && Array.isArray(plan.items) && plan.items.every(task) ? { day: plan.day, min: plan.min, items: plan.items.map(i => ({ taskId: i.taskId, lessonId: i.lessonId, levelId: i.levelId, skillId: i.skillId, exerciseType: i.exerciseType, targetCount: i.targetCount, minutes: i.minutes, at: i.at, date: i.date, ...(i.off === true && { off: true }) })) } : null, // kế hoạch dạng cũ thì lập lại
    };
  };
  TT.esc = t => String(t).replace(/[&<>"'`]/g, c => `&#${c.charCodeAt(0)};`);
  TT.blank = () => ({ ...cleanMain(null), ...cleanMore(null) });
  const clean = (main, more, version) => ({ ...cleanMain(main), ...cleanMore(more, version) });
  TT.clean = clean;
  const MAIN = Object.keys(cleanMain(null));
  const BOXES = [KEY, MORE, LOG, PLAN, MOCK, WRITE, PIECES, FILL];
  const split = st => [
    Object.fromEntries(MAIN.map(k => [k, st[k]])),
    { v: BOX_VERSION, ...Object.fromEntries(Object.entries(st).filter(([k]) => !['log', 'plan', 'mock', 'writing', 'pieces', 'fills'].includes(k) && !MAIN.includes(k))) },
    { v: BOX_VERSION, log: st.log }, { v: BOX_VERSION, plan: st.plan }, { v: BOX_VERSION, mock: st.mock },
    { v: WRITE_VERSION, writing: st.writing }, { v: PIECE_VERSION, pieces: st.pieces },
    { v: TT.VERSION, fills: st.fills },
  ];
  const write = st => split(st).map(x => JSON.stringify(x));
  // Lịch sử dài quá thì bỏ phần cũ nhất. Lỗi sai thì bỏ câu đã khắc phục trước.
  const trim = (st, cap = CAP) => {
    if (st.log.length > cap.log) st.log = st.log.slice(-cap.log);
    if (st.hist.length > cap.hist) st.hist = st.hist.slice(-cap.hist);
    const ids = Object.keys(st.wrong);
    if (ids.length > cap.wrong) for (const id of ids.sort((a, b) => !st.wrong[a].fixed - !st.wrong[b].fixed || (st.wrong[a].last < st.wrong[b].last ? -1 : 1)).slice(0, ids.length - cap.wrong)) delete st.wrong[id];
  };

  const PENDING = KEY + '-dang-nhap', LATE = KEY + '-phien-cho/';
  const activeImports = new Set();
  // Phiên ghi khi đang nhập nằm ngoài tập khóa mà giao dịch được phép xóa.
  // Giữ bản này qua cả rollback và lần mở lại sau khi mất quyền ghi.
  const queued = storage => {
    const list = [];
    for (let i=0; i<storage.length; i++) {
      const k=storage.key(i);
      if (k?.startsWith(LATE)) list.push(k);
    }
    return list;
  };
  const drain = storage => {
    if (storage.getItem(PENDING)) return false;
    for (const k of queued(storage)) {
      const value = storage.getItem(k), dest = RUN + k.slice(LATE.length);
      if (value === null) continue;
      if (storage.getItem(dest) !== value) storage.setItem(dest,value);
      if (storage.getItem(dest) !== value || storage.getItem(PENDING)) return false;
      if (storage.getItem(k) === value) storage.removeItem(k);
    }
    return true;
  };
  // WebKit có thể trả khóa cho tab này trước khi tab này thấy giao dịch kia đã xong. Khi đó drain chưa dọn gì, nên phải thử lại.
  const drainSoon = (storage, tries = 20) => navigator.locks.request(PENDING, () => drain(storage)).then(ok => { if (!ok && tries) setTimeout(() => drainSoon(storage, tries - 1), SETTLE); }).catch(() => {});

  // Trình duyệt cho mỗi tab một bản sao của kho và vài mili giây sau mới báo thay đổi của tab khác, nên tab đang lưu có thể chưa biết
  // tab kia đang nhập, và ngược lại. Vì vậy tab vừa lưu phiên nhớ lại chữ đã lưu trong RAM, xem lại hai lần, ngoài mọi lần nhập, rồi mới quên.
  // Rời trang khi chưa xem lại xong thì ghi bản giữ đó xuống máy cho lần mở sau hoặc tab khác nhận. Bình thường không tốn thêm chỗ nào.
  // Chỉ trả phiên về khi sau lúc lưu có một lần nhập hoặc hoàn tác: dòng đầu của bản giữ ghi giờ của bản hoàn tác lúc lưu. Phiên bị bỏ bình thường thì để yên là bỏ.
  const GUARD = KEY + '-phien-giu/', SETTLE = 150, ORPHAN = 2000, GUARDS = 8;
  const mark = storage => (storage.getItem(PENDING) ? '?' : storage.getItem(BACK)?.match(/"savedAt":"([^"\n]*)"/)?.[1] || '');
  const moved = (storage, m) => m === '?' || m !== mark(storage);
  const guards = storage => { const ks = []; for (let i = 0; i < storage.length; i++) { const k = storage.key(i); if (k?.startsWith(GUARD)) ks.push(k); } return ks; };
  const parsed = raw => { try { return JSON.parse(raw); } catch { return null; } };
  // d còn đúng khi nó được lưu sau hoặc cùng lúc với bản giữ g. Giờ ở tương lai là của máy khác lệch giờ, không tin.
  const holds = (d, g) => !!d && (d.at || 0) >= (g.at || 0) && d.at <= Date.now();
  // Tab kia hoàn nguyên thì đặt lại bản cũ của phiên và trả cả bản hoàn tác về như lúc lưu, nên dấu không đổi. Bỏ phiên thì không bao giờ để lại một bản cũ hơn của chính nó.
  const older = (d, g) => !!d && !d.ended && d.id === g.id && (d.at || 0) < (g.at || 0);
  // Tab đã đóng trước khi kịp xem lại thì tab khác nhận hộ. Bản giữ quá ORPHAN không còn chủ nên bỏ sau khi nhận.
  // fresh: trang vừa mở, kho đọc được có thể còn cũ, nên chỉ nhận chứ chưa bỏ. Lần xem sau mới bỏ.
  const adopt = (storage, fresh) => {
    if (storage.getItem(PENDING)) return;
    for (const k of guards(storage)) {
      const all = storage.getItem(k), cut = all?.indexOf('\n'), raw = all?.slice(cut + 1), g = parsed(raw), key = k.slice(k.indexOf('/', GUARD.length) + 1);
      if (all === null) continue;
      if (g?.key === key) { const d = parsed(storage.getItem(RUN + key)); if ((moved(storage, all.slice(0, Math.max(cut, 0))) || older(d, g)) && !holds(d, g)) { storage.setItem(RUN + key, raw); if (storage.getItem(RUN + key) !== raw) continue; } if (fresh || Math.abs(Date.now() - g.at) < ORPHAN) continue; }
      if (storage.getItem(k) === all) storage.removeItem(k);
    }
  };

  TT.createStore = storage => {
    const store = { state: TT.blank(), persistent: true, damaged: false, full: false, stuck: false }; // stuck: điểm thi cũ chưa chép được sang ngăn riêng vì hết chỗ
    let was = []; // chữ đã đọc hoặc ghi lần cuối: không ai đổi thì khỏi đọc lại từ đầu
    let base = []; // từng ngăn lúc vừa đọc. Ngăn nào lần này không đổi thì không ghi, vì tab khác có thể vừa ghi mà tab này chưa kịp thấy.
    const parse = (key, raw) => { try { return JSON.parse(raw); } catch { // hỏng thì cất bản gốc sang ngăn khác rồi bắt đầu lại, không xóa
      store.damaged = true; broken.add(key); try { storage.setItem(key + '-hong', raw); } catch { /* hết chỗ */ } return null; } };
    const broken = new Set();
    // Lưu thay đổi theo từng mục, kể cả thao tác xóa. Hai tab có thể cùng
    // đọc một bản cũ rồi cùng ghi nguyên ngăn trước khi nhận sự kiện storage.
    const PREFIX = KEY + '-cong/';
    const receipts = () => {
      const keys = [];
      for (let i = 0; i < storage.length; i++) {
        const k = storage.key(i);
        if (k?.startsWith(PREFIX)) keys.push(k);
      }
      return keys.sort();
    };
    let observed = '', repair = false, scheduled = false;
    // base theo ngăn vật lý để ghi bù. logical là bản sau khi ghép để
    // lần ghi bù không tự phát sinh thay đổi mới hoặc hồi sinh mục đã xóa.
    let logical = [];
    const unpack = parts => Object.assign({}, ...parts.filter(Boolean).map(x => JSON.parse(x)));
    const same = (a,b) => JSON.stringify(a) === JSON.stringify(b);
    const membership = k => k === 'fav' || k === 'mine';
    const fields = (k,v) => {
      if (membership(k)) return Object.fromEntries(v.map(w => [w,true]));
      if (k === 'mock') return Object.fromEntries(Object.entries(v).flatMap(([level,results]) =>
        results.map(h => [level + '/' + h.id,h])));
      if (k === 'hist') return Object.fromEntries(v.map(h => [h.id,h]));
      return v;
    };
    // WebKit tính dung lượng theo byte: một chữ Hán là cả chuỗi tính gấp đôi. Bản gọn viết chữ ngoài Latin-1 thành \uXXXX, rồi qua atob để chuỗi thật sự là một byte mỗi ký tự. JSON.parse đọc ra như nhau.
    const slim = s => { try { return atob(btoa(s.replace(/[^\x00-\xff]/g, c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0')))); } catch { return s; } };
    const jot = (k, text) => {
      let kept = text;
      try { storage.setItem(k, text); } catch (e) { kept = slim(text); if (kept === text) throw e; storage.setItem(k, kept); }
      if (storage.getItem(k) !== kept) throw Error('Chưa ghi nhật ký tab');
    };
    const delta = st => {
      const old = unpack(logical), ops = [];
      for (const k of Object.keys(st)) {
        if (k === 'log' || same(old[k],st[k])) continue;
        if (k === 'plan' || typeof st[k] !== 'object') { ops.push([k,null,st[k]]); continue; }
        const a = fields(k,old[k] || (Array.isArray(st[k]) ? [] : {})), b = fields(k,st[k]);
        for (const id of new Set([...Object.keys(a),...Object.keys(b)])) {
          if (!Object.hasOwn(b,id)) ops.push([k,id]);
          else if (!Object.hasOwn(a,id) || !same(a[id],b[id])) ops.push([k,id,b[id]]);
        }
      }
      const events = new Map((old.log || []).map(e => [e.eventId,e]));
      // Giữ cửa sổ sự kiện như bản trước cho lần dựng lịch sử nhiều năm.
      const log = st.log.filter(e => !events.has(e.eventId) || far(e) > far(events.get(e.eventId))).slice(-64);
      if (!ops.length && !log.length) return;
      // Gộp các giá trị trùng trong một lô lớn, không bỏ thay đổi nào.
      const refs = new Map();
      if (ops.length > 64) ops.forEach((op,i) => {
        if (op.length !== 3) return;
        const value = JSON.stringify(op[2]);
        if (value.length < 16) return;
        if (refs.has(value)) ops[i] = [op[0],op[1],null,refs.get(value)];
        else refs.set(value,i);
      });
      return JSON.stringify({ ops,log });
    };
    const include = (st,keys) => {
      if (!keys.length) { repair = false; return st; }
      let result = st;
      const lists = new Map(), events = new Map(st.log.map(e => [e.eventId,e]));
      let added = false;
      for (const k of keys) {
        const part = parse(k,storage.getItem(k));
        if (!part) continue;
        if (!Array.isArray(part.ops)) {
          // Nhật ký cũ chỉ có bài, câu và các thống kê liên quan.
          const missing = Object.keys(obj(part.done)).some(id => !result.done[id]);
          if (missing || cleanLog(part.log).some(e => !events.has(e.eventId) || far(e)>far(events.get(e.eventId)))) {
            result = TT.merge(result, clean(part,{v:3,...part}));
            for (const e of result.log) events.set(e.eventId,e);
          }
          continue;
        }
        for (const op of part.ops) {
          if (!Array.isArray(op)) continue;
          const [field,id] = op;
          const value = op.length === 4 ? part.ops[op[3]]?.[2] : op[2];
          if (!Object.hasOwn(result,field) || field === 'log') continue;
          if (id === null) {
            if (field === 'plan' || typeof result[field] !== 'object') result[field] = value;
            continue;
          }
          if (typeof id !== 'string' || id === '__proto__' || field === 'plan') continue;
          let dest = result[field];
          if (Array.isArray(dest) || field === 'mock') {
            if (!lists.has(field)) lists.set(field,new Map(Object.entries(fields(field,dest))));
            const list = lists.get(field);
            if (op.length === 2) list.delete(id); else list.set(id,value);
          } else if (dest && typeof dest === 'object') {
            if (op.length === 2) delete dest[id]; else dest[id] = value;
          }
        }
        for (const e of cleanLog(part.log)) {
          if (!events.has(e.eventId) || far(e)>far(events.get(e.eventId))) {
            events.set(e.eventId,e); added = true;
          }
        }
      }
      for (const [field,list] of lists) {
        if (field !== 'mock') result[field] = membership(field) ? [...list.keys()] : [...list.values()];
        else {
          result.mock = {};
          for (const [key,h] of list) {
            const level = key.split('/')[0];
            if (Object.hasOwn(FULL,level)) (result.mock[level] ||= []).push(h);
          }
        }
      }
      if (added) result.log = TT.mergeLog([], [...events.values()]);
      const merged = clean(result,{...result,v:3});
      if (added || write(merged).some((x,i) => x !== base[i])) lift(merged);
      trim(merged);
      repair = write(merged).some((x,i) => x !== base[i]);
      return merged;
    };
    // Nén vào các ngăn dùng chung sau khi các tác vụ đồng thời đã kết thúc.
    // Giữ các khóa gần nhất để tab đang ghi chậm vẫn có thể đối chiếu.
    const settle = () => {
      if (scheduled || !globalThis.navigator?.locks) return;
      scheduled = true;
      navigator.locks.request(PREFIX, () => {
        if (!store.persistent || storage.getItem(PENDING)) return;
        store.reload();
        if (repair) store.save();
      }).catch(() => { store.persistent = false; }).finally(() => { scheduled = false; });
    };
    // Mỗi giao dịch có mã riêng và giữ cả giá trị trước lẫn sau. Khi mở
    // lại sau sự cố, chỉ trả khóa còn đúng giá trị giao dịch đã đặt.
    let blocked = false;
    const length = s => s === null ? -1 : s.length;
    const encode = (id,rows) => JSON.stringify({id,rows:rows.map(([k,a,b]) => [k,length(a),length(b)])}) + '\n' +
      rows.map(([,a,b]) => (a || '') + (b || '')).join('');
    const recover = (owner, applied) => {
      const raw = storage.getItem(PENDING);
      if (!raw) return drain(storage);
      if (!owner && activeImports.has(raw)) return false;
      if (owner && raw !== owner) return false;
      let pos = raw.indexOf('\n') + 1;
      const header = JSON.parse(raw.slice(0,pos)), legacy = Array.isArray(header);
      const take = n => {
        if (!Number.isSafeInteger(n) || n < -1) throw Error('Độ dài không hợp lệ');
        return n === -1 ? null : raw.slice(pos,pos += n);
      };
      const rows = (legacy ? header : header.rows).map(([k,a,b]) => [k,take(a),legacy ? storage.getItem(k) : take(b)]);
      if (pos !== raw.length || !rows.every(([k]) => typeof k === 'string' &&
        (BOXES.includes(k) || k === BACK || k.startsWith(RUN) || k.startsWith(PREFIX)))) return false;
      // Xử lý ngăn thu nhỏ trước. Kiểm tra quyền sở hữu lại ở mỗi lần thử,
      // kể cả khi tab B vừa lưu trong lúc lần hoàn nguyên đầu bị từ chối.
      const growth = ([,a,b]) => length(a)-length(b);
      let left = rows.filter(([k]) => !applied || applied.has(k)).sort((a,b)=>growth(a)-growth(b));
      for (let turn=0; left.length && turn<3; turn++) {
        left = left.filter(([k,a,b]) => {
          if (storage.getItem(PENDING) !== raw || storage.getItem(k) !== b || a === b) return false;
          try {
            if (a === null) storage.removeItem(k); else storage.setItem(k,a);
          } catch { return true; }
          return storage.getItem(k) === b;
        });
      }
      if (left.length || storage.getItem(PENDING) !== raw) return false;
      storage.removeItem(PENDING);
      return drain(storage);
    };
    // Một tab mở giữa giao dịch không được tự hoàn nguyên giao dịch
    // còn sống. Đợi khóa của tab nhập trước khi xử lý nhật ký bị bỏ dở.
    const exclusive = fn => globalThis.navigator?.locks
      ? navigator.locks.request(PENDING, fn) : fn();
    store.exclusive = exclusive;
    try {
      if (storage.getItem(PENDING) && globalThis.navigator?.locks) {
        blocked = true;
        exclusive(async () => {
          // WebKit có thể trả khóa trước khi tab này thấy giao dịch kia đã xong. Hoàn nguyên lúc đó là xóa mất một lần nhập thành công.
          await new Promise(ok => setTimeout(ok, SETTLE * 4));
          if (recover()) {
            blocked = false; was = []; store.persistent = true;
            try { adopt(storage, true); } catch { /* hết chỗ: bản giữ còn nguyên */ }
            store.reload(); store.keepScores();
          }
        }).catch(() => { store.persistent = false; });
      } else blocked = !recover();
    } catch { blocked = true; }
    const tidy = fresh => { try { adopt(storage, fresh); } catch { /* hết chỗ hoặc bị chặn: bản giữ còn nguyên */ } };
    if (!blocked) tidy(true);
    if (globalThis.navigator?.locks) try { if (guards(storage).length) setTimeout(() => exclusive(() => tidy()).catch?.(() => {}), ORPHAN + SETTLE); } catch { /* bị chặn */ }
    const read = () => {
      const now = BOXES.map(k => storage.getItem(k));
      const keys = receipts(), revision = keys.join('|');
      if (observed === revision && now.every((x, i) => x === was[i])) return store.state;
      observed = revision;
      was = now; broken.clear();
      const [main, more, log, plan, mock, pen, parts, fill] = BOXES.map((k, i) => parse(k, now[i]));
      const st = clean(main, more || log || plan || mock || pen || parts || fill ? {
        v: BOX_VERSION, ...more, ...(!more?.v && more && { v: 2 }),
        log: log?.log, ...(plan && { plan: plan.plan }), mock: mock?.mock, writing: pen?.writing, pieces: parts?.pieces, fills: fill?.fills,
      } : null);
      // Ngăn hỏng hoặc thuộc phiên bản cũ thì lần tới ghi lại cả ngăn.
      base = write(st).map((x, i) => (broken.has(BOXES[i]) || (i === 1 && more && (more.v || 2) < BOX_VERSION) ? '' : x));
      const result = include(st, keys);
      logical = repair ? write(result) : base;
      return result;
    };
    try { store.state = read(); } catch { /* trình duyệt chặn */ }
    try { storage.setItem(KEY + '-thu', '1'); storage.removeItem(KEY + '-thu'); } catch { store.persistent = false; }
    // Lần đầu gặp dữ liệu của bản cũ: giữ một bản nguyên gốc trước khi ghi gì vào.
    try { const old = storage.getItem(KEY); if (old && !storage.getItem(MORE) && !storage.getItem(KEY + '-goc')) storage.setItem(KEY + '-goc', old); } catch { /* hết chỗ thì thôi, dữ liệu cũ vẫn nằm nguyên */ }
    const runs = (store.runs = createRuns(storage));
    // Không để nút hoàn tác của một tab cũ thay dữ liệu tab khác vừa ghi.
    const stamp = () => {
      try { if (!storage.getItem(BACK)) return null; return JSON.stringify([...BOXES, BACK, ...runs.keys().sort(), ...queued(storage).sort(), ...receipts()].map(k => [k, storage.getItem(k)])); }
      catch { return null; }
    };
    let undoStamp = stamp();
    store.undoStamp = stamp;
    // Đồng bộ ngay cả khi sự kiện storage chưa đến hoặc tab này còn dữ liệu trong RAM.
    // So ba bản. Chỉ đem thay đổi cục bộ lên bản mới, tránh hồi sinh mục tab kia đã xóa.
    const sync = () => {
      const mine = store.state, previous = logical, disk = read();
      if (disk === mine) return;
      if (!previous.length) { store.state = disk; return; }
      const original = unpack(previous);
      const pick = (before, local, remote, merged) => same(local, before) ? remote :
        same(remote, before) ? local : merged;
      const joined = TT.merge(mine, disk);
      for (const k of Object.keys(disk)) {
        const a = mine[k], b = disk[k], prev = original[k];
        if (membership(k)) {
          // Bỏ yêu thích ở một tab và thêm từ khác ở tab kia không triệt tiêu nhau.
          joined[k] = [...new Set([...b,...a])].filter(w => prev.includes(w) ? a.includes(w) && b.includes(w) : true);
        } else if (prev && a && b && typeof a === 'object' && !Array.isArray(a) && k !== 'plan') {
          const result = {};
          for (const id of new Set([...Object.keys(a), ...Object.keys(b)])) {
            const value = pick(prev[id], a[id], b[id], joined[k][id]);
            if (value !== undefined) result[id] = value;
          }
          joined[k] = result;
        } else joined[k] = pick(prev, a, b, joined[k]);
      }
      store.state = joined;
    };
    store.save = () => {
      try {
        if (blocked || storage.getItem(PENDING)) { store.persistent = false; return false; }
        sync();
      } catch { store.persistent = false; return false; }
      trim(store.state);
      // Tiến độ nằm ở nhiều ngăn, trình duyệt chỉ ghi được từng ngăn. Chụp nguyên chữ mọi ngăn trước lần ghi đầu tiên, để hỏng ở ngăn nào cũng trả lại đủ: hoặc mọi ngăn cùng mới, hoặc không ngăn nào đổi.
      let texts = write(store.state), less = false, held = null; const gone = [];
      try { held = BOXES.map(k => storage.getItem(k)); } catch { /* bị chặn */ }
      const take = k => { const v = storage.getItem(k); if (v !== null) { storage.removeItem(k); gone.push([k, v]); } };
      // Hết dung lượng thì bỏ nhật ký cũ đã thừa, rồi tới phiên không còn dở dang, rồi tới bản cất của phiên bản đầu, rồi tới lịch sử cũ. Phiên đang làm dở và bản hoàn tác (BACK) không bao giờ bị bỏ: thiếu chỗ thì phần mới nằm trong RAM và trang báo.
      // Bỏ hết mà vẫn không ghi được thì trả lại nguyên các ngăn và những gì đã bỏ. RAM giữ bản mới nhất, lịch sử trong RAM cũng không bị cắt.
      const written = new Map();
      let conflict = false;
      let change = delta(store.state);
      let known = receipts(), spare = !repair;
      const last = parseInt(known.at(-1)?.slice(PREFIX.length) || '',36) || 0;
      const key = PREFIX + Math.max(Date.now(),last+1).toString(36) + '-' + Math.random().toString(36).slice(2);
      if (!held || (was.length && held.some((v,i) => v !== was[i])) || known.join('|') !== observed) {
        store.persistent = false; return false;
      }
      for (let step = 0; ; ) try {
        BOXES.forEach((k, i) => {
          if (texts[i] === base[i] && !written.has(k)) return;
          const current = storage.getItem(k);
          if (held && current !== (written.get(k) ?? held[i])) {
            conflict = true; throw Error('Tab khác vừa ghi');
          }
          if (current !== texts[i]) {
            storage.setItem(k, texts[i]);
            written.set(k, texts[i]);
            if (storage.getItem(k) !== texts[i]) { conflict = true; throw Error('Chưa xác nhận được lần ghi'); }
          }
          was[i] = texts[i];
        });
        if (change) {
          jot(key, change);
        }
        repair = false;
        if (known.length > 64 && known.join('|') === observed) {
          for (const k of known.slice(0, -64)) {
            if (Date.now() - parseInt(k.slice(PREFIX.length), 36) > 60000) storage.removeItem(k);
          }
        }
        if (change) observed = [...known, key].sort().join('|');
        if (change) settle();
        logical = base = texts; if (less) trim(store.state, LESS);
        store.persistent = true; store.full = step > 0; /* đã phải bỏ bản cất cũ hoặc cắt lịch sử thì báo sắp hết chỗ */ if (runs.late().length) runs.flush(); else runs.tell?.(); undoStamp = stamp(); return true;
      } catch {
        if (!conflict && spare) { // mọi nhật ký đã nằm trong ngăn chính thì các bản cũ hơn một phút là thừa: bỏ trước, rồi mới tới phiên và lịch sử
          spare = false; const old = known.filter(k => Date.now() - parseInt(k.slice(PREFIX.length), 36) > 60000);
          if (old.length) try { old.forEach(take); known = known.filter(k => !old.includes(k)); continue; } catch { /* bị chặn */ }
        }
        if (!conflict && runs.dropOldest([], gone)) continue;
        if (conflict || ++step > 2) {
          // Chỉ hoàn trả phần mình vừa ghi, không xóa ngăn tab khác vừa cập nhật.
          if (held) {
            const ours = BOXES.filter(k => written.has(k) && storage.getItem(k) === written.get(k));
            putBack(storage, ours.map(k => [k, held[BOXES.indexOf(k)]]));
            was = held;
          }
          putBack(storage, gone); store.full = !!storage; store.persistent = false; runs.tell?.(); return false;
        }
        if (step === 1) { try { take(KEY + '-goc'); } catch { /* bị chặn */ } continue; }
        const cut = JSON.parse(JSON.stringify(store.state)); trim(cut, LESS); texts = write(cut); change = delta(cut); less = true;
      }
    };
    // Điểm thi thử mà bản trước cất trong phiên thi: chép sang ngăn riêng. Chạy lại bao nhiêu lần cũng không nhân đôi.
    // Trả về true khi mọi điểm đã nằm chắc trong ngăn riêng. Hết chỗ thì trả về false, không xóa và không đổi bất cứ thứ gì, nên không đi qua store.save.
    const inRuns = () => { const rs = {}; for (const lv of Object.keys(FULL)) try { rs['thi-thu/' + lv] = JSON.parse(storage.getItem(RUN + 'thi-thu/' + lv)); } catch { /* hỏng hoặc bị chặn */ } return mockIn(rs); };
    store.allScores = () => mergeMock(store.state.mock, inRuns()); // để xem và sao lưu: có cả điểm chưa chép được
    store.keepScores = () => {
      store.reload(); // Đọc thẳng ngăn điểm lần nữa, vì lúc bộ nhớ không ghi được thì reload() không đọc gì mà tab khác có thể vừa thêm điểm.
      let box = {}; try { box = cleanMore({ mock: JSON.parse(storage.getItem(MOCK))?.mock }).mock; } catch { /* hỏng hoặc bị chặn */ }
      const next = mergeMock(box, store.allScores()); if (!Object.keys(next).length) { store.stuck = false; return true; }
      const at = BOXES.indexOf(MOCK), text = JSON.stringify({ v: BOX_VERSION, mock: next });
      try { if (storage.getItem(MOCK) !== text) { storage.setItem(MOCK, text); if (storage.getItem(MOCK) !== text) throw Error('chưa ghi'); } } catch { store.stuck = true; return false; }
      store.state.mock = next; was[at] = base[at] = text; store.stuck = false; return true;
    };
    store.addScore = (level, h) => store.update(st => { st.mock = mergeMock(st.mock, { [level]: [h] }); });
    store.reload = () => { try { if (store.persistent) store.state = read(); else sync(); } catch { store.persistent = false; } };
    // Sửa tiến độ: đọc lại bản mới nhất trước khi ghi, vì tab khác có thể vừa ghi.
    // onDrop chỉ có khi đang đồng bộ (js/sync.js): người học tự bỏ mục nào thì báo mục đó. Mục mất vì cắt lịch sử hay ngăn bị hỏng không đi qua đây.
    store.onDrop = null;
    const held = st => new Set([...['cards', 'wrong', 'notes'].flatMap(k => Object.keys(st[k]).map(id => `${k} ${id}`)), ...['fav', 'mine'].flatMap(k => st[k].map(id => `${k} ${id}`))]);
    store.update = fn => { store.reload(); const had = store.onDrop && held(store.state); fn(store.state); if (had) { const now = held(store.state); for (const k of had) if (!now.has(k)) store.onDrop(k); } return store.save(); };
    // Lưu ghi chú. was: bản người học thấy lúc mở. Trong lúc họ gõ, đồng bộ có thể vừa đưa bản của máy khác về: bản đó được giữ lại để chọn, không bị đè.
    store.setNote = (w, v, was = '') => store.update(s => { const now = s.notes[w] || ''; if (store.onUnseen && now && now !== was && now !== v) { if (!v) return; store.onUnseen(w, now); } if (v) s.notes[w] = v; else delete s.notes[w]; });
    store.reset = () => {
      try {
        if (storage.getItem(PENDING)) { store.persistent = false; return false; }
        runs.release(); for (const k of [...receipts(), ...queued(storage), ...guards(storage), BACK, KEY + '-goc', ...BOXES.map(k => k + '-hong')]) storage.removeItem(k);
      } catch { store.persistent = false; return false; }
      observed = ''; undoStamp = null; blocked = false;
      was = []; store.stuck = false; store.state = TT.blank(); logical = base = write(store.state); runs.clear(); for (const k of [...BOXES, CLOCK]) try { storage.removeItem(k); } catch { store.persistent = false; } };

    // Đồng hồ chung của mọi tab: khoảng thời gian nào đã có tab tính rồi thì tab khác không tính nữa. Trả về số mili giây được cộng.
    store.tick = (ms, now = Date.now()) => { try { const last = +storage.getItem(CLOCK) || 0, from = Math.max(now - ms, last > now + 60000 ? 0 : last); if (now <= from) return 0; storage.setItem(CLOCK, String(now)); return now - from; } catch { return ms; } };

    /* ---------- Sao lưu và khôi phục ---------- */
    store.pack = (now = new Date()) => {
      try { sync(); } catch { store.persistent = false; }
      return structuredClone({ app: 'tieng-trung-tu-so-0', version: Object.keys(store.state.fills || {}).length ? TT.VERSION : Object.keys(store.state.pieces || {}).length ? PIECE_VERSION : Object.keys(store.state.writing).length ? WRITE_VERSION : BOX_VERSION, savedAt: now.toISOString(), day: TT.today(now), state: { ...store.state, mock: store.allScores() }, runs: runs.all() });
    };
    // So với dữ liệu đang xem trước, kể cả phiên dở chưa có điểm.
    store.snapshot = () => {
      const { state, runs } = store.pack();
      return JSON.stringify({ state, runs });
    };

    // Chữ người học đang gõ dở là chữ tự do (chỉ vẽ ra qua TT.esc hoặc đặt vào ô nhập), nên không đem lọc như phần còn lại.
    const FREE = ['typed', 'first', 'mark'], quiet = r => (r.pad && typeof r.pad === 'object' && FREE.every(k => r.pad[k] === undefined || typeof r.pad[k] === 'string') ? { ...r, pad: { ...r.pad, typed: '', first: '', mark: '' } } : r);
    store.runOk = (r, key) => KEYS.test(key) && fits(r, key) && safe(quiet(r));
    // Trả về { error } hoặc { data, info }. Chỉ đọc chữ, không chạy gì trong file.
    TT.BACKUP_LIMIT = 64 * 1024 * 1024;
    store.check = text => {
      if (typeof text !== 'string' || !text.trim()) return { error: 'File trống, không có gì để nhập.' };
      if (text.length > TT.BACKUP_LIMIT) return { error: 'File lớn quá mức một bản sao lưu bình thường, nên trang không đọc.' };
      let x; try { x = JSON.parse(text); } catch { return { error: 'File không đọc được. Có thể file bị cắt mất một phần, hoặc không phải bản sao lưu.' }; }
      const old = obj(x).cards && !x.app; // dữ liệu thô của bản đầu, chép tay từ trình duyệt
      if (!old && obj(x).app !== 'tieng-trung-tu-so-0') return { error: 'Đây không phải bản sao lưu của trang này.' };
      if (!old && (!count(x.version) || !x.version)) return { error: 'Bản sao lưu thiếu số phiên bản, nên trang không dám nhập.' };
      if (!old && x.version > TT.VERSION) return { error: 'Bản sao lưu này tạo từ bản mới hơn của trang. Hãy tải lại trang rồi nhập lại.' };
      const raw = old ? x : x.state;
      if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { error: 'Bản sao lưu thiếu phần dữ liệu học.' };
      const record = v => !!v && typeof v === 'object' && !Array.isArray(v);
      const blank = TT.blank();
      const invalid = { error: 'Sai cấu trúc bản sao lưu. Dữ liệu trên máy chưa thay đổi.' };
      if ('runs' in x && !record(x.runs)) return invalid;
      for (const [k, v] of Object.entries(raw)) {
        const sample = blank[k];
        if (k === 'plan' ? v !== null && !record(v) :
            Array.isArray(sample) ? !Array.isArray(v) : record(sample) ? !record(v) :
            sample !== undefined && typeof v !== typeof sample) return invalid;
      }
      if (Object.values(raw.mock || {}).some(v => !Array.isArray(v))) return invalid;
      const state = clean(raw, old ? null : raw, old ? undefined : x.version), kept = {}; let lost = 0;
      const size = r => ['cards', 'done', 'tests', 'words', 'wrong', 'days', 'notes', 'begun', 'late', 'skills', 'seen', 'speak', 'met', 'mix', 'writing', 'pieces', 'fills'].reduce((n, k) => n + Object.keys(obj(r[k])).length, 0) + ['hist', 'fav', 'mine', 'log'].reduce((n, k) => n + (Array.isArray(r[k]) ? r[k].length : 0), 0) + Object.values(obj(r.mock)).reduce((n, v) => n + (Array.isArray(v) ? v.length : 0), 0);
      lost += Math.max(0, size(raw) - size(state));
      // Một mục còn khóa nhưng bị lọc bớt dữ liệu cũng phải được báo.
      const different = (a,b) => Array.isArray(a) ? !Array.isArray(b) || a.length !== b.length || a.some((v,i) => different(v,b[i])) :
        record(a) ? !record(b) || Object.keys(a).some(k => !Object.hasOwn(b,k) || different(a[k],b[k])) : a !== b;
      if (!old && x.version >= 3) for (const [k,v] of Object.entries(raw)) {
        if (!Object.hasOwn(blank,k)) { lost++; continue; }
        if (record(v) && k !== 'plan') {
          for (const [id, entry] of Object.entries(v)) if (Object.hasOwn(state[k],id) && different(entry,state[k][id])) lost++;
        } else if (Array.isArray(v)) {
          if (v.length === state[k].length && different(v,state[k])) lost++;
        } else if (different(v,state[k])) lost++;
      }
      for (const [k, r] of Object.entries(obj(x.runs))) if (store.runOk(r, k)) kept[k] = r; else lost++;
      state.mock = mergeMock(state.mock, mockIn(x.runs)); // bản sao lưu cũ chỉ có điểm trong phiên thi
      if (!size(state) && !Object.keys(kept).length && !['set', 'pinyin', 'start', 'last', 'from', 'place', 'plan'].some(k => JSON.stringify(state[k]) !== JSON.stringify(TT.blank()[k]))) return { error: lost ? 'Dữ liệu trong file sai cấu trúc, không khôi phục được mục nào.' : 'Bản sao lưu này chưa có tiến độ nào.' };
      return { data: { state, runs: kept }, info: { day: isDay(x.day) ? x.day : '', at: typeof x.savedAt === 'string' && !isNaN(Date.parse(x.savedAt)) ? x.savedAt : '', lost, ...TT.sum(state) } };
    };
    // how: 'gop' gộp vào dữ liệu đang có, 'thay' thay hẳn. Luôn cất bản hiện tại trước; hỏng giữa chừng thì trả lại như cũ.
    const restore = ({ state, runs: rs }, how, undoToken) => {
      let initial;
      try {
        runs.release(); adopt(storage); // bản giữ của tab này đã nằm trong ngăn chính; của tab đã đóng thì nhận trước khi cất bản hoàn tác
        if (!drain(storage) || (undoToken && undoToken !== stamp())) return {error:'Dữ liệu đang thay đổi. Hãy thử lại.'};
        initial = runs.keys().sort().map(k=>[k,storage.getItem(k)]);
      } catch { return {error:'Không đọc được phiên đang chờ lưu.'}; }

      const before = JSON.stringify(store.pack());
      if (before.length > TT.BACKUP_LIMIT) return { error: 'Bản hoàn tác sẽ quá lớn. Trang chưa thay đổi dữ liệu.' };
      if (blocked) return { error: 'Chưa hoàn nguyên được lần nhập trước. Hãy giải phóng dung lượng rồi tải lại.' };
      const own = runs.all(true), now = { ...store.state, mock: store.allScores() }, next = how === 'thay' ? structuredClone(state) : TT.merge(now, state);
      const over = r => !r.closed && !Object.keys(r.re).length && next.hist.some(h => h.id === r.id);
      const list = how === 'thay' ? rs : { ...Object.fromEntries(Object.entries(rs).filter(([, r]) => !over(r))), ...Object.fromEntries(Object.entries(own).filter(([k, r]) => !rs[k] || r.id === rs[k].id && r.ended || (r.at || 0) >= (rs[k].at || 0))) };
      trim(next);
      // Không xóa trước khi ghi. Cất nguyên văn các khóa sắp đổi để lần khởi
      // động sau vẫn có thể hoàn nguyên nếu trình duyệt chặn luôn rollback.
      let staged, transaction;
      const applied = new Set();
      try {
        if (storage.getItem(PENDING)) throw Error('Đang nhập');
        const target = new Map([...BOXES, ...runs.keys(), ...receipts()].map(k => [k, null]));
        split(next).forEach((x, i) => {
          if (i < 5 || Object.entries(x).some(([k,v]) => k !== 'v' && Object.keys(v || {}).length)) target.set(BOXES[i], JSON.stringify(x));
        });
        for (const r of Object.values(list)) target.set(RUN + r.key, JSON.stringify(r));
        target.set(BACK, undoToken ? null : before);
        const prior = new Map();
        for (const [k, v] of target) {
          const old = storage.getItem(k);
          if (old !== v) prior.set(k, old);
        }
        const pending = encode(Math.random().toString(36),Array.from(prior,([k,v]) => [k,v,target.get(k)]));
        if (undoToken && undoToken !== stamp()) throw Error('Hoàn tác đã cũ');
        activeImports.add(transaction = pending);
        staged = pending;
        storage.setItem(PENDING, pending);
        if (storage.getItem(PENDING) !== pending) throw Error('Chưa cất được bản gốc');
        if (!same(initial,runs.keys().sort().map(k=>[k,storage.getItem(k)]))) throw Error('Phiên vừa đổi');
        const commit = k => {
          const v = target.get(k);
          if (storage.getItem(PENDING) !== staged || storage.getItem(k) !== prior.get(k)) throw Error('Đã thay đổi');
          applied.add(k);
          if (v === null) storage.removeItem(k); else storage.setItem(k, v);
          if (storage.getItem(k) !== v || queued(storage).length) throw Error('Phiên vừa đổi');
        };
        const growth = k => target.get(k).length - (prior.get(k)?.length || 0);
        const writes = [...prior.keys()].filter(k => target.get(k) !== null);
        for (const k of writes.sort((a,b) => growth(a) - growth(b))) commit(k);
        for (const k of prior.keys()) if (target.get(k) === null) commit(k);
        if (queued(storage).length || storage.getItem(PENDING) !== staged || [...target].some(([k,v]) => storage.getItem(k) !== v)) throw Error('Đã thay đổi');
        storage.removeItem(PENDING);
      } catch {
        if (staged && !applied.size) { try { if (storage.getItem(PENDING) !== staged) staged = null; } catch { blocked = true; } }
        if (!staged) return { error: 'Máy hết chỗ để cất và trả lại bản hiện tại hoặc đang nhập ở tab khác. Dữ liệu cũ vẫn nguyên.' };
        try { blocked = !recover(staged,applied); } catch { blocked = true; }
        if (blocked) {
          store.persistent = false;
          return { error: 'Hoàn nguyên chưa xong. Đã giữ bản gốc. Hãy giải phóng dung lượng và tải lại trước khi tiếp tục.' };
        }
        return { error: 'Ghi không thành công. Trang đã trả lại dữ liệu trước khi nhập.' };
      } finally { activeImports.delete(transaction); }
      was = [];
      runs.forget();
      store.persistent = true; store.full = store.stuck = false; // vừa ghi trọn được, nên đọc lại từ máy thay vì giữ bản cũ trong RAM
      store.reload(); undoStamp = stamp(); return { ok: true };
    };
    store.restore = (data,how) => restore(data,how);
    store.canUndo = () => { try { return !!storage.getItem(BACK); } catch { return false; } };
    store.undo = (expected = undoStamp) => {
      if (!expected || expected !== stamp()) return { error: 'Dữ liệu đã thay đổi ở tab khác. Hãy kiểm tra lại trước khi hoàn tác.' };
      let raw; try { raw = storage.getItem(BACK); } catch { return { error: 'Trình duyệt chặn đọc dữ liệu.' }; }
      const x = store.check(raw || '');
      // Chỉ nhận máy trống khi bản cất thực sự là trạng thái trắng (kể cả bản cũ).
      let data = x.data;
      if (!data) {
        let file;
        try { file = JSON.parse(raw); } catch { return x; }
        const blank = TT.blank(), state = file?.state;
        if (file?.app !== 'tieng-trung-tu-so-0' || !count(file.version) || !file.version || file.version > TT.VERSION ||
            !state || JSON.stringify(file.runs) !== '{}' ||
            !Object.keys(blank).every(k => Object.hasOwn(state, k) || ['writing', 'pieces', 'fills'].includes(k)) ||
            Object.keys(state).some(k => JSON.stringify(state[k]) !== JSON.stringify(blank[k]))) return x;
        data = { state: blank, runs: {} };
      } else if (x.info.lost) return { error: 'Bản hoàn tác có mục bị hỏng. Dữ liệu hiện tại vẫn nguyên.' };
      return restore(data, 'thay', expected);
    };
    // Số ký tự đang dùng, để màn Cài đặt cho biết còn rộng hay sắp đầy.
    store.size = () => { let n = 0; try { for (let i = 0; i < storage.length; i++) { const k = storage.key(i); if (k?.startsWith('tieng-trung')) n += k.length + storage.getItem(k).length; } } catch { /* bị chặn */ } return n; };
    if (!blocked) store.keepScores(); else store.persistent = false;
    return store;
  };

  /* ---------- Gộp hai bản dữ liệu ---------- */
  // Nhập đi nhập lại cùng một file thì kết quả không đổi: số đếm lấy bên lớn hơn chứ không cộng, danh sách thì lấy hợp.
  const later = (a, b) => (!a ? b : !b ? a : b > a ? b : a), sooner = (a, b) => (!a ? b : !b ? a : b < a ? b : a);
  const both = (a, b, fn) => { const o = { ...a }; for (const [k, v] of Object.entries(b)) o[k] = k in o ? fn(o[k], v, k) : v; return o; };
  const top = (a = [0, 0], b = [0, 0]) => { const x = a[0] + a[1], y = b[0] + b[1]; return x > y || (x === y && a[0] >= b[0]) ? a : b; };
  const small = (a, b) => (JSON.stringify(a) <= JSON.stringify(b) ? a : b); // hai bên ngang nhau: chọn theo một thứ tự cố định, để gộp chiều nào cũng như nhau
  const union = (a, b) => [...new Set([...a, ...b])];
  TT.better = (a, b) => !a || (b.passed !== a.passed ? b.passed : b.right / b.total !== a.right / a.total ? b.right / b.total > a.right / a.total : b.skip <= a.skip); // b có thay được a không
  // Hai bản của cùng một sự kiện: giữ bản đã đi xa hơn (đã trả lời thay vì bỏ qua, thử nhiều lần hơn, đã sửa đúng).
  const far = e => (e.firstResult === 'SKIPPED' ? 0 : 1) * 1e6 + (e.finalResult === 'CORRECT_AFTER_RETRY' ? 1e5 : 0) + e.attemptCount * 10 + (e.finalResult === 'REVEALED' ? 1 : 0);
  TT.mergeLog = (a, b) => { const m = new Map(a.map(e => [e.eventId, e])); for (const e of b) { const x = m.get(e.eventId); if (!x || far(e) > far(x)) m.set(e.eventId, e); } return [...m.values()].sort((x, y) => (x.timestamp < y.timestamp ? -1 : x.timestamp > y.timestamp ? 1 : x.eventId < y.eventId ? -1 : 1)); };
  // Hai máy học hai lượt khác nhau trong cùng ngày: đếm lại từ nhật ký đã gộp. Phần nào không còn nhật ký thì giữ số lớn hơn của hai bên.
  const lift = st => {
    const x = TT.fromLog(st.log), big = (o, p) => { for (const [k, v] of Object.entries(p)) o[k] = top(o[k], v); };
    for (const [d, v] of Object.entries(x.days)) { const at = (st.days[d] ||= { s: 0, k: {}, r: {} }); big(at.k, v.k); at.r ||= {}; for (const [k, n] of Object.entries(v.r)) at.r[k] = Math.max(at.r[k] || 0, n);
      // Câu một bên còn ghi “bỏ qua” mà bên kia đã trả lời: nếu nhật ký còn đủ của ngày đó thì theo nhật ký.
      if (at.r.SKIPPED && Object.entries(at.r).every(([k, n]) => k === 'SKIPPED' || k === 'CORRECT_AFTER_RETRY' || (v.r[k] || 0) >= n)) { if (v.r.SKIPPED) at.r.SKIPPED = v.r.SKIPPED; else delete at.r.SKIPPED; } }
    for (const [zh, v] of Object.entries(x.words)) if (st.words[zh]) big(st.words[zh], v);
    for (const [id, n] of Object.entries(x.wrong)) if (st.wrong[id]) st.wrong[id].n = Math.max(st.wrong[id].n, n);
    return st;
  };
  TT.merge = (a, b) => {
    // Bên nào có câu trả lời sau thì theo bên đó: so ngày trước, cùng ngày thì so giờ của câu cuối trong nhật ký.
    const times = (log, key) => { const m = {}; for (const e of log) if (e[key] && e.timestamp > (m[e[key]] || '')) m[e[key]] = e.timestamp; return m; };
    const word = [times(a.log, 'wordId'), times(b.log, 'wordId')], asked = [times(a.log, 'questionId'), times(b.log, 'questionId')];
    const newer = (p, q, [s, t], k) => { const u = s[k] || '', v = t[k] || ''; return p !== q ? (p > q ? 1 : -1) : u !== v ? (u > v ? 1 : -1) : 0; };
    const when = (st, zh) => st.words[zh]?.l || '', end = log => log.reduce((m, e) => (e.timestamp > m ? e.timestamp : m), ''), [p, q] = end(b.log) > end(a.log) ? [b, a] : [a, b]; // p: bên học gần đây hơn
    return lift(structuredClone({
      mock: mergeMock(a.mock, b.mock),
      // Đã đối chiếu chữ mẫu thì không cho quay về trạng thái chưa thấy đáp án.
      fills: both(a.fills || {}, b.fills || {}, (x, y) => {
        const delta = x.results.length - y.results.length || Number(x.shown) - Number(y.shown) || x.at - y.at;
        return delta ? (delta > 0 ? x : y) : small(x, y);
      }),
      // Cùng mã lượt chọn mảnh, giữ bản làm được nhiều câu hơn. Không cộng trùng.
      pieces: both(a.pieces || {}, b.pieces || {}, (x, y) => x.picks.length === y.picks.length
        ? (x.at === y.at ? small(x, y) : x.at > y.at ? x : y) : x.picks.length > y.picks.length ? x : y),
      // Một lượt tự viết có thể đã được tự đánh giá sau khi xuất bản sao lưu.
      writing: both(a.writing || {}, b.writing || {}, (x, y) =>
        (x.self === undefined) === (y.self === undefined) ? small(x, y) : x.self === undefined ? y : x),
      cards: both(a.cards, b.cards, (x, y, zh) => { const s = newer(when(a, zh), when(b, zh), word, zh), z = s > 0 ? x : s < 0 ? y : x.level !== y.level ? (x.level > y.level ? x : y) : x.due <= y.due ? x : y, miss = Math.max(x.miss || 0, y.miss || 0); return { level: z.level, due: z.due, ...(miss && { miss }) }; }),
      done: both(a.done, b.done, sooner), begun: both(a.begun, b.begun, sooner),
      skills: both(a.skills, b.skills, union), seen: both(a.seen, b.seen, union),
      tests: both(a.tests, b.tests, (x, y) => (!TT.better(x, y) ? x : TT.better(y, x) ? small(x, y) : y)),
      late: both(a.late, b.late, (x, y) => ({ ...(x.day !== y.day ? (y.day > x.day ? y : x) : (x.at || 0) !== (y.at || 0) ? ((y.at || 0) > (x.at || 0) ? y : x) : small(x, y)), n: Math.max(x.n, y.n) })),
      speak: both(a.speak, b.speak, (x, y) => (x.cv?.[0] === y.cv?.[0] ? both(x, y, (p, q, k) => (k === 'cv' ? p : Array.from({ length: Math.max(p.length, q.length) }, (_, i) => union(p[i] || '', q[i] || '').join('')))) : x)),
      last: p.last || q.last, start: p.start || q.start, from: p.from || q.from, place: p.place || q.place, pinyin: a.pinyin,
      words: both(a.words, b.words, (x, y, zh) => { const s = newer(x.l, y.l, word, zh), z = s > 0 ? x : s < 0 ? y : small(x, y), r = { a: sooner(x.a, y.a), l: later(x.l, y.l), q: Math.max(x.q, y.q), run: z.run, last: z.last }; for (const k of ['goi', 'xem']) if (x[k] || y[k]) r[k] = Math.max(x[k] || 0, y[k] || 0); for (const k of ABIL) if (x[k] || y[k]) r[k] = top(x[k], y[k]); return r; }),
      days: both(a.days, b.days, (x, y) => ({ s: Math.max(x.s, y.s), k: both(x.k, y.k, top), r: both(x.r || {}, y.r || {}, (p, q) => Math.max(p, q)) })),
      hist: [...new Map([...a.hist, ...b.hist].map(h => [h.id, h])).values()].sort((x, y) => (x.day !== y.day ? (x.day < y.day ? -1 : 1) : (x.at || 0) - (y.at || 0) || (x.id < y.id ? -1 : 1))),
      wrong: both(a.wrong, b.wrong, (x, y, id) => { const s = newer(later(x.last, x.rev), later(y.last, y.rev), asked, id), z = s > 0 ? x : s < 0 ? y : small(x, y), r = { ...z, last: later(x.last, y.last), first: sooner(x.first, y.first), n: Math.max(x.n, y.n), ok: Math.max(x.ok, y.ok) }; for (const k of ['goi', 'sua']) if (x[k] || y[k]) r[k] = Math.max(x[k] || 0, y[k] || 0); const rev = later(x.rev, y.rev); if (rev) r.rev = rev; return r; }),
      mix: both(a.mix, b.mix, (x, y) => Math.max(x, y)), fav: union(a.fav, b.fav), mine: union(a.mine, b.mine),
      notes: both(a.notes, b.notes, (x, y) => (x.includes(y) ? x : y.includes(x) ? y : [x, y].sort().join('\n').slice(0, CAP.note))),
      met: both(a.met, b.met, sooner), log: TT.mergeLog(a.log, b.log),
      set: a.set, plan: a.plan || b.plan,
    }));
  };
  // Vài con số để người học nhận ra bản sao lưu là của mình.
  TT.sum = st => ({ done: Object.keys(st.done).length, words: Object.keys(st.cards).length, days: Object.keys(st.days).length, tests: st.hist.length, wrong: Object.keys(st.wrong).length, notes: Object.keys(st.notes).length, fav: st.fav.length, writing: Object.keys(st.writing || {}).length, pieces: Object.keys(st.pieces || {}).length, fills: Object.keys(st.fills || {}).length });

  /* ---------- Phiên làm bài ---------- */
  // Một phiên: { key, id, cv, list, ans, todo, i, re, n, at }. ans[k] là {ok, p} khi đã trả lời, 's' khi bỏ qua, null khi chưa làm.
  // ans còn có r là kết quả lần đầu, f là kết quả cuối cùng (xem TT.RESULTS). tr đếm số lần thử của từng câu. w là lúc làm việc thật gần nhất, at là lúc ghi gần nhất.
  // todo là các câu của lượt đang làm, i là vị trí trong lượt. re giữ câu trả lời khi làm lại câu sai, không tính vào điểm.
  const KEEP = 520; // số phiên giữ lại, khoảng sáu, bảy phần cho mỗi bài trong 80 bài. Quá số này chỉ bỏ phiên chưa làm gì hoặc đã làm trọn, không bỏ phiên dở
  const fits = (r, key) => !!r && r.key === key && typeof r.id === 'string' && Array.isArray(r.list) && Array.isArray(r.ans) && r.ans.length === r.list.length && Array.isArray(r.todo) && r.todo.every(k => Number.isInteger(k) && k in r.list) && count(r.i) && r.i <= r.todo.length && !!r.re && typeof r.re === 'object';
  const LESS = { log: 300, hist: 200, wrong: 200 }; // mức cắt lịch sử khi máy hết chỗ
  // Trả các khóa về đúng chữ cũ, null là khi trước chưa có. Khóa nào trả về mà nhỏ đi thì đi trước để lấy chỗ cho khóa lớn lên. Mọi khóa từng nằm vừa với nhau nên cuối cùng luôn đủ chỗ.
  const putBack = (storage, list) => { let left = list.map(([k, v]) => [k, v, (v || '').length - (storage.getItem(k) || '').length]).sort((a, b) => a[2] - b[2]); for (let turn = 0; left.length && turn < 3; turn++) left = left.filter(([k, v]) => { try { if (v === null) storage.removeItem(k); else if (storage.getItem(k) !== v) storage.setItem(k, v); return false; } catch { return true; } }); return !left.length && list.every(([k, v]) => storage.getItem(k) === v); };
  const some = x => (Array.isArray(x) ? x.length > 0 : !!x);
  // Phiên có việc người học đã làm mà chưa xong. Dạng lạ thì coi là đang dở, để không bỏ nhầm.
  const busy = r => { if (r.ended || (r.closed && Array.isArray(r.ans) && !r.ans.includes('s'))) return false; const p = r.pad || {}; return !Array.isArray(r.ans) || !!(r.i || r.pos || r.ans.some(Boolean) || Object.keys(r.tr || {}).length || p.tried || p.typed || p.hint || some(p.tray) || some(p.picks)); };
  // Phần việc của một phiên, bỏ những gì tự đổi mỗi lần ghi hoặc sinh lại được. Hai bản giống nhau ở đây thì người học chưa làm gì thêm.
  const AUTO = ['n', 'at', 'w', 'resumed', 'qs'], work = r => (r ? JSON.stringify(r, (k, v) => (AUTO.includes(k) ? undefined : v)) : '');
  TT.runBusy = busy; TT.runWork = work;
  // Đề thi: mỗi câu một đáp án riêng, nên hai tab làm hai câu khác nhau thì giữ được cả hai. Cùng một câu thì theo bản đã nằm trên máy. Chỉ ghép khi hai tab còn ở cùng một phần thi.
  const SPOT = ['cv', 'seed', 'pos', 'section', 'review', 'deadline', 'closed'];
  const join = (from, mine, disk) => {
    if (!from || !mine.key.startsWith('thi-thu/') || disk.closed || [from, disk].some(x => !Array.isArray(x.ans) || !Array.isArray(x.flags) || x.id !== mine.id || x.ans.length !== mine.ans.length || SPOT.some(k => x[k] !== mine[k]))) return null;
    const pick = f => disk[f].map((x, i) => (JSON.stringify(x) === JSON.stringify(from[f][i]) ? mine[f][i] : x));
    return { ...mine, ...disk, ...(mine.qs && { qs: mine.qs }), i: mine.i, ans: pick('ans'), flags: pick('flags') };
  };
  const createRuns = storage => {
    // mem giữ bản mới nhất của tab này. late là các phiên mà lần ghi gần nhất không xuống được máy: với chúng, bản trong RAM mới hơn bản trên máy.
    const mem = new Map(), late = new Set(), copy = x => JSON.parse(JSON.stringify(x));
    // under: chữ trên máy mà bản của tab này dựa vào, ghi lại mỗi lần đọc và mỗi lần ghi. Chữ trên máy khác under nghĩa là tab khác đã ghi sau đó. Số lần ghi n không đủ để biết: hai tab cùng đi từ một bản thì n bằng nhau.
    // spare: phần chưa lưu được của tab này khi phải nhường cho bản của tab khác, để còn báo lại cho người học.
    const under = new Map(), spare = new Map(), text = key => { try { return storage.getItem(LATE + key) ?? storage.getItem(RUN + key); } catch { return null; } }, parse = raw => { try { return JSON.parse(raw); } catch { return null; } };
    const keys = () => { const ks = []; try { for (let i = 0; i < storage.length; i++) { const k = storage.key(i); if (k?.startsWith(RUN)) ks.push(k); else if (k?.startsWith(LATE)) ks.push(RUN+k.slice(LATE.length)); } } catch { /* bị chặn */ } return [...new Set(ks)]; };
    const disk = key => parse(text(key));
    // Bản đúng của một phiên lúc này. Chỉ xem, không đổi gì. mine: còn là bản trong RAM. joined: đã ghép với bản tab khác. lost: phần của tab này phải nhường chỗ.
    const judge = key => {
      const raw = text(key), d = parse(raw), m = mem.get(key);
      if (!d) return { raw, r: m ? copy(m) : null, mine: true };
      if (!m || !late.has(key)) return { raw, r: d };
      if (raw === under.get(key)) return { raw, r: copy(m), mine: true };
      const from = parse(under.get(key) ?? null); // bản chung mà hai tab cùng đi từ đó
      if (from && work(d) === work(from)) return { raw, r: copy(m), mine: true }; // tab khác chỉ mở ra xem
      if (from && work(m) === work(from)) return { raw, r: d };
      const both = join(from, m, d); return both ? { raw, r: copy(both), mine: true, joined: true } : { raw, r: d, lost: copy(m) };
    };
    const give = (key, lost) => { late.delete(key); mem.delete(key); if (lost) spare.set(key, lost); };
    const newest = key => judge(key).r;
    // Trang nhận bản này để làm tiếp, nên từ đây bản của tab dựa trên chữ đang có trên máy.
    const take = key => { const j = judge(key); if (late.has(key)) { if (j.mine) mem.set(key, copy(j.r)); else give(key, j.lost); } under.set(key, j.raw); return j; };
    // Khi cần chỗ thì chỉ bỏ phiên mới mở mà chưa làm gì, rồi tới phiên đã làm trọn. Cùng loại thì bỏ cái cũ nhất. Phiên đang dở là null: không bỏ.
    const rank = k => { try { const r = JSON.parse(storage.getItem(k)); return busy(r) ? null : [r.closed && !r.ended ? 1 : 0, r.at || 0, k]; } catch { return [0, 0, k]; } };
    // Phiên thi thử không bao giờ bị bỏ để lấy chỗ: đó có thể là nơi duy nhất còn điểm cũ. keep: các phiên phải giữ. gone nhận lại những gì đã bỏ, để trả về nếu rốt cuộc vẫn không ghi được.
    const dropOldest = (keep = [], gone) => { if (gone && unstash()) return true; gone ||= []; const ks = keys().filter(k => !keep.includes(k.slice(RUN.length)) && !k.startsWith(RUN + 'thi-thu/')).map(rank).filter(Boolean).sort((a, b) => a[0] - b[0] || a[1] - b[1]); if (!ks.length) return false; const k = ks[0][2]; gone.push([k, storage.getItem(k)]); storage.removeItem(k); return true; };
    const put = (key, text, keep) => {
      try {
        if (storage.getItem(PENDING)) {
          const ticket = LATE + key;
          storage.setItem(ticket,text);
          if (storage.getItem(ticket) !== text) return false;
          // Ngăn chính chỉ là bản sao khi giao dịch khác đang giữ quyền ghi.
          try { storage.setItem(RUN + key,text); } catch { /* đã có bản bền vững */ }
          // Hai tiến trình có thể thấy nhật ký ở thời điểm khác nhau.
          // Đọc lại sau khi tab nhập nhả khóa, kể cả khi không mở tab mới.
          if (globalThis.navigator?.locks) drainSoon(storage);
          else if (!storage.getItem(PENDING)) drain(storage);
          return true;
        }
        if (storage.getItem(LATE + key) !== null && !drain(storage)) return false;
      } catch { return false; }
      const gone = []; for (;;) try { storage.setItem(RUN + key, text); return storage.getItem(RUN + key) === text; } catch { let more = false; try { more = dropOldest([key, ...keep], gone); } catch { /* bị chặn */ } if (!more) { putBack(storage, gone); return false; } } };
    // Bản giữ chỉ cần khi có khóa của trình duyệt, tức là khi có thể có nhiều tab thật.
    const locks = globalThis.navigator?.locks, TAB = Math.random().toString(36).slice(2, 10), held = new Map(), at = key => GUARD + TAB + '/' + key;
    const wipe = (key, h) => { if (!h?.disk) return false; h.disk = false; try { storage.removeItem(at(key)); } catch { /* bị chặn */ } return true; };
    const letGo = key => { wipe(key, held.get(key)); held.delete(key); };
    const release = () => { for (const key of [...held.keys()]) letGo(key); };
    const unstash = () => { let any = false; for (const [key, h] of held) any = wipe(key, h) || any; return any; };
    const stash = () => { for (const [key, h] of held) try { storage.setItem(at(key), h.mark + '\n' + h.raw); h.disk = true; } catch { /* hết chỗ: còn bản trong RAM */ }
      try { while (keys().length + guards(storage).length > KEEP && dropOldest([...held.keys()])); } catch { /* bị chặn */ } };
    if (locks) globalThis.addEventListener?.('pagehide', stash); // chuyển sang tab khác thì tab này vẫn sống, bản trong RAM là đủ
    const look = () => {
      if (storage.getItem(PENDING)) return; // còn tab đang nhập: chưa kết luận được gì
      for (const [key, h] of held) {
        if (h.disk && storage.getItem(at(key)) === null) { held.delete(key); continue; } // tab ngủ lâu, tab khác đã nhận hộ
        const now = storage.getItem(RUN + key);
        const d = parsed(now); if (now === h.raw || holds(d, h) || !(moved(storage, h.mark) || older(d, h))) { if (--h.left <= 0) letGo(key); continue; }
        try { storage.setItem(RUN + key, h.raw); under.set(key, h.raw); } catch { /* hết chỗ: giữ tiếp, lần sau thử lại */ }
        h.left = 2; runs.tell?.();
      }
    };
    let watch = 0;
    const settle = () => { if (!watch) watch = setTimeout(() => { locks.request(PENDING, look).catch(() => {}).then(() => { watch = 0; if (held.size) settle(); }); }, SETTLE); };
    const now = () => { try { return mark(storage); } catch { return '?'; } };
    // m: dấu đọc trước khi ghi phiên, để không bỏ sót lần nhập chen vào giữa.
    // Phiên mới mở, chưa làm gì thì không có gì để mất nên không giữ.
    const worth = r => !!r && (busy(r) || !!r.closed || r.key.startsWith('thi-thu/'));
    const hold = (key, raw, m) => { if (!locks) return; if (!worth(parsed(raw))) return letGo(key); for (const old of [...held.keys()].slice(0, Math.max(0, held.size - GUARDS + 1))) if (old !== key) letGo(old); letGo(key); held.set(key, { raw, mark: m, at: parsed(raw)?.at, id: parsed(raw)?.id, left: 2, disk: false }); settle(); };
    const runs = {
      release, dropOldest, keys, disk, low: false, // low: lần ghi gần nhất phải ghi gọn, ghi nhờ, hoặc không ghi được
      late: () => [...late], // các phiên chưa ghi được xuống máy
      onDrop: null, // như store.onDrop, cho phiên người học làm xong hoặc bỏ
      tell: null, // trang gắn hàm vào đây để báo ngay khi tình trạng lưu thay đổi
      // marks: kèm cả dấu của lượt đã làm xong.
      all(marks) {
        const o = {};
        for (const key of new Set([...late, ...keys().map(k => k.slice(RUN.length))])) try { const r = newest(key); if ((marks && r?.ended && r.key === key) || (fits(r, key) && (r.i || r.pos || r.pad || r.ans.some(Boolean)))) o[key] = r; } catch { /* hỏng thì bỏ */ }
        return o;
      },
      load(key, cv) {
        const { r } = take(key);
        return fits(r, key) && (cv === undefined || r.cv === cv) ? r : null; // giáo trình đã đổi thì phiên cũ không dùng nữa
      },
      // idle: chỉ mở ra xem, chưa làm gì, nên không đổi thời điểm học gần nhất. keep: phiên khác không được bỏ để lấy chỗ.
      // lite: tên các phần sinh lại được, có thể không ghi khi hết chỗ. Ghi không được thì bản cũ trên máy còn nguyên, bản mới nằm trong RAM.
      save(r, idle, keep = [], lite = []) {
        const had = disk(r.key); if (!under.has(r.key)) under.set(r.key, text(r.key));
        r.n = Math.max(r.n || 0, had?.id === r.id ? had.n || 0 : 0) + 1; r.at = Date.now(); if (!idle) r.w = r.at; mem.set(r.key, copy(r));
        const m = now(), full = put(r.key, JSON.stringify(r), keep), ok = full || (lite.length > 0 && put(r.key, JSON.stringify(r, (k, v) => (lite.includes(k) ? undefined : v)), keep));
        if (ok) { late.delete(r.key); under.set(r.key, text(r.key)); hold(r.key, under.get(r.key), m); } else late.add(r.key);
        runs.low = !full; if (full && late.size) runs.flush(); runs.tell?.();
        if (ok && keys().length > KEEP) dropOldest([r.key, ...keep]);
        return ok;
      },
      // Có chỗ trở lại: ghi nốt các phiên còn kẹt trong RAM. Tab khác đã làm tiếp phiên nào thì bản của tab đó ở lại trên máy, không bị đè.
      // Trang đang mở phiên đó chưa biết, nên under giữ nguyên: lần bấm kế tiếp ahead() sẽ thấy khác và chuyển sang bản trên máy.
      flush() { for (const key of [...late]) { const j = judge(key); if (!j.r || !j.mine) { give(key, j.lost); continue; } const s = JSON.stringify(j.r), m = now(); if (put(key, s, [])) { late.delete(key); hold(key, s, m); mem.set(key, j.r); if (!j.joined) under.set(key, s); } } if (!late.size) runs.low = false; runs.tell?.(); },
      // Lấy ra một lần: phần của tab này đã phải nhường, để trang báo lại cho người học.
      yielded(key) { const r = spare.get(key) || null; spare.delete(key); return r; },
      forget(key) { if (key === undefined) { mem.clear(); late.clear(); under.clear(); spare.clear(); } else { mem.delete(key); late.delete(key); } runs.tell?.(); },
      // Lượt ôn đã xong: để lại một dấu nhỏ, tab khác đang mở lượt này biết mà không chấm lại.
      end(r) { runs.onDrop?.(r); runs.forget(r.key); letGo(r.key); try { storage.removeItem(LATE + r.key); storage.setItem(RUN + r.key, JSON.stringify({ key: r.key, id: r.id, ended: true, at: Date.now() })); } catch { this.drop(r.key); } },
      // Đồng bộ đưa bản đã gộp vào ngăn chính: từ đây không giữ hộ bản cũ nữa, nếu không nó đè lại bản đã gộp. Hết chỗ thì báo lỗi ra ngoài.
      adopt(key, r) { storage.setItem(RUN + key, JSON.stringify(r)); letGo(key); },
      // Bản mới hơn do tab khác ghi, dấu {ended} nếu tab khác đã làm xong, hoặc null.
      ahead(r) {
        const raw = text(r.key), d = parse(raw), known = under.has(r.key); if (d?.ended) return d;
        if (!d || (known && raw === under.get(r.key))) return null; // không ai ghi thêm từ lần đọc hoặc ghi gần nhất của tab này
        const { mine, joined } = judge(r.key), now = runs.load(r.key); // tab khác chỉ mở ra xem thì bản của tab này vẫn là mới nhất
        return now && (known ? !mine || joined : now.id !== r.id || (now.n || 0) > (r.n || 0)) ? now : null;
      },
      drop(key) { const r = runs.onDrop && disk(key); if (r) runs.onDrop(r); runs.forget(key); spare.delete(key); under.set(key, null); letGo(key); try { storage.removeItem(LATE + key); storage.removeItem(RUN + key); } catch { /* bị chặn */ } },
      clear(diskOnly) { if (!diskOnly) runs.forget(); release(); for (const k of keys()) try { storage.removeItem(k); } catch { /* bị chặn */ } },
    };
    return runs;
  };
}

/* Đồng bộ, phần tính toán: đổi tiến độ trên máy thành từng mục, biết mục nào chưa gửi, gộp mục tải về.
 * Không gọi mạng, không đọc bộ nhớ trình duyệt. Quy tắc từng loại mục: docs/sync/contract.md, mục 4 và 5.
 *   base  những gì máy chủ đang có theo lần gặp gần nhất: loại → mã → [rev, dấu của nội dung]. Dấu 0: đã xóa, hoặc bản trang này không dùng được.
 *   rows  số đếm theo ngày, theo từ, theo cặp nhầm, tách theo máy: loại → mã → { goc, <máy>: … }. Số hiện ra là tổng các dòng. */
{
  const TT = (globalThis.TT = globalThis.TT || {}), C = (TT.syncCore = {});
  const obj = x => (x && typeof x === 'object' && !Array.isArray(x) ? x : {}), copy = x => JSON.parse(JSON.stringify(x));

  /* ---------- Nội dung và dấu ---------- */
  const sorted = x => (Array.isArray(x) ? x.map(sorted) : x && typeof x === 'object' ? Object.fromEntries(Object.keys(x).sort().map(k => [k, sorted(x[k])])) : x);
  // Chữ của một mục, khóa xếp theo thứ tự cố định vì máy chủ đổi thứ tự khóa. Cơ sở dữ liệu không nhận ký tự rỗng và nửa biểu tượng cảm xúc bị cắt đôi, để nguyên thì cả lô bị từ chối.
  C.text = x => JSON.stringify(sorted(x)).replace(/\\\\|\\u(0000|d[89a-f][0-9a-f]{2})/g, (m, bad) => (!bad ? m : bad === '0000' ? '' : '\ufffd'));
  C.hash = s => { let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909); return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36); };
  // Phiên chỉ mở ra xem thì số lần ghi và giờ đổi, còn việc đã làm thì không.
  // Dấu của một gói luyện viết kèm số lượt trong gói, để biết ngăn ở máy có bị mất bớt không.
  C.mark = (kind, data) => C.hash(C.text(kind === 'run' ? JSON.parse(TT.runWork(data)) : data)) + (PACK[kind] ? '.' + Object.keys(obj(data.luot)).length : '');
  C.same = (kind, a, b) => C.mark(kind, a) === C.mark(kind, b);
  // Luyện viết: các lượt của một chữ, hoặc một nhóm chữ, đi chung một gói. Gửi từng lượt thì người học chăm sẽ chạm trần số mục của máy chủ.
  const PACK = { write: ['writing', x => x.zh], piece: ['pieces', x => String(x.group)], fill: ['fills', x => String(x.group)] };
  const packs = (kind, box) => { const o = {}; for (const [i, x] of Object.entries(box)) ((o[PACK[kind][1](x)] ||= { luot: {} }).luot[i] = x); return o; };
  const key = (kind, id) => kind + ' ' + id, cut = k => { const i = k.indexOf(' '); return [k.slice(0, i), k.slice(i + 1)]; };
  C.cut = cut;

  /* ---------- Số đếm theo từng máy ---------- */
  const FIELD = { day: 'days', word: 'words', mix: 'mix' }, ABIL = ['n', 'c', 'g', 'v', 't'], GOC = 'goc';
  // Một dòng số đếm thành các ô rời để cộng trừ được, và ngược lại. Ô của một máy có thể âm: câu bỏ qua ở máy kia, trả lời ở máy này.
  const cells = (kind, row) => {
    const o = {}, r = obj(row), put = (k, n) => { if (Number.isFinite(n) && n) o[k] = n; };
    if (kind === 'mix') put('n', typeof row === 'number' ? row : r.n);
    else if (kind === 'day') { put('s', r.s); for (const [k, p] of Object.entries(obj(r.k))) if (Array.isArray(p)) { put(`k.${k}.0`, p[0]); put(`k.${k}.1`, p[1]); } for (const [k, n] of Object.entries(obj(r.r))) put(`r.${k}`, n); }
    else { for (const k of ['q', 'goi', 'xem']) put(k, r[k]); for (const k of ABIL) if (Array.isArray(r[k])) { put(k + '.0', r[k][0]); put(k + '.1', r[k][1]); } }
    return o;
  };
  const build = (kind, c, more) => {
    if (kind === 'mix') return { n: c.n || 0 };
    if (kind === 'day') { const o = { s: c.s || 0, k: {}, r: {} }; for (const [k, n] of Object.entries(c)) { const [f, name, i] = k.split('.'); if (f === 'k') (o.k[name] ||= [0, 0])[i] = n; else if (f === 'r') o.r[name] = n; } return o; }
    const o = { a: more.a, l: more.l, q: c.q || 0, run: more.run || 0, last: more.last || 'q' }; for (const k of ['goi', 'xem']) if (c[k]) o[k] = c[k]; for (const k of ABIL) if (c[k + '.0'] || c[k + '.1']) o[k] = [c[k + '.0'] || 0, c[k + '.1'] || 0]; return o;
  };
  const sum = list => { const o = {}; for (const c of list) for (const [k, n] of Object.entries(c)) if (!(o[k] = (o[k] || 0) + n)) delete o[k]; return o; };
  const each = (a, b, fn) => { const o = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const n = fn(a[k] || 0, b[k] || 0, k); if (n) o[k] = n; } return o; };
  const wordMore = rows => { const xs = Object.entries(rows).filter(([, r]) => r.a && r.l); if (!xs.length) return {}; const [, z] = xs.reduce((p, q) => (q[1].l > p[1].l || (q[1].l === p[1].l && (p[0] === GOC || (q[0] !== GOC && q[0] > p[0]))) ? q : p)); return { a: xs.map(([, r]) => r.a).sort()[0], l: z.l, run: z.run, last: z.last }; };
  // Số hiện ra từ các dòng, đúng dạng của js/store.js.
  C.total = (kind, rows) => {
    const c = sum(Object.values(rows).map(r => cells(kind, r))); for (const k of Object.keys(c)) if (c[k] < 0) delete c[k]; if (c.s > 86400) c.s = 86400;
    const o = build(kind, c, kind === 'word' ? wordMore(rows) : null); return kind === 'mix' ? o.n : o;
  };
  const DOWN = k => k === 'r.SKIPPED'; // chỉ ô này giảm được: câu bỏ qua nay đã trả lời
  // Phần học thêm trên máy này từ lần trước vào dòng của máy này. imported: máy vừa nhập hoặc hoàn tác một bản sao lưu, thì phần chênh vào dòng gốc, kể cả âm, để tổng đúng bằng số đang hiện.
  C.fold = (state, rows, dev, imported) => {
    for (const [kind, f] of Object.entries(FIELD)) {
      const box = (rows[kind] ||= {});
      for (const [id, now] of Object.entries(state[f])) {
        const old = (box[id] ||= {}), a = cells(kind, now), who = imported ? GOC : dev, had = cells(kind, old[who]), rest = sum(Object.entries(old).filter(([w]) => w !== who).map(([, r]) => cells(kind, r)));
        const next = each(a, rest, (x, y, k) => (imported || DOWN(k) ? x - y : Math.max(x - y, had[k] || 0))); for (const [k, n] of Object.entries(had)) if (!(k in a) && !(k in rest)) next[k] = imported || DOWN(k) ? 0 : n;
        for (const k of Object.keys(next)) if (!next[k]) delete next[k];
        if (Object.keys(old).length && C.text(next) === C.text(had)) continue;
        old[who] = build(kind, next, kind === 'word' && { a: now.a, l: now.l, run: now.run, last: now.last });
      }
    }
    return rows;
  };
  const larger = (kind, a, b) => (!a ? b : !b ? a : build(kind, each(cells(kind, a), cells(kind, b), (p, q) => Math.max(p, q)), kind === 'word' && wordMore({ x: a, y: b })));
  // Các dòng khi gộp từ đầu: lấy của máy chủ, riêng dòng gốc và dòng của máy này thì từng ô lấy số lớn hơn. Phần chưa vào dòng nào (lần đầu nhập thì là tất cả) tính vào dòng gốc.
  C.rebase = (state, server, mine, dev) => { const own = C.fold(state, copy(mine), dev, true); for (const kind of Object.keys(FIELD)) for (const [id, r] of Object.entries(own[kind])) for (const who of [GOC, dev]) if (r[who]) { const o = (server[kind] ||= {})[id] ||= {}; o[who] = larger(kind, o[who], r[who]); } return server; };
  // Ghi dở: các dòng mới đã xuống máy mà không rõ tiến độ đã xuống chưa. Từ nào, ngày nào đang hiện đủ số mới thì nhận dòng mới, còn không thì giữ dòng cũ.
  C.resume = (state, rows, fresh) => {
    for (const [kind, box] of Object.entries(fresh)) for (const [id, r] of Object.entries(box)) {
      const now = state[FIELD[kind]][id]; if (now === undefined) continue; const a = cells(kind, now), z = cells(kind, C.total(kind, r)), old = cells(kind, C.total(kind, rows[kind]?.[id] || {})), up = Object.keys(z).filter(k => !DOWN(k) && z[k] > (old[k] || 0)), gap = c => Math.abs((a['r.SKIPPED'] || 0) - (c['r.SKIPPED'] || 0));
      if (up.length ? up.every(k => (a[k] || 0) >= z[k]) : gap(z) <= gap(old)) (rows[kind] ||= {})[id] = r;
    }
    return rows;
  };
  // Cũng vậy với các bản khác của ghi chú: bản chính đã đổi thì bản bị thay phải còn ở đây.
  C.resumeAlt = (state, alt, fresh) => { for (const [id, x] of Object.entries(fresh)) if (state.notes[id] === x.text) { if (x.khac) alt[id] = x.khac; else delete alt[id]; } return alt; };
  C.newAlt = (state, old, next) => { const o = {}; for (const id of new Set([...Object.keys(old), ...Object.keys(next)])) if (C.text(old[id] ?? null) !== C.text(next[id] ?? null)) o[id] = { text: state.notes[id] ?? null, khac: next[id] }; return o; };
  C.newRows = (old, next) => { const o = {}; for (const [kind, box] of Object.entries(next)) for (const [id, r] of Object.entries(box)) if (C.text(r) !== C.text(old[kind]?.[id] ?? null)) (o[kind] ||= {})[id] = r; return o; };
  // Đưa số hiện ra về đúng tổng các dòng.
  C.show = (state, rows) => { for (const [kind, f] of Object.entries(FIELD)) for (const [id, r] of Object.entries(obj(rows[kind]))) if (Object.keys(r).length) state[f][id] = C.total(kind, r); return state; };

  /* ---------- Tiến độ thành từng mục ---------- */
  const PREF = { last: '', start: '', from: '', place: '', pinyin: true }, SET = { min: 15, speed: 1 };
  const MAPS = { card: 'cards', test: 'tests', late: 'late', wrong: 'wrong', speak: 'speak' }, DAYS = { done: 'done', begun: 'begun', met: 'met' }, PARTS = { skill: 'skills', seen: 'seen' };
  C.runId = r => `${r.key}#${r.id}`;
  const runKey = id => id.slice(0, id.indexOf('#')), isBranch = id => id.includes('~');
  C.runKey = runKey;
  const worth = r => !!r && !r.ended && Array.isArray(r.ans) && !!(r.i || r.pos || r.pad || r.closed || r.ans.some(Boolean)); // phiên mới mở, chưa làm gì thì không gửi
  // runs: phiên đang nằm ở ngăn chính của từng bài. extra: các bản khác của phiên, chờ người học chọn. alt: các bản khác của ghi chú.
  C.view = ({ state, runs = {}, extra = {}, alt = {}, rows = {}, dev, base = {} }) => {
    const v = new Map(), put = (kind, id, data) => { if (id && id.length <= 200) v.set(key(kind, id), data); };
    for (const kind of Object.keys(FIELD)) for (const [id, r] of Object.entries(obj(rows[kind]))) for (const who of [GOC, dev]) if (r[who]) put(kind, `${id}/${who}`, r[who]);
    for (const [k, f] of Object.entries(DAYS)) for (const [id, day] of Object.entries(state[f])) put(k, id, { day });
    for (const [k, f] of Object.entries(PARTS)) for (const [id, parts] of Object.entries(state[f])) put(k, id, { parts });
    for (const [k, f] of Object.entries(MAPS)) for (const [id, x] of Object.entries(state[f])) put(k, id, x);
    for (const k of ['fav', 'mine']) for (const id of state[k]) put(k, id, {});
    for (const [id, text] of Object.entries(state.notes)) { const khac = (alt[id] || []).filter(x => x.text !== text); put('note', id, { text, ...(khac.length && { khac }) }); }
    for (const [k, d] of [...Object.entries(PREF).map(([k, d]) => [k, d, state[k]]), ...Object.entries(SET).map(([k, d]) => [k, d, state.set[k]])].map(([k, d, x]) => [k, { d, x }])) if (d.x !== d.d || base.pref?.[k]) put('pref', k, { v: d.x });
    if (state.plan) put('plan', state.plan.day, { min: state.plan.min, items: state.plan.items });
    for (const h of state.hist) put('hist', h.id, h);
    for (const [lv, xs] of Object.entries(state.mock)) for (const h of xs) put('mock', `${lv}/${h.id}`, h);
    for (const r of Object.values(runs)) if (worth(r)) put('run', C.runId(r), r);
    for (const [id, r] of Object.entries(extra)) put('run', id, r);
    for (const e of state.log) put('event', e.eventId, e);
    for (const [k, [f]] of Object.entries(PACK)) for (const [id, x] of Object.entries(packs(k, obj(state[f])))) put(k, id, x);
    return v;
  };
  // Ngược lại: các mục tải về thành dữ liệu thô, rồi qua đúng bộ lọc của js/store.js. Nội dung từ máy chủ chưa ai lọc.
  const raw = items => {
    const o = { cards: {}, done: {}, begun: {}, met: {}, skills: {}, seen: {}, speak: {}, tests: {}, late: {}, wrong: {}, notes: {}, fav: [], mine: [], hist: [], mock: {}, log: [], set: {}, words: {}, days: {}, mix: {}, writing: {}, pieces: {}, fills: {}, v: TT.VERSION };
    for (const { kind, id, data } of items) {
      const d = obj(data);
      if (DAYS[kind]) o[DAYS[kind]][id] = d.day; else if (PARTS[kind]) o[PARTS[kind]][id] = d.parts; else if (MAPS[kind]) o[MAPS[kind]][id] = d;
      else if (PACK[kind]) { const [f, of] = PACK[kind]; for (const [i, x] of Object.entries(obj(d.luot))) if (of(obj(x)) === id) o[f][i] = x; }
      else if (kind === 'fav' || kind === 'mine') o[kind].push(id); else if (kind === 'note') o.notes[id] = d.text;
      else if (kind === 'hist') { if (d.id === id) o.hist.push(d); } else if (kind === 'event') { if (d.eventId === id) o.log.push(d); }
      else if (kind === 'mock') { const [lv, ...x] = id.split('/'); if (d.id === x.join('/')) (o.mock[lv] ||= []).push(d); }
      else if (kind === 'pref') { if (Object.hasOwn(SET, id)) o.set[id] = d.v; else if (Object.hasOwn(PREF, id)) o[id] = d.v; }
    }
    return o;
  };
  const cleaned = items => { const o = raw(items); return TT.clean(o, o, TT.VERSION); };
  const rowsOf = (kind, id, data) => { // một dòng số đếm tải về, lọc từng ô
    const f = FIELD[kind], n = kind === 'day' ? /^(k\.(nghe|noi|doc|viet|np|the|on|loi)\.[01]|r\.[A-Z_]+|s)$/ : /./, c = cells(kind, data), ok = {}; for (const [k, x] of Object.entries(c)) if (n.test(k) && Number.isInteger(x) && Math.abs(x) < 1e9) ok[k] = x;
    const shape = TT.clean(null, { [f]: { [id]: kind === 'mix' ? 1 : kind === 'day' ? {} : data }, v: TT.VERSION }, TT.VERSION)[f][id]; return shape === undefined ? null : build(kind, ok, shape);
  };
  C.fromItems = items => { // dựng tiến độ chỉ từ các mục của máy chủ, để đếm và cho xem trước
    const live = items.filter(x => !x.deleted), st = cleaned(live), rows = {}; for (const x of live) if (FIELD[x.kind]) { const i = x.id.lastIndexOf('/'), r = rowsOf(x.kind, x.id.slice(0, i), x.data); if (r) ((rows[x.kind] ||= {})[x.id.slice(0, i)] ||= {})[x.id.slice(i + 1)] = r; }
    return C.show(st, rows);
  };

  /* ---------- Còn gì chưa gửi ---------- */
  // Mục có ở máy chủ mà máy này không còn, người học cũng không bỏ: ngăn bị hỏng, hoặc vừa nhập, hoàn tác. Khi đó phải tải lại từ đầu chứ không được xóa ở máy chủ.
  const KEPT = ['done', 'begun', 'met', 'card', 'skill', 'seen', 'speak', 'test', 'late', 'fav', 'mine', 'note'];
  const fewer = (kind, view, [id, [, h]]) => !!h && Object.keys(obj(view.get(key(kind, id))?.luot)).length < +String(h).split('.')[1]; // gói còn đó mà thiếu lượt thì cũng là mất, gửi lên sẽ đè bản đủ ở máy chủ
  C.missing = (view, base, drops, rows, state) => Object.keys(PACK).some(kind => Object.entries(obj(base[kind])).some(x => fewer(kind, view, x))) || KEPT.some(kind => Object.entries(obj(base[kind])).some(([id, [, h]]) => h && !view.has(key(kind, id)) && !drops.has(key(kind, id)))) || Object.entries(FIELD).some(([kind, f]) => Object.entries(obj(rows[kind])).some(([id, r]) => Object.keys(r).length && state[f][id] === undefined));
  // Trả về các mục cần gửi. Số đếm đi trước nhật ký: máy khác đếm lại từ nhật ký, nên không được thấy câu mà chưa thấy số đếm của câu đó.
  const FIRST = { day: 0, word: 0, mix: 0, event: 2 }, order = k => FIRST[k] ?? 1;
  // Mục người học đã bỏ và máy này đúng là không còn. Phiên thì có thể còn một bản khác đang chờ chọn: bản đó không phải bản đã bỏ.
  C.dropped = (k, view, runs) => { const [kind, id] = cut(k), r = kind === 'run' && runs[runKey(id)]; return !view.has(k) || (!!r && r.ended && C.runId(r) === id); };
  C.changes = (view, base, drops, runs, stuck = {}) => {
    const out = [], at = (kind, id) => base[kind]?.[id];
    for (const [k, data] of view) { const [kind, id] = cut(k), b = at(kind, id), h = C.mark(kind, data); if ((!b || b[1] !== h) && stuck[k] !== h) out.push({ kind, id, baseRev: b?.[0] || 0, data, h }); }
    const gone = new Set(drops); for (const [id, b] of Object.entries(obj(base.run))) if (b[1] && !isBranch(id) && runs[runKey(id)] && C.runId(runs[runKey(id)]) !== id) gone.add(key('run', id)); // ngăn của bài đã có lượt khác: lượt cũ đã bỏ
    for (const k of gone) { const [kind, id] = cut(k), b = at(kind, id); if (b?.[1] && C.dropped(k, view, runs)) out.push({ kind, id, baseRev: b[0], deleted: true }); }
    return out.sort((x, y) => order(x.kind) - order(y.kind));
  };

  /* ---------- Gộp mục tải về ---------- */
  // Hai bản của một lượt luyện viết. Một bên chỉ đi xa hơn thì theo quy tắc gộp của js/store.js. Hai máy làm tiếp theo hai hướng thì giữ bản máy chủ, phần khác của máy này, tính từ câu bắt đầu khác, thành một lượt riêng.
  const STEP = { pieces: 'picks', fills: 'results' };
  const lay = (f, box, i, mine) => {
    const srv = box[i]; if (!srv) { box[i] = mine; return; } if (C.text(srv) === C.text(mine)) return;
    const s = STEP[f], a = s && mine[s], b = s && srv[s]; let n = 0; if (s && mine.order === srv.order) while (n < a.length && n < b.length && a[n] === b[n]) n++; else n = Infinity;
    if (!s || n >= Math.min(a.length, b.length)) { box[i] = TT.merge({ ...TT.blank(), [f]: { [i]: mine } }, { ...TT.blank(), [f]: { [i]: srv } })[f][i]; return; }
    // Mã tính từ chỗ tách, không từ độ dài, nên gộp lại lần nữa hay làm tiếp phần tách ra vẫn là một lượt đó.
    lay(f, box, `${i.slice(0, 3)}n-${C.hash([i, n, a[n]].join(' '))}`, { ...mine, order: mine.order.slice(n), [s]: a.slice(n), ...(mine.times && { times: mine.times.slice(n) }) });
  };
  const noteOf = d => ({ text: d.text, khac: (Array.isArray(d.khac) ? d.khac : []).filter(x => typeof x?.text === 'string' && x.text.trim()).slice(0, 20).map(x => ({ text: x.text.slice(0, 1000), may: String(x.may || '').slice(0, 64) })) });
  // Ngày nằm quá hôm nay của máy chủ một ngày là do đồng hồ sai: khi so ai mới hơn thì coi như không biết ngày.
  const sane = (st, top) => { const o = { ...st, words: {}, log: st.log.filter(e => e.timestamp.slice(0, 10) <= top) }; for (const [id, w] of Object.entries(st.words)) o.words[id] = w.l > top ? { ...w, l: '' } : w; return o; };
  /* local: { state, runs, extra, alt, rows, dev, base, drops }, đã gọi C.fold. items: theo rev tăng dần. today: ngày của máy chủ.
   * Trả về bản mới của từng phần, và taken: các mục đã lấy nguyên từ máy chủ. Không sửa dữ liệu đưa vào, trừ rows đã chép trước. */
  C.apply = (local, items, { today, ok }) => {
    const top = TT.addDays(today, 1), { dev } = local, state = copy(local.state), rows = copy(local.rows), alt = copy(local.alt), base = copy(local.base), runs = { ...local.runs }, extra = { ...local.extra }, drops = new Set(local.drops), view = C.view(local), taken = [], now = Date.now(); let twin = '';
    const at = (kind, id) => base[kind]?.[id], set = (x, h) => { (base[x.kind] ||= {})[x.id] = [x.rev, h]; };
    const fresh = [...new Map(items.filter(x => x.rev > (at(x.kind, x.id)?.[0] || 0)).map(x => [key(x.kind, x.id), x])).values()].sort((x, y) => x.rev - y.rev);
    const dirty = new Set(fresh.filter(x => { const k = key(x.kind, x.id), b = at(x.kind, x.id); return view.has(k) && (!b || b[1] !== C.mark(x.kind, view.get(k))); }).map(x => key(x.kind, x.id)));
    const live = fresh.filter(x => !x.deleted), R = cleaned(live), D = live.filter(x => dirty.has(key(x.kind, x.id)));
    for (const x of fresh) if (FIELD[x.kind]) { // số đếm
      const i = x.id.lastIndexOf('/'), id = x.id.slice(0, i), who = x.id.slice(i + 1); if (i < 1 || x.deleted) { set(x, 0); continue; }
      const r = rowsOf(x.kind, id, x.data); if (!r) { set(x, 0); continue; }
      const own = (rows[x.kind] ||= {})[id] ||= {};
      // Dòng của máy này chỉ máy này ghi. Có bản mới hơn thì trình duyệt này đã bị chép sang máy khác cùng mã: từ nay dùng mã mới, phần hơn tính vào dòng mới.
      if (who === dev && local.spare && at(x.kind, x.id)?.[0] && at(x.kind, x.id)[1] !== C.mark(x.kind, x.data)) { twin = local.spare; const more = own[who] ? each(cells(x.kind, own[who]), cells(x.kind, r), (p, q) => Math.max(p - q, 0)) : {}; if (Object.keys(more).length) own[twin] = build(x.kind, more, own[who]); own[who] = r; continue; }
      if (who === GOC || who === dev) { set(x, C.mark(x.kind, x.data)); own[who] = larger(x.kind, own[who], r); } else own[who] = r;
    }
    const merged = D.length || live.some(x => x.kind === 'mock') ? (() => { // các loại gộp như khi nhập bản sao lưu
      const words = {}; for (const x of D) if (x.kind === 'card') { const r = Object.fromEntries(Object.entries(obj(rows.word?.[x.id])).filter(([w]) => w !== dev)); if (Object.keys(r).length) words[x.id] = C.total('word', r); }
      return TT.merge(sane(state, top), sane({ ...R, words }, top));
    })() : null;
    for (const x of fresh) {
      const { kind, id } = x, k = key(kind, id), d = dirty.has(k); if (FIELD[kind]) continue;
      if (kind === 'run') continue;
      if (PACK[kind]) { // chỉ thêm, không bao giờ bỏ lượt nào
        const f = PACK[kind][0], got = x.deleted ? null : packs(kind, R[f])[id]; if (!got) { set(x, 0); continue; }
        const box = { ...got.luot }; for (const [i, r] of Object.entries(obj(view.get(k)?.luot))) lay(f, box, i, r);
        Object.assign(state[f], box); if (C.text(box) === C.text(got.luot)) taken.push(x); else set(x, C.mark(kind, x.data)); continue;
      }
      if (x.deleted) {
        if (kind === 'note' && d) { set(x, 0); continue; } // sửa thắng xóa
        drops.delete(k); set(x, 0);
        if (kind === 'fav' || kind === 'mine') state[kind] = state[kind].filter(w => w !== id); else if (kind === 'note') { delete state.notes[id]; delete alt[id]; } else if (MAPS[kind]) delete state[MAPS[kind]][id];
        continue;
      }
      const field = DAYS[kind] || PARTS[kind] || MAPS[kind], h = C.mark(kind, x.data);
      if (drops.has(k) && !view.has(k)) { if (kind !== 'note') { set(x, h); continue; } drops.delete(k); } // đang chờ gửi lệnh bỏ: ghi chú đã sửa thì giữ bản sửa, loại khác thì vẫn bỏ
      if (field) {
        if (R[field][id] === undefined) { set(x, 0); continue; }
        if (d) { set(x, h); let z = merged[field][id]; if (kind === 'late') { const a = state.late[id], b = R.late[id]; if ((a.day > top) !== (b.day > top)) z = { ...(a.day > top ? b : a), n: Math.max(a.n, b.n) }; } state[field][id] = z; } else { state[field][id] = R[field][id]; taken.push(x); }
      } else if (kind === 'fav' || kind === 'mine') { if (!R[kind].includes(id)) { set(x, 0); continue; } if (!state[kind].includes(id)) state[kind].push(id); set(x, h); }
      else if (kind === 'note') {
        if (R.notes[id] === undefined) { set(x, 0); continue; } const t = noteOf({ ...x.data, text: R.notes[id] });
        if (!d) { state.notes[id] = t.text; if (t.khac.length) alt[id] = t.khac; else delete alt[id]; taken.push(x); continue; }
        const mine = view.get(k), rest = new Map(); for (const y of [...t.khac, { text: mine.text, may: dev }, ...(mine.khac || [])]) if (y.text !== t.text && !rest.has(y.text)) rest.set(y.text, y);
        set(x, h); state.notes[id] = t.text; if (rest.size) alt[id] = [...rest.values()]; else delete alt[id];
      } else if (kind === 'event') { const e = R.log.find(y => y.eventId === id); if (!e) { set(x, 0); continue; } set(x, h); if (!d) taken.push(x); }
      else if (kind === 'hist') { const e = R.hist.find(y => y.id === id); if (!e) { set(x, 0); continue; } taken.push(x); }
      else if (kind === 'mock') { set(x, h); }
      else if (kind === 'plan') {
        const p = TT.clean(null, { plan: { ...x.data, day: id }, v: TT.VERSION }, TT.VERSION).plan, mine = state.plan; if (!p || id > top || (mine && mine.day > id)) { set(x, 0); continue; }
        if (!d || mine.day !== id) { state.plan = p; taken.push(x); continue; }
        const by = new Map(p.items.map(i => [i.taskId, i])); for (const i of mine.items) { const y = by.get(i.taskId); if (!y) by.set(i.taskId, i); else if (i.off) by.set(i.taskId, { ...y, off: true }); } set(x, h); state.plan = { ...p, items: [...by.values()] };
      } else if (kind === 'pref') { set(x, h); if (d) continue; if (Object.hasOwn(SET, id)) state.set[id] = R.set[id]; else if (Object.hasOwn(PREF, id)) state[id] = R[id]; taken.push(x); }
      else set(x, 0); // loại của bản trang mới hơn
    }
    // Lịch sử và nhật ký: cùng mã thì lấy bản tải về nếu máy này chưa sửa gì, còn không thì theo quy tắc gộp.
    const list = (mine, got, id, kind) => { const m = new Map(mine.map(y => [y[id], y])); for (const y of got) if (kind === 'hist' || !dirty.has(key(kind, y[id]))) m.set(y[id], y); return [...m.values()]; };
    if (R.hist.length) state.hist = TT.merge({ ...TT.blank(), hist: list(state.hist, R.hist, 'id', 'hist') }, TT.blank()).hist;
    if (R.log.length) state.log = TT.mergeLog(list(state.log, R.log, 'eventId', 'event'), R.log);
    if (merged) state.mock = merged.mock;
    // Phiên làm dở: xóa trước, để chỗ cho lượt mới của cùng bài.
    const sent = new Set(fresh.filter(x => x.kind === 'run').map(x => x.id)), branch = (id, rev, r) => { const to = `${id}~${dev.slice(0, 8)}-${rev}`; return sent.has(to) || (extra[to] && !C.same('run', extra[to], r)) ? `${to}-${C.mark('run', r)}` : to; }; // gộp lại từ đầu thì cùng một rev có thể tách nhánh hai lần
    for (const x of fresh.filter(x => x.kind === 'run').sort((x, y) => !!y.deleted - !!x.deleted || x.rev - y.rev)) {
      const { id } = x, k = key('run', id), slot = runKey(id), cur = runs[slot], here = !isBranch(id) && cur && C.runId(cur) === id && !cur.ended, mine = here ? cur : extra[id], d = dirty.has(k);
      if (x.deleted) { if (mine && d) { set(x, 0); continue; } drops.delete(k); delete base.run?.[id]; if (here) runs[slot] = { key: slot, id: cur.id, ended: true, at: now }; else delete extra[id]; continue; }
      if (!slot || !ok(x.data, slot)) { set(x, 0); continue; }
      const same = mine && C.same('run', mine, x.data); set(x, C.mark('run', x.data)); drops.delete(k); if (same) continue;
      if (mine && d) extra[branch(id, x.rev, mine)] = mine; // hai máy cùng sửa một lượt: giữ cả hai để người học chọn
      if (here) runs[slot] = x.data; else if (!isBranch(id) && !extra[id] && (!cur || !TT.runBusy(cur))) runs[slot] = x.data; else extra[id] = x.data;
    }
    C.show(state, rows);
    return { state, rows, alt, base, runs, extra, drops, taken, dev: twin || dev };
  };
  // Sau khi lưu xong: dấu của mục lấy nguyên từ máy chủ là dấu của bản đã qua bộ lọc, nếu không thì máy này sẽ gửi ngược bản đã lọc. Mục không còn trên máy (lịch sử bị cắt) thì bỏ khỏi base.
  C.seal = (base, taken, view) => {
    for (const x of taken) { const d = view.get(key(x.kind, x.id)); (base[x.kind] ||= {})[x.id] = [x.rev, d === undefined ? 0 : C.mark(x.kind, d)]; }
    for (const kind of ['event', 'hist', 'mock', 'wrong', 'plan']) for (const id of Object.keys(obj(base[kind]))) if (!view.has(key(kind, id)) && base[kind][id][1]) delete base[kind][id];
    return base;
  };
}

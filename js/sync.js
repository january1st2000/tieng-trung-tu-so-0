/* Đồng bộ nhiều máy: đăng nhập, gửi, tải. Chỉ chạy khi js/sync-config.js có cấu hình và người học đã đồng ý.
 * Học ở chế độ khách thì dữ liệu nằm ở các ngăn như cũ. Mỗi tài khoản có ngăn riêng tieng-trung-tk/<tài khoản>/…, nên đăng nhập không đụng tới dữ liệu khách.
 * Không có hàng đợi riêng: mục chưa gửi là mục trên máy khác với lần gặp máy chủ gần nhất (meta.base), nên lưu bài xong là đã vào hàng đợi. Người học bỏ mục nào thì có dấu riêng (DROP).
 * Đặc tả: docs/sync/contract.md. Cách chạy, cách tắt: docs/sync/web.md. */
{
  const TT = (globalThis.TT = globalThis.TT || {}), C = TT.syncCore;
  const ACTIVE = 'tieng-trung-tk-dang-dung', SESSION = 'tieng-trung-tk-phien', HOLD = 'tieng-trung-tk/', META = 'tieng-trung-dong-bo', DROP = 'tieng-trung-bo/', EXTRA = 'tieng-trung-nhanh/';
  const BATCH = 200, CHARS = 120000, BIG = 200000, WAIT = 150, QUIET = 4000, EVERY = 60000;
  const parse = s => { try { return JSON.parse(s); } catch { return null; } }, sleep = ms => new Promise(k => setTimeout(k, ms));
  const bytes = s => new TextEncoder().encode(s).length, random = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), x => 'abcdefghijklmnopqrstuvwxyz234567'[x & 31]).join('');
  const FULL = () => Object.assign(Error('Máy hết chỗ lưu'), { code: 'day' });
  const keysOf = s => Array.from({ length: s.length }, (_, i) => s.key(i));

  /* ---------- Ngăn riêng của từng tài khoản ---------- */
  const box = (disk, uid) => {
    const at = HOLD + uid + '/', mine = () => keysOf(disk).filter(k => k?.startsWith(at));
    return { uid, get length() { return mine().length; }, key: i => mine()[i]?.slice(at.length) ?? null, getItem: k => disk.getItem(at + k), setItem: (k, v) => disk.setItem(at + k, v), removeItem: k => disk.removeItem(at + k) };
  };
  const readMeta = b => parse(b.getItem(META)), empty = b => { for (const k of keysOf(b)) b.removeItem(k); };
  // Trang mở lên thì dùng ngăn nào. Gọi trước khi dựng store. Đồng bộ đang tắt thì vẫn mở đúng tiến độ của tài khoản đang dùng, chỉ không gửi.
  let disk = null, home = null;
  TT.openBox = d => { disk = d; try { const uid = d.getItem(ACTIVE); if (uid) { const b = box(d, uid); if (readMeta(b)?.consent) return (home = b); } } catch { /* trình duyệt chặn */ } return d; };
  // Tên ngăn như js/store.js gọi, hoặc null khi ngăn đó thuộc về người khác.
  TT.plainKey = k => (k === null ? null : home ? (k.startsWith(HOLD + home.uid + '/') ? k.slice(HOLD.length + home.uid.length + 1) : '') : k);

  TT.createSync = ({ store, changed = () => {}, told = () => {}, reload = () => location.reload(), fetcher = (...x) => fetch(...x), config = TT.SYNC, wait = WAIT }) => {
    const on = !!(config?.url && config?.key && globalThis.navigator?.locks && disk), uid = home?.uid || null, TAB = random(6);
    let status = { phase: 'nghi', text: '' }, waiting = null, remote, stop = new AbortController(), timer = 0, tries = 0, halted = false, leader = false;
    const say = (phase, text = '') => { status = { phase, text }; told(); };
    const session = () => parse(disk.getItem(SESSION)), put = (k, v) => { disk.setItem(k, v); if (disk.getItem(k) !== v) throw FULL(); };

    /* ---------- Gọi mạng ---------- */
    const fail = (code, more) => Object.assign(Error(code), { code, ...more });
    const http = async (path, { body, token, method = 'POST', signal = stop.signal } = {}) => {
      const late = new AbortController(), t = setTimeout(() => late.abort(), 30000), end = () => late.abort(); signal?.addEventListener('abort', end);
      try {
        const r = await fetcher(config.url.replace(/\/$/, '') + path, { method, signal: late.signal, cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer', headers: { apikey: config.key, ...(token && { Authorization: 'Bearer ' + token }), ...(body !== undefined && { 'Content-Type': 'application/json' }) }, ...(body !== undefined && { body: typeof body === 'string' ? body : JSON.stringify(body) }) });
        const text = await r.text(); return { status: r.status, json: parse(text) };
      } catch { throw fail(signal?.aborted ? 'huy' : 'mang'); } finally { clearTimeout(t); signal?.removeEventListener('abort', end); }
    };
    const keep = (j, old) => { const s = { uid: j.user?.id || old?.uid, email: j.user?.email || old?.email || '', access: j.access_token, refresh: j.refresh_token, exp: Date.now() + (j.expires_in || 3600) * 1000 }; put(SESSION, JSON.stringify(s)); return s; };
    // Thẻ còn dùng được. Hai tab không được làm mới cùng lúc, vì thẻ làm mới chỉ dùng một lần.
    const token = async (who, old) => {
      let s = session(); if (!s || s.uid !== who || s.expired) throw fail('dang-nhap-lai'); if (s.access !== old && s.exp > Date.now() + 15000) return s.access;
      return navigator.locks.request(SESSION, async () => {
        await sleep(wait); s = session(); if (!s || s.uid !== who || s.expired) throw fail('dang-nhap-lai'); if (s.access !== old && s.exp > Date.now() + 15000) return s.access;
        const r = await http('/auth/v1/token?grant_type=refresh_token', { body: { refresh_token: s.refresh } }); const now = session(); if (now?.refresh !== s.refresh || now.uid !== who) throw fail('dang-nhap-lai');
        if (r.status === 200 && r.json?.access_token && (r.json.user?.id || who) === who) return keep(r.json, s).access;
        if ([400, 401, 403].includes(r.status)) { put(SESSION, JSON.stringify({ uid: who, email: s.email, expired: true })); throw fail('dang-nhap-lai'); } throw fail('mang');
      });
    };
    const rpc = async (who, fn, request) => {
      const body = JSON.stringify({ request }); let t = await token(who), r = await http('/rest/v1/rpc/' + fn, { body, token: t });
      if (r.status === 401) { t = await token(who, t); r = await http('/rest/v1/rpc/' + fn, { body, token: t }); }
      if (stop.signal.aborted || session()?.uid !== who) throw fail('huy'); // phản hồi về muộn, sau khi đã đổi tài khoản
      if (r.status === 401 || r.status === 403 || r.json?.error === 'not_signed_in') throw fail('dang-nhap-lai');
      if (r.status >= 500 || r.status === 429 || r.status === 408 || (r.status === 200 && !r.json)) throw fail('mang');
      if (r.status !== 200) throw fail('bad_request', { detail: `HTTP ${r.status}` });
      return r.json;
    };
    const pull = async (who, epoch, cursor) => { // gom mọi trang trong RAM rồi mới dùng: số đếm và nhật ký phải vào cùng lúc
      const items = []; let r; do { r = await rpc(who, 'sync_pull', { schema: 1, epoch, cursor, limit: 500 }); if (!r.ok) throw fail(r.error, r); items.push(...r.items); if (r.more && !(r.cursor > cursor)) throw fail('mang'); ({ epoch, cursor } = r); } while (r.more); return { items, epoch, cursor, time: r.serverTime };
    };

    /* ---------- Đọc và ghi ngăn của tài khoản ---------- */
    // Chỉ một tab ghi một lúc, chung khóa với lần nhập sao lưu. Đợi một chút vì trình duyệt báo thay đổi của tab khác chậm vài mili giây.
    const crit = (s, fn) => s.exclusive(async () => { await sleep(wait); return fn(); });
    const mark = b => b.getItem(TT.BACK)?.match(/"savedAt":"([^"\n]*)"/)?.[1] || '';
    const load = (b, s, m) => {
      s.reload(); const runs = {}, extra = {}, drops = new Set(); for (const k of s.runs.keys()) { const r = s.runs.disk(k.slice(TT.RUN.length)); if (r) runs[k.slice(TT.RUN.length)] = r; }
      for (const k of keysOf(b)) if (k.startsWith(EXTRA)) { const r = parse(b.getItem(k)); if (r) extra[k.slice(EXTRA.length)] = r; } else if (k.startsWith(DROP)) drops.add(k.slice(DROP.length));
      return { state: { ...s.state, mock: s.allScores() }, runs, extra, drops, alt: m.alt, rows: m.rows, base: m.base, dev: m.dev };
    };
    const save = (b, m) => { const t = JSON.stringify(m); try { b.setItem(META, t); } catch { throw FULL(); } if (b.getItem(META) !== t) throw FULL(); };
    // Gộp các mục tải về vào ngăn của tài khoản. Thứ tự ghi để đóng trang lúc nào cũng không mất, không đếm đôi: số đếm theo máy, tiến độ, phiên, rồi mới tới dấu đã nhận.
    const take = (b, s, m, items, time, rows = m.rows) => { // m.rows: các dòng khớp với tiến độ đang hiện. rows: các dòng để gộp vào
      const L = { ...load(b, s, m), rows, spare: random(12) }, x = C.apply(L, items, { today: (time || new Date().toISOString()).slice(0, 10), ok: s.runOk });
      save(b, { ...m, fresh: { rows: C.newRows(m.rows, x.rows), alt: C.newAlt(x.state, m.alt, x.alt) } }); // xem C.resume
      const old = s.state; s.state = TT.clean(x.state, x.state, TT.VERSION); if (!s.save()) { s.state = old; s.save(); save(b, m); throw FULL(); }
      try {
        for (const [id, r] of Object.entries(x.extra)) if (r !== L.extra[id]) b.setItem(EXTRA + id, JSON.stringify(r));
        for (const [k, r] of Object.entries(x.runs)) if (r !== L.runs[k]) s.runs.adopt(k, r);
      } catch { throw FULL(); }
      for (const id of Object.keys(L.extra)) if (!x.extra[id]) b.removeItem(EXTRA + id); for (const k of L.drops) if (!x.drops.has(k)) b.removeItem(DROP + k);
      const next = { ...m, dev: x.dev, rows: x.rows, alt: x.alt, base: x.base, fresh: undefined }, N = load(b, s, next); next.base = C.seal(x.base, x.taken, C.view(N)); save(b, next); return next;
    };
    // Tính phần chưa gửi. again: phải tải lại từ đầu rồi gộp, vì máy vừa nhập, hoàn tác, hoặc mất một ngăn.
    const room = s => { if (s.runs.late().length) s.runs.flush(); if (s.runs.late().length) throw FULL(); }; // phiên còn kẹt trong RAM thì chưa gộp: bản tải về sẽ chiếm mất chỗ của nó
    const look = (b, s, m) => {
      const L = load(b, s, m), moved = m.join || mark(b) !== m.mark || m.app !== edition(), view = C.view(L);
      L.rows = C.fold(L.state, JSON.parse(JSON.stringify(m.rows)), m.dev, mark(b) !== m.mark);
      if (moved || C.missing(view, m.base, L.drops, m.rows, L.state)) return { again: true, L };
      return { L, back: new Set([...L.drops].filter(k => !C.dropped(k, view, L.runs))), changes: C.changes(C.view(L), m.base, L.drops, L.runs, m.stuck) }; // back: bỏ rồi lại thêm, nên dấu bỏ đã cũ. Mục máy chủ chưa từng có thì cũng không cần dấu
    };
    // Giáo trình của bản trang đang mở. Bản mới có thêm bài, thêm từ thì tải lại từ đầu, để nhận các mục mà bản cũ không hiểu nên đã bỏ qua.
    let app = ''; const edition = () => (app ||= C.hash(C.text([TT.VERSION, TT.path().map(l => l.id), TT.LESSONS.map(l => l.words.length), Object.keys(TT.HANZI || {}).join(''), TT.pieces?.groups, TT.pinyinFill?.sets])));
    const reset = (b, L, m) => ({ ...m, app: edition(), mark: mark(b), rows: L.rows, base: {}, cursor: 0, join: true, flight: null });
    const mine = b => { if (disk.getItem(ACTIVE) !== b.uid || session()?.uid !== b.uid) throw fail('huy'); const m = readMeta(b); if (!m?.consent) throw fail('huy'); return whole(b, m); };
    const whole = (b, m) => { if (m.fresh) { store.reload(); m.rows = C.resume(store.state, m.rows, m.fresh.rows); m.alt = C.resumeAlt(store.state, m.alt, m.fresh.alt); delete m.fresh; save(b, m); } return m; };
    // Chọn một lô vừa phải để cất được trên máy trong lúc gửi.
    const batch = (m, changes, max = CHARS) => {
      const list = [], stuck = { ...m.stuck }; let size = 0;
      for (const { h, ...c } of changes) { const t = C.text(c), n = bytes(t); if (n > BIG) { stuck[c.kind + ' ' + c.id] = h; continue; } if (list.length && (list.length >= BATCH || size + t.length > max)) break; size += t.length; list.push(JSON.parse(t)); }
      return { stuck, flight: list.length ? { schema: 1, opId: crypto.randomUUID(), deviceId: m.dev, epoch: m.epoch, changes: list } : null };
    };
    const arm = (b, m, L, changes) => { // ghi lô xuống máy trước khi gửi
      for (let max = CHARS; ; max = Math.floor(max / 4)) { const next = { ...m, rows: L.rows, ...batch(m, changes, max) }; try { save(b, next); return next; } catch (e) { if (max < 2000) throw e; } }
    };
    const settle = (b, s, m, r) => {
      const f = m.flight, base = m.base, back = [], revs = [], drops = [];
      r.results.forEach((x, i) => {
        const c = f.changes[i], k = c.kind + ' ' + c.id, at = (base[c.kind] ||= {}), had = at[c.id]?.[0] || 0;
        if (x.status === 'ok') { revs.push(x.rev); if (x.rev < had) return; if (c.deleted) { drops.push(k); if (c.kind === 'run') delete at[c.id]; else at[c.id] = [x.rev, 0]; } else at[c.id] = [x.rev, C.mark(c.kind, c.data)]; }
        else if (x.status === 'conflict' && x.current) back.push({ kind: c.kind, id: c.id, deleted: false, ...x.current });
        else if (x.status === 'conflict') { if (c.deleted) { drops.push(k); delete at[c.id]; } else if (c.kind === 'event') at[c.id] = [0, C.mark(c.kind, c.data)]; else delete at[c.id]; }
        else if (c.deleted) { drops.push(k); } else { m.stuck[k] = C.mark(c.kind, c.data); m.quota = true; }
      });
      // Cả lô được nhận liền một mạch ngay sau con trỏ thì không phải tải lại chính các mục đó.
      const top = Math.max(...revs, 0); if (!back.length && !r.replayed && revs.length === f.changes.length && top === m.cursor + revs.length && new Set(revs).size === revs.length && Math.min(...revs) === m.cursor + 1) m.cursor = top;
      m.flight = null; if (!back.length) { save(b, m); } else m = take(b, s, { ...m, rows: C.fold(load(b, s, m).state, JSON.parse(JSON.stringify(m.rows)), m.dev) }, back.sort((x, y) => x.rev - y.rev), r.serverTime); // chốt phần vừa học trong lúc đợi trước khi gộp
      for (const k of drops) b.removeItem(DROP + k);
      return { m, back: back.length > 0 };
    };
    const clock = time => { const d = Date.parse(time) - Date.now(); TT.skew = Number.isFinite(d) && Math.abs(d) > 300000 ? d : 0; return TT.skew; };

    /* ---------- Một vòng đồng bộ ---------- */
    const round = async () => {
      const b = home; let m = mine(b), got = false; if (m.paused || m.ask) return say(m.ask ? 'hoi' : 'tam-tat'); say('dang');
      const send = async () => { // gửi lô đang dở, giữ nguyên văn cho tới khi có kết quả
        const f = m.flight, r = await rpc(uid, 'sync_push', f);
        return crit(store, () => {
          room(store); m = mine(b); if (m.flight?.opId !== f.opId) return true; // tab khác đã giải quyết
          if (r.ok) { clock(r.serverTime); const x = settle(b, store, m, r); m = x.m; if (x.back) got = true; return true; }
          if (r.error === 'too_large' && Number.isInteger(r.at)) { const c = f.changes[r.at]; m.stuck[`${c.kind} ${c.id}`] = C.mark(c.kind, c.data); m.flight = null; save(b, m); return true; }
          if (r.error === 'epoch_changed') { m.flight = null; m.ask = true; save(b, m); }
          throw fail(r.error, r);
        });
      };
      // Vừa nhập hay hoàn tác xong thì đợi vài giây: tab khác có thể đang đặt lại phiên thi mà lần nhập ghi đè, xem GUARD ở js/store.js.
      const since = Date.now() - Date.parse(mark(b)); if (mark(b) !== m.mark && since >= 0 && since < wait * 20) await sleep(wait * 20 - since);
      if (m.flight) await send();
      for (let turn = 0; turn < 400; turn++) {
        if (turn === 0 || m.join || got) {
          got = false; if (m.flight) { await send(); continue; }
          const from = m.cursor, epoch = m.epoch; let r; try { r = await pull(uid, epoch, from); } catch (e) { if (e.code === 'epoch_changed') await crit(store, () => { m = mine(b); m.ask = true; save(b, m); }); throw e; }
          const done = await crit(store, () => {
            room(store); m = mine(b); if (m.flight || m.cursor !== from || m.epoch !== epoch) return false; m.skew = clock(r.time);
            const q = look(b, store, m); if (q.again && !m.join) { m = reset(b, q.L, m); save(b, m); return false; } // gộp lại từ đầu ở vòng sau
            const first = m.join; m = { ...m, rows: q.L.rows };
            if (first) m = join(b, store, m, r.items, r.time); else if (r.items.length) m = take(b, store, m, r.items, r.time); else save(b, m);
            m.epoch = r.epoch; m.cursor = r.cursor; m.last = Date.now(); save(b, m); if (r.items.length || first) changed(); return true;
          }); if (!done) { got = true; continue; }
        }
        const more = await crit(store, () => { m = mine(b); if (m.flight) return true; const q = look(b, store, m); if (q.again) { m = reset(b, q.L, m); save(b, m); return 'again'; } for (const k of q.L.drops) { const [kind, id] = C.cut(k); if (q.back.has(k) || !m.base[kind]?.[id]?.[1]) b.removeItem(DROP + k); } if (!q.changes.length) { m.last = Date.now(); m.rows = q.L.rows; save(b, m); return false; } m = arm(b, m, q.L, q.changes); return !!m.flight; });
        if (more === 'again') continue; if (!more) break; await send(); if (got) changed();
      }
      tries = 0; say('xong');
    };
    // Lần đầu, hoặc gộp lại từ đầu: tiến độ đang có trên máy coi như một bản sao lưu được nhập vào.
    const join = (b, s, m, items, time) => {
      const rows = {}, part = []; for (const x of items) (['day', 'word', 'mix'].includes(x.kind) ? part : []).push(x);
      const A = C.apply({ state: TT.blank(), runs: {}, extra: {}, alt: {}, rows, dev: m.dev, base: {}, drops: new Set() }, part, { today: time.slice(0, 10), ok: () => false }); // số đếm của máy chủ
      const L = load(b, s, m), all = C.rebase(L.state, A.rows, m.rows, m.dev), next = take(b, s, { ...m, base: {} }, items, time, all); return { ...next, join: false, app: edition(), mark: mark(b) };
    };
    const HOLDUP = { mang: 'loi-mang', day: 'day', 'dang-nhap-lai': 'dang-nhap-lai', epoch_changed: 'hoi', schema_unsupported: 'ban-cu' };
    const run = async () => {
      if (!on || !uid || halted || leader || stop.signal.aborted) return; clearTimeout(timer); leader = true;
      try { await navigator.locks.request(META + '/' + uid, { ifAvailable: true }, async l => { if (!l) { again(QUIET); return; } await round(); }); }
      catch (e) {
        if (e.code === 'huy') return; const phase = HOLDUP[e.code] || 'loi-trang'; if (phase === 'loi-trang' || phase === 'ban-cu') halted = true; say(phase, e.detail || (phase === 'loi-trang' ? e.code || e.message : '')); if (phase === 'loi-trang') console.warn('Đồng bộ dừng:', e.code || e, e.detail ?? '', e.at ?? '');
        if (phase === 'loi-mang' || phase === 'day') { tries++; again(Math.min(300000, 2000 * 2 ** Math.min(tries - 1, 8)) * (0.8 + Math.random() * 0.4)); }
      } finally { leader = false; }
    };
    const again = ms => { clearTimeout(timer); timer = setTimeout(run, ms); };
    const poke = () => { if (on && uid && !halted && !leader && !['loi-mang', 'hoi', 'tam-tat', 'dang-nhap-lai'].includes(status.phase)) again(QUIET); else if (leader) setTimeout(poke, QUIET); };

    /* ---------- Gắn vào trang ---------- */
    if (home) {
      const note = k => { try { home.setItem(DROP + k, '1'); } catch { /* hết chỗ: mục đó sẽ hiện lại chứ không mất */ } };
      const KIND = { cards: 'card', wrong: 'wrong', notes: 'note', fav: 'fav', mine: 'mine' };
      const other = (w, fn) => { try { const m = readMeta(home); m.alt[w] = fn(m.alt[w] || []); if (!m.alt[w].length) delete m.alt[w]; save(home, m); return true; } catch { return false; } };
      store.onUnseen = (w, text) => other(w, xs => [...xs.filter(x => x.text !== text), { text, may: '' }]);
      // Bỏ ghi chú mà còn bản của máy khác thì bản đó lên thay, người học xem rồi bỏ tiếp nếu muốn.
      store.onDrop = k => { const [f, id] = C.cut(k); let next; if (f === 'notes' && other(id, xs => { next = xs[0]; return xs.slice(1); }) && next) { store.state.notes[id] = next.text; return; } note(`${KIND[f]} ${id}`); }; store.runs.onDrop = r => { if (r?.id && !r.ended) note('run ' + C.runId(r)); };
      for (const [o, f] of [[store, 'save'], [store.runs, 'save'], [store.runs, 'end'], [store.runs, 'drop']]) { const real = o[f]; o[f] = function (...x) { const r = real.apply(this, x); poke(); return r; }; }
      // Nhập hoặc hoàn tác: chốt phần đã học vào dòng của máy này trước, rồi tính phần vừa nhập vào dòng gốc ngay sau đó.
      const fix = () => { try { const m = readMeta(home); if (!m?.consent) return; whole(home, m); const q = look(home, store, m); save(home, q.again ? reset(home, q.L, m) : { ...m, rows: q.L.rows }); } catch { /* hết chỗ: vòng đồng bộ sau tính lại */ } };
      for (const f of ['restore', 'undo']) { const real = store[f]; store[f] = (...x) => { fix(); const r = real(...x); if (r.ok) { fix(); poke(); } return r; }; }
      fix(); // lần trước đóng trang giữa lúc ghi thì làm nốt, trước khi học thêm
      try { TT.skew = readMeta(home)?.skew || 0; } catch { /* bị chặn */ }
    }
    const start = () => {
      globalThis.addEventListener?.('storage', e => { if (e.key === ACTIVE || (e.key === null && uid)) return reload(); if (e.key === SESSION) { halted = false; told(); if (session() && !session().expired) again(500); } }); // tab khác đổi tài khoản thì không để tiến độ của người trước trên màn
      if (!on) return; globalThis.addEventListener?.('online', () => { tries = 0; run(); });
      globalThis.document?.addEventListener('visibilitychange', () => { if (!document.hidden) run(); }); setInterval(() => { if (!globalThis.document?.hidden && !['loi-mang', 'day'].includes(status.phase)) run(); }, EVERY); run();
    };

    /* ---------- Đăng nhập ---------- */
    const ERR = { otp_expired: 'Mã sai hoặc đã hết hạn. Hãy thử lại hoặc xin mã mới.', over_email_send_rate_limit: 'Đã gửi nhiều mã quá. Hãy đợi một lát rồi thử lại.', over_request_rate_limit: 'Bạn thử nhiều lần quá. Hãy đợi một lát.', email_address_invalid: 'Địa chỉ email không đúng.', validation_failed: 'Địa chỉ email không đúng.' };
    const auth = async (path, body) => {
      let r; try { r = await http(path, { body, signal: null }); } catch { return { error: 'Không kết nối được. Kiểm tra mạng rồi thử lại.' }; }
      if (r.status === 200) return r; const code = r.json?.error_code || r.json?.code; return { error: ERR[code] || (r.status === 429 ? ERR.over_request_rate_limit : r.status >= 500 ? 'Dịch vụ đăng nhập đang lỗi. Hãy thử lại sau.' : 'Chưa đăng nhập được. Hãy thử lại.') };
    };
    const enter = async r => { // có phiên đăng nhập mới
      if (!r.json?.access_token || !r.json.user?.id) return { error: 'Chưa đăng nhập được. Hãy thử lại.' }; const s = keep(r.json), b = box(disk, s.uid);
      if (readMeta(b)?.consent) { if (disk.getItem(ACTIVE) === s.uid) { halted = false; tries = 0; run(); return { ok: true }; } put(ACTIVE, s.uid); reload(); return { ok: true }; }
      if (disk.getItem(ACTIVE)) { disk.removeItem(ACTIVE); reload(); return { ok: true }; } // đang mở tài khoản khác: về chế độ khách rồi mới hỏi
      return preview();
    };
    // Chưa từng dùng tài khoản này trên máy: tải về RAM, cho xem số liệu hai bên, chưa ghi và chưa gửi gì.
    const preview = async () => {
      const s = session(); if (!on || !s || uid) return {}; say('dang');
      try { const r = await pull(s.uid, null, 0); waiting = { ...r, uid: s.uid }; say('chon'); return { ok: true }; } catch (e) { say(HOLDUP[e.code] || 'loi-trang', e.detail || ''); return { error: e.code }; }
    };
    // Dấu của việc học lúc chưa đăng nhập. Chỉ xem trang, đổi cài đặt thì dấu không đổi.
    const digest = d => { const read = (k, ...skip) => { const x = parse(d.getItem(k)); if (x) for (const f of skip) delete x[f]; return C.text(x); }; return C.hash([read(TT.KEY, 'last', 'start', 'from', 'place', 'pinyin'), read(TT.MORE, 'set', 'met'), read(TT.LOG), read(TT.MOCK), ...[[TT.WRITE, 'writing'], [TT.PIECES, 'pieces'], [TT.FILL, 'fills']].map(([k, f]) => C.text(parse(d.getItem(k))?.[f] || {})), ...keysOf(d).filter(k => k?.startsWith(TT.RUN)).sort().map(k => parse(d.getItem(k))).filter(r => r && !r.ended && TT.runBusy(r)).map(r => TT.runWork(r))].join('\n')); };
    const packGuest = s => { const file = s.pack(), blank = JSON.stringify(file.state) === JSON.stringify(TT.blank()) && !Object.keys(file.runs).length; if (blank) return { blank }; const r = s.check(JSON.stringify(file)); if (r.error) return null; return r.data; };
    // Người học chọn: nhập tiến độ trên máy vào tài khoản, hay chỉ dùng tiến độ của tài khoản. Dữ liệu khách không đổi trong mọi trường hợp, nên chính nó là bản sao lưu.
    const choose = async include => {
      const w = waiting, s = session(); if (!w || !s || s.uid !== w.uid || uid) return { error: 'Hãy đăng nhập lại.' }; const b = box(disk, w.uid);
      try {
        let guest = include ? packGuest(store) : null; if (include && !guest) return { error: 'Không đọc được tiến độ trên máy. Chưa nhập gì, dữ liệu vẫn nguyên.' };
        if (guest?.blank) guest = null; // máy trống thì không có gì để nhập
        empty(b); const a = TT.createStore(b); if (!a.persistent) throw FULL();
        if (guest) { const r = await a.exclusive(() => a.restore(guest, 'thay')); if (!r.ok) throw FULL(); b.removeItem(TT.BACK); const now = a.pack(); if (C.text([now.state, now.runs]) !== C.text([TT.clean(guest.state, guest.state, TT.VERSION), guest.runs])) throw fail('sao-luu'); }
        let m = { v: 1, consent: true, dev: random(12), epoch: w.epoch, cursor: 0, base: {}, rows: {}, alt: {}, stuck: {}, mark: '', join: true, flight: null, guest: digest(disk) }; save(b, { ...m, consent: false });
        m = join(b, a, m, w.items, w.time); save(b, { ...m, epoch: w.epoch, cursor: w.cursor, last: Date.now(), consent: true }); put(ACTIVE, w.uid);
      } catch (e) { try { empty(b); if (disk.getItem(ACTIVE) === w.uid) disk.removeItem(ACTIVE); } catch { /* bị chặn */ } return { error: e.code === 'day' ? 'Máy không đủ chỗ để mở tài khoản. Chưa nhập gì, tiến độ trên máy vẫn nguyên.' : 'Chưa sao chép được đầy đủ nên trang đã dừng. Tiến độ trên máy vẫn nguyên.' }; }
      waiting = null; reload(); return { ok: true };
    };
    const signOut = async forget => {
      const s = session(); stop.abort(); clearTimeout(timer); if (forget && (uid || s?.uid)) empty(box(disk, uid || s.uid));
      disk.removeItem(SESSION); disk.removeItem(ACTIVE); waiting = null; if (s?.access && on) await Promise.race([http('/auth/v1/logout?scope=local', { token: s.access, signal: null }).catch(() => {}), sleep(3000)]); reload();
    };
    const google = async () => {
      const code = random(64), sum = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(code)), b64 = btoa(String.fromCharCode(...new Uint8Array(sum))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
      sessionStorage.setItem('tieng-trung-tk-google', JSON.stringify({ code, at: Date.now() })); location.assign(`${config.url.replace(/\/$/, '')}/auth/v1/authorize?${new URLSearchParams({ provider: 'google', redirect_to: location.origin + location.pathname, code_challenge: b64, code_challenge_method: 's256' })}`);
    };
    // Google đưa về đúng địa chỉ trang kèm ?code=. Lấy xong thì gỡ khỏi thanh địa chỉ.
    const returned = async () => {
      const q = new URLSearchParams(location.search), code = q.get('code'), bad = q.get('error_description') || q.get('error'); if (!on || (!code && !bad)) return null;
      const own = parse(sessionStorage.getItem('tieng-trung-tk-google')); sessionStorage.removeItem('tieng-trung-tk-google'); history.replaceState(null, '', location.pathname + '#cai-dat');
      if (!own || !code || Date.now() - own.at > 600000) return { error: 'Chưa đăng nhập được bằng Google. Hãy thử lại.' };
      const r = await auth('/auth/v1/token?grant_type=pkce', { auth_code: code, code_verifier: own.code }); return r.error ? r : enter(r);
    };
    const act = fn => crit(store, () => { const m = mine(home); fn(m); save(home, m); }).then(() => { changed(); halted = false; again(300); return { ok: true }; }, e => ({ error: e.code === 'day' ? 'Máy hết chỗ lưu.' : 'Chưa làm được. Hãy thử lại.' }));
    return {
      on, uid, start, run, preview, choose, signOut, google, returned,
      get status() { return status; }, get waiting() { return waiting && { ...waiting, sum: TT.sum(C.fromItems(waiting.items)) }; },
      email: () => session()?.email || '', signedIn: () => !!session() && !session().expired, expired: () => !!session()?.expired,
      sendCode: email => auth('/auth/v1/otp', { email, create_user: true }), verify: async (email, code) => { const r = await auth('/auth/v1/verify', { type: 'email', email, token: code }); return r.error ? r : enter(r); },
      // Tình hình để vẽ màn Cài đặt. Chỉ đọc.
      info() {
        if (!home) return null; const m = readMeta(home); if (!m) return null; const q = look(home, store, m), sent = new Set(m.flight?.changes.map(c => c.kind + ' ' + c.id)); for (const c of q.changes || []) sent.add(c.kind + ' ' + c.id);
        return { pending: q.again ? null : sent.size, last: m.last || 0, paused: !!m.paused, ask: !!m.ask, stuck: Object.keys(m.stuck).length, quota: !!m.quota, skew: m.skew || 0, notes: Object.entries(m.alt).filter(([w]) => store.state.notes[w] !== undefined).map(([w, khac]) => ({ word: w, text: store.state.notes[w], khac: khac.filter(x => x.text !== store.state.notes[w]) })).filter(x => x.khac.length), runs: Object.entries(q.L.extra).map(([id, r]) => ({ id, run: r, now: q.L.runs[C.runKey(id)] || null })), guest: digest(disk) !== m.guest };
      },
      pause: v => act(m => { m.paused = v; }).then(r => { if (v) { clearTimeout(timer); say('tam-tat'); } else { status = { phase: 'nghi', text: '' }; run(); } return r; }),
      retry: () => act(m => { m.stuck = {}; m.quota = false; }).then(r => { tries = 0; status = { phase: 'nghi', text: '' }; run(); return r; }),
      // seen: các bản người học đang thấy trên màn. Bản vừa tải về trong lúc họ bấm thì phải còn để họ chọn tiếp.
      pickNote: (word, text, seen) => act(m => {
        store.reload(); const now = store.state.notes[word], left = [...(m.alt[word] || []), ...(now === undefined ? [] : [{ text: now, may: m.dev }])].filter(x => x.text !== text && !seen.includes(x.text));
        if (left.length) m.alt[word] = left; else delete m.alt[word]; if (now !== text && !store.update(s => { s.notes[word] = text; })) throw FULL();
      }),
      // Đổi chỗ: bản được chọn vào ngăn chính của bài, bản đang ở đó thành bản khác. Không bản nào mất.
      pickRun: id => act(() => { const r = parse(home.getItem(EXTRA + id)), k = C.runKey(id), cur = store.runs.disk(k); if (!r) return; const twin = cur && cur.id === r.id; if (cur && !cur.ended && TT.runBusy(cur)) { const to = twin ? id : C.runId(cur); home.setItem(EXTRA + to, JSON.stringify(cur)); if (to !== id) { home.removeItem(EXTRA + id); if (id.includes('~')) home.setItem(DROP + 'run ' + id, '1'); } } else { home.removeItem(EXTRA + id); if (id.includes('~')) home.setItem(DROP + 'run ' + id, '1'); } store.runs.adopt(k, r); }),
      dropRun: id => act(() => { home.setItem(DROP + 'run ' + id, '1'); home.removeItem(EXTRA + id); }),
      // Nhập phần đã học khi chưa đăng nhập, sau lần nhập trước.
      addGuest: async () => { const g = packGuest(TT.createStore(disk)); if (!g) return { error: 'Không đọc được tiến độ lúc chưa đăng nhập.' }; if (g.blank) return act(m => { m.guest = digest(disk); }); const r = await crit(store, () => store.restore(g, 'gop')); return r.error ? r : act(m => { m.guest = digest(disk); }); },
      // Dữ liệu trên máy chủ đã bị xóa hoặc phục hồi ở nơi khác: gửi lại của máy này, hay theo máy chủ. Theo máy chủ thì hoàn tác được một lần.
      get remote() { return remote; }, // số liệu trên máy chủ khi đang hỏi, để người học so hai bên
      compare: async () => { try { remote = TT.sum(C.fromItems((await pull(uid, null, 0)).items)); } catch { remote = null; } told(); return {}; },
      answer: async how => {
        if (how === 'may-nay') { const r = await act(m => { Object.assign(m, { ask: false, epoch: null, cursor: 0, base: {}, rows: {}, stuck: {}, join: true, flight: null }); }); status = { phase: 'nghi', text: '' }; run(); return r; }
        try {
          const r = await pull(uid, null, 0); await crit(store, () => {
            let m = mine(home); const done = store.restore({ state: TT.blank(), runs: {} }, 'thay'); if (!done.ok) throw FULL(); for (const k of keysOf(home)) if (k.startsWith(EXTRA) || k.startsWith(DROP)) home.removeItem(k);
            m = { ...m, ask: false, epoch: r.epoch, cursor: 0, base: {}, rows: {}, alt: {}, stuck: {}, flight: null, join: true }; save(home, m); m = join(home, store, m, r.items, r.time); save(home, { ...m, epoch: r.epoch, cursor: r.cursor, last: Date.now() });
          }); changed(); status = { phase: 'nghi', text: '' }; run(); return { ok: true };
        } catch (e) { return { error: e.code === 'day' ? 'Máy hết chỗ nên chưa đổi gì.' : 'Chưa tải được. Kiểm tra mạng rồi thử lại.' }; }
      },
      // Xóa dữ liệu trên máy chủ rồi tạm tắt, nếu không máy này sẽ gửi lên lại ngay.
      wipe: async () => { try { const r0 = await rpc(uid, 'sync_pull', { schema: 1, epoch: null, cursor: 0, limit: 1 }); if (!r0.ok) throw fail(r0.error); const r = await rpc(uid, 'sync_wipe', { schema: 1, epoch: r0.epoch, confirm: 'XOA HET' }); if (!r.ok) throw fail(r.error); return await act(m => { Object.assign(m, { paused: true, ask: false, epoch: r.epoch, cursor: 0, base: {}, rows: {}, stuck: {}, quota: false, join: true, flight: null }); }).then(x => { clearTimeout(timer); say('tam-tat'); return x; }); } catch (e) { return { error: e.code === 'mang' ? 'Không kết nối được, chưa xóa gì.' : 'Chưa xóa được. Hãy thử lại.' }; } },
      forget: () => signOut(true),
    };
  };
}

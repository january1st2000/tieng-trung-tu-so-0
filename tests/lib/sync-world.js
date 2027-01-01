/* Nhiều máy học trong Node, mỗi máy là mã thật của trang với bộ nhớ riêng. Máy chủ: bản giả nhỏ làm đúng ba hàm trong docs/sync/contract.md, hoặc máy chủ thử thật (supabase/tests/may-chu.js). */
const vm = require('node:vm'), fs = require('node:fs'), path = require('node:path'), { randomUUID, webcrypto, createHash } = require('node:crypto');
const ROOT = path.join(__dirname, '..', '..'), sorted = x => (Array.isArray(x) ? x.map(sorted) : x && typeof x === 'object' ? Object.fromEntries(Object.keys(x).sort().map(k => [k, sorted(x[k])])) : x), text = x => JSON.stringify(sorted(x));

const KINDS = 'card done begun skill seen speak test late word day hist wrong mix met event mock fav mine note pref plan run write piece fill'.split(' ');
const fakeServer = () => {
  const users = new Map(), acc = id => { if (!users.has(id)) users.set(id, { epoch: 1, seq: 0, items: new Map(), ops: new Map() }); return users.get(id); }, time = () => new Date(Date.now()).toISOString();
  const rpc = (uid, fn, q) => {
    const a = acc(uid); q = JSON.parse(JSON.stringify(q)); if (/\\u(0000|d[89a-f])/.test(JSON.stringify(q).replace(/\\\\/g, ''))) return { http: 400 };
    if (q.schema !== 1) return { ok: false, error: 'schema_unsupported' };
    if (fn === 'sync_wipe') { if (q.confirm !== 'XOA HET') return { ok: false, error: 'bad_request' }; if (q.epoch !== a.epoch) return { ok: false, error: 'epoch_changed', epoch: a.epoch }; a.items.clear(); a.ops.clear(); a.epoch++; return { ok: true, epoch: a.epoch }; }
    if (fn === 'sync_pull') { if ((q.epoch !== null && q.epoch !== a.epoch) || q.cursor > a.seq) return { ok: false, error: 'epoch_changed', epoch: a.epoch }; const xs = [...a.items.values()].filter(x => x.rev > q.cursor).sort((x, y) => x.rev - y.rev), page = xs.slice(0, Math.min(q.limit || 200, a.page || 500)); return { ok: true, epoch: a.epoch, items: JSON.parse(text(page)), cursor: page.at(-1)?.rev ?? q.cursor, more: xs.length > page.length, serverTime: time() }; }
    if (!Array.isArray(q.changes) || !q.changes.length || q.changes.length > 200 || q.changes.some(c => !!c.deleted === 'data' in c || !c.id || c.id.length > 200 || !Number.isSafeInteger(c.baseRev) || c.baseRev < 0) || new Set(q.changes.map(c => c.kind + ' ' + c.id)).size !== q.changes.length) return { ok: false, error: 'bad_request', detail: 'changes' };
    const h = text(q), old = a.ops.get(q.opId); if (old) return old.h === h ? { ...old.r, replayed: true } : { ok: false, error: 'op_mismatch' };
    if (q.epoch !== a.epoch) return { ok: false, error: 'epoch_changed', epoch: a.epoch };
    const results = q.changes.map(c => {
      const k = c.kind + ' ' + c.id, cur = a.items.get(k), del = !!c.deleted, res = { kind: c.kind, id: c.id };
      if (cur && cur.deleted === del && text(cur.data) === text(c.data)) return { ...res, status: 'ok', rev: cur.rev }; if (cur && cur.rev !== c.baseRev) return { ...res, status: 'conflict', current: { rev: cur.rev, deleted: cur.deleted, ...(!cur.deleted && { data: JSON.parse(text(cur.data)) }) } };
      if (!cur && c.baseRev) return { ...res, status: 'conflict', current: null }; if (del && ['event', 'mock', 'hist', 'write', 'piece', 'fill'].includes(c.kind)) return { ...res, status: 'rejected', error: 'not_deletable' }; if (a.cap && !del && !cur && a.items.size >= a.cap) return { ...res, status: 'rejected', error: 'quota_exceeded' };
      a.items.set(k, { kind: c.kind, id: c.id, rev: ++a.seq, deleted: del, ...(!del && { data: c.data }) }); return { ...res, status: 'ok', rev: a.seq };
    });
    const r = { ok: true, opId: q.opId, epoch: a.epoch, results, serverTime: time() }; a.ops.set(q.opId, { h, r }); return JSON.parse(JSON.stringify(r));
  };
  // fetch giả: net.fault(tên hàm) trả 'khong-toi', 'mat-phan-hoi', số mã HTTP, hoặc rỗng.
  const fetcher = net => async (url, o) => {
    const body = o.body && JSON.parse(o.body), fn = new URL(url).pathname.split('/').pop(), reply = (status, j) => ({ status, text: async () => (j === undefined ? '' : JSON.stringify(j)) }); net.log?.push([fn, body, o]); await null;
    const f = net.fault?.(fn, body); if (f === 'khong-toi') throw Error('mất mạng'); if (typeof f === 'number') return reply(f, {});
    if (url.includes('/auth/')) return net.auth ? net.auth(fn, body, reply, o) : reply(200, {}); const who = (o.headers.Authorization || '').replace('Bearer the-', '').split('.')[0]; if (!who) return reply(401, {});
    const r = fn === 'sync_push' && body.request.changes.some(c => !KINDS.includes(c.kind)) ? { ok: false, error: 'bad_request', detail: 'changes' } : rpc(who, fn, body.request); await net.slow?.(fn); if (f === 'mat-phan-hoi') throw Error('mất phản hồi'); return r.http ? reply(r.http, { message: 'x' }) : reply(200, r);
  };
  return { rpc, acc, fetcher, url: 'http://may-chu.gia', key: 'khoa-cong-khai-gia' };
};

const locks = () => { const held = new Map(); return { request: (name, o, fn) => { if (typeof o === 'function') { fn = o; o = {}; } const last = held.get(name); if (o.ifAvailable && last) return Promise.resolve(fn(null)); const p = (last || Promise.resolve()).then(() => fn({})); const done = p.then(() => {}, () => {}); held.set(name, done); done.then(() => { if (held.get(name) === done) held.delete(name); }); return p; } }; };
const disk = (limit = Infinity) => { const m = new Map(); const d = { m, limit, bomb: 0, get length() { return m.size; }, key: i => [...m.keys()][i] ?? null, getItem: k => m.get(k) ?? null, size: () => [...m].reduce((n, [k, v]) => n + k.length + v.length, 0), setItem(k, v) { v = String(v); if (d.bomb && --d.bomb === 0) throw Object.assign(Error('đóng trang'), { die: true }); if (d.size() - (m.has(k) ? k.length + m.get(k).length : 0) + k.length + v.length > d.limit) throw Error('quota'); m.set(k, v); }, removeItem(k) { m.delete(k); } }; return d; };

let code;
const device = (server, { limit, net = {}, storage = disk(limit), clock = 0 } = {}) => {
  code ||= [...require('../../tools/content-files.js'), 'word-info', 'core', 'handwriting', 'pieces', 'pinyin-fill', 'store', 'learn', 'record', 'plan', 'mock-bank', 'mock', 'sync-core', 'sync'].map(f => new vm.Script(fs.readFileSync(path.join(ROOT, 'js', f + '.js'), 'utf8'), { filename: f + '.js' }));
  const D = { gen: 0 };
  class Clock extends Date { constructor(...x) { super(...(x.length ? x : [Date.now() + clock])); } static now() { return Date.now() + clock; } }
  const c = vm.createContext({ console: { ...console, warn() {} }, structuredClone, URL, URLSearchParams, TextEncoder, AbortController, crypto: webcrypto, navigator: { locks: locks() }, btoa, setTimeout: (f, ms) => { const mine = D.gen, t = setTimeout(ms === 150 ? () => { if (D.gen === mine) f(); } : f, ms); return ms > 200 ? t.unref() : t; }, clearTimeout, setInterval: () => 0, ...(clock && { Date: Clock }) }); for (const s of code) s.runInContext(c);
  Object.assign(D, { TT: vm.runInContext('globalThis.TT', c), disk: storage, net, reloads: 0 });
  D.open = () => { D.gen++; /* tab cũ đã đóng: thôi giữ hộ phiên (150 ms, GUARD ở js/store.js) */ D.store = D.TT.createStore(D.TT.openBox(storage)); D.sync = D.TT.createSync({ store: D.store, config: server && { url: server.url, key: server.key }, fetcher: server?.fetcher(net), wait: 0, reload: () => { D.reloads++; D.open(); } }); return D; };
  // Đăng nhập thẳng bằng thẻ, khỏi qua email. how: 'nhap' hoặc 'khong'.
  D.login = async (uid, how, access = `the-${uid}.1`) => { storage.setItem('tieng-trung-tk-phien', JSON.stringify({ uid, email: 'thu@example.invalid', access, refresh: 'r', exp: Date.now() + 3600e3 + clock })); D.open(); if (D.sync.uid) return D; const p = await D.sync.preview(); if (!p.ok) throw Error('xem trước: ' + p.error); const r = await D.sync.choose(how === 'nhap'); if (!r.ok) throw Error(r.error); return D; };
  return D.open();
};
module.exports = { fakeServer, device, disk, text, uuid: randomUUID };

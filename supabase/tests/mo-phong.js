// Thử chính các quy tắc trong docs/sync/contract.md: ba máy cùng một tài khoản sửa ngẫu nhiên, mất mạng, mất phản hồi, đóng trang giữa chừng.
// Máy học ở đây là bản tham chiếu ngắn nhất làm đúng đặc tả, không phải mã của trang. Máy chủ là ba hàm SQL thật.
// node supabase/tests/mo-phong.js [số kịch bản] [hạt giống đầu]     PHA=<quy tắc> để cố ý làm sai, phép thử phải bắt được
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), { randomUUID } = require('node:crypto');
const { ROOT, stop, psql, must } = require('./pg')(), PHA = process.env.PHA || '', DAY = '2026-12-31';
const call = async (who, fn, body) => { const s = JSON.stringify(body), r = await psql(`begin; set local role authenticated; set local request.jwt.claims = '{"sub":"${who}"}'; select public.${fn}($j$${s}$j$::jsonb); commit;`); assert.equal(r.code, 0, r.err); return JSON.parse(r.out); };
const same = (a, b) => { const o = x => (Array.isArray(x) ? x.map(o) : x && typeof x === 'object' ? Object.fromEntries(Object.keys(x).sort().map(k => [k, o(x[k])])) : x); return JSON.stringify(o(a ?? null)) === JSON.stringify(o(b ?? null)); }, key = (k, i) => k + ' ' + i;

/* ---------- Máy học, phần giữ được sau khi đóng trang nằm hết trong this.s ---------- */
class Device {
  constructor(who, id) { this.who = who; this.s = { id, epoch: null, cursor: 0, base: {}, view: {}, dirty: {}, flight: null }; }
  get(kind, id) { const x = this.s.view[key(kind, id)]; return x === undefined ? null : x; }
  set(kind, id, data) { const k = key(kind, id); this.s.view[k] = data; this.s.dirty[k] = true; } // data null là người học bấm xóa
  // Bản ở máy (mine) gặp bản mới hơn của máy chủ (cur): trả bản sẽ giữ. Mục 5 của đặc tả.
  meet(kind, id, mine, cur) {
    const theirs = cur.deleted ? null : cur.data;
    if (kind === 'note' || kind === 'run') { if (mine === null) return theirs; if (theirs === null) return mine; } // sửa thắng xóa
    else if (mine === null || theirs === null) return null; // còn lại: xóa thắng
    if (kind === 'note') { if (PHA === 'ghi-chu') return theirs; const all = [theirs, mine].flatMap(n => [n.text, ...(n.khac || []).map(x => x.text)]), rest = [...new Set(all)].filter(t => t !== theirs.text), may = t => [theirs, mine].flatMap(n => n.khac || []).find(x => x.text === t)?.may || this.s.id; return rest.length ? { text: theirs.text, khac: rest.map(text => ({ text, may: may(text) })) } : theirs; }
    if (kind === 'run') { if (!same(mine, theirs) && PHA !== 'phien') this.set('run', `${id}~${this.s.id.slice(0, 8)}-${PHA === 'nhanh' ? '' : cur.rev}`, mine); return theirs; }
    if (kind === 'event') return mine.attemptCount > theirs.attemptCount ? mine : theirs;
    if (kind === 'day') return { s: Math.max(mine.s, theirs.s) };
    if (kind === 'done') return mine.day <= theirs.day ? mine : theirs;
    return mine;
  }
  take(kind, id, cur) {
    const k = key(kind, id), theirs = cur.deleted ? null : cur.data, changed = this.s.dirty[k]; this.s.base[k] = { rev: cur.rev, data: theirs };
    if (!changed) { this.s.view[k] = theirs; return; }
    const next = this.meet(kind, id, this.s.view[k], cur); this.s.view[k] = next; if (same(next, theirs)) delete this.s.dirty[k];
  }
  async push(net) {
    if (!this.s.flight) {
      const ks = Object.keys(this.s.dirty).slice(0, 200); if (!ks.length) return; if (this.s.epoch === null) return;
      this.s.flight = { schema: 1, opId: randomUUID(), deviceId: this.s.id, epoch: this.s.epoch, changes: ks.map(k => { const [, kind, id] = k.match(/^(\S+) (.*)$/s), data = this.s.view[k]; return { kind, id, baseRev: this.s.base[k]?.rev || 0, ...(data === null ? { deleted: true } : { data }) }; }) }; for (const k of ks) delete this.s.dirty[k];
    }
    const f = this.s.flight; if (net === 'khong-toi') return; const r = await call(this.who, 'sync_push', structuredClone(f)); assert.ok(r.ok, JSON.stringify(r)); if (net === 'mat-phan-hoi') return;
    r.results.forEach((x, i) => {
      const c = f.changes[i], k = key(c.kind, c.id); if (x.status === 'ok') { this.s.base[k] = { rev: x.rev, data: c.data ?? null }; return; }
      assert.equal(x.status, 'conflict'); this.s.dirty[k] = true; if (x.current) this.take(c.kind, c.id, x.current); else if (c.kind === 'event') delete this.s.dirty[k]; else this.s.base[k] = { rev: 0, data: null };
    }); this.s.flight = null;
  }
  async pull(crash) { // có lô dở thì giải quyết xong mới tải
    if (this.s.flight && PHA !== 'tai-truoc') return; const r = await call(this.who, 'sync_pull', { schema: 1, epoch: this.s.epoch, cursor: this.s.cursor, limit: 5 }); assert.ok(r.ok, JSON.stringify(r)); this.s.epoch = r.epoch;
    for (const it of r.items) if (it.rev > (this.s.base[key(it.kind, it.id)]?.rev || 0)) this.take(it.kind, it.id, it); if (!crash) this.s.cursor = r.cursor; return r.more; // crash: đã lưu mục, chưa kịp lưu con trỏ
  }
  restart() { this.s = JSON.parse(JSON.stringify(this.s)); }
}

/* ---------- Một kịch bản ---------- */
const scenario = async seed => {
  let x = seed * 2654435761 >>> 0; const rnd = n => { x = (x + 0x6d2b79f5) >>> 0; let t = Math.imul(x ^ (x >>> 15), 1 | x); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) % n; };
  const who = randomUUID(); await must(`insert into auth.users values ('${who}', null);`); const ds = ['may-tinh-01', 'dien-thoai', 'may-bang-1'].map(id => new Device(who, id)), made = new Set(), gone = new Set(), events = new Set(), secs = {}, tally = {}; let n = 0, told = [];
  const goc = { s: 100 }; for (const d of ds.slice(0, 2)) d.set('day', DAY + '/goc', goc); // hai máy cùng nhập một bản sao lưu
  const act = {
    event: d => { const id = 'e' + ++n; events.add(id); d.set('event', id, { attemptCount: 1 }); const at = DAY + '/' + d.s.id, s = 10 + rnd(50); secs[d.s.id] = (secs[d.s.id] || 0) + s; d.set('day', at, { s: (d.get('day', at)?.s || 0) + s }); },
    retry: d => { const e = [...events].filter(i => d.get('event', i)); if (!e.length) return; const i = e[rnd(e.length)], v = d.get('event', i).attemptCount + 1; tally[i] = Math.max(tally[i] || 1, v); d.set('event', i, { attemptCount: v }); },
    note: d => { const w = '水火'[rnd(2)], old = d.get('note', w), t = 'g' + ++n; if (old) gone.add(old.text); made.add(t); d.set('note', w, { ...old, text: t }); },
    choose: d => { const w = '水火'[rnd(2)], o = d.get('note', w); if (!o?.khac) return; const all = [o.text, ...o.khac.map(x => x.text)], keep = all[rnd(all.length)]; for (const t of all) if (t !== keep) gone.add(t); d.set('note', w, { text: keep }); },
    unnote: d => { const w = '水火'[rnd(2)], o = d.get('note', w); if (!o) return; for (const t of [o.text, ...(o.khac || []).map(x => x.text)]) gone.add(t); d.set('note', w, null); },
    run: d => { const mine = Object.keys(d.s.view).filter(k => k.startsWith('run ') && d.s.view[k]).map(k => k.slice(4)), id = mine.length && rnd(4) ? mine[rnd(mine.length)] : 'thi-thu/hsk2#r' + ++n, o = d.get('run', id), t = 'p' + ++n; if (o) gone.add(o.i); made.add(t); d.set('run', id, { i: t }); },
    end: d => { const k = Object.keys(d.s.view).find(k => k.startsWith('run ') && d.s.view[k]); if (!k) return; gone.add(d.s.view[k].i); d.set('run', k.slice(4), null); },
    done: d => { d.set('done', 'bai-' + rnd(5), { day: '2026-12-' + (10 + rnd(20)) }); },
    push: d => d.push(['', '', '', 'khong-toi', 'mat-phan-hoi'][rnd(5)]), pull: d => d.pull(rnd(6) === 0), restart: d => d.restart(),
  }, names = [...Object.keys(act), 'push', 'pull', 'push', 'pull', 'event', 'note', 'run'];
  for (let i = 0; i < 70; i++) { const d = ds[rnd(3)], a = names[rnd(names.length)]; await act[a](d); told.push(d.s.id + ':' + a); }
  for (let round = 0; ; round++) { assert.ok(round < 12, 'không dừng lại được'); let busy = false; for (const d of ds) { while (d.s.flight || Object.keys(d.s.dirty).length) { busy = true; if (!d.s.flight) while (await d.pull()); await d.push(''); } while (await d.pull()); } if (!busy) break; }
  const live = d => Object.fromEntries(Object.entries(d.s.view).filter(([, v]) => v !== null)), end = live(ds[0]); for (const d of ds) assert.ok(same(live(d), end), 'các máy phải giống nhau');
  const srv = JSON.parse(await must(`select coalesce(jsonb_object_agg(kind || ' ' || id, data), '{}') from public.sync_items where user_id = '${who}' and not deleted;`)); assert.ok(same(srv, end), 'máy học phải giống máy chủ');
  for (const e of events) assert.ok(end['event ' + e], 'mất câu ' + e); for (const [e, v] of Object.entries(tally)) assert.equal(end['event ' + e].attemptCount, v, 'câu làm lại');
  const days = Object.entries(end).filter(([k]) => k.startsWith('day ')); assert.equal(days.reduce((s, [, v]) => s + v.s, 0), 100 + Object.values(secs).reduce((a, b) => a + b, 0), 'số giây phải đúng, không thiếu không đôi');
  const kept = new Set(Object.entries(end).flatMap(([k, v]) => (k.startsWith('note ') ? [v.text, ...(v.khac || []).map(x => x.text)] : k.startsWith('run ') ? [v.i] : []))); for (const t of made) if (!gone.has(t)) assert.ok(kept.has(t), `mất bản ${t} mà không ai bỏ`);
  return Object.keys(end).filter(k => /~/.test(k)).length + Object.values(end).filter(v => v.khac).length;
};
// Máy cũ nối lại sau khi máy kia đã xóa: mục không sửa thì không hiện lại (P0-11). Viết lại sau khi đã thấy dấu xóa thì được.
const revive = async () => {
  const who = randomUUID(); await must(`insert into auth.users values ('${who}', null);`); const [a, b] = ['may-tinh-01', 'dien-thoai'].map(id => new Device(who, id)), sync = async d => { while (await d.pull()); await d.push(''); while (await d.pull()); };
  await a.pull(); a.set('fav', '水', {}); a.set('note', '水', { text: 'cũ' }); await sync(a); await sync(b); a.set('fav', '水', null); a.set('note', '水', null); await sync(a); b.set('done', 'bai-1', { day: DAY }); await sync(b); await sync(a); for (const d of [a, b]) assert.deepEqual([d.get('fav', '水'), d.get('note', '水')], [null, null]);
  b.set('note', '水', { text: 'viết lại' }); await sync(b); await sync(a); assert.equal(a.get('note', '水').text, 'viết lại');
};
// Hai lần liền một máy thua ở cùng một phiên: phải còn đủ ba bản.
const branches = async () => {
  const who = randomUUID(); await must(`insert into auth.users values ('${who}', null);`); const [a, b] = ['may-tinh-01', 'dien-thoai'].map(id => new Device(who, id)), R = 'thi-thu/hsk2#r1', settle = async d => { do { while (await d.pull()); await d.push(''); } while (d.s.flight || Object.keys(d.s.dirty).length); while (await d.pull()); };
  await a.pull(); a.set('run', R, { i: 'gốc' }); await settle(a); await settle(b); a.set('run', R, { i: 'a1' }); b.set('run', R, { i: 'b1' }); await settle(a); await settle(b); a.set('run', R, { i: 'a2' }); b.set('run', R, { i: 'b2' }); await settle(a); await settle(b); await settle(a);
  for (const d of [a, b]) assert.deepEqual(Object.entries(d.s.view).filter(([k]) => k.startsWith('run ')).map(([, v]) => v.i).sort(), ['a2', 'b1', 'b2']);
};
// Máy này xóa, máy kia đang sửa ghi chú đó: dù máy nào lên mạng trước thì bản sửa vẫn còn.
const editWins = async () => { for (const first of [0, 1]) { const who = randomUUID(); await must(`insert into auth.users values ('${who}', null);`); const ds = ['may-tinh-01', 'dien-thoai'].map(id => new Device(who, id)), sync = async d => { while (await d.pull()); await d.push(''); while (await d.pull()); }; await ds[0].pull(); ds[0].set('note', '水', { text: 'cũ' }); await sync(ds[0]); await sync(ds[1]); ds[0].set('note', '水', null); ds[1].set('note', '水', { text: 'đang sửa' }); for (const i of first ? [1, 0, 1] : [0, 1, 0]) await sync(ds[i]); for (const d of ds) assert.equal(d.get('note', '水')?.text, 'đang sửa'); } };
(async () => {
  const N = +process.argv[2] || 60, from = +process.argv[3] || 1; let bad = 0, both = 0; try {
    await must('create database thu;', 'postgres'); await must(fs.readFileSync(path.join(__dirname, 'supabase-gia.sql'), 'utf8')); const dir = path.join(ROOT, 'supabase/migrations'); for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.sql')).sort()) await must(fs.readFileSync(path.join(dir, f), 'utf8'));
    await revive(); console.log('✔ P0-11 máy có bản cũ nối lại không làm sống lại mục đã xóa; viết lại thì được'); await branches(); console.log('✔ P0-04 một phiên bị sửa ở hai máy hai lần liền: còn đủ cả ba bản'); await editWins(); console.log('✔ P0-11 xóa ở máy này, sửa ở máy kia: bản sửa còn, không tùy máy nào lên mạng trước'); const seeds = Array.from({ length: N }, (_, i) => from + i);
    await Promise.all([1, 2, 3].map(async () => { for (let s; (s = seeds.shift()) !== undefined; ) try { both += await scenario(s); } catch (e) { bad++; if (bad < 4) console.log('✖ hạt giống', s, String(e.message).slice(0, 300)); } }));
    console.log(bad ? '✖' : '✔', `P0-03, 04, 05: ${N} kịch bản ngẫu nhiên ba máy, ${bad} kịch bản sai; ${both} lần phải giữ cả hai bản`);
  } catch (e) { bad++; console.log('✖', String(e.stack || e).slice(0, 900)); } finally { stop(); } console.log(bad ? 'Có lỗi' : 'Tất cả đạt'); process.exit(bad ? 1 : 0);
})();

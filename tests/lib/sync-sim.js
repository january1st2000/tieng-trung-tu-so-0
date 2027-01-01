/* Một kịch bản ngẫu nhiên: ba máy cùng một tài khoản, mã thật của trang. Mất mạng, mất phản hồi, đóng trang giữa lúc ghi, hết chỗ.
 * Cuối cùng mọi máy phải giống nhau, số đếm đúng bằng số việc đã làm, và không bản ghi chú, phiên, câu trả lời nào mất mà người học không bỏ. */
const assert = require('node:assert/strict'), { device, text } = require('./sync-world');
const DAYS = ['2026-12-29', '2026-12-30', '2026-12-31'], J = x => JSON.parse(JSON.stringify(x));
const random = seed => { let x = (seed * 2654435761) >>> 0; return n => { x = (x + 0x6d2b79f5) >>> 0; let t = Math.imul(x ^ (x >>> 15), 1 | x); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) % n; }; };
module.exports = async (seed, { server, uid, access, steps = 60, faults = true, watch }) => {
  const rnd = random(seed), net = {}, ds = [0, 1, 2].map(() => device(server, { net })), T = ds[0].TT, W = T.LESSONS.flatMap(l => l.words).slice(0, 12), log = [];
  const made = new Map(), gone = new Set(), asked = new Map(), flags = new Map(); let n = 0, secs = 0, quiet = false;
  net.fault = () => (quiet || !faults ? '' : ['', '', '', '', 'khong-toi', 'mat-phan-hoi', 503][rnd(7)]);
  // Máy 1 và 2 cùng có một bản sao lưu cũ từ trước: nhập ở cả hai thì không được đếm đôi.
  const old = device(null); old.store.update(s => { T.answer(s, { id: 'cu-1', q: { kind: 'meaning', word: W[0], options: [{ ok: true, label: 'x' }] }, ok: true, p: 0, day: DAYS[0], srs: 'co', now: Date.parse(DAYS[0]) }); T.addTime(s, DAYS[0], 100); s.notes[W[11].zh] = 'từ trước'; }); asked.set('cu-1', DAYS[0]); secs = 100; const pack = old.store.pack();
  for (const d of ds.slice(0, 2)) assert.ok(d.store.restore(d.store.check(JSON.stringify(pack)).data, 'gop').ok);
  for (const [i, d] of ds.entries()) { quiet = true; await d.login(uid, i < 2 ? 'nhap' : 'khong', access); quiet = false; }
  const HAN = Object.keys(T.HANZI), pens = new Set(), judged = new Set(), steps2 = []; let last;
  const act = {
    answer: d => { const id = 'c' + ++n, w = W[rnd(W.length)], ok = rnd(3) > 0, skip = rnd(5) === 0, day = DAYS[rnd(3)]; if (d.store.update(s => T.answer(s, { id, q: { kind: 'meaning', word: w, options: [{ ok: true, label: 'đúng' }, { label: 'sai' }] }, ok, skip, p: ok ? 0 : 1, day, srs: 'co', now: Date.parse(day) + n * 1000 }))) asked.set(id, day); },
    time: d => { const s = 1 + rnd(40); if (d.store.update(x => T.addTime(x, DAYS[rnd(3)], s))) secs += s; },
    done: d => d.store.update(s => { s.done[T.LESSONS[rnd(6)].id] ||= DAYS[rnd(3)]; }),
    note: d => { const w = W[rnd(3)].zh, t = 'g' + ++n, was = d.store.state.notes[w]; if (d.store.setNote(w, t, was)) { made.set(t, 'note'); if (was) gone.add(was); } },
    unnote: d => { const w = W[rnd(3)].zh, was = d.store.state.notes[w]; if (was && d.store.setNote(w, '', was)) gone.add(was); },
    pick: async d => { const x = d.sync.info()?.notes[0]; if (!x) return; const all = [x.text, ...x.khac.map(y => y.text)], keep = all[rnd(all.length)]; if ((await d.sync.pickNote(x.word, keep, all)).ok) for (const t of all) if (t !== keep) gone.add(t); },
    fav: d => { const w = W[rnd(4)].zh; d.store.update(s => { s.fav = s.fav.includes(w) ? s.fav.filter(x => x !== w) : [...s.fav, w]; }); },
    run: d => { const key = 'bai-' + (1 + rnd(2)), r = d.store.runs.load(key) || { key, id: 'r' + ++n, cv: 'x', list: [1, 2, 3], ans: [null, null, null], todo: [0, 1, 2], i: 0, re: {} }, t = 'p' + ++n, was = r.moc; r.moc = t; r.i = 1 + rnd(2); if (d.store.runs.save(r)) { made.set(t, 'run'); if (was) gone.add(was); } },
    finish: d => { const key = 'bai-' + (1 + rnd(2)), r = d.store.runs.load(key); if (!r) return; gone.add(r.moc); if (rnd(2)) d.store.runs.end(r); else d.store.runs.drop(key); },
    swap: async d => { const x = d.sync.info()?.runs[0]; if (!x) return; if (rnd(3)) await d.sync.pickRun(x.id); else if ((await d.sync.dropRun(x.id)).ok) gone.add(x.run.moc); },
    again: async d => { await d.store.exclusive(() => d.store.restore(d.store.check(JSON.stringify(pack)).data, 'gop')); },
    write: d => { const zh = HAN[rnd(3)], id = d.store.update(s => { last = d.TT.recordWriting(s, zh, 'free', { day: DAYS[rnd(3)] }); }) && last; if (id) pens.add(id); },
    judge: d => { const id = Object.entries(d.store.state.writing).find(([, x]) => x.self === undefined)?.[0]; if (id && d.store.update(s => { s.writing[id].self = true; })) judged.add(id); },
    piece: d => { const at = Object.entries(d.store.state.pieces).filter(([, r]) => r.picks.length < r.order.length)[0]; if (!at || rnd(6) === 0) return void d.store.update(s => d.TT.startPieces(s, rnd(2))); const [id, r] = at, i = r.picks.length, v = r.options[rnd(6)]; if (d.store.update(s => d.TT.pickPiece(s, id, i, v))) steps2.push(['pieces', 'picks', r.group, r.order[i], v]); },
    fill: d => { const at = Object.entries(d.store.state.fills).filter(([, r]) => r.results.length < r.order.length)[0]; if (!at || rnd(6) === 0) return void d.store.update(s => d.TT.startFill(s, rnd(2), undefined, 'type')); const [id, r] = at, i = r.results.length, ok = rnd(2); if (d.store.update(s => d.TT.answerFill(s, id, i, 'type', ok ? r.order[i] : '口'))) steps2.push(['fills', 'results', r.group, r.order[i], ok ? '+' : '-']); },
    sync: d => d.sync.run(), reopen: d => { d.open(); },
    crash: async d => { d.disk.bomb = 1 + rnd(12); const before = d.sync.run(); await before; d.disk.bomb = 0; d.open(); },
    full: async d => { d.disk.limit = d.disk.size() + rnd(3000); await d.sync.run(); d.disk.limit = Infinity; d.store.save(); },
  }, names = [...Object.keys(act), 'answer', 'answer', 'sync', 'sync', 'sync', 'run', 'note'].filter(k => faults || !['crash', 'full'].includes(k));
  const inFlight = []; for (let i = 0; i < steps; i++) { const d = ds[rnd(3)], a = names[rnd(names.length)]; log.push(ds.indexOf(d) + ':' + a); const p = act[a](d); if (a === 'sync' && rnd(2)) inFlight.push(p); else await p; watch?.(ds, log.at(-1)); } // có lúc học tiếp trong khi đang gửi
  await Promise.all(inFlight); quiet = true; const settle = async () => { for (let r = 0; r < 8; r++) { let busy = false; for (const d of ds) { await d.sync.run(); assert.equal(d.sync.status.phase, 'xong', text(d.sync.status)); } for (const d of ds) if (d.sync.info().pending !== 0) busy = true; watch?.(ds, 'yên ' + r); if (!busy && r > 1) return; } assert.fail('không yên được: ' + text(ds.map(d => d.sync.info()))); };
  await settle(); const see = d => { const i = d.sync.info(), s = J(d.store.pack().state); s.fav.sort(); s.mine.sort(); s.log.sort((x, y) => (x.timestamp + x.eventId < y.timestamp + y.eventId ? -1 : 1)); for (const k of ['last', 'start', 'from', 'place', 'plan']) delete s[k]; return { ...s, alt: [...i.notes].sort((x, y) => (x.word < y.word ? -1 : 1)), live: [...new Set([...i.runs.map(x => x.run), ...Object.values(d.store.runs.all())].map(r => r.moc))].sort() }; }, end = see(ds[0]); 
  for (const [i, d] of ds.entries()) { const s = see(d); for (const k of Object.keys(end)) assert.equal(text(s[k]), text(end[k]), `máy ${i} khác máy 0 ở ${k}${k === 'log' ? ': ' + [s, end].map(z => z.log.map(e => text(e))).map((m, j, both) => m.filter(x => !both[1 - j].includes(x)).join(' ')).join(' ≠ ') : ''}; ${log.join(' ')}`); }
  for (const id of asked.keys()) assert.ok(end.log.some(e => e.eventId === id), 'mất câu ' + id);
  for (const day of DAYS) { const want = [...asked.values()].filter(x => x === day).length, r = Object.entries(end.days[day]?.r || {}).reduce((s, [, v]) => s + v, 0); assert.equal(r, want, `số câu ngày ${day}; ${log.join(' ')}`); } assert.equal(Object.values(end.days).reduce((s, x) => s + x.s, 0), secs, 'số giây; ' + log.join(' '));
  const per = {}; for (const e of end.log) { const w = (per[e.wordId] ||= [0, 0, 0]); if (e.firstResult === 'SKIPPED') w[2]++; else w[e.firstResult === 'CORRECT' ? 0 : 1]++; } for (const [w, [a, b, q]] of Object.entries(per)) assert.deepEqual([...(end.words[w].n || [0, 0]), end.words[w].q], [a, b, q], 'số đếm của từ ' + w);
  const have = new Set([...end.live, ...Object.values(end.notes), ...end.alt.flatMap(x => x.khac.map(y => y.text))]); for (const [t, kind] of made) if (!gone.has(t)) assert.ok(have.has(t), `mất bản ${kind} ${t} mà không ai bỏ; ${log.join(' ')}`);
  for (const id of pens) assert.ok(end.writing[id], 'mất lần viết ' + id); for (const id of judged) assert.equal(end.writing[id].self, true, 'mất tự đánh giá ' + id); assert.equal(Object.keys(end.writing).length, pens.size);
  for (const [f, s, g, zh, v] of steps2) assert.ok(Object.values(end[f]).some(r => r.group === g && [...r[s]].some((x, i) => x === v && r.order[i] === zh)), `mất câu luyện viết ${f} ${zh} ${v}; ${log.join(' ')}`);
  for (const [f, s] of [['pieces', 'picks'], ['fills', 'results']]) { const have = Object.values(end[f]).reduce((n, r) => n + r[s].length, 0), did = steps2.filter(x => x[0] === f).length; assert.ok(have <= did, `đếm đôi ${f}: ${have} > ${did}; ${log.join(' ')}`); }
  for (const d of ds) { const used = [...d.disk.m.keys()].filter(k => /tieng-trung-bo\//.test(k)); assert.deepEqual(used, [], 'còn dấu bỏ thừa'); }
  return { both: end.alt.length + ds.reduce((s, d) => s + d.sync.info().runs.length, 0) };
};

// Kiểm thử máy chủ đồng bộ trên PostgreSQL thật, dựng sạch mỗi lần. Chỉ dùng dữ liệu giả.
// node supabase/tests/run.js            chạy hết
// node supabase/tests/run.js --mau      chạy hết rồi ghi lại các mẫu JSON ở docs/sync/mau
// Cần PostgreSQL 15 trở lên. PGBIN là thư mục chứa initdb, mặc định /usr/lib/postgresql/16/bin.
const { execFileSync, spawn } = require('node:child_process'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), assert = require('node:assert/strict'), { randomUUID } = require('node:crypto');
const ROOT = path.join(__dirname, '../..'), BIN = process.env.PGBIN || '/usr/lib/postgresql/16/bin', dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sync5-')), PORT = String(20000 + process.pid % 20000), root = process.getuid?.() === 0;
const as = (cmd, args, o) => (root ? execFileSync('su', ['postgres', '-s', '/bin/sh', '-c', [cmd, ...args].map(x => `'${x.replaceAll("'", "'\\''")}'`).join(' ')], o) : execFileSync(cmd, args, o));
if (root) execFileSync('chown', ['postgres', dir]);
const quiet = { stdio: ['ignore', 'pipe', 'pipe'] };
as(BIN + '/initdb', ['-D', dir + '/d', '-U', 'postgres', '-A', 'trust', '-E', 'UTF8', '--locale=C.UTF-8'], quiet);
as(BIN + '/pg_ctl', ['-D', dir + '/d', '-w', '-l', dir + '/log', '-o', `-p ${PORT} -k ${dir} -c listen_addresses= -c fsync=off`, 'start'], { stdio: 'ignore' });
const stop = () => { try { as(BIN + '/pg_ctl', ['-D', dir + '/d', '-m', 'immediate', 'stop'], { stdio: 'ignore' }); } catch { /* đã dừng */ } fs.rmSync(dir, { recursive: true, force: true }); };
const psql = (sql, db = 'thu') => new Promise(done => {
  const p = spawn(BIN + '/psql', ['-h', dir, '-p', PORT, '-U', 'postgres', '-d', db, '-X', '-q', '-At', '-v', 'ON_ERROR_STOP=1', '-v', 'VERBOSITY=verbose']); let out = '', err = ''; p.stdout.on('data', x => (out += x)); p.stderr.on('data', x => (err += x)); p.stdin.on('error', () => {}); p.stdin.end(sql); p.on('close', code => done({ code, out: out.trim(), err: err.trim() }));
});
const must = async (sql, db) => { const r = await psql(sql, db); assert.equal(r.code, 0, r.err); return r.out; };
const lit = x => { const s = JSON.stringify(x); let q = '$j$'; while (s.includes(q)) q = '$j' + q.length + '$'; return q + s + q; };
// Đóng vai một người gọi API: vai trò và phiên đăng nhập đặt đúng như Supabase làm cho từng yêu cầu.
const role = (who, sql) => `begin; set local role ${who ? 'authenticated' : 'anon'}; set local request.jwt.claims = '${who ? JSON.stringify({ sub: who, role: 'authenticated' }) : ''}'; ${sql} commit;`;
const sql = (who, text) => psql(role(who, text));
const call = async (who, fn, body) => { const r = await sql(who, `select public.${fn}(${lit(body)}::jsonb);`); assert.equal(r.code, 0, r.err); return JSON.parse(r.out); };
const push = (who, changes, o = {}) => call(who, 'sync_push', { schema: 1, opId: randomUUID(), deviceId: 'may-tinh-01', epoch: 1, changes, ...o });
const pull = (who, cursor = 0, o = {}) => call(who, 'sync_pull', { schema: 1, epoch: null, cursor, ...o });
const all = async (who, o = {}) => { const items = []; let cursor = 0, r; do { r = await pull(who, cursor, o); assert.ok(r.ok, JSON.stringify(r)); items.push(...r.items); cursor = r.cursor; } while (r.more); return { items, cursor, epoch: r.epoch }; };
const user = async () => { const id = randomUUID(); await must(`insert into auth.users values ('${id}', 'gia-${id.slice(0, 8)}@example.invalid');`); return id; };
const put = (kind, id, data, baseRev = 0) => ({ kind, id, baseRev, data }), del = (kind, id, baseRev) => ({ kind, id, baseRev, deleted: true });
const denied = (r, what) => { assert.notEqual(r.code, 0, what + ': đáng lẽ phải bị chặn, lại trả ' + r.out); assert.match(r.err, /42501|permission denied|row-level security/, what); };
const T = {}, SAMPLES = {};

T['gửi rồi tải: đủ mục, đúng nội dung, con trỏ dừng đúng chỗ'] = async () => {
  const a = await user(), r = await push(a, [put('done', 'bai-15', { day: '2026-12-31' }), put('note', '水', { text: 'nước <b>"x"</b> \\ $j$ 你好' })]); assert.deepEqual(r.results.map(x => [x.status, x.rev]), [['ok', 1], ['ok', 2]]);
  const p = await pull(a); assert.deepEqual(p.items, [{ kind: 'done', id: 'bai-15', rev: 1, deleted: false, data: { day: '2026-12-31' } }, { kind: 'note', id: '水', rev: 2, deleted: false, data: { text: 'nước <b>"x"</b> \\ $j$ 你好' } }]); assert.equal(p.more, false); assert.equal(p.cursor, 2); assert.deepEqual((await pull(a, 2)).items, []);
};
T['P0-05 mất phản hồi rồi gửi lại cùng mã: chỉ ghi một lần, nhận đúng kết quả cũ'] = async () => {
  const a = await user(), body = { schema: 1, opId: randomUUID(), deviceId: 'dien-thoai', epoch: 1, changes: [put('event', 'luot-1/1', { firstResult: 'CORRECT' })] }, x = await call(a, 'sync_push', body), y = await call(a, 'sync_push', body);
  assert.deepEqual({ ...y, replayed: undefined }, { ...x, replayed: undefined }); assert.equal(y.replayed, true); assert.equal((await all(a)).items.length, 1); assert.equal((await pull(a)).cursor, 1);
  assert.equal((await call(a, 'sync_push', { ...body, changes: [put('event', 'luot-1/2', {})] })).error, 'op_mismatch'); assert.equal((await all(a)).items.length, 1);
};
T['P0-05 hai lần gửi lại cùng mã chạy cùng lúc: vẫn chỉ ghi một lần'] = async () => {
  const a = await user(), body = { schema: 1, opId: randomUUID(), deviceId: 'dien-thoai', epoch: 1, changes: [put('event', 'e1', { n: 1 }), put('event', 'e2', { n: 2 })] }, rs = await Promise.all(Array.from({ length: 8 }, () => call(a, 'sync_push', body)));
  assert.equal(rs.filter(r => !r.replayed).length, 1); assert.ok(rs.every(r => JSON.stringify(r.results) === JSON.stringify(rs[0].results))); assert.equal((await pull(a)).cursor, 2);
};
T['P0-04 mười máy cùng sửa một mục từ một bản: đúng một máy ghi được, chín máy nhận bản hiện tại'] = async () => {
  const a = await user(); await push(a, [put('note', '水', { text: 'gốc' })]);
  const rs = (await Promise.all(Array.from({ length: 10 }, (_, i) => push(a, [put('note', '水', { text: 'máy ' + i }, 1)], { deviceId: 'may-so-000' + i })))).map(r => r.results[0]), won = rs.filter(r => r.status === 'ok'); assert.equal(won.length, 1);
  const now = (await pull(a)).items[0]; assert.equal(now.rev, won[0].rev); for (const r of rs.filter(x => x.status !== 'ok')) assert.deepEqual(r.current, { rev: now.rev, deleted: false, data: now.data });
};
T['P0-04 gửi dồn dập trong lúc máy khác tải theo con trỏ: không sót mục nào'] = async () => {
  const a = await user(), got = new Map(); let cursor = 0, busy = true;
  const reader = (async () => { for (let last = false; ; ) { const r = await pull(a, cursor, { limit: 7 }); for (const x of r.items) { assert.ok(!got.has(x.id), 'tải trùng'); got.set(x.id, x.rev); } cursor = r.cursor; if (!r.more) { if (last) break; last = !busy; } } })();
  await Promise.all(Array.from({ length: 6 }, async (_, w) => { for (let i = 0; i < 12; i++) { const r = await push(a, [put('event', `w${w}-${i}`, { i }), put('event', `w${w}-${i}b`, { i })], { deviceId: 'may-so-000' + w }); assert.ok(r.results.every(x => x.status === 'ok')); } })); busy = false; await reader;
  assert.equal(got.size, 144); assert.deepEqual([...got.values()].sort((x, y) => x - y), Array.from({ length: 144 }, (_, i) => i + 1));
};
T['P0-09 khách không gọi được gì, không đọc được gì'] = async () => {
  for (const fn of ['sync_push', 'sync_pull', 'sync_wipe']) denied(await sql(null, `select public.${fn}('{}'::jsonb);`), fn);
  for (const t of ['sync_accounts', 'sync_items', 'sync_ops']) for (const q of [`select * from public.${t};`, `delete from public.${t};`]) denied(await sql(null, q), t);
};
T['P0-09 B không đọc, thêm, sửa, xóa được dữ liệu của A bằng bảng hay bằng hàm; giả mạo user_id vô hiệu'] = async () => {
  const a = await user(), b = await user(); await push(a, [put('note', '水', { text: 'của A' })]); await push(b, [put('note', '火', { text: 'của B' })]);
  for (const t of ['sync_accounts', 'sync_items']) { const r = await sql(b, `select user_id from public.${t};`); assert.equal(r.code, 0); assert.equal(r.out, b); }
  denied(await sql(b, 'select * from public.sync_ops;'), 'đọc sync_ops');
  for (const [n, q] of Object.entries({ thêm: `insert into public.sync_items (user_id, kind, id, rev, data, device_id) values ('${a}', 'note', 'x', 9, '{}', 'x');`, 'thêm cho chính mình': `insert into public.sync_items (user_id, kind, id, rev, data, device_id) values ('${b}', 'note', 'x', 9, '{}', 'x');`, sửa: `update public.sync_items set data = '{}' where user_id = '${a}';`, xóa: `delete from public.sync_items where user_id = '${a}';`, 'sửa bộ đếm': 'update public.sync_accounts set seq = 0;', 'đổi chủ': `update public.sync_items set user_id = '${a}';`, 'xóa bảng': 'drop table public.sync_items;', truncate: 'truncate public.sync_items;' })) { const r = await sql(b, q); assert.notEqual(r.code, 0, n); assert.match(r.err, /42501/, n); }
  const r = await call(b, 'sync_push', { schema: 1, opId: randomUUID(), deviceId: 'may-cua-b0', epoch: 1, user_id: a, userId: a, changes: [{ ...put('note', '水', { text: 'B giả làm A' }), user_id: a }] }); assert.equal(r.ok, true);
  assert.deepEqual((await all(a)).items.map(x => x.data.text), ['của A']); assert.deepEqual((await all(b)).items.map(x => x.data.text).sort(), ['B giả làm A', 'của B']);
  await call(b, 'sync_wipe', { schema: 1, epoch: 1, confirm: 'XOA HET', user_id: a }); assert.equal((await all(a)).items.length, 1); assert.equal((await push(a, [put('note', '山', { text: 'A vẫn ghi được' })])).ok, true);
};
T['P0-08 cùng mã lần gửi ở hai tài khoản không lẫn nhau'] = async () => {
  const a = await user(), b = await user(), opId = randomUUID(); await push(a, [put('note', 'x', { text: 'A' })], { opId }); const r = await push(b, [put('note', 'y', { text: 'B' })], { opId }); assert.ok(r.ok && !r.replayed); assert.deepEqual((await all(b)).items.map(x => x.id), ['y']);
};
T['không có phiên đăng nhập hợp lệ thì hàm từ chối'] = async () => { const r = await psql(`begin; set local role authenticated; select public.sync_pull('{"schema":1,"cursor":0}'::jsonb); commit;`); assert.equal(JSON.parse(r.out).error, 'not_signed_in'); };
T['P0-11 mục đã xóa để lại dấu; máy có bản cũ gửi lên thì bị từ chối và nhận dấu xóa'] = async () => {
  const a = await user(); await push(a, [put('fav', '水', {})]); const d = await push(a, [del('fav', '水', 1)]); assert.equal(d.results[0].rev, 2);
  for (const base of [0, 1]) { const r = (await push(a, [put('fav', '水', {}, base)], { deviceId: 'may-cu-000' })).results[0]; assert.equal(r.status, 'conflict'); assert.deepEqual(r.current, { rev: 2, deleted: true }); }
  assert.deepEqual((await all(a)).items, [{ kind: 'fav', id: '水', rev: 2, deleted: true }]); assert.equal((await push(a, [put('fav', '水', {}, 2)])).results[0].rev, 3, 'người học chủ động thêm lại thì được');
};
T['lịch sử không xóa lẻ được'] = async () => { const a = await user(); await push(a, ['event', 'mock', 'hist'].map(k => put(k, 'x', { n: 1 }))); const r = await push(a, ['event', 'mock', 'hist'].map((k, i) => del(k, 'x', i + 1))); assert.ok(r.results.every(x => x.status === 'rejected' && x.error === 'not_deletable')); assert.equal((await all(a)).items.filter(x => !x.deleted).length, 3); };
T['trong một lô, mục xung đột không chặn mục khác'] = async () => { const a = await user(); await push(a, [put('note', 'x', { text: '1' })]); const r = await push(a, [put('note', 'x', { text: '2' }, 0), put('note', 'y', { text: '3' })]); assert.deepEqual(r.results.map(x => x.status), ['conflict', 'ok']); };
T['gửi lại đúng nội dung máy chủ đang có thì là ok, không tăng rev'] = async () => { const a = await user(); await push(a, [put('done', 'bai-1', { day: '2026-01-01' })]); const r = await push(a, [put('done', 'bai-1', { day: '2026-01-01' }, 0)]); assert.deepEqual(r.results[0], { kind: 'done', id: 'bai-1', status: 'ok', rev: 1 }); };
T['P0-01 nhập cùng một bản sao lưu từ hai máy: không nhân đôi'] = async () => { const a = await user(), file = [put('mock', 'hsk2/luot-1', { score: 160, max: 200 }), put('event', 'l/1', { firstResult: 'INCORRECT' }), put('run', 'thi-thu/hsk2#abc', { i: 5 })]; for (const deviceId of ['may-tinh-01', 'dien-thoai', 'may-tinh-01']) await push(a, file, { deviceId }); const x = await all(a); assert.equal(x.items.length, 3); assert.equal(x.cursor, 3); };
T['xóa sạch: đợt dữ liệu tăng, máy cũ không đẩy lại được, gửi lại lệnh xóa cũ vô hiệu'] = async () => {
  const a = await user(), old = { schema: 1, opId: randomUUID(), deviceId: 'may-cu-000', epoch: 1, changes: [put('note', 'x', { text: 'cũ' })] }; await call(a, 'sync_push', old); const w = { schema: 1, epoch: 1, confirm: 'XOA HET' };
  assert.equal((await call(a, 'sync_wipe', { ...w, confirm: 'ok' })).error, 'bad_request'); assert.equal((await call(a, 'sync_wipe', w)).epoch, 2); assert.deepEqual((await all(a)).items, []);
  assert.deepEqual([(await call(a, 'sync_push', old)).error, (await push(a, [put('note', 'x', {})])).error, (await pull(a, 1, { epoch: 1 })).error], Array(3).fill('epoch_changed'));
  assert.ok((await push(a, [put('note', 'moi', { text: 'mới' })], { epoch: 2 })).ok); assert.equal((await call(a, 'sync_wipe', w)).error, 'epoch_changed'); assert.equal((await all(a)).items.length, 1);
};
T['con trỏ vượt quá máy chủ, như sau khi phục hồi bản cũ, thì phải tải lại từ đầu'] = async () => { const a = await user(); await push(a, [put('note', 'x', { text: '1' })]); assert.equal((await pull(a, 99)).error, 'epoch_changed'); };
T['yêu cầu sai khuôn bị từ chối cả lô, không ghi gì'] = async () => {
  const a = await user(), ok = put('note', 'tot', { text: '1' }), BAD = { 'loại lạ': [ok, put('hack', 'x', {})], 'mã rỗng': [ok, put('note', '', {})], 'mã dài': [ok, put('note', 'x'.repeat(201), {})], 'baseRev âm': [ok, put('note', 'x', {}, -1)], 'baseRev lẻ': [ok, put('note', 'x', {}, 1.5)], 'data là mảng': [ok, put('note', 'x', [])], 'thiếu data': [ok, { kind: 'note', id: 'x', baseRev: 0 }], 'xóa kèm data': [ok, { ...put('note', 'x', {}), deleted: true }], 'deleted là chữ': [ok, { kind: 'note', id: 'x', baseRev: 0, deleted: 'true' }], 'mục là null': [ok, null], 'trùng mục': [ok, ok], 'rỗng': [], 'quá 200': Array.from({ length: 201 }, (_, i) => put('note', 'n' + i, {})), 'không phải mảng': { a: 1 } };
  for (const [n, c] of Object.entries(BAD)) { const r = await push(a, c); assert.equal(r.error, 'bad_request', n + ' ' + JSON.stringify(r)); }
  for (const [n, o] of Object.entries({ opId: { opId: 'x' }, 'opId số': { opId: 5 }, deviceId: { deviceId: '<b>' }, epoch: { epoch: '1' }, 'epoch lẻ': null })) if (o) assert.equal((await push(a, [ok], o)).error, 'bad_request', n); assert.equal((await push(a, [ok], { epoch: 1.5 })).error, 'epoch_changed'); assert.equal((await push(a, [ok], { schema: 2 })).error, 'schema_unsupported');
  for (const x of [null, [], 'x', 5]) for (const fn of ['sync_push', 'sync_pull', 'sync_wipe']) assert.equal((await call(a, fn, x)).ok, false, fn + JSON.stringify(x)); for (const o of [{ cursor: -1 }, { cursor: 'x' }, { limit: 0 }, { limit: 501 }, { epoch: 'x' }]) assert.equal((await pull(a, 0, o)).error, 'bad_request', JSON.stringify(o));
  assert.equal((await push(a, [ok, put('run', 'to', { x: 'a'.repeat(262200) })])).error, 'too_large'); assert.equal((await push(a, Array.from({ length: 6 }, (_, i) => put('run', 'r' + i, { x: 'a'.repeat(200000) })))).error, 'too_large'); assert.deepEqual((await all(a)).items, []);
};
T['trang tải dừng theo dung lượng mà vẫn đủ mục'] = async () => { const a = await user(); for (let i = 0; i < 8; i++) await push(a, [put('run', 'r' + i, { x: 'a'.repeat(200000) })]); const first = await pull(a, 0, { limit: 500 }); assert.ok(first.more && first.items.length >= 5 && first.items.length < 8, String(first.items.length)); assert.equal((await all(a, { limit: 500 })).items.length, 8); assert.equal((await all(a, { limit: 1 })).items.length, 8); };
T['hết hạn mức: báo riêng từng mục, vẫn xóa và thu nhỏ được'] = async () => { const a = await user(); await push(a, [put('note', 'x', { text: 'dài hơn một chút' })]); await must(`update public.sync_accounts set bytes = 8388598 where user_id = '${a}';`); const r = await push(a, [put('note', 'y', { text: 'thêm' }), put('note', 'x', { text: 'ngắn' }, 1)]); assert.deepEqual(r.results.map(x => x.error || x.status), ['quota_exceeded', 'ok']); assert.equal((await push(a, [del('note', 'x', 2)])).results[0].status, 'ok'); };
T['bộ đếm hạn mức khớp dữ liệu thật; nhật ký quá 5.000 câu thì bỏ câu cũ, không để lại dấu xóa'] = async () => {
  const a = await user(); await push(a, [put('note', 'x', { text: 'giữ' })]); await must(`insert into public.sync_items (user_id, kind, id, rev, data, device_id) select '${a}', 'event', 'cu-' || g, g + 1, '{"n":1}', 'may-cu-000' from generate_series(1, 5000) g; update public.sync_accounts set seq = 5001, items = 5001, bytes = (select sum(octet_length(data::text)) from public.sync_items where user_id = '${a}') where user_id = '${a}';`);
  await push(a, Array.from({ length: 10 }, (_, i) => put('event', 'moi-' + i, { n: 2 }))); const q = await must(`select count(*) filter (where kind = 'event'), min(rev) filter (where kind = 'event'), count(*) filter (where deleted), count(*) filter (where kind = 'note'), count(*) = max(a.items), sum(octet_length(data::text)) = max(a.bytes) from public.sync_items i join public.sync_accounts a using (user_id) where user_id = '${a}';`); assert.equal(q, '5000|12|0|1|t|t');
};
T['xóa tài khoản thì mất hết dữ liệu của người đó, không đụng người khác'] = async () => { const a = await user(), b = await user(); await push(a, [put('note', 'x', {})]); await push(b, [put('note', 'x', {})]); await must(`delete from auth.users where id = '${a}';`); assert.equal(await must(`select count(*) from public.sync_items where user_id in ('${a}', '${b}');`), '1'); assert.equal(await must(`select count(*) from public.sync_ops where user_id = '${a}';`), '0'); };
T['mọi bảng của bản này đều bật RLS, mọi hàm đều khóa search_path'] = async () => { assert.equal(await must("select count(*) from pg_class c join pg_namespace n on n.oid = relnamespace where nspname = 'public' and relkind = 'r' and not relrowsecurity;"), '0'); assert.equal(await must("select count(*) from pg_proc p join pg_namespace n on n.oid = pronamespace where nspname = 'public' and prosecdef and not coalesce(proconfig::text, '') like '%search_path=%';"), '0'); };
T['P0-03 bộ đếm mỗi máy một dòng: hai máy cùng học một ngày khi mất mạng, tổng vẫn đủ'] = async () => {
  const a = await user(), row = s => ({ s, k: { the: [s / 10, s / 10] }, r: {} }); await push(a, [put('day', '2026-12-31/goc', row(100))]); await Promise.all([push(a, [put('day', '2026-12-31/may-tinh-01', row(50))]), push(a, [put('day', '2026-12-31/dien-thoai', row(30))], { deviceId: 'dien-thoai' })]);
  const x = await all(a); assert.equal(x.items.length, 3); assert.equal(x.items.reduce((n, i) => n + i.data.s, 0), 180);
};
T['mẫu JSON: tải đầu, gửi, tải tiếp, gửi lại, xung đột, xóa, đợt mới, lỗi'] = async () => {
  const a = '00000000-0000-4000-8000-00000000000a', b = '00000000-0000-4000-8000-00000000000b'; await must(`insert into auth.users values ('${a}', 'a@example.invalid'), ('${b}', 'b@example.invalid');`); let n = 0; const steps = [];
  const go = async (ghi, tai_khoan, ham, gui) => { const nhan = await call(tai_khoan === 'A' ? a : b, ham, gui); if (nhan.serverTime) nhan.serverTime = '2026-12-31T05:00:00.000Z'; steps.push({ ghi, tai_khoan, ham, gui, nhan }); return nhan; }, op = () => `00000000-0000-4000-8000-0000000001${String(++n).padStart(2, '0')}`, body = (deviceId, changes, epoch = 1) => ({ schema: 1, opId: op(), deviceId, epoch, changes }), cut = name => { SAMPLES[name] = steps.splice(0); }, PC = 'may-tinh-01', DT = 'dien-thoai-01';
  await go('Máy trống tải lần đầu: chưa có gì, epoch 1', 'A', 'sync_pull', { schema: 1, epoch: null, cursor: 0 }); const first = body(PC, [put('done', 'bai-15', { day: '2026-12-31' }), put('card', '水', { level: 2, due: '2027-01-03' }), put('event', 'luot-a1/1', { eventId: 'luot-a1/1', sessionId: 'luot-a1', lessonId: 'bai-15', levelId: 'hsk1', skill: 'the', exerciseType: 'the', questionId: 'q1', wordId: '水', userAnswer: 'nước', correctAnswer: 'nước', firstResult: 'CORRECT', finalResult: 'CORRECT', hintCount: 0, attemptCount: 1, durationMs: 2100, timestamp: '2026-12-31T04:59:00.000Z', day: '2026-12-31' })]); await go('Máy tính gửi bài 15', 'A', 'sync_push', first); await go('Điện thoại tải lần đầu, trang nhỏ: more là true', 'A', 'sync_pull', { schema: 1, epoch: null, cursor: 0, limit: 2 }); await go('Tải trang tiếp theo cho tới khi more là false', 'A', 'sync_pull', { schema: 1, epoch: 1, cursor: 2, limit: 2 }); cut('01-tai-lan-dau');
  const sixteen = body(DT, [put('done', 'bai-16', { day: '2026-12-31' })]); await go('Điện thoại gửi bài 16', 'A', 'sync_push', sixteen); await go('Mất phản hồi, gửi lại nguyên văn cùng opId: replayed, không ghi thêm', 'A', 'sync_push', sixteen); await go('Cùng opId mà đổi nội dung: lỗi của máy khách', 'A', 'sync_push', { ...sixteen, changes: [put('done', 'bai-17', { day: '2026-12-31' })] }); await go('Máy tính tải phần mới sau con trỏ 3', 'A', 'sync_pull', { schema: 1, epoch: 1, cursor: 3 }); cut('02-mat-phan-hoi-gui-lai');
  await go('Máy tính tạo ghi chú và yêu thích', 'A', 'sync_push', body(PC, [put('note', '水', { text: 'nước' }), put('fav', '水', {})])); await go('Điện thoại sửa ghi chú từ rev 5', 'A', 'sync_push', body(DT, [put('note', '水', { text: 'nước, uống' }, 5)])); await go('Máy tính cũng sửa từ rev 5: xung đột, kèm bản hiện tại', 'A', 'sync_push', body(PC, [put('note', '水', { text: 'nước lã' }, 5)])); await go('Điện thoại bỏ yêu thích', 'A', 'sync_push', body(DT, [del('fav', '水', 6)])); await go('Máy có bản cũ gửi lại yêu thích: nhận dấu xóa, không hiện lại', 'A', 'sync_push', body(PC, [put('fav', '水', {}, 6)])); cut('03-xung-dot-va-xoa');
  await go('B đăng nhập trên cùng máy: không thấy gì của A', 'B', 'sync_pull', { schema: 1, epoch: null, cursor: 0 }); await go('B dùng con trỏ của A: bị từ chối, phải tải từ 0', 'B', 'sync_pull', { schema: 1, epoch: 1, cursor: 8 }); await go('B gửi mục trùng tên với A: ghi vào tài khoản B', 'B', 'sync_push', body(PC, [put('note', '水', { text: 'của B' })])); await go('A tải lại: dữ liệu A không đổi', 'A', 'sync_pull', { schema: 1, epoch: 1, cursor: 6 }); cut('04-doi-tai-khoan');
  await go('A xóa sạch dữ liệu trên máy chủ', 'A', 'sync_wipe', { schema: 1, epoch: 1, confirm: 'XOA HET' }); await go('Máy còn đợt cũ gửi lên: từ chối', 'A', 'sync_push', body(DT, [put('done', 'bai-18', { day: '2026-12-31' })])); await go('Tải lại từ đầu với epoch null', 'A', 'sync_pull', { schema: 1, epoch: null, cursor: 0 }); cut('05-xoa-sach-doi-dot');
  await go('Bản đặc tả lạ', 'A', 'sync_pull', { schema: 99, cursor: 0 }); await go('Mục sai khuôn: at là vị trí trong lô, không mục nào được ghi', 'A', 'sync_push', body(PC, [put('note', 'a', { text: '1' }), put('la', 'x', {})], 2)); await go('Xóa lẻ lịch sử', 'A', 'sync_push', body(PC, [put('mock', 'hsk2/luot-1', { score: 160, max: 200 })], 2)); await go('… thì bị từ chối riêng mục đó', 'A', 'sync_push', body(PC, [del('mock', 'hsk2/luot-1', 9)], 2)); cut('06-loi');
};

(async () => {
  let bad = 0; try {
    await must('create database thu;', 'postgres'); await must(fs.readFileSync(path.join(__dirname, 'supabase-gia.sql'), 'utf8')); const files = fs.readdirSync(path.join(ROOT, 'supabase/migrations')).filter(f => f.endsWith('.sql')).sort(); for (const f of files) await must(fs.readFileSync(path.join(ROOT, 'supabase/migrations', f), 'utf8'));
    const only = new RegExp(process.env.CHI || ''), queue = Object.entries(T).filter(([n]) => only.test(n)); await Promise.all([1, 2, 3].map(async () => { for (let t; (t = queue.shift()); ) try { await t[1](); console.log('✔', t[0]); } catch (e) { bad++; console.log('✖', t[0], '\n   ', String(e.stack || e).slice(0, 900)); } }));
    if (!process.env.CHI) try { // đúng các bước ở docs/sync/van-hanh.md, lấy lệnh ngay từ tài liệu
      const [stop1, open1, bump] = [...fs.readFileSync(path.join(ROOT, 'docs/sync/van-hanh.md'), 'utf8').matchAll(/```sql\n([\s\S]*?)```/g)].map(m => m[1]), a = await user(); await push(a, [put('note', 'x', { text: '1' }), put('note', 'y', { text: '2' })]);
      await must(stop1); denied(await sql(a, "select public.sync_push('{}'::jsonb);"), 'đã chặn ghi'); denied(await sql(a, "select public.sync_wipe('{}'::jsonb);"), 'đã chặn xóa'); assert.equal((await all(a)).items.length, 2, 'vẫn đọc được');
      const copy = as(BIN + '/pg_dump', ['-h', dir, '-p', PORT, '-U', 'postgres', '-d', 'thu', '--schema=public', '--data-only'], { ...quiet, maxBuffer: 1e9 }).toString(), users = await must('select json_agg(u) from auth.users u;');
      await must(open1); await push(a, [put('note', 'z', { text: 'sau khi chép' })]); // máy học giữ con trỏ mới hơn bản chép
      await must('create database phuc;', 'postgres'); await must(fs.readFileSync(path.join(__dirname, 'supabase-gia.sql'), 'utf8').replace(/^create role.*$/m, ''), 'phuc'); for (const f of files) await must(fs.readFileSync(path.join(ROOT, 'supabase/migrations', f), 'utf8'), 'phuc');
      await must(`insert into auth.users select * from json_populate_recordset(null::auth.users, ${lit(JSON.parse(users))});`, 'phuc'); await must(copy, 'phuc'); await must(bump, 'phuc');
      const q = async (fn, body) => { const r = await psql(role(a, `select public.${fn}(${lit(body)}::jsonb);`), 'phuc'); assert.equal(r.code, 0, r.err); return JSON.parse(r.out); };
      assert.equal((await q('sync_pull', { schema: 1, epoch: 1, cursor: 1 })).error, 'epoch_changed'); assert.equal((await q('sync_push', { schema: 1, opId: randomUUID(), deviceId: 'may-tinh-01', epoch: 1, changes: [put('note', 'z', {})] })).error, 'epoch_changed');
      const back = await q('sync_pull', { schema: 1, epoch: null, cursor: 0 }); assert.equal(back.epoch, 2); assert.deepEqual(back.items.map(x => x.data.text), ['1', '2']); console.log('✔ khôi phục theo van-hanh.md: chặn ghi, chép, dựng lại nơi khác, máy cũ bị buộc tải lại');
    } catch (e) { bad++; console.log('✖ khôi phục theo van-hanh.md', String(e.stack || e).slice(0, 900)); }
    if (!process.env.CHI) { // gỡ được sạch và cài lại được
      try { for (const f of [...files].reverse()) await must(fs.readFileSync(path.join(ROOT, 'supabase/rollback', f), 'utf8')); assert.equal(await must("select (select count(*) from pg_class where relname like 'sync\\_%') + (select count(*) from pg_proc where proname like 'sync\\_%');"), '0'); for (const f of files) await must(fs.readFileSync(path.join(ROOT, 'supabase/migrations', f), 'utf8')); console.log('✔ gỡ sạch rồi cài lại được'); } catch (e) { bad++; console.log('✖ gỡ và cài lại', String(e).slice(0, 600)); }
      const at = path.join(ROOT, 'docs/sync/mau'); for (const [name, steps] of Object.entries(SAMPLES)) { const f = path.join(at, name + '.json'), body = JSON.stringify(steps, null, 2) + '\n'; if (process.argv.includes('--mau')) fs.writeFileSync(f, body); else if (!fs.existsSync(f) || fs.readFileSync(f, 'utf8') !== body) { bad++; console.log('✖ mẫu không khớp phản hồi thật:', name); } }
      if (!bad) console.log('✔ mẫu JSON khớp phản hồi thật');
    }
  } catch (e) { bad++; console.log('✖ dựng cơ sở dữ liệu', String(e.stack || e).slice(0, 1500)); } finally { stop(); }
  console.log(bad ? bad + ' lỗi' : 'Tất cả đạt'); process.exit(bad ? 1 : 0);
})();

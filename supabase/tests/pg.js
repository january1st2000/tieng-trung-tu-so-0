// Dựng một PostgreSQL trống, riêng cho lần chạy này. tcp: mở thêm cổng ở 127.0.0.1 cho PostgREST và Auth.
const { execFileSync, spawn } = require('node:child_process'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), assert = require('node:assert/strict');
module.exports = ({ tcp } = {}) => {
  const ROOT = path.join(__dirname, '../..'), BIN = process.env.PGBIN || '/usr/lib/postgresql/16/bin', dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sync5-')), PORT = String(20000 + process.pid % 20000), root = process.getuid?.() === 0;
  const as = (cmd, args, o) => (root ? execFileSync('su', ['postgres', '-s', '/bin/sh', '-c', [cmd, ...args].map(x => `'${x.replaceAll("'", "'\\''")}'`).join(' ')], o) : execFileSync(cmd, args, o));
  if (root) execFileSync('chown', ['postgres', dir]);
  const quiet = { stdio: ['ignore', 'pipe', 'pipe'] };
  as(BIN + '/initdb', ['-D', dir + '/d', '-U', 'postgres', '-A', 'trust', '-E', 'UTF8', '--locale=C.UTF-8'], quiet);
  as(BIN + '/pg_ctl', ['-D', dir + '/d', '-w', '-l', dir + '/log', '-o', `-p ${PORT} -k ${dir} -c listen_addresses=${tcp ? '127.0.0.1' : ''} -c fsync=off`, 'start'], { stdio: 'ignore' });
  let done = false; const stop = () => { if (done) return; done = true; try { as(BIN + '/pg_ctl', ['-D', dir + '/d', '-m', 'immediate', 'stop'], { stdio: 'ignore' }); } catch { /* đã dừng */ } fs.rmSync(dir, { recursive: true, force: true }); };
  process.on('exit', stop); for (const x of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(x, () => process.exit(1)); process.stdout.on('error', () => process.exit(1)); // bị cắt ngang cũng dọn sạch
  const psql = (sql, db = 'thu') => new Promise(done => {
    const p = spawn(BIN + '/psql', ['-h', dir, '-p', PORT, '-U', 'postgres', '-d', db, '-X', '-q', '-At', '-v', 'ON_ERROR_STOP=1', '-v', 'VERBOSITY=verbose']); let out = '', err = ''; p.stdout.on('data', x => (out += x)); p.stderr.on('data', x => (err += x)); p.stdin.on('error', () => {}); p.stdin.end(sql); p.on('close', code => done({ code, out: out.trim(), err: err.trim() }));
  });
  const must = async (sql, db) => { const r = await psql(sql, db); assert.equal(r.code, 0, r.err); return r.out; };
  return { ROOT, BIN, dir, PORT, as, quiet, stop, psql, must };
};

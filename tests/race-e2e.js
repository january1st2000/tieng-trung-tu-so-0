// Hai tab thật cùng làm: A nhập hoặc hoàn tác bản sao lưu đúng lúc B lưu phiên thi. B đã báo lưu được thì phiên của B phải còn.
// node tests/race-e2e.js [chromium|firefox|webkit] [số lượt ngẫu nhiên]. Chỉ dùng dữ liệu giả.
const { [process.argv[2] || 'chromium']: engine } = require('playwright'), http = require('node:http'), fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const root = path.join(__dirname, '..'), N = +(process.argv[3] || 60), KEY = 'thi-thu/hsk2', K = 'tieng-trung-phien/' + KEY, TYPE = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html' };
const server = http.createServer((q, r) => { const f = path.join(root, new URL(q.url, 'http://x').pathname.replace(/\/$/, '/index.html')); if (!f.startsWith(root) || !fs.statSync(f, { throwIfNoEntry: false })?.isFile()) { r.writeHead(404); return r.end(); } r.setHeader('Content-Type', TYPE[path.extname(f)] || 'application/octet-stream'); fs.createReadStream(f).pipe(r); });
(async () => {
  await new Promise(k => server.listen(0, '127.0.0.1', k)); const url = `http://127.0.0.1:${server.address().port}/#cai-dat`, b = await engine.launch(), c = await b.newContext({ serviceWorkers: 'block' });
  const open = async () => { const p = await c.newPage(); await p.goto(url); await p.waitForSelector('#chon-file'); return p; }, A = await open(), B = await open(); let bad = 0;
  const once = async ({ undo, replace, busy, lock, hold, off, leave }) => {
    await Promise.all([A, B].map(p => p.evaluate(() => { window.s?.runs.release?.(); })));
    await A.evaluate(() => localStorage.clear()); await A.waitForTimeout(20);
    await A.evaluate(({ undo, replace, KEY }) => { // A chuẩn bị file, và nếu thử hoàn tác thì nhập trước một lần
      window.s = TT.createStore(localStorage); const r = TT.mock.start('hsk2', Date.now() - 9000, 554).run; r.i = 1; r.at = Date.now() - 9000;
      window.file = { state: { ...TT.blank(), done: { 'bai-2': '2026-12-30' } }, runs: replace ? { [KEY]: structuredClone(r) } : {} };
      if (undo) { if (replace && !s.runs.save(r)) throw Error('chuẩn bị'); if (!s.restore({ state: { ...TT.blank(), done: { 'bai-1': '2026-12-30' } }, runs: {} }, 'thay').ok) throw Error('chuẩn bị'); }
    }, { undo, replace, KEY });
    await A.waitForTimeout(20);
    await B.evaluate(() => { window.s = TT.createStore(localStorage); window.run = TT.mock.start('hsk2', Date.now(), 554).run; run.i = 2; if (!s.runs.save(run)) throw Error('chuẩn bị'); });
    await A.waitForFunction(k => JSON.parse(localStorage.getItem(k) || '{}').i === 2, K); await A.evaluate(() => { window.token = s.undoStamp(); });
    const go = Date.now() + 60;
    const [a, [saved, noted]] = await Promise.all([
      A.evaluate(async ({ go, lock, hold, undo, K }) => {
        const P = Storage.prototype, own = { setItem: P.setItem, removeItem: P.removeItem }; let hit = false;
        if (hold) for (const m of Object.keys(own)) P[m] = function (k, ...x) { if (k === K && !hit) { hit = true; while (Date.now() < go + hold); } return own[m].call(this, k, ...x); };
        while (performance.timeOrigin + performance.now() < go); let x; const f = () => { x = undo ? s.undo(token) : s.restore(file, 'thay'); };
        try { if (lock && s.exclusive) await s.exclusive(f); else f(); } finally { Object.assign(P, own); } return { ...x, hit };
      }, { go, lock, hold, undo, K }),
      B.evaluate(async ({ go, busy, off, leave }) => { run.i = 5; run.flags[4] = true; if (busy) while (performance.timeOrigin + performance.now() < go + off); else await new Promise(k => setTimeout(k, go + off - Date.now())); const ok = s.runs.save(run), note = s.update(x => { x.notes['水'] = 'ghi chú của B'; }); if (leave) setTimeout(() => location.reload()); return [ok, note]; }, { go, busy, off, leave })]);
    if (hold) assert.ok(a.hit || a.error, 'chưa chặn đúng chỗ');
    if (leave) { await B.waitForTimeout(300); await B.waitForSelector('#chon-file'); }
    const early = Math.random() < .5; if (!early) await B.waitForTimeout(40); // có lúc mở lại ngay, có lúc chờ một chút
    const C = await open(), read = () => C.evaluate(KEY => { const s = TT.createStore(localStorage), r = s.runs.load(KEY), back = JSON.parse(localStorage.getItem('tieng-trung-truoc-khi-nhap') || '{}'), u = back.runs?.[KEY]; return { i: r?.i ?? null, co: !!r?.flags?.[4], undo: u?.i ?? null, note: s.state.notes['水'] || back.state?.notes?.['水'] || null }; }, KEY);
    let end = await read(); if (early && end.i !== 5) { await C.waitForTimeout(500); end = await read(); }
    await C.close(); return { a: a.ok ? 'xong' : 'báo lỗi', saved, noted, ...end, lostNote: !!noted && !end.note, lost: saved && !((end.i === 5 && end.co) || end.undo === 5) };
  };
  const say = (name, r) => { console.log(r.lost || r.lostNote ? '✖' : '✔', name, JSON.stringify(r)); if (r.lost || r.lostNote) bad++; };
  for (const undo of [false, true]) for (const replace of [false, true]) for (const busy of [false, true]) for (const lock of [false, true])
    say(`${undo ? 'hoàn tác' : 'nhập'}, ${replace ? 'ghi đè' : 'xóa'}, B ${busy ? 'bận' : 'rảnh'}, A ${lock ? 'qua khóa' : 'gọi thẳng'}, dừng 400 ms giữa kiểm và ghi`, await once({ undo, replace, busy, lock, hold: 400, off: 150 }));
  for (const undo of [false, true]) for (const replace of [false, true]) say(`${undo ? 'hoàn tác' : 'nhập'}, ${replace ? 'ghi đè' : 'xóa'}, B lưu xong tải lại trang ngay`, await once({ undo, replace, busy: true, lock: true, hold: 400, off: 150, leave: true }));
  let lost = 0, notes = 0; for (let n = 0; n < N; n++) { const r = await once({ undo: n % 4 === 3, replace: n % 3 === 2, busy: n % 2 === 0, lock: true, hold: 0, off: (n * 7 % 70) / 10 - 1 }); if (r.lost) lost++; if (r.lostNote) notes++; }
  console.log(lost ? '✖' : '✔', `ngẫu nhiên, không dừng: mất phiên ${lost}/${N}, mất ghi chú đã báo lưu ${notes}/${N}`); bad += lost + notes;
  // Yên rồi thì không để lại bản giữ thừa. Bỏ phiên hoặc xóa hết thì phiên không tự hiện lại.
  await B.waitForTimeout(1200); assert.deepEqual(await B.evaluate(() => Object.keys(localStorage).filter(k => /phien-giu|phien-cho|dang-nhap/.test(k))), []);
  await B.evaluate(KEY => { s.runs.save(run); s.runs.drop(KEY); }, KEY); await B.waitForTimeout(500); assert.equal(await B.evaluate(k => localStorage.getItem(k), K), null, 'phiên đã bỏ không được hiện lại');
  await B.evaluate(() => { s.runs.save(run); s.reset(); }); await B.waitForTimeout(500); assert.deepEqual(await B.evaluate(() => Object.keys(localStorage).filter(k => /tieng-trung-phien/.test(k))), [], 'xóa hết rồi thì không còn phiên');
  // Chính tab này vừa lưu rồi nhập thay: bản nhập phải thắng, phiên cũ nằm trong bản hoàn tác.
  const own = await B.evaluate(async KEY => { s.runs.save(run); const r = s.restore({ state: TT.blank(), runs: {} }, 'thay'); await new Promise(k => setTimeout(k, 600)); return [r.ok, s.runs.load(KEY), JSON.parse(localStorage.getItem('tieng-trung-truoc-khi-nhap')).runs[KEY]?.i]; }, KEY); assert.deepEqual(own, [true, null, 5]);
  console.log('✔ bỏ phiên, xóa hết, nhập ở chính tab vừa lưu'); await b.close(); server.close(); console.log(bad ? bad + ' lỗi' : 'Tất cả đạt'); process.exit(bad ? 1 : 0);
})().catch(e => { console.log(e); process.exit(1); });

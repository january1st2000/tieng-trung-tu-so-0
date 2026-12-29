// node tests/storage-e2e.js [thư mục đóng gói] [chromium|firefox|webkit]
const assert = require('node:assert/strict'), http = require('node:http'), fs = require('node:fs'), path = require('node:path');
const pw = require('playwright');
const root = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const types = { html: 'text/html', js: 'text/javascript', css: 'text/css', woff2: 'font/woff2', mp3: 'audio/mpeg' };
const server = http.createServer((req, res) => {
  const file = path.resolve(root, '.' + new URL(req.url, 'http://localhost').pathname.replace(/\/$/, '/index.html'));
  if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
    res.writeHead(404); res.end(); return;
  }
  res.setHeader('content-type', types[file.split('.').at(-1)] || 'application/octet-stream');
  fs.createReadStream(file).pipe(res);
});
const test = async (engine, url) => {
  const b = await pw[engine].launch(), errors = [];
  const ctx = await b.newContext({ viewport: { width: 360, height: 740 }, acceptDownloads: true });
  try {
    const a = await ctx.newPage(), other = await ctx.newPage();
    for (const page of [a, other]) {
      page.setDefaultTimeout(12000);
      page.on('pageerror', e => errors.push(e.message));
      await page.goto(url + '#cai-dat');
      await page.waitForSelector('#chon-file');
    }
    // Không dựa vào thời điểm trình duyệt gửi storage hoặc debounce giao diện.
    await a.evaluate(() => addEventListener('storage', e => e.stopImmediatePropagation(), true));
    const record = (page, id) => page.evaluate(id => TT.createStore(localStorage).update(s => {
      s.done[id] = TT.today(); s.notes.你 = id;
    }), id);
    assert.ok(await record(other, 'bai-1'));
    const [download] = await Promise.all([a.waitForEvent('download'), a.click('[data-act=save-file]')]);
    const file = fs.readFileSync(await download.path());
    assert.equal(JSON.parse(file).state.notes.你, 'bai-1');
    const choose = async () => {
      await a.setInputFiles('#chon-file', { name: 'backup.json', mimeType: 'application/json', buffer: file });
      await a.waitForSelector('[data-how=thay]');
    };
    const note = () => other.evaluate(() => TT.createStore(localStorage).state.notes.你);
    await choose(); assert.ok(await record(other, 'bai-2'));
    await a.click('[data-how=thay]');
    assert.match(await a.innerText('#xem-truoc'), /đã thay đổi/);
    assert.equal(await note(), 'bai-2');
    await choose(); await a.click('[data-how=thay]');
    await a.waitForSelector('[data-act=undo-file]');
    assert.equal(await note(), 'bai-1');
    await a.click('[data-act=undo-file]');
    assert.equal(await note(), 'bai-2');
    // File thứ nhất đọc chậm hơn file thứ hai, không cho phép nhập nhầm.
    await a.evaluate(() => {
      const read = File.prototype.text;
      File.prototype.text = function () {
        return this.name === 'slow.json' ? new Promise(ok => { window.finishRead = () => ok(read.call(this)); }) : read.call(this);
      };
    });
    await a.setInputFiles('#chon-file', { name: 'slow.json', mimeType: 'application/json', buffer: file });
    await a.setInputFiles('#chon-file', { name: 'bad.json', mimeType: 'application/json', buffer: Buffer.from('{') });
    await a.waitForSelector('#xem-truoc .bad');
    await a.evaluate(async () => { await window.finishRead(); await new Promise(resolve => setTimeout(resolve, 50)); });
    assert.equal(await a.locator('[data-act=load-file]').count(), 0);
    assert.equal(await note(), 'bai-2');
    assert.deepEqual(errors, []);
    console.log(engine, b.version(), 'hai tab, xuất, xem trước cũ, thay, hoàn tác, đọc file đảo thứ tự');
  } finally { await b.close(); }
};
(async () => {
  await new Promise(ok => server.listen(0, '127.0.0.1', ok));
  try {
    for (const name of process.argv[3] ? [process.argv[3]] : ['chromium', 'firefox', 'webkit']) {
      try { await test(name, 'http://127.0.0.1:' + server.address().port + '/'); }
      catch (e) { console.error(name, e); process.exitCode = 1; }
    }
  } finally { server.close(); }
})();

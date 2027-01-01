// node tests/tabs-fill-e2e.js [thư mục đóng gói] [chromium|firefox|webkit]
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
      page.setDefaultTimeout(13000);
      page.on('pageerror', e => errors.push(e.message));
      await page.addInitScript(() => addEventListener('storage', e => e.stopImmediatePropagation(), true));
    }
    const n = Number(process.argv[4] || 1);
    for (let i=0;i<n;i++) {
      await a.goto(url+'#luyen-viet/manh');
      await a.evaluate(()=>localStorage.clear());
      await a.reload();
      await a.click('[data-act=pc-start][data-key="0"]');
      await a.click('.pc-options button:nth-child(1)');
      await other.goto(url+'#luyen-viet/manh'); await other.reload();
      await other.click('[data-act=pc-open]');
      await other.click('.pc-options button:nth-child(2)');
      await a.click('#pc-check'); await a.waitForSelector('#pc-list [role=alert]');
      assert.ok(await other.evaluate(()=>{const r=Object.values(TT.createStore(localStorage).state.pieces)[0];return r.picks==='' && r.draft===r.options[1];}));
      await other.click('#pc-check'); await other.waitForSelector('.pc-right');
      await a.goto(url+'#luyen-viet/dien');
      await a.click('[data-act=pf-start][data-key="0"]');
      // B thấy lượt viết tay, nhưng không nhận sự kiện đổi sang chế độ gõ.
      await other.goto(url+'#luyen-viet/dien'); await other.reload();
      await other.waitForSelector('[data-act=pf-open]');
      await a.click('#pf-type'); await a.fill('#pf-input','八');
      await other.click('[data-act=pf-open]');
      await other.waitForSelector('#pf-input');
      assert.equal(await other.inputValue('#pf-input'),'八');
      await other.fill('#pf-input','爱');
      await a.click('#pf-check'); await a.waitForSelector('#pf-list [role=alert]');
      assert.ok(await other.evaluate(()=>{const r=Object.values(TT.createStore(localStorage).state.fills)[0];return r.results==='' && r.draft==='爱';}));
      assert.deepEqual(errors,[]);
      console.log(engine,i+1,'51 + 56');
    }
  } catch (e) {
    for (const p of ctx.pages()) console.error(await p.evaluate(()=>[location.hash,document.querySelector('h1')?.textContent,
      !!document.querySelector('#pf-input'),!!document.querySelector('canvas'),localStorage.getItem(TT.FILL)]));
    throw e;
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

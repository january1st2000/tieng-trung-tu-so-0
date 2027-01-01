// node tests/pieces-e2e.js [thư mục đóng gói] [chromium|firefox|webkit]
const assert = require('node:assert/strict'), http = require('node:http'), fs = require('node:fs'), path = require('node:path');
const pw = require('playwright'), answers = require('./pieces-key.json');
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
  const page = async (width, colorScheme) => {
    const p = await b.newPage({ viewport: { width, height: 740 }, hasTouch: true, colorScheme });
    p.setDefaultTimeout(8000);
    p.on('pageerror', e => errors.push(e.message));
    await p.goto(url + '#luyen-viet');
    await p.click('.pc-call a');
    await p.waitForSelector('#pc-list');
    return p;
  };
  const runs = p => p.evaluate(() => JSON.parse(localStorage.getItem(TT.PIECES)).pieces);
  const fit = async p => assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'tràn ngang');
  const choose = async (p, wrong, useKeyboard = false) => {
    await p.waitForSelector('.pc-options button:enabled');
    const k = await p.evaluate(() => {
      const s = TT.createStore(localStorage).state;
      const r = Object.values(s.pieces).find(x => x.picks.length < x.order.length);
      return { zh: r.order[r.picks.length], options: r.options, length: r.order.length, index: r.picks.length };
    });
    assert.ok((await p.innerText('h1')).endsWith(k.length === 5 ? 'Câu ' + (51 + k.index) : 'Ôn lại 1/1'));
    const right = k.options.indexOf(answers[k.zh]);
    assert.ok(right >= 0);
    // Đúng một nút chứa chính các đường nét bị che, không lộ chữ hoàn chỉnh ở ô đề.
    assert.ok(await p.evaluate(({ zh, right }) => {
      const paths = root => [...root.querySelectorAll('path')].map(x => x.getAttribute('d'));
      const visible = paths(document.querySelector('.pc-target'));
      const missing = TT.STROKES[zh].strokes.filter(d => !visible.includes(d));
      const matches = [...document.querySelectorAll('.pc-options button')].map(b =>
        JSON.stringify(paths(b)) === JSON.stringify(missing));
      return visible.length > 0 && missing.length > 0 && matches[right] && matches.filter(Boolean).length === 1;
    }, { zh: k.zh, right }));
    const opts = p.locator('.pc-options button');
    assert.equal(await opts.count(), 6);
    const option = opts.nth(wrong ? (right + 1) % 6 : right);
    if (useKeyboard) await option.press('Enter'); else await option.tap();
    await fit(p);
    return { zh: k.zh, right };
  };
  const check = async (p, { zh, right }, wrong) => {
    await p.click('#pc-check');
    await p.waitForSelector('.pc-right');
    assert.equal(await p.locator('.pc-wrong').count(), Number(wrong));
    assert.ok((await p.innerText('#pc-feedback')).includes('Đáp án ' + 'ABCDEF'[right] + ' (' + answers[zh] + ')'));
    assert.ok((await p.innerText('#pc-feedback')).includes('để được ' + zh));
    assert.ok(await p.locator('.pc-added').count() >= 2);
    await fit(p);
    await p.click('#pc-task > .btn');
  };
  try {
    let p = await page(320, 'light');
    await fit(p);
    await p.click('[data-act=pc-start][data-key="0"]');
    const first = await choose(p, true, true), draft = await runs(p);
    await p.reload(); await p.click('[data-act=pc-open]');
    await p.waitForSelector('.pc-options [aria-pressed=true]');
    assert.deepEqual(await runs(p), draft);
    await check(p, first, true);
    const second = await choose(p, false), partial = await runs(p);
    await p.goto(url + '#cai-dat');
    const [file] = await Promise.all([p.waitForEvent('download'), p.click('[data-act=save-file]')]);
    const data = fs.readFileSync(await file.path());
    assert.equal(JSON.parse(data).version, 5);
    await p.context().close();
    p = await page(390, 'dark');
    await p.goto(url + '#cai-dat');
    for (const how of ['thay', 'gop']) {
      await p.setInputFiles('#chon-file', { name: 'tieng-trung.json', mimeType: 'application/json', buffer: data });
      await p.click('[data-act=load-file][data-how=' + how + ']');
      await p.waitForSelector('[data-act=undo-file]');
      assert.deepEqual(await runs(p), partial);
    }
    await p.goto(url + '#luyen-viet/manh');
    await p.click('[data-act=pc-open]');
    await p.waitForSelector('.pc-options [aria-pressed=true]');
    await check(p, second, false);
    for (let i = 2; i < 5; i++) await check(p, await choose(p, false), false);
    assert.match(await p.innerText('#pc-result .row'), /Ôn lại 1 câu sai/);
    assert.equal(await p.locator('.pc-answer').count(), 5);
    await p.tap('[data-act=pc-retry]');
    const retry = await choose(p, false); assert.equal(retry.zh, first.zh);
    await check(p, retry, false);
    assert.equal(await p.locator('.pc-answer').count(), 1);
    await p.click('[data-act=pc-list]');
    for (let g = 1; g < 8; g++) {
      await p.click('[data-act=pc-start][data-key="' + g + '"]');
      for (let i = 0; i < 5; i++) await check(p, await choose(p, false), false);
      assert.equal(await p.locator('.pc-answer').count(), 5);
      await p.click('[data-act=pc-list]');
    }
    await p.reload();
    assert.match(await p.innerText('.pc-stats'), /40\/40 chữ/);
    assert.match(await p.innerText('.pc-stats'), /40\/41 câu/);
    assert.equal(await p.locator('.pc-missed').count(), 0);
    assert.equal(Object.keys(await runs(p)).length, 9);
    await p.setViewportSize({ width: 1280, height: 800 }); await fit(p);
    await p.goto(url + '#luyen-viet');
    assert.match(await p.innerText('.hw-top'), /0\/100/);
    assert.deepEqual(errors, []);
    console.log(engine, b.version(), 'đủ 40 chữ, 1 câu ôn, tải lại, xuất file và nhập hai lần, 320/390/1280 px');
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

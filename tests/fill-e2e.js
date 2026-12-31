// node tests/fill-e2e.js [thư mục đóng gói] [chromium|firefox|webkit]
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
  let b = await pw[engine].launch(), socket, seq = 0;
  const errors = [];
  // Playwright 1.57 trên Firefox 144 gửi pointerType rỗng khi gọi mouse.
  // Dùng nguồn chuột WebDriver BiDi của chính Firefox, giữ kiểm tra loại
  // con trỏ. Chỉ bật cổng loopback cho phiên kiểm thử tạm của bản này.
  const command = (method,params = {}) => new Promise((resolve,reject) => {
    const id = ++seq;
    const timer = setTimeout(() => reject(Error(method)),8000);
    socket.onmessage = e => {
      const reply = JSON.parse(e.data);
      if (reply.id !== id) return;
      clearTimeout(timer);
      if (reply.type === 'success') resolve(reply.result);
      else reject(Error(method + ' ' + reply.message));
    };
    socket.send(JSON.stringify({ id,method,params }));
  });
  const page = async (width, colorScheme, hasTouch = true) => {
    const p = await b.newPage({ viewport: { width, height: 740 }, hasTouch, colorScheme });
    p.setDefaultTimeout(8000);
    p.on('pageerror', e => errors.push(e.message));
    await p.goto(url + '#luyen-viet');
    await p.click('.pf-call a');
    await p.waitForSelector('#pf-list');
    return p;
  };
  const runs = p => p.evaluate(() => JSON.parse(localStorage.getItem(TT.FILL)).fills);
  const fit = async p => assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  const draw = async p => {
    const r = JSON.parse(await p.evaluate(() => {
      const el = document.querySelector('#pf-body canvas');
      el.scrollIntoView({block:'center',behavior:'instant'});
      el.addEventListener('pointerdown', e => { if (e.isTrusted) el.dataset.pointer = e.pointerType; }, { once:true });
      const {x,y} = el.getBoundingClientRect();
      return JSON.stringify({x,y});
    }));
    if (socket) {
      const { contexts } = await command('browsingContext.getTree');
      const { context } = contexts.find(c => c.url === p.url());
      const move = (x,y) => ({ type:'pointerMove',x:Math.round(r.x+x),y:Math.round(r.y+y) });
      await command('input.performActions', { context,actions:[{
        type:'pointer',id:'penMouse',parameters:{pointerType:'mouse'},
        actions:[move(20,70),{type:'pointerDown',button:0},
          ...Array.from({length:10},(_,i)=>move(31+11*i,70-0.4*(i+1))),{type:'pointerUp',button:0}]
      }] });
    } else {
      await p.mouse.move(r.x + 20, r.y + 70); await p.mouse.down();
      await p.mouse.move(r.x + 130, r.y + 66, { steps: 10 }); await p.mouse.up();
    }
    assert.equal(await p.evaluate(()=>document.querySelector('#pf-body canvas').dataset.pointer),'mouse');
    assert.ok(await p.evaluate(()=>!!document.querySelector('#pf-compare:enabled')));
  };
  // Sau input.performActions trên Firefox 144, dùng ngữ cảnh trang để
  // lấy tọa độ vì ngữ cảnh locator của Playwright mất hiệu lực tới khi tải lại.
  const clickInk = async (p,selector) => {
    if (!socket) return p.click(selector);
    const pos = await p.evaluate(sel=>{
      const el = document.querySelector(sel);
      el.scrollIntoView({block:'center',behavior:'instant'});
      const {x,y,width,height} = el.getBoundingClientRect();
      return JSON.stringify([x+width/2,y+height/2]);
    },selector);
    await p.mouse.click(...JSON.parse(pos));
  };
  try {
    if (engine === 'firefox' && b.version().startsWith('144.')) {
      await b.close();
      const tmp = http.createServer();
      await new Promise(ok => tmp.listen(0,'127.0.0.1',ok));
      const port = tmp.address().port;
      await new Promise(ok => tmp.close(ok));
      b = await pw.firefox.launch({ args:['--remote-debugging-port=' + port] });
      socket = new WebSocket('ws://127.0.0.1:' + port + '/session');
      await new Promise((ok,fail) => { socket.onopen=ok; socket.onerror=fail; });
    }
    // Tách thao tác cảm ứng khỏi kéo chuột. Firefox có thể gửi sự kiện chuột
    // tương thích sau tap. Xác minh trực tiếp loại con trỏ và trạng thái ô vẽ.
    const touch = await page(320, 'light');
    await touch.tap('[data-act=pf-start][data-key="0"]');
    const pad = touch.locator('#pf-body canvas');
    await pad.evaluate(el => el.addEventListener('pointerdown', e => { el.dataset.pointer = e.pointerType; }));
    await pad.tap();
    assert.equal(await pad.getAttribute('data-pointer'), 'touch');
    await touch.tap('#pf-undo'); await touch.waitForSelector('#pf-compare:disabled');
    await touch.tap('#pf-type'); await touch.waitForSelector('#pf-input');
    await touch.tap('#pf-ink'); await touch.waitForSelector('#pf-body canvas');
    await touch.tap('#pf-show'); await touch.waitForSelector('.pf-status');
    await touch.context().close();
    let p = await page(320, 'light', false);
    if (socket) await command('session.new',{capabilities:{}});
    assert.equal(await p.locator('[data-act=pf-start]').count(), 20);
    await p.click('[data-act=pf-start][data-key="0"]');
    assert.equal(await p.innerText('.pf-gap b'), '□');
    assert.equal(await p.locator('#pf-compare:disabled').count(), 1);
    await draw(p); await clickInk(p,'#pf-undo'); assert.ok(await p.evaluate(()=>document.querySelector('#pf-compare').disabled));
    await draw(p); await clickInk(p,'#pf-compare'); await fit(p);
    assert.equal(await p.evaluate(()=>document.querySelectorAll('.pf-compare canvas').length), 1);
    assert.equal(await p.evaluate(()=>document.querySelectorAll('.pf-compare svg').length), 1);
    await clickInk(p,'#pf-no'); if (socket) await p.reload(); await p.click('[data-act=pf-open]');
    await p.click('#pf-type');
    for (const bad of ['abc', '你好', '1', '']) {
      await p.fill('#pf-input', bad); await p.click('#pf-check');
      assert.match(await p.innerText('#pf-error'), /một chữ Hán/);
    }
    const r = Object.values(await runs(p))[0];
    assert.equal(r.results, 'N');
    // Firefox tự thêm cặp compositionstart/end nếu dùng fill() với chữ Hán.
    // Tạo duy nhất một phiên IME và bấm Enter trước khi cho phiên đó kết thúc.
    await p.locator('#pf-input').evaluate((input, c) => {
      input.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }));
      input.value = c;
      input.dispatchEvent(new InputEvent('input', { isComposing: true, data: c, bubbles: true }));
    }, r.order[1]);
    await p.press('#pf-input', 'Enter');
    assert.equal(Object.values(await runs(p))[0].results, 'N');
    await p.dispatchEvent('#pf-input', 'compositionend');
    await p.reload(); await p.click('[data-act=pf-open]');
    assert.equal(await p.inputValue('#pf-input'), r.order[1]);
    await p.goto(url + '#cai-dat');
    const [file] = await Promise.all([p.waitForEvent('download'), p.click('[data-act=save-file]')]);
    const data = fs.readFileSync(await file.path());
    assert.equal(JSON.parse(data).version, 6);
    const original = await runs(p);
    await p.context().close();
    p = await page(390, 'dark', false);
    await p.goto(url + '#cai-dat');
    for (const how of ['thay', 'gop']) {
      await p.setInputFiles('#chon-file', { name: 'fill.json', mimeType: 'application/json', buffer: data });
      await p.click('[data-act=load-file][data-how=' + how + ']');
      await p.waitForSelector('[data-act=undo-file]');
      assert.deepEqual(await runs(p), original);
    }
    await p.goto(url + '#luyen-viet/dien'); await p.click('[data-act=pf-open]');
    assert.equal(await p.inputValue('#pf-input'), r.order[1]);
    await p.press('#pf-input', 'Enter'); assert.match(await p.innerText('#pf-body'), /Gõ đúng/);
    await p.click('[data-act=pf-open]'); await p.fill('#pf-input', '猫'); await p.click('#pf-check');
    assert.match(await p.innerText('#pf-body'), /Gõ sai/);
    await p.click('[data-act=pf-open]'); await p.click('#pf-show'); await p.click('[data-act=pf-open]');
    await p.click('#pf-ink'); await draw(p); await clickInk(p,'#pf-compare');
    await p.reload(); await p.click('[data-act=pf-open]');
    assert.equal(await p.locator('#pf-type').count(), 0);
    await p.click('#pf-yes'); await p.click('[data-act=pf-review]');
    await fit(p); assert.equal(await p.locator('.pc-answer').count(), 5);
    assert.equal(Object.values(await runs(p))[0].results, 'N+-?Y');
    await p.click('[data-act=pf-retry]');
    const retry = Object.values(await runs(p)).find(x => !x.results);
    assert.equal([...retry.order].sort().join(''), [r.order[0], r.order[2], r.order[3]].sort().join(''));
    await p.context().close();

    // Qua giao diện với 100 câu ở ngữ cảnh mới, không gọi hàm ghi tiến độ.
    p = await page(320, 'light');
    for (let g = 0; g < 20; g++) {
      await p.click('[data-act=pf-start][data-key="' + g + '"]'); await p.click('#pf-type');
      const order = Object.values(await runs(p)).find(x => x.group === g).order;
      for (const [i, c] of [...order].entries()) {
        const view = await p.evaluate(({ c, i }) => {
          const el = q => document.querySelector(q);
          const prompt = el('.pf-sentence');
          if (prompt.textContent.includes(c) || prompt.querySelectorAll('.pf-gap').length !== 1 ||
              !el('h1').textContent.endsWith(String(56 + i))) throw Error('Lộ chữ hoặc sai vị trí ' + c);
          if (document.documentElement.scrollWidth > innerWidth) throw Error('Tràn ' + c);
          const input = el('#pf-input');
          input.value = ' ' + c + ' '; input.dispatchEvent(new Event('input', { bubbles: true }));
          el('#pf-check').click();
          const result = [el('.pf-gap b').textContent, el('.pf-status').textContent.includes('Gõ đúng')];
          el('#pf-body .btn').click();
          return result;
        }, { c, i });
        assert.deepEqual(view, [c, true]);
      }
      await fit(p);
      await p.click('[data-act=pf-list]');
    }
    await p.reload();
    assert.match(await p.innerText('.pf-status'), /100\/100 câu/);
    assert.match(await p.innerText('.pf-status'), /Gõ đúng 100\/100/);
    await p.setViewportSize({ width: 1280, height: 800 }); await fit(p);
    await p.goto(url + '#luyen-viet'); assert.match(await p.innerText('.hw-top'), /0\/100/);
    assert.deepEqual(errors, []);
    console.log(engine, b.version(), '100 câu, gõ, tự viết, IME, ôn sai, lưu dở, sao lưu và gộp, 320/390/1280 px');
  } finally { socket?.close(); await b.close(); }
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

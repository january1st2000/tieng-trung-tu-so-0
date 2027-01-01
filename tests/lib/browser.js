// Hai cách điều khiển trình duyệt, cùng một bộ lệnh: Playwright cho Chromium, WebDriver cho Firefox và WebKit. Cách cài: đầu tệp tests/regress-browser.js.
const { spawn } = require('node:child_process');
const wait = ms => new Promise(r => setTimeout(r, ms));

/* ---------- Hai cách điều khiển, cùng một bộ lệnh ---------- */
const viaPlaywright = async () => {
  const b = await require('playwright').chromium.launch(), c = await b.newContext({ viewport: { width: 390, height: 800 } }); let p = await c.newPage();
  return { open: u => p.goto(u), reload: () => p.reload(), js: (src, args) => p.evaluate(([s, a]) => new Function('a', s)(a), [src, args]), click: q => p.locator(q).first().click({ timeout: 8000 }), type: (q, v) => p.fill(q, v), tab: async () => { p = await c.newPage(); return c.pages().length - 1; }, use: async i => { p = c.pages()[i]; await p.bringToFront(); }, shut: async () => { await p.close(); p = c.pages()[0]; }, name: async () => 'Chromium ' + b.version(), end: () => b.close() };
};
const viaWebDriver = async kind => {
  const port = 4500 + Math.floor(Math.random() * 400), base = `http://127.0.0.1:${port}`, ff = kind === 'firefox';
  const drv = spawn(ff ? process.env.GECKODRIVER || 'geckodriver' : 'WebKitWebDriver', ff ? ['--port', port] : ['--port=' + port], { stdio: 'ignore' }); await wait(1200);
  const call = async (method, url, body) => { const r = await fetch(base + url, { method, headers: { 'content-type': 'application/json' }, ...(body && { body: JSON.stringify(body) }) }), v = (await r.json()).value; if (v?.error) throw Error(v.error + ': ' + v.message); return v; };
  const caps = ff ? { browserName: 'firefox', 'moz:firefoxOptions': { args: ['-headless'], ...(process.env.FIREFOX && { binary: process.env.FIREFOX }), prefs: { 'media.autoplay.default': 0 } } } : { 'webkitgtk:browserOptions': { binary: process.env.MINIBROWSER || '/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/MiniBrowser', args: ['--automation'] } };
  let made; try { made = await call('POST', '/session', { capabilities: { alwaysMatch: caps } }); } catch (e) { drv.kill(); throw e; }
  const S = '/session/' + made.sessionId, js = (src, args) => call('POST', S + '/execute/sync', { script: `return (function(a){${src}})(arguments[0])`, args: [args ?? null] });
  const find = async q => { for (let i = 0; ; i++) { try { return Object.values(await call('POST', S + '/element', { using: 'css selector', value: q }))[0]; } catch (e) { if (i > 40) throw e; await wait(50); } } };
  const click = async q => { for (let i = 0; ; i++) { try { return await call('POST', `${S}/element/${await find(q)}/click`, {}); } catch (e) { if (i > 5) throw e; await js(`document.querySelector(a)?.scrollIntoView({block:'center'})`, q); await wait(80); } } };
  const tabs = [await call('GET', S + '/window')]; // tự nhớ tên tab: danh sách của WebKit không theo thứ tự mở
  return { open: u => call('POST', S + '/url', { url: u }), reload: () => call('POST', S + '/refresh', {}), js, click,
    type: async (q, v) => { const el = await find(q); await js(`const e=document.querySelector(a);e.value='';e.focus()`, q); await call('POST', `${S}/element/${el}/value`, { text: v }); },
    tab: async () => { const w = await call('POST', S + '/window/new', { type: 'tab' }); await call('POST', S + '/window', { handle: w.handle }); return tabs.push(w.handle) - 1; }, use: async i => call('POST', S + '/window', { handle: tabs[i] }),
    shut: async () => { await call('DELETE', S + '/window'); tabs.length = 1; await call('POST', S + '/window', { handle: tabs[0] }); }, name: async () => `${made.capabilities.browserName} ${made.capabilities.browserVersion}`, end: async () => { await call('DELETE', S).catch(() => {}); drv.kill(); } };
};
module.exports = { wait, drive: kind => (kind === 'chromium' ? viaPlaywright() : viaWebDriver(kind)) };

// Các tình huống lỗi của giai đoạn 2.5, chạy như nhau trên Chromium, Firefox và WebKit.
//   node tests/regress-browser.js chromium | firefox | webkit     (PHAN=1/2 để chia việc)
// Chromium dùng Playwright. Firefox cần geckodriver (biến GECKODRIVER, FIREFOX), WebKit cần WebKitWebDriver (WebKitGTK trên Linux, KHÔNG phải Safari trên máy Apple).
const http = require('node:http'), fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict'), { spawn } = require('node:child_process');
const ROOT = path.join(__dirname, '..'), ENGINE = process.argv[2] || 'chromium', TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
  if (q.url === '/trong') { r.writeHead(200, { 'content-type': 'text/html' }); return r.end('<title>trong</title>'); }
  if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  let b = fs.readFileSync(f); if (f.endsWith('index.html')) b = Buffer.from(String(b).replace('<head>', '<head><script>window.__loi=[];addEventListener("error",e=>__loi.push(String(e.message||e.target?.src)),true);addEventListener("unhandledrejection",e=>__loi.push(String(e.reason)))</script>'));
  r.writeHead(200, { 'content-type': TYPE[path.extname(f)] || 'text/plain', 'content-length': b.length }); r.end(b);
});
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

(async () => {
  await new Promise(r => srv.listen(0, r)); const url = `http://localhost:${srv.address().port}/`, d = ENGINE === 'chromium' ? await viaPlaywright() : await viaWebDriver(ENGINE);
  /* ---------- Việc hay dùng ---------- */
  const js = (src, a) => d.js(src, a), text = q => js(`return document.querySelector(a)?.innerText ?? null`, q), has = q => js(`return !!document.querySelector(a)`, q);
  const until = async (src, a, why, tries = 100) => { for (let i = 0; i < tries; i++) { if (await js(src, a)) return; await wait(50); } throw Error('chờ mãi không thấy: ' + (why || src) + ' ' + JSON.stringify(a) + ' ở ' + await js('return location.hash')); };
  const go = async h => { await js(`location.hash=a`, h); await until(`return document.querySelector('main h1') && location.hash.slice(1).startsWith(a)`, h.split('/')[0]); await wait(60); };
  const fresh = async data => { await d.open(url + 'trong'); await js(`localStorage.clear();sessionStorage.clear();for(const k in a||{})localStorage[k]=typeof a[k]==='string'?a[k]:JSON.stringify(a[k])`, data || {}); await d.open(url); await until(`return !!document.querySelector('main h1')`); };
  const st = () => js(`return TT.createStore(localStorage).state`), runs = () => js(`return TT.createStore(localStorage).runs.all()`), log = async () => (await st()).log, wrong = async () => Object.values((await st()).wrong);
  const kind = async (id, k) => { await go(`${id}/chep/${k}`); await until(`return !!document.querySelector('[data-act=chep-hear]')`); };
  const cur = k => js(`const r=JSON.parse(localStorage['tieng-trung-phien/'+a]);const t=r.list[r.todo[r.i]];return t&&{zh:t.zh,py:t.py,kind:t.kind}`, k);
  const say = async (id, ok = true) => { const t = await cur(id + '/chep/py'); await d.type('#go-chep', ok ? await js(`return TT.readPinyin(a).map(x=>x.s.replace(/v/g,'ü')+(x.t||5)).join(' ')`, t.py) : await js(`return TT.readPinyin(a).map(x=>x.s.replace(/v/g,'ü')+(((x.t||5)%4)+1)).join(' ')`, t.py)); await d.click('[data-act=chep-check]'); await until(`return !!document.querySelector('.fb b')`); return t; };
  const next = () => d.click('[data-act=chep-next]');
  // Vị trí đáp án đúng của câu trắc nghiệm đang hiện, tính lại từ phiên đang lưu.
  const pick = async (key, ok = true) => { await until(`return !!localStorage['tieng-trung-phien/'+a]&&!!document.querySelector('[data-act=pick]')`, key); const n = await js(`const r=JSON.parse(localStorage['tieng-trung-phien/'+a]),q=r.list[r.todo[r.i]];return [q.options.findIndex(o=>o.ok),q.options.length]`, key); await d.click(`[data-act=pick]:nth-of-type(${(ok ? n[0] : (n[0] + 1) % n[1]) + 1})`); await until(`return !!document.querySelector('[data-act=next]')`); };
  const quiz = async (key, bad = 0) => { await until(`return !!document.querySelector('[data-act=pick]')`); for (let i = 0; await has('[data-act=pick]:not([disabled])'); i++) { await pick(key, i >= bad); await d.click('[data-act=next]'); } };
  const clean = async () => assert.deepEqual((await js('return window.__loi')).filter(e => !/play\(\)|NotAllowed|AbortError|NotSupported|ERR_FAILED|\.mp3/.test(e)), []);
  // Làm đầy bộ nhớ thật của trình duyệt, chừa lại đúng a ký tự.
  const fill = room => js(`const k='day-bo-nho';localStorage.removeItem(k);let n=0;for(let s=1<<23;s>=1;s>>=1)try{localStorage.setItem(k,'x'.repeat(n+s));n+=s}catch{}localStorage.setItem(k,'x'.repeat(n-a));return n`, room);
  const setChep = v => js(`const e=document.querySelector('#go-chep');e.value=a;e.dispatchEvent(new Event('input',{bubbles:true}))`, v);
  const T = {
    '01 02 BUG-01 đúng lần đầu; đúng nhờ gợi ý: không tính sai, sổ lỗi trống, giữ câu trả lời': async () => {
      await fresh(); await kind('bai-1', 'py'); await say('bai-1'); assert.match(await text('.ans'), /^Đúng rồi\./); await next(); await d.click('[data-act=chep-hint]'); await say('bai-1'); assert.match(await text('.ans'), /^Đúng, nhờ gợi ý\./);
      const l = await log(); assert.deepEqual(l.map(e => [e.firstResult, e.finalResult, e.hintCount]), [['CORRECT', 'CORRECT', 0], ['CORRECT_WITH_HINT', 'CORRECT_WITH_HINT', 1]]); assert.ok(l.every(e => e.userAnswer && e.lessonId === 'bai-1' && e.exerciseType === 'chep')); assert.deepEqual(await wrong(), []); await go('loi-sai'); assert.match(await text('main'), /Chưa có lỗi nào/);
    },
    '03 04 sai nhiều lần rồi sửa đúng: một lỗi, lần đầu sai, lần cuối đúng sau khi sửa': async () => {
      await fresh(); await kind('bai-1', 'py'); await say('bai-1', false); await say('bai-1', false); await say('bai-1', false); await say('bai-1'); assert.match(await text('.ans'), /Đúng rồi, sau khi sửa/);
      const l = await log(); assert.equal(l.length, 1); assert.deepEqual([l[0].firstResult, l[0].finalResult], ['INCORRECT', 'CORRECT_AFTER_RETRY']); const w = await wrong(); assert.equal(w.length, 1); assert.equal(w[0].n, 1); assert.ok(w[0].mine);
    },
    '05 06 bỏ qua và xem đáp án: không thành câu sai, không ghi “Không trả lời”': async () => {
      await fresh(); await kind('bai-1', 'py'); await d.click('[data-act=chep-skip]'); await d.click('[data-act=chep-hint]'); await d.click('[data-act=chep-hint]'); await d.click('[data-act=chep-hint]'); await d.click('[data-act=chep-show]'); assert.match(await text('.ans'), /^Đáp án/);
      assert.deepEqual((await log()).map(e => e.firstResult), ['SKIPPED', 'REVEALED']); assert.deepEqual(await wrong(), []); await go('loi-sai'); assert.doesNotMatch(await text('main'), /Không trả lời/);
    },
    '07 tải lại trước khi chấm: còn nguyên câu, chữ đang gõ và gợi ý': async () => {
      await fresh(); await kind('bai-1', 'py'); await say('bai-1'); await next(); await d.click('[data-act=chep-hint]'); await d.type('#go-chep', 'ni3 h'); const t = await cur('bai-1/chep/py'); await wait(80); await d.reload(); await until(`return !!document.querySelector('#go-chep')`);
      assert.equal(await js(`return document.querySelector('#go-chep').value`), 'ni3 h'); assert.deepEqual(await cur('bai-1/chep/py'), t); assert.equal(await js(`return document.querySelectorAll('.hints li').length`), 1); assert.equal((await log()).length, 1);
    },
    '08 tải lại sau khi chấm và bấm liên tục: không thêm bản ghi, không nhảy câu': async () => {
      await fresh(); await kind('bai-1', 'py'); await say('bai-1', false); await d.reload(); await until(`return !!document.querySelector('.fb b')`); await say('bai-1'); const a = await st(); await d.reload(); await until(`return !!document.querySelector('.ans')`);
      const b = await st(); assert.deepEqual([b.log, b.wrong, b.days], [a.log, a.wrong, a.days]); await js(`const b=document.querySelector('[data-act=chep-next]');b.click();b.click();b.click()`); assert.match(await text('.cnt'), /Câu 2/);
    },
    '09 tải lại giữa lượt làm lại câu sai: đúng chỗ, điểm lần đầu không đổi': async () => {
      await fresh(); await go('bai-2/kiem-tra'); await quiz('bai-2/kiem-tra', 3); const t = (await st()).tests['bai-2']; await d.click('[data-act=redo]'); await pick('bai-2/kiem-tra'); await d.click('[data-act=next]'); const c = await text('.cnt'); await d.reload(); await until(`return !!document.querySelector('.cnt')`); assert.equal(await text('.cnt'), c); assert.match(c, /Câu 2 trên 3/);
      await quiz('bai-2/kiem-tra'); assert.deepEqual((await st()).tests['bai-2'], t); const l = await log(); assert.equal(l.filter(e => e.firstResult === 'INCORRECT' && e.finalResult === 'CORRECT_AFTER_RETRY').length, 3); assert.equal(new Set(l.map(e => e.eventId)).size, l.length);
    },
    '10 11 BUG-03 chuyển bài, chuyển cấp khi đang dở: phiên gần nhất giữ đúng, quay lại đúng câu': async () => {
      await fresh(); await kind('bai-1', 'py'); await say('bai-1'); await next(); await say('bai-1'); await next(); await go('bai-7'); await go('hsk3-5'); await go('hsk3-5/hoi-thoai'); await go('trang-chu');
      const r = await text('#phien-gan-nhat'); assert.match(r, /HSK 1, bài 1: Chào hỏi/); assert.match(r, /Đang làm câu 3\/6/); assert.match(r, /33,3%/); await d.click('#phien-gan-nhat a.btn'); await until(`return !!document.querySelector('.cnt')`); assert.match(await text('.cnt'), /Câu 3 trên 6/);
      await go('hsk2-1/kiem-tra'); await pick('hsk2-1/kiem-tra'); await go('trang-chu'); assert.match(await text('#phien-gan-nhat'), /HSK 2, bài 1[\s\S]*Kiểm tra cuối bài/); assert.equal(await js(`return document.querySelectorAll('#phien-gan-nhat details li').length`), 1); await go('thong-ke'); assert.match(await text('.standing'), /HSK 1, bài 1[\s\S]*HSK 2, bài 1/);
    },
    '12 hai tab: câu làm ở tab này hiện ở tab kia, không nhân đôi, không mất': async () => {
      await fresh(); await kind('bai-1', 'py'); await say('bai-1'); const i = await d.tab(); await d.open(url + '#bai-1/chep/py'); await until(`return !!document.querySelector('.ans')`); await next(); await say('bai-1'); await d.use(0); await wait(150);
      if (!/Câu 2/.test(await text('.cnt'))) { await js(`document.querySelector('[data-act=chep-next]')?.click()`); await wait(150); } assert.match(await text('.cnt'), /Câu 2/); // có trình duyệt tự cập nhật tab kia ngay, có trình duyệt đợi tới lúc bấm
      const l = await log(); assert.equal(l.length, 2); assert.equal(new Set(l.map(e => e.eventId)).size, 2);
      await d.use(i); await go('bai-3/kiem-tra'); await pick('bai-3/kiem-tra'); await d.use(0); await next(); await say('bai-1'); assert.equal((await log()).length, 4); { const k = Object.values((await st()).days)[0].k; assert.equal(Object.values(k).reduce((n, x) => n + x[1], 0), 4, JSON.stringify(k)); } await d.use(i); await d.shut();
    },
    'M8-1 trang chủ mở ở tab kia không xóa câu đầu tiên vừa làm ở tab này': async () => {
      await fresh(); const i = await d.tab(); for (let n = 0; n < 4; n++) { await d.open(url + 'trong'); await until(`return document.title==='trong'`); await js(`localStorage.clear()`); await d.open(url + '?' + n + '#bai-1/chep/py'); await until(`return !!document.querySelector('[data-act=chep-hear]')`); await say('bai-1', false); await wait(400); assert.equal((await log()).length, 1, 'lần ' + n); assert.equal((await wrong()).length, 1); } await d.shut(); await d.use(0); await wait(200); assert.equal((await log()).length, 1);
    },
    'M8-3 trả lời xong câu cuối là có điểm, không cần bấm “Xem kết quả”': async () => {
      await fresh(); await go('bai-1/nghe'); const n = await js(`return TT.LESSONS[0].skills.hq.length`); for (let i = 0; i < n; i++) { await pick('bai-1/nghe'); if (i < n - 1) await d.click('[data-act=next]'); }
      await go('trang-chu'); assert.equal((await st()).tests['bai-1/nghe']?.right, n); assert.equal(await has('#phien-gan-nhat'), false); await go('bai-1/nghe'); await d.click('[data-act=next]'); assert.ok(await has('.board')); assert.equal((await st()).hist.length, 1);
    },
    'M8-5 nói lại câu cũ vào hôm sau: ngày hôm đó vẫn được ghi': async () => {
      await fresh(); const cv = await js(`return TT.version(TT.LESSONS[0].dialog)`), n = await js(`return TT.LESSONS[0].dialog.lines.length`); await fresh({ 'tieng-trung-v1': { cards: {}, done: {}, speak: { 'bai-1': { mau: Array(n).fill('xnt'), cv: [cv] } } } });
      await go('bai-1/noi'); await d.click('[data-act=say-done]:not([disabled])'); assert.equal((await log()).length, 1); assert.equal(await has('[data-act=say-done]:not([disabled])'), false); await d.click('[data-act=say-next]'); await d.click('[data-act=say-done]:not([disabled])'); const l = await log(); assert.deepEqual(l.map(e => [e.skill, e.firstResult]), [['noi', 'PRACTICED'], ['noi', 'PRACTICED']]); assert.equal(Object.values((await st()).days)[0].k.noi[0], 2);
    },
    'M8-9 M8-10 luyện lỗi sai: đổi bộ lọc thì lấy đúng câu, tải lại vẫn làm tiếp, luyện xong bấm lại thì có lượt mới': async () => {
      await fresh(); for (const id of ['bai-1', 'bai-2']) { await kind(id, 'py'); await say(id, false); } await go('loi-sai'); const set = v => js(`const e=document.querySelector('#ls-bai');e.closest('details')&&(e.closest('details').open=true);e.value=a;e.dispatchEvent(new Event('change',{bubbles:true}))`, v), now = () => js(`const r=JSON.parse(localStorage['tieng-trung-phien/loi-sai/chep']);return r.list.map(t=>t.zh)`), want = id => js(`return Object.values(TT.createStore(localStorage).state.wrong).filter(w=>w.lesson===a).map(w=>w.q.zh)`, id);
      await set('bai-1'); await d.click('a[href="#loi-sai/luyen"]'); await until(`return !!document.querySelector('#go-chep')`); assert.deepEqual(await now(), await want('bai-1')); await go('loi-sai'); await wait(100); await set('bai-2'); await d.click('a[href="#loi-sai/luyen"]'); await until(`return !!document.querySelector('#go-chep')`); assert.deepEqual(await now(), await want('bai-2'));
      await d.type('#go-chep', 'zzz'); await d.reload(); await until(`return !!document.querySelector('#go-chep')`); assert.deepEqual(await now(), await want('bai-2')); assert.equal(await js(`return document.querySelector('#go-chep').value`), 'zzz');
      const right = await js(`const r=JSON.parse(localStorage['tieng-trung-phien/loi-sai/chep']);return TT.readPinyin(r.list[0].py).map(x=>x.s.replace(/v/g,'ü')+(x.t||5)).join(' ')`); await d.type('#go-chep', right); await d.click('[data-act=chep-check]'); await d.click('[data-act=chep-next]'); assert.ok(await has('.board')); await go('loi-sai'); await wait(100); await d.click('a[href="#loi-sai/luyen"]'); await until(`return !!document.querySelector('#go-chep:not([readonly])')`); assert.equal(await has('.board'), false);
    },
    'M8-11 mở gợi ý sau khi gõ lại không làm lộ chữ mới gõ đúng hay sai': async () => {
      await fresh(); await kind('bai-1', 'py'); await say('bai-1', false); const before = await text('.cells'), t = await cur('bai-1/chep/py'); await d.type('#go-chep', t.py); await d.click('[data-act=chep-hint]'); assert.equal(await text('.cells'), before); assert.equal(await js(`return document.querySelector('#go-chep').value`), t.py); await d.click('[data-act=chep-check]'); assert.match(await text('.ans'), /sau khi sửa/);
    },
    'M8-14 M8-18 xong rồi đổi số phút vẫn thấy việc đã làm; qua nửa đêm trang chủ tự sang kế hoạch mới': async () => {
      await fresh(); await go('lam-quen-1'); await quiz('lam-quen-1'); await go('trang-chu'); await d.click('[data-act=plan-min][data-m="30"]'); assert.match(await text('.extra'), /Học bài làm quen/); assert.equal(await js(`return [...document.querySelectorAll('.plan .mins')].reduce((n,x)=>n+parseInt(x.textContent),0)`), 30);
      await js(`const D=Date;window.Date=class extends D{constructor(...x){x.length?super(...x):super(D.now()+864e5)}static now(){return D.now()+864e5}};document.dispatchEvent(new Event('visibilitychange'))`); await wait(100); assert.equal(await has('.extra'), false); const p = (await st()).plan; assert.equal(p.day, await js(`return TT.today()`)); assert.ok(p.items.every(i => i.taskId.startsWith(p.day)));
    },
    'M8-17 M8-12 M8-19 màn 320: pinyin viết liền rất dài không làm tràn sổ lỗi; chữ có dấu nháy, thẻ HTML giữ nguyên văn': async () => {
      await fresh(); const typed = 'zhongguorenmingongheguozhongguoren"<b>x</b>'; await kind('bai-1', 'py'); await d.type('#go-chep', typed); await d.click('[data-act=chep-check]'); await d.open(url + '?x#loi-sai'); await until(`return !!document.querySelector('.wrongs')`); assert.ok((await text('.wrongs')).includes(typed)); assert.equal(await js(`return document.querySelectorAll('.wrongs dd b b').length`), 0); await js(`const f=document.createElement('iframe');f.id='o320';f.style.cssText='position:fixed;left:0;top:0;width:320px;height:640px';f.src=a;document.body.append(f)`, url + '?y#loi-sai'); await until(`return !!document.querySelector('#o320').contentDocument?.querySelector('.wrongs li')`); const w = await js(`const e=document.querySelector('#o320').contentDocument.documentElement;return [e.scrollWidth,e.clientWidth]`); assert.ok(w[0] <= w[1] + 1, w.join(' '));
    },
    '13 14 BUG-02 nghe chép bài 1 không làm tăng nhiệm vụ của bài 4 hay kiểm tra; Làm tiếp mở đúng phiên': async () => {
      await fresh({ 'tieng-trung-v1': { cards: {}, done: { 'lam-quen-1': '2026-01-01', 'lam-quen-2': '2026-01-01', 'lam-quen-3': '2026-01-01', 'lam-quen-4': '2026-01-01', 'bai-1': '2026-01-01', 'bai-2': '2026-01-01', 'bai-3': '2026-01-01' }, start: 'hsk1', last: 'bai-4' } });
      const plan = () => js(`return TT.planView(TT.createStore(localStorage).state,TT.today()).items.map(t=>[t.taskId,t.completedCount,t.targetCount])`); await go('trang-chu'); assert.ok(await has('.plan')); const a = await plan(); assert.ok(a.length > 1 && a.every(x => x[1] === 0));
      const has1 = a.some(x => /:chep:bai-1$/.test(x[0])); await kind('bai-1', 'py'); await say('bai-1'); await next(); await say('bai-1'); await go('trang-chu'); assert.deepEqual((await plan()).filter(x => !/:chep:bai-1$/.test(x[0])), a.filter(x => !/:chep:bai-1$/.test(x[0])), 'nhiệm vụ khác bị tăng'); assert.equal(has1, false);
      for (const m of [5, 10, 15, 30, 60]) { await d.click(`[data-act=plan-min][data-m="${m}"]`); assert.equal(await js(`return [...document.querySelectorAll('.plan .mins')].reduce((n,x)=>n+parseInt(x.textContent),0)`), m); }
      const t = await js(`const p=TT.planView(TT.createStore(localStorage).state,TT.today());const i=p.items.findIndex(t=>t.exerciseType==='kiem-tra');return i<0?null:[i,p.items[i].at,p.items[i].taskId]`); assert.ok(t); await d.click(`[data-act=plan-go][data-i="${t[0]}"]`); await pick(t[1]); await d.click('[data-act=next]'); await pick(t[1]); await go('trang-chu');
      const row = `[data-task="${t[2]}"]`; assert.match(await text(row), /Đã làm 2 trên \d+ câu/); assert.match(await text(row + ' a'), /Làm tiếp/); await d.click(row + ' a'); await until(`return !!document.querySelector('.cnt')`); assert.match(await text('.cnt'), /Câu 2/);
    },
    '15 16 học lại bài đã xong: vẫn xong, điểm tốt nhất giữ nguyên, điểm gần nhất nằm riêng': async () => {
      await fresh(); await go('bai-1/kiem-tra'); await quiz('bai-1/kiem-tra'); const a = await st(); await d.click('[data-act=restart]'); await quiz('bai-1/kiem-tra', 6); const b = await st(); assert.equal(b.done['bai-1'], a.done['bai-1']); assert.equal(b.tests['bai-1'].right, a.tests['bai-1'].total); assert.equal(b.late['bai-1'].right, a.tests['bai-1'].total - 6); assert.equal(b.hist.length, 2); await go('bai-1'); assert.match(await text('#tinh-trang'), /gần nhất đúng \d+ trên \d+, tốt nhất/);
    },
    '17 18 xuất, nhập nhiều lần và hợp nhất hai bản sao lưu': async () => {
      await fresh(); await kind('bai-1', 'py'); await say('bai-1'); await next(); await say('bai-1', false); const A = await js(`return JSON.stringify(TT.createStore(localStorage).pack())`), was = await st(); await fresh(); await kind('bai-2', 'py'); await say('bai-2');
      const n = await js(`const s=TT.createStore(localStorage);for(let i=0;i<3;i++){const c=s.check(a);if(c.error)return c.error;s.restore(c.data,'gop')}return TT.createStore(localStorage).state.log.length`, A); assert.equal(n, 3);
      const back = await js(`const s=TT.createStore(localStorage);s.restore(s.check(a).data,'thay');return TT.createStore(localStorage).state`, A); assert.deepEqual([back.log, back.wrong, back.days, back.cards], [was.log, was.wrong, was.days, was.cards]);
    },
    '19 BUG-05 dữ liệu bản cũ: còn đủ, không bịa ngày học, không báo đã gặp hết từ': async () => {
      await fresh({ 'tieng-trung-v1': { cards: { 你: { level: 3, due: '2026-01-02' }, 好: { level: 0, due: '2026-01-01' } }, done: { 'bai-1': '2025-12-30' }, seen: { 'bai-1': ['tu'], 'bai-2': ['tu'] }, tests: { 'bai-1': { right: 9, wrong: 1, skip: 0, total: 10, day: '2025-12-30', passed: true } }, last: 'bai-1', start: 'hsk1' } });
      await go('thong-ke'); const t = await text('main'); assert.match(t, /Chưa có dữ liệu lịch sử/); assert.match(t, /1\/80 bài/); assert.doesNotMatch(t, /878 trên 878/); const s = await st(); assert.equal(s.cards['你'].level, 3); assert.equal(s.done['bai-1'], '2025-12-30'); assert.deepEqual(s.days, {}); assert.deepEqual(s.log, []);
    },
    '20 21 từ điển: mọi kiểu gõ đều ra 你好 và 水果, trùng khớp đứng đầu; trang cụm từ đủ thông tin': async () => {
      await fresh(); await go('tu-vung'); await until(`return !!TT.PHRASES`);
      for (const q of ['你好', 'nǐ hǎo', 'ní hǎo', 'ni hao', 'nihao', 'ni3 hao3', 'ni3hao3', 'xin chào', 'xin chao']) { await js(`const e=document.querySelector('#tv-tim');e.value=a;e.dispatchEvent(new Event('input',{bubbles:true}))`, q); await wait(200); assert.equal(await js(`return document.querySelector('#ket-qua .dict b')?.textContent`), '你好！', q); }
      for (const q of ['水果', 'shuǐguǒ', 'shuíguǒ', 'shui3guo3', 'shuiguo', 'trái cây', 'trai cay']) { await js(`const e=document.querySelector('#tv-tim');e.value=a;e.dispatchEvent(new Event('input',{bubbles:true}))`, q); await wait(200); assert.ok((await js(`return [...document.querySelectorAll('#ket-qua .dict b')].map(x=>x.textContent)`)).includes('水果'), q); }
      await go('cum-tu'); assert.equal(await js(`return document.querySelectorAll('.phrases li').length`), 140); await go('cum-tu/ni-hao'); const t = await text('main'); assert.match(t, /Dùng khi nào[\s\S]*Mức lịch sự[\s\S]*Bài liên quan[\s\S]*Nghĩa từng phần[\s\S]*Thường được đáp lại[\s\S]*Trong hội thoại/i);
    },
    '22 BUG-04 sổ lỗi: 吗 gõ ma1 thì đáp án là ma (thanh nhẹ), có loại lỗi và giải thích': async () => {
      await fresh(); await go('bai-1/chep/py'); await until(`return !!document.querySelector('#go-chep')`); await js(`const k='tieng-trung-phien/bai-1/chep/py',r=JSON.parse(localStorage[k]);r.list[r.todo[0]]={kind:'py',word:'吗',zh:'吗',py:'ma',vi:'trợ từ hỏi'};localStorage[k]=JSON.stringify(r)`); await d.reload(); await until(`return !!document.querySelector('#go-chep')`);
      await d.type('#go-chep', 'ma1'); await d.click('[data-act=chep-check]'); await go('loi-sai'); const t = await text('main'); assert.match(t, /Chữ Hán\s*吗/); assert.match(t, /Bạn nhập\s*ma1 \(mā\)/); assert.match(t, /Đáp án đúng\s*ma \(thanh nhẹ\)/); assert.match(t, /Loại lỗi\s*Sai thanh điệu/); assert.match(t, /Giải thích\s*\S+/);
    },
    '23 24 số liệu trên màn Thống kê khớp với nhật ký gốc; độ phủ HSK đủ 150, 300, 600 mục': async () => {
      await fresh(); await go('bai-1/kiem-tra'); await quiz('bai-1/kiem-tra', 2); await go('bai-3/kiem-tra'); await quiz('bai-3/kiem-tra', 1); await kind('bai-2', 'py'); await say('bai-2'); await next(); await d.click('[data-act=chep-skip]'); await say('bai-2', false); await go('thong-ke');
      const l = await log(), did = l.filter(e => e.firstResult !== 'SKIPPED'), ok = did.filter(e => /^CORRECT/.test(e.firstResult)), b = await js(`return Object.fromEntries([...document.querySelectorAll('.board div')].map(d=>[d.querySelector('dt').textContent,d.querySelector('dd').textContent]))`);
      assert.equal(b['Câu đã trả lời'], String(did.length)); assert.equal(b['Tỷ lệ đúng'].replace(',', '.'), Math.round((1000 * ok.length) / did.length) / 10 + '%'); assert.equal(b['Lượt kiểm tra'], '2'); const words = xs => new Set(xs.map(e => e.wordId).filter(Boolean)), touched = words(did); assert.equal(words(l).size - touched.size, 1, 'có đúng một từ chỉ bị bỏ qua'); assert.ok(parseInt(b['Từ đã tiếp xúc']) >= touched.size && parseInt(b['Từ đã tiếp xúc']) < 60, b['Từ đã tiếp xúc']);
      assert.deepEqual(await js(`const at={};TT.LESSONS.forEach(l=>l.words.forEach(w=>at[w.zh]=l.level));const n={};for(const z in TT.INFO){const h=TT.INFO[z][0];if(h)(n[h]||=[]).push(at[z])}return [1,2,3].map(h=>n[h].length)`), [150, 151, 297]);
    },
    '25 mọi đường dẫn bài, phần học, cụm từ, cấp đều mở được, không lỗi': async () => {
      await fresh();
      const links = await js(`return [...TT.INTRO.map(l=>l.id),...TT.LESSONS.flatMap(l=>[l.id,...['hoi-thoai','ngu-phap','nghe','chep','noi','doc','viet','kiem-tra'].map(p=>l.id+'/'+p)]),'thi-hsk1','thi-hsk2','thi-hsk3','xep-cap','on-tap','on-tap/bo-sung','tu-vung','cum-tu','loi-sai','thong-ke','cai-dat']`); assert.equal(links.length, 4 + 76 * 9 + 11);
      const miss = []; for (let i = 0; i < links.length; i += 40) { await js(`window.__kq=null;(async()=>{const bad=[];for(const h of a){location.hash=h;await new Promise(r=>setTimeout(r,12));const t=document.querySelector('main h1')?.textContent||'',l=TT.path().find(l=>l.id===h.split('/')[0]);if(!t||l&&!t.includes(l.title)||/undefined|NaN|\\[object/.test(document.querySelector('main').textContent))bad.push(h+': '+t)}window.__kq=bad})()`, links.slice(i, i + 40)); await until('return !!window.__kq', null, 'mở loạt đường dẫn', 600); miss.push(...await js('return window.__kq')); } assert.deepEqual(miss, []);
      await go('cum-tu'); await until(`return !!TT.PHRASES&&!!document.querySelector('.phrases')`); assert.deepEqual(await js(`return TT.PHRASES.filter(p=>!TT.LESSONS.some(l=>l.id===p.lesson)).map(p=>p.id)`), []); assert.deepEqual(await log(), [], 'chỉ mở xem mà đã ghi thành hoạt động'); assert.deepEqual((await st()).days, {});
    },
    'đường dẫn: mở thẳng một phần thì không ghi lại địa chỉ; đổi phần thì ghi đúng một lần; mở liên tục 130 phần rồi vẫn đổi được địa chỉ, nút quay lại vẫn đúng': async () => {
      await fresh(); await js(`window.__ghi=[];const o=history.replaceState;history.replaceState=function(s,t,u){__ghi.push(location.hash+' > '+u);return o.apply(this,arguments)}`);
      const wrote = async () => { const w = await js('return window.__ghi'); await js('window.__ghi=[]'); return w; }, at = () => js('return location.hash');
      const parts = ['nghe', 'chep', 'chep/py', 'noi', 'doc', 'viet', 'hoi-thoai', 'ngu-phap', 'kiem-tra']; for (const x of parts) { await go('bai-1/' + x); assert.equal(await at(), '#bai-1/' + x); assert.deepEqual(await wrote(), [], 'mở bai-1/' + x); }
      await go('bai-1/nghe'); await d.click('#ky-nang [data-k=noi]'); assert.deepEqual(await wrote(), ['#bai-1/nghe > #bai-1/noi']); await d.click('#ky-nang [data-k=noi]'); assert.deepEqual(await wrote(), []); await d.click('.steps [data-i="1"]'); assert.deepEqual(await wrote(), ['#bai-1/noi > #bai-1/hoi-thoai']);
      // WebKit chỉ cho ghi địa chỉ 100 lần trong một khoảng ngắn. Mở nhiều phần không được làm hết lượt đó.
      await js(`window.__xong=0;(async()=>{for(const l of TT.LESSONS.slice(0,26))for(const k of ['nghe','chep','noi','doc','viet']){location.hash=l.id+'/'+k;await new Promise(r=>setTimeout(r,12))}window.__xong=1})()`); await until('return window.__xong===1', null, 'mở 130 phần', 600);
      await go('bai-2/nghe'); await d.click('#ky-nang [data-k=viet]'); assert.equal(await at(), '#bai-2/viet', 'hết lượt ghi địa chỉ'); await d.reload(); await until(`return !!document.querySelector('.tiles')`);
      await go('trang-chu'); await js('history.back()'); await until(`return location.hash==='#bai-2/viet'&&!!document.querySelector('.tiles')`); await js('history.forward()'); await until(`return location.hash==='#trang-chu'&&!!document.querySelector('.hero')`); await clean();
    },
    '3.2 ghi âm và nhận xét: im lặng không tính, đọc nhầm thanh thì nhắc chỉnh, đọc giống mẫu thì gần mẫu, một lượt mỗi ngày': async () => {
      await fresh(); await go('phat-am'); await until(`return !!document.querySelector('[data-act=pa-rec]')`);
      // Micro thật gửi tín hiệu liên tục kể cả khi im, nên micro giả cũng phải có một nền trống chạy suốt. Thiếu nền, WebKitGTK thỉnh thoảng ghi ra file rỗng (829 byte) hoặc file câm: 0/48 lượt hỏng khi có nền, 3/24 khi không. Dùng chung một AudioContext, vì mỗi lượt tạo một cái thì WebKitGTK treo.
      // Micro giả: phát file có thật vào luồng thu, để đi qua đúng bộ ghi âm và giải mã của trình duyệt này. Máy phải có loa (thật hoặc PulseAudio null sink); WebKitGTK cần thêm gstreamer1.0-libav để đọc AAC. Gắn vào prototype vì WebKit dọn bộ nhớ có thể bỏ thuộc tính gắn thẳng lên navigator.mediaDevices.
      await js(`window.tr=[];const X=window.AudioContext||window.webkitAudioContext,x=new X();Object.defineProperty(MediaDevices.prototype,'getUserMedia',{configurable:true,value:async()=>{const d=x.createMediaStreamDestination();try{await x.resume()}catch{}const n=x.createBufferSource();n.buffer=x.createBuffer(1,x.sampleRate,x.sampleRate);n.loop=true;n.connect(d);n.start();let b=x.createBuffer(1,x.sampleRate,x.sampleRate);if(window.mic)b=await x.decodeAudioData(await(await fetch(window.mic)).arrayBuffer());const s=x.createBufferSource();s.buffer=b;s.connect(d);s.start(x.currentTime+.4);tr.push(...d.stream.getTracks());return d.stream}})`);
      const rec = async f => { await js('window.mic=a', f); await d.click('[data-act=pa-rec]'); await until(`return /Dừng/.test(document.querySelector('[data-act=pa-rec]').textContent)`); await wait(1500); await d.click('[data-act=pa-rec]'); await until(`return !!document.querySelector('.take')`, null, 'kết quả', 200); return js(`return document.querySelector('.take').className+' | '+document.querySelector('.take p').textContent`); };
      await d.click('[data-act=pa-tone][data-t="2"]'); assert.match(await rec(''), /chua-du/); assert.equal((await log()).length, 0);
      const a = await rec('audio/am/ba4.mp3'); assert.match(a, /take chinh/, a); const b = await rec('audio/am/ba2.mp3'); assert.match(b, /take gan/, b); await rec('audio/am/ba2.mp3');
      const l = await log(); assert.deepEqual(l.map(e => [e.questionId, e.finalResult, e.userAnswer]), [['phat-am/ba2', 'PRACTICED', 'Máy: gần mẫu']]); assert.deepEqual(await wrong(), []); assert.equal(await js(`return tr.filter(t=>t.readyState==='live').length`), 0);
    },
    'P0-02 bộ nhớ thật gần đầy: phiên nghe chép lưu dưới tên cũ, câu 3 trên 6 đang gõ 你好, không mất khi đổi tên': async () => {
      await fresh(); await kind('hsk2-2', 'han'); for (let i = 0; i < 2; i++) await d.click('[data-act=chep-skip]'); await until(`return /Câu 3 trên 6/.test(document.querySelector('.cnt').textContent)`); await setChep('你好'); await go('trang-chu');
      const id = await js(`const k='tieng-trung-phien/hsk2-2/chep',r=JSON.parse(localStorage[k+'/han']);r.key='hsk2-2/chep';localStorage[k]=JSON.stringify(r);localStorage.removeItem(k+'/han');return r.id`);
      await fill(56); await d.reload(); await until(`return !!document.querySelector('main h1')`); await go('hsk2-2/chep/han'); await until(`return !!document.querySelector('#go-chep')`);
      const seen = () => js(`return [document.querySelector('.cnt').textContent,document.querySelector('#go-chep').value]`), disk = k => js(`const r=JSON.parse(localStorage['tieng-trung-phien/hsk2-2/chep'+a]||'null');return r&&[r.id,r.i,r.pad.typed]`, k);
      assert.deepEqual(await seen(), ['Câu 3 trên 6', '你好']); assert.deepEqual(await disk(''), [id, 2, '你好']); assert.equal(await disk('/han'), null); assert.ok(await js(`return !document.querySelector('#bao-day').hidden`), 'phải báo sắp hết chỗ');
      await setChep('你好吗'); assert.deepEqual(await disk(''), [id, 2, '你好吗']); await d.reload(); await until(`return !!document.querySelector('#go-chep')`); assert.deepEqual(await seen(), ['Câu 3 trên 6', '你好吗']);
      await js(`localStorage.removeItem('day-bo-nho')`); await setChep('你好'); assert.deepEqual(await disk('/han'), [id, 2, '你好']); assert.equal(await disk(''), null); assert.ok(await js(`return document.querySelector('#bao-day').hidden`));
    },
    'P0-01 bộ nhớ thật gần đầy: đề HSK 2 cũ seed 22 lớn lên khi mở lại, không xóa phiên nghe chép dở; đầy hẳn thì báo và sao lưu có đáp án mới': async () => {
      await fresh(); await kind('hsk2-2', 'han'); await setChep('你好'); await go('trang-chu');
      await js(`const st=TT.createStore(localStorage),{run}=TT.mock.start('hsk2',Date.now(),22);st.runs.save(run);const k='tieng-trung-phien/thi-thu/hsk2',r=JSON.parse(localStorage[k]);delete r.qs;localStorage[k]=JSON.stringify(r)`);
      const chep = await js(`return localStorage['tieng-trung-phien/hsk2-2/chep/han']`), disk = () => js(`return JSON.parse(localStorage['tieng-trung-phien/thi-thu/hsk2'])`), same = async () => assert.equal(await js(`return localStorage['tieng-trung-phien/hsk2-2/chep/han']`), chep, 'phiên nghe chép phải nguyên chữ');
      await fill(56); await d.reload(); await until(`return !!document.querySelector('main h1')`); await go('thi-thu/hsk2'); await until(`return !!document.querySelector('[data-act=mock-pick]')`); await d.click('[data-act=mock-pick][data-i="1"]');
      await same(); let r = await disk(); assert.equal(r.ans[0], 1, 'đáp án vẫn xuống máy, ghi gọn'); assert.equal(r.qs, undefined); assert.ok(await js(`return !document.querySelector('#bao-day').hidden`));
      await d.reload(); await until(`return document.querySelector('[data-act=mock-pick][data-i="1"]')?.getAttribute('aria-pressed')==='true'`);
      await d.click('[data-act=mock-next]'); await until(`return /Câu 2 /.test(document.querySelector('.mk-question').textContent)`); await d.click('[data-act=mock-pick][data-i="0"]'); await d.click('[data-act=mock-next]'); await d.click('[data-act=mock-pick][data-i="0"]'); await d.click('[data-act=mock-next]'); await d.click('[data-act=mock-pick][data-i="0"]'); await d.click('[data-act=mock-flag]');
      // Đầy hẳn, không thêm được một ký tự. Bỏ dấu câu 4 (true thành false) làm phiên dài thêm một chữ, nên từ đây chỉ còn bản trong RAM.
      await fill(0); const raw = await js(`return localStorage['tieng-trung-phien/thi-thu/hsk2']`); assert.deepEqual((await disk()).ans.slice(0, 4), [1, 0, 0, 0]); await d.click('[data-act=mock-flag]'); await d.click('[data-act=mock-pick][data-i="1"]');
      await same(); assert.ok(await js(`return !document.querySelector('#bao-do').hidden&&!document.querySelector('#bao-day').hidden`), 'phải báo phần đang làm chưa lưu'); assert.equal(await js(`return localStorage['tieng-trung-phien/thi-thu/hsk2']`), raw, 'bản cũ trên máy nguyên từng chữ');
      await js(`const f=URL.createObjectURL;URL.createObjectURL=b=>{b.text().then(t=>{window.__sl=t});return f.call(URL,b)}`); await go('cai-dat'); await d.click('[data-act=save-file]'); await until(`return !!window.__sl`);
      const [ans, typed, flag] = await js(`const x=JSON.parse(window.__sl).runs;return [x['thi-thu/hsk2'].ans.slice(0,4),x['hsk2-2/chep/han'].pad.typed,x['thi-thu/hsk2'].flags[3]]`); assert.deepEqual(ans, [1, 0, 0, 1]); assert.equal(typed, '你好'); assert.equal(flag, false);
      // Rời đi rồi quay lại trong cùng trang: vẫn là bản mới nhất. Có chỗ lại thì ghi được, hết báo.
      await go('thi-thu/hsk2'); await until(`return /Câu 4 /.test(document.querySelector('.mk-question').textContent)`); await js(`localStorage.removeItem('day-bo-nho')`); await d.click('[data-act=mock-pick][data-i="0"]'); r = await disk(); assert.deepEqual(r.ans.slice(0, 4), [1, 0, 0, 0]); assert.ok(r.qs); assert.ok(await js(`return document.querySelector('#bao-do').hidden&&document.querySelector('#bao-day').hidden`)); await same();
    },
    'P0-03 bộ nhớ thật còn 0, 2, 10, 120, 300, 2.000 ký tự: lưu tiến độ được trọn hoặc không đổi gì, bản hoàn tác luôn nguyên, có báo, sao lưu đủ': async () => {
      // Bài 1 đã xong, rồi nhập thay bằng bản có bài 2 và ghi chú 你.
      const nhap = `const A=TT.createStore(localStorage);A.update(s=>{s.done['bai-1']='2026-12-25'});const m={},o=TT.createStore({get length(){return Object.keys(m).length},key:i=>Object.keys(m)[i],getItem:k=>m[k]??null,setItem(k,v){m[k]=String(v)},removeItem(k){delete m[k]}});o.update(s=>{s.done['bai-2']='2026-12-25';s.notes['你']='ghi chú'});if(!A.restore(A.check(JSON.stringify(o.pack())).data,'thay').ok||!A.canUndo())throw Error('nhập hỏng');`, all = () => js(`const o={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith('tieng-trung'))o[k]=localStorage.getItem(k)}return o`);
      const got = []; for (const room of [0, 2, 10, 120, 300, 2000]) {
        await d.open(url + 'trong'); await js(`localStorage.clear()`); await d.open(url); await until(`return !!document.querySelector('main h1')`); await js(nhap); await fill(room); const before = await all();
        const r = await js(`const st=TT.createStore(localStorage),w=TT.LESSONS.flatMap(l=>l.words).find(w=>w.zh==='你'),ok=st.update(s=>TT.answer(s,{id:'a:0',sid:'a',q:{kind:'meaning',word:w,options:[{label:w.vi,ok:true,word:w}]},ok:true,p:1,lesson:'bai-2',type:'kiem-tra',srs:'co',day:'2026-12-25',now:Date.now()})),n=TT.createStore(localStorage).state,p=st.pack().state;return {ok,undo:st.canUndo(),full:st.full,disk:[!!n.cards['你'],n.log.length],ram:[!!st.state.cards['你'],st.state.log.length],pack:[!!p.cards['你'],p.log.length]}`);
        assert.deepEqual([r.ram, r.pack], [[true, 1], [true, 1]]); if (r.ok) assert.deepEqual(r.disk, [true, 1], 'còn ' + room); else { assert.deepEqual(r.disk, [false, 0], 'còn ' + room); assert.ok(r.full); assert.deepEqual(await all(), before, 'máy phải nguyên từng chữ, còn ' + room); }
        assert.ok(r.undo, 'còn ' + room + ': canUndo()'); assert.equal((await all())['tieng-trung-truoc-khi-nhap'], before['tieng-trung-truoc-khi-nhap'], 'bản hoàn tác nguyên từng chữ, còn ' + room); got.push(r.ok);
      }
      assert.equal(got[0], false); assert.equal(got.at(-1), true, 'còn 2.000 ký tự thì phải lưu được'); console.log('    lưu được ở từng mức:', got.join(' '));
      // Trên trang thật: làm một câu khi đầy hẳn thì báo ngay, tải sao lưu có câu vừa làm, có chỗ lại thì ghi đủ và hết báo.
      await d.open(url + 'trong'); await js(`localStorage.clear()`); await d.open(url); await until(`return !!document.querySelector('main h1')`); await js(nhap); await d.reload(); await until(`return !!document.querySelector('main h1')`); await kind('bai-1', 'py'); await say('bai-1'); await next();
      await fill(0); const boxes = o => Object.fromEntries(Object.entries(o).filter(([k]) => !k.includes('phien/') && !k.endsWith('dong-ho'))), before = boxes(await all());
      await say('bai-1'); assert.ok(await js(`return !document.querySelector('#bao-day').hidden&&!document.querySelector('#bao-do').hidden`), 'phải báo ngay'); assert.deepEqual(boxes(await all()), before); assert.ok(await js(`return TT.createStore(localStorage).canUndo()`));
      await js(`window.__sl='';const f=URL.createObjectURL;URL.createObjectURL=b=>{b.text().then(t=>{window.__sl=t});return f.call(URL,b)}`); await go('cai-dat'); await d.click('[data-act=save-file]'); await until(`return !!window.__sl`); assert.equal(await js(`return JSON.parse(window.__sl).state.log.length`), 2);
      await js(`localStorage.removeItem('day-bo-nho')`); await kind('bai-1', 'py'); await next(); await say('bai-1'); assert.equal((await log()).length, 3); assert.ok(await js(`return document.querySelector('#bao-day').hidden`)); assert.equal((await st()).notes['你'], 'ghi chú');
      await go('cai-dat'); await d.click('[data-act=undo-file]'); await until(`return !!JSON.parse(localStorage['tieng-trung-v1']).done['bai-1']`); /* hoàn tác chờ khóa giữa các tab */ assert.deepEqual(Object.keys((await st()).done), ['bai-1'], 'bấm hoàn tác trên trang vẫn về đúng dữ liệu trước khi nhập');
    },
    'P0-A hai tab: A nhập thay đúng lúc B lưu phiên thi, rồi B rời trang ngay: phiên của B còn, không để lại bản giữ thừa': async () => {
      const KEY = 'thi-thu/hsk2', K = 'tieng-trung-phien/' + KEY;
      let hits = 0; for (const [busy, leave] of [[false, false], [true, false], [true, true]]) for (let turn = 1, met = false; !met && turn <= 3; turn++) { // busy: B đang bận tính nên chưa hay biết A bắt đầu nhập
        await fresh(); const i = await d.tab(); await d.open(url); await until(`return !!document.querySelector('main h1')`);
        await js(`window.s=TT.createStore(localStorage);window.run=TT.mock.start('hsk2',Date.now(),554).run;run.i=2;if(!s.runs.save(run))throw Error('chuẩn bị')`); await wait(600);
        // A kiểm xong thì dừng 700 ms ngay trước khi đụng ngăn của phiên, B lưu vào giữa lúc đó.
        const go = Date.now() + 1500; await d.use(0);
        await js(`window.kq=null;const P=Storage.prototype,own=P.removeItem;let hit=false;setTimeout(async()=>{const s=TT.createStore(localStorage);P.removeItem=function(k){if(k===a.K&&!hit){hit=true;window.tu=Date.now();while(Date.now()<tu+700);window.den=Date.now()}return own.call(this,k)};try{let x;await s.exclusive(()=>{x=s.restore({state:{...TT.blank(),done:{'bai-2':'2026-12-30'}},runs:{}},'thay')});window.kq={ok:!!x.ok,tu:window.tu,den:window.den}}catch(e){window.kq={loi:String(e)}}finally{P.removeItem=own}},a.go-Date.now())`, { K, go });
        await d.use(i); await js(`window.luu=null;setTimeout(()=>{while(a.busy&&Date.now()<a.go+300);const gio=Date.now();run.i=5;run.flags[4]=true;const ok=s.runs.save(run);sessionStorage.gio=gio;sessionStorage.luu=ok;if(a.leave)location.reload()},a.go+(a.busy?-60:300)-Date.now())`, { go, leave, busy }); await wait(2600);
        { const luu = await js(`return sessionStorage.luu??null`); assert.equal(luu, 'true', 'B phải báo đã lưu, nhưng là ' + luu); } const at = +(await js(`return sessionStorage.gio`)); await d.use(0); await until(`return !!window.kq`); const kq = await js(`return window.kq`); assert.ok(!kq.loi, kq.loi); met = kq.tu <= at && at < kq.den; if (met) hits++;
        await until(`return JSON.parse(localStorage.getItem(a)||'{}').i===5`, K, 'phiên của B' + (busy ? ', B đang bận' : '') + (leave ? ', B đã rời trang' : '')); await wait(2600);
        assert.deepEqual(await js(`return Object.keys(localStorage).filter(k=>/phien-giu|phien-cho|dang-nhap/.test(k))`), []); assert.equal((await st()).done['bai-2'], '2026-12-30'); await d.use(i); await d.shut();
      }
      console.log(`    B lưu đúng lúc A đang nhập: ${hits}/3 kiểu`); assert.equal(hits, 3, 'chưa va nhau đúng lúc');
    },
    'P0-04 hai tab cùng phiên nghe chép, bộ nhớ thật đầy: tab A gõ 你好吗 không lưu được, tab B lưu 明天; có chỗ lại thì bản của B còn, A được nhắc chữ của mình': async () => {
      const K = 'hsk2-2/chep/han', get = () => js(`return JSON.parse(localStorage['tieng-trung-phien/'+a])`, K), val = () => js(`return document.querySelector('#go-chep').value`), box = () => until(`return !!document.querySelector('#go-chep')`);
      for (const how of ['chuyển trang', 'bấm tiếp']) {
        await fresh(); await go(K); await box(); await setChep('你好'); const i = await d.tab(); await d.open(url + '#' + K); await box(); assert.equal(await val(), '你好');
        await d.use(0); await fill(0); await setChep('你好吗'); assert.ok(await js(`return !document.querySelector('#bao-do').hidden`), 'A phải báo chưa lưu'); assert.equal((await get()).pad.typed, '你好');
        await d.use(i); await setChep('明天'); const b = await get(); assert.equal(b.pad.typed, '明天');
        // WebKit báo thay đổi của tab này sang tab kia chậm một chút khi bộ nhớ đầy, nên đợi tới khi tab A đọc được bản của B.
        await d.use(0); await until(`return JSON.parse(localStorage['tieng-trung-phien/'+a]).pad.typed==='明天'`, K); await js(`localStorage.removeItem('day-bo-nho')`);
        if (how === 'chuyển trang') { await go('bai-2'); assert.equal((await get()).pad.typed, '明天'); await go(K); await box(); }
        else await js(`document.querySelector('[data-act=chep-hint]').click()`);
        assert.equal(await val(), '明天', how); assert.match(await js(`return document.body.innerText`), /tab khác[\s\S]*“你好吗”/, 'nhắc lại chữ chưa lưu'); assert.deepEqual((await get()).pad, b.pad, 'bản của B còn nguyên');
        await d.use(i); await d.reload(); await box(); assert.equal(await val(), '明天'); await d.shut();
      }
    },
    'luyện viết: gõ chữ, điền chữ, chọn mảnh; tải lại giữa chừng, hai tab, sao lưu, nhập thay bản cũ rồi hoàn tác đều không mất lượt nào': async () => {
      const all = () => js(`const s=TT.createStore(localStorage).state;return {w:Object.values(s.writing),p:Object.values(s.pieces),f:Object.values(s.fills)}`), see = q => until(`return !!document.querySelector(a)`, q);
      const old = { app: 'tieng-trung-tu-so-0', version: 3, savedAt: '2026-12-01T00:00:00.000Z', day: '2026-12-01', state: { done: { 'bai-2': '2026-12-01' } }, runs: {} };
      await fresh(); await go('luyen-viet/爸'); await d.click('[data-act=hw-mode][data-k=ime]'); await d.type('#hw-input', '爸'); await d.click('#hw-work button'); await until(`return /Đúng rồi/.test(document.querySelector('#hw-note').textContent)`);
      // Điền chữ: câu 1 đúng, câu 2 sai, tải lại, tab kia mở cùng lượt thì không đè được câu đã chấm.
      const zh = () => js(`const s=TT.createStore(localStorage).state,r=Object.values(s.fills)[0];return r.order[r.results.length]`), typed = async v => { await see('#pf-type,#pf-input'); if (!await has('#pf-input')) { await d.click('#pf-type'); await see('#pf-input'); } await d.type('#pf-input', v); await js(`document.querySelector('#pf-check').scrollIntoView({block:'center',behavior:'instant'})`); /* chỉ lộ 1 điểm ảnh mép nút thì nút lún xuống là hụt */ await d.click('#pf-check'); await until(`return !document.querySelector('#pf-input')`).catch(async e => { throw Error(e.message + ' ' + await js(`const i=document.querySelector('#pf-input');return JSON.stringify({o:i?.value,bao:document.querySelector('#pf-error')?.textContent,muon:a,luot:Object.values(TT.createStore(localStorage).state.fills)})`, v)); }); };
      await go('luyen-viet/dien'); await d.click('[data-act=pf-start]'); await see('#pf-task'); await typed(await zh()); await d.click('[data-act=pf-open]'); await see('#pf-type,#pf-input'); await typed('一' === await zh() ? '二' : '一'); assert.equal((await all()).f[0].results, '+-');
      await d.reload(); await see('#pf-list'); await d.click('[data-act=pf-open]'); await see('#pf-task'); const i = await d.tab(); await d.open(url + '#luyen-viet/dien'); await see('#pf-list'); await d.click('[data-act=pf-open]'); await see('#pf-input'); await typed(await zh()); assert.equal((await all()).f[0].results, '+-+');
      await d.use(0); await see('#pf-input'); await d.type('#pf-input', '大'); await until(`return /tab khác/.test(document.body.innerText)||!!document.querySelector('#pf-list')`); assert.equal((await all()).f[0].results, '+-+', 'tab cũ không được chấm đè'); await d.use(i); await d.shut(); await d.use(0);
      // Chọn mảnh: một câu đúng rồi tải lại.
      const part = () => js(`const r=Object.values(TT.createStore(localStorage).state.pieces)[0],x=TT.pieces.items[r.order[r.picks.length]];return r.options.indexOf(x.part)`);
      await go('luyen-viet/manh'); await d.click('[data-act=pc-start]'); await see('.pc-options button'); await js(`document.querySelectorAll('.pc-options button')[a].click()`, await part()); await d.click('#pc-check'); await until(`return Object.values(TT.createStore(localStorage).state.pieces)[0].picks.length===1`); await d.reload(); await see('#pc-list');
      const was = await all(); assert.equal(was.w.length, 1); assert.equal(was.w[0].ok, true); assert.equal(was.p[0].picks.length, 1);
      const file = await js(`return JSON.stringify(TT.createStore(localStorage).pack())`); assert.equal(JSON.parse(file).version, 6);
      const put = (body, how) => js(`window.__n=null;const s=TT.createStore(localStorage);Promise.resolve(s.exclusive(()=>{const x=s.check(a.body);window.__n=x.error||(s.restore(x.data,a.how).ok?'duoc':'hong')}))`, { body, how }).then(() => until(`return !!window.__n`)).then(() => js(`return window.__n`));
      assert.equal(await put(JSON.stringify(old), 'gop'), 'duoc'); assert.deepEqual(await all(), was, 'gộp bản cũ không làm mất lượt viết'); assert.equal((await st()).done['bai-2'], '2026-12-01');
      assert.equal(await put(JSON.stringify(old), 'thay'), 'duoc'); assert.deepEqual(await all(), { w: [], p: [], f: [] }); await go('cai-dat'); await d.reload(); await see('[data-act="undo-file"]'); await d.click('[data-act="undo-file"]'); await until(`return Object.keys(TT.createStore(localStorage).state.fills).length===1`); assert.deepEqual(await all(), was, 'hoàn tác trả đủ lượt viết');
      await fresh(); assert.equal(await put(file, 'thay'), 'duoc'); assert.deepEqual(await all(), was, 'máy mới nhận đủ từ bản sao lưu');
    },
    'bấm nhập hoặc hoàn tác rồi sang màn khác ngay: màn đang mở còn nguyên và hiện đúng dữ liệu mới, không bị Cài đặt vẽ đè': async () => {
      const see = q => until(`return !!document.querySelector(a)`, q), body = JSON.stringify({ app: 'tieng-trung-tu-so-0', version: 3, savedAt: '2026-12-01T00:00:00.000Z', day: '2026-12-01', state: { done: { 'bai-2': '2026-12-01' } }, runs: {} });
      const leave = async (act, to) => { await js(`document.querySelector(a.act).click();location.hash=a.to`, { act, to }); await wait(500); assert.equal(await js(`return !!document.querySelector('#chon-file')`), false, act + ' rồi sang ' + to + ': màn Cài đặt vẽ đè'); };
      await fresh({ 'tieng-trung-v1': { done: { 'bai-1': '2026-12-02' } } }); await go('cai-dat'); await js(`const i=document.querySelector('#chon-file'),d=new DataTransfer();d.items.add(new File([a],'x.json',{type:'application/json'}));i.files=d.files;i.dispatchEvent(new Event('change',{bubbles:true}))`, body); await see('[data-act=load-file]');
      await leave('[data-act=load-file][data-how=gop]', 'trang-chu'); assert.deepEqual(Object.keys((await st()).done).sort(), ['bai-1', 'bai-2']); assert.match(await js(`return document.querySelector('main').innerText`), /2\/\d+ bài/, 'trang chủ phải hiện đủ hai bài đã xong');
      await go('cai-dat'); await see('[data-act=undo-file]'); await leave('[data-act=undo-file]', 'tu-vung'); assert.deepEqual(Object.keys((await st()).done), ['bai-1']);
    },
    'giao diện: 9 cỡ màn hình, 18 màn, không tràn ngang': async () => {
      await fresh(); await kind('bai-1', 'py'); await say('bai-1', false); await go('trang-chu');
      const over = []; for (const w of [320, 360, 375, 390, 414, 768, 1024, 1366, 1920]) {
        await js(`window.__kq=null;(async()=>{const f=document.createElement('iframe');f.style.cssText='position:absolute;left:0;top:0;height:800px;width:'+a+'px;border:0';document.body.append(f);f.src='/?khung='+a;await new Promise(r=>f.onload=r);const bad=[],W=f.contentWindow,D=f.contentDocument;for(const h of ['trang-chu','bai-1','bai-1/chep/py','bai-8/ngu-phap','hsk3-20/hoi-thoai','hsk3-24','bai-2/kiem-tra','loi-sai','thong-ke','tu-vung','cum-tu','cum-tu/hen-gao-xing-ren-shi-ni','phat-am','phat-am/am-van','luyen-viet','luyen-viet/爸','luyen-viet/dien','luyen-viet/manh']){W.location.hash=h;await new Promise(r=>setTimeout(r,h==='cum-tu'?250:70));if(D.documentElement.scrollWidth>a)bad.push(a+' '+h+' '+D.documentElement.scrollWidth)}f.remove();window.__kq=bad})()`, w); await until('return !!window.__kq', null, 'khung ' + w, 300); /* 18 màn, WebKit cần hơn 5 giây khi máy bận */ over.push(...await js('return window.__kq'));
      } assert.deepEqual(over, []);
    },
  };
  const [part, parts] = (process.env.PHAN || '1/1').split('/').map(Number), only = process.argv[3], list = Object.entries(T).filter(([n], i) => (only ? n.includes(only) : i % parts === part - 1)); let fail = 0; console.log(await d.name());
  for (const [name, f] of list) { const t0 = Date.now(); try { await f(); await clean(); console.log(`✔ ${name} (${Date.now() - t0} ms)`); } catch (e) { fail++; console.log(`✖ ${name}\n    ${String(e.stack || e).split('\n').slice(0, 14).join('\n    ')}`); } }
  console.log(`${list.length - fail} đạt, ${fail} trượt`); await d.end(); srv.close(); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });

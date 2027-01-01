// Kiểm tra trên trình duyệt thật. Cần Playwright:  node tests/e2e.js [thư mục trang, mặc định là thư mục gốc]
const http = require('node:http'), fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const { chromium } = require('playwright');
const ROOT = path.resolve(process.argv[2] || path.join(__dirname, '..')), TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.mp3': 'audio/mpeg', '.txt': 'text/plain', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]), thu = u.startsWith('/thu/'), f = thu ? path.join(__dirname, '..', u.slice(5)) : path.join(ROOT, u.replace(/\/$/, '/index.html')); // /thu/: tiếng cho micro giả, bản đóng gói không có file lẻ
  if (!(thu || f.startsWith(ROOT)) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  const b = fs.readFileSync(f); r.writeHead(200, { 'content-type': TYPE[path.extname(f)] || 'text/plain', 'content-length': b.length }); r.end(b);
});
const PHONE = { width: 360, height: 740 }, DESK = { width: 1280, height: 800 };

(async () => {
  await new Promise(r => srv.listen(0, r));
  const url = `http://localhost:${srv.address().port}/`, b = await chromium.launch({ args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] });
  const open = async (opt = {}, prep) => {
    const c = await b.newContext({ viewport: PHONE, ...opt }), p = await c.newPage();
    p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); p.on('console', m => m.type() === 'error' && p.errs.push(m.text()));
    if (prep) await prep(p, c);
    await p.goto(url); return p;
  };
  const real = p => p.errs.filter(e => !/ERR_FAILED/.test(e));
  const text = (p, q) => p.locator(q).first().innerText();
  // Vị trí đáp án đúng của câu đang hiện, tra từ nội dung bài chứ không đọc từ phiên đã lưu.
  const right = p => p.evaluate(() => {
    const TT = globalThis.TT, W = TT.LESSONS.flatMap(l => l.words), $ = q => document.querySelector(q), flat = x => x.replace(/ /g, '');
    const o = [...document.querySelectorAll('[data-act=pick] span')].map(x => x.textContent), hear = $('.face .huge'), hz = $('.face .hz')?.getAttribute('aria-label'), mean = $('.face .mean');
    const intro = TT.INTRO.flatMap(l => l.quiz).find(q => q.q === $('.q').textContent && (!hear || q.syl === hear.dataset.syl) && q.options.every(x => o.includes(x)));
    const np = TT.LESSONS.flatMap(l => l.grammar).find(g => o.length === g.bt.no.length + 1 && [g.bt.zh, ...g.bt.no].every(x => o.includes(flat(x))));
    const said = hear?.dataset.sentence || (mean?.lang && mean.textContent), w = hear?.dataset.word;
    const at = intro ? o.indexOf(intro.a) : np ? o.indexOf(flat(np.bt.zh)) : said ? W.filter(x => flat(x.ex[0]) === flat(said)).map(x => o.indexOf(x.ex[2])).find(i => i >= 0)
      : w ? Math.max(o.indexOf(w), ...W.filter(x => x.zh === w).map(x => o.indexOf(x.py))) : mean ? o.indexOf(W.find(x => x.vi === mean.textContent && o.includes(x.zh)).zh) : o.indexOf(W.find(x => x.zh === hz).vi);
    if (!(at >= 0)) throw Error('không tìm ra đáp án: ' + o);
    return at;
  });
  // Trả lời một câu. ok = false thì chọn một đáp án sai.
  const reply = async (p, ok = true, next = true) => {
    await p.waitForSelector('[data-act=pick]'); const n = await right(p), all = await p.locator('[data-act=pick]').count();
    await p.locator('[data-act=pick]').nth(ok ? n : (n + 1) % all).click();
    assert.match(await text(p, '.fb p'), ok ? /Đúng rồi/ : /Chưa đúng/); if (next) await p.click('[data-act=next]');
  };
  const answerAll = async (p, wrongFirst = 0) => { await p.waitForSelector('[data-act=pick]'); for (let i = 0; await p.locator('[data-act=pick]').count(); i++) await reply(p, i >= wrongFirst); };
  const state = p => p.evaluate(() => JSON.parse(localStorage['tieng-trung-v1'] || '{}'));
  const board = p => p.evaluate(() => Object.fromEntries([...document.querySelectorAll('.board div')].map(d => [d.querySelector('dt').textContent, d.querySelector('dd').textContent])));
  // Câu hỏi đang hiện, dùng để so trước và sau khi tải lại trang.
  const shown = p => p.evaluate(() => [document.querySelector('.cnt').textContent, document.querySelector('.q').textContent, document.querySelector('.face')?.innerHTML.replace(/id="[^"]*"| on-air/g, '').replace(/(<svg class="hz"[^>]*>).*?<\/svg>/g, '$1') || '', ...[...document.querySelectorAll('[data-act=pick] span, .tiles button')].map(x => x.textContent)]);
  // Trả lời câu hỏi nghe hiểu, đọc hiểu; sai w câu đầu.
  const skillQuiz = async (p, part, qs, w) => {
    for (let i = 0; i < 2; i++) {
      const ok = await p.evaluate(([k, i]) => { const id = location.hash.slice(1).split('/')[0]; return TT.LESSONS.find(l => l.id === id).skills[k][i][2]; }, [qs, i]);
      const at = (await p.locator('[data-act=pick] span').allInnerTexts()).indexOf(ok); assert.ok(at >= 0, ok);
      await p.locator('[data-act=pick]').nth(i < w ? (at + 1) % 3 : at).click(); assert.match(await text(p, '#quiz .fb p'), i < w ? /Chưa đúng/ : /Đúng rồi/); await p.click('[data-act=next]');
    }
  };
  // Cho trang nhận bố cục từ vựng của bản d87b444 (ngân hàng 1, trước chặng 2). Gọi hàm trả về rồi tải lại thì trang nhận nội dung thật của chặng 2.
  // Dùng được cho cả bản lẻ và bản đóng gói.
  const oldLayout = async c => {
    const { world, frozen } = require('./lib/world.js'), was = JSON.stringify(world(T => frozen(1)(T)).LESSONS.map(l => [l.id, l.words, l.skills])).replace(/</g, '\\u003c'), at = /\/$|index\.html$|word-info\.js$/;
    const give = async r => { const res = await r.fetch(), body = await res.text(); await r.fulfill({ response: res, body: body.replace(/TT\.HSK3 = /, m => `{ const T = globalThis.TT, was = ${was}; T.LESSONS.splice(0, T.LESSONS.length, ...was.map(([id, words, skills]) => Object.assign(T.LESSONS.find(l => l.id === id), { words, skills }))); }\n${m}`) }); };
    await c.route(at, give); return () => c.unroute(at, give);
  };
  // Bộ nhớ đầy giả: đặt window.full = true thì mọi lần ghi đều bị từ chối, như trình duyệt hết dung lượng. Bật được ngay từ lúc trang nạp nhờ sessionStorage.
  const fillable = p => p.addInitScript(() => { const f = Storage.prototype.setItem; window.full = sessionStorage.getItem('day') === '1'; Storage.prototype.setItem = function (k, v) { if (window.full && this === localStorage) throw new DOMException('đầy', 'QuotaExceededError'); return f.call(this, k, v); }; });
  const tests = {
    'nghe chép dở của bản trước, lưu dưới tên cũ: chuyển 晚上 xong vẫn ở câu 3 trên 6, chữ đang gõ còn nguyên, ở cả hai đường mở': async () => {
      for (const way of ['mở phần nghe chép', 'chọn dạng bài']) {
        const p = await open(), move = await oldLayout(p.context()); await p.reload(); assert.equal(await p.evaluate(() => TT.lessonOf('晚上').id), 'hsk2-2'); await p.goto(url + '#hsk2-2/chep/han'); await p.waitForSelector('#go-chep'); for (let i = 0; i < 2; i++) await p.click('[data-act=chep-skip]'); await p.fill('#go-chep', '我们');
        const seen = () => p.evaluate(() => [document.querySelector('#phan .cnt').textContent, document.querySelector('#go-chep').value]), was = await seen(); assert.match(was[0], /Câu 3 trên 6/); assert.equal(was[1], '我们');
        // Đúng dạng của bản trước: một phiên cho cả bài, dạng nghe chép ghi ở đuôi dấu.
        const id = await p.evaluate(() => { const k = 'tieng-trung-phien/hsk2-2/chep', r = JSON.parse(localStorage[k + '/han']); r.key = 'hsk2-2/chep'; localStorage[k] = JSON.stringify(r); localStorage.removeItem(k + '/han'); return r.id; });
        await p.goto(url + '#trang-chu'); await move(); await p.reload(); assert.equal(await p.evaluate(() => TT.lessonOf('晚上').id), 'bai-13');
        // Đường 1: vào thẳng phần nghe chép, trang tự tìm phiên dở. Đường 2: đang ở dạng khác rồi chọn “gõ chữ Hán”.
        if (way === 'mở phần nghe chép') await p.goto(url + '#hsk2-2/chep'); else { await p.goto(url + '#hsk2-2/chep/py'); await p.waitForSelector('#go-chep'); await p.selectOption('#chep-dang', 'han'); }
        await p.waitForSelector('#go-chep'); assert.equal(await p.inputValue('#chep-dang'), 'han', way); assert.deepEqual(await seen(), was, way); const now = await run(p, 'hsk2-2/chep/han'); assert.equal(now.id, id, way); assert.equal(await p.evaluate(() => localStorage['tieng-trung-phien/hsk2-2/chep'] === undefined), true);
        await p.reload(); await p.waitForSelector('#go-chep'); assert.deepEqual(await seen(), was, way + ', tải lại'); await p.click('[data-act=chep-skip]'); assert.match((await seen())[0], /Câu 4 trên 6/); assert.deepEqual(real(p), []); await p.context().close();
      }
    },
    'hết dung lượng khi còn điểm thi cũ: báo lỗi, không cho đề mới ghi đè, phiên thi cũ còn nguyên chữ': async () => {
      const p = await open({}, fillable), KEY = 'tieng-trung-phien/thi-thu/hsk2'; await p.goto(url + '#thi-thu/hsk2'); await p.click('[data-act=mock-start]'); await p.click('[data-act=mock-pick]'); for (let i = 0; i < 2; i++) { await p.click('[data-act=mock-submit]'); await p.click('[data-act=mock-send]'); }
      await p.goto(url + '#trang-chu'); const raw = await p.evaluate(k => { const r = JSON.parse(localStorage[k]); delete r.qs; r.history = [{ day: '2026-12-20', score: 120 }, { day: '2026-12-20', score: 120 }]; localStorage[k] = JSON.stringify(r); localStorage.removeItem('tieng-trung-thi-thu'); sessionStorage.setItem('day', '1'); return localStorage[k]; }, KEY);
      await p.reload(); assert.ok(await p.locator('#bao-day').isVisible(), 'phải báo hết chỗ'); await p.goto(url + '#thi-thu/hsk2'); await p.click('text=Điểm các lượt gần nhất'); assert.match(await text(p, '.mock'), /120\/200 điểm/); await p.click('[data-act=mock-again]'); assert.match(await text(p, '.mock [role=status]'), /chưa chép được điểm/); await p.click('[data-act=mock-start]');
      assert.equal(await p.locator('[data-act=mock-start]').count(), 1, 'không vào đề mới'); assert.equal(await p.evaluate(k => localStorage[k], KEY), raw, 'phiên cũ không đổi một chữ');
      await p.goto(url + '#thong-ke'); assert.match(await text(p, '#diem-thi-thu'), /HSK 2 · \d+\/200 điểm/);
      // Có chỗ lại: chép đủ hai lượt cùng ngày cùng điểm, rồi mới vào đề mới.
      await p.evaluate(() => { window.full = false; sessionStorage.removeItem('day'); }); await p.goto(url + '#thi-thu/hsk2'); await p.click('[data-act=mock-again]'); await p.click('[data-act=mock-start]'); assert.match(await text(p, '.mk-question'), /Câu 1/); assert.equal(await p.evaluate(() => JSON.parse(localStorage['tieng-trung-thi-thu']).mock.hsk2.length), 2); assert.ok(await p.locator('#bao-day').isHidden());
      assert.deepEqual(real(p), []); await p.context().close();
    },
    'giáo trình chuyển 晚上 từ HSK 2 lên HSK 1: bài thi thử, bài kiểm tra đang dở và điểm cũ đều còn': async () => {
      const p = await open(), move = await oldLayout(p.context()); await p.reload(); assert.deepEqual(await p.evaluate(() => [TT.lessonOf('晚上').id, TT.LESSONS.length]), ['hsk2-2', 59]);
      await p.goto(url + '#thi-thu/hsk2'); await p.click('[data-act=mock-start]'); await p.click('[data-act=mock-pick]'); await p.click('[data-act=mock-next]');
      const asked = await text(p, '.mk-question h2');
      await p.goto(url + '#hsk2-2/kiem-tra'); await reply(p); const mid = await shown(p);
      await p.goto(url + '#thi-hsk2'); await p.waitForSelector('[data-act=pick]'); await reply(p); const exam = await shown(p);
      // Phiên đúng dạng của bản đang chạy trên mạng: không có bộ câu hỏi, điểm nằm trong phiên.
      await p.goto(url + '#trang-chu');
      await p.evaluate(() => { const k = 'tieng-trung-phien/thi-thu/hsk2', r = JSON.parse(localStorage[k]); delete r.qs; r.history = [{ day: '2026-12-20', score: 120 }]; localStorage[k] = JSON.stringify(r); const x = JSON.parse(localStorage[k]); x.key = 'thi-thu/hsk1'; x.closed = true; x.id = 'hong'; x.history = [{ day: '2026-12-19', score: 150 }]; localStorage['tieng-trung-phien/thi-thu/hsk1'] = JSON.stringify(x); localStorage.removeItem('tieng-trung-thi-thu'); });
      await move(); await p.reload(); // từ đây là nội dung thật của chặng 2: chuyển 61 thẻ, thêm 10 bài
      assert.deepEqual(await p.evaluate(() => [TT.lessonOf('晚上').id, TT.LESSONS.length]), ['bai-13', 95]);
      await p.goto(url + '#thi-thu/hsk2'); assert.match(await text(p, '.mk-question'), /Câu 2/); assert.equal(await text(p, '.mk-question h2'), asked);
      for (let i = 0; i < 2; i++) { await p.click('[data-act=mock-submit]'); await p.click('[data-act=mock-send]'); }
      await p.click('text=Điểm các lượt gần nhất'); assert.match(await text(p, '.mock'), /20\/12\/2026 · 120\/200 điểm/);
      await p.click('[data-act=mock-again]'); assert.match(await text(p, '.mock'), /120\/200 điểm/); await p.click('[data-act=mock-start]');
      assert.equal(await p.evaluate(() => JSON.parse(localStorage['tieng-trung-thi-thu']).mock.hsk2.length), 2, 'bắt đầu đề mới không làm mất điểm cũ');
      await p.goto(url + '#hsk2-2/kiem-tra'); assert.match(await text(p, '.resume'), /Bài học vừa được cập nhật/); assert.deepEqual(await shown(p), mid);
      await p.goto(url + '#thi-hsk2'); await p.waitForSelector('[data-act=pick]'); assert.deepEqual(await shown(p), exam);
      // Đề không dựng lại được (phiên hỏng): nói rõ, vẫn hiện điểm, bắt đầu đề mới không xóa bản gốc.
      await p.goto(url + '#thi-thu/hsk1'); assert.match(await text(p, '[role=status]'), /không mở lại được/); assert.match(await text(p, '.mock'), /150\/200 điểm/);
      await p.goto(url + '#thong-ke'); assert.match(await text(p, '#diem-thi-thu'), /HSK 1 · 150\/200 điểm/);
      await p.goto(url + '#thi-thu/hsk1'); await p.click('[data-act=mock-start]'); assert.equal(await p.evaluate(() => JSON.parse(localStorage['tieng-trung-phien/thi-thu/hsk1/cu']).id), 'hong');
      assert.deepEqual(real(p), []); await p.context().close();
    },
    'thi thử liên thông với trang chủ và thống kê, tách khỏi kiểm tra cuối cấp': async () => {
      const p = await open();
      await p.goto(url + '#thi-thu/hsk2'); await p.click('[data-act=mock-start]');
      await p.click('[data-act=mock-pick]'); await p.click('[data-act=mock-jump][data-i="12"]');
      await p.goto(url + '#trang-chu'); assert.match(await text(p, '#phien-gan-nhat'), /13\/60/);
      await p.click('#phien-gan-nhat a[href="#thi-thu/hsk2"]');
      assert.match(await text(p, '#mk-count'), /1\/35/);
      await p.goto(url + '#thong-ke'); assert.match(await text(p, '#diem-thi-thu'), /1\/60/);
      await p.click('#diem-thi-thu a');
      for (let i = 0; i < 2; i++) { await p.click('[data-act=mock-submit]'); await p.click('[data-act=mock-send]'); }
      await p.goto(url + '#thong-ke'); assert.match(await text(p, '#diem-thi-thu'), /\/200 điểm/);
      assert.ok(await p.evaluate(() => !JSON.parse(localStorage['tieng-trung-v1'] || '{}').tests?.['thi-hsk2']));
      assert.deepEqual(real(p), []);
    },
    'thi thử HSK 3 giữ đề, đáp án, cờ và chữ viết khi tải lại, nộp xong xem được từng câu': async () => {
      const p = await open();
      await p.click('.me summary'); await p.click('[data-nav=mock]'); await p.click('a[href="#thi-thu/hsk3"]');
      await p.click('[data-act=mock-start]');
      const prompt = await text(p, '.mk-question h2');
      await p.click('[data-act=mock-pick]'); await p.click('[data-act=mock-flag]'); await p.reload();
      assert.equal(await text(p, '.mk-question h2'), prompt);
      assert.equal(await p.locator('[data-act=mock-pick]').first().getAttribute('aria-pressed'), 'true');
      assert.equal(await p.getAttribute('[data-act=mock-flag]', 'aria-pressed'), 'true');
      const send = async () => { await p.click('[data-act=mock-submit]'); await p.click('[data-act=mock-send]'); };
      await send(); assert.match(await text(p, 'h1'), /Đọc/);
      await send(); assert.match(await text(p, 'h1'), /Viết/);
      await p.click('[data-act=mock-tile]'); await p.reload();
      assert.equal(await p.locator('.mk-tray button').count(), 1);
      await p.click('[data-act=mock-jump][data-i="75"]');
      await p.fill('#mk-char', '天'); await p.reload(); assert.equal(await p.inputValue('#mk-char'), '天');
      await send(); await p.reload(); assert.match(await text(p, 'h1'), /\/300/);
      assert.equal(await p.locator('.mk-detail').count(), 80);
      await p.click('.mk-detail summary'); assert.ok(await p.locator('.mk-detail[open] a').first().isVisible());
      await p.click('[data-act=mock-again]'); await p.click('[data-act=mock-start]');
      await send(); await send(); await send(); await p.reload();
      assert.equal(await p.locator('main details:has(> summary:text("Điểm các lượt")) > p').count(), 2);
      assert.deepEqual(real(p), []);
    },
    'thi thử HSK 1 hết giờ khi đang xác nhận nộp, hết lượt soát, tự chấm khi quay lại': async () => {
      const p = await open({}, p => p.clock.install());
      await p.goto(url + '#thi-thu/hsk1'); await p.click('[data-act=mock-start]');
      await p.click('[data-act=mock-submit]'); await p.clock.fastForward(15 * 60000 + 1000);
      assert.match(await text(p, 'h1'), /Soát/);
      assert.equal(await p.locator('dialog[open], [data-act=mock-hear]').count(), 0);
      await p.clock.fastForward(3 * 60000); assert.match(await text(p, 'h1'), /Đọc/);
      await p.goto(url + '#thi-thu'); await p.clock.fastForward(17 * 60000);
      await p.goto(url + '#thi-thu/hsk1'); assert.match(await text(p, 'h1'), /0\/200/);
      assert.deepEqual(real(p), []);
    },
    'học bài làm quen rồi sang bài kế': async () => {
      const p = await open();
      await p.click('text=Bắt đầu từ bài đầu tiên');
      assert.match(p.url(), /#lam-quen-1$/);
      await answerAll(p);
      assert.match(await text(p, '.result h2'), /đúng hết/i);
      await p.click('.result a.btn >> nth=0'); await p.waitForURL(/#lam-quen-2$/);
      await answerAll(p, 1);
      assert.match(await text(p, '.result h2'), /Đúng \d+ trên \d+/i); assert.equal((await board(p))['Trả lời sai'], '1');
      assert.deepEqual(real(p), []);
    },
    'học bài 1, tải lại còn tiến độ, hôm sau có từ cần ôn': async () => {
      const p = await open({ timezoneId: 'Asia/Ho_Chi_Minh' }, p => p.clock.install({ time: new Date('2026-12-24T22:30:00+07:00') }));
      await p.goto(url + '#bai-1');
      for (const t of ['hội thoại', 'ngữ pháp', '4 kỹ năng']) await p.click(`text=Tiếp tục: ${t}`);
      await p.click('text=Sang phần kiểm tra');
      await answerAll(p, 1);
      assert.match(await text(p, '.verdict'), /Đạt/); assert.equal((await board(p))['Trả lời sai'], '1');
      assert.ok(await p.locator('#dem-on').isHidden());
      await p.goto(url + '#trang-chu'); await p.reload();
      assert.equal(await p.locator('.street .done').count(), 1);
      await p.clock.setSystemTime(new Date('2026-12-25T00:10:00+07:00')); await p.reload();
      // 8 từ đã hỏi thì hỏi lại sau hai ngày; hôm sau chỉ tới từ sai và các từ chưa hỏi
      const n = await p.evaluate(() => Object.values(JSON.parse(localStorage['tieng-trung-v1']).cards).filter(c => c.due === '2026-12-25').length); const rest = await p.evaluate(() => TT.LESSONS.find(l => l.id === 'bai-1').words.length - 8); assert.ok(n === rest || n === rest + 1, String(n));
      assert.equal(await text(p, '#dem-on'), String(n));
      await p.click(`text=Ôn ${n} từ hôm nay`);
      await p.click('text=Ôn bằng thẻ');
      await p.click('[data-act=flip]'); await p.click('[data-ok="0"]'); // quên một từ, từ đó phải quay lại
      for (let i = 0; i < n; i++) { await p.click('[data-act=flip]'); await p.click('[data-ok="1"]'); }
      assert.match(await text(p, '.result'), /ôn hết từ của hôm nay/);
      const lv = await p.evaluate(() => Object.values(JSON.parse(localStorage['tieng-trung-v1']).cards).length); assert.equal(lv, await p.evaluate(() => TT.LESSONS.find(l => l.id === 'bai-1').words.length));
      assert.deepEqual(real(p), []);
    },
    'ôn bằng trắc nghiệm: câu sai được hỏi lại một lần': async () => {
      const p = await open({}, p => p.addInitScript(() => { localStorage['tieng-trung-v1'] ||= JSON.stringify({ cards: Object.fromEntries(['你', '好', '我', '很', '也'].map(x => [x, { level: 2, due: '2020-01-01' }])), done: {} }); }));
      await p.goto(url + '#on-tap'); await p.click('text=Ôn bằng trắc nghiệm');
      await answerAll(p, 1);
      assert.match(await text(p, '.result'), /đúng 4 trên 5 từ/i);
      assert.equal(await p.evaluate(() => Object.values(JSON.parse(localStorage['tieng-trung-v1']).cards).filter(c => c.level === 1).length), 1);
      assert.deepEqual(real(p), []);
    },
    'xóa tiến độ': async () => {
      const p = await open({}, p => p.addInitScript(() => { if (!sessionStorage.x) { sessionStorage.x = 1; localStorage['tieng-trung-v1'] = '{"cards":{"你":{"level":2,"due":"2020-01-01"}},"done":{"bai-1":"2020-01-01"},"last":"bai-1"}'; } }));
      assert.equal(await p.locator('.street .done').count(), 1); await p.goto(url + '#cai-dat');
      await p.click('[data-act=ask-reset]'); await p.click('text=Giữ lại'); assert.deepEqual((await state(p)).done, { 'bai-1': '2020-01-01' });
      await p.click('[data-act=ask-reset]'); await p.click('[data-act=reset]'); assert.deepEqual((await state(p)).done || {}, {}); await p.goto(url + '#trang-chu'); assert.equal(await p.locator('.street .done').count(), 0);
      await p.reload(); assert.equal(await p.locator('.street .done').count(), 0);
    },
    'trình duyệt chặn lưu: vẫn học được và có báo': async () => {
      const p = await open({}, p => p.addInitScript(() => Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('chặn', 'SecurityError'); } })));
      assert.ok(await p.locator('#bao-luu').isVisible());
      await p.goto(url + '#bai-2'); await p.click('.steps button >> nth=4'); await answerAll(p);
      assert.match(await text(p, '.result h2'), /đúng hết/i);
      assert.deepEqual(real(p), []);
    },
    'mất tiếng: báo lỗi, bỏ qua câu nghe không tính là đúng, vẫn học tiếp được, có tiếng lại thì làm nốt': async () => {
      let dead = true; const p = await open({}, p => p.route(/\.mp3/, r => (dead ? r.abort() : r.continue())));
      await p.goto(url + '#lam-quen-2'); const n = await p.evaluate(() => TT.INTRO[1].quiz.length); let ears = 0;
      await p.click('.quiz .huge'); await p.waitForSelector('.toast:visible');
      while (await p.locator('[data-act=pick]').count()) { if (await p.locator('.quiz .huge').count()) { ears++; await p.click('[data-act=skip-q]'); } else await reply(p); }
      const b = await board(p); assert.ok(ears > 0 && ears < n);
      assert.doesNotMatch(await text(p, '.result'), /đúng hết/i); assert.equal(b['Tổng số câu'], String(n)); assert.equal(b['Bỏ qua'], String(ears)); assert.equal(b['Trả lời đúng'], String(n - ears)); assert.equal(b['Chính xác trên câu đã làm'], '100%'); assert.notEqual(b['Điểm cả bài'], '100%');
      assert.match(await text(p, '.verdict'), new RegExp(`làm thêm ${ears} câu nghe`)); assert.deepEqual((await state(p)).done, {}); assert.match(await text(p, '.result a.btn'), /Bài tiếp/);
      await p.goto(url + '#trang-chu'); assert.match(await text(p, '.street li >> nth=1'), /Còn câu nghe chưa làm/);
      dead = false; await p.goto(url + '#lam-quen-2'); await p.click('text=câu đã bỏ qua'); await answerAll(p);
      assert.match(await text(p, '.result h2'), /đúng hết/i); assert.ok((await state(p)).done['lam-quen-2']); assert.equal((await board(p))['Bỏ qua'], '0');
      // Bỏ qua hết một lượt
      dead = true; await p.goto(url + '#bai-1'); await p.click('.steps button >> nth=4'); await p.reload();
      while (!(await p.locator('.quiz .huge').count())) await reply(p);
      await p.click('.quiz .huge'); await p.waitForSelector('[data-act=skip-all]'); await p.click('[data-act=skip-all]');
      while (await p.locator('[data-act=pick]').count()) { assert.equal(await p.locator('.quiz .huge').count(), 0); await reply(p); }
      assert.notEqual((await board(p))['Bỏ qua'], '0'); assert.equal((await state(p)).tests['bai-1'].passed, false);
    },
    'bấm từ hiện nghĩa, ẩn pinyin, viết chữ theo nét': async () => {
      const p = await open(); await p.goto(url + '#bai-4');
      await p.click('.tok >> nth=1'); assert.match(await text(p, '#nghia'), /cái, người/);
      await p.keyboard.press('Escape'); assert.ok(await p.locator('#nghia').isHidden());
      await p.click('[data-act=pinyin]'); assert.equal(await p.locator('.sent rt').first().evaluate(e => getComputedStyle(e).visibility), 'hidden');
      await p.click('.pad >> nth=0'); await p.click('[data-act=write]');
      const r = await p.locator('#viet').boundingBox();
      await p.mouse.move(r.x + r.width * 0.12, r.y + r.height * 0.5); await p.mouse.down();
      await p.mouse.move(r.x + r.width * 0.5, r.y + r.height * 0.47, { steps: 8 }); await p.mouse.move(r.x + r.width * 0.88, r.y + r.height * 0.47, { steps: 8 }); await p.mouse.up();
      await p.waitForFunction(() => /đúng hết/.test(document.querySelector('#net-bao').textContent), null, { timeout: 4000 });
      await p.keyboard.press('Escape'); assert.ok(!(await p.locator('#net-chu').evaluate(d => d.open)));
      assert.deepEqual(real(p), []);
    },
    'nghe cả đoạn chạy qua mọi câu': async () => {
      const got = []; const p = await open({}, p => { p.on('response', r => /cau\//.test(r.url()) && got.push(r.status())); });
      await p.goto(url + '#bai-1'); await p.click('.steps button >> nth=1'); await p.click('[data-act=play-all]');
      await p.waitForFunction(() => document.querySelector('.talk li:last-child').classList.contains('speaking'), null, { timeout: 25000 });
      if (!(await p.evaluate(() => !!TT.PACK))) assert.ok(got.every(s => s < 300) && got.length >= 4, String(got));
      assert.deepEqual(real(p), []);
    },
    'mọi nút nghe trên mọi màn hình đều có file âm thanh': async () => {
      const p = await open(), need = new Set(), dir = d => new Set(fs.readdirSync(path.join(__dirname, '../audio', d)));
      const grab = async () => (await p.evaluate(() => [...document.querySelectorAll('[data-act=play],[data-act=word]')].map(({ dataset: d }) =>
        d.syl ? `am/${d.syl}` : d.sentence ? `cau/${TT.sentenceKey(d.sentence)}` : `tu/${TT.wordKey(d.word || d.w)}`))).forEach(f => need.add(f));
      for (const id of ['trang-chu', ...(await p.evaluate(() => [...TT.INTRO, ...TT.LESSONS].map(l => l.id)))]) {
        await p.goto(url + '#' + id); await p.waitForFunction(i => location.hash === '#' + i, id); await grab();
        if (!/^(trang|on-tap|xep|lam-quen)/.test(id)) for (let s = 1; s < 4; s++) { await p.locator('.steps button').nth(s).click(); await grab(); }
      }
      await p.goto(url + '#cum-tu'); await p.waitForSelector('.phrases'); await grab(); for (const id of await p.evaluate(() => TT.PHRASES.map(x => x.id))) { await p.goto(url + '#cum-tu/' + id); await grab(); }
      const have = { am: dir('am'), tu: dir('tu'), cau: dir('cau') };
      assert.ok(need.size > 1000, String(need.size));
      assert.deepEqual([...need].filter(f => !have[f.split('/')[0]].has(f.split('/')[1] + '.mp3')), []);
    },
    'xếp cấp: giỏi HSK 1, chưa biết HSK 2 thì bắt đầu ở HSK 2; đang làm mà tải lại vẫn giữ câu cũ': async () => {
      const p = await open(); await p.click('text=Đã biết một ít');
      for (let i = 0; i < 3; i++) await reply(p);
      const a = await shown(p); await p.reload(); assert.deepEqual(await shown(p), a); assert.match(await text(p, '.resume'), /câu 4/);
      for (let i = 0; i < 5; i++) await reply(p);
      for (let i = 0; i < 8; i++) { await p.click('[data-act=unsure]'); await p.click('[data-act=next]'); }
      assert.match(await text(p, '.result h2'), /bắt đầu từ HSK 2/i); assert.match(await text(p, '.result'), /Nên luyện thêm/);
      const st = await state(p); assert.deepEqual(st.cards, {}); assert.equal(st.start, 'hsk2');
      await p.click('text=Xem lộ trình'); assert.match(await text(p, '.signs [aria-pressed=true]'), /HSK 2/);
      await p.reload(); assert.match(await text(p, '.signs [aria-pressed=true]'), /HSK 2/); assert.equal(await p.locator('.street li').count(), 24);
      await p.click('.btn.gold'); await p.waitForURL(new RegExp('#' + st.from + '$'));
      assert.deepEqual(real(p), []);
    },
    'xếp cấp: chưa biết gì thì về Làm quen, không nghe được vẫn xếp được': async () => {
      const p = await open(); await p.goto(url + '#xep-cap');
      for (let i = 0; i < 12; i++) { await p.click('[data-act=unsure]'); await p.click('[data-act=next]'); }
      assert.match(await text(p, '.result h2'), /Làm quen/i); assert.match(await text(p, '.result a.btn'), /Tiếng Trung hoạt động/);
      await p.click('[data-act=restart]'); while (await p.locator('[data-act=pick]').count() && !/9 trên/.test(await text(p, '.cnt'))) { if (await p.locator('[data-act=skip-q]').count()) await p.click('[data-act=skip-q]'); else await reply(p); }
      while (await p.locator('[data-act=pick]').count()) { if (await p.locator('[data-act=skip-q]').count()) await p.click('[data-act=skip-q]'); else await reply(p, false); }
      assert.match(await text(p, '.result h2'), /bắt đầu từ HSK 2/i); assert.match(await text(p, '.result'), /Chưa đánh giá đủ: nghe câu/);
      assert.deepEqual(real(p), []);
    },
    'chọn cấp trên trang chủ, học bài cuối HSK 1 thì sang HSK 2': async () => {
      const p = await open(); assert.equal(await p.locator('.street li').count(), 4);
      await p.click('[data-act=level][data-v=hsk3]'); assert.equal(await p.locator('.street li').count(), 49);
      await p.click('.street a >> nth=29'); await p.waitForURL(/#hsk3-30$/);
      await p.click('.plate a'); assert.match(await text(p, '.signs [aria-pressed=true]'), /HSK 3/);
      await p.goto(url + '#bai-22'); await p.click('.steps button >> nth=4'); await answerAll(p);
      assert.match(await text(p, '.result a.btn'), /Sang HSK 2/i); await p.click('.result a.btn >> nth=0'); await p.waitForURL(/#hsk2-1$/);
      assert.deepEqual(real(p), []);
    },
    'học xong 10 bài HSK 1 từ bản cũ thì học tiếp bài 11': async () => {
      const done = Object.fromEntries([1, 2, 3, 4].map(i => ['lam-quen-' + i, '2026-12-20']).concat([...Array(10)].map((_, i) => ['bai-' + (i + 1), '2026-12-20'])));
      const p = await open({}, p => p.addInitScript(d => { localStorage['tieng-trung-v1'] ||= d; }, JSON.stringify({ cards: { 你: { level: 5, due: '2027-01-05' } }, done, last: 'bai-10', pinyin: true })));
      assert.match(await text(p, '.say'), /14\/99 bài/); await p.click('.btn.gold'); await p.waitForURL(/#bai-11$/);
      assert.deepEqual(real(p), []);
    },
    'kiểm tra cuối cấp: 30 câu, từ sai vào lịch ôn, làm lại được': async () => {
      const p = await open(); await p.click('[data-v=hsk2]'); await p.click('text=Kiểm tra cuối HSK 2'); await p.waitForURL(/#thi-hsk2$/);
      await p.waitForSelector('.huge'); assert.match(await text(p, '.q'), /nghe/);
      for (let i = 0; i < 30; i++) await reply(p, i >= 3);
      assert.match(await text(p, '.result h2'), /27 trên 30/); assert.match(await text(p, '.result'), /nắm chắc/);
      const st = await p.evaluate(() => JSON.parse(localStorage['tieng-trung-v1'])); assert.equal(Object.keys(st.cards).length, 3); assert.deepEqual(st.done, {});
      await p.click('[data-act=restart]'); assert.equal(+(await p.locator('.prog').getAttribute('aria-valuenow')), 0);
      assert.deepEqual(real(p), []);
    },
    'nghe hiểu: nghe cả đoạn mới, trả lời, lời thoại hiện ra': async () => {
      const got = new Set(), p = await open({}, p => { p.on('request', r => /\.mp3/.test(r.url()) && got.add(r.url())); });
      await p.goto(url + '#bai-7/nghe'); assert.ok(await p.locator('#luyen .talk').isHidden());
      await p.click('[data-act=rate][data-v="1.25"]'); assert.equal(await p.evaluate(() => TT.audio.rate), 1.25);
      await p.click('#luyen [data-act=play-all]');
      await p.waitForFunction(() => document.querySelector('#luyen .talk li:last-child').classList.contains('speaking'), null, { timeout: 30000 });
      if (!(await p.evaluate(() => !!TT.PACK))) assert.equal(got.size, 5);
      await skillQuiz(p, 'hear', 'hq', 1); assert.ok(await p.locator('#luyen .talk').isVisible());
      assert.match(await text(p, '#luyen .result h2'), /1 trên 2/i);
      assert.match(await text(p, '#ky-nang [data-k=nghe]'), /Chưa đạt 1\/2/);
      await p.click('text=Tiếp tục: nói'); await p.waitForSelector('#ky-nang [data-k=noi][aria-pressed=true]');
      await p.goto(url + '#bai-8'); assert.equal(await p.evaluate(() => TT.audio.rate), 1);
      assert.deepEqual(real(p), []);
    },
    'đọc hiểu: pinyin và bản dịch ẩn sẵn, bấm từ xem nghĩa, trả lời xong mới hiện dịch': async () => {
      const p = await open(); await p.goto(url + '#hsk2-6/doc');
      assert.ok(await p.locator('.read rt').first().isHidden()); assert.ok(await p.locator('.trans').isHidden());
      await p.click('.read .tok >> nth=0'); assert.match(await text(p, '#nghia'), /ngày mai/i); await p.keyboard.press('Escape');
      await p.click('[data-act=read-py]'); assert.ok(await p.locator('.read rt').first().isVisible());
      await skillQuiz(p, 'read', 'rq', 0); assert.match(await text(p, '.trans p'), /máy bay đến Bắc Kinh/);
      await p.click('[data-act=play-read]'); await p.waitForSelector('.read .speaking');
      await p.reload(); assert.match(await text(p, '#ky-nang [data-k=doc]'), /Đạt 2\/2/);
      assert.deepEqual(await p.evaluate(() => JSON.parse(localStorage['tieng-trung-v1']).done), {});
      assert.deepEqual(real(p), []);
    },
    'nói: ghi âm, nghe mẫu rồi nghe lại mình, không gửi gì ra ngoài, rời trang thì tắt micro': async () => {
      const out = [], p = await open({}, p => { p.on('request', r => r.method() !== 'GET' && out.push(r.url())); p.addInitScript(() => {
        // Micro giả của Chromium chỉ kêu bíp, trang không coi đó là giọng người. Ở đây cho đọc một câu mẫu vào luồng micro.
        const P = Audio.prototype.play; window.played = []; window.tracks = [];
        Audio.prototype.play = function () { window.played.push(this.src); return P.call(this); };
        navigator.mediaDevices.getUserMedia = async () => { const x = new AudioContext(), d = x.createMediaStreamDestination(), s = x.createBufferSource(); s.buffer = await x.decodeAudioData(await (await fetch('/thu/' + TT.audio.file({ sentence: TT.LESSONS[2].dialog.lines[0][1] }))).arrayBuffer()); s.connect(d); s.start(); window.tracks.push(...d.stream.getTracks()); return d.stream; };
      }); });
      const live = () => p.evaluate(() => window.tracks.filter(t => t.readyState === 'live').length), cnt = () => text(p, '#noi .cnt');
      await p.goto(url + '#bai-3/noi'); assert.match(await cnt(), /Đã xem/); assert.ok(await p.locator('[data-act=say-done]').isDisabled());
      await p.click('[data-act=rec]'); await p.waitForSelector('text=Dừng ghi âm'); assert.equal(await live(), 1); await p.waitForTimeout(2200);
      await p.click('[data-act=rec]'); await p.waitForSelector('[data-act=compare]'); assert.equal(await live(), 0); await p.waitForSelector('.take'); assert.match(await cnt(), /Đã ghi âm, chưa nghe mẫu/);
      await p.click('[data-act=compare]');
      await p.waitForFunction(() => /^blob:/.test(window.played.at(-1)) && window.played.length >= 2, null, { timeout: 12000 });
      await p.waitForFunction(() => /Đã ghi âm/.test(document.querySelector('#noi .cnt').textContent), null, { timeout: 12000 });
      await p.click('[data-act=rec]'); await p.waitForSelector('text=Dừng ghi âm'); await p.click('[data-act=say-go][data-i="2"]'); assert.equal(await live(), 0, 'đổi câu khi đang ghi thì phải tắt micro');
      await p.click('[data-act=rec]'); await p.waitForSelector('text=Dừng ghi âm'); await p.goto(url + '#trang-chu'); await p.waitForSelector('.hero'); assert.equal(await live(), 0, 'rời trang thì phải tắt micro');
      assert.deepEqual(out, []); assert.deepEqual(real(p), []);
    },
    'nói: chỉ bấm tiếp thì không tính là đã luyện; nghe mẫu và xác nhận từng câu mới tính': async () => {
      const p = await open(); await p.goto(url + '#bai-3/noi'); const n = await p.evaluate(() => TT.LESSONS[2].dialog.lines.length);
      for (let i = 0; i < n; i++) await p.click('[data-act=say-next]');
      assert.match(await text(p, '#noi h3'), new RegExp(`Còn ${n} câu chưa luyện`)); assert.match(await text(p, '#ky-nang [data-k=noi]'), /Chưa luyện/); assert.deepEqual((await state(p)).skills, {});
      for (let i = 0; i < n; i++) {
        await p.click(`[data-act=say-go][data-i="${i}"]`); await p.click('#noi .card .hear'); await p.waitForSelector('[data-act=say-done]:enabled', { timeout: 12000 });
        await p.click('[data-act=say-done]'); await p.locator('[data-act=say-done]').dispatchEvent('click');
        if (i === 1) { await p.reload(); assert.match(await text(p, '#noi .cnt'), /Câu 2.*Đã tự luyện/); assert.match(await text(p, '#ky-nang [data-k=noi]'), /Đã nói 2 câu/); }
      }
      await p.click('[data-act=say-next]'); assert.match(await text(p, '#noi h3'), /luyện hết/i); assert.match(await text(p, '#ky-nang [data-k=noi]'), /Đã luyện/);
      assert.deepEqual(real(p), []);
    },
    'nói: không có micro hoặc bị chặn, không có tiếng thì vẫn luyện và hoàn thành được': async () => {
      for (const [err, msg] of [['NotAllowedError', 'chưa cho trang dùng micro'], ['NotFoundError', 'không có micro']]) {
        const p = await open({}, async p => { await p.route(/\.mp3/, r => r.abort()); await p.addInitScript(e => { navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException('x', e)); }, err); });
        await p.goto(url + '#bai-3/noi'); await p.click('[data-act=rec]'); await p.waitForSelector('text=' + msg);
        await p.click('#noi .card .hear'); await p.waitForSelector('[data-act=say-done]:enabled'); const n = await p.evaluate(() => TT.LESSONS[2].dialog.lines.length);
        for (let i = 0; i < n; i++) { await p.click('#noi .card .hear'); await p.click('[data-act=say-done]'); await p.click('[data-act=say-next]'); }
        assert.match(await text(p, '#ky-nang [data-k=noi]'), /Đã luyện/); assert.deepEqual(real(p), []);
      }
    },
    'nói: đóng vai, trang đọc câu người kia, tới lượt mình chỉ hiện nghĩa': async () => {
      const p = await open(); await p.goto(url + '#bai-3/noi'); await p.click('text=Đóng vai hội thoại'); await p.click('text=Người thứ hai');
      await p.click('#noi .hear'); await p.waitForTimeout(400); assert.equal(await p.locator('#noi .zh').count(), 1, 'bấm nghe lại thì không được tự nhảy câu'); await p.click('[data-act=role-next]');
      const lines = await p.evaluate(() => TT.LESSONS[2].dialog.lines.map(l => [l[0], l[3]]));
      for (const [who, vi] of lines) {
        if (who === 'A') continue; // câu của trang tự chạy qua khi đọc xong
        await p.waitForSelector(`#noi .mean:text-is("${vi}")`, { timeout: 12000 }); assert.equal(await p.locator('#noi .zh').count(), 0);
        await p.click('[data-act=role-hint]'); assert.equal(await p.locator('#noi .zh').count(), 1);
        await p.waitForSelector('[data-act=say-done]:enabled', { timeout: 12000 }); await p.click('[data-act=say-done]'); await p.click('[data-act=role-next]');
      }
      await p.waitForSelector('#noi h3', { timeout: 12000 }); assert.match(await text(p, '#ky-nang [data-k=noi]'), /Đã luyện/);
      assert.deepEqual(real(p), []);
    },
    'viết, bài 22: bấm xếp năm câu Codex báo bị chấm sai đều được tính đúng, câu thật sự sai vẫn bị báo sai': async () => {
      const p = await open(), Q = [['明年我想去中国', '我 明年 想 去 中国'], ['星期天我们不上课', '我们 星期天 不 上课'], ['他二零二零年来中国', '二 零 二 零 年 他 来 中国'], ['明年我回国工作', '我 明年 回 国 工作'], ['你明年做什么', '明年 你 做 什么']];
      await p.evaluate(want => { const l = TT.LESSONS.find(x => x.id === 'bai-22'), all = [...l.words.map(w => w.ex), ...l.grammar.flatMap(g => g.ex), ...l.dialog.lines.map(x => x.slice(1)), ...l.skills.read, ...l.skills.hear.map(x => x.slice(1))];
        TT.makeWriting = () => want.map(k => { const [zh, py, vi] = all.find(x => TT.bare(x[0]).replace(/ /g, '') === k); return { kind: 'order', zh, py, vi, tiles: zh.split(' ').map(TT.bare).sort() }; }); }, Q.map(x => x[0]));
      await p.evaluate(() => { location.hash = '#bai-22/viet'; }); await p.waitForSelector('.tiles');
      const place = async ws => { for (const w of ws) await p.locator('.tiles button:enabled', { hasText: new RegExp(`^${w}$`) }).first().click(); };
      for (const [i, [, t]] of Q.entries()) {
        if (i === 0) { await place('我 想 去 中国 明年'.split(' ')); await p.click('[data-act=task-check]'); assert.match(await text(p, '#luyen .fb'), /Chưa đúng/); for (let k = 0; k < 5; k++) await p.locator('.tray button').first().click(); }
        await place(t.split(' ')); await p.click('[data-act=task-check]'); assert.match(await text(p, '#luyen .fb'), /Đúng rồi/, t); await p.click('[data-act=task-next]');
      }
      assert.deepEqual(real(p), []);
    },
    'viết: xếp câu sai rồi đúng, gõ pinyin, xem đáp án': async () => {
      const p = await open(); await p.goto(url + '#hsk2-6/viet');
      const target = () => p.evaluate(() => { const l = TT.LESSONS.find(x => x.id === 'hsk2-6'), vi = document.querySelector('.goal').textContent; return [...l.words.map(w => w.ex), ...l.grammar.flatMap(g => g.ex), ...l.dialog.lines.map(x => x.slice(1)), ...l.skills.read, ...l.skills.hear.map(x => x.slice(1))].filter(x => x[2] === vi).map(x => x.slice(0, 2)); });
      const place = async ws => { for (const w of ws) await p.locator('.tiles button:enabled', { hasText: new RegExp(`^${w}$`) }).first().click(); };
      for (let i = 0; i < 4; i++) {
        const tiles = await p.locator('.tiles button').allInnerTexts(), ans = (await target()).map(x => x[0].split(' ').map(t => t.replace(/[^\u4e00-\u9fff]/g, ''))).find(a => a.length === tiles.length);
        assert.ok(await p.locator('[data-act=task-check]').isDisabled());
        if (i === 0) { await place(tiles); await p.click('[data-act=task-check]'); assert.match(await text(p, '#luyen .fb'), /Chưa đúng/); for (const _ of tiles) await p.locator('.tray button').first().click(); }
        await place(ans); await p.click('[data-act=task-check]'); assert.match(await text(p, '#luyen .fb'), /Đúng rồi/); await p.click('[data-act=task-next]');
      }
      await p.fill('#go', (await target())[0][1].normalize('NFD').replace(/[\u0300-\u036f]/g, '')); await p.keyboard.press('Enter'); assert.match(await text(p, '#luyen .fb'), /Đúng rồi/); await p.click('[data-act=task-next]');
      await p.fill('#go', 'sai'); await p.click('[data-act=task-check]'); assert.equal(await p.inputValue('#go'), 'sai'); await p.click('[data-act=task-show]'); assert.match(await text(p, '#luyen .fb'), /Đáp án/); await p.click('[data-act=task-next]');
      await p.fill('#go', (await target())[0][0]); await p.click('[data-act=task-check]'); await p.click('[data-act=task-next]');
      assert.match(await text(p, '#luyen h2'), /5 trên 7/i); assert.equal((await board(p))['Trả lời sai'], '2'); assert.match(await text(p, '.verdict'), /Chưa đạt/); await p.click('text=Tiếp tục: kiểm tra'); await p.waitForSelector('[data-act=pick]');
      assert.deepEqual(real(p), []);
    },
    'trang chủ có lối vào 4 kỹ năng của bài đang học': async () => {
      const p = await open({}, p => p.addInitScript(() => { localStorage['tieng-trung-v1'] = '{"cards":{},"done":{"hsk2-1":"2026-01-01"},"last":"hsk2-1","start":"hsk2"}'; }));
      assert.match(await text(p, '.four-skills'), /HSK 2, bài 1/); await p.click('.four-skills a >> nth=2'); await p.waitForURL(/#hsk2-1\/doc$/);
      await p.locator('.read').waitFor({ state: 'visible' }); await p.click('.steps button >> nth=0'); assert.ok(await p.locator('.pad').first().isVisible());
      assert.deepEqual(real(p), []);
    },
    'đường dẫn khớp phần đang mở, tải lại vẫn đúng chỗ, nút quay lại về trang trước': async () => {
      const p = await open(), at = () => p.evaluate(() => location.hash);
      await p.click('[data-v=hsk1]'); await p.click('.street a >> nth=0'); await p.waitForURL(/#bai-1$/);
      await p.click('.steps button >> nth=3'); assert.equal(await at(), '#bai-1/nghe');
      await p.click('#ky-nang [data-k=noi]'); assert.equal(await at(), '#bai-1/noi');
      await p.click('#ky-nang [data-k=viet]'); assert.equal(await at(), '#bai-1/viet');
      await p.reload(); assert.ok(await p.locator('.tiles').isVisible()); assert.match(await text(p, '#ky-nang [aria-pressed=true]'), /viết/i);
      for (const [i, h, s] of [[1, '/hoi-thoai', '.talk'], [2, '/ngu-phap', '.gram'], [4, '/kiem-tra', '.quiz'], [0, '', '.words']]) {
        await p.click(`.steps button >> nth=${i}`); assert.equal(await at(), '#bai-1' + h); await p.reload(); assert.ok(await p.locator(s).first().isVisible(), h);
      }
      await p.goBack(); await p.waitForSelector('.hero'); assert.deepEqual(real(p), []);
    },
    'màn ôn từ khi chưa có từ: dẫn thẳng tới bài giao tiếp': async () => {
      const p = await open(); await p.goto(url + '#on-tap'); assert.match(await text(p, '.plate p'), /bốn bài Làm quen/);
      await p.click('text=Học HSK 1, bài 1: Chào hỏi'); await p.waitForURL(/#bai-1$/); assert.match(await text(p, '.how'), /ní hǎo/);
      assert.ok(await p.evaluate(() => document.querySelector('.how').getBoundingClientRect().bottom <= document.querySelector('.word').getBoundingClientRect().top), 'ô lưu ý đè lên từ đầu tiên');
      const q = await open({}, p => p.addInitScript(() => { localStorage['tieng-trung-v1'] = '{"cards":{},"done":{},"start":"hsk2"}'; }));
      await q.goto(url + '#on-tap'); assert.equal(await q.locator('main .btn').count(), 1); await q.click('main .btn'); await q.waitForURL(/#hsk2-1$/);
      assert.deepEqual([...real(p), ...real(q)], []);
    },
    'đang làm kiểm tra: tải lại đúng câu đó, không đảo lại, không tính hai lần; làm lại câu sai không đổi điểm': async () => {
      const p = await open(); await p.goto(url + '#bai-2/kiem-tra'); await reply(p, false); await reply(p);
      let a = await shown(p); await p.reload(); assert.deepEqual(await shown(p), a); assert.match(await text(p, '.resume'), /câu 3/);
      await reply(p, true, false); const c = (await state(p)).cards; await p.reload(); // đã trả lời nhưng chưa bấm tiếp
      assert.match(await text(p, '.fb p'), /Đúng rồi/); assert.equal(await p.locator('[data-act=pick]:enabled').count(), 0); assert.deepEqual((await state(p)).cards, c);
      await p.locator('[data-act=next]').evaluate(b => { b.click(); b.click(); }); assert.match(await text(p, '.cnt'), /Câu 4/);
      await p.locator('[data-act=pick]').first().evaluate(b => { b.click(); b.click(); b.click(); }); await p.click('[data-act=next]'); assert.match(await text(p, '.cnt'), /Câu 5/);
      while (await p.locator('[data-act=pick]').count()) await reply(p);
      const b = await board(p), t = (await state(p)).tests['bai-2']; await p.reload(); assert.deepEqual(await board(p), b); assert.deepEqual((await state(p)).tests['bai-2'], t);
      const cards = (await state(p)).cards; await p.click('[data-act=redo]'); await answerAll(p); const { 'Đã sửa đúng sau đó': fixed, ...same } = await board(p); assert.equal(fixed, b['Trả lời sai']); assert.deepEqual(same, b, 'làm lại câu sai không được đổi điểm'); assert.deepEqual((await state(p)).cards, cards, 'làm lại câu sai không được đổi lịch ôn');
      await p.click('[data-act=restart]'); assert.match(await text(p, '.cnt'), /Câu 1/); assert.deepEqual(real(p), []);
    },
    'đang viết: thẻ đã xếp và chữ gõ dở còn nguyên sau khi tải lại': async () => {
      const p = await open(); await p.goto(url + '#hsk2-6/viet');
      await p.locator('.tiles button').nth(0).click(); await p.locator('.tiles button').nth(2).click(); const tray = await p.locator('.tray').innerText(), a = await shown(p);
      await p.reload(); assert.equal(await p.locator('.tray').innerText(), tray); assert.deepEqual(await shown(p), a);
      for (let i = 0; i < 4; i++) { while (await p.locator('.tiles button:enabled').count()) await p.locator('.tiles button:enabled').first().click(); await p.click('[data-act=task-check]'); if (await p.locator('[data-act=task-show]').count()) await p.click('[data-act=task-show]'); await p.click('[data-act=task-next]'); }
      await p.fill('#go', 'wo xi'); await p.reload(); assert.equal(await p.inputValue('#go'), 'wo xi'); assert.match(await text(p, '.quiz .cnt'), /Câu 5/);
      await p.click('[data-act=task-restart]'); assert.match(await text(p, '.quiz .cnt'), /Câu 1/); assert.deepEqual(real(p), []);
    },
    'thi cuối cấp, thẻ và ôn từ: rời đi rồi quay lại đúng chỗ': async () => {
      const p = await open({}, p => p.addInitScript(() => { localStorage['tieng-trung-v1'] ||= JSON.stringify({ cards: Object.fromEntries(['你', '好', '我', '很', '也'].map(x => [x, { level: 2, due: '2020-01-01' }])), done: {} }); }));
      await p.goto(url + '#thi-hsk1'); for (let i = 0; i < 4; i++) await reply(p); const a = await shown(p); await p.goto(url + '#trang-chu'); await p.goto(url + '#thi-hsk1'); assert.deepEqual(await shown(p), a);
      await p.goto(url + '#on-tap/the'); await p.click('[data-act=flip]'); await p.click('[data-ok="1"]'); await p.click('[data-act=flip]'); const c = await p.locator('.card .back').innerText(); await p.reload();
      assert.equal(await p.locator('.card .back').innerText(), c); assert.match(await text(p, '.cnt'), /Còn 4 thẻ/); assert.equal(Object.values((await state(p)).cards).filter(x => x.level === 3).length, 1);
      await p.evaluate(() => { const k = 'tieng-trung-phien/on-tap/the', r = JSON.parse(localStorage[k]); r.cv = '2020-01-01'; localStorage[k] = JSON.stringify(r); }); await p.reload(); // lượt dở của hôm trước
      assert.equal(await p.locator('.resume').count(), 0); assert.match(await text(p, '.cnt'), /Còn 4 thẻ/); await p.waitForSelector('[data-act=flip]');
      assert.deepEqual(real(p), []);
    },
    'hai tab cùng làm một bài: không ghi đè, không tính hai lần': async () => {
      const p = await open(); await p.goto(url + '#bai-2/kiem-tra'); const q = await p.context().newPage(); q.on('pageerror', e => p.errs.push(e.message)); await q.goto(url + '#bai-2/kiem-tra'); assert.deepEqual(await shown(q), await shown(p));
      await reply(q); await reply(q); const c = (await state(q)).cards;
      await p.bringToFront(); if (/Câu 1 /.test(await text(p, '.cnt'))) await p.locator('[data-act=pick]').first().click(); // tab cũ vẫn đứng ở câu 1
      assert.match(await text(p, '.cnt'), /Câu 3/); assert.deepEqual((await state(p)).cards, c); assert.deepEqual(real(p), []);
    },
    'dữ liệu hỏng: báo cho người học, giữ bản cũ, trang vẫn chạy': async () => {
      const p = await open({}, p => p.addInitScript(() => { if (!sessionStorage.x) { sessionStorage.x = 1; localStorage['tieng-trung-v1'] = '{"cards":{"你"'; localStorage['tieng-trung-phien/bai-1/kiem-tra'] = '{"key":'; } }));
      assert.ok(await p.locator('#bao-hong').isVisible()); assert.equal(await p.evaluate(() => localStorage['tieng-trung-v1-hong']), '{"cards":{"你"');
      await p.goto(url + '#bai-1/kiem-tra'); await answerAll(p); assert.match(await text(p, '.result h2'), /đúng hết/i); assert.deepEqual(real(p), []);
    },
    'ngữ pháp: có câu sai hay gặp, luyện ngay trong phần, chấm và giải thích': async () => {
      const p = await open(); await p.goto(url + '#hsk3-7/ngu-phap'); assert.equal(await p.locator('.gram .fix').count(), await p.locator('.gram').count());
      await reply(p, false, false); assert.ok((await text(p, '.fb p')).length > 40); await p.click('[data-act=next]'); await answerAll(p);
      assert.equal((await board(p))['Trả lời sai'], '1'); assert.ok((await state(p)).tests['hsk3-7/ngu-phap']); assert.deepEqual((await state(p)).done, {}); assert.deepEqual(real(p), []);
    },
    'rời màn hình thì tiếng dừng, bấm loa khác thì không phát chồng': async () => {
      const p = await open({}, p => p.addInitScript(() => { const P = Audio.prototype.play, all = (window.all = new Set()); Audio.prototype.play = function () { all.add(this); return P.call(this); }; }));
      const on = () => p.evaluate(() => [...window.all].filter(a => !a.paused && !a.ended).length);
      await p.goto(url + '#bai-1/hoi-thoai'); await p.click('[data-act=play-all]'); await p.waitForFunction(() => [...window.all].some(a => !a.paused && a.currentTime > 0), null, { timeout: 15000 }); assert.equal(await on(), 1);
      await p.click('.talk .hear >> nth=2'); await p.waitForTimeout(200); assert.equal(await on(), 1); await p.goto(url + '#trang-chu'); await p.waitForTimeout(100); assert.equal(await on(), 0);
      assert.deepEqual(real(p), []);
    },
    'nét chữ HSK 2, HSK 3 chỉ tải khi cần; tải hỏng thì hiện chữ thường và báo, có mạng lại thì xem được': async () => {
      const got = []; let dead = true; const p = await open({}, p => { p.on('request', r => /strokes-/.test(r.url()) && got.push(r.url().match(/hsk./)[0])); return p.route(/strokes-hsk3/, r => (dead ? r.abort() : r.continue())); });
      await p.goto(url + '#bai-3'); await p.click('.steps button >> nth=2'); assert.ok(!got.includes('hsk2') && !got.includes('hsk3')); got.length = 0;
      await p.goto(url + '#hsk2-3'); await p.waitForFunction(() => !document.querySelector('text[data-net]') && document.querySelector('.pad path[style]')); assert.ok(got.includes('hsk2') && !got.includes('hsk3'));
      await p.goto(url + '#hsk3-20'); await p.waitForTimeout(300); assert.ok(await p.locator('.pad text[data-net]').count()); await p.click('.pad:has(text[data-net]) >> nth=0'); await p.waitForSelector('.toast:has-text("Không tải được nét chữ")');
      dead = false; await p.click('.pad:has(text[data-net]) >> nth=0'); await p.waitForSelector('#net-chu[open] #viet svg'); await p.keyboard.press('Escape'); assert.equal(await p.locator('text[data-net]').count(), 0); assert.deepEqual(real(p), []);
    },
    'nói: bấm đúp nút ghi âm vẫn chỉ mở một micro; bấm dừng rồi sang câu ngay không lỗi': async () => {
      const p = await open({}, p => p.addInitScript(() => { const G = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices); window.tracks = []; navigator.mediaDevices.getUserMedia = async c => { await new Promise(r => setTimeout(r, 200)); const s = await G(c); window.tracks.push(...s.getTracks()); return s; }; }));
      const live = () => p.evaluate(() => window.tracks.map(t => t.readyState));
      await p.goto(url + '#bai-3/noi'); await p.dblclick('[data-act=rec]'); await p.locator('[data-act=rec]').evaluate(b => { b.click(); b.click(); });
      await p.waitForSelector('text=Dừng ghi âm'); assert.deepEqual(await live(), ['live']); await p.waitForTimeout(300);
      await p.evaluate(() => { document.querySelector('[data-act=rec]').click(); document.querySelector('[data-act=say-next]').click(); }); await p.waitForTimeout(300);
      assert.match(await text(p, '#noi .cnt'), /Câu 2.*Đã xem/); assert.equal(await p.locator('[data-act=compare]').count(), 0); assert.deepEqual(await live(), ['ended']);
      await p.click('[data-act=rec]'); await p.evaluate(() => { location.hash = 'trang-chu'; }); await p.waitForTimeout(500); assert.deepEqual(await live(), ['ended', 'ended'], 'rời trang lúc đang xin phép thì micro phải tắt'); assert.deepEqual(real(p), []);
    },
    'nói: từ lẻ không phát được thì chưa được xác nhận câu; đoạn hội thoại đổi thì dấu cũ không tính': async () => {
      const p = await open({}, p => p.route(/audio\/tu\//, r => r.abort())); await p.goto(url + '#bai-3/noi'); await p.click('#noi .tok >> nth=0'); await p.waitForTimeout(400);
      assert.ok(await p.locator('[data-act=say-done]').isDisabled()); await p.keyboard.press('Escape');
      await p.click('#noi .card .hear'); await p.waitForSelector('[data-act=say-done]:enabled', { timeout: 12000 }); await p.click('[data-act=say-done]'); assert.match(await text(p, '#ky-nang [data-k=noi]'), /Đã nói 1 câu/);
      await p.route(/js\/content\.js/, async r => { const x = await r.fetch(); await r.fulfill({ response: x, body: (await x.text()) + "\n;TT.LESSONS.find(l => l.id === 'bai-3').dialog.lines.reverse();" }); });
      await p.reload(); assert.match(await text(p, '#ky-nang [data-k=noi]'), /Chưa luyện/); assert.deepEqual(real(p), []);
    },
    'hai tab: lượt ôn đã xong ở tab kia thì tab này không chấm lại; kết quả ôn không bị vẽ đè': async () => {
      const p = await open({}, p => p.addInitScript(() => { localStorage['tieng-trung-v1'] ||= JSON.stringify({ cards: Object.fromEntries(['你', '好', '我'].map(x => [x, { level: 2, due: '2020-01-01' }])), done: {} }); }));
      await p.goto(url + '#on-tap/the'); const q = await p.context().newPage(); await q.addInitScript(() => {}); await q.goto(url + '#on-tap/the');
      for (let i = 0; i < 3; i++) { await q.click('[data-act=flip]'); await q.waitForTimeout(550); await q.click('[data-ok="1"]'); await q.waitForTimeout(550); }
      assert.match(await text(q, '.result h2'), /hết thẻ/i); const c = (await state(q)).cards; assert.equal(c['好'].level, 3);
      await p.bringToFront(); await p.locator('[data-act=flip]').click(); assert.match(await text(p, '.result h2'), /xong ở một tab khác/i); assert.deepEqual((await state(p)).cards, c);
      await q.evaluate(() => localStorage.setItem('tieng-trung-phien/x', '{}')); await p.goto(url + '#bai-1'); await p.waitForTimeout(200); assert.match(await text(q, '.result h2'), /hết thẻ/i, 'tab khác lưu thì màn kết quả vẫn còn');
      await q.click('[data-nav=review]'); await q.waitForSelector('[data-act=review]'); assert.deepEqual(real(p), []);
    },
    'hai tab cùng viết: gõ ở tab cũ không ghi đè tab mới; ô trống không bị chấm sai; bấm đúp bỏ qua chỉ qua một câu': async () => {
      const p = await open(), toType = async p => { for (let i = 0; i < 9 && !(await p.locator('#go').count()); i++) { while (await p.locator('.tiles button:enabled').count()) await p.locator('.tiles button:enabled').first().click(); await p.click('[data-act=task-check]'); if (await p.locator('[data-act=task-show]').count()) await p.click('[data-act=task-show]'); await p.waitForTimeout(550); await p.click('[data-act=task-next]'); await p.waitForTimeout(100); } };
      await p.goto(url + '#hsk2-6/viet'); await toType(p); const q = await p.context().newPage(), at = await text(p, '.cnt'); await q.goto(url + '#hsk2-6/viet'); assert.equal(await text(q, '.cnt'), at);
      await q.focus('#go'); await q.keyboard.press('Enter'); await q.click('[data-act=task-check]'); assert.equal(await q.locator('.fb .bad').count(), 0, 'chưa gõ gì thì không chấm'); assert.equal(await q.locator('[data-act=task-show]').count(), 0);
      const run = () => q.evaluate(() => JSON.parse(localStorage['tieng-trung-phien/hsk2-6/viet'])), was = await run();
      await q.dblclick('[data-act=task-skip]'); const now = await run(); assert.equal(now.i, was.i + 1); assert.equal(now.ans.filter(x => x === 's').length, 1);
      await p.bringToFront(); await p.locator('#go').pressSequentially('a'); const end = await run(); assert.equal(end.i, now.i); assert.deepEqual(end.ans, now.ans); assert.equal(await text(p, '.cnt'), await text(q, '.cnt')); assert.deepEqual(real(p), []);
    },
    'mở rất nhiều bài không làm mất bài đang làm dở': async () => {
      const p = await open(); await p.goto(url + '#thi-hsk1'); for (let i = 0; i < 3; i++) await reply(p); const a = await shown(p);
      await p.evaluate(async () => { const s = TT.createStore(localStorage).runs; for (let i = 0; i < 540; i++) s.save(TT.run.create('thu/' + i, 'c', [{}], {})); });
      await p.reload(); assert.deepEqual(await shown(p), a); assert.ok(await p.evaluate(() => Object.keys(localStorage).filter(k => /phien/.test(k)).length) <= 520); assert.deepEqual(real(p), []);
    },
    'giọng thay thế: bấm ngắt không bị coi là mất tiếng; mạng rất chậm thì không phát chồng hai giọng': async () => {
      const voice = () => { const v = { lang: 'zh-CN', name: 'x' }; let cur; window.spoken = 0; window.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } };
        Object.defineProperty(window, 'speechSynthesis', { value: { getVoices: () => [v], speak(u) { window.spoken++; cur = u; this.t = setTimeout(() => { cur = null; u.onend({}); }, 2500); }, cancel() { clearTimeout(this.t); const u = cur; cur = null; u?.onerror({ error: 'interrupted' }); } } });
        const P = Audio.prototype.play; Audio.prototype.play = function () { this.addEventListener('playing', () => (window.rang = true)); return P.call(this); }; };
      const p = await open({}, async p => { await p.addInitScript(voice); await p.route(/\.mp3/, r => r.abort()); });
      await p.goto(url + '#bai-3/noi'); await p.click('#noi .card .hear'); await p.waitForFunction(() => window.spoken === 1); await p.click('#noi .card .hear'); await p.waitForTimeout(300);
      assert.ok(await p.locator('#loi').isHidden()); assert.ok(await p.locator('[data-act=say-done]').isDisabled()); await p.waitForSelector('[data-act=say-done]:enabled', { timeout: 5000 });
      const q = await open({}, async p => { await p.addInitScript(voice); await p.route(/\.mp3/, async r => { await new Promise(x => setTimeout(x, 16500)); await r.continue().catch(() => {}); }); });
      await q.goto(url + '#bai-1/hoi-thoai'); await q.click('.talk .hear >> nth=0'); await q.waitForFunction(() => window.spoken === 1, null, { timeout: 17000 }); await q.waitForTimeout(3000); assert.equal(await q.evaluate(() => !!window.rang), false);
      assert.deepEqual(real(p), []);
    },
    'nghe cả đoạn mà bấm một từ thì dừng đoạn, từ được đọc trọn; đang tải nét mà sang trang khác thì không bật bảng': async () => {
      const p = await open({}, async p => { await p.route(/strokes-hsk3/, async r => { await new Promise(x => setTimeout(x, 1200)); await r.continue(); }); await p.addInitScript(() => { const P = Audio.prototype.play; window.played = []; Audio.prototype.play = function () { window.last = this; window.played.push(this.src); return P.call(this); }; addEventListener('click', e => { if (e.target.closest('.tok')) window.before = window.played.length; }, true); }); });
      await p.goto(url + '#bai-1/hoi-thoai'); await p.click('[data-act=play-all]'); await p.waitForFunction(() => window.played.length === 1, null, { timeout: 15000 }); await p.waitForTimeout(600); const word = await text(p, '.talk .tok >> nth=0'); await p.click('.talk .tok >> nth=0'); await p.waitForTimeout(1500);
      // Bản đóng gói phát từ gói, tên file không còn, nên so với đúng đoạn của từ đó trong gói.
      const l = await p.evaluate(() => window.played), want = await p.evaluate(async zh => (TT.PACK ? await TT.PACK.url(TT.audio.file({ word: zh })) : new URL(TT.audio.file({ word: zh }), location).href), word.match(/\p{Script=Han}+/u)[0]); const before = await p.evaluate(() => window.before); assert.ok(before >= 1); assert.deepEqual(l.slice(before), [want]); // từ lúc bấm chỉ phát đúng từ đó, không còn câu nào của đoạn (máy chậm thì trước lúc bấm có thể đã sang câu hai)
      // Bấm đúng quãng nghỉ giữa hai câu: câu sau không được chen vào cắt ngang từ.
      await p.goto(url + '#bai-1'); await p.goto(url + '#bai-1/hoi-thoai'); await p.evaluate(() => { window.played = []; window.before = null; const t = setInterval(() => { const a = window.played.length === 1 && window.last; if (a && a.ended) { clearInterval(t); document.querySelector('.talk .tok').click(); } }, 10); });
      await p.click('[data-act=play-all]'); await p.waitForFunction(() => window.before !== null, null, { timeout: 15000 }); await p.waitForTimeout(1500); assert.deepEqual(await p.evaluate(() => [window.before, window.played.length]), [1, 2]);
      await p.goto(url + '#hsk3-20'); await p.click('.pad >> nth=0'); await p.evaluate(() => { location.hash = 'trang-chu'; }); await p.waitForTimeout(1800); assert.equal(await p.locator('#net-chu[open]').count(), 0); assert.deepEqual(real(p), []);
    },
    'xếp cấp: câu nghe bỏ qua không kéo bài bắt đầu xuống; học hết mà còn câu nghe thì trang chủ dẫn tới': async () => {
      const p = await open(); await p.evaluate(() => { const d = Object.fromEntries([...TT.INTRO, ...TT.LESSONS].map(l => [l.id, '2026-12-01'])); delete d['bai-5']; localStorage['tieng-trung-v1'] = JSON.stringify({ cards: {}, done: d, tests: { 'bai-5': { total: 10, right: 7, wrong: 0, skip: 3, passed: false, day: '2026-12-01' } } }); });
      await p.reload(); assert.match(await text(p, '.hero'), /Gia đình/); await p.click('.hero .btn.gold'); assert.match(p.url(), /#bai-5\/kiem-tra/);
      const q = await open(); await q.goto(url + '#xep-cap'); for (let i = 0; i < 8; i++) await reply(q); // vững HSK 1
      while (await q.locator('[data-act=pick]').count()) { if (await q.locator('.face .huge').count()) await q.click('[data-act=skip-q]'); else { await q.click('[data-act=unsure]'); await q.click('[data-act=next]'); } }
      const [from, sai, bo] = await q.evaluate(() => { const r = JSON.parse(localStorage['tieng-trung-phien/xep-cap']), S = JSON.parse(localStorage['tieng-trung-v1']), at = w => TT.LESSONS.findIndex(l => l.words.some(x => x.zh === w)), of = f => r.list.map((x, k) => [x, r.ans[k]]).filter(([x, a]) => x.stage === 'hsk2' && f(a)).map(([x]) => at(x.word)); return [TT.LESSONS.findIndex(l => l.id === S.from), of(a => a?.ok === false), of(a => a === 's')]; });
      assert.ok(bo.length > 0 && sai.length > 0); assert.equal(from, Math.min(...sai)); assert.deepEqual(real(q), []);
      assert.deepEqual(real(p), []);
    },
    'hash lạ về trang chủ': async () => { const p = await open(); await p.goto(url + '#bai-99'); assert.ok(await p.locator('.hero').isVisible()); },
  };
  /* ---------- Giai đoạn 2 ---------- */
  const more = p => p.evaluate(() => JSON.parse(localStorage['tieng-trung-v2'] || '{}'));
  const run = (p, key) => p.evaluate(k => JSON.parse(localStorage['tieng-trung-phien/' + k]), key);
  const today = p => p.evaluate(() => TT.today());
  // Ghi sẵn dữ liệu trước khi trang mở, chỉ ở lần mở đầu tiên.
  const put = (main, extra) => p => p.addInitScript(([a, b]) => { if (localStorage['tieng-trung-v1']) return; localStorage['tieng-trung-v1'] = JSON.stringify(a); if (b) localStorage['tieng-trung-v2'] = JSON.stringify(b); }, [main, extra]);
  // Học ba tuần thật qua chính các hàm ghi nhật ký của trang, để có dữ liệu đúng khuôn cho các màn thống kê, lỗi sai.
  const learnt = p => p.evaluate(() => {
    const st = TT.blank(), day = TT.today(), all = [...TT.INTRO, ...TT.LESSONS]; let r = 11; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647, W = TT.LESSONS.flatMap(l => l.words);
    for (let i = 40; i >= 0; i--) {
      const d = TT.addDays(day, -i), l = TT.LESSONS[Math.min(12, Math.floor((40 - i) / 3))]; if (rnd() < 0.2 && i > 2) continue; TT.begin(st, l.id, l.id, d);
      for (const q of TT.makeTest(l, W, { rand: rnd })) { const ok = rnd() < 0.7; TT.answer(st, { q, ok, p: q.options.findIndex(o => !!o.ok === ok), day: d, lesson: l.id, srs: 'co' }); }
      for (const q of TT.makeWriting(l, rnd).slice(0, 3)) TT.answer(st, { q, ok: rnd() < 0.6, typed: 'wo', day: d, lesson: l.id, skill: 'viet' });
      for (const q of TT.makeDictation(l, 'thanh', { rand: rnd, count: 2 })) TT.answer(st, { q, ok: rnd() < 0.5, typed: 'sai', day: d, lesson: l.id });
      TT.practiced(st, { id: 'noi' + i, lesson: l.id, skill: 'noi', type: 'noi', question: 'noi/' + l.id, day: d }); TT.addTime(st, d, 400 + Math.floor(rnd() * 1800));
      if (i % 3 === 0 && i > 6) { st.done[l.id] = d; TT.result(st, l.id, { right: 9, wrong: 1, skip: 0, total: 10, passed: true }, 'r' + i, d); }
    }
    for (const l of all.slice(0, 4)) st.done[l.id] = TT.addDays(day, -41);
    st.fav = ['水']; st.mine = ['水', '你']; st.notes = { 水: 'ba nét <b>nước</b>' }; const s = TT.createStore(localStorage); s.update(x => Object.assign(x, st));
  }).then(() => p.reload());
  const file = (p, text, name = 'sao-luu.json') => p.setInputFiles('#chon-file', { name, mimeType: 'application/json', buffer: Buffer.from(text) });
  Object.assign(tests, {
    'người mới: không có số liệu giả ở bất kỳ màn nào': async () => {
      const p = await open(); assert.equal(await p.locator('.tally, .today').count(), 0);
      await p.goto(url + '#thong-ke'); const t = await text(p, 'main'); assert.match(t, /Chưa có ngày học nào/); assert.match(t, /0\/99 bài/); assert.match(t, /Chưa đủ dữ liệu đánh giá/); assert.equal(await p.locator('.chart').count(), 0);
      await p.goto(url + '#loi-sai'); assert.match(await text(p, 'main'), /Chưa có lỗi nào/); await p.click('main a.btn'); await p.waitForURL(/#lam-quen-1$/); assert.deepEqual(real(p), []);
    },
    'tiến độ theo cấp: học xong 1 bài HSK 1 rồi học HSK 3 thì mọi màn cùng một số': async () => {
      const p = await open({}, put({ cards: {}, done: { 'bai-1': '2026-12-01' }, tests: { 'bai-1': { right: 9, wrong: 1, skip: 0, total: 10, day: '2026-12-01', passed: true } }, last: 'bai-1' }));
      await p.goto(url + '#hsk3-5'); await p.click('text=Tiếp tục: hội thoại'); await p.goto(url + '#trang-chu');
      const nums = q => p.evaluate(q => [...document.querySelectorAll(q + ' .tally dd')].map(x => x.textContent), q), want = ['1/99 bài', '0/4', '1/22', '0/24', '0/49'];
      assert.match(await text(p, '.say'), /Đang học: HSK 3, bài 5: Xin nghỉ ốm/); assert.doesNotMatch(await text(p, '.say'), /đã xong 1 bài/); assert.deepEqual(await nums('.say'), want);
      assert.match(await p.locator('#cap .signs').innerText(), /Xong 1 trên 22 bài[\s\S]*Xong 0 trên 24 bài[\s\S]*Xong 0 trên 49 bài/);
      await p.goto(url + '#thong-ke'); assert.deepEqual(await nums('main'), want); const at = await text(p, 'main'); assert.match(at, /Đã đạt bài kiểm tra: 1 bài/); assert.match(await text(p, '.standing'), /Bài đang học dở\s*HSK 3, bài 5: Xin nghỉ ốm/);
      await p.goto(url + '#hsk3-5'); assert.match(await text(p, '#tinh-trang'), /Đang học\. HSK 3 đã xong 0 trên 49 bài/); await p.goto(url + '#bai-1'); assert.match(await text(p, '#tinh-trang'), /HSK 1 đã xong 1 trên 22 bài/); assert.deepEqual(real(p), []);
    },
    'chỉ mở xem các phần thì là Đã xem, làm một việc thật mới là Đang học': async () => {
      const p = await open(); for (const h of ['bai-3', 'bai-3/hoi-thoai', 'bai-3/ngu-phap', 'bai-3/nghe', 'bai-3/viet', 'bai-3/kiem-tra', 'lam-quen-2']) { await p.goto(url + '#' + h); await p.waitForTimeout(60); }
      await p.goto(url + '#bai-3'); assert.match(await text(p, '#tinh-trang'), /^Đã xem/); assert.equal((await state(p)).place || '', ''); assert.deepEqual((await more(p)).days || {}, {});
      await p.goto(url + '#trang-chu'); assert.equal(await p.locator('.tally').count(), 0); await p.goto(url + '#bai-3/kiem-tra'); await reply(p); await p.goto(url + '#bai-3'); assert.match(await text(p, '#tinh-trang'), /^Đang học/); await p.goto(url + '#trang-chu'); assert.match(await text(p, '.say'), /Đang học: HSK 1, bài 3/); assert.deepEqual(real(p), []);
    },
    'điểm 0, 30, 80, 100 phần trăm; làm lại kém hơn vẫn giữ kết quả tốt nhất': async () => {
      const p = await open(), once = async wrong => { await p.goto(url + '#trang-chu'); await p.goto(url + '#bai-4/kiem-tra'); if (await p.locator('[data-act=restart]').count()) await p.click('[data-act=restart]'); await answerAll(p, wrong); const s = await state(p), m = await more(p); return [s.tests['bai-4'].right, m.late['bai-4'].right, !!s.done['bai-4'], m.hist.length]; };
      assert.deepEqual(await once(10), [0, 0, false, 1]); assert.match(await text(p, '.result'), /Chưa đạt/i); await p.goto(url + '#bai-4'); assert.match(await text(p, '#tinh-trang'), /Chưa đạt kiểm tra/);
      assert.deepEqual(await once(7), [3, 3, false, 2]); assert.deepEqual(await once(2), [8, 8, true, 3]); assert.deepEqual(await once(0), [10, 10, true, 4]);
      assert.deepEqual(await once(6), [10, 4, true, 5]); assert.match(await text(p, '.result'), /tốt nhất của bạn vẫn là đúng 10 trên 10/); await p.goto(url + '#bai-4'); assert.match(await text(p, '#tinh-trang'), /gần nhất đúng 4 trên 10, tốt nhất 10 trên 10/); assert.deepEqual(real(p), []);
    },
    'dữ liệu bản cũ: mở lên còn đủ, có bản gốc giữ lại, không tự thêm thống kê': async () => {
      const old = { cards: { 你: { level: 3, due: '2026-01-02' }, 好: { level: 1, due: '2026-01-01', miss: 5 } }, done: { 'bai-1': '2025-12-30', 'lam-quen-1': '2025-12-29' }, skills: { 'bai-2': ['nghe'] }, seen: { 'bai-2': ['tu'] }, tests: {}, speak: {}, last: 'bai-1', start: 'hsk1', pinyin: false };
      const p = await open({}, put(old)); await p.click('text=Ôn 2 từ hôm nay'); await p.goto(url + '#bai-2'); const s = await state(p); for (const k of ['cards', 'done', 'skills', 'pinyin', 'start']) assert.deepEqual(s[k], old[k], k);
      assert.deepEqual(await p.evaluate(() => JSON.parse(localStorage['tieng-trung-v1-goc'])), old); assert.deepEqual((await more(p)).days || {}, {}); assert.match(await text(p, '#tinh-trang'), /^Đang học/); assert.deepEqual(real(p), []);
    },
    'sao lưu: tải về, xóa, khôi phục, gộp nhiều lần không nhân đôi, hoàn tác được': async () => {
      const p = await open({ acceptDownloads: true }); await learnt(p); await p.goto(url + '#cai-dat'); const all = async () => { const { set, plan, ...m } = await more(p); return [await state(p), m]; }, was = await all();
      const [d] = await Promise.all([p.waitForEvent('download'), p.click('[data-act=save-file]')]), body = fs.readFileSync(await d.path(), 'utf8'), pack = JSON.parse(body); assert.match(d.suggestedFilename(), /^tieng-trung-\d{4}-\d\d-\d\d\.json$/); assert.ok(pack.version === 3 && !Number.isNaN(Date.parse(pack.savedAt)));
      await p.click('[data-act=ask-reset]'); await p.click('[data-act=reset]'); assert.deepEqual((await state(p)).done || {}, {}); await p.goto(url + '#trang-chu'); await p.goto(url + '#cai-dat');
      await file(p, body); await p.waitForSelector('.peek'); assert.deepEqual((await state(p)).done || {}, {}, 'xem trước chưa được đổi dữ liệu'); assert.match(await text(p, '.peek'), /bài đã xong/); await p.click('[data-act=load-file]'); await p.waitForSelector('.peek', { state: 'detached' }); assert.deepEqual(await all(), was);
      for (let i = 0; i < 2; i++) { await file(p, body); await p.click('[data-how=gop]'); await p.waitForSelector('.peek', { state: 'detached' }); assert.deepEqual(await all(), was, 'gộp lần ' + (i + 1)); }
      const less = JSON.parse(body); await file(p, JSON.stringify(less)); await p.click('[data-how=thay]'); await p.waitForSelector('.peek', { state: 'detached' }); await p.click('[data-act=undo-file]'); await p.waitForSelector('[data-act=undo-file]', { state: 'detached' }); assert.deepEqual(await all(), was); assert.deepEqual(real(p), []);
    },
    'khôi phục: file hỏng, file lạ, file cài mã đều không đụng tới dữ liệu và không chạy mã': async () => {
      const p = await open(); await learnt(p); await p.goto(url + '#cai-dat'); const was = await state(p);
      for (const bad of ['', '{', '[]', '{"a":1}', 'null', '<script>window.hack=1</script>', '{"cards":5,"done":[]}']) { await file(p, bad); await p.waitForSelector('#xem-truoc .bad'); assert.equal(await p.locator('[data-act=load-file]').count(), 0, bad); assert.deepEqual(await state(p), was); }
      const evil = await p.evaluate(() => { const y = JSON.parse(JSON.stringify(TT.createStore(localStorage).pack())), h = '<img src=x onerror="window.hack=1">', s = y.state; for (const k in s.wrong) { s.wrong[k].mine = h; s.wrong[k].right = h; s.wrong[k].q.vi = h; s.wrong[k].q.zh = h; } for (const k in s.notes) s.notes[k] = h; for (const k in s.tests) s.tests[k].day = h; s.place = h; s.last = h; s.fav = [h]; s.mine = [h]; s.begun[h] = '2026-01-01'; s.plan = { day: TT.today(), min: 15, items: [{ k: 'np', t: h, at: h, name: h, n: 1, min: 15 }] }; return JSON.stringify(y); });
      await file(p, evil); await p.waitForSelector('#xem-truoc > *'); await p.click('[data-how=thay]'); await p.waitForSelector('.peek', { state: 'detached' }); assert.equal(await p.evaluate(() => TT.createStore(localStorage).state.notes['水']), '<img src=x onerror="window.hack=1">', 'ghi chú là chữ của người học, giữ nguyên');
      for (const h of ['loi-sai', 'loi-sai/luyen', 'tu-vung/' + encodeURIComponent('水'), 'thong-ke', 'trang-chu']) { await p.goto(url + '#' + h); await p.waitForTimeout(80); assert.equal(await p.locator('img').count(), 0, h); } assert.equal(await p.evaluate(() => window.hack), undefined); assert.deepEqual(real(p), []);
    },
    'bộ nhớ đầy: có báo, vẫn học tiếp, dữ liệu cũ còn nguyên': async () => {
      const p = await open({}, async p => { await put({ cards: { 你: { level: 2, due: '2020-01-01' } }, done: { 'bai-1': '2020-01-01' } })(p); await p.addInitScript(() => { const f = Storage.prototype.setItem; window.full = false; Storage.prototype.setItem = function (k, v) { if (window.full) throw new DOMException('đầy', 'QuotaExceededError'); return f.call(this, k, v); }; }); });
      await p.goto(url + '#bai-2/kiem-tra'); await p.evaluate(() => { window.full = true; }); await answerAll(p); assert.match(await text(p, '.result'), /Đạt/); assert.ok(await p.locator('#bao-day').isVisible()); assert.deepEqual((await state(p)).done, { 'bai-1': '2020-01-01' });
      await p.evaluate(() => { window.full = false; }); await p.goto(url + '#bai-2/ngu-phap'); await p.locator('[data-act=pick]').first().click(); assert.ok(await p.locator('#bao-day').isHidden()); assert.ok((await state(p)).done['bai-2'], 'hết đầy thì phần học lúc đầy cũng được lưu'); assert.deepEqual(real(p), []);
    },
    'mất mạng giữa chừng: trang đã mở vẫn học, chấm và lưu được': async () => {
      const p = await open(); await p.goto(url + '#bai-1/kiem-tra'); await reply(p); await p.context().setOffline(true); while (await p.locator('[data-act=pick]').count()) await reply(p); assert.match(await text(p, '.result'), /Đạt/);
      for (const h of ['tu-vung', 'thong-ke', 'loi-sai', 'cai-dat', 'bai-5/chep']) { await p.goto(url + '#' + h); assert.ok((await text(p, 'main h1')).length > 2); } assert.ok((await state(p)).done['bai-1']); assert.deepEqual(p.errs.filter(e => !/ERR_INTERNET_DISCONNECTED|ERR_FAILED|Failed to load/.test(e)), []);
    },
    'nghe chép: gõ pinyin thiếu thanh, sai thanh, đúng; gợi ý; xem đáp án; tải lại vẫn đúng chỗ': async () => {
      const p = await open(); await p.goto(url + '#bai-2/chep'); await p.selectOption('#chep-dang', 'py'); const q = async () => { const r = await run(p, 'bai-2/chep/py'); return r.list[r.todo[r.i]]; };
      let t = await q(); const num = (py, f = x => x) => p.evaluate(([py, k]) => TT.readPinyin(py).map(x => x.s.replace(/v/g, 'ü') + (k === 'bare' ? '' : k === 'off' ? ((x.t || 5) % 4) + 1 : x.t || 5)).join(' '), [py, f]);
      await p.fill('#go-chep', await num(t.py, 'bare')); await p.press('#go-chep', 'Enter'); assert.match(await text(p, '.fb'), /còn thiếu thanh/); assert.ok(await p.locator('.cells .chua-thanh').count());
      await p.fill('#go-chep', await num(t.py, 'off')); await p.click('[data-act=chep-check]'); assert.ok(await p.locator('.cells .sai-thanh').count());
      await p.reload(); assert.ok(await p.locator('.cells .sai-thanh').count(), 'tải lại mất phần chấm'); await p.fill('#go-chep', t.py); await p.click('[data-act=chep-check]'); assert.match(await text(p, '.ans'), /Đúng rồi, sau khi sửa/); assert.equal(Object.keys((await more(p)).wrong).length, 1); await p.click('[data-act=chep-next]');
      t = await q(); await p.click('[data-act=chep-hint]'); assert.match(await text(p, '.hints'), /Nghĩa/); await p.fill('#go-chep', await num(t.py, '')); await p.click('[data-act=chep-check]'); assert.match(await text(p, '.ans'), /^Đúng, nhờ gợi ý\./); await p.click('[data-act=chep-next]');
      await p.fill('#go-chep', 'xyz'); await p.click('[data-act=chep-check]'); assert.match(await text(p, '.fb'), /không đọc được pinyin/); await p.click('[data-act=chep-show]'); assert.match(await text(p, '.ans'), /Đáp án/); await p.click('[data-act=chep-next]');
      while (await p.locator('[data-act=chep-skip]').count()) await p.click('[data-act=chep-skip]'); const b = await board(p); assert.deepEqual([b['Trả lời đúng'], b['Trả lời sai'], b['Bỏ qua']], ['1', '2', '3']); assert.deepEqual(real(p), []);
    },
    'nghe chép: gõ chữ Hán thiếu, thừa, sai; chọn thanh; điền từ; xếp câu': async () => {
      const p = await open(); await p.goto(url + '#bai-5/chep'); const q = async () => { const r = await run(p, 'bai-5/chep/' + await p.inputValue('#chep-dang')); return r.list[r.todo[r.i]]; }, bare = x => x.replace(/[^\u4e00-\u9fff]/g, '');
      await p.selectOption('#chep-dang', 'han'); let t; while (bare((t = await q()).zh).length < 2) await p.click('[data-act=chep-skip]'); const h = bare(t.zh);
      await p.fill('#go-chep', h.slice(1)); await p.click('[data-act=chep-check]'); assert.equal(await p.locator('.cells .thieu').count(), 1); await p.fill('#go-chep', h + '龙'); await p.click('[data-act=chep-check]'); assert.equal(await p.locator('.cells .thua').count(), 1); await p.fill('#go-chep', '龙' + h.slice(1)); await p.click('[data-act=chep-check]'); assert.equal(await p.locator('.cells .sai').count(), 1); assert.equal(await p.locator('.cells .dung').count(), h.length - 1); await p.fill('#go-chep', h); await p.press('#go-chep', 'Enter'); assert.match(await text(p, '.ans'), /Đúng rồi/);
      await p.selectOption('#chep-dang', 'thanh'); t = await q(); const ts = await p.evaluate(py => TT.readPinyin(py).map(x => x.t || 5), t.py); assert.ok(await p.locator('[data-act=chep-check]').isDisabled()); for (const [i, v] of ts.entries()) await p.click(`[data-act=chep-pick][data-i="${i}"][data-v="${v}"]`); await p.click('[data-act=chep-check]'); assert.match(await text(p, '.ans'), /^Đúng rồi\./);
      await p.selectOption('#chep-dang', 'fill'); t = await q(); const ok = t.options.findIndex(o => o.ok); await p.click(`[data-act=chep-pick][data-v="${(ok + 1) % 4}"]`); await p.click('[data-act=chep-check]'); assert.match(await text(p, '.fb'), /Chưa đúng/); await p.click(`[data-act=chep-pick][data-v="${ok}"]`); await p.click('[data-act=chep-check]'); assert.match(await text(p, '.ans'), /sau khi sửa/);
      await p.selectOption('#chep-dang', 'xep'); t = await q(); const left = [...t.tiles]; for (const w of t.zh.split(' ').map(bare)) { const i = left.indexOf(w); left[i] = null; await p.click(`[data-act=chep-tile][data-i="${i}"]`); } await p.click('[data-act=chep-check]'); assert.match(await text(p, '.ans'), /^Đúng rồi\./);
      await p.click('[data-act=rate][data-v="0.75"]'); assert.equal(await p.evaluate(() => TT.audio.rate), 0.75); await p.click('[data-act=chep-loop]'); assert.equal(await p.getAttribute('[data-act=chep-loop]', 'aria-pressed'), 'true'); await p.goto(url + '#bai-1'); assert.equal(await p.evaluate(() => TT.audio.rate), 1); assert.deepEqual(real(p), []);
    },
    'từ vựng: tìm đủ kiểu, lọc, yêu thích, ghi chú, danh sách luyện riêng': async () => {
      const p = await open(); await p.goto(url + '#tu-vung'); assert.match(await text(p, '.count'), /^1\.095 từ/); const find = async q => { await p.fill('#tv-tim', q); await p.waitForTimeout(200); return p.locator('.dict b').allInnerTexts(); };
      for (const q of ['水', 'shuǐ', 'shui3', 'shui', 'nước', 'nuoc', 'thủy', 'thuy']) assert.ok((await find(q)).includes('水'), q); assert.deepEqual(await find('zzzz'), []); assert.match(await text(p, '.count'), /Không có từ nào khớp/);
      await find(''); if (!(await p.locator('#tv-cap').isVisible())) await p.click('.fold summary'); await p.selectOption('#tv-hsk', '1'); assert.match(await text(p, '.count'), /150 từ/); await p.selectOption('#tv-hsk', '');
      const n3 = await p.evaluate(() => Object.keys(TT.INFO).filter(zh => TT.newLevels(zh).includes(1)).length); await p.selectOption('#tv-hsk3', '1'); assert.match(await text(p, '.count'), new RegExp(`^${n3} từ`)); await p.goto(url + '#tu-vung/' + encodeURIComponent('晚上')); assert.match((await text(p, '.wordpage .board')).replace(/\s+/g, ' '), /HSK mới \(3\.0\) HSK 1 HSK cũ \(2\.0\) HSK 2/); await p.goto(url + '#tu-vung'); await p.selectOption('#tv-hsk3', '');
      // Từ thuộc hai cấp phải có mặt khi lọc ở cả hai cấp, và trang riêng nói rõ từng nghĩa.
      for (const [zh, has, not] of [['站', ['2', '3'], ['1', '0']], ['长', ['2', '3'], ['1']], ['给', ['1', '2'], ['3']], ['只', ['1', '3'], ['2']]]) { await p.fill('#tv-tim', zh); await p.waitForTimeout(200); for (const v of [...has, ...not]) { await p.selectOption('#tv-hsk3', v); assert.equal((await p.locator('.dict b').allInnerTexts()).includes(zh), has.includes(v), `${zh}, HSK ${v}`); } await p.selectOption('#tv-hsk3', ''); } await p.fill('#tv-tim', '');
      await p.goto(url + '#tu-vung/' + encodeURIComponent('站')); assert.match((await text(p, '.wordpage .board')).replace(/\s+/g, ' '), /HSK mới \(3\.0\) HSK 2, HSK 3/); const sense = (await p.locator('.senses li').allInnerTexts()).map(x => x.replace(/\s+/g, ' ')); assert.equal(sense.length, 2); assert.match(sense[0], /zhàn trạm, ga.*HSK 2\. Thẻ từ này dạy/); assert.match(sense[1], /zhàn đứng.*HSK 3\. Giảng thêm ở HSK 3, bài 40/);
      await p.goto(url + '#tu-vung/' + encodeURIComponent('只')); assert.match((await p.locator('.senses li').first().innerText()).replace(/\s+/g, ' '), /zhī.*HSK 1\. Giảng thêm ở HSK 1, bài 15/);
      await p.goto(url + '#trang-chu'); const n3all = await p.evaluate(() => Object.values(TT.HSK3).map(([a, b]) => `${a.toLocaleString('vi-VN')} trên ${b.toLocaleString('vi-VN')} từ`)); for (const v of ['hsk1', 'hsk2', 'hsk3', 'lam-quen']) { await p.click(`[data-act=level][data-v=${v}]`); const note = await text(p, '#hsk-moi'); assert.match(note, /bản cũ \(HSK 2\.0\)[\s\S]*chỉ tính từ vựng/); for (const x of n3all) assert.ok(note.includes(x), `${v}: ${x}`); } await p.goto(url + '#tu-vung'); if (!(await p.locator('#tv-cap').isVisible())) await p.click('.fold summary');
      await p.selectOption('#tv-cap', 'hsk1'); await p.selectOption('#tv-bai', 'bai-7'); assert.ok((await p.locator('.dict b').allInnerTexts()).includes('水'));
      await p.click('.dict a:has-text("水")'); await p.click('[data-act=fav]'); await p.click('[data-act=mine]'); await p.fill('#ghi-chu', '<b>ba nét</b> "nước"'); await p.waitForTimeout(700); await p.reload(); assert.equal(await p.inputValue('#ghi-chu'), '<b>ba nét</b> "nước"'); assert.equal(await p.getAttribute('[data-act=fav]', 'aria-pressed'), 'true'); assert.ok(await p.locator('.exs .sent').count() >= 3);
      await p.goto(url + '#on-tap/rieng'); await reply(p); assert.match(await text(p, '.result'), /Luyện lượt nữa/); assert.equal((await state(p)).cards['水'].level, 2); await p.goto(url + '#tu-vung/abc'); assert.ok(await p.locator('main h1').isVisible()); assert.deepEqual(real(p), []);
    },
    'lỗi sai: tự lưu, làm đúng ba lần thì chuyển sang đã khắc phục, vẫn giữ lịch sử': async () => {
      const p = await open(); await p.goto(url + '#bai-6/kiem-tra'); await answerAll(p, 2); await p.goto(url + '#loi-sai'); assert.equal(await p.locator('.wrongs > li').count(), 2); assert.match(await text(p, '.wrongs li'), /Bạn trả lời[\s\S]*Đáp án[\s\S]*HSK 1, bài 6[\s\S]*Sai 1 lần/);
      for (let i = 0; i < 3; i++) { await p.goto(url + '#loi-sai'); await p.click('main a.btn'); if (await p.locator('[data-act=restart]').count()) await p.click('[data-act=restart]'); await answerAll(p); }
      await p.goto(url + '#loi-sai'); assert.match(await text(p, 'main h1 + p'), /0 câu chưa khắc phục, 2 câu đã khắc phục/); await p.click('[data-act=ls-loai][data-v=true]'); assert.equal(await p.locator('.wrongs > li').count(), 2); assert.match(await text(p, '.wrongs li'), /Khắc phục ngày/); assert.deepEqual(real(p), []);
    },
    'lỗi sai: lọc theo cấp, bài, kỹ năng, sai nhiều; luyện cả câu gõ và câu chọn': async () => {
      const p = await open({ viewport: DESK }); await learnt(p); await p.goto(url + '#loi-sai'); const n = async () => +(await text(p, '.bar .switch')).match(/\d+/)[0]; assert.ok(await n() > 5); await p.selectOption('#ls-xep', 'nhieu'); const times = (await p.locator('.wrongs .meta').allInnerTexts()).map(x => +x.match(/Sai (\d+) lần/)[1]); assert.deepEqual(times, [...times].sort((a, b) => b - a));
      await p.selectOption('#ls-kn', 'viet'); assert.ok((await p.locator('.wrongs .meta').allInnerTexts()).every(x => /\. Viết\. /.test(x))); await p.goto(url + '#loi-sai/luyen'); await p.waitForSelector('[data-act=chep-check], [data-act=chep-tile]'); await p.click('[data-act=chep-skip]');
      await p.goto(url + '#loi-sai'); await p.selectOption('#ls-kn', 'doc'); await p.selectOption('#ls-cap', 'hsk2'); if (await p.locator('.wrongs li').count()) assert.ok((await p.locator('.wrongs .meta').allInnerTexts()).every(x => /HSK 2/.test(x))); await p.selectOption('#ls-cap', ''); await p.goto(url + '#loi-sai/luyen'); await reply(p); assert.deepEqual(real(p), []);
    },
    'hôm nay học gì: chọn thời gian, bỏ mục, làm xong thì có dấu, sang ngày mới thì kế hoạch mới': async () => {
      const p = await open({ timezoneId: 'Asia/Ho_Chi_Minh' }, async p => { await p.clock.install({ time: new Date('2026-12-24T09:00:00+07:00') }); await put({ cards: Object.fromEntries(['你', '好', '我', '很', '也'].map(x => [x, { level: 1, due: '2026-12-24' }])), done: { 'bai-1': '2026-12-20' } })(p); });
      const sum = async () => (await p.locator('.plan li:not(.off) .mins').allInnerTexts()).reduce((n, x) => n + parseInt(x, 10), 0); for (const m of [5, 10, 15, 30, 60]) { await p.click(`[data-act=plan-min][data-m="${m}"]`); assert.equal(await sum(), m, m + ' phút'); }
      await p.click('[data-act=plan-min][data-m="15"]'); assert.match(await text(p, '.plan li'), /Ôn từ cũ[\s\S]*5 từ/i); await p.click('[data-act=plan-off] >> nth=1'); assert.equal(await p.locator('.plan .off').count(), 1); await p.reload(); assert.equal(await p.locator('.plan .off').count(), 1);
      await p.click('.plan li:first-child a'); await p.waitForURL(/#on-tap/); await answerAll(p); await p.goto(url + '#trang-chu'); assert.match(await text(p, '.plan li'), /Đã xong/); await p.clock.setSystemTime(new Date('2026-12-25T09:00:00+07:00')); await p.reload(); assert.equal(await p.locator('.plan .done, .plan .off').count(), 0); assert.deepEqual(real(p), []);
    },
    'thống kê: số khớp dữ liệu, biểu đồ xem được bằng chuột và phím, đổi 7 và 30 ngày': async () => {
      const p = await open({ viewport: DESK }); await learnt(p); await p.goto(url + '#thong-ke'); const want = await p.evaluate(() => { const s = TT.createStore(localStorage).state, x = TT.stats(s, TT.today()); return [String(x.days), x.now + ' ngày', x.best + ' ngày']; }), b = await board(p); assert.deepEqual([b['Ngày đã học'], b['Chuỗi ngày hiện tại'], b['Chuỗi dài nhất']], want);
      assert.equal(await p.locator('#bd-gio .hit').count(), 7); await p.click('[data-act=stat-span][data-n="30"]'); assert.equal(await p.locator('#bd-gio .hit').count(), 30); await p.focus('#bd-gio .plot'); await p.keyboard.press('End'); const last = await text(p, '#bd-gio .read-out'); assert.match(last, /^\d+\/\d+\/\d+: /); await p.keyboard.press('ArrowLeft'); assert.notEqual(await text(p, '#bd-gio .read-out'), last); await p.hover('#bd-lich .hit >> nth=0'); assert.match(await text(p, '#bd-lich .read-out'), /không học|phút/);
      await p.click('.wide summary'); assert.equal(await p.locator('tbody tr').count(), 30 + 4); assert.match(await text(p, '.fourk'), /Trang không chấm phát âm/); assert.deepEqual(real(p), []);
    },
    'thời gian học: chỉ cộng khi có thao tác, để trang mở không thì không cộng': async () => {
      const p = await open({}, p => p.clock.install({ time: new Date('2026-12-24T09:00:00Z') })); await p.goto(url + '#bai-1/kiem-tra'); await reply(p); await p.waitForTimeout(300); await p.evaluate(() => { TT.audio.stop(); }); await p.waitForFunction(() => !document.querySelector('.on-air')); await p.clock.runFor(180000); const s = await today(p), a = (await more(p)).days[s].s; assert.ok(a >= 30 && a <= 80, 'đã cộng ' + a); await p.clock.runFor(600000); assert.equal((await more(p)).days[s].s, a);
      await p.goto(url + '#thong-ke'); await p.mouse.click(5, 300); await p.clock.runFor(60000); assert.ok((await more(p)).days[s].s <= a + 30); assert.deepEqual(real(p), []);
    },
    'thẻ Của tôi mở, đóng bằng bàn phím; thanh dưới nằm trong tầm ngón cái trên điện thoại': async () => {
      const p = await open(); const nav = await p.locator('.top nav').boundingBox(); assert.ok(nav.y + nav.height >= PHONE.height - 1); await p.focus('.me summary'); await p.keyboard.press('Enter'); assert.ok(await p.locator('.me a').first().isVisible()); await p.keyboard.press('Escape'); assert.ok(await p.locator('.me a').first().isHidden()); assert.ok(await p.locator('.me summary').evaluate(e => e === document.activeElement));
      await p.click('.me summary'); await p.click('.me a >> nth=1'); await p.waitForURL(/#loi-sai$/); await p.locator('.me a').first().waitFor({ state: 'hidden' }); assert.deepEqual(real(p), []);
    },
    'hai tab: ghi chú, lỗi sai và kế hoạch ở tab này không xóa phần của tab kia': async () => {
      const a = await open(), b2 = await a.context().newPage(); await b2.goto(url + '#tu-vung/' + encodeURIComponent('水')); await a.goto(url + '#bai-1/kiem-tra'); await reply(a, false); await b2.fill('#ghi-chu', 'nước'); await b2.waitForTimeout(700); await reply(a, false); const m = await more(a); assert.equal(m.notes['水'], 'nước'); assert.equal(Object.keys(m.wrong).length, 2); assert.deepEqual(real(a), []);
    },
  });
  // Dò mọi màn hình ở một cỡ: không tràn ngang, không chữ nào bị cắt, nút đủ lớn, thanh trên cùng không che tiêu đề.
  const sweep = async (vp, scheme, ids) => {
    const p = await open({ viewport: vp, colorScheme: scheme }), touch = vp.width < 1024;
    const check = async at => {
      const r = await p.evaluate(() => {
        const box = e => e.getBoundingClientRect(), seen = e => box(e).width && box(e).height, tag = e => e.outerHTML.slice(0, 70), big = [...document.querySelectorAll('button:not(.tok), .btn, nav a')].filter(seen);
        const near = big.filter((a, i) => big.slice(i + 1, i + 4).some(b => { const x = box(a), y = box(b); return !a.contains(b) && Math.min(x.right, y.right) - Math.max(x.left, y.left) > 1 && Math.min(x.bottom, y.bottom) - Math.max(x.top, y.top) > 1 && !a.closest('.top,.steps') && !b.closest('.top,.steps'); }));
        const h = document.querySelector('main h1, main h2'), top = document.querySelector('.top');
        return { over: document.documentElement.scrollWidth - innerWidth, out: [...document.querySelectorAll('main button, main a, main p, main span, main dd, main dt, footer *')].filter(e => seen(e) && (box(e).right > innerWidth + 1 || box(e).left < -1)).map(tag),
          cut: [...document.querySelectorAll('main button, .btn, .top a, .head > *, .mean, .card *, .words *, .gram *, h1, h2, h3, dt, dd')].filter(e => seen(e) && e.scrollWidth > e.clientWidth + 1 && !/^(inline|ruby)/.test(getComputedStyle(e).display) && !e.closest('svg')).map(tag),
          small: big.filter(e => box(e).height < 44 || box(e).width < 44).map(tag), near: near.map(tag), hid: scrollY === 0 && h && seen(h) && box(h).top < box(top).bottom - 1 };
      });
      assert.ok(r.over <= 0 && !r.out.length, `${at}: tràn ${r.over} / ${r.out}`); assert.deepEqual([r.cut, r.small, r.near, r.hid], [[], [], [], false], at);
    };
    for (const id of ['tu-vung', 'loi-sai']) { await p.goto(url + '#' + id); await check(id + ' trống'); }
    await learnt(p);
    for (const id of ['trang-chu', 'on-tap', 'xep-cap', 'thi-hsk3', 'thi-thu', 'thi-thu/hsk3', 'tu-vung', 'tu-vung/' + encodeURIComponent('水'), 'cum-tu', 'cum-tu/hen-gao-xing-ren-shi-ni', 'on-tap/bo-sung', 'on-tap/rieng', 'loi-sai', 'loi-sai/luyen', 'thong-ke', 'cai-dat', ...ids]) {
      await p.goto(url + '#' + id); await p.waitForFunction(i => location.hash === '#' + i, id); await check(id);
      if (!/^(trang|on-tap|xep|thi|lam-quen|tu-vung|loi|thong|cai)/.test(id)) {
        for (const k of ['hoi-thoai', 'ngu-phap', 'kiem-tra', 'nghe', 'chep', 'noi', 'doc', 'viet']) { await p.goto(`${url}#${id}/${k}`); await p.waitForFunction(k => location.hash.endsWith(k) && document.querySelector('#phan > *'), k); await p.evaluate(() => document.querySelectorAll('#luyen [hidden]').forEach(e => { e.hidden = false; })); await check(`${id}/${k}`); }
      }
    }
    if (touch) { await p.setViewportSize({ width: vp.height, height: vp.width }); await check('xoay ngang'); await p.setViewportSize(vp); await check('xoay lại'); }
    assert.deepEqual(real(p), []);
  };
  // Đủ 99 bài, chia nhóm cho chạy song song: 4 bài làm quen và 95 bài HSK.
  const groups = await (async () => { const p = await open(), ids = await p.evaluate(() => [...TT.INTRO, ...TT.LESSONS].map(l => l.id)); await p.context().close(); assert.equal(ids.length, 99); return Array.from({ length: 9 }, (_, i) => ids.slice(i * 11, i * 11 + 11)); })();
  for (const [i, ids] of groups.entries()) {
    tests[`mọi màn hình bài ${i * 11 + 1} đến ${i * 11 + ids.length} trên 99, 320px nền sáng: không tràn, nút đủ lớn`] = () => sweep({ width: 320, height: 640 }, 'light', ids);
    tests[`mọi màn hình bài ${i * 11 + 1} đến ${i * 11 + ids.length} trên 99, 1280px nền tối: không tràn, nút đủ lớn`] = () => sweep(DESK, 'dark', ids);
  }
  for (const w of [360, 375, 390, 414, 768, 1024, 1366, 1440, 1920]) tests[`mọi loại màn hình ở ${w}px, có xoay máy`] = () => sweep({ width: w, height: w < 700 ? 780 : w < 1000 ? 1024 : 860 }, w % 2 ? 'dark' : 'light', ['lam-quen-3', 'bai-1', 'bai-4', 'hsk2-11', 'hsk3-7', 'hsk3-19']);
  // Tiếp cận: chạy axe-core trên từng loại màn hình, cả hai nền, trước và sau khi trả lời.
  for (const scheme of ['light', 'dark']) tests[`mọi loại màn hình đạt kiểm tra tiếp cận, nền ${scheme === 'light' ? 'sáng' : 'tối'}`] = async () => {
    const p = await open({ viewport: PHONE, colorScheme: scheme, reducedMotion: 'reduce' }, p => p.addInitScript(() => { localStorage['tieng-trung-v1'] ||= JSON.stringify({ cards: { 你: { level: 2, due: '2020-01-01', miss: 4 }, 好: { level: 1, due: '2020-01-01' } }, done: { 'bai-1': '2020-01-01' } }); }));
    const axe = async at => { await p.evaluate(fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8')); const v = await p.evaluate(async () => (await axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'] })).violations.map(x => [x.id, x.impact, x.nodes.length, x.nodes[0].html.slice(0, 120), x.nodes[0].any[0]?.message?.slice(0, 160)])); assert.deepEqual(v, [], at); };
    for (const h of ['trang-chu', 'on-tap', 'on-tap/the', 'xep-cap', 'thi-hsk1', 'lam-quen-2', 'lam-quen-4', 'hsk2-6', 'hsk2-6/hoi-thoai', 'hsk2-6/ngu-phap', 'hsk2-6/nghe', 'hsk2-6/chep', 'phat-am', 'phat-am/bien-dieu', 'phat-am/am-van', 'hsk2-6/noi', 'hsk2-6/doc', 'hsk2-6/viet', 'hsk2-6/kiem-tra']) { await p.goto(url + '#' + h); await p.waitForTimeout(150); await axe(h); }
    await reply(p, false, false); await axe('câu sai'); await p.click('[data-act=next]'); await answerAll(p); await axe('kết quả');
    await learnt(p); for (const h of ['trang-chu', 'thong-ke', 'tu-vung', 'tu-vung/' + encodeURIComponent('水'), 'cum-tu', 'cum-tu/ni-hao', 'cum-tu/nhom/khan-cap', 'on-tap/bo-sung', 'loi-sai', 'loi-sai/luyen', 'cai-dat']) { await p.goto(url + '#' + h); await p.waitForTimeout(100); if (h === 'trang-chu') await p.click('.me summary'); await p.evaluate(() => document.querySelectorAll('main details').forEach(d => { d.open = true; })); await axe(h + ' có dữ liệu'); }
    await p.goto(url + '#hsk2-6'); await p.click('.pad >> nth=0'); await p.waitForSelector('#viet svg'); await axe('bảng nét'); await p.keyboard.press('Escape'); await p.click('.tok >> nth=0'); await axe('ô nghĩa');
  };
  tests['chỉ dùng bàn phím: chọn đáp án, sang câu, đóng bảng nét trả về đúng nút'] = async () => {
    const p = await open(); await p.goto(url + '#bai-2/kiem-tra'); const n = await right(p); await p.keyboard.press(String(n + 1)); assert.match(await text(p, '.fb p'), /Đúng rồi/);
    await p.keyboard.press('Enter'); assert.match(await text(p, '.cnt'), /Câu 2/);
    await p.goto(url + '#bai-2'); await p.locator('.pad').nth(1).focus(); await p.keyboard.press('Enter'); await p.waitForSelector('#net-chu[open]'); await p.keyboard.press('Escape'); assert.ok(await p.locator('.pad').nth(1).evaluate(e => e === document.activeElement));
    await p.keyboard.press('Home'); await p.reload(); await p.keyboard.press('Tab'); assert.match(await p.evaluate(() => document.activeElement.className), /skip/); await p.keyboard.press('Enter'); assert.equal(await p.evaluate(() => document.activeElement.id), 'man-hinh'); assert.match(p.url(), /#bai-2$/);
    assert.deepEqual(real(p), []);
  };
  // Gửi nét theo các đường trung tuyến qua sự kiện chuột thật của Hanzi Writer,
  // không thay quiz, không gọi trực tiếp onComplete hay hàm lưu của ứng dụng.
  const drawHanzi = (p, zh, selector) => p.evaluate(async ({ zh, selector }) => {
    const target = document.querySelector(selector), r = target.getBoundingClientRect();
    const send = (type, [x, y]) => target.dispatchEvent(new MouseEvent(type, {
      bubbles: true, cancelable: true, clientX: r.left + r.width * (.06 + .88 * x / 1024),
      clientY: r.top + r.height * (.06 + .88 * (900 - y) / 1024),
    }));
    for (const line of TT.STROKES[zh].medians) {
      send('mousedown', line[0]);
      for (const point of line.slice(1)) send('mousemove', point);
      send('mouseup', line.at(-1));
    }
  }, { zh, selector });
  const penLog = p => p.evaluate(() => Object.values(JSON.parse(localStorage.getItem(TT.WRITE))?.writing || {}));

  tests['Luyện chữ HSK 2 mở và tô đủ 100 chữ, tải lại vẫn đủ 100'] = async () => {
    const p = await open();
    await p.click('main a[href="#luyen-viet"]');
    const chars = await p.locator('.hw-tiles b').allTextContents();
    assert.equal(new Set(chars).size, 100);
    for (const zh of chars) {
      await p.goto(url + '#luyen-viet/' + zh);
      await p.waitForFunction(c => document.querySelector('.hw-cue mark')?.textContent === c && document.querySelector('#hw-trace:enabled'), zh, { timeout: 5000 });
      await p.click('#hw-trace');
      await drawHanzi(p, zh, '#hw-guide svg');
      await p.waitForFunction(c => document.querySelector('#hw-note').textContent.includes('Đã tô xong ' + c), zh, { timeout: 3000 });
    }
    await p.reload();
    await p.click('main a[href="#luyen-viet"]');
    await p.waitForSelector('.hw-done');
    assert.equal(await p.locator('.hw-done').count(), 100);
    assert.deepEqual((await penLog(p)).map(e => e.zh), chars);
    assert.deepEqual(await p.evaluate(() => Object.keys(TT.createStore(localStorage).state.words)), []);
    await p.goto(url + '#cai-dat');
    const [download] = await Promise.all([p.waitForEvent('download'), p.click('[data-act=save-file]')]);
    const backup = fs.readFileSync(await download.path(), 'utf8');
    assert.equal(JSON.parse(backup).version, 4);
    const next = await open({ viewport: DESK }, page => page.addInitScript(() => {
      const now = Date.now() + 86400000, Original = Date;
      window.Date = class extends Original {
        constructor(...args) { super(...(args.length ? args : [now])); }
        static now() { return now; }
      };
    }));
    await next.goto(url + '#cai-dat');
    for (const how of ['thay', 'gop']) {
      await file(next, backup);
      await next.click('[data-act=load-file][data-how=' + how + ']'); await next.waitForSelector('.peek', { state: 'detached' });
      assert.equal((await penLog(next)).length, 100);
    }
    await next.goto(url + '#luyen-viet');
    await next.click('[data-k=due]');
    assert.equal(await next.locator('.hw-due').count(), 100);
    assert.deepEqual(real(next), []);
    await next.context().close();
    assert.deepEqual(real(p), []);
    await p.context().close();
  };
  tests['Luyện chữ HSK 2 tự viết, tự đánh giá và gõ qua IME trên màn hẹp'] = async () => {
    const p = await open({ viewport: { width: 320, height: 700 } });
    await p.goto(url + '#luyen-viet/地');
    await p.click('[data-k=ime]');
    assert.match(await text(p, '.hw-cue'), /慢慢□走/);
    await p.fill('#hw-input', '地');
    await p.dispatchEvent('#hw-input', 'compositionstart');
    await p.press('#hw-input', 'Enter');
    assert.equal((await penLog(p)).length, 0);
    await p.dispatchEvent('#hw-input', 'compositionend');
    await p.press('#hw-input', 'Enter');
    await p.waitForSelector('#hw-input:disabled');
    assert.deepEqual((await penLog(p)).map(x => [x.mode, x.ok]), [['ime', true]]);
    await p.click('[data-k=free]');
    assert.ok(await p.isDisabled('#hw-compare'));
    const canvas = p.locator('.hw-pad');
    const stroke = async () => {
      await canvas.scrollIntoViewIfNeeded();
      const { x, y } = await canvas.boundingBox();
      await p.mouse.move(x + 30, y + 72); await p.mouse.down();
      await p.mouse.move(x + 112, y + 64, { steps: 8 }); await p.mouse.up();
    };
    await stroke(); await p.click('#hw-undo'); assert.ok(await p.isDisabled('#hw-compare'));
    await stroke(); await p.click('#hw-compare');
    assert.equal(await p.getAttribute('#hw-model svg', 'aria-label'), '地');
    await p.click('#hw-more');
    assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await p.reload(); await p.waitForSelector('#hw-count');
    assert.match(await text(p, '#hw-count'), /Tự viết 1 lượt · Tự đánh giá 1 lượt .*cần luyện thêm.* · Gõ đúng 1\/1/);
    assert.deepEqual((await penLog(p)).map(e => [e.mode, e.self, e.pos]), [['ime', undefined, 2], ['free', false, 2]]);
    assert.deepEqual(real(p), []);
    await p.context().close();
  };
  tests['Luyện chữ HSK 2 từ ghép lưu đúng vị trí chữ thứ hai, không sinh thẻ đơn'] = async () => {
    const p = await open();
    await p.goto(url + '#tu-vung/学生');
    await p.click('[data-act=strokes][data-w="学生"]');
    await p.click('[data-act=char][data-i="1"]');
    await p.waitForFunction(() => document.querySelector('[data-act=char][data-i="1"][aria-pressed=true]'));
    await p.click('[data-act=write]');
    await drawHanzi(p, '生', '#viet svg');
    await p.waitForFunction(() => !!localStorage.getItem(TT.WRITE), null, { timeout: 3000 });
    assert.deepEqual((await penLog(p)).map(x => [x.zh, x.cue, x.pos]), [['生', '学生', 1]]);
    assert.deepEqual(await p.evaluate(() => Object.keys(TT.createStore(localStorage).state.words)), []);
    assert.deepEqual(real(p), []);
    await p.context().close();
  };

  let bad = 0;
  // Lọc theo tên: CHI="nói|viết"; chia phần để chạy song song: PHAN=1/4
  const queue = Object.entries(tests).filter(([n], i) => new RegExp(process.env.CHI || '').test(n) && (!process.env.PHAN || i % process.env.PHAN.split('/')[1] === process.env.PHAN.split('/')[0] - 1));
  await Promise.all([1, 2, 3, 4, 5, 6].map(async () => {
    for (let t; (t = queue.shift());) { const [n, f] = t; try { await f(); console.log('✔', n); } catch (e) { bad++; console.log('✖', n, '\n   ', (e.stack || e.message).split('\n').filter(x => !/node_modules/.test(x)).join('\n    ').slice(0, 900)); } }
  }));
  await b.close(); srv.close(); console.log(bad ? bad + ' lỗi' : 'Tất cả đạt'); process.exit(bad ? 1 : 0);
})();

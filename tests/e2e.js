// Kiểm tra trên trình duyệt thật. Cần Playwright:  node tests/e2e.js [thư mục trang, mặc định là thư mục gốc]
const http = require('node:http'), fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const { chromium } = require('playwright');
const ROOT = path.resolve(process.argv[2] || path.join(__dirname, '..')), TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.mp3': 'audio/mpeg', '.txt': 'text/plain', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
  if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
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
    const n = await right(p), all = await p.locator('[data-act=pick]').count();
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
  const tests = {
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
      assert.equal(await text(p, '#dem-on'), '11');
      await p.click('text=Ôn 11 từ hôm nay');
      await p.click('text=Ôn bằng thẻ');
      await p.click('[data-act=flip]'); await p.click('[data-ok="0"]'); // quên một từ, từ đó phải quay lại
      for (let i = 0; i < 11; i++) { await p.click('[data-act=flip]'); await p.click('[data-ok="1"]'); }
      assert.match(await text(p, '.result'), /ôn hết từ của hôm nay/);
      const lv = await p.evaluate(() => Object.values(JSON.parse(localStorage['tieng-trung-v1']).cards).map(c => c.level + c.due).sort());
      assert.deepEqual(lv, ['12026-12-26', ...Array(10).fill('22026-12-27')]);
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
      assert.equal(await p.locator('.street .done').count(), 1);
      await p.click('[data-act=ask-reset]'); await p.click('text=Giữ lại'); assert.equal(await p.locator('.street .done').count(), 1);
      await p.click('[data-act=ask-reset]'); await p.click('[data-act=reset]'); assert.equal(await p.locator('.street .done').count(), 0);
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
      await p.reload(); assert.match(await text(p, '.signs [aria-pressed=true]'), /HSK 2/); assert.equal(await p.locator('.street li').count(), 17);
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
      await p.click('[data-act=level][data-v=hsk3]'); assert.equal(await p.locator('.street li').count(), 30);
      await p.click('.street a >> nth=29'); await p.waitForURL(/#hsk3-30$/);
      await p.click('.plate a'); assert.match(await text(p, '.signs [aria-pressed=true]'), /HSK 3/);
      await p.goto(url + '#bai-12'); await p.click('.steps button >> nth=4'); await answerAll(p);
      assert.match(await text(p, '.result a.btn'), /Sang HSK 2/i); await p.click('.result a.btn >> nth=0'); await p.waitForURL(/#hsk2-1$/);
      assert.deepEqual(real(p), []);
    },
    'học xong 10 bài HSK 1 từ bản cũ thì học tiếp bài 11': async () => {
      const done = Object.fromEntries([1, 2, 3, 4].map(i => ['lam-quen-' + i, '2026-12-20']).concat([...Array(10)].map((_, i) => ['bai-' + (i + 1), '2026-12-20'])));
      const p = await open({}, p => p.addInitScript(d => { localStorage['tieng-trung-v1'] ||= d; }, JSON.stringify({ cards: { 你: { level: 5, due: '2027-01-05' } }, done, last: 'bai-10', pinyin: true })));
      assert.match(await text(p, '.say'), /đã xong 14 bài/); await p.click('.btn.gold'); await p.waitForURL(/#bai-11$/);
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
      await p.click('[data-act=rate]'); assert.ok(await p.evaluate(() => TT.audio.rate) > 1.1);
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
        const P = Audio.prototype.play, G = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices); window.played = []; window.tracks = [];
        Audio.prototype.play = function () { window.played.push(this.src); return P.call(this); };
        navigator.mediaDevices.getUserMedia = async c => { const s = await G(c); window.tracks.push(...s.getTracks()); return s; };
      }); });
      const live = () => p.evaluate(() => window.tracks.filter(t => t.readyState === 'live').length), cnt = () => text(p, '#noi .cnt');
      await p.goto(url + '#bai-3/noi'); assert.match(await cnt(), /Đã xem/); assert.ok(await p.locator('[data-act=say-done]').isDisabled());
      await p.click('[data-act=rec]'); await p.waitForSelector('text=Dừng ghi âm'); assert.equal(await live(), 1); await p.waitForTimeout(600);
      await p.click('[data-act=rec]'); await p.waitForSelector('[data-act=compare]'); assert.equal(await live(), 0); assert.match(await cnt(), /chưa nghe mẫu/);
      await p.click('[data-act=compare]');
      await p.waitForFunction(() => /^blob:/.test(window.played.at(-1)) && window.played.length >= 2, null, { timeout: 12000 });
      await p.waitForFunction(() => /Đã ghi âm và nghe lại/.test(document.querySelector('#noi .cnt').textContent), null, { timeout: 12000 });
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
      assert.ok(await p.locator('.read').isVisible()); await p.click('.steps button >> nth=0'); assert.ok(await p.locator('.pad').first().isVisible());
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
      const cards = (await state(p)).cards; await p.click('[data-act=redo]'); await answerAll(p); assert.deepEqual(await board(p), b); assert.deepEqual((await state(p)).cards, cards, 'làm lại câu sai không được đổi lịch ôn');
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
      await p.goto(url + '#on-tap/the'); await p.click('[data-act=flip]'); await p.click('[data-ok="1"]'); await p.click('[data-act=flip]'); const c = await p.locator('.card').innerText(); await p.reload();
      assert.equal(await p.locator('.card').innerText(), c); assert.match(await text(p, '.cnt'), /Còn 4 thẻ/); assert.equal(Object.values((await state(p)).cards).filter(x => x.level === 3).length, 1);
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
      await p.goto(url + '#bai-1/hoi-thoai'); await p.click('[data-act=play-all]'); await p.waitForTimeout(500); assert.equal(await on(), 1);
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
      await p.evaluate(async () => { const s = TT.createStore(localStorage).runs; for (let i = 0; i < 450; i++) s.save(TT.run.create('thu/' + i, 'c', [{}], {})); });
      await p.reload(); assert.deepEqual(await shown(p), a); assert.ok(await p.evaluate(() => Object.keys(localStorage).filter(k => /phien/.test(k)).length) <= 400); assert.deepEqual(real(p), []);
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
      const p = await open({}, async p => { await p.route(/strokes-hsk3/, async r => { await new Promise(x => setTimeout(x, 1200)); await r.continue(); }); await p.addInitScript(() => { const P = Audio.prototype.play; window.played = []; Audio.prototype.play = function () { window.played.push(this.src); return P.call(this); }; }); });
      await p.goto(url + '#bai-1/hoi-thoai'); await p.click('[data-act=play-all]'); await p.waitForTimeout(600); await p.click('.talk .tok >> nth=0'); await p.waitForTimeout(1500);
      const l = await p.evaluate(() => window.played); assert.equal(l.length, 2); assert.match(l[1], /audio\/tu\//);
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
  // Dò mọi màn hình ở một cỡ: không tràn ngang, không chữ nào bị cắt, nút đủ lớn, thanh trên cùng không che tiêu đề.
  const sweep = async (vp, scheme, ids) => {
    const p = await open({ viewport: vp, colorScheme: scheme }), touch = vp.width < 1024;
    const every = await p.evaluate(() => [...TT.INTRO, ...TT.LESSONS].map(l => l.id));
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
    for (const id of ['trang-chu', 'on-tap', 'xep-cap', 'thi-hsk3', ...(ids || every)]) {
      await p.goto(url + '#' + id); await p.waitForFunction(i => location.hash === '#' + i, id); await check(id);
      if (!/^(trang|on-tap|xep|thi|lam-quen)/.test(id)) {
        for (const k of ['hoi-thoai', 'ngu-phap', 'kiem-tra', 'nghe', 'noi', 'doc', 'viet']) { await p.goto(`${url}#${id}/${k}`); await p.waitForFunction(k => location.hash.endsWith(k) && document.querySelector('#phan > *'), k); await p.evaluate(() => document.querySelectorAll('#luyen [hidden]').forEach(e => { e.hidden = false; })); await check(`${id}/${k}`); }
      }
    }
    if (touch) { await p.setViewportSize({ width: vp.height, height: vp.width }); await check('xoay ngang'); await p.setViewportSize(vp); await check('xoay lại'); }
    assert.deepEqual(real(p), []);
  };
  tests['mọi màn hình của 63 bài, 320px nền sáng: không tràn, nút đủ lớn'] = () => sweep({ width: 320, height: 640 }, 'light');
  tests['mọi màn hình của 63 bài, 1280px nền tối: không tràn, nút đủ lớn'] = () => sweep(DESK, 'dark');
  for (const w of [360, 375, 390, 414, 768, 1024, 1366, 1440, 1920]) tests[`mọi loại màn hình ở ${w}px, có xoay máy`] = () => sweep({ width: w, height: w < 700 ? 780 : w < 1000 ? 1024 : 860 }, w % 2 ? 'dark' : 'light', ['lam-quen-3', 'bai-1', 'bai-4', 'hsk2-11', 'hsk3-7', 'hsk3-19']);
  // Tiếp cận: chạy axe-core trên từng loại màn hình, cả hai nền, trước và sau khi trả lời.
  for (const scheme of ['light', 'dark']) tests[`mọi loại màn hình đạt kiểm tra tiếp cận, nền ${scheme === 'light' ? 'sáng' : 'tối'}`] = async () => {
    const p = await open({ viewport: PHONE, colorScheme: scheme, reducedMotion: 'reduce' }, p => p.addInitScript(() => { localStorage['tieng-trung-v1'] ||= JSON.stringify({ cards: { 你: { level: 2, due: '2020-01-01', miss: 4 }, 好: { level: 1, due: '2020-01-01' } }, done: { 'bai-1': '2020-01-01' } }); }));
    const axe = async at => { await p.evaluate(fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8')); const v = await p.evaluate(async () => (await axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'] })).violations.map(x => [x.id, x.impact, x.nodes.length, x.nodes[0].html.slice(0, 120), x.nodes[0].any[0]?.message?.slice(0, 160)])); assert.deepEqual(v, [], at); };
    for (const h of ['trang-chu', 'on-tap', 'on-tap/the', 'xep-cap', 'thi-hsk1', 'lam-quen-2', 'lam-quen-4', 'hsk2-6', 'hsk2-6/hoi-thoai', 'hsk2-6/ngu-phap', 'hsk2-6/nghe', 'hsk2-6/noi', 'hsk2-6/doc', 'hsk2-6/viet', 'hsk2-6/kiem-tra']) { await p.goto(url + '#' + h); await p.waitForTimeout(150); await axe(h); }
    await reply(p, false, false); await axe('câu sai'); await p.click('[data-act=next]'); await answerAll(p); await axe('kết quả');
    await p.goto(url + '#hsk2-6'); await p.click('.pad >> nth=0'); await p.waitForSelector('#viet svg'); await axe('bảng nét'); await p.keyboard.press('Escape'); await p.click('.tok >> nth=0'); await axe('ô nghĩa');
  };
  tests['chỉ dùng bàn phím: chọn đáp án, sang câu, đóng bảng nét trả về đúng nút'] = async () => {
    const p = await open(); await p.goto(url + '#bai-2/kiem-tra'); const n = await right(p); await p.keyboard.press(String(n + 1)); assert.match(await text(p, '.fb p'), /Đúng rồi/);
    await p.keyboard.press('Enter'); assert.match(await text(p, '.cnt'), /Câu 2/);
    await p.goto(url + '#bai-2'); await p.locator('.pad').nth(1).focus(); await p.keyboard.press('Enter'); await p.waitForSelector('#net-chu[open]'); await p.keyboard.press('Escape'); assert.ok(await p.locator('.pad').nth(1).evaluate(e => e === document.activeElement));
    await p.keyboard.press('Home'); await p.reload(); await p.keyboard.press('Tab'); assert.match(await p.evaluate(() => document.activeElement.className), /skip/); await p.keyboard.press('Enter'); assert.equal(await p.evaluate(() => document.activeElement.id), 'man-hinh'); assert.match(p.url(), /#bai-2$/);
    assert.deepEqual(real(p), []);
  };
  let bad = 0;
  // Lọc theo tên: CHI="nói|viết"; chia phần để chạy song song: PHAN=1/4
  const queue = Object.entries(tests).filter(([n], i) => new RegExp(process.env.CHI || '').test(n) && (!process.env.PHAN || i % process.env.PHAN.split('/')[1] === process.env.PHAN.split('/')[0] - 1));
  await Promise.all([1, 2, 3, 4, 5, 6].map(async () => {
    for (let t; (t = queue.shift());) { const [n, f] = t; try { await f(); console.log('✔', n); } catch (e) { bad++; console.log('✖', n, '\n   ', (e.stack || e.message).split('\n').filter(x => !/node_modules/.test(x)).join('\n    ').slice(0, 900)); } }
  }));
  await b.close(); srv.close(); console.log(bad ? bad + ' lỗi' : 'Tất cả đạt'); process.exit(bad ? 1 : 0);
})();

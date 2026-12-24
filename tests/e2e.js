// Kiểm tra trên trình duyệt thật. Cần Playwright:  node tests/e2e.js [thư mục trang, mặc định là thư mục gốc]
const http = require('node:http'), fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const { chromium } = require('playwright');
const ROOT = path.resolve(process.argv[2] || path.join(__dirname, '..')), TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.mp3': 'audio/mpeg', '.txt': 'text/plain' };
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
    await p.route(/fonts\.g/, r => r.abort()); if (prep) await prep(p, c);
    await p.goto(url); return p;
  };
  const real = p => p.errs.filter(e => !/ERR_FAILED/.test(e));
  const text = (p, q) => p.locator(q).first().innerText();
  // Trả lời hết bài kiểm tra. good(q) trả về vị trí nút cần bấm.
  const answerAll = async (p, wrongFirst = 0) => {
    await p.waitForSelector('[data-act=pick]');
    for (let i = 0; await p.locator('[data-act=pick]').count(); i++) {
      const n = await p.evaluate(w => {
        const TT = globalThis.TT, opts = [...document.querySelectorAll('[data-act=pick] span')].map(x => x.textContent);
        const hear = document.querySelector('.huge'), hz = document.querySelector('.face .hz')?.getAttribute('aria-label'), mean = document.querySelector('.face .mean')?.textContent;
        const G = TT.LESSONS.flatMap(l => l.words), ex = TT.INTRO.flatMap(l => l.quiz).find(q => q.q === document.querySelector('.q').textContent && (!hear || q.syl === hear.dataset.syl) && q.options.every(o => opts.includes(o)));
        let ok = ex ? opts.indexOf(ex.a) : hear && !hz ? opts.indexOf(hear.dataset.word) : mean ? opts.indexOf(G.find(x => x.vi === mean).zh) : opts.findIndex(o => o === G.find(x => x.zh === hz).vi || o === G.find(x => x.zh === hz).py);
        if (ok < 0) throw Error('không tìm ra đáp án: ' + opts);
        return w ? (ok + 1) % opts.length : ok;
      }, i < wrongFirst);
      await p.locator('[data-act=pick]').nth(n).click();
      assert.match(await text(p, '.fb p'), i < wrongFirst ? /Chưa đúng/ : /Đúng rồi/);
      await p.click('[data-act=next]');
    }
  };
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
      await p.click('.result .btn >> nth=0'); await p.waitForURL(/#lam-quen-2$/);
      await answerAll(p, 1);
      assert.match(await text(p, '.result h2'), /4 trên 5/i);
      assert.deepEqual(real(p), []);
    },
    'học bài 1, tải lại còn tiến độ, hôm sau có từ cần ôn': async () => {
      const p = await open({ timezoneId: 'Asia/Ho_Chi_Minh' }, p => p.clock.install({ time: new Date('2026-12-24T22:30:00+07:00') }));
      await p.goto(url + '#bai-1');
      for (const t of ['hội thoại', 'ngữ pháp', '4 kỹ năng']) await p.click(`text=Tiếp tục: ${t}`);
      await p.click('text=Sang phần kiểm tra');
      await answerAll(p, 2);
      assert.match(await text(p, '.result h2'), /6 trên 8/i);
      assert.equal(await p.locator('.again li').count(), 2);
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
      assert.match(await text(p, '.result h2'), /5 trên 6/i);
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
    'mất tiếng: báo lỗi, bỏ qua được câu nghe, lần sau không ra câu nghe': async () => {
      const p = await open({}, p => p.route(/\.mp3/, r => r.abort()));
      await p.goto(url + '#lam-quen-2');
      const n = +(await p.locator('.prog').getAttribute('aria-valuemax'));
      await p.click('.huge'); await p.waitForSelector('.toast:visible');
      await p.click('[data-act=skip-q]'); assert.equal(+(await p.locator('.prog').getAttribute('aria-valuemax')), n - 1);
      await p.goto(url + '#bai-1'); await p.click('.steps button >> nth=4');
      while (await p.locator('[data-act=pick]').count()) { assert.equal(await p.locator('.huge').count(), 0); await p.locator('[data-act=pick]').first().click(); await p.click('[data-act=next]'); }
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
    'xếp cấp: giỏi HSK 1, chưa biết HSK 2 thì bắt đầu ở HSK 2': async () => {
      const p = await open(); await p.click('text=Đã biết một ít');
      const right = async () => { // trả lời đúng một câu, trả về cấp của câu đó
        const [n, lv] = await p.evaluate(() => {
          const G = TT.LESSONS.flatMap(l => l.words.map(w => [w, l.level])), opts = [...document.querySelectorAll('[data-act=pick] span')].map(x => x.textContent);
          const hz = document.querySelector('.face .hz')?.getAttribute('aria-label'), mean = document.querySelector('.face .mean')?.textContent;
          const [w, l] = G.find(([x]) => (hz ? x.zh === hz : x.vi === mean && opts.includes(x.zh)));
          return [opts.indexOf(hz ? w.vi : w.zh), l];
        });
        await p.locator('[data-act=pick]').nth(n).click(); await p.click('[data-act=next]'); return lv;
      };
      for (let i = 0; i < 5; i++) assert.equal(await right(), 'hsk1');
      assert.equal(await right(), 'hsk2');
      for (let i = 0; i < 4; i++) { await p.click('[data-act=unsure]'); await p.click('[data-act=next]'); }
      assert.match(await text(p, '.result h2'), /bắt đầu từ HSK 2/i);
      assert.equal(await p.evaluate(() => Object.keys(JSON.parse(localStorage['tieng-trung-v1']).cards).length), 0);
      await p.click('text=Xem lộ trình'); assert.match(await text(p, '.signs [aria-pressed=true]'), /HSK 2/);
      await p.reload(); assert.match(await text(p, '.signs [aria-pressed=true]'), /HSK 2/); assert.equal(await p.locator('.street li').count(), 17);
      await p.click('.btn.gold'); await p.waitForURL(/#hsk2-1$/); assert.match(await text(p, 'h1'), /Bài 1. Đi siêu thị/i);
      assert.deepEqual(real(p), []);
    },
    'chọn cấp trên trang chủ, học bài cuối HSK 1 thì sang HSK 2': async () => {
      const p = await open(); assert.equal(await p.locator('.street li').count(), 4);
      await p.click('[data-act=level][data-v=hsk3]'); assert.equal(await p.locator('.street li').count(), 30);
      await p.click('.street a >> nth=29'); await p.waitForURL(/#hsk3-30$/);
      await p.click('.plate a'); assert.match(await text(p, '.signs [aria-pressed=true]'), /HSK 3/);
      await p.goto(url + '#bai-12'); await p.click('.steps button >> nth=4'); await answerAll(p);
      assert.match(await text(p, '.result .btn'), /Sang HSK 2/i); await p.click('.result .btn >> nth=0'); await p.waitForURL(/#hsk2-1$/);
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
      const right = () => p.evaluate(() => { // vị trí đáp án đúng, tra từ nội dung bài
        const W = TT.LESSONS.flatMap(l => l.words), o = [...document.querySelectorAll('[data-act=pick] span')].map(x => x.textContent), f = document.querySelector('.face');
        const s = f.querySelector('.huge')?.dataset.sentence?.replace(/ /g, '') || f.querySelector('.mean[lang]')?.textContent, hz = f.querySelector('.hz')?.getAttribute('aria-label');
        return s ? W.filter(w => w.ex[0].replace(/ /g, '') === s).map(w => o.indexOf(w.ex[2])).find(i => i >= 0) : hz ? o.indexOf(W.find(w => w.zh === hz).vi) : o.indexOf(W.find(w => w.vi === f.textContent && o.includes(w.zh)).zh);
      });
      for (let i = 0; i < 30; i++) { const n = await right(); await p.locator('[data-act=pick]').nth(i < 3 ? (n + 1) % 4 : n).click(); await p.click('[data-act=next]'); }
      assert.match(await text(p, '.result h2'), /27 trên 30/); assert.match(await text(p, '.result'), /nắm chắc/);
      const st = await p.evaluate(() => JSON.parse(localStorage['tieng-trung-v1'])); assert.equal(Object.keys(st.cards).length, 3); assert.deepEqual(st.done, {});
      await p.click('[data-act=again]'); assert.equal(+(await p.locator('.prog').getAttribute('aria-valuenow')), 0);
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
      assert.match(await text(p, '#ky-nang [data-k=nghe]'), /Đã luyện/);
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
      await p.reload(); assert.match(await text(p, '#ky-nang [data-k=doc]'), /Đã luyện/);
      assert.deepEqual(await p.evaluate(() => JSON.parse(localStorage['tieng-trung-v1']).done), {});
      assert.deepEqual(real(p), []);
    },
    'nói: ghi âm, nghe mẫu rồi nghe lại mình, không gửi gì ra ngoài': async () => {
      const out = [], p = await open({}, p => { p.on('request', r => r.method() !== 'GET' && out.push(r.url())); p.addInitScript(() => { const P = Audio.prototype.play; window.played = []; Audio.prototype.play = function () { window.played.push(this.src); return P.call(this); }; }); });
      await p.goto(url + '#bai-3/noi'); await p.click('[data-act=rec]'); await p.waitForSelector('text=Dừng ghi âm'); await p.waitForTimeout(700);
      await p.click('[data-act=rec]'); await p.click('[data-act=compare]');
      await p.waitForFunction(() => /^blob:/.test(window.played.at(-1)) && window.played.length >= 2, null, { timeout: 12000 });
      const n = await p.evaluate(() => TT.LESSONS[2].dialog.lines.length);
      for (let i = 0; i < n; i++) await p.click('[data-act=say-next]');
      assert.match(await text(p, '#noi h3'), /đọc hết/i); assert.match(await text(p, '#ky-nang [data-k=noi]'), /Đã luyện/);
      assert.deepEqual(out, []); assert.deepEqual(real(p), []);
    },
    'nói: micro bị chặn thì có hướng dẫn, vẫn luyện tiếp được': async () => {
      const p = await open({}, p => p.addInitScript(() => { navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException('x', 'NotAllowedError')); }));
      await p.goto(url + '#bai-3/noi'); await p.click('[data-act=rec]');
      await p.waitForSelector('text=chưa cho trang dùng micro'); await p.click('[data-act=say-next]'); assert.match(await text(p, '#noi .cnt'), /Câu 2/);
      assert.deepEqual(real(p), []);
    },
    'nói: đóng vai, trang đọc câu người kia, tới lượt mình chỉ hiện nghĩa': async () => {
      const p = await open(); await p.goto(url + '#bai-3/noi'); await p.click('text=Đóng vai hội thoại'); await p.click('text=Người thứ hai');
      await p.click('#noi .hear'); await p.waitForTimeout(400); assert.equal(await p.locator('#noi .zh').count(), 1, 'bấm nghe lại thì không được tự nhảy câu'); await p.click('[data-act=role-next]');
      const lines = await p.evaluate(() => TT.LESSONS[2].dialog.lines.map(l => [l[0], l[3]]));
      for (const [who, vi] of lines) {
        if (who === 'A') continue; // câu của trang tự chạy qua khi đọc xong
        await p.waitForSelector(`#noi .mean:text-is("${vi}")`, { timeout: 12000 }); assert.equal(await p.locator('#noi .zh').count(), 0);
        if (vi === lines.find(l => l[0] === 'B')[1]) { await p.click('[data-act=role-hint]'); assert.equal(await p.locator('#noi .zh').count(), 1); }
        await p.click('[data-act=role-next]');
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
      assert.match(await text(p, '#luyen h2'), /5 trên 7/i); await p.click('text=Tiếp tục: kiểm tra'); await p.waitForSelector('[data-act=pick]');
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
    'hash lạ về trang chủ': async () => { const p = await open(); await p.goto(url + '#bai-99'); assert.ok(await p.locator('.hero').isVisible()); },
  };
  for (const [name, vp, scheme] of [['điện thoại 360px', PHONE, 'light'], ['máy tính, nền tối', DESK, 'dark']])
    tests[`mọi màn hình: không tràn ngang, nút đủ lớn, không lỗi (${name})`] = async () => {
      const p = await open({ viewport: vp, colorScheme: scheme });
      const ids = await p.evaluate(() => [...TT.INTRO, ...TT.LESSONS].map(l => l.id));
      const check = async at => {
        const r = await p.evaluate(() => ({ over: document.documentElement.scrollWidth - innerWidth,
          out: [...document.querySelectorAll('main button, main a, main p, main span')].filter(e => { const b = e.getBoundingClientRect(); return b.width && b.right > innerWidth + 1; }).length,
          small: [...document.querySelectorAll('button:not(.tok), .btn, nav a')].filter(e => { const b = e.getBoundingClientRect(); return b.width && (b.height < 44 || b.width < 44); }).map(e => e.outerHTML.slice(0, 60)) }));
        assert.ok(r.over <= 0 && !r.out, `${at}: tràn ${r.over} / ${r.out}`); assert.deepEqual(r.small, [], at);
      };
      for (const id of ['trang-chu', 'on-tap', 'xep-cap', 'thi-hsk3', ...ids]) {
        await p.goto(url + '#' + id); await p.waitForFunction(i => location.hash === '#' + i, id); await check(id);
        if (!/^(trang|on-tap|xep|thi|lam-quen)/.test(id)) {
          for (let s = 1; s < 5; s++) { await p.locator('.steps button').nth(s).click(); await check(id + ' phần ' + s); }
          for (const k of ['nghe', 'noi', 'doc', 'viet']) { await p.goto(url + '#' + id + '/' + k); await p.waitForSelector(`#ky-nang [data-k=${k}][aria-pressed=true]`); await p.evaluate(() => document.querySelectorAll('#luyen [hidden]').forEach(e => { e.hidden = false; })); await check(id + '/' + k); }
        }
      }
      assert.deepEqual(real(p), []);
    };
  let bad = 0;
  await Promise.all(Object.entries(tests).map(async ([n, f]) => { try { await f(); console.log('✔', n); } catch (e) { bad++; console.log('✖', n, '\n   ', e.message.slice(0, 600)); } }));
  await b.close(); srv.close(); console.log(bad ? bad + ' lỗi' : 'Tất cả đạt'); process.exit(bad ? 1 : 0);
})();

// Luyện phát âm trên trình duyệt thật: micro, nhận xét, tiến độ.  node tests/e2e-speech.js   (cần Playwright, giống tests/e2e.js)
// “Micro” ở đây phát một file âm thanh có thật vào luồng thu của trình duyệt, nên bản ghi vẫn đi qua MediaRecorder, nén và giải mã như khi người học dùng.
const http = require('node:http'), fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const { chromium } = require('playwright');
const ROOT = path.resolve(process.argv[2] || path.join(__dirname, '..')), TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]), thu = u.startsWith('/thu/'), f = thu ? path.join(__dirname, '..', u.slice(5)) : path.join(ROOT, u.replace(/\/$/, '/index.html')); if (!(thu || f.startsWith(ROOT)) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPE[path.extname(f)] || 'text/plain' }); r.end(fs.readFileSync(f)); });
/* window.mic: đường dẫn file (lấy qua /thu/ từ thư mục gốc, vì bản đóng gói không có file lẻ), 'im' im lặng, 'nhieu' tiếng rè, 'bip' tiếng máy. window.wait: mili giây chờ người học trả lời hộp xin quyền. */
const MIC = () => {
  window.tracks = []; window.asked = 0; window.wait = 0; window.mic = 'im';
  navigator.mediaDevices.getUserMedia = async () => {
    window.asked++; if (window.wait) await new Promise(r => setTimeout(r, window.wait)); const what = window.mic;
    const x = new AudioContext(), d = x.createMediaStreamDestination(); let b = x.createBuffer(1, x.sampleRate * 3, x.sampleRate); const c = b.getChannelData(0);
    if (what === 'nhieu') for (let i = 0; i < c.length; i++) c[i] = (Math.random() * 2 - 1) * 0.3; else if (what === 'bip') for (let i = 0; i < c.length; i++) c[i] = 0.4 * Math.sin((2 * Math.PI * 440 * i) / x.sampleRate);
    else if (what !== 'im') b = await x.decodeAudioData(await (await fetch('/thu/' + what)).arrayBuffer());
    const s = x.createBufferSource(); s.buffer = b; s.connect(d); s.start(x.currentTime + 0.3); window.len = b.duration;
    // Chỉ giải phóng bộ phát giả khi chính ứng dụng dừng micro.
    // Nếu ứng dụng quên dừng, phép kiểm tra live() vẫn bắt được luồng còn mở.
    const [track] = d.stream.getAudioTracks(), stop = track.stop.bind(track);
    track.stop = () => {
      stop();
      if (x.state !== 'closed') void x.close();
    };
    window.tracks.push(track);
    return d.stream;
  };
};
const PHONE = { width: 320, height: 640 }, DESK = { width: 1280, height: 800 };

(async () => {
  await new Promise(r => srv.listen(0, r));
  const url = `http://localhost:${srv.address().port}/`, b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const open = async (opt = {}, prep) => { const c = await b.newContext({ viewport: PHONE, ...opt }), p = await c.newPage(); p.errs = []; p.sent = []; p.on('pageerror', e => p.errs.push(e.message)); p.on('console', m => m.type() === 'error' && !/ERR_FAILED/.test(m.text()) && p.errs.push(m.text())); p.on('request', r => (r.method() !== 'GET' || !(r.url().startsWith(url) || /^(blob|data):/.test(r.url()))) && p.sent.push(r.url())); await p.addInitScript(MIC); if (prep) await prep(p, c); await p.goto(url); return p; };
  const clean = p => { assert.deepEqual(p.errs, []); assert.deepEqual(p.sent, [], 'không gửi gì ra ngoài'); };
  const live = p => p.evaluate(() => window.tracks.filter(t => t.readyState === 'live').length);
  const record = async (p, what, btn = '[data-act=pa-rec]', ms) => { await p.evaluate(w => { window.mic = w; }, what); await p.click(btn); await p.waitForSelector(`${btn}:has-text("Dừng")`); await p.waitForTimeout(ms ?? 450 + 1000 * (await p.evaluate(() => (/mp3$/.test(window.mic) ? window.len : 1)))); await p.click(btn); await p.waitForSelector('.take', { timeout: 9000 }); assert.equal(await live(p), 0, 'ghi xong thì micro phải tắt'); return p.locator('.take h3').innerText(); };
  const log = p => p.evaluate(() => (JSON.parse(localStorage['tieng-trung-nhat-ky'] || '{"log":[]}').log).map(e => [e.exerciseType, e.questionId, e.firstResult, e.userAnswer]));
  const at = (p, hash) => p.goto(url + '#' + hash).then(() => p.waitForSelector('#pa .card, #noi .card'));
  const is = (a, b) => assert.equal(a.toLowerCase(), b.toLowerCase());

  const tests = {
    'chỉ xin micro sau khi bấm ghi âm': async () => {
      const p = await open(); for (const h of ['phat-am', 'phat-am/bien-dieu', 'phat-am/am-van', 'bai-3/noi']) { await at(p, h); await p.waitForTimeout(150); assert.equal(await p.evaluate(() => window.asked), 0, h); }
      clean(p);
    },
    'bốn thanh: 7 âm × 4 thanh, đọc giống mẫu thì gần mẫu; đọc thanh khác thì nhắc chỉnh; vẽ đủ hai đường': async () => {
      const p = await open(); await at(p, 'phat-am');
      const all = await p.evaluate(async () => { const out = []; for (const [b] of TT.TONE_BASES) for (const t of [1, 2, 3, 4]) { const x = await TT.readSample({ syl: b + t }); out.push([b + t, TT.checkTone(x, t, 262).state, TT.checkTone(x, t).state]); } return out; });
      assert.equal(all.length, 28); assert.deepEqual(all.filter(x => x[1] !== 'gan' || x[2] === 'chinh' || x[2] === 'chua-du'), []);
      await p.click('[data-act=pa-tone][data-t="2"]'); is(await record(p, 'audio/am/ba4.mp3'), 'Nên chỉnh'); assert.match(await p.innerText('.take'), /đi xuống/); assert.equal(await p.locator('.take path.mau').count(), 1); assert.equal(await p.locator('.take path.ban').count(), 1);
      assert.match(await p.innerText('#pa-bao'), /Nên chỉnh/); is(await record(p, 'audio/am/ba2.mp3'), 'Gần với mẫu'); assert.match(await p.innerText('#phan'), /chỉ là gợi ý/); assert.doesNotMatch(await p.innerText('#man-hinh'), /\d\s*%/); clean(p);
    },
    'im lặng, nhiễu, tiếng máy, quá ngắn: báo chưa đủ tín hiệu, không ghi gì vào tiến độ hay sổ lỗi sai': async () => {
      const p = await open(); await at(p, 'phat-am');
      for (const [w, re] of [['im', /không nghe thấy/], ['nhieu', /ồn|chưa rõ/], ['bip', /tiếng máy|chưa rõ/]]) { is(await record(p, w), 'Chưa đủ tín hiệu'); assert.match(await p.innerText('.take p'), re); }
      is(await record(p, 'audio/am/ba1.mp3', '[data-act=pa-rec]', 20), 'Chưa đủ tín hiệu'); assert.deepEqual(await log(p), []);
      await at(p, 'bai-3/noi'); for (const w of ['im', 'nhieu', 'bip']) { is(await record(p, w, '[data-act=rec]'), 'Chưa đủ tín hiệu'); assert.match(await p.innerText('#noi .cnt'), /Đã xem/); }
      assert.deepEqual(await log(p), []); await p.goto(url + '#loi-sai'); assert.doesNotMatch(await p.innerText('#man-hinh'), /phat-am/); clean(p);
    },
    'ghi lại, tải lại trang, hai tab: mỗi mục một lượt; tự xác nhận và kết quả đo ghi riêng': async () => {
      const p = await open(); await at(p, 'phat-am'); assert.ok(await p.locator('[data-act=pa-self]').isDisabled(), 'chưa nghe mẫu thì chưa xác nhận được');
      await p.click('[data-act=pa-play]'); await p.waitForSelector('[data-act=pa-self]:enabled'); await p.click('[data-act=pa-self]'); assert.deepEqual(await log(p), [['phat-am', 'phat-am/ba1', 'PRACTICED', 'Tự xác nhận']]); assert.match(await p.innerText('#pa .cnt'), /Tự xác nhận/);
      await record(p, 'audio/am/ba1.mp3'); await record(p, 'audio/am/ba1.mp3'); assert.deepEqual(await log(p), [['phat-am', 'phat-am/ba1', 'PRACTICED', 'Máy: gần mẫu']]);
      await p.reload(); await p.waitForSelector('#pa .card'); assert.match(await p.innerText('#pa .cnt'), /gần mẫu/); assert.equal(await p.locator('.take, [data-act=pa-compare]').count(), 0, 'tải lại thì bản ghi mất');
      const q = await p.context().newPage(); await q.addInitScript(MIC); await q.goto(url + '#phat-am'); await q.waitForSelector('#pa .card'); await record(q, 'audio/am/ba4.mp3'); await record(p, 'audio/am/ba1.mp3');
      assert.equal((await log(p)).length, 1); assert.equal((await log(p))[0][3], 'Máy: gần mẫu', 'lần sau chưa gần mẫu không xóa lần đã đạt');
      const s = await p.evaluate(() => JSON.stringify(localStorage)); assert.doesNotMatch(s, /blob:|webm|data:audio/); clean(p);
    },
    'không có micro, bị từ chối: báo rõ, vẫn nghe mẫu và tự xác nhận được': async () => {
      for (const [err, msg] of [['NotFoundError', 'không có micro'], ['NotAllowedError', 'chưa cho trang dùng micro']]) {
        const p = await open({}, p => p.addInitScript(e => { navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException('x', e)); }, err)); await at(p, 'phat-am'); await p.click('[data-act=pa-rec]'); await p.waitForSelector('text=' + msg);
        await p.click('[data-act=pa-play]'); await p.waitForSelector('[data-act=pa-self]:enabled'); await p.click('[data-act=pa-self]'); assert.equal((await log(p)).length, 1); clean(p);
      }
      const p = await open({}, p => p.addInitScript(() => { delete window.MediaRecorder; })); await at(p, 'phat-am'); await p.click('[data-act=pa-rec]'); await p.waitForSelector('text=chưa ghi âm được'); clean(p);
    },
    'trình duyệt không giải mã được bản ghi: vẫn nghe lại được, vẫn tính là đã ghi âm': async () => {
      const p = await open({}, p => p.addInitScript(() => { delete window.OfflineAudioContext; delete window.webkitOfflineAudioContext; })); await at(p, 'phat-am'); is(await record(p, 'audio/am/ba1.mp3'), 'Chưa đủ tín hiệu'); assert.match(await p.innerText('.take'), /nghe lại và tự so/); assert.equal(await p.locator('[data-act=pa-compare]').count(), 1); assert.equal((await log(p))[0][3], 'Ghi âm'); clean(p);
    },
    'bấm hai lần, đổi mục lúc đang xin quyền, đổi mục và chuyển trang khi đang ghi: không sót micro nào': async () => {
      const p = await open(); await at(p, 'phat-am'); await p.evaluate(() => { window.wait = 400; window.mic = 'audio/am/ba1.mp3'; }); await p.dblclick('[data-act=pa-rec]'); await p.waitForSelector('[data-act=pa-rec]:has-text("Dừng")'); assert.equal(await p.evaluate(() => window.asked), 1); assert.equal(await live(p), 1);
      await p.click('[data-act=pa-tone][data-t="3"]'); assert.equal(await live(p), 0, 'đổi thanh khi đang ghi');
      await p.click('[data-act=pa-rec]'); await p.click('[data-act=pa-base][data-b="da"]'); await p.waitForTimeout(900); assert.equal(await live(p), 0, 'đổi âm khi đang xin quyền'); assert.equal(await p.locator('[data-act=pa-rec]:has-text("Dừng")').count(), 0);
      await p.evaluate(() => { window.wait = 0; }); for (const go of ['phat-am/bien-dieu', 'trang-chu']) { await at(p, 'phat-am'); await p.click('[data-act=pa-rec]'); await p.waitForSelector('[data-act=pa-rec]:has-text("Dừng")'); await p.evaluate(h => { location.hash = h; }, go); await p.waitForTimeout(200); assert.equal(await live(p), 0, go); }
      await at(p, 'phat-am'); await p.click('[data-act=pa-rec]'); await p.waitForSelector('[data-act=pa-rec]:has-text("Dừng")'); await p.click('[data-act=pa-play]'); assert.equal(await live(p), 0, 'mở câu mẫu khi đang ghi thì dừng ghi'); assert.match(await p.innerText('#pa .hint'), /dừng ghi/); assert.deepEqual(await log(p), []); clean(p);
    },
    'quên bấm dừng: tự dừng sau 5 giây; ẩn trang khi đang ghi: tắt micro': async () => {
      const p = await open(); await at(p, 'phat-am'); await p.evaluate(() => { window.mic = 'audio/am/ba1.mp3'; }); await p.click('[data-act=pa-rec]'); await p.waitForSelector('.take', { timeout: 9000 }); assert.equal(await live(p), 0); is(await p.innerText('.take h3'), 'Gần với mẫu');
      await p.click('[data-act=pa-rec]'); await p.waitForSelector('[data-act=pa-rec]:has-text("Dừng")'); await p.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }); assert.equal(await live(p), 0); assert.match(await p.innerText('#pa .hint'), /chuyển sang màn hình khác/); clean(p);
    },
    'biến điệu: 你好, 很好, 不, 一 đọc đúng thì không bị nhắc thành thanh gốc; đọc câu khác thì báo chưa khớp': async () => {
      const p = await open({ viewport: DESK }); await at(p, 'phat-am/bien-dieu'); assert.match(await p.innerText('#pa .says'), /你 viết thanh 3.*thanh 2/);
      const f = await p.evaluate(() => TT.SANDHI.map(g => g.items.map(([s, z]) => TT.audio.file(s === 'tu' ? { word: z } : { sentence: z }))));
      for (const [i, g] of f.entries()) { await p.click(`[data-act=pa-group][data-i="${i}"]`); for (const j of i < 3 ? [0, 2] : [0]) { await p.click(`[data-act=pa-item][data-i="${j}"]`); const h = await record(p, g[j]); assert.match(h, /gần với mẫu|chưa chắc/i, `${i}-${j}: ${await p.innerText('.take')}`); } }
      await p.click('[data-act=pa-group][data-i="0"]'); await p.click('[data-act=pa-item][data-i="2"]'); is(await record(p, f[1][3]), 'Chưa đủ tín hiệu'); assert.match(await p.innerText('.take'), /chưa khớp với câu mẫu|ngắn quá/); clean(p);
    },
    'thanh mẫu, vận mẫu: nói rõ chưa tự chấm, không đưa ra nhận xét đúng hay chưa': async () => {
      const p = await open(); await at(p, 'phat-am/am-van'); assert.match(await p.innerText('#pa'), /chưa tự chấm/); assert.equal(await p.locator('[data-act=pa-pair]').count(), 11);
      is(await record(p, 'audio/am/pa4.mp3'), 'Tự nghe đối chiếu'); assert.match(await p.innerText('.take'), /chưa chấm được/); assert.equal((await log(p))[0][3], 'Ghi âm'); clean(p);
    },
    'nói trong bài HSK 1, 2, 3: nhận xét câu, đóng vai không lộ chữ trước khi nghe mẫu, có gợi ý đổi thanh': async () => {
      const p = await open();
      for (const id of ['bai-3', 'hsk2-6', 'hsk3-5']) { await at(p, id + '/noi'); const f = await p.evaluate(id => TT.audio.file({ sentence: TT.LESSONS.find(l => l.id === id).dialog.lines[0][1] }), id); is(await record(p, f, '[data-act=rec]'), 'Gần với mẫu'); assert.ok(await p.locator('.syls li').count()); assert.match(await p.innerText('#noi .cnt'), /Đã ghi âm/); }
      await at(p, 'bai-3/noi'); await p.click('[data-act=say-mode][data-m=vai]'); const f = await p.evaluate(() => TT.audio.file({ sentence: TT.LESSONS[2].dialog.lines[0][1] })); is(await record(p, f, '[data-act=rec]'), 'Gần với mẫu'); assert.equal(await p.locator('.syls, #noi .zh').count(), 0);
      assert.deepEqual((await log(p)).filter(e => e[2] !== 'PRACTICED'), []); clean(p);
    },
    'nói lại câu cũ vào hôm sau: ngày mới có lượt riêng, ghi đúng là tự xác nhận hay máy đo': async () => {
      const p = await open(), day = d => p.clock.setFixedTime(new Date(2027, 0, d, 9)), say = '[data-act=say-done]', hear = async () => { await p.click('#noi .hear'); await p.waitForSelector(say + ':enabled'); };
      const f = await p.evaluate(() => TT.audio.file({ sentence: TT.LESSONS[2].dialog.lines[0][1] })), notes = async () => (await log(p)).filter(e => e[0] === 'noi').map(e => e[3]);
      await day(4); await at(p, 'bai-3/noi'); await hear(); is(await record(p, f, '[data-act=rec]'), 'Gần với mẫu'); assert.deepEqual(await notes(), ['Máy: gần mẫu']);
      await day(5); await p.reload(); await p.waitForSelector(say + ':enabled'); await p.click(say); assert.deepEqual(await notes(), ['Máy: gần mẫu', 'Tự xác nhận']); assert.ok(await p.locator(say).isDisabled());
      await day(6); await p.reload(); is(await record(p, f, '[data-act=rec]'), 'Gần với mẫu'); assert.deepEqual(await notes(), ['Máy: gần mẫu', 'Tự xác nhận', 'Máy: gần mẫu']); clean(p);
    },
    'mất mạng nên không tải được mẫu: không đoán bừa': async () => {
      let dead = false; const p = await open({}, p => p.route(/audio\/cau/, r => (dead ? r.abort() : r.continue()))); await at(p, 'bai-3/noi'); dead = true; is(await record(p, 'audio/am/hao3.mp3', '[data-act=rec]'), 'Chưa chắc'); assert.match(await p.innerText('.take'), /chưa tải được câu mẫu/); clean(p);
    },
    'bàn phím, 320 px, máy tính, nền sáng và tối: không tràn ngang, axe không báo lỗi trước và sau khi có kết quả': async () => {
      for (const viewport of [PHONE, DESK]) for (const colorScheme of ['light', 'dark']) {
        const p = await open({ viewport, colorScheme }), check = async where => { assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'tràn ngang: ' + where); await p.evaluate(fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8')); const v = await p.evaluate(async () => (await axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] })).violations.map(x => x.id + ' ' + x.nodes[0].target)); assert.deepEqual(v, [], `${where} ${viewport.width} ${colorScheme}`); };
        for (const h of ['phat-am', 'phat-am/bien-dieu', 'phat-am/am-van']) { await at(p, h); await check(h); }
        await at(p, 'phat-am'); await p.focus('[data-act=pa-tone][data-t="4"]'); await p.keyboard.press('Enter'); assert.equal(await p.evaluate(() => document.activeElement.dataset.t), '4', 'vẽ lại thì giữ chỗ đang đứng'); await record(p, 'audio/am/ba2.mp3'); assert.equal(await p.evaluate(() => document.activeElement.dataset.act), 'pa-compare'); await check('kết quả một tiếng');
        await at(p, 'bai-3/noi'); await record(p, await p.evaluate(() => TT.audio.file({ sentence: TT.LESSONS[2].dialog.lines[0][1] })), '[data-act=rec]'); await check('kết quả cả câu'); clean(p); await p.context().close();
      }
    },
    'micro giả của Chromium đọc từ file: đi trọn đường thu âm của trình duyệt': async () => {
      const f = path.join(require('node:os').tmpdir(), `mic-${process.pid}.wav`), p0 = await open(), pcm = await p0.evaluate(async () => { const x = await TT.readSample({ syl: 'hao4' }); return { rate: x.rate, s: Array.from(x.samples, v => Math.round(Math.max(-1, Math.min(1, v)) * 32767)) }; });
      const gap = Math.round(pcm.rate * 1.2), body = Buffer.alloc((pcm.s.length + gap) * 2); pcm.s.forEach((v, i) => body.writeInt16LE(v, (i + gap) * 2)); const h = Buffer.alloc(44); h.write('RIFF'); h.writeUInt32LE(36 + body.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(pcm.rate, 24); h.writeUInt32LE(pcm.rate * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(body.length, 40); fs.writeFileSync(f, Buffer.concat([h, body]));
      const b2 = await chromium.launch({ args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', `--use-file-for-fake-audio-capture=${f}%noloop`] });
      try { const p = await b2.newPage(); await p.goto(url + '#phat-am'); await p.click('[data-act=pa-base][data-b="hao"]'); await p.click('[data-act=pa-tone][data-t="4"]'); await p.click('[data-act=pa-rec]'); await p.waitForSelector('.take', { timeout: 9000 }); is(await p.innerText('.take h3'), 'Gần với mẫu'); } finally { await b2.close(); fs.unlinkSync(f); }
    },
  };
  let bad = 0; const queue = Object.entries(tests).filter(([n]) => new RegExp(process.env.CHI || '').test(n));
  await Promise.all([1, 2, 3].map(async () => { for (let t; (t = queue.shift());) { const [n, f] = t; try { await f(); console.log('✔', n); } catch (e) { bad++; console.log('✖', n, '\n   ', (e.stack || e.message).split('\n').filter(x => !/node_modules/.test(x)).join('\n    ').slice(0, 900)); } } }));
  await b.close(); srv.close(); console.log(bad ? bad + ' lỗi' : 'Tất cả đạt'); process.exit(bad ? 1 : 0);
})();

// Bấm thật từng nút nghe trên mọi màn hình, đợi trình duyệt báo đang phát đúng file của nút đó. Chạy trên Chromium.
//   node tests/listen-buttons.js          (PHAN=1/4 để chia việc)
// Nút giống hệt nhau (cùng loại màn, cùng file) chỉ bấm một lần trong mỗi phần việc, các nút lặp vẫn được đếm. Mỗi file được nghe trọn một lần ở tốc độ 16 lần; gặp lại ở nút khác thì chỉ cần bắt đầu phát. Bộ này không đánh giá đọc có hay hay đúng không.
const http = require('node:http'), fs = require('node:fs'), path = require('node:path'), { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..'), TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
  if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  const b = fs.readFileSync(f), m = /bytes=(\d+)-(\d*)/.exec(q.headers.range || ''), h = { 'content-type': TYPE[path.extname(f)] || 'text/plain', 'accept-ranges': 'bytes' };
  if (!m) { r.writeHead(200, { ...h, 'content-length': b.length }); return r.end(b); }
  const a = +m[1], z = m[2] ? +m[2] : b.length - 1; r.writeHead(206, { ...h, 'content-range': `bytes ${a}-${z}/${b.length}`, 'content-length': z - a + 1 }); r.end(b.subarray(a, z + 1));
});
// Ghi lại mọi lần phát. Thẻ audio của trang không nằm trong tài liệu nên phải gắn ở play().
const spy = () => {
  const real = HTMLMediaElement.prototype.play, seen = new WeakSet(); window.__phat = []; window.__xong = new Set(); window.__bam = new Set();
  HTMLMediaElement.prototype.play = function () {
    const o = { src: decodeURI(new URL(this.src).pathname.slice(1)), on: false, end: false, err: '' }; window.__phat.push(o); this.__o = o;
    if (!seen.has(this)) { seen.add(this); for (const [e, f] of [['playing', x => { x.on = true; }], ['ended', x => { x.end = true; }], ['error', x => { x.err = 'lỗi tải'; }]]) this.addEventListener(e, () => f(this.__o), true); } // nghe ở pha bắt, để ghi xong trước khi trang phát câu kế
    const p = real.call(this); p.catch(e => { if (e.name !== 'AbortError') o.err = e.name; }); return p;
  };
  speechSynthesis.getVoices = () => []; // không cho giọng máy che mất file hỏng
};
// Bấm hết nút nghe đang hiện. Trả về [số nút đã bấm, lỗi, số nút lặp].
const press = async ([where, type]) => {
  const ACTS = ['play', 'play-all', 'play-read', 'pa-play', 'chep-hear', 'mock-test', 'mock-hear'], q = ACTS.map(a => `[data-act="${a}"]`).join(','), wait = ms => new Promise(r => setTimeout(r, ms));
  const shown = () => [...document.querySelectorAll(q)].filter(b => !b.disabled && b.getClientRects().length), bad = []; let n = 0, same = 0; TT.audio.rate = 16;
  for (let i = 0; i < shown().length; i++) {
    const b = shown()[i], d = b.dataset, all = d.act === 'play-all' || d.act === 'play-read', name = `${where} ${d.act} ${b.getAttribute('aria-label') || b.textContent.trim()}`;
    if (d.act === 'play') { const id = [type, d.word, d.syl, d.sentence].join('|'); if (__bam.has(id)) { same++; continue; } __bam.add(id); } n++;
    if (!(b.getAttribute('aria-label') || b.textContent.trim())) bad.push(name + ': nút không có tên');
    const want = d.act === 'play' ? TT.audio.file(d.word ? { word: d.word } : d.syl ? { syl: d.syl } : { sentence: d.sentence }) : null, from = __phat.length; b.click();
    let o; for (let t = 0; t < 700; t++) { o = __phat[from]; if (o?.err || (o?.on && (o.end || (!all && __xong.has(o.src))))) break; await wait(5); }
    if (!o) bad.push(name + ': bấm mà không phát gì'); else if (o.err) bad.push(`${name}: ${o.src} ${o.err}`); else if (!o.on) bad.push(`${name}: ${o.src} không bắt đầu phát`);
    else if (want && o.src !== want) bad.push(`${name}: phát ${o.src}, đúng ra là ${want}`); else if (!o.end && !__xong.has(o.src)) bad.push(`${name}: ${o.src} không phát hết`); else __xong.add(o.src);
    if (all) { for (let t = 0; t < 400 && __phat.length < from + 2; t++) await wait(5); if (__phat.length < from + 2) bad.push(name + ': không sang câu thứ hai'); }
    TT.audio.stop();
  }
  return [n, bad, same];
};

// Làm một bước để tới màn kế: lật thẻ, chọn đại một đáp án, chấm, xem đáp án, sang câu. Trả về false khi hết.
const step = async () => {
  const $ = q => [...document.querySelectorAll('main ' + q)].find(b => !b.disabled && b.getClientRects().length), hit = q => { const b = $(q); b?.click(); return !!b; };
  const ok = hit('[data-act=next]') || hit('[data-act=know][data-ok="1"]') || hit('[data-act=flip]') || hit('[data-act=pick]') || hit('[data-act=task-next]') || hit('[data-act=task-show]') || (() => {
    for (let b; (b = $('[data-act=tile]')); ) b.click();
    const i = $('#go'); if (i) { i.value = 'x'; i.dispatchEvent(new Event('input', { bubbles: true })); }
    return hit('[data-act=task-check]') || hit('[data-act=chep-skip]');
  })();
  TT.audio.stop(); await new Promise(r => setTimeout(r, 10)); return ok;
};

(async () => {
  await new Promise(r => srv.listen(0, r)); const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }), p = await b.newPage({ viewport: { width: 1100, height: 900 } }), errs = [];
  p.on('pageerror', e => errs.push(String(e))); await p.addInitScript(spy); await p.goto(`http://localhost:${srv.address().port}/`); await p.waitForSelector('main h1');
  const routes = await p.evaluate(async () => {
    await TT.needPhrases(); const kinds = Object.keys(TT.DICT);
    // [đường dẫn, nhóm]: một bài và các từ của bài đó nằm cùng nhóm, để không nghe lại cùng một câu ở nhiều phần việc.
    const top = ['trang-chu', 'on-tap', 'xep-cap', 'thong-ke', 'tu-vung', 'cum-tu', 'phat-am', 'phat-am/bien-dieu', 'phat-am/am-van', 'thi-thu', ...TT.LEVELS.slice(1).flatMap(v => ['thi-' + v.id, 'thi-thu/' + v.id]), ...TT.INTRO.map(l => l.id)].map((r, i) => [r, i]);
    return [...top, ...TT.LESSONS.flatMap((l, i) => [...['', 'the', ...TT.PARTS.filter(Boolean), 'nghe', 'noi', 'doc', 'viet', ...kinds.map(k => 'chep/' + k)].map(x => l.id + (x && '/' + x)), ...l.words.map(w => 'tu-vung/' + encodeURIComponent(w[0]))].map(r => [r, i])), ...TT.PHRASES.map((x, i) => ['cum-tu/' + x.id, i])];
  });
  const [part, parts] = (process.env.PHAN || '1/1').split('/').map(Number), bad = [], files = {}; let n = 0, same = 0, empty = [];
  const typeOf = r => r.replace(/^(tu-vung|cum-tu)\/.*/, '$1/…').replace(/^(bai|hsk\d|giao-tiep)[^/]*/, '$1…');
  for (const [r, i] of routes) {
    if (i % parts !== part - 1) continue;
    await p.evaluate(async h => { const m = document.querySelector('main'); m.dataset.cu = '1'; const old = m.firstElementChild; location.hash = h; for (let t = 0; t < 400 && m.firstElementChild === old; t++) await new Promise(r => setTimeout(r, 5)); await new Promise(r => setTimeout(r, 30)); }, r);
    const go = async tag => { const [k, e, x] = await p.evaluate(press, [r + tag, typeOf(r)]); n += k; same += x; bad.push(...e); return k + x; };
    let k = await go('');
    if (r.startsWith('phat-am')) for (let x = 0; ; x++) { // từng lựa chọn của màn luyện phát âm
      const c = await p.evaluate(x => { const b = [...document.querySelectorAll('#pa .choice')][x]; b?.click(); return b?.textContent; }, x); if (!c) break; k += await go(' ' + c.trim());
      if (/bien-dieu|am-van/.test(r)) for (let y = 0; y < 12; y++) { const g = await p.evaluate(([x, y]) => { const B = [...document.querySelectorAll('#pa .choices')], a = B[0].querySelectorAll('.choice'), b = B[1].querySelectorAll('.choice'); if (x >= a.length || !b[y]) return ''; b[y].click(); return b[y].textContent; }, [x, y]); if (!g) break; k += await go(' ' + g.trim()); }
    }
    if (/\/(the|doc|viet|kiem-tra|chep\/\w+)$/.test(r)) for (let x = 1; x < 120 && await p.evaluate(step); x++) k += await go(` bước ${x}`); // nút chỉ hiện giữa chừng
    if (!k) empty.push(r);
  }
  // Đề thi thử: vào thi thật, bấm nghe ở từng câu của phần Nghe.
  for (const [i, v] of ['hsk1', 'hsk2', 'hsk3'].entries()) if (i % parts === part - 1) {
    await p.evaluate(h => { location.hash = h; }, 'thi-thu/' + v); await p.waitForSelector('[data-act=mock-start]'); await p.click('[data-act=mock-start]'); await p.waitForSelector('[data-act=mock-hear]'); let c = 0;
    for (; await p.locator('[data-act=mock-hear]').count(); c++) {
      const [k, e] = await p.evaluate(press, [`thi-thu/${v} câu ${c + 1}`, 'thi']); n += k; bad.push(...e);
      if (!await p.evaluate(() => { const b = document.querySelector('[data-act=mock-next]:not([disabled])'), was = document.querySelector('.mk-question').textContent; b?.click(); return !!b && document.querySelector('.mk-question').textContent !== was; })) { c++; break; }
    }
    if (c < 15) bad.push(`thi-thu/${v}: chỉ thấy ${c} câu nghe`);
  }
  const done = await p.evaluate(() => __xong.size); await b.close(); srv.close();
  const kinds = {}; for (const r of empty) { const t = typeOf(r); kinds[t] = (kinds[t] || 0) + 1; }
  for (const x of bad) console.log('✘ ' + x); for (const e of errs) console.log('✘ lỗi trang ' + e);
  console.log(`phần ${part}/${parts}: bấm ${n} nút (thêm ${same} nút lặp), nghe trọn ${done} file, ${bad.length} nút hỏng, ${errs.length} lỗi trang. Màn không có nút nghe: ${JSON.stringify(kinds)}`); process.exit(bad.length || errs.length || !n ? 1 : 0);
})();

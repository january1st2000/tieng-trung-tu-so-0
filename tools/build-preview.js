// Đóng gói trang vào một thư mục ít file: gộp hơn 450 file âm thanh thành vài gói.  node tools/build-preview.js <thư mục ra>
// Trang chính không cần bước này, chỉ dùng khi nơi chứa giới hạn số file.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), out = path.resolve(process.argv[2]);
for (const f of ['css/style.css', 'css/mock.css', 'css/speech.css', 'css/handwriting.css', 'css/pieces.css', 'css/fill.css', 'vendor/hanzi-writer.min.js', 'vendor/hanzi-writer-LICENSE.txt', 'vendor/ARPHICPL.txt', ...fs.readdirSync(path.join(root, 'fonts')).map(f => 'fonts/' + f), ...[...require('./content-files.js'), 'strokes', 'strokes-hsk1', 'strokes-hsk2', 'strokes-hsk3', 'word-info', 'core', 'handwriting', 'pieces', 'pinyin-fill', 'store', 'sync-config', 'sync-core', 'sync', 'page-sync', 'learn', 'record', 'plan', 'phrases', 'content-phrases', 'audio', 'pitch', 'speech', 'speech-items', 'speech-marks', 'mic', 'speech-view', 'street', 'quiz', 'dictation', 'skills', 'pages', 'mock-bank', 'mock', 'page-mock', 'page-settings', 'page-stats', 'page-words', 'page-phrases', 'page-mistakes', 'page-today', 'page-speech', 'page-handwriting', 'page-pieces', 'page-fill', 'app'].map(x => `js/${x}.js`)]) {
  fs.mkdirSync(path.dirname(path.join(out, f)), { recursive: true }); fs.copyFileSync(path.join(root, f), path.join(out, f));
}
fs.mkdirSync(path.join(out, 'audio'), { recursive: true });
const index = {};
const LIMIT = 24e6, names = []; // nơi chứa giới hạn 32 MB một file nên gói lớn phải chia
for (const d of ['am', 'tu', 'cau']) {
  let at = 0, parts = [], part = 1;
  const flush = () => { const name = part > 1 ? `${d}-${part}` : d; names.push(name); fs.writeFileSync(path.join(out, 'audio', name + '.mp3'), Buffer.concat(parts)); at = 0; parts = []; part++; };
  for (const f of fs.readdirSync(path.join(root, 'audio', d)).sort()) { const b = fs.readFileSync(path.join(root, 'audio', d, f)); if (at + b.length > LIMIT) flush(); index[`audio/${d}/${f}`] = [part > 1 ? `${d}-${part}` : d, at, b.length]; at += b.length; parts.push(b); }
  flush();
}
fs.writeFileSync(path.join(out, 'js/pack.js'), `/* Sinh tự động bởi tools/build-preview.js: vị trí từng âm thanh trong gói. */
{
  const INDEX = ${JSON.stringify(index)};
  const packs = {}, loading = {};
  const load = d => (loading[d] ||= fetch('audio/' + d + '.mp3').then(r => { if (!r.ok) throw Error('Không tải được âm thanh'); return r.blob(); }).then(b => (packs[d] = b), e => { delete loading[d]; throw e; }));
  const cut = ([d, at, n]) => URL.createObjectURL(packs[d].slice(at, at + n, 'audio/mpeg')), done = {};
  // Đã tải gói thì trả về đường dẫn ngay, chưa thì trả về Promise.
  globalThis.TT.PACK = { url: f => { const i = INDEX[f]; return !i ? Promise.reject(Error(f)) : packs[i[0]] ? (done[f] ||= cut(i)) : load(i[0]).then(() => (done[f] ||= cut(i))); } };
  for (const d of ${JSON.stringify(names)}) load(d).catch(() => {});
}
`);
fs.writeFileSync(path.join(out, 'index.html'), fs.readFileSync(path.join(root, 'index.html'), 'utf8').replace('<script src="js/audio.js">', '<script src="js/pack.js"></script>\n<script src="js/audio.js">'));

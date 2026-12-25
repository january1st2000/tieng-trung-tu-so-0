// Đóng gói cho nơi giới hạn số tệp. Trang chính vẫn dùng từng MP3 riêng.
// node tools/build-preview.js <thư mục ra>
const fs = require('node:fs'), path = require('node:path');
const root = path.join(__dirname, '..'), out = path.resolve(process.argv[2]);
if (out === root) throw Error('Hãy chọn thư mục khác thư mục mã nguồn');
const content = require('./content-files.js');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
// Lấy trực tiếp tài nguyên tĩnh để khi thêm màn mới không sót mã hoặc CSS.
const assets = new Set(Array.from(html.matchAll(/(?:src|href)="((?:css|js|vendor)\/[\w.-]+\.(?:js|css))"/g), m => m[1]));
for (const name of content) if (!assets.has('js/' + name + '.js')) throw Error('Cần chạy npm run course:sync');
for (const f of ['vendor/hanzi-writer-LICENSE.txt', 'vendor/ARPHICPL.txt', ...fs.readdirSync(path.join(root, 'fonts')).map(f => 'fonts/' + f)]) assets.add(f);
// Những tệp được nạp theo yêu cầu, không nằm trong thẻ script ban đầu.
assets.add('js/content-phrases.js');
assets.add('js/speech-marks.js');
for (const v of globalThis.TT.COURSE) if (v.published && v.id !== 'lam-quen') assets.add('js/strokes-' + v.id + '.js');
for (const f of assets) {
  fs.mkdirSync(path.dirname(path.join(out, f)), { recursive: true });
  fs.copyFileSync(path.join(root, f), path.join(out, f));
}
fs.mkdirSync(path.join(out, 'audio'), { recursive: true });
const index = {}, LIMIT = 4 * 1024 * 1024;
for (const dir of ['am', 'tu', 'cau']) {
  let at = 0, parts = [], part = 1;
  const name = () => part === 1 ? dir : dir + '-' + part;
  const flush = () => {
    if (!parts.length) return;
    fs.writeFileSync(path.join(out, 'audio', name() + '.mp3'), Buffer.concat(parts));
    at = 0; parts = []; part++;
  };
  for (const f of fs.readdirSync(path.join(root, 'audio', dir)).sort()) {
    if (!f.endsWith('.mp3')) continue;
    const file = 'audio/' + dir + '/' + f, b = fs.readFileSync(path.join(root, file));
    if (!b.length || b.length > LIMIT) throw Error('Kích thước âm thanh không hợp lệ: ' + file);
    if (at + b.length > LIMIT) flush();
    index[file] = [name(), at, b.length];
    at += b.length;
    parts.push(b);
  }
  flush();
}
const runtime = fs.readFileSync(path.join(__dirname, 'audio-pack.js'), 'utf8');
fs.writeFileSync(path.join(out, 'js/pack.js'), `{\n  const INDEX = ${JSON.stringify(index)};\n${runtime}\n}\n`);
const audio = '<script src="js/audio.js">';
if (!html.includes(audio)) throw Error('Không tìm thấy vị trí nạp bộ phát âm thanh');
fs.writeFileSync(path.join(out, 'index.html'), html.replace(audio, '<script src="js/pack.js"></script>\n' + audio));

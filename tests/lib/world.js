/* Nạp cả phần nội dung và phần tính toán của trang vào một môi trường riêng, để mô phỏng “giáo trình đã đổi” mà không đụng tới bản đang kiểm thử.
 * change(TT) chạy ngay sau khi nạp nội dung, trước mọi phép tính. dir: thư mục của một bản khác của trang. */
const vm = require('node:vm'), fs = require('node:fs'), path = require('node:path');
const ROOT = path.join(__dirname, '..', '..');
const storage = (m = {}) => ({ m, get length() { return Object.keys(m).length; }, key: i => Object.keys(m)[i], getItem: k => m[k] ?? null, setItem(k, v) { m[k] = String(v); }, removeItem(k) { delete m[k]; } });
const world = (change, dir = ROOT) => {
  const c = vm.createContext({ console, structuredClone, URL, atob, btoa, setTimeout, clearTimeout }), has = f => fs.existsSync(path.join(dir, 'js', f + '.js'));
  const load = f => vm.runInContext(fs.readFileSync(path.join(dir, 'js', f + '.js'), 'utf8'), c, { filename: f + '.js' });
  [...require(path.join(dir, 'tools/content-files.js')), 'word-info'].forEach(load);
  if (change) change(vm.runInContext('globalThis.TT', c));
  ['core', 'handwriting', 'pieces', 'pinyin-fill', 'store', 'learn', 'record', 'plan', 'mock-bank', 'mock'].filter(has).forEach(load);
  return vm.runInContext('globalThis.TT', c);
};
// Chuyển một từ sang bài khác, giữ nguyên thẻ của nó: đúng việc sẽ làm ở chặng 2.
const move = (TT, zh, to) => {
  const from = TT.LESSONS.find(l => l.words.some(w => w.zh === zh)), i = from.words.findIndex(w => w.zh === zh);
  TT.LESSONS.find(l => l.id === to).words.push(...from.words.splice(i, 1));
  return from.id;
};
// Đưa giáo trình về đúng bố cục của một ngân hàng đã phát hành, để sau này chuyển từ thật rồi thì phép thử vẫn xuất phát từ bản cũ.
const frozen = id => TT => {
  const c = { TT: {} }; c.globalThis = c; vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'js/mock-bank.js'), 'utf8'), c);
  const b = c.TT.BANKS.find(x => x.id === id), now = Object.fromEntries(TT.LESSONS.flatMap(l => l.words.map(w => [w.zh, w])));
  const kept = new Set(b.lessons.map(x => x[0])); TT.LESSONS.splice(0, TT.LESSONS.length, ...TT.LESSONS.filter(l => kept.has(l.id))); // bài thêm sau bản đó thì bản đó chưa có
  for (const [lesson, , words] of b.lessons) { const l = TT.LESSONS.find(x => x.id === lesson); l.words = words.split(' ').map(zh => b.words[zh] || now[zh]); if (b.skills[lesson]) l.skills = b.skills[lesson]; }
};
module.exports = { world, frozen, move, storage, ROOT };

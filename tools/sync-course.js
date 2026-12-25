// Giữ thẻ script tĩnh để GitHub Pages và bản tải về đều mở được trực tiếp.
const fs = require('node:fs'), path = require('node:path');
const files = require('./content-files'), root = path.join(__dirname, '..');
const html = path.join(root, 'index.html'), old = fs.readFileSync(html, 'utf8');
const block = /<!-- course:start -->[\s\S]*?<!-- course:end -->/;
if (!block.test(old)) throw Error('Thiếu dấu phân cách danh mục trong index.html');
if (new Set(files).size !== files.length) throw Error('Một tệp nội dung được nạp nhiều lần');
const scripts = files.map(f => {
  if (!/^(content|skills-)[a-z0-9-]*$/.test(f) || !fs.existsSync(path.join(root, 'js', f + '.js')))
    throw Error('Tệp nội dung không hợp lệ hoặc còn thiếu: ' + f);
  return `<script src="js/${f}.js"></script>`;
});
const updated = old.replace(block, ['<!-- course:start -->', ...scripts, '<!-- course:end -->'].join('\n'));
if (updated !== old) {
  if (process.argv.includes('--check')) throw Error('Danh mục chưa đồng bộ. Chạy node tools/sync-course.js');
  fs.writeFileSync(html, updated);
}

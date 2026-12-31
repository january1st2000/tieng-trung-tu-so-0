// Ghi lại các ngân hàng đề thi thử đã từng phát hành vào js/mock-bank.js, để lượt thi cũ vẫn dựng lại được đúng đề sau khi giáo trình đổi.
// Chạy lại mỗi khi chuyển từ, sửa câu mẫu, sửa bài nghe hoặc bài đọc: node tools/build-mock-bank.js
// Trước khi phát hành một bản có nội dung mới, phải khóa ngân hàng của bản đang chạy trên mạng:
//   git fetch origin main && node tools/build-mock-bank.js --them <mã commit gộp trên main>
// Lệnh này ghi thêm một dòng vào RELEASED rồi sinh lại js/mock-bank.js. Nó từ chối mọi commit chưa nằm trên origin/main, nên không khóa nhầm một bản chưa phát hành.
const fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process');
const { world, ROOT } = require('../tests/lib/world.js');
// Mỗi dòng khóa cả nội dung và cách sinh đề của phiên bản đó.
// Mốc 3 khóa nội dung của PR #10 trước khi chuyển giáo trình.
const RELEASED = [
  { id: 1, rev: 'd87b444', generator: 1 },
  { id: 2, rev: '69fdc19', generator: 1 },
  { id: 3, rev: 'dd17711', generator: 2 },
  { id: 4, rev: '3bf6b5b', generator: 2 },
];
// Danh sách chọn câu xếp của dd17711. Dùng bộ chấm của đúng commit để
// đóng băng các trật tự khiến bộ sinh đề phải đảo ô, không dùng bộ chấm live.
const poolV2 = '文件 塑料 质量 一样 起床 钥匙 身体 可以 开会 办法 认为 无聊 流利 进步 可爱 数学 季节 城市 司机 习惯 重要 把 被'.split(' ');
function rules(old, generator) {
  if (generator === 1) return {};
  if (generator !== 2) throw Error('Chưa hỗ trợ bộ sinh đề ' + generator);
  const orders = {};
  for (const l of old.LESSONS.filter(l => l.level === 'hsk3')) {
    for (const w of l.words.filter(w => poolV2.includes(w.zh))) {
      const line = w.ex[0];
      orders[w.zh] = [...old.orders(line)];
      if (!orders[w.zh].includes(line.split(' ').map(old.bare).join(' '))) throw Error('Thiếu trật tự gốc: ' + line);
    }
  }
  return { orders };
}
const live = world(), now = Object.fromEntries(live.LESSONS.flatMap(l => l.words.map(w => [w.zh, w]))), same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const bank = ({ id, rev, generator }) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ngan-hang-'));
  try {
    execFileSync('tar', ['-x', '-C', dir], { input: execFileSync('git', ['archive', rev, 'js', 'tools/content-files.js'], { cwd: ROOT, maxBuffer: 1e9 }) });
    const old = world(null, dir), words = {}, skills = {};
    for (const l of old.LESSONS) {
      for (const w of l.words) if (!same(w, now[w.zh]) || old.INFO[w.zh][0] !== live.INFO[w.zh]?.[0]) words[w.zh] = { ...w, lv: old.INFO[w.zh][0] };
      if (!same(l.skills, live.LESSONS.find(x => x.id === l.id)?.skills)) skills[l.id] = l.skills;
    }
    return { id, rev, generator, ...rules(old, generator), lessons: old.LESSONS.map(l => [l.id, l.level, l.words.map(w => w.zh).join(' ')]), words, skills };
  } finally { fs.rmSync(dir, { recursive: true }); }
};
// Chỉ bản đã thật sự lên main mới được khóa: phải là commit gộp nằm trên dòng chính của origin/main.
const released = sha => {
  const git = (...a) => execFileSync('git', a, { cwd: ROOT, encoding: 'utf8' }).trim();
  if (!/^[0-9a-f]{7,40}$/.test(sha || '')) throw Error('Cần mã commit, ví dụ: --them 0123abc');
  const full = git('rev-parse', '--verify', sha + '^{commit}');
  if (!git('rev-list', '--first-parent', '--merges', 'origin/main').split('\n').includes(full)) throw Error(`${sha} không phải commit gộp trên origin/main. Chỉ khóa ngân hàng của bản đã phát hành.`);
  return full.slice(0, 7);
};
module.exports = { bank, released, RELEASED };
if (require.main === module) {
const [flag, sha] = process.argv.slice(2);
if (flag && flag !== '--them') throw Error('Không hiểu ' + flag);
if (flag) {
  const rev = released(sha); if (RELEASED.some(b => b.rev === rev)) throw Error(rev + ' đã có trong RELEASED');
  const id = Math.max(...RELEASED.map(b => b.id)) + 1, line = `  { id: ${id}, rev: '${rev}', generator: 2 },\n`, src = fs.readFileSync(__filename, 'utf8');
  RELEASED.push({ id, rev, generator: 2 }); fs.writeFileSync(__filename, src.replace(/(const RELEASED = \[\n(?: {2}\{.*\n)+)/, '$1' + line));
}
const banks = RELEASED.map(bank);
fs.writeFileSync(path.join(ROOT, 'js/mock-bank.js'), `/* Sinh tự động bởi tools/build-mock-bank.js. Mỗi ngân hàng là bố cục từ của một phiên bản: [bài, cấp, các từ].
 * generator xác định cách sinh đề. Bản 2 lưu cả tập trật tự dùng khi xáo ô.
 * words, skills chỉ chứa phần có nội dung khác bản hiện tại. Dùng để dựng lại đề của lượt thi thử cũ, xem js/mock.js. */
globalThis.TT.BANKS = [
${banks.map(b => '  ' + JSON.stringify(b)).join(',\n')}
];
`);
console.log(banks.map(b => `ngân hàng ${b.id} (${b.rev}, v${b.generator}): ${b.lessons.length} bài, ${Object.keys(b.words).length} từ và ${Object.keys(b.skills).length} bài nghe đọc khác bản hiện tại`).join('\n'));
}

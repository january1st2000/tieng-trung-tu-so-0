// Ghi lại các ngân hàng đề thi thử đã từng phát hành vào js/mock-bank.js, để lượt thi cũ vẫn dựng lại được đúng đề sau khi giáo trình đổi.
// Chạy lại mỗi khi chuyển từ, sửa câu mẫu, sửa bài nghe hoặc bài đọc: node tools/build-mock-bank.js
// Trước khi phát hành một bản có nội dung mới: thêm mã commit của bản đang chạy vào RELEASED rồi chạy file này.
const fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process');
const { world, ROOT } = require('../tests/lib/world.js');
const RELEASED = { 1: 'd87b444', 2: '69fdc19' }; // số ngân hàng → commit trên main
const live = world(), now = Object.fromEntries(live.LESSONS.flatMap(l => l.words.map(w => [w.zh, w]))), same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const banks = Object.entries(RELEASED).map(([id, rev]) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ngan-hang-'));
  try {
    execFileSync('tar', ['-x', '-C', dir], { input: execFileSync('git', ['archive', rev, 'js', 'tools/content-files.js'], { cwd: ROOT, maxBuffer: 1e9 }) });
    const old = world(null, dir), words = {}, skills = {};
    for (const l of old.LESSONS) {
      for (const w of l.words) if (!same(w, now[w.zh]) || old.INFO[w.zh][0] !== live.INFO[w.zh]?.[0]) words[w.zh] = { ...w, lv: old.INFO[w.zh][0] };
      if (!same(l.skills, live.LESSONS.find(x => x.id === l.id)?.skills)) skills[l.id] = l.skills;
    }
    return { id: +id, lessons: old.LESSONS.map(l => [l.id, l.level, l.words.map(w => w.zh).join(' ')]), words, skills };
  } finally { fs.rmSync(dir, { recursive: true }); }
});
fs.writeFileSync(path.join(ROOT, 'js/mock-bank.js'), `/* Sinh tự động bởi tools/build-mock-bank.js. Mỗi ngân hàng là bố cục từ của một bản đã phát hành: [bài, cấp, các từ].
 * words, skills chỉ chứa phần có nội dung khác bản hiện tại. Dùng để dựng lại đề của lượt thi thử cũ, xem js/mock.js. */
globalThis.TT.BANKS = [
${banks.map(b => '  ' + JSON.stringify(b)).join(',\n')}
];
`);
console.log(banks.map(b => `ngân hàng ${b.id}: ${b.lessons.length} bài, ${Object.keys(b.words).length} từ và ${Object.keys(b.skills).length} bài nghe đọc khác bản hiện tại`).join('\n'));

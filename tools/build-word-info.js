// Gắn cấp HSK 2.0 chính thức và từ loại cho từng từ được dạy, ghi ra js/word-info.js.
//   node tools/build-word-info.js <thư mục có L1.txt L2.txt L3.txt> <complete.json>
// L1..L3: github.com/glxxyz/hskhsk.com, data/lists/"HSK Official With Definitions 2012 L1..3.txt" (bản sửa đổi 2012: 150, 150, 300 từ).
// complete.json: github.com/drkameleon/complete-hsk-vocabulary (MIT), chỉ lấy từ loại.
const fs = require('fs'), path = require('path');
for (const f of require('./content-files.js')) require(`../js/${f}.js`);
const [dir, full] = process.argv.slice(2), T = globalThis.TT, words = new Set(T.LESSONS.flatMap(l => l.words.map(w => w.zh)));
const std = {}; for (const n of [1, 2, 3]) for (const x of fs.readFileSync(path.join(dir, `L${n}.txt`), 'utf8').replace(/^\ufeff/, '').trim().split(/\r?\n/)) std[x.split('\t')[0]] ??= n;
// Từ loại gọi theo tên quen thuộc. Mã lạ (tên riêng, thành ngữ…) thì bỏ qua.
const POS = { n: 'danh từ', nr: 'danh từ', ns: 'danh từ', t: 'từ chỉ thời gian', s: 'từ chỉ nơi chốn', f: 'từ chỉ vị trí', v: 'động từ', a: 'tính từ', b: 'tính từ', z: 'tính từ', d: 'phó từ', r: 'đại từ', m: 'số từ', q: 'lượng từ', p: 'giới từ', c: 'liên từ', u: 'trợ từ', y: 'trợ từ', e: 'thán từ', o: 'từ tượng thanh' };
const pos = Object.fromEntries(JSON.parse(fs.readFileSync(full)).map(x => [x.simplified, [...new Set(x.pos.map(p => POS[p[0]] || POS[p]).filter(Boolean))]]));
// Từ loại máy lấy ra không khớp với nghĩa trang đang dạy thì sửa tay ở đây. Đã soát đủ 723 từ ngày 24/12/2026, chưa có giáo viên soát lại. Từ thêm ở chặng 2 so với cột 词性 của đề cương HSK 3.0 ngày 25/12/2026, từ thêm ở chặng 3 ngày 26/12/2026, từ thêm ở đợt 4A ngày 30/12/2026, từ thêm ở đợt 4B ngày 31/12/2026.
const HAND = {
  'lượng từ': '本 刻 角 米 双 一点儿 一下 分 毛 节', 'phó từ': '突然 没 可能 一起 差不多 有点儿 好像', 'giới từ': '离', 'số từ': '几', 'trợ từ': '左右', 'đại từ': '多大 这个 那个 哪个',
  'tính từ': '一样 晴 方便 错 可惜 吵 疼 饿 奇怪 黄 对 晚 有意思 急 好久 不久', 'từ chỉ vị trí': '南', 'từ chỉ thời gian': '每天 过去 一会儿 以前 以后 最后 后天', 'liên từ': '可',
  'động từ': '感兴趣 生气 小心 经过 点菜 买单 打篮球 踢足球 有空 受不了 没事 检票', 'hậu tố': '们 面 员 子', 'tiền tố': '第', 'danh từ, hậu tố': '边', 'số lượng từ': '一些 半天', 'cụm từ': '怎么办 只能 不同 常见 常用', 'động từ, giới từ': '在 给', 'danh từ, động từ': '比赛 变化 影响 表演 运动 进步 计划 包 生活',
  'danh từ': '笔 越南 贵姓 公共汽车 雨伞 西服 电子邮件 黄河 假期 北方 周 公交车 男孩儿 女孩儿 小孩儿 冰激凌 红绿灯 园 季 高铁 银行卡 外卖 电子书', 'câu giao tiếp': '谢谢 再见 不客气 对不起 没关系 不好意思 没问题 恭喜 你好',
};
const hand = {}; for (const [p, ws] of Object.entries(HAND)) for (const w of ws.split(' ')) { if (!words.has(w)) throw Error('không có thẻ ' + w); hand[w] = [p]; }
const info = {}; for (const w of words) { const s = std[w] || 0, p = hand[w] || (pos[w] || []).slice(0, 1); if (s || p.length) info[w] = p.length ? [s, p.join(', ')] : [s]; }
const all = [1, 2, 3].map(n => Object.keys(std).filter(w => std[w] === n));
fs.writeFileSync(path.join(__dirname, '../js/word-info.js'), `/* Sinh tự động bởi tools/build-word-info.js: từ → [cấp theo danh sách HSK chính thức 2012, từ loại]. 0 là không có trong ba cấp đầu. */\nTT.INFO = ${JSON.stringify(info)};\n`);
console.log(all.map((x, i) => `HSK ${i + 1}: ${x.length} từ, chưa có thẻ: ${x.filter(w => !words.has(w)).join(' ') || 'không'}`).join('\n'), '\ncó từ loại:', Object.values(info).filter(x => x[1]).length, 'trên', words.size);
require('./build-hsk3.js'); // ghi thêm cấp HSK 3.0

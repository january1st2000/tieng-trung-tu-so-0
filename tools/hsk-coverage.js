// So giáo trình với danh sách HSK công khai, in ra Markdown.
//   node tools/hsk-coverage.js <complete.json> <thư mục "HSK Grammar" bản 2021>  > docs/audit/HSK_COVERAGE.md
// complete.json: github.com/drkameleon/complete-hsk-vocabulary. Ngữ pháp: github.com/krmanik/HSK-3.0
const fs = require('fs'), path = require('path');
for (const f of require('./content-files.js')) require(`../js/${f}.js`);
const { LESSONS, EXTRA } = globalThis.TT, LV = ['hsk1', 'hsk2', 'hsk3'];
const [vocab, gram] = process.argv.slice(2), list = JSON.parse(fs.readFileSync(vocab));
const out = [], p = (...x) => out.push(...x), pc = (a, b) => (b ? (100 * a / b).toFixed(1).replace('.', ',') + '%' : 'không có'), row = a => `| ${a.join(' | ')} |`, head = a => p(row(a), row(a.map(() => '---')));

/* ---------- Từ vựng ---------- */
// Một số mục trong danh sách gốc viết khác cách trang viết, nhưng là cùng một từ.
const SAME = { 电子邮件: ['电子'], 妈妈: ['妈'], 爸爸: ['爸'], 有点儿: ['有(一)点儿', '有（一）点儿'], 一点儿: ['一点'], 哪儿: ['哪'], 那儿: ['那'], 这儿: ['这'] };
const STD = { 'HSK 2.0 (đề cương cũ, 6 cấp)': 'old-', 'HSK 3.0 (chuẩn 2021, 9 bậc)': 'new-', 'HSK 3.0 (đề cương 2025)': 'newest-' };
const words = LESSONS.flatMap(l => l.words.map(w => ({ ...w, level: l.level, id: l.id }))), taught = new Map(words.map(w => [w.zh, w])), extra = new Set(EXTRA.map(e => e[0]));
const levelOf = (zh, pre) => { const e = list.find(x => x.simplified === zh), l = e?.level.find(x => x.startsWith(pre)); return l ? +l.slice(pre.length) : 0; };
p('# Độ phủ HSK', '', 'File này do `tools/hsk-coverage.js` sinh ra từ nội dung thật của trang. Không sửa tay.', '',
  '## Trang theo chuẩn nào', '',
  'Tên cấp trên trang (HSK 1, HSK 2, HSK 3) theo **HSK 2.0**, đề cương 6 cấp với 150, 300 và 600 từ cộng dồn. Đây là chuẩn mà danh sách từ của trang được dựng theo. **HSK 3.0** có 9 bậc và nhiều từ hơn hẳn ở cùng một số cấp, nên học xong HSK 3 trên trang không có nghĩa là đủ bậc 3 của HSK 3.0. Bảng dưới tính riêng từng chuẩn, không trộn.', '',
  '## Nguồn', '',
  '- Từ vựng: `drkameleon/complete-hsk-vocabulary` trên GitHub, giấy phép MIT, có nhãn cấp cho cả đề cương cũ, bản 2021 và bản 2025. Lấy ngày 24/12/2026. Đây là bản cộng đồng tổng hợp, không phải file phát hành chính thức.',
  '- Ngữ pháp: `krmanik/HSK-3.0` trên GitHub, bản chữ nhận dạng từ file PDF tiêu chuẩn 2021 do Bộ Giáo dục Trung Quốc công bố. Lấy ngày 24/12/2026.',
  '- Ngữ pháp HSK 2.0: **CHƯA XÁC MINH**. Không tìm được danh sách dạng dữ liệu có nguồn rõ ràng, nên không tính tỉ lệ.', '');
p('## Từ dạy trên trang', '');
head(['Cấp trên trang', 'Từ được giới thiệu', 'Từ duy nhất', 'Từ lặp ở hai bài']);
for (const lv of LV) { const ws = words.filter(w => w.level === lv).map(w => w.zh); p(row([lv.toUpperCase().replace('HSK', 'HSK '), ws.length, new Set(ws).size, ws.length - new Set(ws).size])); }
p(row(['Cộng', words.length, taught.size, words.length - taught.size]), '', `Ngoài ra có ${extra.size} từ phụ chỉ có chú thích khi bấm vào (tên riêng, từ ghép, từ nối), không tính là từ được dạy.`, '');
for (const [name, pre] of Object.entries(STD)) {
  p(`## Từ vựng so với ${name}`, '');
  head(['Cấp trên trang', 'Từ duy nhất', 'Đúng cấp', 'Thuộc cấp thấp hơn', 'Thuộc cấp cao hơn', 'Không có trong danh sách']);
  LV.forEach((lv, i) => { const ls = words.filter(w => w.level === lv).map(w => levelOf(w.zh, pre)); p(row([`HSK ${i + 1}`, ls.length, ls.filter(x => x === i + 1).length, ls.filter(x => x && x <= i).length, ls.filter(x => x > i + 1).length, ls.filter(x => !x).length])); });
  p('');
  head(['Cấp của danh sách', 'Số từ trong danh sách', 'Trang có dạy', 'Độ phủ', 'Còn thiếu']);
  const miss = {};
  [1, 2, 3].forEach(n => {
    const ws = list.filter(x => x.level.includes(pre + n)).map(x => x.simplified), at = z => taught.has(z) || Object.entries(SAME).some(([k, v]) => v.includes(z) && taught.has(k));
    miss[n] = ws.filter(z => !at(z)); p(row([n, ws.length, ws.length - miss[n].length, pc(ws.length - miss[n].length, ws.length), miss[n].length]));
  });
  p('', ...[1, 2, 3].map(n => `Thiếu ở cấp ${n}: ${miss[n].length ? miss[n].slice(0, 60).join('、') + (miss[n].length > 60 ? ` … và ${miss[n].length - 60} từ nữa` : '') : 'không thiếu từ nào'}.\n`));
}

/* ---------- Ngữ pháp ---------- */
// D: có mục giảng riêng ở bài nêu tên. M: giảng một phần, hoặc chỉ một vài thành phần của mục đó. Mục không ghi ở đây thì dò câu mẫu: gặp thì là T, không gặp thì là K.
const TAUGHT = {
  一: { D: '03:bai-7 05:bai-12 07:bai-4,hsk2-11 08:bai-8 10:hsk2-4,hsk2-12 14:bai-3,bai-11 15:hsk2-2 16:bai-9 17:hsk2-12 18:hsk2-11 20:bai-5,hsk3-26 23:bai-8 27:bai-5 28:bai-6 30:bai-10 33:bai-1,hsk3-16 35:hsk3-25 36:bai-2 37:bai-5 38:hsk2-11 40:hsk3-20 42:bai-11 43:hsk2-1,hsk3-17 45:bai-1 47:hsk2-9 48:hsk3-16 01:hsk3-1,hsk3-21',
    M: '02:hsk3-5 04:bai-4 06:bai-8 09:bai-10 11:bai-11,hsk2-16 12:hsk2-14 13:hsk2-15 19:hsk2-9 21:hsk2-4,hsk2-17 22:bai-1,hsk2-9 34:hsk3-10 41:hsk2-4 44:bai-6 46:bai-4' },
  二: { D: '01:hsk2-7,hsk3-5 09:hsk2-11 11:hsk2-17 12:hsk2-6,hsk2-17 17:hsk3-4,hsk3-7 20:hsk3-4 23:hsk2-14 24:hsk2-2 26:hsk2-1 27:hsk2-6 29:hsk3-27 31:hsk2-17,hsk3-11 32:hsk2-10 33:hsk2-16 44:hsk2-7 46:hsk3-1 47:hsk2-13 49:hsk2-13,hsk3-6 51:hsk2-17,hsk3-11 52:hsk2-17 53:hsk2-11,hsk3-14 56:hsk3-1 58:hsk2-11,hsk3-3,hsk3-14 59:hsk3-3 60:hsk2-10 61:hsk2-1 62:hsk2-12,hsk3-19 65:hsk2-15,hsk3-27 66:hsk3-7 68:hsk3-4 69:hsk3-18 70:hsk2-16 71:hsk2-10 81:hsk3-12',
    M: '06:hsk3-24 13:hsk3-5,hsk3-25 15:hsk3-28 25:hsk3-23 30:hsk2-15,hsk3-7,hsk3-27 34:hsk2-9,hsk3-25 64:hsk3-27 75:hsk3-5' },
  三: { D: '16:hsk2-14,hsk3-19 24:hsk2-14 28:hsk3-29 38:hsk3-29 42:hsk3-28 48:hsk3-19 53:hsk3-13 54:hsk3-30 55:hsk3-30 57:hsk3-6,hsk3-8,hsk3-29 71:hsk3-4',
    M: '08:hsk2-17 14:hsk3-4 25:hsk3-4 27:hsk3-30 34:hsk3-20 46:hsk3-6 49:hsk3-10,hsk3-13 51:hsk2-17 63:hsk3-1 64:hsk2-12,hsk3-19' },
};
// Dấu hiệu để dò câu mẫu của các mục không giảng riêng. Mục thành phần câu cơ bản (chủ ngữ, vị ngữ, câu kể…) câu nào cũng có nên để '.'.
const HINT = { 一: { 24: '.', 25: '.', 26: '.', 29: '.', 31: '.', 32: '.', 39: '也' },
  二: { '02': '应该|该', '03': '愿意', '04': '看看|试试|想想|听听|说说|等等|休息休息|(.)一\\1', '05': '为什么|怎么样|多久', '07': '这么|那么|这样|那样', '08': '慢慢|好好|高高|长长|大大|小小|高高兴兴|干干净净', 10: '[层封件条位]', 14: '全|一共|只', 16: '经常|又|重新|老是', 18: '故意', 19: '必须|好像|一定|也许|差不多', 21: '当', 22: '往', 28: '为', 35: '的话|等', 36: '喂', 37: '.', 38: '.', 39: '.', 40: '.', 41: '.', 42: '不一会儿', 43: '什么的', 45: '还是[^？]*吧', 48: '今天星期|今年|块', 50: '[回进出上下过带拿送]来|[回进出上下过带拿送]去', 54: '今天星期|现在.{1,3}点|岁。', 55: '有.{0,2}[米岁]', 57: '去.{1,8}(买|吃|看|玩|旅游|学习)', 63: '不但|而且|更', 67: '只要', 72: '第[一二三]', 73: '多[个块岁米年本斤]', 74: '就在|就是', 76: '什么时候|为什么|怎么样', 77: '[^什怎]呢？', 78: '是不是', 79: '吧？', 80: '该.{1,6}了' },
  三: { '01': '第[一二三四五六]|老[张王李]|小[张王李明]', '02': '子|头|儿|们', '03': '敢', '04': '需要', '05': '帮忙|见面|结婚|睡觉|洗澡|看病', '06': '看见|打开|离开|完成', '07': '[谁哪什么].{0,3}都', '09': '把|双|台|张|支|只|种', 10: '顿|口|眼', 11: '天天|个个|人人', 12: '比较|更|相当', 13: '至少|仅|光', 15: '总是|通常|往往', 17: '互相|亲自|尽量', 18: '大概|恐怕', 19: '到底|当然|根本|难道|果然|白', 20: '由', 21: '自从', 22: '朝', 23: '为', 26: '为了', 29: '按', 30: '不仅|并且|因此|另外|要是|只有', 31: '哈哈', 32: '.', 33: '一.一.', 35: '看起来', 36: '看上去', 37: '有的是', 39: '从.*起', 40: '对.*来说', 41: '一.{0,3}[也都][不没]', 43: '.', 44: '.', 45: '.', 47: '出来|出去|过来|过去|回来|回去|起来|下来|上来|进来', 50: '[了过].{1,4}[一两三]次', 52: '了.{0,4}(年|个月|天)了', 56: '坐.{1,3}去|去.{1,8}(买|吃|看)', 58: '比.{1,3}.得|得比', 59: '(.)\\S{1,2}\\1得', 60: '也.*也', 61: '一会儿.*一会儿', 62: '一方面', 65: '并且', 66: '不仅|不光', 67: '不是.*就是', 68: '(.)是\\1', 69: '要是', 70: '只有.*才', 72: '为了', 73: '了.*就', 74: '大概|左右|[一二三四五六七八][二三四五六七八九][个岁点]', 75: '一点儿也', 76: '难道|不是.*吗？', 77: '是', 78: '吗？', 79: '都.*了', 80: '(.)就\\1', 81: '什么啊' } };
const sent = LESSONS.flatMap(l => [...l.words.map(w => w.ex), ...l.grammar.flatMap(g => [...g.ex, [g.fix.zh], [g.bt.zh]]), ...l.dialog.lines.map(x => [x[1]]), ...l.skills.hear.map(x => [x[1]]), ...l.skills.read].map(x => ({ id: l.id, zh: x[0].replace(/ /g, '') })));
const NAME = { D: 'Có giảng', M: 'Giảng một phần', T: 'Chỉ gặp trong câu', K: 'Chưa có' };
p('## Ngữ pháp so với HSK 3.0 (chuẩn 2021)', '', `Trang có ${LESSONS.flatMap(l => l.grammar).length} cấu trúc được giảng. Bảng dưới xếp từng mục ngữ pháp bậc 1 đến 3 của chuẩn 2021 vào một trong bốn nhóm:`, '',
  '- **Có giảng**: có mục giảng riêng, đủ công thức, ví dụ, câu sai hay gặp và bài luyện.', '- **Giảng một phần**: chỉ giảng vài thành phần của mục đó.', '- **Chỉ gặp trong câu**: có trong câu mẫu hoặc là từ mới, nhưng không có mục giảng. Nhóm này do máy dò bằng mẫu chữ, có thể có câu không đúng hẳn cách dùng, nên không tính vào độ phủ.', '- **Chưa có**: không giảng, máy cũng không dò thấy.', '',
  'Việc xếp nhóm "Có giảng" và "Giảng một phần" là do người soát đọc từng mục rồi ghi tay, chưa có giáo viên thứ hai kiểm tra lại.', '');
const all = [];
[1, 2, 3].forEach(n => {
  const lines = fs.readFileSync(path.join(gram, `HSK ${n}.txt`), 'utf8').split('\n'), k = '一二三'[n - 1], seen = new Set();
  for (const s of lines) {
    const m = s.match(/^【[一二三](\d\d)】\s*(.+)/); if (!m || seen.has(m[1])) continue; seen.add(m[1]);
    const by = t => TAUGHT[k][t].split(' ').map(x => x.split(':')).find(([i]) => i === m[1])?.[1], d = by('D'), part = by('M'), h = HINT[k][m[1]] ?? HINT[k][+m[1]];
    if (!d && !part && !h) throw Error(`Chưa xếp mục ${k}${m[1]} ${m[2]}`);
    const re = h && new RegExp(h), hit = !d && !part && sent.filter(x => re.test(x.zh));
    for (const id of (d || part || '').split(',').filter(Boolean)) if (!LESSONS.some(l => l.id === id)) throw Error(id);
    all.push({ n, id: k + m[1], name: m[2].trim(), st: d ? 'D' : part ? 'M' : hit.length ? 'T' : 'K', at: d || part || (h === '.' ? 'câu nào cũng có' : hit.length ? `${hit[0].id}: ${hit[0].zh}` : '') });
  }
});
head(['Bậc', 'Số mục', 'Có giảng', 'Giảng một phần', 'Chỉ gặp trong câu', 'Chưa có', 'Độ phủ (có giảng)', 'Độ phủ (kể cả một phần)']);
for (const n of [1, 2, 3, 0]) { const g = all.filter(x => !n || x.n === n), c = s => g.filter(x => x.st === s).length; p(row([n || 'Cộng', g.length, c('D'), c('M'), c('T'), c('K'), pc(c('D'), g.length), pc(c('D') + c('M'), g.length)])); }
p(''); head(['Mục', 'Tên trong chuẩn', 'Trên trang', 'Bài hoặc câu gặp']);
for (const x of all) p(row([x.id, x.name.replace(/\|/g, '/'), NAME[x.st], x.at]));
p('', '## Kết luận', '', 'Trang **không** được mô tả là "đủ HSK 3.0" ở bất kỳ cấp nào. Câu đúng với số liệu là: đủ danh sách từ HSK 1 đến 3 của đề cương cũ (HSK 2.0), và giảng các cấu trúc giao tiếp thường gặp.');
console.log(out.join('\n'));

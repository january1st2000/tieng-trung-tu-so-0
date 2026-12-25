// Ghép 1.000 mục từ cấp 1–3 của đề cương HSK 3.0 với thẻ từ của trang.
// words.tsv: đề cương HSK 3.0 (11/2025), lấy từ github.com/itsyujay/hsk3-vocabulary (CC BY 4.0). Đã so mắt đủ 1.000 mục với file gốc ngày 25/12/2026.
// Số sau chữ (点1, 点2) là cách đề cương tách các nghĩa của cùng một chữ.
const fs = require('fs'), path = require('path');
const HSK3 = fs.readFileSync(path.join(__dirname, 'words.tsv'), 'utf8').trim().split('\n').slice(1).map(x => { const [level, word, py] = x.split('\t'); return { level: +level, word, py, zh: word.replace(/\d$/, '') }; });
const SAME = { 面条儿: '面条', 聊天儿: '聊天' }; // cùng một từ, chỉ khác chữ 儿
const OTHER = ['点2', '会2', '过去1']; // cùng chữ, cùng cách đọc với thẻ của trang nhưng thẻ chưa dạy nghĩa này
const plain = p => p.toLowerCase().normalize('NFC').replace(/[\s’'-]/g, ''), flat = p => plain(p).normalize('NFD').replace(/[\u0300\u0301\u0304\u030c]/g, '');
module.exports = lessons => {
  const cards = {}; for (const l of lessons) for (const w of l.words) cards[w.zh] = { l, w };
  const count = {}; for (const x of HSK3) count[x.zh] = (count[x.zh] || 0) + 1;
  return HSK3.map(x => {
    const c = cards[SAME[x.zh] || x.zh]; if (!c || OTHER.includes(x.word)) return { ...x, card: null };
    // Chữ có nhiều cách đọc (只, 得, 地…) thì phải đúng cách đọc mới tính. Chữ chỉ có một mục thì bỏ qua khác biệt thanh nhẹ.
    const ok = SAME[x.zh] || (count[x.zh] > 1 ? plain(x.py) === plain(c.w.py) : x.py.split('/').some(p => flat(p) === flat(c.w.py)));
    if (!ok && count[x.zh] === 1) throw Error(`cách đọc lệch: ${x.word} ${x.py}, trang ghi ${c.w.py}`);
    return { ...x, card: ok ? { zh: c.w.zh, lesson: c.l.id, at: +c.l.level.slice(3) } : null };
  });
};

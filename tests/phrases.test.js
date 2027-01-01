// Kho cụm từ giao tiếp: đủ nhóm, đủ cụm bắt buộc, dữ liệu trọn vẹn, tìm kiểu nào cũng ra.
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
for (const f of require('../tools/content-files.js')) require(`../js/${f}.js`);
for (const f of ['word-info', 'core', 'store', 'learn', 'record', 'plan', 'audio', 'content-phrases', 'phrases']) require(`../js/${f}.js`);
const { TT } = globalThis, { PHRASES, PHRASE_GROUPS, LESSONS, bare } = TT, S0 = t => t.replace(/\s/g, '');
const first = q => bare(TT.searchPhrases(q)[0]?.x.zh || '');

test('đủ 16 nhóm tình huống và 18 cụm bắt buộc', () => {
  assert.equal(PHRASE_GROUPS.length, 16);
  for (const [id, name] of PHRASE_GROUPS) assert.ok(PHRASES.filter(p => p.group.includes(id)).length >= 6, name);
  for (const m of '你好 您好 你好吗 早上好 晚上好 好久不见 谢谢你 不客气 对不起 没关系 没问题 我不知道 我听不懂 请再说一遍 请说慢一点 这个多少钱 洗手间在哪里 很高兴认识你'.split(' ')) assert.ok(PHRASES.some(p => bare(p.zh) === m), 'thiếu ' + m);
});

test('mỗi cụm có đủ thông tin, bài liên kết có thật, thoại có chứa chính cụm đó', async () => {
  await TT.needPhrases(); const ids = PHRASES.map(p => p.id); assert.equal(new Set(ids).size, ids.length); assert.equal(new Set(PHRASES.map(p => S0(p.zh))).size, PHRASES.length);
  for (const p of PHRASES) {
    assert.match(p.id, /^[a-z0-9-]+$/); assert.ok(p.id !== 'nhom'); assert.ok(['cum', 'cau'].includes(p.kind) && TT.POLITE[p.polite], p.id); assert.ok(p.vi && p.when && p.talk.length >= 2, p.id);
    assert.ok(p.group.length && p.group.every(g => PHRASE_GROUPS.some(x => x[0] === g)), p.id); assert.ok(LESSONS.some(l => l.id === p.lesson), p.id + ' ' + p.lesson);
    assert.ok(p.talk.some(t => bare(t[1]).includes(bare(p.zh))), p.id + ': thoại không có cụm này');
    for (const [zh, py, vi] of [[p.zh, p.py, p.vi], ...p.reply, ...p.talk.map(t => t.slice(1))]) {
      assert.ok(zh && py && vi, p.id); assert.equal(zh.split(' ').length, py.split(' ').length, zh);
      for (const t of zh.split(' ')) assert.ok(TT.GLOSS[bare(t)], 'thiếu chú thích ' + bare(t));
      assert.ok(fs.existsSync(path.join(__dirname, `../audio/cau/${TT.sentenceKey(zh)}.mp3`)), 'thiếu âm thanh: ' + zh);
    }
  }
});

test('tình huống 21: gõ 你好 theo mọi cách đều ra 你好 ở vị trí đầu', () => {
  for (const q of ['你好', '你好！', 'nǐ hǎo', 'ní hǎo', 'nǐhǎo', 'ni hao', 'nihao', 'NI HAO', 'ni3 hao3', 'ni3hao3', 'ni2 hao3', 'xin chào', 'Xin chào', 'xin chao', ' xin  chao ']) assert.equal(first(q), '你好', q);
});

test('trùng khớp đứng trước gần đúng; gõ không khớp thì không bịa kết quả', () => {
  const r = TT.searchPhrases('ni hao'); assert.ok(r.every((x, i) => !i || r[i - 1].s >= x.s)); assert.equal(r[0].s, 100); assert.ok(r[1].s < 100);
  assert.equal(first('cảm ơn'), '谢谢你'); assert.equal(first('cam on'), '谢谢你'); assert.equal(first('duìbuqǐ'), '对不起'); assert.equal(first('dui bu qi'), '对不起'); assert.equal(first('duoshao qian'), '这个多少钱');
  for (const q of ['zzz', '龘', '???', '9999']) assert.deepEqual(TT.searchPhrases(q), [], q); assert.equal(TT.searchPhrases('').length, PHRASES.length);
  assert.ok(TT.searchPhrases('ni4 hao4').every(x => x.s < 50), 'gõ sai thanh thì chỉ là gần đúng');
});

test('tình huống 20: tìm từ đơn bằng chữ, pinyin có dấu, không dấu, số thanh, thanh khi nói liền, tiếng Việt', () => {
  for (const q of ['水', 'shuǐ', 'shui', 'shui3', 'nước', 'nuoc']) assert.ok(TT.searchWords(q).slice(0, 3).some(w => w.zh === '水'), q);
  for (const q of ['水果', 'shuǐguǒ', 'shuíguǒ', 'shui3guo3', 'shui2 guo3', 'shuiguo', 'shui guo', 'trái cây', 'trai cay', 'hoa quả']) assert.equal(TT.searchWords(q)[0]?.zh, '水果', q);
});

test('phân loại từ đơn, từ ghép, cụm từ, câu; cụm từ không lẫn vào số từ HSK', () => {
  assert.equal(TT.typeOf({ zh: '水' }), 'don'); assert.equal(TT.typeOf({ zh: '水果' }), 'ghep'); assert.equal(TT.typeOf(PHRASES.find(p => p.kind === 'cum')), 'cum'); assert.equal(TT.typeOf(PHRASES.find(p => p.kind === 'cau')), 'cau');
  assert.equal(LESSONS.flatMap(l => l.words).length, 1095); // 723 thẻ cũ, 76 thẻ HSK 1 và 28 thẻ HSK 2 của chặng 2, 49 thẻ HSK 2 và 2 thẻ HSK 3 của chặng 3, 119 thẻ HSK 3 của đợt 4A, 98 thẻ HSK 3 của đợt 4B
  const words = new Set(LESSONS.flatMap(l => l.words.map(w => w.zh))); for (const g of TT.PHRASE_GLOSS) assert.ok(!words.has(g[0]), g[0] + ' đã có thẻ');
});

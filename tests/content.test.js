const test = require('node:test');
const assert = require('node:assert/strict');
const { pinyin } = require('pinyin-pro');
require('../js/content.js');
const { INTRO, LESSONS, EXTRA, GLOSS, bare } = globalThis.TT;

const sentences = LESSONS.flatMap(l => [
  ...l.words.map(w => [l.id + ' ' + w.zh, ...w.ex]),
  ...l.dialog.lines.map(d => [l.id + ' thoại', d[1], d[2], d[3]]),
  ...l.grammar.flatMap(g => g.ex.map(e => [l.id + ' ngữ pháp', ...e])),
]);
// Thư viện ghi thanh gốc; từ điển chuẩn (现代汉语词典) ghi thanh nhẹ ở các từ này. Đã soát tay từng từ.
const NEUTRAL = [['xièxiè', 'xièxie'], ['kèqì', 'kèqi'], ['míngzì', 'míngzi'], ['xuéshēng', 'xuésheng'],
  ['duōshǎo', 'duōshao'], ['nǎér', 'nǎr'], ['péngyǒu', 'péngyou'], ['liǎo', 'le'], ['nàge', 'nàgè']];
const flat = s => s.toLowerCase().replace(/[\s'’]/g, '');

test('đủ 4 bài làm quen và 10 bài giao tiếp', () => {
  assert.equal(INTRO.length, 4);
  assert.equal(LESSONS.length, 10);
  LESSONS.forEach((l, i) => {
    assert.equal(l.id, 'bai-' + (i + 1));
    assert.ok(l.words.length >= 10 && l.words.length <= 13, l.id + ': ' + l.words.length + ' từ');
    assert.ok(l.dialog.lines.length >= 4 && l.dialog.lines.length <= 7, l.id + ' thoại');
    assert.ok(l.grammar.length >= 1);
  });
});

test('không từ nào bị dạy hai lần', () => {
  const ids = LESSONS.flatMap(l => l.words.map(w => w.zh));
  assert.equal(new Set(ids).size, ids.length);
});

test('mỗi từ có đủ pinyin, nghĩa, ví dụ chứa chính từ đó', () => {
  for (const l of LESSONS) for (const w of l.words) {
    assert.ok(w.py && w.vi && w.ex.length === 3 && w.ex.every(Boolean), w.zh);
    assert.ok(w.ex[0].replace(/\s/g, '').includes(w.zh), 'ví dụ thiếu ' + w.zh);
  }
});

test('số từ trong câu khớp số cụm pinyin, từ nào cũng có chú thích', () => {
  for (const [at, zh, py] of sentences) {
    assert.equal(zh.split(' ').length, py.split(' ').length, at + ': ' + zh);
    for (const t of zh.split(' ')) assert.ok(GLOSS[bare(t)], at + ': thiếu chú thích ' + bare(t));
  }
});

test('pinyin khớp thư viện độc lập', () => {
  const bad = [];
  const check = (at, zh, py) => {
    const text = bare(zh.replace(/\s/g, ''));
    const want = NEUTRAL.reduce((t, [a, b]) => t.replaceAll(a, b), flat(pinyin(text, { separator: '' })));
    if (want !== flat(py)) bad.push(`${at}: ${text}\n    viết  ${flat(py)}\n    chuẩn ${want}`);
  };
  for (const l of LESSONS) for (const w of l.words) check(l.id, w.zh, w.py);
  for (const e of EXTRA) check('phụ', e[0], e[1]);
  for (const [at, zh, py] of sentences) check(at, zh, py);
  assert.equal(bad.length, 0, '\n' + bad.join('\n'));
});

test('câu hỏi làm quen: đáp án nằm trong lựa chọn, không trùng', () => {
  for (const l of INTRO) {
    assert.ok(l.quiz.length >= 3);
    for (const q of l.quiz) {
      assert.ok(q.options.includes(q.a), q.q);
      assert.equal(new Set(q.options).size, q.options.length);
    }
  }
});

test('mọi chữ có nét viết, mọi từ, âm và câu có file âm thanh', () => {
  const fs = require('node:fs'), path = require('node:path');
  require('../js/strokes.js');
  const list = JSON.parse(require('node:child_process').execFileSync('node', [path.join(__dirname, '../tools/audio-list.js')]));
  require('../js/audio.js');
  const { STROKES, wordKey } = globalThis.TT;
  const files = [
    ...list.words.map(([w]) => `tu/${wordKey(w)}`), ...list.syls.map(s => `am/${s}`), ...Object.keys(list.sent).map(k => `cau/${k}`)];
  for (const f of files) assert.ok(fs.statSync(path.join(__dirname, '../audio', f + '.mp3')).size > 1200, f);
  const onDisk = ['tu', 'am', 'cau'].flatMap(d => fs.readdirSync(path.join(__dirname, '../audio', d)));
  assert.equal(onDisk.length, files.length, 'có file âm thanh thừa');
  for (const l of LESSONS) for (const c of l.sign + l.words.map(w => w.zh).join('')) assert.ok(STROKES[c], c);
});

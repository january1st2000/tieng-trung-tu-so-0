// Phân tích cao độ và lời nhận xét. Tín hiệu ở đây do máy tạo để biết chắc đáp án; số đo trên giọng thật nằm trong docs/giai-doan-3-2/PHUONG_PHAP.md.
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const ROOT = path.join(__dirname, '..');
for (const f of [...require('../tools/content-files.js'), 'word-info', 'core', 'store', 'learn', 'record', 'audio', 'pitch', 'speech', 'speech-items', 'speech-marks', 'phrases', 'content-phrases']) require(`../js/${f}.js`);
const TT = globalThis.TT, RATE = 16000;
/* Giọng giả: xung thanh quản đi qua hai cộng hưởng gần giống nguyên âm “a”. curve: cao độ (Hz) theo phần thời gian 0..1. Có rung nhẹ như người thật, vì tiếng đều tuyệt đối bị coi là tiếng máy. */
const voice = (curve, dur = 0.4, { rate = RATE, pad = 0.25, gain = 0.5, noise = 0.0005 } = {}) => {
  const n = Math.round(dur * rate), p = Math.round(pad * rate), out = new Float32Array(n + 2 * p); let ph = 0, seed = 7;
  for (let i = 0; i < n; i++) { const t = i / n, f = curve(t) * (1 + 0.012 * Math.sin(2 * Math.PI * 5.3 * i / rate + 1) + 0.006 * Math.sin(2 * Math.PI * 11 * i / rate)); ph += f / rate; let v = 0; for (let k = 1; k * f < 3600; k++) v += Math.sin(2 * Math.PI * k * ph) / k / (1 + ((k * f - 750) / 500) ** 2) ** 0.5; out[p + i] = v * Math.min(1, t * 12, (1 - t) * 12); }
  const max = Math.max(...out.map(Math.abs)) || 1; for (let i = 0; i < out.length; i++) { seed = (seed * 16807) % 2147483647; out[i] = (out[i] / max) * gain + (seed / 1073741823.5 - 1) * noise; }
  return { samples: out, rate };
};
const join = (...xs) => { const s = new Float32Array(xs.reduce((n, x) => n + x.samples.length, 0)); let i = 0; for (const x of xs) { s.set(x.samples, i); i += x.samples.length; } return { samples: s, rate: xs[0].rate }; };
const st = (hz, k) => hz * 2 ** (k / 12), TONES = b => ({ 1: () => st(b, 3), 2: t => st(b, -3 + 7 * t ** 1.4), 3: t => st(b, t < 0.55 ? -3 - (5 * t) / 0.55 : -8 + (6 * (t - 0.55)) / 0.45), 4: t => st(b, 5 - 11 * t) });
const noise = (dur, gain) => { let s = 11; return { rate: RATE, samples: Float32Array.from({ length: dur * RATE }, () => { s = (s * 16807) % 2147483647; return (s / 1073741823.5 - 1) * gain; }) }; };

test('đo cao độ: lệch dưới nửa cung ở giọng trầm, vừa, cao và ba tần số lấy mẫu', () => {
  for (const rate of [16000, 44100, 48000]) for (const f of [90, 130, 210, 320, 440]) {
    const x = voice(() => f, 0.4, { rate }), tr = TT.trackPitch(x.samples, rate), g = TT.gauge(x.samples, tr); assert.ok(g.ok, `${f} Hz ở ${rate}: ${g.why}`);
    const c = TT.contour(tr, g.runs); assert.ok(Math.abs(TT.semitone(c.ref, f)) < 0.5, `${f} Hz đo ra ${c.ref}`); assert.ok(c.range < 1);
  }
});
test('bốn thanh đọc đúng dạng thì gần mẫu, ở giọng trầm lẫn giọng cao', () => {
  for (const b of [115, 160, 230, 290]) for (const t of [1, 2, 3, 4]) { const r = TT.checkTone(voice(TONES(b)[t], t === 3 ? 0.55 : 0.4), t, b); assert.equal(r.state, 'gan', `thanh ${t}, giọng ${b} Hz: ${r.shape} ${r.text}`); assert.equal(r.curve.length, 11); }
});
test('đọc nhầm hướng thì nhắc cần chỉnh, kèm cách sửa cụ thể', () => {
  for (const [want, said] of [[1, 4], [1, 2], [2, 4], [4, 2], [4, 1], [2, 1], [3, 1]]) { const r = TT.checkTone(voice(TONES(200)[said]), want, 200); assert.equal(r.state, 'chinh', `cần ${want}, đọc ${said}: ${r.state}`); assert.equal(r.seen, said); assert.ok(r.text.length < 220 && /thanh|giọng/i.test(r.text)); }
});
test('chưa biết giọng người đọc cao hay thấp thì không kết luận thanh 3 chỉ xuống thấp là nhầm', () => {
  const fall = voice(t => st(200, -2 - 8 * t), 0.45); assert.notEqual(TT.checkTone(fall, 3).state, 'chinh');
});
test('im lặng, tiếng nhỏ, nhiễu, tiếng máy, quá ngắn, vỡ tiếng, đọc hai lần: đều là chưa đủ tín hiệu, có lời giải thích', () => {
  const beep = { rate: RATE, samples: Float32Array.from({ length: RATE }, (_, i) => (i % 8000 < 3200 ? 0.5 * Math.sin((2 * Math.PI * 440 * i) / RATE) : 0)) }, loud = voice(TONES(200)[1], 0.4, { gain: 6 }); loud.samples = loud.samples.map(v => Math.max(-1, Math.min(1, v)));
  const cases = { 'im lặng': [{ rate: RATE, samples: new Float32Array(RATE) }, ['im']], 'rè nền rất nhỏ': [noise(1, 0.0008), ['im', 'nho']], nhỏ: [voice(TONES(200)[1], 0.4, { gain: 0.004, noise: 0.0002 }), ['nho', 'im', 'nhieu']], nhiễu: [noise(1, 0.3), ['nhieu']], 'tiếng máy': [beep, ['khong-giong', 'nhieu']], 'quá ngắn': [voice(TONES(200)[1], 0.05), ['ngan', 'nhieu']], 'bản ghi rỗng': [{ rate: RATE, samples: new Float32Array(0) }, ['im', 'ngan']], 'vỡ tiếng': [loud, ['vo']], 'hai lần': [join(voice(TONES(200)[1]), voice(TONES(200)[1])), ['lap']] };
  for (const [name, [x, why]] of Object.entries(cases)) for (const want of [1, 2, 3, 4]) { const r = TT.checkTone(x, want); assert.equal(r.state, 'chua-du', `${name}: ${r.state} ${r.shape}`); assert.ok(why.includes(r.why), `${name}: ${r.why}`); assert.equal(r.text, TT.NO_SIGNAL[r.why]); }
});
test('không bao giờ có chữ “sai” hay phần trăm trong lời nhận xét', () => {
  const all = [...Object.values(TT.NO_SIGNAL)]; for (const w of [1, 2, 3, 4]) for (const s of [1, 2, 3, 4]) for (const v of [undefined, 200]) all.push(TT.checkTone(voice(TONES(200)[s]), w, v).text);
  for (const t of all) assert.doesNotMatch(t, /\bsai\b|%|điểm số/i, t);
});
test('biến điệu: 你好, 很好, 不, 一 và thanh nhẹ', () => {
  const ok = (zh, py) => TT.syllables(zh, py).map(s => s.zh + s.ok.join('/') + (s.why && s.why !== 'thap' ? ':' + s.why : ''));
  assert.deepEqual(ok('你 好！', 'nǐ hǎo'), ['你2:33', '好3']); assert.deepEqual(ok('很 好！', 'hěn hǎo'), ['很2:33', '好3']); assert.deepEqual(ok('我 很 好。', 'wǒ hěn hǎo'), ['我2/3:33', '很2:33', '好3']);
  assert.deepEqual(ok('不 是', 'bú shì'), ['不2:bu', '是4']); assert.deepEqual(ok('不 好', 'bù hǎo'), ['不4', '好3']); assert.deepEqual(ok('不 是', 'bù shì'), ['不2:bu', '是4'], 'pinyin ghi dấu gốc cũng ra cách đọc thật');
  assert.deepEqual(ok('一 个 人', 'yí gè rén'), ['一2:yi', '个4', '人2']); assert.deepEqual(ok('一 本 书', 'yì běn shū'), ['一4:yi', '本3', '书1']); assert.deepEqual(ok('第一', 'dìyī'), ['第4', '一1']);
  assert.deepEqual(ok('你 好， 我 叫 李华。', 'nǐ hǎo wǒ jiào LǐHuá').slice(0, 3), ['你2:33', '好3', '我3'], 'dấu phẩy ngắt chuỗi thanh 3');
  assert.deepEqual(ok('妈妈', 'māma'), ['妈1', '妈0:nhe']); assert.equal(TT.syllables('你好', 'nǐ'), null); assert.deepEqual(TT.syllables('哪儿', 'nǎr').map(s => s.zh), ['哪儿']);
});
test('mọi câu hội thoại HSK 1–3 và bài biến điệu đều tách được tiếng, có âm mẫu, có mốc thời gian đúng số tiếng và tăng dần', () => {
  const items = [...TT.LESSONS.flatMap(l => l.dialog.lines.map(([, zh, py]) => ['cau', zh, py])), ...TT.SANDHI.flatMap(g => g.items)]; assert.ok(items.length > 370);
  for (const [src, zh, py] of items) { const f = TT.audio.file(src === 'tu' ? { word: zh } : { sentence: zh }), ss = TT.syllables(zh, py), m = TT.MARKS[f.slice(6, -4)]?.split(' ').map(Number); assert.ok(ss, zh); assert.ok(fs.existsSync(path.join(ROOT, f)), f); assert.equal(m?.length, ss.length, zh); for (let i = 1; i < m.length; i++) assert.ok(m[i] > m[i - 1], zh); }
  for (const [b, say] of TT.TONE_BASES) { assert.equal([...say].length, 4); for (const t of [1, 2, 3, 4]) assert.ok(fs.existsSync(path.join(ROOT, `audio/am/${b}${t}.mp3`))); }
});
test('câu trong bài biến điệu lấy đúng chữ, pinyin, nghĩa từ bài học và kho cụm từ', () => {
  const cau = new Map(TT.PHRASES.map(p => [p.zh, p.py, p.vi]).concat(TT.LESSONS.flatMap(l => [...l.words.map(w => w.ex), ...l.grammar.flatMap(g => g.ex), ...l.dialog.lines.map(x => x.slice(1)), ...(l.skills?.hear || []).map(x => x.slice(1))])).map(x => [x[0], x])), tu = new Map(TT.LESSONS.flatMap(l => l.words).map(w => [w.zh, w]));
  for (const g of TT.SANDHI) for (const [src, zh, py, vi] of g.items) { if (src === 'tu') { assert.equal(tu.get(zh)?.py, py, zh); assert.equal(tu.get(zh).vi, vi, zh); } else { assert.equal(cau.get(zh)?.[1], py, zh); assert.equal(cau.get(zh)[2], vi, zh); } }
});
/* Câu giả ba tiếng: mẫu giọng cao, người đọc giọng trầm và chậm hơn. */
const line = (b, ts, k = 1) => join(...ts.map(t => voice(TONES(b)[t], 0.3 * k, { pad: 0.03 * k }))), SS = TT.syllables('他 来 看', 'tā lái kàn'), MK = [0.03, 0.39, 0.75];
test('câu: đọc đúng thì gần mẫu dù giọng trầm hơn và chậm hơn; đi ngược hướng ở một tiếng thì chỉ đúng tiếng đó', () => {
  const m = line(230, [1, 2, 4]);
  for (const k of [1, 1.4]) { const r = TT.checkSpeech(line(120, [1, 2, 4], k), m, SS, MK); assert.equal(r.state, 'gan', r.text); assert.ok(r.seen >= 2); assert.equal(r.lines[0].length, r.lines[1].length); }
  const w = TT.checkSpeech(line(120, [1, 4, 4]), m, SS, MK); assert.equal(w.state, 'chinh', w.text); assert.deepEqual(w.tips.map(t => t.zh), ['来']); assert.match(w.tips[0].text, /đi xuống.*thanh 2.*đi lên/);
});
test('câu: im lặng, đọc thiếu, thiếu mốc thời gian thì không chỉ lỗi từng tiếng', () => {
  const m = line(230, [1, 2, 4]); assert.equal(TT.checkSpeech({ rate: RATE, samples: new Float32Array(RATE) }, m, SS, MK).state, 'chua-du'); assert.equal(TT.checkSpeech(line(120, [1]), m, SS, MK).state, 'chua-du');
  const r = TT.checkSpeech(line(120, [1, 4, 4]), m, SS, undefined); assert.deepEqual(r.each, []); assert.equal(r.state, 'chua-chac');
});
test('nhật ký: mỗi mục mỗi ngày một dòng, không phải câu đúng sai, phân biệt tự xác nhận với máy đo, sao lưu không có âm thanh', () => {
  const mem = {}, store = TT.createStore({ getItem: k => mem[k] ?? null, setItem: (k, v) => { mem[k] = String(v); }, removeItem: k => { delete mem[k]; }, key: i => Object.keys(mem)[i], get length() { return Object.keys(mem).length; } });
  const e = note => ({ id: '2026-12-24:phat-am:ba2', skill: 'noi', type: 'phat-am', question: 'phat-am/ba2', note, day: '2026-12-24' }), put = n => store.update(s => TT.practiced(s, e(n))), log = () => store.state.log;
  put('Tự xác nhận'); put('Ghi âm'); assert.equal(log().length, 1); assert.equal(log()[0].userAnswer, 'Tự xác nhận'); put(TT.NEAR); assert.equal(log()[0].userAnswer, TT.NEAR); put('Ghi âm'); assert.equal(log()[0].userAnswer, TT.NEAR);
  assert.deepEqual([log().length, log()[0].firstResult, log()[0].finalResult], [1, 'PRACTICED', 'PRACTICED']); assert.deepEqual(store.state.days['2026-12-24'].r, { PRACTICED: 1 }); assert.deepEqual(store.state.days['2026-12-24'].k.noi, [1, 0], 'một lượt luyện, không tính là đúng'); assert.deepEqual(store.state.wrong || {}, {});
  store.reload(); assert.equal(log()[0].userAnswer, TT.NEAR, 'đọc lại từ máy vẫn còn'); assert.doesNotMatch(JSON.stringify(mem), /blob:|data:audio|webm|samples/);
});
test('âm thanh không rời máy: không có lệnh gửi, không dùng nhận dạng giọng nói của trình duyệt, không ghi bản ghi vào kho', () => {
  for (const f of ['mic', 'speech-view', 'page-speech', 'speech', 'pitch', 'skills']) assert.doesNotMatch(fs.readFileSync(path.join(ROOT, `js/${f}.js`), 'utf8'), /SpeechRecognition|sendBeacon|XMLHttpRequest|WebSocket|method:\s*'(POST|PUT)|https?:\/\/|indexedDB|localStorage/i, f);
});

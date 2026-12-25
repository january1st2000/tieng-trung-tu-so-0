/* Màn Luyện phát âm: bốn thanh với âm tiết đơn, biến điệu trong câu ngắn, nghe đối chiếu thanh mẫu và vận mẫu.
 * Đo và nhận xét: pitch.js, speech.js. Micro: mic.js. Không có gì ở đây được tính là câu trả lời đúng hay sai. */
globalThis.TT.PAGES.push(ui => {
  const { TT, $, main, line, SPEAKER, head, store } = ui;
  const TABS = [['thanh', 'Bốn thanh', '#phat-am'], ['bien-dieu', 'Biến điệu, thanh nhẹ', '#phat-am/bien-dieu'], ['am-van', 'Thanh mẫu, vận mẫu', '#phat-am/am-van']];
  const P = { tab: 'thanh', base: 'ba', tone: 1, group: 0, item: 0, pair: 0, side: 0 };
  const lost = new Set(), played = new Set(); // mẫu không phát được, và mẫu đã nghe trọn trong lần mở trang này
  const syl = (b, t) => b.replace('a', 'āáǎà'[t - 1]); // mọi âm ở đây đều mang dấu trên chữ a
  // ba4 → bà. Dấu đặt ở a, e, hoặc o trong ou, còn lại là nguyên âm cuối.
  const full = s => { const b = s.slice(0, -1).replace('v', 'ü'), i = /[ae]/.test(b) ? b.search(/[ae]/) : b.includes('ou') ? b.indexOf('o') : Math.max(...[...'iouü'].map(v => b.lastIndexOf(v))); return (b.slice(0, i + 1) + '\u0304\u0301\u030c\u0300'[s.at(-1) - 1] + b.slice(i + 1)).normalize('NFC'); };
  // Cặp âm dễ nhầm lấy từ bài làm quen, để cách giải thích chỉ viết ở một chỗ.
  const PAIRS = TT.INTRO.flatMap(l => l.blocks.filter(b => b.duo).flatMap(b => b.duo)), kindOf = p => (/^[aeiouü]/.test(p[0].py) ? 'vận mẫu' : 'thanh mẫu');

  /* Bài đang mở: key để ghi nhật ký, what để phát mẫu, check để nhận xét. */
  const cur = () => {
    if (P.tab === 'thanh') { const { base: b, tone: t } = P; return { key: b + t, what: { syl: b + t, say: TT.TONE_BASES.find(x => x[0] === b)[1][t - 1] }, max: 5, tone: t, check: c => { const r = TT.checkTone(c, t, TT.voice.get()); if (r.state === 'gan') TT.voice.add(r.ref, t); return r; } }; }
    if (P.tab === 'bien-dieu') { const g = TT.SANDHI[P.group], [src, zh, py, vi] = g.items[P.item], what = src === 'tu' ? { word: zh } : { sentence: zh }; return { key: `${g.id}-${P.item}`, what, zh, py, vi, max: 12, check: c => TT.reviewSpeech(c, what, zh, py) }; }
    const s = PAIRS[P.pair][P.side]; return { key: 'am-' + s.syl, what: { syl: s.syl, say: s.zh }, max: 5, s, check: c => { const g = TT.gauge(c.samples, TT.trackPitch(c.samples, c.rate)); return g.ok ? { state: 'nghe', text: 'Đã ghi được giọng bạn. Trang chưa chấm được phần này, hãy bấm “Nghe mẫu rồi nghe bạn” và tự so.' } : { state: 'chua-du', why: g.why, text: TT.NO_SIGNAL[g.why] }; } };
  };
  /* Mỗi mục mỗi ngày chỉ một dòng nhật ký, nên ghi lại, tải lại hay mở hai tab không làm tăng tiến độ. note cho biết ai xác nhận. */
  const idOf = key => `${TT.today()}:phat-am:${key}`, noteOf = key => store.state.log.find(e => e.eventId === idOf(key))?.userAnswer;
  const log = note => ui.practiced({ id: idOf(cur().key), skill: 'noi', type: 'phat-am', question: 'phat-am/' + cur().key, note });
  const LABEL = { [TT.NEAR]: 'Đã ghi âm, gần mẫu', 'Ghi âm': 'Đã ghi âm', 'Tự xác nhận': 'Tự xác nhận đã đọc' }, label = key => LABEL[noteOf(key)] || 'Hôm nay chưa luyện';

  const here = () => TT.route(location.hash).view === 'speech' && $('#pa');
  const hear = (what, btn) => ui.play(what, btn).then(ok => { if (ok) { played.add(cur().key); draw(); } return ok; }, e => { lost.add(cur().key); draw(); throw e; });
  const take = TT.createTake({ play: hear, change: did => {
    if (!here()) return; draw();
    if (did === 'xem') $('#pa-bao').textContent = take.result.state === 'nghe' ? take.result.text : TT.speechSay(take.result);
    $(did === 'micro' ? '[data-act=pa-rec]' : '[data-act=pa-compare]')?.focus({ preventScroll: true });
    if (did === 'xem') TT.showTake($('#pa'));
  } });

  const pick = (act, on, text, attrs = '', done = '') => `<button class="choice${done ? ' ok' : ''}" data-act="${act}"${attrs} aria-pressed="${on}">${text}${done ? `<i aria-hidden="true">✓</i><span class="sr">${done}</span>` : ''}</button>`;
  const done = key => (noteOf(key) ? label(key) : '');
  const controls = c => {
    const on = take.on(), ready = played.has(c.key) || lost.has(c.key), n = noteOf(c.key), r = take.result;
    return `<div class="row"><button class="btn${on ? ' rec' : ''}" data-act="pa-rec">${on ? 'Dừng ghi âm' : take.clip ? 'Ghi âm lại' : 'Ghi âm giọng bạn'}</button>${take.clip && !on ? '<button class="btn quiet" data-act="pa-compare">Nghe mẫu rồi nghe bạn</button>' : ''}<button class="btn quiet" data-act="pa-self"${ready && !n ? '' : ' disabled'}>${n ? 'Hôm nay đã luyện' : 'Tôi đã đọc to'}</button></div>
      <p class="hint" aria-live="polite">${take.note || (on ? 'Đang ghi. Đọc to, xong thì bấm dừng.' : take.busy ? 'Đang xem bản ghi…' : take.clip ? 'Nghe lại rồi ghi thêm lần nữa, bao nhiêu lần cũng được.' : !ready ? 'Bấm loa nghe mẫu trước, rồi đọc theo.' : 'Đọc theo mẫu vài lần, rồi ghi âm để xem đường giọng của mình.')}</p>
      ${r && !on ? (r.state === 'nghe' ? `<div class="take"><h3>Tự nghe đối chiếu</h3><p>${r.text}</p></div>` : TT.speechResult(r, { tone: c.tone })) : ''}`;
  };
  const ear = (what, name) => `<button class="hear huge" data-act="pa-play" aria-label="Nghe mẫu ${name}">${SPEAKER}</button>`;

  const tones = c => `<p>Chọn một âm và một thanh. Nghe mẫu, đọc theo, rồi ghi âm để xem giọng mình đi lên hay đi xuống so với mẫu.</p>
    <div class="choices" role="group" aria-label="Chọn âm">${TT.TONE_BASES.map(([b]) => pick('pa-base', b === P.base, `<b lang="zh-Latn">${b}</b>`, ` data-b="${b}"`)).join('')}</div>
    <div class="choices in4" role="group" aria-label="Chọn thanh">${[1, 2, 3, 4].map(t => pick('pa-tone', t === P.tone, `<span>Thanh ${t}</span><b lang="zh-Latn">${syl(P.base, t)}</b>`, ` data-t="${t}"`, done(P.base + t))).join('')}</div>
    <div class="say-box"><div class="card"><p class="cnt">${label(c.key)}</p><p class="bigpy" lang="zh-Latn">${syl(P.base, P.tone)}</p>${ear(c.what, `${syl(P.base, P.tone)}, thanh ${P.tone}`)}<p>Thanh ${P.tone}: ${TT.TONE_WANT[P.tone]}.</p>${take.result?.curve && !take.on() ? '' : TT.toneChart(P.tone)}</div>${controls(c)}</div>`;
  const sandhi = c => {
    const g = TT.SANDHI[P.group], ss = TT.syllables(c.zh, c.py);
    return `<p>Khi nói liền, vài tiếng đổi thanh. Nghe kỹ tiếng được nhắc bên dưới rồi đọc cả câu.</p>
      <div class="choices" role="group" aria-label="Chọn kiểu đổi thanh">${TT.SANDHI.map((x, i) => pick('pa-group', i === P.group, x.title, ` data-i="${i}"`)).join('')}</div><p>${g.rule}</p>
      <div class="choices" role="group" aria-label="Chọn câu">${g.items.map(([, zh], i) => pick('pa-item', i === P.item, `<b lang="zh-Hans">${zh.replace(/ /g, '')}</b>`, ` data-i="${i}"`, done(`${g.id}-${i}`))).join('')}</div>
      <div class="say-box"><div class="card"><p class="cnt">${label(c.key)}</p>${ear(c.what, c.zh.replace(/ /g, ''))}<div>${line(c.zh, c.py)}</div><p class="vi">${c.vi}</p></div><ul class="says">${TT.toneNotes(ss).map(n => `<li>${n.text}</li>`).join('')}</ul>${controls(c)}</div>`;
  };
  const sounds = c => {
    const p = PAIRS[P.pair];
    return `<p class="notice-in"><b>Trang chưa tự chấm phần này.</b> Khi thử với giọng người thật, máy phân biệt các cặp âm bên dưới chưa đủ tin cậy, nên không hiện nhận xét đúng hay chưa đúng. Bạn nghe hai mẫu, ghi âm rồi tự đối chiếu.</p>
      <div class="choices" role="group" aria-label="Chọn cặp âm">${PAIRS.map((x, i) => pick('pa-pair', i === P.pair, `<b lang="zh-Latn">${x[0].py} / ${x[1].py}</b>`, ` data-i="${i}"`)).join('')}</div>
      <p>Cặp ${kindOf(p)} dễ nhầm. Chọn tiếng muốn đọc:</p>
      <div class="choices in2" role="group" aria-label="Chọn tiếng">${p.map((s, i) => pick('pa-side', i === P.side, `<b lang="zh-Latn">${s.py}</b><span>${s.note}</span>`, ` data-i="${i}"`, done('am-' + s.syl))).join('')}</div>
      <div class="say-box"><div class="card"><p class="cnt">${label(c.key)}</p><p class="bigpy" lang="zh-Latn">${full(c.s.syl)}</p>${ear(c.what, full(c.s.syl))}<p><b lang="zh-Latn">${c.s.py}</b>: ${c.s.note}</p></div>${controls(c)}</div>
      <h2>Tự kiểm tra thế nào</h2><ul class="says"><li>Âm bật hơi (p, t, k, q, c, ch): để tờ giấy mỏng trước miệng, tờ giấy phải rung. Âm không bật hơi thì giấy gần như đứng yên.</li><li>Âm uốn lưỡi (zh, ch, sh, r): đầu lưỡi cong lên phía vòm miệng. Âm thẳng lưỡi (z, c, s): đầu lưỡi sát sau răng.</li><li>an, en, in kết thúc bằng “n”, đầu lưỡi chạm lợi. ang, eng, ing kết thúc bằng “ng”, lưỡi không chạm.</li></ul>`;
  };
  const draw = () => {
    const box = $('#pa'); if (!box) return; const f = box.contains(document.activeElement) ? document.activeElement.dataset : null, c = cur();
    box.innerHTML = { thanh: tones, 'bien-dieu': sandhi, 'am-van': sounds }[P.tab](c);
    if (f?.act) { const q = `[data-act=${f.act}]${['b', 't', 'i'].map(k => (f[k] !== undefined ? `[data-${k}="${f[k]}"]` : '')).join('')}`; ($(q + ':enabled', box) || $('[data-act=pa-rec]', box))?.focus({ preventScroll: true }); } // vẽ lại mà không mất chỗ đứng của bàn phím
  };
  const move = change => { take.drop(); take.note = ''; TT.audio.stop(); change(); $('#pa-bao').textContent = ''; draw(); };
  const speech = r => {
    take.drop(); take.note = ''; P.tab = r.part; TT.needMarks();
    main.innerHTML = head('Luyện phát âm', 'Nghe mẫu, đọc theo, xem giọng mình lên xuống ra sao, rồi thử lại.') + `<div class="band part speech" id="phan" tabindex="-1">
      <nav class="bar tabs" aria-label="Phần luyện">${TABS.map(([id, n, h]) => `<a class="switch" href="${h}"${id === P.tab ? ' aria-current="page"' : ''}>${n}</a>`).join('')}</nav>
      <div id="pa"></div><p class="sr" id="pa-bao" role="status"></p><p class="hint">${TT.SPEECH_NOTE}</p></div>`;
    draw();
  };
  const set = (k, f) => el => move(() => { P[k] = f(el.dataset); });
  return {
    speech,
    act: {
      'pa-play': el => { hear(cur().what, el).catch(() => {}); },
      'pa-rec': () => { const c = cur(); take.toggle({ max: c.max, check: c.check, done: r => { if (r.state !== 'chua-du' || TT.HEARD.includes(r.why)) log(r.state === 'gan' ? TT.NEAR : 'Ghi âm'); } }); },
      'pa-compare': () => take.compare(cur().what, $('[data-act=pa-play]')),
      'pa-self': () => { log('Tự xác nhận'); draw(); },
      'pa-base': set('base', d => d.b), 'pa-tone': set('tone', d => +d.t), 'pa-item': set('item', d => +d.i), 'pa-side': set('side', d => +d.i),
      'pa-group': el => move(() => { P.group = +el.dataset.i; P.item = 0; }), 'pa-pair': el => move(() => { P.pair = +el.dataset.i; P.side = 0; }),
    },
  };
});

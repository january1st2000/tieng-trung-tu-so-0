/* Nghe chép: nghe rồi gõ chữ, gõ pinyin, chọn thanh, điền từ, xếp câu. Dùng ở phần Nghe của mỗi bài và khi luyện lại lỗi sai.
 * Phần chấm từng chữ, từng tiếng nằm ở TT.gradeHan, TT.gradePinyin trong learn.js. */
globalThis.TT.createDictation = ui => {
  const TT = globalThis.TT, R = TT.run, { $, store, play, line, SPEAKER, say, quiz } = ui, runs = store.runs;
  let s = null; // { el, opt, run }. opt: { key, cv, make, log, rate, record, end, kinds, kind }
  let loop = false, turn = 0;

  const blank = () => ({ typed: '', tray: [], picks: [], hint: 0, tried: false, how: '', first: '' }); // first: câu trả lời đầu tiên, giữ nguyên văn. how: '' đang làm, 'sai', 'dung', 'xem' đã xem đáp án
  const NAMES = TT.DICT_NAMES;
  const ASK = { ...TT.DICT, type: 'Nghe rồi viết lại câu này', order: 'Xếp thành câu tiếng Trung' };
  const pack = t => ({ ...t, ...(t.word && { word: t.word.zh }) }), open = t => (t.word && !ui.byId[t.word] ? null : { ...t, ...(t.word && { word: ui.byId[t.word] }) });
  const good = r => r && r.pad && typeof r.pad.typed === 'string' && Array.isArray(r.pad.tray) && Array.isArray(r.pad.picks) && r.list.every(t => t && typeof t.zh === 'string' && typeof t.py === 'string' && (!['xep', 'order'].includes(t.kind) || Array.isArray(t.tiles)) && (t.kind !== 'fill' || (Array.isArray(t.options) && Number.isInteger(t.at))));
  // s.home: tên cũ mà phiên của bản trước đang nằm. Ghi được sang tên mới thì mới bỏ tên cũ. Chưa đủ chỗ thì ghi tiếp vào tên cũ, để bài làm vẫn xuống máy.
  const save = idle => {
    const r = { ...s.run, list: s.run.list.map(pack) };
    if (runs.save(r, idle, [s.home])) { if (s.home) runs.drop(s.home); s.home = ''; }
    else if (s.home) { runs.forget(r.key); const q = { ...r, key: s.home }; runs.save(q, idle); r.n = q.n; runs.low = true; runs.tell?.(); }
    s.run.n = r.n;
  };
  let since = 0; // lúc câu hiện ra, để biết trả lời mất bao lâu
  const spent = () => { const ms = Math.min(300000, Date.now() - since); since = Date.now(); return ms; };
  const start = (el, opt, fresh) => {
    if (fresh) runs.drop(opt.key);
    const old = (opt.log?.type === 'chep' && opt.kinds ? TT.openRun(runs, opt.key, opt.cv) : runs.load(opt.key, opt.cv)) || (opt.was && TT.openRun(runs, opt.was, opt.cv)), list = good(old) && old.list.map(open), kept = list && list.every(Boolean);
    s = { el, opt, home: kept && old.key !== opt.key ? old.key : '', run: kept ? { ...old, key: opt.key, list } : R.create(opt.key, opt.cv, opt.make(), { pad: blank() }), resumed: false };
    s.resumed = kept && !old.closed && (old.i > 0 || old.pad.tried || !!old.pad.typed || old.pad.hint > 0 || old.pad.tray.length > 0 || old.pad.picks.length > 0);
    if (!kept || s.home) save(true); since = Date.now();
    draw(kept ? false : opt.auto);
    const other = !fresh && TT.movedOn(runs, opt.key, true); if (other) say(other);
  };
  // Bản của tab khác mới hơn thì theo bản đó.
  const behind = () => { const now = runs.ahead(s.run) || (s.home && runs.ahead({ ...s.run, key: s.home })); if (!good(now)) return false; const list = now.list.map(open); if (!list.every(Boolean)) return false; s.run = { ...now, key: s.opt.key, list }; if (now.key === s.opt.key) s.home = ''; draw(); say(TT.movedOn(runs, s.opt.key)); return true; };

  const sound = t => (t.word ? { word: t.word.zh } : { sentence: t.zh });
  const hear = async (quiet = false) => {
    const me = ++turn, t = s?.run.list[R.cur(s.run)]; if (!t) return;
    do { const full = await play(sound(t), $('.huge', s.el), quiet).catch(() => false); if (!full || me !== turn || !s) return; if (loop) await new Promise(r => setTimeout(r, 700)); } while (loop && me === turn && s && !document.hidden);
  };

  const syl = t => TT.readPinyin(t.py) || [];
  // Gợi ý mở dần. Mỗi dạng một cách. Đã mở gợi ý nào thì câu ghi là “đúng có gợi ý”, không phải đúng độc lập và cũng không phải sai.
  const HINTS = {
    han: [t => `Nghĩa: ${t.vi}`, t => `Pinyin: ${t.py}`, t => `Bắt đầu bằng chữ ${TT.bare(t.zh)[0]}, cả câu có ${[...TT.bare(t.zh)].length} chữ.`],
    py: [t => `Nghĩa: ${t.vi}`, t => `Chữ Hán: ${t.zh.replace(/ /g, '')}`, t => `Chưa ghi thanh: ${syl(t).map(x => x.s.replace(/v/g, 'ü')).join(' ')}`],
    thanh: [t => `Nghĩa: ${t.vi}`, t => `Chưa ghi thanh: ${syl(t).map(x => x.s.replace(/v/g, 'ü')).join(' ')}`],
    fill: [t => `Nghĩa cả câu: ${t.vi}`, t => `Từ còn thiếu đọc là ${t.py.split(' ')[t.at]}.`],
    xep: [t => `Nghĩa: ${t.vi}`, t => `Từ đầu tiên là ${TT.bare(t.zh.split(' ')[0])}.`],
  };
  HINTS.type = HINTS.han; HINTS.order = HINTS.xep.slice(1);

  const LABEL = { dung: 'đúng', sai: 'sai', thieu: 'thiếu', thua: 'thừa', 'sai-thanh': 'sai thanh', 'sai-am': 'sai âm', 'chua-thanh': 'chưa ghi thanh' };
  const cells = (list, lang) => `<ul class="cells">${list.map(c => `<li class="${c.k}"><b lang="${lang}">${TT.esc(c.got || '–')}</b>${c.k !== 'dung' && s.run.pad.how === 'xem' && c.want ? `<i lang="${lang}">${c.want}</i>` : ''}<span>${LABEL[c.k]}</span></li>`).join('')}</ul>`;
  // Khi vẽ lại thì chấm theo chữ đã bấm chấm (mark), không theo chữ đang gõ thêm, kẻo lộ đáp án.
  const grade = (t, fresh) => {
    const p = fresh || s.run.pad.mark === undefined ? s.run.pad : { ...s.run.pad, typed: s.run.pad.mark };
    if (t.kind === 'han') { const g = TT.gradeHan(p.typed, t.zh); return { ok: g.ok, cells: cells(g.cells, 'zh-Hans') }; }
    if (t.kind === 'py') { const g = TT.gradePinyin(p.typed, t.py); return g.bad ? { ok: false, note: 'Trang không đọc được pinyin này. Viết như nǐ hǎo hoặc ni3 hao3 nhé.' } : { ok: g.ok, cells: cells(g.cells, 'zh-Latn'), note: g.cells.length && g.cells.every(c => ['dung', 'chua-thanh'].includes(c.k)) && !g.ok ? 'Âm đúng cả rồi, còn thiếu thanh. Thêm dấu, hoặc thêm số 1 đến 4 sau mỗi tiếng.' : '' }; }
    if (t.kind === 'type') { const han = /[\u4e00-\u9fff]/.test(p.typed), g = han ? TT.gradeHan(p.typed, t.zh) : TT.gradePinyin(p.typed, t.py, false); return { ok: TT.checkTyped(p.typed, t.zh, t.py), cells: g.cells.length ? cells(g.cells, han ? 'zh-Hans' : 'zh-Latn') : '' }; }
    if (t.kind === 'thanh') { const want = syl(t), list = want.map((x, i) => ({ k: (x.t || 5) === p.picks[i] ? 'dung' : 'sai-thanh', got: TT.showPinyin({ s: x.s, t: p.picks[i] }), want: TT.showPinyin(x) })); return { ok: list.every(c => c.k === 'dung'), cells: cells(list, 'zh-Latn') }; }
    if (t.kind === 'fill') return { ok: !!t.options[p.picks[0]]?.ok, cells: '' };
    return { ok: TT.checkOrder(p.tray.map(i => t.tiles[i]), t.zh), cells: '', note: 'Bám theo thứ tự nghe được, đổi chỗ vài từ rồi thử lại.' };
  };
  const ready = t => { const p = s.run.pad; return t.kind === 'thanh' ? syl(t).every((_, i) => p.picks[i]) : t.kind === 'fill' ? p.picks.length > 0 : t.tiles ? p.tray.length === t.tiles.length : true; };
  const given = t => { const p = s.run.pad; return t.kind === 'thanh' ? syl(t).map((x, i) => TT.showPinyin({ s: x.s, t: p.picks[i] })).join(' ') : t.kind === 'fill' ? t.options[p.picks[0]]?.label || '' : t.tiles ? p.tray.map(i => t.tiles[i]).join(' ') : p.typed.trim(); };

  const TONES = [[1, 'Thanh 1', 'ˉ'], [2, 'Thanh 2', 'ˊ'], [3, 'Thanh 3', 'ˇ'], [4, 'Thanh 4', 'ˋ'], [5, 'Thanh nhẹ', '·']];
  const field = (t, done) => {
    const p = s.run.pad, off = done ? ' disabled' : '';
    if (t.kind === 'thanh') return syl(t).map((x, i) => `<fieldset class="tonepick"><legend>Tiếng thứ ${i + 1}: ${x.s.replace(/v/g, 'ü')}</legend>${TONES.map(([v, name, m]) => `<button data-act="chep-pick" data-i="${i}" data-v="${v}" aria-pressed="${p.picks[i] === v}"${off} aria-label="${name}">${v === 5 ? 'nhẹ' : `${v} <span aria-hidden="true">${m}</span>`}</button>`).join('')}</fieldset>`).join('');
    if (t.kind === 'fill') return `<p class="gap" lang="zh-Hans">${t.zh.split(' ').map((x, i) => (i === t.at ? `<span class="hole" aria-label="chỗ trống">${done ? TT.bare(x) : p.picks.length ? t.options[p.picks[0]].label : '？'}</span>${x.slice(TT.bare(x).length)}` : x)).join('')}</p><div class="tiles">${t.options.map((o, i) => `<button data-act="chep-pick" data-i="0" data-v="${i}" aria-pressed="${p.picks[0] === i}" lang="zh-Hans"${off}>${o.label}</button>`).join('')}</div>`;
    if (t.tiles) return `<div class="tray" aria-label="Câu của bạn">${p.tray.map((c, i) => `<button data-act="chep-untile" data-i="${i}" lang="zh-Hans"${off}>${t.tiles[c]}</button>`).join('') || '<span>Bấm các từ bên dưới theo thứ tự nghe được</span>'}</div><div class="tiles">${t.tiles.map((x, i) => `<button data-act="chep-tile" data-i="${i}" lang="zh-Hans"${p.tray.includes(i) || done ? ' disabled' : ''}>${x}</button>`).join('')}</div>`;
    const tip = t.kind === 'han' ? 'Gõ chữ Hán bạn nghe được' : t.kind === 'py' ? 'Gõ pinyin có thanh: nǐ hǎo, hoặc ni3 hao3' : 'Gõ chữ Hán, hoặc pinyin không cần dấu';
    return `<label class="type">${tip}<input id="go-chep" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done"${done ? ' readonly' : ''}></label>`;
  };
  const head = () => { const { opt } = s; return `${opt.kinds ? `<label class="pickone kinds"><span>Dạng bài</span><select id="chep-dang">${[['', 'Trộn đủ dạng'], ...Object.entries(NAMES)].map(([k, n]) => `<option value="${k}"${(opt.kind || '') === k ? ' selected' : ''}>${n}</option>`).join('')}</select></label>` : ''}`; };
  const draw = auto => {
    if (!s) return;
    const { el, run, opt } = s, t = run.list[R.cur(run)], p = run.pad, n = run.todo.length;
    if (!t) {
      const r = R.tally(run), first = s.moved; s.moved = false; if (!run.closed) { run.closed = true; save(true); opt.record?.(r, run); } if (opt.once) runs.end(run);
      el.innerHTML = `${head()}<div class="result"><h2 tabindex="-1">Đúng ngay lần đầu ${r.right} trên ${r.total} câu${r.hint ? `, ${r.hint} câu nhờ gợi ý` : ''}</h2>${quiz.board(r)}${quiz.again(run).replace('data-act="redo"', 'data-act="chep-redo"').replace('data-act="restart"', 'data-act="chep-restart"').replace('Làm lại từ đầu', 'Làm bộ câu mới')}${opt.end ? opt.end(r) : ''}</div>`;
      if (first) $('h2', el).focus({ preventScroll: true }); return;
    }
    const done = p.how === 'dung' || p.how === 'xem', hs = HINTS[t.kind], g = p.how && p.how !== 'dung' ? grade(t) : null;
    const answer = `${line(t.zh, t.py)}<span class="vi">${t.vi}</span>${t.kind === 'py' || t.kind === 'han' ? ` <span class="vi" lang="zh-Latn">${t.py}</span>` : ''}`;
    el.innerHTML = `${head()}<div class="quiz">${s.resumed ? `<p class="resume">Tiếp tục từ câu ${run.i + 1} của lần trước. <button class="link" data-act="chep-restart">Làm lại từ đầu</button></p>` : ''}
      <p class="cnt">Câu ${run.i + 1} trên ${n}</p><div class="prog" role="progressbar" aria-label="Tiến độ" aria-valuemin="0" aria-valuemax="${n}" aria-valuenow="${run.i}"><i style="width:${(100 * (run.i + (done ? 1 : 0))) / n}%"></i></div>
      <h3 class="q">${ASK[t.kind]}</h3><div class="face"><button class="hear huge" data-act="chep-hear" aria-label="Nghe lại">${SPEAKER}</button></div>
      <div class="bar mid">${ui.rate()}<button class="switch" data-act="chep-loop" aria-pressed="${loop}">Lặp lại câu</button></div>
      ${t.kind === 'order' ? `<p class="mean goal">${t.vi}</p>` : ''}${field(t, done)}
      ${p.hint && !done ? `<ul class="hints">${hs.slice(0, p.hint).map(f => `<li>${f(t)}</li>`).join('')}</ul>` : ''}
      <div class="fb" aria-live="polite">${done ? `<div class="ans ${p.how === 'dung' ? 'good' : 'bad'}"><b>${p.how === 'dung' ? (p.tried && p.first ? 'Đúng rồi, sau khi sửa.' : p.hint ? 'Đúng, nhờ gợi ý.' : 'Đúng rồi.') : 'Đáp án:'}</b> ${answer}</div>${g?.cells || ''}<button class="btn" data-act="chep-next">${run.i + 1 < n ? 'Câu tiếp' : 'Xem kết quả'}</button>`
      : `${g ? `<p class="bad"><b>Chưa đúng.</b> ${g.note || 'Nghe lại rồi sửa chỗ được đánh dấu nhé.'}</p>${g.cells}` : ''}<div class="row"><button class="btn" data-act="chep-check"${ready(t) ? '' : ' disabled'}>Chấm câu này</button>${p.hint < hs.length ? `<button class="btn quiet" data-act="chep-hint">Gợi ý ${p.hint + 1} trên ${hs.length}</button>` : ''}${p.tried || p.hint >= hs.length ? '<button class="btn quiet" data-act="chep-show">Xem đáp án</button>' : ''}</div><button class="link" data-act="chep-skip">Không nghe được? Bỏ qua câu này</button>`}</div></div>`;
    const input = $('#go-chep', el); if (input) input.value = p.typed;
    if (done) $('[data-act=chep-next]', el).focus({ preventScroll: true });
    else if (auto && !p.how) hear(true);
  };
  const edit = fn => { if (!s || behind()) return; s.resumed = false; fn(s.run.pad); save(); draw(); };
  // Lần sai đầu tiên cũng ghi ngay, nên bỏ dở giữa chừng vẫn còn dấu. Lần sau của cùng câu chỉ sửa kết quả cuối cùng.
  const settle = (t, ok, shown) => {
    const run = s.run, p = run.pad, k = R.cur(run), redo = k in run.re, tries = shown ? run.tr?.[k] || 0 : R.attempt(run), mine = shown && !p.typed && !p.tray.length && !p.picks.length ? '' : given(t);
    const now = TT.outcome({ ok, shown, hints: p.hint }), first = p.tried ? 'INCORRECT' : now;
    p.how = ok ? 'dung' : shown ? 'xem' : 'sai'; if (!ok && !shown) p.first ||= mine;
    if (ok || shown) { if (R.set(run, { ok: TT.isRight(first), r: first, f: first === now ? now : ok ? 'CORRECT_AFTER_RETRY' : now, ...(p.hint && { h: p.hint }) }) && redo) R.settle(run, k, now); }
    if ((ok || shown) && !run.closed && !s.opt.once && run.i + 1 >= run.todo.length) { run.closed = true; s.opt.record?.(R.tally(run), run); } // câu cuối: ghi điểm ngay
    const ms = spent(); p.tried = true; p.mark = p.typed; s.resumed = false; save();
    ui.answered({ id: `${run.id}:${k}`, sid: run.id, q: t, ok, shown, hints: p.hint, tries, typed: mine, ms }, s.opt.log);
    draw();
    if (ok || shown) { turn++; play(sound(t), null, true).catch(() => {}); } else $('#go-chep', s.el)?.focus({ preventScroll: true });
  };
  const check = () => {
    if (!s || behind()) return; const t = s.run.list[R.cur(s.run)], p = s.run.pad; if (!t || p.how === 'dung' || p.how === 'xem' || !ready(t)) return;
    if ('py han type'.split(' ').includes(t.kind) && !p.typed.trim()) { say('Bạn chưa gõ gì. Nghe câu rồi gõ lại nhé.'); return $('#go-chep', s.el)?.focus({ preventScroll: true }); }
    settle(t, grade(t, true).ok, false);
  };
  const next = skip => {
    if (!s || behind()) return; const t = s.run.list[R.cur(s.run)], again = R.cur(s.run) in s.run.re;
    if (skip ? !R.set(s.run, 's') : !R.get(s.run)) return;
    if (skip && !again) ui.answered({ id: `${s.run.id}:${R.cur(s.run)}`, sid: s.run.id, q: t, skip: true, ms: spent() }, s.opt.log);
    turn++; s.moved = true; s.run.i++; s.run.pad = blank(); s.resumed = false; since = Date.now(); save(); draw(true);
    if (s.el.getBoundingClientRect().top < 60) s.el.scrollIntoView({ block: 'start' });
  };
  let kind = '';
  const lesson = (el, l, { record, onward, kind: asked }, chosen) => {
    const at = k => `${l.id}/chep${k ? '/' + k : ''}`; // mỗi dạng một phiên riêng, nên đổi dạng không mất phần đang làm dở
    // Đường dẫn ghi rõ dạng thì mở dạng đó, không thì mở lại phiên dở gần nhất của bài.
    if (!chosen) kind = asked || ['', ...Object.keys(NAMES)].map(k => [k, TT.openRun(runs, at(k), TT.runCv(at(k), k)) || (k && TT.openRun(runs, at(''), TT.runCv(at(k), k)))]).filter(x => x[1] && !x[1].closed).sort((x, y) => (y[1].w || y[1].at) - (x[1].w || x[1].at))[0]?.[0] || '';
    if (!kind) { // dạng trộn dùng đúng tên cũ: phiên dạng khác của bản trước còn nằm đó thì dời đi trước, kẻo bị ghi đè
      const k = Object.keys(NAMES).find(x => TT.openRun(runs, at(''), TT.runCv(at(x), x))), old = k && runs.load(at('')), mine = k && runs.load(at(k)), time = r => r.w || r.at || 0;
      if (old && !old.closed && !(mine && time(mine) >= time(old)) && !runs.save({ ...old, key: at(k) }, true, [at('')])) { runs.forget(at(k)); kind = k; say(`Máy hết chỗ lưu nên chưa mở được dạng trộn. Bài “${NAMES[k]}” đang làm dở vẫn còn nguyên.`); }
    }
    TT.audio.rate = store.state.set.speed;
    ui.setPath(at(kind).slice(l.id.length + 1));
    const opt = { key: at(kind), was: kind && at(''), cv: TT.runCv(at(kind), kind), kinds: true, kind, make: () => TT.makeDictation(l, kind || undefined), log: { lesson: l.id, skill: 'nghe', type: 'chep' }, record, end: () => `<p>Mỗi bộ câu lấy ngẫu nhiên từ từ mới, ngữ pháp và hội thoại của bài. Câu sai đã vào sổ lỗi sai.</p>${onward()}` };
    start(el, opt); s.again = k => { if (k === kind) { runs.drop(opt.key); if (s.home) runs.drop(s.home); } kind = k; lesson(el, l, { record, onward }, true); };
  };
  return {
    lesson, start, NAMES, ASK,
    close: () => { turn++; loop = false; s = null; },
    pick: k => { s?.again?.(k); $('#chep-dang')?.focus({ preventScroll: true }); },
    typing: v => { if (s && !behind()) { s.run.pad.typed = v; save(); } },
    act: {
      'chep-hear': () => hear(), 'chep-check': check, 'chep-next': () => next(false), 'chep-skip': () => next(true),
      'chep-loop': b => { loop = !loop; b.setAttribute('aria-pressed', loop); if (loop) hear(); else { turn++; TT.audio.stop(); } },
      'chep-hint': () => edit(p => { p.hint++; }),
      'chep-show': () => { if (s && !behind()) settle(s.run.list[R.cur(s.run)], false, true); },
      'chep-pick': b => { const { i, v } = b.dataset; edit(p => { p.picks[+i] = +v; for (let k = 0; k < +i; k++) p.picks[k] ??= 0; p.how = ''; }); $(`[data-act=chep-pick][data-i="${i}"][data-v="${v}"]`, s.el)?.focus({ preventScroll: true }); },
      'chep-tile': b => { edit(p => { if (!p.tray.includes(+b.dataset.i)) p.tray.push(+b.dataset.i); p.how = ''; }); $('.tiles button:enabled, [data-act=chep-check]', s.el)?.focus({ preventScroll: true }); },
      'chep-untile': b => edit(p => { p.tray.splice(+b.dataset.i, 1); p.how = ''; }),
      'chep-redo': () => { if (!s || behind()) return; R.redo(s.run); s.run.pad = blank(); since = Date.now(); save(); draw(true); },
      'chep-restart': () => { if (s?.again) s.again(kind); else if (s) start(s.el, s.opt, true); },
    },
  };
};

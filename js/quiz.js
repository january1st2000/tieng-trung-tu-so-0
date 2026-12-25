/* Trắc nghiệm và thẻ ghi nhớ. Mỗi phiên lưu trên máy người học (store.runs), tải lại trang là làm tiếp đúng câu đang dở.
 * app.js đưa vào các mảnh dùng chung qua ui. Phần tính toán nằm ở TT.run trong core.js. */
globalThis.TT.createQuiz = ui => {
  const TT = globalThis.TT, R = TT.run, { $, store, play, line, sentence, hv, attr, byId, SPEAKER, say } = ui, runs = store.runs;
  let s = null; // phiên đang mở: { type, el, opt, run, make, resumed }

  /* ---------- Dùng chung ---------- */
  // Tab khác vừa làm tiếp chính phiên này thì lấy bản của tab đó, không ghi đè và không tính điểm hai lần.
  const behind = () => {
    if (!s.opt.key) return false;
    const now = runs.ahead(s.run); if (!now) return false;
    if (now.ended) {
      store.reload(); s.over = true;
      s.el.innerHTML = '<div class="result"><h2 tabindex="-1">Lượt này đã làm xong ở một tab khác</h2><p>Kết quả ở tab kia đã được ghi, nên trang không chấm lại.</p><div class="row"><button class="btn" data-act="restart">Làm lượt mới</button><a class="btn quiet" href="#trang-chu">Về lộ trình</a></div></div>';
      $('h2', s.el).focus({ preventScroll: true }); return true;
    }
    const list = s.unpack(now); if (!list) return false;
    s.run = { ...now, list }; draw(); say('Bài này vừa được làm ở một tab khác. Trang đã chuyển tới đúng chỗ đó.');
    return true;
  };
  const save = idle => { if (s.opt.key) { const r = { ...s.run, list: s.run.list.map(s.pack) }; runs.save(r, idle); s.run.n = r.n; } };
  let since = 0, asked = ''; // lúc câu đang hiện bắt đầu hiện ra
  const spent = () => Math.min(300000, Date.now() - since);
  // Mã sự kiện của câu k: câu hỏi lại trong cùng lượt dùng chung mã với câu gốc.
  const event = k => ({ id: `${s.run.id}:${s.run.list[k].of ?? k}`, sid: s.run.id });
  const begin = (type, el, make, opt, pack, unpack) => {
    s = { type, el, opt, make, pack, unpack: r => { const l = r.list.map(unpack); return l.every(Boolean) ? l : null; } };
    const old = opt.key && runs.load(opt.key), kept = old && (opt.daily ? old.cv === opt.cv : TT.runLives(old, opt.cv)) && s.unpack(old);
    if (kept) { s.run = { ...old, list: kept }; s.resumed = !old.closed && old.todo.length > 0 && (old.i > 0 || !!R.get(old)); s.older = s.resumed && old.cv !== opt.cv; }
    else { s.run = R.create(opt.key, opt.cv, make(), { open: false }); if (old) { runs.drop(opt.key); s.changed = !opt.daily; } save(true); }
    draw(opt.start !== false);
  };
  const restart = () => { if (s.opt.key) runs.drop(s.opt.key); const { type, el, make, opt } = s; (type === 'cards' ? cards : quiz)(el, make, opt); el.scrollIntoView?.({ block: 'nearest' }); };
  const back = () => (s.resumed ? `<p class="resume">${s.older ? 'Bài học vừa được cập nhật, còn đây là bộ câu hỏi bạn đang làm dở. ' : ''}Tiếp tục từ câu ${s.run.i + 1} của lần trước. <button class="link" data-act="restart">Làm lại từ đầu</button></p>`
    : s.changed ? '<p class="resume">Bài học vừa được cập nhật nên phần này bắt đầu lại từ đầu.</p>' : '');
  const draw = auto => (s.type === 'cards' ? drawCard() : drawQuiz(auto));

  /* ---------- Bảng kết quả, dùng cho mọi loại bài ---------- */
  const board = t => {
    const rows = [['Tổng số câu', t.total], ['Trả lời đúng', t.right], ...(t.hint ? [['Trong đó nhờ gợi ý', t.hint]] : []), ['Trả lời sai', t.wrong], ...(t.fixed ? [['Đã sửa đúng sau đó', t.fixed]] : []), ...(t.shown ? [['Xem đáp án', t.shown]] : []), ['Bỏ qua', t.skip], ...(t.left ? [['Chưa trả lời', t.left]] : []),
      ['Đã làm', TT.percent(t.doneRate)], ['Chính xác trên câu đã làm', TT.percent(t.hitRate)], ['Điểm cả bài', TT.percent(t.score)]];
    const lost = (t.right + t.skip) / t.total < TT.PASS_RATE; // làm nốt câu bỏ qua cũng không đủ điểm
    const state = t.passed ? 'Đạt.' : t.skip && lost ? `Chưa đạt, và còn ${t.skip} câu nghe chưa làm. Nên làm lại từ đầu.` : t.skip ? `Chưa đủ để chấm: cần làm thêm ${t.skip} câu nghe.` : `Chưa đạt. Cần làm hết các câu và đúng từ ${TT.percent(TT.PASS_RATE)}.`;
    return `<p class="verdict ${t.passed ? 'good' : 'bad'}"><b>${t.passed ? '✓' : '!'}</b> ${state}</p><dl class="board">${rows.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`;
  };
  const headline = t => (t.right === t.total ? 'Đúng hết rồi!' : `Đúng ${t.right} trên ${t.total} câu`);
  // Nút làm thêm: câu bỏ qua được tính điểm, câu sai chỉ để luyện.
  const again = r => {
    const need = R.need(r), skip = need.filter(k => !r.ans[k] || r.ans[k] === 's').length, bad = need.length - skip;
    const name = skip && bad ? `Làm ${skip} câu bỏ qua và ${bad} câu sai` : skip ? `Làm ${skip} câu đã bỏ qua` : `Làm lại ${bad} câu sai`;
    return `<div class="row">${need.length ? `<button class="btn${skip ? '' : ' quiet'}" data-act="redo">${name}</button>` : ''}<button class="btn quiet" data-act="restart">Làm lại từ đầu</button></div>${bad ? '<p class="hint">Làm lại câu sai là để nhớ, không đổi điểm. Muốn nâng điểm thì làm lại từ đầu.</p>' : ''}`;
  };

  /* ---------- Trắc nghiệm ---------- */
  const ASK = { meaning: 'Từ này nghĩa là gì?', reverse: 'Chữ nào có nghĩa này?', listen: 'Bạn nghe thấy từ nào?', tone: 'Từ này đọc thanh nào?', sound: 'Bạn nghe thấy âm nào?', hear: 'Câu bạn nghe có nghĩa là gì?', read: 'Câu này nghĩa là gì?' };
  const soundOf = q => (q.kind === 'intro' ? q.syl && { syl: q.syl } : q.kind === 'hear' ? { sentence: q.zh } : ['listen', 'tone', 'sound'].includes(q.kind) && { word: q.word.zh });
  // make() tạo bộ câu hỏi mới; chỉ gọi khi không có phiên dở. opt: { key, cv, log, end(t, từ sai), title(t), more(run), repeat, unsure, start, total, plain }
  // log: { lesson, skill, type, srs } cho biết ghi câu trả lời vào nhật ký thế nào; false là không ghi (bài xếp cấp).
  const quiz = (el, make, opt) => begin('quiz', el, make, opt, TT.packQuiz, q => TT.openQuiz(q, byId));

  const explain = (q, ok, a) => {
    const right = q.options.find(o => o.ok), mine = q.options[a.p], dot = x => x + (/[.!?…]$/.test(x) ? '' : '.');
    const word = w => `<b lang="zh-Hans">${w.zh}</b> <span lang="zh-Latn">${w.py}</span>: ${dot(w.vi)}`;
    const yours = !ok && mine?.word && mine.word !== q.word && ['meaning', 'reverse', 'listen', 'sound'].includes(q.kind) ? ` Bạn chọn ${word(mine.word)}` : !ok && mine && q.kind === 'tone' ? ` Bạn chọn <span lang="zh-Latn">${mine.label}</span>.` : '';
    if (q.zh) return `${line(q.zh, q.py)} ${q.kind === 'np' ? `${dot(q.vi)} ${q.why}` : dot(right.label)}`; // np: câu ngữ pháp, đáp án chính là câu tiếng Trung
    if (q.why) return (ok ? '' : `Đáp án là ${right.label}. `) + q.why;
    return word(q.word) + yours;
  };
  const drawQuiz = (auto = true) => {
    const { el, opt, run } = s, at = R.cur(run), key = `${run.id}:${run.i}:${run.todo.length}`; if (asked !== key) { asked = key; since = Date.now(); }
    if (at === undefined) {
      const more = !run.closed && opt.more?.(run);
      if (more) { R.add(run, more); save(); return drawQuiz(); }
      return finish();
    }
    const q = run.list[at], a = R.get(run), done = !!a && a !== 's', snd = soundOf(q), ok = done && a.ok, n = run.todo.length, total = Math.max(opt.total || 0, n);
    const face = ['meaning', 'tone'].includes(q.kind) ? (q.kind === 'tone' && opt.unsure ? '' : TT.hanzi(q.word.zh, { size: 112 })) : q.kind === 'reverse' ? `<p class="mean">${q.word.vi}</p>` : q.kind === 'read' ? `<p class="mean" lang="zh-Hans">${q.zh.replace(/ /g, '')}</p>` : '';
    const skips = snd || opt.needEar ? `<button class="link" data-act="skip-q">Không nghe được? Bỏ qua câu này</button><button class="link" data-act="skip-all"${ui.noSound() ? '' : ' hidden'}>Bỏ qua hết câu nghe, làm sau</button>` : '';
    el.innerHTML = `<div class="quiz">${back()}<p class="cnt">Câu ${run.i + 1} trên ${opt.total ? `khoảng ${total}` : n}${at in run.re ? ', làm lại câu sai' : ''}</p><div class="prog" role="progressbar" aria-label="Tiến độ" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${run.i}"><i style="width:${(100 * (run.i + (done ? 1 : 0))) / total}%"></i></div>
      <h2 class="q">${q.q || ASK[q.kind]}</h2><div class="face">${face}${snd ? `<button class="hear huge" data-act="play"${attr(snd)} aria-label="Nghe lại">${SPEAKER}</button>` : ''}</div>
      <div class="opts${['reverse', 'listen'].includes(q.kind) ? ' hz-opts' : ''}${q.kind === 'np' ? ' long' : ''}">${q.options.map((o, i) => `<button data-act="pick" data-i="${i}" ${done ? 'disabled' : ''} class="${done && o.ok ? 'yes' : done && i === a.p ? 'no' : ''}"${/[\u4e00-\u9fff]/.test(o.label) ? ' lang="zh-Hans"' : ''}><kbd>${done && o.ok ? '✓' : done && i === a.p ? '✗' : i + 1}</kbd><span>${q.kind === 'np' ? o.label.replace(/ /g, '') : o.label}</span></button>`).join('')}</div>
      <div class="fb" aria-live="polite">${done ? `<p class="${ok ? 'good' : 'bad'}"><b>${ok ? 'Đúng rồi.' : 'Chưa đúng.'}</b> ${explain(q, ok, a)}</p><button class="btn" data-act="next">${run.i + 1 < n || opt.more ? 'Câu tiếp' : 'Xem kết quả'}</button>${q.word && !q.zh ? `<div class="eg">${sentence(q.word.ex)}</div>` : ''}`
      : (opt.unsure ? `<button class="btn quiet" data-act="unsure">Tôi chưa biết</button>` : '') + skips}</div></div>`;
    if (done) $('[data-act=next]', el).focus({ preventScroll: true });
    else if (snd && auto) play(snd, $('.huge', el), true).catch(() => {});
  };
  // Trả lời xong câu cuối là ghi điểm ngay, không đợi bấm “Xem kết quả”. Xếp cấp (more) còn có thể hỏi tiếp; lượt ôn (once) không có điểm.
  const close = () => { const { run, opt } = s; if (run.closed || opt.more || opt.once || run.i + 1 < run.todo.length) return; run.closed = true; opt.record?.(R.tally(run), run); };
  // end chạy lại mỗi lần vẽ màn kết quả, nên việc ghi điểm chỉ làm một lần: opt.record.
  const finish = () => {
    const { el, opt, run } = s, t = R.tally(run), fresh = s.moved; s.moved = false;
    const missed = [...new Set(run.list.filter((q, k) => q.word && run.ans[k]?.ok === false).map(q => q.word))];
    if (!run.closed) { run.closed = true; opt.record?.(t, run); save(true); }
    const extra = opt.end(t, missed, run);
    el.innerHTML = `<div class="result"><h2 tabindex="-1">${opt.title ? opt.title(t, run) : headline(t)}</h2>${opt.plain ? '' : board(t) + again(run)}${extra}</div>`;
    if (fresh) $('h2', el).focus({ preventScroll: true });
    if (opt.once) runs.end(run);
  };
  const put = v => { if (behind()) return false; if (!R.set(s.run, v)) return false; s.resumed = s.changed = false; return true; };
  const pick = p => {
    const { opt, run } = s, at = R.cur(run), q = run.list[at];
    if (!q || (p >= 0 && !q.options[p])) return;
    const ok = !!q.options[p]?.ok, practice = at in run.re, code = TT.outcome({ ok }), ms = spent(); // p = -1 là “chưa biết”
    if (!put({ ok, p, r: code, f: code })) return;
    // Làm lại câu sai, hay gặp lại câu đó cuối lượt: vẫn là câu cũ, chỉ đổi kết quả cuối cùng. Xem TT.answer.
    const from = q.of ?? at, tries = R.attempt(s.run, from); if (practice || q.again) { if (q.again) s.run.tr[from] = Math.max(tries, 2); R.settle(s.run, from, code); }
    ui.answered({ ...event(at), q, ok, p, tries: s.run.tr[from], ms }, opt.log);
    if (!ok && opt.repeat && !q.again) R.add(s.run, [{ ...q, again: true, of: at, options: TT.shuffle(q.options) }]);
    close(); save(); drawQuiz();
    if (q.word && !['listen', 'tone', 'sound', 'hear'].includes(q.kind)) play(q.zh ? { sentence: q.zh } : { word: q.word.zh }, null, true).catch(() => {});
  };
  // Câu mới ngắn hay dài hơn câu trước, nên kéo lại nếu phần đầu câu hỏi đã trôi lên trên.
  const top = () => { if (s && s.el.getBoundingClientRect().top < 60) s.el.scrollIntoView({ block: 'start' }); };
  const step = () => { s.moved = true; s.run.i++; while (R.get(s.run) === 's') s.run.i++; s.resumed = s.changed = false; };
  const skip = all => {
    const at = R.cur(s.run), passed = []; if (!put('s')) return;
    if (!(at in s.run.re)) passed.push(at);
    if (all) for (const k of s.run.todo.slice(s.run.i + 1)) if ((s.opt.needEar || soundOf(s.run.list[k])) && !(k in s.run.re) && !s.run.ans[k]) { s.run.ans[k] = 's'; passed.push(k); }
    const ms = spent(); for (const k of passed) ui.answered({ ...event(k), q: s.run.list[k], skip: true, ms: k === at ? ms : 0 }, s.opt.log);
    step(); save(); drawQuiz(); top();
  };

  /* ---------- Thẻ ghi nhớ ---------- */
  const cards = (el, make, opt) => begin('cards', el, make, opt, w => w.zh, zh => byId[zh]);
  const drawCard = () => {
    const { el, run, opt } = s, w = run.list[R.cur(run)]; if (asked !== `${run.id}:${run.i}`) { asked = `${run.id}:${run.i}`; since = Date.now(); }
    if (!w) { runs.end(run); el.innerHTML = `<div class="result"><h2 tabindex="-1">Hết thẻ rồi!</h2>${opt.end()}</div>`; $('h2', el).focus({ preventScroll: true }); return; }
    el.innerHTML = `<div class="flash">${back()}<p class="cnt">Còn ${run.todo.length - run.i} thẻ</p><div class="card">${TT.hanzi(w.zh, { size: 132 })}
      ${run.open ? `<div class="back"><span class="py" lang="zh-Latn">${w.py}</span><p class="mean">${w.vi}</p>${hv(w)}${sentence(w.ex)}</div>` : ''}</div>
      <div class="row">${run.open ? '<button class="btn quiet" data-act="know" data-ok="0">Chưa nhớ</button><button class="btn" data-act="know" data-ok="1">Đã nhớ</button>' : '<button class="btn" data-act="flip">Lật thẻ</button>'}</div></div>`;
    $(run.open ? '[data-ok="1"]' : '[data-act=flip]', el).focus({ preventScroll: true });
  };
  const know = ok => {
    const { run, opt } = s, at = R.cur(run), w = run.list[at], from = run.list.indexOf(w), code = TT.outcome({ ok }), ms = spent();
    if (!run.open || !put({ ok, r: code, f: code })) return;
    const tries = R.attempt(s.run, from); if (from !== at) R.settle(s.run, from, code);
    ui.answered({ id: `${s.run.id}:${from}`, sid: s.run.id, q: { kind: 'the', word: w }, ok, self: true, tries, ms }, opt.log); // thẻ gặp lại trong cùng lượt không ghi vào lịch nữa
    if (!ok) R.add(s.run, [w]);
    s.run.i++; s.run.open = false; save(); drawCard();
  };

  return {
    quiz, cards, board, again, headline, explain, ASK, soundOf,
    close: () => { s = null; },
    keys: k => { if (s?.type === 'quiz' && !s.over && s.opt.start !== false && R.cur(s.run) !== undefined && !R.get(s.run)) pick(k); },
    act: {
      pick: b => pick(+b.dataset.i), unsure: () => pick(-1),
      next: () => { if (behind() || !R.get(s.run)) return; step(); save(); drawQuiz(); top(); },
      'skip-q': () => skip(false), 'skip-all': () => skip(true),
      redo: () => { if (behind()) return; R.redo(s.run); s.resumed = false; save(); drawQuiz(); s.el.scrollIntoView({ block: 'nearest' }); },
      restart,
      flip: () => { if (behind()) return; s.run.open = true; ui.meet(s.run.list[R.cur(s.run)].zh); save(); drawCard(); play({ word: s.run.list[R.cur(s.run)].zh }, null, true).catch(() => {}); },
      know: b => know(b.dataset.ok === '1'),
    },
  };
};

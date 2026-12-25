/* Phần “4 kỹ năng” của mỗi bài: Nghe, Nói, Đọc, Viết. app.js đưa vào các mảnh dùng chung qua ui. */
globalThis.TT.createSkills = ui => {
  const TT = globalThis.TT, R = TT.run, { $, store, play, line, sentence, SPEAKER, say, quiz } = ui, runs = store.runs;
  const NAMES = { nghe: 'Nghe', noi: 'Nói', doc: 'Đọc', viet: 'Viết' }, KEYS = Object.keys(NAMES);
  let now = 'nghe', lesson = null, box = null, mode = 'mau', kind = ''; // kind: dạng nghe chép ghi trên đường dẫn
  let run = 0; // tăng lên mỗi khi đổi màn hình, để việc đang chờ biết mà dừng

  const doneOf = l => store.state.skills[l.id] || [];
  const mark = k => { if (!doneOf(lesson).includes(k)) store.update(st => { st.skills[lesson.id] = [...(st.skills[lesson.id] || []), k]; }); drawTabs(); };
  // Ghi điểm một kỹ năng. Còn câu bỏ qua thì chưa tính là đã luyện.
  const record = (k, t, r) => { ui.record(`${lesson.id}/${k}`, t, r); if (t.complete) mark(k); else drawTabs(); };
  // Dấu luyện nói chỉ dùng được với đúng đoạn hội thoại đã luyện, đoạn đã sửa thì bỏ.
  const said = st => { const sp = st.speak[lesson.id]; return sp?.cv?.[0] === TT.version(lesson.dialog) ? sp : undefined; };
  const spoken = () => TT.spoken(lesson.dialog.lines, said(store.state));
  const label = k => {
    const t = store.state.tests[`${lesson.id}/${k}`], sp = k === 'noi' && spoken();
    if (sp && !sp.complete && !doneOf(lesson).includes(k)) { const n = Math.max(sp.mau.done, sp.A.done, sp.B.done); return n ? `Đã nói ${n} câu` : 'Chưa luyện'; }
    if (!t) return doneOf(lesson).includes(k) ? 'Đã luyện' : 'Chưa luyện';
    return t.passed ? `Đạt ${t.right}/${t.total}` : t.skip ? `Còn ${t.skip} câu` : `Chưa đạt ${t.right}/${t.total}`;
  };
  const drawTabs = () => {
    $('#ky-nang').innerHTML = KEYS.map(k => `<button data-act="skill" data-k="${k}" aria-pressed="${k === (now === 'chep' ? 'nghe' : now)}"><b>${NAMES[k]}</b><span>${label(k)}</span></button>`).join('');
  };
  const onward = () => {
    const n = KEYS[Math.max(0, KEYS.indexOf(now)) + 1];
    return `<div class="row"><button class="btn" data-act="${n ? `skill" data-k="${n}` : 'step" data-i="4'}">Tiếp tục: ${n ? NAMES[n].toLowerCase() : 'kiểm tra'}</button></div>`;
  };
  const talk = (lines, hidden) => `<ol class="talk"${hidden ? ' hidden' : ''}>${lines.map(([who, zh, py, vi]) => `<li class="${who === 'A' ? 'a' : 'b'}">${sentence([zh, py, vi])}</li>`).join('')}</ol>`;
  const ask = (qs, lines) => qs.map(([q, at, ...o]) => ({ kind: 'intro', q, zh: lines[at].at(-3), py: lines[at].at(-2), options: TT.shuffle(o.map((label, i) => ({ label, ok: i === 0 }))) }));
  const SPEEDS = [[0.75, 'Chậm'], [1, 'Vừa'], [1.25, 'Nhanh']];
  const rate = () => `<span class="speeds" role="group" aria-label="Tốc độ đọc">${SPEEDS.map(([v, name]) => `<button class="switch" data-act="rate" data-v="${v}" aria-pressed="${TT.audio.rate === v}">${name} ${String(v).replace('.', ',')}x</button>`).join('')}</span>`;
  const ways = on => !TT.createDictation ? '' : `<div class="bar ways"><button class="switch" data-act="skill" data-k="nghe" aria-pressed="${on === 'nghe'}">Nghe hiểu</button><button class="switch" data-act="skill" data-k="chep" aria-pressed="${on === 'chep'}">Nghe chép</button></div>`;

  /* ---------- Nghe ---------- */
  const hear = () => {
    const s = lesson.skills;
    TT.audio.rate = store.state.set.speed;
    box.innerHTML = `${ways('nghe')}<h2>Nghe hiểu</h2><p>Đây là đoạn hội thoại mới, bạn chưa đọc lần nào. Nghe mấy lần cũng được, rồi chọn câu trả lời.</p>
      <div class="bar"><button class="btn" data-act="play-all">${SPEAKER}Nghe cả đoạn</button>${rate()}<button class="switch" data-act="peek" aria-pressed="false">Hiện lời thoại</button></div>
      ${talk(s.hear, true)}<div id="quiz"></div>`;
    quiz.quiz($('#quiz'), () => ask(s.hq, s.hear), { key: lesson.id + '/nghe', cv: TT.version(s), needEar: true, log: { lesson: lesson.id, skill: 'nghe', type: 'nghe' }, record: (t, r) => record('nghe', t, r), end: t => { if (t.complete) peek(true); return `<p>${t.complete ? 'Lời thoại đã hiện ở trên. Nghe lại một lần nữa, vừa nghe vừa nhìn chữ.' : 'Khi nào nghe được thì quay lại làm các câu đã bỏ qua.'}</p>${onward()}`; } });
  };
  const peek = on => { const t = $('.talk', box) || $('.trans', box), b = $('[data-act=peek]', box); t.hidden = !on; b.setAttribute('aria-pressed', on); };

  /* ---------- Đọc ---------- */
  const read = () => {
    const s = lesson.skills;
    box.innerHTML = `<h2>Đọc hiểu</h2><p>Thử đọc khi chưa hiện pinyin. Từ nào quên thì bấm vào từ đó.</p>
      <div class="bar"><button class="switch" data-act="read-py" aria-pressed="false">Hiện pinyin</button><button class="switch" data-act="peek" aria-pressed="false">Hiện bản dịch</button></div>
      <div class="read bare">${s.read.map(([zh, py]) => line(zh, py)).join('')}</div>
      <div class="trans" hidden><p>${s.read.map(x => x[2]).join(' ')}</p><button class="btn quiet" data-act="play-read">${SPEAKER}Nghe đọc cả đoạn</button></div><div id="quiz"></div>`;
    quiz.quiz($('#quiz'), () => ask(s.rq, s.read), { key: lesson.id + '/doc', cv: TT.version(s), log: { lesson: lesson.id, skill: 'doc', type: 'doc' }, record: (t, r) => record('doc', t, r), end: () => { peek(true); return `<p>Bản dịch đã hiện ở trên. Hãy đọc to cả đoạn một lần rồi nghe để so lại.</p>${onward()}`; } });
  };
  const playRead = async btn => {
    const me = ++run, zs = [...box.querySelectorAll('.read .zh')];
    for (const [i, [zh]] of lesson.skills.read.entries()) {
      zs[i].classList.add('speaking');
      const full = await play({ sentence: zh }, btn).catch(() => false);
      zs[i].classList.remove('speaking');
      if (!full || me !== run) return;
    }
  };

  /* ---------- Nói ---------- */
  let rec = null, stream = null, clip = null, mine = null, at = 0, role = 'A', mic = '', turn = 0, hinted = false, asking = false;
  const mute = new Set(); // câu không phát được tiếng, chỉ những câu này được bỏ qua bước nghe mẫu
  const release = () => {
    if (rec?.state === 'recording') { rec.onstop = null; rec.stop(); }
    rec = null; stream?.getTracks().forEach(t => t.stop()); stream = null;
    mine?.pause(); mine = null; if (clip) URL.revokeObjectURL(clip); clip = null;
  };
  const lines = () => lesson.dialog.lines;
  // Dấu từng câu lưu riêng cho đọc theo mẫu và cho từng vai.
  const part = () => (mode === 'mau' ? 'mau' : role), flags = (i = at) => said(store.state)?.[part()]?.[i] || '';
  // Dấu từng câu giữ mãi, còn nhật ký tính theo ngày. Hôm sau nói lại câu cũ thì ngày hôm đó vẫn được ghi.
  const logId = (i = at) => `${TT.today()}:noi:${lesson.id}:${part()}:${i}`, today = () => store.state.log.some(e => e.eventId === logId());
  const flag = f => {
    if (at >= lines().length) return false;
    const was = TT.said(flags()), anew = was && /[tg]/.test(f) && !today(); if (flags().includes(f) && !anew) return false;
    store.update(st => { const sp = (st.speak[lesson.id] = said(st) || {}), a = (sp[part()] ||= []); for (let i = 0; i <= at; i++) a[i] ||= ''; if (!a[at].includes(f)) a[at] += f; sp.cv = [TT.version(lesson.dialog)]; });
    if (f !== 'x' && f !== 'k') ui.touch(lesson); // mới xem thì chưa phải là học
    const run_ = keep(/[ntg]/.test(f)); if ((!was || anew) && TT.said(flags())) ui.practiced({ id: logId(), sid: run_.id, lesson: lesson.id, skill: 'noi', type: 'noi', question: `noi/${lesson.id}/${part()}/${at}` });
    if (spoken().complete) mark('noi'); else drawTabs();
    return true;
  };
  const keep = work => { const key = lesson.id + '/noi', cv = TT.version(lesson.dialog), old = runs.load(key, cv), r = { ...R.create(key, cv, []), ...(old && { id: old.id, w: old.w, n: old.n }), mode, role, pos: at }; runs.save(r, !work); return r; };
  const speak = () => {
    box.innerHTML = `<h2>Luyện nói</h2><p>Nghe mẫu, đọc to theo, rồi bấm xác nhận hoặc ghi âm. Chỉ chuyển câu thì chưa tính là đã luyện.</p><div class="bar"><button class="switch" data-act="say-mode" data-m="mau" aria-pressed="${mode === 'mau'}">Đọc theo mẫu</button><button class="switch" data-act="say-mode" data-m="vai" aria-pressed="${mode === 'vai'}">Đóng vai hội thoại</button></div><div id="noi" class="say-box"></div>`;
    drawSpeak();
  };
  const drawSpeak = () => { keep(); mode === 'mau' ? drawSay() : drawRole(); };
  // Vẽ lại mà không làm mất chỗ đang đứng của người dùng bàn phím.
  const redraw = () => { const a = document.activeElement?.dataset?.act; mode === 'mau' ? drawSay() : drawRole(true); if (a) $(`#noi [data-act=${a}]:enabled`, box)?.focus({ preventScroll: true }); };
  const own = () => lines().map((_, i) => i).filter(i => mode === 'mau' || lines()[i][0] === role);
  const dots = () => `<div class="dots" role="group" aria-label="Các câu của bạn">${own().map(i => `<button data-act="say-go" data-i="${i}" class="${TT.said(flags(i)) ? 'ok' : flags(i) ? 'part' : ''}"${i === at ? ' aria-current="step"' : ''} aria-label="Câu ${i + 1}: ${TT.sayLabel(flags(i))}">${TT.said(flags(i)) ? '✓' : ''}${i + 1}</button>`).join('')}</div>`;
  const over = (el, extra, next) => {
    const left = own().filter(i => !TT.said(flags(i)));
    el.innerHTML = `${extra}<div class="result"><h3 tabindex="-1">${left.length ? `Còn ${left.length} câu chưa luyện` : mode === 'mau' ? `Bạn đã luyện hết ${lines().length} câu!` : 'Bạn đã nói hết vai này!'}</h3>
      ${left.length ? `<p>Câu ${left.map(i => i + 1).join(', ')}. Nghe mẫu và đọc to từng câu thì phần này mới tính là xong.</p><div class="row"><button class="btn" data-act="say-go" data-i="${left[0]}">Luyện câu ${left[0] + 1}</button>` : `<p>${mode === 'mau' ? 'Giờ thử đóng vai: trang nói một câu, bạn đáp một câu.' : 'Đổi vai và nói lại cả đoạn thì sẽ nhớ lâu hơn.'}</p><div class="row">${next}`}<button class="btn quiet" data-act="skill" data-k="doc">Tiếp tục: đọc</button></div></div>`;
    $('h3', el).focus({ preventScroll: true });
  };
  const recordBtn = () => { const on = rec?.state === 'recording'; return `<button class="btn${on ? ' rec' : ''}" data-act="rec">${on ? 'Dừng ghi âm' : clip ? 'Ghi âm lại' : 'Ghi âm giọng bạn'}</button>${clip && !on ? '<button class="btn quiet" data-act="compare">Nghe mẫu rồi nghe bạn</button>' : ''}`; };
  const hint = () => (mic || (rec?.state === 'recording' ? 'Đang ghi. Đọc to câu trên, xong thì bấm dừng.' : clip ? 'Nghe kỹ từng thanh: chữ nào lên, chữ nào xuống, có giống mẫu không?' : 'Bản ghi chỉ nằm trên máy này và tự mất khi bạn rời trang. Trang không chấm điểm phát âm.'));
  const drawSay = () => {
    const el = $('#noi'), ls = lines(), l = ls[at];
    if (!l) return over(el, dots(), '<button class="btn" data-act="say-mode" data-m="vai">Đóng vai hội thoại</button>');
    flag('x'); if (mute.has(l[1])) flag('k');
    const f = flags(), ready = /[nk]/.test(f), said = TT.said(f), told = /t/.test(f) && today();
    el.innerHTML = `${dots()}<p class="cnt">Câu ${at + 1} trên ${ls.length}: <b>${TT.sayLabel(f)}</b></p><div class="card">${sentence(l.slice(1))}</div>
      <div class="row">${recordBtn()}<button class="btn quiet" data-act="say-done"${ready && !told ? '' : ' disabled'}>${told ? 'Đã đọc to câu này' : 'Tôi đã đọc to câu này'}</button><button class="btn${said ? '' : ' quiet'}" data-act="say-next">${at + 1 < ls.length ? 'Câu tiếp' : 'Xem kết quả'}</button></div>
      <p class="hint" aria-live="polite">${ready || rec?.state === 'recording' || mic ? '' : 'Bấm loa nghe hết câu mẫu trước đã. '}${hint()}</p>`;
  };
  const record_ = async () => {
    if (rec?.state === 'recording') return rec.stop();
    if (asking) return; // đang chờ xin phép micro, bấm thêm không mở thêm luồng nữa
    asking = true; const me = run, i = at; TT.audio.stop(); mine?.pause();
    try {
      const got = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (me !== run) return got.getTracks().forEach(t => t.stop()); // đã sang màn hình khác trong lúc chờ xin phép
      stream = got;
      const parts = [], tape = (rec = new MediaRecorder(stream));
      rec.ondataavailable = e => { if (e.data.size) parts.push(e.data); };
      rec.onstop = () => {
        if (rec !== tape) return; // đã sang câu khác ngay lúc vừa bấm dừng
        if (clip) URL.revokeObjectURL(clip); clip = parts.length ? URL.createObjectURL(new Blob(parts, { type: rec.mimeType })) : null;
        stream?.getTracks().forEach(t => t.stop()); stream = null; if (clip && i === at) flag('g');
        redraw(); $('[data-act=compare]', box)?.focus({ preventScroll: true });
      };
      rec.start(); mic = '';
    } catch (e) {
      if (me !== run) return;
      stream?.getTracks().forEach(t => t.stop()); stream = null; rec = null;
      mic = e?.name === 'NotFoundError' ? 'Máy này không có micro. Bạn vẫn luyện được: nghe mẫu, đọc to theo rồi bấm xác nhận.' : 'Trình duyệt chưa cho trang dùng micro. Bạn vẫn luyện được: nghe mẫu, đọc to theo rồi bấm xác nhận.';
    } finally { asking = false; }
    redraw(); $('[data-act=rec]', box)?.focus({ preventScroll: true });
  };
  const compare = async () => {
    const me = run, c = clip, t = ++turn, a = (mine ||= new Audio());
    a.src = c; a.muted = true; a.play().then(() => { a.pause(); a.currentTime = 0; }, () => {}); // xin phép phát ngay lúc bấm, iPhone không cho xin sau
    try { if (!(await play({ sentence: lines()[at][1] }, $('.hear', box)))) return; } catch { /* đã báo lỗi, vẫn cho nghe giọng mình */ }
    if (me !== run || c !== clip || t !== turn) return;
    a.onended = () => { if (me === run && c === clip && flag('l')) redraw(); };
    a.muted = false; a.currentTime = 0; a.play().catch(() => {});
  };
  // app.js báo mỗi khi một câu phát hết, hoặc không phát được (lost).
  const heard = (what, lost) => {
    if (what.sentence) mute[lost ? 'add' : 'delete'](what.sentence);
    if (now !== 'noi' || !box?.isConnected || !$('#noi')) return;
    const l = lines()[at], mine_ = l && (mode === 'mau' || l[0] === role);
    if (mine_ && what.sentence === l[1] && flag(lost ? 'k' : 'n')) redraw();
  };
  // Đóng vai: trang đọc câu của người kia, tới lượt mình thì chỉ hiện nghĩa tiếng Việt.
  const drawRole = still => {
    const el = $('#noi'), ls = lines(), l = ls[at];
    const pick = `<div class="bar"><p>Bạn đóng vai:</p>${['A', 'B'].map((r, i) => `<button class="switch" data-act="role" data-r="${r}" aria-pressed="${role === r}">${i ? 'Người thứ hai' : 'Người thứ nhất'}</button>`).join('')}</div>${dots()}`;
    if (!l) return over(el, pick, `<button class="btn" data-act="role" data-r="${role === 'A' ? 'B' : 'A'}">Đổi vai</button>`);
    const me = l[0] === role; if (me) { flag('x'); if (mute.has(l[1])) flag('k'); }
    const f = flags(), ready = /[nk]/.test(f), told = /t/.test(f) && today();
    el.innerHTML = `${pick}<p class="cnt">${at === 0 ? lesson.dialog.scene : `Câu ${at + 1} trên ${ls.length}`}${me ? `: <b>${TT.sayLabel(f)}</b>` : ''}</p><div class="card">${me ? `<p class="cnt">Đến lượt bạn, nói bằng tiếng Trung:</p><p class="mean">${l[3]}</p><div id="goi-y">${hinted ? sentence(l.slice(1)) : ''}</div>` : sentence(l.slice(1))}</div>
      <div class="row">${me ? `${recordBtn()}${hinted ? `<button class="btn quiet" data-act="say-done"${ready && !told ? '' : ' disabled'}>${told ? 'Đã nói câu này' : 'Tôi đã nói câu này'}</button>` : '<button class="btn quiet" data-act="role-hint">Nghe câu mẫu để so</button>'}<button class="btn${TT.said(f) ? '' : ' quiet'}" data-act="role-next">Tiếp</button>` : '<button class="btn" data-act="role-next">Tiếp</button>'}</div>
      ${me ? `<p class="hint" aria-live="polite">${ready ? '' : 'Tự nói trước, rồi nghe câu mẫu để so. '}${hint()}</p>` : ''}`;
    if (still) return;
    $('[data-act=role-next]', el).focus({ preventScroll: true });
    if (!me) { const t = run, i = at; play({ sentence: l[1] }, $('.hear', el), true).then(full => { if (full && t === run && i === at && mode === 'vai') { at++; hinted = false; drawSpeak(); } }, () => {}); }
  };
  const goSay = i => { stop(); hinted = false; at = i; drawSpeak(); };

  /* ---------- Viết ---------- */
  // Phiên viết dùng chung TT.run với trắc nghiệm. pad là phần đang làm dở của câu hiện tại: thẻ đã xếp, chữ đã gõ, đã sai chưa.
  let job = null, moved = false; // moved: vừa bấm sang màn kết quả, chứ không phải mở lại
  const blank = () => ({ tray: [], typed: '', tried: false, how: '', first: '' }); // how: '' đang làm, 'sai' vừa chấm sai, 'dung' đúng, 'xem' đã xem đáp án
  const saveJob = idle => runs.save(job, idle);
  let since = 0;
  const spent = () => { const ms = Math.min(300000, Date.now() - since); since = Date.now(); return ms; };
  const write = fresh => {
    const key = lesson.id + '/viet', cv = TT.runCv(key), saved = !fresh && runs.load(key, cv), old = saved && Array.isArray(saved.pad?.tray) && saved.list.every(t => t.zh && t.py && (t.kind === 'type' || Array.isArray(t.tiles))) ? saved : null;
    job = old || R.create(key, cv, TT.makeWriting(lesson), { pad: blank() });
    job.resumed = !!old && !old.closed && (old.i > 0 || old.pad.tray.length > 0 || old.pad.typed !== '' || old.pad.tried);
    if (!old) saveJob(true); since = Date.now();
    drawTask(true);
  };
  const behind = () => { const now = runs.ahead(job); if (!now) return false; job = now; drawTask(); say('Bài này vừa được làm ở một tab khác. Trang đã chuyển tới đúng chỗ đó.'); return true; };
  const drawTask = fresh => {
    const t = job.list[R.cur(job)], p = job.pad, n = job.todo.length;
    if (!t) {
      const r = R.tally(job), first = moved; moved = false; if (!job.closed) { job.closed = true; saveJob(true); record('viet', r, job); }
      box.innerHTML = `<div class="result"><h2 tabindex="-1">Đúng ngay lần đầu ${r.right} trên ${r.total} câu</h2>${quiz.board(r)}${quiz.again(job).replace('data-act="redo"', 'data-act="task-redo"').replace('data-act="restart"', 'data-act="task-restart"')}<p>Muốn nhớ chữ, hãy chép lại các câu này ra giấy. Quên nét thì mở phần Từ mới, bấm vào chữ để xem cách viết.</p>${onward()}</div>`;
      if (first) $('h2', box).focus({ preventScroll: true }); return;
    }
    const solved = p.how === 'dung' || p.how === 'xem';
    const body = t.kind === 'order'
      ? `<div class="tray" aria-label="Câu của bạn">${p.tray.map((c, i) => `<button data-act="untile" data-i="${i}" lang="zh-Hans"${solved ? ' disabled' : ''}>${t.tiles[c]}</button>`).join('') || '<span>Bấm các từ bên dưới theo đúng thứ tự</span>'}</div>
         <div class="tiles">${t.tiles.map((x, i) => `<button data-act="tile" data-i="${i}" lang="zh-Hans"${p.tray.includes(i) || solved ? ' disabled' : ''}>${x}</button>`).join('')}</div>`
      : `<div class="face"><button class="hear huge" data-act="play" data-sentence="${t.zh}" aria-label="Nghe câu">${SPEAKER}</button></div>
         <label class="type">Gõ chữ Hán, hoặc pinyin không cần dấu (nǐ hǎo gõ là ni hao)<input id="go" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"${solved ? ' readonly' : ''}></label>`;
    const note = solved ? `<p class="${p.how === 'dung' ? 'good' : 'bad'}"><b>${p.how === 'dung' ? (p.tried && p.first ? 'Đúng rồi, sau khi sửa.' : 'Đúng rồi.') : 'Đáp án:'}</b> ${line(t.zh, t.py)}</p>` : p.how === 'sai' ? `<p class="bad"><b>Chưa đúng.</b> ${t.kind === 'order' ? 'Bám theo ý câu tiếng Việt, đổi chỗ vài từ rồi thử lại. Bấm vào từ để lấy ra.' : 'Nghe lại rồi sửa nhé.'}</p>` : '';
    box.innerHTML = `<h2>Luyện viết câu</h2><div class="quiz">${job.resumed ? `<p class="resume">Tiếp tục từ câu ${job.i + 1} của lần trước. <button class="link" data-act="task-restart">Làm lại từ đầu</button></p>` : ''}<p class="cnt">Câu ${job.i + 1} trên ${n}</p><h2 class="q">${t.kind === 'order' ? 'Xếp thành câu tiếng Trung' : 'Nghe rồi viết lại câu này'}</h2><p class="mean goal">${t.vi}</p>${body}
      <div class="fb" aria-live="polite">${note}${solved ? `<button class="btn" data-act="task-next">${job.i + 1 < n ? 'Câu tiếp' : 'Xem kết quả'}</button>` : `<div class="row"><button class="btn" data-act="task-check"${t.kind === 'order' && p.tray.length < t.tiles.length ? ' disabled' : ''}>Chấm câu này</button>${p.tried ? '<button class="btn quiet" data-act="task-show">Xem đáp án</button>' : ''}</div>${t.kind === 'type' ? `<button class="link" data-act="task-skip">Không nghe được? Bỏ qua câu này</button>` : ''}`}</div></div>`;
    const input = $('#go', box); if (input) input.value = p.typed;
    if (solved) $('[data-act=task-next]', box).focus({ preventScroll: true });
    else if (fresh && t.kind === 'type') play({ sentence: t.zh }, $('.huge', box), true).catch(() => {});
  };
  const pad = fn => { if (behind()) return; job.resumed = false; fn(job.pad); saveJob(); drawTask(); };
  const answer = (ok, shown) => {
    if (behind()) return;
    const k = R.cur(job), t = job.list[k], p = job.pad, redo = k in job.re, tries = shown ? job.tr?.[k] || 0 : R.attempt(job), mine = t.kind === 'order' ? p.tray.map(i => t.tiles[i]).join(' ') : p.typed.trim();
    const now = TT.outcome({ ok, shown }), first = p.tried ? 'INCORRECT' : now, ms = spent(); job.resumed = false;
    p.how = ok ? 'dung' : shown ? 'xem' : 'sai'; if (!ok && !shown) p.first ||= mine;
    if ((ok || shown) && R.set(job, { ok: TT.isRight(first), r: first, f: first === now ? now : ok ? 'CORRECT_AFTER_RETRY' : now }) && redo) R.settle(job, k, now);
    if ((ok || shown) && !job.closed && job.i + 1 >= job.todo.length) { job.closed = true; record('viet', R.tally(job), job); } // câu cuối: ghi điểm ngay
    p.tried = true; saveJob();
    ui.answered({ id: `${job.id}:${k}`, sid: job.id, q: t, ok, shown, tries, typed: mine, ms }, { lesson: lesson.id, skill: 'viet', type: 'viet' }); // lần đầu quyết định điểm, lần sau chỉ đổi kết quả cuối cùng
    drawTask();
    if (ok || shown) play({ sentence: t.zh }, null, true).catch(() => {});
    else $('#go', box)?.focus({ preventScroll: true });
  };
  const check = () => {
    const t = job.list[R.cur(job)], p = job.pad; if (!t || p.how === 'dung' || p.how === 'xem') return;
    if (t.kind === 'type' && !p.typed.trim()) { say('Bạn chưa gõ gì. Nghe câu rồi gõ lại nhé.'); return $('#go', box)?.focus({ preventScroll: true }); }
    answer(t.kind === 'order' ? TT.checkOrder(p.tray.map(i => t.tiles[i]), t.zh) : TT.checkTyped(p.typed, t.zh, t.py));
  };
  const nextTask = skip => {
    if (behind()) return;
    const k = R.cur(job), redo = k in job.re; if (skip ? !R.set(job, 's') : !R.get(job)) return;
    if (skip && !redo) ui.answered({ id: `${job.id}:${k}`, sid: job.id, q: job.list[k], skip: true, ms: spent() }, { lesson: lesson.id, skill: 'viet', type: 'viet' });
    moved = true; job.i++; job.pad = blank(); job.resumed = false; since = Date.now(); saveJob(); drawTask(true);
  };

  const chep = () => {
    box.innerHTML = `${ways('chep')}<h2>Nghe chép</h2><p>Nghe từng câu rồi viết lại những gì nghe được. Sai chữ nào trang chỉ ra chữ đó.</p><div id="chep"></div>`;
    ui.dictation.lesson($('#chep', box), lesson, { rate, kind, record: (t, r) => ui.record(`${lesson.id}/chep`, t, r), onward });
  };
  const VIEW = { nghe: hear, ...(TT.createDictation && { chep }), noi: speak, doc: read, viet: write };
  const open = k => {
    stop(); now = VIEW[k] ? k : 'nghe'; ui.setPath(now); quiz.close(); ui.dictation.close(); TT.audio.rate = 1; drawTabs();
    if (now === 'noi') { const r = runs.load(lesson.id + '/noi', TT.version(lesson.dialog)); at = 0; hinted = false; if (r && r.pos < lines().length) { at = r.pos; mode = r.mode === 'vai' ? 'vai' : 'mau'; role = r.role === 'B' ? 'B' : 'A'; } }
    VIEW[now]();
  };
  const stop = () => { run++; release(); TT.audio.stop(); };

  return {
    KEYS, NAMES, stop, heard, rate,
    hush: () => mine?.pause(), // câu mẫu phát thì giọng mình phải im
    html: '<div class="signs skills" id="ky-nang" role="group" aria-label="Chọn kỹ năng"></div><div id="luyen"></div>',
    mount(l, k, sub) { lesson = l; box = $('#luyen'); kind = sub || ''; open(k || now); kind = ''; },
    reset() { now = 'nghe'; mode = 'mau'; mic = ''; },
    // Chữ đang gõ dở cũng được giữ lại.
    typing: v => { if (now === 'viet' && job && !behind()) { job.pad.typed = v; saveJob(); } },
    act: {
      skill: b => { open(b.dataset.k); $(`#ky-nang [data-k=${now === 'chep' ? 'nghe' : now}]`).focus({ preventScroll: true }); $('#phan').scrollIntoView({ block: 'start' }); },
      rate: b => { TT.audio.rate = +b.dataset.v; store.update(st => { st.set.speed = TT.audio.rate; }); b.parentElement.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); },
      peek: b => peek(b.getAttribute('aria-pressed') !== 'true'),
      'read-py': b => { const off = $('.read', box).classList.toggle('bare'); b.setAttribute('aria-pressed', !off); },
      'play-read': playRead,
      'say-mode': b => { stop(); mode = b.dataset.m; at = 0; hinted = false; speak(); },
      rec: record_, compare,
      'say-next': () => goSay(at + 1), 'say-go': b => goSay(+b.dataset.i),
      'say-done': () => { if (/[nk]/.test(flags()) && flag('t')) redraw(); $(mode === 'mau' ? '[data-act=say-next]' : '[data-act=role-next]', box)?.focus({ preventScroll: true }); },
      role: b => { stop(); role = b.dataset.r; at = 0; hinted = false; drawSpeak(); },
      'role-next': () => goSay(at + 1),
      'role-hint': () => { hinted = true; drawRole(true); play({ sentence: lines()[at][1] }, $('#goi-y .hear', box)).catch(() => {}); },
      tile: b => { pad(p => { if (!p.tray.includes(+b.dataset.i)) p.tray.push(+b.dataset.i); p.how = ''; }); $('.tiles button:enabled, [data-act=task-check]', box)?.focus({ preventScroll: true }); },
      untile: b => pad(p => { p.tray.splice(+b.dataset.i, 1); p.how = ''; }),
      'task-check': check, 'task-show': () => answer(false, true), 'task-next': () => nextTask(false), 'task-skip': () => nextTask(true),
      'task-redo': () => { if (behind()) return; R.redo(job); job.pad = blank(); saveJob(); drawTask(true); },
      'task-restart': () => { runs.drop(lesson.id + '/viet'); write(true); },
    },
  };
};

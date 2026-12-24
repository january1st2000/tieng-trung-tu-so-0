/* Phần “4 kỹ năng” của mỗi bài: Nghe, Nói, Đọc, Viết. app.js đưa vào các mảnh dùng chung qua ui. */
globalThis.TT.createSkills = ui => {
  const TT = globalThis.TT, { $, store, play, line, sentence, SPEAKER, startQuiz, setSession } = ui;
  const NAMES = { nghe: 'Nghe', noi: 'Nói', doc: 'Đọc', viet: 'Viết' }, KEYS = Object.keys(NAMES);
  let now = 'nghe', lesson = null, box = null, mode = 'mau';
  let run = 0; // tăng lên mỗi khi đổi màn hình, để việc đang chờ biết mà dừng

  const doneOf = l => store.state.skills[l.id] || [];
  const mark = k => { if (!doneOf(lesson).includes(k)) { store.state.skills[lesson.id] = [...doneOf(lesson), k]; store.save(); } drawTabs(); };
  const drawTabs = () => {
    $('#ky-nang').innerHTML = KEYS.map(k => `<button data-act="skill" data-k="${k}" aria-pressed="${k === now}"><b>${NAMES[k]}</b><span>${doneOf(lesson).includes(k) ? 'Đã luyện' : 'Chưa luyện'}</span></button>`).join('');
  };
  const onward = () => {
    const n = KEYS[KEYS.indexOf(now) + 1];
    return `<div class="row"><button class="btn" data-act="${n ? `skill" data-k="${n}` : 'step" data-i="4'}">Tiếp tục: ${n ? NAMES[n].toLowerCase() : 'kiểm tra'}</button><button class="btn quiet" data-act="skill" data-k="${now}">Luyện lại</button></div>`;
  };
  const talk = (lines, hidden) => `<ol class="talk"${hidden ? ' hidden' : ''}>${lines.map(([who, zh, py, vi]) => `<li class="${who === 'A' ? 'a' : 'b'}">${sentence([zh, py, vi])}</li>`).join('')}</ol>`;
  const ask = (qs, lines) => qs.map(([q, at, ...o]) => ({ kind: 'intro', q, zh: lines[at].at(-3), py: lines[at].at(-2), options: TT.shuffle(o.map((label, i) => ({ label, ok: i === 0 }))) }));
  const rate = () => `<button class="switch" data-act="rate" aria-pressed="${TT.audio.rate > 1}">Tốc độ tự nhiên</button>`;

  /* ---------- Nghe ---------- */
  const hear = () => {
    const s = lesson.skills;
    box.innerHTML = `<h2>Nghe hiểu</h2><p>Đây là đoạn hội thoại mới, bạn chưa đọc lần nào. Nghe mấy lần cũng được, rồi chọn câu trả lời.</p>
      <div class="bar"><button class="btn" data-act="play-all">${SPEAKER}Nghe cả đoạn</button>${rate()}<button class="switch" data-act="peek" aria-pressed="false">Hiện lời thoại</button></div>
      ${talk(s.hear, true)}<div id="quiz"></div>`;
    startQuiz($('#quiz'), ask(s.hq, s.hear), { end: () => { mark('nghe'); peek(true); return `<p>Lời thoại đã hiện ở trên. Nghe lại một lần nữa, vừa nghe vừa nhìn chữ.</p>${onward()}`; } });
  };
  const peek = on => { const t = $('.talk', box) || $('.trans', box), b = $('[data-act=peek]', box); t.hidden = !on; b.setAttribute('aria-pressed', on); };

  /* ---------- Đọc ---------- */
  const read = () => {
    const s = lesson.skills;
    box.innerHTML = `<h2>Đọc hiểu</h2><p>Thử đọc khi chưa hiện pinyin. Từ nào quên thì bấm vào từ đó.</p>
      <div class="bar"><button class="switch" data-act="read-py" aria-pressed="false">Hiện pinyin</button><button class="switch" data-act="peek" aria-pressed="false">Hiện bản dịch</button></div>
      <div class="read bare">${s.read.map(([zh, py]) => line(zh, py)).join('')}</div>
      <div class="trans" hidden><p>${s.read.map(x => x[2]).join(' ')}</p><button class="btn quiet" data-act="play-read">${SPEAKER}Nghe đọc cả đoạn</button></div><div id="quiz"></div>`;
    startQuiz($('#quiz'), ask(s.rq, s.read), { end: () => { mark('doc'); peek(true); return `<p>Bản dịch đã hiện ở trên. Hãy đọc to cả đoạn một lần rồi nghe để so lại.</p>${onward()}`; } });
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
  let rec = null, stream = null, clip = null, mine = null, at = 0, role = 'A', micBad = false, turn = 0;
  const release = () => {
    if (rec?.state === 'recording') { rec.onstop = null; rec.stop(); }
    rec = null; stream?.getTracks().forEach(t => t.stop()); stream = null;
    mine?.pause(); mine = null; if (clip) URL.revokeObjectURL(clip); clip = null;
  };
  const speak = () => {
    box.innerHTML = `<h2>Luyện nói</h2><div class="bar"><button class="switch" data-act="say-mode" data-m="mau" aria-pressed="${mode === 'mau'}">Đọc theo mẫu</button><button class="switch" data-act="say-mode" data-m="vai" aria-pressed="${mode === 'vai'}">Đóng vai hội thoại</button></div><div id="noi" class="say-box"></div>`;
    at = 0; mode === 'mau' ? drawSay() : drawRole();
  };
  const drawSay = () => {
    const el = $('#noi'), ls = lesson.dialog.lines, l = ls[at], recording = rec?.state === 'recording';
    if (!l) { mark('noi'); el.innerHTML = `<div class="result"><h3 tabindex="-1">Bạn đã đọc hết ${ls.length} câu!</h3><p>Giờ thử đóng vai: trang nói một câu, bạn đáp một câu.</p><div class="row"><button class="btn" data-act="say-mode" data-m="vai">Đóng vai hội thoại</button><button class="btn quiet" data-act="skill" data-k="doc">Tiếp tục: đọc</button></div></div>`; $('h3', el).focus({ preventScroll: true }); return; }
    el.innerHTML = `<p class="cnt">Câu ${at + 1} trên ${ls.length}</p><div class="card">${sentence(l.slice(1))}</div>
      <div class="row"><button class="btn${recording ? ' rec' : ''}" data-act="rec">${recording ? 'Dừng ghi âm' : clip ? 'Ghi âm lại' : 'Ghi âm giọng bạn'}</button>
      ${clip && !recording ? '<button class="btn quiet" data-act="compare">Nghe mẫu rồi nghe bạn</button>' : ''}<button class="btn quiet" data-act="say-next">${at + 1 < ls.length ? 'Câu tiếp' : 'Xong'}</button></div>
      <p class="hint" aria-live="polite">${micBad ? 'Trình duyệt chưa cho trang dùng micro. Bạn vẫn luyện được: nghe mẫu, rồi đọc to theo.' : recording ? 'Đang ghi. Đọc to câu trên, xong thì bấm dừng.' : clip ? 'Nghe kỹ từng thanh: chữ nào lên, chữ nào xuống, có giống mẫu không?' : 'Nghe mẫu trước, rồi ghi âm giọng bạn để so. Bản ghi chỉ nằm trên máy này và tự mất khi bạn rời trang.'}</p>`;
  };
  const record = async () => {
    if (rec?.state === 'recording') return rec.stop();
    const me = run; TT.audio.stop(); mine?.pause();
    try {
      stream ||= await navigator.mediaDevices.getUserMedia({ audio: true });
      if (me !== run) return release(); // đã sang màn hình khác trong lúc chờ xin phép
      const parts = []; rec = new MediaRecorder(stream);
      rec.ondataavailable = e => parts.push(e.data);
      rec.onstop = () => { if (clip) URL.revokeObjectURL(clip); clip = URL.createObjectURL(new Blob(parts, { type: rec.mimeType })); stream.getTracks().forEach(t => t.stop()); stream = null; drawSay(); $('[data-act=compare]', box)?.focus({ preventScroll: true }); };
      rec.start(); micBad = false;
    } catch { if (me !== run) return; micBad = true; }
    drawSay(); $('[data-act=rec]', box).focus({ preventScroll: true });
  };
  const compare = async () => {
    const me = run, c = clip, t = ++turn, a = (mine ||= new Audio());
    a.src = c; a.muted = true; a.play().then(() => { a.pause(); a.currentTime = 0; }, () => {}); // xin phép phát ngay lúc bấm, iPhone không cho xin sau
    try { if (!(await play({ sentence: lesson.dialog.lines[at][1] }, $('.hear', box)))) return; } catch { /* đã báo lỗi, vẫn cho nghe giọng mình */ }
    if (me !== run || c !== clip || t !== turn) return;
    a.muted = false; a.currentTime = 0; a.play().catch(() => {});
  };
  // Đóng vai: trang đọc câu của người kia, tới lượt mình thì chỉ hiện nghĩa tiếng Việt.
  const drawRole = () => {
    const el = $('#noi'), ls = lesson.dialog.lines, l = ls[at];
    const pick = `<div class="bar"><p>Bạn đóng vai:</p>${['A', 'B'].map((r, i) => `<button class="switch" data-act="role" data-r="${r}" aria-pressed="${role === r}">${i ? 'Người thứ hai' : 'Người thứ nhất'}</button>`).join('')}</div>`;
    if (!l) { mark('noi'); el.innerHTML = `${pick}<div class="result"><h3 tabindex="-1">Hết đoạn rồi, bạn làm tốt lắm!</h3><p>Đổi vai và nói lại cả đoạn thì sẽ nhớ lâu hơn.</p>${onward()}</div>`; $('h3', el).focus({ preventScroll: true }); return; }
    const me = l[0] === role;
    el.innerHTML = `${pick}<p class="cnt">${l && at === 0 ? lesson.dialog.scene : `Câu ${at + 1} trên ${ls.length}`}</p><div class="card">${me ? `<p class="cnt">Đến lượt bạn, nói bằng tiếng Trung:</p><p class="mean">${l[3]}</p><div id="goi-y"></div>` : sentence(l.slice(1))}</div>
      <div class="row">${me ? '<button class="btn" data-act="role-next">Tôi nói xong rồi</button><button class="btn quiet" data-act="role-hint">Xem gợi ý</button>' : '<button class="btn" data-act="role-next">Tiếp</button>'}</div>`;
    $('[data-act=role-next]', el).focus({ preventScroll: true });
    if (!me) { const t = run, i = at; play({ sentence: l[1] }, $('.hear', el), true).then(full => { if (full && t === run && i === at && mode === 'vai') { at++; drawRole(); } }, () => {}); }
  };

  /* ---------- Viết ---------- */
  let tasks = [], ti = 0, first = 0, tray = [], tried = false, solved = false, note = '';
  const write = () => { tasks = TT.makeWriting(lesson, { audio: !ui.noSound() }); ti = first = 0; openTask(); };
  const openTask = () => { tray = []; tried = solved = false; note = ''; drawTask(true); };
  const drawTask = fresh => {
    const t = tasks[ti];
    if (!t) { mark('viet'); box.innerHTML = `<div class="result"><h2 tabindex="-1">Đúng ngay lần đầu ${first} trên ${tasks.length} câu</h2><p>Muốn nhớ chữ, hãy chép lại các câu này ra giấy. Quên nét thì mở phần Từ mới, bấm vào chữ để xem cách viết.</p>${onward()}</div>`; $('h2', box).focus({ preventScroll: true }); return; }
    const typed = $('#go', box)?.value || '';
    const body = t.kind === 'order'
      ? `<div class="tray" aria-label="Câu của bạn">${tray.map((c, i) => `<button data-act="untile" data-i="${i}" lang="zh-Hans"${solved ? ' disabled' : ''}>${t.tiles[c]}</button>`).join('') || '<span>Bấm các từ bên dưới theo đúng thứ tự</span>'}</div>
         <div class="tiles">${t.tiles.map((x, i) => `<button data-act="tile" data-i="${i}" lang="zh-Hans"${tray.includes(i) ? ' disabled' : ''}>${x}</button>`).join('')}</div>`
      : `<div class="face"><button class="hear huge" data-act="play" data-sentence="${t.zh}" aria-label="Nghe câu">${SPEAKER}</button></div>
         <label class="type">Gõ chữ Hán, hoặc pinyin không cần dấu (nǐ hǎo gõ là ni hao)<input id="go" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"${solved ? ' readonly' : ''}></label>`;
    box.innerHTML = `<h2>Luyện viết câu</h2><div class="quiz"><p class="cnt">Câu ${ti + 1} trên ${tasks.length}</p><h3 class="q">${t.kind === 'order' ? 'Xếp thành câu tiếng Trung' : 'Nghe rồi viết lại câu này'}</h3><p class="mean goal">${t.vi}</p>${body}
      <div class="fb" aria-live="polite">${note}${solved ? `<button class="btn" data-act="task-next">${ti + 1 < tasks.length ? 'Câu tiếp' : 'Xem kết quả'}</button>` : `<div class="row"><button class="btn" data-act="task-check"${t.kind === 'order' && tray.length < t.tiles.length ? ' disabled' : ''}>Chấm câu này</button>${tried ? '<button class="btn quiet" data-act="task-show">Xem đáp án</button>' : ''}</div>`}</div></div>`;
    const input = $('#go', box); if (input) input.value = typed;
    if (solved) $('[data-act=task-next]', box).focus({ preventScroll: true });
    else if (fresh && t.kind === 'type') play({ sentence: t.zh }, $('.huge', box), true).catch(() => {});
  };
  const answer = (ok, shown) => {
    const t = tasks[ti];
    if (ok && !tried) first++;
    tried = true; solved = ok || !!shown;
    note = solved ? `<p class="${ok ? 'good' : 'bad'}"><b>${ok ? 'Đúng rồi.' : 'Đáp án:'}</b> ${line(t.zh, t.py)}</p>` : `<p class="bad"><b>Chưa đúng.</b> ${t.kind === 'order' ? 'Bám theo ý câu tiếng Việt, đổi chỗ vài từ rồi thử lại. Bấm vào từ để lấy ra.' : 'Nghe lại rồi sửa nhé.'}</p>`;
    drawTask();
    if (solved) play({ sentence: t.zh }, null, true).catch(() => {});
    else $('#go', box)?.focus({ preventScroll: true });
  };
  const check = () => { const t = tasks[ti]; if (!solved) answer(t.kind === 'order' ? TT.checkOrder(tray.map(i => t.tiles[i]), t.zh) : TT.checkTyped($('#go', box).value, t.zh, t.py)); };

  const VIEW = { nghe: hear, noi: speak, doc: read, viet: write };
  const open = k => { stop(); now = VIEW[k] ? k : 'nghe'; ui.setPath(now); setSession(null); drawTabs(); VIEW[now](); };
  const stop = () => { run++; release(); TT.audio.stop(); };

  return {
    KEYS, NAMES, stop,
    html: '<div class="signs skills" id="ky-nang" role="group" aria-label="Chọn kỹ năng"></div><div id="luyen"></div>',
    mount(l, k) { lesson = l; box = $('#luyen'); open(k || now); },
    reset() { now = 'nghe'; mode = 'mau'; micBad = false; },
    act: {
      skill: b => { open(b.dataset.k); $(`#ky-nang [data-k=${now}]`).focus({ preventScroll: true }); $('#phan').scrollIntoView({ block: 'start' }); },
      rate: b => { TT.audio.rate = TT.audio.rate > 1 ? 1 : 1.15; b.setAttribute('aria-pressed', TT.audio.rate > 1); },
      peek: b => peek(b.getAttribute('aria-pressed') !== 'true'),
      'read-py': b => { const off = $('.read', box).classList.toggle('bare'); b.setAttribute('aria-pressed', !off); },
      'play-read': playRead,
      'say-mode': b => { stop(); mode = b.dataset.m; speak(); },
      rec: record, compare,
      'say-next': () => { stop(); at++; drawSay(); },
      role: b => { stop(); role = b.dataset.r; at = 0; drawRole(); },
      'role-next': () => { stop(); at++; drawRole(); },
      'role-hint': b => { const l = lesson.dialog.lines[at]; $('#goi-y').innerHTML = sentence(l.slice(1)); b.remove(); },
      tile: b => { tray.push(+b.dataset.i); note = ''; drawTask(); $('.tiles button:enabled, [data-act=task-check]', box)?.focus({ preventScroll: true }); },
      untile: b => { tray.splice(+b.dataset.i, 1); note = ''; drawTask(); },
      'task-check': check, 'task-show': () => answer(false, true), 'task-next': () => { ti++; openTask(); },
    },
  };
};

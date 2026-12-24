/* Các màn hình. Nội dung lấy từ content.js, logic ở core.js, tranh ở street.js. */
{
  const TT = globalThis.TT;
  const $ = (q, el = document) => el.querySelector(q);
  const main = $('#man-hinh'), tip = $('#nghia'), toast = $('#loi'), strokeBox = $('#net-chu'), ask = $('#hoi');
  let storage = null;
  try { storage = globalThis.localStorage; } catch { /* trình duyệt chặn */ }
  const store = TT.createStore(storage);
  for (const l of TT.INTRO) l.level = 'lam-quen';
  for (const l of TT.LESSONS) for (const w of l.words) w.level = l.level;
  const ALL = TT.LESSONS.flatMap(l => l.words), byId = Object.fromEntries(ALL.map(w => [w.zh, w]));
  const PATH = [...TT.INTRO, ...TT.LESSONS], levelOf = id => TT.LEVELS.find(v => v.id === id);
  // Đáp án nhiễu lấy trong những cấp người học đang gặp, để không lòi ra chữ quá lạ.
  const poolFor = words => ALL.filter(x => words.some(w => w.level === x.level));
  let level = null; // cấp đang mở trên trang chủ, null là cấp của bài kế tiếp
  let noSound = false, session = null, step = 0, showVi = true;

  /* ---------- Âm thanh ---------- */
  const SPEAKER = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 9q3 3 0 6M18.500 6.500q5.500 5.500 0 11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  const PEN = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1-5L16 4l4 4L9 19z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>';
  let toastT;
  const say = text => { toast.textContent = text; toast.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => (toast.hidden = true), 5000); };
  const play = (what, el, quiet) => {
    document.querySelectorAll('.on-air').forEach(x => x.classList.remove('on-air'));
    el?.classList.add('on-air');
    return TT.audio.play(what).then(heard => { if (heard) noSound = false; return heard; }, e => { // bị ngắt giữa chừng thì chưa kết luận gì
      if (e?.name === 'NotAllowedError') return; // trình duyệt chờ người học bấm nút nghe
      noSound = true;
      if (!quiet) say('Không phát được âm thanh. Kiểm tra mạng rồi bấm nghe lại.');
      throw e;
    }).finally(() => el?.classList.remove('on-air'));
  };
  const attr = o => Object.entries(o).map(([k, v]) => ` data-${k}="${String(v).replace(/"/g, '&quot;')}"`).join('');
  const listen = (o, label = 'Nghe', cls = '') => `<button class="hear ${cls}" data-act="play"${attr(o)} aria-label="${label}">${SPEAKER}</button>`;

  /* ---------- Mảnh ghép dùng chung ---------- */
  // Câu có pinyin trên đầu từng từ, bấm từ nào hiện nghĩa từ đó.
  const line = (zh, py) => {
    const ps = py.split(' ');
    return `<span class="zh" lang="zh-Hans">${zh.split(' ').map((t, i) => {
      const w = TT.bare(t), rest = t.slice(w.length);
      return `<span class="nw"><button class="tok" data-act="word" data-w="${w}"><ruby>${w}<rt lang="zh-Latn">${ps[i]}</rt></ruby></button>${rest}</span>`;
    }).join('')}</span>`;
  };
  const sentence = ([zh, py, vi]) => `<div class="sent">${listen({ sentence: zh }, 'Nghe câu')}<div>${line(zh, py)}<p class="vi">${vi}</p></div></div>`;
  const pinyinSwitch = () => `<button class="switch" data-act="pinyin" aria-pressed="${store.state.pinyin}">Hiện pinyin</button>`;
  const hv = w => (w.hv ? `<p class="hv">Hán Việt: ${w.hv}</p>` : '');

  const wordCard = w => `<article class="word">
    <button class="pad" data-act="strokes" data-w="${w.zh}" aria-label="Xem nét viết của ${w.zh}">${TT.hanzi(w.zh)}<span>${PEN}Xem nét</span></button>
    <div><div class="head"><span class="py" lang="zh-Latn">${w.py}</span>${listen({ word: w.zh }, 'Nghe từ ' + w.zh)}</div>
    <p class="mean">${w.vi}</p>${hv(w)}</div>${sentence(w.ex)}</article>`;

  const skills = TT.createSkills({ $, store, play, line, sentence, SPEAKER, setPath: p => setPath(p), noSound: () => noSound, startQuiz: (...a) => startQuiz(...a), setSession: s => { session = s; } });
  let skill = null;
  const doneCount = () => PATH.filter(l => store.state.done[l.id]).length;
  const nextLesson = () => TT.nextLesson(PATH, store.state);
  const due = () => TT.dueIds(store.state, TT.today());
  const learned = () => ALL.filter(w => store.state.cards[w.zh]);

  /* ---------- Trang chủ ---------- */
  const street = list => `<ol class="street${list.length === 4 ? ' four' : list.length > 10 ? ' six' : ''}">${list.map((l, i) => {
    const done = !!store.state.done[l.id], now = nextLesson()?.id === l.id;
    return `<li><a href="#${l.id}" class="${done ? 'done' : ''}${now ? ' now' : ''}">${TT.house(l.sign, PATH.indexOf(l), done)}<span class="lt">${l.no ? `Bài ${l.no}. ` : ''}${l.title}</span>${done ? '<span class="tag">Đã xong</span>' : now ? `<span class="tag">${doneCount() ? 'Học tiếp' : 'Bắt đầu ở đây'}</span>` : ''}</a></li>`;
  }).join('')}</ol>`;

  // Mỗi cấp một con phố. Chọn phố bằng biển tên đường.
  const levelBlock = () => {
    const now = level || (nextLesson() || PATH.at(-1)).level;
    $('#cap').innerHTML = `<div class="signs" role="group" aria-label="Chọn cấp">${TT.LEVELS.map(v => {
      const ls = PATH.filter(l => l.level === v.id), n = ls.filter(l => store.state.done[l.id]).length;
      return `<button data-act="level" data-v="${v.id}" aria-pressed="${v.id === now}"><b>${v.name}</b>${v.id === 'lam-quen' ? '<span>Chữ và pinyin</span>' : '<span>Giao tiếp</span>'}<span>${n === ls.length ? 'Đã xong' : n ? `Xong ${n} trên ${ls.length} bài` : `${ls.length} bài`}</span></button>`;
    }).join('')}</div><h3>${now === 'lam-quen' ? 'Làm quen' : `Giao tiếp ${levelOf(now).name}`}</h3><p>${levelOf(now).note}</p>${street(PATH.filter(l => l.level === now))}${now === 'lam-quen' ? '' : `<div class="row exam"><p>Học xong cả phố thì thử sức: 30 câu nghe, đọc và từ vựng.</p><a class="btn quiet" href="#thi-${now}">Kiểm tra cuối ${levelOf(now).name}</a></div>`}`;
  };

  const skillLesson = () => TT.LESSONS.find(l => l.id === store.state.last) || TT.LESSONS.find(l => l.level === store.state.start) || TT.LESSONS[0];
  const home = () => {
    const next = nextLesson(), n = due().length, started = doneCount() > 0 || !!store.state.start;
    const lead = !started
      ? 'Chưa biết chữ nào cũng học được. Bài học ngắn, giải thích bằng tiếng Việt, miễn phí và không cần đăng ký.'
      : next ? `Bạn đang học ${levelOf(next.level).name}${doneCount() ? `, đã xong ${doneCount()} bài` : ''}. Bài tiếp theo: ${next.title}.` : 'Bạn đã học hết con phố. Hãy ôn từ mỗi ngày để nhớ lâu.';
    const four = `<section class="band four-skills"><h2>Luyện 4 kỹ năng</h2><p>Bài nào từ HSK 1 trở lên cũng có đủ bốn phần. ${started ? 'Luyện ngay với' : 'Xem thử ở'} ${levelOf(skillLesson().level).name}, bài ${skillLesson().no}: ${skillLesson().title}.</p>
        <div class="signs skills">${skills.KEYS.map((k, i) => `<a href="#${skillLesson().id}/${k}"><b>${skills.NAMES[k]}</b><span>${['Hội thoại mới', 'Ghi âm, đóng vai', 'Đoạn văn ngắn', 'Xếp câu, chép câu'][i]}</span></a>`).join('')}</div></section>`;
    main.innerHTML = `<section class="hero"><div class="say">
        <h1 tabindex="-1">Tiếng Trung từ số 0</h1><p>${lead}</p>
        <div class="row">${next ? `<a class="btn gold" href="#${next.id}">${started ? 'Học tiếp' : 'Bắt đầu từ bài đầu tiên'}</a>` : ''}
        ${started ? '' : '<a class="btn white" href="#xep-cap">Đã biết một ít? Xếp cấp</a>'}
        ${n ? `<a class="btn white" href="#on-tap">Ôn ${n} từ hôm nay</a>` : ''}
        ${!n && !next ? '<a class="btn gold" href="#on-tap">Ôn từ</a>' : ''}</div>
        <button class="greet" data-act="play" data-sentence="你 好！" aria-label="Nghe 你好, xin chào">${SPEAKER}<span><b lang="zh-Latn">nǐ hǎo</b> là “xin chào”</span></button>
      </div>${TT.scene()}</section>${started ? four : ''}
      <section class="band walk"><h2>Lộ trình học</h2><p>Bài nào cũng mở sẵn, nhưng học theo thứ tự sẽ dễ hơn. Không rõ mình ở cấp nào thì <a href="#xep-cap">làm bài xếp cấp</a>.</p><div id="cap"></div></section>${started ? '' : four}`;
    levelBlock();
  };

  /* ---------- Bài làm quen ---------- */
  const sound = s => `<button class="snd" data-act="play" data-syl="${s.syl}" data-say="${s.zh || ''}">${s.zh ? TT.hanzi(s.zh, { grid: false, size: 56 }) : ''}<b lang="zh-Latn">${s.py}</b><span>${s.note}</span>${SPEAKER}</button>`;
  const contour = pts => {
    const x = i => 14 + (i * 92) / (pts.length - 1), y = v => 74 - (v - 1) * 15;
    const d = pts.length === 3 ? `M${x(0)} ${y(pts[0])}Q${x(0.7)} ${y(0.6)} ${x(1.15)} ${y(1.1)}T${x(2)} ${y(pts[2])}` : `M${x(0)} ${y(pts[0])}L${x(1)} ${y(pts[1])}`;
    return `<svg class="tone" viewBox="0 0 120 88" aria-hidden="true">${[1, 2, 3, 4, 5].map(v => `<path d="M8 ${y(v)}H112" class="lv"/>`).join('')}<path d="${d}" class="ln" pathLength="100"/></svg>`;
  };
  const block = b => [
    b.h && `<h2>${b.h}</h2>`, b.p && `<p>${b.p}</p>`,
    b.sounds && `<div class="sounds">${b.sounds.map(sound).join('')}</div>`,
    b.duo && `<div class="duos">${b.duo.map(d => `<div class="duo">${d.map(s => sound({ ...s, py: `${s.py}`, note: s.note })).join('')}</div>`).join('')}</div>`,
    b.tones && `<div class="tones">${b.tones.map(t => `<button class="tn" data-act="play" data-syl="${t.syl}" data-say="${t.zh}">${contour(t.line)}<span class="nm">${t.name}${SPEAKER}</span><span class="big"><b lang="zh-Latn">${t.py}</b><i lang="zh-Hans">${t.zh}</i> ${t.vi}</span><span class="nt">${t.note}</span></button>`).join('')}</div>`,
    b.pairs && `<div class="pairs">${b.pairs.map(([zh, py, h, vi]) => `<button data-act="play" data-word="${zh}">${TT.hanzi(zh, { grid: false, size: 44 })}<b lang="zh-Latn">${py}</b><span>Hán Việt: ${h}</span><span>Nghĩa: ${vi}</span>${SPEAKER}</button>`).join('')}</div>`,
    b.list && `<ul class="rules">${b.list.map(x => `<li>${x}</li>`).join('')}</ul>`,
    b.mixer && '<div class="mixer"></div>',
  ].filter(Boolean).join('');

  const mix = { i: 'm', f: 'ao', t: 1 };
  const mixer = () => {
    const el = $('.mixer');
    if (!el) return;
    const py = mix.i + TT.MIXER.finals[mix.f][mix.t - 1] + mix.f.slice(1);
    const pick = (k, name, list, text = x => x) => `<fieldset><legend>${name}</legend>${list.map(v => `<button data-act="mix" data-k="${k}" data-v="${v}" aria-pressed="${mix[k] === v}">${text(v)}</button>`).join('')}</fieldset>`;
    el.innerHTML = `<button class="out" data-act="play" data-syl="${mix.i}${mix.f}${mix.t}" aria-label="Nghe ${py}"><b lang="zh-Latn">${py}</b>${SPEAKER}</button><div>${pick('i', 'Phụ âm', TT.MIXER.initials)}${pick('f', 'Vần', Object.keys(TT.MIXER.finals))}${pick('t', 'Thanh', [1, 2, 3, 4])}</div>`;
  };

  const plate = (l, sub) => `<header class="plate"><div><a href="#trang-chu">Về lộ trình ${levelOf(l.level).name}</a><h1 tabindex="-1">${sub}${l.title}</h1><p>${l.goal}</p></div>${TT.hanzi(l.sign, { grid: false, size: 96 })}</header>`;
  const introView = l => {
    level = l.level;
    main.innerHTML = plate(l, '') + `<div class="band prose">${l.blocks.map(block).join('')}</div><section class="band quizband"><h2>Kiểm tra nhanh</h2><div id="quiz"></div></section>`;
    mixer();
    startQuiz($('#quiz'), l.quiz.map(q => ({ kind: 'intro', q: q.q, syl: q.syl, why: q.why, options: (q.options.length === 4 ? x => x : TT.shuffle)(q.options.map(o => ({ label: o, ok: o === q.a }))) })), {
      end: () => { finish(l); return ending(l, ''); }, start: false,
    });
  };

  /* ---------- Bài giao tiếp ---------- */
  const STEPS = ['Từ mới', 'Hội thoại', 'Ngữ pháp', '4 kỹ năng', 'Kiểm tra'];
  // Giữ đường dẫn khớp với phần đang mở, để tải lại hay gửi cho người khác là vào đúng chỗ. Không thêm bước vào nút quay lại.
  const setPath = part => { const id = TT.route(location.hash).id; try { history.replaceState(null, '', `#${id}${part ? '/' + part : ''}`); } catch { /* khung nhúng có thể cấm, không ảnh hưởng việc học */ } };
  const lessonView = l => {
    level = l.level;
    main.innerHTML = plate(l, `Bài ${l.no}. `) +
      `<nav class="steps" aria-label="Các phần của bài">${STEPS.map((s, i) => `<button data-act="step" data-i="${i}"${i === step ? ' aria-current="step"' : ''}>${s}</button>`).join('')}</nav><div class="band part" id="phan" tabindex="-1"></div>`;
    const el = $('#phan');
    const next = i => `<div class="row fwd"><button class="btn" data-act="step" data-i="${i}">Tiếp tục: ${STEPS[i].toLowerCase()}</button></div>`;
    if (step === 0) {
      el.innerHTML = `<div class="bar"><p>${l.words.length} từ. Bấm loa để nghe, bấm chữ để xem cách viết.</p>${pinyinSwitch()}<button class="switch" data-act="cards">Luyện bằng thẻ</button></div>${l.tip ? `<p class="note how"><b>Lưu ý cách đọc:</b> ${l.tip}</p>` : ''}<div class="words">${l.words.map(wordCard).join('')}</div>${next(1)}`;
    } else if (step === 1) {
      el.innerHTML = `<div class="bar"><p>${l.dialog.scene} Bấm vào từng từ để xem nghĩa.</p>${pinyinSwitch()}<button class="switch" data-act="vi" aria-pressed="${showVi}">Hiện nghĩa</button></div>
        <button class="btn all" data-act="play-all">${SPEAKER}Nghe cả đoạn</button>
        <ol class="talk${showVi ? '' : ' no-vi'}">${l.dialog.lines.map(([who, zh, py, vi]) => `<li class="${who === 'A' ? 'a' : 'b'}">${sentence([zh, py, vi])}</li>`).join('')}</ol>${next(2)}`;
    } else if (step === 2) {
      el.innerHTML = `<div class="bar"><p>Đọc ví dụ thành tiếng, rồi thử thay từ của bạn vào.</p>${pinyinSwitch()}</div>${l.grammar.map(g => `<article class="gram"><h2>${g.title}</h2><p class="pat" lang="zh-Hans">${g.pattern}</p><p>${g.body}</p>${g.ex.map(sentence).join('')}${g.note ? `<p class="note"><b>Lưu ý:</b> ${g.note}</p>` : ''}</article>`).join('')}${next(3)}`;
    } else if (step === 3) {
      el.innerHTML = `${skills.html}<div class="row fwd"><button class="btn quiet" data-act="step" data-i="4">Sang phần kiểm tra</button></div>`;
      skills.mount(l, skill); skill = null;
    } else {
      el.innerHTML = '<div id="quiz"></div>';
      startQuiz($('#quiz'), TT.makeQuiz(l.words, poolFor(l.words), { count: 8, audio: !noSound }), {
        answer: (q, ok) => score(q.word, ok),
        end: wrong => {
          for (const w of l.words) if (!store.state.cards[w.zh]) store.state.cards[w.zh] = TT.grade(undefined, true, TT.today());
          finish(l);
          return ending(l, `<p>${l.words.length} từ của bài đã vào lịch ôn. Từ mai, trang sẽ nhắc bạn ôn đúng lúc sắp quên.</p>${wrongList(wrong)}`);
        },
      });
    }
  };
  const score = (w, ok) => { store.state.cards[w.zh] = TT.grade(store.state.cards[w.zh], ok, TT.today()); store.save(); badge(); };
  const finish = l => { store.state.done[l.id] ||= TT.today(); store.state.last = l.id; store.save(); badge(); };
  const wrongList = ws => (ws.length ? `<h3>Xem lại mấy từ này nhé</h3><ul class="again">${ws.map(w => `<li>${listen({ word: w.zh }, 'Nghe ' + w.zh)}<b lang="zh-Hans">${w.zh}</b> <span lang="zh-Latn">${w.py}</span> ${w.vi}</li>`).join('')}</ul>` : '');
  const ending = (l, extra) => {
    const n = PATH[PATH.indexOf(l) + 1], up = n && n.level !== l.level;
    return `${extra}<div class="row">${n ? `<a class="btn" href="#${n.id}">${up ? `Sang ${levelOf(n.level).name}` : 'Bài tiếp'}: ${n.title}</a>` : '<a class="btn" href="#on-tap">Tới phần ôn từ</a>'}<a class="btn quiet" href="#trang-chu">Về lộ trình</a></div>`;
  };

  /* ---------- Trắc nghiệm ---------- */
  const ASK = { meaning: 'Từ này nghĩa là gì?', reverse: 'Chữ nào có nghĩa này?', listen: 'Bạn nghe thấy từ nào?', tone: 'Từ này đọc thanh nào?', hear: 'Câu bạn nghe có nghĩa là gì?', read: 'Câu này nghĩa là gì?' };
  const startQuiz = (el, list, opt) => { session = { type: 'quiz', el, list, opt, i: 0, right: 0, wrong: [], picked: null }; drawQuiz(opt.start !== false); };
  const quizSound = q => (q.kind === 'intro' ? q.syl && { syl: q.syl } : q.kind === 'hear' ? { sentence: q.zh } : (q.kind === 'listen' || q.kind === 'tone') && { word: q.word.zh });
  const drawQuiz = (auto = true) => {
    const s = session, q = s.list[s.i], done = s.picked !== null;
    if (!q) {
      const more = s.opt.more?.();
      if (more) { s.list.push(...more); return drawQuiz(); }
      const extra = s.opt.end([...new Set(s.wrong)]);
      s.el.innerHTML = `<div class="result"><h2 tabindex="-1">${s.opt.title ? s.opt.title() : s.right === s.list.length ? 'Đúng hết rồi!' : `Đúng ${s.right} trên ${s.list.length} câu`}</h2>${extra}</div>`;
      $('h2', s.el).focus({ preventScroll: true });
      return;
    }
    const snd = quizSound(q), hanziOpt = q.kind === 'reverse' || q.kind === 'listen';
    const face = q.kind === 'meaning' ? TT.hanzi(q.word.zh, { size: 112 }) : q.kind === 'reverse' ? `<p class="mean">${q.word.vi}</p>` : q.kind === 'tone' ? TT.hanzi(q.word.zh, { size: 112 }) : q.kind === 'read' ? `<p class="mean" lang="zh-Hans">${q.zh.replace(/ /g, '')}</p>` : '';
    const right = q.options.find(o => o.ok), ok = done && !!q.options[s.picked]?.ok;
    s.el.innerHTML = `<div class="quiz"><div class="prog" role="progressbar" aria-label="Tiến độ" aria-valuemin="0" aria-valuemax="${s.opt.total || s.list.length}" aria-valuenow="${s.i}"><i style="width:${(100 * (s.i + (done ? 1 : 0))) / (s.opt.total || s.list.length)}%"></i></div>
      <h3 class="q">${q.q || ASK[q.kind]}</h3><div class="face">${face}${snd ? `<button class="hear huge" data-act="play"${attr(snd)} aria-label="Nghe lại">${SPEAKER}</button>` : ''}</div>
      <div class="opts${hanziOpt ? ' hz-opts' : ''}">${q.options.map((o, i) => `<button data-act="pick" data-i="${i}" ${done ? 'disabled' : ''} class="${done && o.ok ? 'yes' : done && i === s.picked ? 'no' : ''}"${/[\u4e00-\u9fff]/.test(o.label) ? ' lang="zh-Hans"' : ''}><kbd>${i + 1}</kbd><span>${o.label}</span></button>`).join('')}</div>
      <div class="fb" aria-live="polite">${done ? `<p class="${ok ? 'good' : 'bad'}"><b>${ok ? 'Đúng rồi.' : 'Chưa đúng.'}</b> ${q.zh ? `${line(q.zh, q.py)} ${right.label}${/[.!?]$/.test(right.label) ? '' : '.'}` : q.why ? (ok ? '' : `Đáp án là ${right.label}. `) + q.why : `<span lang="zh-Hans">${q.word.zh}</span> <span lang="zh-Latn">${q.word.py}</span>: ${q.word.vi}.`}</p><button class="btn" data-act="next">${s.i + 1 < s.list.length || s.opt.more ? 'Câu tiếp' : 'Xem kết quả'}</button>`
      : s.opt.unsure ? '<button class="btn quiet" data-act="unsure">Tôi chưa biết từ này</button>' : snd ? '<button class="link" data-act="skip-q">Không nghe được? Bỏ qua câu này</button>' : ''}</div></div>`;
    if (done) $('[data-act=next]', s.el).focus({ preventScroll: true });
    else if (snd && auto) play(snd, $('.huge', s.el), true).catch(() => {});
  };
  const pick = i => {
    const s = session, q = s.list[s.i];
    if (!q || s.picked !== null || (i >= 0 && !q.options[i])) return;
    s.picked = i;
    const ok = !!q.options[i]?.ok; // i = -1 là “chưa biết”
    if (ok) s.right++; else if (q.word) s.wrong.push(q.word);
    if (!q.again) s.opt.answer?.(q, ok);
    if (!ok && s.opt.repeat && !q.again) { s.list.push({ ...q, again: true, options: TT.shuffle(q.options) }); }
    drawQuiz();
    if (q.word && !['listen', 'tone', 'hear'].includes(q.kind)) play(q.zh ? { sentence: q.zh } : { word: q.word.zh }, null, true).catch(() => {});
  };

  /* ---------- Xếp cấp ---------- */
  const placementView = () => {
    main.innerHTML = '<header class="plate flat"><div><a href="#trang-chu">Về lộ trình</a><h1 tabindex="-1">Xếp cấp</h1><p>Từ 5 đến 15 câu. Bạn trả lời đúng thì câu hỏi lên cấp cao hơn. Từ nào chưa biết cứ bấm “chưa biết”, đừng đoán.</p></div></header><div class="band part" id="phan" tabindex="-1"><div id="quiz"></div></div>';
    const rights = [0];
    const ask5 = id => { const ws = ALL.filter(w => w.level === id); return TT.makeQuiz(ws, ws, { count: 5, audio: false }); };
    let at = null;
    startQuiz($('#quiz'), ask5('hsk1'), {
      unsure: true, total: 15,
      answer: (q, ok) => { if (ok) rights[rights.length - 1]++; },
      more: () => { at = TT.placement(rights); if (!at.more) return null; rights.push(0); return ask5(at.more); },
      title: () => (at.above ? 'Bạn đã vững HSK 3' : `Bạn nên bắt đầu từ ${levelOf(at.start).name}`),
      end: () => {
        store.state.start = level = at.start; store.state.last = ''; store.save();
        const n = nextLesson();
        return `<p>${at.above ? 'Trang hiện dạy tới HSK 3. Bạn vẫn có thể học phần HSK 3 để luyện nói trong công việc.' : levelOf(at.start).note} Đây chỉ là gợi ý, bài nào bạn cũng mở được.</p>
          <div class="row">${n ? `<a class="btn" href="#${n.id}">Học bài: ${n.title}</a>` : ''}<a class="btn quiet" href="#trang-chu">Xem lộ trình</a></div>`;
      },
    });
  };

  /* ---------- Kiểm tra cuối cấp ---------- */
  const examView = v => {
    level = v.id;
    main.innerHTML = `<header class="plate flat"><div><a href="#trang-chu">Về lộ trình ${v.name}</a><h1 tabindex="-1">Kiểm tra cuối ${v.name}</h1><p>30 câu, lấy ngẫu nhiên từ các bài ${v.name}: nghe câu, đọc câu và từ vựng. Đúng từ 24 câu là bạn nắm chắc cấp này.</p></div></header><div class="band part" id="phan" tabindex="-1"><div id="quiz"></div></div>`;
    const s = TT.makeExam(ALL.filter(w => w.level === v.id), { audio: !noSound }), n = TT.LEVELS[TT.LEVELS.indexOf(v) + 1];
    startQuiz($('#quiz'), s, {
      answer: (q, ok) => { if (!ok) score(q.word, false); },
      end: wrong => {
        const good = session.right >= session.list.length * 0.8, first = n && PATH.find(l => l.level === n.id);
        return `<p>${good ? `Bạn nắm chắc phần ${v.name} rồi.` : 'Bạn nên ôn thêm rồi thử lại, lần sau câu hỏi sẽ khác.'}${wrong.length ? ' Từ trong những câu sai đã vào lịch ôn, mai trang sẽ nhắc bạn.' : ''}</p>${wrongList(wrong)}
          <div class="row">${good && first ? `<a class="btn" href="#${first.id}">Sang ${n.name}: ${first.title}</a>` : ''}<button class="btn quiet" data-act="again">Làm bài khác</button><a class="btn quiet" href="#trang-chu">Về lộ trình</a></div>`;
      },
    });
  };

  /* ---------- Thẻ ghi nhớ ---------- */
  const startCards = (el, words, opt) => { session = { type: 'cards', el, list: TT.shuffle(words), opt, i: 0, open: false, seen: new Set() }; drawCard(); };
  const drawCard = () => {
    const s = session, w = s.list[s.i];
    if (!w) { s.el.innerHTML = `<div class="result"><h2 tabindex="-1">Hết thẻ rồi!</h2>${s.opt.end()}</div>`; $('h2', s.el).focus({ preventScroll: true }); return; }
    s.el.innerHTML = `<div class="flash"><p class="cnt">Còn ${s.list.length - s.i} thẻ</p><div class="card">${TT.hanzi(w.zh, { size: 132 })}
      ${s.open ? `<div class="back"><span class="py" lang="zh-Latn">${w.py}</span><p class="mean">${w.vi}</p>${hv(w)}${sentence(w.ex)}</div>` : ''}</div>
      <div class="row">${s.open ? '<button class="btn quiet" data-act="know" data-ok="0">Chưa nhớ</button><button class="btn" data-act="know" data-ok="1">Đã nhớ</button>' : '<button class="btn" data-act="flip">Lật thẻ</button>'}</div></div>`;
    $(s.open ? '[data-ok="1"]' : '[data-act=flip]', s.el).focus({ preventScroll: true });
  };
  const know = ok => {
    const s = session, w = s.list[s.i];
    if (!s.seen.has(w.zh)) s.opt.answer?.(w, ok);
    s.seen.add(w.zh);
    if (!ok) s.list.push(w);
    s.i++; s.open = false; drawCard();
  };

  /* ---------- Ôn từ ---------- */
  const dayText = d => { const [y, m, dd] = d.split('-'); return d === TT.addDays(TT.today(), 1) ? 'ngày mai' : `ngày ${+dd}/${+m}/${y}`; };
  const reviewView = () => {
    const n = due().length, all = learned();
    const head = (t, p) => `<header class="plate flat"><div><h1 tabindex="-1">${t}</h1><p>${p}</p></div></header>`;
    if (!all.length) {
      const l = TT.nextLesson(TT.LESSONS, store.state); // từ chỉ có trong bài giao tiếp, nên không dẫn về bài làm quen
      const fresh = !store.state.start && !TT.INTRO.some(x => store.state.done[x.id]);
      main.innerHTML = head('Ôn từ', `Chưa có từ nào để ôn. Học xong một bài giao tiếp, các từ của bài sẽ tự vào đây.${fresh ? ' Nếu chưa biết pinyin, bạn nên học bốn bài Làm quen trước.' : ''}`) +
        `<div class="band"><div class="row"><a class="btn" href="#${l.id}">Học ${levelOf(l.level).name}, bài ${l.no}: ${l.title}</a>${fresh ? `<a class="btn quiet" href="#${TT.INTRO[0].id}">Làm quen trước</a>` : ''}</div></div>`;
      return;
    }
    const nextDay = all.map(w => store.state.cards[w.zh].due).sort()[0];
    main.innerHTML = head(n ? `Hôm nay có ${n} từ cần ôn` : 'Hôm nay ôn xong rồi', n ? 'Ôn đúng lúc sắp quên thì nhớ lâu nhất. Nhớ được thì lần sau cách xa hơn, quên thì mai gặp lại.' : `Lần ôn tới là ${dayText(nextDay)}. Muốn luyện thêm thì cứ luyện, lịch ôn vẫn giữ nguyên với những từ bạn nhớ.`) +
      `<div class="band part" id="phan" tabindex="-1"><div class="row"><button class="btn" data-act="review" data-mode="cards">${n ? 'Ôn' : 'Luyện'} bằng thẻ</button><button class="btn quiet" data-act="review" data-mode="quiz">${n ? 'Ôn' : 'Luyện'} bằng trắc nghiệm</button></div>${levels(all)}</div>`;
  };
  const levels = all => {
    const names = ['Mới học', 'Nhớ sơ', 'Khá nhớ', 'Nhớ tốt', 'Nhớ lâu'], c = names.map((_, i) => all.filter(w => store.state.cards[w.zh].level === i + 1).length), top = Math.max(...c, 1);
    return `<h2>${all.length} từ bạn đã học</h2><dl class="lvls">${names.map((x, i) => `<div><dt>${x}</dt><dd><i style="width:${(100 * c[i]) / top}%"></i><b>${c[i]}</b></dd></div>`).join('')}</dl>`;
  };
  const review = mode => {
    const ids = due(), words = ids.length ? ids.map(id => byId[id]) : TT.shuffle(learned()).slice(0, 15), el = $('#phan');
    const end = () => `<p>${due().length ? `Còn ${due().length} từ cần ôn hôm nay.` : 'Bạn đã ôn hết từ của hôm nay.'}</p><div class="row"><a class="btn" href="#trang-chu">Về lộ trình</a><button class="btn quiet" data-act="again">Xem lịch ôn</button></div>`;
    if (mode === 'cards') startCards(el, words, { answer: score, end });
    else startQuiz(el, TT.makeQuiz(words, poolFor(words), { audio: !noSound }), { repeat: true, answer: (q, ok) => score(q.word, ok), end: ws => wrongList(ws) + end() });
    el.focus({ preventScroll: true });
  };

  /* ---------- Bảng nét chữ ---------- */
  let writer = null;
  const openStrokes = (word, i = 0) => {
    const cs = [...word];
    strokeBox.innerHTML = `<div class="sb"><h2 id="net-ten"><span lang="zh-Hans">${word}</span> <span lang="zh-Latn">${TT.GLOSS[word].py}</span></h2>
      ${cs.length > 1 ? `<div class="pick" role="group" aria-label="Chọn chữ">${cs.map((c, k) => `<button data-act="char" data-w="${word}" data-i="${k}" aria-pressed="${k === i}" lang="zh-Hans">${c}</button>`).join('')}</div>` : ''}
      <div id="o-viet"><svg class="hz" viewBox="0 0 100 100" aria-hidden="true"><rect x="1" y="1" width="98" height="98" class="g0"/><path d="M50 1V99M1 50H99M1 1L99 99M99 1L1 99" class="g1"/></svg><div id="viet"></div></div>
      <p id="net-bao" aria-live="polite">${TT.STROKES[cs[i]].strokes.length} nét. Xem thứ tự, rồi bấm “Tự viết” và vẽ theo bằng ngón tay hoặc chuột.</p>
      <div class="row"><button class="btn quiet" data-act="watch">Xem lại</button><button class="btn" data-act="write">Tự viết</button><button class="btn quiet" data-act="close">Đóng</button></div></div>`;
    if (!strokeBox.open) strokeBox.showModal();
    const size = $('#viet').clientWidth, probe = $('#net-bao');
    // Hanzi Writer chỉ hiểu rgb(), nên đổi biến màu CSS thành màu cụ thể.
    const color = v => { probe.style.color = `var(${v})`; const c = getComputedStyle(probe).color; probe.style.color = ''; return c; };
    writer = HanziWriter.create('viet', cs[i], {
      width: size, height: size, padding: size * 0.06, charDataLoader: (c, ok) => ok(TT.STROKES[c]),
      strokeColor: color('--ink'), outlineColor: color('--trace'), drawingColor: color('--red'), highlightColor: color('--red'),
      drawingWidth: 26, strokeAnimationSpeed: 1, delayBetweenStrokes: 220,
    });
    writer.animateCharacter();
  };
  const write = () => {
    const bao = $('#net-bao');
    bao.textContent = 'Vẽ nét đầu tiên. Sai ba lần sẽ có gợi ý.';
    writer.quiz({
      showHintAfterMisses: 3,
      onCorrectStroke: d => { bao.textContent = d.strokesRemaining ? `Đúng. Còn ${d.strokesRemaining} nét.` : ''; },
      onMistake: () => { bao.textContent = 'Chưa đúng nét này, thử lại nhé.'; },
      onComplete: d => { bao.textContent = d.totalMistakes ? 'Xong! Viết thêm một lần nữa cho quen tay.' : 'Tuyệt, bạn viết đúng hết!'; },
    });
  };

  /* ---------- Nghĩa của từ trong câu ---------- */
  const openTip = btn => {
    const w = TT.GLOSS[btn.dataset.w], r = btn.getBoundingClientRect();
    tip.innerHTML = `<div class="head"><b lang="zh-Hans">${w.zh}</b><span lang="zh-Latn">${w.py}</span>${listen({ word: w.zh }, 'Nghe ' + w.zh)}</div><p>${w.vi}</p>${hv(w)}`;
    tip.hidden = false;
    const W = tip.offsetWidth, below = r.bottom + tip.offsetHeight + 16 < innerHeight;
    tip.style.left = Math.max(12, Math.min(innerWidth - W - 12, r.left + r.width / 2 - W / 2)) + 'px';
    tip.style.top = (below ? r.bottom + 8 : r.top - tip.offsetHeight - 8) + 'px';
    play({ word: w.zh }, null, true).catch(() => {});
  };
  const closeTip = () => { tip.hidden = true; };

  /* ---------- Điều khiển ---------- */
  const badge = () => {
    const n = due().length, b = $('#dem-on');
    b.hidden = !n; b.textContent = n; b.setAttribute('aria-label', `, ${n} từ cần ôn`);
    $('#bao-luu').hidden = store.persistent;
    document.body.classList.toggle('no-py', !store.state.pinyin);
  };
  let playing = 0;
  const playAll = async () => {
    const me = ++playing;
    for (const li of main.querySelectorAll('.talk li')) {
      if (me !== playing || !li.isConnected) return;
      li.classList.add('speaking');
      li.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      try { await play({ sentence: $('.hear', li).dataset.sentence }, $('.hear', li)); } catch { li.classList.remove('speaking'); return; }
      li.classList.remove('speaking');
      if (me === playing) await new Promise(r => setTimeout(r, 350));
    }
  };

  const go = (keepStep) => {
    const r = TT.route(location.hash);
    playing++; TT.audio.stop(); closeTip(); session = null;
    if (strokeBox.open) strokeBox.close();
    skills.stop(); TT.audio.rate = 1;
    if (!keepStep) { skills.reset(); skill = r.skill || null; step = skill ? 3 : r.part || 0; }
    ({ home, review: reviewView, placement: placementView, exam: () => examView(r.level), intro: () => introView(r.lesson), lesson: () => lessonView(r.lesson) })[r.view]();
    document.querySelectorAll('[data-nav]').forEach(a => (a.dataset.nav === r.view ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
    badge();
  };
  const toPart = () => { const el = $('.steps') || main; el.scrollIntoView({ block: 'start' }); $('#phan')?.focus({ preventScroll: true }); };

  const ACT = {
    ...skills.act,
    play: b => { playing++; play(b.dataset.word ? { word: b.dataset.word } : b.dataset.syl ? { syl: b.dataset.syl, say: b.dataset.say } : { sentence: b.dataset.sentence }, b).catch(() => {}); },
    'play-all': playAll,
    word: openTip,
    strokes: b => openStrokes(b.dataset.w),
    char: b => openStrokes(b.dataset.w, +b.dataset.i),
    watch: () => { writer.cancelQuiz(); writer.showCharacter(); writer.animateCharacter(); },
    write,
    close: b => b.closest('dialog').close(),
    pinyin: () => { store.state.pinyin = !store.state.pinyin; store.save(); badge(); document.querySelectorAll('[data-act=pinyin]').forEach(b => b.setAttribute('aria-pressed', store.state.pinyin)); },
    vi: b => { showVi = !showVi; b.setAttribute('aria-pressed', showVi); $('.talk').classList.toggle('no-vi', !showVi); },
    step: b => { step = +b.dataset.i; if (step !== 3) setPath(TT.PARTS[step]); go(true); toPart(); }, // phần 4 kỹ năng tự ghi đường dẫn
    cards: () => { const l = TT.route(location.hash).lesson; startCards($('#phan'), l.words, { end: () => '<div class="row"><button class="btn" data-act="step" data-i="1">Tiếp tục: hội thoại</button><button class="btn quiet" data-act="step" data-i="0">Xem lại từ mới</button></div>' }); toPart(); },
    level: b => { level = b.dataset.v; levelBlock(); $(`[data-act=level][data-v=${level}]`).focus({ preventScroll: true }); },
    unsure: () => pick(-1),
    pick: b => pick(+b.dataset.i),
    next: () => { session.i++; session.picked = null; drawQuiz(); },
    'skip-q': () => { session.list.splice(session.i, 1); drawQuiz(); },
    flip: () => { session.open = true; drawCard(); play({ word: session.list[session.i].zh }, null, true).catch(() => {}); },
    know: b => know(b.dataset.ok === '1'),
    review: b => review(b.dataset.mode),
    again: () => go(),
    mix: b => { const { k, v } = b.dataset; mix[k] = k === 't' ? +v : v; mixer(); $(`.mixer [data-k="${k}"][data-v="${v}"]`).focus(); play({ syl: mix.i + mix.f + mix.t }, $('.out'), false).catch(() => {}); },
    'ask-reset': () => ask.showModal(),
    reset: () => { store.reset(); level = null; ask.close(); if (TT.route(location.hash).view === 'home') { go(); scrollTo(0, 0); } else location.hash = 'trang-chu'; },
    skip: () => main.focus(),
  };
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-act]');
    if (!e.target.closest('#nghia') && b?.dataset.act !== 'word') closeTip();
    if (e.target === strokeBox || e.target === ask) return e.target.close();
    if (!b) return;
    if (b.dataset.act === 'skip') e.preventDefault();
    ACT[b.dataset.act]?.(b);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeTip();
    if (e.key === 'Enter' && e.target.id === 'go' && !e.isComposing) { e.preventDefault(); return skills.act['task-check'](); }
    if (e.ctrlKey || e.metaKey || e.altKey || strokeBox.open || ask.open) return;
    if (session?.type === 'quiz' && session.opt.start !== false && /^[1-4]$/.test(e.key)) pick(+e.key - 1);
  });
  strokeBox.addEventListener('close', () => { writer?.cancelQuiz(); writer = null; strokeBox.innerHTML = ''; });
  addEventListener('scroll', closeTip, { passive: true });
  addEventListener('hashchange', () => { go(); scrollTo(0, 0); $('h1', main)?.focus({ preventScroll: true }); });
  // Để trang mở qua đêm thì số từ cần ôn vẫn đúng ngày.
  document.addEventListener('visibilitychange', () => { if (!document.hidden) badge(); });
  go();
}

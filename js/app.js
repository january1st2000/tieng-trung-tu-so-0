/* Các màn hình. Nội dung lấy từ content.js, logic ở core.js, tranh ở street.js. */
{
  const TT = globalThis.TT;
  const $ = (q, el = document) => el.querySelector(q);
  const main = $('#man-hinh'), tip = $('#nghia'), toast = $('#loi'), strokeBox = $('#net-chu'), ask = $('#hoi');
  let storage = null;
  try { storage = globalThis.localStorage; } catch { /* trình duyệt chặn */ }
  const store = TT.createStore(storage && TT.openBox ? TT.openBox(storage) : storage); // đã đăng nhập thì mở ngăn của tài khoản đó, xem js/sync.js
  const sync = storage && TT.createSync ? TT.createSync({ store, changed: () => { heed(); pages.syncDraw?.(); }, told: () => { syncNote(); pages.syncDraw?.(); } }) : null;
  for (const l of TT.INTRO) l.level = 'lam-quen';
  for (const l of TT.LESSONS) for (const w of l.words) w.level = l.level;
  let seconds = 0, active = 0; // giây học chưa ghi, và lần thao tác gần nhất
  const ALL = TT.LESSONS.flatMap(l => l.words), byId = Object.fromEntries(ALL.map(w => [w.zh, w]));
  const PATH = [...TT.INTRO, ...TT.LESSONS], levelOf = id => TT.LEVELS.find(v => v.id === id);
  // Đáp án nhiễu lấy trong những cấp người học đang gặp, để không lòi ra chữ quá lạ.
  const poolFor = words => ALL.filter(x => words.some(w => w.level === x.level));
  let level = null; // cấp đang mở trên trang chủ, null là cấp của bài kế tiếp
  let noSound = false, step = 0, inCards = false, showVi = true;

  /* ---------- Âm thanh ---------- */
  const SPEAKER = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 9q3 3 0 6M18.500 6.500q5.500 5.500 0 11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  const PEN = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1-5L16 4l4 4L9 19z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>';
  let toastT;
  const say = text => { toast.textContent = text; toast.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => (toast.hidden = true), 5000); };
  const play = (what, el, quiet) => {
    document.querySelectorAll('.on-air').forEach(x => x.classList.remove('on-air'));
    el?.classList.add('on-air'); skills.hush();
    return TT.audio.play(what).then(heard => { if (heard) { noSound = false; skills.heard(what); } return heard; }, e => { // bị ngắt giữa chừng thì chưa kết luận gì
      if (e?.name === 'NotAllowedError') return; // trình duyệt chờ người học bấm nút nghe
      noSound = true; document.querySelectorAll('[data-act=skip-all]').forEach(b => { b.hidden = false; }); skills.heard(what, true);
      if (!quiet) say('Không phát được âm thanh. Kiểm tra mạng rồi bấm nghe lại. Bạn vẫn học tiếp được, phần nghe để làm sau.');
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
      return `<span class="nw"><button class="tok" data-act="word" data-w="${w}"><ruby>${w}<rt lang="zh-Latn">${TT.showPy(ps[i])}</rt></ruby></button>${rest}</span>`;
    }).join('<wbr>')}</span>`; // Firefox chỉ xuống dòng giữa các từ khi có <wbr>
  };
  const sentence = ([zh, py, vi]) => `<div class="sent">${listen({ sentence: zh }, 'Nghe câu')}<div>${line(zh, py)}<p class="vi">${vi}</p></div></div>`;
  const pinyinSwitch = () => `<button class="switch" data-act="pinyin" aria-pressed="${store.state.pinyin}">Hiện pinyin</button>`;
  const hv = w => (w.hv ? `<p class="hv">Hán Việt: ${w.hv}</p>` : '');

  const compare = c => `<section class="cmp"><h2>Phân biệt ${c.title}</h2><dl>${c.rows.map(r => `<div><dt lang="zh-Hans">${r.pattern}</dt><dd><p>${r.when}</p>${sentence(r.ex)}</dd></div>`).join('')}</dl></section>`;
  // Từ gặp lại trong bài: dùng chung một thẻ nhớ với lần dạy đầu, chỉ thêm câu mới, và nghĩa mới nếu có.
  const ROLES = { on: 'Ôn tập', 'van-dung': 'Vận dụng', 'mo-rong': 'Mở rộng nghĩa' };
  const reviewed = r => { const w = byId[r.zh], l = TT.lessonOf(r.zh); return wordCard({ ...w, ...(r.py && { py: r.py, syl: TT.sylOf(r.py) }), ...(r.vi && { vi: r.vi }), ex: r.ex }, `<p class="role"><b>${ROLES[r.role]}</b> Dạy lần đầu ở <a href="#${l.id}">${levelOf(l.level).name}, bài ${l.no}</a></p>`); };
  const wordCard = (w, role = '') => `<article class="word">
    <button class="pad" data-act="strokes" data-w="${w.zh}" aria-label="Xem nét viết của ${w.zh}">${TT.hanzi(w.zh)}<span>${PEN}Xem nét</span></button>
    <div><div class="head"><span class="py" lang="zh-Latn">${w.py}</span>${listen(w.syl ? { syl: w.syl } : { word: w.zh }, 'Nghe từ ' + w.zh)}</div>
    <p class="mean">${w.vi}</p>${hv(w)}${role}</div>${sentence(w.ex)}</article>`;

  // Mọi câu trả lời đi qua đây rồi mới tới nhật ký. Có lesson thì bài đó được tính là đang học.
  const answered = (e, log) => { if (!log) return; const day = TT.today(); store.update(st => { TT.answer(st, { ...e, ...log, day }); if (log.lesson) TT.begin(st, log.lesson, where(log.lesson), day); }); badge(); };
  const where = id => (location.hash.slice(1).split('/')[0] === id ? location.hash.slice(1) : '');
  // Việc học thật nhưng không phải câu hỏi: luyện nói, nghe cả đoạn, viết theo nét, bấm sang phần kế tiếp.
  const touch = l => { if (l) store.update(st => TT.begin(st, l.id, where(l.id), TT.today())); };
  const practiced = e => { store.update(st => TT.practiced(st, { ...e, day: TT.today() })); };
  // Người học tự chạm tới một từ (nghe, xem nét, mở nghĩa, lật thẻ) thì từ đó mới tính là đã tiếp xúc.
  const meet = zh => { if (byId[zh] && !store.state.met[zh]) store.update(st => TT.meet(st, zh, TT.today())); };
  const sessions = () => TT.sessions(store.runs.all(), store.state, TT.today());
  const kit = { $, store, sync, play, line, sentence, hv, attr, byId, SPEAKER, PEN, say, listen, answered, touch, practiced, meet, sessions, setPath: p => setPath(p), ALL, PATH, levelOf, noSound: () => noSound, heed: () => heed() };
  const quiz = TT.createQuiz(kit), dictation = TT.createDictation?.({ ...kit, quiz, rate: () => skills.rate() }) || { act: {}, ASK: {}, close() {}, typing() {}, start() {} }; // gỡ được từng màn mà phần còn lại vẫn chạy
  const skills = TT.createSkills({ ...kit, quiz, dictation, record: (...a) => record(...a) });
  const pages = TT.createPages({ ...kit, quiz, dictation, main, badge: () => badge(), redraw: () => go(true), startReview: m => review(m), wordCard, dayText: d => dayText(d) });
  // Ghi điểm một bài kiểm tra: lần gần nhất, lần tốt nhất và lịch sử nằm riêng, xem TT.result.
  const record = (key, t, run, more) => { store.update(st => { TT.result(st, key, t, run.id, TT.today()); more?.(st); }); badge(); };
  let skill = null, chep = '';
  const progress = () => TT.progress(store.state, TT.today()), tested = l => store.state.late[l.id] || store.state.tests[l.id];
  const nextLesson = () => TT.nextLesson(PATH, store.state);
  const statusOf = l => TT.status(l, store.state, TT.today());
  // Chỗ đang học dở: phần mở gần nhất của một bài chưa đạt.
  const PART_NAMES = { '': 'Từ mới', the: 'Luyện bằng thẻ', 'hoi-thoai': 'Hội thoại', 'ngu-phap': 'Ngữ pháp', nghe: 'Nghe', chep: 'Nghe chép', noi: 'Nói', doc: 'Đọc', viet: 'Viết', 'kiem-tra': 'Kiểm tra' };
  const place = () => { const l = TT.current(store.state); return l ? { l, hash: store.state.place, part: l.no ? PART_NAMES[store.state.place.split('/')[1] || ''] : '' } : null; };
  const due = () => TT.dueIds(store.state, TT.today());
  const learned = () => ALL.filter(w => store.state.cards[w.zh]);

  /* ---------- Trang chủ ---------- */
  const street = list => `<ol class="street${list.length === 4 ? ' four' : list.length > 10 ? ' six' : ''}">${list.map((l, i) => {
    const st = statusOf(l), done = !!store.state.done[l.id], now = (place()?.l || nextLesson())?.id === l.id;
    const tag = now && ['moi', 'xem', 'dang'].includes(st) ? (progress().total.done || st === 'dang' ? 'Học tiếp' : 'Bắt đầu ở đây') : !done && TT.waiting(tested(l)) ? 'Còn câu nghe chưa làm' : st === 'moi' ? '' : TT.STATUS[st];
    return `<li><a href="#${l.id}" class="${done ? 'done' : ''}${now ? ' now' : ''}">${TT.house(l.sign, PATH.indexOf(l), done)}<span class="lt">${l.no ? `Bài ${l.no}. ` : ''}${l.title}</span>${tag ? `<span class="tag ${st}">${tag}</span>` : ''}</a></li>`;
  }).join('')}</ol>`;

  // Mỗi cấp một con phố. Chọn phố bằng biển tên đường.
  const levelBlock = () => {
    const now = level || (nextLesson() || PATH.at(-1)).level;
    $('#cap').innerHTML = `<div class="signs" role="group" aria-label="Chọn cấp">${progress().levels.map(v => {
      return `<button data-act="level" data-v="${v.id}" aria-pressed="${v.id === now}"><b>${v.name}</b>${v.id === 'lam-quen' ? '<span>Chữ và pinyin</span>' : '<span>Giao tiếp</span>'}<span>${v.done === v.all ? 'Đã xong cả cấp' : `Xong ${v.done} trên ${v.all} bài`}</span></button>`;
    }).join('')}</div><h3>${now === 'lam-quen' ? 'Làm quen' : `Giao tiếp ${levelOf(now).name}`}</h3><p>${levelOf(now).note}</p>${street(PATH.filter(l => l.level === now))}${now === 'lam-quen' ? '' : `<div class="row exam"><p>Học xong cả phố thì thử sức: 30 câu nghe, đọc và từ vựng.${examNote(now)}</p><a class="btn quiet" href="#thi-${now}">Kiểm tra cuối ${levelOf(now).name}</a><a class="btn" href="#thi-thu/${now}">Thi thử ${levelOf(now).name}</a></div>`}`;
  };

  // Từ và ngữ pháp ba cấp đã theo HSK 3.0, đề thi thử và phần viết tay thì chưa. Số liệu do tools/build-hsk3.js tính từ nội dung thật.
  const newHsk = () => { const vn = n => n.toLocaleString('vi-VN'), ls = TT.LEVELS.filter(v => TT.HSK3?.[v.id]); return !ls.length ? '' : `<div id="hsk-moi"><p>Kỳ thi HSK đã đổi sang bản mới (HSK 3.0). Từ vựng và ngữ pháp của cả ba cấp ở đây đã bổ sung theo bản mới. Đề thi thử còn theo bản cũ (HSK 2.0), phần viết chữ tay và thi nói theo bản mới chưa có đủ. Số từ của bản mới mà bạn gặp khi học hết từng cấp:</p><dl class="board">${ls.map(v => { const [n, all] = TT.HSK3[v.id]; return `<div><dt>Hết ${v.name}</dt><dd>${vn(n)} trên ${vn(all)} từ (${Math.floor(100 * n / all)}%)</dd></div>`; }).join('')}</dl><p>Tỷ lệ này chỉ tính từ vựng, chưa phải toàn bộ năng lực mà HSK 3.0 yêu cầu.</p></div>`; };
  const examNote = v => { const t = store.state.tests['thi-' + v]; return !t ? '' : ` ${t.passed ? 'Bạn đã đạt' : 'Lần gần nhất'}: đúng ${t.right} trên ${t.total} câu${t.skip ? `, bỏ qua ${t.skip} câu nghe` : ''}.`; };
  const skillLesson = () => TT.practice(store.state);
  const lessonName = l => `${levelOf(l.level).name}, ${l.no ? `bài ${l.no}: ` : ''}${l.title}`;
  const home = () => {
    const open = sessions(), last = open[0], here = place(), next = here?.l || nextLesson(), late = !next && PATH.find(l => TT.waiting(tested(l)) && !store.state.done[l.id]), n = due().length, pg = progress(), started = pg.total.done > 0 || !!store.state.start || !!here || !!last;
    const lead = !started
      ? 'Chưa biết chữ nào cũng học được. Bài học ngắn, giải thích bằng tiếng Việt, miễn phí và không cần đăng ký.'
      : next ? (here ? `Đang học: ${lessonName(next)}${here.part ? `, phần ${here.part}` : ''}.` : `Bài tiếp theo: ${lessonName(next)}.`) : late ? `Bạn đã đi hết con phố, chỉ còn các câu nghe bỏ qua ở bài “${late.title}”.` : 'Bạn đã học hết con phố. Hãy ôn từ mỗi ngày để nhớ lâu.';
    const four = `<section class="band four-skills"><h2>Luyện 4 kỹ năng</h2><p>Bài nào từ HSK 1 trở lên cũng có đủ bốn phần. ${started ? 'Luyện ngay với' : 'Xem thử ở'} ${levelOf(skillLesson().level).name}, bài ${skillLesson().no}: ${skillLesson().title}.</p>
        <div class="signs skills">${skills.KEYS.map((k, i) => `<a href="#${skillLesson().id}/${k}"><b>${skills.NAMES[k]}</b><span>${['Hội thoại mới', 'Ghi âm, đóng vai', 'Đoạn văn ngắn', 'Xếp câu, chép câu'][i]}</span></a>`).join('')}</div></section>`;
    main.innerHTML = `<section class="hero"><div class="say">
        <h1 tabindex="-1">Tiếng Trung từ số 0</h1><p>${lead}</p>${started ? pages.tally(pg) : ''}
        <div class="row">${last ? `<a class="btn gold" href="#${TT.esc(last.hash)}">Tiếp tục học</a>${next && next.id !== last.lessonId ? `<a class="btn white" href="#${here ? here.hash : next.id}">${here ? 'Mở bài đang học' : 'Sang bài tiếp theo'}</a>` : ''}` : next ? `<a class="btn gold" href="#${here ? here.hash : next.id}">${started ? 'Học tiếp' : 'Bắt đầu từ bài đầu tiên'}</a>` : late ? `<a class="btn gold" href="#${late.id}${late.words ? '/kiem-tra' : ''}">Làm nốt câu nghe</a>` : ''}
        ${started ? '' : '<a class="btn white" href="#xep-cap">Đã biết một ít? Xếp cấp</a>'}
        ${n ? `<a class="btn white" href="#on-tap">Ôn ${n} từ hôm nay</a>` : ''}
        ${!n && !next && !late ? '<a class="btn gold" href="#on-tap">Ôn từ</a>' : ''}</div>
        <button class="greet" data-act="play" data-sentence="你 好！" aria-label="nǐ hǎo là “xin chào”. Bấm để nghe">${SPEAKER}<span><b lang="zh-Latn">nǐ hǎo</b> là “xin chào”</span></button>
      </div>${TT.scene()}</section>${pages.resume?.(open) || ''}${started ? (pages.today?.() || '') + four : ''}
      <section class="band walk"><h2>Lộ trình học</h2><p>Bài nào cũng mở sẵn, nhưng học theo thứ tự sẽ dễ hơn. Không rõ mình ở cấp nào thì <a href="#xep-cap">làm bài xếp cấp</a>.</p>${newHsk()}<p><a href="#luyen-viet">Luyện viết 100 chữ HSK 2</a> · Theo đề cương HSK 3.0</p><div id="cap"></div></section>${started ? '' : four}`;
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

  // Trạng thái và số bài của cấp lấy cùng một chỗ với trang chủ và màn Thống kê.
  const plateNote = l => { const v = progress().levels.find(x => x.id === l.level), t = store.state.late[l.id], b = store.state.tests[l.id]; return `<p class="stand" id="tinh-trang">${TT.STATUS[statusOf(l)]}. ${v.name} đã xong ${v.done} trên ${v.all} bài.${t && b && t.right !== b.right ? ` Kiểm tra gần nhất đúng ${t.right} trên ${t.total}, tốt nhất ${b.right} trên ${b.total}.` : b ? ` Kiểm tra đúng ${b.right} trên ${b.total}.` : ''}</p>`; };
  const plate = (l, sub) => `<header class="plate"><div><a href="#trang-chu">Về lộ trình ${levelOf(l.level).name}</a><h1 tabindex="-1">${sub}${l.title}</h1><p>${l.goal}</p>${plateNote(l)}</div>${TT.hanzi(l.sign, { grid: false, size: 96 })}</header>`;
  const introView = l => {
    level = l.level; saw(l, 'bai');
    main.innerHTML = plate(l, '') + `<div class="band prose">${l.blocks.map(block).join('')}</div><section class="band quizband"><h2>Kiểm tra nhanh</h2><div id="quiz"></div></section>`;
    mixer();
    quiz.quiz($('#quiz'), () => l.quiz.map(q => ({ kind: 'intro', q: q.q, syl: q.syl, why: q.why, options: (q.options.length === 4 ? x => x : TT.shuffle)(q.options.map(o => ({ label: o, ok: o === q.a }))) })), {
      key: l.id, cv: TT.runCv(l.id), start: false, log: { lesson: l.id, skill: 'np', type: 'bai' }, record: (t, run) => finish(l, t, run), end: t => ending(l, t),
    });
  };

  /* ---------- Bài giao tiếp ---------- */
  const STEPS = ['Từ mới', 'Hội thoại', 'Ngữ pháp', '4 kỹ năng', 'Kiểm tra'];
  // Giữ đường dẫn khớp với phần đang mở, để tải lại hay gửi cho người khác là vào đúng chỗ. Không thêm bước vào nút quay lại.
  // Địa chỉ đã đúng thì không ghi lại: WebKit chỉ cho ghi 100 lần trong một khoảng ngắn, hết lượt thì đổi phần mà địa chỉ đứng yên.
  const address = hash => { if (location.hash !== '#' + hash) try { history.replaceState(null, '', '#' + hash); } catch { /* khung nhúng có thể cấm, không ảnh hưởng việc học */ } };
  const setPath = part => { const r = TT.route(location.hash), hash = `${r.id}${part ? '/' + part : ''}`; address(hash); if (r.lesson && store.state.place.split('/')[0] === r.id) store.update(st => { st.place = hash; }); }; // chỉ dời chỗ đánh dấu của bài đang học thật
  const saw = (l, part) => { if (!store.state.seen[l.id]?.includes(part)) store.update(st => { st.seen[l.id] = [...(st.seen[l.id] || []), part]; }); };
  const lessonView = l => {
    level = l.level;
    main.innerHTML = plate(l, `Bài ${l.no}. `) +
      `<nav class="steps" aria-label="Các phần của bài">${STEPS.map((s, i) => `<button data-act="step" data-i="${i}"${i === step ? ' aria-current="step"' : ''}>${s}</button>`).join('')}</nav><div class="band part" id="phan" tabindex="-1"></div>`;
    const el = $('#phan');
    if (step < 3) saw(l, ['tu', 'hoi-thoai', 'ngu-phap'][step]);
    const next = i => `<div class="row fwd"><button class="btn" data-act="step" data-i="${i}">Tiếp tục: ${STEPS[i].toLowerCase()}</button></div>`;
    if (step === 0 && inCards) lessonCards(l);
    else if (step === 0) {
      el.innerHTML = `<div class="bar"><p>${l.words.length} từ. Bấm loa để nghe, bấm chữ để xem cách viết.</p>${pinyinSwitch()}<button class="switch" data-act="cards">Luyện bằng thẻ</button></div>${l.tip ? `<p class="note how"><b>Lưu ý cách đọc:</b> ${l.tip}</p>` : ''}<div class="words">${l.words.map(w => wordCard(w)).join('')}</div>${l.review?.length ? `<h2 class="again-h">Từ đã học, gặp lại trong bài này</h2><p>Bạn đã gặp ${l.review.length} từ này ở bài trước. Xem lại trong câu mới nhé.</p><div class="words">${l.review.map(reviewed).join('')}</div>` : ''}${next(1)}`;
    } else if (step === 1) {
      el.innerHTML = `<div class="bar"><p>${l.dialog.scene} Bấm vào từng từ để xem nghĩa.</p>${pinyinSwitch()}<button class="switch" data-act="vi" aria-pressed="${showVi}">Hiện nghĩa</button></div>
        <button class="btn all" data-act="play-all">${SPEAKER}Nghe cả đoạn</button>
        <ol class="talk${showVi ? '' : ' no-vi'}">${l.dialog.lines.map(([who, zh, py, vi]) => `<li class="${who === 'A' ? 'a' : 'b'}">${sentence([zh, py, vi])}</li>`).join('')}</ol>${next(2)}`;
    } else if (step === 2) {
      el.innerHTML = `<div class="bar"><p>Đọc ví dụ thành tiếng, rồi thử thay từ của bạn vào.</p>${pinyinSwitch()}</div>${l.grammar.map(g => `<article class="gram"><h2>${g.title}</h2><p class="pat" lang="zh-Hans">${g.pattern}</p><p>${g.body}</p>${g.ex.map(sentence).join('')}${g.note ? `<p class="note"><b>Lưu ý:</b> ${g.note}</p>` : ''}
        <p>${g.more}</p><div class="fix"><p><b aria-hidden="true">✗</b> <span>Dễ nhầm khi nói ý này: <s lang="zh-Hans">${g.fix.bad.replace(/ /g, '')}</s></span></p>${sentence([g.fix.zh, g.fix.py, g.fix.vi])}<p>${g.fix.why}</p></div></article>`).join('')}${(l.compare || []).map(compare).join('')}
        <section class="try" aria-label="Luyện ngữ pháp"><h2>Thử ngay</h2><div id="quiz"></div></section>${next(3)}`;
      quiz.quiz($('#quiz'), () => TT.grammarQuiz(l), { key: l.id + '/ngu-phap', cv: TT.runCv(l.id + '/ngu-phap'), start: false, log: { lesson: l.id, skill: 'np', type: 'ngu-phap' }, record: (t, run) => record(l.id + '/ngu-phap', t, run), end: () => '' });
    } else if (step === 3) {
      el.innerHTML = `${skills.html}<div class="row fwd"><button class="btn quiet" data-act="step" data-i="4">Sang phần kiểm tra</button></div>`;
      skills.mount(l, skill, chep); skill = null; chep = '';
    } else {
      el.innerHTML = '<div id="quiz"></div>';
      quiz.quiz($('#quiz'), () => TT.makeTest(l, poolFor(l.words)), {
        key: l.id + '/kiem-tra', cv: TT.runCv(l.id + '/kiem-tra'), log: { lesson: l.id, srs: 'co', type: 'kiem-tra' }, record: (t, run) => finish(l, t, run),
        end: (t, wrong) => `${after(l, t)}${wrongList(wrong)}${ending(l, t)}`,
      });
    }
  };
  const lessonCards = l => quiz.cards($('#phan'), () => TT.shuffle(l.words), { key: l.id + '/the', cv: TT.runCv(l.id + '/the'), log: { lesson: l.id, srs: 'co', type: 'the' }, end: () => '<div class="row"><button class="btn" data-act="step" data-i="1">Tiếp tục: hội thoại</button><button class="btn quiet" data-act="step" data-i="0">Xem lại từ mới</button></div>' });
  // Nói rõ từng nhóm từ đi vào lịch ôn thế nào.
  const after = (l, t) => {
    const c = l.words.map(w => TT.wordState(w.zh, store.state)), n = (...ks) => c.filter(x => ks.includes(x)).length, good = n('dung', 'nho', 'lau'), bad = n('sai', 'nham'), rest = l.words.length - good - bad, best = store.state.tests[l.id];
    return `<p>${good ? `${good} từ bạn trả lời đúng sẽ hỏi lại sau vài ngày. ` : ''}${bad ? `${bad} từ trả lời sai sẽ gặp lại ngay ngày mai. ` : ''}${rest ? `${rest} từ chưa kiểm tra hoặc chưa chắc cũng được hỏi thử từ ngày mai.` : ''}</p>${best && best.right > t.right ? `<p>Kết quả tốt nhất của bạn vẫn là đúng ${best.right} trên ${best.total} câu.</p>` : ''}`;
  };
  // Kết thúc bài kiểm tra: ghi điểm. Từ đã hỏi thì đã vào lịch theo câu trả lời, từ chưa hỏi thì mai hỏi thử. Chỉ đánh dấu xong bài khi đạt.
  const finish = (l, t, run) => record(l.id, t, run, st => {
    for (const w of l.words || []) st.cards[w.zh] ||= TT.unasked(TT.today());
    if (t.passed) st.done[l.id] ||= TT.today();
    st.last = l.id;
  });
  const wrongList = ws => (ws.length ? `<h3>Xem lại mấy từ này nhé</h3><ul class="again">${ws.map(w => `<li>${listen({ word: w.zh }, 'Nghe ' + w.zh)}<b lang="zh-Hans">${w.zh}</b> <span lang="zh-Latn">${w.py}</span> ${w.vi}</li>`).join('')}</ul>` : '');
  const ending = (l, t) => {
    const n = PATH[PATH.indexOf(l) + 1], up = n && n.level !== l.level, go = t.passed || store.state.done[l.id] || TT.waiting(tested(l));
    return `${!t.passed && go && t.skip ? '<p>Phần nghe chưa được đánh giá. Bạn cứ học tiếp, khi nào nghe được thì quay lại làm các câu này.</p>' : ''}<div class="row">${n ? `<a class="btn${go ? '' : ' quiet'}" href="#${n.id}">${up ? `Sang ${levelOf(n.level).name}` : 'Bài tiếp'}: ${n.title}</a>` : '<a class="btn" href="#on-tap">Tới phần ôn từ</a>'}<a class="btn quiet" href="#trang-chu">Về lộ trình</a></div>`;
  };

  /* ---------- Xếp cấp ---------- */
  const placementView = () => {
    main.innerHTML = '<header class="plate flat"><div><a href="#trang-chu">Về lộ trình</a><h1 tabindex="-1">Xếp cấp</h1><p>Từ 8 đến 24 câu gồm từ vựng, đọc và nghe. Bạn trả lời đúng thì câu hỏi lên cấp cao hơn. Câu nào chưa biết cứ bấm “Tôi chưa biết”, đừng đoán.</p></div></header><div class="band part" id="phan" tabindex="-1"><div id="quiz"></div></div>';
    // Kết quả từng chặng, tính lại từ các câu đã trả lời nên tải lại trang vẫn đúng.
    const stages = run => { const rs = []; run.list.forEach((q, k) => { let r = rs.find(x => x.stage === q.stage); if (!r) rs.push((r = { stage: q.stage, right: 0, wrong: 0, skip: 0 })); const a = run.ans[k]; r[a === 's' ? 'skip' : a?.ok ? 'right' : 'wrong']++; }); return rs; };
    const AREAS = [['Từ vựng', ['meaning', 'reverse']], ['Đọc câu', ['read']], ['Nghe câu', ['hear']], ['Pinyin và thanh điệu', ['tone', 'sound']]];
    quiz.quiz($('#quiz'), () => TT.makePlacement('hsk1', ALL), {
      key: 'xep-cap', cv: TT.runCv('xep-cap'), unsure: true, plain: true, total: 16,
      more: run => { const at = TT.placement(stages(run)); return at.more ? TT.makePlacement(at.more, ALL) : null; },
      title: (t, run) => { const at = TT.placement(stages(run)); return at.above ? 'Bạn đã vững phần HSK 3 của trang' : `Bạn nên bắt đầu từ ${levelOf(at.start).name}`; },
      record: (t, run) => {
        const at = TT.placement(stages(run)), missed = run.list.filter((q, k) => q.word && q.stage === at.start && run.ans[k]?.ok === false).map(q => q.word.zh);
        level = at.start; store.update(st => { st.start = at.start; st.from = TT.placeLesson(at.start, missed); st.last = ''; st.place = ''; });
      },
      end: (t, missed, run) => {
        const at = TT.placement(stages(run)), n = PATH.find(l => l.id === TT.placeLesson(at.start, run.list.filter((q, k) => q.word && q.stage === at.start && run.ans[k]?.ok === false).map(q => q.word.zh)));
        const areas = AREAS.map(([name, kinds]) => { const ks = run.list.map((_, k) => k).filter(k => kinds.includes(run.list[k].kind)), did = ks.filter(k => run.ans[k] !== 's'), ok = did.filter(k => run.ans[k]?.ok).length; return { name, all: ks.length, did: did.length, ok }; }).filter(a => a.all);
        const weak = areas.filter(a => a.did && a.ok / a.did < TT.PLACE.rate).map(a => a.name.toLowerCase()), deaf = areas.filter(a => a.did < a.all).map(a => a.name.toLowerCase());
        return `<p>${at.above ? 'Trang hiện dạy tới HSK 3. Bạn vẫn có thể học phần này để luyện nói trong công việc.' : levelOf(at.start).note}</p>
          <dl class="board">${areas.map(a => `<div><dt>${a.name}</dt><dd>${a.did ? `đúng ${a.ok} trên ${a.did} câu` : 'chưa đánh giá'}</dd></div>`).join('')}</dl>
          ${weak.length ? `<p>Nên luyện thêm: ${weak.join(', ')}.</p>` : ''}${deaf.length ? `<p>Chưa đánh giá đủ: ${deaf.join(', ')}.</p>` : ''}${wrongList(missed.slice(0, 8))}
          <p>Bài này chưa kiểm tra nói và viết, nên kết quả chỉ là gợi ý. Bài nào bạn cũng mở được.</p>
          <div class="row">${n ? `<a class="btn" href="#${n.id}">Học ${n.no ? `bài ${n.no}: ` : ''}${n.title}</a>` : ''}<button class="btn quiet" data-act="restart">Làm lại bài xếp cấp</button><a class="btn quiet" href="#trang-chu">Xem lộ trình</a></div>`;
      },
    });
  };

  /* ---------- Kiểm tra cuối cấp ---------- */
  const examView = v => {
    level = v.id;
    main.innerHTML = `<header class="plate flat"><div><a href="#trang-chu">Về lộ trình ${v.name}</a><h1 tabindex="-1">Kiểm tra cuối ${v.name}</h1><p>30 câu, lấy ngẫu nhiên từ các bài ${v.name}: nghe câu, đọc câu và từ vựng. Đúng từ 24 câu là bạn nắm chắc cấp này.</p></div></header><div class="band part" id="phan" tabindex="-1"><div id="quiz"></div></div>`;
    const ws = ALL.filter(w => w.level === v.id), n = TT.LEVELS[TT.LEVELS.indexOf(v) + 1], first = n && PATH.find(l => l.level === n.id);
    quiz.quiz($('#quiz'), () => TT.makeExam(ws), {
      key: 'thi-' + v.id, cv: TT.runCv('thi-' + v.id), log: { srs: 'sai', type: 'thi' }, record: (t, run) => record('thi-' + v.id, t, run),
      end: (t, wrong) => `<p>${t.passed ? `Bạn nắm chắc phần ${v.name} rồi.` : t.skip ? 'Các câu nghe đã bỏ qua vẫn nằm đây, bạn quay lại làm lúc nào cũng được.' : 'Bạn nên ôn thêm rồi thử lại, lần sau câu hỏi sẽ khác.'}${wrong.length ? ' Từ trong những câu sai đã vào lịch ôn, mai trang sẽ nhắc bạn.' : ''}</p>${wrongList(wrong)}
          <div class="row">${t.passed && first ? `<a class="btn" href="#${first.id}">Sang ${n.name}: ${first.title}</a>` : ''}<a class="btn quiet" href="#trang-chu">Về lộ trình</a></div>`,
    });
  };

  /* ---------- Ôn từ ---------- */
  const dayText = d => { const [y, m, dd] = d.split('-'); return d === TT.addDays(TT.today(), 1) ? 'ngày mai' : `ngày ${+dd}/${+m}/${y}`; };
  const reviewView = mode => {
    const n = due().length, all = learned(), lot = Math.min(n, TT.REVIEW_SIZE);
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
      `<div class="band part" id="phan" tabindex="-1">${n > lot ? `<p class="hint">Mỗi lượt ${lot} từ, từ quá hạn lâu nhất ra trước. Làm được lượt nào hay lượt đó.</p>` : ''}<div class="row"><button class="btn" data-act="review" data-mode="the">${n ? 'Ôn' : 'Luyện'} bằng thẻ</button><button class="btn quiet" data-act="review" data-mode="trac-nghiem">${n ? 'Ôn' : 'Luyện'} bằng trắc nghiệm</button></div>${levels(all)}${hardList(all)}</div>`;
    if (mode) review(mode);
  };
  // Luyện danh sách riêng mà người học tự chọn ở màn Từ vựng.
  const ownView = mode => {
    if (mode === 'bo-sung') {
      const ws = TT.addedWords(store.state);
      main.innerHTML = `<header class="plate flat"><div><a href="#trang-chu">Về lộ trình</a><h1 tabindex="-1">Từ mới thêm vào bài đã xong</h1><p>${ws.length ? `Giáo trình vừa đưa thêm ${ws.length} từ cơ bản vào các bài bạn đã học xong. Kết quả cũ của bạn giữ nguyên, chỉ cần học thêm các từ này.` : 'Bạn đã gặp hết các từ mới thêm.'}</p></div></header><div class="band part" id="phan" tabindex="-1">${ws.length ? '' : '<div class="row"><a class="btn" href="#trang-chu">Về lộ trình</a></div>'}</div>`;
      if (ws.length || store.runs.load('on-tap/bo-sung', TT.today())) review('bo-sung'); return;
    }
    const n = store.state.mine.filter(zh => byId[zh]).length;
    main.innerHTML = `<header class="plate flat"><div><a href="#tu-vung">Về Từ vựng</a><h1 tabindex="-1">Danh sách luyện riêng</h1><p>${n ? `${n} từ bạn tự chọn. Trả lời đúng hay sai đều được ghi vào lịch ôn.` : 'Chưa có từ nào. Mở một từ trong Từ vựng rồi bấm “Thêm vào danh sách luyện”.'}</p></div></header><div class="band part" id="phan" tabindex="-1">${n ? '' : '<div class="row"><a class="btn" href="#tu-vung">Chọn từ</a></div>'}</div>`;
    if (n) review('rieng');
  };
  const hardList = all => { const ws = all.filter(w => (store.state.cards[w.zh].miss || 0) >= TT.HARD).sort((a, b) => store.state.cards[b.zh].miss - store.state.cards[a.zh].miss).slice(0, 12); return ws.length ? `<h2>Từ hay quên</h2><p>Bạn đã quên mỗi từ này từ ${TT.HARD} lần. Thử viết tay từng từ, hoặc tự đặt một câu có từ đó.</p>${wrongList(ws).replace(/^<h3>.*?<\/h3>/, '')}` : ''; };
  // Cùng cách xếp mức với màn Thống kê và Từ vựng.
  const levels = all => {
    const of = all.map(w => TT.wordState(w.zh, store.state)), rows = Object.entries(TT.WORD_STATES).map(([k, name]) => [name, of.filter(x => x === k).length]).filter(r => r[1]), top = Math.max(...rows.map(r => r[1]), 1);
    return `<h2>${all.length} từ trong lịch ôn</h2><dl class="lvls">${rows.map(([name, n]) => `<div><dt>${name}</dt><dd><i style="width:${(100 * n) / top}%"></i><b>${n}</b></dd></div>`).join('')}</dl><p class="hint">Muốn xem kỹ hơn thì mở <a href="#thong-ke">Thống kê</a>.</p>`;
  };
  const review = mode => {
    const el = $('#phan'), key = 'on-tap/' + mode, own = mode === 'rieng', words = () => {
      if (mode === 'bo-sung') return TT.addedWords(store.state).slice(0, TT.REVIEW_SIZE);
      if (own) return TT.shuffle(store.state.mine.map(zh => byId[zh]).filter(Boolean)).slice(0, TT.REVIEW_SIZE);
      const ids = due().slice(0, TT.REVIEW_SIZE); return ids.length ? ids.map(id => byId[id]) : TT.shuffle(learned()).slice(0, 15); };
    const end = () => { if (mode === 'bo-sung') { const left = TT.addedWords(store.state).length; return `<div class="row">${left ? `<button class="btn" data-act="review" data-mode="bo-sung">Học tiếp ${Math.min(left, TT.REVIEW_SIZE)} từ</button>` : ''}<a class="btn quiet" href="#trang-chu">Về lộ trình</a></div>`; } if (own) return '<div class="row"><button class="btn" data-act="review" data-mode="rieng">Luyện lượt nữa</button><a class="btn quiet" href="#tu-vung">Về Từ vựng</a></div>'; try { history.replaceState(null, '', '#on-tap'); } catch { /* khung nhúng */ } const left = due().length; return `<p>${left ? `Còn ${left} từ cần ôn hôm nay.` : 'Bạn đã ôn hết từ của hôm nay.'}</p><div class="row">${left ? `<button class="btn" data-act="review" data-mode="${mode}">Ôn tiếp ${Math.min(left, TT.REVIEW_SIZE)} từ</button>` : ''}<a class="btn${left ? ' quiet' : ''}" href="#trang-chu">Về lộ trình</a><button class="btn quiet" data-act="again">Xem lịch ôn</button></div>`; };
    address(key);
    if (mode === 'the' || mode === 'bo-sung') quiz.cards(el, () => TT.shuffle(words()), { key, cv: TT.today(), daily: true, log: { srs: 'co', type: mode === 'the' ? 'on-tap' : 'the' }, end }); // sang ngày mới thì lấy lại từ đến hạn của ngày đó
    else quiz.quiz(el, () => { const ws = words(); return TT.makeQuiz(ws, poolFor(ws), { audio: !noSound }); }, { key, cv: TT.today(), daily: true, repeat: true, once: true, plain: true, log: { srs: 'co', type: own ? 'rieng' : 'on-tap' }, end: (t, ws) => `<p>Trả lời đúng ${t.right} trên ${t.total} từ${t.skip ? `, bỏ qua ${t.skip} câu nghe. Từ bỏ qua vẫn nằm trong lịch ôn hôm nay` : ''}.</p>` + wrongList(ws) + end() });
    el.focus({ preventScroll: true });
  };

  /* ---------- Bảng nét chữ ---------- */
  let writer = null, writing, opening = 0;
  const openStrokes = async (word, i = 0) => {
    meet(word);
    const cs = [...word], here = location.hash, request = ++opening;
    const py = TT.GLOSS[word]?.py || TT.HANZI[word]?.py;
    if (!py || !cs[i]) return;
    try { await TT.needStrokes(word); } catch { return say('Không tải được nét chữ. Kiểm tra mạng rồi bấm lại nhé.'); }
    if (location.hash !== here || request !== opening) return;
    writer?.cancelQuiz();
    writing = { zh: cs[i], cue: word, py, pos: i };
    strokeBox.innerHTML = `<div class="sb"><h2 id="net-ten"><span lang="zh-Hans">${word}</span> <span lang="zh-Latn">${py}</span></h2>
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
    const bao = $('#net-bao'), item = writing;
    bao.textContent = 'Vẽ nét đầu tiên. Sai ba lần sẽ có gợi ý.';
    writer.quiz({
      showHintAfterMisses: 3,
      onCorrectStroke: d => { bao.textContent = d.strokesRemaining ? `Đúng. Còn ${d.strokesRemaining} nét.` : ''; },
      onMistake: () => { bao.textContent = 'Chưa đúng nét này, thử lại nhé.'; },
      onComplete: d => {
        if (!bao.isConnected || !strokeBox.open || writing !== item) return;
        touch(TT.route(location.hash).lesson);
        const details = { ...item, tries: 1 + d.totalMistakes }, ok = d.totalMistakes < 3;
        if ([...item.cue].length === 1) store.update(st => TT.wrote(st, item.zh, ok, TT.today(), details));
        else if (TT.HANZI[item.zh]) store.update(st => TT.recordWriting(st, item.zh, 'trace', { ...details, ok }));
        bao.textContent = d.totalMistakes ? 'Xong! Viết thêm một lần nữa cho quen tay.' : 'Tuyệt, bạn viết đúng hết!';
      },
    });
  };

  /* ---------- Nghĩa của từ trong câu ---------- */
  const openTip = btn => {
    playing++; // đang nghe cả đoạn thì dừng hẳn, kể cả khi bấm đúng quãng nghỉ giữa hai câu
    // Chữ có hai âm (还 hái, huán) thì theo đúng âm đang ghi trên đầu chữ.
    const said = $('rt', btn)?.textContent, alt = TT.ALT[btn.dataset.w]?.find(x => x.py === said), g = TT.GLOSS[btn.dataset.w], wide = TT.WIDER?.[btn.dataset.w], w = { ...g, ...(wide && { vi: `${g.vi}; ${wide}` }), ...alt }, r = btn.getBoundingClientRect(), what = alt ? { syl: TT.sylOf(alt.py) } : { word: w.zh }; meet(w.zh);
    tip.innerHTML = `<div class="head"><b lang="zh-Hans">${w.zh}</b><span lang="zh-Latn">${TT.showPy(w.py)}</span>${listen(what, 'Nghe ' + w.zh)}</div><p>${w.vi}</p>${hv(w)}`;
    tip.hidden = false;
    const W = tip.offsetWidth, below = r.bottom + tip.offsetHeight + 16 < innerHeight;
    tip.style.left = Math.max(12, Math.min(innerWidth - W - 12, r.left + r.width / 2 - W / 2)) + 'px';
    tip.style.top = (below ? r.bottom + 8 : r.top - tip.offsetHeight - 8) + 'px';
    play(what, null, true).catch(() => {});
  };
  const closeTip = () => { tip.hidden = true; };

  /* ---------- Điều khiển ---------- */
  const notices = () => {
    const full = store.full || store.stuck, block = !store.persistent && !full, late = !block && (!store.persistent || store.runs.late().length > 0);
    if (late && $('#bao-do').hidden) say('Phần bạn đang làm chưa lưu được vì máy hết chỗ. Đừng đóng trang này.'); // cho người dùng trình đọc màn hình
    $('#bao-luu').hidden = !block; $('#bao-do').hidden = !late; $('#bao-day').hidden = block || !(full || late || store.runs.low);
  };
  store.runs.tell = notices; // phiên đang làm không ghi được thì báo ngay, không đợi chuyển trang
  const badge = () => {
    const n = due().length, b = $('#dem-on');
    b.hidden = !n; b.textContent = n > 99 ? '99+' : n; b.setAttribute('aria-label', `, ${n} từ cần ôn`);
    notices(); $('#bao-hong').hidden = !store.damaged;
    document.body.classList.toggle('no-py', !store.state.pinyin);
  };
  let playing = 0;
  const playAll = async () => {
    const me = ++playing;
    for (const li of main.querySelectorAll('.talk li')) {
      if (me !== playing || !li.isConnected) return;
      li.classList.add('speaking');
      li.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      const full = await play({ sentence: $('.hear', li).dataset.sentence }, $('.hear', li)).catch(() => false);
      li.classList.remove('speaking');
      if (!full) return; // bị câu khác hoặc từ khác chen vào thì thôi
      if (me === playing) await new Promise(r => setTimeout(r, 350));
    }
  };

  const go = (keepStep) => {
    const r = TT.route(location.hash);
    playing++; TT.audio.stop(); closeTip(); quiz.close();
    if (strokeBox.open) strokeBox.close();
    skills.stop(); TT.audio.rate = 1;
    dictation.close(); pages.stopMock?.(); pages.stopWriting?.();
    if (!keepStep) { skills.reset(); skill = r.skill || null; chep = r.kind || ''; step = skill ? 3 : r.part || 0; inCards = !!r.cards; if (r.lesson && store.state.place.split('/')[0] === r.id) store.update(st => { st.place = location.hash.slice(1); }); }
    ({ home, fillHanzi: pages.fillHanzi, pieces: pages.pieces, handwriting: () => pages.handwriting(r.zh), dict: () => (pages.dict || home)(r.zh), phrases: () => (pages.phrases || home)(r), mistakes: () => (pages.mistakes || home)(r.mode), stats: () => (pages.stats || home)(), settings: () => (pages.settings || home)(), review: () => (['rieng', 'bo-sung'].includes(r.mode) ? ownView(r.mode) : reviewView(r.mode)), placement: placementView, exam: () => examView(r.level), mock: () => pages.mock(r.level), speech: () => (pages.speech || home)(r), intro: () => introView(r.lesson), lesson: () => lessonView(r.lesson) })[r.view]();
    document.querySelector('.me').open = false;
    document.querySelectorAll('[data-nav]').forEach(a => (a.dataset.nav === (r.view === 'phrases' ? 'dict' : r.view) || (a.dataset.nav === 'me' && ['stats', 'mistakes', 'settings', 'mock', 'speech', 'handwriting', 'pieces', 'fillHanzi'].includes(r.view)) ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
    badge();
  };
  const toPart = () => { const el = $('.steps') || main; el.scrollIntoView({ block: 'start' }); $('#phan')?.focus({ preventScroll: true }); };

  const ACT = {
    ...skills.act, ...quiz.act, ...dictation.act, ...pages.act,
    play: b => { playing++; if (b.dataset.word) meet(b.dataset.word); play(b.dataset.word ? { word: b.dataset.word } : b.dataset.syl ? { syl: b.dataset.syl, say: b.dataset.say } : { sentence: b.dataset.sentence }, b).catch(() => {}); },
    'play-all': () => { touch(TT.route(location.hash).lesson); return playAll(); },
    word: openTip,
    strokes: b => openStrokes(b.dataset.w),
    char: b => openStrokes(b.dataset.w, +b.dataset.i),
    watch: () => { writer.cancelQuiz(); writer.showCharacter(); writer.animateCharacter(); },
    write,
    close: b => b.closest('dialog').close(),
    pinyin: () => { store.update(s => { s.pinyin = !s.pinyin; }); badge(); document.querySelectorAll('[data-act=pinyin]').forEach(b => b.setAttribute('aria-pressed', store.state.pinyin)); },
    vi: b => { showVi = !showVi; b.setAttribute('aria-pressed', showVi); $('.talk').classList.toggle('no-vi', !showVi); },
    step: b => { if (b.closest('.fwd')) touch(TT.route(location.hash).lesson); // bấm “Tiếp tục” là chủ động học
      step = +b.dataset.i; inCards = false; if (step !== 3) setPath(TT.PARTS[step]); go(true); toPart(); }, // phần 4 kỹ năng tự ghi đường dẫn
    cards: () => { inCards = true; setPath('the'); go(true); toPart(); },
    level: b => { level = b.dataset.v; levelBlock(); $(`[data-act=level][data-v=${level}]`).focus({ preventScroll: true }); },
    review: b => review(b.dataset.mode),
    again: () => { go(); scrollTo(0, 0); },
    mix: b => { const { k, v } = b.dataset; mix[k] = k === 't' ? +v : v; mixer(); $(`.mixer [data-k="${k}"][data-v="${v}"]`).focus(); play({ syl: mix.i + mix.f + mix.t }, $('.out'), false).catch(() => {}); },
    'ask-reset': () => { if (sync?.uid) $('p', ask).textContent = 'Tiến độ của tài khoản này trên máy này sẽ bị xóa và bạn được đăng xuất. Phần đã gửi lên máy chủ vẫn còn, phần chưa gửi sẽ mất.'; ask.showModal(); },
    reset: () => { if (sync?.uid) return sync.forget(); store.reset(); level = null; ask.close(); if (TT.route(location.hash).view === 'home') { go(); scrollTo(0, 0); } else location.hash = 'trang-chu'; },
    skip: () => main.focus(),
  };
  // Bấm đúp thật nhanh thì cú bấm thứ hai có thể rơi vào nút vừa hiện ra ở cùng chỗ, nên bỏ qua.
  const ONCE = new Set(['mock-next', 'mock-prev', 'pick', 'next', 'skip-q', 'task-skip', 'rec', 'know', 'flip', 'task-next', 'task-check', 'say-next', 'role-next', 'say-done', 'chep-next', 'chep-check', 'chep-skip', 'load-file', 'save-file']);
  let last; // việc của cú bấm trước
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-act], a'), does = b && (b.dataset.act || b.href), other = does !== last; last = does;
    if (b && e.detail > 1 && (other || ONCE.has(b.dataset.act))) return e.preventDefault();
    if (!e.target.closest('#nghia') && b?.dataset.act !== 'word') closeTip();
    if (!e.target.closest('.me')) $('.me').open = false;
    if (e.target === strokeBox || e.target === ask) return e.target.close();
    // Bấm lại mục đang mở trên thanh đầu trang thì vẽ lại màn đó, vì đường dẫn không đổi nên trình duyệt không báo.
    if (e.target.closest('[data-nav]')?.hash === (location.hash || '#trang-chu')) { go(); scrollTo(0, 0); }
    if (!b?.dataset.act) return;
    if (b.dataset.act === 'skip') e.preventDefault();
    ACT[b.dataset.act]?.(b);
  });
  document.addEventListener('input', e => { active = Date.now(); if (e.target.id === 'go') skills.typing(e.target.value); if (e.target.id === 'go-chep') dictation.typing(e.target.value); pages.input(e.target); });
  document.addEventListener('change', e => (e.target.id === 'chep-dang' ? dictation.pick(e.target.value) : pages.change(e.target)));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { closeTip(); const m = $('.me'); if (m.open) { m.open = false; if (m.contains(document.activeElement)) $('summary', m).focus(); } }
    active = Date.now();
    if (e.key === 'Enter' && e.repeat && (ONCE.has(e.target.dataset?.act) || /^go/.test(e.target.id))) return e.preventDefault(); // giữ phím Enter thì không nhảy qua lời giải
    if (e.key === 'Enter' && e.target.id === 'go' && !e.isComposing) { e.preventDefault(); return skills.act['task-check'](); }
    if (e.key === 'Enter' && e.target.id === 'go-chep' && !e.isComposing) { e.preventDefault(); return dictation.act['chep-check'](); }
    if (e.key === 'Enter' && /^db-(email|ma)$/.test(e.target.id) && !e.isComposing) { e.preventDefault(); return pages.enterKey(e.target); }
    if (e.ctrlKey || e.metaKey || e.altKey || strokeBox.open || ask.open) return;
    if (/^[1-4]$/.test(e.key) && !e.target.closest('input, textarea, select')) quiz.keys(+e.key - 1);
  });
  strokeBox.addEventListener('close', () => { if (strokeBox.open) return; opening++; writer?.cancelQuiz(); writer = null; strokeBox.innerHTML = ''; });
  addEventListener('scroll', closeTip, { passive: true });
  addEventListener('hashchange', () => { go(); scrollTo(0, 0); $('h1', main)?.focus({ preventScroll: true }); });
  // Để trang mở qua đêm thì số từ cần ôn vẫn đúng ngày.
  document.addEventListener('visibilitychange', () => { flush(); if (!document.hidden && !newDay()) badge(); });
  /* ---------- Thời gian học ---------- */
  // Chỉ tính khi trang đang hiện, ở màn học, và có thao tác hoặc có tiếng phát trong một phút gần nhất (đang nghe thì năm phút). Ngày nào chỉ xem mà chưa làm gì thì không ghi.
  const TICK = 10;
  const flush = () => { const day = TT.today(); if (seconds && store.state.days[day]) { const s = seconds; seconds = 0; store.update(st => TT.addTime(st, day, s)); } };
  let clockDay = TT.today();
  // Sang ngày mới thì kế hoạch, số từ cần ôn và số liệu trên màn đang mở cũng sang theo. Đang làm bài thì không đụng tới.
  const newDay = () => { if (TT.today() === clockDay) return false; seconds = 0; clockDay = TT.today(); badge(); if (['home', 'stats'].includes(TT.route(location.hash).view) || $('#hw-list')) go(true); return true; };
  setInterval(() => {
    newDay();
    const v = TT.route(location.hash).view; if (document.hidden || v === 'home' || v === 'stats' || v === 'settings') return;
    // Đang nghe thì không cần thao tác, nhưng bật lặp lại rồi bỏ đi quá năm phút thì thôi.
    if (Date.now() - active < (document.querySelector('.on-air') ? 300000 : 60000)) { seconds += Math.round(store.tick(TICK * 1000) / 1000); if (seconds >= 30) flush(); } // hai tab cùng mở thì mỗi giây chỉ tính một lần
  }, TICK * 1000);
  document.addEventListener('pointerdown', () => { active = Date.now(); }, { passive: true });
  addEventListener('scroll', () => { active = Date.now(); }, { passive: true });
  // Tab khác vừa ghi tiến độ: đọc lại. Trang chủ và màn Ôn từ chưa có phiên làm bài thì vẽ lại luôn.
  // Một lần ghi gồm nhiều ngăn, tin báo tới lần lượt, nên đợi tới đủ rồi mới đọc.
  let news;
  const heed = () => { store.reload(); badge(); const r = TT.route(location.hash); if (['home', 'stats'].includes(r.view) || $('#hw-list') || $('#pc-list') || $('#pf-list') || (r.view === 'review' && !r.mode && !$('#phan .result'))) go(true); };
  addEventListener('storage', e => { if (e.key !== null && ![TT.KEY, TT.MORE, TT.LOG, TT.PLAN, TT.MOCK, TT.WRITE, TT.PIECES, TT.FILL].includes(TT.plainKey ? TT.plainKey(e.key) : e.key)) return; clearTimeout(news); news = setTimeout(heed, 100); });
  addEventListener('pagehide', () => { flush(); playing++; TT.audio.stop(); skills.stop(); }); // rời trang thì tắt tiếng và trả micro
  addEventListener('online', () => { noSound = false; });
  // Đồng bộ cần người học làm gì thì báo ở đầu trang, còn lại chỉ xem ở Cài đặt.
  const syncNote = () => { const i = sync?.uid && sync.on ? sync.info() : null; $('#bao-dong-bo').hidden = !i || !(i.ask || i.notes.length || i.runs.length || sync.expired()); };
  go();
  if (sync) {
    if (sync.uid && sync.on) $('#luu-o-dau').textContent = 'Được lưu trên trình duyệt này và trong tài khoản của bạn.';
    sync.returned().then(r => { if (!r) return; if (TT.route(location.hash).view !== 'settings') location.hash = 'cai-dat'; else go(); if (r.error) { say(r.error); setTimeout(() => pages.syncError?.(r.error)); } }).catch(() => {}).finally(() => { sync.start(); syncNote(); });
  }
}

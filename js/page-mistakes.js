/* Màn Lỗi sai của tôi: danh sách, bộ lọc, luyện lại. Khi nào tính là khắc phục thì xem TT.answer. */
globalThis.TT.PAGES.push(ui => {
  const { TT, $, store, main, line, listen, byId, PATH, quiz, dictation, today, st, lessonOf, short, vnDay, head, select, fold, LEVELS } = ui;
  /* ---------- Lỗi sai của tôi ---------- */
  const M = { level: '', lesson: '', skill: '', kind: '', sort: 'moi', fixed: false, show: 20, fresh: false }; // fresh: vừa đổi bộ lọc
  const MNAMES = { 'ls-cap': 'level', 'ls-bai': 'lesson', 'ls-kn': 'skill', 'ls-dang': 'kind', 'ls-xep': 'sort' }, SK = { nghe: 'Nghe', doc: 'Đọc và từ vựng', viet: 'Viết', np: 'Ngữ pháp và pinyin' };
  const typed = q => !Array.isArray(q.options) || ['fill', 'thanh', 'han', 'py', 'xep', 'order', 'type'].includes(q.kind);
  const openQ = q => { const o = TT.openQuiz(q, byId); return o && { ...o, options: o.kind === 'tone' ? o.options : TT.shuffle(o.options) }; };
  const openT = q => (q.word && !byId[q.word] ? null : { ...q, ...(q.word && { word: byId[q.word] }) });
  const SOUND = { py: 1, thanh: 1, tone: 1, sound: 1 }; // câu hỏi về cách đọc: đáp án là pinyin
  const cards = ws => ws.map(w => {
    const q = typed(w.q) ? openT(w.q) : openQ(w.q); if (!q) return '';
    const l = lessonOf(w.lesson), name = quiz.ASK[q.kind] || dictation.ASK[q.kind] || TT.esc(q.q || ''), zh = /[\u4e00-\u9fff]/, show = x => TT.esc(q.kind === 'np' ? x.replace(/ /g, '') : x);
    const val = x => `<b${zh.test(x) ? ' lang="zh-Hans"' : ''}>${show(x)}</b>`, row = (a, b) => `<div><dt>${a}</dt><dd>${b}</dd></div>`, right = TT.rightOf(q), d = TT.diagnose({ q, mine: w.mine });
    const about = q.word ? row('Chữ Hán', `<b class="big" lang="zh-Hans">${q.word.zh}</b> ${SOUND[q.kind] ? '' : `<span lang="zh-Latn">${q.word.py}</span>`}`) : '', snd = q.word ? { word: q.word.zh } : q.syl ? { syl: q.syl } : q.zh ? { sentence: q.zh } : null;
    return `<li><h2>${name}</h2><dl class="ab">${about}${row(typed(w.q) && q.kind !== 'thanh' ? 'Bạn nhập' : 'Bạn trả lời', w.mine ? (SOUND[q.kind] ? `<b lang="zh-Latn">${TT.esc(TT.mineText(w.mine))}</b>` : val(w.mine)) : 'Chưa biết')}${row('Đáp án đúng', SOUND[q.kind] ? `<b lang="zh-Latn">${TT.esc(TT.pinyinText(right))}</b>` : val(right))}${row('Loại lỗi', d.errors.map(e => TT.ERRORS[e]).join(', '))}${row('Giải thích', d.why.map(x => TT.esc(x)).join(' '))}</dl>
      ${q.zh && !q.word ? `<div class="sent">${listen({ sentence: q.zh }, 'Nghe câu')}<div>${line(q.zh, q.py)}<p class="vi">${TT.esc(q.vi || '')}</p></div></div>` : snd ? `<p>${listen(snd, 'Nghe ' + (q.word?.zh || 'âm này'))}</p>` : ''}
      <p class="meta">${l ? `<a href="#${l.id}">${short(l)}: ${l.title}</a>. ` : ''}${SK[w.skill] || ''}. Sai ${w.n} lần, lần gần nhất ${vnDay(w.last)}. ${w.sua ? `Đã tự sửa đúng ${w.sua} lần. ` : ''}${w.goi ? `Đúng nhờ gợi ý ${w.goi} lần. ` : ''}${w.ok ? `Làm đúng lại ${w.ok} lần. ` : ''}${w.rev ? `Ôn gần nhất ${vnDay(w.rev)}. ` : ''}${w.fixed ? `Khắc phục ngày ${vnDay(w.fixed)}.` : `Đúng liên tiếp ${Math.min(w.run, TT.FIX)} trên ${TT.FIX}.`}</p></li>`;
  }).join('');
  const kindsOf = w => { const q = typed(w.q) ? openT(w.q) : openQ(w.q); return q ? TT.diagnose({ q, mine: w.mine }).errors : []; };
  const listOf = () => TT.mistakes(st(), M).filter(w => !M.kind || kindsOf(w).includes(M.kind));
  const mistakes = mode => {
    if (mode) return practice(mode);
    const open = TT.mistakes(st()).length, done = TT.mistakes(st(), { fixed: true }).length, all = open + done, ws = listOf(), have = new Set(Object.values(st().wrong).map(w => w.lesson));
    main.innerHTML = head('Lỗi sai của tôi', all ? `${open} câu chưa khắc phục, ${done} câu đã khắc phục. Làm đúng ${TT.FIX} lần liền thì câu chuyển sang “đã khắc phục”.` : 'Chưa có lỗi nào. Câu nào bạn trả lời sai khi luyện hoặc kiểm tra sẽ tự vào đây.') + `<div class="band part" id="phan" tabindex="-1">${all ? `
      <p class="cnt left">Đã khắc phục ${done} trên ${all} câu</p><div class="prog" role="progressbar" aria-label="Đã khắc phục" aria-valuemin="0" aria-valuemax="${all}" aria-valuenow="${done}"><i style="width:${(100 * done) / all}%"></i></div>
      <div class="bar" role="group" aria-label="Loại câu">${[[false, `Chưa khắc phục (${open})`], [true, `Đã khắc phục (${done})`]].map(([v, n]) => `<button class="switch" data-act="ls-loai" data-v="${v}" aria-pressed="${M.fixed === v}">${n}</button>`).join('')}</div>
      ${fold(M.level || M.lesson || M.skill || M.kind || M.sort !== 'moi', `${select('ls-cap', 'Cấp', LEVELS(), M.level)}${select('ls-bai', 'Bài', [['', 'Mọi bài'], ...PATH.filter(l => have.has(l.id) && (!M.level || l.level === M.level)).map(l => [l.id, `${short(l)}: ${l.title}`])], M.lesson)}${select('ls-kn', 'Kỹ năng', [['', 'Mọi kỹ năng'], ...Object.entries(SK)], M.skill)}${select('ls-dang', 'Loại lỗi', [['', 'Mọi loại lỗi'], ...Object.entries(TT.ERRORS)], M.kind)}${select('ls-xep', 'Sắp xếp', [['moi', 'Sai gần đây nhất'], ['nhieu', 'Sai nhiều nhất']], M.sort)}`)}
      ${ws.length ? `<div class="row"><a class="btn" href="#loi-sai/luyen">Luyện ${Math.min(ws.length, TT.REVIEW_SIZE)} câu này</a>${ws.length > TT.REVIEW_SIZE ? `<span class="hint">Mỗi lượt tối đa ${TT.REVIEW_SIZE} câu.</span>` : ''}</div>` : '<p>Không có câu nào khớp bộ lọc.</p>'}
      <ul class="wrongs">${cards(ws.slice(0, M.show))}</ul>${ws.length > M.show ? `<button class="btn quiet" data-act="ls-more">Xem thêm ${Math.min(20, ws.length - M.show)} câu</button>` : ''}` : `<div class="row"><a class="btn" href="#${(TT.current(st()) || TT.nextLesson(PATH, st()) || PATH[0]).id}">Vào học</a></div>`}</div>`;
  };
  const practice = mode => {
    const ws = listOf().slice(0, TT.REVIEW_SIZE), choose = ws.filter(w => !typed(w.q)), write = ws.filter(w => typed(w.q)), at = m => store.runs.load('loi-sai/' + m);
    main.innerHTML = head('Luyện lỗi sai', `Làm đúng ${TT.FIX} lần liền, tính cả các lần luyện khác, thì câu chuyển sang “đã khắc phục”.`, '<a href="#loi-sai">Về sổ lỗi sai</a>') + '<div class="band part" id="phan" tabindex="-1"><div id="quiz"></div></div>';
    const tail = more => `<div class="row">${more ? `<a class="btn" href="#loi-sai/chep">Luyện tiếp ${more} câu nghe chép và viết</a>` : ''}<a class="btn quiet" href="#loi-sai">Về sổ lỗi sai</a></div>`, el = $('#quiz'), log = { srs: 'sai', type: 'loi-sai' }; mark = today() + TT.hash(JSON.stringify([M.level, M.lesson, M.skill, M.kind, M.fixed])), fresh = M.fresh; M.fresh = false;
    // Lượt đã trả lời hết thì mở lượt mới. Chưa đổi bộ lọc (kể cả vừa tải lại trang) thì làm tiếp lượt đang dở của hôm nay; đổi rồi thì lấy câu theo bộ lọc mới.
    const keep = m => { const r = at(m); if (r && !TT.run.full(r) && (r.cv === mark || (!fresh && String(r.cv).startsWith(today())))) return r.cv; if (r) store.runs.drop('loi-sai/' + m); return ''; };
    const pick = mode === 'luyen' && keep('luyen'), type = pick || (mode === 'luyen' && choose.length) ? '' : keep('chep'), key = 'loi-sai/luyen';
    if (!ws.length && !pick && !type) { el.innerHTML = `<p>Không còn câu nào để luyện.</p>${tail(0)}`; return; }
    if (mode === 'luyen' && (pick || choose.length)) quiz.quiz(el, () => TT.shuffle(choose.map(w => openQ(w.q)).filter(Boolean)), { key, cv: pick || mark, daily: true, once: true, plain: true, log, end: t => `<p>Trả lời đúng ${t.right} trên ${t.total} câu.</p>${tail(listOf().slice(0, TT.REVIEW_SIZE).filter(w => typed(w.q)).length)}` });
    else dictation.start(el, { key: 'loi-sai/chep', cv: type || mark, make: () => TT.shuffle(write.map(w => openT(w.q)).filter(Boolean)), log, auto: true, once: true, end: () => tail(0) });
  };
  return {
    mistakes,
    change: el => { if (MNAMES[el.id]) { M[MNAMES[el.id]] = el.value; M.show = 20; M.fresh = true; if (el.id === 'ls-cap') M.lesson = ''; mistakes(); $('#' + el.id).focus(); } },
    act: {
      'ls-loai': b => { M.fixed = b.dataset.v === 'true'; M.show = 20; M.fresh = true; mistakes(); $(`[data-act=ls-loai][data-v="${M.fixed}"]`).focus({ preventScroll: true }); },
      'ls-more': () => { const n = M.show; M.show += 20; mistakes(); $(`.wrongs li:nth-child(${n + 1}) a`)?.focus(); },
    },
  };
});

/* Thi thử HSK. Giữ điểm và đồng hồ tách khỏi bài kiểm tra 30 câu cuối mỗi cấp. */
globalThis.TT.PAGES.push(({ TT, $, main, head, store, play, say, SPEAKER, lessonOf, levelOf, vnDay }) => {
  const M = TT.mock, esc = TT.esc, runs = store.runs;
  let level, parts, r, qs, clock, audioId = 0, warned = false;
  let sim = false, tested = false, ends, pause;
  const back = '<a href="#thi-thu">← Chọn cấp thi</a>';
  const label = () => levelOf(level).name + (sim ? ' · Mô phỏng' : '');
  const link = (id, mode) => {
    if (mode && !TT.papers?.[id]) return '';
    const old = M.summary(id, runs.load(M.key(id, mode)));
    const action = !old ? '' : old.score !== null ? ' · Kết quả' : ' · Tiếp tục';
    const name = (mode ? 'Mô phỏng' : 'Luyện tập') + action;
    return `<a class="btn${mode ? '' : ' quiet'}" href="#${M.link(id, mode)}" aria-label="${name} ${levelOf(id).name}">${name}</a>`;
  };
  const time = (deadline, now = Date.now()) => {
    const s = Math.max(0, Math.ceil((deadline - now) / 1000));
    return [Math.floor(s / 60), s % 60].map(n => String(n).padStart(2, '0')).join(':');
  };
  const summary = ps => `${ps.reduce((n, p) => n + p.count, 0)} câu · ${ps.reduce((n, p) => n + p.minutes + p.review, 0)} phút`;
  const halt = () => { audioId++; pause?.(); TT.audio.stop(); };
  const stopMock = () => { clearInterval(clock); halt(); tested = false; r = qs = level = null; };
  const save = () => {
    if (r.closed) {
      const score = M.grade(qs, r, parts).total;
      r.history = [{ day: TT.today(new Date(Math.min(Date.now(), r.deadline))), score }, ...r.history].slice(0, 5);
    }
    if (!runs.save(r) && !warned) {
      warned = true;
      say('Máy không lưu được lượt thi. Hãy giữ trang này mở đến khi xem điểm.');
    }
  };
  const focusTop = () => { scrollTo(0, 0); $('h1', main)?.focus({ preventScroll: true }); };
  const overview = () => {
    main.innerHTML = head('Thi thử HSK', 'Chọn cấp và chế độ. Đồng hồ chỉ chạy khi bạn bấm bắt đầu.') +
      `<div class="band mock"><div class="mk-grid">${M.levels.map(id => {
        const ps = M.plan(id);
        return `<article><h2>${levelOf(id).name}</h2><strong>${summary(ps)}</strong><p>${ps.map(p => p.name).join(' · ')}</p>
          ${link(id, false)}${link(id, true)}</article>`;
      }).join('')}</div>
      <div><p><b>Luyện tập</b> dùng bài đã học, có gợi ý tiếng Việt và cho nghe lại.</p>
      <p><b>Mô phỏng</b> có một đề cố định mỗi cấp, có tranh, tự phát hai lần và chỉ hiện lời giải khi nộp bài.</p></div>
      <p class="mk-note">Cả hai theo khung HSK 2.0. Đề tự biên soạn, điểm ước tính để tham khảo.</p></div>`;
  };
  const brief = outdated => {
    tested = false;
    const notes = sim ? `<li>Đề ${M.tag(level)} có câu hỏi riêng và dùng lại bản thu của giáo trình. Câu hỏi nghe hiểu hiện bằng chữ. ${level === 'hsk3' ? 'Chỉ bài điền chữ có gợi ý pinyin.' : 'Có pinyin kèm chữ Hán.'}</li>
        <li>Mỗi đoạn tự phát hai lượt rồi tự chuyển câu theo đồng hồ. Hãy giữ thẻ này mở ở phía trước. Có thể sửa đáp án khi soát phần Nghe.</li>
        <li>Bấm thử âm thanh và đợi phát xong trước khi bắt đầu. Nếu mất mạng, đồng hồ vẫn chạy.</li>` :
      '<li>Bấm loa để nghe từng câu hoặc đoạn hội thoại. Bạn được nghe lại trong thời gian làm phần Nghe.</li><li>Đề luyện dùng ngữ liệu trong bài học, có gợi ý tiếng Việt và dùng chữ thay tranh.</li>';
    main.innerHTML = head('Thi thử ' + label(), summary(parts) + ' · HSK 2.0', back) +
      `<div class="band mock">${outdated ? '<p role="status">Lượt cũ không còn khớp với đề hiện tại. Bạn có thể bắt đầu đề mới.</p>' : ''}
        <div class="mk-grid">${parts.map(p => `<article><h2>${p.name}</h2><b>${p.count} câu · ${p.minutes} phút</b>
          <p>${p.review ? `Thêm ${p.review} phút soát đáp án, không phát lại âm thanh.` : p.name === 'Viết' ? 'Xếp 5 câu và gõ 5 chữ Hán. Hãy bật bàn phím tiếng Trung.' : 'Đọc câu, điền từ và trả lời câu hỏi về đoạn văn.'}</p></article>`).join('')}</div>
        <h2>Trước khi thi</h2>
        <ul>${notes}
        <li>Mỗi kỹ năng tối đa 100 điểm. Mốc đạt tham khảo là ${parts.length * 60}/${parts.length * 100}.</li>
        <li>Hết giờ, phần đang làm tự nộp và khóa đáp án. Đồng hồ vẫn chạy khi bạn rời trang. Trở lại trên cùng trình duyệt để làm tiếp.</li></ul>
        <div class="row"><button class="btn quiet" data-act="mock-test">${SPEAKER}Thử âm thanh</button>
        <button class="btn" data-act="mock-start"${sim ? ' disabled' : ''}>Bắt đầu thi</button></div>
        <p role="status" id="mk-test-status"></p><div>Đổi sang ${link(level, !sim)}</div></div>`;
  };
  const testSound = async b => {
    if (!sim) return play({ sentence: '你 好！' }, b).catch(() => {});
    const start = $('[data-act=mock-start]'), note = $('#mk-test-status'), id = ++audioId;
    tested = false; b.disabled = start.disabled = true;
    note.textContent = 'Đang phát thử…';
    const ok = await TT.audio.play({ sentence: '你 好！', recordingOnly: true }).catch(() => false);
    if (id !== audioId) return;
    b.disabled = false; tested = !!ok; start.disabled = !tested;
    note.textContent = tested ? 'Nếu đã nghe rõ, bạn có thể bắt đầu.' : 'Chưa phát được. Kiểm tra mạng và loa rồi thử lại.';
    if (tested) start.focus();
  };
  const format = value => {
    if (value.startsWith('@')) return TT.picture(value);
    if (value === '✓' || value === '✗') return `<span aria-label="${value === '✓' ? 'Đúng' : 'Sai'}">${value}</span>`;
    const py = level !== 'hsk3' && TT.paperPinyin[value];
    return `<span class="mk-line"><span lang="zh-Hans">${esc(value)}</span>${py ? `<small lang="zh-Latn">${esc(py)}</small>` : ''}</span>`;
  };
  const stem = q => `${q.picture ? TT.picture(q.picture) : ''}${q.prompt ? format(q.prompt) : ''}${q.gap ? format(q.gap) : ''}`;
  const lines = (q, explain = false) => q.lines.map(([zh, py, vi], i) =>
    `<div class="mk-line${explain && i === q.evidence ? ' mk-proof' : ''}"><span lang="zh-Hans">${esc(zh.replaceAll(' ', ''))}</span>
      ${explain || level !== 'hsk3' ? `<small lang="zh-Latn">${esc(py)}</small>` : ''}${explain ? esc(vi) : ''}</div>`).join('');
  const player = i => `<button class="btn quiet" data-act="mock-hear" data-i="${i}">${SPEAKER}${qs[i].lines.length > 1 ? 'Nghe hội thoại' : 'Nghe'}</button>`;
  const hear = async btn => {
    if (!r.closed && (!ready() || r.review)) return;
    const id = ++audioId, q = qs[+btn.dataset.i];
    for (const [zh] of q.lines) {
      const ok = await play(q.kind === 'sound' ? { word: zh } : { sentence: zh }, btn, true).catch(() => false);
      if (id !== audioId) return;
      if (!ok) { say('Chưa nghe được. Hãy kiểm tra âm thanh và mạng rồi bấm nghe lại.'); return; }
      if (!r.closed && (!ready() || r.review)) return;
    }
  };
  // Chỉ ghi sau khi phát hết một câu. Khi bị ngắt, phát lại đúng câu đang dở.
  const wait = ms => new Promise(resolve => {
    const timer = setTimeout(() => pause(), ms);
    pause = () => { clearTimeout(timer); pause = null; resolve(); };
  });
  const listen = async () => {
    if (!M.listening(r) || document.hidden || !ready()) return;
    const id = ++audioId, q = qs[r.i], n = q.lines.length, repeats = TT.papers[level].repeats;
    const note = $('#mk-playing'), retry = $('[data-act=mock-retry]');
    retry.hidden = true;
    const current = () => id === audioId && !document.hidden && ready();
    const stream = async lock => {
      if (!current()) return;
      if (!lock) {
        note.textContent = 'Âm thanh đang phát ở thẻ khác.';
        retry.hidden = false; return;
      }
      while (r.clip < n * repeats) {
        const part = r.clip % n;
        note.textContent = `Đang nghe lượt ${1 + Math.floor(r.clip / n)}/${repeats}`;
        const ok = await TT.audio.play({ sentence: q.lines[part][0], recordingOnly: true }).catch(() => false);
        if (!current()) return;
        if (!ok) {
          note.textContent = 'Âm thanh bị ngắt. Kiểm tra mạng và bấm nghe tiếp trước khi chuyển câu.';
          retry.hidden = false; return;
        }
        r.clip++; save();
        if (r.clip < n * repeats && r.clip % n === 0) {
          note.textContent = 'Chuẩn bị nghe lần nữa…';
          await wait(2000);
          if (!current()) return;
        }
      }
      note.textContent = 'Đã nghe đủ hai lượt. Chọn đáp án và đợi chuyển câu.';
    };
    // Tự nhả khóa lúc chuyển câu, ẩn thẻ hoặc đổi màn hình.
    if (navigator.locks) await navigator.locks.request(r.key, { ifAvailable: true }, stream);
    else await stream(true);
  };
  document.addEventListener('visibilitychange', () => {
    if (!M.listening(r)) return;
    if (document.hidden) halt();
    else listen();
  });
  const tiles = (q, a) => {
    const tile = (i, remove) => `<button data-act="mock-tile" data-i="${i}" aria-label="${remove ? 'Gỡ' : 'Thêm'} ${esc(q.tiles[i])}"><span lang="zh-Hans">${esc(q.tiles[i])}</span></button>`;
    return `<p>Chọn từ theo thứ tự. Bấm lại từ đã xếp để gỡ.</p>
      <div class="mk-tiles mk-tray">${a.map(i => tile(i, true)).join('') || 'Câu của bạn'}</div>
      <div class="mk-tiles">${q.tiles.map((_, i) => a.includes(i) ? '' : tile(i, false)).join('')}</div>`;
  };
  const response = (q, a) => {
    if (q.tiles) return tiles(q, a || []);
    if (q.hint) return `<label>Viết một chữ Hán đọc là <b lang="zh-Latn">${esc(q.hint)}</b>
      <input id="mk-char" autocomplete="off" lang="zh-Hans" value="${esc(a || '')}" aria-describedby="mk-warn"></label><p id="mk-warn" role="status"></p>`;
    const art = q.opts[0].startsWith('@');
    return `<div class="mk-choices${art ? ' mk-images' : sim && q.opts.length === 2 ? ' mk-binary' : ''}">${q.opts.map((o, i) => `<button data-act="mock-pick" data-i="${i}" aria-pressed="${a === i}"><b>${'ABCDEF'[i]}</b>
      ${sim ? format(o) : `<span${['cloze', 'sound'].includes(q.kind) ? ' lang="zh-Hans"' : ''}>${esc(o)}</span>`}</button>`).join('')}</div>`;
  };
  const indices = () => {
    const p = parts[r.section];
    return Array.from({ length: p.count }, (_, i) => p.start + i);
  };
  const answered = i => M.filled(qs[i], r.ans[i]);
  const updateMap = () => {
    const ids = indices(), count = ids.filter(answered).length;
    $('#mk-count').textContent = `Đã làm ${count}/${ids.length}`;
    $('#mk-map').innerHTML = ids.map(i => {
      const done = answered(i), flag = r.flags[i];
      return `<button data-act="mock-jump"${M.listening(r) ? ' disabled' : ''} data-i="${i}" class="${done ? 'mk-done' : ''}"${i === r.i ? ' aria-current="step"' : ''}
        aria-label="Câu ${i + 1}, ${done ? 'đã làm' : 'chưa làm'}${flag ? ', đã đánh dấu' : ''}">${i + 1}${flag ? '<sup>★</sup>' : ''}</button>`;
    }).join('');
  };
  const updateTime = () => {
    const el = $('#mk-clock');
    el.textContent = time(r.deadline);
    if (M.listening(r)) $('#mk-next-in').textContent = time(r.deadline + ends[r.i]);
    el.classList.toggle('mk-last', r.deadline - Date.now() <= 60000);
  };
  const task = (q, i) => {
    const review = '<p>Chỉ soát đáp án, không nghe lại.</p>';
    if (sim) return (r.review ? review : r.section ? '' :
      `<div class="mk-player"><p id="mk-playing" role="status">Chuẩn bị phát…</p>
      <button class="btn quiet" data-act="mock-retry" hidden>Nghe tiếp</button>
      <p>${i + 1 === parts[0].count ? 'Chuyển sang soát đáp án' : 'Câu tiếp theo'} sau <b id="mk-next-in"></b></p></div>`) + stem(q);
    const body = r.review ? review : r.section === 0 ? player(i) : q.gap ? `<p lang="zh-Hans">${esc(q.gap)}</p>` : q.tiles ? '' : lines(q);
    return body + `<h2>${esc(q.prompt)}</h2>`;
  };
  const draw = () => {
    halt();
    if (r.closed) { clearInterval(clock); result(); focusTop(); return; }
    const p = parts[r.section], i = r.i, q = qs[i], last = i === p.start + p.count - 1;
    const submit = parts[r.section + 1] ? 'Nộp phần ' + p.name : 'Nộp bài';
    main.innerHTML = `<div class="band mock mk-run">
      <div class="mk-strip"><h1 tabindex="-1">${label()} · ${r.review ? 'Soát phần Nghe' : p.name}</h1>
        <b id="mk-clock" role="timer" aria-label="Thời gian còn lại"></b></div>
      <div class="mk-columns"><section class="mk-question">
        <div class="row"><b>Câu ${i + 1} · ${M.names[q.kind]}</b>
        <button class="switch" data-act="mock-flag" aria-pressed="${r.flags[i]}">${r.flags[i] ? '★ Bỏ dấu' : '☆ Đánh dấu'}</button></div>
        ${task(q, i)}<div id="mk-response">${response(q, r.ans[i])}</div>
        <div class="row mk-move"${M.listening(r) ? ' hidden' : ''}><button class="btn quiet" data-act="mock-prev"${i === p.start ? ' disabled' : ''}>Câu trước</button>
        ${last ? `<button class="btn" data-act="mock-submit">${submit}</button>` : '<button class="btn" data-act="mock-next">Câu sau</button>'}</div></section>
      <aside><h2 id="mk-count"></h2><div id="mk-map"></div>
        <p class="mk-note">Ô tô màu là câu đã làm. ★ là câu cần xem lại.</p>
        <button class="btn quiet" data-act="mock-submit">${submit}</button></aside></div>
      <dialog id="mk-confirm" aria-labelledby="mk-title"><h2 id="mk-title">${submit}?</h2><p id="mk-left"></p>
        <p>Đáp án phần này sẽ khóa.${parts[r.section + 1] ? ` Phần ${parts[r.section + 1].name} bắt đầu ngay.` : ''}</p>
        <div class="row"><button class="btn quiet" data-act="mock-cancel" autofocus>Xem lại</button><button class="btn" data-act="mock-send">Xác nhận nộp</button></div></dialog></div>`;
    updateMap(); updateTime(); focusTop();
    if (M.listening(r)) listen();
  };
  const answerText = (q, a) => {
    if (q.tiles) return a?.map(i => q.tiles[i]).join('') || 'Chưa xếp';
    return q.opts ? q.opts[a] : a;
  };
  const detail = (q, i) => {
    const a = r.ans[i], ok = M.correct(q, a), lesson = lessonOf(q.lesson);
    const mine = answerText(q, a) || 'Bỏ trống', correct = q.tiles ? q.lines[0][0].replaceAll(' ', '') : answerText(q, q.answer);
    return `<details class="mk-detail"><summary>Câu ${i + 1} · ${M.names[q.kind]} · ${ok ? 'Đúng' : answered(i) ? 'Sai' : 'Chưa hoàn thành'}</summary>
      ${sim ? stem(q) : `<p>${esc(q.prompt)}</p>${q.gap ? `<p lang="zh-Hans">${esc(q.gap)}</p>` : ''}`}
      <p>Bạn trả lời <b>${mine.startsWith('@') ? format(mine) : esc(mine)}</b></p>
      <p>${q.tiles ? 'Câu mẫu' : 'Đáp án'} <b>${correct.startsWith('@') ? format(correct) : esc(correct)}</b></p>
      ${sim ? `<p class="mk-proof">${esc(q.why)}</p>` : ''}
      ${i < parts[0].count ? player(i) : ''}${!sim || i < parts[0].count ? lines(q, true) : ''}
      <a href="#${lesson.id}">Ôn bài ${lesson.no} · ${esc(lesson.title)}</a></details>`;
  };
  const result = () => {
    const g = M.grade(qs, r, parts), mistakes = [], right = [];
    qs.forEach((q, i) => (M.correct(q, r.ans[i]) ? right : mistakes).push(detail(q, i)));
    main.innerHTML = head(`${label()} · ${g.total}/${g.max} điểm`, `${g.passed ? 'Đạt' : 'Chưa đạt'} mốc tham khảo ${g.pass} điểm · Đúng ${right.length}/${qs.length} câu`, back) +
      `<div class="band mock"><div class="mk-grid">${g.skills.map(s => `<article><h2>${s.name} · ${s.score}/100</h2>
        <p>Đúng ${s.right}/${s.count} · Chưa xong ${s.blank}</p>
        ${s.groups.map(x => `<div class="mk-stat"><span>${x.name}</span><b>${x.right}/${x.count}</b></div>`).join('')}</article>`).join('')}</div>
        <p class="mk-note">Điểm ước tính của mỗi kỹ năng bằng tỷ lệ trả lời đúng nhân 100, làm tròn đến số nguyên. Câu chưa hoàn thành tính 0 điểm.</p>
        <details><summary>Điểm các lượt gần nhất · ${sim ? M.tag(level) : 'Luyện tập'}</summary>${r.history.map(h => `<p>${vnDay(h.day)} · ${h.score}/${g.max} điểm</p>`).join('')}</details>
        <h2>${g.weak.length ? 'Nên luyện thêm' : 'Bạn đã làm đúng tất cả các câu'}</h2>
        ${g.weak.slice(0, 3).map(x => `<p>${x.name} · đúng ${x.right}/${x.count} câu</p>`).join('')}
        <div class="row"><button class="btn" data-act="mock-again">${sim ? 'Làm lại cùng đề' : 'Chuẩn bị đề mới'}</button><a class="btn quiet" href="#thi-thu">Đổi cấp</a></div>
        ${mistakes.length ? `<h2>Câu sai hoặc chưa xong (${mistakes.length})</h2>${mistakes.join('')}` : ''}
        ${right.length ? `<details><summary>Xem ${right.length} câu đúng</summary>${right.join('')}</details>` : ''}</div>`;
  };
  // Kiểm tra cả trước mỗi thao tác để một lần bấm sau hạn không lọt sang phần tiếp theo.
  const ready = () => {
    if (!r || r.closed) return false;
    if (runs.ahead(r)) { mock(level, sim); say('Đã cập nhật bài thi từ thẻ khác.'); return false; }
    const now = Date.now();
    if (!M.expire(r, parts, now) && !M.sync(r, ends, now)) return true;
    save(); draw(); return false;
  };
  const enter = session => {
    ({ run: r, questions: qs } = session);
    const now = Date.now();
    if (M.expire(r, parts, now) || M.sync(r, ends, now)) save();
    draw();
    if (!r.closed) clock = setInterval(() => { if (ready()) updateTime(); }, 1000);
  };
  const mock = (id, mode = false) => {
    stopMock();
    if (!id) return overview();
    level = id; sim = mode; parts = M.plan(id); ends = sim && M.timeline(id);
    const old = runs.load(M.key(id, sim)), session = M.restore(id, old, sim);
    if (session) enter(session); else brief(!!old);
  };
  const move = i => { if (ready() && !M.listening(r) && indices().includes(i)) { r.i = i; save(); draw(); } };
  const input = el => {
    if (el.id !== 'mk-char' || !ready()) return;
    const text = el.value.trim(), valid = /^[\u4e00-\u9fff]?$/.test(text);
    $('#mk-warn').textContent = valid ? '' : 'Hãy nhập đúng một chữ Hán. Câu này chưa được tính.';
    r.ans[r.i] = valid && text ? text : null;
    save(); updateMap();
  };
  return { mock, stopMock, input, act: {
    'mock-test': testSound, 'mock-retry': listen,
    'mock-start': () => {
      if (sim && !tested) return;
      const old = M.restore(level, runs.load(M.key(level, sim)), sim)?.run;
      if (old && !old.closed) return mock(level, sim);
      const session = M.start(level, Date.now(), undefined, sim);
      if (old) session.run.history = old.history;
      runs.save(session.run) || say('Máy không lưu được lượt thi. Hãy giữ trang này mở đến khi xem điểm.');
      enter(session);
    },
    'mock-again': () => { halt(); brief(false); focusTop(); },
    'mock-hear': hear,
    'mock-prev': () => move(r.i - 1), 'mock-next': () => move(r.i + 1), 'mock-jump': b => move(+b.dataset.i),
    'mock-pick': b => {
      if (!ready()) return;
      r.ans[r.i] = +b.dataset.i; save(); updateMap();
      for (const btn of main.querySelectorAll('[data-act=mock-pick]')) btn.setAttribute('aria-pressed', btn === b);
    },
    'mock-flag': b => {
      if (!ready()) return;
      const flag = r.flags[r.i] = !r.flags[r.i];
      b.setAttribute('aria-pressed', flag); b.textContent = flag ? '★ Bỏ dấu' : '☆ Đánh dấu'; save(); updateMap();
    },
    'mock-tile': b => {
      if (!ready()) return;
      const a = r.ans[r.i] ||= [], i = +b.dataset.i;
      if (a.includes(i)) a.splice(a.indexOf(i), 1); else a.push(i);
      save(); updateMap(); $('#mk-response').innerHTML = tiles(qs[r.i], a);
      $('#mk-response button[data-i="' + i + '"]').focus();
    },
    'mock-submit': () => {
      if (!ready()) return;
      if (!M.listening(r)) halt();
      const ids = indices();
      $('#mk-left').textContent = `Còn ${ids.filter(i => !answered(i)).length} câu chưa xong và ${ids.filter(i => r.flags[i]).length} câu đánh dấu.`;
      $('#mk-confirm').showModal();
    },
    'mock-cancel': () => $('#mk-confirm').close(),
    'mock-send': () => {
      if (!ready()) return;
      M.submit(r, parts, Date.now()); save(); draw();
    },
  } };
});

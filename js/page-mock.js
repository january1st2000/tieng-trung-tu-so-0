/* Thi thử HSK. Giữ điểm và đồng hồ tách khỏi bài kiểm tra 30 câu cuối mỗi cấp. */
globalThis.TT.PAGES.push(({ TT, $, main, head, store, play, say, SPEAKER, lessonOf, levelOf, vnDay }) => {
  const M = TT.mock, esc = TT.esc, runs = store.runs;
  let level, parts, r, qs, clock, audioId = 0, warned = false;
  const back = '<a href="#thi-thu">← Chọn cấp thi</a>';
  const label = () => levelOf(level).name;
  const time = (deadline, now = Date.now()) => {
    const s = Math.max(0, Math.ceil((deadline - now) / 1000));
    return [Math.floor(s / 60), s % 60].map(n => String(n).padStart(2, '0')).join(':');
  };
  const summary = ps => `${ps.reduce((n, p) => n + p.count, 0)} câu · ${ps.reduce((n, p) => n + p.minutes + p.review, 0)} phút`;
  const scores = id => store.allScores()[id] || [];
  const short = (hs, n = 5) => hs.slice(0, n).map(({ day, score, id }) => ({ day, score, id })); // bản trước của trang đọc ngày và điểm ở đây; id để không đếm một lượt hai lần
  const STUCK = 'Máy hết chỗ lưu nên chưa chép được điểm các lượt thi trước. Lượt thi cũ và điểm vẫn còn nguyên. Hãy vào Cài đặt tải bản sao lưu về, giải phóng chỗ của trình duyệt rồi thử lại.';
  const past = () => (scores(level).length ? `<details${qs ? '' : ' open'}><summary>Điểm các lượt gần nhất</summary>${scores(level).slice(0, 10).map(h => `<p>${vnDay(h.day)} · ${h.score}/${h.max} điểm</p>`).join('')}</details>` : '');
  const halt = () => { audioId++; TT.audio.stop(); };
  const stopMock = () => { clearInterval(clock); audioId++; r = qs = level = null; };
  const save = () => {
    if (r.closed) {
      const h = M.record(r, qs, parts);
      // Ngăn điểm không ghi được thì lịch sử trong phiên thi là chỗ giữ điểm duy nhất, không được cắt bớt.
      const kept = store.addScore(level, h);
      r.history = short([h, ...scores(level).filter(x => x.id !== r.id)], kept ? 5 : 200);
    }
    // Hết chỗ thì ghi gọn, không kèm bộ câu hỏi, miễn là bộ câu hỏi sinh lại được đúng như cũ và bản trên máy chưa có nó.
    if (!runs.save(r, false, [], runs.disk(r.key)?.qs || !M.regrows(level, r) ? [] : ['qs']) && !warned) {
      warned = true;
      say('Máy hết chỗ nên chưa lưu được đáp án vừa chọn. Đừng đóng trang này. Bản sao lưu trong Cài đặt vẫn có đủ đáp án.');
    }
  };
  const shelve = raw => { const key = raw.key + '/cu', ok = runs.save({ ...raw, key }, true); if (!ok) runs.forget(key); return ok; }; // cất nguyên bản lượt không mở lại được
  const focusTop = () => { scrollTo(0, 0); $('h1', main)?.focus({ preventScroll: true }); };
  const overview = () => {
    main.innerHTML = head('Thi thử HSK', 'Chọn cấp để xem cách thi. Đồng hồ chỉ chạy khi bạn bấm bắt đầu.') +
      `<div class="band mock"><div class="mk-grid">${['hsk1', 'hsk2', 'hsk3'].map(id => {
        const ps = M.plan(id), old = M.summary(id, runs.load(M.key(id)));
        const action = !old ? 'Xem cách thi' : old.score !== null ? 'Xem kết quả' : 'Tiếp tục thi';
        return `<article><h2>${levelOf(id).name}</h2><strong>${summary(ps)}</strong><p>${ps.map(p => p.name).join(' · ')}</p>
          <a class="btn" href="#thi-thu/${id}" aria-label="${action} ${levelOf(id).name}">${action}</a></article>`;
      }).join('')}</div><p class="mk-note">Đề luyện theo khung HSK 2.0, dùng nội dung của giáo trình và gợi ý tiếng Việt. Một số dạng dùng chữ thay tranh. Điểm chỉ để tham khảo.</p></div>`;
  };
  const brief = outdated => {
    main.innerHTML = head('Thi thử ' + label(), summary(parts) + ' · HSK 2.0', back) +
      `<div class="band mock">${outdated ? `<p role="status">Bài học đã đổi nên không mở lại được từng câu của lượt gần nhất.${scores(level).length ? ' Điểm các lượt đã xong vẫn còn ở dưới.' : ''} Bạn có thể bắt đầu đề mới.</p>` : ''}${store.stuck ? `<p role="status">${STUCK}</p>` : ''}
        <div class="mk-grid">${parts.map(p => `<article><h2>${p.name}</h2><b>${p.count} câu · ${p.minutes} phút</b>
          <p>${p.review ? `Thêm ${p.review} phút soát đáp án, không phát lại âm thanh.` : p.name === 'Viết' ? 'Xếp 5 câu và gõ 5 chữ Hán. Hãy bật bàn phím tiếng Trung.' : 'Đọc câu, điền từ và trả lời câu hỏi về đoạn văn.'}</p></article>`).join('')}</div>
        <h2>Trước khi thi</h2>
        <ul><li>Bấm loa để nghe từng câu hoặc đoạn hội thoại. Bạn được nghe lại trong thời gian làm phần Nghe.</li>
        <li>Đề luyện dùng ngữ liệu trong bài học, có gợi ý tiếng Việt và dùng chữ thay tranh. Mỗi kỹ năng tối đa 100 điểm. Mốc đạt tham khảo là ${parts.length * 60}/${parts.length * 100}.</li>
        <li>Hết giờ, phần đang làm tự nộp và khóa đáp án. Đồng hồ vẫn chạy khi bạn rời trang. Trở lại trên cùng trình duyệt để làm tiếp.</li></ul>
        <div class="row"><button class="btn quiet" data-act="mock-test">${SPEAKER}Thử âm thanh</button>
        <button class="btn" data-act="mock-start">Bắt đầu thi</button></div>${past()}</div>`;
  };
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
    return `<div class="mk-choices">${q.opts.map((o, i) => `<button data-act="mock-pick" data-i="${i}" aria-pressed="${a === i}"><b>${'ABCD'[i]}</b>
      <span${['cloze', 'sound'].includes(q.kind) ? ' lang="zh-Hans"' : ''}>${esc(o)}</span></button>`).join('')}</div>`;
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
      return `<button data-act="mock-jump" data-i="${i}" class="${done ? 'mk-done' : ''}"${i === r.i ? ' aria-current="step"' : ''}
        aria-label="Câu ${i + 1}, ${done ? 'đã làm' : 'chưa làm'}${flag ? ', đã đánh dấu' : ''}">${i + 1}${flag ? '<sup>★</sup>' : ''}</button>`;
    }).join('');
  };
  const updateTime = () => {
    const el = $('#mk-clock');
    el.textContent = time(r.deadline);
    el.classList.toggle('mk-last', r.deadline - Date.now() <= 60000);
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
        ${r.review ? '<p>Chỉ soát đáp án, không nghe lại.</p>' : r.section === 0 ? player(i) : q.gap ? `<p lang="zh-Hans">${esc(q.gap)}</p>` : q.tiles ? '' : lines(q)}
        <h2>${esc(q.prompt)}</h2><div id="mk-response">${response(q, r.ans[i])}</div>
        <div class="row mk-move"><button class="btn quiet" data-act="mock-prev"${i === p.start ? ' disabled' : ''}>Câu trước</button>
        ${last ? `<button class="btn" data-act="mock-submit">${submit}</button>` : '<button class="btn" data-act="mock-next">Câu sau</button>'}</div></section>
      <aside><h2 id="mk-count"></h2><div id="mk-map"></div>
        <p class="mk-note">Ô tô màu là câu đã làm. ★ là câu cần xem lại.</p>
        <button class="btn quiet" data-act="mock-submit">${submit}</button></aside></div>
      <dialog id="mk-confirm" aria-labelledby="mk-title"><h2 id="mk-title">${submit}?</h2><p id="mk-left"></p>
        <p>Đáp án phần này sẽ khóa.${parts[r.section + 1] ? ` Phần ${parts[r.section + 1].name} bắt đầu ngay.` : ''}</p>
        <div class="row"><button class="btn quiet" data-act="mock-cancel" autofocus>Xem lại</button><button class="btn" data-act="mock-send">Xác nhận nộp</button></div></dialog></div>`;
    updateMap(); updateTime(); focusTop();
  };
  const answerText = (q, a) => {
    if (q.tiles) return a?.map(i => q.tiles[i]).join('') || 'Chưa xếp';
    return q.opts ? q.opts[a] : a;
  };
  const detail = (q, i) => {
    // Từ có thể đã chuyển sang bài khác sau lượt thi, nên ưu tiên bài hiện đang dạy câu này.
    const a = r.ans[i], ok = M.correct(q, a), lesson = TT.LESSONS.find(l => l.words.some(w => w.ex[0] === q.lines[0][0])) || lessonOf(q.lesson);
    const mine = answerText(q, a) || 'Bỏ trống', correct = q.tiles ? q.lines[0][0].replaceAll(' ', '') : answerText(q, q.answer);
    return `<details class="mk-detail"><summary>Câu ${i + 1} · ${M.names[q.kind]} · ${ok ? 'Đúng' : answered(i) ? 'Sai' : 'Chưa hoàn thành'}</summary>
      <p>${esc(q.prompt)}</p>${q.gap ? `<p lang="zh-Hans">${esc(q.gap)}</p>` : ''}
      <p>Bạn trả lời <b>${esc(mine)}</b></p><p>${q.tiles ? 'Câu mẫu' : 'Đáp án'} <b>${esc(correct)}</b></p>
      ${i < parts[0].count ? player(i) : ''}${lines(q, true)}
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
        ${past()}
        <h2>${g.weak.length ? 'Nên luyện thêm' : 'Bạn đã làm đúng tất cả các câu'}</h2>
        ${g.weak.slice(0, 3).map(x => `<p>${x.name} · đúng ${x.right}/${x.count} câu</p>`).join('')}
        <div class="row"><button class="btn" data-act="mock-again">Chuẩn bị đề mới</button><a class="btn quiet" href="#thi-thu">Đổi cấp</a></div>
        ${mistakes.length ? `<h2>Câu sai hoặc chưa xong (${mistakes.length})</h2>${mistakes.join('')}` : ''}
        ${right.length ? `<details><summary>Xem ${right.length} câu đúng</summary>${right.join('')}</details>` : ''}</div>`;
  };
  // Kiểm tra cả trước mỗi thao tác để một lần bấm sau hạn không lọt sang phần tiếp theo.
  const ready = () => {
    if (!r || r.closed) return false;
    if (runs.ahead(r)) { mock(level); say('Đã cập nhật bài thi từ thẻ khác.'); return false; }
    if (!M.expire(r, parts, Date.now())) return true;
    save(); draw(); return false;
  };
  const enter = session => {
    ({ run: r, questions: qs } = session);
    if (M.expire(r, parts, Date.now())) save();
    draw();
    if (!r.closed) clock = setInterval(() => { if (ready()) updateTime(); }, 1000);
  };
  const mock = id => {
    stopMock();
    if (!id) return overview();
    level = id; parts = M.plan(id); store.reload(); store.keepScores();
    const old = runs.load(M.key(id)), session = M.restore(id, old);
    if (session) enter(session); else brief(!!old);
  };
  const move = i => { if (ready() && indices().includes(i)) { r.i = i; save(); draw(); } };
  const input = el => {
    if (el.id !== 'mk-char' || !ready()) return;
    const text = el.value.trim(), valid = /^[\u4e00-\u9fff]?$/.test(text);
    $('#mk-warn').textContent = valid ? '' : 'Hãy nhập đúng một chữ Hán. Câu này chưa được tính.';
    r.ans[r.i] = valid && text ? text : null;
    save(); updateMap();
  };
  return { mock, stopMock, input, act: {
    'mock-test': b => play({ sentence: '你 好！' }, b).catch(() => {}),
    'mock-start': () => {
      const raw = runs.load(M.key(level)), old = M.restore(level, raw)?.run;
      if (old && !old.closed) return mock(level);
      // Đề mới ghi đè lên phiên cũ, nên phải chắc điểm cũ đã nằm ở ngăn riêng. Đề không mở lại được thì cất nguyên bản sang chỗ khác trước.
      if (!store.keepScores() || (raw && !old && !shelve(raw))) { brief(!!raw && !old); return say(STUCK); }
      const session = M.start(level);
      session.run.history = short(scores(level));
      enter(session); save();
    },
    'mock-again': () => { halt(); qs = null; brief(false); focusTop(); },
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
      halt();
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

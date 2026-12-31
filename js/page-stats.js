/* Màn Thống kê. Số liệu lấy từ learn.js, ở đây chỉ vẽ. */
globalThis.TT.PAGES.push(ui => {
  const { TT, $, main, PATH, today, st, num, short, dm, vnDay, time, head, tally } = ui;
  /* ---------- Biểu đồ ---------- */
  // Một biểu đồ chỉ có một dãy số nên dùng một màu. Dòng chữ dưới tên đổi theo cột đang trỏ tới, bàn phím dùng mũi tên trái phải.
  const chart = (id, title, rest, marks, body, ends) => `<figure class="chart" id="${id}"><figcaption><b>${title}</b><span class="read-out" data-rest="${rest}" aria-live="polite">${rest}</span></figcaption><div class="plot" tabindex="0" role="group" aria-label="${title}. ${rest}. Dùng mũi tên trái phải để xem từng ngày.">${body}${marks}</div>${ends ? `<div class="ends" aria-hidden="true">${ends.map(x => `<span>${x}</span>`).join('')}</div>` : ''}</figure>`;
  const nice = v => { const steps = [10, 20, 30, 40, 60, 80, 100, 120, 160, 200, 240, 300, 400, 500, 600, 800]; return steps.find(x => x >= v) || Math.ceil(v / 60) * 60; };
  const axis = (max, unit) => `<span class="ax">${num(max)}${unit}</span><span class="ax half">${num(max / 2)}${unit}</span>`;
  const columns = ds => { const max = nice(Math.max(...ds.map(d => d.min))); return `${axis(max, '')}<div class="cols">${ds.map(d => `<i class="hit" data-t="${vnDay(d.day)}: ${d.on ? `${d.min} phút` : 'không học'}"><b style="height:${d.min ? Math.max(2, (100 * d.min) / max) : 0}%"></b></i>`).join('')}</div>`; };
  const lines = (ps, max, unit, text) => {
    const n = ps.length, x = i => ((i + 0.5) * 100) / n, y = v => 100 - (100 * v) / max; let d = '', on = false;
    ps.forEach((p, i) => { if (p.v === null) return; d += `${on ? 'L' : 'M'}${x(i).toFixed(2)} ${y(p.v).toFixed(2)}`; on = true; });
    const last = ps.findLastIndex(p => p.v !== null);
    return `${axis(max, unit)}<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${d}" vector-effect="non-scaling-stroke"/></svg><div class="cols dots-on">${ps.map((p, i) => `<i class="hit${i === last ? ' end' : ''}" data-t="${text(p)}">${p.v === null ? '' : `<em style="top:${y(p.v)}%"></em>`}</i>`).join('')}</div>`;
  };
  const bars = (rows, label) => { const top = Math.max(1, ...rows.map(r => r.max ?? r.n)); return `<dl class="hbars" aria-label="${label}">${rows.map(r => `<div><dt>${r.name}</dt><dd><span class="track"><i style="width:${(100 * r.n) / (r.max || top)}%"></i></span><b>${r.text ?? num(r.n)}</b></dd></div>`).join('')}</dl>`; };
  const heat = day => {
    const back = (new Date(`${day}T12:00`).getDay() + 6) % 7, weeks = 18, from = TT.addDays(day, -back - 7 * (weeks - 1)), cells = TT.daily(st(), Array.from({ length: 7 * (weeks - 1) + back + 1 }, (_, i) => TT.addDays(from, i)));
    const step = d => (!d.on ? 0 : d.min < 10 ? 1 : d.min < 20 ? 2 : d.min < 40 ? 3 : 4), n = cells.filter(d => d.on).length;
    return `<figure class="chart" id="bd-lich"><figcaption><b>Lịch học 18 tuần</b><span class="read-out" data-rest="Học ${n} ngày trong 18 tuần gần đây" aria-live="polite">Học ${n} ngày trong 18 tuần gần đây</span></figcaption><div class="heat" tabindex="0" role="group" aria-label="Lịch học 18 tuần, học ${n} ngày. Dùng mũi tên trái phải để xem từng ngày.">${cells.map(d => `<i class="hit h${step(d)}" data-t="${vnDay(d.day)}: ${d.on ? `${d.min} phút, ${d.n} câu` : 'không học'}"></i>`).join('')}</div><p class="key">Ít <i class="h1"></i><i class="h2"></i><i class="h3"></i><i class="h4"></i> Nhiều (từ 40 phút)</p></figure>`;
  };

  /* ---------- Thống kê ---------- */
  const exams = () => {
    if (!TT.mock) return '';
    const rows = ['hsk1', 'hsk2', 'hsk3'].map(id => {
      const key = TT.mock.key(id), exam = TT.mock.summary(id, ui.store.runs.load(key));
      const last = ui.store.allScores()[id]?.[0]; // đề không mở lại được thì vẫn còn điểm
      if (!exam) return last ? `<li><span>${ui.levelOf(id).name} · ${last.score}/${last.max} điểm</span><a href="#${key}">Xem điểm</a></li>` : '';
      const active = exam.score === null;
      return `<li><span>${ui.levelOf(id).name} · ${active ? `Đã làm ${exam.done}/${exam.total} câu` : `${exam.score}/${exam.max} điểm`}</span><a href="#${key}">${active ? 'Tiếp tục thi' : 'Xem kết quả'}</a></li>`;
    }).join('');
    return rows ? `<section id="diem-thi-thu"><h2>Thi thử HSK</h2><ul class="tips">${rows}</ul><p class="hint">Điểm ước tính của lượt gần nhất. Câu thi thử được chấm riêng với bài luyện hằng ngày.</p></section>` : '';
  };
  let span = 7;
  // Năm nhóm tách riêng, vì phiên vừa học, bài đang dở, bài kế tiếp, bài cần ôn và bài chưa đạt có thể là năm bài khác nhau.
  const standing = (day, pg) => {
    const open = ui.sessions(), run = TT.openLessons(st(), open, day), next = TT.nextLesson(PATH, st()), of = k => PATH.filter(l => pg.status[l.id] === k);
    const links = (ls, none) => (ls.length ? ls.slice(0, 6).map(l => `<a href="#${l.id}">${short(l)}: ${l.title}</a>`).join('') + (ls.length > 6 ? `<span>và ${ls.length - 6} bài khác</span>` : '') : `<span>${none}</span>`);
    const rows = [['Phiên học gần nhất', open[0] ? `<a href="#${TT.esc(open[0].hash)}">${open[0].lesson ? `${short(open[0].lesson)}: ${open[0].lesson.title}. ` : ''}${open[0].name}, câu ${open[0].at} trên ${open[0].total}</a>` : '<span>Không có phiên nào đang dở</span>'], ['Bài đang học dở', links(run, 'Chưa có bài nào đang học dở')], ['Bài tiếp theo trong lộ trình', links(next ? [next] : [], 'Bạn đã học hết lộ trình')], ['Bài cần ôn', links(of('on'), 'Chưa có bài nào cần ôn')], ['Bài chưa đạt kiểm tra', links(of('chua-dat'), 'Không có')]];
    return `<dl class="standing">${rows.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`;
  };
  const stats = () => {
    const day = today(), s = TT.stats(st(), day), pg = TT.progress(st(), day), now = pg.now, any = s.days > 0;
    const NO = 'Chưa có dữ liệu lịch sử', old = s.before && !s.days, top = [['Ngày đã học', old ? NO : s.days], ['Thời gian học', s.seconds ? time(s.seconds) : s.before ? NO : 'Chưa ghi được'], ['Chuỗi ngày hiện tại', old ? NO : `${s.now} ngày`], ['Chuỗi dài nhất', old ? NO : `${s.best} ngày`], ['Lượt kiểm tra', s.exams || !s.before ? num(s.exams) : NO], ['Câu đã trả lời', s.answered || !s.before ? num(s.answered) : NO], ['Tỷ lệ đúng', s.answered >= TT.ENOUGH ? TT.percent(s.rate) : 'Chưa đủ dữ liệu'], ['Từ đã tiếp xúc', `${num(s.touched)} trên ${num(s.total)}`], ['Từ đang học', s.learning], ['Từ đã ghi nhớ', s.known], ['Từ cần ôn hôm nay', s.due]];
    const tips = TT.advice(st(), day);
    main.innerHTML = head('Thống kê', any ? `Số liệu tính từ những gì bạn đã làm trên máy này${s.days ? `, từ ngày ${vnDay(Object.keys(st().days).sort()[0])}` : ''}.` : s.before ? 'Bạn đã học từ trước khi trang ghi nhật ký. Bài đã xong và từ đã nhớ vẫn còn đủ, riêng ngày giờ và số câu của thời gian đó thì không có.' : 'Chưa có ngày học nào được ghi. Làm một bài bất kỳ, số liệu sẽ hiện ở đây.') + `<div class="band part stats" id="phan" tabindex="-1">
      <section><h2>Tiến độ bài học</h2>${tally(pg)}<p>Đã đạt bài kiểm tra: ${pg.passed} bài.</p>${standing(day, pg)}</section>
      ${exams()}
      ${tips.length ? `<section><h2>Nên làm gì tiếp</h2><ul class="tips">${tips.map(t => `<li><span>${t.text}</span><a href="#${TT.esc(t.at)}">${t.act}</a></li>`).join('')}</ul></section>` : ''}
      <section><h2>Tổng quan</h2><dl class="board">${top.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl><p class="hint">Thời gian chỉ tính lúc bạn thao tác hoặc đang nghe, để trang mở không thì không tính. Từ chỉ tính là đã tiếp xúc khi bạn tự nghe, xem nghĩa, xem nét hoặc trả lời câu hỏi về từ đó.</p>${results(s)}</section>
      <section><h2>Bốn kỹ năng</h2>${skillBars()}</section>
      ${any ? `<section><h2>Theo thời gian</h2><div class="bar" role="group" aria-label="Khoảng thời gian">${[7, 30].map(n => `<button class="switch" data-act="stat-span" data-n="${n}" aria-pressed="${span === n}">${n} ngày</button>`).join('')}</div><div class="charts" id="theo-ngay">${byDay(day)}</div>${heat(day)}</section>` : ''}
      <section><h2>Từ vựng</h2>${s.touched ? `<h3>Mức ghi nhớ</h3>${bars(Object.entries(TT.WORD_STATES).filter(([k]) => k !== 'moi' && k !== 'cho').map(([k, name]) => ({ name, n: s.by[k] || 0 })), 'Số từ theo mức ghi nhớ')}` : '<p>Chưa có từ nào. Học bài HSK đầu tiên là có.</p>'}
      <h3>Theo cấp HSK</h3>${bars([...pg.levels.map(v => ({ name: `Bài ${v.name}`, n: v.done, max: v.all, text: `${v.done} trên ${v.all}` })), ...s.levels.map(v => ({ name: `Từ đã nhớ ${v.name}`, n: v.known, max: v.all, text: `${v.known} trên ${v.all}` }))], 'Tiến độ theo cấp')}</section></div>`;
  };
  // Kết quả từng câu, tính theo lần trả lời đầu tiên. Đúng nhờ gợi ý, bỏ qua và xem đáp án nằm riêng, không gộp vào sai.
  const results = s => { const rows = ['CORRECT', 'CORRECT_WITH_HINT', 'INCORRECT', 'REVEALED', 'SKIPPED', 'CORRECT_AFTER_RETRY'].filter(k => s.results[k]); return rows.length ? `<h3>Kết quả từng câu</h3>${bars(rows.map(k => ({ name: TT.RESULTS[k], n: s.results[k] })), 'Số câu theo kết quả')}${s.results.CORRECT_AFTER_RETRY ? '<p class="hint">“Đúng sau khi sửa” là những câu sai lần đầu rồi bạn làm đúng, nên đã có mặt trong số câu sai.</p>' : ''}` : ''; };
  const byDay = day => {
    const days = TT.range(day, span), ds = TT.daily(st(), days), min = ds.reduce((n, d) => n + d.min, 0), on = ds.filter(d => d.on).length, ends = [dm(days[0]), dm(days[span >> 1]), 'Hôm nay'];
    const gr = TT.growth(st(), days).map(d => ({ day: d.day, v: d.n })), ac = ds.map(d => ({ day: d.day, n: d.n, v: d.n >= 5 ? (100 * d.r) / d.n : null })), acN = ac.filter(d => d.v !== null).length;
    return chart('bd-gio', 'Phút học mỗi ngày', `${time(min * 60)} trong ${span} ngày, học ${on} ngày`, '', columns(ds), ends)
      + chart('bd-tu', 'Từ đã học, cộng dồn', `${num(gr.at(-1).v)} từ tới hôm nay, thêm ${gr.at(-1).v - gr[0].v} từ`, '', lines(gr, nice(Math.max(5, gr.at(-1).v)), '', p => `${vnDay(p.day)}: ${p.v} từ`), ends)
      + (acN > 1 ? chart('bd-dung', 'Tỷ lệ đúng', `${acN} ngày có từ 5 câu trở lên`, '', lines(ac, 100, '%', p => `${vnDay(p.day)}: ${p.v === null ? 'dưới 5 câu' : `đúng ${Math.round(p.v)}% của ${p.n} câu`}`), ends) : `<figure class="chart"><figcaption><b>Tỷ lệ đúng</b><span>Chưa đủ dữ liệu. Cần ít nhất hai ngày có từ 5 câu trở lên.</span></figcaption></figure>`)
      + `<details class="wide"><summary>Xem dạng bảng</summary><div class="scroll" tabindex="0" role="region" aria-label="Bảng số liệu theo ngày"><table><thead><tr><th>Ngày</th><th>Phút học</th><th>Câu đã làm</th><th>Câu đúng</th><th>Từ đã học</th></tr></thead><tbody>${ds.map((d, i) => `<tr><td>${vnDay(d.day)}</td><td>${d.min}</td><td>${d.n}</td><td>${d.r}</td><td>${gr[i].v}</td></tr>`).reverse().join('')}</tbody></table></div></details>`;
  };
  const skillBars = () => {
    const ks = TT.skillStats(st()), top = Math.max(1, ...ks.map(k => k.n));
    return `<p>Cột là số câu đã luyện. Mức nắm vững là tỷ lệ đúng, chỉ hiện khi đã làm từ ${TT.ENOUGH} câu.</p><table class="fourk"><thead><tr><th>Kỹ năng</th><th>Đã luyện</th><th>Mức nắm vững</th></tr></thead><tbody>${ks.map(k => `<tr><th scope="row">${k.name}</th><td><span class="track"><i style="width:${(100 * k.n) / top}%"></i></span><b>${num(k.n)} câu</b></td><td>${k.k === 'noi' ? 'Trang không chấm phát âm' : k.rate === null ? 'Chưa đủ dữ liệu đánh giá' : `Đúng ${TT.percent(k.rate)}`}</td></tr>`).join('')}</tbody></table>`;
  };
  // Trỏ, chạm hoặc bấm mũi tên thì dòng chữ của biểu đồ hiện số của ngày đó.
  const focusMark = (fig, el) => { fig.querySelectorAll('.hit.at').forEach(x => x.classList.remove('at')); const out = $('.read-out', fig); if (el) el.classList.add('at'); if (out) out.textContent = el ? el.dataset.t : out.dataset.rest; };
  main.addEventListener('pointermove', e => { const el = e.target.closest?.('.hit'), fig = e.target.closest?.('.chart'); if (fig && el && !el.classList.contains('at')) focusMark(fig, el); });
  main.addEventListener('pointerout', e => { const fig = e.target.closest?.('.chart'); if (fig && e.pointerType === 'mouse' && !fig.contains(e.relatedTarget)) focusMark(fig, null); });
  main.addEventListener('pointerdown', e => { const el = e.target.closest?.('.hit'); if (el) focusMark(el.closest('.chart'), el); });
  main.addEventListener('focusout', e => { if (e.target.matches?.('.plot, .heat')) focusMark(e.target.closest('.chart'), null); });
  main.addEventListener('keydown', e => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key) || !e.target.matches('.plot, .heat')) return;
    e.preventDefault(); const hs = [...e.target.querySelectorAll('.hit')], at = hs.findIndex(x => x.classList.contains('at'));
    focusMark(e.target.closest('.chart'), hs[e.key === 'Home' ? 0 : e.key === 'End' ? hs.length - 1 : Math.max(0, Math.min(hs.length - 1, at < 0 ? hs.length - 1 : at + (e.key === 'ArrowLeft' ? -1 : 1)))]);
  });
  return {
    stats,
    act: {
      'stat-span': b => { span = +b.dataset.n; $('#theo-ngay').innerHTML = byDay(today()); b.parentElement.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); },
    },
  };
});

/* Chọn mảnh chữ HSK 2. Mỗi lượt giữ thứ tự câu và phương án riêng. */
globalThis.TT.PAGES.push(({ TT, $, main, store, st, badge, head, vnDay }) => {
  const { items, groups, stats, correct, missed } = TT.pieces;
  const labels = 'ABCDEF';
  const label = (run, part) => labels[run.options.indexOf(part)];
  const score = run => run.picks.length - missed(run).length;
  const back = '<a href="#luyen-viet">‹ Luyện viết HSK 2</a>';
  const button = (action, text, key, quiet = false) =>
    `<button class="btn${quiet ? ' quiet' : ''}" data-act="pc-${action}" data-key="${key}">${text}</button>`;
  const percent = (right, total) => total ? Math.round(100 * right / total) + '%' : '—';
  const warning = () => store.persistent ? '' : '<p role="alert">Chưa lưu được trên máy. Hãy tải bản sao lưu trước khi đóng trang.</p>';
  const top = () => { scrollTo(0, 0); $('h1', main)?.focus({ preventScroll: true }); };
  const pieces = () => {
    store.reload();
    const data = stats(st()), sum = key => data.reduce((n, g) => n + g[key], 0);
    const seen = data.reduce((n, g) => n + Object.keys(g.last).length, 0);
    const cards = groups.map(({ name, chars }, i) => {
      const g = data[i], wrong = [...chars].filter(c => g.last[c] === false);
      const resumes = g.pending.map(id => {
        const r = st().pieces[id];
        return button('open', `Tiếp tục · ${r.picks.length}/${r.order.length} · ${vnDay(r.day)}`, id);
      });
      return `<section><h2>${i + 1}. ${name}</h2>
        <p>${g.total ? `Đúng ${g.right}/${g.total} câu · ${g.done} lượt xong` : '5 câu · 6 mảnh để chọn'}</p>
        <div class="row">${resumes.join('') || button('start', g.total ? 'Luyện lại' : 'Bắt đầu', i)}
        ${g.latest ? button('review', 'Xem kết quả', g.latest, true) : ''}</div>
        ${wrong.length ? `<p class="pc-missed">Cần ôn <b lang="zh-Hans">${wrong.join(' · ')}</b></p>` : ''}
        ${g.total ? `<details><summary>Thống kê từng chữ</summary>${Object.entries(g.counts).map(([c, n]) =>
          `<p><b lang="zh-Hans">${c}</b> · Đúng ${n.right}/${n.total} lần · Lần cuối ${g.last[c] ? 'đúng' : 'sai'}</p>`).join('')}</details>` : ''}</section>`;
    });
    main.innerHTML = head('Chọn mảnh chữ còn thiếu', 'Đọc pinyin, nhìn phần còn lại rồi chọn một mảnh A–F để ghép thành chữ.', back) +
      `<div class="band pc" id="pc-list">${warning()}
        <div class="pc-stats"><div>Đã luyện<b>${seen}/40 chữ</b></div><div>Đúng<b>${sum('right')}/${sum('total')} câu</b></div><div>Tỉ lệ đúng<b>${percent(sum('right'), sum('total'))}</b></div></div>
        <p>Mỗi lần kiểm tra tính một câu, kể cả khi ôn lại. Kết quả chọn mảnh được tính riêng với viết tay.</p>
        <div class="pc-groups">${cards.join('')}</div>
      </div>`;
  };
  // Giữ nguyên hệ tọa độ của bộ nét, chỉ căn giữa mảnh khi vẽ nút trả lời.
  const glyph = (x, mode) => {
    const paths = TT.STROKES[x.zh].strokes.map((d, i) => {
      const part = i >= x.first - 1 && i < x.first - 1 + x.count;
      if ((mode === 'mask' && part) || (mode === 'part' && !part)) return '';
      return `<path d="${d}"${part && mode === 'full' ? ' class="pc-added"' : ''}/>`;
    }).join('');
    return `<svg aria-hidden="true" viewBox="0 0 1024 1024"><g transform="translate(0 900) scale(1 -1)">${paths}</g></svg>`;
  };
  const example = (x, full) => [...x.cue].map((c, i) => `<span>
    <span lang="zh-Latn">${x.py.split(' ')[i]}</span>
    <span class="pc-square${c === x.zh ? ' pc-target' : ''}" lang="zh-Hans">${c === x.zh ? glyph(x, full ? 'full' : 'mask') : c}</span>
    </span>`).join('');
  const explanation = (r, i) => {
    const x = items[r.order[i]], pick = r.picks[i];
    return `<p><b>${correct(r, i) ? 'Đúng' : 'Bạn chọn ' + label(r, pick) + ' (' + pick + ')'} · Đáp án ${label(r, x.part)} (${x.part})</b></p>
      <p>Ghép <b lang="zh-Hans">${x.part}</b> ${x.position} với ${x.rest} để được <b lang="zh-Hans">${x.zh}</b>. Mảnh gồm các nét ${x.first}–${x.first + x.count - 1}.</p>
      <p>${x.tip}</p>
      <p><span lang="zh-Hans">${x.cue}</span> · <span lang="zh-Latn">${x.py}</span> · ${x.vi}</p>`;
  };
  const review = id => {
    const r = st().pieces[id];
    if (!r || r.picks.length !== r.order.length) return pieces();
    const wrong = missed(r);
    main.innerHTML = head(`Đúng ${score(r)}/${r.order.length} câu`, groups[r.group].name + ' · ' + vnDay(r.day), back) +
      `<div class="band pc" id="pc-result">${warning()}<div class="row">
        ${wrong ? button('retry', 'Ôn lại ' + wrong.length + ' câu sai', id) : ''}
        ${button('start', 'Luyện cả nhóm', r.group, !!wrong)}${button('list', 'Về 8 nhóm', '', true)}</div>
        <h2>Đáp án và giải thích</h2>
        ${[...r.order].map((c, i) => `<section class="pc-answer"><a href="#luyen-viet/${c}" aria-label="Luyện viết ${c}" lang="zh-Hans">${c}</a><div>${explanation(r, i)}</div></section>`).join('')}
      </div>`;
    top();
  };
  const open = async id => {
    store.reload();
    const r = st().pieces[id];
    if (!r) return pieces();
    const i = r.picks.length, x = items[r.order[i]], group = groups[r.group];
    if (!x) return review(id);
    const step = r.order.length === 5 ? 'Câu ' + (51 + i) : 'Ôn lại ' + (i + 1) + '/' + r.order.length;
    main.innerHTML = `<div class="band pc"><div class="pc-practice">
      ${button('list', '‹ Về 8 nhóm', '', true)}
      <h1 tabindex="-1">${group.name} · ${step}</h1>
      <progress value="${i}" max="${r.order.length}" aria-label="Số câu đã kiểm tra"></progress>
      <div id="pc-task" role="status">Đang tải nét chữ…</div>
    </div></div>`;
    top();
    const task = $('#pc-task');
    try {
      await TT.needStrokes(Object.values(group.parts).map(q => q.zh).join(''));
      if (!task.isConnected) return;
      task.removeAttribute('role');
      task.innerHTML = `<div class="pc-word">${example(x, false)}</div>
        <p id="pc-prompt">Chọn mảnh cho ô viền đỏ · ${x.vi}</p>
        <div class="pc-options" role="group" aria-labelledby="pc-prompt">
        ${[...r.options].map((part, k) => `<button aria-pressed="false" aria-label="${labels[k]} · ${part}"><b>${labels[k]}</b>${glyph(group.parts[part], 'part')}</button>`).join('')}
        </div><div id="pc-feedback" aria-live="polite">${warning()}</div>
        <button id="pc-check" class="btn" disabled>Kiểm tra</button>`;
    } catch {
      if (task.isConnected) task.innerHTML = 'Không tải được nét chữ. ' + button('open', 'Thử lại', id);
      return;
    }
    const opts = [...task.querySelectorAll('.pc-options button')], check = $('#pc-check');
    let selected = r.draft ? r.options.indexOf(r.draft) : -1, answered = false;
    const select = k => {
      selected = k;
      opts.forEach((v, j) => v.setAttribute('aria-pressed', j === k));
      check.disabled = k < 0;
    };
    let expected = { ...r };
    const pick = (k, draft) => {
      if (!task.isConnected) return false;
      let accepted;
      store.update(s => { accepted = TT.pickPiece(s, id, i, r.options[k], draft, expected); });
      badge();
      if (!accepted) {
        pieces(); top();
        $('#pc-list').insertAdjacentHTML('afterbegin', '<p role="alert">Lượt này đã thay đổi ở tab khác. Hãy mở lại để xem tiến độ mới.</p>');
        return false;
      }
      expected = { ...st().pieces[id] };
      return true;
    };
    select(selected);
    opts.forEach((b, k) => {
      const svg = $('svg', b), box = $('g', svg).getBBox();
      const side = Math.max(box.width, box.height) * 1.16;
      if (side) svg.setAttribute('viewBox', [box.x + (box.width - side) / 2, 900 - box.y - (box.height + side) / 2, side, side].join(' '));
      b.onclick = () => {
        if (answered || !pick(k, true)) return;
        select(k);
        $('#pc-feedback').innerHTML = warning();
      };
    });
    check.onclick = () => {
      if (selected < 0 || answered) return;
      answered = true;
      if (!pick(selected, false)) return;
      const now = st().pieces[id], last = now.picks.length === now.order.length;
      $('.pc-options', task).classList.add('pc-checked');
      opts.forEach((b, k) => {
        b.disabled = true;
        if (r.options[k] === x.part) b.classList.add('pc-right');
        else if (k === selected) b.classList.add('pc-wrong');
      });
      $('.pc-word').innerHTML = example(x, true);
      $('#pc-prompt').textContent = correct(now, i) ? 'Chính xác!' : 'Chưa đúng. Xem mảnh vừa ghép vào ô chữ.';
      $('#pc-feedback').innerHTML = warning() + explanation(now, i);
      $('progress', task.parentElement).value = i + 1;
      check.outerHTML = button(last ? 'review' : 'open', last ? 'Xem kết quả' : 'Câu tiếp', id);
      const next = task.lastElementChild;
      next.focus({ preventScroll: true });
      next.scrollIntoView({ block: 'nearest' });
    };
  };
  const start = (group, order) => {
    let id;
    store.update(s => { id = TT.startPieces(s, group, order); });
    badge(); open(id);
  };
  return { pieces, act: {
    'pc-list': () => { pieces(); top(); },
    'pc-start': b => start(+b.dataset.key),
    'pc-open': b => open(b.dataset.key),
    'pc-review': b => review(b.dataset.key),
    'pc-retry': b => {
      const r = st().pieces[b.dataset.key];
      if (r && missed(r)) start(r.group, missed(r));
    },
  } };
});

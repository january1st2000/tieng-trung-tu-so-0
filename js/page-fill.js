/* Viết một chữ còn thiếu theo pinyin, không dùng gợi ý tô nét ở câu chưa nộp. */
globalThis.TT.PAGES.push(({ TT, main, $, st, store, badge, head, vnDay }) => {
  const F = TT.pinyinFill;
  const labels = { '+': 'Gõ đúng', '-': 'Gõ sai', Y: 'Tự đánh giá viết được', N: 'Cần luyện viết thêm', '?': 'Đã xem đáp án' };
  const btn = (act, key, text, quiet = false) =>
    `<button class="btn${quiet ? ' quiet' : ''}" data-act="pf-${act}" data-key="${key}">${text}</button>`;
  const back = '<a href="#luyen-viet">‹ Luyện viết HSK 2</a>';
  const home = () => { fillHanzi(); top(); };
  const top = () => { scrollTo(0, 0); $('h1', main).focus({ preventScroll: true }); };
  const warning = () => store.persistent ? '' : '<p role="alert">Chưa lưu được trên máy. Hãy tải bản sao lưu trước khi đóng trang.</p>';
  const totals = codes => {
    const t = F.tally(codes);
    return `Gõ đúng ${t.right}/${t.typed} · Tự đánh giá viết được ${t.yes}/${t.drawn} · Xem đáp án ${t.revealed}`;
  };
  const fillHanzi = () => {
    store.reload();
    const data = F.stats(st()), codes = data.map(g => g.codes).join('');
    const seen = data.reduce((n, g) => n + Object.keys(g.last).length, 0);
    main.innerHTML = head('Điền chữ theo pinyin', 'HSK 2 · Câu 56–60. Đọc cả câu, rồi viết hoặc gõ một chữ Hán vào ô trống.', back) +
      `<div class="band pc" id="pf-list">${warning()}
        <div class="pf-status"><b>Đã làm ${seen}/100 câu</b><p>${totals(codes)}</p></div>
        <p>Mỗi lượt gồm 5 câu. Lượt ôn tính riêng từng lần trả lời. Viết tay do bạn tự đối chiếu, gõ chữ được chấm tự động.</p>
        <div class="pc-groups">${data.map((g, i) => {
          const resume = g.pending.map(id => {
            const r = st().fills[id];
            return btn('open', id, `Tiếp tục · ${r.results.length}/${r.order.length} · ${vnDay(r.day)}`);
          }).join('');
          return `<section><h2>Nhóm ${i + 1}</h2>
            <p>${g.codes ? totals(g.codes) : '5 câu · Chưa luyện'}</p>
            <div class="row">${resume || btn('start', i, g.codes ? 'Luyện lại' : 'Bắt đầu')}
            ${g.latest ? btn('review', g.latest, 'Xem kết quả', true) : ''}</div>
            ${g.codes ? `<details><summary>Kết quả gần nhất từng chữ</summary>${Object.entries(g.last).map(([c, v]) =>
              `<p><b lang="zh-Hans">${c}</b> · ${labels[v]}</p>`).join('')}</details>` : ''}</section>`;
        }).join('')}</div>
      </div>`;
  };
  // Âm đi cùng chữ khi xuống dòng. Dấu câu không chiếm một âm tiết.
  const sentence = (q, full) => {
    let i = 0;
    return [...q.text].map(c => {
      if ('，。？'.includes(c)) return `<span class="pf-punct">${c}</span>`;
      const blank = c === '□';
      return `<span class="pf-word${blank ? ' pf-gap' : ''}"><span lang="zh-Latn">${q.syllables[i++]}</span>
        <b lang="zh-Hans"${blank && !full ? ' aria-label="Ô trống"' : ''}>${blank && full ? q.zh : c}</b></span>`;
    }).join('');
  };
  const detail = (q, code) => `<p><strong>${labels[code]} · Đáp án <span lang="zh-Hans">${q.zh}</span></strong></p>
    <p>${q.vi}</p><p>${q.why}</p>`;
  const review = id => {
    const r = st().fills[id];
    if (!r || r.results.length !== r.order.length) return home();
    const again = F.retry(r);
    main.innerHTML = head(`Kết quả nhóm ${r.group + 1}`, vnDay(r.day) + ' · ' + totals(r.results), back) +
      `<div class="band pc" id="pf-result">${warning()}<div class="row">
        ${again ? btn('retry', id, 'Ôn lại ' + again.length + ' câu') : ''}
        ${btn('start', r.group, 'Luyện cả nhóm', !!again)}${btn('list', '', 'Về danh sách', true)}</div>
        <h2>Đáp án và giải thích</h2>
        ${[...r.order].map((c, i) => `<section class="pc-answer"><a href="#luyen-viet/${c}" aria-label="Luyện viết ${c}" lang="zh-Hans">${c}</a>
          <div><p lang="zh-Hans">${F.items[c].full}</p><p lang="zh-Latn">${F.items[c].syllables.join(' ')}</p>${detail(F.items[c], r.results[i])}</div></section>`).join('')}
      </div>`;
    top();
  };
  const open = id => {
    // WebKit có thể chuyển route trước khi gửi storage. Lấy cả mode và draft
    // ngay khi tiếp tục, không chờ sự kiện hoặc vẽ lại ô đang viết.
    store.reload();
    const r = st().fills[id];
    if (!r) return home();
    const i = r.results.length, q = F.items[r.order[i]];
    if (!q) return review(id);
    const step = r.order.length === 5 ? 'Câu ' + (56 + i) : 'Ôn lại ' + (i + 1) + '/' + r.order.length;
    main.innerHTML = `<div class="band pc"><div class="pc-practice" id="pf-task">
      ${btn('list', '', '‹ Về danh sách', true)}
      <h1 tabindex="-1">Nhóm ${r.group + 1} · ${step}</h1>
      <progress value="${i}" max="${r.order.length}" aria-label="Số câu đã làm"></progress>
      <div class="pf-sentence">${sentence(q, false)}</div>
      <div id="pf-body"></div><div id="pf-warning">${warning()}</div></div></div>`;
    top();
    const body = $('#pf-body');
    let expected = { ...r };
    const save = (action, value) => {
      if (!body.isConnected) return false;
      let ok;
      store.update(s => { ok = TT.answerFill(s, id, i, action, value, expected); });
      badge();
      if (!ok) {
        home();
        $('#pf-list').insertAdjacentHTML('afterbegin', '<p role="alert">Lượt này đã thay đổi ở tab khác. Hãy mở lại để xem tiến độ mới.</p>');
        return false;
      }
      expected = { ...st().fills[id] };
      $('#pf-warning').innerHTML = warning();
      return true;
    };
    const done = (action, value) => {
      if (!save(action, value)) return;
      const now = st().fills[id], last = now.results.length === now.order.length;
      $('.pf-sentence').innerHTML = sentence(q, true);
      $('progress', main).value = i + 1;
      body.innerHTML = `<div role="status" class="pf-status">${detail(q, now.results[i])}</div>
        ${btn(last ? 'review' : 'open', id, last ? 'Xem kết quả' : 'Câu tiếp')}`;
      body.lastElementChild.focus({ preventScroll: true }); top();
    };
    const compare = canvas => {
      $('.pf-sentence').innerHTML = sentence(q, true);
      body.innerHTML = `<p>${canvas ? 'So nét bạn vừa viết với chữ mẫu.' : 'Đã mở chữ mẫu. Hình vẽ không được lưu khi rời trang.'}</p>
        <div class="pf-compare">${TT.hanzi(q.zh, { size: 160 })}</div>
        <div class="row"><button class="btn quiet" id="pf-no">Cần luyện thêm</button><button class="btn" id="pf-yes">Mình viết được</button></div>`;
      if (canvas) $('.pf-compare').prepend(canvas);
      $('#pf-no').onclick = () => done('self', false);
      $('#pf-yes').onclick = () => done('self', true);
      top();
    };
    const type = () => {
      const input = $('#pf-input'), check = $('#pf-check'), error = $('#pf-error');
      let composing = false;
      input.value = r.draft;
      const update = () => {
        if (composing) return;
        error.textContent = '';
        if (F.char(input.value) !== st().fills[id]?.draft) save('draft', input.value);
      };
      input.addEventListener('compositionstart', () => { composing = true; });
      input.addEventListener('compositionend', () => { composing = false; update(); });
      input.oninput = update;
      check.onclick = () => {
        if (composing) return;
        if (!F.char(input.value)) {
          error.textContent = 'Hãy nhập đúng một chữ Hán.'; input.focus(); return;
        }
        done('type', input.value);
      };
      input.onkeydown = e => {
        if (e.key !== 'Enter' || composing || e.isComposing || e.keyCode === 229 || e.repeat) return;
        e.preventDefault(); check.click();
      };
    };
    if (r.shown) return compare(null);
    const ink = r.mode === 'ink';
    body.innerHTML = `<div class="pick" role="group" aria-label="Cách trả lời">
      <button aria-pressed="${ink}" id="pf-ink">Viết tay</button><button aria-pressed="${!ink}" id="pf-type">Gõ chữ</button></div>
      ${ink ? `<p>Viết vào ô rồi tự đối chiếu. Nét vẽ chỉ giữ khi đang ở câu này.</p>
        <canvas class="hw-pad" width="600" height="600" aria-label="Ô viết chữ còn thiếu"></canvas>
        <div class="row"><button class="btn quiet" id="pf-undo" disabled>Bỏ nét cuối</button><button class="btn" id="pf-compare" disabled>Đối chiếu</button></div>` :
        `<label class="pf-label">Chữ còn thiếu <input id="pf-input" lang="zh-Hans" autocomplete="off" spellcheck="false" aria-describedby="pf-error"></label>
        <p id="pf-error" role="alert"></p><button class="btn" id="pf-check">Kiểm tra</button>`}
      <button class="btn quiet" id="pf-show">Xem đáp án</button>`;
    const change = ink ? $('#pf-type') : $('#pf-ink');
    change.onclick = () => {
      if (!save('mode', ink ? 'type' : 'ink')) return;
      open(id);
      (ink ? $('#pf-input') : $('#pf-ink'))?.focus({ preventScroll: true });
    };
    $('#pf-show').onclick = () => done('show');
    if (!ink) return type();
    const pad = $('canvas', body), match = $('#pf-compare');
    const lock = TT.writingPad(pad, $('#pf-undo'), match);
    match.onclick = () => { if (lock() && save('compare')) compare(pad); };
  };
  const start = (group, order, mode) => {
    let id;
    store.update(s => { id = TT.startFill(s, group, order, mode); });
    badge(); open(id);
  };
  return { fillHanzi, act: {
    'pf-list': home,
    'pf-start': b => start(+b.dataset.key),
    'pf-open': b => open(b.dataset.key),
    'pf-review': b => review(b.dataset.key),
    'pf-retry': b => {
      const r = st().fills[b.dataset.key];
      if (r && F.retry(r)) start(r.group, F.retry(r), r.mode);
    },
  } };
});

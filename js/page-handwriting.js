// Cùng một ô vẽ cho luyện chữ và điền chữ. Nét vẽ chỉ giữ trong bộ nhớ màn hiện tại.
globalThis.TT.writingPad = (pad, undo, compare) => {
  const ctx = pad.getContext('2d'), lines = [];
  let pointer = null, locked = false;
  const draw = () => {
    ctx.clearRect(0, 0, 600, 600);
    ctx.strokeStyle = getComputedStyle(pad).color;
    ctx.lineCap = ctx.lineJoin = 'round'; ctx.lineWidth = 15;
    for (const points of lines) {
      ctx.beginPath(); ctx.moveTo(...points[0]);
      points.forEach(p => ctx.lineTo(...p)); ctx.stroke();
    }
    undo.disabled = compare.disabled = !lines.length || pointer !== null;
  };
  const point = e => {
    const r = pad.getBoundingClientRect();
    lines.at(-1).push([(e.clientX - r.left) * 600 / r.width, (e.clientY - r.top) * 600 / r.height]);
    draw();
  };
  pad.onpointerdown = e => {
    if (locked || pointer !== null || e.button !== 0) return;
    pointer = e.pointerId; pad.setPointerCapture(pointer); lines.push([]); point(e);
  };
  pad.onpointermove = e => { if (pointer === e.pointerId) point(e); };
  pad.onpointerup = e => { if (pointer === e.pointerId) { pointer = null; point(e); } };
  pad.onlostpointercapture = pad.onpointercancel = e => {
    if (pointer === e.pointerId) { pointer = null; lines.pop(); draw(); }
  };
  undo.onclick = () => { lines.pop(); draw(); };
  return () => {
    if (locked || !lines.length || pointer !== null) return false;
    locked = true;
    return true;
  };
};

/* Luyện chữ độc lập với bài học và lịch ôn thẻ. */
globalThis.TT.PAGES.push(({ TT, main, $, store, st, head, today, vnDay, badge }) => {
  const list = TT.writeOrder, modes = { trace: 'Tô theo nét', free: 'Tự viết', ime: 'Gõ chữ' };
  let mode = 'trace', filter = 'all', item, writer, turn = 0;
  const stopWriting = () => { turn++; writer?.cancelQuiz(); };
  const link = x => '#luyen-viet/' + x.zh;
  const index = () => {
    const stats = TT.writeStats(st()), done = list.filter(x => stats[x.zh].last).length;
    const due = x => stats[x.zh].due <= today(), n = list.filter(due).length;
    const labels = { all: 'Tất cả', new: 'Chưa viết · ' + (100 - done), due: 'Đến hạn · ' + n };
    const groups = [];
    for (let i = 1; i <= 24; i++) {
      const group = list.filter(x => x.group === i);
      const shown = group.filter(x => filter === 'all' || (filter === 'due' ? due(x) : !stats[x.zh].last));
      if (!shown.length) continue;
      groups.push(`<section><h2>Nhóm ${i}</h2><div class="hw-tiles">${shown.map(x => {
        const s = stats[x.zh], label = due(x) ? 'Ôn lại' : s.last ? 'Đã viết' : '';
        return `<a href="${link(x)}" class="${due(x) ? 'hw-due' : s.last ? 'hw-done' : ''}"><b lang="zh-Hans">${x.zh}</b><span lang="zh-Latn">${x.py}</span>${label ? `<small>${label}</small>` : ''}</a>`;
      }).join('')}</div></section>`);
    }
    main.innerHTML = head('Luyện viết HSK 2', '100 chữ viết tay theo HSK 3.0. Chọn một chữ để xem nét, tự viết hoặc tập gõ.') +
      `<div class="band hw" id="hw-list"><div class="row hw-top"><strong>Đã viết ${done}/100 chữ</strong>
        <progress max="100" value="${done}" aria-label="Số chữ đã viết"></progress></div>
        <p>Tô xong hoặc nộp bài tự viết mới được tính. Lượt gõ được ghi riêng. Ôn sau 1, 3 rồi 7 ngày. Nếu cần luyện thêm, bạn sẽ ôn lại vào ngày mai.</p>
        <div class="pc-call"><a href="#luyen-viet/manh" class="btn">Chọn mảnh chữ còn thiếu</a><span>8 nhóm · 40 câu luyện nhận biết cấu tạo chữ</span></div>
        <div class="pc-call pf-call"><a href="#luyen-viet/dien" class="btn">Điền chữ theo pinyin</a><span>Câu 56–60 · Viết tay hoặc gõ chữ trong 100 câu</span></div>
        <div class="pick" role="group" aria-label="Lọc chữ">${Object.entries(labels).map(([k, v]) => `<button data-act="hw-filter" data-k="${k}" aria-pressed="${k === filter}">${v}</button>`).join('')}</div>
        <div class="hw-groups">${groups.join('') || '<p>Không còn chữ nào trong nhóm này.</p>'}</div>
      </div>`;
  };

  const counts = () => {
    const s = TT.writeStats(st())[item.zh];
    $('#hw-count').textContent = `Tô theo nét ${s.trace} lượt · Tự viết ${s.free} lượt · Tự đánh giá ${s.self} lượt${s.self ? (s.lastSelf ? ' (lần cuối viết được)' : ' (lần cuối cần luyện thêm)') : ''} · Gõ đúng ${s.typed || 0}/${s.ime}` +
      (s.last ? ` · ${s.due <= today() ? 'Đến hạn ôn' : 'Ôn lại ngày ' + vnDay(s.due)}` : '');
  };
  const tell = text => { $('#hw-note').textContent = text; };
  const save = (details, message) => {
    let id;
    const saved = store.update(s => { id = TT.recordWriting(s, item.zh, mode, details); });
    badge(); counts(); tell(message + (saved ? '' : ' Chưa lưu được trên máy. Hãy sao lưu trước khi đóng trang.'));
    return id;
  };
  // Tái sử dụng cùng vùng vẽ vì Hanzi Writer gắn bộ nghe nhả chuột lên document.
  const target = document.createElement('div');
  const trace = async token => {
    const { zh } = item;
    $('#hw-work').innerHTML = `<div class="hw-pad" id="hw-guide"></div><div class="row">
      <button class="btn quiet" id="hw-demo" disabled>Xem thứ tự nét</button><button class="btn" id="hw-trace" disabled>Bắt đầu tô</button></div>`;
    tell('Đang tải nét chữ…');
    try {
      await TT.needStrokes(zh);
      if (turn !== token) return;
      const pad = $('#hw-guide'), size = pad.clientWidth, dim = { width: size, height: size, padding: size * .06 };
      pad.append(target);
      if (writer) { writer.updateDimensions(dim); await writer.setCharacter(zh); }
      else {
        const color = name => { target.style.color = 'var(--' + name + ')'; return getComputedStyle(target).color; };
        writer = HanziWriter.create(target, zh, { ...dim, charDataLoader: (c, ready) => ready(TT.STROKES[c]),
          strokeColor: color('ink'), outlineColor: color('trace'), drawingColor: color('red'), highlightColor: color('red'),
          delayBetweenStrokes: 220, drawingWidth: 24 });
        await writer.getCharacterData();
      }
      if (turn !== token) return;
      const demo = $('#hw-demo'), start = $('#hw-trace'), intro = `${TT.STROKES[zh].strokes.length} nét. Xem mẫu hoặc bấm “Bắt đầu tô”.`;
      demo.disabled = start.disabled = false;
      tell(intro);
      demo.onclick = () => { writer.animateCharacter(); start.disabled = false; tell(intro); };
      start.onclick = () => {
        start.disabled = true;
        tell('Tô theo thứ tự. Sau ba lần sai sẽ có gợi ý.');
        writer.quiz({
          showHintAfterMisses: 3,
          onMistake: () => tell('Thử lại nét vừa rồi nhé.'),
          onCorrectStroke: d => tell(`Còn ${d.strokesRemaining} nét.`),
          onComplete: d => {
            if (turn !== token || !start.disabled) return;
            start.disabled = false;
            save({ ok: d.totalMistakes < 3, tries: 1 + d.totalMistakes }, `Đã tô xong ${zh}. Số lần sai nét là ${d.totalMistakes}.`);
          },
        });
      };
    } catch {
      if (turn === token) tell('Không tải được nét chữ. Kiểm tra kết nối rồi bấm lại “Tô theo nét”.');
    }
  };

  const free = () => {
    $('#hw-work').innerHTML = `<div class="row"><canvas class="hw-pad" width="600" height="600" aria-label="Ô viết tay"></canvas><span id="hw-model"></span></div>
      <div class="row" id="hw-tools"><button class="btn quiet" id="hw-undo" disabled>Bỏ nét cuối</button><button class="btn" id="hw-compare" disabled>Đối chiếu mẫu</button></div>`;
    tell('Viết chữ còn thiếu bằng tay hoặc chuột, rồi tự đối chiếu. Trang không chấm nét tự viết.');
    const compare = $('#hw-compare');
    const lock = TT.writingPad($('canvas', main), $('#hw-undo'), compare);
    compare.onclick = () => {
      if (!lock()) return;
      const id = save({}, 'So với mẫu bên cạnh, bạn thấy mình viết thế nào?');
      $('#hw-model').innerHTML = TT.hanzi(item.zh, { size: 160 });
      $('#hw-tools').innerHTML = '<button class="btn quiet" id="hw-more">Cần luyện thêm</button><button class="btn" id="hw-yes">Mình viết được</button>';
      const assess = self => {
        let found = false;
        const ok = store.update(s => {
          const x = s.writing[id];
          if (x) { x.self = self; found = true; }
        });
        counts(); badge();
        tell(!found ? 'Lượt này không còn trên máy.' : !ok ? 'Chưa lưu được trên máy.' : self ? 'Bạn tự đánh giá là viết được.' : 'Hãy xem mẫu rồi thử lại nhé.');
        $('#hw-tools').replaceChildren();
      };
      $('#hw-more').onclick = () => assess(false);
      $('#hw-yes').onclick = () => assess(true);
    };
  };

  const ime = () => {
    $('#hw-work').innerHTML = `<form class="row"><label>Chữ còn thiếu <input lang="zh-Hans" id="hw-input" autocomplete="off"></label><button class="btn">Kiểm tra</button></form>`;
    tell('Gõ một chữ Hán vào ô trống. Lượt gõ không tính là viết tay.');
    const input = $('#hw-input');
    let composing = false;
    input.addEventListener('compositionstart', () => { composing = true; });
    input.addEventListener('compositionend', () => { composing = false; });
    input.onkeydown = e => { if (e.key === 'Enter' && !e.isComposing && (composing || e.repeat)) e.preventDefault(); };
    input.form.onsubmit = e => {
      e.preventDefault();
      if (composing || input.disabled) return;
      const text = input.value.trim().normalize('NFC');
      if (!/^\p{Script=Han}$/u.test(text)) return tell('Hãy nhập đúng một chữ Hán.');
      const ok = text === item.zh;
      input.disabled = $('button', input.form).disabled = true;
      save({ ok }, (ok ? 'Đúng rồi! ' : 'Chữ cần điền là ' + item.zh + '. ') + item.cue);
    };
  };

  const handwriting = zh => {
    if (!zh) return index();
    item = TT.HANZI[zh];
    const { group, sound, py, vi, cue, pos } = item, i = list.indexOf(item);
    const example = cue.slice(0, pos) + '<mark>' + (mode === 'trace' ? zh : '□') + '</mark>' + cue.slice(pos + 1);
    main.innerHTML = `<div class="band hw"><a href="#luyen-viet">‹ 100 chữ HSK 2</a>
      <h1 tabindex="-1">Nhóm ${group} · Chữ ${i + 1}/100</h1>
      <div class="pick" role="group" aria-label="Cách luyện">${Object.entries(modes).map(([k, v]) => `<button data-act="hw-mode" data-k="${k}" aria-pressed="${mode === k}">${v}</button>`).join('')}</div>
      <div class="hw-sheet"><div><p class="hw-cue" lang="zh-Hans">${example}</p><p lang="zh-Latn">${sound}</p>
        <p><b lang="zh-Latn">${py}</b>${item.cuePy === py ? '' : ' (đọc nhẹ ' + item.cuePy + ' trong từ trên)'} · ${mode === 'trace' ? vi : vi.replaceAll(zh, '□')}</p><p id="hw-count"></p></div>
        <div><div id="hw-work"></div><p role="status" id="hw-note"></p></div></div>
      <div class="row">${i ? `<a class="btn quiet" href="${link(list[i - 1])}">Chữ trước</a>` : ''}
        <button class="btn quiet" data-act="hw-mode" data-k="${mode}">Luyện lại</button>
        <a class="btn" href="${list[i + 1] ? link(list[i + 1]) : '#luyen-viet'}">${list[i + 1] ? 'Chữ tiếp' : 'Về danh sách'}</a></div></div>`;
    counts();
    ({ trace, free, ime })[mode](turn);
  };
  return { handwriting, stopWriting, act: {
    'hw-filter': b => { filter = b.dataset.k; index(); $('#hw-list [aria-pressed=true]').focus({ preventScroll: true }); },
    'hw-mode': b => { stopWriting(); mode = b.dataset.k; handwriting(item.zh); $('.hw [aria-pressed=true]').focus({ preventScroll: true }); },
  } };
});

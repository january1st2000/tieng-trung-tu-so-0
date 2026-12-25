/* Trên trang chủ: “Tiếp tục phiên học gần nhất” và “Hôm nay học gì?”. Phiên do TT.sessions tìm, kế hoạch do TT.makePlan lập, TT.planView xem đã làm tới đâu. */
globalThis.TT.PAGES.push(ui => {
  const { TT, $, store, say, today, st, short } = ui;
  /* ---------- Phiên đang dở ---------- */
  const rate = x => x.toLocaleString('vi-VN', { style: 'percent', maximumFractionDigits: 1 }), unit = s => (s.exerciseType === 'the' ? 'thẻ' : 'câu');
  const title = s => (s.lesson ? `${short(s.lesson)}: ${s.lesson.title}` : s.level ? s.level.name : s.name), form = s => (s.lesson || s.level ? s.name : '');
  const line = s => `<li><span><b>${title(s)}</b>${form(s) ? `. ${form(s)}` : ''}, ${unit(s)} ${s.at} trên ${s.total}</span><a href="#${TT.esc(s.hash)}" aria-label="Học tiếp ${title(s)}, ${form(s).toLowerCase()}">Học tiếp</a></li>`;
  const others = (list, n = 5) => (list.length ? `<ul class="tips">${list.slice(0, n).map(line).join('')}</ul>${list.length > n ? `<p class="hint">Và ${list.length - n} phần khác, xem ở <a href="#thong-ke">Thống kê</a>.</p>` : ''}` : '');
  const resume = open => {
    const [s, ...rest] = open; if (!s) return '';
    return `<section class="band now-band" id="phien-gan-nhat"><h2>Tiếp tục phiên học gần nhất</h2><div class="now-at"><div><p class="where">${title(s)}</p><p>${form(s) ? `${form(s)}. ` : ''}Đang làm ${unit(s)} ${s.at}/${s.total}</p>
      <div class="prog" role="progressbar" aria-label="Tiến độ phiên học" aria-valuemin="0" aria-valuemax="${s.total}" aria-valuenow="${s.done}"><i style="width:${100 * s.rate}%"></i></div><p class="hint">Tiến độ: ${rate(s.rate)}</p></div><a class="btn" href="#${TT.esc(s.hash)}">Tiếp tục học</a></div>
      ${rest.length ? `<details><summary>${rest.length} phần khác đang làm dở</summary>${others(rest)}</details>` : ''}</section>`;
  };

  /* ---------- Hôm nay học gì ---------- */
  const name = l => (l.no ? `${short(l)}` : `bài “${l.title}”`);
  const what = t => { const n = `${t.targetCount} ${t.unit}`; return t.exerciseType === 'on-tap' ? `${n} đến hạn` : t.exerciseType === 'loi-sai' ? `${n} từng làm sai` : `${n}, ${name(t.lesson)}`; };
  const planned = min => { const day = today(), p = st().plan; if (min || p?.day !== day) store.update(s => { if (min) s.set.min = min; const off = min && s.plan?.day === day ? s.plan.items.filter(i => i.off).map(i => i.taskId) : []; s.plan = TT.makePlan(s, s.set.min, day); for (const i of s.plan.items) if (off.includes(i.taskId)) i.off = true; }); return TT.planView(st(), day, ui.sessions()); };
  // Việc đã làm hôm nay mà danh sách không nhắc tới, ví dụ xong rồi mới đổi số phút.
  const extra = () => {
    const xs = TT.extraWork(st(), today()); if (!xs.length) return '';
    const one = x => { const l = TT.path().find(y => y.id === x.lessonId); return `${TT.TASKS[x.exerciseType] || TT.PART_NAMES[x.exerciseType] || 'Danh sách luyện riêng'}${l ? `, ${name(l)}` : ''} (${x.count} ${TT.UNIT[x.exerciseType] || 'câu'})`; };
    return `<p class="hint extra">Hôm nay bạn còn làm: ${xs.slice(0, 6).map(one).join('; ')}${xs.length > 6 ? ` và ${xs.length - 6} phần khác` : ''}.</p>`;
  };
  const planBody = min => {
    const p = planned(min); if (!p) return '';
    const go = t => (t.completedCount || t.session ? 'Làm tiếp' : 'Bắt đầu'), did = t => (t.done ? '✓ Đã xong' : t.completedCount ? `Đã làm ${t.completedCount} trên ${t.targetCount} ${t.unit}` : t.session ? `Đang dở ở ${t.unit} ${t.session.at}` : '');
    return `<div class="bar" role="group" aria-label="Thời gian học hôm nay">${TT.MINUTES.map(m => `<button class="switch" data-act="plan-min" data-m="${m}" aria-pressed="${p.min === m}">${m} phút</button>`).join('')}</div>
      <ol class="plan">${p.items.map((t, k) => `<li class="${t.off ? 'off' : t.done ? 'done' : ''}" data-task="${TT.esc(t.taskId)}"><span class="mins">${t.minutes} phút</span><div><b>${t.name}</b><span>${TT.esc(what(t))}</span>${t.off ? '' : `<span class="did">${did(t)}</span>`}</div>
        <div class="row">${t.off || t.done ? '' : `<a class="btn quiet" href="#${TT.esc(t.at)}" data-act="plan-go" data-i="${k}" aria-label="${go(t)}: ${t.name}, ${TT.esc(what(t))}">${go(t)}</a>`}${t.done ? '' : `<button class="link" data-act="plan-off" data-i="${k}" aria-label="${t.off ? 'Thêm lại' : 'Bỏ'}: ${t.name}, ${TT.esc(what(t))}">${t.off ? 'Thêm lại' : 'Bỏ'}</button>`}</div></li>`).join('')}</ol>
      <p class="hint">${p.done ? 'Xong việc của hôm nay. Muốn học thêm thì chọn thời gian dài hơn.' : `Còn khoảng ${p.left} phút. Kế hoạch dựa trên từ đến hạn, bài đang học và lỗi gần đây của bạn.`}</p>${extra()}`;
  };
  const plan = () => `<section class="band today"><h2>Hôm nay học gì?</h2><div id="hom-nay">${planBody()}</div></section>`;
  return {
    today: plan, resume, sessionLines: others,
    change: el => { if (el.id === 'cd-phut') { planned(+el.value); say('Đã đổi. Kế hoạch hôm nay ở trang Lộ trình theo thời gian mới.'); } },
    act: {
      'plan-min': b => { const m = +b.dataset.m; $('#hom-nay').innerHTML = planBody(m); $(`[data-act=plan-min][data-m="${m}"]`).focus({ preventScroll: true }); },
      // Phần này từng làm trọn rồi thì mở lượt mới, chứ không mở lại trang kết quả cũ. Đang dở thì đường dẫn đã trỏ đúng phiên.
      'plan-go': b => { const t = TT.planView(st(), today(), ui.sessions())?.items[+b.dataset.i]; if (t && !t.session) { const old = store.runs.load(t.at); if (old?.closed) store.runs.drop(t.at); } },
      'plan-off': b => { const i = +b.dataset.i; store.update(s => { if (!s.plan?.items[i]) return; if (s.plan.items[i].off) delete s.plan.items[i].off; else s.plan.items[i].off = true; }); $('#hom-nay').innerHTML = planBody(); $(`[data-act=plan-off][data-i="${i}"]`)?.focus({ preventScroll: true }); },
    },
  };
});

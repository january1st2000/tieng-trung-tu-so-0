/* Màn “Hôm nay học gì?” trên trang chủ. Kế hoạch do TT.makePlan lập, TT.planView xem đã làm tới đâu. */
globalThis.TT.PAGES.push(ui => {
  const { TT, $, store, say, today, st } = ui;
  /* ---------- Hôm nay học gì ---------- */
  const WHAT = { on: i => `${i.n} từ đến hạn`, loi: i => `${i.n} câu từng làm sai`, moi: i => (i.at.endsWith('/the') ? `${i.n} thẻ của bài ${i.t}` : `Bài ${i.t}`), np: i => `${i.n} câu của bài ${i.t}`, nghe: i => `${i.at.endsWith('/chep') ? 'Nghe chép' : 'Nghe hiểu'}, bài ${i.t}`, doc: i => `Đoạn đọc của bài ${i.t}`, noi: i => `Hội thoại bài ${i.t}`, viet: i => `Xếp câu, chép câu bài ${i.t}`, thi: () => 'Vài câu tổng hợp' };
  const planned = min => { const day = today(), p = st().plan; if (min || p?.day !== day) store.update(s => { if (min) s.set.min = min; const off = min && s.plan?.day === day ? s.plan.items.filter(i => i.off).map(i => i.k) : []; s.plan = TT.makePlan(s, s.set.min, day); for (const i of s.plan.items) if (off.includes(i.k)) i.off = true; }); return TT.planView(st(), day); };
  const planBody = min => {
    const p = planned(min); if (!p) return '';
    return `<div class="bar" role="group" aria-label="Thời gian học hôm nay">${[5, 10, 15, 30, 60].map(m => `<button class="switch" data-act="plan-min" data-m="${m}" aria-pressed="${p.min === m}">${m} phút</button>`).join('')}</div>
      <ol class="plan">${p.items.map((i, k) => `<li class="${i.off ? 'off' : i.done ? 'done' : ''}"><span class="mins">${i.min} phút</span><div><b>${i.name}</b><span>${TT.esc(WHAT[i.k](i))}</span>${i.off ? '' : `<span class="did">${i.done ? '✓ Đã xong' : i.did ? `Đã làm ${i.did} trên ${i.n} ${i.unit}` : ''}</span>`}</div>
        <div class="row">${i.off || i.done ? '' : `<a class="btn quiet" href="#${TT.esc(i.at)}" aria-label="${i.did ? 'Làm tiếp' : 'Bắt đầu'}: ${i.name}">${i.did ? 'Làm tiếp' : 'Bắt đầu'}</a>`}${i.done ? '' : `<button class="link" data-act="plan-off" data-i="${k}" aria-label="${i.off ? 'Thêm lại' : 'Bỏ'}: ${i.name}">${i.off ? 'Thêm lại' : 'Bỏ'}</button>`}</div></li>`).join('')}</ol>
      <p class="hint">${p.done ? 'Xong việc của hôm nay. Muốn học thêm thì chọn thời gian dài hơn.' : `Còn khoảng ${p.left} phút. Kế hoạch dựa trên từ đến hạn, bài đang học và lỗi gần đây của bạn.`}</p>`;
  };
  const plan = () => `<section class="band today"><h2>Hôm nay học gì?</h2><div id="hom-nay">${planBody()}</div></section>`;
  return {
    today: plan,
    change: el => { if (el.id === 'cd-phut') { planned(+el.value); say('Đã đổi. Kế hoạch hôm nay ở trang Lộ trình theo thời gian mới.'); } },
    act: {
      'plan-min': b => { const m = +b.dataset.m; $('#hom-nay').innerHTML = planBody(m); $(`[data-act=plan-min][data-m="${m}"]`).focus({ preventScroll: true }); },
      'plan-off': b => { const i = +b.dataset.i; store.update(s => { if (!s.plan?.items[i]) return; if (s.plan.items[i].off) delete s.plan.items[i].off; else s.plan.items[i].off = true; }); $('#hom-nay').innerHTML = planBody(); $(`[data-act=plan-off][data-i="${i}"]`)?.focus({ preventScroll: true }); },
    },
  };
});

/* Phần “Học trên nhiều máy” ở màn Cài đặt: đăng nhập, chọn cách nhập, tình trạng đồng bộ, chọn khi hai máy cùng sửa. Việc gửi và tải nằm ở js/sync.js. */
globalThis.TT.PAGES.push(ui => {
  const { TT, $, say, num, today, st, sync } = ui, esc = TT.esc;
  if (!sync || !(sync.on || sync.uid)) return {};
  let sent = '', email = '', code = '', error = '', busy = false, leaving = false, wiping = false, asking = false;
  const ago = t => { if (!t) return 'chưa lần nào'; const m = Math.round((Date.now() - t) / 60000); return m < 1 ? 'vừa xong' : m < 60 ? `${m} phút trước` : new Date(t).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'numeric' }); };
  const count = x => [`${x.done} bài đã xong`, `${x.words} từ trong lịch ôn`, `${x.days} ngày học`, `${x.tests} lượt kiểm tra`, `${x.writing + x.pieces + x.fills} lượt luyện viết`, `${x.notes} ghi chú`].join(', ');
  const btn = (act, text, quiet, more = '') => `<button class="btn${quiet ? ' quiet' : ''}" data-act="${act}"${more}${busy ? ' disabled' : ''}>${text}</button>`;
  const wrong = () => (error ? `<p class="verdict bad" role="alert"><b>!</b> ${esc(error)}</p>` : '');
  const line = 'Trang gửi lên: bài đã học, lịch ôn, kết quả, lỗi sai, kết quả luyện viết, ghi chú và bài đang làm dở. Nét viết tay và bản ghi âm giọng nói không bao giờ được gửi.';

  const login = () => `<p>Đăng nhập thì học trên máy tính rồi học tiếp trên điện thoại được. Không đăng nhập thì trang vẫn dùng như cũ.</p><p>${line}</p>${wrong()}
    ${sent ? `<label class="search"><span>Mã trong email gửi tới ${esc(sent)}</span><input id="db-ma" inputmode="numeric" autocomplete="one-time-code" maxlength="10" value="${esc(code)}"></label><div class="row">${btn('db-vao', 'Đăng nhập')}${btn('db-lai', 'Đổi email hoặc xin mã mới', 1)}</div>`
      : `<label class="search"><span>Email của bạn</span><input id="db-email" type="email" autocomplete="email" maxlength="200" value="${esc(email)}"></label><div class="row">${btn('db-gui', 'Gửi mã đăng nhập')}${TT.SYNC?.google ? btn('db-google', 'Đăng nhập bằng Google', 1) : ''}</div>`}`;
  const choose = () => {
    const w = sync.waiting; if (!w) return `<p>${sync.status.phase === 'dang' ? 'Đang xem tiến độ trong tài khoản…' : 'Chưa xem được tiến độ trong tài khoản.'}</p>${wrong()}<div class="row">${sync.status.phase === 'dang' ? '' : btn('db-xem', 'Thử lại')}${btn('db-thoi', 'Thôi đăng nhập', 1)}</div>`;
    const here = TT.sum(st()), none = !Object.values(here).some(Boolean) && !Object.keys(ui.store.runs.all()).length;
    return `<div class="peek"><h3>${none ? 'Bắt đầu đồng bộ' : 'Nhập tiến độ trên máy này?'}</h3><p>Đã đăng nhập: <b>${esc(sync.email())}</b></p><p>Trong tài khoản: ${count(w.sum)}.</p><p>Trên máy này: ${count(here)}.</p><p>${none ? 'Máy này chưa có tiến độ, nên chỉ tải về.' : 'Nhập thì gộp cả hai bên, không đếm đôi. Không nhập thì tiến độ trên máy này không được gửi đi. Cách nào thì tiến độ hiện có vẫn nằm nguyên trên máy, đăng xuất là thấy lại.'}</p>${wrong()}
      <div class="row">${none ? btn('db-chon', 'Bắt đầu đồng bộ', 0, ' data-how="khong"') : btn('db-chon', 'Nhập tiến độ trên máy', 0, ' data-how="nhap"') + btn('db-chon', 'Không nhập', 1, ' data-how="khong"')}${btn('db-thoi', 'Thôi đăng nhập', 1)}</div></div>`;
  };
  const nameOf = r => { const s = TT.sessions({ [r.key]: { ...r, ended: false } }, st(), today())[0]; return s ? `${s.lesson ? s.lesson.title + ', ' : ''}${s.name}` : r.key; };
  const spot = r => `đã làm ${r.ans.filter(Boolean).length}/${r.ans.length} câu${r.at ? `, lần cuối ${new Date(r.at).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'numeric' })}` : ''}`;
  const picks = i => [
    ...i.notes.map(n => `<div class="peek"><h3>Ghi chú của từ <span lang="zh-CN">${esc(n.word)}</span> khác nhau giữa hai máy</h3>${[n.text, ...n.khac.map(x => x.text)].map((t, k) => `<p class="ban">${esc(t)}</p><div class="row">${btn('db-ghi-chu', 'Giữ bản này', k, ` data-w="${esc(n.word)}" data-i="${k}"`)}</div>`).join('')}${[n.text, ...n.khac.map(x => x.text)].join('\n').length <= 1000 ? `<div class="row">${btn('db-ghi-chu', 'Giữ tất cả', 1, ` data-w="${esc(n.word)}" data-i="het"`)}</div>` : ''}</div>`),
    ...i.runs.map(x => `<div class="peek"><h3>${esc(nameOf(x.run))}: có bản làm dở ở máy khác</h3><p>Bản khác: ${spot(x.run)}.</p>${x.now && !x.now.ended ? `<p>Bản đang mở trên máy này: ${spot(x.now)}.</p>` : ''}<div class="row">${btn('db-phien', 'Làm tiếp bản khác', 0, ` data-id="${esc(x.id)}"`)}${btn('db-bo-phien', 'Bỏ bản khác', 1, ` data-id="${esc(x.id)}"`)}</div></div>`),
  ].join('');
  const SAY = { dang: 'Đang đồng bộ…', 'loi-mang': 'Chưa kết nối được. Bạn cứ học tiếp, trang tự gửi lại khi có mạng.', day: 'Máy hết chỗ lưu nên chưa nhận thêm được. Hãy tải bản sao lưu về, rồi xóa bớt dữ liệu trang khác.', 'ban-cu': 'Trang đang mở là bản cũ. Hãy tải lại trang để đồng bộ tiếp.', 'loi-trang': 'Đồng bộ đã dừng vì gặp lỗi. Tiến độ trên máy vẫn nguyên.', 'tam-tat': 'Đồng bộ đang tạm tắt. Tiến độ vẫn được lưu trên máy này.' };
  const state = () => {
    const i = sync.info(); if (!i) return '<p>Không đọc được tình trạng đồng bộ.</p>'; const p = sync.status.phase, off = !sync.on;
    if (leaving) return `<div class="peek"><h3>Đăng xuất?</h3><p>${i.pending ? `Còn ${num(i.pending)} thay đổi chưa gửi. Chúng vẫn nằm trên máy này và được gửi khi bạn đăng nhập lại.` : 'Mọi thay đổi đã gửi. Sau khi đăng xuất, trang hiện lại tiến độ lúc chưa đăng nhập.'}</p><div class="row">${btn('db-ra', 'Đăng xuất')}${i.pending === 0 ? btn('db-ra', 'Đăng xuất và xóa khỏi máy này', 1, ' data-quen="1"') : ''}${btn('db-o-lai', 'Ở lại', 1)}</div></div>`;
    if (wiping) return `<div class="peek"><h3>Xóa dữ liệu trên máy chủ?</h3><p>Dữ liệu của bạn trên máy chủ sẽ bị xóa hẳn, không lấy lại được. Tiến độ trên máy này vẫn còn, và đồng bộ sẽ tạm tắt.</p>${wrong()}<div class="row">${btn('db-o-lai', 'Giữ lại')}${btn('db-xoa-het', 'Xóa trên máy chủ', 1)}</div></div>`;
    const head = `<p>Tài khoản: <b>${esc(sync.email() || 'đang mở trên máy này')}</b></p>`;
    if (off) return head + '<p>Đồng bộ đang tắt trên trang này. Tiến độ của bạn vẫn lưu trên máy và học tiếp bình thường.</p><div class="row">' + btn('db-hoi-ra', 'Đăng xuất', 1) + '</div>';
    if (sync.expired() || p === 'dang-nhap-lai') return `${head}<p class="verdict bad"><b>!</b> Phiên đăng nhập đã hết. Bạn cứ học tiếp, đăng nhập lại thì trang gửi nốt.</p>${login()}<div class="row">${btn('db-hoi-ra', 'Đăng xuất', 1)}</div>`;
    if (i.ask && sync.remote === undefined && !asking) { asking = true; setTimeout(sync.compare); }
    if (i.ask) return `${head}<div class="peek"><h3>Dữ liệu trên máy chủ đã bị xóa hoặc làm mới ở nơi khác</h3><p>Trang đã dừng gửi và chưa đổi gì trên máy này. </p><p>Trong tài khoản: ${sync.remote ? count(sync.remote) + '.' : sync.remote === null ? 'chưa xem được, hãy kiểm tra mạng.' : 'đang xem…'}</p><p>Trên máy này: ${count(TT.sum(st()))}.</p>${wrong()}<div class="row">${btn('db-dot', 'Gửi lại tiến độ của máy này', 0, ' data-how="may-nay"')}${btn('db-dot', 'Theo máy chủ', 1, ' data-how="may-chu"')}</div><p>Theo máy chủ thì hoàn tác được một lần ở phần Khôi phục.</p></div>`;
    return `${head}<p role="status">${SAY[i.paused ? 'tam-tat' : p] || (i.pending ? `Còn ${num(i.pending)} thay đổi chờ gửi.` : i.pending === null ? 'Đang chờ gộp lại với tài khoản.' : p === 'xong' ? 'Đã đồng bộ.' : 'Sắp đồng bộ.')} ${i.paused ? '' : `Lần cuối: ${ago(i.last)}.`}${p === 'loi-trang' && sync.status.text ? ` Mã lỗi: ${esc(sync.status.text)}.` : ''}</p>
      ${i.stuck ? `<p class="verdict bad"><b>!</b> ${num(i.stuck)} mục chưa gửi được${i.quota ? ' vì tài khoản đã đầy' : ' vì quá lớn'}. Chúng vẫn nằm trên máy này.</p>` : ''}${i.skew ? '<p>Đồng hồ máy này đang lệch so với giờ thật. Hãy chỉnh lại để lịch ôn đúng ngày.</p>' : ''}${wrong()}${picks(i)}
      ${i.guest ? `<div class="peek"><p>Máy này có phần học lúc chưa đăng nhập mà tài khoản chưa có.</p><div class="row">${btn('db-them', 'Nhập phần đó vào tài khoản', 1)}</div></div>` : ''}
      <div class="row">${i.paused ? btn('db-bat', 'Bật lại đồng bộ') : btn('db-ngay', i.stuck || p === 'loi-trang' ? 'Thử lại' : 'Đồng bộ ngay')}${i.paused ? '' : btn('db-tat', 'Tạm tắt', 1)}${btn('db-hoi-ra', 'Đăng xuất', 1)}</div><div class="row">${btn('db-hoi-xoa', 'Xóa dữ liệu trên máy chủ', 1)}</div>`;
  };
  const body = () => `<h2 id="db-ten" tabindex="-1">Học trên nhiều máy</h2>${sync.uid ? state() : sync.signedIn() ? choose() : login()}`;
  const draw = force => { const el = $('#dong-bo'); if (!el || (!force && el.contains(document.activeElement) && document.activeElement.matches('input'))) return; const act = el.contains(document.activeElement) && document.activeElement.dataset.act; el.innerHTML = body(); if (act) ($(`[data-act="${act}"]:not(:disabled)`, el) || $('#db-ten')).focus({ preventScroll: true }); };
  const work = async (fn, done) => { if (busy) return; busy = true; error = ''; draw(true); let r; try { r = await fn(); } catch { r = { error: 'Chưa làm được. Hãy thử lại.' }; } busy = false; error = r?.error || ''; if (!error) done?.(r); draw(true); if (error) say(error); };
  const sendCode = () => { const to = email.trim(); if (!/^\S+@\S+\.\S+$/.test(to)) { error = 'Địa chỉ email không đúng.'; return draw(true); } return work(() => sync.sendCode(to), () => { sent = to; code = ''; say('Đã gửi mã. Hãy mở hộp thư, xem cả mục thư rác.'); }).then(() => $('#db-ma')?.focus()); };
  const enter = () => { if (!/^\d{4,10}$/.test(code.trim())) { error = 'Mã gồm các chữ số trong email.'; return draw(true); } return work(() => sync.verify(sent, code.trim()), () => { sent = code = ''; }); };
  const back = () => { leaving = wiping = false; error = ''; draw(true); };
  return {
    syncPart: () => { if (!sync.uid && sync.signedIn() && !sync.waiting && sync.status.phase === 'nghi') setTimeout(() => sync.preview()); return `<section id="dong-bo" aria-labelledby="db-ten">${body()}</section>`; },
    syncDraw: draw, syncError: t => { error = t; draw(true); },
    input: el => { if (el.id === 'db-email') email = el.value; if (el.id === 'db-ma') code = el.value; },
    act: {
      'db-gui': sendCode, 'db-vao': enter, 'db-lai': () => { sent = code = error = ''; draw(true); $('#db-email')?.focus(); }, 'db-google': () => work(sync.google),
      'db-xem': () => work(sync.preview), 'db-thoi': () => work(() => sync.signOut(false)), 'db-chon': b => work(() => sync.choose(b.dataset.how === 'nhap')),
      'db-ngay': () => work(sync.retry), 'db-tat': () => work(() => sync.pause(true)), 'db-bat': () => work(() => sync.pause(false)),
      'db-hoi-ra': () => { leaving = true; draw(true); }, 'db-hoi-xoa': () => { wiping = true; draw(true); }, 'db-o-lai': back, 'db-ra': b => work(() => sync.signOut(!!b.dataset.quen)),
      'db-xoa-het': () => work(sync.wipe, () => { wiping = false; say('Đã xóa dữ liệu trên máy chủ.'); }), 'db-dot': b => work(() => sync.answer(b.dataset.how)), 'db-them': () => work(sync.addGuest, () => say('Đã nhập. Trang đang gửi lên tài khoản.')),
      'db-ghi-chu': b => { const n = sync.info()?.notes.find(x => x.word === b.dataset.w); if (!n) return draw(true); const seen = [...b.closest('.peek').querySelectorAll('.ban')].map(p => p.textContent); return work(() => sync.pickNote(n.word, b.dataset.i === 'het' ? seen.join('\n') : seen[+b.dataset.i], seen)); },
      'db-phien': b => work(() => sync.pickRun(b.dataset.id)), 'db-bo-phien': b => work(() => sync.dropRun(b.dataset.id)),
    },
    enterKey: el => (el.id === 'db-email' ? sendCode() : el.id === 'db-ma' ? enter() : null),
  };
});

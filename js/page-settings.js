/* Màn Cài đặt: sao lưu, khôi phục, cách học, xóa tiến độ. Kiểm tra file và ghi đè nằm ở store.js. */
globalThis.TT.PAGES.push(ui => {
  const { TT, $, store, main, say, today, st, num, head, select } = ui;
  /* ---------- Cài đặt ---------- */
  let ticket = 0, snapshot, undoStamp, ready = null; // bản sao lưu đã kiểm tra, chờ người học chọn gộp hay thay
  const sumText = x => [`${x.done} bài đã xong`, `${x.words} từ trong lịch ôn`, `${x.days} ngày học`, `${x.tests} lượt kiểm tra`, `${x.wrong} lỗi sai`, `${x.notes} ghi chú`, `${x.fav} từ yêu thích`, `${x.writing} lượt luyện chữ`, `${x.pieces} lượt chọn mảnh`, `${x.fills} lượt điền chữ`].join(', ');
  const settings = () => {
    ticket++; undoStamp = store.undoStamp(); ready = null; const used = store.size(), s = st();
    main.innerHTML = head('Cài đặt', ui.sync?.on && ui.sync.uid ? 'Mọi thứ bạn học được lưu trên trình duyệt này và trong tài khoản của bạn.' : 'Mọi thứ bạn học được lưu ngay trên trình duyệt này, không gửi đi đâu cả.') + `<div class="band part settings" id="phan" tabindex="-1">
      ${ui.syncPart()}<section><h2>Sao lưu</h2><p>Đổi máy, đổi trình duyệt hay xóa dữ liệu trình duyệt thì tiến độ sẽ mất. Thỉnh thoảng hãy tải một bản về giữ.</p><p>Trên máy đang có: ${sumText(TT.sum(s))}.</p><div class="row"><button class="btn" data-act="save-file">Tải bản sao lưu</button></div></section>
      <section><h2>Khôi phục</h2><p>Chọn file sao lưu đã tải. Trang kiểm tra file và cho bạn xem trước, chưa thay đổi gì ngay.</p>${ui.sync?.on && ui.sync.uid ? '<p>Đang đồng bộ: nhập, thay hay hoàn tác xong thì trang vẫn gộp lại với tiến độ trong tài khoản.</p>' : ''}<label class="file"><span>File sao lưu</span><input type="file" id="chon-file" accept=".json,application/json"></label><div id="xem-truoc" role="status"></div>${store.canUndo() ? '<div class="row"><button class="btn quiet" data-act="undo-file">Hoàn tác lần khôi phục gần nhất</button></div>' : ''}</section>
      <section><h2>Cách học</h2><div class="bar"><button class="switch" data-act="pinyin" aria-pressed="${s.pinyin}">Hiện pinyin</button></div><div class="filters">${select('cd-phut', 'Thời gian học mỗi ngày', [5, 10, 15, 30, 60].map(m => [String(m), `${m} phút`]), String(s.set.min))}${select('cd-toc', 'Tốc độ nghe', [['0.75', 'Chậm 0,75x'], ['1', 'Vừa 1x'], ['1.25', 'Nhanh 1,25x']], String(s.set.speed))}</div></section>
      <section><h2>Dung lượng</h2><p>${store.persistent && !store.runs.late().length ? `Đang dùng khoảng ${num(Math.max(1, Math.round(used / 1000)))} nghìn ký tự. Trình duyệt thường cho mỗi trang khoảng 5 triệu, riêng Safari có thể chỉ khoảng một nửa.` : store.full || store.persistent ? 'Trình duyệt đã hết chỗ lưu. Hãy tải bản sao lưu về trước, rồi xóa bớt dữ liệu trang khác.' : 'Trình duyệt đang chặn lưu dữ liệu, có thể do chế độ ẩn danh. Đóng trang là mất tiến độ.'}</p></section>
      <section><h2>Xóa tiến độ</h2><p>Xóa hết và học lại từ đầu. Nên tải bản sao lưu trước.</p><div class="row"><button class="btn quiet" data-act="ask-reset">Xóa tiến độ</button></div></section></div>`;
  };
  const preview = text => {
    const box = $('#xem-truoc'), r = store.check(text); ready = r.data || null;
    if (r.error) { box.innerHTML = `<p class="verdict bad"><b>!</b> ${r.error} Dữ liệu trên máy vẫn nguyên.</p>`; return; }
    snapshot = store.snapshot();
    const i = r.info, empty = snapshot === JSON.stringify({ state: TT.blank(), runs: {} });
    box.innerHTML = `<div class="peek"><h3>File này có gì</h3><p>${i.at ? `Tạo lúc ${new Date(i.at).toLocaleString('vi-VN')}. ` : ''}Gồm ${sumText(i)}.</p>${i.lost ? `<p>Có ${i.lost} mục sai định dạng nên sẽ bỏ qua.</p>` : ''}<p>Trên máy đang có: ${sumText(TT.sum(st()))}.</p><p>${empty ? '' : 'Gộp thì giữ cả hai bên, nhập lại nhiều lần cũng không bị nhân đôi. Thay thì bỏ dữ liệu đang có trên máy. '}Cách nào cũng hoàn tác được một lần.</p>
      <div class="row"><button class="btn" data-act="load-file" data-how="${empty ? 'thay' : 'gop'}">${empty ? 'Khôi phục' : 'Gộp vào dữ liệu đang có'}</button>${empty ? '' : '<button class="btn quiet" data-act="load-file" data-how="thay">Thay dữ liệu đang có</button>'}</div></div>`;
  };
  // Kiểm tra lại bản xem trước và mã hoàn tác bên trong cùng khóa ghi.
  const transaction = async fn => {
    const current = ticket;
    try { await store.exclusive(() => { if (current === ticket) fn(); }); }
    catch { say('Không lấy được quyền ghi dữ liệu. Hãy thử lại.'); }
  };
  const after = (r, text) => { if (r.error) return say(r.error); ui.badge(); if (TT.route(location.hash).view !== 'settings') { ui.heed(); return say(text); } /* đã sang màn khác trong lúc chờ khóa: không vẽ đè */ settings(); say(text); $('h1', main).focus({ preventScroll: true }); scrollTo(0, 0); };
  return {
    settings,
    change: el => {
      if (el.id === 'cd-toc') { store.update(s => { s.set.speed = +el.value; }); say('Đã đổi tốc độ nghe.'); }
      if (el.id === 'chon-file') {
        const seq = ++ticket, f = el.files[0], box = $('#xem-truoc');
        ready = null; box.textContent = '';
        if (!f) return;
        if (f.size > TT.BACKUP_LIMIT) { box.textContent = 'File quá lớn, không phải bản sao lưu của trang này.'; return; }
        const show = text => { if (ticket === seq && el.isConnected) preview(text); };
        f.text().then(show, () => show(''));
      }
    },
    act: {
      'save-file': () => {
        const file = new Blob([JSON.stringify(store.pack())], { type: 'application/json' });
        if (file.size > TT.BACKUP_LIMIT) return say('Bản sao lưu vượt 64 MiB. Trang chưa tạo file vì không thể nhập lại.');
        const url = URL.createObjectURL(file), a = document.createElement('a');
        a.href = url; a.download = `tieng-trung-${today()}.json`; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000); say('Đã tạo bản sao lưu. Hãy giữ file ở chỗ dễ tìm.');
      },
      'load-file': b => {
        const how = b.dataset.how;
        const valid = () => {
          if (!ready) return false;
          if (how !== 'thay' || snapshot === store.snapshot()) return true;
          ready = null; $('#chon-file').value = '';
          $('#xem-truoc').textContent = 'Tiến độ đã thay đổi sau khi xem trước. Hãy chọn lại file để kiểm tra trước khi thay thế.';
          return false;
        };
        if (valid()) return transaction(() => {
          if (valid()) after(store.restore(ready, how), how === 'gop' ? 'Đã gộp xong.' : 'Đã khôi phục xong.');
        });
      },
      'undo-file': () => transaction(() => after(store.undo(undoStamp), 'Đã trả lại dữ liệu trước lần khôi phục.')),
    },
  };
});

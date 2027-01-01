/* Màn Từ vựng: tìm, lọc, trang riêng của từng từ, yêu thích, ghi chú, danh sách luyện riêng. */
globalThis.TT.PAGES.push(ui => {
  const { TT, $, store, main, sentence, hv, listen, byId, ALL, levelOf, PEN, today, st, num, short, vnDay, head, select, fold } = ui;
  /* ---------- Từ vựng ---------- */
  const F = { q: '', level: '', hsk: '', hsk3: '', lesson: '', state: '', group: '', type: '', show: 40 };
  const FNAMES = { 'tv-cap': 'level', 'tv-hsk': 'hsk', 'tv-hsk3': 'hsk3', 'tv-bai': 'lesson', 'tv-nho': 'state', 'tv-nhom': 'group', 'tv-loai': 'type' };
  const HSK = [['', 'Tất cả'], ['1', 'HSK 1'], ['2', 'HSK 2'], ['3', 'HSK 3'], ['0', 'Ngoài ba cấp đầu']];
  const found = () => TT.searchWords(F.q).filter(w => (!F.type || TT.typeOf(w) === F.type) && (!F.level || w.level === F.level) && (!F.hsk || String(TT.INFO[w.zh]?.[0] || 0) === F.hsk) && (!F.hsk3 || (F.hsk3 === '0' ? !TT.newLevels(w.zh).length : TT.newLevels(w.zh).includes(+F.hsk3))) && (!F.lesson || TT.lessonOf(w.zh).id === F.lesson) && (!F.state || TT.wordState(w.zh, st()) === F.state) && (!F.group || (F.group === 'fav' ? st().fav.includes(w.zh) : F.group === 'mine' ? st().mine.includes(w.zh) : !!st().notes[w.zh])));
  const star = zh => { const on = st().fav.includes(zh); return `<button class="star" data-act="fav" data-w="${zh}" aria-pressed="${on}" aria-label="Yêu thích ${zh}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.700 5.700 6.300.8-4.600 4.300 1.200 6.200L12 17l-5.600 3 1.200-6.200L3 9.500l6.300-.8z"/></svg></button>`; };
  const results = () => {
    // Có gõ chữ thì tìm cả trong kho cụm từ. Bên nào trùng khớp thì đứng trước.
    const only = F.type === 'cum' || F.type === 'cau', ps = (F.q.trim() || only) && !['don', 'ghep'].includes(F.type) && TT.PHRASES ? TT.searchPhrases(F.q).filter(r => !only || r.x.kind === F.type) : [];
    if (only) return `<p class="count" role="status">${ps.length ? `${ps.length} ${F.type === 'cum' ? 'cụm từ' : 'câu giao tiếp'}` : TT.PHRASES ? 'Không có cụm nào khớp. Thử gõ ít chữ hơn.' : 'Đang tải kho cụm từ…'}</p>${ui.phraseList()(ps.map(r => r.x))}`;
    const lines = ps.slice(0, 5).map(r => r.x), box = lines.length ? `<section class="found"><h2>Cụm từ và câu giao tiếp</h2>${ui.phraseList()(lines)}${ps.length > 5 ? `<p><button class="link" data-act="dict-phrases">Xem cả ${ps.length} cụm</button></p>` : ''}</section>` : '', list = wordList(ps.length);
    return ps[0]?.s >= 90 ? box + `<h2 class="found-h">Từ vựng</h2>${list}` : list + box;
  };
  const wordList = other => {
    const ws = found(), more = ws.length > F.show; if (!ws.length && other) return '<p class="count" role="status">Không có từ đơn lẻ nào khớp, nhưng có cụm từ giao tiếp.</p>';
    return `<p class="count" role="status">${ws.length ? `${num(ws.length)} từ` : 'Không có từ nào khớp. Thử gõ ít chữ hơn, hoặc bỏ bớt bộ lọc.'}</p><ul class="dict">${ws.slice(0, F.show).map(w => { const s = TT.wordState(w.zh, st()); return `<li>${listen({ word: w.zh }, 'Nghe ' + w.zh)}<a href="#tu-vung/${encodeURIComponent(w.zh)}"><b lang="zh-Hans">${w.zh}</b><span class="py" lang="zh-Latn">${w.py}</span><span class="vi">${w.vi}</span></a><span class="ws ${s}">${TT.WORD_STATES[s]}</span>${star(w.zh)}</li>`; }).join('')}</ul>${more ? `<button class="btn quiet" data-act="dict-more">Xem thêm ${Math.min(40, ws.length - F.show)} từ</button>` : ''}`;
  };
  const dict = zh => {
    if (zh) return wordPage(byId[zh]);
    const ls = TT.LESSONS.filter(l => !F.level || l.level === F.level), mine = st().mine.length;
    main.innerHTML = head('Từ vựng', `${num(ALL.length)} từ của cả ba cấp. Tìm bằng chữ Hán, pinyin, nghĩa tiếng Việt hoặc âm Hán Việt.`) + `<div class="band part" id="phan" tabindex="-1">${ui.tabs()('tu')}
      <label class="search"><span>Tìm từ hoặc câu</span><input id="tv-tim" type="search" placeholder="水, shuǐ, shui3, nước, nuoc" autocomplete="off" autocapitalize="off" spellcheck="false"></label>
      ${fold(F.level || F.hsk || F.hsk3 || F.lesson || F.state || F.group || F.type, `${select('tv-loai', 'Loại', [['', 'Tất cả'], ...Object.entries(TT.TYPES)], F.type)}${select('tv-cap', 'Cấp trên trang', [['', 'Mọi cấp'], ...TT.LEVELS.slice(1).map(v => [v.id, v.name])], F.level)}${select('tv-hsk3', 'HSK mới (3.0)', HSK, F.hsk3)}${select('tv-hsk', 'HSK cũ (2.0)', HSK, F.hsk)}${select('tv-bai', 'Bài', [['', 'Mọi bài'], ...ls.map(l => [l.id, `${levelOf(l.level).name}, bài ${l.no}: ${l.title}`])], F.lesson)}${select('tv-nho', 'Trạng thái', [['', 'Mọi trạng thái'], ...Object.entries(TT.WORD_STATES)], F.state)}${select('tv-nhom', 'Nhóm của tôi', [['', 'Tất cả'], ['fav', 'Yêu thích'], ['mine', 'Danh sách luyện riêng'], ['note', 'Có ghi chú']], F.group)}`)}
      ${mine ? `<div class="row"><a class="btn" href="#on-tap/rieng">Luyện danh sách riêng (${mine} từ)</a></div>` : ''}<div id="ket-qua">${results()}</div></div>`;
    $('#tv-tim').value = F.q;
    if (!TT.PHRASES) TT.needPhrases().then(() => { const box = $('#ket-qua'); if (box && $('#tv-tim') && (F.q || F.type)) box.innerHTML = results(); }).catch(() => {}); // mất mạng thì vẫn tra được từ
  };
  let index; // từ → các câu có từ đó, dựng một lần khi cần
  const uses = zh => {
    if (!index) { index = {}; for (const l of TT.LESSONS) { const seen = new Set(); for (const x of [...l.words.map(w => w.ex), ...(l.review || []).map(r => r.ex), ...l.grammar.flatMap(g => g.ex), ...l.dialog.lines.map(d => d.slice(1)), ...l.skills.read, ...l.skills.hear.map(d => d.slice(1))]) { if (seen.has(x[0])) continue; seen.add(x[0]); for (const t of new Set(x[0].split(' ').map(TT.bare))) (index[t] ||= []).push([l, x]); } } }
    return index[zh] || [];
  };
  // Từ có nhiều nghĩa, cách đọc hoặc cấp trong đề cương HSK 3.0 thì nói rõ từng nghĩa, kể cả nghĩa trang chưa dạy.
  const senses = w => { const x = TT.SENSES?.[w.zh], go = id => `<a href="#${id}">${short(TT.LESSONS.find(l => l.id === id))}</a>`; return !x ? '' : `<h2>Các nghĩa trong HSK mới</h2><ul class="senses">${x.map(([py, pos, vi, level, how, at]) => `<li><span><b lang="zh-Latn">${py}</b> ${vi} (${pos})</span><span>HSK ${level}. ${how === 3 ? `Thẻ từ này dạy, ${go(at)}` : how === 2 ? `Giảng thêm ở ${go(at)}` : how === 1 ? `Mới nhắc nghĩa ở ${go(at)}, chưa có câu mẫu` : 'Trang chưa dạy nghĩa này'}</span></li>`).join('')}</ul>`; };
  const LV = { tot: 'Tốt', tam: 'Tạm được', yeu: 'Còn yếu' };
  const wordPage = w => {
    const l = TT.lessonOf(w.zh), c = st().cards[w.zh], s = TT.wordState(w.zh, st()), [hsk, pos] = TT.INFO[w.zh] || [], us = uses(w.zh), ls = [...new Set(us.map(u => u[0]))], mine = st().mine.includes(w.zh), h = st().words[w.zh];
    const own = [w.ex, ...us.map(u => u[1]).filter(x => x[0] !== w.ex[0]).sort((a, b) => a[0].length - b[0].length).slice(0, 5)], bad = TT.mistakes(st()).filter(x => x.q.word === w.zh).length;
    const facts = [['Loại', TT.typeOf ? TT.TYPES[TT.typeOf(w)] : ''], ['Từ loại', TT.SENSES?.[w.zh] ? '' : pos], ['HSK mới (3.0)', TT.newLevels(w.zh).map(n => `HSK ${n}`).join(', ') || 'Ngoài ba cấp đầu'], ['HSK cũ (2.0)', hsk ? `HSK ${hsk}` : 'Ngoài ba cấp đầu'], ['Dạy ở', `<a href="#${l.id}">${short(l)}: ${l.title}</a>`], ['Trạng thái', TT.WORD_STATES[s]], ['Lần ôn tới', c ? (c.due <= today() ? 'Hôm nay' : ui.dayText(c.due)) : 'Chưa vào lịch ôn'], ...(h ? [['Gặp lần đầu', vnDay(h.a)], ['Đúng liên tiếp', `${h.run} lần`]] : [])].filter(x => x[1]);
    main.innerHTML = `<header class="plate"><div><a href="#tu-vung">Về Từ vựng</a><h1 tabindex="-1" class="wordname"><span lang="zh-Hans">${w.zh}</span> <span lang="zh-Latn">${w.py}</span></h1><p>${w.vi}</p></div></header><div class="band part wordpage" id="phan" tabindex="-1">
      <div class="row">${listen({ word: w.zh }, 'Nghe từ ' + w.zh)}<button class="btn quiet" data-act="strokes" data-w="${w.zh}">${PEN}Xem nét, tự viết</button><button class="btn quiet" data-act="mine" data-w="${w.zh}" aria-pressed="${mine}">${mine ? 'Bỏ khỏi danh sách luyện' : 'Thêm vào danh sách luyện'}</button>${star(w.zh)}</div>
      ${hv(w)}<dl class="board">${facts.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>
      ${senses(w)}<h2>Bạn nhớ từ này tới đâu</h2><dl class="board">${TT.ability(w.zh, st()).map(a => `<div><dt>${a.name}</dt><dd>${a.level ? `${LV[a.level]}, đúng ${a.r} trên ${a.n}` : a.n ? `Mới ${a.n} lần, chưa đủ để đánh giá` : 'Chưa kiểm tra'}</dd></div>`).join('')}</dl>${bad ? `<p><a href="#loi-sai">Bạn còn ${bad} lỗi chưa khắc phục với từ này</a></p>` : ''}
      <h2>Câu có từ này</h2><div class="exs">${own.map(sentence).join('')}</div>
      <h2>Bài có dùng từ này</h2><ul class="links">${ls.slice(0, 12).map(x => `<li><a href="#${x.id}">${short(x)}: ${x.title}</a></li>`).join('')}</ul>${ls.length > 12 ? `<p class="hint">Và ${ls.length - 12} bài khác.</p>` : ''}
      <label class="note-in"><h2>Ghi chú của bạn</h2><textarea id="ghi-chu" data-w="${w.zh}" rows="3" maxlength="1000" placeholder="Mẹo nhớ, câu tự đặt…"></textarea></label><p class="hint" id="da-ghi" role="status">Ghi chú tự lưu${ui.sync?.on && ui.sync.uid ? '' : ' trên máy này'}.</p></div>`;
    $('#ghi-chu').value = $('#ghi-chu').dataset.was = st().notes[w.zh] || '';
  };

  let noteT, searchT;
  const saveNote = el => { clearTimeout(noteT); const v = el.value.trim() ? el.value : ''; if (store.setNote(el.dataset.w, v, el.dataset.was)) el.dataset.was = v; const p = $('#da-ghi'); if (p) p.textContent = store.persistent ? 'Đã lưu ghi chú.' + (ui.sync?.info()?.notes.some(x => x.word === el.dataset.w) || (st().notes[el.dataset.w] || '') !== v ? ' Máy khác có một bản khác của ghi chú này, xem và chọn ở Cài đặt.' : '') : 'Chưa lưu được, trình duyệt đang chặn hoặc hết chỗ.'; };
  const toggle = (k, zh) => store.update(s => { s[k] = s[k].includes(zh) ? s[k].filter(x => x !== zh) : [...s[k], zh]; });
  return {
    dict,
    input: el => {
      if (el.id === 'tv-tim') { clearTimeout(searchT); searchT = setTimeout(() => { F.q = el.value; F.show = 40; const box = $('#ket-qua'); if (box) box.innerHTML = results(); }, 120); }
      if (el.id === 'ghi-chu') { clearTimeout(noteT); noteT = setTimeout(() => saveNote(el), 500); }
    },
    change: el => {
      if (el.id === 'ghi-chu') saveNote(el);
      if (FNAMES[el.id]) { F[FNAMES[el.id]] = el.value; F.show = 40; if (el.id === 'tv-cap') { F.lesson = ''; dict(); $('#tv-cap').focus(); } else $('#ket-qua').innerHTML = results(); }
    },
    act: {
      'dict-more': () => { const n = F.show; F.show += 40; $('#ket-qua').innerHTML = results(); $(`.dict li:nth-child(${n + 1}) a`)?.focus({ preventScroll: true }); },
      'dict-phrases': () => { const x = $('.phrases').closest('section'); x.outerHTML = `<section class="found"><h2>Cụm từ và câu giao tiếp</h2>${ui.phraseList()(TT.searchPhrases(F.q).map(r => r.x))}</section>`; },
      fav: b => { toggle('fav', b.dataset.w); b.setAttribute('aria-pressed', st().fav.includes(b.dataset.w)); },
      mine: b => { toggle('mine', b.dataset.w); const on = st().mine.includes(b.dataset.w); b.setAttribute('aria-pressed', on); b.textContent = on ? 'Bỏ khỏi danh sách luyện' : 'Thêm vào danh sách luyện'; },
    },
  };
});

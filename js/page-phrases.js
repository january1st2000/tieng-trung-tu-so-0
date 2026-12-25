/* Màn Cụm từ giao tiếp: theo tình huống, tìm, và trang riêng của từng cụm. */
globalThis.TT.PAGES.push(ui => {
  const { TT, $, main, sentence, line, listen, lessonOf, short, head, select } = ui;
  const P = { q: '', group: '', kind: '' }, name = id => TT.PHRASE_GROUPS.find(g => g[0] === id)?.[1] || '';
  const tabs = on => `<nav class="bar tabs" aria-label="Loại tra cứu"><a class="switch" href="#tu-vung"${on === 'tu' ? ' aria-current="page"' : ''}>Từ vựng</a><a class="switch" href="#cum-tu"${on === 'cum' ? ' aria-current="page"' : ''}>Cụm từ giao tiếp</a></nav>`;
  const row = x => `<li>${listen({ sentence: x.zh }, `Nghe ${x.zh.replace(/ /g, '')}`)}<a href="#cum-tu/${x.id}"><b lang="zh-Hans">${x.zh.replace(/ /g, '')}</b><span class="py" lang="zh-Latn">${x.py.split(' ').map(TT.showPy).join(' ')}</span><span class="vi">${x.vi}</span></a><span class="ws">${TT.TYPES[x.kind]}</span></li>`;
  const list = xs => `<ul class="dict phrases">${xs.map(row).join('')}</ul>`;
  const found = () => TT.searchPhrases(P.q).map(r => r.x).filter(x => (!P.group || x.group.includes(P.group)) && (!P.kind || x.kind === P.kind));
  const results = () => {
    const xs = found(), all = !xs.length && (P.group || P.kind) ? TT.searchPhrases(P.q).length : 0;
    if (all) return `<p class="count" role="status">Không có trong phần đang lọc.</p><button class="btn quiet" data-act="ct-bo">Xem ${all} cụm khớp trong cả kho</button>`;
    const n = `<p class="count" role="status">${xs.length ? `${xs.length} cụm` : 'Không có cụm nào khớp. Thử gõ ít chữ hơn, hoặc bỏ bớt bộ lọc.'}</p>`;
    if (P.q.trim() || P.group) return n + list(xs);
    return n + TT.PHRASE_GROUPS.map(([id, t]) => { const g = xs.filter(x => x.group[0] === id); return g.length ? `<section><h2>${t}</h2>${list(g)}</section>` : ''; }).join('');
  };
  const wait = async draw => { // kho tải riêng nên có thể phải chờ, hoặc mất mạng
    if (!TT.PHRASES) { const here = location.hash; main.innerHTML = head('Cụm từ giao tiếp', 'Đang tải kho cụm từ…'); try { await TT.needPhrases(); } catch { if (location.hash === here) main.innerHTML = head('Cụm từ giao tiếp', 'Không tải được kho cụm từ. Kiểm tra mạng rồi thử lại.') + '<div class="band"><button class="btn" data-act="again">Thử lại</button></div>'; return; } if (location.hash !== here) return; }
    draw();
  };
  const phrases = r => wait(() => {
    const x = TT.PHRASES.find(p => p.id === r.phrase); if (x) return one(x);
    if (r.group !== undefined) P.group = name(r.group) ? r.group : '';
    main.innerHTML = head('Cụm từ giao tiếp', `${TT.PHRASES.length} cụm từ và câu dùng hằng ngày, chia theo ${TT.PHRASE_GROUPS.length} tình huống. Phần này để tra và luyện nói, không tính vào số từ HSK.`) + `<div class="band part" id="phan" tabindex="-1">${tabs('cum')}
      <label class="search"><span>Tìm cụm từ</span><input id="ct-tim" type="search" placeholder="你好, nǐ hǎo, ni3 hao3, xin chào" autocomplete="off" autocapitalize="off" spellcheck="false"></label>
      <div class="filters">${select('ct-nhom', 'Tình huống', [['', 'Mọi tình huống'], ...TT.PHRASE_GROUPS], P.group)}${select('ct-loai', 'Loại', [['', 'Cụm từ và câu'], ['cum', TT.TYPES.cum], ['cau', TT.TYPES.cau]], P.kind)}</div><div id="ket-qua">${results()}</div></div>`;
    $('#ct-tim').value = P.q;
  });
  const one = x => {
    const l = lessonOf(x.lesson), facts = [['Loại', TT.TYPES[x.kind]], ['Mức lịch sự', TT.POLITE[x.polite]], ['Tình huống', x.group.map(g => `<a href="#cum-tu/nhom/${g}">${name(g)}</a>`).join('')], ['Bài liên quan', l ? `<a href="#${l.id}">${short(l)}: ${l.title}</a>` : '']].filter(f => f[1]);
    main.innerHTML = `<header class="plate"><div><a href="#cum-tu">Về Cụm từ giao tiếp</a><h1 tabindex="-1" class="wordname phrase"><span lang="zh-Hans">${x.zh.replace(/ /g, '')}</span> <span lang="zh-Latn">${x.py.split(' ').map(TT.showPy).join(' ')}</span></h1><p>${x.vi}</p></div></header><div class="band part wordpage" id="phan" tabindex="-1">
      ${sentence([x.zh, x.py, x.vi])}<h2>Dùng khi nào</h2><p>${x.when}</p><dl class="board">${facts.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>
      ${x.parts?.length ? `<h2>Nghĩa từng phần</h2><dl class="ab parts">${x.parts.map(([z, v]) => `<div><dt><b lang="zh-Hans">${z}</b></dt><dd>${v}</dd></div>`).join('')}</dl>` : ''}
      ${x.reply?.length ? `<h2>Thường được đáp lại</h2><div class="exs">${x.reply.map(sentence).join('')}</div>` : ''}
      ${x.talk?.length ? `<h2>Trong hội thoại</h2><ol class="talk">${x.talk.map(([who, ...s]) => `<li class="${who === 'A' ? 'a' : 'b'}">${sentence(s)}</li>`).join('')}</ol>` : ''}
      <p class="hint">Pinyin ghi theo thanh gốc của từng chữ. Hai thanh 3 đi liền thì chữ trước đọc thành thanh 2, ví dụ nǐ hǎo nói thành ní hǎo.</p></div>`;
  };
  let t;
  return {
    act: { 'ct-bo': () => { P.group = P.kind = ''; $('#ct-nhom').value = $('#ct-loai').value = ''; $('#ket-qua').innerHTML = results(); $('#ct-tim').focus({ preventScroll: true }); } },
    phrases, phraseList: list, tabs,
    input: el => { if (el.id === 'ct-tim') { clearTimeout(t); t = setTimeout(() => { P.q = el.value; const box = $('#ket-qua'); if (box) box.innerHTML = results(); }, 120); } },
    change: el => { if (el.id === 'ct-nhom') P.group = el.value; else if (el.id === 'ct-loai') P.kind = el.value; else return; $('#ket-qua').innerHTML = results(); },
  };
});

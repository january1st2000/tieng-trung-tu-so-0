/* Phần dùng chung của các màn phụ. Mỗi màn là một file page-*.js, tự ghi tên vào TT.PAGES. */
globalThis.TT.PAGES = [];
globalThis.TT.createPages = ui => {
  const TT = globalThis.TT, { store, PATH, levelOf } = ui;
  const today = () => TT.today(), st = () => store.state, num = n => n.toLocaleString('vi-VN');
  const lessonOf = id => PATH.find(l => l.id === id), short = l => `${levelOf(l.level).name}${l.no ? `, bài ${l.no}` : ''}`;
  const dm = d => { const [, m, x] = d.split('-'); return `${+x}/${+m}`; }, vnDay = d => { const [y, m, x] = d.split('-'); return `${+x}/${+m}/${y}`; };
  const time = s => { const m = Math.round(s / 60); return m < 60 ? `${m} phút` : `${Math.floor(m / 60)} giờ${m % 60 ? ` ${m % 60} phút` : ''}`; };
  const head = (t, p, back = '') => `<header class="plate flat"><div>${back}<h1 tabindex="-1">${t}</h1><p>${p}</p></div></header>`;
  const options = (list, now) => list.map(([v, n]) => `<option value="${v}"${v === now ? ' selected' : ''}>${n}</option>`).join('');
  const select = (id, label, list, now) => `<label class="pickone"><span>${label}</span><select id="${id}" data-filter="${id}">${options(list, now)}</select></label>`;
  // Trên điện thoại bộ lọc gập lại để danh sách hiện ngay; đang lọc thì mở sẵn.
  const fold = (on, body) => `<details class="fold"${on || matchMedia('(min-width: 761px)').matches ? ' open' : ''}><summary>Bộ lọc</summary><div class="filters">${body}</div></details>`;
  const LEVELS = () => [['', 'Mọi cấp'], ...TT.LEVELS.map(v => [v.id, v.name])];

  /* ---------- Bộ đếm tiến độ ---------- */
  const tally = pg => `<dl class="tally"><div><dt>Tổng tiến độ</dt><dd>${pg.total.done}/${pg.total.all} bài</dd></div>${pg.levels.map(v => `<div><dt>${v.name}</dt><dd>${v.done}/${v.all}</dd></div>`).join('')}</dl>`;

  const kit = { ...ui, TT, today, st, num, lessonOf, short, dm, vnDay, time, head, select, fold, LEVELS, tally };
  kit.phraseList = () => out.phraseList; kit.tabs = () => out.tabs; kit.syncPart = () => out.syncPart?.() || ''; kit.sessionLines = (...a) => out.sessionLines(...a); // mảnh của màn này dùng ở màn khác
  const all = TT.PAGES.map(f => f(kit)), each = k => el => { for (const p of all) p[k]?.(el); };
  const out = Object.assign({ tally }, ...all, { input: each('input'), change: each('change'), act: Object.assign({}, ...all.map(p => p.act)) });
  return out;
};

/* Tranh vẽ: chữ Hán bằng nét thật, căn nhà của từng bài và cảnh phố ở trang chủ. Tất cả là SVG. */
{
  const TT = (globalThis.TT = globalThis.TT || {});

  // Nét chữ của trang chủ và Làm quen có sẵn, từ của từng cấp nằm ở file riêng (TT.NETS), gặp chữ nào thiếu mới tải.
  const loading = {};
  TT.addStrokes = more => {
    Object.assign(TT.STROKES, more);
    for (const e of document.querySelectorAll('text[data-net]')) { const [c, x, y, s, fill, cls] = e.dataset.net.split('|'); if (TT.STROKES[c]) e.outerHTML = TT.glyph(c, +x, +y, +s, fill, cls); }
  };
  // Trả về Promise: xong khi mọi chữ trong text đã có nét, lỗi khi không tải được.
  TT.needStrokes = text => {
    const files = Object.keys(TT.NETS).filter(k => [...text].some(c => !TT.STROKES[c] && TT.NETS[k].includes(c)));
    const all = Promise.all(files.map(k => (loading[k] ||= new Promise((ok, no) => {
      const s = document.createElement('script'); s.src = `js/strokes-${k}.js`; s.onload = ok; s.onerror = () => { delete loading[k]; s.remove(); no(Error('Không tải được nét chữ')); }; document.head.append(s);
    }))));
    all.catch(() => {}); return all;
  };

  // Lần mở đầu tiên: để bài học hiện đủ chữ đã rồi mới tải nét, mạng chậm không phải chờ.
  let calm; const shown = () => (calm ||= (document.readyState === 'complete' ? Promise.resolve() : new Promise(ok => addEventListener('load', ok))).then(() => document.fonts?.ready).then(() => new Promise(ok => setTimeout(ok, 300))));
  // Một chữ, vẽ từ dữ liệu nét. x, y là góc trên trái, s là cạnh ô chữ.
  TT.glyph = (c, x, y, s, fill, cls = '') => {
    const d = TT.STROKES[c];
    // Chưa có nét thì hiện chữ thường, tải xong sẽ thay bằng chữ vẽ từ nét.
    if (!d) { shown().then(() => TT.needStrokes(c)).catch(() => {}); return `<text x="${x}" y="${y + s * 0.86}" font-size="${s}" fill="${fill}" data-net="${[c, x, y, s, fill, cls].join('|')}">${c}</text>`; }
    const k = s / 1024;
    return `<g class="${cls}" fill="${fill}" transform="translate(${x} ${y + 900 * k}) scale(${k} ${-k})">${d.strokes.map((p, i) => `<path style="--i:${i}" d="${p}"/>`).join('')}</g>`;
  };

  // Chữ lớn trong bài học, nằm trên ô luyện viết 米字格.
  TT.hanzi = (text, { grid = true, size = 72 } = {}) => {
    const cs = [...text], n = cs.length;
    const box = i => `<g transform="translate(${i * 100} 0)"><rect x="1" y="1" width="98" height="98" class="g0"/><path d="M50 1V99M1 50H99M1 1L99 99M99 1L1 99" class="g1"/></g>`;
    return `<svg class="hz" style="--n:${n};--s:${size}px" viewBox="0 0 ${n * 100} 100" role="img" aria-label="${text}" lang="zh-Hans">${grid ? cs.map((_, i) => box(i)).join('') : ''}${cs.map((c, i) => TT.glyph(c, i * 100 + 8, 6, 84, 'currentColor')).join('')}</svg>`;
  };

  const WALLS = ['#f4bd4a', '#ee9a86', '#eef6f4', '#5fb0c6', '#f7d9cf', '#e27a5f', '#bfe3dc'];
  const shade = 'rgba(15,42,48,.16)', wood = '#2f6f73', night = '#1b4a50';

  const roof = (k, w) => [
    `<path d="M4 34h${w - 8}l-8-14H12z" fill="#a8452f"/><path d="M4 34h${w - 8}v5H4z" fill="#7d2f20"/>`,
    `<path d="M10 38V26h${w / 2 - 30}q20-22 40 0h${w / 2 - 30}v12z" fill="#fff" opacity=".9"/><circle cx="${w / 2}" cy="27" r="4" fill="${wood}"/><path d="M6 36h${w - 12}v4H6z" fill="#d9e6e3"/>`,
    `<path d="M10 38V22h14v6h12v-6h14v6h${w - 100}v-6h14v6h12v-6h14v16z" fill="#fff" opacity=".9"/><path d="M6 36h${w - 12}v4H6z" fill="#d9e6e3"/>`,
  ][k];

  const shutter = (x, y, lit) =>
    `<rect x="${x}" y="${y}" width="26" height="30" fill="${lit ? '#ffe27a' : night}"/>` +
    `<rect x="${x - 8}" y="${y}" width="9" height="30" fill="${wood}"/><rect x="${x + 25}" y="${y}" width="9" height="30" fill="${wood}"/>` +
    `<path d="M${x - 7} ${y + 7}h7M${x - 7} ${y + 14}h7M${x - 7} ${y + 21}h7M${x + 26} ${y + 7}h7M${x + 26} ${y + 14}h7M${x + 26} ${y + 21}h7" stroke="#1f5357" stroke-width="1.6"/>`;

  // Căn nhà của một bài. Học xong thì cửa sổ sáng đèn.
  TT.house = (sign, i, lit) => {
    const w = 160, cs = [...sign], s = cs.length > 2 ? 30 : 36, sw = cs.length * s + 14, sx = (w - sw) / 2;
    const alt = i % 3 === 1, board = alt ? '#ffd23f' : '#c3202f', ink = alt ? '#b01b29' : '#ffd23f';
    const stripe = ['#c3202f', '#2f6f73', '#e08a1e'][i % 3];
    let awn = '';
    for (let k = 0; k < 9; k++) awn += `<path d="M${14 + k * 14.7} 128h14.7l1 14q-8 7-16.4 0z" fill="${k % 2 ? '#fff' : stripe}"/>`;
    return `<svg viewBox="0 0 160 190" aria-hidden="true"><rect x="10" y="36" width="140" height="154" fill="${WALLS[i % WALLS.length]}"/><path d="M138 40h12v150h-12z" fill="${shade}"/>${roof(i % 3, w)}
      ${shutter(33, 46, lit)}${shutter(101, 46, lit)}
      <rect x="14" y="146" width="132" height="44" fill="${lit ? '#ffcf55' : night}"/><path d="M58 146v44M102 146v44" stroke="${wood}" stroke-width="4"/><path d="M14 146h132v6H14z" fill="${shade}"/>${awn}
      <rect x="${sx + 3}" y="84" width="${sw}" height="${s + 8}" fill="${shade}"/><rect x="${sx}" y="81" width="${sw}" height="${s + 8}" rx="2" fill="${board}"/><rect x="${sx + 2.5}" y="83.5" width="${sw - 5}" height="${s + 3}" rx="1" fill="none" stroke="${ink}" stroke-width="1"/>
      ${cs.map((c, k) => TT.glyph(c, sx + 7 + k * s + 1, 86, s - 2, ink)).join('')}</svg>`;
  };

  const lantern = (x, y, r) => `<path d="M${x} ${y - r - 12}v12" stroke="#17343a" stroke-width="1.5"/><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.84}" fill="#d92b3a"/><path d="M${x + r * 0.35} ${y - r * 0.78}A${r} ${r * 0.84} 0 0 1 ${x + r * 0.35} ${y + r * 0.78}A${r * 1.4} ${r} 0 0 0 ${x + r * 0.35} ${y - r * 0.78}" fill="#9d1624"/><path d="M${x - r * 0.45} ${y - r * 0.7}Q${x - r} ${y} ${x - r * 0.45} ${y + r * 0.7}" fill="none" stroke="#ff8a7a" stroke-width="2"/><path d="M${x - r * 0.4} ${y - r * 0.9}h${r * 0.8}v3h${-r * 0.8}zM${x - r * 0.4} ${y + r * 0.78}h${r * 0.8}v3h${-r * 0.8}z" fill="#ffd23f"/><path d="M${x} ${y + r}v11" stroke="#ffd23f" stroke-width="2.5"/>`;

  // Cảnh phố: biển hiệu 你好 tự viết từng nét.
  TT.scene = () => {
    const win = (x, y) => `<rect x="${x}" y="${y}" width="58" height="86" fill="var(--pane)"/><path d="M${x + 29} ${y}v86M${x} ${y + 30}h58" stroke="#fff" stroke-width="3"/><rect x="${x - 26}" y="${y}" width="27" height="86" fill="#2f6f73"/><rect x="${x + 57}" y="${y}" width="27" height="86" fill="#2f6f73"/><path d="M${x + 78} ${y}h6v86h-6z" fill="#1f5357"/>${[12, 24, 36, 48, 60, 72].map(d => `<path d="M${x - 22} ${y + d}h19M${x + 61} ${y + d}h16" stroke="#1f5357" stroke-width="3"/>`).join('')}<path d="M${x - 30} ${y - 8}h118v8H${x - 30}z" fill="#fff"/>`;
    let awn = '', rail = '';
    for (let k = 0; k < 11; k++) awn += `<path d="M${170 + k * 34} 404h34l5 38q-19 16-39 0z" fill="${k % 2 ? '#fff' : '#c3202f'}"/>`;
    for (let k = 0; k < 20; k++) rail += `<path d="M${196 + k * 17} 300q-6 14 0 26t0 20" fill="none" stroke="#17343a" stroke-width="3"/>`;
    return `<svg class="scene" viewBox="0 0 640 520" preserveAspectRatio="xMidYMax slice" role="img" aria-label="Một căn nhà phố với biển hiệu màu đỏ ghi 你好, nghĩa là xin chào">
      <circle cx="560" cy="86" r="42" fill="var(--sun)"/>
      <path d="M0 250h70v-40h60v26h50v-60h40v90h420v294H0z" fill="var(--far)"/><path d="M560 300v-90h30l14-22 14 22h22v90z" fill="var(--far)"/>
      <path d="M0 120Q180 176 330 96T640 134M0 136Q200 200 340 108T640 156" fill="none" stroke="#17343a" stroke-width="1.6" opacity=".6"/>
      <rect x="160" y="96" width="400" height="424" fill="#f4bd4a"/><path d="M528 96h32v424h-32z" fill="#d99a2b"/>
      <path d="M150 100V78h112q18 0 22-18 36-42 72 0 6 18 22 18h192v22z" fill="#fff"/><circle cx="320" cy="68" r="11" fill="#2f6f73"/><path d="M144 98h432v12H144z" fill="#e4f0ee"/><path d="M160 110h400v9H160z" fill="#c78a22"/>
      ${win(400, 164)}${win(262, 164)}
      <path d="M184 288h366v10H184z" fill="#17343a"/>${rail}<path d="M184 346h366v14H184z" fill="#fff"/><path d="M184 360h366v8H184z" fill="#c78a22"/>
      <path d="M452 290q-8-30 6-44 4 16 2 30 10-20 22-18-2 18-14 32z" fill="#3b8f5a"/><path d="M446 274h38l-5 22h-28z" fill="#b5533a"/>
      <rect x="186" y="430" width="350" height="90" fill="var(--shop)"/><path d="M300 430v90M420 430v90" stroke="#2f6f73" stroke-width="9"/><path d="M186 430h350v18H186z" fill="rgba(15,42,48,.25)"/>${awn}
      <path d="M318 520v-44h82v44z" fill="#a8452f"/><path d="M318 476h82v9h-82z" fill="#7d2f20"/>${[330, 352, 374].map(x => `<path d="M${x} 476q0-15 9-15t9 15z" fill="#ffd23f"/><path d="M${x + 5} 463q4-6 8 0z" fill="#3b8f5a"/>`).join('')}
      <path d="M170 146h-66M170 382h-66" stroke="#17343a" stroke-width="7"/>
      <rect x="48" y="128" width="128" height="276" rx="5" fill="rgba(15,42,48,.28)"/><rect x="38" y="118" width="128" height="276" rx="5" fill="#c3202f"/><path d="M156 118h10v276h-10z" fill="#9d1624"/><rect x="47" y="127" width="100" height="258" rx="2" fill="none" stroke="#ffd23f" stroke-width="3"/>
      ${TT.glyph('你', 48, 138, 98, '#ffd23f', 'write')}${TT.glyph('好', 48, 266, 98, '#ffd23f', 'write late')}
      ${lantern(240, 470, 18)}${lantern(480, 470, 18)}
    </svg>`;
  };
}

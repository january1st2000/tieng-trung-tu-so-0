/* Tranh của đề mô phỏng. Mỗi vật nằm trong ô 100 × 80. Tự vẽ để số lượng, màu và giờ nhất quán. */
{
  const ink = '#203c50', blue = '#68bde5', red = '#ec584e', leaf = '#699f3b', gold = '#ffbd49', white = '#fff';
  const rect = (x, y, w, h, f, r = 4) => `<rect x="${x}" y="${y}" rx="${r}" width="${w}" height="${h}" fill="${f}"/>`;
  const dot = (x, y, r, f = ink) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
  const path = (d, f = 'none') => `<path d="${d}" fill="${f}"/>`;
  const rotate = (n, draw) => Array.from({ length: n }, (_, i) => `<g transform="rotate(${360 * i / n} 50 40)">${draw(i)}</g>`).join('');
  const clock = (h, m) => dot(50, 40, 36, white) + rotate(12, i => path(i % 3 ? 'M50 9v2' : 'M50 9v6')) +
    `<g transform="rotate(${30 * h + m / 2} 50 40)" stroke-width="6">${path('M50 40V22')}</g>
    <g transform="rotate(${6 * m} 50 40)">${path('M50 40V14')}</g>` + dot(50, 40, 3, red);
  const wheels = dot(28, 60, 9) + dot(72, 60, 9) + dot(28, 60, 4, white) + dot(72, 60, 4, white);
  const eyes = dot(37, 42, 2) + dot(63, 42, 2) + path('M46 50h8l-4 4z', ink);
  const apple = color => path('M50 25C15 6 9 52 30 68Q38 75 50 69Q67 77 76 62C94 24 67 13 50 25Z', color) +
    path('M50 27Q49 14 43 10M50 21Q50 4 69 8Q66 21 50 21Z', leaf) + path('M31 32q-5 4-4 12');
  const skirt = color => path('M34 13h32l18 51q-36 12-68 0Z', color) + path('M33 22h34M44 29l-6 34M56 29l6 34');
  const cloud = path('M23 45a13 13 0 1 1 6-25a21 21 0 0 1 40 3a12 12 0 1 1 6 22Z', white);
  const art = {
    apple: ['苹果', apple(red)], appleGreen: ['青苹果', apple('#98d24f')],
    book: ['书', rect(26, 8, 49, 63, '#15988f') + rect(26, 59, 49, 12, white) + path('M36 9v49M44 24h22M44 32h14')],
    cup: ['杯子', rect(55, 25, 33, 28, white, 11) + path('M16 18h51v32q0 16-17 16H33q-17 0-17-16Z', blue)],
    people: ['人', dot(50, 20, 14, '#ffca98') + path('M25 71V55a25 20 0 0 1 50 0v16Z', blue)],
    tea: ['茶', path('M37 19q-6-6 0-12M54 19q-6-6 0-12M12 67h76') + rect(60, 29, 30, 20, white, 9) +
      path('M13 30Q17 68 43 66Q69 68 73 30Z', white) + '<ellipse cx="43" cy="30" rx="30" ry="6" fill="#b97332"/>' + path('M32 30v13') + rect(26, 42, 12, 13, leaf, 1)],
    water: ['水', path('M25 8h50l-7 62H32Z', white) + path('M28 28q12-5 22 0t22 0l-4 42H32Z', blue) + dot(45, 43, 3, white)],
    shirt: ['衬衫', path('M37 8h26l29 16-11 17-11-6v37H30V35l-11 6-11-17Z', blue) + path('M37 8l-2 19 15-7 15 7-2-19-13 12Z', white) + path('M50 20v50')],
    skirtRed: ['红裙子', skirt(red)], skirtWhite: ['白裙子', skirt(white)],
    taxi: ['出租车', rect(39, 9, 22, 12, gold) + path('M16 41l13-21h38l13 21Z', white) + path('M47 21v20') + rect(7, 38, 86, 23, gold, 9) + wheels],
    bus: ['公共汽车', rect(6, 14, 88, 46, red, 8) + rect(11, 21, 78, 21, white) + path('M29 21v21M48 21v21M67 21v21') + wheels],
    train: ['列车', path('M35 55L19 74M65 55l16 19M32 67h36') + rect(20, 6, 60, 54, '#1ca09a', 10) +
      rect(26, 15, 48, 22, white) + path('M50 15v22') + dot(33, 48, 5, gold) + dot(67, 48, 5, gold)],
    plane: ['飞机', path('M7 18l10 1 16 16 9-1-13-28 12 1 23 25h15q15 0 16 8t-16 8H64L41 73H29l13-27-28 1Z', white) + path('M75 34v6h17M60 40h-3m-9 0h-3')],
    tv: ['电视', path('M33 5l17 14L65 5M30 65l-6 7m46-7 6 7') + rect(10, 19, 80, 46, '#be724e') + rect(16, 24, 55, 35, blue) + dot(80, 32, 4, white) + dot(80, 46, 4, gold)],
    pc: ['电脑', rect(16, 10, 68, 46, ink) + rect(20, 14, 60, 38, blue) + path('M16 56h68l11 12H5Z', white) + path('M42 63h16M27 21l-2 4m12-4-6 11')],
    phone: ['手机', rect(30, 5, 40, 70, ink, 8) + rect(33, 10, 34, 53, blue) + dot(50, 69, 3, white) + path('M44 12h12M42 36l11-14')],
    sun: ['太阳', rotate(12, () => path('M50 5v9')) + dot(50, 40, 20, gold)],
    rain: ['下雨', cloud + path('M28 52l-6 15m22-15-6 15m22-15-6 15m22-15-6 15')],
    snow: ['下雪', cloud + [23, 50, 77].map(x => `<g transform="translate(${x - 50} 21)">${rotate(6, () => path('M50 40v9'))}</g>`).join('')],
    hospital: ['医院', rect(17, 11, 66, 60, white) + path('M45 18h10v8h8v10h-8v8H45v-8h-8V26h8Z', red) + rect(39, 52, 22, 19, blue, 0)],
    office: ['办公室', rect(20, 6, 60, 65, '#92b1c0') + rect(40, 53, 20, 18, white, 0) + [29, 45, 61].map(x => rect(x, 15, 10, 11, gold, 0) + rect(x, 33, 10, 11, white, 0)).join('')],
    cat: ['猫', path('M19 40V8l19 15q12-4 24 0L81 8v32a31 27 0 1 1-62 0Z', gold) + eyes + path('M9 47l18 3M9 59l18-3M91 47l-18 3M91 59l-18-3')],
    dog: ['狗', dot(50, 40, 30, '#ffd09e') + path('M35 14Q5 8 9 51q12 12 26-37M65 14Q95 8 91 51Q79 63 65 14', '#955332') + eyes + rect(45, 55, 10, 12, red, 5)],
    milk: ['牛奶', path('M24 26L35 9h30l11 17v45H24Z', white) + path('M35 9l10 17v45H24V26h52v45H45', blue) +
      '<text x="60" y="48" text-anchor="middle" font-size="12" stroke="none" fill="#203c50">MILK</text>'],
    football: ['足球', dot(50, 40, 32, white) + path('M50 26l14 10-5 16H41l-5-16Z', ink) +
      rotate(5, () => path('M50 26V14L40 10h20l-10 4Z', ink))],
    ball: ['篮球', dot(50, 40, 32, '#f48842') + path('M18 40h64M50 8v64M29 16q24 24 0 48M71 16q-24 24 0 48')],
    ticket: ['票', path('M8 16h84v16a8 8 0 0 0 0 16v16H8V48a8 8 0 0 0 0-16Z', gold) + path('M65 16v48M23 33h31M23 43h20')],
    egg: ['鸡蛋', path('M50 8C31 8 9 71 50 71S69 8 50 8Z', '#ffdb9f') + path('M38 38q1-6 6-12')],
    bike: ['自行车', dot(23, 53, 17, white) + dot(77, 53, 17, white) + path('M23 53l15-24h28L46 53H23M33 17l13 36M26 17h15M77 53L61 11h17')],
    umbrella: ['雨伞', path('M50 5v59a9 9 0 0 1-18 0') + path('M8 42a42 34 0 0 1 84 0q-14-9-28 0-14-9-28 0-14-9-28 0Z', red) + path('M36 42Q36 13 50 8Q64 13 64 42')],
    noodles: ['面条', path('M38 19l48-13M38 19l49-4M39 20v22M47 19v23M55 21v21') + path('M10 38h80q-8 32-40 32T10 38Z', red) + path('M21 49h58')],
    watch: ['手表', rect(37, 3, 26, 74, '#985f38') + dot(50, 40, 24, white) + path('M50 24v16l13 7')],
    boat: ['船', path('M10 50h80L75 66H24Z', red) + path('M49 46V5L18 45Z', white) + path('M54 13l26 32H54Z', blue) + path('M11 72h78')],
    fish: ['鱼', path('M70 40Q38 0 8 40q30 40 62 0l20 17V23Z', '#4bb9ad') + dot(26, 37, 3) + path('M37 24q9 16 0 32')],
    beer: ['啤酒', rect(55, 24, 32, 31, white) + rect(19, 20, 46, 49, gold) + path('M18 24q-7-17 10-14 10-10 20 0 23-3 18 14Z', white) + path('M32 35v22M44 35v22M55 35v22')],
    fridge: ['冰箱', rect(27, 5, 46, 70, white) + path('M27 32h46M35 16v9M35 39v15')],
    grape: ['葡萄', path('M51 24q3-17 22-15-6 15-22 15M51 24L41 7', leaf) +
      [[29, 30], [50, 30], [71, 30], [40, 47], [60, 47], [50, 63]].map(([x, y]) => dot(x, y, 11, '#ab82db')).join('')],
    clock0810: ['八点十分', clock(8, 10)], clock0920: ['九点二十分', clock(9, 20)], clock0615: ['六点一刻', clock(6, 15)],
  };
  const counts = { apple1: 1, apple2: 2, apple3: 3, book2: 2, book4: 4, cup1: 1, cup2: 2, cup3: 3, people5: 5, cat2: 2, ticket3: 3, egg2: 2, beer2: 2 };
  globalThis.TT.picture = key => {
    const id = key.slice(1), n = counts[id] || 1, item = art[counts[id] ? id.slice(0, -1) : id];
    if (!item) return '';
    const [label, drawing] = item, cols = n > 3 ? Math.ceil(n / 2) : n, rows = Math.ceil(n / cols);
    const copies = Array.from({ length: n }, (_, i) => {
      const x = i % cols + (i >= cols ? (cols * 2 - n) / 2 : 0);
      return `<g transform="translate(${100 * x} ${80 * Math.floor(i / cols)})">${drawing}</g>`;
    }).join('');
    return `<svg class="mk-art" viewBox="0 0 ${100 * cols} ${80 * rows}" role="img" lang="zh-Hans" aria-label="${counts[id] || ''}${label}" stroke="${ink}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">${copies}</svg>`;
  };
}

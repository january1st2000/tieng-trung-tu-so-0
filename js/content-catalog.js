/* Lập chỉ mục một lần, sau khi nạp bài, trước khi khôi phục tiến độ. */
{
  const TT = globalThis.TT;
  TT.buildCatalog = (course, intro, lessons) => {
    const levels = course.filter(v => v.published), hsk = levels.slice(1);
    const path = [...intro, ...lessons], byId = new Map(), byLevel = new Map();
    const words = [], wordById = Object.create(null), home = Object.create(null);
    let offset = 0;
    for (const [i, level] of levels.entries()) {
      if (level.id !== (i ? 'hsk' + i : 'lam-quen') || !Number.isInteger(level.count) || level.count < 1)
        throw Error('Cấp thiếu hoặc sai thứ tự: ' + level.id);
      const group = path.slice(offset, offset + level.count);
      if (group.length !== level.count) throw Error('Thiếu bài ở ' + level.id);
      byLevel.set(level.id, group);
      for (const [j, l] of group.entries()) {
        const id = (i === 1 ? 'bai' : level.id) + '-' + (j + 1);
        if (l.id !== id || (i && (l.level !== level.id || l.no !== j + 1)))
          throw Error('Sai mã hoặc thứ tự bài: cần ' + id + ', gặp ' + l.id);
        byId.set(id, l);
        if (!i) continue;
        for (const w of l.words) {
          if (!w.zh || home[w.zh]) throw Error('Từ trống hoặc trùng: ' + w.zh + ' ở ' + id);
          words.push(w); wordById[w.zh] = w; home[w.zh] = l;
        }
      }
      offset += level.count;
    }
    if (offset !== path.length || intro.length !== levels[0]?.count) throw Error('Có bài ngoài danh mục phát hành');
    return { levels, hsk, path, byId, byLevel, words, wordById, home };
  };
  TT.catalog = TT.buildCatalog(TT.COURSE, TT.INTRO, TT.LESSONS);
  // Cùng thông tin cấp trong trình duyệt, công cụ biên soạn và các bài kiểm thử.
  for (const l of TT.INTRO) l.level = 'lam-quen';
  for (const l of TT.LESSONS) for (const w of l.words) w.level = l.level;
  TT.LEVELS = TT.catalog.levels;
}

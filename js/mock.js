/* Thi thử theo khung HSK 2.0. Sinh lại đề từ hạt giống, chỉ lưu tiến độ và đáp án trên máy. */
{
  const TT = globalThis.TT;
  const formats = {
    hsk1: [[20, 15, 3], [20, 17]],
    hsk2: [[35, 25, 3], [25, 22]],
    hsk3: [[40, 35, 5], [30, 30], [10, 15]],
  };
  const plan = level => {
    let start = 0;
    return formats[level].map(([count, minutes, review = 0], i) => {
      const part = { name: ['Nghe', 'Đọc', 'Viết'][i], start, count, minutes, review };
      start += count;
      return part;
    });
  };
  const link = (level, sim = false) => 'thi-thu/' + level + (sim ? '/mo-phong' : '');
  const tag = level => TT.papers[level].code + '-v' + TT.papers[level].version;
  const key = (level, sim = false) => link(level, sim) + (sim ? '/' + tag(level) : '');

  // Mỗi câu có đủ thời gian cho cả hai lượt phát. Chia đều phần dư để đọc và chọn đáp án.
  // Dùng hạn tuyệt đối để tab ngủ hay tải lại không kéo dài bài thi.
  const timeline = level => {
    const { questions, repeats } = TT.papers[level], p = plan(level)[0];
    const durations = questions.slice(0, p.count).map(q => q.seconds * repeats * 1000);
    const total = p.minutes * 60000, extra = (total - durations.reduce((a, b) => a + b)) / p.count;
    let end = -total;
    return durations.map((ms, i) => i === p.count - 1 ? 0 : Math.round(end += ms + extra));
  };
  const listening = r => !!r?.paper && !r.closed && !r.section && !r.review;
  const sync = (r, ends, now) => {
    if (!listening(r)) return false;
    let i = r.i;
    while (i + 1 < ends.length && now >= r.deadline + ends[i]) i++;
    if (r.i === i) return false;
    r.i = i; r.clip = 0;
    return true;
  };
  const names = {
    hearCheck: 'Nghe và đối chiếu tranh', hearPic: 'Nghe câu chọn tranh', hearScene: 'Nghe hội thoại chọn tranh',
    hearChoice: 'Nghe và trả lời', hearJudge: 'Nghe và xét đúng sai', hearLong: 'Nghe hội thoại dài',
    readCheck: 'Đọc và đối chiếu tranh', readPic: 'Đọc câu chọn tranh', judge: 'Xét câu ★ đúng hay sai',
    reply: 'Chọn lời đáp', gap: 'Chọn từ điền vào chỗ trống',
    match: 'Nghe và đối chiếu', listen: 'Nghe hiểu câu', sound: 'Nhận diện từ',
    dialogue: 'Nghe hội thoại', meaning: 'Hiểu nghĩa từ', cloze: 'Điền từ',
    sentence: 'Đọc hiểu câu', passage: 'Đọc hiểu đoạn', order: 'Xếp câu', write: 'Viết chữ Hán',
  };
  // Các câu chỉ có một trật tự tự nhiên theo nghĩa gợi ý, hoặc có biến thể mà checkOrder chấp nhận.
  const orderPool = '文件 塑料 质量 一样 起床 钥匙 身体 可以 开会 办法 认为 无聊 流利 进步 可爱 数学 季节 城市 司机 习惯 重要 把 被'.split(' ');

  const generate = (level, seed) => {
    // Cùng thứ tự rút câu và xáo đáp án khi tải lại, kể cả lúc thi dở.
    let state = seed;
    const random = () => (state = (Math.imul(1664525, state) + 1013904223) >>> 0) / 4294967296;
    const shuffle = a => TT.shuffle(a, random);
    const lessons = TT.LESSONS.filter(l => l.level === level);
    // Một số từ chuẩn được giới thiệu sớm hơn cấp thi. Vẫn giữ liên kết tới bài dạy từ lần đầu.
    const bank = TT.LESSONS.filter(l => +l.level[3] <= +level[3]).flatMap(l => l.words.map(w => ({ ...w, lesson: l.id })));
    const words = bank.filter(w => TT.INFO[w.zh][0] === +level[3]);
    const used = new Set(), examples = new Set();
    const take = (pool, n, make) => {
      const batch = [];
      for (const w of shuffle(pool)) {
        const ex = TT.bare(w.ex[0]);
        if (used.has(w.zh) || examples.has(ex)) continue;
        used.add(w.zh); examples.add(ex);
        batch.push({ lesson: w.lesson, ...make(w) });
        if (batch.length === n) return batch;
      }
      throw new Error('Thiếu ngữ liệu cho đề ' + level);
    };
    const options = (values, correct = values[0]) => {
      const opts = shuffle(values);
      return { opts, answer: opts.indexOf(correct) };
    };
    // Ưu tiên câu cùng kiểu (câu hỏi, cảm thán, trần thuật) để dấu câu ít gợi đáp án.
    const sentences = words.filter(w => /[。！？]$/.test(w.ex[0]));
    const distract = (w, sentence) => {
      const group = [w];
      const near = x => x.ex[0].at(-1) === w.ex[0].at(-1);
      const pool = shuffle(sentence ? sentences : words);
      if (sentence) pool.sort((a, b) => Number(near(b)) - Number(near(a)));
      for (const x of pool) {
        if (group.every(y => x.zh !== y.zh && x.py !== y.py && !TT.sameSense(x, y) &&
          TT.bare(x.ex[0]) !== TT.bare(y.ex[0]) && x.ex[1] !== y.ex[1] && x.ex[2] !== y.ex[2])) group.push(x);
        if (group.length === 4) break;
      }
      return group;
    };
    const gap = w => w.ex[0].replace(w.zh, '____');
    const unique = w => w.ex[0].split(w.zh).length === 2;
    const writing = level === 'hsk3' ? [
      ...take(bank.filter(w => orderPool.includes(w.zh) && lessons.some(l => l.id === w.lesson)), 5, w => {
        const tiles = w.ex[0].split(' ').map(TT.bare);
        let mixed = shuffle(tiles);
        if (TT.checkOrder(mixed, w.ex[0])) mixed = tiles.reverse();
        return { kind: 'order', lines: [w.ex], prompt: w.ex[2], tiles: mixed };
      }),
      ...take(words.filter(w => w.zh.length === 1 && unique(w) && w.ex[0].split(' ').length >= 4), 5, w =>
        ({ kind: 'write', lines: [w.ex], prompt: w.ex[2], gap: gap(w), hint: w.py, answer: w.zh })),
    ] : [];
    const passages = (listen, count) => shuffle(lessons).slice(0, count).map(({ id, skills: s }) => {
      const [prompt, evidence, ...choices] = shuffle(listen ? s.hq : s.rq)[0];
      const lines = listen ? s.hear.map(x => x.slice(1)) : s.read;
      return { kind: listen ? 'dialogue' : 'passage', lesson: id, lines, prompt, evidence, ...options(choices) };
    });
    const targets = { cloze: sentences.filter(unique), listen: sentences, match: sentences, sentence: sentences };
    const group = (kind, n) => take(targets[kind] || words, n, w => {
      const pool = distract(w, targets[kind] === sentences);
      if (kind === 'match') {
        const yes = random() < 0.5;
        return { kind, lines: [w.ex], prompt: `Bản dịch này đúng hay sai? “${pool[yes ? 0 : 1].ex[2]}”`,
          opts: ['Đúng', 'Sai'], answer: yes ? 0 : 1 };
      }
      if (kind === 'sound' || kind === 'meaning') return {
        kind, lines: [[w.zh, w.py, w.vi]], prompt: kind === 'sound' ? 'Bạn nghe thấy từ nào?' : 'Từ này có nghĩa gì?',
        ...options(pool.map(x => kind === 'sound' ? x.zh : x.vi)),
      };
      if (kind === 'cloze') return { kind, lines: [w.ex], gap: gap(w), prompt: w.ex[2], ...options(pool.map(x => x.zh)) };
      return { kind, lines: [w.ex], prompt: 'Chọn nghĩa đúng của câu.', ...options(pool.map(x => x.ex[2])) };
    });
    const n = level === 'hsk1' ? 5 : 10;
    return [
      ...group('match', n), ...group('listen', n),
      ...(level === 'hsk1' ? group('sound', 5) : []), ...passages(true, { hsk1: 5, hsk2: 15, hsk3: 20 }[level]),
      ...(level === 'hsk3' ? [] : group('meaning', 5)),
      ...group('cloze', level === 'hsk3' ? 10 : 5), ...group('sentence', level === 'hsk3' ? 10 : 5),
      ...passages(false, level === 'hsk1' ? 5 : 10), ...writing,
    ];
  };

  const start = (level, now = Date.now(), seed = Math.floor(Math.random() * 4294967296), sim = false) => {
    const questions = sim ? TT.papers[level].questions : generate(level, seed);
    const run = TT.run.create(key(level, sim), TT.version(questions), questions.map((_, i) => i), {
      ...(sim && { paper: tag(level), clip: 0 }),
      seed, pos: 1, section: 0, review: false, closed: false, flags: questions.map(() => false),
      deadline: now + plan(level)[0].minutes * 60000, history: [],
    });
    return { run, questions };
  };
  const valid = (q, a) => {
    if (a === null) return true;
    if (q.tiles) return Array.isArray(a) && new Set(a).size === a.length && a.every(i => Number.isInteger(i) && i >= 0 && i < q.tiles.length);
    if (q.opts) return Number.isInteger(a) && a >= 0 && a < q.opts.length;
    return typeof a === 'string' && /^[\u4e00-\u9fff]?$/.test(a);
  };
  const restore = (level, r, sim = !!r?.paper) => {
    const parts = plan(level), p = parts[r?.section];
    if (!r || r.key !== key(level, sim) || !Number.isInteger(r.i) || !Array.isArray(r.ans) ||
      (sim ? r.paper !== tag(level) : r.paper !== undefined) || !Number.isInteger(r.seed) || !Number.isSafeInteger(r.deadline) ||
      !Number.isInteger(r.section) || !p || r.i < p.start || r.i >= p.start + p.count ||
      typeof r.closed !== 'boolean' || typeof r.review !== 'boolean' || (r.review && !p.review) ||
      !Array.isArray(r.flags) || !r.flags.every(f => typeof f === 'boolean') ||
      !Array.isArray(r.history) || r.history.length > 5 || !r.history.every(h =>
        h && typeof h.day === 'string' && /^\d{4}-\d\d-\d\d$/.test(h.day) &&
        Number.isInteger(h.score) && h.score >= 0 && h.score <= parts.length * 100)) return null;
    const questions = sim ? TT.papers[level].questions : generate(level, r.seed);
    if (sim && (!Number.isInteger(r.clip) || r.clip < 0 ||
      (listening(r) && r.clip > questions[r.i].lines.length * TT.papers[level].repeats))) return null;
    if (r.cv !== TT.version(questions) || r.ans.length !== questions.length || r.flags.length !== questions.length ||
      !questions.every((q, i) => valid(q, r.ans[i]))) return null;
    return { run: r, questions };
  };
  // Chuyển sớm tính từ khi bấm nộp. Tự chuyển tính từ hạn cũ, kể cả khi tab đã ngủ nhiều phần.
  const submit = (r, parts, now) => {
    if (r.closed) return;
    const next = parts[r.section + 1];
    if (!next) { r.closed = true; return; }
    r.section++; r.review = false; r.i = next.start; r.deadline = now + next.minutes * 60000;
  };
  const expire = (r, parts, now) => {
    let changed = false;
    while (!r.closed && now >= r.deadline) {
      const p = parts[r.section];
      if (p.review && !r.review) { r.review = true; r.deadline += p.review * 60000; }
      else submit(r, parts, r.deadline);
      changed = true;
    }
    return changed;
  };
  const filled = (q, a) => q.tiles ? a?.length === q.tiles.length : a !== null && a !== '';
  const correct = (q, a) => {
    if (!filled(q, a)) return false;
    if (!q.tiles) return a === q.answer;
    const words = a.map(i => q.tiles[i]);
    return TT.checkOrder(words, q.lines[0][0]) || !!q.alternatives?.some(s => TT.checkOrder(words, s));
  };
  const grade = (questions, r, parts) => {
    const skills = parts.map(p => {
      const groups = {};
      let right = 0, blank = 0;
      questions.slice(p.start, p.start + p.count).forEach((q, i) => {
        const g = groups[q.kind] ||= { name: names[q.kind], right: 0, count: 0 };
        g.count++;
        const a = r.ans[p.start + i];
        if (correct(q, a)) { right++; g.right++; }
        if (!filled(q, a)) blank++;
      });
      return { ...p, right, blank, score: Math.round(right * 100 / p.count), groups: Object.values(groups) };
    });
    const total = skills.reduce((n, s) => n + s.score, 0), pass = skills.length * 60;
    const weak = skills.flatMap(s => s.groups).filter(g => g.right < g.count).sort((a, b) => a.right / a.count - b.right / b.count);
    return { skills, total, pass, passed: total >= pass, max: skills.length * 100, weak };
  };
  // Trang chủ và Thống kê chỉ đọc bản sao. Thời hạn cũ vẫn áp dụng nếu người học mở lại đề.
  const summary = (level, saved, now = Date.now()) => {
    if (!Object.hasOwn(formats, level) || !saved) return null;
    const session = restore(level, { ...saved });
    if (!session) return null;
    const { run, questions } = session, ps = plan(level);
    expire(run, ps, now);
    if (listening(run)) sync(run, timeline(level), now);
    const done = questions.filter((q, i) => filled(q, run.ans[i])).length;
    return { at: run.i + 1, done, total: questions.length, part: run.review ? 'Soát phần Nghe' : ps[run.section].name,
      score: run.closed ? grade(questions, run, ps).total : null, max: 100 * ps.length };
  };
  // Chỉ mở thi thử khi đã có định dạng riêng cho cấp đó.
  const levels = TT.catalog.hsk.map(v => v.id).filter(id => Object.hasOwn(formats, id));
  TT.mock = { levels, names, plan, key, link, tag, timeline, listening, sync, start, restore, submit, expire, filled, correct, grade, summary };
}

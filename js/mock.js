/* Thi thử theo khung HSK 2.0. Đề rút từ hạt giống, rồi cất nguyên bộ câu hỏi cùng lượt thi, nên giáo trình đổi thì lượt cũ vẫn mở được đúng đề.
 * Lượt của bản trước chỉ có hạt giống: dựng lại từ nội dung hiện tại, không khớp thì dựng từ các ngân hàng cũ trong mock-bank.js.
 * Điểm các lượt đã xong nằm riêng ở state.mock (xem store.js), không phụ thuộc vào đề có mở lại được hay không. */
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
  const key = level => 'thi-thu/' + level;
  const names = {
    match: 'Nghe và đối chiếu', listen: 'Nghe hiểu câu', sound: 'Nhận diện từ',
    dialogue: 'Nghe hội thoại', meaning: 'Hiểu nghĩa từ', cloze: 'Điền từ',
    sentence: 'Đọc hiểu câu', passage: 'Đọc hiểu đoạn', order: 'Xếp câu', write: 'Viết chữ Hán',
  };
  // Các câu chỉ có một trật tự tự nhiên theo nghĩa gợi ý, hoặc có biến thể mà checkOrder chấp nhận.
  const orderPoolV1 = '文件 塑料 质量 一样 起床 钥匙 身体 可以 开会 办法 认为 无聊 流利 进步 可爱 数学 季节 城市 司机 习惯 重要 把 被'.split(' ');

  const orderPool = orderPoolV1; // Danh sách hiện tại chưa đổi so với v1.

  // Bài học theo bố cục của một ngân hàng cũ. Phần nội dung không đổi thì lấy từ giáo trình hiện tại.
  const LIVE = 0, released = () => TT.BANKS || [], opened = new Map();
  const lessonsIn = id => {
    if (id === LIVE) return TT.LESSONS;
    if (!opened.has(id)) {
      const b = released().find(x => x.id === id), now = Object.fromEntries(TT.LESSONS.flatMap(l => l.words.map(w => [w.zh, w])));
      opened.set(id, b.lessons.map(([lesson, level, words]) => ({ id: lesson, level, words: words.split(' ').map(zh => b.words[zh] || now[zh]),
        skills: b.skills[lesson] || TT.LESSONS.find(l => l.id === lesson)?.skills })));
    }
    return opened.get(id);
  };
  /* Cách so trật tự câu của các bản đã phát hành tới 69fdc19. Chỉ dùng để dựng lại đề của các bản đó, vì nó quyết định thứ tự các ô chữ lúc sinh đề.
   * Không sửa. Chấm điểm thì luôn dùng TT.checkOrder. */
  const P = '(?:我|你|您|他|她|它|我们|你们|他们|大家|爸爸|妈妈|父亲|母亲|哥哥|姐姐|弟弟|妹妹|丈夫|妻子|女儿|儿子|朋友|同学|同事|老师|经理|天气|李华|阮明)';
  const T = '(?:今天|明天|昨天|后天|现在|早上|上午|中午|下午|晚上|周末|今年|去年|最近|每天|以前|以后|夏天|冬天|春天|秋天|刚才|下次|一会儿|星期[一二三四五六]|[上下每] 个 (?:月|星期|周末)|这个 (?:星期六|周末|假期))';
  const SWAP = new RegExp(`(^| )(${P}(?: 和 ${P})?) (${T}(?: ${T})*)(?= )`);
  const oldOrder = ts => ts.join(' ').replace(/(\S+) 和 (\S+)/, (_, a, b) => [a, b].sort().join(' 和 ')).replace(/又 (\S+) 又 (\S+)/, (_, a, b) => '又 ' + [a, b].sort().join(' 又 ')).replace(SWAP, '$1$3 $2');
  const oldSame = (tiles, zh) => oldOrder(tiles) === oldOrder(zh.split(' ').map(TT.bare));
  // Chỉ dùng khi sinh đề. Đáp án người học vẫn được chấm bằng TT.checkOrder.
  const orderRules = from => {
    if (from === LIVE) return { pool: orderPool, accepts: (mixed, w) => TT.checkOrder(mixed, w.ex[0]) };
    const b = released().find(x => x.id === from);
    // Hai ngân hàng phát hành trước khi có trường generator.
    if (b.generator === 1 || (b.generator === undefined && (b.id === 1 || b.id === 2)))
      return { pool: orderPoolV1, accepts: (mixed, w) => oldSame(mixed, w.ex[0]) };
    if (b.generator === 2)
      return { pool: Object.keys(b.orders), accepts: (mixed, w) => b.orders[w.zh].includes(mixed.join(' ')) };
    throw Error('Không hỗ trợ bộ sinh đề ' + b.generator);
  };
  const oldLevel = w => w.lv ?? TT.INFO[w.zh][0];

  const generate = (level, seed, from = LIVE) => {
    const LESSONS = lessonsIn(from), rules = orderRules(from);
    // Cùng thứ tự rút câu và xáo đáp án khi tải lại, kể cả lúc thi dở.
    let state = seed;
    const random = () => (state = (Math.imul(1664525, state) + 1013904223) >>> 0) / 4294967296;
    const shuffle = a => TT.shuffle(a, random);
    const lessons = LESSONS.filter(l => l.level === level);
    // Một số từ chuẩn được giới thiệu sớm hơn cấp thi. Vẫn giữ liên kết tới bài dạy từ lần đầu.
    const bank = LESSONS.filter(l => +l.level[3] <= +level[3]).flatMap(l => l.words.map(w => ({ ...w, lesson: l.id })));
    const words = bank.filter(w => oldLevel(w) === +level[3]);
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
      ...take(bank.filter(w => rules.pool.includes(w.zh) && lessons.some(l => l.id === w.lesson)), 5, w => {
        const tiles = w.ex[0].split(' ').map(TT.bare);
        let mixed = shuffle(tiles);
        if (rules.accepts(mixed, w)) mixed = tiles.reverse();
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

  const start = (level, now = Date.now(), seed = Math.floor(Math.random() * 4294967296)) => {
    const questions = generate(level, seed);
    const run = TT.run.create(key(level), TT.version(questions), questions.map((_, i) => i), {
      seed, pos: 1, section: 0, review: false, closed: false, flags: questions.map(() => false),
      deadline: now + plan(level)[0].minutes * 60000, history: [], qs: questions,
    });
    return { run, questions };
  };
  const valid = (q, a) => {
    if (a === null) return true;
    if (q.tiles) return Array.isArray(a) && new Set(a).size === a.length && a.every(i => Number.isInteger(i) && i >= 0 && i < q.tiles.length);
    if (q.opts) return Number.isInteger(a) && a >= 0 && a < q.opts.length;
    return typeof a === 'string' && /^[\u4e00-\u9fff]?$/.test(a);
  };
  const texts = (x, least = 1) => Array.isArray(x) && x.length >= least && x.every(t => typeof t === 'string');
  const whole = q => q && Object.hasOwn(names, String(q.kind)) && typeof q.prompt === 'string' && typeof q.lesson === 'string' &&
    Array.isArray(q.lines) && q.lines.length > 0 && q.lines.every(l => texts(l, 3)) && (q.gap === undefined || typeof q.gap === 'string') &&
    (q.tiles ? texts(q.tiles, 2) : q.opts ? texts(q.opts, 2) && Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.opts.length : typeof q.hint === 'string' && typeof q.answer === 'string');
  // Đúng bộ câu hỏi của lượt thi, hoặc null. cv là dấu của bộ câu hỏi lúc bắt đầu thi.
  const questionsOf = (level, r) => {
    if (Array.isArray(r.qs) && r.qs.every(whole) && TT.version(r.qs) === r.cv) return r.qs;
    for (const from of [LIVE, ...released().map(b => b.id)]) try {
      const qs = generate(level, r.seed, from);
      if (TT.version(qs) === r.cv) return qs;
    } catch { /* ngân hàng này không đủ câu cho cấp đang xét */ }
    return null;
  };
  let grown = {}; // kết quả lần hỏi trước, vì mỗi lần sinh lại cả đề khá tốn
  const regrows = (level, r) => { if (grown.id !== r.id) grown = { id: r.id, ok: !!questionsOf(level, { seed: r.seed, cv: r.cv }) }; return grown.ok; };
  const restore = (level, r) => {
    const parts = plan(level), p = parts[r?.section];
    if (!r || r.key !== key(level) || !Number.isInteger(r.seed) || !Number.isSafeInteger(r.deadline) ||
      !Number.isInteger(r.section) || !p || r.i < p.start || r.i >= p.start + p.count ||
      typeof r.closed !== 'boolean' || typeof r.review !== 'boolean' || (r.review && !p.review) ||
      !Array.isArray(r.flags) || !r.flags.every(f => typeof f === 'boolean')) return null;
    const questions = questionsOf(level, r);
    if (!questions || r.ans.length !== questions.length || r.flags.length !== questions.length ||
      !questions.every((q, i) => valid(q, r.ans[i]))) return null;
    r.qs = questions; // lượt của bản trước: từ nay mang theo bộ câu hỏi của nó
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
  const correct = (q, a) => filled(q, a) && (q.tiles ? TT.checkOrder(a.map(i => q.tiles[i]), q.lines[0][0]) : a === q.answer);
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
    const done = questions.filter((q, i) => filled(q, run.ans[i])).length;
    return { at: run.i + 1, done, total: questions.length, part: run.review ? 'Soát phần Nghe' : ps[run.section].name,
      score: run.closed ? grade(questions, run, ps).total : null, max: 100 * ps.length };
  };
  // Một dòng trong lịch sử điểm. Nội dung đổi hay cách thi đổi thì dòng này vẫn đọc được, vì có sẵn điểm tối đa và điểm từng phần.
  const record = (run, questions, parts, now = Date.now()) => {
    const g = grade(questions, run, parts), at = Math.min(now, run.deadline);
    return { id: run.id, day: TT.today(new Date(at)), at, score: g.total, max: g.max, parts: g.skills.map(s => s.score) };
  };
  TT.mock = { names, record, plan, key, start, restore, regrows, submit, expire, filled, correct, grade, summary };
}

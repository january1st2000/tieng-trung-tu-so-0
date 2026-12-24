/* Phần tính toán: lịch ôn, lưu tiến độ, tạo câu hỏi. Không đụng tới giao diện nên kiểm thử được bằng Node. */
{
  const TT = (globalThis.TT = globalThis.TT || {});
  const KEY = 'tieng-trung-v1';
  const GAPS = [1, 2, 4, 8, 16]; // số ngày chờ của mức 1 → 5

  TT.today = (d = new Date()) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  TT.addDays = (day, n) => {
    const [y, m, d] = day.split('-').map(Number);
    return TT.today(new Date(y, m - 1, d + n));
  };

  // Từ mới vào lịch ở mức 1. Trả lời đúng trước hạn thì không nhảy mức.
  TT.grade = (card, ok, day) => {
    if (ok && card && card.due > day) return card;
    const level = ok && card ? Math.min(card.level + 1, GAPS.length) : 1;
    return { level, due: TT.addDays(day, GAPS[level - 1]) };
  };

  TT.dueIds = (state, day) =>
    Object.keys(state.cards)
      .filter(id => WORD_IDS().has(id) && state.cards[id].due <= day)
      .sort((a, b) => (state.cards[a].due < state.cards[b].due ? -1 : state.cards[a].due > state.cards[b].due ? 1 : 0));

  let ids;
  const WORD_IDS = () => (ids ||= new Set(TT.LESSONS.flatMap(l => l.words.map(w => w.zh))));

  const obj = x => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});
  const isDay = x => typeof x === 'string' && /^\d{4}-\d\d-\d\d$/.test(x);
  const clean = raw => {
    const o = obj(raw), cards = {}, done = {};
    for (const [id, c] of Object.entries(obj(o.cards)))
      if (c && isDay(c.due) && Number.isInteger(c.level) && c.level >= 1 && c.level <= GAPS.length) cards[id] = { level: c.level, due: c.due };
    for (const [id, d] of Object.entries(obj(o.done))) if (isDay(d)) done[id] = d;
    return { cards, done, last: typeof o.last === 'string' ? o.last : '', start: typeof o.start === 'string' ? o.start : '', pinyin: o.pinyin !== false };
  };

  TT.createStore = storage => {
    const store = { state: clean(null), persistent: true };
    try { store.state = clean(JSON.parse(storage.getItem(KEY))); } catch { /* hỏng thì dùng trạng thái rỗng */ }
    try { storage.setItem(KEY + '-thu', '1'); storage.removeItem(KEY + '-thu'); } catch { store.persistent = false; }
    store.save = () => { try { storage.setItem(KEY, JSON.stringify(store.state)); } catch { store.persistent = false; } };
    store.reset = () => { store.state = clean(null); try { storage.removeItem(KEY); } catch { store.persistent = false; } };
    return store;
  };

  TT.shuffle = (list, rand = Math.random) => {
    const a = [...list];
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };

  const VOWELS = ['aāáǎà', 'eēéěè', 'iīíǐì', 'oōóǒò', 'uūúǔù', 'üǖǘǚǜ'];
  TT.strip = py => [...py].map(c => { const v = VOWELS.find(x => x.includes(c)); return v ? v[0] : c; }).join('');
  const marks = py => [...py].filter(c => VOWELS.some(v => v.indexOf(c) > 0)).length;
  const toneOptions = py => {
    const at = [...py].findIndex(c => VOWELS.some(v => v.indexOf(c) > 0));
    const row = VOWELS.find(v => v.includes([...py][at]));
    return [1, 2, 3, 4].map(t => [...py].map((c, i) => (i === at ? row[t] : c)).join(''));
  };

  // Hai từ có chung một nghĩa (会, 要: “sẽ”) hoặc nghĩa này mở đầu nghĩa kia (懂 “hiểu”, 明白 “hiểu rõ”) thì không để cùng một câu hỏi.
  const senses = vi => vi.toLowerCase().split(/[,;()]/).map(x => x.trim() + ' ').filter(x => x !== ' ');
  TT.sameSense = (a, b) => senses(a.vi).some(x => senses(b.vi).some(y => x.startsWith(y) || y.startsWith(x)));

  // kind: meaning (chữ → nghĩa), reverse (nghĩa → chữ), listen (nghe → chữ), tone (nghe → thanh)
  TT.makeQuiz = (words, pool, { count = words.length, audio = true, rand = Math.random } = {}) => {
    const picked = TT.shuffle(words, rand).slice(0, count);
    const start = Math.floor(rand() * 4);
    return picked.map((word, i) => {
      let kind = (audio ? ['meaning', 'listen', 'reverse', 'tone'] : ['meaning', 'reverse'])[(i + start) % (audio ? 4 : 2)];
      if (kind === 'tone' && !(marks(word.py) === 1 && [...word.zh].length === 1)) kind = 'listen';
      if (kind === 'tone')
        return { kind, word, options: toneOptions(word.py).map(label => ({ label, ok: label === word.py, word })) };
      const label = w => (kind === 'meaning' ? w.vi : w.zh);
      // Nhiễu lấy từ cùng nhóm trước, thiếu mới lấy ở kho chung. Loại từ trùng âm hoặc trùng nghĩa.
      const near = TT.shuffle(words, rand), far = TT.shuffle(pool, rand), opts = [word];
      for (const w of [...near, ...far]) {
        if (opts.length === 4) break;
        if (opts.some(o => o.zh === w.zh || o.py === w.py || TT.sameSense(o, w))) continue;
        opts.push(w);
      }
      return { kind, word, options: TT.shuffle(opts, rand).map(w => ({ label: label(w), ok: w === word, word: w })) };
    });
  };

  // Bài kiểm tra cuối cấp: 10 câu nghe, 10 câu đọc, 10 từ. Không có âm thanh thì phần nghe đổi thành đọc.
  TT.makeExam = (words, { audio = true, rand = Math.random } = {}) => {
    const picked = TT.shuffle(words, rand).slice(0, 30);
    const sentences = picked.slice(0, 20).map((word, i) => {
      const [zh, py, vi] = word.ex, opts = [vi];
      for (const w of TT.shuffle(words, rand)) if (opts.length < 4 && !opts.includes(w.ex[2]) && w.ex[1] !== py) opts.push(w.ex[2]);
      return { kind: audio && i < 10 ? 'hear' : 'read', word, zh, py, options: TT.shuffle(opts, rand).map(label => ({ label, ok: label === vi })) };
    });
    return [...sentences, ...TT.makeQuiz(picked.slice(20), words, { audio: false, rand })];
  };

  // Bài kế tiếp: bài chưa học đầu tiên tính từ cấp đã xếp hoặc từ bài vừa học, hết rồi mới quay về các bài trước.
  TT.nextLesson = (path, state) => {
    const open = path.filter(l => !state.done[l.id]), from = Math.max(path.findIndex(l => l.level === state.start), path.findIndex(l => l.id === state.last));
    return open.find(l => path.indexOf(l) >= from) || open[0];
  };

  // Xếp cấp: rights là số câu đúng lần lượt ở HSK 1, 2, 3 (mỗi cấp 5 câu). Đúng từ 4 câu thì lên cấp kế.
  const PASS = 4, STAGES = ['hsk1', 'hsk2', 'hsk3'];
  TT.placement = rights => {
    const i = rights.length - 1, passed = rights[i] >= PASS;
    if (passed && STAGES[i + 1]) return { more: STAGES[i + 1] };
    if (passed) return { start: STAGES[i], above: true };
    return { start: i === 0 && rights[0] < 2 ? 'lam-quen' : STAGES[i] };
  };

  TT.route = hash => {
    const id = String(hash || '').replace(/^#/, '');
    const intro = TT.INTRO.find(l => l.id === id), lesson = TT.LESSONS.find(l => l.id === id);
    if (intro) return { view: 'intro', id, lesson: intro };
    if (lesson) return { view: 'lesson', id, lesson };
    const level = /^thi-/.test(id) && TT.LEVELS.slice(1).find(v => 'thi-' + v.id === id);
    if (level) return { view: 'exam', id, level };
    if (id === 'xep-cap') return { view: 'placement', id };
    return id === 'on-tap' ? { view: 'review', id } : { view: 'home', id: 'trang-chu' };
  };
}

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
    const skills = {};
    for (const [id, ks] of Object.entries(obj(o.skills))) if (Array.isArray(ks)) skills[id] = ks.filter(k => typeof k === 'string');
    return { cards, done, skills, last: typeof o.last === 'string' ? o.last : '', start: typeof o.start === 'string' ? o.start : '', pinyin: o.pinyin !== false };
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

  /* ---------- Luyện viết câu ---------- */
  // Tiếng Trung cho đặt thời gian trước hoặc sau chủ ngữ (今天我去, 我今天去), nên hai cách đều tính đúng.
  // Hai người, hai vật nối bằng 和, hai tính chất nối bằng 又… 又…, đổi chỗ cho nhau cũng đúng.
  const P = '(?:我|你|您|他|她|它|我们|你们|他们|大家|爸爸|妈妈|父亲|母亲|哥哥|姐姐|弟弟|妹妹|丈夫|妻子|女儿|儿子|朋友|同学|同事|老师|经理|天气|李华|阮明)';
  const T = '(?:今天|明天|昨天|后天|现在|早上|上午|中午|下午|晚上|周末|今年|去年|最近|每天|以前|以后|夏天|冬天|春天|秋天|刚才|下次|一会儿|星期[一二三四五六]|[上下每] 个 (?:月|星期|周末)|这个 (?:星期六|周末|假期))';
  const SWAP = new RegExp(`(^| )(${P}(?: 和 ${P})?) (${T}(?: ${T})*)(?= )`);
  const order = ts => ts.join(' ').replace(/(\S+) 和 (\S+)/, (_, a, b) => [a, b].sort().join(' 和 ')).replace(/又 (\S+) 又 (\S+)/, (_, a, b) => '又 ' + [a, b].sort().join(' 又 ')).replace(SWAP, '$1$3 $2');
  const words = zh => zh.split(' ').map(TT.bare);
  TT.checkOrder = (tiles, zh) => order(tiles) === order(words(zh));
  // Gõ chữ Hán hay pinyin đều được; bỏ qua dấu thanh, dấu câu, khoảng trắng, và các chữ đọc giống hệt nhau.
  const hanzi = t => t.replace(/[^\u4e00-\u9fff]/g, '').replace(/[她它]/g, '他').replace(/[地得]/g, '的');
  const latin = t => t.toLowerCase().normalize('NFD').replace(/u\u0308/g, 'v').replace(/[^a-z]/g, '').replace(/v/g, 'u');
  TT.checkTyped = (text, zh, py) => (/[\u4e00-\u9fff]/.test(text) ? hanzi(text) === hanzi(zh) : latin(text) !== '' && latin(text) === latin(py));
  // 4 câu xếp từ và 3 câu nghe rồi viết lại, lấy từ các câu một vế của bài.
  TT.makeWriting = (l, { audio = true, rand = Math.random } = {}) => {
    const all = [...l.words.map(w => w.ex), ...l.grammar.flatMap(g => g.ex), ...l.dialog.lines.map(x => x.slice(1)), ...l.skills.read, ...l.skills.hear.map(x => x.slice(1))];
    const seen = new Set(), pool = TT.shuffle(all.filter(([zh]) => { const k = TT.bare(zh); return !/[，。！？：、] /.test(zh) && !seen.has(k) && seen.add(k); }), rand);
    const len = ([zh]) => zh.split(' ').length;
    const long = pool.filter(x => len(x) >= 4 && len(x) <= 9), some = (long.length >= 4 ? long : pool.filter(x => len(x) >= 3)).slice(0, 4);
    const orders = some.map(([zh, py, vi]) => { const w = words(zh); let tiles; do tiles = TT.shuffle(w, rand); while (TT.checkOrder(tiles, zh)); return { kind: 'order', zh, py, vi, tiles }; });
    const types = audio ? pool.filter(x => !some.includes(x) && len(x) >= 2 && len(x) <= 5).slice(0, 3).map(([zh, py, vi]) => ({ kind: 'type', zh, py, vi })) : [];
    return [...orders, ...types];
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

  TT.PARTS = ['', 'hoi-thoai', 'ngu-phap', '', 'kiem-tra']; // đuôi đường dẫn của từng phần trong bài; phần 4 kỹ năng dùng nghe, noi, doc, viet
  TT.route = hash => {
    const id = String(hash || '').replace(/^#/, '');
    const [main, skill] = id.split('/'), intro = TT.INTRO.find(l => l.id === id), lesson = TT.LESSONS.find(l => l.id === main);
    if (intro) return { view: 'intro', id, lesson: intro };
    if (lesson) return { view: 'lesson', id: main, lesson, ...(/^(nghe|noi|doc|viet)$/.test(skill) && { skill }), ...(skill && TT.PARTS.includes(skill) && { part: TT.PARTS.indexOf(skill) }) };
    const level = /^thi-/.test(id) && TT.LEVELS.slice(1).find(v => 'thi-' + v.id === id);
    if (level) return { view: 'exam', id, level };
    if (id === 'xep-cap') return { view: 'placement', id };
    return id === 'on-tap' ? { view: 'review', id } : { view: 'home', id: 'trang-chu' };
  };
}

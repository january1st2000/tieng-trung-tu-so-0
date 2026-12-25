/* Phần tính toán: phiên làm bài, chấm điểm, tạo câu hỏi, xếp cấp. Lưu dữ liệu ở store.js, ghi câu trả lời ở record.js, lịch ôn và thống kê ở learn.js, phiên dở và kế hoạch ngày ở plan.js. Không đụng tới giao diện nên kiểm thử được bằng Node. */
{
  const TT = (globalThis.TT = globalThis.TT || {});
  TT.PASS_RATE = 0.8; // ngưỡng đạt dùng chung cho mọi bài kiểm tra và luyện tập; phải trả lời đủ mọi câu
  TT.REVIEW_SIZE = 20; // số từ tối đa của một lượt ôn, để nghỉ lâu ngày quay lại không bị ngợp

  // Mã băm ngắn (FNV-1a): đặt tên file âm thanh và nhận ra bài học đã đổi nội dung.
  TT.hash = t => { let h = 0x811c9dc5; for (const c of t) h = Math.imul(h ^ c.codePointAt(0), 0x01000193) >>> 0; return h.toString(16).padStart(8, '0'); };
  TT.version = x => TT.hash(JSON.stringify(x));

  TT.today = (d = new Date()) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  TT.addDays = (day, n) => {
    const [y, m, d] = day.split('-').map(Number);
    return TT.today(new Date(y, m - 1, d + n));
  };

  TT.run = {
    create: (key, cv, list, more) => ({ key, cv, id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8), list, ans: list.map(() => null), todo: list.map((_, i) => i), i: 0, re: {}, ...more }),
    add(r, list) { for (const q of list) { r.todo.push(r.list.length); r.list.push(q); r.ans.push(null); } },
    cur: r => r.todo[r.i],
    get(r, k = TT.run.cur(r)) { return k in r.re ? r.re[k] : r.ans[k]; },
    // Trả về false nếu câu này đã có câu trả lời: bấm liên tục cũng chỉ tính một lần.
    set(r, v) { const k = TT.run.cur(r); if (k === undefined || TT.run.get(r)) return false; (k in r.re ? r.re : r.ans)[k] = v; return true; },
    // Lần thử thứ mấy của câu k trong lượt này. Số này nằm trong phiên đã lưu, nên tải lại trang vẫn đếm tiếp.
    attempt(r, k = TT.run.cur(r)) { r.tr ||= {}; return (r.tr[k] = (r.tr[k] || (k in r.re ? 1 : 0)) + 1); },
    // Sửa đúng một câu từng sai: chỉ đổi kết quả cuối cùng, kết quả lần đầu giữ nguyên.
    settle(r, k, code) { const a = r.ans[k]; if (a && a !== 's' && !a.ok && TT.isRight(code)) a.f = 'CORRECT_AFTER_RETRY'; },
    // Câu cần làm thêm: bỏ qua, chưa làm, hoặc sai mà làm lại vẫn chưa đúng.
    need: r => r.list.map((_, k) => k).filter(k => !r.list[k].again && (!r.ans[k] || r.ans[k] === 's' || (!r.ans[k].ok && !r.re[k]?.ok))),
    // Làm lại: câu bỏ qua được tính điểm như lần đầu, câu sai chỉ để luyện.
    redo(r) { r.todo = TT.run.need(r); r.i = 0; r.closed = false; for (const k of r.todo) if (r.ans[k]?.ok === false) r.re[k] = null; else r.ans[k] = null; },
    // Lượt đang làm đã trả lời hết, chỉ còn xem kết quả.
    full: r => r.todo.length > 0 && r.todo.every(k => TT.run.get(r, k)),
    tally(r) {
      const a = r.ans.filter((_, k) => !r.list[k].again), n = f => a.filter(f).length;
      const shown = n(x => x?.r === 'REVEALED'), t = TT.score({ total: a.length, right: n(x => x?.ok === true), wrong: n(x => x?.ok === false) - shown, skip: n(x => x === 's'), shown });
      return { ...t, hint: n(x => x?.r === 'CORRECT_WITH_HINT'), fixed: n(x => x?.f === 'CORRECT_AFTER_RETRY') };
    },
  };
  // right gồm cả câu đúng nhờ gợi ý; shown là câu đã xem đáp án mà chưa trả lời, tính là đã làm nhưng không có điểm.
  TT.score = ({ total, right, wrong, skip, shown = 0 }) => {
    const done = right + wrong + shown, rate = (x, y) => (y ? x / y : 0), score = rate(right, total);
    return { total, right, wrong, skip, shown, left: total - done - skip, complete: total > 0 && done === total, doneRate: rate(done, total), hitRate: rate(right, done), score, passed: total > 0 && done === total && score >= TT.PASS_RATE };
  };
  TT.percent = x => `${String(Math.round(x * 1000) / 10).replace('.', ',')}%`;

  /* ---------- Luyện nói ---------- */
  // Dấu của một câu: x đã xem, n đã nghe hết câu mẫu, k máy không phát được mẫu, t tự xác nhận đã đọc to, g đã ghi âm, l đã nghe lại bản ghi.
  TT.said = f => /[nk]/.test(f || '') && /[tg]/.test(f || '');
  TT.sayLabel = f => (!f ? 'Chưa luyện' : TT.said(f) ? (/m/.test(f) ? 'Đã ghi âm, gần mẫu' : /g/.test(f) ? (/l/.test(f) ? 'Đã ghi âm và nghe lại' : 'Đã ghi âm') : 'Đã tự luyện') : /g/.test(f) ? 'Đã ghi âm, chưa nghe mẫu' : /n/.test(f) ? 'Đã nghe mẫu' : 'Đã xem');
  TT.spoken = (lines, sp = {}) => {
    const of = (flags, own) => { const at = lines.map((_, i) => i).filter(own); return { total: at.length, done: at.filter(i => TT.said(flags?.[i])).length }; };
    const parts = { mau: of(sp.mau, () => true), A: of(sp.A, i => lines[i][0] === 'A'), B: of(sp.B, i => lines[i][0] === 'B') };
    return { ...parts, complete: Object.values(parts).some(p => p.total > 0 && p.done === p.total) };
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

  // Mỗi từ trong câu là một cụm pinyin liền. Lúc hiện ra thì tách như từ điển: LǐHuá thành Lǐ Huá, dǎdiànhuà thành dǎ diànhuà.
  let apart;
  TT.showPy = py => (apart ||= new Map(Object.values(TT.GLOSS).filter(g => g.py.includes(' ')).map(g => [g.py.replace(/ /g, ''), g.py]))).get(py) || py.replace(/(\p{Ll})(\p{Lu})/gu, '$1 $2');
  const sentenceQuiz = (word, pool, kind, rand) => {
    const [zh, py, vi] = word.ex, opts = [vi];
    for (const w of TT.shuffle(pool, rand)) if (opts.length < 4 && !opts.includes(w.ex[2]) && w.ex[1] !== py) opts.push(w.ex[2]);
    return { kind, word, zh, py, vi, options: TT.shuffle(opts, rand).map(label => ({ label, ok: label === vi })) };
  };
  // Lưu câu hỏi thì chỉ ghi chữ của từ, đọc lại thì nối về từ thật. Từ không còn trong giáo trình thì trả về null.
  TT.packQuiz = q => ({ ...q, ...(q.word && { word: q.word.zh }), options: q.options.map(({ word, ...o }) => (word ? { ...o, word: word.zh } : o)) });
  TT.openQuiz = (q, byId) => {
    if (!Array.isArray(q?.options) || !q.options.some(o => o.ok) || [q, ...q.options].some(x => x.word && !byId[x.word])) return null;
    return { ...q, ...(q.word && { word: byId[q.word] }), options: q.options.map(o => (o.word ? { ...o, word: byId[o.word] } : o)) };
  };

  // Kiểm tra cuối bài: 8 từ và tối đa 2 câu ngữ pháp của bài.
  TT.makeTest = (l, pool, { rand = Math.random } = {}) => [...TT.makeQuiz(l.words.length < 8 ? TT.wordsIn(l) : l.words, pool, { count: 8, rand }), ...TT.shuffle(TT.grammarQuiz(l, rand), rand).slice(0, 2)];
  TT.grammarQuiz = (l, rand = Math.random) => l.grammar.filter(g => g.bt).map(({ bt }) => ({ kind: 'np', q: bt.q, zh: bt.zh, py: bt.py, vi: bt.vi, why: bt.why, options: TT.shuffle([bt.zh, ...bt.no], rand).map(label => ({ label, ok: label === bt.zh })) }));

  // Bài kiểm tra cuối cấp: 10 câu nghe, 10 câu đọc, 10 từ. Không có âm thanh thì phần nghe đổi thành đọc.
  TT.makeExam = (words, { audio = true, rand = Math.random } = {}) => {
    const picked = TT.shuffle(words, rand).slice(0, 30);
    const sentences = picked.slice(0, 20).map((word, i) => sentenceQuiz(word, words, audio && i < 10 ? 'hear' : 'read', rand));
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
    const at = f => path.findIndex(f), begin = at(l => l.id === state.from);
    const open = path.filter(l => !state.done[l.id] && !TT.waiting(state.tests?.[l.id])), from = Math.max(begin < 0 ? at(l => l.level === state.start) : begin, at(l => l.id === state.last));
    return open.find(l => path.indexOf(l) >= from) || open[0];
  };

  /* ---------- Xếp cấp ---------- */
  // Mỗi cấp 8 câu trải đều từ bài đầu đến bài cuối của cấp: 4 câu từ, 2 câu đọc, 2 câu nghe. Đúng từ 75% câu đã làm thì lên cấp.
  // Gần như chưa biết HSK 1 thì hỏi thêm 4 câu pinyin và thanh điệu, để biết nên học từ Làm quen hay vào thẳng HSK 1.
  const STAGES = TT.catalog.hsk.map(v => v.id);
  TT.PLACE = { max: Math.max(12, STAGES.length * 8), rate: 0.75, least: 5, blank: 2, pinyin: 3 };
  TT.makePlacement = (stage, all, rand = Math.random) => {
    const pick = xs => xs[Math.floor(rand() * xs.length)], tag = qs => qs.map(q => ({ ...q, stage }));
    if (stage === 'pinyin') {
      const ws = all.filter(w => w.level === 'hsk1' && [...w.zh].length === 1 && marks(w.py) === 1), [a, b, c, d] = TT.shuffle(ws, rand);
      const sound = w => { const o = [w]; for (const x of TT.shuffle(ws, rand)) if (o.length < 4 && o.every(y => TT.strip(y.py) !== TT.strip(x.py))) o.push(x); return { kind: 'sound', word: w, options: TT.shuffle(o, rand).map(x => ({ label: x.py, ok: x === w, word: x })) }; };
      const tone = w => ({ kind: 'tone', word: w, options: toneOptions(w.py).map(label => ({ label, ok: label === w.py, word: w })) });
      return tag([tone(a), sound(b), tone(c), sound(d)]);
    }
    const ws = all.filter(w => w.level === stage), n = 8, some = Array.from({ length: n }, (_, i) => pick(ws.slice(Math.floor((i * ws.length) / n), Math.floor(((i + 1) * ws.length) / n))));
    const kinds = TT.shuffle(['word', 'word', 'word', 'word', 'read', 'read', 'hear', 'hear'], rand);
    const vocab = TT.makeQuiz(some.filter((_, i) => kinds[i] === 'word'), ws, { audio: false, rand });
    return tag([...vocab, ...some.flatMap((w, i) => (kinds[i] === 'word' ? [] : [sentenceQuiz(w, ws, kinds[i], rand)])).sort((a, b) => (a.kind < b.kind ? 1 : a.kind > b.kind ? -1 : 0))]);
  };
  // rs: kết quả từng chặng [{stage, right, wrong}]. Trả về chặng kế tiếp hoặc cấp nên bắt đầu.
  TT.placement = rs => {
    const r = rs.at(-1), n = r.right + r.wrong;
    if (r.stage === 'pinyin') return { start: r.right >= TT.PLACE.pinyin ? 'hsk1' : 'lam-quen' };
    const passed = n >= TT.PLACE.least && r.right / n >= TT.PLACE.rate, up = STAGES[STAGES.indexOf(r.stage) + 1];
    if (passed) return up ? { more: up } : { start: r.stage, above: true };
    return r.stage === 'hsk1' && r.right <= TT.PLACE.blank ? { more: 'pinyin' } : { start: r.stage };
  };
  // Bài nên bắt đầu: bài sớm nhất có từ trả lời sai trong cấp được xếp.
  TT.placeLesson = (start, missed) => (TT.LESSONS.find(l => l.level === start && l.words.some(w => missed.includes(w.zh))) || (start === 'lam-quen' ? TT.INTRO[0] : TT.LESSONS.find(l => l.level === start)))?.id || '';

  // Đuôi đường dẫn của từng phần trong bài; phần 4 kỹ năng dùng nghe, noi, doc, viet; “the” là luyện từ bằng thẻ.
  // “chep” là nghe chép, nằm trong phần Nghe.
  TT.PARTS = ['', 'hoi-thoai', 'ngu-phap', '', 'kiem-tra'];
  TT.route = hash => {
    const id = String(hash || '').replace(/^#/, ''), [main, sub] = id.split('/');
    const third = id.split('/')[2]; const lesson = TT.catalog.byId.get(main);
    if (lesson && !lesson.no) return { view: 'intro', id: main, lesson };
    if (lesson) return { view: 'lesson', id: main, lesson, ...(/^(nghe|noi|doc|viet|chep)$/.test(sub) && { skill: sub }), ...(sub === 'chep' && Object.hasOwn(TT.DICT, third) && { kind: third }), ...(sub && TT.PARTS.includes(sub) && { part: TT.PARTS.indexOf(sub) }), ...(sub === 'the' && { part: 0, cards: true }) };
    if (id === 'thi-thu' || (TT.mock?.levels.includes(sub) && (id === TT.mock.link(sub) ||
      (TT.papers?.[sub] && id === TT.mock.link(sub, true))))) return { view: 'mock', id, level: sub, ...(third && { simulation: true }) };
    const level = /^thi-/.test(id) && TT.catalog.hsk.find(v => 'thi-' + v.id === id);
    if (level) return { view: 'exam', id, level };
    if (id === 'xep-cap') return { view: 'placement', id };
    if (main === 'on-tap') return { view: 'review', id: main, ...(/^(the|trac-nghiem|rieng|bo-sung)$/.test(sub) && { mode: sub }) };
    if (main === 'tu-vung') { let zh = ''; try { zh = decodeURIComponent(sub || ''); } catch { /* đường dẫn gõ sai */ } return { view: 'dict', id: main, ...(TT.lessonOf(zh) && { zh }) }; }
    if (main === 'cum-tu') { const x = sub === 'nhom' ? { group: third || '' } : /^[a-z0-9-]+$/.test(sub || '') ? { phrase: sub } : {}; return { view: 'phrases', id: main, ...x }; }
    if (main === 'loi-sai') return { view: 'mistakes', id: main, ...(/^(luyen|chep)$/.test(sub) && { mode: sub }) };
    if (main === 'phat-am') return { view: 'speech', id: main, part: /^(bien-dieu|am-van)$/.test(sub) ? sub : 'thanh' };
    if (main === 'thong-ke') return { view: 'stats', id: main };
    if (main === 'cai-dat') return { view: 'settings', id: main };
    return { view: 'home', id: 'trang-chu' };
  };
}

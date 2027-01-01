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
  // Mỗi câu có một danh sách trật tự được nhận, sinh ra từ câu mẫu. Ngoài danh sách thì tính sai, nên soát được hết: tests/fixtures/viet-hsk1.json ghi tay cho bài 13 đến 22.
  //   1. Thời gian đứng trước hoặc sau chủ ngữ: 明年我去, 我明年去. Có 想, 打算 thì đứng sau hai chữ đó cũng được: 我想明年去. Cụm lớn trước, cụm nhỏ sau: 今天早上八点.
  //   2. Hai bên của 和, 又… 又… đổi chỗ cho nhau. 3. Giá tiền: 四块钱一个, 一个四块钱. 4. 住在哪儿, 在哪儿住.
  //   5. Trật tự riêng của từng câu: TT.ORDERS trong skills-hsk1.js.
  const N = '[零一二两三四五六七八九十]+', AFTER = '(?:前|后|以前|以后)';
  const TIME = Object.entries({
    hoi: '几 月 几 号|几 [点号]|什么 时候|哪 天', // từ để hỏi giờ giấc chỉ đứng sau chủ ngữ
    viec: `(?:下班|下课|上课|上班|考试|毕业|起床|睡觉|跑步|吃 饭) ${AFTER}`,
    qua: `昨天|前天|去年|以前|刚才|最近|每天|有时|后来|最后|(?:上|每)(?: 个)? (?:月|星期|周末|周)|${N} (?:天|年|个 月|个 星期|分钟|个 小时) (?:前|以前)`,
    toi: `今天|明天|后天|现在|白天|早上|上午|中午|下午|晚上|周末|假期|今年|明年|以后|夏天|冬天|春天|秋天|下次|一会儿|星期[一二三四五六日天]|(?:下|这)(?: 个)? (?:月|星期|周末|周)|这个 (?:星期[一二三四五六日天]?|月|周末|假期)|(?:[零一二三四五六七八九] ){4}年|${N} (?:天|年|个 月|个 星期|分钟|个 小时) (?:后|以后)|${N} 月(?: ${N} [号日])?|${N} 号|${N} 点(?: 半| 一 刻| (?:零 )?${N} 分)?`,
    bua: '早饭|午饭|晚饭', // “bữa tối bạn muốn ăn gì”: bữa ăn đứng như thời gian khi câu còn 吃 ở sau
  }).map(([kind, re]) => [kind, new RegExp(`^(?:${re})(?= |$)`)]);
  const PRO = /^(?:我|你|您|他|她|它|谁|(?:我|你|他|她|它)们|大家)$/, NAME = /^(?:李华|阮明|王|李|北京|上海|河内|中国|越南)$/, VERBAL = /^(?:工作|学习|考试|锻炼|感冒|帮助|照顾|支持|运动|比赛|变化|影响|表演|进步|计划|会议|星期|月)$/;
  const sort = t => (PRO.test(t) ? 'p' : t === '的' ? 'e' : /^[这那]$/.test(t) ? 'z' : t === '每' ? 'r' : /^(?:[这那]个|[这那有]些|有的)$/.test(t) ? 'd' : t === '很' ? 'h' : t === '多' ? 'u' : new RegExp(`^${N}$`).test(t) ? 'm'
    : /^(?:个|本|件|家|口|条|张|杯|位|种|间|名|双|斤|公斤|块|次)$/.test(t) ? 'q' : NAME.test(t) || (!VERBAL.test(t) && /^(?:danh từ|từ chỉ nơi chốn)/.test(TT.INFO?.[t]?.[1] || '')) ? 'n' : 'x');
  // Cụm danh từ đứng đầu ts: 我, 我妈妈, 我们公司, 这个电影, 很多人, 办公室的空调. Trả về số chữ của cụm.
  const phrase = ts => ts.map(sort).join('').match(/^(?:(?:d|zm?q|rq|hu)n+(?:en+)?|(?:pe?)?n+(?:en+)?|p)/)?.[0].length || 0;
  const times = ts => {
    const out = []; let i = 0;
    for (;;) { const rest = ts.slice(i).join(' '), hit = TIME.map(([kind, re]) => [kind, rest.match(re)?.[0]]).filter(x => x[1]).sort((a, b) => b[1].length - a[1].length)[0]; if (!hit || (hit[0] === 'bua' && !ts.slice(i).includes('吃'))) return [out, i]; out.push(hit); i += hit[1].split(' ').length; }
  };
  // Mọi cách đặt các cụm thời gian của một vế, giữ nguyên thứ tự giữa chúng.
  const byTime = ts => {
    const [before, i] = times(ts), a = phrase(ts.slice(i)); let j = i + a, A = ts.slice(i, j), B = [];
    const pair = () => { const n = ts[j] === '和' ? phrase(ts.slice(j + 1)) : 0; if (n) { B = ts.slice(j, j + 1 + n); j += 1 + n; } };
    if (!a) return []; pair(); const [after, k] = times(ts.slice(j)), all = [...before, ...after]; j += k; if (!B.length && after.length) pair();
    const R = ts.slice(j), wish = /^(?:想|打算)$/.test(R[0]) && /^[x]/.test(sort(R[1] || '')), person = PRO.test(A[0]);
    if (!all.length || R[0] === '的' || !R.some(t => !/^[吗呢吧了]$/.test(t)) || (!person && all.some(t => t[0] === 'viec' || t[0] === 'bua'))) return [];
    const can = (kind, slot) => (slot === 1 ? kind !== 'hoi' && B.length && R[0] !== '都' : slot === 3 ? wish && kind !== 'qua' && kind !== 'hoi' && kind !== 'viec' : slot === 2 || kind !== 'hoi');
    let ways = [[]]; for (const [kind] of all) ways = ways.flatMap(w => [0, 1, 2, 3].filter(s => s >= (w.at(-1) || 0) && can(kind, s)).map(s => [...w, s]));
    return ways.map(w => { const at = s => all.filter((_, n) => w[n] === s).flatMap(t => t[1].split(' ')); return [...at(0), ...A, ...at(1), ...B, ...at(2), ...(wish ? [R[0], ...at(3), ...R.slice(1)] : R)]; });
  };
  const ONE = `[一二两三四五六七八九十] (?:个|本|件|杯|双|斤|公斤|条|张)`, COST = `(?:(?:[零一二两三四五六七八九十百千]+ )+(?:块|元)(?: 钱)?(?: ${N} 角)?|多少 钱)`;
  // Hai bên của 和 phải đổi trọn cụm: 一个哥哥和两个妹妹 thành 两个妹妹和一个哥哥, không đổi lẻ từng chữ.
  const pairs = ts => {
    const i = ts.indexOf('和'), left = ts.slice(0, i), right = ts.slice(i + 1); if (i < 1 || !right.length || left.some((_, n) => { const [t, end] = times(left.slice(n)); return t.length && n + end === left.length; })) return []; // 我中午和同学去: 和 không nối 中午 với 同学
    const len = xs => { const c = xs.map(sort).join(''); return c.match(/^(?:mqn|pen)/) ? 3 : /^(?:中国|黑|白|红|新)$/.test(xs[0]) && xs[1] ? 2 : 1; }, r = len(right);
    const l = [3, 2].find(n => left.length >= n && len(left.slice(-n)) === n) || 1, put = (a, b) => [...left.slice(0, i - a), ...right.slice(0, b), '和', ...left.slice(i - a), ...right.slice(b)];
    if (r > 1) return [put(l, r)];
    return [put(l === 3 && left.at(-2) === '的' ? 1 : l, 1)]; // 我的姐姐和妹妹: 我的 đi với cả hai, nên chỉ đổi 姐姐 với 妹妹
  };
  const swaps = ts => {
    const t = ts.join(' '), out = [], put = x => { if (x !== t) out.push(x.split(' ')); };
    put(t.replace(/又 (\S+) 又 (\S+)/, '又 $2 又 $1')); put(t.replace(/住 在 (什么 地方|\S+)(?=$| 吗$)/, '在 $1 住')); put(t.replace(new RegExp(`^(${ONE}) (${COST})$`), '$2 $1'));
    const m = t.match(new RegExp(`^(.*? )?(${COST}) (${ONE})$`)); if (m && (m[1] || '').trim().split(' ').every(x => !x || sort(x) !== 'x')) put(`${m[1] || ''}${m[3]} ${m[2]}`);
    return [...out, ...pairs(ts), ...byTime(ts)];
  };
  const words = zh => zh.split(' ').map(TT.bare), known = new Map();
  TT.orders = zh => {
    if (known.has(zh)) return known.get(zh);
    const parts = [[]]; for (const w of zh.split(' ')) { parts.at(-1).push(TT.bare(w)); if (/[，；。！？]$/.test(w)) parts.push([]); }
    let all = ['']; for (const p of parts.filter(p => p.length)) {
      const key = p.join(' '), seen = new Set([key, ...(TT.ORDERS?.[key] || [])]); for (const x of seen) for (const y of swaps(x.split(' '))) seen.add(y.join(' '));
      all = all.flatMap(a => [...seen].map(x => (a ? `${a} ${x}` : x))).slice(0, 500);
    }
    known.set(zh, new Set(all)); return known.get(zh);
  };
  TT.checkOrder = (tiles, zh) => TT.orders(zh).has(tiles.join(' '));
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
  const STAGES = ['hsk1', 'hsk2', 'hsk3'];
  TT.PLACE = { rate: 0.75, least: 5, blank: 2, pinyin: 3 };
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
    const third = id.split('/')[2]; const intro = TT.INTRO.find(l => l.id === main), lesson = TT.LESSONS.find(l => l.id === main);
    if (intro) return { view: 'intro', id: main, lesson: intro };
    if (lesson) return { view: 'lesson', id: main, lesson, ...(/^(nghe|noi|doc|viet|chep)$/.test(sub) && { skill: sub }), ...(sub === 'chep' && Object.hasOwn(TT.DICT, third) && { kind: third }), ...(sub && TT.PARTS.includes(sub) && { part: TT.PARTS.indexOf(sub) }), ...(sub === 'the' && { part: 0, cards: true }) };
    if (/^thi-thu(\/hsk[123])?$/.test(id)) return { view: 'mock', id, level: sub };
    const level = /^thi-/.test(id) && TT.LEVELS.slice(1).find(v => 'thi-' + v.id === id);
    if (level) return { view: 'exam', id, level };
    if (id === 'xep-cap') return { view: 'placement', id };
    if (main === 'on-tap') return { view: 'review', id: main, ...(/^(the|trac-nghiem|rieng|bo-sung)$/.test(sub) && { mode: sub }) };
    if (id === 'luyen-viet/dien') return { view: 'fillHanzi', id };
    if (id === 'luyen-viet/manh') return { view: 'pieces', id };
    if (main === 'luyen-viet') {
      let zh; try { zh = decodeURIComponent(sub || ''); } catch { /* mở danh sách */ }
      return { view: 'handwriting', id: main, ...(Object.hasOwn(TT.HANZI || {}, zh) && { zh }) };
    }
    if (main === 'tu-vung') { let zh = ''; try { zh = decodeURIComponent(sub || ''); } catch { /* đường dẫn gõ sai */ } return { view: 'dict', id: main, ...(TT.lessonOf(zh) && { zh }) }; }
    if (main === 'cum-tu') { const x = sub === 'nhom' ? { group: third || '' } : /^[a-z0-9-]+$/.test(sub || '') ? { phrase: sub } : {}; return { view: 'phrases', id: main, ...x }; }
    if (main === 'loi-sai') return { view: 'mistakes', id: main, ...(/^(luyen|chep)$/.test(sub) && { mode: sub }) };
    if (main === 'phat-am') return { view: 'speech', id: main, part: /^(bien-dieu|am-van)$/.test(sub) ? sub : 'thanh' };
    if (main === 'thong-ke') return { view: 'stats', id: main };
    if (main === 'cai-dat') return { view: 'settings', id: main };
    return { view: 'home', id: 'trang-chu' };
  };
}

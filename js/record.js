/* Ghi lại từng câu trả lời. Đây là cửa duy nhất đưa việc học vào nhật ký: trắc nghiệm, thẻ, nghe chép, viết, nói, kiểm tra đều đi qua TT.answer.
 * Mỗi câu của mỗi lượt làm là một sự kiện có mã riêng (mã lượt : số câu), nên gửi lại bao nhiêu lần cũng chỉ tính một lần.
 * Cấu trúc sự kiện và quy tắc: docs/audit-v2.5/DATA_CONSISTENCY.md */
{
  const TT = (globalThis.TT = globalThis.TT || {});

  /* ---------- Kết quả của một câu ---------- */
  TT.RESULTS = { CORRECT: 'Đúng độc lập', CORRECT_WITH_HINT: 'Đúng có gợi ý', CORRECT_AFTER_RETRY: 'Đúng sau khi sửa', INCORRECT: 'Sai', REVEALED: 'Xem đáp án', SKIPPED: 'Bỏ qua', UNANSWERED: 'Chưa trả lời', PRACTICED: 'Đã luyện, không chấm' };
  // Kết quả của riêng một lần thử. “Đúng sau khi sửa” chỉ có khi lần đầu chưa đúng, nên do TT.answer kết luận.
  TT.outcome = ({ ok, skip, shown, hints }) => (skip ? 'SKIPPED' : shown ? 'REVEALED' : !ok ? 'INCORRECT' : hints ? 'CORRECT_WITH_HINT' : 'CORRECT');
  TT.isRight = r => r === 'CORRECT' || r === 'CORRECT_WITH_HINT';
  // Kết quả của câu k trong một lượt đang lưu. Lượt làm từ bản trước không có r, f thì suy ra từ ok.
  TT.resultOf = (run, k) => { const a = run.ans[k]; return !a ? 'UNANSWERED' : a === 's' ? 'SKIPPED' : a.f || a.r || (a.ok ? 'CORRECT' : 'INCORRECT'); };

  /* ---------- Ghi nhật ký ---------- */
  // Kỹ năng và khả năng mà mỗi loại câu hỏi đo được.
  const SKILL = { meaning: 'doc', reverse: 'doc', read: 'doc', listen: 'nghe', tone: 'nghe', sound: 'nghe', hear: 'nghe', np: 'np', order: 'viet', type: 'viet', han: 'nghe', py: 'nghe', fill: 'nghe', xep: 'nghe', thanh: 'nghe' };
  const ABILITY = { meaning: 'n', reverse: 'c', listen: 'g', tone: 'g', sound: 'g', han: 'v', py: 'g', thanh: 'g' };
  TT.abilityOf = q => ABILITY[q.kind];
  TT.skillOf = (q, fall) => SKILL[q.kind] || (q.syl ? 'nghe' : fall || 'np');
  const today = (state, day) => (state.days[day] ||= { s: 0, k: {}, r: {} });
  const add = (o, k, i, n = 1) => { const p = (o[k] ||= [0, 0]); p[i] += n; return p; };
  // Kết quả để đếm: thẻ tự chấm là tự luyện, không lẫn vào số câu đúng sai.
  const codeOf = (code, self) => (self && code !== 'SKIPPED' ? 'PRACTICED' : code);
  const mark = (state, day, code) => { const d = today(state, day); (d.r ||= {})[code] = (d.r[code] || 0) + 1; };
  const wordOf = (state, zh, day) => { const x = (state.words[zh] ||= { a: day, l: day, q: 0, run: 0, last: 'q' }); if (day > x.l) x.l = day; return x; };
  TT.begin = (state, id, hash, day) => { state.begun[id] ||= day; if (hash) state.place = hash; today(state, day); };
  TT.addTime = (state, day, s) => { today(state, day).s += s; };
  // Người học tự chạm tới một từ: bấm nghe, xem nét, mở nghĩa, lật thẻ. Mở trang bài học thì chưa tính.
  TT.meet = (state, zh, day) => { if (!TT.lessonOf(zh) || state.met[zh]) return false; state.met[zh] = day; return true; };

  const FIX = 3; // đúng liên tiếp chừng này lần thì coi như đã khắc phục
  TT.FIX = FIX;
  TT.wrongId = q => `${q.kind}/${q.word ? (q.word.zh || q.word) : TT.hash((q.q || '') + (q.zh || '') + (q.syl || ''))}`;
  TT.packQuestion = q => { const { again, of, stage, ...x } = q; return q.options ? TT.packQuiz(x) : { ...x, ...(x.word && { word: x.word.zh || x.word }) }; };
  // Đáp án đúng theo đúng dạng câu hỏi đòi: hỏi pinyin thì trả về pinyin, hỏi chữ thì trả về chữ.
  TT.rightOf = q => q.options?.find(o => o.ok)?.label ?? (['py', 'thanh'].includes(q.kind) ? q.py : q.zh) ?? '';

  // Đang đồng bộ mà đồng hồ máy lệch hẳn so với máy chủ thì TT.skew là độ lệch (mili giây), xem js/sync.js.
  const stampOf = now => new Date((now || Date.now()) + (TT.skew || 0)).toISOString();
  let serial = 0;
  const newId = () => `${Date.now().toString(36)}-${(++serial).toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
  /* Một lần thử trả lời. e: { id, sid, q, ok, skip, shown, hints, tries, p, typed, ms, now, self, day, lesson, skill, type, srs }
   *   id     mã sự kiện: mã lượt làm và số câu. sid là mã lượt làm
   *   ok     đúng hay sai; skip bỏ qua; shown xem đáp án; hints số gợi ý đã mở; tries đây là lần thử thứ mấy của câu này
   *   p, typed  lựa chọn đã bấm, hoặc nguyên văn đã gõ
   *   srs    'co' ghi vào lịch ôn, 'sai' chỉ ghi khi sai, bỏ trống thì không đụng tới lịch
   * Trả về sự kiện nếu có ghi, null nếu lần gửi này đã được tính rồi. */
  TT.answer = (state, e) => {
    const { q, day } = e, w = q.word, now = TT.outcome(e), id = e.id || newId(), old = state.log.findLast(x => x.eventId === id), skill = e.self ? 'the' : TT.skillOf(q, e.skill);
    if (old && old.firstResult !== 'SKIPPED') return again(state, old, e, now);
    if (old && now === 'SKIPPED') return null;
    const l = TT.path().find(x => x.id === e.lesson) || (w && TT.lessonOf(w.zh)), mine = e.typed ?? q.options?.[e.p]?.label ?? '';
    const ev = { eventId: id, sessionId: e.sid || '', lessonId: l?.id || '', levelId: l ? TT.levelIn(l) : '', skill, exerciseType: e.type || '', questionId: e.self ? `the/${w.zh}` : TT.wrongId(q), wordId: w ? w.zh : '', userAnswer: String(mine).slice(0, 120), correctAnswer: e.self ? '' : String(TT.rightOf(q)).slice(0, 120), firstResult: now, finalResult: now, hintCount: e.hints || 0, attemptCount: now === 'SKIPPED' || now === 'REVEALED' ? e.tries || 0 : e.tries || 1, durationMs: Math.max(0, Math.round(e.ms || 0)), timestamp: stampOf(e.now), day };
    if (old) { const r = state.days[old.day]?.r; if (r?.SKIPPED && !--r.SKIPPED) delete r.SKIPPED; Object.assign(old, ev, { skipped: true }); } else state.log.push(ev); // câu từng bỏ qua, nay mới trả lời lần đầu
    const did = old || ev, right = TT.isRight(now); mark(state, day, codeOf(now, e.self));
    if (w) {
      const x = wordOf(state, w.zh, day), ab = e.self ? 't' : ABILITY[q.kind];
      if (now === 'SKIPPED') { x.q++; if (x.last !== 's') x.last = 'q'; }
      else if (now === 'REVEALED') { x.xem = (x.xem || 0) + 1; x.run = 0; if (x.last !== 's') x.last = 'g'; }
      else if (now === 'CORRECT_WITH_HINT') { x.goi = (x.goi || 0) + 1; x.last = 'g'; } // không cộng vào cột đúng, không cộng vào cột sai
      else if (ab) { add(x, ab, right ? 0 : 1); x.run = right ? x.run + 1 : 0; x.last = right ? 'd' : 's'; }
    }
    if (now === 'SKIPPED') return did;
    if (w && (e.srs === 'co' || (e.srs === 'sai' && !right))) state.cards[w.zh] = now === 'REVEALED' ? { ...state.cards[w.zh], level: 1, due: TT.addDays(day, 1) } : TT.grade(state.cards[w.zh], right, day, e.self, now === 'CORRECT_WITH_HINT');
    if (now === 'REVEALED') return did; // không phải câu trả lời, nên không vào tỷ lệ đúng và không vào sổ lỗi sai
    const p = add(today(state, day).k, skill, 0); if (right && !e.self) p[1]++;
    if (e.self) return did;
    const wid = TT.wrongId(q), was = state.wrong[wid];
    if (now === 'CORRECT') { if (was) { was.ok++; was.run++; was.rev = day; if (was.run >= FIX) was.fixed ||= day; } }
    else if (now === 'CORRECT_WITH_HINT') { if (was) { was.goi = (was.goi || 0) + 1; was.rev = day; } } // chưa đủ để coi là khắc phục
    else {
      const pick = q.options?.[e.p], { fixed, ...keep } = was || {};
      state.wrong[wid] = { ok: 0, first: day, ...keep, q: TT.packQuestion(q), mine: String(mine), right: TT.rightOf(q), lesson: l?.id || keep.lesson || '', skill, last: day, n: (was?.n || 0) + 1, run: 0, ...(was && { rev: day }) };
      if (pick?.word && w && pick.word.zh !== w.zh) { const k = `${w.zh}|${pick.word.zh}`; state.mix[k] = (state.mix[k] || 0) + 1; }
    }
    return did;
  };
  // Thử lại chính câu đó trong cùng lượt: chỉ sửa kết quả cuối cùng. Kết quả lần đầu, số lần sai, lịch ôn giữ nguyên.
  const again = (state, ev, e, now) => {
    const n = e.tries || 0; if (n <= ev.attemptCount && !(now === 'REVEALED' && ev.finalResult === 'INCORRECT')) return null; // bấm liên tục, tải lại trang, hoặc tab khác đã gửi
    if (now === 'SKIPPED') return null;
    ev.attemptCount = Math.max(ev.attemptCount, n); ev.hintCount = Math.max(ev.hintCount, e.hints || 0); ev.durationMs += Math.max(0, Math.round(e.ms || 0));
    if (TT.isRight(ev.firstResult)) return ev;
    const w = state.wrong[ev.questionId];
    if (TT.isRight(now)) { if (ev.finalResult !== 'CORRECT_AFTER_RETRY') { ev.finalResult = 'CORRECT_AFTER_RETRY'; if (!e.self) mark(state, e.day, 'CORRECT_AFTER_RETRY'); if (w) { w.sua = (w.sua || 0) + 1; w.rev = e.day; } } }
    else if (ev.finalResult !== 'CORRECT_AFTER_RETRY') ev.finalResult = now;
    return ev;
  };
  TT.NEAR = 'Máy: gần mẫu'; // note cho biết nguồn: người học tự xác nhận, có ghi âm, hay máy đo thấy gần mẫu
  // Việc luyện không có đúng sai: đọc to một câu. Mỗi câu của mỗi vai chỉ tính một lần trong ngày.
  TT.practiced = (state, { id, sid = '', lesson = '', skill, type, question, note = '', ms = 0, day, now }) => {
    const old = state.log.find(x => x.eventId === id); if (old) { if (note === TT.NEAR) old.userAnswer = note; return null; } // làm lại không tính thêm lượt, chỉ ghi nhận đã có lần gần mẫu
    const l = TT.path().find(x => x.id === lesson), ev = { eventId: id, sessionId: sid, lessonId: lesson, levelId: l ? TT.levelIn(l) : '', skill, exerciseType: type, questionId: question, wordId: '', userAnswer: note, correctAnswer: '', firstResult: 'PRACTICED', finalResult: 'PRACTICED', hintCount: 0, attemptCount: 1, durationMs: ms, timestamp: stampOf(now), day };
    state.log.push(ev); mark(state, day, 'PRACTICED'); add(today(state, day).k, skill, 0); return ev;
  };
  TT.startFill = (st, group, order, mode) => {
    const id = 'pf-' + newId();
    st.fills[id] = TT.pinyinFill.start(group, order, mode);
    return id;
  };
  TT.answerFill = (st, id, index, action, value, expected) => {
    const r = st.fills[id];
    if (expected && (!r || r.order !== expected.order || r.group !== expected.group ||
        r.mode !== expected.mode || r.shown !== expected.shown || r.draft !== expected.draft ||
        r.results !== expected.results || r.at !== expected.at)) return false;
    if (!TT.pinyinFill.act(r, index, action, value)) return false;
    if (r.results.length > index) today(st, r.day);
    return true;
  };
  TT.startPieces = (st, group, order) => {
    const r = TT.pieces.start(group, order), id = 'pc-' + newId();
    if (!TT.pieces.valid(r)) throw Error('Nhóm mảnh chữ không hợp lệ');
    st.pieces[id] = r;
    return id;
  };
  // Chỉ nhận một lựa chọn cho đúng câu đang mở, kể cả khi tab khác vừa ghi.
  TT.pickPiece = (st, id, index, part, draft = false, expected) => {
    const r = st.pieces[id];
    if (!r || index !== r.picks.length || index >= r.order.length ||
        typeof part !== 'string' || part.length !== 1 || !r.options.includes(part)) return false;
    if (expected && (r.group !== expected.group || r.order !== expected.order || r.options !== expected.options ||
        r.picks !== expected.picks || r.draft !== expected.draft || r.at !== expected.at)) return false;
    if (!draft && !r.times) r.times = Array(index).fill(r.at);
    r.day = TT.today(); r.at = Math.max(Date.now(), r.at + 1);
    if (draft) { r.draft = part; return true; }
    delete r.draft;
    r.times.push(r.at);
    r.picks += part;
    today(st, r.day);
    return true;
  };
  // Mỗi lượt mang theo ngữ cảnh thực tế. Không lưu hình vẽ hoặc nội dung người dùng gõ.
  TT.recordWriting = (state, zh, mode, { day = TT.today(), tries = 1, ok, cue, py, pos } = {}) => {
    const item = TT.HANZI?.[zh];
    if (!item || !['trace', 'free', 'ime'].includes(mode)) return;
    const id = 'hw-' + newId();
    (state.writing ||= {})[id] = { zh, day, at: Date.now(), mode, tries,
      cue: cue ?? item.cue, py: py ?? item.sound, pos: pos ?? item.pos,
      ...(mode !== 'free' && { ok }) };
    today(state, day);
    return id;
  };
  // Giữ thống kê cũ khi viết thẻ đơn. Tô một chữ trong từ ghép không phải luyện thẻ đơn đó.
  TT.wrote = (state, zh, ok, day, details = {}) => {
    const id = TT.recordWriting(state, zh, 'trace', { ...details, day, ok });
    if (TT.lessonOf(zh)) {
      const x = wordOf(state, zh, day); today(state, day); add(x, 'v', ok ? 0 : 1);
    }
    return id;
  };
  // Kết quả một bài: giữ riêng lần tốt nhất, lần gần nhất và lịch sử. Cùng một lượt làm (id) mà làm nốt câu bỏ qua thì sửa dòng cũ, không thêm dòng mới.
  TT.result = (state, key, t, id, day, now) => {
    const r = { right: t.right, wrong: t.wrong, skip: t.skip, total: t.total, ...(t.shown && { shown: t.shown }), ...(t.hint && { hint: t.hint }), day, passed: t.passed, at: +(now || new Date()) }, same = state.hist.findIndex(h => h.id === id && h.k === key), old = state.late[key], was = state.hist[same];
    // Làm lại câu sai không đổi điểm lần đầu, nên ngày giờ của lượt cũng giữ nguyên.
    if (was && ['right', 'wrong', 'skip', 'total', 'shown', 'hint'].every(k => (was[k] || 0) === (r[k] || 0))) return;
    if (same < 0) state.hist.push({ id, k: key, ...r }); else state.hist[same] = { id, k: key, ...r };
    state.late[key] = { ...r, n: (old?.n || (state.tests[key] ? 1 : 0)) + (same < 0 ? 1 : 0) || 1 };
    if (TT.better(state.tests[key], r)) state.tests[key] = r;
  };

  /* ---------- Tính lại từ nhật ký ---------- */
  // Các con số cộng dồn, dựng lại từ danh sách sự kiện. Dùng khi gộp hai bản sao lưu và để kiểm tra bộ đếm có khớp dữ liệu gốc không.
  TT.fromLog = log => {
    const out = { days: {}, words: {}, wrong: {} };
    for (const e of log) {
      const d = (out.days[e.day] ||= { k: {}, r: {} }), graded = TT.isRight(e.firstResult) || e.firstResult === 'INCORRECT', self = e.skill === 'the';
      const code = codeOf(e.firstResult, self); d.r[code] = (d.r[code] || 0) + 1;
      if (graded || e.firstResult === 'PRACTICED') { const p = add(d.k, e.skill, 0); if (!self && TT.isRight(e.firstResult)) p[1]++; }
      if (e.firstResult === 'INCORRECT' && !self) out.wrong[e.questionId] = (out.wrong[e.questionId] || 0) + 1;
      const ab = self ? 't' : ABILITY[e.questionId.split('/')[0]];
      if (e.wordId && ab && (e.firstResult === 'CORRECT' || e.firstResult === 'INCORRECT')) add((out.words[e.wordId] ||= {}), ab, e.firstResult === 'CORRECT' ? 0 : 1);
    }
    return out;
  };

  /* ---------- Loại lỗi và lời giải thích ---------- */
  TT.ERRORS = { thanh: 'Sai thanh điệu', 'thanh-mau': 'Sai thanh mẫu', 'van-mau': 'Sai vận mẫu', chu: 'Sai chữ Hán', nghia: 'Sai nghĩa', 'ngu-phap': 'Sai ngữ pháp', 'trat-tu': 'Sai trật tự từ', thieu: 'Thiếu từ', thua: 'Thừa từ', dang: 'Sai dạng câu trả lời', khac: 'Sai kiến thức bài học' };
  const HAN = /[\u4e00-\u9fff]/, plain = t => t.replace(/ /g, ''), toneName = t => (t && t < 5 ? `thanh ${t}` : 'thanh nhẹ'), show = x => TT.showPinyin(x);
  const halves = s => { const i = /^(?:zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw])?/.exec(s)[0]; return [i, s.slice(i.length)]; };
  const syllable = (a, b, out) => { const [i, f] = halves(a.s), [j, g] = halves(b.s); if (i !== j) out.add('thanh-mau'); if (f !== g && f.replace(/v/g, 'u') !== g) out.add('van-mau'); if ((a.t || 5) !== (b.t || 5)) out.add('thanh'); };
  // So pinyin đúng với pinyin người học ghi: từng cặp tiếng, tiếng thiếu, tiếng thừa.
  const comparePinyin = (py, mine) => { const got = TT.readPinyin(mine), want = TT.readPinyin(py); return got?.length && want ? TT.pairPinyin(want, got) : null; };
  const pinyinOf = (q, w) => (['py', 'thanh', 'tone', 'sound'].includes(q.kind) ? (q.py || w?.py) : q.kind === 'type' ? q.py : null);
  const wordFor = x => { const zh = typeof x === 'string' ? x : x?.zh; return zh && TT.lessonOf(zh)?.words.find(w => w.zh === zh); };
  const byMeaning = vi => TT.LESSONS.flatMap(l => l.words).find(w => w.vi === vi), bag = t => t.split(' ').map(TT.bare).filter(Boolean);
  // m: { q, mine } của sổ lỗi sai hoặc của câu vừa trả lời. Trả về { errors: [mã lỗi], why: [câu giải thích] }.
  TT.diagnose = ({ q, mine }) => {
    const errors = new Set(), why = [], w = wordFor(q.word), py = pinyinOf(q, w), right = TT.rightOf(q), did = ['tone', 'sound', 'thanh'].includes(q.kind) ? 'chọn' : 'ghi';
    if (py && mine && !HAN.test(mine)) {
      const ps = comparePinyin(py, mine) || [], many = ps.length > 1; if (!ps.length) { errors.add('van-mau'); why.push('Trang không đọc được pinyin bạn ghi. Viết như nǐ hǎo hoặc ni3 hao3.'); }
      let at = 0; for (const [a, b] of ps) {
        if (a) at++; const name = many ? `Tiếng thứ ${at}` : 'Tiếng này';
        if (a && !b) { errors.add('thieu'); why.push(`Thiếu tiếng ${show(a)}.`); } else if (!a) { errors.add('thua'); why.push(`Thừa tiếng ${show(b)}.`); }
        else { const e = new Set(); syllable(a, b, e); for (const x of e) errors.add(x); if (e.size) why.push(e.has('thanh') && e.size === 1 ? `${name} đọc ${show(a)}, ${toneName(a.t)}. ${b.t ? `Bạn ${did} ${show(b)}, ${toneName(b.t)}.` : 'Bạn chưa ghi thanh.'}` : `${name} đọc ${show(a)}, bạn ${did} ${show(b)}.`); }
      }
      if (w && !many && TT.readPinyin(w.py)?.[0] && !TT.readPinyin(w.py)[0].t) why.push(`${w.zh}${TT.INFO?.[w.zh]?.[1] ? ` là ${TT.INFO[w.zh][1]},` : ''} đọc nhẹ và ngắn, nên pinyin không có dấu.`);
    } else if (q.kind === 'py' && HAN.test(mine || '')) { errors.add('dang'); why.push(`Câu này cần gõ pinyin: ${right}. Bạn đã gõ chữ Hán.`);
    } else if (q.kind === 'han' && mine && !HAN.test(mine)) { errors.add('dang'); why.push(`Câu này cần gõ chữ Hán: ${plain(right)}. Bạn chưa gõ chữ Hán nào.`);
    } else if (q.kind === 'np') {
      const a = bag(q.zh), b = bag(mine || ''), same = [...a].sort().join() === [...b].sort().join(), has = (x, y) => { const r = [...x]; return y.every(t => { const i = r.indexOf(t); if (i < 0) return false; r.splice(i, 1); return true; }); };
      errors.add(same ? 'trat-tu' : 'ngu-phap'); if (mine && !same) { if (has(a, b)) errors.add('thieu'); else if (has(b, a)) errors.add('thua'); }
      if (q.why) why.push(q.why);
    } else if (['order', 'xep'].includes(q.kind)) {
      errors.add('trat-tu'); const a = q.zh.split(' ').map(TT.bare), b = (mine || '').split(' '), i = a.findIndex((x, k) => x !== b[k]);
      if (mine && i >= 0) why.push(`Từ thứ ${i + 1} trong câu mẫu là ${a[i]}${b[i] ? `, bạn đặt ${b[i]}` : ''}.`);
    } else if (['han', 'type'].includes(q.kind)) {
      if (!mine) errors.add('chu');
      else for (const c of TT.gradeHan(mine, q.zh).cells) { if (c.k === 'sai') { errors.add('chu'); why.push(`Chữ đúng là ${c.want}, bạn viết ${c.got}.`); } if (c.k === 'thieu') { errors.add('thieu'); why.push(`Thiếu chữ ${c.want}.`); } if (c.k === 'thua') { errors.add('thua'); why.push(`Thừa chữ ${c.got}.`); } }
      if (!errors.size) errors.add('chu');
    } else if (['listen', 'reverse', 'fill'].includes(q.kind)) {
      const x = wordFor(mine), a = w && TT.readPinyin(w.py), b = x && TT.readPinyin(x.py);
      if (q.kind === 'listen' && a && b && a.length === b.length && a.some((s, i) => s.s === b[i].s)) for (const [i, s] of a.entries()) syllable(s, b[i], errors); // nghe nhầm hai từ gần âm
      if (!errors.size) errors.add('chu');
      if (x) why.push(`Bạn chọn ${x.zh} (${x.py}), nghĩa là ${x.vi}.`);
    } else if (['meaning', 'hear', 'read'].includes(q.kind)) {
      errors.add('nghia'); const x = q.kind === 'meaning' && byMeaning(mine); if (x) why.push(`“${x.vi}” là nghĩa của ${x.zh} (${x.py}).`);
    } else {
      const a = TT.readPinyin(right), b = mine && TT.readPinyin(mine); // câu hỏi của bài làm quen, câu hỏi nghe hiểu, đọc hiểu
      if (a?.length === 1 && b?.length === 1 && !/\s/.test(right) && /[\u0300-\u030c]/.test(right.normalize('NFD'))) syllable(a[0], b[0], errors);
      if (!errors.size) errors.add(q.zh ? 'nghia' : 'khac'); if (q.why) why.push(q.why);
    }
    if (w) why.push(`${w.zh} (${w.py}) nghĩa là ${w.vi}.`);
    else if (q.zh && q.vi && q.kind !== 'np') why.push(`Cả câu: ${plain(q.zh)} (${q.py}) nghĩa là “${q.vi}”`);
    else if (q.zh && q.options && !q.why) why.push(`Câu ${plain(q.zh)} (${q.py}) cho biết: ${right}${/[.!?…]$/.test(right) ? '' : '.'}`);
    return { errors: [...errors], why: [...new Set(why.filter(Boolean))] };
  };
  // Cho xem pinyin kèm tên thanh: ma1 → ma1 (mā); ma → ma (thanh nhẹ).
  TT.mineText = t => { if (HAN.test(t) || !/[1-5]/.test(t)) return t; const x = TT.readPinyin(t); return x?.length ? `${t} (${x.map(show).join(' ')})` : t; };
  TT.pinyinText = py => { const x = TT.readPinyin(py); return x?.length && x.length <= 4 ? `${py} (${x.map(s => toneName(s.t)).join(', ')})` : py; };
}

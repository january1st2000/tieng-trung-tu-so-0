/* Phiên học dở và kế hoạch trong ngày. Cả hai đều suy ra từ dữ liệu đã ghi: phiên lấy từ các lượt làm bài đang lưu, tiến độ nhiệm vụ lấy từ nhật ký sự kiện. */
{
  const TT = (globalThis.TT = globalThis.TT || {});

  /* ---------- Phiên học ---------- */
  // Dấu nhận ra nội dung mà một lượt làm bài đã dùng. Dấu khác đi là bài đã đổi, còn lượt cũ có mở lại được không thì xem TT.runLives.
  const marks = new Map(), once = (k, f) => { if (!marks.has(k)) marks.set(k, f()); return marks.get(k); };
  TT.runCv = (key, kind = '') => {
    const [id, part = ''] = key.split('/'), l = TT.path().find(x => x.id === id);
    if (id === 'xep-cap') return once(key, () => TT.version(TT.LESSONS.flatMap(x => x.words).map(w => w.zh)));
    if (/^thi-hsk[123]$/.test(id)) return once(key, () => TT.version(TT.LESSONS.filter(x => x.level === id.slice(4)).flatMap(x => x.words)));
    if (!l) return undefined;
    return once(`${id}/${part}/${kind}`, () => ({ '': () => TT.version(l.quiz), the: () => TT.version(l.words.map(w => w.zh)), 'ngu-phap': () => TT.version(l.grammar), nghe: () => TT.version(l.skills), doc: () => TT.version(l.skills), noi: () => TT.version(l.dialog), chep: () => TT.version([l.words, l.dialog]) + kind, viet: () => TT.version({ ...l, compare: undefined }), 'kiem-tra': () => TT.version({ ...l, compare: undefined }) }[part] || (() => undefined))());
  };
  // Bài đổi nội dung thì lượt dở vẫn làm tiếp được, miễn là từng câu hỏi đã lưu còn nguyên trong giáo trình: từ chỉ chuyển sang bài khác, hoặc bài chỉ có thêm từ.
  // Câu nào đã bị sửa chữ thì không giữ, vì câu cũ có thể chính là câu sai vừa được chữa.
  const everyText = () => once('*', () => { const all = new Set(), walk = x => { if (typeof x === 'string') all.add(x); else if (x && typeof x === 'object') Object.values(x).forEach(walk); }; walk(TT.path()); return all; });
  const sameQuestion = q => {
    if (typeof q === 'string') return !!TT.lessonOf(q);
    const zh = q?.word?.zh || q?.word, w = zh && TT.lessonOf(zh)?.words.find(x => x.zh === zh), ok = q?.options?.find(o => o.ok)?.label, all = everyText();
    if (!q || (zh && !w)) return false;
    // Câu hỏi về một từ: đáp án phải đúng là chữ, cách đọc hoặc nghĩa hiện nay của từ đó. Câu có cả câu mẫu thì câu mẫu phải còn trong giáo trình.
    return ['q', 'zh', 'vi'].every(k => !q[k] || all.has(q[k])) && (ok === undefined || all.has(ok)) && (!w || q.zh || [w.zh, w.py, w.vi].includes(ok));
  };
  const kindOf = cv => String(cv).slice(8); // dấu là 8 ký tự, phần nghe chép ghi thêm dạng bài ở đuôi
  TT.runLives = (r, cv) => !!r && (r.cv === cv || (r.list.length > 0 && kindOf(r.cv) === kindOf(cv) && r.list.every(sameQuestion)));
  // Phiên đang lưu của một phần, nếu còn dùng được.
  TT.openRun = (runs, key, cv) => { const r = runs.load(key); return TT.runLives(r, cv) ? r : null; };
  // Câu báo khi trang chuyển sang bản của tab khác. Phần đang gõ ở tab này mà chưa lưu được thì nhắc lại nguyên chữ, để người học không mất. only: chỉ báo khi có phần như vậy.
  TT.movedOn = (runs, key, only) => { const r = runs.yielded(key), typed = r?.pad?.typed || ''; return only && !r ? '' : `Bài này vừa được làm ở một tab khác. Trang đã chuyển tới đúng chỗ đó.${typed ? ` Phần bạn gõ ở tab này chưa lưu được: “${typed}”.` : ''}`; };
  TT.PART_NAMES = { '': 'Từ mới', bai: 'Bài học', the: 'Luyện từ bằng thẻ', 'hoi-thoai': 'Hội thoại', 'ngu-phap': 'Ngữ pháp', nghe: 'Nghe hiểu', chep: 'Nghe chép', noi: 'Luyện nói', doc: 'Đọc hiểu', viet: 'Viết câu', 'kiem-tra': 'Kiểm tra cuối bài', thi: 'Kiểm tra cuối cấp', 'xep-cap': 'Xếp cấp', 'on-tap': 'Ôn từ', 'loi-sai': 'Luyện lỗi sai' };
  const worked = r => r.i > 0 || r.ans.some(Boolean) || !!(r.pad && (r.pad.tried || r.pad.typed || r.pad.hint || r.pad.tray?.length || r.pad.picks?.length));
  const SKILL_OF = { nghe: 'nghe', chep: 'nghe', noi: 'noi', doc: 'doc', viet: 'viet', 'ngu-phap': 'np', the: 'tu' };
  // Mọi phiên đang dở, phiên có việc làm thật gần nhất đứng đầu. Mở ra xem mà chưa làm gì thì không phải là phiên.
  TT.sessions = (runs, state, day) => Object.values(runs).map(r => {
    let [id, part = '', kind = ''] = r.key.split('/'); const l = TT.path().find(x => x.id === id), level = /^thi-/.test(id) && TT.LEVELS.find(v => 'thi-' + v.id === id), own = !l && !level;
    if (r.ended || r.closed) return null;
    if (id === 'thi-thu') {
      const info = TT.mock?.summary(part, r);
      if (!info || info.score !== null) return null;
      const { at, done, total } = info;
      return { key: r.key, sessionId: r.id, lesson: null, lessonId: '', levelId: part, level: null,
        name: `Thi thử HSK ${part[3]} · ${info.part}`, exerciseType: id, skillId: '', kind: '', questionId: r.key + '/' + at,
        at, done, total, rate: done / total, hash: r.key, when: r.w || r.at || 0 };
    }
    // Lượt nghe chép của bản trước ghi dạng bài trong dấu nội dung chứ không ở tên phiên.
    if (part === 'chep' && !kind) kind = Object.keys(TT.DICT).find(k => k === kindOf(r.cv)) || '';
    if (own && !['on-tap', 'loi-sai', 'xep-cap'].includes(id)) return null;
    if (own && id !== 'xep-cap' ? !String(r.cv).startsWith(day) : !(part === 'noi' ? r.cv === TT.runCv(r.key, kind) : TT.runLives(r, TT.runCv(r.key, kind)))) return null; // lượt ôn của ngày khác, hoặc bài đã đổi nội dung
    const type = level ? 'thi' : own ? id : part || 'bai';
    let total, done, at, questionId = '';
    if (part === 'noi') {
      const sp = state.speak[id], who = r.mode === 'vai' ? r.role : 'mau', mine = l.dialog.lines.map((_, i) => i).filter(i => who === 'mau' || l.dialog.lines[i][0] === who);
      if (sp?.cv?.[0] !== r.cv || !mine.some(i => /[ntg]/.test(sp[who]?.[i] || ''))) return null;
      total = mine.length; done = mine.filter(i => TT.said(sp[who]?.[i])).length; at = Math.max(1, mine.filter(i => i <= r.pos).length); if (done === total) return null; questionId = `noi/${id}/${who}/${r.pos}`;
    } else {
      if (!r.todo.length || r.i >= r.todo.length || !worked(r)) return null;
      const cur = r.todo[r.i], q = r.list[cur]; total = r.todo.length; at = r.i + 1; done = r.i + ((cur in r.re ? r.re[cur] : r.ans[cur]) ? 1 : 0); if (done >= total && type !== 'xep-cap') return null; /* câu cuối đã trả lời thì điểm đã ghi, chỉ còn xem kết quả; riêng xếp cấp còn có thể hỏi tiếp */ questionId = typeof q === 'string' ? `the/${q}` : q ? TT.wrongId(q) : '';
    }
    const hash = part === 'chep' && kind ? `${id}/chep/${kind}` : r.key;
    return { key: r.key, sessionId: r.id, lesson: l || null, lessonId: l ? id : '', levelId: l ? TT.levelIn(l) : level ? level.id : '', level: level || null, skillId: SKILL_OF[part] || '', exerciseType: type, kind, name: TT.PART_NAMES[type] + (kind && TT.DICT_NAMES?.[kind] ? `, ${TT.DICT_NAMES[kind].toLowerCase()}` : ''), questionId, at, total, done, rate: total ? done / total : 0, hash, when: r.w || r.at || 0 };
  }).filter(Boolean).sort((a, b) => b.when - a.when);
  // Bài đang học dở: đã học thật mà chưa xong, hoặc còn một phiên chưa làm hết (kể cả khi bài đã đạt từ trước).
  TT.openLessons = (state, sessions, day) => { const has = new Set(sessions.map(s => s.lessonId)); return TT.path().filter(l => has.has(l.id) || TT.status(l, state, day) === 'dang'); };

  /* ---------- Hôm nay học gì ---------- */
  // Phút cho mỗi phần, cộng lại đúng bằng thời gian người học chọn. Phần không có gì để làm thì nhường phút cho phần khác.
  const SHARE = { 5: { on: 3, moi: 2 }, 10: { on: 3, moi: 4, nghe: 3 }, 15: { on: 3, moi: 3, nghe: 3, doc: 2, noi: 2, thi: 2 }, 30: { on: 5, loi: 3, moi: 5, nghe: 5, doc: 4, noi: 3, viet: 2, thi: 3 }, 60: { on: 10, loi: 6, moi: 9, nghe: 10, doc: 8, noi: 6, viet: 7, thi: 4 } };
  TT.MINUTES = Object.keys(SHARE).map(Number);
  TT.TASKS = { 'on-tap': 'Ôn từ cũ', 'loi-sai': 'Luyện lỗi sai', bai: 'Học bài làm quen', the: 'Học từ mới', 'ngu-phap': 'Luyện ngữ pháp', nghe: 'Nghe hiểu', chep: 'Nghe chép', doc: 'Đọc hiểu', noi: 'Luyện nói', viet: 'Luyện viết', 'kiem-tra': 'Kiểm tra cuối bài' };
  TT.UNIT = { 'on-tap': 'từ', the: 'thẻ', noi: 'câu' };
  // Mỗi dạng bài: số câu thật sự có trong một bài, và số phút ước lượng để làm hết.
  const SIZE = { bai: l => [l.quiz?.length || 0, 12], the: l => [l.words?.length || 0, 6], 'ngu-phap': l => [l.grammar?.filter(g => g.bt).length || 0, 4], nghe: l => [l.skills?.hq.length || 0, 3], chep: l => [l.skills ? once(l.id + '/so-chep', () => Math.min(...Object.keys(TT.DICT).map(k => TT.makeDictation(l, k).length), TT.makeDictation(l).length)) : 0, 5], doc: l => [l.skills?.rq.length || 0, 3], viet: l => [l.skills ? 7 : 0, 6], noi: l => [l.dialog?.lines.length || 0, 4], 'kiem-tra': l => [l.words ? 8 + Math.min(2, SIZE['ngu-phap'](l)[0]) : 0, 4] };
  const WHOLE = new Set(['nghe', 'doc', 'ngu-phap', 'kiem-tra']); // ít câu, hoặc phải làm trọn mới có kết quả, nên không chia nhỏ
  // Một câu đã làm hôm nay thuộc về nhiệm vụ nào: cùng dạng bài, và cùng bài học nếu nhiệm vụ gắn với một bài. Hai nhiệm vụ không bao giờ trùng cả hai điều, nên không câu nào bị tính hai lần.
  const fits = (t, e) => e.day === t.date && e.exerciseType === t.exerciseType && (!t.lessonId || e.lessonId === t.lessonId) && e.firstResult !== 'SKIPPED' && e.firstResult !== 'UNANSWERED';
  TT.taskOf = (plan, e) => plan?.items.find(t => fits(t, e)) || null;
  // Bài phải làm trọn (kể cả bài làm quen): lấy lượt đi xa nhất trong các lượt có làm hôm nay, tính cả phần đã làm từ hôm trước của lượt đó.
  // Các dạng khác: đếm số câu hoặc số từ khác nhau, nên làm lại một câu không thành hai.
  TT.taskCount = (state, t) => {
    const es = state.log.filter(e => fits(t, e)); if (!es.length) return 0;
    if (!WHOLE.has(t.exerciseType) && t.exerciseType !== 'bai') return new Set(es.map(e => (['on-tap', 'the'].includes(t.exerciseType) && e.wordId) || e.questionId)).size;
    const runs = {}, ids = new Set(es.map(e => e.sessionId)); for (const e of state.log) if (ids.has(e.sessionId) && fits({ ...t, date: e.day }, e)) runs[e.sessionId] = (runs[e.sessionId] || 0) + 1;
    return Math.max(...Object.values(runs));
  };
  // Việc đã làm hôm nay mà kế hoạch đang hiện không nhắc tới: học ngoài kế hoạch, hoặc nhiệm vụ đã xong rồi đổi số phút.
  TT.extraWork = (state, day) => {
    const out = new Map(); for (const e of state.log) if (e.day === day && !['SKIPPED', 'UNANSWERED'].includes(e.firstResult) && !(state.plan?.day === day && TT.taskOf(state.plan, e))) out.set(`${e.exerciseType}|${e.lessonId}`, { exerciseType: e.exerciseType, lessonId: ['on-tap', 'loi-sai', 'rieng', 'thi'].includes(e.exerciseType) ? '' : e.lessonId });
    return [...new Map([...out.values()].map(x => [`${x.exerciseType}|${x.lessonId}`, x])).values()].map(x => ({ ...x, count: TT.taskCount(state, { ...x, date: day }) }));
  };
  TT.makePlan = (state, min, day) => {
    const share = { ...SHARE[min] }, path = TT.path(), did = type => new Set(state.log.filter(e => fits({ date: day, exerciseType: type, lessonId: '' }, e)).map(e => (type === 'on-tap' && e.wordId) || e.questionId)), oldWords = did('on-tap'), oldBad = did('loi-sai'),
      due = TT.dueIds(state, day).filter(zh => !oldWords.has(zh)).length, bad = TT.mistakes(state).filter(w => !oldBad.has(w.id)).length, next = TT.current(state) || TT.nextLesson(path, state), prac = next?.words ? next : TT.practice(state), items = [];
    const give = (k, to) => { if (share[k]) { share[to] = (share[to] || 0) + share[k]; delete share[k]; } };
    const push = (type, l, n, minutes, skillId) => { const lessonId = l?.id || ''; items.push({ taskId: `${day}:${type}${lessonId ? ':' + lessonId : ''}`, lessonId, levelId: l ? TT.levelIn(l) : '', skillId, exerciseType: type, targetCount: n, minutes, at: type === 'on-tap' ? 'on-tap/trac-nghiem' : type === 'loi-sai' ? 'loi-sai/luyen' : type === 'bai' ? lessonId : `${lessonId}/${type}`, date: day }); };
    const has = (type, l) => items.some(i => i.exerciseType === type && i.lessonId === l.id);
    if (!due && !oldWords.size) give('on', next ? 'moi' : 'nghe');
    if (!bad && !oldBad.size) give('loi', 'nghe' in share ? 'nghe' : 'moi');
    const weak = TT.skillStats(state, TT.range(day, 14)).filter(x => x.rate !== null && share[x.k]).sort((a, b) => a.rate - b.rate)[0];
    if (weak && weak.rate < 0.8) { const rich = Object.keys(share).filter(k => ['nghe', 'doc', 'noi', 'viet'].includes(k) && k !== weak.k && share[k] > 1).sort((a, b) => share[b] - share[a])[0]; if (rich) { share[rich]--; share[weak.k]++; } }
    // Phần đã làm trong ngày vẫn nằm trong mục tiêu, để đổi thời gian giữa chừng không làm mất tiến độ.
    const flow = (k, type, have, pace, before) => { if (!share[k]) return; const n = Math.max(before, Math.min(before + have, Math.max(1, Math.round(share[k] * pace)))); push(type, null, n, share[k], k); };
    flow('on', 'on-tap', due, 5, oldWords.size); flow('loi', 'loi-sai', bad, 3, oldBad.size);
    let left = 0; // phút chưa dùng được, dồn cho phần sau
    // Lần lượt lấy từng dạng bài của từng bài học cho tới khi đủ phút.
    const fill = (k, types, lessons) => {
      let m = (share[k] || 0) + left; left = 0; if (!m) return;
      const skill = { moi: 'tu', thi: 'np' }[k] || k;
      for (const l of lessons) for (const type of types(l)) {
        const [n, full] = SIZE[type](l); if (m <= 0 || !n || has(type, l)) continue;
        let use = Math.min(m, full); if (m - use === 1) use++; // không để lẻ một phút
        push(type, l, WHOLE.has(type) ? n : Math.max(1, Math.min(n, Math.round((n * use) / full))), use, SKILL_OF[type] || skill); m -= use;
      }
      left = m;
    };
    if (next && !next.words) { // bài làm quen chưa chia bốn kỹ năng: học lần lượt từng bài, hết thì sang bài giao tiếp đầu tiên
      share.moi = ['moi', 'nghe', 'doc', 'noi', 'viet', 'thi'].reduce((n, k) => n + (share[k] || 0), 0); for (const k of ['nghe', 'doc', 'noi', 'viet', 'thi']) delete share[k];
      const from = path.indexOf(next); fill('moi', l => (l.quiz ? ['bai'] : ['the', 'chep']), path.slice(from).filter(l => !state.done[l.id]));
    } else {
      const at = TT.LESSONS.indexOf(prac), around = [prac, ...TT.LESSONS.slice(0, at).reverse(), ...TT.LESSONS.slice(at + 1)];
      const passed = (l, type) => (type === 'noi' ? state.skills[l.id]?.includes('noi') : state.late[type === 'kiem-tra' ? l.id : `${l.id}/${type}`]?.passed), today = (l, type) => TT.taskCount(state, { date: day, exerciseType: type, lessonId: l.id }) > 0;
      // Bài đang học trước, rồi các bài đã qua mà phần đó chưa đạt, sau cùng mới tới bài chưa học. Phần đang làm dở hôm nay thì giữ nguyên chỗ.
      const order = type => { const near = around.slice(0, at + 1), fresh = near.filter(l => today(l, type) || !passed(l, type)); return [...fresh, ...around.slice(at + 1, at + 4), ...near.filter(l => !fresh.includes(l))]; };
      const known = next?.words && next.words.every(w => state.words[w.zh] || state.cards[w.zh]) && !today(next, 'the');
      if (next?.words) fill('moi', l => (l === next && !known ? ['the', 'ngu-phap'] : ['ngu-phap', 'the']), [next, ...TT.LESSONS.slice(TT.LESSONS.indexOf(next) + 1)]); else left += share.moi || 0;
      fill('nghe', () => ['nghe', 'chep'], order('nghe')); fill('doc', () => ['doc'], order('doc')); fill('noi', () => ['noi'], order('noi')); fill('viet', () => ['viet'], order('viet'));
      fill('thi', l => ['kiem-tra', 'ngu-phap'], known || !next ? order('kiem-tra') : [...order('kiem-tra').filter(l => l !== prac), prac]);
    }
    if (left && items.length) items.at(-1).minutes += left;
    return { day, min, items };
  };
  // Nhiệm vụ kèm tiến độ thật. sessions để nút Làm tiếp mở đúng phiên, đúng câu đang dở của chính nhiệm vụ đó.
  TT.planView = (state, day, sessions = []) => {
    const p = state.plan; if (!p || p.day !== day) return null;
    const items = p.items.map(t => {
      const did = Math.min(t.targetCount, TT.taskCount(state, t)), s = sessions.find(x => x.exerciseType === t.exerciseType && x.lessonId === t.lessonId);
      return { ...t, name: TT.TASKS[t.exerciseType], lesson: TT.path().find(l => l.id === t.lessonId) || null, completedCount: did, unit: TT.UNIT[t.exerciseType] || 'câu', done: did >= t.targetCount, sessionId: s?.sessionId || '', questionId: s?.questionId || '', session: s || null, at: s ? s.hash : t.at };
    }), on = items.filter(i => !i.off);
    return { min: p.min, items, left: on.filter(i => !i.done).reduce((x, i) => x + i.minutes, 0), done: on.length > 0 && on.every(i => i.done) };
  };
}

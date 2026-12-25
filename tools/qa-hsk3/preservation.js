'use strict';
const {moves} = require('./moves');
function storage(initial={},free=Infinity) {
  const db = new Map(Object.entries(initial));
  return {
    setFree(n) { free=n; },
    get length() { return db.size; },
    key:i=>[...db.keys()][i] ?? null,
    getItem:k=>db.get(k) ?? null,
    setItem(k,v) {
      const extra = (db.has(k) ? -db.get(k).length : k.length) + String(v).length;
      if (extra>free) throw new DOMException('full','QuotaExceededError');
      db.set(k,String(v));
      free -= extra;
    },
    removeItem(k) {
      if (db.has(k)) free += k.length + db.get(k).length;
      db.delete(k);
    }
  };
}
function checkProfile(old,T,report) {
  const db = storage(), before = old.createStore(db);
  const keys = [...moves.map(m=>m.zh),'只'];
  before.update(s=>{
    for (const [i,zh] of keys.entries()) {
      s.cards[zh] = {level:i%5+1,due:'2026-12-30'};
      s.notes[zh] = 'QA '+zh;
    }
    s.fav = keys.slice();
    s.done['hsk2-2']='2026-12-24';
  });
  const snapshot = JSON.stringify(before.pack());
  function check(store,mode) {
    for (const field of ['cards','notes','fav','done']) {
      if (JSON.stringify(store.state[field])!==JSON.stringify(before.state[field]))
        report('error','profile-changed',mode,field);
    }
  }
  check(T.createStore(db),'reload');
  const copy = T.createStore(storage());
  for (const how of ['thay','gop','gop']) {
    const x = copy.check(snapshot);
    if (!x.data || !copy.restore(x.data,how).ok) report('error','profile-restore',how);
    else check(copy,how);
  }
  return keys.length;
}
function checkScores(old,T,report) {
  const now=Date.now(), level='hsk2', {run,questions}=old.mock.start(level,now,22);
  delete run.qs;
  run.ans[0]=1;
  run.flags[0]=true;
  run.i=1;
  const parts = old.mock.plan(level);
  const completed = {...run,closed:true,ans:questions.map((q,i)=>i<parts[0].count ? q.answer : null)};
  const score = old.mock.grade(questions,completed,parts).total;
  run.history=[{day:old.today(new Date(now)),score}];
  const key='tieng-trung-phien/'+run.key, raw=JSON.stringify(run);
  const small = storage({[key]:raw},56);
  T.createStore(small);
  if (small.getItem(key)!==raw) report('error','quota-run',key,raw.length,small.getItem(key)?.length ?? 0);
  const db = storage({[key]:raw});
  const s=T.createStore(db);
  const saved = T.mock.restore(level,JSON.parse(raw));
  if (!saved) return report('error','score-restore',level);
  const h=T.mock.record({...saved.run,closed:true,ans:completed.ans},saved.questions,T.mock.plan(level),now);
  function ids() { return (s.state.mock[level] || []).map(x=>x.id); }
  if (ids().length!==1 || h.score!==score || h.day!==run.history[0].day)
    return report('error','score-fixture',h.day,h.score,ids().length);
  s.addScore(level,h);
  const expected = ids();
  if (expected.length!==2 || !expected.includes(run.id) || new Set(expected).size!==2)
    report('error','same-day-score',level,h.score,expected.length);
  s.addScore(level,h);
  const backup = JSON.stringify(s.pack());
  for (let i=0;i<2;i++) {
    const x=s.check(backup);
    if (!x.data || !s.restore(x.data,'gop').ok) return report('error','score-import',i);
  }
  if (JSON.stringify(ids())!==JSON.stringify(expected)) report('error','score-repeat',expected,ids());
  return {score,afterFirst:expected.length,afterImports:ids().length};
}
module.exports={storage,checkProfile,checkScores};

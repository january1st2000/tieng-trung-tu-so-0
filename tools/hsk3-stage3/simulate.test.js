'use strict';
const test = require('node:test'), assert = require('node:assert/strict');
const path = require('node:path');
const {world,storage,frozen} = require('../../tests/lib/world');
const {project,grammar,strokes,same} = require('./project');
const plan = require('./plan');
const {T,old,moved} = project();
const now = Date.parse('2026-12-25T06:00:00Z');
const copy = x => JSON.parse(JSON.stringify(x));
const levels = ['hsk1','hsk2','hsk3'];

test('Mỗi nghĩa có đích, không bỏ qua thẻ trùng chữ hay bài thiếu từ bù',()=>{
  const broken = change => {
    const p = structuredClone(plan);
    change(p);
    assert.throws(()=>project(p),assert.AssertionError);
  };
  broken(p=>p.units[0][2]+=' 班');
  broken(p=>p.units[5][2]=p.units[5][2].replace(' 花2',''));
  broken(p=>p.units[2][2]=p.units[2][2].replace(' 过去1',''));
  broken(p=>p.fill['hsk3-5']='站2');
  broken(p=>delete p.fill['hsk3-1']);
  assert.equal(grammar().length,79);
  assert.equal(strokes().length,101);
});

function profile(source) {
  const db = storage(), store = source.createStore(db);
  const keys = source.LESSONS.flatMap(l=>l.words.map(w=>w.zh));
  for (const zh of moved.keys()) assert.ok(keys.includes(zh));
  store.update(s=>{
    for (const [i,zh] of keys.entries()) {
      s.cards[zh] = {level:1+i%5,due:i%2?'2026-12-24':'2026-12-30'};
      s.notes[zh] = 'note '+zh;
    }
    s.fav = [...moved.keys()];
    for (const l of source.path()) s.done[l.id] = '2026-12-24';
  });
  assert.equal(Object.keys(store.state.cards).length,keys.length);
  assert.equal(Object.keys(store.state.done).length,source.path().length);
  const file = JSON.stringify(store.pack());
  function check(s) {
    for (const field of ['done','cards','notes','fav']) same(s.state[field],store.state[field]);
    for (const day of ['2026-12-23','2026-12-25','2026-12-31'])
      same(T.dueIds(s.state,day),source.dueIds(store.state,day));
  }
  check(T.createStore(db));
  const dest = storage(), out = T.createStore(dest);
  for (const how of ['thay','gop','gop']) {
    const x = out.check(file);
    assert.ok(x.data,x.error);
    assert.equal(x.info.lost,0);
    assert.ok(out.restore(x.data,how).ok);
    check(out);
    check(T.createStore(dest));
  }
}

// Đăng ký bản trước khi chuyển từ trên bản mô phỏng riêng.
// Bản chụp chỉ cần bố cục vì các thẻ và skills gốc không đổi.
const archived = project().T;
archived.BANKS.push({id:3,words:{},skills:{},lessons:old.LESSONS.map(l=>[l.id,l.level,l.words.map(w=>w.zh).join(' ')])});
function checkRun(dest,source,level,run,questions) {
  const restored = dest.mock.restore(level,copy(run));
  assert.ok(restored,level+' '+run.seed);
  same(restored.questions,questions);
  const clean = x => { const {qs,...other} = x; return other; };
  same(clean(restored.run),clean(run));
  same(dest.mock.grade(restored.questions,restored.run,dest.mock.plan(level)),
    source.mock.grade(questions,run,source.mock.plan(level)));
}
function exams(source,isCurrent) {
  const missing = {};
  for (const level of levels) {
    missing[level]=0;
    for (let seed=1;seed<=100;seed++) {
      const {run,questions} = source.mock.start(level,now,seed);
      run.i=2;
      run.flags[1]=true;
      run.ans[0]=questions[0].answer;
      run.ans[1]=0;
      if (run.qs) checkRun(T,source,level,run,questions);
      const compact = copy(run);
      delete compact.qs;
      if (isCurrent && !T.mock.restore(level,copy(compact))) missing[level]++;
      checkRun(isCurrent?archived:T,source,level,compact,questions);
    }
  }
  if (isCurrent) {
    console.log('Đề rút gọn PR #10 không mở khi bỏ qua bước lưu ngân hàng',missing);
    assert.ok(missing.hsk2>0 && missing.hsk3>0,'Đối chứng không còn tái hiện rủi ro, kiểm lại ngân hàng');
  }
}

const baselines = process.argv.slice(2);
const sources = baselines.length ? baselines.map(dir=>[dir,world(null,path.resolve(dir))])
  : [1,2].map(id=>['bố cục đóng băng '+id+' với mã PR',world(frozen(id))]);
for (const [name,source] of [...sources,['PR #10',old]]) {
  test(name+' • đọc tại chỗ, thay, gộp lặp, so lịch ôn',()=>profile(source));
  test(name+' • 100 đề/cấp, câu, đáp án, cờ, hạn giờ, điểm',()=>exams(source,source===old));
}

test('Các phiên đang học tại 21 bài bị rút thẻ, đề đang thi và điểm đã lưu',()=>{
  const sourceIds = new Set([...moved.keys()].map(zh=>old.lessonOf(zh).id));
  const disk = storage(), start = old.createStore(disk);
  for (const id of sourceIds) {
    const lesson = old.LESSONS.find(l=>l.id===id);
    for (const [type,list] of [['the',lesson.words.map(w=>w.zh)],
      ['chep/han',old.makeDictation(lesson,'han').map(old.packQuestion)]]) {
      const key = id+'/'+type;
      const r = old.run.create(key,old.runCv(key,key.split('/')[2]||''),list);
      assert.ok(list.length>2);
      Object.assign(r,{i:2,n:7,at:now,w:now});
      if (type!=='the') r.pad={typed:'你好',tray:[],picks:[],hint:1};
      assert.ok(start.runs.save(r));
    }
  }
  for (const level of levels) {
    const {run,questions} = old.mock.start(level,now,73);
    run.i=1;
    run.ans[0]=questions[0].answer;
    run.flags[0]=true;
    assert.ok(start.runs.save(run));
    const end = {...run,id:'qa-'+level,closed:true,ans:questions.map(q=>q.opts?q.answer:null)};
    start.addScore(level,old.mock.record(end,questions,old.mock.plan(level),now));
  }
  const file = copy(start.pack());
  assert.equal(Object.keys(file.runs).length,45);
  assert.equal(Object.keys(file.state.mock).length,3);
  const verify = store=>{
    same(store.allScores(),file.state.mock);
    for (const [key,r] of Object.entries(file.runs)) {
      if (key.startsWith('thi-thu/')) {
        const result = T.mock.restore(key.split('/')[1],store.runs.load(key));
        same(result.run,r);
      } else {
        const got = T.openRun(store.runs,key,T.runCv(key,key.split('/')[2]||''));
        assert.ok(got,key);
        for (const field of ['id','list','i','ans','todo','pad']) same(copy(got)[field],r[field]);
      }
    }
  };
  verify(T.createStore(disk));
  const dest = T.createStore(storage());
  for (const how of ['thay','gop','gop']) {
    const x = dest.check(JSON.stringify(file));
    assert.equal(x.info.lost,0);
    assert.ok(dest.restore(x.data,how).ok);
    verify(dest);
  }
});

test('Phân biệt có nét, có mục tra riêng và lưu được tiến độ bằng TT.wrote cũ',()=>{
  const chars = strokes().slice(1);
  assert.equal(chars.filter(r=>r[7]==='thiếu').length,22);
  const skipped = chars.filter(([,zh])=>{
    const s = old.blank();
    old.wrote(s,zh,true,'2026-12-25');
    return !s.words[zh];
  });
  same(skipped.map(r=>r[1]),chars.filter(r=>r[8]==='thiếu').map(r=>r[1]));
  assert.equal(skipped.length,24);
});

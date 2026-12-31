const { test } = require('node:test');
const assert = require('node:assert/strict');
const { world, storage } = require('./lib/world');
const T = world(), day = '2026-12-29', copy = x => JSON.parse(JSON.stringify(x));
const data = id => ({ state: { ...T.blank(), done: { [id]: day } }, runs: {} });
const answer = (s,id) => {
  const w = T.GLOSS.你;
  T.answer(s, { id, day, sid: id, self: true, srs: 'co', ok: true,
    q: { kind: 'meaning', word: w, options: [{ label: w.vi, ok: true, word: w }] } });
};

// Hai tiến trình có bộ đệm riêng. Cuối tác vụ, thay đổi từng khóa được chuyển sang kho chung.
function race(change) {
  const shared = storage(), left = storage(), right = storage();
  for (const [i,d] of [left,right].entries()) {
    const set = d.setItem;
    d.setItem = (k,v) => { set(k,v); shared.setItem(k,v); };
    d.removeItem = k => { delete d.m[k]; shared.removeItem(k); };
    const tab = T.createStore(d);
    for (let j=1;j<=6;j++) assert.ok(tab.update(s => change(s,i*6+j)));
  }
  return T.createStore(shared);
}
test('Hai tab đồng thời giữ 12/12 bài sau khi đóng cả hai', () => {
  const s = race((st,n) => { st.done['bai-'+n] = day; });
  assert.equal(Object.keys(s.state.done).length,12);
  assert.equal(s.check(JSON.stringify(s.pack())).info.done,12);
});
test('Cùng trả lời thẻ 你, mỗi eventId tính đúng một lần', () => {
  const s = race((st,n) => answer(st,'t-'+n));
  assert.equal(new Set(s.state.log.map(e=>e.eventId)).size,12);
  assert.deepEqual(copy(s.state.words.你.t),[12,0]);
  assert.equal(s.state.days[day].k.the[0],12);
  assert.equal(s.state.cards.你.level,1);
  const file = s.check(JSON.stringify(s.pack()));
  assert.equal(file.info.lost,0);
  assert.ok(s.restore(file.data,'gop').ok);
  assert.equal(s.state.log.length,12);
});
test('Không hoàn tác bằng tab cũ sau khi tab kia ghi hoặc thay lần nữa', () => {
  for (const how of ['ghi','thay','phien']) {
    const d=storage(), a=T.createStore(d);
    assert.ok(a.restore(data('bai-1'),'thay').ok);
    assert.ok(a.canUndo());
    const b=T.createStore(d);
    if (how==='ghi') b.update(s=>{ s.done['bai-3']=day; });
    if (how==='thay') assert.ok(b.restore(data('bai-2'),'thay').ok);
    if (how==='phien') { const {run}=T.mock.start('hsk2',Date.now(),554);run.ans[0]=1;assert.ok(b.runs.save(run)); }
    a.reload(); const before=copy(d.m);
    assert.ok(a.undo().error,how);
    assert.deepEqual(d.m,before);
  }
});
test('Ghi thất bại liên tục không xóa ngăn gốc, bản hoàn tác và phiên thi', () => {
  for(const bad of [T.KEY,T.MORE,T.LOG,T.PLAN,T.MOCK,'tieng-trung-phien/thi-thu/hsk2']) {
    const d=storage(), a=T.createStore(d), set=d.setItem;
    assert.ok(a.restore(data('bai-1'),'thay').ok);
    const {run}=T.mock.start('hsk2',Date.now(),554);run.ans[0]=1;delete run.qs;
    assert.ok(a.runs.save(run));
    const before=copy(d.m), file=data('bai-2');
    file.runs[run.key]={...run,i:2};file.state.notes.你='mới';
    d.setItem=(k,v)=>{if(k===bad)throw Error('quota');set(k,v);};
    const result=a.restore(file,'thay');
    if(result.ok) assert.equal(d.m[bad],before[bad]);
    else { assert.deepEqual(d.m,before,bad);assert.equal(T.createStore(d).runs.load(run.key).ans[0],1); }
  }
});
test('Không nhận sai kiểu vùng dữ liệu hoặc mất trường mà báo lost=0',()=>{
  const s=T.createStore(storage());s.update(t=>{t.done['bai-1']=day;});
  for(const [k,v] of [['cards',[]],['notes','x'],['log',{}],['fav',{}],['days',{'2026-99-99':1}],['days',{[day]:7}],['mock',{hsk1:{}}],['set',{min:4}],['plan',[]],['pinyin','false'],['skills',{abc:'x'}],['words',{a:null}],['unknownField',{x:1}],['runs',[]],['runs',false]]){
    const x=s.pack(); if(k==='runs') x.runs=v; else x.state[k]=v;
    const r=s.check(JSON.stringify(x));assert.ok(r.error||r.info.lost>0,k);
  }
});
test('Bản xuất lớn hơn 8 triệu ký tự vẫn đọc lại đủ, không âm thầm cắt',()=>{
  const a=T.createStore(storage());
  for(let i=0;i<8100;i++)a.state.notes['n'+i]='汉'.repeat(1000);
  const body=JSON.stringify(a.pack());assert.ok(body.length>8e6);
  const b=T.createStore(storage()), x=b.check(body);
  assert.ok(x.data,x.error);assert.equal(x.info.lost,0);
  assert.ok(b.restore(x.data,'thay').ok);assert.equal(Object.keys(b.state.notes).length,8100);
});
test('Mất quyền ghi sau một số bước nhập, mở lại trả về đúng từng khóa cũ',()=>{
  for (let cut=1;cut<=7;cut++) {
    const d=storage(), s=T.createStore(d), set=d.setItem;
    assert.ok(s.restore(data('bai-1'),'thay').ok);
    const {run}=T.mock.start('hsk2',Date.now(),554);
    run.ans[0]=0;run.i=1;delete run.qs;assert.ok(s.runs.save(run));
    const prior=copy(d.m), incoming=data('bai-2'); answer(incoming.state,'c-1');
    incoming.runs[run.key]={...run,i:3};
    let n=0;
    d.setItem=(k,v)=>{if (++n>=cut) throw Error('blocked'); set(k,v);};
    const outcome=s.restore(incoming,'thay');
    d.setItem=set;
    const newTab=T.createStore(d);
    if (outcome.error) {
      assert.deepEqual(d.m,prior,'lỗi ở lần '+cut);
      assert.equal(newTab.runs.load(run.key).i,1);
      assert.equal(newTab.state.done['bai-1'],day);
    } else { assert.equal(newTab.runs.load(run.key).i,3); assert.equal(newTab.state.done['bai-2'],day); }
  }
});
test('Thay thế hoặc đặt lại không hồi sinh bài và câu của các tab đã đóng',()=>{
  const s=race((st,n)=>{answer(st,'e-'+n);st.done['bai-'+n]=day;});
  assert.equal(s.state.log.length,12);
  assert.ok(s.restore(data('bai-19'),'thay').ok);
  assert.equal(s.pack().state.log.length,0);
  assert.deepEqual(copy(s.state.done),{'bai-19':day});
  assert.ok(s.undo().ok);
  assert.equal(s.state.log.length,12);
  s.reset();assert.equal(s.pack().state.log.length,0);assert.deepEqual(copy(s.state.done),{});
});

test('Hai bộ đệm độc lập giữ 12 ghi chú, yêu thích, từ riêng và từng cài đặt', () => {
  const words = [...new Set(T.LESSONS.flatMap(l=>l.words.map(w=>w.zh)))].slice(0,12);
  const s = race((st,n)=>{
    const w=words[n-1];
    st.notes[w]='note-'+n;
    st.fav.push(w); st.mine.push(w);
    st.seen['bai-'+n]=['doc'];
    if(n<=6) {st.set.min=30;st.pinyin=false;} else st.set.speed=0.75;
  });
  const x=s.pack().state;
  assert.equal(Object.keys(x.notes).length,12);
  for(const [i,w] of words.entries()){
    assert.equal(x.notes[w],'note-'+(i+1));
    assert.ok(x.fav.includes(w)&&x.mine.includes(w)&&x.seen['bai-'+(i+1)]);
  }
  assert.deepEqual(copy(x.set),{min:30,speed:0.75});
  assert.equal(x.pinyin,false);
});

test('Rollback chỉ trả khóa A đã ghi và vẫn sở hữu, giữ nguyên phiên 554 của B',()=>{
  for(const after of [false,true]) for(const blocked of [false,true]){
    const d=storage(), a=T.createStore(d), b=T.createStore(d), set=d.setItem;
    const {run}=T.mock.start('hsk2',Date.now(),554);
    delete run.qs;run.i=1;run.ans[0]=1;
    assert.ok(b.runs.save(run));
    a.update(s=>{s.notes.你='cũ';});
    const key='tieng-trung-phien/'+run.key, file=data('bai-2');
    file.runs[run.key]={...run,i:2};
    let saved, active=true;
    d.setItem=(k,v)=>{
      if(active && k===(after?'tieng-trung-truoc-khi-nhap':T.MORE)){
        active=false;
        run.i=4;run.ans[3]=0;run.flags[2]=true;
        assert.ok(b.runs.save(run));saved=d.getItem(key);
        if(blocked)d.setItem=()=>{throw Error('blocked');};
        throw Error('quota');
      }
      set(k,v);
    };
    const result=a.restore(file,'thay');d.setItem=set;
    assert.ok(saved);assert.ok(result.error);
    const fresh=T.createStore(d);
    assert.equal(fresh.runs.load(run.key).i,4);
    assert.equal(d.getItem(key),saved);
    assert.equal(fresh.state.notes.你,'cũ');
    assert.deepEqual(copy(fresh.state.done),{});
    assert.equal(fresh.canUndo(),false);
  }
});

test('Xóa ghi chú, bỏ yêu thích và đặt lại không bị tab cũ làm sống lại',()=>{
  const d=storage(), a=T.createStore(d);
  assert.ok(a.update(s=>{s.notes.你='cũ';s.fav.push('你');s.mine.push('你');s.set.min=30;}));
  const b=T.createStore(d);
  assert.ok(a.update(s=>{delete s.notes.你;s.fav=[];s.mine=[];s.set.min=15;}));
  b.state.notes.好='mới';assert.ok(b.save());
  const c=T.createStore(d);
  assert.deepEqual(copy(c.state.notes),{好:'mới'});
  assert.equal(c.state.set.min,15);
  assert.equal(c.state.fav.length+c.state.mine.length,0);
  a.reset();assert.ok(c.update(s=>{s.set.speed=1.25;}));
  assert.deepEqual(copy(T.createStore(d).state),copy({...T.blank(),set:{min:15,speed:1.25}}));
});

test('Một tab bỏ yêu thích trong khi tab kia thêm từ, xóa dữ liệu cả bản dự phòng',()=>{
  const d=storage(), a=T.createStore(d);
  a.update(s=>{s.fav.push('你');s.mine.push('你');});
  const b=T.createStore(d);
  assert.ok(a.update(s=>{
    s.fav.push('好'); s.mine.push('好');
    assert.ok(b.update(t=>{t.fav=[];t.mine=[];}));
  }));
  const c=T.createStore(d);
  for (const k of ['fav','mine']) assert.deepEqual(copy(c.state[k]),['好']);
  d.setItem(T.KEY+'-goc','old');d.setItem(T.MORE+'-hong','old');d.setItem('unrelated','keep');
  c.reset();
  assert.deepEqual(d.m,{unrelated:'keep'});
});

test('Hai tab cùng lưu điểm một cấp giữ cả hai mã lượt',()=>{
  const s=race((st,n)=>{
    (st.mock.hsk2 ||= []).push({id:'thi-'+n,day,at:n,max:200,score:n});
  });
  assert.equal(new Set(s.state.mock.hsk2.map(h=>h.id)).size,12);
});

test('Lưu 554 đúng giữa kiểm tra và xóa hoặc ghi đè, kể cả khi hoàn tác',()=>{
  for (const undo of [false,true]) for (const replace of [false,true]) {
    const d=storage(), a=T.createStore(d), b=T.createStore(d);
    const {run}=T.mock.start('hsk2',Date.now(),554);
    delete run.qs; run.i=1;run.ans[0]=0;
    const target=data('bai-1'), key='tieng-trung-phien/'+run.key;
    if(replace)target.runs[run.key]=copy(run);
    if(undo){ if(replace)assert.ok(a.runs.save(run)); assert.ok(a.restore(data('bai-2'),'thay').ok); }
    run.i=2;assert.ok(a.runs.save(run));
    const stamp=a.undoStamp(), method=replace?'setItem':'removeItem', orig=d[method];
    let ok,expected;
    d[method]=(k,...args)=>{
      if(k===key && ok===undefined){
        d[method]=orig;
        run.i=7;run.ans[6]=1;run.flags[6]=true;
        ok=b.runs.save(run);expected=copy(run);
      }
      orig.call(d,k,...args);
    };
    const out=undo?a.undo(stamp):a.restore(target,'thay');
    assert.equal(ok,true);
    const fresh=T.createStore(d);
    assert.deepEqual(copy(fresh.runs.load(run.key)),expected);
    assert.deepEqual(copy(fresh.pack().runs[run.key]),expected);
    assert.ok(out.error);
    assert.equal(fresh.canUndo(),undo);
  }
});

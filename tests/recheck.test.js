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

'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {isDeepStrictEqual}=require('node:util');
const {load}=require('./audit'),{moves,simulate}=require('./moves'),{storage}=require('./preservation');
const old=load(require('node:path').resolve(process.env.HSK_BASELINE||'.')),T=load();
const day='2026-12-25',now=Date.parse(day+'T06:00Z'),prefix='tieng-trung-phien/';
const plain=v=>JSON.parse(JSON.stringify(v));
const disk=db=>Object.fromEntries(Array.from({length:db.length},(_,i)=>[db.key(i),db.getItem(db.key(i))]));
const l=old.LESSONS.find(l=>l.id==='hsk2-2');
function part(key,list,pad){
  return {...old.run.create(key,old.runCv(key,key.split('/')[2]||''),list),i:2,n:7,at:now,w:now,pad};
}
function dict(){
  return part('hsk2-2/chep/han',old.makeDictation(l,'han').map(old.packQuestion),{typed:'你好',tray:[],picks:[]});
}
function exam(level,seed=22){
  const {run}=old.mock.start(level,now,seed);
  run.ans[0]=1;run.i=1;
  return run;
}
function imported(s,file,how='gop'){
  const x=s.check(JSON.stringify(file));
  assert.ok(x.data,x.error);assert.equal(x.info.lost,0);
  const r=s.restore(x.data,how);assert.ok(r.ok,r.error);
}
for(const level of ['hsk1','hsk2','hsk3'])for(const free of [56,0,'blocked']){
  test('upgrade '+level+' seed 22 free '+free,()=>{
    const r=exam(level),d=dict(),key=prefix+r.key,dk=prefix+d.key;
    const init={[key]:JSON.stringify(r),[dk]:JSON.stringify(d)};
    const db=storage(init,free==='blocked'?0:free),s=T.createStore(db);
    const write=db.setItem.bind(db);
    if(free==='blocked')db.setItem=(k,v)=>{
      if(k===key)throw new DOMException('QA','QuotaExceededError');
      write(k,v);
    };
    const {run,questions}=T.mock.restore(level,s.runs.load(r.key));
    assert.equal(run.ans[0],1);run.ans[1]=1;run.i=2;
    if(free!==56) run.flags[2]=true;
    let warned=false;s.runs.tell=()=>{warned=s.runs.low};
    const ok=s.runs.save(run,false,[],T.mock.regrows?.(level,run)?['qs']:[]);
    assert.equal(typeof ok,'boolean');
    assert.equal(db.getItem(dk),init[dk],'Mất phiên nghe chép');
    if(!ok){
      assert.equal(db.getItem(key),init[key]);assert.ok(warned,'Không báo thiếu chỗ');
    }
    const pack=s.pack();
    assert.equal(pack.runs[r.key].ans[1],1);assert.deepEqual(plain(pack.runs[d.key]),plain(d));
    const other=T.createStore(storage());imported(other,pack);
    const verify=st=>{
      const back=T.mock.restore(level,st.runs.load(r.key));
      for(const k of ['id','i','ans','flags','todo','deadline','history'])
        assert.deepEqual(structuredClone(back.run[k]),structuredClone(run[k]),k);
      assert.deepEqual(plain(T.mock.grade(back.questions,back.run,T.mock.plan(level))),
        plain(T.mock.grade(questions,run,T.mock.plan(level))));
      assert.deepEqual(plain(back.questions),plain(questions));
      assert.deepEqual(plain(st.runs.load(d.key)),plain(d));
    };
    verify(other);
    if(free===56)assert.ok(ok,'Không lưu gọn được');
    if(free==='blocked')assert.equal(ok,false);
    if(ok)verify(T.createStore(db)); // đề rút gọn vẫn có thể vừa khi còn 0 ký tự
    else {assert.deepEqual(disk(db),init);verify(s);}
    db.setItem=write;db.setFree(Infinity);assert.ok(s.update(()=>{}));verify(T.createStore(db));
  });
}
for(const mode of process.env.HSK_SIMULATE==='1'?['before','after']:['before']){
  test('profile '+mode,()=>{
    const U=mode==='after'?load(undefined,simulate):T,db=storage(),src=old.createStore(db);
    const keys=[...moves.map(x=>x.zh),'只'];
    src.update(s=>{
      keys.forEach((z,i)=>{
        s.cards[z]={level:1+i%5,due:old.addDays(day,i%7-3)};
        s.words[z]={a:'2026-12-22',l:day,q:0,run:1,last:'d',n:[i+1,2]};
        s.notes[z]='QA '+z;
      });
      s.fav=keys.slice();s.done[l.id]=day;
    });
    const r=exam('hsk2');r.history=[{day,score:100}];
    for(const x of [r,dict(),part(l.id+'/the',l.words.map(w=>w.zh))]) assert.ok(src.runs.save(x));
    const file=plain(src.pack());assert.equal(Object.keys(file.runs).length,3);
    const check=s=>{
      const copy=plain(s.pack());
      for(const k of ['cards','words','notes','fav','done'])assert.deepEqual(copy.state[k],file.state[k],k);
      assert.deepEqual(plain(U.dueIds(s.state,day)),plain(old.dueIds(src.state,day)));
      for(const z of keys)for(const ok of [true,false])
        assert.deepEqual(plain(U.grade(s.state.cards[z],ok,day)),plain(old.grade(src.state.cards[z],ok,day)));
      for(const [k,x] of Object.entries(file.runs))for(const f of ['id','ans','list','i','pad','todo'])
        assert.deepEqual(copy.runs[k]?.[f],x[f],k+'/'+f);
      assert.equal(copy.state.mock.hsk2.length,1);assert.equal(copy.state.mock.hsk2[0].score,100);
    };
    check(U.createStore(db));
    const to=U.createStore(storage());
    for(const how of ['thay','gop','gop']){imported(to,file,how);check(to);}
    const again=U.createStore(storage());imported(again,to.pack());check(again);
  });
}
test('backups repeated and reversed',()=>{
  const files=[1,2].map(i=>{
    const r=exam('hsk2',i);r.id='test-'+i;r.closed=true;r.at=now+i;r.history=Array(i).fill({day,score:100});
    return {app:'tieng-trung-tu-so-0',version:3,state:{},runs:{[r.key]:r}};
  });
  for(const order of [[0,1,0,1],[1,0,1,0]]){
    const db=storage(),s=T.createStore(db);
    for(const i of order)imported(s,files[i]);
    for(const x of [s,T.createStore(db)]){
      const rows=x.allScores().hsk2;
      assert.equal(rows.length,2);assert.equal(new Set(rows.map(x=>x.id)).size,2);
    }
  }
});
test('invalid and full import',()=>{
  const db=storage(),s=T.createStore(db);
  s.update(x=>{x.notes.你='before'});
  const file=plain(s.pack()),before=disk(db);
  for(const x of ['{','',JSON.stringify({...file,state:null}),JSON.stringify({...file,version:null})])
    assert.ok(s.check(x).error);
  db.setFree(0);file.state.notes.你='after'.repeat(100);
  assert.ok(s.restore(s.check(JSON.stringify(file)).data,'thay').error);
  assert.deepEqual(disk(db),before);assert.equal(s.state.notes.你,'before');
});
test('atomic-answer',()=>{
  const db=storage(),s=T.createStore(db);
  s.update(x=>{x.done['bai-1']=day;x.notes.你='QA'});
  const r=T.run.create('bai-2/the','test',['你','好']);
  Object.assign(r,{i:2,ans:[{ok:true,p:1},{ok:true,p:1}],closed:true});
  s.runs.save(r);const before=disk(db);db.setFree(2);
  const owner=old.lessonOf('晚上'),w=owner?.words.find(w=>w.zh==='晚上');
  assert.ok(w,'Thiếu thẻ 晚上 trong bản nguồn');
  const q=T.makeQuiz([w],T.LESSONS.flatMap(l=>l.words),{audio:false})[0];
  const ok=s.update(x=>T.answer(x,{id:'a:0',sid:'a',q,ok:false,p:1,lesson:owner.id,type:'kiem-tra',srs:'co',day,now}));
  assert.ok(s.pack().state.cards.晚上);
  const re=T.createStore(db).state;
  if(ok){assert.ok(re.cards.晚上&&re.log.length&&Object.keys(re.wrong).length);return;}
  const changed=Object.keys({...before,...disk(db)}).filter(k=>before[k]!==db.getItem(k));
  assert.deepEqual(changed,[],'Ghi dở khi hết chỗ: '+changed.join(', '));
});
test('quota midway through import',()=>{
  const db=storage(),s=T.createStore(db);
  s.update(x=>{x.notes.你='before'});s.runs.save(dict());
  const before=disk(db),file=plain(s.pack()),write=db.setItem.bind(db);
  file.state.notes.你='after';
  let i=0;
  db.setItem=(k,v)=>{
    if(++i===3)throw new DOMException('full','QuotaExceededError');
    write(k,v);
  };
  assert.ok(s.restore(s.check(JSON.stringify(file)).data,'thay').error);
  assert.ok(i>3);
  for(const [k,v] of Object.entries(before))assert.equal(db.getItem(k),v,k);
  assert.equal(T.createStore(db).state.notes.你,'before');
});

// P0-03: thử trực tiếp bản hoàn tác do restore tạo, kể cả khi không còn chỗ
// ghi thẻ. Đo mọi thay đổi trước khi gọi undo vì chính undo cũng ghi lên máy.
for(const free of [0,2,10,120,300,Infinity]){
  test('P0-03 undo after answer 你 free '+free,()=>{
    const db=storage(),s=T.createStore(db),source=T.createStore(storage());
    const backupKey='tieng-trung-truoc-khi-nhap';
    const profile=store=>{
      const {state,runs}=plain(store.pack());
      return {state,runs};
    };
    assert.equal(s.update(x=>{x.done['bai-1']=day}),true);
    const original=profile(s);
    assert.deepEqual(original.state.done,{'bai-1':day});
    assert.equal(source.update(x=>{x.done['bai-2']=day}),true);
    imported(s,source.pack(),'thay');
    assert.deepEqual(plain(s.state.done),{'bai-2':day});
    assert.equal(s.canUndo(),true);
    const before=disk(db);
    assert.deepEqual(JSON.parse(before[backupKey]).state.done,{'bai-1':day});
    const word=T.LESSONS.flatMap(l=>l.words).find(w=>w.zh==='你');
    db.setFree(free);
    const saved=s.update(x=>T.answer(x,{id:'qa:0',sid:'qa',q:{kind:'the',word},
      ok:true,self:true,srs:'co',type:'the',lesson:'bai-1',day,now}));
    const after=disk(db),canUndo=s.canUndo();
    const changed=Object.keys({...before,...after}).filter(k=>before[k]!==after[k]);
    const answerInRam=!!s.state.cards.你&&s.state.log.some(e=>e.eventId==='qa:0'&&e.wordId==='你');
    db.setFree(Infinity);
    const undo=s.undo(),restored=profile(T.createStore(db));
    const message='free='+free+' saved='+saved+' changed='+changed.join(',')+
      ' canUndo='+canUndo+' undo='+(undo.error||undo.ok);
    assert.equal(typeof saved,'boolean');
    assert.ok(answerInRam,message);
    if(free===Infinity)assert.equal(saved,true,message);
    if(saved){
      const persisted=T.createStore(storage(after)).state;
      assert.ok(persisted.cards.你&&persisted.log.some(e=>e.eventId==='qa:0'&&e.wordId==='你'),message);
    }
    // Báo cả lỗi ghi dở lẫn lỗi hoàn tác trong cùng một lần chạy.
    const problems=[];
    if(!saved){
      if(changed.length)problems.push('Đã thay đổi '+changed.join(', '));
      if(after[backupKey]!==before[backupKey])problems.push('Bản hoàn tác đã đổi hoặc mất');
    }
    if(!canUndo)problems.push('canUndo() trả false');
    if(!undo.ok)problems.push(undo.error||'undo() thất bại');
    if(!isDeepStrictEqual(profile(s),original))problems.push('Hồ sơ trong RAM khác bài 1');
    if(!isDeepStrictEqual(restored,original))problems.push('Hồ sơ mở lại khác bài 1');
    assert.deepEqual(problems,[],message);
  });
}

if(Number(process.env.HSK_STAGE)>=2)test('19 bài nguồn giữ nguyên phiên thẻ và nghe chép qua nâng cấp, nhập thay thế và gộp',()=>{
  const ids=new Set(moves.map(m=>m.from)),db=storage(),source=old.createStore(db);
  assert.equal(ids.size,19);
  for(const id of ids){
    const lesson=old.LESSONS.find(l=>l.id===id);
    const cards=part(id+'/the',lesson.words.map(w=>w.zh));
    const listening=part(id+'/chep/han',old.makeDictation(lesson,'han').map(old.packQuestion),
      {typed:'你好',tray:[],picks:[],hint:1});
    for(const r of [cards,listening]){
      assert.ok(r.list.length>r.i,id);
      assert.ok(source.runs.save(r));
    }
  }
  const file=plain(source.pack()),dest=T.createStore(storage());
  assert.equal(Object.keys(file.runs).length,38);
  const verify=store=>{
    for(const [key,r] of Object.entries(file.runs)){
      const got=T.openRun(store.runs,key,T.runCv(key,key.split('/')[2]||''));
      assert.ok(got,key);
      for(const field of ['id','list','i','ans','todo','pad'])
        assert.deepEqual(plain(got)[field],r[field],key+'/'+field);
    }
  };
  verify(T.createStore(db));
  for(const how of ['thay','gop','gop']){imported(dest,file,how);verify(dest);}
});

if(Number(process.env.HSK_STAGE)>=2)test('Đề HSK 3 rút gọn, hạt 554 giữ đúng ô xếp câu dù quy tắc thời gian thay đổi',()=>{
  const level='hsk3',seed=554;
  const {run,questions}=old.mock.start(level,now,seed);
  const order=questions.find(q=>q.tiles&&q.lines[0][0]==='我们 下午 两 点 开会。');
  assert.ok(order,'Kiểm lại mốc sinh đề 554');
  run.i=1;run.flags[0]=true;run.ans[0]=0;
  delete run.qs;
  const db=storage({[prefix+run.key]:JSON.stringify(run)});
  const s=T.createStore(db);
  const restored=T.mock.restore(level,s.runs.load(run.key));
  assert.ok(restored,'Mất đề khi dựng lại từ ngân hàng');
  assert.deepEqual(plain(restored.questions),plain(questions));
  assert.deepEqual(plain(restored.run.flags),plain(run.flags));
  assert.deepEqual(plain(restored.run.ans),plain(run.ans));
  assert.equal(restored.run.i,run.i);
  assert.equal(restored.run.deadline,run.deadline);
  assert.deepEqual(plain(T.mock.grade(restored.questions,restored.run,T.mock.plan(level))),
    plain(old.mock.grade(questions,run,old.mock.plan(level))));
});

const assert=require('node:assert/strict'),path=require('node:path');
if(!process.argv[2] || !process.argv[3])throw Error('node recheck-backups.js TARGET ARCHIVES');
const {world,storage}=require(path.resolve(process.argv[2],'tests/lib/world'));
const T=world(), day='2026-12-29',copy=x=>JSON.parse(JSON.stringify(x));
for(const [ref,v] of Object.entries({d87b444:3,'69fdc19':3,'9376a61':3,aa7ec65:4,'873f170':5,'779b83a':6})){
 const d=storage(), U=world(null,path.resolve(process.argv[3],ref)),s=U.createStore(d);
 s.update(st=>{
  st.done['bai-1']=day;st.cards.你={level:2,due:day};st.notes.你='Giữ';st.fav=['你'];
  if(U.HANZI) for(const c of Object.keys(U.HANZI))U.recordWriting(st,c,'free',{day});
  if(U.pieces){const id=U.startPieces(st,0);U.pickPiece(st,id,0,st.pieces[id].options[0],true);}
  if(U.pinyinFill){const id=U.startFill(st,0,undefined,'type');U.answerFill(st,id,0,'draft','爱');}
 });
 for(const lv of ['hsk2','hsk3']){
  const {run}=U.mock.start(lv,1798510000000,554);
  run.i=1;run.flags[1]=true;run.ans[0]=0;delete run.qs;assert.ok(s.runs.save(run));
 }
 const file=s.pack(), target=T.createStore(d), b=T.createStore(storage());
 assert.equal(file.version,v);
 const check=x=>{
   for(const k of ['done','cards','notes','fav','writing','pieces','fills'])assert.deepEqual(copy(x.state[k]),copy(file.state[k]||{}),ref+k);
   for(const lv of ['hsk2','hsk3']){
    const key='thi-thu/'+lv,r=x.pack().runs[key];assert.deepEqual(copy(r),copy(file.runs[key]));
    assert.deepEqual(copy(T.mock.restore(lv,copy(r)).questions),copy(U.mock.restore(lv,copy(r)).questions));
   }
 };
 check(target);
 for(const how of ['thay',...Array(10).fill('gop')]){
   const out=b.check(JSON.stringify(file));assert.ok(out.data,out.error);assert.equal(out.info.lost,0);
   assert.ok(b.restore(out.data,how).ok);check(b);
 }
 assert.ok(b.restore({state:{...T.blank(),done:{'bai-2':day}},runs:{}},'thay').ok);
 assert.ok(b.undo().ok);check(b);console.log(ref,'v'+v,'ok');
}

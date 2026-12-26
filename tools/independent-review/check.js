'use strict';
// Phép kiểm cho mốc kế hoạch 9f42843. Toàn bộ thay đổi chỉ có trong VM.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {project, grammar, strokes} = require('../hsk3-stage3/project');
const match = require('../hsk3/match');
const {storage} = require('../../tests/lib/world');
const folder = path.resolve(__dirname,'../../docs/hsk-3-0/independent-review');
function read(name, count) {
  const [header,...rows] = fs.readFileSync(path.join(folder,name+'.tsv'),'utf8').trimEnd().split(/\r?\n/).map(x=>x.split('\t'));
  assert.equal(rows.length,count,name);
  assert.equal(new Set(rows.map(r=>r[0])).size,count,name);
  for (const r of rows) assert.ok(r.length===header.length && r.every(x=>x.trim()),name+' '+r[0]);
  return rows;
}
const plain=x=>JSON.parse(JSON.stringify(x));
const eq=(a,b)=>assert.deepEqual(plain(a),plain(b));
const count=(rows,key)=>rows.reduce((m,x)=>{const k=key(x);m[k]=(m[k]||0)+1;return m;},{});
const chars=s=>s.replace(/[^一-鿿]/gu,'');
const clean=s=>s.normalize('NFC').replace(/[\s'’\-]/gu,'').toLowerCase();
const lesson=id=>Number(id.split('-')[1]);
const rootWords=t=>new Map(t.LESSONS.flatMap(l=>l.words.map(w=>[w.zh,w])));
function route(T,src,n) {
  const s=src.blank(),path=src.path();
  for (const l of path.slice(0,n)) { s.done[l.id]='2026-12-26';s.last=l.id; }
  const before=JSON.stringify(s);
  const next=T.nextLesson(T.path(),s)?.id || 'xong';
  assert.equal(JSON.stringify(s),before);
  return next;
}
function analyze() {
  const {T,old,coverage}=project();
  const src=match(old.LESSONS), cards=rootWords(old), future=rootWords(T);
  const v=read('tu500',500), g=read('ngu-phap78',78), w=read('viet100',100);
  const ref=grammar().slice(1), shapes=strokes().slice(1);
  const routes=[],pinyin=[],missing=[],later=[],wgaps=[],loads=[];
  for (const [i,r] of v.entries()) {
    const a=src[i], card=cards.get(a.card?.zh);
    eq([+r[0],r[1],r[2],r[9],r[10]],[i+1,a.word,a.py,coverage[i+1][7],coverage[i+1][8]]);
    eq([r[4],r[6],r[7]],card?[old.INFO[card.zh][1],card.py,card.vi]:['–','–','–']);
    if (card && clean(r[2])!==clean(card.py)) pinyin.push(r[1]);
  }
  eq(pinyin,['面条儿','谁','喂1','学生']);
  assert.equal(v.filter(r=>r[9]==='giữ').length,417);
  const when=new Map();
  for(const l of T.LESSONS.filter(l=>l.level!=='hsk3')){
    for(const word of l.words) when.set(word.zh,l.level==='hsk1'?0:lesson(l.id));
  }
  // Phụ thuộc từ vựng theo lịch thẻ, chưa tính đã gặp trong lời thoại.
  for(const [i,r] of g.entries()) {
    const a=ref[i], expected=a[3]!=='da-giang'?'soạn hoặc đưa lên':(!a[5]||a[5]==='–')?'gắn luyện':'kiểm lại';
    eq([+r[0],r[1],r[2],r[3]],[i+1,a[7],a[3],expected]);
    const late=[];
    for (let token of r[4].split(/[ ，、]/u).map(chars).filter(Boolean)){
      if(i===4&&['跳','舞'].includes(token)) token='跳舞';
      if(i===8&&token==='高高兴兴') token='高兴';
      if (!when.has(token)) missing.push([r[0],token]);
      else if (when.get(token)>lesson(r[1])) late.push(token+'→'+when.get(token));
    }
    if(late.length) later.push([i+1,lesson(r[1]),[...new Set(late)]]);
  }
  assert.equal(missing.length,0,JSON.stringify(missing));
  const eligible=(x,n)=>x==='李华' || (when.has(x) && when.get(x)<=n);
  const chosen=g.filter(r=>r[6]!==r[1]||r[7]!=='–');
  eq(chosen.map(r=>+r[0]),later.map(r=>r[0]));
  for(const r of chosen){
    const words=(r[7]==='–'?r[4]:r[7]).split(/[ ，、]/u).map(chars).filter(Boolean);
    assert.ok(words.every(x=>eligible(x,lesson(r[6]))),'Từ chưa học ở mẫu '+r[0]);
  }
  const skipped=[];
  for (const [i,r] of w.entries()) {
    const a=shapes[i],z=r[1],han=chars(r[4]),py=r[5].split(' ');
    eq([r[0],z,+r[8],r[9],r[10],r[11]],[String(i+1),a[1],a[5],a[6],a[7],a[8]]);
    assert.equal(chars(r[12]),han);
    assert.equal(py.length,han.length,z);
    assert.equal(py[han.indexOf(z)],r[2],z);
    if(z==='地') eq([han,r[5]],['慢慢地走','màn màn de zǒu']);
    if(z==='过') eq([han,r[5]],['去过中国','qù guo Zhōng guó']);
    const state=old.blank();
    old.wrote(state,z,true,'2026-12-26');
    if(!state.words[z]) skipped.push(z);
    assert.equal(!state.words[z],r[11]==='thiếu');
    const gap=r[12].split(' ').filter(t=>t!=='李华' && (!when.has(t)||when.get(t)>lesson(r[9])));
    if(gap.length) wgaps.push([z,lesson(r[9]),[...new Set(gap)].map(t=>t+'→'+(when.get(t)||'?'))]);
  }
  eq(count(w,r=>r[9]),count(w,r=>r[13]));
  for(const r of w){
    assert.ok(r[12].split(' ').every(x=>eligible(x,lesson(r[13]))),'Ví dụ viết quá sớm '+r[1]);
    const mate=w.find(x=>x[1]===r[14]);
    if (r[14]==='–') assert.equal(r[9],r[13]);
    else assert.ok(mate && mate[9]===r[13] && mate[14]===r[1],r[1]);
  }
  eq([skipped.length,w.filter(r=>r[10]==='thiếu').length],[24,22]);
  for(let n=18;n<=24;n++){
    const l=T.LESSONS.find(x=>x.id==='hsk2-'+n);
    loads.push([n,l.words.length,v.filter(r=>r[10]===l.id).length,g.filter(r=>r[1]===l.id).length,w.filter(r=>r[9]===l.id).length]);
  }
  for(let i=0;i<=T.path().length;i++)assert.equal(route(T,T,i),T.path()[i]?.id||'xong');
  for(let n=0;n<=old.path().length;n++){
    const after=route(T,old,n), before=route(old,old,n);
    assert.equal(after,[43,73].includes(n)?'hsk2-18':before);
    if(before!==after) routes.push([n,before,after]);
  }
  const ws=read('viet150',150),todo=read('khoi-luong-hsk3',224);
  assert.equal(new Set([...w,...ws].map(r=>r[1])).size,250);
  const has=(map,z)=>[...map.keys()].some(k=>k.includes(z))?'có':'thiếu';
  for(const [i,r] of ws.entries()){
    eq([+r[0],r[2],r[3]],[i+1,has(cards,r[1]),has(future,r[1])]);
    assert.equal(r[5],src.flatMap((x,j)=>x.level===3&&!x.at&&x.zh.includes(r[1])?[j+1]:[]).join(',')||'–');
  }
  eq(todo.map(r=>[+r[0],r[1],r[2],r[3]]),src.flatMap((x,j)=>x.level===3&&!x.at?[[j+1,x.word,x.py,x.st]]:[]));
  for(const r of todo){
    const z=src[+r[0]-1].zh;
    assert.equal(r[4],cards.has(z)?'nghĩa trên mã cũ':future.has(z)?'bù chặng 3':'đề xuất thẻ');
  }
  const TT={}, vm=require('node:vm'),context=vm.createContext({TT});
  TT.addStrokes=data=>Object.assign(TT.STROKES,data);
  for(const name of ['strokes','strokes-hsk1','strokes-hsk2','strokes-hsk3']){
    vm.runInContext(fs.readFileSync(path.join(__dirname,'../../js',name+'.js'),'utf8'),context);
  }
  const noStroke=ws.filter(r=>!TT.STROKES[r[1]]?.strokes?.length).map(r=>r[1]);
  const noCard=ws.filter(r=>!T.lessonOf(r[1])).length;
  const grammar3=fs.readFileSync(path.resolve(__dirname,'../hsk3/grammar.tsv'),'utf8').split('\n').filter(x=>x.startsWith('3\t'));
  return {noStroke:noStroke.join(''),noCard,pinyin,labels:count(v,r=>r[5]),grammar:count(g,r=>r[3]),later,wgaps,skipped:skipped.join(''),loads,routes,
    stage4:count(todo,r=>r[4]),grammar3:count(grammar3,r=>r.split('\t')[3]),missingCharacters:ws.filter(r=>r[3]==='thiếu').map(r=>r[1]).join('')};
}
// Một dạng lưu thật khi bộ nhớ hạn chế. Tách kiểm thử này khỏi kiểm lịch học.
function bank() {
  const {T,old}=project();
  T.BANKS.push({id:3,words:{},skills:{},lessons:old.LESSONS.map(l=>[l.id,l.level,l.words.map(w=>w.zh).join(' ')])});
  const db=storage(),put=db.setItem.bind(db);
  db.setItem=(k,v)=>{if(String(v).length>2000)throw new DOMException('full','QuotaExceededError');put(k,v);};
  const {run,questions}=old.mock.start('hsk3',Date.now(),554);
  run.flags[1]=true;run.ans[0]=questions[0].answer;run.i=1;
  const s=old.createStore(db);
  assert.ok(old.mock.regrows('hsk3',run));
  assert.ok(s.runs.save(run,false,[],['qs']));
  for(const target of [old,T]){
    const saved=target.createStore(db).runs.load(run.key);
    assert.ok(saved && !saved.qs,'phải lưu gọn');
    const back=target.mock.restore('hsk3',saved);
    assert.ok(back,'Không khôi phục được đề gọn 554, mã '+run.cv);
    eq(back.questions,questions);
    for(const k of ['id','ans','flags','i','deadline']) eq(back.run[k],run[k]);
  }
  console.log('Đề 554 giữ đúng câu, đáp án, cờ, vị trí và hạn giờ.');
}
if(require.main===module){
  if(process.argv.includes('--bank'))bank();
  else console.log(JSON.stringify(analyze(),null,0));
}
module.exports={analyze,bank};

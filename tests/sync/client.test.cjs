const test=require('node:test'), assert=require('node:assert/strict');
const {world,storage}=require('../lib/world');
const T=global.TT=world();
for (const name of ['adapter','client','auth']) require('../../js/sync/'+name);
const S=T.syncDemo, day='2026-12-31', op={type:'done',lesson:'bai-15',day};
function setup(){
  const disk=storage(), adapter=S.adapter(disk,(_,fn)=>fn());
  const remote={uid:'A',cursor:0,data:S.blank(),ack:[]};
  const send=async(uid,ops)=>{
    for(const item of ops)if(!remote.ack.includes(item.id)){
      remote.ack.push(item.id);remote.cursor++;S.apply(remote.data,item);
    }
    return structuredClone({...remote,uid});
  };
  const make=(exchange=send)=>S.client({adapter,disk,exchange,uuid:()=>crypto.randomUUID()});
  return {disk,adapter,remote,make,send};
}
test('P0-05 phản hồi mất sau ghi, tạo lại client và gửi đúng ID',async()=>{
  const {make,send,remote}=setup();
  const a=make(async(...args)=>{const r=await send(...args);if(args[1].length)throw Error('lost');return r;});
  await a.open('A');await a.consent(false);await a.edit(op);
  await assert.rejects(a.sync(),/lost/);
  assert.equal(a.read().cursor,0);
  assert.equal(a.read().queue[0].id,remote.ack[0]);
  const b=make();await b.open('A');await b.sync();
  assert.equal(b.read().cursor,1);assert.equal(b.read().queue.length,0);assert.equal(remote.ack.length,1);
});
test('P0-07 hết chỗ khi sao lưu, lưu bài hoặc nhận phản hồi',async()=>{
  const {make,disk,remote}=setup(),set=disk.setItem;
  const full=()=>{throw Error('quota');};
  const a=make();disk.setItem=full;
  await assert.rejects(a.open('A'));assert.equal(remote.ack.length,0);
  disk.setItem=set;await a.open('A');await a.consent(false);await a.edit(op);
  const prior=JSON.stringify(disk.m);disk.setItem=full;
  assert.throws(()=>a.edit({...op,lesson:'bai-16'}),/quota/);
  await assert.rejects(a.sync(),/quota/);assert.equal(JSON.stringify(disk.m),prior);
  disk.setItem=set;await a.sync();assert.equal(remote.ack.length,1);
});
test('P0-08 phản hồi cũ không được ghi vào B, phiên hết hạn giữ hàng đợi',async()=>{
  const {make,adapter,send}=setup();let release;
  const a=make((uid,ops)=>ops.length?new Promise(ok=>{release=()=>ok({uid,cursor:5,ack:[],data:S.blank()});}):send(uid,ops));
  await a.open('A');await a.consent(false);await a.edit(op);
  const pending=a.sync();await a.open('B');release();
  await assert.rejects(pending,/thay đổi/);
  assert.equal(a.read().cursor,0);assert.deepEqual(a.read().data.state.done,{});
  await assert.rejects(make(async()=>{throw Error('expired');}).open('A'),/expired/);
  assert.equal(adapter.read('A').queue.length,1);
});
test('P0-04/11 giữ hai nhánh, hai ghi chú, xóa rồi nhập từ máy cũ',()=>{
  const data=S.blank(), {run}=T.mock.start('hsk2',Date.now(),554);
  const file=(i)=>({type:'import',file:{state:{...T.blank(),notes:{你:'note'+i}},runs:{[run.key]:{...run,i,at:999999-i}}}});
  for(const i of [1,2,2])S.apply(data,file(i));
  assert.deepEqual(data.notes.你,['note1','note2']);
  assert.equal(data.branches[run.key].length,2);
  const second=data.branches[run.key][1];
  S.apply(data,{type:'chooseRun',key:run.key,run:second});
  assert.equal(data.runs[run.key].i,2);
  S.apply(data,{type:'delete',word:'你'});S.apply(data,file(1));
  assert.equal(data.state.notes.你,undefined);
});
test('P0-12 OTP thử chỉ dùng một lần và hết hạn',()=>{
  let now=0;const a=S.auth(()=>now);
  a.request('A');now=60000;assert.throws(()=>a.login('A','otp','123456'));
  a.request('B');assert.equal(a.login('B','otp','123456'),'B');
  assert.throws(()=>a.login('B','otp','123456'));
});
test('P0-02 xem trước không ghi đè khóa khách, không gửi khi từ chối hoặc khách vừa thay đổi',async()=>{
  const {make,disk,remote}=setup(),a=make();
  const raw=JSON.stringify({done:{'bai-15':day}});
  disk.setItem(T.KEY,raw);
  await a.open('A');
  assert.equal(disk.getItem(T.KEY),raw);
  assert.equal(disk.getItem(T.KEY+'-goc'),null);
  assert.equal(remote.ack.length,0);
  disk.setItem(T.KEY,JSON.stringify({done:{'bai-16':day}}));
  assert.throws(()=>a.consent(true),/thay đổi/);
  await a.consent(false);await a.sync();
  assert.equal(remote.ack.length,0);
  assert.ok(JSON.parse(disk.getItem('sync5.before.A')).state.done['bai-15']);
});

const {chromium,firefox,webkit}=require('playwright');
const assert=require('node:assert/strict'),serve=require('./demo.cjs');
const T=require('../lib/world').world();
global.TT=T;
for(const file of ['adapter','client'])require('../../js/sync/'+file);
const S=T.syncDemo;
const db=new Map();
function exchange({uid,ops}){
  const r=db.get(uid)||{uid,ack:[],data:S.blank()};
  for(const op of ops)if(!r.ack.includes(op.id)){
    S.apply(r.data,op);r.ack.push(op.id);
  }
  r.cursor=r.ack.length;db.set(uid,r);
  return JSON.parse(JSON.stringify(r));
}
async function main(){
  const server=serve();await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
  const url='http://127.0.0.1:'+server.address().port+'/';
  const engines=[];
  const open=async(browser,width)=>{
    const b=await browser.launch();engines.push(b);
    const c=await b.newContext({viewport:{width,height:780}});
    await c.exposeFunction('mockExchange',exchange);
    const p=await c.newPage();p.setDefaultTimeout(8000);
    p.on('pageerror',e=>{console.error(e.message);process.exitCode=1;});
    await p.goto(url);await p.waitForFunction(()=>typeof client==='object');
    console.log(browser.name(),b.version(),width);
    return p;
  };
  const ready=p=>p.waitForSelector('#account');
  const login=async(p,button)=>{await p.click('#google');await p.click(button);await ready(p);};
  try{
    const a=await open(chromium,1280);
    await a.evaluate(()=>{const s=TT.createStore(localStorage);s.update(st=>{st.notes.你='<img src=x onerror="window.bad=1">';});});
    await login(a,'#import');
    assert.ok(db.get('A').data.state.done['bai-15']);
    const b=await open(webkit,390);
    await b.evaluate(()=>localStorage.setItem(TT.KEY,JSON.stringify({done:{'bai-1':'2026-12-31'}})));
    await login(b,'#skip');
    assert.equal(db.get('A').ack.length,1);
    assert.ok(!db.get('A').data.state.done['bai-1']);
    for(const p of [a,b]){
      assert.equal(await p.locator('#choices img').count(),0);
      assert.match(await p.innerText('#choices'),/<img/);
    }
    await b.context().setOffline(true);await b.click('#learn');
    await b.waitForFunction(()=>client.read().queue.length===1);
    await b.context().setOffline(false);
    await b.waitForFunction(()=>client.read().queue.length===0);
    await a.evaluate(()=>client.sync());
    assert.ok(await a.evaluate(()=>client.read().data.state.done['bai-16']));
    console.log('OK P0-02/03/06/10');
    const f=await open(firefox,360);
    await f.evaluate(()=>{localStorage.removeItem(TT.KEY);});
    await f.click('#send');await f.fill('#code','000000');await f.click('#otp');
    await f.waitForFunction(()=>document.getElementById('status').textContent.includes('sai'));
    await f.fill('#code','123456');await f.click('#otp');await f.click('#import');await ready(f);
    assert.equal(db.get('A').ack.length,2);
    assert.match(await f.innerText('#summary'),/2 bài/);
    await f.uncheck('#auto');await f.click('#learn');
    await f.waitForFunction(()=>client.read().queue.length===1);
    f.once('dialog',x=>x.accept());await f.click('#logout');
    await f.selectOption('#user','B');await login(f,'#skip');
    assert.equal(await f.evaluate(()=>client.read().queue.length),0);
    assert.match(await f.innerText('#summary'),/0 bài/);
    await f.reload();await f.selectOption('#user','A');await f.click('#google');await ready(f);
    await f.waitForFunction(()=>client.uid==='A'&&client.read().queue.length===0);
    assert.equal(db.get('A').ack.length,3);
    assert.equal(db.get('B').ack.length,0);
    console.log('OK P0-08/12 mock');
    const tab=await a.context().newPage();await tab.goto(url);await tab.click('#google');await ready(tab);
    await Promise.all([a,tab].map((p,i)=>p.evaluate(i=>client.edit({type:'done',lesson:'bai-'+(i+2),day:TT.today()}),i)));
    await tab.evaluate(()=>client.sync());
    for(const id of ['bai-2','bai-3'])assert.ok(db.get('A').data.state.done[id]);
    console.log('OK P0-04 two tabs');
  }finally{for(const b of engines)await b.close();server.close();}
}
main().catch(e=>{console.error(e);process.exitCode=1;});

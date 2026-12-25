'use strict';
const assert=require('node:assert/strict');
const {origin,launch,target,baseline,route,test,fill,browserName}=require('./browser-kit');
const key='tieng-trung-phien/hsk2-2/chep',typed=key+'/han';
const change=`;{const from=TT.LESSONS.find(l=>l.id==='hsk2-2').words;
const i=from.findIndex(w=>w.zh==='晚上'&&w.py==='wǎnshang');
if(i>=0) TT.LESSONS.find(l=>l.id==='bai-6').words.push(...from.splice(i,1));}`;
const read=(p,k)=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),k);
const state=r=>[r?.id,r?.i,r?.pad.typed,r?.list,r?.ans,r?.todo];
async function verify(page,before) {
  await page.waitForSelector('#go-chep');
  assert.equal(await page.inputValue('#go-chep'),'你好');
  assert.match(await page.locator('.quiz .cnt').innerText(),/3 trên 6/);
  const old=await read(page,key),now=await read(page,typed);
  assert.deepEqual(state(now||old),state(before));
  if(!now) assert.deepEqual(state(old),state(before));
}
async function main(){
  let b=await launch();
  console.log(browserName,b.version());
  const cases=[];
  try{
    const init=await b.newContext({serviceWorkers:'block'});
    await route(init,baseline);
    const page=await init.newPage();
    await page.goto(origin+'#hsk2-2/chep/han');
    await page.fill('#go-chep','你好');
    const before=await page.evaluate(([k,t])=>{
      const r=JSON.parse(localStorage[t]);r.i=2;r.key='hsk2-2/chep';
      localStorage[k]=JSON.stringify(r);localStorage.removeItem(t);return r;
    },[key,typed]);
    assert.equal(before.list.length,6);
    const fixture=await init.storageState();await init.close();
    for(const mode of ['normal',2,0,'throw'])for(const entry of ['home','lesson']){
      const label='dict-'+entry+'-'+mode;
      await test(label,async()=>{
        const c=await b.newContext({storageState:fixture,serviceWorkers:'block'});
        try{
          await route(c,target,change);
          const p=await c.newPage();p.setDefaultTimeout(12000);
          await p.goto(origin);await p.waitForSelector('#phien-gan-nhat');
          if(typeof mode==='number')await fill(p,mode);
          if(mode==='throw')await p.evaluate(()=>{
            const put=Storage.prototype.setItem;
            Storage.prototype.setItem=function(k,v){
              if(k.startsWith('tieng-trung-phien/'))throw new DOMException('blocked','QuotaExceededError');
              return put.call(this,k,v);
            };
          });
          if(entry==='home')await p.click('#phien-gan-nhat a[href="#hsk2-2/chep/han"]');
          else await p.goto(origin+'#hsk2-2/chep');
          await verify(p,before);
          if(mode==='normal')assert.ok(await read(p,typed));
          else {
            assert.ok(await read(p,key),'Mất khóa nguồn');
            assert.ok(await p.locator('#bao-day:not([hidden]),#bao-do:not([hidden]),#bao-luu:not([hidden])').count(),'Thiếu cảnh báo');
          }
          await p.reload();await verify(p,before);
          const snapshot=await c.storageState();
          // Nén riêng phần đệm giả, mở lại với cùng giá trị.
          const pad=snapshot.origins[0].localStorage.find(x=>x.name==='pad');
          if(pad)pad.value=pad.value.length;
          cases.push({label,snapshot,url:p.url()});
        }finally{await c.close()}
      });
    }
    await b.close();b=await launch();
    for(const {label,snapshot,url} of cases)await test('restart-'+label,async()=>{
      const pad=snapshot.origins[0].localStorage.find(x=>x.name==='pad');
      if(pad)pad.value='x'.repeat(pad.value);
      const c=await b.newContext({storageState:snapshot,serviceWorkers:'block'});
      try{await route(c,target,change);const p=await c.newPage();p.setDefaultTimeout(12000);await p.goto(url);await verify(p,before);}
      finally{await c.close()}
    });
    await test('two-tabs',async()=>{
      const c=await b.newContext({serviceWorkers:'block'});
      try{
        await route(c,target);
        const a=await c.newPage(),other=await c.newPage();
        await a.goto(origin+'#hsk2-2/chep/han');await a.fill('#go-chep','你好');
        await other.goto(a.url());await other.waitForSelector('#go-chep');
        await fill(a,0);await a.fill('#go-chep','你好吗');
        await a.waitForSelector('#bao-do',{timeout:3000});
        await other.fill('#go-chep','明天');assert.equal((await read(other,typed)).pad.typed,'明天');
        await a.evaluate(()=>localStorage.removeItem('pad'));await a.goto(origin+'#bai-2');
        await a.waitForSelector('.steps');await other.reload();await other.waitForSelector('#go-chep');
        assert.equal(await other.inputValue('#go-chep'),'明天');
      }finally{await c.close()}
    });
  }finally{await b.close()}
}
main();

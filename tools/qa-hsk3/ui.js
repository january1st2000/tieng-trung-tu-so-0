'use strict';
const {origin,launch,target,route,test,browserName}=require('./browser-kit');
const assert=require('node:assert/strict');
async function main(){
  const b=await launch();console.log(browserName,b.version());
  try{
    for(const colorScheme of ['light','dark']){
      const c=await b.newContext({serviceWorkers:'block',colorScheme,
        viewport:colorScheme==='light'?{width:360,height:740}:{width:1280,height:800}});
      await route(c,target);
      const p=await c.newPage(),errors=[];
      p.setDefaultTimeout(12000);
      p.on('pageerror',e=>errors.push(e.message));
      const go=async(hash,sel)=>{
        await p.goto(origin+'#'+hash);await p.waitForSelector(sel);
        assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Tràn '+hash);
      };
      const check=(label,fn)=>test(colorScheme+'-'+label,fn);
      await check('home',async()=>{
        await go('trang-chu','[data-act=level]');
        for(const lv of ['hsk1','hsk2','hsk3','lam-quen']){
          await p.click('[data-act=level][data-v='+lv+']');
          const ids=await p.evaluate(lv=>(lv==='lam-quen'?TT.INTRO:TT.LESSONS.filter(l=>l.level===lv)).map(l=>l.id),lv);
          assert.ok(ids.length);
          for(const id of ids)assert.ok(await p.locator('main a[href="#'+id+'"]').count(),id);
          if(Number(process.env.HSK_STAGE||1)===1)assert.match(await p.innerText('#hsk-moi'),/HSK 2\.0/);
        }
      });
      await check('filters',async()=>{
        await go('tu-vung','#tv-tim');
        if(!await p.isVisible('#tv-hsk'))await p.click('.fold summary');
        await p.fill('#tv-tim','晚上');
        await p.waitForFunction(()=>document.querySelector('.dict b')?.textContent==='晚上');
        for(const [a,v,want] of [['2','1',true],['1','1',false],['2','2',false]]){
          await p.selectOption('#tv-hsk',a);await p.selectOption('#tv-hsk3',v);
          assert.equal((await p.locator('.dict b').allInnerTexts()).includes('晚上'),want,a+'/'+v);
        }
      });
      await check('favorite',async()=>{
        await go('tu-vung/'+encodeURIComponent('水'),'.wordpage');
        await p.click('[data-act=fav]');await p.reload();await p.waitForSelector('.wordpage');
        assert.equal(await p.getAttribute('[data-act=fav]','aria-pressed'),'true');
      });
      if(colorScheme==='light')await check('all-words',async()=>{
        // Duyệt bộ định tuyến thật, không tạo hàng trăm mục lịch sử.
        const result={n:0,bad:[]};
        const total=await p.evaluate(()=>TT.LESSONS.flatMap(l=>l.words).length);
        // WebKit giới hạn 100 lần replaceState trong 10 giây cho mỗi trang.
        for(let offset=0;offset<total;offset+=80){
          const tab=await c.newPage();
          tab.on('pageerror',e=>errors.push(e.message));
          try{
            await tab.goto(origin+'#tu-vung');await tab.waitForSelector('#tv-tim',{timeout:12000});
            const chunk=await tab.evaluate(async offset=>{
              const list=TT.LESSONS.flatMap(l=>l.words).slice(offset,offset+80),bad=[];
              for(const [i,w] of list.entries()){
                history.replaceState(null,'','#tu-vung/'+encodeURIComponent(w.zh));
                dispatchEvent(new HashChangeEvent('hashchange'));
                const el=s=>document.querySelector(s);
                if(el('.wordname span')?.textContent!==w.zh||el('.wordname span:last-child')?.textContent!==w.py||
                  !el('.wordpage .board')?.textContent.includes('HSK')||!el('[data-act=fav]')?.offsetWidth||
                  !el('#ghi-chu')||!el('.exs .sent')||document.documentElement.scrollWidth>innerWidth+1)bad.push(w.zh);
                if(i%25===0)await new Promise(r=>setTimeout(r,1));
              }
              return {n:list.length,bad};
            },offset);
            result.n+=chunk.n;result.bad.push(...chunk.bad);
          }finally{await tab.close()}
        }
        assert.equal(result.n,total);
        console.log('words',result.n,'bad',result.bad.length);
        assert.ok(result.n>=723);assert.deepEqual(result.bad,[]);
      });
      await check('practice',async()=>{
        await go('bai-2/the','[data-act=flip]');await p.click('[data-act=flip]');await p.click('[data-ok="1"]');
        await go('hsk2-2/chep/han','#go-chep');await p.fill('#go-chep','你好');await p.reload();
        assert.equal(await p.inputValue('#go-chep'),'你好');
      });
      await check('srs',async()=>{
        await p.evaluate(()=>TT.createStore(localStorage).update(x=>{x.cards.水={level:1,due:'2020-01-01'}}));
        await p.reload();await go('on-tap/the','[data-act=flip]');await p.click('[data-act=flip]');await p.click('[data-ok="1"]');
        assert.ok(await p.evaluate(()=>TT.createStore(localStorage).state.cards.水.due>'2020-01-01'));
      });
      await check('mock-history',async()=>{
        await go('thi-thu/hsk2','[data-act=mock-start]');await p.click('[data-act=mock-start]');
        await p.click('[data-act=mock-pick]');
        const parts=await p.evaluate(()=>TT.mock.plan('hsk2').length);
        for(let i=0;i<parts;i++){await p.click('[data-act=mock-submit]');await p.click('[data-act=mock-send]');}
        await p.waitForFunction(()=>TT.createStore(localStorage).allScores().hsk2?.length===1);
        await p.reload();await p.click('text=Điểm các lượt gần nhất');
        assert.match(await p.innerText('.mock'),/\d+\/\d+ điểm/);
      });
      await check('backup',async()=>{
        const result=await p.evaluate(()=>{
          const s=TT.createStore(localStorage),file=s.pack(),x=s.check(JSON.stringify(file));
          if(!x.data||!s.restore(x.data,'gop').ok)return false;
          const after=TT.createStore(localStorage).pack();
          return after.state.fav.includes('水')&&after.state.mock.hsk2.length===1&&
            after.runs['hsk2-2/chep/han'].pad.typed==='你好';
        });
        assert.ok(result);
      });
      await check('javascript',()=>assert.deepEqual(errors,[]));
      await c.close();
    }
  }finally{await b.close()}
}
main();

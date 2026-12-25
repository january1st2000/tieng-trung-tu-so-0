'use strict';
// Playwright dùng hồ sơ trống và chặn toàn bộ mạng. Chỉ thay bố cục từ trong trang thử.
const fs = require('node:fs'), path = require('node:path');
const assert = require('node:assert/strict');
const origin='http://127.0.0.1:8080/';
const base=process.argv[2] && path.resolve(process.argv[2]);
const target=path.resolve(process.env.HSK_TARGET || path.join(__dirname,'../..'));
const change = `
;{
  const from=TT.LESSONS.find(l=>l.id==='hsk2-2').words;
  const i=from.findIndex(w=>w.zh==='晚上' && w.py==='wǎnshang');
  if (i<0) throw Error('Cần bản trước khi chuyển 晚上');
  TT.LESSONS.find(l=>l.id==='bai-6').words.push(...from.splice(i,1));
  window.qaMoved=true;
}`;
async function check(browser,entry,legacy) {
  const page=await browser.newPage({serviceWorkers:'block'});
  page.setDefaultTimeout(7000);
  let dir=base,move=false;
  const key='tieng-trung-phien/hsk2-2/chep';
  try {
    await page.route('**/*',route=>{
      const url=new URL(route.request().url());
      if (url.origin+'/'!==origin) return route.abort();
      const name=decodeURIComponent(url.pathname).replace(/^\/$/,'/index.html');
      const file=path.resolve(dir,'.'+name);
      if (!file.startsWith(dir+path.sep) || !fs.statSync(file,{throwIfNoEntry:false})?.isFile())
        return route.fulfill({status:404,body:''});
      if (move && name==='/js/word-info.js')
        return route.fulfill({contentType:'text/javascript',body:fs.readFileSync(file,'utf8')+change});
      return route.fulfill({path:file});
    });
    await page.goto(origin+'#hsk2-2/chep/han');
    await page.fill('#go-chep','你好');
    const before=await page.evaluate(([key,legacy])=>{
      const r=JSON.parse(localStorage[key+'/han']);
      r.i=2;
      if (legacy) {
        r.key='hsk2-2/chep';
        localStorage.removeItem(key+'/han');
      }
      localStorage['tieng-trung-phien/'+r.key]=JSON.stringify(r);
      return {id:r.id,i:r.i,typed:r.pad.typed,list:r.list};
    },[key,legacy]);
    assert.equal(before.typed,'你好');
    assert.equal(before.list.length,6);
    dir=target;
    move=Number(process.env.HSK_STAGE||1)===1;
    await page.goto(origin+'?upgrade');
    await page.waitForSelector('#phien-gan-nhat a[href="#hsk2-2/chep/han"]');
    if(move)assert.ok(await page.evaluate(()=>window.qaMoved));
    else assert.equal(await page.evaluate(()=>TT.lessonOf("晚上").id),"bai-13");
    if (entry==='home') await page.click('#phien-gan-nhat a[href="#hsk2-2/chep/han"]');
    else await page.goto(origin+'?upgrade#hsk2-2/chep');
    await page.waitForSelector('[data-act=chep-hear]');
    const shown=await page.evaluate(()=>({
      count:document.querySelector('[data-act=chep-hear]').closest('.quiz').querySelector('.cnt').textContent,
      typed:document.querySelector('#go-chep')?.value ?? null
    }));
    assert.deepEqual(shown,{count:'Câu 3 trên 6',typed:'你好'});
    await page.fill('#go-chep','你好啊');
    await page.reload();
    await page.waitForSelector('#go-chep');
    const after=await page.evaluate(key=>{
      const r=JSON.parse(localStorage[key+'/han'] || localStorage[key]);
      return {id:r.id,i:r.i,typed:r.pad.typed,list:r.list};
    },key);
    assert.deepEqual(after,{...before,typed:'你好啊'});
  } finally { await page.close(); }
}
async function main() {
  if (!base) throw Error('Cần đường dẫn bản cũ');
  const browser=await require('playwright')[process.argv[3] || 'chromium'].launch();
  try {
    for (const legacy of [false,true]) for (const entry of ['home','lesson']) {
      const label=(legacy ? 'chep' : 'chep/han')+' '+entry;
      try { await check(browser,entry,legacy); console.log('OK',label); }
      catch(e) { console.error('FAIL',label,e.message); process.exitCode=1; }
    }
  } finally { await browser.close(); }
}
main();

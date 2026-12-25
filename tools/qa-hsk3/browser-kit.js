'use strict';
const path=require('node:path'), fs=require('node:fs');
const origin='http://127.0.0.1:8080/';
const browserName=process.argv[3] || 'chromium';
const launch=()=>require('playwright')[browserName].launch();
const target=path.resolve(process.env.HSK_TARGET||path.join(__dirname,'../..'));
const baseline=path.resolve(process.argv[2]||'.');
async function route(context,dir,change='') {
  await context.route('**/*',r=>{
    const u=new URL(r.request().url());
    if(u.origin+'/'!==origin) return r.abort();
    const name=decodeURIComponent(u.pathname).replace(/^\/$/,'/index.html'),file=path.resolve(dir,'.'+name);
    if(!file.startsWith(dir+path.sep)||!fs.statSync(file,{throwIfNoEntry:false})?.isFile())
      return r.fulfill({status:404,body:''});
    if(change&&name==='/js/word-info.js')return r.fulfill({contentType:'text/javascript',body:fs.readFileSync(file,'utf8')+change});
    return r.fulfill({path:file});
  });
}
async function test(label,fn) {
  try { await fn(); console.log('OK',label); }
  catch(e){ console.log('FAIL',label, String(e.message).slice(0,350).replace(/\s+/g,' '));process.exitCode=1; }
}
async function fill(page,free) {
  return page.evaluate(n=>{
    localStorage.removeItem('pad');
    let pad='';
    for(let i=5242880;i>=1;i=Math.floor(i/2)){
      try{const next=pad+'x'.repeat(i);localStorage.pad=next;pad=next;}catch{}
    }
    if(pad.length<1024) throw Error('Không xác định được hạn mức');
    localStorage.pad=pad.slice(0,pad.length-n);
  },free);
}
module.exports={origin,launch,target,baseline,route,test,fill,browserName};

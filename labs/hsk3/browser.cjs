// Chạy riêng bằng Playwright với hồ sơ trình duyệt tạm.
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const {chromium} = require('playwright');

const srv=http.createServer((req,res)=>{
  if (req.url==='/') {
    res.setHeader('Content-Type','text/html');
    return res.end('<button>Start</button>');
  }
  if (req.url==='/audio/am/ba1.mp3') {
    res.setHeader('Content-Type','audio/mpeg');
    return res.end(fs.readFileSync(path.join(__dirname,'../../audio/am/ba1.mp3')));
  }
  if (/^\/(engine|player|formats|fixture|bank)\.mjs$/.test(req.url)) {
    res.setHeader('Content-Type','text/javascript');
    return res.end(fs.readFileSync(path.join(__dirname,req.url)));
  }
  res.writeHead(404).end();
});
async function run() {
  await new Promise(resolve=>srv.listen(0,'127.0.0.1',resolve));
  let browser;
  try {
    browser=await chromium.launch();
    const page=await browser.newPage();
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto('http://127.0.0.1:'+srv.address().port);
    await page.evaluate(async()=>{
      const {startExam,resumeExam}=await import('./engine.mjs');
      const {fixture}=await import('./fixture.mjs');
      const {follow}=await import('./player.mjs');
      localStorage.setItem('thi-thu/hsk2','cũ');
      const paper=fixture('hsk2');
      Object.assign(paper.questions[0].audio,{src:'audio/am/ba1.mp3',durationMs:1000,gapMs:500});
      window.count=0;
      document.querySelector('button').onclick=()=>{
        const exam=startExam(paper,{id:'test',storage:localStorage,now:()=>0});
        exam.answer(0,0);
        const media=new Audio();
        media.onplaying=()=>window.count++;
        const begin=performance.now();
        const live=resumeExam('test',{storage:localStorage,now:()=>Math.round(performance.now()-begin)});
        window.control=follow(live,{media,onError:e=>window.failure=e.message});
      };
    });
    await page.click('button');
    await page.waitForFunction(()=>window.count>=2 || window.failure,undefined,{timeout:8000});
    assert.deepEqual(await page.evaluate(()=>[window.count,window.failure??null]),[2,null]);
    await page.reload();
    const check=await page.evaluate(async()=>{
      const {resumeExam,history}=await import('./engine.mjs');
      const exam=resumeExam('test',{storage:localStorage,now:()=>45*60000});
      const phase=exam.view().phase;
      exam.answer(55,'好');
      exam.submit();
      const restored=resumeExam('test',{storage:localStorage});
      return [phase,restored.view().score.total,history(localStorage).entries.length,localStorage.getItem('thi-thu/hsk2')];
    });
    assert.deepEqual(check,['write',14,1,'cũ']);
    assert.deepEqual(errors,[]);
    console.log('Chromium '+browser.version()+' · nghe hai lượt, tải lại, viết, nộp, giữ lịch sử cũ');
  } finally {
    await browser?.close();
    srv.close();
  }
}
run().catch(e=>{console.error(e); process.exitCode=1;});

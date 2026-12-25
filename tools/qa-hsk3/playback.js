'use strict';
// Đi qua nút ghi và nút nghe so sánh của trang với mẫu đọc ba1 từ dự án.
const {launch,browserName,route,origin,target}=require('./browser-kit');
const assert=require('node:assert/strict');
async function main(){
  const b=await launch();console.log(browserName,b.version());
  try{
    const c=await b.newContext({serviceWorkers:'block',viewport:{width:360,height:740}});
    await route(c,target);
    const p=await c.newPage(),errors=[];
    p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(15000);
    await p.addInitScript(()=>{
      window.heard=false;
      const play=HTMLMediaElement.prototype.play;
      HTMLMediaElement.prototype.play=function(){
        if(!this.muted&&this.src.startsWith('blob:'))this.addEventListener('ended',()=>{
          if(this.currentTime>0)window.heard=true;
        },{once:true});
        return play.call(this);
      };
      navigator.mediaDevices.getUserMedia=async()=>{
        const x=new AudioContext(),dest=x.createMediaStreamDestination(),source=x.createBufferSource();
        await x.resume();
        source.buffer=await x.decodeAudioData(await (await fetch('/audio/am/ba1.mp3')).arrayBuffer());
        source.connect(dest);source.start(x.currentTime+0.2);
        window.duration=source.buffer.duration;window.track=dest.stream.getAudioTracks()[0];
        return dest.stream;
      };
    });
    await p.goto(origin+'#phat-am');
    if(!await p.evaluate(()=>!!window.MediaRecorder)){console.log('MediaRecorder unavailable');process.exitCode=1;return;}
    await p.click('[data-act=pa-rec]');await p.waitForSelector('[data-act=pa-rec]:has-text("Dừng")');
    await p.waitForTimeout(500+1000*await p.evaluate(()=>window.duration));
    await p.click('[data-act=pa-rec]');await p.waitForSelector('.take');
    assert.equal(await p.evaluate(()=>window.track.readyState),'ended');
    await p.click('[data-act=pa-compare]');await p.waitForFunction(()=>window.heard);
    assert.deepEqual(errors,[]);console.log('OK voice-compare');
  }finally{await b.close()}
}
main();

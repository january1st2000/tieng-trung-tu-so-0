// Kiểm tra bộ ghi và giải mã của trình duyệt với luồng im lặng, không xin quyền micro.
'use strict';
const http = require('node:http');
async function probe() {
  if (!globalThis.MediaRecorder) return [{type:'default',error:'MediaRecorder unavailable'}];
  const context = new AudioContext(), dest = context.createMediaStreamDestination();
  const source = context.createBufferSource();
  source.buffer = context.createBuffer(1,context.sampleRate,context.sampleRate);
  source.loop = true;
  source.connect(dest);
  source.start();
  const types = ['audio/webm;codecs=opus','audio/ogg;codecs=opus','audio/mp4'];
  const results = [];
  try {
    await Promise.race([context.resume(),new Promise((_,reject)=>setTimeout(()=>reject(Error('AudioContext.resume timed out')),4000))]);
    for (const type of ['', ...types]) {
      const entry = {type: type || 'default'};
      results.push(entry);
      let rec, timer, limit;
      try {
        if (type && !MediaRecorder.isTypeSupported(type)) { entry.unsupported=true; continue; }
        rec = new MediaRecorder(dest.stream, type ? {mimeType:type} : {});
        const parts = [];
        await new Promise((resolve,reject)=>{
          limit = setTimeout(()=>reject(Error('MediaRecorder timed out')),4000);
          rec.ondataavailable = e=>parts.push(e.data);
          rec.onerror = e=>reject(e.error || Error('recorder'));
          rec.onstop = resolve;
          rec.start();
          timer = setTimeout(()=>{ if (rec.state==='recording') rec.stop(); },700);
        });
        const blob = new Blob(parts,{type:rec.mimeType});
        entry.mime = rec.mimeType;
        entry.bytes = blob.size;
        entry.seconds = (await context.decodeAudioData(await blob.arrayBuffer())).duration;
        const url=URL.createObjectURL(blob),player=new Audio(url);
        try {
          await new Promise((resolve,reject)=>{
            limit=setTimeout(()=>reject(Error('Không phát được bản ghi')),5000);
            player.onended=resolve;
            player.onerror=()=>reject(Error('Lỗi phát lại'));
            player.play().catch(reject);
          });
          entry.played=player.currentTime>0;
        } finally {clearTimeout(limit);player.pause();URL.revokeObjectURL(url)}
      } catch(e) { entry.error = e.name+' '+e.message; }
      finally { clearTimeout(timer); clearTimeout(limit); }
    }
    return results;
  } finally {
    source.stop();
    dest.stream.getTracks().forEach(t=>t.stop());
    await context.close();
  }
}
async function main(name) {
  const browser = await require('playwright')[name].launch();
  const server = http.createServer((_,res)=>{ res.setHeader('Content-Type','text/html'); res.end('<button>Test</button>'); });
  try {
    await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
    const page = await browser.newPage();
    await page.goto('http://127.0.0.1:'+server.address().port);
    await page.addScriptTag({content:'document.querySelector("button").onclick=()=>window.result=('+probe.toString()+')()'});
    await page.click('button');
    const rows = await page.evaluate(()=>window.result);
    console.log(name,browser.version(),rows);
    if (!(rows[0].seconds>0 && rows[0].played)) process.exitCode=1;
  } finally { server.close(); await browser.close(); }
}
const timeout = setTimeout(()=>{console.error('Quá 30 giây'); process.exit(1);},30000);
main(process.argv[2] || 'webkit').finally(()=>clearTimeout(timeout));

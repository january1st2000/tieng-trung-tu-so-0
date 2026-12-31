const {chromium}=require('playwright'),http=require('node:http'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(process.argv[2]||'.');
let writer, saved;
const server=http.createServer(async(req,res)=>{
  if(req.url==='/interleave'){
    try {
      saved=await writer.evaluate(()=>{
        const r=window.runB;r.i=7;r.ans[6]=1;r.flags[6]=true;
        return {ok:window.storeB.runs.save(r),run:r};
      });
      res.end('ok');
    } catch(e){res.writeHead(500);res.end(String(e));}
    return;
  }
  const file=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname.replace(/\/$/,'/index.html'));
  if(!file.startsWith(root+path.sep)||!fs.statSync(file,{throwIfNoEntry:false})?.isFile()){res.writeHead(404);res.end();return;}
  res.setHeader('Content-Type',file.endsWith('.js')?'text/javascript':file.endsWith('.html')?'text/html':'text/plain');
  fs.createReadStream(file).pipe(res);
});
(async()=>{
  const b=await chromium.launch();
  console.log('chromium',b.version());
  await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
  const url='http://127.0.0.1:'+server.address().port+'/#cai-dat';
  try {
    for(const undo of [false,true])for(const replace of [false,true]){
      const c=await b.newContext({serviceWorkers:'block'}),a=await c.newPage();
      writer=await c.newPage();saved=null;
      await Promise.all([writer,a].map(async p=>{await p.goto(url);await p.waitForSelector('#chon-file');}));
      const r=await a.evaluate(({undo,replace})=>{
        const a=window.storeA=TT.createStore(localStorage);
        const {run}=TT.mock.start('hsk2',Date.now(),554);
        delete run.qs;run.i=1;run.ans[0]=0;
        const file=window.fileA={state:{...TT.blank(),done:{'bai-1':TT.today()}},runs:{}};
        if(replace)file.runs[run.key]=structuredClone(run);
        if(undo){if(replace)a.runs.save(run);a.restore({...file,runs:{}},'thay');}
        run.i=2;if(!a.runs.save(run))throw Error('setup');
        window.tokenA=a.undoStamp();return run;
      },{undo,replace});
      await writer.evaluate(r=>{window.storeB=TT.createStore(localStorage);window.runB=r;},r);
      const result=await a.evaluate(({undo,replace,key})=>{
        const method=replace?'setItem':'removeItem',fn=Storage.prototype[method];
        Storage.prototype[method]=function(k,...rest){
          if(k==='tieng-trung-phien/'+key){
            Storage.prototype[method]=fn;
            const req=new XMLHttpRequest();req.open('GET','/interleave',false);req.send();
          }
          return fn.call(this,k,...rest);
        };
        try{return undo?storeA.undo(tokenA):storeA.restore(fileA,'thay');}
        finally{Storage.prototype[method]=fn;}
      },{undo,replace,key:r.key});
      assert.ok(saved?.ok);
      await a.close();await writer.close();
      const third=await c.newPage();await third.goto(url);await third.waitForSelector('#chon-file');
      const check=await third.evaluate(k=>{const s=TT.createStore(localStorage);return [s.runs.load(k),s.pack().runs[k]];},r.key);
      console.log({undo,replace,result,i:check[0]?.i});
      for(const x of check)assert.deepEqual(x,saved.run);
      console.log('OK',undo?'undo':'restore',replace?'overwrite':'delete','554');
      await c.close();
    }
  } finally{server.close();await b.close();}
})();

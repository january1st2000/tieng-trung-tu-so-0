const http=require('node:http'),path=require('node:path'),fs=require('node:fs');
const root=path.resolve(__dirname,'../..');
const scripts=[...require('../../tools/content-files'),'word-info','core','store','learn','record','plan','mock-bank','mock','sync/adapter','sync/auth','sync/client'];
const source=scripts.map(name=>fs.readFileSync(path.join(root,'js',name+'.js'),'utf8')).join('\n;\n');
const page=fs.readFileSync(path.join(__dirname,'demo.html'),'utf8').replace('<!--modules-->', '<script src="/local.js"></script>');
const serve=()=>http.createServer((req,res)=>{
  if(!/^127\.0\.0\.1:\d+$/.test(req.headers.host)||!['/','/local.js'].includes(req.url)){
    res.writeHead(404);return res.end();
  }
  const js=req.url==='/local.js';
  res.setHeader('Content-Type',js?'text/javascript; charset=utf-8':'text/html; charset=utf-8');
  res.end(js?source:page);
});
if(require.main===module)serve().listen(4179,'127.0.0.1',()=>console.log('http://127.0.0.1:4179/'));
module.exports=serve;

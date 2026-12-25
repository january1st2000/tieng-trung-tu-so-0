// Tạo và kiểm tra chỉ mục đoạn thu dùng trong ba đề. Chạy từ bất kỳ thư mục nào.
const {execFileSync}=require('node:child_process');
const {readFileSync,writeFileSync}=require('node:fs');
const {createHash}=require('node:crypto');
const path=require('node:path');
const root=path.resolve(__dirname,'../../../..');
const {listen}=require('./listen.mjs');
const {sent}=JSON.parse(execFileSync(process.execPath,['tools/audio-list.js'],{cwd:root,maxBuffer:8e6}));
const table=new Map(Object.entries(sent).map(([key,row])=>[row.text,{key,voice:row.voice}]));
const lines=new Set(Object.values(listen).flat().flatMap(([t])=>t.split('/')));
const data={};
for(const line of lines) {
  const clip=table.get(line);
  if (!clip) throw Error('Không thấy lời thu '+line);
  const file=path.join(root,'audio/cau',clip.key+'.mp3');
  const seconds=Number(execFileSync('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0',file],{encoding:'utf8'}));
  if (!(seconds>0)) throw Error(file);
  data[line]={...clip,durationMs:Math.ceil(seconds*1000),sha256:createHash('sha256').update(readFileSync(file)).digest('hex')};
}
const out='// Sinh bởi build-clips.cjs\nexport const clips = '+JSON.stringify(data,null,2)+';\n';
const dest=path.join(__dirname,'clips.mjs');
if (process.argv.includes('--write')) writeFileSync(dest,out);
else if (readFileSync(dest,'utf8')!==out) throw Error('Nguồn âm thanh đã thay đổi, cần soát và tăng phiên bản');
console.log(lines.size+' tệp thu');

#!/usr/bin/env node
'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {spawnSync}=require('node:child_process');
const {values:o}=require('node:util').parseArgs({options:Object.fromEntries([
  ...['target','baseline','stage','sha','base-sha','group','out','browser'].map(k=>[k,{type:'string'}]),
  ...['simulate','report'].map(k=>[k,{type:'boolean'}])
])});
const is4A=o.stage?.toUpperCase()==='4A',stage=is4A?3:Number(o.stage||1),groups=(o.group||'A,B,C').toUpperCase().split(',');
const browsers=(o.browser||'chromium,firefox,webkit').split(',');
if(groups.includes('4A')&&(!is4A||!browsers.includes('chromium'))) throw Error('Nhóm 4A cần --stage 4A và Chromium');
if(!o.target||!o.baseline||!groups.every(g=>['4A','A','B','C','UNIT','UI','AUDIO','E2E','QUOTA'].includes(g))||
   !browsers.every(x=>['chromium','firefox','webkit'].includes(x))||![1,2,3,4,5].includes(stage)||o.simulate&&stage!==1)
  throw Error('Cần --target DIR --baseline DIR [--stage 1..5|4A] [--group A,B,C] [--simulate chỉ ở chặng 1]');
const target=path.resolve(o.target),base=path.resolve(o.baseline),qa=f=>path.join(__dirname,f);
const env={...process.env,HSK_TARGET:target,HSK_BASELINE:base,HSK_STAGE:String(stage),HSK_PHASE:is4A?'4A':'',HSK_SIMULATE:o.simulate?'1':'0',NO_COLOR:'1'};
for(const k of ['CHI','PHAN','FORCE_COLOR'])delete env[k];
const rev=(cwd,sha)=>{
  const git=spawnSync('git',['rev-parse','HEAD'],{cwd,encoding:'utf8'});
  const head=fs.existsSync(path.join(cwd,'.git'))&&git.status===0?git.stdout.trim():null;
  if(sha&&head&&!head.startsWith(sha))throw Error('Sai SHA '+cwd);
  return head||sha||'chưa xác định';
};
const report={time:new Date().toISOString(),target:rev(target,o.sha),baseline:rev(base,o['base-sha']),
  stage:is4A?'4A':stage,groups,simulate:!!o.simulate,environment:[os.platform(),os.release(),os.arch(),process.version],
  browsers:{},suites:[],issues:[],details:{},manual:[],acceptance:'Mọi nhóm bắt buộc đạt, không còn P0/P1, xác nhận riêng các mục thủ công và ca bị bỏ qua.'};
const fixes={
  'order-rejected':['P1','js/core.js:127–132','Di chuyển cụm thời gian trước hoặc sau chủ ngữ, giữ nguyên các thẻ','Chấp nhận cả hai cách đúng','Nhận diện trọn cụm giờ, năm và ngày trong tuần. Giữ ca đảo sai.'],
  'compare-term':['P1','js/content-compare.js','Đọc tiêu đề và các hàng của bảng phân biệt','Mỗi từ trong tiêu đề có hàng giải thích','Bổ sung mẫu, cách dùng và ví dụ cho từ còn thiếu.'],
  'hsk1-drill-level':['P1','tools/hsk3/grammar.tsv','Mở liên kết bài tập tại dòng đã nêu','Luyện được khi học HSK 1','Dẫn tới bài luyện cùng cấp, kiểm lại cấu trúc của câu.'],
  'hsk1-reference-gap':['P1','tools/hsk3/grammar.tsv','Đối chiếu danh sách từ với phần dẫn','Có dẫn chứng cho từng thành phần','Thêm liên kết tới thẻ có thật hoặc bổ sung lời giảng.'],
  'e2e-browser':['P1','tools/qa-hsk3/run-all.js','Chọn E2E khi danh sách trình duyệt không có chromium','Chạy được ca E2E thực tế','Chọn --browser chromium cho E2E hoặc --group UI để thử Firefox và WebKit.'],
  'P0-03':['P0','js/store.js:167–185,258–265','Nhập thay thế bài 2 sau bài 1, trả lời thẻ 你 khi thiếu chỗ rồi hoàn tác','Ghi lỗi phải giữ nguyên mọi ngăn. Hoàn tác phải trả đúng hồ sơ bài 1.','Giữ bản hoàn tác và phục hồi toàn bộ dữ liệu nếu không ghi được.'],
  'atomic-answer':['P0','js/store.js:167–185','Còn 2 ký tự, trả lời sai 晚上 sau khi có phiên đã đóng','Ghi trọn hoặc trả nguyên các ngăn','Chụp trước lần ghi đầu và hoàn tác cả dữ liệu đã bỏ.'],
  'two-tabs-forced':['P0','js/store.js:339,370','Chặn riêng lần ghi phiên 你好吗 ở A, để B lưu 明天, bỏ chặn rồi rời trang A','Sau tải lại vẫn là 明天','Đối chiếu phiên bản trên máy trước khi ghi bù.'],
  'two-tabs':['P0','js/store.js:339,370','A đầy máy gõ 你好吗, B lưu 明天, A có chỗ và rời trang','Sau tải lại vẫn là 明天','So bản gốc trên đĩa, xử lý hai nội dung có cùng n.'],
  direction:['P1','tools/hsk3/grammar.tsv:122','Đọc ví dụ 2#51 và 3#59','Ví dụ 2#51 biểu thị hướng','Thêm câu chỉ hướng thực vào bài và sinh lại bảng.'],
  'plan-gloss':['P2','docs/hsk-3-0/ANH_HUONG_CHUYEN_TU.md:5','Đếm cột nghĩa trống trong moves-2.tsv','Tài liệu khớp số dòng có nghĩa','Bổ sung nghĩa hoặc ghi rõ phần chưa soạn.'],
  recorder:['P1','tools/qa-hsk3/recorder.js:5','Mở MediaRecorder và phát lại','Có âm thanh giải mã và phát xong','Chạy lại trên bản trình duyệt hỗ trợ thu âm.']
};
function note(code,actual,command,file='tools/qa-hsk3/run-all.js',priority='P1'){
  const [severity,source,reproduce,expected,fix]=fixes[code]||[priority,file,command,'Không lỗi và đủ ca','Xem chi tiết thất bại, kiểm tra dữ liệu hoặc môi trường rồi chạy lại nguyên ca.'];
  report.issues.push({severity,code,source,reproduce,actual,expected,fix,command});
}
function suite(name,args,opts={}){
  const {cwd=target,engine,view,custom,exec=process.execPath}=opts;
  const cmd=[exec,...args].join(' ');
  console.error('→',name);
  const p=spawnSync(exec,args,{cwd,env:{...env,...view},encoding:'utf8',timeout:1800000,maxBuffer:32*1024*1024});
  const output=[p.stdout,p.stderr,p.error?.message].filter(Boolean).join('\n'),lines=output.split(/\r?\n/);
  const row={name,pass:0,fail:0,skip:0,exit:p.status,command:cmd};
  const count=key=>Number(output.match(new RegExp('^(?:ℹ|#) '+key+' (\\d+)','m'))?.[1]||0);
  if(engine){
    const v=lines.find(s=>s.startsWith(engine+' '))?.split(' ')[1];
    if(v)report.browsers[engine]=v;
  }
  const fail=(code,msg,file)=>{row.fail++;note(code,msg,cmd,file,(name.startsWith('A/')||name==='4A/late'||name==='4A/browser')?'P0':'P1')};
  if(custom){
    try{
      const obj=JSON.parse(p.stdout);report.details[name]=obj;
      if(obj.manual)report.manual.push(...obj.manual);
      for(const x of obj.issues.filter(q=>!q.severity||q.severity==='error'))
        fail(x.code,x.data,args[0]);
      if(obj.counts?.['plan-gloss'])note('plan-gloss',obj.counts['plan-gloss'],cmd);
      if(!row.fail&&p.status===0)row.pass++;
    }catch(e){fail(name,e.message+' '+output.slice(-500))}
  }else if(output.includes('MediaRecorder unavailable')){
    row.skip=1;note('recorder',engine+' chưa có MediaRecorder',cmd);
  }else{
    const bad=lines.slice(0,lines.indexOf('✖ failing tests:')<0?lines.length:lines.indexOf('✖ failing tests:')).filter(s=>/^(FAIL |✖ |not ok )/.test(s)&&!s.startsWith('✖ failing tests'));
    row.pass=count('pass')||lines.filter(s=>/^(OK |✔ |ok \d+ )/.test(s)).length;
    row.skip=count('skipped');
    for(const s of new Set(bad)){
      const code=Object.keys(fixes).find(k=>s.includes(k))||name;
      const info=s.startsWith('FAIL ')?s:lines.slice(lines.lastIndexOf(s),lines.lastIndexOf(s)+5).join(' ').slice(0,600);
      fail(code,info,info.match(/[^ (/]+\.js:\d+(?::\d+)?/)?.[0]||args.at(-1));
    }
    row.fail=Math.max(row.fail,count('fail'));
    if(!row.pass&&!row.fail&&!row.skip&&p.status===0){
      if(name.includes('recorder')||name.endsWith('/build'))row.pass=1;
      else fail(name,'Không tìm thấy ca kiểm thử');
    }
  }
  if(p.status!==0&&!row.fail&&!output.includes('MediaRecorder unavailable'))fail(name,output.slice(-700));
  if(row.fail||row.skip)row.diagnostic=output.slice(-1200);
  report.suites.push(row);
  return p.status===0&&!row.fail;
}
const wants=(...keys)=>keys.some(k=>groups.includes(k));
if(wants('4A')){
  suite('4A/stages',[qa('stages.js')],{custom:true});
  suite('4A/academic',[qa('academic.js')],{custom:true});
  suite('4A/checker',['--test',qa('stage3.test.js')]);
  suite('4A/late',['--test','--test-name-pattern','Lưu 554','tests/recheck.test.js']);
  suite('4A/writing',['--test','tests/handwriting.test.js']);
  suite('4A/browser',[qa('late-browser.cjs'),target],{engine:'chromium'});
}
if(wants('A','UNIT')){
  if(stage===1)suite('A/qa',['--test',qa('audit.test.js'),qa('run-all.test.js')]);
  suite('A/data',['--test',qa('data.test.js')]);
  const run=flags=>suite('A/'+(flags[0]||'baseline'),[qa('audit.js'),'--baseline',base,'--json',...flags],{custom:true});
  if(stage===3)suite('A/stage3-checker',['--test',qa('stage3.test.js')]);
  run(stage===3?['--stage3']:stage===2?['--stage2']:[]);
  if(o.simulate)run(['--simulate']);
}
if(wants('A','QUOTA'))for(const engine of browsers){
  for(const name of ['dictation','quota-browser']){
    if(stage>2&&name==='dictation')continue;
    suite('A/'+engine+'/'+name,[qa(name+'.js'),base,engine],{engine});
  }
}
if(wants('B')){
  suite('B/academic',[qa('academic.js')],{custom:true});
  if(stage>=2){
    suite('B/stage2-checker',['--test',qa('stage2.test.js')]);
    suite('B/stage2',[qa('stage2.js')],{custom:true});
  }
  suite('B/structure',[qa('audit.js'),'--json'],{custom:true});
}
if(wants('C','UNIT')){
  suite('C/stages',[qa('stages.js')],{custom:true});
  suite('C/project',['test'],{exec:'npm'});
}
const wantE2E=wants('C','E2E'),runE2E=wantE2E&&browsers.includes('chromium');
if(wantE2E&&!runE2E){
  const reason='Bỏ qua E2E vì bộ kiểm thử này chỉ chạy trên Chromium. Đã chọn '+browsers.join(', ')+'.';
  report.suites.push({name:'C/e2e',pass:0,fail:0,skip:1,exit:null,diagnostic:reason});
  note('e2e-browser',reason,process.argv.join(' '));
}
if(wants('C','UI')||runE2E){
  const out=fs.mkdtempSync(path.join(os.tmpdir(),'qa-preview-'));
  try{
    const built=suite('C/build',['tools/build-preview.js',out]);
    for(const dir of built?[target,out]:[target]){
      const label=dir===target?'source':'preview';
      if(wants('C','UI'))for(const engine of browsers)
        suite('C/'+label+'/'+engine,[qa('ui.js'),base,engine],{engine,view:{HSK_TARGET:dir}});
      if(runE2E)
        suite('C/'+label+'/e2e',['tests/e2e.js',dir]);
    }
    if(runE2E)suite('C/regress',['tests/regress-browser.js','chromium']);
  }finally{fs.rmSync(out,{recursive:true,force:true})}
}
if(wants('C','AUDIO')){
  for(const engine of browsers){
    suite('C/recorder/'+engine,[qa('recorder.js'),engine],{engine});
    suite('C/playback/'+engine,[qa('playback.js'),base,engine],{engine});
  }
  if(browsers.includes('chromium'))suite('C/speech',['tests/e2e-speech.js']);
}
const sum=k=>report.suites.reduce((n,r)=>n+r[k],0);
const pass=sum('pass'),fail=sum('fail'),skip=sum('skip');
report.totals={total:pass+fail+skip,pass,fail,skip};
const result=report.details['C/stages']||report.details['4A/stages'];
const md=['# QA HSK 3.0', '',report.baseline+' → '+report.target,'',report.environment.join(' · '),JSON.stringify(report.browsers),
  '', 'Nhóm '+groups.join(', ')+' • '+(pass+fail+skip)+' ca, đạt '+pass+', lỗi '+fail+', bỏ qua '+skip+'.',
  'Mỗi lệnh đối chiếu JSON là một ca tổng hợp khi đạt. Khi trượt, đếm theo lỗi. Các nhóm có thể kiểm trùng.',
  '', '| Bộ kiểm thử | Đạt | Lỗi | Bỏ qua |','|---|---:|---:|---:|',...report.suites.map(r=>'| '+[r.name,r.pass,r.fail,r.skip].join(' | ')+' |'),
  '', '## Đối chiếu','',...(result?['Trước '+JSON.stringify(result.before),'','Sau '+JSON.stringify(result.after)]:['Chưa chạy nhóm C/stages.']),
  ...(result?.writing?['Viết tay '+JSON.stringify(result.writing)]:[]),
  ...Object.entries(report.details).filter(([,r])=>r.stats?.mock instanceof Array||r.words).map(([k,r])=>'\n'+k+' '+JSON.stringify(r.words||{mock:r.stats.mock,plan:r.stats.plan,grammar:r.stats.grammarSource})),
  '', '## Phát hiện','',...report.issues.map(x=>['### '+x.severity+' · '+x.code,'',x.source,x.reproduce,'Thực tế — '+JSON.stringify(x.actual),'Mong đợi — '+x.expected,x.fix,'    '+x.command,''].join('\n\n')),
  '## Điều kiện nghiệm thu','',report.acceptance,...report.manual].join('\n');
console.log(md);
if(o.report){
  const dir=path.resolve(o.out||qa('reports'));fs.mkdirSync(dir,{recursive:true});
  const file=path.join(dir,'qa-'+Date.now());
  fs.writeFileSync(file+'.json',JSON.stringify(report,null,2)+'\n');
  fs.writeFileSync(file+'.md',md+'\n');console.error(file);
}
if(fail||skip)process.exitCode=1;

'use strict';
// Kiểm nguồn tham chiếu riêng, không suy từ trạng thái “đã giảng”.
const {load}=require('./audit'),fs=require('node:fs'),path=require('node:path');
const dir=path.resolve(process.env.HSK_TARGET||path.join(__dirname,'../..'));
const rows=()=>fs.readFileSync(path.join(dir,'tools/hsk3/grammar.tsv'),'utf8')
  .trimEnd().split(/\r?\n/).slice(1).map(s=>s.split('\t'));
const words=s=>s.trim().split(/\s+/).filter(Boolean);
const orders=[
  ['bai-22','明年 我 想 去 中国。','我 明年 想 去 中国','我 想 去 明年 中国'],
  ['bai-22','明年 我 想 去 中国。','我 想 明年 去 中国','我 想 去 中国 明年'],
  ['bai-22','明年 我 回 国 工作。','我 明年 回 国 工作','我 回 明年 国 工作'],
  ['bai-22','你 明年 做 什么？','明年 你 做 什么','明年 什么 你 做'],
  ['bai-22','星期天 我们 不 上课。','我们 星期天 不 上课','我们 不 星期天 上课'],
  ['bai-22','他 二 零 二 零 年 来 中国。','二 零 二 零 年 他 来 中国','二 零 年 二 零 他 来 中国'],
  ['bai-22','我 去年 在 上海 工作。','去年 我 在 上海 工作','去年 我 上海 在 工作'],
  ['bai-13','我 七 点 吃 早饭。','七 点 我 吃 早饭','七 我 点 吃 早饭'],
  ['bai-13','我 晚上 十一 点 睡。','晚上 十一 点 我 睡','晚上 十一 我 点 睡'],
  ['bai-13','我 早上 八 点 二十 分 吃 早饭。','早上 八 点 二十 分 我 吃 早饭','早上 八 点 二十 我 分 吃 早饭'],
  ['bai-13','我 早上 八 点 二十 分 吃 早饭。','早上 我 八 点 二十 分 吃 早饭','早上 八 我 点 二十 分 吃 早饭']
];
function check(T,table){
  const issues=[],lessons=new Map(T.LESSONS.map(l=>[l.id,l]));
  const issue=(code,...data)=>issues.push({code,data});
  const numbers=new Set();
  let refs=0,drills=0,comparisons=0;
  for(const [index,[lv,n,title,st,where,sample,,practice='',note='']] of table.entries()){
    if(lv!=='1')continue;
    const line=index+2;
    if(numbers.has(+n)||!(+n>=1&&+n<=70))issue('hsk1-number',line,n);
    numbers.add(+n);
    if(st!=='da-giang'||!where||!sample)issue('hsk1-incomplete',line,n);
    if(lessons.get(sample.split(':')[0])?.level!=='hsk1')issue('hsk1-example',line,n,sample);
    const evidence=[];
    for(const link of words(where)){
      refs++;
      const [kind,id,k]=link.split(/[:/]/),l=lessons.get(id);
      const part=kind==='np'?l?.grammar[k-1]:kind==='pb'?l?.compare?.[k-1]:l?.words.find(w=>w.zh===k);
      if(l?.level!=='hsk1'||!part)issue('hsk1-source',line,n,link);
      else {
        if(kind==='np'&&(!part.body?.trim()||!part.ex?.length||!part.pattern?.trim()))issue('hsk1-explanation',line,n,link);
        evidence.push(JSON.stringify(part).replace(/\s/g,''));
      }
    }
    // Mục 27 chỉ gồm 喂, có thẻ, luyện bằng câu hỏi riêng của thẻ.
    if(!practice&&!(n==='27'&&where.includes('/喂')&&note.trim()))issue('hsk1-no-drill',line,n);
    for(const link of words(practice)){
      drills++;
      const [id,k]=link.split('/'),l=lessons.get(id),q=l?.grammar[k-1]?.bt;
      if(l?.level!=='hsk1')issue('hsk1-drill-level',line,n,link);
      if(!q?.q?.trim()||!q.zh?.trim()||!q.vi?.trim()||!q.py?.trim()||!q.why?.trim()||!q.no?.length||q.no.includes(q.zh))
        issue('hsk1-drill-content',line,n,link);
    }
    if(+n<=27){
      const terms=title.split('：').at(-1).replace(/[0-9—]/g,'').split(/[、/]/);
      for(const term of new Set(terms)){
        const forms=[term.replace(/（.*?）/g,''),term.replace(/[（）]/g,'')];
        if(!forms.some(t=>evidence.some(x=>x.includes(t)))){
          const found=T.LESSONS.find(l=>l.level==='hsk1'&&l.words.some(w=>forms.includes(w.zh)));
          issue('hsk1-reference-gap',line,n,term,found?.id||'chưa thấy thẻ');
        }
      }
    }
  }
  for(let n=1;n<=70;n++)if(!numbers.has(n))issue('hsk1-missing',n);
  for(const l of T.LESSONS.filter(l=>l.level==='hsk1'))for(const [index,c] of (l.compare||[]).entries()){
    comparisons++;
    if(!c.rows?.length||c.rows.some(r=>!r.pattern?.trim()||!r.when?.trim()||!r.ex?.[0]))
      issue('compare-incomplete',l.id,index+1);
    const label=c.title.split(':')[0];
    if(!/[,，、]| và /.test(label))continue;
    for(const z of label.match(/[一-鿿]+/g)||[])
      if(!c.rows?.some(r=>r.pattern?.includes(z)))issue('compare-term',l.id,index+1,z);
  }
  for(const [id,zh,valid,bad] of orders){
    const l=lessons.get(id),source=l&&[...l.words.map(w=>w.ex),...l.grammar.flatMap(g=>g.ex),
      ...l.dialog.lines.map(x=>x.slice(1)),...l.skills.hear.map(x=>x.slice(1)),...l.skills.read];
    if(!source?.some(x=>x[0]===zh)){issue('writing-source',id,zh);continue}
    const original=words(zh).map(T.bare),tiles=[...original].sort().join('|');
    for(const [candidate,expected] of [[original,true],[words(valid),true],[words(bad),false]]){
      if([...candidate].sort().join('|')!==tiles)throw Error('Sai bộ từ thử '+zh);
      if(T.checkOrder(candidate,zh)!==expected)issue(expected?'order-rejected':'order-invalid',id,zh,candidate.join(' '));
    }
  }
  return {topics:numbers.size,refs,drills,comparisons,orderChecks:orders.length*3,issues};
}
module.exports={check,rows};
if(require.main===module){
  const r=check(load(),rows());console.log(JSON.stringify(r));if(r.issues.length)process.exitCode=1;
}

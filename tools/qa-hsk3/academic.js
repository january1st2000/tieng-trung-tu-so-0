'use strict';
const path=require('node:path'),fs=require('node:fs'),crypto=require('node:crypto');
const {load}=require('./audit');
const root=path.resolve(process.env.HSK_TARGET||path.join(__dirname,'../..'));
const read=f=>fs.readFileSync(path.join(root,'tools/hsk3',f+'.tsv'),'utf8')
  .trimEnd().split(/\r?\n/).slice(1).map(x=>x.split('\t'));
const compact=s=>s.toLowerCase().normalize('NFC').replace(/[\s'’-]/g,'');
const bare=s=>s.replace(/\d+$/,'');
const hash=x=>crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const sound={喂:'wèi/wéi',学生:'xuéshēng/xuésheng',别人:'biérén/biéren',聪明:'cōngmíng/cōngming',关系:'guānxì/guānxi',边:'biān/bian'};
const gloss={'只':/chỉ/,'得':/nhận xét/,'地':/nối/,'过':/đã từng/,'还':/còn/,'长':/dài/,'会1':/biết/,'点1':/giờ/,'花1':/tiêu|tốn/,'花2':/\bhoa\b/,'站1':/trạm|ga/};
function vocabulary(T,issue,stage){
  const words=read('words'),senses=read('senses'),cards=new Map(),lessons=new Map();
  for(const l of T.LESSONS){
    lessons.set(l.id,l);
    for(const w of l.words){
      if(cards.has(w.zh))issue('duplicate-card',w.zh);
      cards.set(w.zh,{...w,id:l.id});
    }
  }
  const match=require(path.join(root,'tools/hsk3/match.js'));
  const actual=match(T.LESSONS),covered=[],used=new Map();
  if(words.length!==1000||actual.length!==1000||hash(words)!=='90f904e7c1bd4187ccd07541db9ccc60f6ab9147d92fb6bbcc9e8dc1321fff0d')issue('syllabus-drift','words.tsv');
  for(const [i,[lv,z,py]] of words.entries()){
    const key=bare(z),zh=({面条儿:'面条',聊天儿:'聊天'})[key]||key,c=cards.get(zh);
    const ss=senses.filter(r=>r[0]===z&&r[1]===py&&r[3]==='chinh'),s=ss[0];
    if(ss.length>1||s&&s[2]!==lv)issue('sense-key',i+2,z);
    const st=s?s[6]:c?'the':'absent',id=s?s[7]:c?.id;
    const taught=['the','ke'].includes(st),at=Number(lessons.get(id)?.level.slice(3));
    const x=actual[i];
    if(!x||x.word!==z||x.py!==py||x.level!==+lv||!!x.at!==taught||
      (taught&&(x.st!==st||x.lesson!==id||x.at!==at)))issue('mapping',i+2,z,py);
    if(!taught)continue;
    if(st==='the'){
      const ok=key!==zh?py.slice(0,-1)===compact(c?.py||''):
        py.split('/').map(compact).includes(compact(c?.py||''))||sound[key]===py+'/'+c?.py;
      if(!ok||c?.id!==id||T.INFO[zh]?.[2]!==+lv)issue('card-level-sound',i+2,z,py,id);
      if(stage===1&&gloss[z]&&!gloss[z].test(c?.vi))issue('card-gloss',z,c?.vi);
      if(used.has(zh)&&(!s?.[8]||s[8]===used.get(zh)))issue('double-count',z);
      used.set(zh,s?.[8]);
    }
    if(s){
      const [ref,text]=s[8].split(': '),where=lessons.get(ref);
      if(!text?.replace(/\s/g,'').includes(key)||!where||!JSON.stringify(where).includes(JSON.stringify(text)))issue('sense-sample',z,py,s[8]);
      if(st==='ke'&&(!s[9]||!JSON.stringify(lessons.get(id)).includes(s[9])))issue('sense-explanation',z,py);
      if('只得地过还长会点花站'.includes(key)&&!T.SENSES[key]?.some(r=>r[0]===py&&r[2]===s[5]&&r[3]===+lv&&r[4]===(st==='the'?3:2)&&r[5]===id))issue('sense-ui',z,py);
    }
    covered.push({lv:+lv,z,zh,st,at});
  }
  const withCard=covered.filter(x=>x.st==='the'),late=withCard.filter(x=>x.lv<x.at);
  const cumulative=[1,2,3].map(n=>{
    const rows=covered.filter(x=>x.lv<=n&&x.at<=n),v=[rows.length,words.filter(r=>+r[0]<=n).length,rows.filter(x=>x.st==='the').length];
    if(String(T.HSK3['hsk'+n])!==String(v))issue('cumulative',n,v);
    return v[0];
  });
  const counts=[...cumulative,withCard.length,used.size,covered.length-withCard.length,late.length,new Set(late.map(x=>x.zh)).size];
  if(stage===1&&counts.join()!=='165,310,626,614,613,12,92,91')issue('stage1-coverage',counts);
  for(const [z,p] of Object.entries(sound)){
    const [std,site]=p.split('/');
    if(!match.reads?.(z,std,site)||match.reads(z,std,'cuò'))issue('exception',z);
  }
  require('./aliases')(T,match,(_,code,...args)=>issue(code,...args));
  return {rows:words.length,cumulative,withCard:withCard.length,cards:used.size,extra:covered.length-withCard.length,
    late:late.length,lateCards:new Set(late.map(x=>x.zh)).size,sentenceOnly:actual.filter(x=>x.st==='cau').length,
    exceptions:{same:Object.keys(match.SAME||{}),other:Object.keys(match.OTHER||{}),pinyin:Object.keys(match.PINYIN||{})}};
}
// Dấu hiệu cần thiết trong ngữ liệu hiện tại. Thay câu phải được đọc lại.
// Hai vế, đúng một 比, bổ ngữ ở cuối. Nhận 小明, 大哥 nhưng không
// nuốt tính từ lặp, phó từ chỉ mức độ hoặc số tuổi đặt trước tính từ.
const noun = String.raw`(?:(?!比|不|没|很|更|都|最|岁|得)\p{Script=Han})+`;
const age = String.raw`(?:[一二两三四五六七八九]|[二三四五六七八九]?十[一二三四五六七八九]?|[1-9]\d?)岁`;
const compare62 = new RegExp('^'+noun+'比'+noun+'(?<![贵冷热高大小])(?:[贵冷热高大小](?:得多|多了|一点儿)|[大小]'+age+')$','u');
const rules={
  '1#41':/.(一下|.次)/,'1#55':/(里|上|下|边|面|间).*有[一二两三四五六七八九十]+[个本张条只杯件位家]./,
  '1#58':/^.+给(我们|我|你|他|妹妹|弟弟).+/,'1#64':/在(打|买|找|看|洗|开)./,
  '2#48':/.(错|懂|好|会|完)/,'2#52':/.得(很|不|真|非常)./,'2#61':/.比.+[贵冷热高大]$/,
  '2#62':compare62,'2#66':/^.+[请让叫](我们|我|你|他|同事|朋友|客户)[喝吃看写].+/,
  '2#72':/.着/,'3#61':/.[得不][懂见到完]/,'3#63':/.(极了|坏了)/,'3#67':/.把.+.[在到]./,
  '3#70':/.被.+.了/,'3#72':/.着./,'3#75':/.[跟和].+一样./,'3#81':/(.).{1,3}\1得./,
  '3#85':/又.+又./,'3#86':/一边.+一边./,'3#87':/不但.+而且./,'3#89':/如果.+就./
};
function grammar(T,issue,stage){
  const rows=read('grammar'),counts={},uses=new Map(),samples=new Map(),lessons=new Map(T.LESSONS.map(l=>[l.id,l]));
  let drills=0,topics=0;
  if(hash(rows.map(r=>r.slice(0,3)))!=='651cd78785390cf0d1ac00f48056db4b661d881de648a54ed58e5cd237847997')issue('syllabus-drift','grammar.tsv');
  for(const [i,[lv,n,title,st,where,sample,,refs='',note='']] of rows.entries()){
    const id=lv+'#'+n,line=i+2,links=where.split(' ').filter(Boolean);
    counts[st]=(counts[st]||0)+1;
    const late=links.some(k=>Number(lessons.get(k.split(/[:/]/)[1])?.level.slice(3))>+lv);
    if(st==='da-giang'&&late||st==='giang-muon'&&!late)issue('timing',line,id);
    for(const k of links){
      const [type,b,j]=k.split(/[:/]/),l=lessons.get(b);
      if(!(type==='np'?l?.grammar[j-1]?.body:type==='pb'?l?.compare?.[j-1]?.rows.every(r=>r.when):l?.words.find(w=>w.zh===j)?.vi))issue('explanation',line,id,k);
    }
    if(id==='1#21'&&stage===1&&(st!=='chua-du'||!note.includes('thời gian')))issue('time-place',line);
    if(id==='1#63'&&!title.includes('用动态助词“了2”表示'))issue('title',line);
    if(sample)samples.set(id,sample.split(': ')[1]);
    const check=(text,kind)=>{
      const flat=text?.replace(/[，。？！\s]/g,'');
      if(!flat||rules[id]&&!rules[id].test(flat))issue('form',line,id,kind,text);
    };
    if(sample)check(samples.get(id),'sample');
    if(id==='2#51'&&/哭起来/.test(samples.get(id)))issue('direction',line,id,sample);
    if(!refs)continue;
    topics++;
    for(const ref of refs.split(' ')){
      const [b,j]=ref.split('/'),q=lessons.get(b)?.grammar[j-1]?.bt;
      if(!q?.why||!q.no?.length||!links.length)issue('exercise',line,id,ref);
      check(q?.zh,ref);
      if(!uses.has(ref))uses.set(ref,[]);
      uses.get(ref).push(id);drills++;
    }
  }
  const shared=[...uses].filter(([,ids])=>ids.length>1);
  for(const [ref,ids] of shared)for(const [a,b] of [['2#51','3#59'],['1#25','1#63'],['2#61','2#62']])
    if(ids.includes(a)&&ids.includes(b))issue('incompatible',ref,a,b);
  const order=['da-giang','giang-muon','chua-du','moi-gap','chua-co'];
  if(stage===1&&order.map(k=>counts[k]).join()!=='79,38,55,21,51')issue('stage1-grammar',counts);
  return {rows:rows.length,counts,topics,drills,shared};
}
function run(stage=1){
  const issues=[],issue=(code,...data)=>issues.push({code,data}),T=load();
  const words=vocabulary(T,issue,stage),syntax=grammar(T,issue,stage);
  return {words,syntax,issues};
}
module.exports={run,rules};
if(require.main===module){
  const result=run(Number(process.env.HSK_STAGE||1));
  console.log(JSON.stringify(result));if(result.issues.length)process.exitCode=1;
}

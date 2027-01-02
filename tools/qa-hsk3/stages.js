'use strict';
const {load}=require('./audit'),fs=require('node:fs'),path=require('node:path');
const list=T=>T.LESSONS.flatMap(l=>l.words);
function metrics(T){
  const gs=T.LESSONS.flatMap(l=>l.grammar);
  return {lessons:T.INTRO.length+T.LESSONS.length,cards:list(T).length,
    senses:T.SENSES?Object.values(T.SENSES).flat().length:null,
    examples:list(T).filter(w=>w.ex).length+gs.flatMap(g=>g.ex).length,
    explanations:gs.length,drills:gs.filter(g=>g.bt).length,
    questions:T.LESSONS.flatMap(l=>[...l.skills.hq,...l.skills.rq]).length,coverage:T.HSK3};
}
// 100 chữ theo thứ tự bảng viết tay HSK 2, trang in 374. Không dùng GLOSS thay cho thẻ đơn.
function handwriting(words,fail,phase=false){
  const chars='爱八爸百半比边不茶打大地的点对多儿二分哥个工口国过还汉好和很后会几家间叫姐今男九可来了两六妈吗么没们名那你年七去人日三少上什生十时是书说四岁他她天同为文我五午习下小现写学要也一以有语月在长这中子女字作';
  const missing=[...chars].filter(c=>!words.has(c)).join('');
  if(new Set(chars).size!==100||missing!==(phase==='4B'?'爸儿哥工汉姐今妈么什生同文午习现以语作':phase?'爸儿哥工汉姐今妈么什生同文午习现以语中子作':'爸儿哥工汉姐今可妈么什生同文午习现以语中子作'))
    fail('handwriting-cards',missing);
  return {cards:chars.length-missing.length,independent:missing.length,missing};
}
function stages(base,target,stage){
  const is4A=stage==='4A',is4B=stage===4||stage==='4B';
  if(is4B)stage=4;
  if(is4A)stage=3; // giữ nguyên các điều kiện chặng 3, chưa đòi đủ 4B

  const before=load(base),T=load(target),issues=[],manual=[];
  const fail=(code,...data)=>issues.push({code,data});
  const ids=new Set(),words=new Set();
  for(const l of [...T.INTRO,...T.LESSONS]){
    if(ids.has(l.id))fail('duplicate-lesson',l.id);
    ids.add(l.id);
  }
  for(const l of [...before.INTRO,...before.LESSONS])if(!ids.has(l.id))fail('lost-lesson',l.id);
  for(const l of T.LESSONS){
    const [lo,hi]={hsk1:[10,16],hsk2:[10,15],hsk3:[6,13]}[l.level];
    if(l.words.length<lo||l.words.length>hi||l.words.length+(l.review?.length||0)<10)fail('word-count',l.id);
    if(!l.title||!l.goal||!l.dialog?.lines.length||!l.grammar.length||
      ['hear','hq','read','rq'].some(k=>!l.skills?.[k]?.length))fail('lesson-content',l.id);
    for(const g of l.grammar)if(!g.ex?.length||!g.bt?.zh||!g.body)fail('grammar-content',l.id);
    for(const w of l.words){
      if(words.has(w.zh)||!w.vi||!w.py||!w.ex?.[0]||T.INFO[w.zh]?.length<3||!T.INFO[w.zh])fail('card',l.id,w.zh);
      words.add(w.zh);
    }
  }
  for(const w of list(before))if(!words.has(w.zh))fail('lost-card',w.zh);
  const read=f=>fs.readFileSync(path.join(target,'tools/hsk3',f+'.tsv'),'utf8').trimEnd().split(/\r?\n/).slice(1).map(s=>s.split('\t'));
  const grammar=read('grammar');
  const levels=[1,2,3].map(n=>grammar.filter(r=>+r[0]===n&&r[3]==='da-giang').length);
  for(let n=1;n<=Math.min(3,stage-1);n++){
    const total=[300,500,1000][n-1],g=[70,78,96][n-1];
    if(T.HSK3['hsk'+n][0]!==total||levels[n-1]!==g)fail('coverage',n,total,g);
    for(const r of grammar.filter(x=>+x[0]===n))if(!r[7]&&!r[8])fail('no-exercise-or-reason',n,r[1]);
  }
  if(stage===2)for(const [,z,py,,,from,to] of read('moves-2')){
    const l=T.LESSONS.find(l=>l.id===to),zh=z.replace(/\d+$/,'').replace(/^(聊天|面条)儿$/,'$1');
    if(zh==='只'&&py==='zhī'){
      if(!T.SENSES.只?.some(r=>r[0]===py&&r[5]===to&&r[4]===2))fail('zhi',to);
    }else if(!l?.words.some(w=>w.zh===zh))fail('destination',z,from,to);
  }
  if(stage>=2)manual.push('Đọc trọn bài mới, soát nghĩa, lý do miễn bài tập, nghe lại, kiểm nói, viết và người thẩm định.');
  if(stage>=3)manual.push('So danh sách gốc, nét và bài luyện của '+(stage===3?100:250)+' chữ viết tay, hai dạng viết.');
  if(stage===5){
    for(const [id,sizes,minutes,max] of [['hsk1',[20,20],35,200],['hsk2',[25,25,10],55,300],['hsk3',[30,30,10],78,300]]){
      const parts=T.mock.plan(id),{questions,run}=T.mock.start(id,Date.now(),22);
      if(parts.map(p=>p.count).join()!==sizes.join()||parts.reduce((s,p)=>s+p.minutes+(p.review||0),0)!==minutes||
        T.mock.grade(questions,run,parts).max!==max)fail('exam-format',id,sizes,minutes,max);
    }
    manual.push('So đề mẫu, ngưỡng đạt 120/180/180, nhãn điểm cũ, thi nói HSK 3 và xếp cấp.');
  }
  const writing=is4B?handwriting(words,fail,'4B'):stage===3?handwriting(words,fail,is4A):undefined;
  if(is4B){
    const fresh=T.LESSONS.filter(l=>/^hsk3-4[1-9]$/.test(l.id));
    if(fresh.length!==9||fresh.flatMap(l=>l.words).length!==98)fail('4B-lessons');
    if(!T.SENSES.会?.some(x=>x[0]==='huì'&&x[5]==='hsk3-48'&&x[3]===3))fail('4B-sense','会');
    // Ba mục cũ cũng dẫn thêm bài 4B. Chỉ đếm 33 mục còn thiếu tại c66fd27.
    const added=new Set([2, 3, 6, 7, 8, 9, 12, 19, 21, 22, 26, 29, 30, 31, 36, 37, 38, 42, 45, 46, 53, 56, 58, 63, 65, 66, 71, 83, 84, 90, 92, 95, 96]);
    const taught=grammar.filter(r=>r[0]==='3'&&added.has(+r[1])&&r[3]==='da-giang'&&/hsk3-4[1-9]\//.test(r[4]));
    if(new Set(taught.map(r=>r[1])).size!==33||T.HSK3.hsk3[1]!==1000)fail('4B-coverage',taught.length);
  }
  if(is4A){
    stage='4A';
    const fresh=T.LESSONS.filter(l=>/^hsk3-(3[1-9]|40)$/.test(l.id));
    if(fresh.length!==10||fresh.flatMap(l=>l.words).length!==119)fail('4A-lessons');
    if(!fresh.find(l=>l.id==='hsk3-38')?.words.some(w=>w.zh==='可'))fail('4A-ke');
    if(T.HSK3.hsk3[0]!==901||T.HSK3.hsk3[1]!==1000||levels[2]!==63||grammar.filter(r=>r[0]==='3').length!==96)fail('4A-coverage');
    for(const [zh,py,no] of [['地','dì',34],['得','dé',37],['得','děi',40],['站','zhàn',40]])
      if(!T.SENSES[zh]?.some(x=>x[0]===py&&x[5]==='hsk3-'+no&&x[3]===3))fail('4A-sense',zh,py);
    const taught=grammar.filter(r=>r[0]==='3'&&r[3]==='da-giang'&&/hsk3-(3[1-9]|40)\//.test(r[4]));
    if(taught.length!==39)fail('4A-grammar',taught.length);
    for(const row of taught)if(!row[7]&&!row[8])fail('no-exercise-or-reason',3,row[1]);
  }
  return {stage,writing,before:metrics(before),after:metrics(T),levels,issues,manual};
}
module.exports={stages,handwriting};
if(require.main===module){
  const r=stages(process.env.HSK_BASELINE,process.env.HSK_TARGET,process.env.HSK_PHASE||(process.env.HSK_STAGE==='4A'?'4A':Number(process.env.HSK_STAGE||1)));
  console.log(JSON.stringify(r));if(r.issues.length)process.exitCode=1;
}

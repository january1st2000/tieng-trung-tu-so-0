import {check,validId,prepare} from './bank.mjs';

const prefix='tt:hsk3:exam:v1:';
const key=id=>prefix+id;
const copy=x=>structuredClone(x);
const timestamp=t=>Number.isSafeInteger(t) && t>=0;
const clean=s=>s.normalize('NFC').trim();
const allowed=(q,a)=>a===null || (q.kind==='hanzi' || q.kind==='sentence'
  ? typeof a==='string' && a===clean(a) && a.length>0 && a.length<=500
  : Number.isInteger(a) && a>=0 && a<q.options.length);

function validate(r,id) {
  check(r?.schema===1 && validId(id) && r.id===id,'Lượt thi không hợp lệ');
  const plan=prepare(r.paper);
  const qs=r.paper.questions;
  check(timestamp(r.start) && timestamp(r.start+plan.format.minutes*60000) && timestamp(r.last) && r.last>=r.start &&
    (r.closed===null || (timestamp(r.closed) && r.closed>=r.start && r.closed<=r.last &&
      r.closed<=r.start+plan.format.minutes*60000)),'Sai mốc giờ');
  for (const k of ['answers','marks','flags']) check(Array.isArray(r[k]) && r[k].length===qs.length,'Thiếu dữ liệu '+k);
  qs.forEach((q,i)=>{
    check(allowed(q,r.answers[i]) && typeof r.flags[i]==='boolean','Dữ liệu trả lời hỏng');
    check(r.marks[i]===null || (r.closed!==null && q.kind==='sentence' && r.answers[i]!==null &&
      typeof r.marks[i]==='boolean'),'Điểm tay hỏng');
  });
  return plan;
}

function result(r,{slots,format}) {
  const skills={}, details=[];
  r.paper.questions.forEach((q,i)=>{
    const {skill,part}=slots[i], answer=r.answers[i];
    const bucket=skills[skill]??={count:0,right:0,blank:0,wrong:0,pending:0};
    bucket.count++;
    let status;
    if (answer===null) status='blank';
    else if (q.kind==='sentence') status=r.marks[i]===null?'pending':r.marks[i]?'right':'wrong';
    else status=(q.kind==='hanzi'?q.accepted.includes(answer):answer===q.key)?'right':'wrong';
    bucket[status]++;
    details.push({id:q.id,skill,part,kind:q.kind,status,answer,
      correct:q.kind==='sentence'?null:q.accepted??q.key,explanation:q.explanation,lesson:q.lesson});
  });
  let total=0, pending=0;
  for (const s of Object.values(skills)) {
    s.score=s.pending?null:Math.round(100*s.right/s.count);
    total+=s.score??0;
    pending+=s.pending;
  }
  return copy({skills,details,pending,estimated:true,max:format.max,pass:format.pass,
    total:pending?null:total,passed:pending?null:total>=format.pass});
}

export function startExam(paper,{storage,id,now=Date.now}) {
  check(validId(id) && storage.getItem(key(id))===null,'Mã lượt đã có hoặc không hợp lệ');
  const t=now(), blank=()=>Array(paper.questions.length).fill(null);
  const r={schema:1,id,paper:JSON.parse(JSON.stringify(paper)),start:t,last:t,closed:null,
    answers:blank(),marks:blank(),flags:blank().fill(false)};
  const plan=validate(r,id);
  const raw=JSON.stringify(r);
  storage.setItem(key(id),raw);
  return session(storage,now,r,raw,plan);
}

export function resumeExam(id,{storage,now=Date.now}) {
  check(validId(id),'Mã lượt không hợp lệ');
  const raw=storage.getItem(key(id));
  check(raw!==null,'Không tìm thấy lượt');
  const r=JSON.parse(raw);
  const exam=session(storage,now,r,raw,validate(r,id));
  exam.view();
  return exam;
}

// Mỗi thay đổi ghi một bản trọn vẹn. Không đổi dữ liệu trong bộ nhớ khi ghi thất bại.
function session(storage,now,r,raw,plan) {
  const {format,slots,schedule}=plan;
  const deadline=r.start+format.minutes*60000;
  let last=r.last;
  function current() {
    check(storage.getItem(key(r.id))===raw,'Lượt đã thay đổi ở tab khác. Hãy tải lại');
  }
  function save(changes) {
    current();
    const next={...r,...changes,last};
    const encoded=JSON.stringify(next);
    storage.setItem(key(r.id),encoded);
    r=next;
    raw=encoded;
  }
  function clock() {
    current();
    const t=now();
    check(timestamp(t),'Đồng hồ không hợp lệ');
    last=Math.max(last,t);
    if (r.closed===null && last>=deadline) save({closed:deadline});
    if (r.closed!==null) return {phase:'closed',remainingMs:0,clip:null};
    let end=r.start;
    for (const stage of format.stages) {
      end+=stage.minutes*60000;
      if (last>=end) continue;
      const elapsed=last-r.start;
      const clip=stage.skill==='listen'?schedule.find(c=>c.start<=elapsed && elapsed<c.end):null;
      return {phase:stage.skill,remainingMs:end-last,
        clip:clip?{...clip,offsetMs:elapsed-clip.start}:null};
    }
  }
  function update(field,index,value) {
    const {phase}=clock();
    check(Number.isInteger(index) && slots[index]?.skill===(phase==='transfer'?'listen':phase),'Câu ngoài phần đang thi');
    if (field==='answers') {
      if (typeof value==='string') value=clean(value)||null;
      check(allowed(r.paper.questions[index],value),'Đáp án không hợp lệ');
    } else check(typeof value==='boolean','Cờ không hợp lệ');
    save({[field]:r[field].with(index,value)});
  }
  function view() {
    const status=clock();
    const skill=status.phase==='transfer'?'listen':status.phase;
    const closed=skill==='closed';
    const items=[];
    r.paper.questions.forEach((q,index)=>{
      if (!closed && slots[index].skill!==skill) return;
      const {id,kind,prompt,options,image,word,pinyin,group}=q;
      items.push({index,id,kind,prompt,options,image,word,pinyin,group,part:slots[index].part,
        answer:r.answers[index],flag:r.flags[index]});
    });
    return copy({id:r.id,level:r.paper.level,paper:r.paper.id,version:r.paper.version,
      ...status,items,score:closed?result(r,plan):null});
  }
  return {
    view,clock,
    answer:(i,a)=>update('answers',i,a),
    flag:(i,v)=>update('flags',i,v),
    submit() {
      clock();
      if (r.closed===null) save({closed:last});
      return result(r,plan);
    },
    mark(index,correct) {
      check(clock().phase==='closed' && Number.isInteger(index) &&
        r.paper.questions[index]?.kind==='sentence' && r.answers[index]!==null &&
        typeof correct==='boolean','Chỉ chấm câu mở đã nộp và có câu trả lời');
      save({marks:r.marks.with(index,correct)});
      return result(r,plan);
    }
  };
}

export function history(storage,now=Date.now) {
  const entries=[], invalid=[];
  for (let i=0;i<storage.length;i++) {
    const k=storage.key(i);
    if (!k?.startsWith(prefix)) continue;
    const id=k.slice(prefix.length);
    try {
      const r=JSON.parse(storage.getItem(k));
      const plan=validate(r,id);
      const done=r.closed!==null || now()>=r.start+plan.format.minutes*60000;
      const score=done?result(r,plan):null;
      entries.push({id,level:r.paper.level,paper:r.paper.id,version:r.paper.version,start:r.start,
        done,total:score?.total??null,pending:score?.pending??null});
    } catch { invalid.push(id); }
  }
  return {entries:entries.sort((a,b)=>b.start-a.start),invalid};
}

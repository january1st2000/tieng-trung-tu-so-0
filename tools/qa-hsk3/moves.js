'use strict';
// Mốc d87b444 và phân bổ đề xuất a263b85. Không suy ra ngoại lệ từ bản đang kiểm.
const fs = require('node:fs'), path = require('node:path');
const readMoves = stage => fs.readFileSync(path.join(__dirname,'moves-'+stage+'.tsv'),'utf8').trimEnd()
  .split(/\r?\n/).slice(1).map(line=>{
    const [zh,py,vi,from,to] = line.split('\t');
    return {zh,py,vi,from,to};
  });
// Chặng 3 chốt theo thẻ gốc 50f9bb9. 花1, 花2 chung một thẻ 花. 站1 là 站.
const moves = readMoves(2), moves3 = readMoves(3);
const same = (a,b)=>a.zh===b.zh && a.py===b.py && a.vi===b.vi;
function checkCards(old,T,report,stage=false) {
  const byId = new Map([...T.INTRO,...T.LESSONS].map(l=>[l.id,l]));
  const done2 = old.LESSONS.some(l=>l.id==='bai-13');
  const planned = stage===3 ? [...(done2 ? [] : moves), ...moves3] : stage ? moves : [];
  const expected = new Map(planned.map(m=>[m.zh,m]));
  for (const l of [...old.INTRO,...old.LESSONS]) {
    if (!byId.has(l.id)) report('error','lesson-removed',l.id);
    for (const w of l.words || []) {
      const m = expected.get(w.zh);
      const target = m?.to || l.id;
      if (m) {
        if (m.from!==l.id || !same(m,w)) report('error','move-source',w.zh,l.id);
        expected.delete(w.zh);
      }
      const candidates = T.LESSONS.filter(b=>b.words.some(x=>x.zh===w.zh));
      const at = Array.from(candidates,b=>b.id);
      if (!at.length) report('error','card-removed',l.id,w.zh);
      else if (!at.includes(target)) report('error','card-moved',w.zh,target,at);
      else if (!byId.get(target).words.some(x=>same(x,w)))
        report('error','card-changed',target,w.zh,w.py,w.vi);
      if (candidates.flatMap(b=>b.words.filter(x=>x.zh===w.zh)).length>1)
        report('error','card-repeated',w.zh,at);
      if (JSON.stringify(old.INFO[w.zh].slice(0,2)) !== JSON.stringify(T.INFO[w.zh]?.slice(0,2)))
        report('error','legacy-info',w.zh);
    }
  }
  for (const m of expected.values()) report('error','move-source',m.zh,m.from);
}
// Chỉ chuyển thẻ trong bản sao ở bộ nhớ, mượn khung bài 12.
function simulate(T) {
  const base = T.LESSONS.find(l=>l.id==='bai-12');
  const fresh = [...new Set(moves.map(m=>m.to))].map(id=>({
    ...base,id,no:Number(id.slice(4)),words:[],review:[]
  }));
  if (fresh.some(b=>T.LESSONS.some(l=>l.id===b.id))) throw Error('Chỉ mô phỏng trước chặng 2');
  for (const m of moves) {
    const from = T.LESSONS.find(l=>l.id===m.from);
    const index = from?.words.findIndex(w=>same(w,m));
    if (!(index>=0)) throw Error('Sai thẻ gốc '+m.zh);
    fresh.find(l=>l.id===m.to).words.push(...from.words.splice(index,1));
  }
  T.LESSONS.splice(T.LESSONS.indexOf(base)+1,0,...fresh);
}
module.exports = {moves,moves3,checkCards,simulate};

// Kiểm cấu trúc bản đề xuất trước khi mô phỏng. Không dùng danh sách này để cho phép chuyển thẻ.
function checkPlan(old,plan,tsv,report,detail) {
  const fixed=require('./plan-legacy.json');
  const fail=(...args)=>report('error',...args);
  const words=tsv.trimEnd().split(/\r?\n/).slice(1).map(l=>l.split('\t'));
  const ids=fixed.moi.map(x=>x[0]);
  const expected=new Map();
  for(const [id,,list] of fixed.moi) for(const z of list.split(' '))
    expected.set(z,{kind:moves.some(m=>m.zh===z)?'chuyen':'them',id});
  for(const [id,list] of Object.entries(fixed.bu)) for(const z of list.split(' '))
    expected.set(z,{kind:'bu',id});
  const entries=plan?.moi;
  if(!Array.isArray(entries)||entries.length!==10||entries.some((r,i)=>!Array.isArray(r)||r[0]!==ids[i]||typeof r[1]!=='string'||!r[1].trim()))
    return fail('plan-lessons');
  const rows=[],seen=new Set();
  if(detail!=null) {
    const [head,...lines]=detail.replace(/\r/g,'').replace(/\n$/,'').split('\n');
    if(head!=='nhóm\tmục\tpinyin\tcấp\tnghĩa\ttừ bài\tsang bài'||entries.some(r=>r.length!==2)||plan.bu)
      fail('plan-schema');
    for(const [i,line] of lines.entries()) {
      const cols=line.split('\t'),[kind,word,py,lv,vi,from,to]=cols;
      if(cols.length!==7||cols.some(c=>c!==c.trim())||!word||!py||!to||!['chuyen','them','bu'].includes(kind)){
        fail('plan-row',i+2);continue;
      }
      const zh=word==='面条儿'?'面条':word;
      if(!words.some(([n,z,p])=>n===lv&&word===z&&py===p)||lv!==(kind==='bu'?'2':'1'))fail('plan-reading',i+2,word,py);
      const m=moves.find(m=>m.zh===zh);
      if(m ? (from!==m.from || vi!==m.vi || py.replaceAll(' ','').replace(/r$/,'')!==m.py) : !!from)
        fail('plan-source',i+2,word);
      if(zh==='只' && (py!=='zhī'||!vi.includes('đếm')||kind!=='them'||to!=='bai-15'))
        fail('plan-sense',i+2,zh);
      if(!vi && kind!=='chuyen') report('review','plan-gloss',i+2,word);
      rows.push({kind,to,zh});
    }
  } else {
    if(!plan.bu||typeof plan.bu!=='object'||Array.isArray(plan.bu)||entries.some(r=>r.length!==3))
      return fail('plan-detail-missing');
    const add=(to,list,fill)=>{
      if(typeof list!=='string'||!/^\S+( \S+)*$/u.test(list)) return fail('plan-list',to);
      for(const zh of list.split(' '))rows.push({kind:fill?'bu':moves.some(m=>m.zh===zh)?'chuyen':'them',to,zh});
    };
    for(const [id,,list] of entries)add(id,list,false);
    for(const [id,list] of Object.entries(plan.bu))add(id,list,true);
  }
  const all=old.LESSONS.flatMap(l=>l.words.map(w=>({...w,id:l.id})));
  for(const {kind,to,zh} of rows){
    if(seen.has(zh))fail('plan-duplicate',zh);
    seen.add(zh);
    const ref=expected.get(zh);
    if(!ref||ref.id!==to||ref.kind!==kind)fail('plan-target',zh,to,kind);
    const c=all.find(w=>w.zh===zh),m=moves.find(m=>m.zh===zh);
    if(m ? (!c||c.id!==m.from||!same(c,m)) : zh==='只' ? (c?.id!=='hsk3-27'||c.py!=='zhǐ'||c.vi!=='chỉ') : !!c)
      fail('plan-baseline',zh);
  }
  for(const z of expected.keys())if(!seen.has(z))fail('plan-missing',z);
  const group=k=>rows.filter(r=>r.kind===k), up=group('chuyen'),fill=group('bu'),extra=group('them');
  for(const l of old.LESSONS.filter(l=>l.level==='hsk2')) {
    const need=Math.max(0,10-l.words.length+moves.filter(m=>m.from===l.id).length);
    if(need!==fill.filter(m=>m.to===l.id).length)fail('plan-fill',l.id,need);
  }
  const counts={moves:up.length,sources:new Set(up.map(r=>moves.find(m=>m.zh===r.zh)?.from)).size,
    additions:extra.length,newCards:extra.filter(r=>!all.some(c=>c.zh===r.zh)).length,
    fill:fill.length,fillLessons:new Set(fill.map(r=>r.to)).size};
  if(Object.values(counts).join()!=='61,19,77,76,28,8')fail('plan-count',counts);
  return {...counts,format:detail==null?'json':'tsv'};
}
module.exports.checkPlan=checkPlan;

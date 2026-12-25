'use strict';
// Mốc d87b444 và phân bổ đề xuất a263b85. Không suy ra ngoại lệ từ bản đang kiểm.
const fs = require('node:fs'), path = require('node:path');
const moves = fs.readFileSync(path.join(__dirname,'moves-2.tsv'),'utf8').trimEnd()
  .split(/\r?\n/).slice(1).map(line=>{
    const [zh,py,vi,from,to] = line.split('\t');
    return {zh,py,vi,from,to};
  });
const same = (a,b)=>a.zh===b.zh && a.py===b.py && a.vi===b.vi;
function checkCards(old,T,report,stage2=false) {
  const byId = new Map([...T.INTRO,...T.LESSONS].map(l=>[l.id,l]));
  const expected = new Map((stage2 ? moves : []).map(m=>[m.zh,m]));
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
module.exports = {moves,checkCards,simulate};

// Kiểm cấu trúc bản đề xuất trước khi mô phỏng. Không dùng danh sách này để cho phép chuyển thẻ.
function checkPlan(old,plan,tsv,report) {
  const words=tsv.trimEnd().split(/\r?\n/).slice(1).map(x=>x.split('\t'));
  const existing=new Set(old.LESSONS.flatMap(l=>l.words.map(w=>w.zh)));
  const missing=words.filter(([lv,z])=>lv==='1')
    .map(([,z])=>z.replace(/\d+$/,'').replace(/^面条儿$/,'面条'))
    .filter(z=>!existing.has(z) || z==='只');
  const planned=plan.moi.flatMap(([to,,list])=>list.split(' ').map(zh=>({to,zh})));
  const additions=planned.filter(x=>!moves.some(m=>m.zh===x.zh));
  if (missing.length!==77 || additions.map(x=>x.zh).sort().join()!==missing.sort().join())
    report('error','plan-new',additions.length,missing.length);
  if (planned.length!==138 || new Set(planned.map(x=>x.zh)).size!==138 ||
      new Set(plan.moi.map(x=>x[0])).size!==10 || plan.moi.length!==10)
    report('error','plan-size',planned.length);
  for (const m of moves) if (!planned.some(x=>x.to===m.to && x.zh===m.zh))
    report('error','plan-target',m.zh,m.to);
  const fill=Object.values(plan.bu).flatMap(t=>t.split(' '));
  if (fill.length!==28 || new Set(fill).size!==28 || Object.keys(plan.bu).length!==8)
    report('error','plan-fill-count',fill.length);
  for (const z of fill) if (existing.has(z) || !words.some(([lv,w])=>lv==='2' && w===z))
    report('error','plan-fill-word',z);
  for (const l of old.LESSONS.filter(l=>l.level==='hsk2')) {
    const out=moves.filter(m=>m.from===l.id).length;
    const need=Math.max(0,10-l.words.length+out);
    if (need!==(plan.bu[l.id]?.split(' ').length || 0)) report('error','plan-fill',l.id,need);
  }
  for (const x of additions) if (existing.has(x.zh))
    report('review','plan-homograph',x.zh,x.to);
  return {moves:moves.length,additions:additions.length,fill:fill.length};
}
module.exports.checkPlan=checkPlan;

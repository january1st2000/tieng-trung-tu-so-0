import {formats, blueprint} from './formats.mjs';

export function check(condition, reason) {
  if (!condition) throw new Error(reason);
}
export const validId = x => typeof x==='string' && /^[a-z0-9][a-z0-9._-]{0,79}$/i.test(x);
const text = s => typeof s==='string' && !!s.trim();
const file = s => text(s) && /^[\w./-]+$/.test(s) && !s.startsWith('/') && !s.split('/').includes('..');
// Ảnh SVG có thể dùng một mảnh định danh cho từng hình trong cùng tệp.
const picture = s => file(s) || (text(s) && /^[^#]+\.svg#[a-z][a-z0-9-]*$/i.test(s) && file(s.split('#')[0]));
const ms = n => Number.isSafeInteger(n) && n>=0;
const normalize = s => s.normalize('NFC').toLowerCase().replace(/[\s\p{P}]/gu,'');
const shared = new Set(['dialog-picture','text-picture','match','gap','component']);

export function prepare(paper) {
  check(validId(paper?.id) && validId(paper.version),'Thiếu mã hoặc phiên bản đề');
  check(paper.level!=='oral3','Bài nói cần quy trình riêng');
  const slots=blueprint(paper.level), format=formats[paper.level];
  check(Array.isArray(paper.questions) && paper.questions.length===slots.length,'Sai số câu');
  const ids=new Set(), groups=new Map(), bodies=new Set(), schedule=[];
  let end=0;
  for (const [i,slot] of slots.entries()) {
    const q=paper.questions[i];
    const fail=msg=>'Câu '+(i+1)+' · '+msg;
    check(validId(q?.id) && !ids.has(q.id),fail('mã trùng hoặc thiếu'));
    ids.add(q.id);
    check(q.kind===slot.kind && text(q.prompt) && text(q.explanation),fail('sai dạng hoặc thiếu nội dung'));
    if (slot.skill==='listen') {
      const a=q.audio;
      check(file(a?.src) && ms(a.atMs) && ms(a.durationMs) && a.durationMs>0 && ms(a.gapMs),fail('thiếu âm thanh hoặc lịch'));
      check(a.atMs>=end,fail('lịch nghe chồng nhau'));
      const clips=a.clips??[{src:a.src,durationMs:a.durationMs}];
      check(Array.isArray(clips) && clips[0]?.src===a.src && clips.every(c=>file(c?.src) && ms(c.durationMs) && c.durationMs>0),
        fail('đoạn thu không hợp lệ'));
      const pause=a.pauseMs??0;
      check(ms(pause) && clips.reduce((n,c)=>n+c.durationMs,0)+pause*(clips.length-1)===a.durationMs,
        fail('thời lượng đoạn thu không khớp'));
      for (let turn=1; turn<=2; turn++) {
        let start=a.atMs+(turn-1)*(a.durationMs+a.gapMs);
        for (const clip of clips) {
          end=start+clip.durationMs;
          schedule.push({index:i,turn,src:clip.src,start,end});
          start=end+pause;
        }
      }
      check(end<=format.stages[0].minutes*60000,fail('vượt giờ nghe'));
    } else check(q.audio===undefined,fail('âm thanh ngoài phần nghe'));
    const signature=JSON.stringify([q.kind,normalize(q.prompt),q.audio?.clips?.map(c=>c.src)??q.audio?.src,q.image,q.word,q.pinyin]);
    check(!bodies.has(signature),fail('trùng nội dung'));
    bodies.add(signature);
    if (q.kind==='sentence' || q.kind==='hanzi') {
      check(q.key===undefined && q.options===undefined,fail('câu viết có lựa chọn thừa'));
    }
    if (q.kind!=='hanzi') check(q.accepted===undefined,fail('sai loại đáp án'));
    if (q.kind==='sentence') {
      check(picture(q.image) && text(q.word),fail('thiếu tranh hoặc từ'));
    } else if (q.kind==='hanzi') {
      check(text(q.pinyin) && Array.isArray(q.accepted) && q.accepted.length &&
        q.accepted.every(c=>text(c) && /^\p{Script=Han}$/u.test(c)),fail('thiếu pinyin hoặc chữ'));
    } else {
      const opts=q.options;
      check(Array.isArray(opts) && opts.length>=2 && opts.every(x=>text(x) && normalize(x)) &&
        new Set(opts.map(normalize)).size===opts.length && Number.isInteger(q.key) && q.key>=0 && q.key<opts.length,
        fail('lựa chọn hoặc đáp án không hợp lệ'));
      if (q.kind.endsWith('picture')) check(opts.every(picture),fail('đường dẫn tranh'));
      if (q.kind==='component') check(picture(q.image),fail('thiếu hình chữ khuyết'));
      if (shared.has(q.kind)) {
        const batch=[slot.skill,slot.part,Math.floor((slot.within-1)/5)].join('/');
        const group=groups.get(batch);
        if (!group) {
          check(validId(q.group) && !Array.from(groups.values()).some(g=>g.id===q.group),fail('mã nhóm'));
          groups.set(batch,{id:q.group,options:JSON.stringify(opts),used:new Set()});
        }
        const g=groups.get(batch);
        check(g.id===q.group && g.options===JSON.stringify(opts) && !g.used.has(q.key),fail('nhóm ghép không nhất quán'));
        g.used.add(q.key);
      }
    }
  }
  return {format,slots,schedule};
}

export function selectPaper(bank,level,id,version) {
  const matches=bank.filter(p=>p.level===level && p.id===id && p.version===version);
  check(matches.length===1,'Thiếu hoặc trùng phiên bản đề');
  prepare(matches[0]);
  return structuredClone(matches[0]);
}

import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {prepare} from './bank.mjs';
import {startExam,resumeExam} from './engine.mjs';
import {practicePapers} from './papers/a1/index.mjs';
import {clips} from './papers/a1/clips.mjs';
import {listen} from './papers/a1/listen.mjs';

const file=path=>readFileSync(new URL('../../'+path,import.meta.url));
const papers=practicePapers();
const keySheets=[
  'BBCABACABCBCDAEACBBADBECABCAEDEADCBACCBA',
  'CAABBBACDEDABECCBAABCACBBECBDAEABCDDEACBEBDACAACCBBCAED',
  'ECDABAEBCDBBACBBAACACCBCAABCCAEBCDABEACDADCEBEBDACBBCABCBACA'
];
const writing=[[],[...'地字日打作'],[...'伞借信秋法']];
const totals=[[20,20,0],[25,25,10],[30,30,10]];
for(const [n,paper] of papers.entries()) {
  const {level,questions}=paper;
  test(level+' · cấu trúc, khóa đề và tệp thu',()=>{
    const {slots,schedule}=prepare(paper);
    assert.deepEqual(['listen','read','write'].map(skill=>slots.filter(x=>x.skill===skill).length),totals[n]);
    assert.equal(questions.filter(q=>q.options).map(q=>'ABCDE'[q.key]).join(''),keySheets[n]);
    assert.deepEqual(questions.flatMap(q=>q.accepted??[]),writing[n]);
    for (const [index,[line]] of listen[level].entries()) {
      const q=questions[index],pieces=line.split('/').map(t=>clips[t]);
      if(q.kind.startsWith('dialog-')) {
        assert.ok(pieces.length>=2);
        for(let j=1;j<pieces.length;j++) assert.notEqual(pieces[j].voice,pieces[j-1].voice);
      }
      if (q.kind==='talk-question') assert.ok(pieces.length>=3);
      for (const turn of [1,2]) {
        const scheduled=schedule.filter(s=>s.index===index && s.turn===turn);
        assert.deepEqual(scheduled.map(s=>s.src),pieces.map(x=>'audio/cau/'+x.key+'.mp3'));
      }
    }
    for (const [i,s] of schedule.entries()) {
      assert.ok(s.end>s.start && (i===0 || schedule[i-1].end<=s.start));
    }
  });
  test(level+' · làm cả đề, khôi phục và chấm',()=>{
    let t=0;
    const records=new Map();
    const storage={getItem:k=>records.get(k)??null,setItem:(k,v)=>records.set(k,v)};
    const config={storage,id:'test-'+level,now:()=>t};
    let exam=startExam(paper,config);
    const {format}=prepare(paper);
    let j=0;
    for (const stage of format.stages) {
      assert.equal(exam.clock().phase,stage.skill);
      if (stage.skill!=='transfer') {
        for (const item of exam.view().items) {
          assert.equal(item.index,j++);
          assert.ok(!('key' in item || 'explanation' in item || 'accepted' in item));
          const q=questions[item.index];
          exam.answer(item.index,q.key??q.accepted?.[0]??q.word+'。');
        }
      }
      t+=stage.minutes*60000;
      exam=resumeExam(config.id,config);
    }
    assert.equal(j,questions.length);
    let score=exam.view().score;
    if (level==='hsk3') {
      assert.equal(score.pending,5);
      assert.equal(score.total,null);
      for(let i=65;i<70;i++) score=exam.mark(i,true);
    }
    assert.equal(score.total,format.max);
  });
}
test('Đúng 3 đề, 170 câu, 147 bản thu đã ghim và đủ 58 hình',()=>{
  assert.equal(papers.length,3);
  const all=papers.flatMap(p=>p.questions);
  assert.equal(new Set(all.map(q=>q.id)).size,170);
  const images=new Set();
  const hashes=new Map(Object.values(clips).map(x=>['audio/cau/'+x.key+'.mp3',x.sha256]));
  for(const q of all) {
    if(q.image)images.add(q.image);
    if(q.kind.endsWith('picture'))q.options.forEach(x=>images.add(x));
    for(const c of q.audio?.clips??[]) assert.equal(createHash('sha256').update(file(c.src)).digest('hex'),hashes.get(c.src));
  }
  assert.equal(hashes.size,147);
  assert.equal(images.size,58);
  for (const src of images) {
    const [svg,id]=src.split('#');
    assert.ok(file(svg).toString().includes('<g id="'+id+'"'),src);
  }
});
test('Chặn tệp thu thiếu, thời lượng sai và nguồn ảnh ngoài dự án',()=>{
  for (const mutate of [
    p=>p.questions[10].audio.clips.pop(),
    p=>p.questions[10].audio.clips[1].src='../bad.mp3',
    p=>p.questions[1].options[0]='https://example.com/test.svg#tv',
    p=>p.questions[10].audio.pauseMs++
  ]) {
    const p=structuredClone(papers[0]);
    mutate(p);
    assert.throws(()=>prepare(p));
  }
});

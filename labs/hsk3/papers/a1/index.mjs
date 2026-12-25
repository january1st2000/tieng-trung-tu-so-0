import {formats,blueprint} from '../../formats.mjs';
import {prepare} from '../../bank.mjs';
import {listen} from './listen.mjs';
import {read} from './read.mjs';
import {groups} from './groups.mjs';
import {components,hanzi,sentences} from './write.mjs';
import {clips} from './clips.mjs';

const image=id=>'labs/hsk3/papers/a1/art.svg#'+id;
const audio=line=>{
  const pieces=line.split('/').map(t=>{
    const {key,durationMs}=clips[t];
    return {src:'audio/cau/'+key+'.mp3',durationMs};
  });
  const pauseMs=400;
  const durationMs=pieces.reduce((n,p)=>n+p.durationMs,0)+(pieces.length-1)*pauseMs;
  return {src:pieces[0].src,durationMs,clips:pieces,pauseMs,gapMs:2200};
};

function create(level) {
  const slots=blueprint(level);
  const paper={id:'practice-a',version:'1',level,questions:[]};
  const listening=listen[level];
  const sounds=listening.map(([line])=>audio(line));
  // Trừ thời gian phát thực tế và nghỉ giữa hai lượt trước khi chia giờ làm bài.
  const available=formats[level].stages[0].minutes*60000-8000;
  const slack=available-sounds.reduce((n,a)=>n+2*a.durationMs+a.gapMs,0);
  const after=Math.floor(slack/sounds.length);
  if (after<4000) throw Error('Không đủ giờ trả lời');
  let atMs=8000;
  for (const a of sounds) {
    a.atMs=atMs;
    atMs+=2*a.durationMs+a.gapMs+after;
  }
  for (const [i,{skill,kind,within}] of slots.entries()) {
    const q={id:level+'-a-'+(i+1),kind};
    let options,correct;
    if (skill==='listen') {
      const [line,prompt,choices,key,why]=listening[i];
      Object.assign(q,{prompt,audio:sounds[i],explanation:line.replaceAll('/','  ')+'\n'+why});
      options=choices;
      correct=key;
    } else if (skill==='read') {
      [q.prompt,correct,q.explanation,options]=read[level][i-listening.length];
    } else if (kind==='component') {
      const [img,py,key,prompt,why]=components[within-1];
      Object.assign(q,{prompt,pinyin:py,image:image(img),explanation:why});
      correct=key;
    } else if (kind==='hanzi') {
      const [prompt,pinyin,key,explanation]=hanzi[level][within-1];
      Object.assign(q,{prompt,pinyin,accepted:[key],explanation});
    } else {
      const [img,word,sample,note]=sentences[within-1];
      Object.assign(q,{image:image(img),word,prompt:'Dùng từ “'+word+'” đặt một câu theo tranh.',
        explanation:'Ví dụ “'+sample+'” '+note+' Chấp nhận cách diễn đạt phù hợp khác.'});
    }
    if (correct!==undefined) {
      if (options==null) {
        const first=i+1-(within-1)%5;
        q.group=level+'-g'+first;
        options=groups[level][first];
      }
      q.options=options.split(' ');
      q.key=q.options.indexOf(correct);
      if (kind.endsWith('picture')) q.options=q.options.map(image);
    }
    paper.questions.push(q);
  }
  prepare(paper);
  return paper;
}

// Mỗi lần gọi trả đề độc lập. Dữ liệu lời giải chỉ dùng khi đã nộp.
export function practicePapers() {
  return ['hsk1','hsk2','hsk3'].map(create);
}

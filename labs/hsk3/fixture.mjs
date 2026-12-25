// Chỉ dùng trong kiểm thử. Không đưa vào ngân hàng đề học.
import {blueprint} from './formats.mjs';
export function fixture(level='hsk1',id='A',version='1') {
  return {level,id,version,questions:blueprint(level).map(({skill,kind,within},i)=>{
    const q={id:'q'+i,kind,prompt:'Thử '+i,explanation:'Giải thích '+i};
    if (skill==='listen') q.audio={src:'clip/'+i+'.mp3',atMs:i*12000,durationMs:3000,gapMs:2000};
    if (kind==='hanzi') return {...q,pinyin:'hǎo',accepted:['好']};
    if (kind==='sentence') return {...q,image:'a.png',word:'好'};
    if (kind==='component') q.image='test.png';
    const group=kind+Math.floor((within-1)/5);
    const options=Array.from({length:5},(_,n)=>kind.endsWith('picture')?n+'.png':'Chọn '+n);
    return {...q,group,options,key:(within-1)%5};
  })};
}

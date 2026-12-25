'use strict';
// Đối chiếu độc lập bảng nguồn với báo cáo và bài học, không gọi build-grammar.js.
module.exports = function source(T,tsv,md,sentences,report) {
  const labels = {'da-giang':'Đã giảng','giang-muon':'Giảng muộn','chua-du':'Giảng chưa đủ',
    'moi-gap':'Mới gặp','chua-co':'Chưa có'};
  const lessons = new Map(T.LESSONS.map(l=>[l.id,l]));
  const flat = t=>t.replace(/\s/g,'');
  const samples = new Map(T.LESSONS.map(l=>[l.id,new Set(sentences(l).map(e=>flat(e[0])))]));
  const table = new Map();
  let level=0;
  for (const line of md.split(/\r?\n/)) {
    if (/^## HSK [123]\s*$/.test(line)) level=+line.trim().at(-1);
    if (!level || !/^\|\s*\d+\s*\|/.test(line)) continue;
    const [,n,topic,state,refs,sample]=line.split('|').map(x=>x.trim());
    table.set(level+'#'+n,{topic,state,refs,sample});
  }
  let rows=0, refs=0, examples=0;
  for (const line of tsv.trimEnd().split(/\r?\n/).slice(1)) {
    const [lv,num,topic,st,where='',sample='']=line.split('\t');
    const id=lv+'#'+num, row=table.get(id);
    rows++;
    if (!row || row.topic!==topic || labels[st]!==row.state || row.sample!==sample)
      report('error','grammar-source',id);
    table.delete(id);
    const tokens=where.split(' ').filter(Boolean);
    if (!!tokens.length!==['da-giang','giang-muon','chua-du'].includes(st))
      report('error','grammar-teaching',id,st);
    for (const token of tokens) {
      const [,kind,key,part]=/^(np|pb|the):([^/]+)\/(.+)$/.exec(token) || [];
      const l=lessons.get(key);
      const found = kind==='the' ? l?.words.find(w=>w.zh===part)
        : (kind==='np' ? l?.grammar : l?.compare)?.[Number(part)-1];
      if (!found || !row?.refs.includes(key+':')) report('error','grammar-link',id,token);
      refs++;
    }
    if (sample) {
      const [key,text]=sample.split(': ');
      if (!text || !samples.get(key)?.has(flat(text))) report('error','grammar-sample',id,sample);
      examples++;
    }
    if (!!sample===(st==='chua-co')) report('error','grammar-status',id,st);
  }
  if (rows!==244 || table.size) report('error','grammar-unmatched',rows,[...table.keys()]);
  return {rows,refs,examples};
};

'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {execFileSync, spawnSync} = require('node:child_process');
const root = path.resolve(__dirname, '../..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const clean = s => s.normalize('NFC').toLowerCase().replace(/[\s\p{P}]/gu, '');

function load(dir = root) {
  const ctx = vm.createContext({});
  for (const name of [...require(path.join(dir, 'tools/content-files.js')), 'word-info', 'core', 'store', 'learn', 'plan', 'mock', 'audio']) {
    const filename = path.join(dir, 'js', name + '.js');
    vm.runInContext(fs.readFileSync(filename, 'utf8'), ctx, {filename});
  }
  return ctx.TT;
}
function sentences(l) {
  return [
    ...[...l.words, ...l.review || []].map(w => w.ex),
    ...[...l.dialog.lines, ...l.skills.hear].map(d => d.slice(1)), ...l.skills.read,
    ...(l.compare || []).flatMap(c => c.rows.map(r => r.ex)),
    ...l.grammar.flatMap(g => [...g.ex, ...[g.fix, g.bt].map(e => [e.zh, e.py, e.vi])])
  ];
}
function choices(options) {
  const labels = options.map(clean);
  return labels.length >= 2 && labels.every(Boolean) && new Set(labels).size === labels.length;
}
function audit(T, report) {
  const rows = read('tools/hsk3/words.tsv').trim().split(/\r?\n/).slice(1).map(line => {
    const [level, word, py] = line.split('\t');
    const zh = word.replace(/\d+$/, '');
    return {level: +level, word, py, zh, card: ({面条儿:'面条', 聊天儿:'聊天'})[zh] || zh};
  });
  const levels = [1,2,3];
  const lengths = levels.map(n => rows.filter(r => r.level === n).length);
  if (lengths.join() !== '300,200,500' || new Set(rows.map(r => r.word+' '+r.py)).size !== 1000)
    report('error','syllabus',lengths);
  const cards = new Map(), reviews = new Map(), examples = new Map();
  const seen = new Set(T.EXTRA.map(a => a[0]));
  for (const l of T.LESSONS) {
    for (const w of l.words) {
      if (cards.has(w.zh)) report('error','duplicate-card',l.id,w.zh);
      cards.set(w.zh, {...w, id:l.id, at:+l.level[3]});
      seen.add(w.zh);
    }
    for (const w of l.review || []) if (w.py || w.vi) {
      const list = reviews.get(w.zh) || [];
      list.push({...w, id:l.id});
      reviews.set(w.zh, list);
    }
    const early = new Set();
    for (const [zh, py, vi] of sentences(l)) {
      const sounds = py.split(' ');
      zh.split(' ').map(T.bare).forEach((word,i) => {
        if (!seen.has(word)) early.add(word);
        const list = examples.get(word) || [];
        list.push({id:l.id, py:sounds[i], zh, vi});
        examples.set(word,list);
      });
    }
    for (const w of early) report('review','before-lesson',l.id,w);
    const prompts = new Set();
    for (const [qs, lines] of [[l.skills.hq,l.skills.hear], [l.skills.rq,l.skills.read]]) {
      for (const [q, at, ...opts] of qs) {
        if (!lines[at] || !choices(opts)) report('error','choices',l.id,q,opts);
        if (prompts.has(clean(q))) report('review','duplicate-question',l.id,q);
        prompts.add(clean(q));
        if (opts.filter(x => clean(lines[at]?.at(-1) || '').includes(clean(x))).length > 1)
          report('review','multiple-in-evidence',l.id,q,opts);
      }
    }
    for (const g of l.grammar) if (!choices([g.bt.zh,...g.bt.no])) report('error','choices',l.id,g.title);
  }
  const probes = {
    '点1':/giờ/, '点2':/gọi món|gọi đồ|chọn món/, '会1':/biết|sẽ/, '会2':/họp|hội nghị/,
    '过去1':/đi qua|đi sang/, '过去2':/quá khứ|trước đây|[Tt]rước kia|Trước đây/,
    '站1':/trạm|\bga\b/, '站2':/đứng/, '花1':/tiêu|tốn|dành/, '花2':/\bhoa\b/
  };
  const evidence = [];
  for (const r of rows) {
    const c = cards.get(r.card);
    const sounds = r.py.split('/').map(p => r.card === r.zh ? clean(p) : clean(p).replace(/r$/, ''));
    const matches = x => x.py && sounds.includes(clean(x.py));
    const sense = probes[r.word];
    const ok = x => matches(x) && (!sense || sense.test(x.vi));
    const alt = (reviews.get(r.card) || []).filter(ok);
    const ex = (examples.get(r.card) || []).filter(ok);
    const key = [r.word,r.py];
    if (c && ok(c)) {
      evidence.push({...r, id:c.id, at:c.at});
      if (sense && !ex.length) report('review','meaning-without-example',...key,c.id);
    } else if (c && matches(c) && sense) report('review','sense-unconfirmed',...key,c.id);
    else if (c && rows.filter(x => x.zh === r.zh).length === 1) report('review','tone',...key,c.py,c.id);
    if (!alt.length && c && !matches(c) && rows.some(x=>x !== r && x.zh === r.zh))
      report('review','other-reading',...key,c.py,c.id);
    if (alt.length) report('review','secondary',...key,alt.map(a=>a.id),ex[0]?.zh);
  }
  for (const [word,c] of cards) {
    const all = rows.filter(r => r.card === word);
    const found = evidence.filter(r => r.card === word);
    const level = found.length ? Math.min(...found.map(r => r.level)) : null;
    if (level && level > c.at)
      report('review','above-level',c.id,word,level);
    if (level && level < c.at) report('review','late-card',c.id,word,level);
    if (!all.length) report('review','outside-list',c.id,word);
    if ((T.INFO[word]?.[2] || null) !== level) report('review','info-level',word,T.INFO[word]?.[2],level);
  }
  const coverage = levels.map(n => {
    const hits = evidence.filter(r => r.level <= n && r.at <= n);
    const published = T.HSK3['hsk'+n];
    if (published[0] !== hits.length) report('review','coverage',n,published[0],hits.length);
    return {level:n, exact:hits.length, cards:new Set(hits.map(r=>r.card)).size, published};
  });
  return {lessons:T.INTRO.length+T.LESSONS.length,cards:cards.size,coverage,
    grammar:grammar(T, read('docs/hsk-3-0/DOI_CHIEU_NGU_PHAP.md'),report)};
}
function grammar(T, md, report) {
  const stats = [{},{},{}];
  const byId = new Map(T.LESSONS.map(l => [l.id,l]));
  let n = 0, next = 1;
  for (const line of md.split(/\r?\n/)) {
    if (/^## HSK [123]\s*$/.test(line)) { n = +line.trim().at(-1); next = 1; }
    if (!n || !/^\|\s*\d+\s*\|/.test(line)) continue;
    const [,num,topic,state,refs] = line.split('|').map(x=>x.trim());
    const id = n+'#'+num;
    if (+num !== next++ || !['Có giảng','Giảng muộn','Mới có một phần','Chưa có'].includes(state))
      report('error','grammar-row',id,state);
    const s = stats[n-1];
    s[state] = (s[state] || 0)+1;
    const lessons = (refs.match(/(?:bai|hsk[23])-\d+/g) || []).map(k=>byId.get(k));
    if (lessons.some(l=>!l)) report('error','grammar-ref',id,refs);
    if (state === 'Có giảng' || state === 'Giảng muộn') {
      const first = Math.min(...lessons.filter(Boolean).map(l=>+l.level[3]));
      if (!isFinite(first) || (first > n) !== (state === 'Giảng muộn')) report('review','grammar-order',id,refs);
      const probe = {'2#12': /(?:一|两|几|这|那)包|包[^\n]{0,15}lượng từ/u, '2#24': /给(?:(?:他|她|我|你|人|妈妈|爸爸|朋友|老师|谁|某人)们?(?:打|写|买|做|发|送|看|讲|介绍)|\+người\+độngtừ)/u}[id];
      if (probe && !lessons.some(l => l && probe.test(JSON.stringify([l.grammar,sentences(l)]).replace(/\s/g,''))))
        report('review','grammar-evidence',id,topic,refs);
    }
  }
  stats.forEach((s,i) => {
    if (Object.values(s).reduce((a,b)=>a+b,0) !== [70,78,96][i]) report('error','grammar-count',i+1,s);
  });
  return stats;
}
function compare(old,T,report, seeds=100) {
  for (const l of [...old.INTRO,...old.LESSONS]) {
    const current = [...T.INTRO,...T.LESSONS].find(x=>x.id===l.id);
    if (!current) report('error','lesson-removed',l.id);
    for (const w of l.words || []) {
      if (!current?.words.some(x=>x.zh===w.zh)) report('error','card-moved-or-removed',l.id,w.zh);
      if (JSON.stringify(old.INFO[w.zh].slice(0,2)) !== JSON.stringify(T.INFO[w.zh]?.slice(0,2)))
        report('error','legacy-info',w.zh);
    }
  }
  return ['hsk1','hsk2','hsk3'].map(level => {
    const failed = [];
    for (let seed=1; seed<=seeds; seed++) {
      const {run, questions} = old.mock.start(level,1700000000000,seed);
      run.history.push({day:'2026-01-01',score:100});
      run.ans[0]=0;
      const saved = JSON.stringify(run);
      try {
        const result = T.mock.restore(level,JSON.parse(saved));
        if (!result || JSON.stringify(result.run)!==saved || JSON.stringify(result.questions)!==JSON.stringify(questions)) failed.push(seed);
      } catch { failed.push(seed); }
    }
    if (failed.length) report('error','legacy-mock',level,failed.length,failed[0]);
    return {level,seeds,failed:failed.length};
  });
}
function audio(T, report, quality) {
  const list = JSON.parse(execFileSync(process.execPath,['tools/audio-list.js'],{cwd:root,maxBuffer:16000000}));
  const files = new Set([...list.words.map(([w])=>'tu/'+T.wordKey(w)), ...list.syls.map(x=>'am/'+x),
    ...Object.keys(list.sent).map(k=>'cau/'+k)].map(k=>k+'.mp3'));
  for (const f of files) if (!fs.statSync(path.join(root,'audio',f),{throwIfNoEntry:false})?.size) report('error','audio-missing',f);
  if (quality) {
    const rows = JSON.parse(fs.readFileSync(quality,'utf8'));
    const decoded = new Set(rows.map(r=>r.file));
    for (const f of files) if (!decoded.has(f)) report('error','audio-unchecked',f);
    for (const r of rows) {
      if (r.hong || !(r.giay>0)) report('error','decode',r.file,r.hong);
      else if (r.dinh > -.1 || r.lang > 1.2 || r.ria > -25 || r.dau > .3 || r.cuoi > .5) report('review','signal',r.file);
    }
  }
  return {required:files.size,quality:quality ? 'ffmpeg' : 'chưa kiểm tra'};
}
if (require.main === module) {
  const {values: opts} = require('node:util').parseArgs({options:{
    baseline:{type:'string'}, quality:{type:'string'}, json:{type:'boolean'}, strict:{type:'boolean'}
  }});
  const issues = [], report = (severity,code,...data)=>issues.push({severity,code,data});
  const T = load(), stats = audit(T,report);
  stats.audio = audio(T,report,opts.quality);
  const py = spawnSync(process.execPath,['--test','--test-name-pattern=pinyin','tests/content.test.js'],{cwd:root,encoding:'utf8'});
  if (py.status !== 0 || !py.stdout.includes('pinyin khớp')) report('error','pinyin',py.stderr || py.stdout || String(py.error));
  if (opts.baseline) stats.mock = compare(load(path.resolve(opts.baseline)),T,report);
  else stats.mock = 'chưa kiểm tra';
  const counts = {};
  for (const issue of issues) counts[issue.code]=(counts[issue.code]||0)+1;
  if (opts.json) console.log(JSON.stringify({stats,counts,issues},null,2));
  else {
    console.log('# Kiểm định HSK 3.0\n\n    '+JSON.stringify(stats));
    for (const [code,total] of Object.entries(counts)) {
      console.log('\n## '+code+' ('+total+')\n');
      for (const x of issues.filter(i=>i.code===code)) console.log('- '+x.severity+' '+JSON.stringify(x.data));
    }
  }
  process.exitCode = issues.some(i=>opts.strict || i.severity==='error') ? 1 : 0;
}
module.exports = {load,audit,choices,compare,grammar};

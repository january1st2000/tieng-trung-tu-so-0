'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const {world,ROOT} = require('../../tests/lib/world');
const match = require('../hsk3/match');
const {audit} = require('../build-grammar');
const plan = require('./plan');
const folder = path.join(ROOT,'docs/hsk-3-0/stage-3-planning');
const serialize = rows => rows.map(row => row.map(x => x || '–').join('\t')).join('\n')+'\n';
const cards = T => new Map(T.LESSONS.flatMap(l => l.words.map(w => [w.zh, {l,w}])));
const ids = T => Array.from(T.path(),l => l.id);
const same = (a,b) => assert.deepEqual(structuredClone(a),structuredClone(b));

function project({units,fill}=plan) {
  const old = world(), original = cards(old);
  const all = match(old.LESSONS).map((r,i)=>({...r,n:i+1}));
  const rows = all.filter(r=>r.level<=2);
  const work = rows.filter(r=>!r.at || r.at>2);
  assert.equal(rows.length,500);
  assert.equal(work.length,83);
  assert.equal(rows.filter(r=>r.level===1 && r.at===1).length,300);
  const moves = work.filter(r=>r.card);
  assert.equal(moves.length,31);
  const newWords = work.filter(r=>!r.card && !original.has(r.zh));
  const explain = work.filter(r=>!r.card && original.has(r.zh));
  same(explain.map(r=>r.word+' '+r.py), ['点2 diǎn','过 guò','过去1 guòqù']);
  const target = new Map();
  const fills = Object.entries(fill).map(([id,word])=>{
    const r = all.find(x=>x.level===3 && x.word===word);
    assert.ok(r && !r.at && !original.has(r.zh), 'Từ bù không hợp lệ '+word);
    assert.equal(old.LESSONS.find(l=>l.id===id)?.level,'hsk3');
    target.set(r.n,id);
    return r;
  });
  const moved = new Map();
  const sources = new Map();
  for (const r of moves) {
    if (!sources.has(r.lesson)) sources.set(r.lesson,new Set());
    sources.get(r.lesson).add(r.zh);
  }
  assert.equal(sources.size,21);
  const gaps = old.LESSONS.filter(l=>sources.has(l.id) && l.words.length-sources.get(l.id).size<6);
  same(gaps.map(l=>l.id).sort(),Object.keys(fill).sort());
  const T = world(t=>{
    const lesson = id => t.LESSONS.find(l=>l.id===id);
    // Thẻ giả chỉ phục vụ bố cục và thử đọc dữ liệu. Không tạo bài để xuất bản.
    function stub(l,r) {
      assert.ok(!t.INFO[r.zh], 'Đã có mã '+r.zh);
      t.INFO[r.zh] = [0,'mô phỏng',r.level];
      l.words.push({zh:r.zh,py:r.py,vi:'QA '+r.word,ex:[r.zh,r.py,'QA '+r.n]});
    }
    const base = lesson('hsk2-17');
    units.forEach(([no,title,list],i)=>{
      assert.equal(no,18+i);
      const l = {...base,no,title,id:'hsk2-'+no,words:[],review:[]};
      t.LESSONS.splice(t.LESSONS.indexOf(base)+1+i,0,l);
      for (const word of list.split(' ')) {
        const r = work.find(x=>x.word===word);
        assert.ok(r && !target.has(r.n),'Sai hoặc trùng mục '+word);
        target.set(r.n,l.id);
        if (explain.includes(r)) continue;
        if (!r.card) { stub(l,r); continue; }
        const zh = r.card.zh;
        if (moved.has(zh)) {
          assert.equal(zh,'花');
          assert.equal(moved.get(zh),l.id);
          continue;
        }
        const from = lesson(r.lesson), index = from.words.findIndex(w=>w.zh===zh);
        assert.ok(index>=0, zh);
        const [w] = from.words.splice(index,1);
        l.words.push(w);
        (from.review ||= []).push({zh,role:'on',ex:w.ex});
        moved.set(zh,l.id);
      }
    });
    for (const r of fills) stub(lesson(target.get(r.n)),r);
  });
  const after = cards(T), oldIds = ids(old);
  assert.equal(oldIds.length,73);
  assert.equal(new Set(ids(T)).size,80);
  same(ids(T).filter(id=>oldIds.includes(id)),oldIds);
  assert.equal(original.size,827);
  assert.equal(after.size,T.LESSONS.flatMap(l=>l.words).length,'Trùng mã thẻ');
  assert.equal(after.size,878);
  assert.equal(moved.size,30);
  assert.equal(newWords.length,49);
  assert.equal(fills.length,2);
  for (const [zh,{l,w}] of original) {
    same(after.get(zh)?.w,w);
    same(T.INFO[zh],old.INFO[zh]);
    assert.equal(T.lessonOf(zh).id,moved.get(zh)||l.id,zh);
    if (moved.has(zh)) same(T.LESSONS.find(x=>x.id===l.id).review.find(x=>x.zh===zh)?.ex,w.ex);
  }
  for (const l of T.LESSONS) {
    const [min,max] = {hsk1:[10,16],hsk2:[10,15],hsk3:[6,13]}[l.level];
    const n = l.words.length;
    assert.ok(n>=min && n<=max && n+(l.review?.length||0)>=10,'Số thẻ '+l.id+' '+n);
  }
  // Theo dõi từng nghĩa riêng. Vị trí trong kế hoạch không phải bằng chứng đã giảng.
  const coverage = [['STT','trang in','cấp','mục','âm','trước','bài dẫn','xử lý','đích','chữ','nghĩa cần soạn','thẻ trước']];
  for (const r of [...rows,...fills]) {
    const zh = r.card?.zh || r.zh;
    const action = r.level===3?'bù':moves.includes(r)?'chuyển':explain.includes(r)?'giảng':newWords.includes(r)?'thêm':'giữ';
    const dest = target.get(r.n)||r.lesson;
    if (work.includes(r)) assert.ok(target.has(r.n),r.word);
    const l = T.LESSONS.find(l=>l.id===dest);
    assert.ok(l && +l.level[3]<=r.level,r.word);
    if (action!=='giảng' && r.st!=='ke') {
      assert.equal(after.get(zh)?.l.id,dest);
      assert.ok(match.reads(r.zh,r.py,after.get(zh).w.py),r.word);
    }
    const focus = action==='giữ' ? null : plan.focus[r.word];
    if (action!=='giữ') assert.ok(focus,r.word);
    coverage.push([r.n,77+Math.floor((r.n-1)/40),r.level,r.word,r.py,r.st,r.lesson,action,dest,zh,focus,original.get(zh)?.l.id]);
  }
  return {old,T,moved,coverage,explain};
}

function grammar() {
  const {rows,bad} = audit(world().LESSONS);
  same(bad,[]);
  const owners = plan.topics.flatMap(([l,...nums])=>nums.map(n=>[n,l]));
  assert.equal(owners.length,78);
  const by = new Map(owners);
  const table = [['mục','trang in','nội dung','trạng thái PR','giảng','luyện ≤2','luyện muộn','bài phụ trách','ghi chú hiện tại']];
  for (const r of rows.filter(x=>x['cấp']==='2')) {
    const n = +r['mục'], drills = r['bài tập'].split(' ').filter(Boolean);
    assert.ok(by.get(n)>=1 && by.get(n)<=24,n);
    const refs = late => drills.filter(x=>x.startsWith('hsk3-')===late).join(' ');
    table.push([n,n<=34?386:n<=65?387:388,r['nội dung'],r.st,r['giảng ở'],refs(false),refs(true),'hsk2-'+by.get(n),r['ghi chú']]);
  }
  assert.equal(table.length,79);
  return table;
}

function strokes() {
  const live = world();
  const TT = {}, source = new Map(), context = vm.createContext({TT});
  for (const file of ['strokes','strokes-hsk1','strokes-hsk2','strokes-hsk3']) {
    TT.addStrokes = data=>Object.assign(TT.STROKES,data);
    vm.runInContext(fs.readFileSync(path.join(ROOT,'js',file+'.js'),'utf8'),context);
    for (const zh of Object.keys(TT.STROKES)) if (!source.has(zh)) source.set(zh,file+'.js');
  }
  assert.equal(new Set(plan.letters).size,100);
  assert.equal(plan.letters.length,100);
  // Bốn chữ mỗi bài, năm chữ ở các bài 6, 12, 18, 24.
  const schedule = Array.from({length:24},(_,i)=>Array((i+1)%6?4:5).fill(i+1)).flat();
  return [['STT','chữ','trang in','trang PDF','tệp js','số nét','bài luyện dự kiến','GLOSS tại PR','thẻ đơn tại PR'], ...Array.from(plan.letters,(zh,i)=>{
    const data = TT.STROKES[zh];
    assert.ok(data?.strokes.length && data.strokes.length===data.medians.length &&
      data.strokes.every(p=>/^M/.test(p)) && data.medians.every(line=>line.length>=2 && line.every(p=>p.length===2 && p.every(Number.isFinite))),zh);
    return [i+1,zh,374,377,source.get(zh),data.strokes.length,'hsk2-'+schedule[i],live.GLOSS[zh]?'có':'thiếu',live.lessonOf(zh)?.id||'thiếu'];
  })];
}
if (require.main===module) {
  const {T,coverage} = project(), syntax = grammar(), chars = strokes();
  for (const [file,table] of Object.entries({'tu.tsv':coverage,'ngu-phap.tsv':syntax,'chu-viet.tsv':chars})) {
    const name = path.join(folder,file);
    if (process.argv.includes('--write')) fs.writeFileSync(name,serialize(table));
    else assert.ok(fs.readFileSync(name,'utf8')===serialize(table),'Lệch bảng '+file);
  }
  console.log('73 → 80 bài, 827 → 878 thẻ. Đã có 417/500, phân bổ 500/500, chưa nghiệm thu.');
  console.log('Số thẻ 18–24',T.LESSONS.filter(l=>l.level==='hsk2'&&l.no>=18).map(l=>l.words.length));
  for (const [table,column] of [[coverage,7],[syntax,3],[chars,4]])
    console.log(Object.fromEntries(Object.entries(Object.groupBy(table.slice(1),r=>r[column])).map(([k,v])=>[k,v.length])));
}
module.exports = {project,grammar,strokes,same};

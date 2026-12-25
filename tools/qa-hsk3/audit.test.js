const test = require('node:test');
const assert = require('node:assert/strict');
const {audit, load, compare, choices, grammar} = require('./audit');

test('Không bỏ dấu thanh hay ghép các nghĩa theo mặt chữ', () => {
  const t = load(), events = [];
  const stats = audit(t, (...args)=>events.push(args));
  assert.equal(stats.lessons,63);
  assert.equal(events.filter(e=>e[0]==='error').length,0);
  // Dùng dữ liệu giả để kiểm tra cả khi sách bổ sung nghĩa thật.
  const cards = t.LESSONS.flatMap(l=>l.words);
  const word = zh => cards.find(c=>c.zh===zh);
  word('只').py='zhǐ';
  word('点').vi='giờ';
  word('喂').py='wéi';
  events.length=0;
  audit(t,(...args)=>events.push(args));
  assert.ok(events.some(([,code,w,p])=>code==='other-reading' && w==='只' && p==='zhī'));
  assert.ok(events.some(([,code,w])=>code==='sense-unconfirmed' && w==='点2'));
  assert.ok(events.some(([,code,w])=>code==='tone' && w==='喂1'));
});
test('Hai lựa chọn chỉ khác dấu câu hoặc Unicode',()=>{
  assert.equal(choices(['ĐÚNG!', 'đu\u0301ng']),false);
  assert.equal(choices(['到 站', '到站。']),false);
  assert.equal(choices(['đúng','sai']),true);
});
test('Không nhận dạy sớm nếu dẫn chứng nằm ở cấp sau',()=>{
  const errors=[];
  grammar(load(),'## HSK 1\n| 1 | 语法 | Đã giảng | hsk2-1 | |',(_,code)=>errors.push(code));
  assert.ok(errors.includes('grammar-order') && errors.includes('grammar-count'));
});
const {moves,checkCards,simulate} = require('./moves');
const {storage,checkProfile} = require('./preservation');
const lesson = (T,id)=>T.LESSONS.find(l=>l.id===id);
const card = (T,zh)=>T.LESSONS.flatMap(l=>l.words).find(x=>x.zh===zh);
function collect() {
  const events=[];
  return {report:(_,code,...data)=>events.push([code,...data]),events};
}
test('Đề cũ chỉ hỏng khi chuyển thẻ mà không có ngân hàng tương thích',()=>{
  const before=load(), after=load(), {events,report}=collect();
  compare(before,after,report,2);
  assert.deepEqual(events,[]);
  const from=lesson(after,'hsk2-2').words;
  const i=from.findIndex(w=>w.zh==='晚上');
  assert.ok(i>=0);
  lesson(after,'bai-6').words.push(...from.splice(i,1));
  compare(before,after,report,4);
  assert.ok(events.some(([k])=>k==='card-moved'));
  if (after.BANKS) {
    assert.ok(!events.some(([k])=>k==='legacy-mock'));
    after.BANKS=[];
    events.length=0;
    compare(before,after,report,4);
  }
  assert.ok(events.some(([k,l])=>k==='legacy-mock' && l==='hsk2'));
});
test('Thiếu qs sau khôi phục là lỗi dù questions vẫn khớp',()=>{
  const before=load(), after=load(), {events,report}=collect();
  const restore=after.mock.restore;
  after.BANKS ||= [];
  after.mock.restore=(...args)=>{
    const result=restore(...args);
    delete result.run.qs;
    return result;
  };
  compare(before,after,report,1);
  assert.deepEqual(events.map(([k,lv,n,seed,why])=>[k,lv,n,seed,why]),
    ['hsk1','hsk2','hsk3'].map(l=>['legacy-mock',l,1,1,'qs']));
});
test('Chỉ cho phép đúng 61 thẻ của 19 bài đi đến 10 bài dự kiến khi bật chế độ chặng 2',()=>{
  const before=load(), after=load(undefined,simulate), {events,report}=collect();
  assert.equal(moves.length,61);
  for (const [field,n] of [['from',19],['to',10],['zh',61]])
    assert.equal(new Set(moves.map(m=>m[field])).size,n);
  checkCards(before,after,report,true);
  assert.deepEqual(events,[]);
  checkCards(before,after,report);
  assert.equal(events.filter(([k])=>k==='card-moved').length,61);
  events.length=0;
  const src=lesson(after,'hsk3-27').words;
  const i=src.findIndex(w=>w.zh==='只' && w.py==='zhǐ');
  assert.ok(i>=0);
  lesson(after,'bai-15').words.push(...src.splice(i,1));
  checkCards(before,after,report,true);
  assert.deepEqual(events,[['card-moved','只','hsk3-27',['bai-15']]]);
});
test('Chặn sai nghĩa, sai thanh, sai đích, thiếu, trùng thẻ và sai mốc gốc',()=>{
  const before=load(), after=load(undefined,simulate), {events,report}=collect();
  card(after,'半').vi='sai nghĩa';
  card(after,'给').py='gei';
  card(before,'时间').vi='sai mốc';
  const from=lesson(after,'bai-13').words;
  lesson(after,'bai-14').words.push(from.shift(),from[0]);
  from.pop();
  checkCards(before,after,report,true);
  assert.deepEqual(events.map(e=>e[0]).sort(),
    ['card-changed','card-changed','card-moved','card-removed','card-repeated','move-source'].sort());
});
test('Không chấp nhận pinyin tùy ý khi bỏ 儿',()=>{
  const t=load(), {events,report}=collect();
  for (const z of ['面条','聊天']) card(t,z).py='cuò';
  audit(t,report);
  assert.deepEqual(events.filter(([k])=>k==='alias-pinyin').map(e=>e[1]).sort(),['聊天儿','面条儿'].sort());
});
test('Kho mô phỏng giữ giá trị cũ khi ghi vượt giới hạn',()=>{
  const db=storage({x:'abc'},1);
  db.setItem('x','abcd');
  assert.throws(()=>db.setItem('x','abcde'),{name:'QuotaExceededError'});
  assert.equal(db.getItem('x'),'abcd');
  db.removeItem('x');
  db.setItem('y','abcd');
  assert.equal(db.length,1);
});
test('Giữ lịch ôn và ghi chú sau chuyển 61 thẻ và nhập lặp bản sao',()=>{
  const {events,report}=collect();
  assert.equal(checkProfile(load(),load(undefined,simulate),report),62);
  assert.deepEqual(events,[]);
});
test('Phát hiện bộ ghép bỏ qua cách đọc khi đối chiếu dạng có 儿',()=>{
  const {events,report}=collect(), t=load();
  const accept=()=>['面条儿','聊天儿'].map(word=>({word,st:'the'}));
  require('./aliases')(t,accept,report);
  assert.deepEqual(events.map(e=>e[0]),Array(4).fill('alias-accepted'));
  assert.equal(card(t,'面条').py,'miàntiáo');
});
test('Mục có cả bài đúng cấp và bài muộn phải theo cách tính của từng bảng',()=>{
  for (const [state,late] of [['Có giảng',false],['Đã giảng',true]]) {
    const {events,report}=collect();
    grammar(load(),'## HSK 1\n| 1 | 语法 | '+state+' | bai-1, hsk2-1 | |',report);
    assert.equal(events.some(([k])=>k==='grammar-order'),late);
  }
});
test('Kế hoạch JSON cũ và TSV mới cùng một mốc, từ chối dữ liệu hỏng',()=>{
  const fs=require('node:fs'),path=require('node:path'),t=load();
  const words=fs.readFileSync(path.resolve(__dirname,'../hsk3/words.tsv'),'utf8');
  const legacy=require('./plan-legacy.json'), modern={moi:legacy.moi.map(r=>r.slice(0,2))};
  const lines=['nhóm\tmục\tpinyin\tcấp\tnghĩa\ttừ bài\tsang bài'];
  function add(z,id,bu=false){
    const w=z==='面条'?'面条儿':z,m=moves.find(m=>m.zh===z);
    const [lv,,py]=words.split('\n').map(l=>l.split('\t')).find(([n,x])=>x===w&&n===(bu?'2':'1'));
    lines.push([bu?'bu':m?'chuyen':'them',w,py,lv,m?.vi||(z==='只'?'đếm':''),m?.from||'',id].join('\t'));
  }
  for(const [id,,list] of legacy.moi)for(const z of list.split(' '))add(z,id);
  for(const [id,list] of Object.entries(legacy.bu))for(const z of list.split(' '))add(z,id,true);
  const run=(plan,data)=>{const errors=[];require('./moves').checkPlan(t,plan,words,(s,k)=>{if(s==='error')errors.push(k)},data);return errors};
  const valid=lines.join('\n');
  assert.deepEqual(run(legacy),[]);assert.deepEqual(run(modern,valid),[]);
  assert.ok(run(modern).length);
  for(const bad of [valid.replace('zhī','zhǐ'),valid.replace('hsk2-2','hsk2-1'),valid.replace('bai-13','bai-14'),
    valid.replace('đếm','chỉ'),lines.slice(0,-1).join('\n'),valid+'\n'+lines[1],valid+'\n?',valid.replace('nhóm','?')])
    assert.ok(run(modern,bad).length);
  const broken=structuredClone(legacy);broken.moi[0][2]=null;assert.ok(run(broken).includes('plan-list'));
});

test('Thành phần bắt buộc trong câu mẫu và bài tập',()=>{
  const {rules}=require('./academic');
  for(const [id,yes,no] of [
    ['1#55','桌子上面有两个电脑','杯子里面没有水'],
    ['1#58','老师给我们三本书','给我一个杯子'],
    ['2#66','他请同事看电影','医生让我在家休息']
  ]){
    assert.ok(rules[id].test(yes));assert.ok(!rules[id].test(no));
  }
});

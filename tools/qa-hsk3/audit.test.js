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
  grammar(load(),'## HSK 1\n| 1 | 语法 | Có giảng | hsk2-1 | |',(_,code)=>errors.push(code));
  assert.ok(errors.includes('grammar-order') && errors.includes('grammar-count'));
});
test('So sánh đề cũ và bắt thay đổi thứ tự ngân hàng do chuyển thẻ',()=>{
  const before=load(), after=load(), errors=[];
  const save=(_,code,...data)=>errors.push([code,...data]);
  compare(before,after,save,2);
  assert.deepEqual(errors,[]);
  const lesson=id=>after.LESSONS.find(l=>l.id===id);
  const from=lesson('hsk2-2').words;
  const i=from.findIndex(w=>w.zh==='晚上');
  assert.ok(i>=0);
  lesson('bai-6').words.push(...from.splice(i,1));
  compare(before,after,save,4);
  assert.ok(errors.some(([k])=>k==='card-moved-or-removed'));
  assert.ok(errors.some(([k,l])=>k==='legacy-mock' && l==='hsk2'));
});

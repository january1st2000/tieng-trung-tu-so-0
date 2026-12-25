'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const {load}=require('./audit'),{check,rows}=require('./stage2');
test('Phát hiện mất mục, lời giảng, bài luyện, sai cấp và hàng phân biệt',()=>{
  const T=load(),r=rows(),l=T.LESSONS.find(x=>x.id==='bai-17');
  l.grammar[0].body='';
  r[0][7]='hsk3-2/2';r[1][7]='';r.splice(2,1);
  T.LESSONS.find(x=>x.id==='bai-8').compare[0].rows.pop();
  const found=check(T,r).issues;
  for(const [code,key] of [['hsk1-missing',3],['hsk1-explanation','1'],['hsk1-no-drill','2'],['hsk1-drill-level','1'],['compare-term','bai-8']])
    assert.ok(found.some(x=>x.code===code&&x.data.includes(key)),code);
});
test('Chặn bộ chấm quá dễ và bộ chấm chỉ nhận đáp án mẫu',()=>{
  const T=load(),r=rows();
  T.checkOrder=()=>true;
  assert.equal(check(T,r).issues.filter(x=>x.code==='order-invalid').length,11);
  T.checkOrder=(tiles,text)=>tiles.join(' ')===text.split(' ').map(T.bare).join(' ');
  assert.equal(check(T,r).issues.filter(x=>x.code==='order-rejected').length,11);
});

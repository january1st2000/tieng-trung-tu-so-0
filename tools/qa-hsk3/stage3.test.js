'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {moves,moves3,checkCards}=require('./moves'),{rules}=require('./academic');
test('2#62 nhận độ chênh tuổi, vẫn đòi đủ hai vế và lượng',()=>{
  const pattern=rules['2#62'];
  for(const s of ['妹妹比我小三岁','他比我大两岁','你比我高得多','哥哥比我大十一岁','他比我小21岁','他比我高一点儿','妹妹比小明小三岁'])assert.ok(pattern.test(s),s);
  for(const s of ['妹妹三岁','我比他小','比我小三岁','妹妹比我小岁','他比我贵三岁','他比我大两岁吗吗','他比我大多了啊','他比我比你大两岁','他比我大三三岁','我比你大0岁','他比我小00岁','他比我三岁小','他比我很高得多','甲比乙小十十岁','A比B高得多','他比我高高得多','他比我三岁小两岁','我比他大三岁了'])assert.ok(!pattern.test(s),s);
});
test('30 thẻ riêng, cộng 61 khi xuất phát từ trước chặng 2',()=>{
  assert.equal(moves3.length,30);
  assert.equal(new Set([...moves,...moves3].map(m=>m.zh)).size,91);
  assert.equal(moves3.find(m=>m.zh==='花').to,'hsk2-23');
  assert.equal(moves3.find(m=>m.zh==='站').to,'hsk2-20');
  const book=n=>{
    const b={INTRO:[],LESSONS:[],INFO:{}}, get=id=>{
      let l=b.LESSONS.find(x=>x.id===id);
      if(!l)b.LESSONS.push(l={id,words:[]});
      return l;
    };
    for(const m of [...moves,...moves3]){
      get(m.from); get(n>=(moves.includes(m)?2:3)?m.to:m.from).words.push({...m});
      b.INFO[m.zh]=[2,'n'];
    }
    return b;
  };
  for(const n of [1,2]){
    const inspect=(mutate,stage=3)=>{
      const b=book(3),issues=[];
      mutate(b.LESSONS.find(l=>l.id==='hsk2-23').words,b);
      checkCards(book(n),b,(_,code)=>issues.push(code),stage);
      return issues;
    };
    assert.deepEqual(inspect(()=>{}),[]);
    assert.equal(inspect(()=>{},false).length,n===1?91:30);
    assert.ok(inspect(w=>w.pop()).includes('card-removed'));
    assert.ok(inspect(w=>w.push(w[0])).includes('card-repeated'));
    assert.ok(inspect(w=>{w[0].py='sai';}).includes('card-changed'));
    assert.ok(inspect((w,b)=>b.LESSONS[0].words.push(w.pop())).includes('card-moved'));
  }
});

test('78/22 kiểm đúng từng chữ, hoán đổi thẻ dù giữ nguyên số lượng cũng phải báo',()=>{
  const {handwriting}=require('./stages');
  const words=new Set('爱八百半比边不茶打大地的点对多二分个口国过还好和很后会几家间叫男九来了两六吗没们名那你年七去人日三少上十时是书说四岁他她天为我五下小写学要也一有月在长这女字');
  const issues=[],check=()=>handwriting(words,(...x)=>issues.push(x));
  assert.equal(check().cards,78); assert.deepEqual(issues,[]);
  words.delete('时'); words.add('生');
  assert.equal(check().cards,78); assert.equal(issues[0][0],'handwriting-cards');
});

test('4A đòi đúng 79/21, không áp mốc đó lên chặng 3',()=>{
  const {handwriting}=require('./stages');
  const words=new Set('爱八百半比边不茶打大地的点对多二分个口国过还好和很后会几家间叫男九可来了两六吗没们名那你年七去人日三少上十时是书说四岁他她天为我五下小写学要也一有月在长这女字');
  const fail=()=>{throw Error('sai danh sách');};
  assert.equal(handwriting(words,fail,true).independent,21);
  assert.throws(()=>handwriting(words,fail));
  words.delete('可');words.add('生');
  assert.throws(()=>handwriting(words,fail,true));
});

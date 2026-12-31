const test = require('node:test'), assert = require('node:assert/strict');
const {world,storage} = require('../lib/world');
const T=world(), day='2026-12-31';
test('P0-01/13 · đọc v1, nhập v3 hai lần, phục hồi phiên thi và lịch ôn',()=>{
  const old=storage({[T.KEY]:JSON.stringify({done:{'bai-15':day},cards:{你:{level:2,due:day}}})});
  const s=T.createStore(old), w=T.GLOSS.你;
  s.update(st=>T.answer(st,{id:'demo',day,sid:'demo',self:true,srs:'co',ok:true,q:{kind:'meaning',word:w,options:[{label:w.vi,ok:true,word:w}]}}));
  s.addScore('hsk2',{id:'mock-demo',score:150,max:200,day});
  const {run}=T.mock.start('hsk2',Date.now(),554);
  run.i=3;run.ans[2]=0;delete run.qs;assert.ok(s.runs.save(run));
  const body=JSON.stringify(s.pack()), b=T.createStore(storage());
  for(const how of ['thay','gop','gop']){
    const {data,info}=b.check(body);assert.equal(info.lost,0);
    assert.ok(b.restore(data,how).ok);
    assert.equal(b.state.done['bai-15'],day);
    assert.equal(b.state.log.length,1);
    assert.equal(b.state.mock.hsk2.length,1);
    assert.equal(b.state.mock.hsk2[0].score,150);
    assert.equal(b.state.cards.你.due,s.state.cards.你.due);
    assert.equal(b.runs.load(run.key).i,3);
    assert.ok(T.mock.restore('hsk2',b.runs.load(run.key)));
  }
});

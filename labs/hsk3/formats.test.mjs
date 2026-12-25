import test from 'node:test';
import assert from 'node:assert/strict';
import {formats, blueprint} from './formats.mjs';
for (const [level,minutes,pass,counts] of [
  ['hsk1',35,120,[[5,5,5,5],[],[5,5,5,5]]],
  ['hsk2',55,180,[[5,10,10],[],[5,5,10,5],[5,5]]],
  ['hsk3',78,180,[[10,10,10],[],[10,10,10],[5,5]]],
  ['oral3',15,60,[[8,5,2]]]
]) test(level,()=>{
  const f=formats[level];
  assert.equal(f.stages.reduce((sum,s)=>sum+s.minutes,0),minutes);
  assert.equal(f.minutes,minutes);
  assert.equal(f.pass,pass);
  assert.equal(f.max,pass/0.6);
  assert.deepEqual(f.stages.map(s=>s.parts.map(p=>p.count)),counts);
  assert.equal(blueprint(level).length,counts.flat().reduce((a,b)=>a+b));
});
test('Tách bài nói, giới hạn cấp',()=>{
  assert.equal(formats.oral3.preparationIncluded,6);
  assert.throws(()=>blueprint('hsk4'));
  assert.throws(()=>{ formats.hsk2.stages[0].minutes=1; });
});

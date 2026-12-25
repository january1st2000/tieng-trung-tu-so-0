'use strict';
// Phép thử độc lập, trả 1 nếu đề thu gọn của PR mất khả năng dựng lại.
const assert = require('node:assert/strict');
const {project,same} = require('./project');
const {T,old} = project();
const snapshot = {id:3,words:{},skills:{},lessons:old.LESSONS.map(l=>[l.id,l.level,l.words.map(w=>w.zh).join(' ')])};
T.BANKS.push(snapshot);
const level = 'hsk3', seed = 554;
const {run,questions} = old.mock.start(level,Date.parse('2026-12-25T06:00:00Z'),seed);
run.i=1;
run.flags[0]=true;
run.ans[0]=0;
const copy = x=>JSON.parse(JSON.stringify(x));
const full = T.mock.restore(level,copy(run));
assert.ok(full);
same(full.questions,questions);
delete run.qs;
assert.ok(old.mock.restore(level,copy(run)),'Đề rút gọn phải mở được trước khi chuyển');
const saved = T.mock.restore(level,copy(run));
if (!saved) {
  const order = questions.find(q=>q.tiles && q.lines[0][0].includes('开会'));
  console.error('Không dựng lại được đề HSK 3', {seed,cv:run.cv,source:order?.lines[0][0],tiles:order?.tiles});
  process.exitCode=1;
} else {
  same(saved.questions,questions);
  same(saved.run.ans,run.ans);
  same(saved.run.flags,run.flags);
  console.log('Đã mở đúng đề 554 sau khi chuyển');
}

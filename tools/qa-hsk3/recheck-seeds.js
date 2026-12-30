'use strict';
const assert = require('node:assert/strict'), path = require('node:path');
const world = dir => require(path.resolve(dir, 'tests/lib/world')).world();
if (!process.argv[2] || !process.argv[3]) throw Error('node recheck-seeds.js BASE TARGET');
const old = world(process.argv[2]), T = world(process.argv[3]);
const copy = x => JSON.parse(JSON.stringify(x));
for (const level of ['hsk1', 'hsk2', 'hsk3']) {
  for (let seed = 1; seed <= 1000; seed++) {
    const { run, questions } = old.mock.start(level, 1798510000000, seed);
    run.i = 2;
    run.flags[1] = true;
    run.ans[0] = questions[0].answer;
    delete run.qs;
    const saved = T.mock.restore(level, copy(run));
    assert.ok(saved, level + ' ' + seed);
    assert.deepEqual(copy(saved.questions), copy(questions));
    const { qs, ...resume } = saved.run;
    assert.deepEqual(copy(resume), copy(run), level + ' ' + seed);
  }
  console.log(level, 1000);
}

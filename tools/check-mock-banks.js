'use strict';
// Chạy mỗi ngân hàng với mã nguồn của đúng phiên bản tạo đề.
// node tools/check-mock-banks.js <id> <thư mục nguồn> [hsk1|hsk2|hsk3] [--projected]
const assert = require('node:assert/strict');
const path = require('node:path');
const {world} = require('../tests/lib/world');
const [id, dir, selected, option] = process.argv.slice(2);
const projected = option === '--projected';
const levels = ['hsk1','hsk2','hsk3'];
assert.ok((!option || projected) && dir && /^[123]$/.test(id) && (!selected || levels.includes(selected)), 'Cần mã ngân hàng, thư mục nguồn và cấp hợp lệ');
// --projected cần các công cụ của nhánh kế hoạch trong bản sao thử nghiệm.
const source = world(null, path.resolve(dir));
const target = projected ? require('./hsk3-stage3/project').project().T : world();
const banks = target.BANKS.filter(b => b.id === Number(id));
assert.equal(banks.length, 1);
const [bank] = banks;
assert.deepEqual(structuredClone(bank.lessons), structuredClone(source.LESSONS.map(l => [l.id, l.level, l.words.map(w => w.zh).join(' ')])));
// Loại đường dựng từ giáo trình hiện hành. Vẫn giữ nguyên thẻ và skills để giải các tham chiếu của ngân hàng.
if (!projected) {
  target.BANKS = banks;
  for (const l of target.LESSONS) l.level = 'off';
}
const same = (a,b,msg) => assert.deepEqual(structuredClone(a),structuredClone(b),msg);
function check(level,seed) {
  const {run,questions} = source.mock.start(level,Date.UTC(2026,11,26),seed);
  run.flags[0] = true;
  run.i = 2;
  run.ans[0] = questions[0].answer;
  run.ans[1] = 0;
  run.history = [{day:'2026-12-25',score:90}];
  delete run.qs;
  const result = target.mock.restore(level,JSON.parse(JSON.stringify(run)));
  assert.ok(result,'Không mở được đề '+run.cv);
  const {qs,...saved} = result.run;
  same(result.questions,questions,'Bộ câu hỏi');
  same(qs,questions,'Câu hỏi lưu lại');
  same(saved,run,'Trạng thái phiên');
  same(target.mock.grade(qs,saved,target.mock.plan(level)),source.mock.grade(questions,run,source.mock.plan(level)),'Điểm');
}
for (const level of selected ? [selected] : levels) {
  const failed = [];
  for (let seed=1; seed<=1000; seed++) {
    try { check(level,seed); }
    catch (e) {
      failed.push(seed);
      if (failed.length<=3) console.error(id,level,seed,e.message.slice(0,200));
    }
  }
  console.log(JSON.stringify({projected,bank:bank.id,level,seeds:1000,restored:1000-failed.length,failed}));
  if (failed.length) process.exitCode=1;
}

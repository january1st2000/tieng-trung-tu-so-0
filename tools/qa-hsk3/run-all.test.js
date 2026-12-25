'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {spawnSync}=require('node:child_process');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');

// Chạy CLI trong thư mục giả để kiểm cả mã thoát và hai báo cáo, không cần trình duyệt.
function run(t,browser,body){
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'qa-e2e-'));
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
  for(const d of ['tools','tests','out'])fs.mkdirSync(path.join(dir,d));
  fs.writeFileSync(path.join(dir,'tools/build-preview.js'),'');
  fs.writeFileSync(path.join(dir,'tests/e2e.js'),body);
  fs.writeFileSync(path.join(dir,'tests/regress-browser.js'),"console.log('✔ regress')");
  const res=spawnSync(process.execPath,[path.join(__dirname,'run-all.js'),'--target',dir,'--baseline',dir,
    '--group','E2E','--browser',browser,'--report','--out','out'],{cwd:dir,encoding:'utf8'});
  assert.ifError(res.error);
  const read=ext=>{const out=path.join(dir,'out');return fs.readFileSync(path.join(out,fs.readdirSync(out).find(f=>f.endsWith(ext))),'utf8')};
  assert.equal(res.stdout.trim(),read('.md').trim());
  return {status:res.status,md:res.stdout,...JSON.parse(read('.json'))};
}
for(const browser of ['firefox','webkit'])test('E2E bỏ qua có lý do trên '+browser,t=>{
  const r=run(t,browser,"console.log('✔ unexpected')");
  assert.equal(r.status,1);assert.deepEqual(r.totals,{total:1,pass:0,fail:0,skip:1});
  assert.equal(r.issues[0].code,'e2e-browser');assert.match(r.md,/Bỏ qua E2E.*Chromium/);
  assert.ok(!r.suites.some(s=>s.name==='C/build'));
});
test('E2E không được báo đạt nhờ build và regress khi bộ chính rỗng',t=>{
  const r=run(t,'chromium',"console.log('Tất cả đạt')");
  assert.equal(r.status,1);assert.equal(r.totals.fail,2);
  assert.deepEqual(r.suites.filter(s=>s.fail).map(s=>s.name),['C/source/e2e','C/preview/e2e']);
});
test('E2E nhận kết quả nguồn và preview khi có chromium',t=>{
  const r=run(t,'chromium,firefox',"console.log('✔ example')");
  assert.equal(r.status,0);
  assert.deepEqual(r.suites.filter(s=>s.pass&&s.name.endsWith('/e2e')).map(s=>s.name),['C/source/e2e','C/preview/e2e']);
});

'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {analyze}=require('./check');
const {project}=require('../hsk3-stage3/project');
const {storage}=require('../../tests/lib/world');
const out=analyze();
const {old,T}=project();
const json=x=>JSON.parse(JSON.stringify(x));

test('500 mục và 78 điểm ngữ pháp được đối chiếu riêng',()=>{
  assert.deepEqual(Object.values(out.labels).sort((x,y)=>x-y),[8,12,34,53,393]);
  assert.deepEqual(out.grammar,{'soạn hoặc đưa lên':47,'gắn luyện':8,'kiểm lại':23});
  assert.equal(out.later.length,18);
  assert.equal(out.wgaps.length,11);
});
test('Tải bài 18–24 tính theo cả nghĩa lẫn thẻ',()=>{
  assert.deepEqual(out.loads.map(a=>a[1]),[12,12,12,11,11,11,10]);
  assert.deepEqual(out.loads.map(a=>a[2]),[12,12,13,11,11,14,10]);
  assert.equal(out.loads.reduce((n,a)=>n+a[2],0),83);
});
test('Lộ trình thay đổi ở đúng hai ranh giới của 73 bài',()=>{
  assert.deepEqual(out.routes,[[43,'hsk3-1','hsk2-18'],[73,'xong','hsk2-18']]);
});
test('Bắt đầu thẳng từ HSK 2 hoặc 3, quay lại bài phụ đạo rồi học tiếp',()=>{
  for(const lv of ['hsk2','hsk3']){
    const s=T.blank();s.start=lv;s.from=lv+'-1';s.last='bai-14';
    assert.equal(T.nextLesson(T.path(),s).id,lv+'-1');
    s.done[lv+'-1']='2026-12-26';s.last=lv+'-1';
    assert.equal(T.nextLesson(T.path(),s).id,lv+'-2');
  }
});
test('Hồ sơ học xong HSK 2 và đã sang HSK 3 giữ lịch, ghi chú và số bài',()=>{
  for(const n of [43,44,73]){
    const disk=storage(),a=old.createStore(disk),day='2026-12-26';
    a.update(s=>{
      for(const l of old.path().slice(0,n)){s.done[l.id]=day;s.last=l.id;}
      for(const zh of ['过','点','过去','花','站','地','只']){
        s.cards[zh]={level:3,due:'2026-12-30'};s.notes[zh]='Ghi chú '+zh;
      }
    });
    const file=JSON.stringify(a.pack());
    const imported=T.createStore(storage());
    const verify=b=>{
      for(const k of ['cards','done','notes','last'])assert.deepEqual(json(b.state[k]),json(a.state[k]));
      assert.deepEqual(json(T.dueIds(b.state,'2026-12-30')),json(old.dueIds(a.state,'2026-12-30')));
      const v=T.progress(b.state,day).levels.find(l=>l.id==='hsk2');
      assert.deepEqual([v.done,v.all],[17,24]);
      assert.equal(T.nextLesson(T.path(),b.state).id,n===44?'hsk3-2':'hsk2-18');
    };
    verify(T.createStore(disk));
    for(const mode of ['thay','gop','gop']){
      const parsed=imported.check(file);
      assert.equal(parsed.info.lost,0);
      assert.ok(imported.restore(parsed.data,mode).ok);
      verify(imported);
    }
  }
});
test('Đo giới hạn hiện tại để phát hiện khi cần cập nhật báo cáo',()=>{
  assert.equal(out.skipped.length,24);
  assert.equal(out.noCard,108);
  assert.equal(out.noStroke,'处丢活凉毛区全勺适收挺言养页咱');
  assert.equal(out.noStroke,out.missingCharacters);
  assert.deepEqual(out.stage4,{'đề xuất thẻ':217,'nghĩa trên mã cũ':5,'bù chặng 3':2});
});

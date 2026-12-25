import {test} from 'node:test';
import assert from 'node:assert/strict';
import {fixture} from './fixture.mjs';
import {prepare,selectPaper} from './bank.mjs';
import {startExam,resumeExam,history} from './engine.mjs';
import {follow} from './player.mjs';
const minute=60000;
class Memory extends Map {
  get length(){return this.size;}
  key(i){return Array.from(this.keys())[i];}
  getItem(k){return this.get(k)??null;}
  setItem(k,v){this.set(k,v);}
}
function setup(level='hsk1') {
  const paper=fixture(level);
  const config={id:'run1',storage:new Memory(),time:0,now:()=>config.time};
  config.storage.setItem('thi-thu/hsk1','old');
  const exam=startExam(paper,config);
  return {paper,config,exam,storage:config.storage};
}

test('Nhiều đề và phiên bản, không lấy nhầm',()=>{
  const bank=[fixture(),fixture('hsk1','B'),fixture('hsk1','B','2')];
  assert.deepEqual(selectPaper(bank,'hsk1','B','2'),bank[2]);
  assert.throws(()=>selectPaper(bank,'hsk1','B','3'));
  assert.throws(()=>selectPaper(bank.concat(bank),'hsk1','A','1'));
  assert.throws(()=>prepare(fixture('oral3')));
});
test('Chặn đề lỗi trước khi thi',()=>{
  for (const change of [
    qs=>qs.pop(),qs=>qs[2].kind='gap',qs=>qs[1].id='q0',qs=>qs[0].key=-1,
    qs=>qs[1].options[1]='0.png',
    qs=>qs[0].audio=null,qs=>qs[0].audio.src='../bad.mp3',
    qs=>qs[1].audio.atMs=10,qs=>qs[19].audio.atMs=12*minute,
    qs=>qs[11].key=0,qs=>qs[11].group='khac',qs=>qs[11].options.reverse(),
    qs=>qs[39].prompt=qs[38].prompt
  ]) {
    const p=fixture();
    change(p.questions);
    assert.throws(()=>prepare(p),String(change));
  }
});
test('Hết giờ nghe cho soát, khóa phần đọc đến đúng hạn và không lộ đáp án',()=>{
  const {exam,config}=setup();
  const v=exam.view();
  assert.equal(v.items.length,20);
  assert.ok(!('key' in v.items[0]) && !('explanation' in v.items[0]));
  assert.throws(()=>exam.answer(20,1));
  assert.throws(()=>exam.answer(0,5));
  exam.flag(0,true);
  config.time=12*minute;
  assert.equal(exam.view().phase,'transfer');
  assert.equal(exam.clock().clip,null);
  exam.answer(0,0);
  config.time=15*minute;
  assert.equal(exam.view().phase,'read');
  assert.throws(()=>exam.answer(0,1));
  exam.answer(20,1);
  config.time=1;
  assert.equal(exam.clock().phase,'read');
  config.time=35*minute;
  assert.throws(()=>exam.answer(20,null));
  const score=exam.view().score;
  assert.equal(score.total,5);
  assert.equal(score.skills.listen.blank,19);
  assert.equal(score.details[20].status,'wrong');
  assert.equal(score.details[20].explanation,'Giải thích 20');
  assert.equal(exam.view().items[0].flag,true);
});
test('Khôi phục từ bản đề lưu riêng khi thay ngân hàng, tab ngủ và nộp lặp',()=>{
  const {exam,paper,config,storage}=setup('hsk2');
  exam.answer(0,0);
  paper.questions.length=0;
  config.time=45*minute;
  const restored=resumeExam(config.id,config);
  assert.equal(restored.clock().phase,'write');
  restored.answer(55,' 好 ');
  assert.throws(()=>restored.answer(55,1));
  config.time=60*minute;
  assert.equal(history(storage,config.now).entries[0].done,true);
  const closed=resumeExam(config.id,config);
  assert.equal(closed.clock().phase,'closed');
  assert.equal(closed.submit().total,14);
  assert.equal(closed.submit().total,14);
  assert.equal(history(storage).entries.length,1);
  assert.equal(storage.getItem('thi-thu/hsk1'),'old');
  assert.throws(()=>startExam(fixture(),config));
});
test('Điểm tối đa và chờ chấm tay cả 5 câu đặt câu',()=>{
  for (const [level,times,max] of [['hsk1',[0,15],200],['hsk2',[0,20,45],300],['hsk3',[0,28,58],300]]) {
    const {config,exam,paper,storage}=setup(level);
    for (const t of times) {
      config.time=t*minute;
      for (const {index} of exam.view().items) {
        const q=paper.questions[index];
        exam.answer(index,q.key??q.accepted?.[0]??'你好。');
      }
    }
    let s=exam.submit();
    if (level==='hsk3') {
      assert.deepEqual([s.pending,s.total,s.passed],[5,null,null]);
      assert.throws(()=>exam.mark(64,false));
      for (let i=65;i<70;i++) s=exam.mark(i,true);
    }
    assert.equal(s.total,max);
    assert.equal(s.passed,true);
    assert.equal(history(storage).entries[0].total,max);
  }
});
test('Đúng ngưỡng đạt và thiếu một câu',()=>{
  for (const n of [3,4]) {
    const {exam,paper,config}=setup();
    for (let i=0;i<20;i++) exam.answer(i,paper.questions[i].key);
    config.time=15*minute;
    for (let i=20;i<20+n;i++) exam.answer(i,paper.questions[i].key);
    assert.equal(exam.submit().passed,n===4);
  }
});
test('Tab cũ, lỗi lưu và dữ liệu hỏng không ghi đè',()=>{
  const {exam,config,storage}=setup();
  const tab=resumeExam(config.id,config);
  exam.answer(1,0);
  assert.throws(()=>tab.answer(2,1),/tab/);
  storage.setItem=()=>{throw new Error('quota');};
  assert.throws(()=>exam.answer(1,2),/quota/);
  assert.equal(exam.view().items[1].answer,0);
  const key=storage.key(1);
  const data=JSON.parse(storage.getItem(key));
  data.answers[1]=99;
  storage.set(key,JSON.stringify(data));
  assert.throws(()=>resumeExam('run1',config));
  storage.set(key,'bad');
  assert.throws(()=>resumeExam('run1',config));
  assert.deepEqual(history(storage).invalid,['run1']);
  assert.equal(storage.get(key),'bad');
});
test('Nghe đúng hai lượt, bỏ qua đoạn đã qua và dừng khi nộp',()=>{
  const {config,exam}=setup();
  const calls=[];
  const media={load(){this.onloadedmetadata();},play(){calls.push([this.src,this.currentTime]);},pause(){}};
  const p=follow(exam,{media,onError:assert.fail});
  try {
    for (const ms of [1,2999,3000,4999,5000,5001,8000,25000]) {
      config.time=ms;
      p.tick();
    }
    assert.deepEqual(calls,[['clip/0.mp3',0],['clip/0.mp3',0],['clip/2.mp3',1]]);
    exam.submit();
    p.tick();
    assert.equal(media.onerror,null);
  } finally {p.stop();}
});
test('Trình duyệt chặn phát có báo lỗi, nối lại đúng vị trí',async()=>{
  const {config}=setup();
  config.time=6500;
  const exam=resumeExam('run1',config);
  const media={load(){this.onloadedmetadata();},play(){return Promise.reject(Error('blocked'));},pause(){}};
  const errors=[];
  const p=follow(exam,{media,onError:e=>errors.push(e.message)});
  try {
    await Promise.resolve();
    assert.deepEqual(errors,['blocked']);
    assert.equal(media.currentTime,1.5);
    assert.equal(exam.clock().clip.turn,2);
  } finally { p.stop(); }
});
test('Giữ nhiều lượt và phiên bản độc lập khi chấm lại',()=>{
  const {exam,config,storage}=setup('hsk3');
  config.time=58*minute;
  exam.answer(65,'好。');
  assert.throws(()=>exam.mark(65,true));
  assert.equal(exam.submit().pending,1);
  const other=startExam(fixture('hsk3','A','2'),{...config,id:'run2'});
  assert.equal(other.submit().total,0);
  assert.equal(resumeExam('run1',config).mark(65,true).total,10);
  assert.deepEqual(history(storage).entries.map(e=>[e.version,e.total]),[['2',0],['1',10]]);
});
test('Tải xong âm thanh trễ không phát lại câu đã qua',()=>{
  const {exam,config}=setup();
  const media={play:assert.fail,load(){},pause(){}};
  const player=follow(exam,{media,onError:assert.fail});
  try {
    const late=media.onloadedmetadata;
    config.time=12*minute;
    late();
    player.tick();
    assert.equal(media.onloadedmetadata,null);
  } finally { player.stop(); }
});

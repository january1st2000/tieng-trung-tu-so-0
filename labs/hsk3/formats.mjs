// Số câu, thời gian, ngưỡng theo ChineseTest. Dạng câu là cấu hình luyện tập.
const part = (kind,count=5) => ({kind,count});
const stage = (skill,minutes,...parts) => ({skill,minutes,parts});
const transfer = minutes => stage('transfer',minutes);
export const formats = {
  hsk1: { minutes:35, pass:120, max:200, stages:[
    stage('listen',12,part('sound-picture'),part('reply'),part('dialog-picture'),part('sentence-question')),
    transfer(3),
    stage('read',20,part('text-picture'),part('match'),part('gap'),part('reading'))
  ]},
  hsk2: { minutes:55, pass:180, max:300, stages:[
    stage('listen',17,part('sound-picture'),part('dialog-picture',10),part('dialog-question',10)),
    transfer(3),
    stage('read',25,part('text-picture'),part('gap'),part('match',10),part('reading')),
    stage('write',10,part('component'),part('hanzi'))
  ]},
  hsk3: { minutes:78, pass:180, max:300, stages:[
    stage('listen',23,part('dialog-picture',10),part('dialog-question',10),part('talk-question',10)),
    transfer(5),
    stage('read',30,part('match',10),part('gap',10),part('reading',10)),
    stage('write',20,part('hanzi'),part('sentence'))
  ]},
  oral3: { minutes:15, preparationIncluded:6, pass:60, max:100, stages:[
    stage('speak',15,part('repeat',8),part('describe'),part('respond',2))
  ]}
};
function freeze(obj) {
  for (const v of Object.values(obj)) if (v && typeof v === 'object') freeze(v);
  return Object.freeze(obj);
}
freeze(formats);

export function blueprint(level) {
  if (!Object.hasOwn(formats, level)) throw new RangeError('Cấp thi chưa hỗ trợ');
  return formats[level].stages.flatMap(({skill,parts}) =>
    parts.flatMap(({kind,count},i) => Array.from({length:count},(_,j) =>
      ({skill,part:i+1,kind,within:j+1}))));
}

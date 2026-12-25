'use strict';
// Không đổi file hoặc đối tượng bài học gốc. Kiểm xem bộ ghép có nhận nhầm pinyin sai không.
module.exports = function aliases(T,match,report) {
  const tests = [['面条儿','面条'],['聊天儿','聊天']];
  const baseline=match(T.LESSONS);
  for (const [word,zh] of tests) {
    const hasCard=rows=>rows.some(r=>r.word===word && r.st==='the');
    if (!hasCard(baseline)) { report('error','alias-missing',word); continue; }
    for (const wrong of [zh==='面条'?'miàntiáor':'liáotiānr','cuò']) {
      const lessons=structuredClone(T.LESSONS);
      lessons.flatMap(l=>l.words).find(w=>w.zh===zh).py=wrong;
      try {
        if (hasCard(match(lessons))) report('error','alias-accepted',word,wrong);
      } catch(e) {
        if (!e.message.includes(zh)) report('error','alias-exception',word,e.message);
      }
    }
  }
};

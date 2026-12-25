// Chỉ dùng trong kiểm thử. Mở từng cấp còn thiếu bằng thẻ giả để đo quy mô, không đưa vào bản phát hành.
module.exports = function expand(TT) {
  const seen = new Set(TT.LESSONS.flatMap(l => l.words.map(w => w.zh)));
  const sample = TT.LESSONS[0];
  let n = 0;
  for (const [i, v] of TT.COURSE.entries()) {
    if (v.published) continue;
    v.published = true;
    const count = v.target - TT.COURSE[i - 1].target;
    for (let j = 0; j < v.count; j++) {
      const size = Math.floor(count * (j + 1) / v.count) - Math.floor(count * j / v.count);
      const words = Array.from({ length: size }, () => {
        let zh;
        do { zh = '甲' + String.fromCodePoint(0x4e00 + n++); } while (seen.has(zh));
        seen.add(zh);
        const py = sample.words[n % sample.words.length].py, vi = 'Từ thử ' + n;
        const w = { zh, py, vi, hv: '', ex: sample.words[n % sample.words.length].ex };
        TT.GLOSS[zh] = w;
        return w;
      });
      TT.LESSONS.push({ ...sample, id: v.id + '-' + (j + 1), level: v.id, no: j + 1, words, review: [] });
    }
  }
};

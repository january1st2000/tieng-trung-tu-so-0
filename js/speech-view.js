/* Vẽ kết quả nhận xét phát âm: một câu tóm tắt, lời khuyên, đường giọng so với mẫu. Dùng ở phần Nói và màn Luyện phát âm. */
{
  const TT = (globalThis.TT = globalThis.TT || {});
  const TITLE = { gan: 'Gần với mẫu', chinh: 'Nên chỉnh', 'chua-chac': 'Chưa chắc', 'chua-du': 'Chưa đủ tín hiệu' };
  const W = 320, H = 130, y = (v, top) => (H / 2 - (Math.max(-top, Math.min(top, v)) / top) * (H / 2 - 10)).toFixed(1);
  // Bỏ chỗ đứt quá ngắn; mỗi đoạn liền là một nét.
  const path = (vs, top) => { let d = '', pen = false; vs.forEach((v, i) => { if (v === null) { pen = false; return; } d += `${pen ? 'L' : 'M'}${((i / Math.max(1, vs.length - 1)) * (W - 12) + 6).toFixed(1)} ${y(v, top)}`; pen = true; }); return d; };
  const chart = (sample, mine, top, label) => `<figure class="pitch"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}"><path class="mid" d="M0 ${H / 2}H${W}"/><path class="mau" d="${path(sample, top)}"/>${mine ? `<path class="ban" d="${path(mine, top)}"/>` : ''}</svg><figcaption><span class="mau">Mẫu</span>${mine ? '<span class="ban">Bạn</span>' : ''}<span>Trên là cao, dưới là thấp</span></figcaption></figure>`;
  TT.toneChart = (tone, mine) => chart(TT.TONE_CURVE[tone], mine, 7, `Đường giọng mẫu thanh ${tone}${mine ? ' và đường giọng của bạn' : ''}`);
  const MARK = { gan: ['✓', 'gần mẫu'], '': ['·', 'chưa đủ rõ để nhận xét'] };
  // Từng tiếng: dấu và chữ đọc được bằng trình đọc màn hình, không chỉ dựa vào màu.
  const chips = each => `<ul class="syls" aria-label="Từng tiếng">${each.map(e => { const [m, l] = MARK[e.r] || ['!', 'nên chỉnh']; return `<li class="${e.r === 'gan' ? 'near' : e.r ? 'off' : ''}"><b lang="zh-Hans">${e.zh}</b><i aria-hidden="true">${m}</i><span class="sr">${l}</span></li>`; }).join('')}</ul><p class="hint">✓ gần mẫu, ! nên chỉnh, · chưa đủ rõ nên trang không nhận xét.</p>`;
  /* quiet: chưa cho xem chữ (đang đóng vai), nên chỉ hiện nhận xét chung. */
  TT.speechResult = (r, { tone, quiet } = {}) => {
    const tips = r.tips && !quiet ? `<ul class="says">${r.tips.map(t => `<li>${t.text}</li>`).join('')}</ul>` : '';
    const body = quiet && r.tips ? 'Có chỗ giọng bạn đi khác mẫu. Nghe câu mẫu để so rồi trang sẽ chỉ ra từng tiếng.' : r.text;
    const pic = quiet ? '' : tone && r.curve ? TT.toneChart(tone, r.curve) : r.lines ? chart(r.lines[0], r.lines[1], 11, 'Đường giọng của câu mẫu và của bạn') : '';
    return `<div class="take ${r.state}"><h3>${TITLE[r.state]}</h3><p>${body}</p>${tips}${pic}${r.each?.length && !quiet ? chips(r.each) : ''}</div>`;
  };
  TT.speechSay = r => `${TITLE[r.state]}. ${r.text}${r.tips ? ' ' + r.tips.map(t => t.text).join(' ') : ''}`; // cho trình đọc màn hình
  TT.SPEECH_NOTE = 'Bản ghi chỉ nằm trên máy này và tự mất khi bạn đổi câu hoặc rời trang. Nhận xét đo từ đường cao thấp của giọng, chỉ là gợi ý, có thể bỏ sót hoặc nhầm.';

  /* Nhận xét một câu hoặc từ đã có mẫu. Không tải được mẫu thì chỉ cho biết có nghe thấy giọng hay không. */
  TT.reviewSpeech = async (clip, what, zh, py) => {
    const ss = TT.syllables(zh, py); await TT.needMarks?.(); let m; try { m = ss && (await TT.readSample(what)); } catch { /* mất mạng */ }
    if (!m) { const g = TT.gauge(clip.samples, TT.trackPitch(clip.samples, clip.rate)); return g.ok ? { state: 'chua-chac', text: 'Trang nghe thấy giọng bạn, nhưng chưa tải được câu mẫu để so. Kiểm tra mạng, hoặc tự nghe lại và so.' } : { state: 'chua-du', why: g.why, text: TT.NO_SIGNAL[g.why] }; }
    const key = TT.audio.file(what).slice(6, -4), marks = TT.MARKS?.[key]?.split(' ').map(x => x / 100), r = TT.checkSpeech(clip, m, ss, marks);
    if (r.ref && r.state !== 'chua-du') TT.voice.add(r.ref); return r;
  };
  // Không nhận xét được nhưng vẫn là có giọng người đọc (đọc khác câu mẫu), hoặc trình duyệt không phân tích được: vẫn ghi nhận là đã ghi âm.
  TT.HEARD = ['khac', 'may'];
  // Trên điện thoại kết quả nằm dưới hàng nút, nên kéo vừa đủ để thấy.
  TT.showTake = box => box.querySelector('.take')?.scrollIntoView({ block: 'nearest' });
  let loading; // 20 KB mốc thời gian chỉ tải khi mở phần luyện nói
  TT.needMarks = () => (TT.MARKS ? Promise.resolve() : (loading ||= new Promise(ok => { const s = document.createElement('script'); s.src = 'js/speech-marks.js'; s.onload = ok; s.onerror = () => { s.remove(); loading = null; ok(); }; document.head.append(s); })));
}

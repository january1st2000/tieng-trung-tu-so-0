// Gọi trong thao tác của người dùng. Đồng hồ là nguồn duy nhất quyết định vị trí phát.
export function follow(exam,{media=new Audio(),onError,onChange=()=>{},interval=100}) {
  if (typeof onError!=='function') throw new Error('Cần hàm báo lỗi phát hoặc lưu');
  let timer, active, stopped=false;
  function silence() {
    active=null;
    media.onloadedmetadata=null;
    media.onerror=null;
    media.pause();
  }
  function stop() {
    stopped=true;
    clearInterval(timer);
    silence();
  }
  function fail(reason) {
    if (stopped) return;
    stop();
    onError(reason);
  }
  function tick() {
    if (stopped) return;
    try {
      const state=exam.clock();
      onChange(state);
      if (stopped) return;
      if (state.phase==='closed') return stop();
      const c=state.clip;
      if (!c) {
        if (active) silence();
        return;
      }
      if (active?.start===c.start) return;
      silence();
      active=c;
      const error=e=>{ if (active===c) fail(e); };
      media.onerror=()=>error(new Error('Không đọc được '+c.src));
      media.onloadedmetadata=()=>{
        if (active!==c) return;
        try {
          media.onloadedmetadata=null;
          const live=exam.clock().clip;
          if (live?.start!==c.start) return silence();
          media.currentTime=live.offsetMs/1000;
          Promise.resolve(media.play()).catch(error);
        } catch (e) { error(e); }
      };
      media.src=c.src;
      media.load();
    } catch (e) { fail(e); }
  }
  timer=setInterval(tick,interval);
  tick();
  return {stop,tick};
}

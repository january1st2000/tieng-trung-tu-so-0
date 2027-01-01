// Dữ liệu và hàng đợi cùng nằm trong một lần ghi theo tài khoản.
{
  const T = globalThis.TT;
  const S = T.syncDemo = {};
  S.blank = () => ({state:T.blank(), runs:{}, branches:{}, deleted:{}, notes:{}, plans:{}});
  S.bucket = () => ({data:S.blank(), queue:[], cursor:0, last:null, consent:false});
  S.adapter = (disk, lock) => ({
    read(uid) {
      const raw = disk.getItem('sync5.demo.' + uid);
      return raw === null ? S.bucket() : JSON.parse(raw);
    },
    update(uid, change) {
      const key = 'sync5.demo.' + uid;
      return lock(key, () => {
        const next = this.read(uid);
        change(next);
        const raw = JSON.stringify(next);
        disk.setItem(key,raw);
        if (disk.getItem(key) !== raw) throw Error('Không xác nhận được lần lưu');
        return next;
      });
    }
  });
  S.guest = disk => {
    // createStore có thể tự di chuyển điểm cũ. Chỉ cho phép ghi trên bản sao.
    const copy = new Map();
    for (let i=0; i<disk.length; i++) {
      const k=disk.key(i);
      if (k?.startsWith('tieng-trung-')) copy.set(k,disk.getItem(k));
    }
    const store = T.createStore({
      get length(){return copy.size;},
      key:i=>[...copy.keys()][i],
      getItem:k=>copy.get(k)??null,
      setItem:(k,v)=>copy.set(k,String(v)),
      removeItem:k=>copy.delete(k)
    });
    if (store.damaged || !store.persistent) throw Error('Không đọc được bản khách');
    const file = store.pack();
    const body = JSON.stringify(file);
    const empty = JSON.stringify(file.state) === JSON.stringify(T.blank()) && !Object.keys(file.runs).length;
    if (!empty) {
      const check = store.check(body);
      if (!check.data || check.info.lost || JSON.stringify(check.data.runs)!==JSON.stringify(file.runs))
        throw Error('Bản sao không đọc lại đầy đủ');
    }
    return {body,empty,file};
  };
  S.backup = (disk,uid,guest) => {
    const key = 'sync5.before.' + uid;
    if (disk.getItem(key) === null) disk.setItem(key,guest.body);
    const saved = disk.getItem(key);
    const prior = JSON.parse(saved);
    if (JSON.stringify([prior.state,prior.runs]) !== JSON.stringify([guest.file.state,guest.file.runs])) throw Error('Bản khách khác bản đã lưu');
    guest.body = saved;
  };
}

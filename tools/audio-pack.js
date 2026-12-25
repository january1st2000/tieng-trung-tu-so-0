/* Nhúng vào js/pack.js khi đóng gói. INDEX ánh xạ tệp → [gói, byte đầu, độ dài].
 * Không tải MP3 khi mở trang. Máy chủ hỗ trợ Range chỉ gửi đúng một đoạn. */
const packs = new Map(), clips = new Map(), loading = new Map();
const remember = (cache, key, value, limit, release) => {
  cache.delete(key);
  cache.set(key, value);
  if (cache.size > limit) {
    const oldest = cache.keys().next().value;
    release?.(cache.get(oldest));
    cache.delete(oldest);
  }
  return value;
};
const load = async ([name, at, size]) => {
  const end = at + size - 1;
  let pack = packs.get(name);
  if (!pack) {
    const res = await fetch('audio/' + name + '.mp3', { headers: { Range: `bytes=${at}-${end}` } });
    if (res.status === 206) {
      const range = res.headers.get('Content-Range'), clip = await res.blob();
      if (!range?.startsWith(`bytes ${at}-${end}/`) || clip.size !== size) throw Error('Sai đoạn âm thanh');
      return clip.slice(0, size, 'audio/mpeg');
    }
    if (res.status !== 200) throw Error('Không tải được gói âm thanh');
    pack = await res.blob();
  }
  if (pack.size <= end) throw Error('Gói âm thanh bị thiếu');
  remember(packs, name, pack, 3);
  return pack.slice(at, end + 1, 'audio/mpeg');
};
globalThis.TT.PACK = {
  url(file) {
    if (!Object.hasOwn(INDEX, file)) return Promise.reject(Error(file));
    if (clips.has(file)) return remember(clips, file, clips.get(file), 32);
    if (!loading.has(file)) {
      const pending = load(INDEX[file]).then(clip =>
        remember(clips, file, URL.createObjectURL(clip), 32, url => URL.revokeObjectURL(url)));
      loading.set(file, pending.finally(() => loading.delete(file)));
    }
    return loading.get(file);
  },
};

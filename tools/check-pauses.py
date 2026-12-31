"""Tìm câu mà giọng máy ngắt vào giữa một từ, ví dụ đọc 上网 thành “上 … 网”.
  node tools/audio-list.js > audio-list.json
  python tools/check-pauses.py audio-list.json <sherpa-onnx-sense-voice…> [phần/số phần]
Từ là cụm viết liền trong bài. Chỗ lặng được đo từ sóng âm, vị trí từng tiếng lấy từ máy nghe chép nên có thể lệch chừng 0,1 giây.
Tiếng sau mở đầu bằng âm vang (w, y, m, n, l, r) hoặc nguyên âm thì hai tiếng phải nối liền, nên chỗ này còn đo độ tụt tiếng: tụt từ 20 dB trở lên thì in là NGHI,
dù quãng lặng rất ngắn. Đây chưa phải là lỗi: trong 151 chỗ như vậy ở từ do người thật đọc (Audio-CMN), trung vị là 8 dB nhưng 17 chỗ cũng tụt từ 20 dB. Cần người nghe.
Khoảng khép miệng ngắn trước b, p, d, t, g, k, j, q, zh, ch, z, c là tự nhiên nên chỉ báo khi dài hơn. Đây là máy đo, không thay người nghe.
Cần: ffmpeg, pip install sherpa-onnx numpy
"""
import json, re, subprocess, sys, unicodedata
from pathlib import Path
import numpy as np, sherpa_onnx

root, lst, asr = Path(__file__).resolve().parent.parent, json.load(open(sys.argv[1], encoding="utf8"))["sent"], Path(sys.argv[2])
part, parts = map(int, (sys.argv[3] if len(sys.argv) > 3 else "1/1").split("/"))
ear = sherpa_onnx.OfflineRecognizer.from_sense_voice(model=str(asr / "model.int8.onnx"), tokens=str(asr / "tokens.txt"), num_threads=1, language="zh", use_itn=False)
HAN, pad, LONG, STOP, DROP = "[\u4e00-\u9fff]", np.zeros(8000, np.float32), 0.10, 0.17, 20

def pauses(x):  # các quãng lặng nằm giữa câu, tính bằng giây
    e = np.array([np.sqrt(np.mean(x[i:i + 160] ** 2)) for i in range(0, len(x) - 160, 160)])
    line = "".join("01"[int(v < e.max() * .03)] for v in e)
    return [(m.start() / 100, m.end() / 100) for m in re.finditer("1+", line) if m.start() > 5 and m.end() < len(line) - 5 and m.end() - m.start() >= LONG * 100]

def drop(x, a, b):  # tiếng tụt sâu nhất ở khoảng giữa hai giây a và b, so với hai bên, tính bằng dB
    e = [np.sqrt(np.mean(x[i:i + 320] ** 2)) + 1e-5 for i in range(max(0, int(a * 16000)), min(len(x) - 320, int(b * 16000)), 80)]
    return max((20 * np.log10(min(max(e[:i + 1]), max(e[i:])) / e[i]) for i in range(len(e))), default=0)

# Tách như tools/build-audio.py: thử tiếng dài trước, để shàngwǎng ra shàng + wǎng, không ra shà + ng…
SYL = re.compile(r"(zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw])?([iu]?ang|i?ong|[ieo]ng|[iuv]?an|i?ao|u?ai|[ei]n|[uv]n|ei|ou|i[aeu]|u[aoie]|ve|er|[aoeiuv])")
flat = lambda py: re.sub("[\u0300\u0301\u0304\u030c]", "", unicodedata.normalize("NFD", py.lower())).replace("u\u0308", "v")
def onsets(py, n):  # âm đầu của từng tiếng trong một từ có n chữ; không tách được thì trả về None
    def cut(t, n):
        if n == 1: m = SYL.fullmatch(t); return m and [m[1] or ""]
        for k in range(min(len(t) - 1, 6), 0, -1):
            if (m := SYL.fullmatch(t[:k])) and (r := cut(t[k:].lstrip("'"), n - 1)): return [m[1] or ""] + r
    return cut(re.sub("[^a-z']", "", flat(py).replace("’", "'")), n)

def closed(s, k):  # tiếng thứ k của từ có mở đầu bằng âm khép miệng không; không tách được thì coi như có
    return not s or bool(re.match("zh|ch|[bpdtgkjqzc]", s[k]))

bad = odd = skip = 0
for at, (key, v) in enumerate(lst.items()):
    if at % parts != part - 1: continue
    x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", str(root / f"audio/cau/{key}.mp3"), "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32)
    gaps = pauses(x)
    said = [(k, w, o) for w, p in zip(v["zh"].split(" "), v["py"].split(" ")) for n in [len(re.findall(HAN, w))] if n for o in [onsets(p, n)] for k in range(n)]
    smooth = [i for i, (k, _, o) in enumerate(said) if k and o and re.match("[wymnlr]?$", o[k])]
    if not gaps and not smooth: continue
    s = ear.create_stream(); s.accept_waveform(16000, np.concatenate([pad, x, pad])); ear.decode_stream(s)
    at = [t - .5 for c, t in zip(s.result.tokens, s.result.timestamps) if re.match(HAN, c)]
    if len(at) != len(said):
        if not gaps: continue
        skip += 1; print("KHÔNG ĐO ĐƯỢC", key, v["text"], s.result.text, flush=True); continue
    hit = {}
    for a, b in gaps:
        i = min(range(len(at)), key=lambda i: abs(at[i] - b)); k, _, o = said[i]
        if k and b - a >= (STOP if closed(o, k) else LONG): hit[i] = f"lặng {b - a:.2f} giây"
    for i in smooth:
        d = drop(x, at[i - 1], min(at[i] + .2, at[i + 1] if i + 1 < len(at) else 99))
        if d >= DROP and i not in hit: odd += 1; print(f"NGHI TỤT TIẾNG {key} {v['text']} [{said[i][1]}] tụt {d:.0f} dB", flush=True)
    for i, why in hit.items(): bad += 1; print(f"NGẮT GIỮA TỪ {key} {v['text']} [{said[i][1]}] {why}", flush=True)
print(f"phần {part}/{parts}: {bad} chỗ ngắt giữa từ, {odd} chỗ nghi tụt tiếng, {skip} câu không đo được")

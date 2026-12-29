"""Tìm câu mà giọng máy ngắt vào giữa một từ, ví dụ đọc 上网 thành “上 … 网”.
  node tools/audio-list.js > audio-list.json
  python tools/check-pauses.py audio-list.json <sherpa-onnx-sense-voice…> [phần/số phần]
Từ là cụm viết liền trong bài. Chỗ lặng được đo từ sóng âm, vị trí từng tiếng lấy từ máy nghe chép nên có thể lệch chừng 0,1 giây.
Khoảng khép miệng ngắn trước b, p, d, t, g, k, j, q, zh, ch, z, c là tự nhiên nên chỉ báo khi dài hơn. Đây là máy đo, không thay người nghe.
Cần: ffmpeg, pip install sherpa-onnx numpy
"""
import json, re, subprocess, sys
from pathlib import Path
import numpy as np, sherpa_onnx

root, lst, asr = Path(__file__).resolve().parent.parent, json.load(open(sys.argv[1], encoding="utf8"))["sent"], Path(sys.argv[2])
part, parts = map(int, (sys.argv[3] if len(sys.argv) > 3 else "1/1").split("/"))
ear = sherpa_onnx.OfflineRecognizer.from_sense_voice(model=str(asr / "model.int8.onnx"), tokens=str(asr / "tokens.txt"), num_threads=1, language="zh", use_itn=False)
HAN, pad, LONG, STOP = "[\u4e00-\u9fff]", np.zeros(8000, np.float32), 0.10, 0.17

def pauses(x):  # các quãng lặng nằm giữa câu, tính bằng giây
    e = np.array([np.sqrt(np.mean(x[i:i + 160] ** 2)) for i in range(0, len(x) - 160, 160)])
    line = "".join("01"[int(v < e.max() * .03)] for v in e)
    return [(m.start() / 100, m.end() / 100) for m in re.finditer("1+", line) if m.start() > 5 and m.end() < len(line) - 5 and m.end() - m.start() >= LONG * 100]

def closed(py, k):  # tiếng thứ k của từ có mở đầu bằng âm khép miệng không; không tách được thì coi như có
    s = re.findall(r"(zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw])?[^bpmfdtlhjqxzcsyw\s’']+?(?=(?:zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw])[^bpmfdtlhjqxzcsyw]|$)", py)
    return k >= len(s) or bool(re.match("zh|ch|[bpdtgkjqzc]", s[k]))

bad = skip = 0
for n, (key, v) in enumerate(lst.items()):
    if n % parts != part - 1: continue
    x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", str(root / f"audio/cau/{key}.mp3"), "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32)
    gaps = pauses(x)
    if not gaps: continue
    s = ear.create_stream(); s.accept_waveform(16000, np.concatenate([pad, x, pad])); ear.decode_stream(s)
    at = [t - .5 for c, t in zip(s.result.tokens, s.result.timestamps) if re.match(HAN, c)]
    said = [(k, w, p) for w, p in zip(v["zh"].split(" "), v["py"].split(" ")) for k, _ in enumerate(re.findall(HAN, w))]
    if len(at) != len(said): skip += 1; print("KHÔNG ĐO ĐƯỢC", key, v["text"], s.result.text, flush=True); continue
    for a, b in gaps:
        k, w, p = said[min(range(len(at)), key=lambda i: abs(at[i] - b))]
        if k and b - a >= (STOP if closed(p, k) else LONG): bad += 1; print(f"NGẮT GIỮA TỪ {key} {v['text']} [{w}] lặng {b - a:.2f} giây", flush=True)
print(f"phần {part}/{parts}: {bad} chỗ ngắt giữa từ, {skip} câu không đo được")

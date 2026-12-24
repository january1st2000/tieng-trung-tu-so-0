"""Kiểm tra kỹ thuật mọi file âm thanh: giải mã được không, dài bao nhiêu, có bị cắt cụt, vỡ tiếng, khoảng lặng lạ, to nhỏ có đều không.
  node tools/audio-list.js > list.json && python tools/check-audio.py list.json [ket-qua.json]
Đây chỉ là kiểm tra tín hiệu, KHÔNG phải kiểm tra phát âm. Cần: ffmpeg, pip install numpy
"""
import json, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import numpy as np
RATE, HOP = 24000, 240  # khung 10 ms
root = Path(__file__).resolve().parent.parent / "audio"
lst = json.load(open(sys.argv[1]))

def look(f):
    p = subprocess.run(["ffmpeg", "-v", "error", "-xerror", "-i", str(f), "-f", "f32le", "-ac", "1", "-ar", str(RATE), "-"], capture_output=True)
    x = np.frombuffer(p.stdout, np.float32)
    if p.returncode or p.stderr or len(x) < RATE // 10: return {"file": f"{f.parent.name}/{f.name}", "hong": p.stderr.decode()[:200] or "quá ngắn"}
    n = len(x) // HOP; db = 20 * np.log10(np.sqrt((x[:n * HOP].reshape(n, HOP) ** 2).mean(1)) + 1e-9)
    loud = np.where(db > -45)[0]
    if not len(loud): return {"file": f"{f.parent.name}/{f.name}", "hong": "im lặng"}
    gap = np.diff(loud).max() if len(loud) > 1 else 0
    voiced = db[db > db.max() - 20]
    return {"file": f"{f.parent.name}/{f.name}", "giay": len(x) / RATE, "dau": loud[0] / 100, "cuoi": (n - 1 - loud[-1]) / 100, "lang": gap / 100, "dinh": float(20 * np.log10(np.abs(x).max() + 1e-9)), "to": float(10 * np.log10((10 ** (voiced / 10)).mean())), "ria": float(max(db[0], db[-1])), "byte": f.stat().st_size}

files = sorted(root.glob("*/*.mp3"))
with ThreadPoolExecutor(4) as ex: R = list(ex.map(look, files))
if len(sys.argv) > 2: json.dump(R, open(sys.argv[2], "w"), ensure_ascii=False)
ok = [r for r in R if "hong" not in r]
print(len(R), "file, giải mã lỗi:", [r for r in R if "hong" in r])
han = {f"cau/{k}.mp3": sum("\u4e00" <= c <= "\u9fff" for c in v["text"]) for k, v in lst["sent"].items()}
for name, bad in {
    "đỉnh trên -0,1 dB (có thể vỡ tiếng)": [r for r in ok if r["dinh"] > -.1],
    "lặng đầu trên 0,3 giây": [r for r in ok if r["dau"] > .3], "lặng cuối trên 0,5 giây": [r for r in ok if r["cuoi"] > .5],
    "khoảng lặng giữa câu trên 1,2 giây": [r for r in ok if r["lang"] > 1.2],
    "mép file còn to, có thể bị cắt cụt": [r for r in ok if r["ria"] > -25],
    "đọc nhanh hơn 6 chữ mỗi giây hoặc chậm hơn 1,5": [r for r in ok if r["file"] in han and not 1.5 <= han[r["file"]] / r["giay"] <= 6],
}.items(): print(f"{name}: {len(bad)}", [r["file"] for r in bad[:12]])
for d in ("tu", "am", "cau"):
    g = [r for r in ok if r["file"].startswith(d + "/")]; t = np.array([r["to"] for r in g]); s = np.array([r["giay"] for r in g]); m = np.median(t)
    far = [r["file"] for r in g if abs(r["to"] - m) > 6]
    print(f"{d}: {len(g)} file, dài {s.min():.2f} đến {s.max():.2f} giây (giữa {np.median(s):.2f}), độ to giữa {m:.1f} dB, lệch trên 6 dB: {len(far)}", far[:10])

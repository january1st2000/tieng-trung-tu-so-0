"""Ghi lại mỗi tiếng trong câu mẫu bắt đầu ở giây nào, để phần luyện nói biết đang so tiếng nào.
  node tools/marks-list.js > marks-list.json
  python tools/build-marks.py marks-list.json <sherpa-onnx-sense-voice…>
Mốc lấy từ máy nghe chép SenseVoice. Câu nào máy nghe không đủ số tiếng thì bỏ, màn hình sẽ chỉ so cả câu chứ không nhận xét từng tiếng.
Cần: ffmpeg, pip install sherpa-onnx numpy
"""
import json, re, subprocess, sys
from pathlib import Path
import numpy as np, sherpa_onnx

root, lst, asr = Path(__file__).resolve().parent.parent, json.load(open(sys.argv[1], encoding="utf8")), Path(sys.argv[2])
ear = sherpa_onnx.OfflineRecognizer.from_sense_voice(model=str(asr / "model.int8.onnx"), tokens=str(asr / "tokens.txt"), num_threads=4, language="zh", use_itn=False)
pad, out, lost = np.zeros(8000, np.float32), {}, []
for f, v in lst.items():
    w = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", str(root / f), "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32)
    s = ear.create_stream(); s.accept_waveform(16000, np.concatenate([pad, w, pad])); ear.decode_stream(s)
    got = [(t, x - 0.5) for t, x in zip(s.result.tokens, s.result.timestamps) if re.match("[\u4e00-\u9fff]", t)]
    if len(got) > len(v["zh"]): got = [g for g in got if g[0] != "儿"]  # 哪儿 là một tiếng
    key = f[6:-4]
    if len(got) == len(v["zh"]): out[key] = [max(0, round(x * 100)) for _, x in got]
    else: lost.append(("".join(v["zh"]), s.result.text))
body = ",\n".join(f'  "{k}": "{" ".join(map(str, m))}"' for k, m in sorted(out.items()))
(root / "js/speech-marks.js").write_text("/* Sinh tự động bởi tools/build-marks.py: mỗi tiếng trong câu mẫu bắt đầu ở phần trăm giây nào. */\nglobalThis.TT.MARKS = {\n" + body + "\n};\n", encoding="utf8")
print(len(out), "câu có mốc;", len(lost), "câu bỏ:", lost[:10])

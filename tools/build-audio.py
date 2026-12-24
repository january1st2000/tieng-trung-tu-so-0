"""Tạo toàn bộ âm thanh. Chạy 4 tiến trình song song.
  node tools/audio-list.js > list.json
  python tools/build-audio.py list.json <thư mục audio-cmn> <kokoro-multi-lang-v1_1> <sherpa-onnx-sense-voice…>
Từ và âm tiết: Audio-CMN (CC BY-SA 4.0). Câu và từ còn thiếu: Kokoro v1.1-zh qua sherpa-onnx (Apache 2.0).
Kokoro đôi khi thêm tiếng thừa ở đầu, cuối câu ngắn, nên câu nào cũng được máy nghe lại; lệch thì thử giọng khác.
Cần: ffmpeg, pip install sherpa-onnx soundfile numpy
"""
import json, re, subprocess, sys, tempfile, unicodedata
from concurrent.futures import ProcessPoolExecutor, ThreadPoolExecutor
from pathlib import Path
import numpy as np, sherpa_onnx, soundfile as sf

lst, cmn, kok, asr = json.load(open(sys.argv[1])), Path(sys.argv[2]) / "64k", Path(sys.argv[3]), Path(sys.argv[4])
out = Path(__file__).resolve().parent.parent / "audio"
VOICES = {"A": [25, 30, 8, 5, 18], "B": [60, 64, 59, 98, 90]}  # A: nữ, B: nam; giọng đầu là giọng chính

tts = ear = None
def load():
    global tts, ear
    m = sherpa_onnx.OfflineTtsKokoroModelConfig(
        model=str(kok / "model.onnx"), voices=str(kok / "voices.bin"), tokens=str(kok / "tokens.txt"),
        lexicon=f"{kok}/lexicon-us-en.txt,{kok}/lexicon-zh.txt", data_dir=str(kok / "espeak-ng-data"), dict_dir=str(kok / "dict"))
    tts = sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(kokoro=m, num_threads=1)))
    ear = sherpa_onnx.OfflineRecognizer.from_sense_voice(
        model=str(asr / "model.int8.onnx"), tokens=str(asr / "tokens.txt"), num_threads=1, language="zh", use_itn=False)

TRIM = "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.12,areverse"

def encode(src, dst, extra=""):
    dst.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(src), "-af", f"{TRIM},{extra}loudnorm=I=-18:TP=-2,aresample=24000",
                    "-ac", "1", "-b:a", "48k", "-map_metadata", "-1", str(dst)], check=True)

plain = lambda t: re.sub(r"[^\u4e00-\u9fff]", "", t).replace("她", "他")
def hear(w, rate):
    pad = np.zeros(7000, np.float32)
    s = ear.create_stream(); s.accept_waveform(rate, np.concatenate([pad, w, pad])); ear.decode_stream(s)
    return plain(s.result.text)

def say(job):
    text, dst, who = job
    first, heard = None, []
    for v in VOICES[who]:
        a = tts.generate(text if text[-1] in "。！？" else text + "。", sid=v, speed=1.0)
        w = np.array(a.samples, np.float32); h = hear(w, a.sample_rate)
        if first is None: first = w
        if h == plain(text): break
        heard.append(h)
    else: w = first
    with tempfile.NamedTemporaryFile(suffix=".wav") as f:
        sf.write(f.name, w, a.sample_rate); encode(f.name, dst, "atempo=0.88,")
    return text, len(heard), heard if len(heard) == len(VOICES[who]) else None

key = lambda zh: "-".join(f"{ord(c):x}" for c in zh)
TONES = {"\u0304": 1, "\u0301": 2, "\u030c": 3, "\u0300": 4}
def syl(py):  # 'hǎo' → 'hao3'
    tone, s = 5, ""
    for c in unicodedata.normalize("NFD", py.lower()):
        if c in TONES: tone = TONES[c]
        else: s += "v" if c == "\u0308" else c
    return f"{s}{tone}"

if __name__ == "__main__":
    copy = [(cmn / "syllabs" / f"cmn-{s}.mp3", out / "am" / f"{s}.mp3") for s in lst["syls"]]
    jobs = [(v["text"], out / "cau" / f"{k}.mp3", v["voice"]) for k, v in lst["sent"].items()]
    for w, py in lst["words"]:
        # Chữ đơn nhiều cách đọc (了, 和, 的…) nên lấy theo pinyin, không lấy theo chữ.
        src = cmn / "hsk" / f"cmn-{w}.mp3"
        if len(w) == 1 and (cmn / "syllabs" / f"cmn-{syl(py)}.mp3").exists(): src = cmn / "syllabs" / f"cmn-{syl(py)}.mp3"
        dst = out / "tu" / f"{key(w)}.mp3"
        if src.exists() and w != "这个": copy.append((src, dst))
        else: jobs.append((w, dst, "A"))
    with ThreadPoolExecutor(4) as ex: list(ex.map(lambda c: encode(*c), copy))
    with ProcessPoolExecutor(4, initializer=load) as ex:
        R = list(ex.map(say, jobs, chunksize=4))
    print(len(copy), "file người đọc,", len(jobs), "file Kokoro,", sum(1 for r in R if r[1]), "câu phải đổi giọng")
    for t, _, h in R:
        if h: print("CHƯA KHỚP", t, h)

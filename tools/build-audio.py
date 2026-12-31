"""Tạo các file âm thanh còn thiếu. Muốn làm lại file nào thì xóa file đó trước. Chạy 4 tiến trình song song.
  node tools/audio-list.js > list.json
  python tools/build-audio.py list.json <thư mục audio-cmn> <kokoro-multi-lang-v1_1> <sherpa-onnx-sense-voice…>
Từ và âm tiết: Audio-CMN (CC BY-SA 4.0). Nhớ tải đủ thư mục 64k: từ nào thiếu file ở đó sẽ bị đọc bằng máy, kém rõ. Câu và từ còn thiếu: Kokoro v1.1-zh qua sherpa-onnx (Apache 2.0).
Từ điển của Kokoro đọc sai vài chữ nhiều âm (教 jiào, 长 zhǎng) và bỏ thanh nhẹ, nên mỗi vế câu được nạp phát âm riêng, lấy từ pinyin của trang.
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

PICK = {"好。我收到了一封邮件！可以用银行卡吗？": 60, "他等了半天，急坏了。": 42, "可以用银行卡或手机买单。": 12, "哪儿便宜，咱们就去哪儿。": 50, "昨天开了一天的会，晚上公司有晚会。": 50, "怎样记词语最快？每个人的方法都不一样。": 12, "蛋糕被吃完了。": 48, "经理也唱了歌，他唱得有点儿难听，可是大家都很开心。": 30, "没有，我只能自己做饭。": 64, "是我姐姐和她爱人。他们夫妻结婚十年了。": 101, "行。你想吃什么？": 86, "他直到十二点才睡。": 12, "除了星期六以外，我每天都很忙。": 12, "王先生工作日很忙，不常做饭。": 52, "没有车了，我们只能走路回家。": 30, "没有。从去年起，我们就分开住了，她在上海生活。": 61, "那只能给酒店打电话了。": 80, "看来我明天要早一点儿去。": 60, "一般来说，夏天的水果更便宜。": 25, "真可爱！这个周末咱们一块儿去，怎么样？": 5, "我弟弟后年大学毕业。": 42, "大家都喜爱熊猫。": 12, "他们是去年结的婚。": 42, "我得了第二。": 30, "你看起来很累。": 12, "虽然他怕狗，可是他很喜爱猫。": 42, "李华身高不比我高，可是跑得很快。": 34, "我们是前年认识的。": 12, "每天放学以后，我们留学生一起练习对话。": 26, "最后，大树后面跑出来了一只小羊！": 47, "好。你觉得学数学难还是学外语难？": 72, "是，我是越南人，从初中开始学汉语。": 90, "山上跑下来了一只羊。": 3, "树后面跑出来了一只小狗。": 47, "网球比羽毛球还难。": 42, "他的身高是一米八。": 40, "他身高不比别人高，可是跳得最好。": 88, "这张照片看起来很旧。": 12, "这件上衣挺舒服的。": 3, "你看，前面走过来了一只大熊猫！": 7, "有。要加冰吗？": 37, "三班星期六下午游一个小时泳，星期一也有课。": 48, "他家没有那么远。": 12, "二班星期一和星期六打篮球。": 50, "都十二点了，他还没起床。": 50, "今天没有昨天那么热。": 12, "他快要吃饭了。": 12, "在爷爷奶奶家，那儿有很多鸟。": 90, "小心！": 3, "两天。": 45, "飞机几点起飞？": 15, "李华今天来吗？": 57, "网上": 5, "问问": 45, "我问问老师。": 45, "在家上网没意思。": 12, "两包牛奶多少钱？": 3, "但我可以上网看你们打球，这样也很有意思。": 42, "李华，我手疼，今天不能跟你们打篮球了。": 57, "阮明打开书包，书包里没有绿色的笔。": 15, "五楼。都八点了，你快上来吧！": 59}  # câu mà các giọng chính đọc chưa rõ, đã thử nhiều giọng để chọn
# Câu quá ngắn thì máy đọc méo: để máy nói cả “谢谢，晚安！” rồi cắt lấy phần sau chỗ ngắt.
CLIP = {"好吧！": ("谢谢，", 90), "晚安！": ("谢谢，", 90), "晚安": ("我知道了，", 30), "打包": ("我知道了，", 25), "五十": ("我知道了，", 8), "两只": ("我知道了，", 8)}
# Bản thu của 子 trong kho đọc đủ thanh ba (zǐ). Bài dạy 子 là đuôi ghép đọc nhẹ, nên cắt lấy tiếng sau trong bản thu của 桌子, từ giây 0,61.
TAIL = {"子": ("桌子", 0.61)}
HAN = re.compile("[\u4e00-\u9fff]")
TONES = {"\u0304": 1, "\u0301": 2, "\u030c": 3, "\u0300": 4}
def syl(py):  # 'hǎo' → 'hao3', không dấu là thanh 5
    tone, s = 5, ""
    for c in unicodedata.normalize("NFD", py.lower()).replace("u\u0308", "v"):
        if c in TONES: tone = TONES[c]
        else: s += c
    return f"{s}{tone}"

LEX = {}
for l in open(kok / "lexicon-zh.txt", encoding="utf8"):
    p = l.split()
    if p: LEX.setdefault(p[0], p[1:])
def groups(ps):  # tách chuỗi âm của từ điển thành từng âm tiết, mỗi âm tiết kết thúc bằng số thanh
    out, cur = [], []
    for p in ps:
        cur.append(p)
        if p in "12345": out.append(cur); cur = []
    return out
def engine(text):  # máy sẽ đọc ra sao nếu không can thiệp: ghép cụm dài nhất
    out, i = [], 0
    while i < len(text):
        n = next(n for n in range(min(10, len(text) - i), 0, -1) if text[i:i + n] in LEX)
        out += groups(LEX[text[i:i + n]]); i += n
    return out

SYL = re.compile(r"(zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw])?([iu]?ang|i?ong|[ieo]ng|[iuv]?an|ang|i?ao|u?ai|[ei]n|[uv]n|ei|ou|i[aeu]|u[aoie]|ve|er|[aoeiuv])[1-5]")
def split(py, n):  # 'gōngsī', 2 → ['gōng', 'sī']
    if n == 1: return [py] if SYL.fullmatch(syl(py)) else None
    for k in range(min(len(py) - 1, 6), 0, -1):
        if SYL.fullmatch(syl(py[:k])) and (r := split(py[k:].lstrip("’'"), n - 1)): return [py[:k]] + r
# Chữ có cách đọc khác hẳn từ điển, chọn theo pinyin của câu: 长 cháng (từ điển ghi zhǎng), 教 jiāo, 还 huán.
FIX = {("长", "chang"): ["ㄔ", "ㄤ"], ("银行卡", "hang"): ["ㄏ", "ㄤ"], ("教", "jiao"): ["ㄐ", "要"], ("还", "huan"): ["ㄏ", "万"], ("地", "di"): ["ㄉ", "ㄧ"], ("得", "dei"): ["ㄉ", "ㄟ"], ("觉", "jiao"): ["ㄐ", "要"]}

def phones(zh, py):  # mỗi vế câu → (chữ, chuỗi âm đúng theo pinyin)
    out, cur, ph = [], "", []
    for t, p in zip(zh.split(" "), py.split(" ")):
        w = "".join(HAN.findall(t)); erhua = len(w) > 1 and w[-1] == "儿" and p[-1] == "r" and not p.endswith("ér")
        g = [list(x) for x in groups(LEX.get(w) or [a for c in (w[:-1] if erhua else w) for a in LEX[c]])]
        if erhua and w not in LEX: g[-1].insert(-1, "R")
        s = split(p[:-1] if erhua else p, len(g))
        assert s, f"không tách được âm tiết: {w} {p}"
        for x, y, c in zip(g, s, w):
            if (w, syl(y)[:-1]) in FIX: x[:-1] = FIX[w, syl(y)[:-1]]
            if c != "个": x[-1] = syl(y)[-1]
        for a, b in zip(g, g[1:]):
            if a[-1] == b[-1] == "3": a[-1] = "2"  # hai thanh 3 liền nhau trong một từ
        cur += w; ph += g
        if not HAN.match(t[-1]): out.append((cur, ph)); cur, ph = "", []
    if cur: out.append((cur, ph))
    for text, ph in out:  # giữ biến thanh 3-3 giữa các từ mà từ điển đã có, như 你好
        for i, e in enumerate(engine(text) if not ("儿" in text) else []):
            if e[-1] == "2" and ph[i][-1] == "3" and i + 1 < len(ph) and ph[i + 1][-1] == "3": ph[i][-1] = "2"
    return out

def clash(pairs):  # từ một chữ: mỗi âm tiết của trang phải ứng với đúng một chuỗi âm và ngược lại. 地 dì đọc thành “de” là lộ ở đây
    to, back = {}, {}
    for zh, py in pairs:
        ph = [g for _, x in phones(zh, py) for g in x]; i = 0
        for t, p in zip(zh.split(" "), py.split(" ")):
            w = "".join(HAN.findall(t)); n = len(w) - (len(w) > 1 and w[-1] == "儿" and p[-1] == "r" and not p.endswith("ér") and w not in LEX or len(groups(LEX.get(w, []))) == len(w) - 1)
            if len(w) == 1: a, b = syl(p)[:-1], " ".join(ph[i][:-1]); to.setdefault(a, {}).setdefault(b, t); back.setdefault(b, {}).setdefault(a, t)
            i += n
        assert i == len(ph), (zh, i, len(ph))
    return {k: v for m in (to, back) for k, v in m.items() if len(v) > 1 and set(v) != {"shui", "shei"}}  # 谁: shéi và shuí đều đúng chuẩn, máy đọc shuí

def lexicon():  # từ điển gốc, thêm phát âm riêng cho từng vế
    bad = clash([(v["zh"], v["py"]) for v in lst["sent"].values()])
    if bad: sys.exit(f"Giọng máy đọc khác pinyin, thêm vào FIX: {bad}")
    own = {}
    for zh, py in [(v["zh"], v["py"]) for v in lst["sent"].values()] + [(w, p.replace(" ", "")) for w, p in lst["words"]]:
        for text, ph in phones(zh, py): own[text] = " ".join(a for g in ph for a in g)
    return own

tts = ear = None
def load(lexfile):
    global tts, ear
    m = sherpa_onnx.OfflineTtsKokoroModelConfig(
        model=str(kok / "model.onnx"), voices=str(kok / "voices.bin"), tokens=str(kok / "tokens.txt"),
        lexicon=f"{kok}/lexicon-us-en.txt,{lexfile}", data_dir=str(kok / "espeak-ng-data"), dict_dir=str(kok / "dict"))
    tts = sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(kokoro=m, num_threads=1)))
    ear = sherpa_onnx.OfflineRecognizer.from_sense_voice(
        model=str(asr / "model.int8.onnx"), tokens=str(asr / "tokens.txt"), num_threads=1, language="zh", use_itn=False)

TRIM = "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.12,areverse"

def encode(src, dst, extra="", start=0):
    dst.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-ss", str(start), "-i", str(src), "-af", f"{TRIM},{extra}loudnorm=I=-18:TP=-2,aresample=24000",
                    "-ac", "1", "-b:a", "48k", "-map_metadata", "-1", str(dst)], check=True)

plain = lambda t: re.sub(r"[^\u4e00-\u9fff]", "", t).replace("她", "他").replace("儿", "")  # 一块儿 máy hay chép thành 一块, không phải đọc sai
def hear(w, rate):
    pad = np.zeros(7000, np.float32)
    s = ear.create_stream(); s.accept_waveform(rate, np.concatenate([pad, w, pad])); ear.decode_stream(s)
    return plain(s.result.text)

def after_pause(w, rate):  # phần đứng sau chỗ im lặng dài nhất
    n = rate // 100; e = np.array([np.sqrt(np.mean(w[i:i + n] ** 2)) for i in range(0, len(w) - n, n)])
    gaps = [m.span() for m in re.finditer("1+", "".join("01"[int(x < max(e) * .03)] for x in e)) if m.start() > 5 and m.end() < len(e) - 8]
    a, b = max(gaps, key=lambda g: g[1] - g[0]); return w[max(0, b - 4) * n:]

def say(job):
    text, dst, who = job
    best, heard = None, []; pre, only = CLIP.get(text, ("", None))
    for v in [only] if only else ([PICK[text]] if text in PICK else []) + VOICES[who]:
        a = tts.generate(pre + (text if text[-1] in "。！？" else text + "。"), sid=v, speed=1.0)
        w = np.array(a.samples, np.float32)
        if pre: w = after_pause(w, a.sample_rate)
        h = hear(w, a.sample_rate)
        if h == plain(text): break
        # Không giọng nào khớp hẳn thì lấy bản ít lệch nhất: đủ số chữ trước, rồi tới số chữ khác nhau (thường chỉ là chữ đồng âm).
        off = abs(len(h) - len(plain(text))), sum(x != y for x, y in zip(h, plain(text)))
        if best is None or off < best[0]: best = off, w
        heard.append(h)
    else: w = best[1]
    with tempfile.NamedTemporaryFile(suffix=".wav") as f:
        sf.write(f.name, w, a.sample_rate); encode(f.name, dst, "atempo=0.88,")
    return text, len(heard), heard if best and w is best[1] else None

key = lambda zh: "-".join(f"{ord(c):x}" for c in zh)

if __name__ == "__main__":
    copy = [(cmn / "syllabs" / f"cmn-{s}.mp3", out / "am" / f"{s}.mp3") for s in lst["syls"]]
    jobs = [(v["text"], out / "cau" / f"{k}.mp3", v["voice"]) for k, v in lst["sent"].items() if v["text"] != "早！"]
    for w, py in lst["words"]:
        # Chữ đơn nhiều cách đọc (了, 和, 的…) nên lấy theo pinyin, không lấy theo chữ.
        # 得, 地 trong kho đọc là děi, dì; bài dạy trợ từ “de” nên dùng chung bản thu của 的.
        src = cmn / "hsk" / f"cmn-{'的' if w in '得地' and py == 'de' else w}.mp3"
        if len(w) == 1 and (cmn / "syllabs" / f"cmn-{syl(py)}.mp3").exists(): src = cmn / "syllabs" / f"cmn-{syl(py)}.mp3"
        # Bản thu của 这个 và 吧 (cmn-ba5) trong kho bị hỏng.
        dst = out / "tu" / f"{key(w)}.mp3"
        if w in TAIL: copy.append((cmn / "hsk" / f"cmn-{TAIL[w][0]}.mp3", dst, "", TAIL[w][1]))
        elif src.exists() and w not in ("这个", "吧"): copy.append((src, dst))
        else: jobs.append((w, dst, "A"))
    hi = next(((k, v) for k, v in lst["sent"].items() if v["text"] == "早！"), None)  # một tiếng: dùng bản thu người đọc
    if hi: copy.append((cmn / "syllabs" / "cmn-zao3.mp3", out / "cau" / f"{hi[0]}.mp3"))
    copy = [c for c in copy if not c[1].exists()]
    jobs = [j for j in jobs if not j[1].exists()]
    with ThreadPoolExecutor(4) as ex: list(ex.map(lambda c: encode(*c), copy))
    with tempfile.NamedTemporaryFile("w", suffix=".txt", encoding="utf8") as f:
        own = lexicon()
        f.write("".join(f"{w} {p}\n" for w, p in own.items()) + "".join(f"{w} {' '.join(p)}\n" for w, p in LEX.items() if w not in own)); f.flush()
        with ProcessPoolExecutor(4, initializer=load, initargs=(f.name,)) as ex:
            R = list(ex.map(say, jobs, chunksize=4))
    print(len(copy), "file người đọc,", len(jobs), "file Kokoro,", sum(1 for r in R if r[1]), "câu phải đổi giọng")
    for t, _, h in R:
        if h: print("CHƯA KHỚP", t, h)

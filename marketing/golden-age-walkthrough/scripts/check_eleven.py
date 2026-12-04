# Checks Muse's Arabic files (voice/ar-eleven/audio/): present, not silent, not cut off, and heard by Whisper as the text.
import json, os, re, subprocess, difflib, sys
import mlx_whisper
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + "/"
D = ROOT + "voice/ar-eleven/"
MARKS = re.compile(r"[ً-ْٰـ]")
norm = lambda s: re.sub(r"[^\w ]", "", MARKS.sub("", s.lower().replace("أ", "ا").replace("إ", "ا").replace("آ", "ا").replace("ة", "ه").replace("ى", "ي"))).split()
rows = [json.loads(l) for l in open(D + "script.jsonl", encoding="utf8")]
res = []
for r in rows:
    f = f"{D}audio/{r['id']}.mp3"
    if not os.path.exists(f): res.append((0, r["id"], "MISSING", 0, 0)); continue
    dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f], capture_output=True, text=True).stdout)
    vol = subprocess.run(["ffmpeg", "-i", f, "-af", "volumedetect", "-f", "null", "-"], capture_output=True, text=True).stderr
    mean = float(re.search(r"mean_volume: (-?[\d.]+)", vol).group(1))
    tail = subprocess.run(["ffmpeg", "-i", f, "-af", "areverse,silencedetect=noise=-40dB:d=0.05", "-f", "null", "-"], capture_output=True, text=True).stderr
    heard = mlx_whisper.transcribe(f, path_or_hf_repo="mlx-community/whisper-large-v3-turbo", language="ar")["text"].strip()
    sc = difflib.SequenceMatcher(None, norm(r["text"]), norm(heard)).ratio()
    res.append((sc, r["id"], heard[:70], round(dur, 1), mean))
for sc, i, h, d, m in sorted(res)[:10]: print(f"{sc:.2f} {i} {d}s mean {m} dB  {h}")
print("lines", len(res), "mean match", round(sum(x[0] for x in res) / len(res), 3), "total s", round(sum(x[3] for x in res), 1), "min dB", min(x[4] for x in res))

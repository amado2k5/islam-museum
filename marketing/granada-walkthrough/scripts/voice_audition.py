# Renders one test line with several Kokoro American male voices and measures each: median pitch (a plain
# autocorrelation tracker over voiced frames), pitch spread and speaking rate. Used to choose the English narrator
# (README, "Voices"); the agent that made the choice cannot listen, so it chose by these numbers and Kokoro's own grades.
#   $KOKORO_PY scripts/voice_audition.py [voice ...]      (writes scratch/audition/<voice>.wav and audition.json)
import json, os, sys
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + "/"
CACHE = os.path.expanduser("~/.cache/hyperframes/tts/")
LINE = "This is Granada in the year fourteen seventy-five, and for one year this valley is yours to look after."
voices = sys.argv[1:] or ["am_puck", "am_michael", "am_liam", "am_echo", "am_fenrir"]
out = f"{ROOT}scratch/audition/"
os.makedirs(out, exist_ok=True)
k = Kokoro(CACHE + "models/kokoro-v1.0.onnx", CACHE + "voices/voices-v1.0.bin")

def pitch(a, sr):
    fr, hop, f0 = int(0.04 * sr), int(0.01 * sr), []
    for i in range(0, len(a) - fr, hop):
        x = a[i:i + fr] - a[i:i + fr].mean()
        if np.sqrt((x * x).mean()) < 0.02: continue
        c = np.correlate(x, x, "full")[fr - 1:]
        lo, hi = int(sr / 300), int(sr / 70)
        j = lo + int(np.argmax(c[lo:hi]))
        if c[j] > 0.45 * c[0]: f0.append(sr / j)
    f0 = np.array(f0)
    return float(np.median(f0)), float(np.percentile(f0, 90) - np.percentile(f0, 10))

res = {}
for v in voices:
    a, sr = k.create(LINE, voice=v, speed=1.0, lang="en-us")
    sf.write(f"{out}{v}.wav", a, sr)
    med, spread = pitch(np.asarray(a, dtype=np.float64), sr)
    res[v] = {"median_hz": round(med), "spread_hz": round(spread), "seconds": round(len(a) / sr, 2), "wpm": round(len(LINE.split()) / (len(a) / sr) * 60)}
    print(v, res[v], flush=True)
json.dump({"line": LINE, "voices": res}, open(f"{out}audition.json", "w"), indent=1)

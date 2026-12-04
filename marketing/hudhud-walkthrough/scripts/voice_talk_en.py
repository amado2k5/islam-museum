# The rooms' conversations in English, voiced locally with Kokoro (Apache-2.0): one stock voice per kind of speaker.
#   $KOKORO_PY scripts/voice_talk_en.py
import json, os, subprocess, sys, hashlib
import soundfile as sf
from kokoro_onnx import Kokoro
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from talk_voices import kinds, ROOT
CACHE = os.path.expanduser("~/.cache/hyperframes/tts/")
k = Kokoro(CACHE + "models/kokoro-v1.0.onnx", CACHE + "voices/voices-v1.0.bin")
# voice (or blend), lift in semitones
V = {
    "hudhud": ({"af_heart": 0.6, "af_bella": 0.4}, 4.0),
    "record": ("bf_emma", 0.0),
    "cat": ("af_jessica", 5.0),
    "scholar_f": ("af_nicole", 0.0),
    "child_girl": ("af_sky", 4.0),
    "child_boy": ("am_puck", 3.0),
    "adult": ("bm_daniel", 0.0),
}
SCHOLARS = ["am_michael", "bm_george", "am_onyx", "bm_lewis", "am_eric", "am_adam"]
def style(v):
    return sum(k.get_voice_style(n) * w for n, w in v.items()) if isinstance(v, dict) else v
out = f"{ROOT}voice/en/"
os.makedirs(out, exist_ok=True)
for line, kd, who in kinds("en"):
    path = f"{out}{line['id']}.wav"
    if os.path.exists(path): continue
    if kd == "scholar_m":
        v, lift = SCHOLARS[int(hashlib.sha1(who.encode()).hexdigest(), 16) % len(SCHOLARS)], 0.0
    else:
        v, lift = V[kd]
    audio, sr = k.create(line["text"], voice=style(v), speed=1.0, lang="en-us")
    raw = path + ".raw.wav"
    sf.write(raw, audio, sr)
    r = 2 ** (lift / 12)
    af = (f"asetrate={sr}*{r:.6f},aresample=48000,atempo={1 / r:.6f}," if lift else "aresample=48000,") + \
         "silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-af", af, path], check=True)
    os.remove(raw)
    print(line["id"], kd, flush=True)

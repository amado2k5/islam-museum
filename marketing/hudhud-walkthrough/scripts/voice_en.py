# The English narrator: Kokoro (Apache-2.0) on this machine, one file per line of script/en.json.
#   ../game-walkthrough/.venv-kokoro/bin/python scripts/voice_en.py [line ids...]
# The same blend as the five daily-game films (af_heart 60%, af_bella 40%), read at the model's pace and lifted 4
# semitones (pitch and formants together, by resampling), which moves the median pitch from about 200 Hz to about
# 255 Hz, the range of a girl of about ten. Kokoro has no child voice; this is the youngest natural sound it gives
# (README, "Voices"). It is synthetic; every film says so on its end card and in its description.
import json, subprocess, sys, os
import soundfile as sf
from kokoro_onnx import Kokoro

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + "/"
CACHE = os.path.expanduser("~/.cache/hyperframes/tts/")
BLEND = {"af_heart": 0.6, "af_bella": 0.4}
SPEED, LIFT = 1.0, 4.0  # LIFT in semitones

only = set(sys.argv[1:])
script = json.load(open(f"{ROOT}script/en.json"))
k = Kokoro(CACHE + "models/kokoro-v1.0.onnx", CACHE + "voices/voices-v1.0.bin")
style = sum(k.get_voice_style(v) * w for v, w in BLEND.items())
out = f"{ROOT}voice/en/"
os.makedirs(out, exist_ok=True)
r = 2 ** (LIFT / 12)
for line in script["lines"]:
    if only and line["id"] not in only:
        continue
    if not only and os.path.exists(f"{out}{line['id']}.wav"):
        continue
    audio, sr = k.create(line.get("say", line["show"]), voice=style, speed=line.get("speed", SPEED), lang="en-us")
    raw = f"{out}{line['id']}.raw.wav"
    sf.write(raw, audio, sr)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-af",
                    f"asetrate={sr}*{r:.6f},aresample=48000,atempo={1 / r:.6f},"
                    "silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse",
                    f"{out}{line['id']}.wav"], check=True)
    os.remove(raw)
    print(line["id"], "ok", flush=True)

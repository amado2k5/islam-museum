# The player's voice: Kokoro (Apache-2.0) on this machine, one file per line of script/<game>.json.
#   .venv-kokoro/bin/python scripts/voice.py <game> [line ids...]
# The voice is a blend of two of Kokoro's American English voices (af_heart 60%, af_bella 40%), read a little quicker
# than the model's pace and lifted 1.3 semitones, so that it sounds like a young teenager rather than an adult
# presenter. It is synthetic; every film says so on its end card and in its description (README, "Voice").
import json, subprocess, sys, os
import soundfile as sf
from kokoro_onnx import Kokoro

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + "/"
CACHE = os.path.expanduser("~/.cache/hyperframes/tts/")
BLEND = {"af_heart": 0.6, "af_bella": 0.4}
SPEED, LIFT = 1.05, 1.3  # LIFT in semitones

game, only = sys.argv[1], set(sys.argv[2:])
script = json.load(open(f"{ROOT}script/{game}.json"))
k = Kokoro(CACHE + "models/kokoro-v1.0.onnx", CACHE + "voices/voices-v1.0.bin")
style = sum(k.get_voice_style(v) * w for v, w in BLEND.items())
out = f"{ROOT}voice/{game}/"
os.makedirs(out, exist_ok=True)
r = 2 ** (LIFT / 12)
for line in script["lines"]:
    if only and line["id"] not in only:
        continue
    audio, sr = k.create(line.get("say", line["show"]), voice=style, speed=line.get("speed", SPEED), lang="en-us")
    raw = f"{out}{line['id']}.raw.wav"
    sf.write(raw, audio, sr)
    # The lift: resampled up and slowed back to the same length, then trimmed of leading and trailing silence.
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-af",
                    f"asetrate={sr}*{r:.6f},aresample=48000,atempo={1 / r:.6f},"
                    "silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse",
                    f"{out}{line['id']}.wav"], check=True)
    os.remove(raw)
    print(line["id"], "ok")

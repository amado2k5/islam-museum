# The English narrator: Kokoro v1.0 (Apache-2.0) on this machine, one file per line of script/en.json.
#   $KOKORO_PY scripts/voice_en.py [line ids...]      (a Python with kokoro-onnx and soundfile, as ../game-walkthrough's .venv-kokoro)
# The founder asked for a young man of about eighteen with a General American accent. Kokoro's American male voices
# were auditioned on one line (scripts/voice_audition.py, README "Voices"); am_fenrir was chosen: of the three voices
# Kokoro grades best (fenrir, michael, puck) it has the highest median pitch (about 138 Hz against 111-122) and the
# widest range, the livelier and younger sound, and Whisper heard it word for word. Read at the model's pace, with
# no pitch shift. It is a synthetic voice, not modelled on any real person; every film says so.
import json, subprocess, sys, os
import soundfile as sf
from kokoro_onnx import Kokoro

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + "/"
CACHE = os.path.expanduser("~/.cache/hyperframes/tts/")
VOICE = os.environ.get("VOICE", "am_fenrir")
SPEED = 1.0

only = set(sys.argv[1:])
script = json.load(open(f"{ROOT}script/en.json"))
k = Kokoro(CACHE + "models/kokoro-v1.0.onnx", CACHE + "voices/voices-v1.0.bin")
out = f"{ROOT}voice/en/"
os.makedirs(out, exist_ok=True)
for line in script["lines"]:
    if only and line["id"] not in only:
        continue
    if not only and os.path.exists(f"{out}{line['id']}.wav"):
        continue
    audio, sr = k.create(line.get("say", line["show"]), voice=VOICE, speed=line.get("speed", SPEED), lang="en-us")
    raw = f"{out}{line['id']}.raw.wav"
    sf.write(raw, audio, sr)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-af",
                    "aresample=48000,silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse",
                    f"{out}{line['id']}.wav"], check=True)
    os.remove(raw)
    print(line["id"], "ok", flush=True)

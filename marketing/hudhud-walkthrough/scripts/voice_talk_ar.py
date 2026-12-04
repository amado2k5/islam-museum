# The rooms' conversations in Arabic, voiced locally with SILMA TTS v1 (Apache-2.0 weights, MIT code), one reference
# voice and pitch per kind of speaker (scripts/talk_voices.py): the model's bundled formal-Arabic recording, and the
# CC0 Common Voice clip of ../granada-walkthrough/voice/ref/ for the men and boys. No known person's voice is used.
#   $SILMA_PY scripts/voice_talk_ar.py
import json, os, re, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "../../arabiyya-walkthrough/scripts"))
sys.path.insert(0, HERE)
import silma_shim
silma_shim.install(); silma_shim.patch_audio_loading()
import numpy as np, soundfile as sf
from importlib.resources import files
from silma_tts.api import SilmaTTS
from silma_tts.infer import utils_infer as U
from silma_tts.model.utils import seed_everything
from talk_voices import kinds, ROOT

BUNDLED = (str(files("silma_tts").joinpath("infer/ref_audio_samples/ar.ref.24k.wav")), "ويدقق النظر في القرآن الكريم وسائر الكتب السماوية ويتبع مسالك الرسل العظام عليهم الصلاة والسلام.")
CV = json.load(open(os.path.join(HERE, "../../granada-walkthrough/voice/ref/cv-ar-19321386.json"), encoding="utf8"))
MALE = (os.path.join(HERE, "../../granada-walkthrough/voice/ref/cv-ar-19321386.wav"), CV.get("sentence") or CV.get("text"))
# kind: (reference, shift of the reference in semitones, shift of the output)
V = {"hudhud": (BUNDLED, 5.0, 2.0), "record": (BUNDLED, 0.0, 0.0), "cat": (BUNDLED, 6.0, 2.0), "scholar_f": (BUNDLED, 0.0, 0.0),
     "child_girl": (BUNDLED, 5.0, 2.0), "scholar_m": (MALE, -2.0, 0.0), "adult": (MALE, 0.0, 0.0), "child_boy": (MALE, 4.0, 0.0)}
SPEED = 1.3
tts = SilmaTTS(enable_normalizer=False, force_tashkeel=True)
out = f"{ROOT}voice/ar/"
tmp = f"{out}talk-takes/"
os.makedirs(tmp, exist_ok=True)
refs = {}
def ref_for(kd):
    if kd in refs: return refs[kd]
    (path, text), shift, _ = V[kd]
    r = 2 ** (shift / 12)
    shifted = f"{tmp}_ref_{kd}.wav"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", path, "-af", f"asetrate=24000*{r:.6f},aresample=24000,atempo={1 / r:.6f}" if shift else "aresample=24000", shifted], check=True)
    f, t = U.preprocess_ref_audio_text(shifted, text)
    refs[kd] = (U.torchaudio.load(f), t)
    return refs[kd]
SEED = int(os.environ.get("SEED", "11"))
ONLY = set(sys.argv[1:]); print("ONLY", len(ONLY), "SEED", SEED, flush=True)
for line, kd, who in kinds("ar"):
    if ONLY and line["id"] not in ONLY: continue
    path = f"{out}{line['id']}.wav" if SEED == 11 else f"{tmp}{line['id']}_{SEED}.wav"
    if os.path.exists(path): continue
    audio, ref_text = ref_for(kd)
    parts = []
    for sent in [s for s in re.split(r"(?<=[.؟!])\s+", line["text"].strip()) if s.strip()]:
        text = U.normalize_last_word(tts.tashkeel(sent) if hasattr(tts, "tashkeel") else sent)
        if text[-1] not in ".,،؟؛:!?;": text += "."
        seed_everything(SEED)
        wav, sr, _ = next(U.infer_batch_process(audio, ref_text, [text + " "], tts.ema_model, tts.vocoder, mel_spec_type=tts.mel_spec_type, progress=None,
                                                nfe_step=32, cfg_strength=2.0, sway_sampling_coef=-1, speed=SPEED, device=tts.device))
        parts.append(U.fast_trim(np.asarray(wav, dtype=np.float32), top_db=40))
        parts.append(np.zeros(int(sr * 0.25), dtype=np.float32))
    raw = path + ".raw.wav"
    sf.write(raw, np.concatenate(parts[:-1]), sr)
    o = 2 ** (V[kd][2] / 12)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-af", (f"asetrate={sr}*{o:.6f},aresample=48000,atempo={1 / o:.6f}" if V[kd][2] else "aresample=48000"), path], check=True)
    os.remove(raw)
    print(line["id"], kd, flush=True)

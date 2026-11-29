# The Arabic narrator: SILMA TTS v1 (Apache-2.0 weights, MIT code) on this machine, in Modern Standard Arabic, one file
# per line of script/ar.json (its `say`, fully vowelled by hand, so the model's own diacritiser is never needed).
#   <SILMA venv>/bin/python scripts/voice_ar.py [line ids...]
# (the environment of ../place-walkthrough/.venv-voice, as in ../arabiyya-walkthrough; set SILMA_PY to it)
# SILMA speaks in the voice of a reference recording. The reference is the Arabic voice that ships with the model, read
# in formal Arabic, raised 5 semitones (pitch and formants together) so that the model speaks as a younger reader; the
# output is then raised 2 semitones more. The median pitch goes from about 214 Hz (the model's own voice) to about
# 280 Hz, the range of a girl of about ten. No real person's voice is used or imitated. Each sentence is generated
# whole with three seeds; scripts/voice_check.py keeps the take Whisper hears most exactly.
import json, os, re, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "../../arabiyya-walkthrough/scripts"))
import silma_shim
silma_shim.install(); silma_shim.patch_audio_loading()
import numpy as np, soundfile as sf
from importlib.resources import files
from silma_tts.api import SilmaTTS
from silma_tts.infer import utils_infer as U
from silma_tts.model.utils import seed_everything

ROOT = os.path.dirname(HERE) + "/"
REF = str(files("silma_tts").joinpath("infer/ref_audio_samples/ar.ref.24k.wav"))
REF_TEXT = "ويدقق النظر في القرآن الكريم وسائر الكتب السماوية ويتبع مسالك الرسل العظام عليهم الصلاة والسلام."  # what the bundled recording says; never spoken in the films
REF_LIFT, OUT_LIFT = 5.0, 2.0
SEEDS = [11, 23, 37]
SPEED = 1.3 * 1.0  # the library's correction for vowel marks (1.3) times the reading pace

only = set(sys.argv[1:])
script = json.load(open(f"{ROOT}script/ar.json", encoding="utf8"))
out = f"{ROOT}voice/ar/"
takes = f"{out}takes/"
os.makedirs(takes, exist_ok=True)
ref = f"{takes}_ref.wav"
r = 2 ** (REF_LIFT / 12)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", REF, "-af", f"asetrate=24000*{r:.6f},aresample=24000,atempo={1 / r:.6f}", ref], check=True)
tts = SilmaTTS(enable_normalizer=False, force_tashkeel=False)
ref_file, ref_text = U.preprocess_ref_audio_text(ref, REF_TEXT)
audio = U.torchaudio.load(ref_file)
o = 2 ** (OUT_LIFT / 12)
for line in script["lines"]:
    if only and line["id"] not in only:
        continue
    sents = [s for s in re.split(r"(?<=[.؟!])\s+", line["say"].strip()) if s.strip()]
    for k, sent in enumerate(sents):
        text = U.normalize_last_word(sent)
        if text[-1] not in ".,،؟؛:!?;": text += "."
        for seed in SEEDS:
            path = f"{takes}{line['id']}_{k}_{seed}.wav"
            if os.path.exists(path) and not only:
                continue
            seed_everything(seed)
            wav, sr, _ = next(U.infer_batch_process(audio, ref_text, [text + " "], tts.ema_model, tts.vocoder, mel_spec_type=tts.mel_spec_type, progress=None,
                                                    nfe_step=32, cfg_strength=2.0, sway_sampling_coef=-1, speed=float(line.get("speed", 1.0)) * SPEED, device=tts.device))
            wav = U.fast_trim(np.asarray(wav, dtype=np.float32), top_db=40)
            raw = path + ".raw.wav"
            sf.write(raw, wav, sr)
            subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-af", f"asetrate={sr}*{o:.6f},aresample=48000,atempo={1 / o:.6f}", path], check=True)
            os.remove(raw)
    print(line["id"], len(sents), "sentences", flush=True)

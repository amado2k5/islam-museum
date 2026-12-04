# The Arabic narrator: SILMA TTS v1 (Apache-2.0 weights, MIT code) on this machine, in Modern Standard Arabic, one file
# per line of script/ar.json, three takes per sentence (scripts/voice_pick.py keeps the one Whisper hears best).
#   $SILMA_PY scripts/voice_ar.py [line ids...]
#   (SILMA_PY: the environment of ../place-walkthrough/.venv-voice; README "Voices")
#
# SILMA speaks in the voice of a reference recording. The only reference on this machine is the one bundled with the
# model, whose median pitch measures about 200 Hz: not the young man's voice the founder asked for. So:
#   - REF=<wav> REF_TEXT=<what it says> sets another reference. It must be an open-licence recording whose speaker
#     agreed to its use for synthesis, and it must not be a real person's voice imitated for this film (README lists
#     the options; none is chosen yet).
#   - REF_SHIFT (semitones, default 0) moves the reference's pitch and formants together, as the Hudhud films did
#     upwards; a downward shift of the bundled voice is the stopgap for a trial only, not the finished voice.
# If a line has no `say` (the fully vowelled text), SILMA's own diacritiser vowels `show`; for the final films every
# line gets its `say`, vowelled by hand, as in ../hudhud-walkthrough/script/ar.json.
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
REF = os.environ.get("REF") or str(files("silma_tts").joinpath("infer/ref_audio_samples/ar.ref.24k.wav"))
REF_TEXT = os.environ.get("REF_TEXT") or "ويدقق النظر في القرآن الكريم وسائر الكتب السماوية ويتبع مسالك الرسل العظام عليهم الصلاة والسلام."  # what the bundled recording says; never spoken in the films
REF_SHIFT = float(os.environ.get("REF_SHIFT", "0"))
SEEDS = [int(x) for x in os.environ.get("SEEDS", "11,23,37").split(",")]
SPEED = 1.3  # the library's correction for vowel marks

only = set(sys.argv[1:])
script = json.load(open(f"{ROOT}script/ar.json", encoding="utf8"))
out = f"{ROOT}voice/ar/"
takes = f"{out}takes/"
os.makedirs(takes, exist_ok=True)
ref = f"{takes}_ref.wav"
r = 2 ** (REF_SHIFT / 12)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", REF, "-af", f"asetrate=24000*{r:.6f},aresample=24000,atempo={1 / r:.6f}", ref], check=True)
tts = SilmaTTS(enable_normalizer=False, force_tashkeel=True)
ref_file, ref_text = U.preprocess_ref_audio_text(ref, REF_TEXT)
audio = U.torchaudio.load(ref_file)
for line in script["lines"]:
    if only and line["id"] not in only:
        continue
    text_all = line.get("say") or line["show"]
    sents = [s for s in re.split(r"(?<=[.؟!])\s+", text_all.strip()) if s.strip()]
    for k, sent in enumerate(sents):
        text = U.normalize_last_word(sent if line.get("say") else tts.tashkeel(sent) if hasattr(tts, "tashkeel") else sent)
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
            subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-af", "aresample=48000", path], check=True)
            os.remove(raw)
    print(line["id"], len(sents), "sentences", flush=True)

# Hears every take of every Arabic sentence (voice/ar/takes/) with Whisper, keeps the take closest to the script, and
# joins a line's sentences with a short pause into voice/ar/<id>.wav. For English (one take per line) it only checks.
# Prints the lines that drift.   uv run --no-project --with mlx-whisper python scripts/voice_pick.py <ar|en>
import glob, json, os, re, sys, difflib, subprocess
import mlx_whisper
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + "/"
lang = sys.argv[1]
MARKS = re.compile(r"[ً-ْٰـ]")
norm = lambda s: re.sub(r"[^\w ]", "", MARKS.sub("", s.lower().replace("أ", "ا").replace("إ", "ا").replace("آ", "ا").replace("ة", "ه").replace("ى", "ي"))).split()
model = "mlx-community/whisper-large-v3-turbo"
hear = lambda f: mlx_whisper.transcribe(f, path_or_hf_repo=model, language=lang)["text"].strip()
score = lambda a, b: difflib.SequenceMatcher(None, norm(a), norm(b)).ratio()
report = []
for line in json.load(open(f"{ROOT}script/{lang}.json", encoding="utf8"))["lines"]:
    if lang == "en":
        f = f"{ROOT}voice/en/{line['id']}.wav"; h = hear(f); report.append((score(line.get("say", line["show"]), h), line["id"], h)); continue
    sents = [s for s in re.split(r"(?<=[.؟!])\s+", line.get("say", line["show"]).strip()) if s.strip()]
    best = []
    for k, s in enumerate(sents):
        takes = [(score(s, hear(t)), t) for t in sorted(glob.glob(f"{ROOT}voice/ar/takes/{line['id']}_{k}_*.wav"))]
        best.append(max(takes))
    lst = f"{ROOT}voice/ar/takes/_{line['id']}.txt"
    gap = f"{ROOT}voice/ar/takes/_gap.wav"
    if not os.path.exists(gap): subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", "anullsrc=r=48000:cl=mono", "-t", "0.35", gap], check=True)
    open(lst, "w").write("".join(f"file '{t}'\n" + (f"file '{gap}'\n" if i < len(best) - 1 else "") for i, (_, t) in enumerate(best)))
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", lst, "-ac", "1", "-ar", "48000", f"{ROOT}voice/ar/{line['id']}.wav"], check=True)
    report.append((min(s for s, _ in best), line["id"], ""))
for s, i, h in sorted(report)[:10]: print(f"{s:.2f} {i} {h}")
print(lang, "mean", round(sum(s for s, _, _ in report) / len(report), 3))

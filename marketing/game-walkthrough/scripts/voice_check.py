# Hear every line back with Whisper and compare it with the caption; prints the lines that drift. Also writes
# voice/<game>/<id>.words.json (when each heard word starts), which compose.mjs uses to time the caption pieces.
#   python3 scripts/voice_check.py <game>   (needs mlx-whisper)
import json, os, re, sys, difflib
import mlx_whisper

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + "/"
game = sys.argv[1]
norm = lambda s: re.sub(r"[^a-z0-9 ]", "", re.sub(r"[-']", " ", s.lower())).split()
worst = []
for line in json.load(open(f"{ROOT}script/{game}.json"))["lines"]:
    res = mlx_whisper.transcribe(f"{ROOT}voice/{game}/{line['id']}.wav", path_or_hf_repo="mlx-community/whisper-small-mlx", language="en", word_timestamps=True)
    heard = res["text"].strip()
    words = [{"w": w["word"].strip(), "start": round(w["start"], 3)} for seg in res["segments"] for w in seg.get("words", [])]
    json.dump(words, open(f"{ROOT}voice/{game}/{line['id']}.words.json", "w"))
    score = difflib.SequenceMatcher(None, norm(line.get("say", line["show"])), norm(heard)).ratio()
    worst.append((score, line["id"], heard))
for score, i, heard in sorted(worst)[:8]:
    print(f"{score:.2f} {i} | {heard}")
print(game, "mean", round(sum(s for s, _, _ in worst) / len(worst), 3))

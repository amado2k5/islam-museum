#!/usr/bin/env python3
"""Download the Project Gutenberg texts listed in gutenberg.jsonl (public domain in the US; proofread transcriptions, so no OCR).
Saves raw/library/egyptology/gutenberg-<n>/pg<n>.txt and a copy as books/egyptology/gutenberg-<n>/pg<n>/book.txt.
One at a time with a pause, as Gutenberg asks of robots. Records gutenberg-downloaded.jsonl. Resumable."""
import hashlib, json, os, shutil, time, urllib.request
H = os.environ.get("HARVEST", os.path.expanduser("~/islam-museum-harvest")); W = f"{H}/work/egyptology"
done = {json.loads(l)["pg"] for l in open(f"{W}/gutenberg-downloaded.jsonl")} if os.path.exists(f"{W}/gutenberg-downloaded.jsonl") else set()
for line in open(f"{W}/gutenberg.jsonl"):
    b = json.loads(line); n = b["pg"]
    if n in done: continue
    d = f"{H}/raw/library/egyptology/gutenberg-{n}"; os.makedirs(d, exist_ok=True); p = f"{d}/pg{n}.txt"
    url = f"https://www.gutenberg.org/cache/epub/{n}/pg{n}.txt"
    try:
        data = urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "museum-harvest/1.0"}), timeout=120).read()
        data.decode("utf8")
        open(p, "wb").write(data)
        o = f"{H}/books/egyptology/gutenberg-{n}/pg{n}"; os.makedirs(o, exist_ok=True); shutil.copyfile(p, f"{o}/book.txt")
        r = {"pg": n, "file": f"raw/library/egyptology/gutenberg-{n}/pg{n}.txt", "url": url, "bytes": len(data),
             "sha256": hashlib.sha256(data).hexdigest(), "date": time.strftime("%Y-%m-%d")}
    except Exception as e:
        r = {"pg": n, "error": str(e)[:200]}
    with open(f"{W}/gutenberg-downloaded.jsonl" if "error" not in r else f"{W}/gutenberg-errors.jsonl", "a") as f: f.write(json.dumps(r) + "\n")
    time.sleep(3)
print("done")

#!/usr/bin/env python3
"""Download the Egyptology books listed in manifest.jsonl from archive.org into raw/library/egyptology/<id>/, two at a time.
Checks each file against archive.org's size and sha1 and that it opens as a PDF; records bytes, sha1 and (under 200 MB) sha256
in downloaded.jsonl. Resumable: a book already recorded there is skipped. Run with -I from any folder: python3 -I download.py"""
import hashlib, json, os, sys, time, urllib.request, urllib.parse, concurrent.futures as cf
H = os.environ.get("HARVEST", os.path.expanduser("~/islam-museum-harvest")); W = f"{H}/work/egyptology"; RAW = f"{H}/raw/library/egyptology"
man = [json.loads(l) for l in open(f"{W}/manifest.jsonl")]
done = {json.loads(l)["id"] for l in open(f"{W}/downloaded.jsonl")} if os.path.exists(f"{W}/downloaded.jsonl") else set()
def one(b):
    d = f"{RAW}/{b['item']}"; os.makedirs(d, exist_ok=True); p = f"{d}/{b['pdf']}"
    for attempt in range(4):
        try:
            if not (os.path.exists(p) and os.path.getsize(p) == b["size"]):
                tmp = p + ".part"
                req = urllib.request.Request(urllib.parse.quote(b["url"], safe=":/"), headers={"User-Agent": "museum-harvest/1.0"})
                with urllib.request.urlopen(req, timeout=120) as r, open(tmp, "wb") as f:
                    while chunk := r.read(1 << 20): f.write(chunk)
                os.replace(tmp, p)
            h1, h256 = hashlib.sha1(), hashlib.sha256()
            with open(p, "rb") as f:
                while chunk := f.read(1 << 20): h1.update(chunk); h256.update(chunk)
            if os.path.getsize(p) != b["size"] or (b.get("sha1") and h1.hexdigest() != b["sha1"]): raise IOError("size or sha1 mismatch")
            import pymupdf; pages = pymupdf.open(p).page_count
            return {"id": b["id"], "file": f"raw/library/egyptology/{b['item']}/{b['pdf']}", "bytes": b["size"], "sha1": h1.hexdigest(),
                    "sha256": h256.hexdigest() if b["size"] < 200_000_000 else None, "pages": pages, "date": time.strftime("%Y-%m-%d")}
        except Exception as e:
            err = str(e); time.sleep(10 * (attempt + 1))
            if os.path.exists(p): os.remove(p)
    return {"id": b["id"], "error": err}
todo = [b for b in man if b["id"] not in done]
print(len(todo), "to download", flush=True)
with cf.ThreadPoolExecutor(4) as ex, open(f"{W}/downloaded.jsonl", "a") as ok, open(f"{W}/download-errors.jsonl", "a") as bad:
    for n, r in enumerate(ex.map(one, todo), 1):
        (bad if "error" in r else ok).write(json.dumps(r) + "\n"); ok.flush(); bad.flush()
        if n % 25 == 0: print(n, time.strftime("%H:%M"), flush=True)
print("done", flush=True)

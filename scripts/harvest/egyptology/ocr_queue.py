#!/usr/bin/env python3
"""Apple Vision OCR of the downloaded Egyptology books, four at a time, in manifest order (the priority order).
Each book runs scripts/harvest/library/ocr_book.py --force-ocr --no-png with the book's languages; output goes to
books/egyptology/<id>/<id>/ (pages.json, book.txt, meta.json). Resumable: ocr_book.py keeps pages.partial.json, and a
book with pages.json is done. Stop with: kill $(cat ocr_queue.pid). Logs: logs/<id>.log, ocr-done.jsonl."""
import json, os, subprocess, sys, time, concurrent.futures as cf
H = os.environ.get("HARVEST", os.path.expanduser("~/islam-museum-harvest")); W = f"{H}/work/egyptology"
TOOL = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "library", "ocr_book.py")
LANG = {"eng": "en-US", "fre": "fr-FR,en-US", "ger": "de-DE,en-US", "ita": "it-IT,en-US", "lat": "it-IT,fr-FR,en-US",
        "ara": "ar-SA,en-US", "dut": "nl-NL,en-US", "spa": "es-ES,en-US", "rus": "ru-RU,en-US", "egy": "en-US,fr-FR,de-DE"}
open(f"{W}/ocr_queue.pid", "w").write(str(os.getpid())); os.makedirs(f"{W}/logs", exist_ok=True)
WORKERS = int(sys.argv[1]) if len(sys.argv) > 1 else 4
MAN = {}
def out_of(i):
    b = MAN.get(i) or {"item": i, "pdf": i + ".pdf"}
    return f"{H}/books/egyptology/{b['item']}/{os.path.splitext(b['pdf'])[0]}"
def run(b, rec):
    out = out_of(b["id"])
    if os.path.exists(f"{out}/pages.json"): return None
    lang = LANG.get(b.get("lang", "eng"), "en-US,fr-FR,de-DE")
    t = time.time()
    with open(f"{W}/logs/{b['id']}.log", "a") as log:
        r = subprocess.run(["uv", "run", "--quiet", "--with", "pymupdf", "--with", "ocrmac", "python", TOOL, f"{H}/{rec['file']}",
                            "--out", out, "--force-ocr", "--no-png", "--lang", lang], stdout=log, stderr=subprocess.STDOUT, env={**os.environ, "HARVEST": H})
    return {"id": b["id"], "ok": r.returncode == 0 and os.path.exists(f"{out}/pages.json"), "seconds": round(time.time() - t), "lang": lang, "date": time.strftime("%Y-%m-%d")}
def todo_list():
    man = [json.loads(l) for l in open(f"{W}/manifest.jsonl")]
    MAN.update({b["id"]: b for b in man})
    got = {json.loads(l)["id"]: json.loads(l) for l in open(f"{W}/downloaded.jsonl")} if os.path.exists(f"{W}/downloaded.jsonl") else {}
    tried = {json.loads(l)["id"] for l in open(f"{W}/ocr-done.jsonl")} if os.path.exists(f"{W}/ocr-done.jsonl") else set()
    return [(b, got[b["id"]]) for b in man if b["id"] in got and b["id"] not in tried and not os.path.exists(f"{out_of(b['id'])}/pages.json")]
running = {}
with cf.ThreadPoolExecutor(WORKERS) as ex:
    while True:
        for f in [f for f in running if f.done()]:
            bid = running.pop(f)
            r = f.result() if not f.exception() else {"id": bid, "ok": False, "error": str(f.exception())}
            if r:
                with open(f"{W}/ocr-done.jsonl", "a") as out: out.write(json.dumps(r) + "\n")
        busy = set(running.values())
        for b, rec in todo_list():
            if len(running) >= WORKERS: break
            if b["id"] in busy: continue
            running[ex.submit(run, b, rec)] = b["id"]; busy.add(b["id"])
        if not running and os.path.exists(f"{W}/downloads-finished") and not todo_list(): break
        time.sleep(15)
print("all done", flush=True)

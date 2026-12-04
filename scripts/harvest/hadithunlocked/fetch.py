#!/usr/bin/env python3
"""Download the books Hadith Unlocked publishes as JSON and EPUB (books.yaml in this folder) into $HARVEST/raw/hadithunlocked/<group>/.

  fetch.py [--only ID,ID] [--group tafsir] [--formats json,epub] [--dry-run]

Serial, one connection, a pause between files (sources.yaml: hadith-unlocked; the site's terms forbid automated access that harms availability).
A file is kept only if its first bytes match its format (JSON starts with "{", EPUB is a zip), so an error page never lands as a book.
Every file gets a row in $HARVEST/raw/hadithunlocked/manifest.jsonl (URL, bytes, SHA-256, date); a row with status "ok" is skipped next time."""
import argparse, json, subprocess, sys, time
from pathlib import Path
import yaml
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from common import HARVEST, USER_AGENT, require_source, sha256

ap = argparse.ArgumentParser()
ap.add_argument("--only"); ap.add_argument("--group"); ap.add_argument("--formats", default="json,epub")
ap.add_argument("--dry-run", action="store_true")
args = ap.parse_args()
src = require_source("hadith-unlocked")
PAUSE = src["limits"]["pause_seconds"]

cfg = yaml.safe_load((Path(__file__).parent / "books.yaml").read_text())
books = cfg["books"]
if args.only: books = [b for b in books if b["id"] in set(args.only.split(","))]
if args.group: books = [b for b in books if b["group"] == args.group]
formats = args.formats.split(",")

RAW = HARVEST / "raw/hadithunlocked"
MAN = RAW / "manifest.jsonl"
MAGIC = {"json": lambda head: head.lstrip()[:1] == b"{", "epub": lambda head: head[:2] == b"PK"}


def done_keys() -> set:
    if not MAN.exists(): return set()
    rows = [json.loads(line) for line in MAN.read_text().splitlines() if line.strip()]
    return {(r["group"], r["id"], r["format"]) for r in rows if r["status"] == "ok"}


def log(row: dict) -> None:
    MAN.parent.mkdir(parents=True, exist_ok=True)
    with open(MAN, "a") as f: f.write(json.dumps(row, ensure_ascii=False) + "\n")


done = done_keys()
for b in books:
    for fmt in formats:
        key = (b["group"], b["id"], fmt)
        url = f"{cfg['groups'][b['group']]['base']}/{b['id']}.{fmt}"
        dest = RAW / b["group"] / f"{b['id']}.{fmt}"
        if key in done and dest.exists(): print(f"== {key[0]}/{key[1]}.{fmt}: already downloaded"); continue
        if args.dry_run: print(f"would get {url} -> {dest.relative_to(HARVEST)}"); continue
        dest.parent.mkdir(parents=True, exist_ok=True)
        part = dest.with_name(dest.name + ".part")
        # curl, not httpx: the quran.islamunlocked.com host stalls Python's HTTP clients after the first bytes (it answers curl at once).
        rc = subprocess.run(["curl", "-sS", "-L", "--fail", "--connect-timeout", "30", "--max-time", "900", "--speed-limit", "1000", "--speed-time", "120", "--retry", "2", "--retry-delay", "60",
                             "-A", USER_AGENT, "-o", str(part), url]).returncode
        head = b""
        if part.exists():
            with open(part, "rb") as f: head = f.read(16)
        if rc != 0 or not MAGIC[fmt](head):
            msg = f"curl exit {rc}" if rc != 0 else f"not a {fmt} file (first bytes {head[:12]!r})"
            part.unlink(missing_ok=True)
            print(f"  FAILED {url}: {msg}", flush=True)
            log({"group": b["group"], "id": b["id"], "format": fmt, "status": "failed", "url": url, "error": msg, "fetched": time.strftime("%Y-%m-%d")})
            time.sleep(PAUSE); continue
        part.rename(dest)
        size = dest.stat().st_size
        log({"group": b["group"], "id": b["id"], "format": fmt, "status": "ok", "url": url, "bytes": size, "sha256": sha256(dest),
             "file": str(dest.relative_to(HARVEST)), "fetched": time.strftime("%Y-%m-%d")})
        print(f"  got {dest.relative_to(HARVEST)}  {size / 2**20:.1f} MiB", flush=True)
        time.sleep(PAUSE)

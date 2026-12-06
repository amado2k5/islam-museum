#!/usr/bin/env python3
"""The Mac side of the autonomous Vast miner (docs/engineering/96-autonomous-vast-miner.md; founder's split of 5 Dec 2026).

Two routes, one `mine` job (tools/mine_job.py in the private bridge), the same gates:
  (a) LOCAL BOOKS: a book OCRed on a Vast box is mined on that SAME box (its OCR text is already in /workspace/books/<book>; nothing is
      shipped). `queue <book>` writes ONE order naming the box's folder; the box cuts the windows itself, mines them under /workspace/gpu.lock,
      continues with its own follow-up orders and writes <book_dir>/MINED when done (only then may `ocrclean__<book>` delete the OCR text).
      The box is the one recorded in prose-gaps/vast-bridge/ocr_feeder_state.json (sent[<book>]).
  (b) SHIPPED TEXTS (Dorar, Shamela, OpenITI and other texts on the Mac, three dedicated miners to be rented): `prepare` cuts a text into
      windows (the same cut_windows() the box uses), `queue <book> --box <name>` writes one order per window.

  python3 scripts/research/vast_mine_book.py index [--repo .] [--classes person,work,place,event,group]
        museum-index.tsv.gz (id, class, labels, aliases, born/died, page sizes, summary) from data/ and content/ of the checkout, and the
        hashed Qur'an word runs (quran-ngrams.hash) from data/passage/quran-*.yaml, into <mine dir> and the bridge folder mine/ (once per box
        and refreshed; the box builds a shortlist of candidates per window from it)
  python3 scripts/research/vast_mine_book.py prepare <book> --text-file <book.txt> --source source/<id> --ref "<author, title>" [--offset N] [--vol 1] [--preset auto]
        shipped texts: windows/<book>/<n>.txt + windows.tsv + book.json (printed-page offsets, content hash per window, OCR-unreadable flag)
  python3 scripts/research/vast_mine_book.py queue <book> [--box <name>] [--source source/<id> --ref "..."] [--start-window N] [--limit-windows LAST] [--windows a-b] [--max-windows 40] [--push]
        local book (default; box from ocr_feeder_state.json) or shipped windows (--box). Refuses: STOP-MINER, the auto-stop rule, a book with no
        harvest-register entry or no source record, a text that is mostly about a blocked organisation (window hits are dropped on the box too).
  python3 scripts/research/vast_mine_book.py ingest [--box name,...]
        copy packets from from-<box>/packets/ to prose-gaps/vast/packets/drafting/ (never to main); re-gate every sentence (quote still in the
        window text on the Mac, Qur'an text, honorifics, blocked organisation); an entity that fails is removed from the packet and listed in
        exclusions; a record whose page is no longer thin is removed; existing prose is kept and the new sections appended; data/ gets the source;
        translation rows are appended to comms/translate-queue/{ur,tr,id,en}.tsv (one row per page per language, from Arabic; the Windows laptop
        translates in Word, nothing here translates) and fr/es rows are held in <mine>/translation-pending.tsv until the English page exists
  python3 scripts/research/vast_mine_book.py translation-release [--repo .]   queue the fr/es rows whose English page is now on origin/main
  python3 scripts/research/vast_mine_book.py report [--book b]      the funnel (windows -> entities -> linked -> drafted -> cross-checked -> packed) and the drop reasons
  python3 scripts/research/vast_mine_book.py questions <book>        identity questions of ambiguous entities as an ext_verify items.tsv for Gemini and ChatGPT
  python3 scripts/research/vast_mine_book.py firstpass <packet>      freeze the first-pass pass rate after the FIRST `ext_verify.py decide` (the auto-stop rule reads it)
  python3 scripts/research/vast_mine_book.py status                  STOP-MINER, auto-stop verdict, books and boxes

STOP-MINER: a file named STOP-MINER in prose-gaps/vast/mine/ (or in the harvest root) stops all queueing. Auto-stop: the last five packets
under 90 percent first-pass, or one drop reason making up 70 percent of at least 50 drops of the last 200 window results.

The OCR feeder calls queue_after_ocr(book) right after `box_books.py receive` (one line, see docs/engineering/95 section 3.4).
Run from the repository root (reads data/, content/ and docs/library/harvest-register.yaml; writes only on the drive and, with --push, the bridge).
"""
import argparse
import collections
import csv
import datetime
import glob
import gzip
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import quote_check  # noqa: E402
import vast_orders_extract as X  # noqa: E402

HARVEST, PG, BR = X.HARVEST, X.PG, X.BR
MINE = os.environ.get("MINE_DIR", os.path.join(PG, "vast", "mine"))
PACKETS = os.environ.get("MINE_PACKETS", os.path.join(PG, "vast", "packets"))
FEEDER_STATE = os.environ.get("OCR_FEEDER_STATE", os.path.join(PG, "vast-bridge", "ocr_feeder_state.json"))
BOOKS_ROOT = "/workspace/books"            # where the box keeps a book's OCR output (ocr_job.py ROOT)
MIN_RATE, LAST_N = 0.90, 5
INDEX_COLS = ["id", "class", "label_ar", "label_en", "aliases", "born_ah", "died_ah", "died_ce", "ar_bytes", "en_bytes", "summary", "alias_ids"]
THIN = 1500
CRAWLED = ("shamela-", "dorar-")          # books fetched and mined on a crawl box (vast_crawl.py): the Mac holds no copy of their text


def mj():
    """tools/mine_job.py of the bridge: the one implementation of the windowing, the gates and the packet layout."""
    tools = os.environ.get("MINE_TOOLS", os.path.join(BR, "tools"))
    if tools not in sys.path:
        sys.path.insert(0, tools)
    import mine_job
    return mine_job


# ------------------------------------------------------------------ switches
def stop_requested():
    return any(os.path.exists(os.path.join(d, "STOP-MINER")) for d in (MINE, HARVEST))


def first_pass(pdir):
    """(pass, flagged) of one packet: verification/firstpass.json (frozen after the first decide), else decision.tsv."""
    v = os.path.join(pdir, "verification")
    if os.path.exists(os.path.join(v, "firstpass.json")):
        d = json.load(open(os.path.join(v, "firstpass.json")))
        return d["pass"], d["flagged"]
    p = os.path.join(v, "decision.tsv")
    if not os.path.exists(p):
        return None
    st = collections.Counter(r.split("\t")[1] for r in open(p, encoding="utf8").read().splitlines()[1:] if "\t" in r)
    return st["pass"], st["flagged"]


def firstpass_cmd(pdir):
    v = os.path.join(pdir, "verification")
    fp = os.path.join(v, "firstpass.json")
    if os.path.exists(fp):
        print("already frozen:", open(fp).read().strip())
        return
    r = first_pass(pdir)
    if r is None:
        sys.exit("no decision.tsv: run ext_verify.py decide first")
    json.dump({"pass": r[0], "flagged": r[1], "date": datetime.date.today().isoformat()}, open(fp, "w"))
    print("frozen: %d pass, %d flagged (%.0f%%)" % (r[0], r[1], 100.0 * r[0] / max(1, r[0] + r[1])))


def packet_dirs():
    return sorted(glob.glob(os.path.join(PACKETS, "*", "vastminer-*")))


def auto_stop(results=None):
    """(True, reason) when queueing must stop. results: the window results to look at (default: the latest 200 on the drive)."""
    rated = []
    for p in packet_dirs():
        r = first_pass(p)
        f = os.path.join(p, "verification", "firstpass.json")
        if r and r[0] + r[1] > 0 and os.path.exists(f):
            rated.append((os.path.getmtime(f), r[0] / float(r[0] + r[1]), os.path.basename(p)))
    rated.sort()
    last = rated[-LAST_N:]
    if len(last) == LAST_N and sum(x[1] for x in last) / LAST_N < MIN_RATE:
        return True, "the last %d packets average %.0f%% first-pass (< %.0f%%)" % (LAST_N, 100 * sum(x[1] for x in last) / LAST_N, 100 * MIN_RATE)
    res = results if results is not None else load_results()[-200:]
    if results is None:       # a gate change resets the drop-reason window: <mine>/DROPS-RESET holds the epoch seconds of the change (founder, 5 Dec 2026)
        rp = os.path.join(MINE, "DROPS-RESET")
        if os.path.exists(rp):
            t0 = float(open(rp).read().strip() or 0)
            res = [r for r in res if float(r.get("_mtime", 0) or 0) >= t0]
    drops = collections.Counter(d["reason"].split(":")[0] for r in res for d in r.get("drops", []) if d["reason"] != "new_record_not_drafted")
    n = sum(drops.values())
    if n >= 50 and drops.most_common(1)[0][1] >= 0.7 * n:
        return True, "drop reason '%s' is %d of %d drops" % (drops.most_common(1)[0][0], drops.most_common(1)[0][1], n)
    return False, ""


def load_results(book=None):
    """Window results of every box (from-<box>/mine/<book>/w*.json, and the one-window results of shipped orders), oldest first."""
    out = []
    for f in glob.glob(os.path.join(BR, "from-*", "mine", book or "*", "w*.json")):
        try:
            mt = os.path.getmtime(f)
            d = json.load(open(f, encoding="utf8"))
            if isinstance(d, dict):
                d["_mtime"] = mt
            out.append((mt, d))
        except ValueError:
            continue
    return [r for _, r in sorted(out, key=lambda x: x[0])]


# ------------------------------------------------------------------ checks before anything is sent
def source_record(sid):
    return os.path.exists("data/%s.yaml" % sid if "/" in sid else "data/source/%s.yaml" % sid)


def book_config(book, source=None, ref=None):
    """The book's mining configuration {book, source, source_id, source_ref}, remembered in <mine>/books/<book>.json. A first call needs
    --source and --ref, or a record data/source/<book>.yaml (its English label is the reference)."""
    p = os.path.join(MINE, "books", book + ".json")
    cfg = json.load(open(p)) if os.path.exists(p) else {}
    if source:
        cfg["source"] = source
    if ref:
        cfg["source_ref"] = ref
    if not cfg.get("source") and source_record("source/" + book):
        cfg["source"] = "source/" + book
    if cfg.get("source") and not cfg.get("source_ref"):
        try:
            import yaml
            d = yaml.safe_load(open("data/%s.yaml" % cfg["source"], encoding="utf8")) or {}
            cfg["source_ref"] = (d.get("label") or {}).get("en") or d.get("title") or cfg["source"]
        except Exception:
            cfg["source_ref"] = cfg["source"]
    if cfg.get("source"):
        cfg["source_id"] = cfg["source"].split("/", 1)[1]
        cfg["book"] = book
        os.makedirs(os.path.dirname(p), exist_ok=True)
        json.dump(cfg, open(p, "w"), ensure_ascii=False, indent=1)
    return cfg


def preflight(book, cfg):
    """Why this book may not be queued, or ''."""
    if stop_requested():
        return "STOP-MINER exists"
    stop, why = auto_stop()
    if stop:
        return "auto-stop: " + why
    if not cfg.get("source"):
        return "no source record or --source for %s" % book
    if not source_record(cfg["source"]):
        return "no source record data/%s.yaml" % cfg["source"]
    state = X.register_states().get(book, "")
    if not state or "deleted" in state:
        return "harvest register has no live entry for %s (%s)" % (book, state or "none")
    return ""


def blocked(texts):
    """{key: [hits]} with the validator's own patterns (blocked_scan.ts); the box's Python list when node is not available here."""
    try:
        return X.blocked(texts)
    except (SystemExit, OSError, ValueError):
        print("note: blocked_scan.ts unavailable here, the strict Python list of mine_job.BLOCKED is used", file=sys.stderr)
        M = mj()
        return {k: ["blocked: " + m.group(0)] for k, t in texts.items() for m in [M.BLOCKED.search(t)] if m}


# ------------------------------------------------------------------ the museum index
def died_ah(d):
    died = d.get("died") or {}
    if isinstance(died, dict):
        h = re.match(r"-?0*(\d+)", str(died.get("hijri") or ""))
        if h:
            return int(h.group(1))
    return None


def year_ce(block):
    e = re.match(r"(-?\d{3,4})", str((block or {}).get("edtf") or "")) if isinstance(block, dict) else None
    return int(e.group(1)) if e else None


def build_index(repo, classes, out_dir):
    import yaml
    loader = getattr(yaml, "CSafeLoader", yaml.SafeLoader)
    rows = []
    for cls in classes:
        for f in sorted(glob.glob(os.path.join(repo, "data", cls, "*.yaml"))):
            try:
                d = yaml.load(open(f, encoding="utf8"), Loader=loader) or {}
            except yaml.YAMLError:
                continue
            slug = os.path.basename(f)[:-5]
            lab, summ = d.get("label") or {}, d.get("summary") or {}
            names = [n.get("value", "") for n in d.get("names") or [] if isinstance(n, dict)] + [str(a) for a in d.get("aliases") or []]
            size = lambda lang: os.path.getsize(os.path.join(repo, "content", lang, cls, slug + ".md")) if os.path.exists(os.path.join(repo, "content", lang, cls, slug + ".md")) else 0
            row = ["%s/%s" % (cls, slug), cls, lab.get("ar", ""), lab.get("en", ""), "|".join(dict.fromkeys(n for n in names if n))[:400],
                   (died_ah({"died": d.get("born")}) or ""), died_ah(d) or "", year_ce(d.get("died")) or "", size("ar"), size("en"),
                   str(summ.get("en") or summ.get("ar") or "")[:120],
                   "|".join(a for a in (str(x) for x in d.get("aliases") or []) if re.fullmatch(r"[a-z_]+/[a-z0-9-]+", a))]
            rows.append([str(c).replace("\t", " ").replace("\n", " ") for c in row])
    os.makedirs(out_dir, exist_ok=True)
    path = os.path.join(out_dir, "museum-index.tsv.gz")
    with gzip.open(path, "wt", encoding="utf8") as g:
        g.write("\t".join(INDEX_COLS) + "\n" + "\n".join("\t".join(r) for r in rows) + "\n")
    return path, len(rows)


def quran_hash_lines(repo):
    M = mj()
    seen = set()
    for f in glob.glob(os.path.join(repo, "data", "passage", "quran-*-*.yaml")):
        m = re.search(r'^text_search: "(.*)"$', open(f, encoding="utf8").read(), re.M)
        if m:
            t = M._qtok(m.group(1))
            for n in (3, 4):
                seen.update(M.ngram_hash(t[i:i + n]) for i in range(len(t) - n + 1))
    return sorted(seen)


def index_cmd(repo, classes, push):
    path, n = build_index(repo, classes, MINE)
    qh = quran_hash_lines(repo)
    open(os.path.join(MINE, "quran-ngrams.hash"), "w").write("\n".join(qh) + "\n")
    bm = os.path.join(BR, "mine")
    os.makedirs(bm, exist_ok=True)
    shutil.copy(path, os.path.join(bm, "museum-index.tsv.gz"))
    shutil.copy(os.path.join(MINE, "quran-ngrams.hash"), os.path.join(bm, "quran-ngrams.hash"))
    open(os.path.join(MINE, "index.json"), "w").write(json.dumps({"rows": n, "quran_hashes": len(qh), "date": datetime.date.today().isoformat(),
                                                                   "base_commit": git_head(repo)}))
    print("index: %d records, %d Qur'an run hashes -> %s and %s" % (n, len(qh), MINE, bm))
    if push:
        bridge_commit(["mine"], "mine: museum index and Qur'an hashes")


def git_head(repo="."):
    r = subprocess.run(["git", "-C", repo, "rev-parse", "--short=11", "HEAD"], capture_output=True, text=True)
    return r.stdout.strip()


def bridge_commit(paths, message):
    def sh(*a):
        return subprocess.run(["git", "-C", BR] + list(a), capture_output=True, text=True)
    sh("pull", "--no-rebase", "-X", "theirs", "--no-edit", "-q", "origin", "main")
    sh("add", *paths)
    if sh("diff", "--cached", "--quiet").returncode != 0:
        sh("commit", "-q", "-m", message)
    for _ in range(3):
        if sh("push", "-q").returncode == 0:
            return True
        sh("pull", "--no-rebase", "-X", "theirs", "--no-edit", "-q", "origin", "main")
    print("bridge push failed: push by hand")
    return False


# ------------------------------------------------------------------ prepare (shipped texts)
def prepare(book, text_file, cfg, offset, vol, preset):
    M = mj()
    raw = open(text_file, encoding="utf8", errors="ignore").read()
    if M.is_openiti(raw):         # OpenITI mARkdown (### | headwords, PageV markers = printed pages): windows break at the headwords, the offset is 0
        pages = M.parse_openiti(raw)
        offs = {p["vol"]: 0 for p in pages}
        preset = "openiti" if preset == "auto" else preset
    else:
        pages = M.parse_book_txt(raw)
        for p in pages:
            p["vol"] = vol
        offs = M.measure_offset(pages) if offset is None else {vol: offset}
    wins = M.cut_windows(pages, offs, preset)
    if cfg.get("loc_style"):          # a crawled book cites its own unit ("reader page {p}"), not "p. {p}" (docs/engineering/101)
        for w in wins:
            st = w["page_starts"]
            w["loc_style"] = cfg["loc_style"]
            w["pages"] = cfg["loc_style"].format(p="%s-%s" % (st[0][1], st[-1][1]) if len(st) > 1 and st[0][1] != st[-1][1] else st[0][1])
    wd = os.path.join(MINE, "windows", book)
    shutil.rmtree(wd, ignore_errors=True)
    os.makedirs(wd)
    with open(os.path.join(MINE, "windows", book + ".tsv"), "w", encoding="utf8") as t:
        t.write("n\tvol\tpdf_first\tpdf_last\tpages\twords\tsha256\tflag\tmode\n")
        for w in wins:
            open(os.path.join(wd, "%d.txt" % w["n"]), "w", encoding="utf8").write(w["text"] + "\n")
            json.dump({k: w[k] for k in ("n", "page_starts", "loc_style", "pages", "sha256", "flag", "mode", "words", "vol")},
                      open(os.path.join(wd, "%d.json" % w["n"]), "w"), ensure_ascii=False)
            t.write("\t".join(str(x) for x in (w["n"], w["vol"], w["pdf_first"], w["pdf_last"], w["pages"], w["words"], w["sha256"][:16], w["flag"], w["mode"])) + "\n")
    json.dump(dict(cfg, offsets={str(k): v for k, v in offs.items()}, windows=len(wins), text_file=text_file, base_commit=git_head()),
              open(os.path.join(wd, "book.json"), "w"), ensure_ascii=False, indent=1)
    flagged = sum(1 for w in wins if w["flag"])
    print("%s: %d windows (%s mode), offsets %s, %d flagged unreadable" % (book, len(wins), wins[0]["mode"] if wins else "-", offs, flagged))
    return wins


# ------------------------------------------------------------------ queue
def feeder_box(book):
    st = json.load(open(FEEDER_STATE)) if os.path.exists(FEEDER_STATE) else {}
    s = st.get("sent", {})
    return s.get(book) if isinstance(s, dict) else dict(s).get(book)


def work_dir(box):
    return os.path.join(BR, "to-" + box, "work")


def queue_local(book, box, cfg, limit_windows=0, max_windows=40, push=False, start=1):
    od = work_dir(box)
    os.makedirs(od, exist_ok=True)
    oid = "mine__%s-w%d" % (book, start)
    order = {"id": oid, "job": "mine", "book": book, "book_dir": "%s/%s" % (BOOKS_ROOT, book), "source": cfg["source"], "source_id": cfg["source_id"],
             "source_ref": cfg["source_ref"], "start": start, "max_windows": max_windows, "book_limit": limit_windows, "preset": "auto", "lang": "ar",
             "base_commit": git_head()}
    p = os.path.join(od, oid + ".json")
    if os.path.exists(p) or glob.glob(os.path.join(od, "mine__%s-w*.json" % book)):
        print("%s: already queued on %s" % (book, box))
        return None
    json.dump(order, open(p, "w", encoding="utf8"), ensure_ascii=False, indent=1)
    log_order(book, box, oid, "local")
    if push:
        bridge_commit(["to-%s/work/%s.json" % (box, oid)], "to-%s: mine order %s (local book)" % (box, oid))
    print("queued %s on %s (local book: %s)" % (oid, box, order["book_dir"]))
    return order


def queue_windows(book, box, cfg, limit=0, push=False, start=1):
    wd = os.path.join(MINE, "windows", book)
    if not os.path.exists(os.path.join(wd, "book.json")):
        sys.exit("no windows: run prepare %s first" % book)
    meta = json.load(open(os.path.join(wd, "book.json")))
    ns = sorted(int(f[:-4]) for f in os.listdir(wd) if re.fullmatch(r"\d+\.txt", f))
    ns = [n for n in ns if not json.load(open(os.path.join(wd, "%d.json" % n)))["flag"]]
    ns = [n for n in ns if n >= start]
    if limit:
        ns = ns[:limit]
    texts = {str(n): open(os.path.join(wd, "%d.txt" % n), encoding="utf8").read() for n in ns}
    hits = blocked(texts)
    od = work_dir(box)
    os.makedirs(od, exist_ok=True)
    k = skipped = 0
    paths = []
    for n in ns:
        if str(n) in hits:
            skipped += 1
            continue
        oid = "mine__%s-%d" % (book, n)
        p = os.path.join(od, oid + ".json")
        if os.path.exists(p):
            continue
        w = json.load(open(os.path.join(wd, "%d.json" % n)))
        json.dump({"id": oid, "job": "mine", "book": book, "source": cfg["source"], "source_id": cfg["source_id"], "source_ref": cfg["source_ref"],
                   "window": n, "lang": "ar", "text": texts[str(n)].strip(), "page_starts": w["page_starts"], "loc_style": w["loc_style"], "pages": w["pages"],
                   "sha256": w["sha256"], "base_commit": meta.get("base_commit", ""), "final": n == ns[-1]},
                  open(p, "w", encoding="utf8"), ensure_ascii=False, indent=1)
        paths.append("to-%s/work/%s.json" % (box, oid))
        log_order(book, box, oid, "window")
        k += 1
    print("%s: %d window orders for %s, %d windows with a blocked organisation not sent" % (book, k, box, skipped))
    if push and paths:
        bridge_commit(paths, "to-%s: %d mine orders for %s" % (box, k, book))
    return k


def log_order(book, box, oid, kind):
    os.makedirs(MINE, exist_ok=True)
    new = not os.path.exists(os.path.join(MINE, "orders.tsv"))
    with open(os.path.join(MINE, "orders.tsv"), "a", encoding="utf8") as f:
        if new:
            f.write("date\tbook\tbox\torder\tkind\n")
        f.write("%s\t%s\t%s\t%s\t%s\n" % (datetime.date.today().isoformat(), book, box, oid, kind))


def queue_cmd(book, box=None, source=None, ref=None, limit_windows=0, max_windows=40, push=False, start=1):
    cfg = book_config(book, source, ref)
    why = preflight(book, cfg)
    if why:
        print("NOT QUEUED %s: %s" % (book, why))
        return None
    if box:
        return queue_windows(book, box, cfg, (limit_windows - start + 1) if limit_windows else 0, push, start)
    box = feeder_box(book)
    if not box:
        print("NOT QUEUED %s: not in ocr_feeder_state.json sent[]; give --box for a shipped text" % book)
        return None
    return queue_local(book, box, cfg, limit_windows, max_windows, push, start)


def queue_after_ocr(book, push=True, limit_windows=0):
    """For the OCR feeder: call right after `box_books.py receive <book>` has stored the book. Queues the book's mining on the box that OCRed it.
    Never raises (a mining problem must not stop the OCR feeder); returns the order or None.
        in ocr_feeder.py, after the receive succeeds:   import sys; sys.path.insert(0, '<repo>/scripts/research'); import vast_mine_book; vast_mine_book.queue_after_ocr(book)
    """
    try:
        return queue_cmd(book, push=push, limit_windows=limit_windows)
    except BaseException as e:      # SystemExit included: the feeder must keep running
        print("queue_after_ocr %s: skipped (%s)" % (book, str(e)[:120]))
        return None


# ------------------------------------------------------------------ ingest
def window_text(book, n):
    p = os.path.join(MINE, "windows", book, "%d.txt" % n)
    return open(p, encoding="utf8").read() if os.path.exists(p) else None


def local_book_text(book):
    """The Mac's stored copy of a book OCRed on a box: books/<cat>/<book>/<stem>/ocr-vast/NNNN.txt (and book.txt), as one string."""
    parts = []
    for d in glob.glob(os.path.join(HARVEST, "books", "*", book)):
        for f in sorted(glob.glob(os.path.join(d, "*", "ocr-vast", "*.txt")) + glob.glob(os.path.join(d, "*", "book.txt"))):
            parts.append(open(f, encoding="utf8", errors="ignore").read())
    return "\n".join(parts)


def add_source(yaml_text, source):
    """Append `source` to the record's flow-style `sources: [...]` line; None when the shape is not the usual one (then the lander adds it)."""
    if source in yaml_text:
        return yaml_text
    m = re.search(r"^sources: \[(.*)\][ \t]*$", yaml_text, re.M)
    if not m:
        return None
    inner = (m.group(1).strip() + ", " if m.group(1).strip() else "") + source
    return yaml_text[:m.start()] + "sources: [%s]" % inner + yaml_text[m.end():]


def M_isolate(text):
    """Arabic parentheses are isolated (AGENTS.md): the same rule as mine_job.isolate_ar_parens."""
    return re.sub("(?<!\u2066)\\(([^()]*[\u0600-\u06ff][^()]*)\\)", "\u2066(\\1)\u2069", text)


def add_relation(yaml_text, rtype, target, source, note):
    """Add the relation {type, target} to the record's flow-style `relations:` list, or, when the same relation is already there, add `source` to its
    `sources: [...]` (enriching an existing edge). Returns the new text, or None when the shape is not the usual one (then the lander adds it)."""
    import json as _j
    lines = yaml_text.split("\n")
    entry = '  - { type: %s, target: %s, note: %s, sources: [%s] }' % (rtype, target, _j.dumps(note, ensure_ascii=False), source)
    for i, l in enumerate(lines):
        if re.match(r"^relations:\s*\[\s*\]\s*$", l):
            lines[i:i + 1] = ["relations:", entry]
            return "\n".join(lines)
        if re.match(r"^relations:\s*$", l):
            j = i + 1
            last = i
            while j < len(lines) and (lines[j].startswith("  - ") or lines[j].startswith("    ")):
                if not lines[j].startswith("  - {"):
                    if lines[j].startswith("  - "):
                        return None             # block-style entries: the lander adds it
                else:
                    m1, m2 = re.search(r"type:\s*([\w-]+)", lines[j]), re.search(r"target:\s*([\w/.-]+)", lines[j])
                    if m1 and m2 and m1.group(1) == rtype and m2.group(1) == target:
                        m3 = re.search(r"sources:\s*\[(.*?)\]", lines[j])
                        if m3:
                            import yaml
                            if source in (yaml.safe_load("[" + m3.group(1) + "]") or []):
                                return yaml_text
                        if m3:
                            lines[j] = lines[j][:m3.start()] + "sources: [%s]" % ((m3.group(1).strip() + ", " if m3.group(1).strip() else "") + source) + lines[j][m3.end():]
                        else:
                            lines[j] = lines[j].rstrip(" }") + ", sources: [%s] }" % source
                        return "\n".join(lines)
                last = j
                j += 1
            lines.insert(last + 1, entry)
            return "\n".join(lines)
        if re.match(r"^relations:", l):
            return None  # Never append a duplicate key for an unsupported flow list or null value.
    return yaml_text.rstrip("\n") + "\nrelations:\n" + entry + "\n"


def append_sections(existing, new):
    """Keep the existing prose; add the new sections (the new file's body without its front matter) after it."""
    body = re.sub(r"^---\n.*?\n---\n", "", new, count=1, flags=re.S).strip()
    return existing.rstrip("\n") + "\n\n" + body + "\n"


def index_alias_ids():
    p = os.path.join(MINE, "museum-index.tsv.gz")
    out = set()
    if os.path.exists(p):
        for line in gzip.open(p, "rt", encoding="utf8"):
            c = line.rstrip("\n").split("\t")
            if len(c) > 11:
                out.update(a for a in c[11].split("|") if a)
    return out


def regate(pdir, repo="."):
    """Re-gate a packet on the Mac. Returns {record: reason} of the entities removed; rewrites manifest entities, items.tsv, files/."""
    vdir = os.path.join(pdir, "verification")
    dossier = json.load(open(os.path.join(vdir, "dossier.json"), encoding="utf8"))
    man_path = os.path.join(pdir, "manifest.yaml")
    man = open(man_path, encoding="utf8").read()
    funnel = json.load(open(os.path.join(vdir, "funnel.json"), encoding="utf8"))
    bookid = re.sub(r"^vastminer-|-\d+$", "", os.path.basename(pdir))
    local_n = quote_check.norm(local_book_text(bookid))
    win_n = {}
    texts = {}
    for e in dossier:
        for f in e["facts"]:
            texts[e["record"] + "|" + f["quote"]] = f["claim"] + "\n" + f["quote"]
    hits = blocked(texts) if texts else {}
    bad = {}
    for e in dossier:
        rid, cls_slug = e["record"], e["record"].split("/", 1)
        for f in e["facts"]:
            q = f["quote"]
            if f["window"] not in win_n:
                wt = window_text(bookid, f["window"])
                win_n[f["window"]] = quote_check.norm(wt) if wt else local_n
            t = win_n[f["window"]]
            if not t and bookid.startswith(CRAWLED):
                pass                    # a crawled book (docs/engineering/99): its raw text stays on the box (R3), so the box's own quote gate stands; every other check below still runs
            elif not t:
                bad[rid] = "no copy of the book text on the Mac to re-check the quote"
            elif not quote_check.found(q, t):
                bad[rid] = "quote not in the book text on the Mac"
            elif X.HONORIFIC.search(q + f["claim"]):
                bad[rid] = "honorific"
            elif X.quran_text(q) or re.search("[﴾﴿]", q):
                bad[rid] = "Qur'an text in a quote"
            elif hits.get(rid + "|" + q):
                bad[rid] = "blocked organisation: " + "; ".join(hits[rid + "|" + q])[:60]
        cls, slug = cls_slug
        ar = os.path.join(repo, "content", "ar", cls, slug + ".md")
        if rid not in bad and os.path.exists(ar) and os.path.getsize(ar) >= THIN and os.path.exists(os.path.join(repo, "content", "en", cls, slug + ".md")) \
                and os.path.getsize(os.path.join(repo, "content", "en", cls, slug + ".md")) >= THIN:
            bad[rid] = "record no longer thin on origin/main"
    # a NEW record must still be new on origin/main: its id may not exist, nor be an alias of another record
    man0 = open(man_path, encoding="utf8").read()
    new_ids = set(json.loads(re.search(r"^new_entities: (\[.*\])", man0, re.M).group(1))) if re.search(r"^new_entities: (\[.*\])", man0, re.M) else set()
    idx_alias = index_alias_ids()
    for rid in new_ids:
        if os.path.exists(os.path.join(repo, "data", rid.split("/", 1)[0], rid.split("/", 1)[1] + ".yaml")) or rid in idx_alias:
            bad[rid] = "new id exists on origin/main (or is an alias)"
    # prose files and data records: scan the produced text as well (one scan for all files)
    ptexts = {}
    for f in glob.glob(os.path.join(pdir, "files", "content", "*", "*", "*.md")) + glob.glob(os.path.join(pdir, "files", "data", "*", "*.yaml")):
        ptexts[f] = open(f, encoding="utf8").read()
    ph = blocked({"%s/%s" % (f.split(os.sep)[-2], os.path.basename(f)[:-3]) + "@" + f: t for f, t in ptexts.items()}) if ptexts else {}
    for f, t in ptexts.items():
        rid = "%s/%s" % (f.split(os.sep)[-2], os.path.basename(f)[:-3])
        if ph.get(rid + "@" + f):
            bad[rid] = "blocked organisation in prose: " + "; ".join(ph[rid + "@" + f])[:60]
        if X.HONORIFIC.search(t):
            bad[rid] = "honorific in prose or data"
    for rid in bad:
        cls, slug = rid.split("/", 1)
        for lang in glob.glob(os.path.join(pdir, "files", "content", "*", cls, slug + ".md")) + glob.glob(os.path.join(pdir, "files", "data", cls, slug + ".yaml")):
            os.remove(lang)
    items = [l for l in open(os.path.join(vdir, "items.tsv"), encoding="utf8").read().splitlines() if l and l.split("#")[0] not in bad]
    open(os.path.join(vdir, "items.tsv"), "w", encoding="utf8").write("\n".join(items) + "\n")
    ents = [e["record"] for e in dossier if e["record"] not in bad]
    # existing prose is kept, the new sections appended; the record's data file gains the source
    src = re.search(r'data_source_additions: (\[.*\])', man)
    adds = {a["record"]: a["source"] for a in json.loads(src.group(1))} if src else {}
    for rid in ents:
        cls, slug = rid.split("/", 1)
        for lang in ("ar",):
            nf = os.path.join(pdir, "files", "content", lang, cls, slug + ".md")
            ex = os.path.join(repo, "content", lang, cls, slug + ".md")
            if os.path.exists(nf) and os.path.exists(ex) and os.path.getsize(ex) > 0:
                new = open(nf, encoding="utf8").read()
                if not new.startswith("<!--merged"):
                    open(nf, "w", encoding="utf8").write(append_sections(open(ex, encoding="utf8").read(), new))
        dy = os.path.join(repo, "data", cls, slug + ".yaml")
        if os.path.exists(dy) and rid in adds:
            new_yaml = add_source(open(dy, encoding="utf8").read(), adds[rid])
            if new_yaml is not None:
                out = os.path.join(pdir, "files", "data", cls, slug + ".yaml")
                os.makedirs(os.path.dirname(out), exist_ok=True)
                open(out, "w", encoding="utf8").write(new_yaml)
    # relations: typed edges for the records, every one validated against schema/predicates.yaml (domain and range), the target record must exist
    rsrc = re.search(r"^relation_additions: (\[.*\])", man, re.M)
    rels_in = json.loads(rsrc.group(1)) if rsrc else []
    applied, rel_dropped = 0, collections.Counter()
    try:
        import yaml as _y
        preds = _y.safe_load(open(os.path.join(repo, "schema", "predicates.yaml"), encoding="utf8")) or {}
    except Exception:
        preds = {}
    for ra in rels_in:
        rid, rtype, tgt = ra["record"], ra["type"], ra["target"]
        pdef = preds.get(rtype) or {}
        if rid in bad or rid not in set(ents):
            rel_dropped["record_not_packed"] += 1
            continue
        if not pdef or rid.split("/")[0] not in (pdef.get("domain") or []) or tgt.split("/")[0] not in (pdef.get("range") or []):
            rel_dropped["predicate_domain_range"] += 1
            continue
        tc, ts = tgt.split("/", 1)
        if not os.path.exists(os.path.join(repo, "data", tc, ts + ".yaml")) and tgt not in new_ids:
            rel_dropped["target_not_on_main"] += 1
            continue
        cls, slug = rid.split("/", 1)
        outp = os.path.join(pdir, "files", "data", cls, slug + ".yaml")
        basep = outp if os.path.exists(outp) else os.path.join(repo, "data", cls, slug + ".yaml")
        if not os.path.exists(basep):
            rel_dropped["record_file_missing"] += 1
            continue
        if not ra.get("loc") or not ra.get("quote"):
            rel_dropped["relation_evidence_missing"] += 1
            continue
        note = M_isolate("شاهد المصدر: " + ra["quote"] + " — " + ra["loc"])
        ny = add_relation(open(basep, encoding="utf8").read(), rtype, tgt, ra["source"], note)
        if ny is None:
            rel_dropped["relations_block_style"] += 1
            continue
        os.makedirs(os.path.dirname(outp), exist_ok=True)
        open(outp, "w", encoding="utf8").write(ny)
        applied += 1
    funnel["funnel"]["relations_applied_on_mac"] = applied
    funnel["funnel"]["relations_dropped_on_mac"] = dict(rel_dropped)
    # manifest: entities, exclusions
    man = re.sub(r"^entities: .*$", "entities: " + json.dumps(ents), man, flags=re.M)
    man = re.sub(r"^new_entities: .*$", "new_entities: " + json.dumps([r for r in ents if r in new_ids]), man, flags=re.M)
    man = re.sub(r"^exclusions: .*$", "exclusions: " + json.dumps([{"what": r, "reason": "mac ingest re-gate: " + w} for r, w in sorted(bad.items())], ensure_ascii=False), man, flags=re.M)
    open(man_path, "w", encoding="utf8").write(man)
    funnel["funnel"]["entities_packed_after_mac_regate"] = len(ents)
    if bookid.startswith(CRAWLED):
        funnel["mac_regate_quote_check"] = "box only: raw text of a crawled book stays on the box"
    funnel["mac_regate_removed"] = bad
    json.dump(funnel, open(os.path.join(vdir, "funnel.json"), "w", encoding="utf8"), ensure_ascii=False, indent=1)
    return bad


# ------------------------------------------------------------------ translation queue (founder rule, 5 Dec 2026: ALL translation is done in Word on the Windows laptop)
QUEUE_DIR = lambda: os.path.join(BR, "comms", "translate-queue")
# Row parts: A-prose = a page (content/<lang>/<class>/<slug>.md from content/ar or content/en); B-data (new here, 5 Dec 2026) = the label and summary
# blocks of a data record (source_path = target_path = data/<class>/<slug>.yaml: the file gains the language block; scripts/local-mt/data_strings.py).
QUEUE_HEAD = "seq\tpart\tclass\tslug\treason\tsource_path\ttarget_path\tsource_bytes"
FROM_AR = ("ur", "tr", "id", "en")           # Arabic is the source (doc 63: tr and id always; the laptop queue README: ur and en too)
FROM_EN = ("fr", "es")                       # French and Spanish are translated from English, so queued only once the English page exists
SACRED = ("passage", "practice", "question")  # doc 63: fr and es come from Arabic for these classes
LANGS_DEBT = FROM_AR + FROM_EN


def queue_rows(path, rows):
    """Append rows (class, slug, reason, source_path, target_path, bytes) to comms/translate-queue/<lang>.tsv; a page already in the file is skipped."""
    os.makedirs(os.path.dirname(path), exist_ok=True)
    have, seq = set(), 0
    if os.path.exists(path):
        for l in open(path, encoding="utf8").read().splitlines()[1:]:
            c = l.split("\t")
            if len(c) >= 4:
                have.add((c[1], c[2], c[3]))
                seq = max(seq, int(c[0]) if c[0].isdigit() else 0)
    new = [r for r in rows if ((r[6] if len(r) > 6 else "A-prose"), r[0], r[1]) not in have]
    with open(path, "a", encoding="utf8") as f:
        if not os.path.getsize(path) if os.path.exists(path) else True:
            f.write(QUEUE_HEAD + "\n")
        for r in new:
            seq += 1
            f.write("\t".join([str(seq), r[6] if len(r) > 6 else "A-prose", r[0], r[1], r[2], r[3], r[4], str(r[5])]) + "\n")
    return len(new)


def pending_path():
    return os.path.join(MINE, "translation-pending.tsv")


def queue_translation(pdir, repo="."):
    """One row per page per language for every entity of an ingested packet. ur, tr, id and en (from Arabic) go to the laptop queue at once;
    fr and es (from English) wait in <mine>/translation-pending.tsv until the English page (or, for data rows, the English label) is on origin/main.
    A NEW record also gets B-data rows (its label and summary) for all six languages. Nothing is translated here."""
    man = open(os.path.join(pdir, "manifest.yaml"), encoding="utf8").read()
    ents = json.loads(re.search(r"^entities: (\[.*\])", man, re.M).group(1))
    new = set(json.loads(re.search(r"^new_entities: (\[.*\])", man, re.M).group(1)))
    out = {l: [] for l in LANGS_DEBT}
    pend = []
    for rid in ents:
        cls, slug = rid.split("/", 1)
        src = "content/ar/%s/%s.md" % (cls, slug)
        f = os.path.join(pdir, "files", src)
        size = os.path.getsize(f) if os.path.exists(f) else 0
        dsrc = "data/%s/%s.yaml" % (cls, slug)
        dsize = os.path.getsize(os.path.join(pdir, "files", dsrc)) if os.path.exists(os.path.join(pdir, "files", dsrc)) else 0
        for lang in LANGS_DEBT:
            from_en = lang in FROM_EN and cls not in SACRED
            if size:
                tgt = "content/%s/%s/%s.md" % (lang, cls, slug)
                if from_en:
                    pend.append((lang, cls, slug, size, "prose"))
                else:
                    out[lang].append((cls, slug, "stale" if os.path.exists(os.path.join(repo, tgt)) else "missing", src, tgt, size, "A-prose"))
            if rid in new:
                if from_en:
                    pend.append((lang, cls, slug, dsize, "data"))
                else:
                    out[lang].append((cls, slug, "missing", dsrc, dsrc, dsize, "B-data"))
    n = {l: queue_rows(os.path.join(QUEUE_DIR(), l + ".tsv"), r) for l, r in out.items() if r}
    if pend:
        os.makedirs(MINE, exist_ok=True)
        have = set(open(pending_path(), encoding="utf8").read().splitlines()) if os.path.exists(pending_path()) else set()
        with open(pending_path(), "a", encoding="utf8") as g:
            for r in pend:
                line = "\t".join(map(str, r))
                if line not in have:
                    g.write(line + "\n")
    return n


def has_en_label(path):
    try:
        import yaml
        return bool(((yaml.safe_load(open(path, encoding="utf8")) or {}).get("label") or {}).get("en"))
    except Exception:
        return False


def release_fr_es(repo="."):
    """Queue fr and es rows for pages whose English page (data rows: English label) now exists (the checkout is origin/main); returns {lang: rows appended}."""
    if not os.path.exists(pending_path()):
        return {}
    keep, rows = [], {l: [] for l in FROM_EN}
    for line in open(pending_path(), encoding="utf8").read().splitlines():
        c = line.split("\t")
        lang, cls, slug, size = c[:4]
        kind = c[4] if len(c) > 4 else "prose"
        if kind == "data":
            d = os.path.join(repo, "data", cls, slug + ".yaml")
            if has_en_label(d):
                rows[lang].append((cls, slug, "missing", "data/%s/%s.yaml" % (cls, slug), "data/%s/%s.yaml" % (cls, slug), os.path.getsize(d), "B-data"))
            else:
                keep.append(line)
            continue
        en = os.path.join(repo, "content", "en", cls, slug + ".md")
        if os.path.exists(en):
            tgt = "content/%s/%s/%s.md" % (lang, cls, slug)
            rows[lang].append((cls, slug, "stale" if os.path.exists(os.path.join(repo, tgt)) else "missing", "content/en/%s/%s.md" % (cls, slug), tgt, os.path.getsize(en), "A-prose"))
        else:
            keep.append(line)
    open(pending_path(), "w", encoding="utf8").write("".join(l + "\n" for l in keep))
    return {l: queue_rows(os.path.join(QUEUE_DIR(), l + ".tsv"), r) for l, r in rows.items() if r}


def ingest(boxes=None, repo=".", push=False):
    dest = os.path.join(PACKETS, "drafting")
    os.makedirs(dest, exist_ok=True)
    n = 0
    for pdir in sorted(glob.glob(os.path.join(BR, "from-*", "packets", "vastminer-*"))):
        box = pdir.split(os.sep)[-3][len("from-"):]
        if boxes and box not in boxes:
            continue
        target = os.path.join(dest, os.path.basename(pdir))
        if any(os.path.exists(os.path.join(PACKETS, st, os.path.basename(pdir))) for st in ("drafting", "verified", "landed", "rejected")):
            continue
        shutil.copytree(pdir, target)
        bad = regate(target, repo)
        n += 1
        q = queue_translation(target, repo)
        print("ingested %s (from %s): %d entities removed by the Mac re-gate %s; translation rows queued %s" % (os.path.basename(pdir), box, len(bad), bad or "", q))
    rel = release_fr_es(repo)
    if rel:
        print("fr/es rows released (English page now exists):", rel)
    if push and os.path.isdir(QUEUE_DIR()):
        bridge_commit(["comms/translate-queue"], "translate-queue: rows for %d mined packets" % n)
    print("%d packets copied to %s (never to main)" % (n, dest))
    ln = write_leads(repo)
    print("leads written to %s: %d for existing records, %d for new ones, %d facts (%d facts dropped: already stated or against a rule)"
          % (LEADS, ln["leads_existing"], ln["leads_new"], ln["facts_in_leads"], ln["facts_dropped_duplicate_or_rule"]))
    if ln["links_refused_by_anchor"]:
        print("  %d leads were linked to a record whose names or death year do not fit the entry: written as new entries" % ln["links_refused_by_anchor"])
    return n


# ------------------------------------------------------------------ leads for prose enrichment (founder, 6 Dec 2026)
LEADS = os.environ.get("MINE_LEADS", os.path.join(PG, "vast", "leads"))


def lead_key(lead):
    e = lead.get("entity")
    return "%s|%s|%s" % (lead.get("book", ""), lead.get("window", ""), e if isinstance(e, str) else (e or {}).get("entry_id") or (e or {}).get("proposed_id") or (e or {}).get("label_ar", ""))


def leads_of_result(r):
    """The leads of one window result. A result mined since 6 December 2026 carries them (`leads`, written by mine_job.window_leads). An older one is
    read back from what it stored: the facts of the entities it packed (new records, and matched records that were thin). The facts of a matched record
    that was not thin were not stored before that date and cannot be recovered without mining the window again."""
    if isinstance(r.get("leads"), list):
        return r["leads"]
    out = []
    for e in r.get("entities") or []:
        if e.get("relation_only") or not e.get("record"):
            continue
        facts = [{"claim": f.get("claim", ""), "quote": f.get("quote", ""), "source": e.get("source_id", ""), "page": f.get("page"), "loc": f.get("loc", "")}
                 for f in e.get("facts") or [] if f.get("claim") and f.get("quote") and f.get("claim") != e.get("summary_ar")]   # a stub card's only "fact" is its own summary sentence
        if not facts:
            continue
        new = bool(e.get("new"))
        entity = {"proposed_id": e["record"], "class": e.get("class", ""), "label_ar": e.get("label_ar", ""), "drafted": True} if new else e["record"]
        out.append({"book": r.get("book", ""), "window": r.get("window"), "entity": entity, "status": "new" if new else "existing_thin", "facts": facts, "backfilled": True,
                    "anchor": {"headword": e.get("name") or e.get("label_ar", ""), "heading": "", "died_ah": e.get("died_ah"), "page": facts[0].get("page"), "loc": facts[0].get("loc", "")}})
    return out


LEAD_STOP = {"بن", "ابن", "ابو", "ابي", "ام", "بنت", "ال", "عبد"}


def lead_index():
    """id -> (name words of the label and aliases, death year AH) from the museum index the miner links against."""
    path = os.path.join(MINE, "museum-index.tsv.gz")
    out = {}
    if os.path.exists(path):
        M = mj()
        with gzip.open(path, "rt", encoding="utf8") as f:
            for row in csv.DictReader(f, delimiter="\t"):
                out[row["id"]] = (set(M.norm(row.get("label_ar", "") + " " + row.get("aliases", "")).split()) - LEAD_STOP, row.get("died_ah") or "")
    return out


def anchor_lead(lead, index):
    """The entry anchor (orchestrator, 6 Dec 2026): a lead says which ENTRY of the book it comes from, and is never joined to another entry by label.
    Every line gets `anchor` (headword, page, loc, death year) and `entry` (<book>:w<window>:p<page>). A lead linked to an EXISTING record stays on it
    only when the entry's headword shares a name word with the record's label or aliases, and the death years are within 2 when both are known;
    otherwise it is written as a new entry (`was_linked_to` keeps the refused id). A NEW lead is keyed by its entry (`entity.entry_id`), not by the
    proposed id: two boxes can propose the same id for two different men."""
    M = mj()
    lead = dict(lead)
    a = dict(lead.get("anchor") or {})
    f0 = (lead.get("facts") or [{}])[0]
    e = lead.get("entity")
    a.setdefault("headword", "" if isinstance(e, str) else (e or {}).get("label_ar", ""))
    a.setdefault("page", f0.get("page"))
    a.setdefault("loc", f0.get("loc", ""))
    a.setdefault("died_ah", None)
    lead["anchor"] = a
    lead["entry"] = "%s:w%s:p%s" % (lead.get("book", ""), lead.get("window", ""), a.get("page", ""))
    if isinstance(e, str):
        words, died = index.get(e, (set(), ""))
        head = set(M.norm(a["headword"] + " " + a.get("heading", "")).split()) - LEAD_STOP
        years_ok = True
        try:
            if a.get("died_ah") not in (None, "") and died not in (None, ""):
                years_ok = abs(int(a["died_ah"]) - int(died)) <= 2
        except (TypeError, ValueError):
            pass
        if e not in index:
            lead["link_unverified"] = "record not in the museum index"
        elif not a["headword"]:
            lead["link_unverified"] = "no headword stored for this window"       # results mined on 6 Dec 2026 before the anchor: the name was not kept
        elif not (head & words) or not years_ok:
            cls = e.split("/", 1)[0]
            lead["entity"] = {"proposed_id": "", "class": cls, "label_ar": a["headword"], "drafted": False, "was_linked_to": e,
                              "why": "death_year_differs" if (head & words) else "headword_not_in_record_names"}
            lead["status"] = "new"
            e = lead["entity"]
    if isinstance(e, dict):
        lead["entity"] = dict(e, entry_id="%s@%s" % (e.get("proposed_id") or e.get("label_ar", ""), lead["entry"]))
    return lead


def record_says(repo, rid, cache):
    """The normalised text of what a record already states on this checkout: its data file and its Arabic page."""
    if rid not in cache:
        parts = []
        for p in (os.path.join(repo, "data", rid + ".yaml"), os.path.join(repo, "content", "ar", rid + ".md")):
            try:
                parts.append(open(p, encoding="utf8").read())
            except OSError:
                pass
        cache[rid] = mj().norm(" ".join(parts))
    return cache[rid]


def filter_lead(lead, repo, cache):
    """The duplicate filter: for an existing record, drop a fact the record already states (the same claim after normalisation, or the quote already
    in its page or data). The rest is kept, thin record or not. A fact that fails the standing rules is never written, whatever produced it."""
    M = mj()
    e = lead.get("entity")
    if isinstance(e, str):
        said = record_says(repo, e, cache)
    elif isinstance(e, dict) and e.get("drafted") and e.get("proposed_id"):   # a new record this miner drafted may have landed since: compare with what its page now says
        said = record_says(repo, e["proposed_id"], cache)
    else:
        said = ""
    keep = []
    for f in lead.get("facts") or []:
        claim, quote = str(f.get("claim") or "").strip(), str(f.get("quote") or "").strip()
        if not claim or not (3 <= len(quote.split()) <= 25):
            continue
        if M.HONORIFIC.search(claim + " " + quote) or M.BLOCKED.search(claim + " " + quote) or re.search("[﴾﴿]", claim + quote):
            continue
        if said and (M.norm(claim) in said or M.norm(quote) in said):
            continue
        keep.append(f)
    return dict(lead, facts=keep)


def lead_results():
    """Every stored window result: the bridge (every box) and the archived runs under prose-gaps/vast/mine/archive-*."""
    out = load_results()
    for f in sorted(glob.glob(os.path.join(MINE, "archive-*", "*", "w*.json"))):
        try:
            d = json.load(open(f, encoding="utf8"))
        except ValueError:
            continue
        if isinstance(d, dict):
            out.append(d)
    return out


def write_leads(repo=".", results=None):
    """Appends the leads of every window result not yet seen to prose-gaps/vast/leads/<book>.jsonl, one line per (entity, window). On the drive only:
    the lines carry quotes of the book. Returns the counts of this call."""
    os.makedirs(LEADS, exist_ok=True)
    seen_path = os.path.join(LEADS, "_seen.json")
    seen = set(json.load(open(seen_path, encoding="utf8"))) if os.path.exists(seen_path) else set()
    keys = set()
    for f in glob.glob(os.path.join(LEADS, "*.jsonl")):
        for line in open(f, encoding="utf8"):
            try:
                keys.add(lead_key(json.loads(line)))
            except ValueError:
                continue
    n, cache, files = collections.Counter(), {}, {}
    index = lead_index()
    for r in lead_results() if results is None else results:
        rid = "%s|%s|%s" % (r.get("id", ""), r.get("model", ""), "leads" if isinstance(r.get("leads"), list) else "stored")
        if rid in seen or not r.get("book"):
            continue
        seen.add(rid)
        for lead in leads_of_result(r):
            n["facts_dropped_duplicate_or_rule"] += len(lead.get("facts") or [])
            was = lead.get("status")
            lead = anchor_lead(lead, index)
            n["links_refused_by_anchor"] += 1 if was != lead["status"] else 0
            lead = filter_lead(lead, repo, cache)
            n["facts_dropped_duplicate_or_rule"] -= len(lead["facts"])
            if not lead["facts"] or lead_key(lead) in keys:
                continue
            keys.add(lead_key(lead))
            book = re.sub(r"[^A-Za-z0-9._-]", "-", str(lead.get("book") or r["book"]))
            if book not in files:
                files[book] = open(os.path.join(LEADS, book + ".jsonl"), "a", encoding="utf8")
            files[book].write(json.dumps(lead, ensure_ascii=False) + "\n")
            n["leads_new" if lead["status"] == "new" else "leads_existing"] += 1
            n["facts_in_leads"] += len(lead["facts"])
    for f in files.values():
        f.close()
    json.dump(sorted(seen), open(seen_path, "w", encoding="utf8"))
    return n


def leads_totals():
    n = collections.Counter()
    for f in glob.glob(os.path.join(LEADS, "*.jsonl")):
        for line in open(f, encoding="utf8"):
            try:
                d = json.loads(line)
            except ValueError:
                continue
            n["leads_new" if d.get("status") == "new" else "leads_existing"] += 1
            n["leads_" + str(d.get("status"))] += 0 if d.get("status") == "new" else 1
            n["facts_in_leads"] += len(d.get("facts") or [])
    return n


# ------------------------------------------------------------------ report, questions, status
def report(book=None):
    res = load_results(book)
    fun, drops = collections.Counter(), collections.Counter()
    for r in res:
        fun.update(r.get("funnel") or {})
        for d in r.get("drops") or []:
            drops["%s: %s" % (d["stage"], d["reason"].split(":")[0])] += 1
    order = ["windows", "windows_ocr_unreadable", "windows_blocked", "entities_extracted", "facts_extracted", "facts_gate_pass", "entities_gate_pass", "link_match",
             "link_new", "link_ambiguous", "entities_not_thin", "entities_to_draft", "facts_not_identifying", "facts_identified", "sentences_drafted_ar", "sentences_gate_pass_ar", "sentences_lexical_pass_ar", "sentences_xcheck_pass_ar",
             "new_drafted", "new_card_only", "entities_ready"]
    packed = len({os.path.basename(x) for x in packet_dirs() + glob.glob(os.path.join(BR, "from-*", "packets", "vastminer-*"))})
    lines = ["funnel (%d window results%s):" % (len(res), " of " + book if book else "")]
    lines += ["  %-28s %d" % (k, fun[k]) for k in order if k in fun]
    lines.append("  packets on the drive or the bridge: %d" % packed)
    lt = leads_totals()
    lines += ["  %-28s %d" % (k, lt[k]) for k in ("leads_existing", "leads_existing_thin", "leads_existing_not_thin", "leads_new", "facts_in_leads")]
    for k in ("leads_existing", "leads_new", "facts_in_leads"):   # the lines written on the drive (after the duplicate filter), not the miner's own count
        fun[k] = lt[k]
    lines.append("top drop reasons:")
    lines += ["  %5d  %s" % (c, k) for k, c in drops.most_common(12)]
    stop, why = auto_stop(res[-200:])
    lines.append("auto-stop: %s" % (why if stop else "no"))
    txt = "\n".join(lines)
    print(txt)
    os.makedirs(MINE, exist_ok=True)
    with open(os.path.join(MINE, "funnel.tsv"), "w", encoding="utf8") as f:
        f.write("metric\tvalue\n" + "\n".join("%s\t%d" % kv for kv in sorted(fun.items())) + "\n")
    return fun, drops


def questions(book, repo="."):
    """Identity questions for Gemini and ChatGPT (ext_verify items): 'the entry describes the same person as record X' against the book's own words."""
    rows = []
    for r in load_results(book):
        for q in r.get("questions") or []:
            for c in (q.get("candidates") or [])[:3]:
                rows.append((q, c, r["window"]))
    d = os.path.join(MINE, "questions", book)
    os.makedirs(os.path.join(d, "verification"), exist_ok=True)
    cfg = book_config(book)
    with open(os.path.join(d, "verification", "items.tsv"), "w", encoding="utf8") as f:
        for i, (q, c, w) in enumerate(rows, 1):
            museum = "The book entry headed «%s» describes the same %s as the museum record %s (%s%s)." % (
                q["entity"], q["class"], c["id"], c.get("label_ar", ""), (", died %s AH" % c["died_ah"]) if c.get("died_ah") else "")
            f.write("\t".join(["q%d" % i, " ".join(museum.split()), " ".join(str(q["quote"]).split()),
                               "%s, window %s" % (cfg.get("source_ref", book), w)]) + "\n")
    print("%d identity questions -> %s (then: ext_verify.py build %s)" % (len(rows), d, d))
    return len(rows)


def status():
    try:
        import vast_sync
        for line in vast_sync.ocr_progress():
            print("BOARD:", line)
    except Exception as e:
        print("ocr progress not read:", str(e)[:80])
    stop, why = auto_stop()
    print("STOP-MINER: %s; auto-stop: %s" % ("YES" if stop_requested() else "no", why if stop else "no"))
    print("packets:", len(packet_dirs()), "| orders log:", os.path.join(MINE, "orders.tsv"))


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    i = sub.add_parser("index")
    i.add_argument("--repo", default=".")
    i.add_argument("--classes", default="person,work,place,event,group")
    i.add_argument("--push", action="store_true")
    p = sub.add_parser("prepare")
    p.add_argument("book")
    p.add_argument("--text-file", required=True)
    p.add_argument("--source")
    p.add_argument("--ref")
    p.add_argument("--offset", type=int)
    p.add_argument("--vol", type=int, default=1)
    p.add_argument("--preset", default="auto")
    p.add_argument("--loc-style")
    q = sub.add_parser("queue")
    q.add_argument("book")
    q.add_argument("--box")
    q.add_argument("--source")
    q.add_argument("--ref")
    q.add_argument("--limit-windows", type=int, default=0, help="the LAST window to mine (with --start-window: the range ends here)")
    q.add_argument("--start-window", type=int, default=1, help="first window to mine, for example 800 to test on the body of a dictionary")
    q.add_argument("--windows", help="a-b: the same as --start-window a --limit-windows b")
    q.add_argument("--max-windows", type=int, default=40)
    q.add_argument("--push", action="store_true")
    g = sub.add_parser("ingest")
    g.add_argument("--box", default="")
    g.add_argument("--repo", default=".")
    g.add_argument("--push", action="store_true")
    sub.add_parser("translation-release").add_argument("--repo", default=".")
    r = sub.add_parser("report")
    r.add_argument("--book")
    qs = sub.add_parser("questions")
    qs.add_argument("book")
    f = sub.add_parser("firstpass")
    f.add_argument("packet")
    sub.add_parser("status")
    a = ap.parse_args(argv)
    if a.cmd in ("index", "prepare") and not os.path.isdir("data"):
        sys.exit("run from the repository root")
    if a.cmd == "index":
        index_cmd(a.repo, a.classes.split(","), a.push)
    elif a.cmd == "prepare":
        cfg = book_config(a.book, a.source, a.ref)
        if a.loc_style:
            cfg["loc_style"] = a.loc_style
        prepare(a.book, a.text_file, cfg, a.offset, a.vol, a.preset)
    elif a.cmd == "queue":
        st, lim = a.start_window, a.limit_windows
        if a.windows:
            st, lim = (int(x) for x in a.windows.split("-"))
        queue_cmd(a.book, a.box, a.source, a.ref, lim, a.max_windows, a.push, st)
    elif a.cmd == "ingest":
        ingest([b for b in a.box.split(",") if b], a.repo, a.push)
    elif a.cmd == "translation-release":
        print(release_fr_es(a.repo))
    elif a.cmd == "report":
        report(a.book)
    elif a.cmd == "questions":
        questions(a.book)
    elif a.cmd == "firstpass":
        firstpass_cmd(a.packet)
    else:
        status()


if __name__ == "__main__":
    main()

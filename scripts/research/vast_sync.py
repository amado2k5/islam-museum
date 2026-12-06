#!/usr/bin/env python3
"""Mac side of the bridge to the rented Vast.ai server, agent `vast` (lane prose-gaps, 2 Dec 2026; doc 92).

The bridge is a private git repository (islam-museum-vast-bridge), cloned at <harvest>/prose-gaps/vast-bridge/bridge.
One writer per folder: this script writes to-vast/ only; the server writes from-vast/ and status/ only.

  python3 scripts/research/vast_sync.py sync                      push to-vast/, pull the server's files, mirror them back
  python3 scripts/research/vast_sync.py orders <packet dir> [--records N] [--skip-lang xx]
        turn a packet's verified ar/en prose into translation work orders (one file per record and language:
        ur, tr, id from the Arabic page, fr, es from the English page) in to-vast/work/
  python3 scripts/research/vast_sync.py draft-orders <namespace> <person-slug | class/slug> ...   draft orders (ar and en pages from a dossier's facts only)
  python3 scripts/research/vast_sync.py report                    queue length, results, token-check pass rate, minutes per order

Mirroring back: from-vast/results/*.json -> prose-gaps/vast/results/; from-vast/msg/*.md -> comms/to-<recipient>/
(the file's own `to:` line); status/vast.md -> comms/status/vast.md. Mailbox messages for vast (comms/to-vast/*.md)
are copied to to-vast/msg/ once (state in vast-bridge/mirrored.txt). Text only: no keys, no tokens, no source books.
"""
import glob
import json
import os
import re
import shutil
import subprocess
import sys

HARVEST = os.environ.get("HARVEST", "/Volumes/exmicroSD/islam-museum-harvest")
PG = os.path.join(HARVEST, "prose-gaps")
BR = os.path.join(PG, "vast-bridge", "bridge")
COMMS = os.path.join(PG, "comms")
RES = os.path.join(PG, "vast", "results")
STATE = os.path.join(PG, "vast-bridge", "mirrored.txt")
SRC = {"ur": "ar", "tr": "ar", "id": "ar", "fr": "en", "es": "en"}


def git(*a):
    r = subprocess.run(["git", "-C", BR, *a], capture_output=True, text=True)
    return r.returncode, (r.stdout + r.stderr).strip()


def mirrored():
    return set(open(STATE, encoding="utf8").read().split()) if os.path.exists(STATE) else set()


SERVERS = ["vast", "vast2", "vast3", "vast5", "vast6", "vast7", "vast8", "vast9", "vast10", "vast11", "vast12", "vast13", "vast14", "vast15", "vast16", "vast17", "vast18", "vast19", "vast20", "mac1"]  # mac1 = the founder's Mac running the same miner worker on local Ollama models (sixth miner, 5 Dec 2026); vast = first server (A6000), vast2 = H100 NVL, vast3, vast5 and vast6 = more A6000 rented 4 Dec 2026 (vast4 deleted 4 Dec 2026, Cloudflare-blocked IP; vast6 = Romania) for the Assabile audio transcription
KEEP1, FILL2 = 0, 2000      # balance(): the first server keeps at least KEEP1 waiting orders; the second is topped up to FILL2


def pending(srv):
    wd, rd = os.path.join(BR, "to-" + srv, "work"), os.path.join(BR, "from-" + srv, "results")
    if not os.path.isdir(wd):
        return []
    return [f for f in sorted(os.listdir(wd)) if f.endswith(".json") and not os.path.exists(os.path.join(rd, f))]


def balance():
    """Neither server may idle (founder, 3 Dec 2026). Orders are written to to-vast/work; extract orders go to the faster server
    (vast2), then drafts are moved over until vast2 has FILL2 waiting, never taking the first server below KEEP1."""
    w1, w2 = os.path.join(BR, "to-vast", "work"), os.path.join(BR, "to-vast2", "work")
    os.makedirs(w2, exist_ok=True)
    p1, p2 = pending("vast"), len(pending("vast2"))
    try:  # the H100 is paused while the YouTube channel run has priority (founder, 3 Dec 2026): send it nothing
        if json.load(open(os.path.join(os.path.dirname(os.path.dirname(RES)), "vast-route.json"))).get("h100") == "paused":
            return 0
    except Exception:
        pass
    # Founder, 3 Dec 2026: the A6000 (vast) is dedicated to harvesting and mining (browser harvest, Assabile download and transcription,
    # web research). Those orders stay on it; everything else (drafts, extraction, identity) goes to the H100 (vast2).
    A6000_ONLY = ("assabile__", "transcribe__", "harvest__", "research__", "ocr__", "ocrclean__")
    heavy = lambda f: "ext__" in f or f.startswith("ident__")  # extraction and identity orders (any prefix) go to the H100 (vast2)
    # While the A6000 is down (the monitor writes prose-gaps/vast-route.json from the console) those orders go to the H100 too (founder, 3 Dec 2026).
    try:
        a6000_up = json.load(open(os.path.join(os.path.dirname(os.path.dirname(RES)), "vast-route.json"))).get("a6000") == "up"
    except Exception:
        a6000_up = True
    keep = (lambda f: f.startswith(A6000_ONLY)) if a6000_up else (lambda f: False)
    dedicated = lambda f: f.startswith(A6000_ONLY)
    ext = [f for f in p1 if (heavy(f) or dedicated(f)) and not keep(f)]
    rest = [f for f in p1 if not heavy(f) and not keep(f) and not f.startswith("zzalt")]
    moved = 0
    for f in ext + rest:
        if not heavy(f) and not dedicated(f) and (p2 + moved >= FILL2 or len(p1) - moved <= KEEP1):
            break
        try:
            shutil.move(os.path.join(w1, f), os.path.join(w2, f))
        except FileNotFoundError:  # a feeder or another sync took it in the meantime
            continue
        moved += 1
    return moved


def ocr_progress():
    """OCR progress of the boxes (founder, 5 Dec 2026): read the new or changed from-<box>/progress/ocr__<book>.json files (written by tools/ocr_job.py on every
    yield, resume, finish and failure), append ONE line per event to BOARD.md and keep the table prose-gaps/vast/ocr-progress.tsv. Returns the lines added."""
    state_path = os.path.join(PG, "vast", "ocr-progress-state.json")
    seen = json.load(open(state_path)) if os.path.exists(state_path) else {}
    rows, added = {}, []
    for f in sorted(glob.glob(os.path.join(BR, "from-*", "progress", "ocr__*.json"))):
        try:
            d = json.load(open(f, encoding="utf8"))
        except ValueError:
            continue
        key = "%s/%s" % (d["box"], d["book"])
        rows[key] = d
        sig = "%s|%s|%s" % (d["last_event"], d["pages_done"], d["time"])
        if seen.get(key) != sig:
            seen[key] = sig
            added.append("- [%s] %s OCR %s: %s, %d/%d pages (%s%%)" % (d["time"].replace("T", " ")[:16], d["box"], d["book"], d["last_event"], d["pages_done"], d["pages_total"], d["percent"]))
    table = os.path.join(PG, "vast", "ocr-progress.tsv")
    if rows:
        os.makedirs(os.path.dirname(table), exist_ok=True)
        with open(table, "w", encoding="utf8") as t:
            t.write("book\tbox\tdone\ttotal\tlast_event\ttime\n")
            for k in sorted(rows):
                d = rows[k]
                t.write("\t".join(str(x) for x in (d["book"], d["box"], d["pages_done"], d["pages_total"], d["last_event"], d["time"])) + "\n")
    if added:
        with open(os.path.join(PG, "BOARD.md"), "a", encoding="utf8") as b:
            b.write("\n" + "\n".join(added) + "\n")
        json.dump(seen, open(state_path, "w"))
    return added


def sync():
    os.makedirs(RES, exist_ok=True)
    seen = mirrored()
    for srv in SERVERS:
        box = os.path.join(COMMS, "to-" + srv)
        if os.path.isdir(box):
            os.makedirs(os.path.join(BR, "to-" + srv, "msg"), exist_ok=True)
            for f in sorted(os.listdir(box)):
                if f.endswith(".md") and not f.startswith(".") and f not in seen:
                    shutil.copy(os.path.join(box, f), os.path.join(BR, "to-" + srv, "msg", f))
                    open(STATE, "a", encoding="utf8").write(f + "\n")
    git("pull", "-q", "--no-rebase", "-X", "theirs", "--no-edit", "origin", "main")
    moved = balance()
    for extra in ("to-vast3", "to-vast5", "to-vast6", "to-vast9", "to-vast10", "to-vast11", "to-vast12", "to-vast13", "to-vast14", "to-vast15", "to-mac1"):
        os.makedirs(os.path.join(BR, extra, "work"), exist_ok=True)
        k = os.path.join(BR, extra, "work", ".gitkeep")
        if not os.path.exists(k):
            open(k, "w").close()
    git("add", "-A", "to-vast", "to-vast2", "to-vast3", "to-vast5", "to-vast6", "to-vast9", "to-vast10", "to-vast11", "to-vast12", "to-vast13", "to-vast14", "to-vast15", "to-mac1")
    git("commit", "-q", "-m", "to-vast to-vast6: orders and messages")
    git("pull", "-q", "--no-rebase", "-X", "theirs", "--no-edit", "origin", "main")
    code, out = git("push", "-q", "origin", "main")
    n = 0
    for srv in SERVERS:
        rd = os.path.join(BR, "from-" + srv, "results")
        for f in os.listdir(rd) if os.path.isdir(rd) else []:
            if f.endswith(".json") and not os.path.exists(os.path.join(RES, f)):
                shutil.copy(os.path.join(rd, f), os.path.join(RES, f))
                n += 1
        md = os.path.join(BR, "from-" + srv, "msg")
        for f in os.listdir(md) if os.path.isdir(md) else []:
            if f.endswith(".md"):
                t = open(os.path.join(md, f), encoding="utf8").read()
                m = re.search(r"^to:\s*(\S+)", t, re.M)
                dest = os.path.join(COMMS, "to-" + (m.group(1) if m else "claude"))
                if os.path.isdir(dest) and not os.path.exists(os.path.join(dest, f)) and not os.path.exists(os.path.join(COMMS, "read", m.group(1) if m else "claude", f)):
                    shutil.copy(os.path.join(md, f), os.path.join(dest, f))
        st = os.path.join(BR, "status", srv + ".md")
        if os.path.exists(st):
            shutil.copy(st, os.path.join(COMMS, "status", srv + ".md"))
    for line in ocr_progress():
        print("BOARD:", line)
    print(f"synced: push {'ok' if code == 0 else out[:80]}; {n} new results; {moved} orders moved to vast2")
    try:  # the Codex lane (docs/agents/lanes/codex.md) rides on the same bridge: mirror its messages, merge its pull requests, collect its answers
        import codex_bridge
        codex_bridge.sync()
    except Exception as e:
        print("codex sync skipped:", str(e)[:80])


def body(path):
    t = open(path, encoding="utf8").read()
    m = re.match(r"^---\n.*?\n---\n?(.*)$", t, re.S)
    return (m.group(1) if m else t).strip()


def orders(packet, records, skip):
    pid = os.path.basename(packet.rstrip("/"))
    slugs = sorted(f[:-3] for f in os.listdir(os.path.join(packet, "files/content/ar/person")) if f.endswith(".md")) if os.path.isdir(os.path.join(packet, "files/content/ar/person")) else []
    out = os.path.join(BR, "to-vast", "work")
    os.makedirs(out, exist_ok=True)
    k = 0
    for slug in slugs[:records]:
        for lang, src in SRC.items():
            if lang in skip:
                continue
            p = os.path.join(packet, "files/content", src, "person", slug + ".md")
            oid = f"{pid}__{slug}__{lang}"
            fp = os.path.join(out, oid + ".json")
            if os.path.exists(p) and not os.path.exists(fp):
                json.dump({"id": oid, "job": "translate", "from": src, "to": lang, "text": body(p)}, open(fp, "w", encoding="utf8"), ensure_ascii=False)
                k += 1
    print(f"{k} orders written for {min(records, len(slugs))} records of {pid}")


def draft_orders(slugs, ns):
    """Draft pilot/production orders: one order per record and language (ar, en) from a person dossier of prose-gaps/claude/dossiers/person.
    Each fact carries its own citation token `source-id loc`; the server may use only these facts."""
    import yaml
    out = os.path.join(BR, "to-vast", "work")
    os.makedirs(out, exist_ok=True)
    k = 0
    for arg in slugs:
        cls, slug = arg.split("/", 1) if "/" in arg else ("person", arg)  # class/slug (extract dossiers) or a bare person slug
        d = yaml.safe_load(open(os.path.join(PG, "claude", "dossiers", cls, slug + ".yaml"), encoding="utf8"))
        facts = [{"fact": f["fact"], "cite": f"{f['source'].split('/', 1)[-1]} {f['loc']}", "quote": (f.get("quote") or "")[:300]} for f in d["facts"] if f.get("fact") and f.get("source")]
        lab = d.get("label") or {}
        label = lab.get("en") or slug.replace("-", " ")
        for lang in ("ar", "en"):
            oid = f"{ns}__{slug if cls == 'person' else cls + '-' + slug}__draft-{lang}"
            fp = os.path.join(out, oid + ".json")
            if not os.path.exists(fp) and len(facts) >= 3:
                json.dump({"id": oid, "job": "draft", "to": lang, "label": label, "facts": facts}, open(fp, "w", encoding="utf8"), ensure_ascii=False)
                k += 1
    print(f"{k} draft orders written")


def judge_orders(limit):
    """Judge orders: a second model (gemma3:27b) marks every sentence of each passing v2 draft SUPPORTED / UNSUPPORTED / WRONG / ATTRIBUTION
    against the dossier facts. Hints only: the Sonnet verifier still re-derives every sentence from the source."""
    out = os.path.join(BR, "to-vast", "work")
    k = 0
    for f in sorted(glob.glob(os.path.join(RES, "*draft*.json"))):
        r = json.load(open(f, encoding="utf8"))
        if r.get("prompt") != "v2" or not r.get("ok") or r.get("job") == "judge":
            continue
        oid = r["id"].replace("__draft-", "__judge-")
        fp = os.path.join(out, oid + ".json")
        src = os.path.join(out, r["id"] + ".json")
        if os.path.exists(fp) or not os.path.exists(src):
            continue
        o = json.load(open(src, encoding="utf8"))
        json.dump({"id": oid, "job": "judge", "to": r["to"], "model": "gemma3:27b", "facts": o["facts"], "draft": r["text"]}, open(fp, "w", encoding="utf8"), ensure_ascii=False)
        k += 1
        if k >= limit:
            break
    print(f"{k} judge orders written")


def retry_orders(ns):
    """Re-queue the draft orders whose last result failed the server's own checks (a fresh attempt, new id)."""
    out = os.path.join(BR, "to-vast", "work")
    k = 0
    for f in sorted(glob.glob(os.path.join(RES, "*draft*.json"))):
        r = json.load(open(f, encoding="utf8"))
        if r.get("prompt") != "v2" or r.get("ok"):
            continue
        src = os.path.join(out, r["id"] + ".json")
        if not os.path.exists(src):
            continue
        o = json.load(open(src, encoding="utf8"))
        parts = r["id"].split("__")
        nid = f"{ns}__{parts[1]}__{parts[2]}"
        fp = os.path.join(out, nid + ".json")
        if os.path.exists(fp):
            continue
        o["id"] = nid
        json.dump(o, open(fp, "w", encoding="utf8"), ensure_ascii=False)
        k += 1
    print(f"{k} retry orders written")


def report():
    wd = os.path.join(BR, "to-vast", "work")
    total = len([f for f in os.listdir(wd) if f.endswith(".json")]) if os.path.isdir(wd) else 0
    res = [json.load(open(os.path.join(RES, f), encoding="utf8")) for f in os.listdir(RES) if f.endswith(".json")] if os.path.isdir(RES) else []
    ok = sum(1 for r in res if r.get("ok"))
    secs = sum(r.get("seconds", 0) for r in res)
    print(f"orders {total}, results {len(res)}, token+honorific checks passed {ok}, waiting {total - len(res)}, mean {secs / max(1, len(res)):.0f} s per order")


if __name__ == "__main__":
    a = sys.argv[1:]
    if a[:1] == ["sync"]:
        sync()
    elif a[:1] == ["orders"] and len(a) >= 2:
        n = int(a[a.index("--records") + 1]) if "--records" in a else 10
        sk = a[a.index("--skip-lang") + 1].split(",") if "--skip-lang" in a else []
        orders(a[1], n, sk)
    elif a[:1] == ["draft-orders"] and len(a) >= 3:
        draft_orders(a[2:], a[1])
    elif a[:1] == ["judge-orders"]:
        judge_orders(int(a[1]) if len(a) > 1 else 1000)
    elif a[:1] == ["retry-orders"] and len(a) >= 2:
        retry_orders(a[1])
    elif a[:1] == ["report"]:
        report()
    else:
        print(__doc__)
        sys.exit(2)

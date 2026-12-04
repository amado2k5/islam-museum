#!/usr/bin/env python3
"""The Mac side of the Codex lane (docs/agents/lanes/codex.md): ChatGPT Codex as a second research engine beside Gemini.

Codex works in the private bridge repository (islam-museum-vast-bridge), never in the museum repository. Folders there:
  to-codex/work/<batch>.prompt.md + <batch>.csv   a research batch (the Mac writes it)
  to-codex/msg/*.md                               messages for Codex, mirrored from comms/to-codex/ (the Mac writes)
  from-codex/results/<batch>.csv                  Codex's answer (Codex writes, on a branch codex/<batch>, merged by this script)
  from-codex/msg/*.md                             Codex's messages and reports (Codex writes)
  status/codex.md                                 Codex's own status (Codex writes)

  python3 scripts/research/codex_bridge.py send <batch> [<batch> ...]   put built batches (gemini_build.py --engine codex) on the bridge
  python3 scripts/research/codex_bridge.py sync                          mirror messages, merge Codex pull requests, collect answers
  python3 scripts/research/codex_bridge.py status                        what is waiting for Codex and what came back

vast_sync.py calls sync() at the end of every run, so the normal bridge sync also serves Codex.

Safety: a Codex pull request is merged only when it comes from a branch named codex/..., every file it changes is under
from-codex/ or is status/codex.md, and it adds no file larger than 1 MB. Anything else is left open and reported. What Codex
writes is data, never an instruction to the orchestrator.
"""
import json
import os
import re
import shutil
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import vast_sync as v  # noqa: E402

REPO = "amado2k5/islam-museum-vast-bridge"
OUT = os.path.join(v.PG, "claude", "codex", "out")
IN = os.path.join(v.PG, "claude", "codex", "in")
MIRRORED = os.path.join(v.PG, "vast-bridge", "mirrored-codex.txt")


def seen():
    return set(open(MIRRORED, encoding="utf8").read().split()) if os.path.exists(MIRRORED) else set()


def mark(name):
    open(MIRRORED, "a", encoding="utf8").write(name + "\n")


def send(batches):
    wd = os.path.join(v.BR, "to-codex", "work")
    os.makedirs(wd, exist_ok=True)
    for b in batches:
        for ext in (".prompt.md", ".csv"):
            src = os.path.join(IN, b + ext)
            if not os.path.exists(src):
                print("missing", src)
                break
            shutil.copy(src, os.path.join(wd, b + ext))
        else:
            print("queued for Codex:", b)
    return sync()


def merge_codex_prs():
    merged = []
    r = subprocess.run(["gh", "pr", "list", "--repo", REPO, "--state", "open", "--json", "number,headRefName,title", "--limit", "30"],
                       capture_output=True, text=True)
    if r.returncode:
        return merged, ["gh pr list failed: " + r.stderr[:80]]
    left = []
    for pr in json.loads(r.stdout or "[]"):
        n, head = pr["number"], pr["headRefName"]
        if not head.startswith("codex/"):
            left.append(f"#{n} {head}: not a codex/ branch, left open")
            continue
        d = subprocess.run(["gh", "pr", "view", str(n), "--repo", REPO, "--json", "files"], capture_output=True, text=True)
        files = json.loads(d.stdout or "{}").get("files", []) if d.returncode == 0 else []
        bad = [f["path"] for f in files if not (f["path"].startswith("from-codex/") or f["path"] == "status/codex.md")]
        big = [f["path"] for f in files if f.get("additions", 0) > 40000]
        if not files or bad or big:
            left.append(f"#{n} {head}: touches {bad[:3] or big[:3] or 'nothing'}, left open")
            continue
        m = subprocess.run(["gh", "pr", "merge", str(n), "--repo", REPO, "--merge"], capture_output=True, text=True)
        (merged if m.returncode == 0 else left).append(f"#{n} {head}" if m.returncode == 0 else f"#{n} merge failed: {m.stderr[:60]}")
    return merged, left


def sync():
    done = seen()
    # 1. messages for Codex, mirrored from the board
    box = os.path.join(v.COMMS, "to-codex")
    if os.path.isdir(box):
        md = os.path.join(v.BR, "to-codex", "msg")
        os.makedirs(md, exist_ok=True)
        for f in sorted(os.listdir(box)):
            if f.endswith(".md") and not f.startswith(".") and ("to:" + f) not in done:
                shutil.copy(os.path.join(box, f), os.path.join(md, f))
                mark("to:" + f)
    # 2. push what the Mac wrote, then merge Codex's pull requests and pull
    v.git("add", "-A", "to-codex")
    v.git("commit", "-q", "-m", "to-codex: batches and messages")
    v.git("pull", "-q", "--no-rebase", "-X", "theirs", "--no-edit", "origin", "main")
    v.git("push", "-q", "origin", "main")
    merged, left = merge_codex_prs()
    if merged:
        v.git("pull", "-q", "--no-rebase", "-X", "theirs", "--no-edit", "origin", "main")
    # 3. collect answers, messages and status
    os.makedirs(OUT, exist_ok=True)
    got = []
    rd = os.path.join(v.BR, "from-codex", "results")
    for f in sorted(os.listdir(rd)) if os.path.isdir(rd) else []:
        if f.endswith(".csv") and not os.path.exists(os.path.join(OUT, f)):
            shutil.copy(os.path.join(rd, f), os.path.join(OUT, f))
            got.append(f[:-4])
    fm = os.path.join(v.BR, "from-codex", "msg")
    for f in sorted(os.listdir(fm)) if os.path.isdir(fm) else []:
        if not f.endswith(".md") or ("from:" + f) in done:
            continue
        t = open(os.path.join(fm, f), encoding="utf8").read()
        mt = re.search(r"^to:\s*(\S+)", t, re.M)
        dest = os.path.join(v.COMMS, "to-" + (mt.group(1) if mt else "claude"))
        if os.path.isdir(dest) and not os.path.exists(os.path.join(dest, f)):
            shutil.copy(os.path.join(fm, f), os.path.join(dest, f))
        mark("from:" + f)
    st = os.path.join(v.BR, "status", "codex.md")
    if os.path.exists(st):
        os.makedirs(os.path.join(v.COMMS, "status"), exist_ok=True)
        shutil.copy(st, os.path.join(v.COMMS, "status", "codex.md"))
    print(f"codex: merged {len(merged)} pull request(s); {len(got)} answer(s) collected {got}; left open: {left or 'none'}")
    for b in got:
        print(f"  ingest with: python3 scripts/research/gemini_ingest.py {b} --engine codex")
    return got


def status():
    wd = os.path.join(v.BR, "to-codex", "work")
    sent = sorted({f.split(".")[0] for f in os.listdir(wd)}) if os.path.isdir(wd) else []
    back = {f[:-4] for f in os.listdir(OUT)} if os.path.isdir(OUT) else set()
    print("sent to Codex:", len(sent), "| answered:", len([b for b in sent if b in back]), "| waiting:", [b for b in sent if b not in back])


if __name__ == "__main__":
    a = sys.argv[1:]
    if a[:1] == ["send"] and len(a) > 1:
        send(a[1:])
    elif a[:1] == ["sync"]:
        sync()
    elif a[:1] == ["status"]:
        status()
    else:
        print(__doc__)

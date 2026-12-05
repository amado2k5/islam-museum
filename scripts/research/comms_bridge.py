#!/usr/bin/env python3
"""Mirror between the Mac mailbox (comms.py, <harvest>/prose-gaps/comms/) and the private bridge repository
(islam-museum-vast-bridge, folder comms/) so that REMOTE machines (the translation laptop, any other instance) can talk to
every lane on this Mac (lane prose-gaps, founder's request 3 Dec 2026). The remote side uses tools/comms_remote.py in the
bridge repository; it never touches this Mac's disk.

Mirrored, in both directions, message by message (messages are immutable files, so a copy never conflicts):
  to-<agent>/<file>.md        copied to the other side when missing there
  read/<agent>/<file>.md      an acknowledgement on either side moves the message to read/<agent>/ on both sides
  broadcast/<file>.md         copied when missing
  agents.txt                  union of both sides
Status files (status/<agent>.md) are one-way by owner: a status file of an agent that lives on this Mac is copied to the bridge;
the status file of a remote agent (listed in REMOTE below, default: laptop) is copied from the bridge to this Mac.

  python3 scripts/research/comms_bridge.py sync          one pass (pull, mirror, commit, push)
  python3 scripts/research/comms_bridge.py watch [--every 90]   loop, for a background shell
"""
import argparse
import os
import shutil
import subprocess
import sys
import time

HARVEST = os.environ.get("HARVEST", "/Volumes/exmicroSD/islam-museum-harvest")
LOCAL = os.path.join(HARVEST, "prose-gaps", "comms")
BRIDGE_REPO = os.path.join(HARVEST, "prose-gaps", "vast-bridge", "bridge")
BR = os.path.join(BRIDGE_REPO, "comms")
REMOTE = set(os.environ.get("COMMS_REMOTE", "laptop,vast,vast2").split(","))


def git(*a):
    return subprocess.run(["git", "-C", BRIDGE_REPO, *a], capture_output=True, text=True)


def ls(d):
    return set(os.listdir(d)) if os.path.isdir(d) else set()


def agents(root):
    p = os.path.join(root, "agents.txt")
    return {l.split("#")[0].strip() for l in open(p, encoding="utf8")} - {""} if os.path.exists(p) else set()


def copy(src, dst):
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    shutil.copy2(src, dst)


def mirror():
    changed = 0
    names = set(a for a in os.listdir(LOCAL) if a.startswith("to-")) | set(a for a in ls(BR) if a.startswith("to-"))
    ag = {n[3:] for n in names} | agents(LOCAL) | agents(BR) | REMOTE
    for a in sorted(ag):
        lt, lr = os.path.join(LOCAL, f"to-{a}"), os.path.join(LOCAL, "read", a)
        bt, brd = os.path.join(BR, f"to-{a}"), os.path.join(BR, "read", a)
        for d in (lt, lr, bt, brd):
            os.makedirs(d, exist_ok=True)
        read = ls(lr) | ls(brd)
        # acknowledgements first: a file read on either side is read on both
        for f in read:
            for tdir, rdir in ((lt, lr), (bt, brd)):
                if f in ls(tdir):
                    os.replace(os.path.join(tdir, f), os.path.join(rdir, f)); changed += 1
                elif f not in ls(rdir):
                    pass
            for src, dst in ((lr, brd), (brd, lr)):
                if f in ls(src) and f not in ls(dst):
                    copy(os.path.join(src, f), os.path.join(dst, f)); changed += 1
        # unread messages, both ways
        for f in ls(lt) - ls(bt) - read:
            copy(os.path.join(lt, f), os.path.join(bt, f)); changed += 1
        for f in ls(bt) - ls(lt) - read:
            copy(os.path.join(bt, f), os.path.join(lt, f)); changed += 1
    for src, dst in ((os.path.join(LOCAL, "broadcast"), os.path.join(BR, "broadcast")), (os.path.join(BR, "broadcast"), os.path.join(LOCAL, "broadcast"))):
        os.makedirs(src, exist_ok=True); os.makedirs(dst, exist_ok=True)
        for f in ls(src) - ls(dst):
            if not f.startswith(".ack-"):
                copy(os.path.join(src, f), os.path.join(dst, f)); changed += 1
    # agents registry: union on both sides
    u = sorted(agents(LOCAL) | agents(BR) | REMOTE)
    for root in (LOCAL, BR):
        os.makedirs(root, exist_ok=True)
        open(os.path.join(root, "agents.txt"), "w", encoding="utf8").write("\n".join(u) + "\n")
    # status: each owner's file moves toward the other side
    os.makedirs(os.path.join(BR, "status"), exist_ok=True); os.makedirs(os.path.join(LOCAL, "status"), exist_ok=True)
    for f in ls(os.path.join(LOCAL, "status")):
        if f[:-3] not in REMOTE and f.endswith(".md"):
            s, d = os.path.join(LOCAL, "status", f), os.path.join(BR, "status", f)
            if not os.path.exists(d) or open(s, "rb").read() != open(d, "rb").read():
                copy(s, d); changed += 1
    for f in ls(os.path.join(BR, "status")):
        if f[:-3] in REMOTE and f.endswith(".md"):
            s, d = os.path.join(BR, "status", f), os.path.join(LOCAL, "status", f)
            if not os.path.exists(d) or open(s, "rb").read() != open(d, "rb").read():
                copy(s, d); changed += 1
    # the decision ledger and the work queue live on the Mac (Claude edits them): copy them to the bridge for the remote machines
    for name in ("DECISIONS.md", "WORKQUEUE.md"):
        src, dst = os.path.join(HARVEST, "prose-gaps", name), os.path.join(BR, name)
        if os.path.exists(src) and (not os.path.exists(dst) or open(src, "rb").read() != open(dst, "rb").read()):
            copy(src, dst); changed += 1
    return changed


def sync():
    git("pull", "-q", "--no-rebase", "-X", "theirs", "--no-edit", "origin", "main")
    n = mirror()
    git("add", "comms")
    if git("diff", "--cached", "--quiet").returncode != 0:
        git("commit", "-q", "-m", f"comms mirror: {n} changes")
        for _ in range(3):
            if git("push", "-q").returncode == 0:
                break
            git("pull", "-q", "--no-rebase", "-X", "theirs", "--no-edit", "origin", "main")
    print(time.strftime("%H:%M:%S"), "comms mirror changes:", n, flush=True)


def main():
    p = argparse.ArgumentParser()
    sub = p.add_subparsers(dest="cmd", required=True)
    sub.add_parser("sync")
    w = sub.add_parser("watch"); w.add_argument("--every", type=int, default=90)
    a = p.parse_args()
    if a.cmd == "sync":
        sync()
    else:
        while True:
            try:
                sync()
            except Exception as e:  # keep the loop alive
                print("error:", e, flush=True)
            time.sleep(a.every)


if __name__ == "__main__":
    main()

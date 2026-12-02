#!/usr/bin/env python3
"""Run a heavy command (graph build, validate, coverage) in one of 3 shared slots (lane prose-gaps, doc 92).

  python3 scripts/research/heavy_slot.py -- node --max-old-space-size=28000 --import tsx scripts/validate.ts

Several agents share one Mac (128 GB); each full check wants a 28 GB heap, so at most 3 run at once and the
others wait their turn instead of crashing with out-of-memory. Slots are folders under <harvest>/prose-gaps/heavy-slots/,
freed when the command ends or when its process is gone (stale slot). Prints the wait it caused.
"""
import os
import subprocess
import sys
import time

D = os.path.join(os.environ.get("HARVEST", "/Volumes/exmicroSD/islam-museum-harvest"), "prose-gaps", "heavy-slots")
SLOTS = 3


def alive(pid):
    try:
        os.kill(pid, 0)
        return True
    except OSError:
        return False


def take():
    os.makedirs(D, exist_ok=True)
    for i in range(SLOTS):
        p = os.path.join(D, f"slot{i}")
        try:
            os.mkdir(p)
        except FileExistsError:
            try:
                pid = int(open(os.path.join(p, "pid")).read())
            except Exception:
                pid = 0
            if pid and alive(pid):
                continue
            for f in os.listdir(p):
                os.remove(os.path.join(p, f))
            os.rmdir(p)
            return take()
        open(os.path.join(p, "pid"), "w").write(str(os.getpid()))
        return p


if __name__ == "__main__":
    cmd = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else sys.argv[1:]
    if not cmd:
        sys.exit(__doc__)
    t0, slot = time.time(), None
    while slot is None:
        slot = take()
        if slot is None:
            time.sleep(15)
    if time.time() - t0 > 20:
        print(f"heavy_slot: waited {int(time.time() - t0)} s for a free slot", file=sys.stderr)
    try:
        sys.exit(subprocess.call(cmd))
    finally:
        for f in os.listdir(slot):
            os.remove(os.path.join(slot, f))
        os.rmdir(slot)

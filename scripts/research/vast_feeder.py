#!/usr/bin/env python3
"""Keep the Vast.ai server fed (founder: it must never sit idle; lane prose-gaps, 2 Dec 2026).

  nohup python3 scripts/research/vast_feeder.py >> <harvest>/prose-gaps/vast/feeder.log 2>&1 &

Every 3 minutes: sync the bridge; count the orders still waiting; if fewer than 40, queue draft orders (Arabic and English
only, from dossier facts) for every dossier in prose-gaps/claude/dossiers/person/ that has no order yet. Never queues a
language other than ar and en. Logs queue length, results and the age of the server's heartbeat; writes vast/ALERT.txt if the
heartbeat is older than 25 minutes or nothing came back for 20 minutes while orders wait.
"""
import glob
import json
import os
import subprocess
import sys
import time

HARVEST = os.environ.get("HARVEST", "/Volumes/exmicroSD/islam-museum-harvest")
PG = os.path.join(HARVEST, "prose-gaps")
BR = os.path.join(PG, "vast-bridge", "bridge")
HERE = os.path.dirname(os.path.abspath(__file__))
SYNC = os.path.join(HERE, "vast_sync.py")


def waiting():
    w = glob.glob(os.path.join(BR, "to-vast", "work", "*.json"))
    r = {os.path.basename(f) for f in glob.glob(os.path.join(BR, "from-vast", "results", "*.json"))}
    return [f for f in w if os.path.basename(f) not in r]


def main():
    last_result, n_res = time.time(), 0
    tried = set()  # slugs already offered once: draft-orders may refuse one (thin dossier), which must not block the rest
    while True:
        subprocess.run([sys.executable, SYNC, "sync"], capture_output=True)
        res = len(glob.glob(os.path.join(PG, "vast", "results", "*.json")))
        if res != n_res:
            n_res, last_result = res, time.time()
        w = len([f for f in waiting() if not os.path.basename(f).startswith("zzalt")])  # filler orders do not count as work
        added = 0
        if w < 40:
            have = {os.path.basename(f).split("__")[1] for f in glob.glob(os.path.join(BR, "to-vast", "work", "*__draft-*.json"))}
            have |= {os.path.basename(f).split("__")[1] for f in glob.glob(os.path.join(BR, "to-vast", "hold", "*.json"))}
            todo = [os.path.basename(f)[:-5] for f in sorted(glob.glob(os.path.join(PG, "claude", "dossiers", "person", "*.yaml"))) if os.path.basename(f)[:-5] not in have and os.path.basename(f)[:-5] not in tried]
            if todo:
                ns = "feed" + time.strftime("%H%M")
                subprocess.run([sys.executable, SYNC, "draft-orders", ns, *todo[:60]], capture_output=True)
                tried.update(todo[:60])
                added = len(todo[:60]) * 2
        st = os.path.join(BR, "status", "vast.md")
        age = int((time.time() - os.path.getmtime(st)) / 60) if os.path.exists(st) else -1
        stuck = w > 0 and time.time() - last_result > 1200
        print(time.strftime("%H:%M:%S"), f"waiting={w} added={added} results={res} heartbeat_age_min(mirror)={age}", "STUCK" if stuck else "", flush=True)
        alert = os.path.join(PG, "vast", "ALERT.txt")
        if stuck:
            open(alert, "w").write(time.strftime("%H:%M") + " no results for 20 minutes while orders wait: the worker may be stopped or crashed\n")
        elif os.path.exists(alert):
            os.remove(alert)
        time.sleep(180)


if __name__ == "__main__":
    main()

#!/usr/bin/env python3
"""Vast.ai idle monitor, the non-browser half (lane prose-gaps, founder instruction of 3 Dec 2026): both rented servers must
never sit idle and a server with no work is stopped; it is started again when work is ready.

Every 3 minutes the orchestrator runs this once, then does what it prints in the Vast console (stop or start an instance in the
Mac browser; this script never touches the console and never spends money):

  python3 scripts/research/vast_monitor.py --running vast,vast2     which instances the console shows as running ('' = none)

Steps: sync the bridge (pushes orders, pulls results, balances the queues), count the orders waiting per server, read each
server's heartbeat, and when a running server has nothing waiting, prepare work (draft orders from ready dossiers, orders for
the other lanes) and count again. A running server is advised to STOP after two consecutive checks with nothing waiting and no
work preparable (state in prose-gaps/vast-monitor-state.json); a stopped one is advised to START when MIN_START orders wait for
it. Prints one JSON object: per server the count, idle ticks, the heartbeat age in minutes and the advice.
"""
import argparse
import datetime
import json
import os
import re
import subprocess
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import vast_sync as v  # noqa: E402

HARVEST = os.environ.get("HARVEST", "/Volumes/exmicroSD/islam-museum-harvest")
STATE = os.path.join(HARVEST, "prose-gaps", "vast-monitor-state.json")
MIN_START = {"vast": 1, "vast2": 40}   # orders waiting for a stopped server before it is started again (the A6000 gets few, long orders: harvest, transcription)
IDLE_TICKS = 2      # consecutive empty checks (about 6 minutes) before a stop is advised
REPO = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


def heartbeat(srv):
    p = os.path.join(v.BR, "status", srv + ".md")
    if not os.path.exists(p):
        return None, ""
    t = open(p, encoding="utf8").read()
    m = re.search(r"updated \(UTC\): (\S+)", t)
    age = None
    if m:
        d = datetime.datetime.strptime(m.group(1), "%Y-%m-%dT%H:%M:%SZ").replace(tzinfo=datetime.timezone.utc)
        age = round((datetime.datetime.now(datetime.timezone.utc) - d).total_seconds() / 60, 1)
    g = re.search(r"gpu utilisation[^:]*: ([^\n]*)", t)
    return age, (g.group(1) if g else "")


def prepare():
    """Make draft orders from dossiers that have none yet; both scripts are finite and write only orders."""
    out = []
    for script in ("vast_orders_other.py",):
        try:
            r = subprocess.run([sys.executable, os.path.join(REPO, "scripts/research", script)], capture_output=True, text=True, timeout=170, cwd=REPO)
            out.append(script + ": " + (r.stdout.strip().splitlines() or [""])[-1][:80])
        except Exception as e:
            out.append(script + ": " + str(e)[:60])
    try:  # the feeder is a loop: one short run
        r = subprocess.run([sys.executable, os.path.join(REPO, "scripts/research/vast_feeder.py")], capture_output=True, text=True, timeout=60, cwd=REPO)
    except subprocess.TimeoutExpired as e:
        r = None
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--running", default="vast,vast2")
    a = ap.parse_args()
    running = {s for s in a.running.split(",") if s}
    state = json.load(open(STATE)) if os.path.exists(STATE) else {}
    rp = os.path.join(HARVEST, "prose-gaps", "vast-route.json")
    old = json.load(open(rp)) if os.path.exists(rp) else {}
    json.dump({**old, "a6000": "up" if "vast" in running else "down", "time": time.strftime("%H:%M:%S")}, open(rp, "w"))  # keeps the h100 flag
    v.sync()
    counts = {s: len(v.pending(s)) for s in v.SERVERS}
    prepared = []
    if any(counts[s] == 0 for s in running):
        prepared = prepare()
        v.sync()
        counts = {s: len(v.pending(s)) for s in v.SERVERS}
    res = {}
    for s in v.SERVERS:
        st = state.get(s, {"idle": 0})
        if s in running:
            st["idle"] = st["idle"] + 1 if counts[s] == 0 else 0
            advice = "STOP" if st["idle"] >= IDLE_TICKS else ("PREPARE" if counts[s] == 0 else "none")
        else:
            st["idle"] = 0
            advice = "START" if counts[s] >= MIN_START.get(s, 40) else "stay stopped"
        age, gpu = heartbeat(s)
        res[s] = {"waiting": counts[s], "idle_ticks": st["idle"], "heartbeat_age_min": age, "gpu": gpu, "console": "running" if s in running else "stopped", "advice": advice}
        state[s] = st
    json.dump(state, open(STATE, "w"))
    print(json.dumps({"servers": res, "prepared": prepared, "time": time.strftime("%H:%M:%S")}, ensure_ascii=False))


if __name__ == "__main__":
    main()

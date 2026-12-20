#!/usr/bin/env python3
"""Checks the card data of Caravan of Empires before anything is simulated or printed.

Run from the repository root:  python3 boardgame/sim/check_data.py
Exit code 0 means every check passed; 1 means at least one failed (each failure is printed).
"""
from __future__ import annotations

import collections
import os
import re
import sys

import yaml

HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(HERE, "..", "data")
REPO = os.path.abspath(os.path.join(HERE, "..", ".."))

MAX_FACT_WORDS = 25
EXPECT = {"chronicle": 72, "quests": 36, "luminaries": 24, "charters": 31, "eras": 6, "relief": 12,
          "pacts": 6, "houses": 6, "reference": 6, "honoured": 3, "modes": 2, "curator": 12}
DECK_TOTAL = 216

# Words the museum never types (the interface adds honorifics; the game prints none).
HONORIFICS = ["\ufdfa", "peace be upon him", "pbuh", "(saw)", "may god be pleased", "may allah be pleased",
              "radi allahu", "alayhi", "rahimahu"]
ARABIC = re.compile(r"[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]")


def load(name):
    with open(os.path.join(DATA, name + ".yaml"), encoding="utf-8") as f:
        return yaml.safe_load(f)


def words(text):
    return len(text.split())


def main():
    errors = []
    core = load("core")
    chron = load("chronicle")
    quests = load("quests")
    lums = load("luminaries")
    charters = load("charters")
    misc = load("misc")

    def err(msg):
        errors.append(msg)

    # --- counts -------------------------------------------------------------------------
    counts = {
        "chronicle": len(chron), "quests": len(quests), "luminaries": len(lums),
        "charters": len(core["cities"]) + len(core["harbours"]), "eras": len(core["eras"]),
        "relief": len(misc["relief"]["cards"]), "pacts": len(misc["pacts"]["cards"]),
        "houses": len(core["houses"]), "reference": len(misc["reference"]),
        "honoured": len(charters["honoured"]), "modes": len(misc["modes"]),
        "curator": len(misc["curator"]["cards"]),
    }
    for k, want in EXPECT.items():
        if counts[k] != want:
            err(f"count: {k} has {counts[k]}, expected {want}")
    if sum(counts.values()) != DECK_TOTAL:
        err(f"count: deck total {sum(counts.values())}, expected {DECK_TOTAL}")

    per_era = collections.Counter(c["era"] for c in chron)
    for e in range(1, 7):
        if per_era[e] != 12:
            err(f"chronicle: era {e} has {per_era[e]} cards, expected 12")
    per_wing = collections.Counter(q["wing"] for q in quests)
    for w in core["wings"]:
        if per_wing[w] != 4:
            err(f"quests: wing {w} has {per_wing[w]} cards, expected 4")

    # --- ids ----------------------------------------------------------------------------
    ids = [c["id"] for c in chron] + [q["id"] for q in quests] + [l["id"] for l in lums]
    for k in ("relief", "pacts", "curator"):
        ids += [c["id"] for c in misc[k]["cards"]]
    ids += [c["id"] for c in misc["reference"]] + [c["id"] for c in misc["modes"]]
    for i, n in collections.Counter(ids).items():
        if n > 1:
            err(f"id: {i} used {n} times")

    # --- route and cities ---------------------------------------------------------------
    route = core["route"]
    spaces = route["spine"] + route["west"] + route["east"]
    space_ids = {s["id"] for s in spaces}
    for s in spaces:
        if s["kind"] == "city" and s["id"] not in core["cities"]:
            err(f"route: city {s['id']} has no entry in cities")
        if s["kind"] == "harbour" and s["id"] not in core["harbours"]:
            err(f"route: harbour {s['id']} has no entry in harbours")
    for cid, c in core["cities"].items():
        if cid not in space_ids:
            err(f"cities: {cid} is not on the route")
        if c["region"] not in core["regions"]:
            err(f"cities: {cid} region {c['region']} unknown")
        if cid not in charters["cities"]:
            err(f"charters: no fact for {cid}")
    for hid in core["harbours"]:
        if hid not in charters["harbours"]:
            err(f"charters: no fact for harbour {hid}")
    region_sizes = collections.Counter(c["region"] for c in core["cities"].values())
    for r in core["regions"]:
        if region_sizes[r] not in (2, 3):
            err(f"regions: {r} has {region_sizes[r]} cities")

    # --- quests refer to real spaces ----------------------------------------------------
    for q in quests:
        need = q["need"]
        names = []
        if "visit" in need:
            names += need["visit"]
        if "journey" in need:
            names += need["journey"][0] + need["journey"][1]
        for n in names:
            if n not in space_ids:
                err(f"quest {q['id']}: unknown space {n}")
        if "in_regions" in need:
            for r in need["in_regions"][0]:
                if r not in core["regions"]:
                    err(f"quest {q['id']}: unknown region {r}")

    # --- chronicle ops refer to real cities and regions ---------------------------------
    for c in chron:
        for op in c["ops"]:
            for key in ("cities", "lose_tier_cities"):
                for n in op.get(key, []):
                    if n not in core["cities"] and n not in core["harbours"]:
                        err(f"chronicle {c['id']}: unknown city {n}")
            if "city" in op and op["city"] not in core["cities"]:
                err(f"chronicle {c['id']}: unknown city {op['city']}")
            regs = op.get("regions", []) + ([op["region"]] if "region" in op else [])
            for r in regs:
                if r not in core["regions"]:
                    err(f"chronicle {c['id']}: unknown region {r}")

    # --- every printed string -----------------------------------------------------------
    printed = []  # (where, text, is_fact)
    for c in chron:
        printed += [(c["id"], c["title"], False), (c["id"], c["text"], False), (c["id"], c["fact"], True)]
    for q in quests:
        printed += [(q["id"], q["title"], False), (q["id"], q["text"], False), (q["id"], q["fact"], True)]
    for l in lums:
        printed += [(l["id"], l["name"], False), (l["id"], l["text"], False), (l["id"], l["fact"], True)]
    for cid, fact in charters["cities"].items():
        printed.append((cid, fact, True))
    for hid, fact in charters["harbours"].items():
        printed.append((hid, fact, True))
    for hid, h in charters["honoured"].items():
        printed += [(hid, h["rule"], False), (hid, h["fact"], True)]
    for k in ("relief", "pacts"):
        for c in misc[k]["cards"]:
            printed += [(c["id"], c["title"], False), (c["id"], c["fact"], True)]
    for c in misc["reference"] + misc["modes"]:
        for line in c["lines"]:
            printed.append((c["id"], line, False))
    for e in core["eras"]:
        printed += [(f"era{e['n']}", e["name"], False), (f"era{e['n']}", e["law"], False)]
    for hid, h in core["houses"].items():
        printed += [(hid, h["power"], False), (hid, h["start"], False)]

    for where, text, is_fact in printed:
        if is_fact and words(text) > MAX_FACT_WORDS:
            err(f"fact too long ({words(text)} words): {where}: {text}")
        if ARABIC.search(text):
            err(f"non-English script: {where}: {text}")
        low = text.lower()
        for h in HONORIFICS:
            if h in low:
                err(f"honorific typed: {where}: {text}")
        if "\ufd3e" in text or "\ufd3f" in text:
            err(f"Qur'an brackets: {where}")

    # --- museum records -----------------------------------------------------------------
    linked = 0
    refs = [(c["id"], c.get("museum")) for c in chron] + [(q["id"], q.get("museum")) for q in quests]
    refs += [(l["id"], l.get("museum")) for l in lums]
    refs += [(cid, c.get("museum")) for cid, c in core["cities"].items()]
    refs += [(hid, h.get("museum")) for hid, h in core["harbours"].items()]
    refs += [(s["id"], s.get("museum")) for s in spaces if s.get("museum")]
    for k in ("relief", "pacts"):
        refs += [(c["id"], c.get("museum")) for c in misc[k]["cards"]]
    for where, m in refs:
        if not m:
            continue
        linked += 1
        if not os.path.exists(os.path.join(REPO, "data", m + ".yaml")):
            err(f"museum record missing: {where}: {m}")

    # --- every fact rests on a museum record ---------------------------------------------
    # The box and the rulebook say each fact has its own page in the museum, so each fact card
    # must name a record, and its printed words must be the ones that were read against it:
    # docs/fact-audit.yaml (verdict A: the record states the fact in full) or docs/fact-sources.yaml
    # (the fact as reworded to what the named records say, with the passage that supports it).
    page = dict(refs)
    fact_of = {c["id"]: c["fact"] for c in chron + quests + lums}
    fact_of.update(charters["cities"]); fact_of.update(charters["harbours"])
    fact_of.update({h: v["fact"] for h, v in charters["honoured"].items()})
    for k in ("relief", "pacts"):
        fact_of.update({c["id"]: c["fact"] for c in misc[k]["cards"]})
    docs = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "docs")
    with open(os.path.join(docs, "fact-audit.yaml"), encoding="utf-8") as f:
        audit = {i["id"]: i for i in yaml.safe_load(f)["items"]}
    with open(os.path.join(docs, "fact-sources.yaml"), encoding="utf-8") as f:
        sources = {i["id"]: i for i in yaml.safe_load(f)["items"]}
    backed = 0
    for fid, fact in fact_of.items():
        if fid == "c612":      # the card about the museum itself: its page is the museum
            backed += 1
            continue
        if not page.get(fid):
            err(f"fact card names no museum record: {fid}")
        s = sources.get(fid)
        if s:
            if s.get("printed") != fact:
                err(f"fact differs from the wording read against the records (docs/fact-sources.yaml): {fid}")
            elif not s.get("records"):
                err(f"fact has no supporting record: {fid}")
            else:
                backed += 1
        elif audit.get(fid, {}).get("verdict") == "A":
            backed += 1
        else:
            err(f"fact not read against any museum record: {fid}")
    if len(fact_of) != 184:
        err(f"fact cards: expected 184, found {len(fact_of)}")

    women = [l["name"] for l in lums[:12]]
    students = [l["name"] for l in lums if l["student"]]
    print(f"cards: {sum(counts.values())}  {counts}")
    print(f"printed strings checked: {len(printed)}; museum links checked: {linked}")
    print(f"facts resting on a museum record: {backed} of {len(fact_of)}")
    print(f"luminaries: {len(lums)} ({len(women)} women and girls first in file); student banners: {len(students)}")
    if errors:
        print(f"\nFAILED: {len(errors)} problem(s)")
        for e in errors:
            print("  -", e)
        return 1
    print("\nOK: every check passed")
    return 0


if __name__ == "__main__":
    sys.exit(main())

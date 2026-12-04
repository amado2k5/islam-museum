#!/usr/bin/env python3
"""Ingest Gemini's answer for one research batch of lane prose-gaps (docs/agents/lanes/prose-gaps.md, dec-20261201-477).

Reads <harvest>/prose-gaps/claude/gemini/out/<batch>.csv (the CSV Gemini returned, saved as is) and writes one dossier
per id into Claude's folder, under the requesting agent: prose-gaps/claude/gemini-dossiers/<agent>/<class>/<slug>.yaml.

Per fact it keeps every source Gemini gave (founder rule of 21 November 2026) and marks how it may be used:
  cite: true        checked = opened, and a source title is given
  cite: false       checked = from-memory, or no source title: kept, and sent back for confirmation in a later batch
A page Gemini gives is kept as given; the drafting agent cites the work and the entry (s.v.) instead of a page it
cannot check, and says so on the record (docs/agents/publication-standard.md).

Rows with an unknown id, no fact, or no source at all are rejected and listed. STATUS rows set the dossier's status.
NOT_FOUND and IDENTITY_UNCLEAR ids are appended to gemini/not-found.tsv; from-memory facts to gemini/reconfirm.tsv.

  python3 scripts/research/gemini_ingest.py <batch>          e.g. 20261201-claude-person-001
  python3 scripts/research/gemini_ingest.py <batch> --engine codex
        the same for an answer of the Codex lane (docs/agents/lanes/codex.md): reads claude/codex/out/<batch>.csv, uses
        claude/codex/sent.tsv, writes claude/codex-dossiers/<agent>/<class>/<slug>.yaml (never into gemini-dossiers).
"""
import csv
import datetime
import os
import re
import sys

import yaml

HARVEST = os.environ.get("HARVEST", "/Volumes/exmicroSD/islam-museum-harvest")
ROOT = os.path.join(HARVEST, "prose-gaps")
COLS = ["id", "section", "fact_en", "source_author", "source_title", "edition_or_year", "volume", "page_or_entry",
        "url", "accessed", "quote", "confidence", "checked"]


def load_csv(path):
    text = open(path, encoding="utf8").read()
    m = re.search(r"```(?:csv)?\s*\n(.*?)```", text, re.S)  # a pasted answer may keep its code fence
    if m:
        text = m.group(1)
    lines = [l for l in text.splitlines() if l.strip() and not l.startswith("Rows answered")]
    rows = list(csv.reader(lines))
    if not rows:
        return []
    head, out = rows[0], []
    n = len(head)
    for r in rows[1:]:
        if len(r) == n + 1:
            # Gemini sometimes gives the publisher and the article title as two fields: put them back in source_title
            # when the url then sits one place to the right (seen in batch 20261201-claude-person-001)
            ui = head.index("url") if "url" in head else -1
            if ui >= 0 and r[ui + 1].startswith("http") and not r[ui].startswith("http"):
                st = head.index("source_title")
                r = r[:st] + [f"{r[st]}: {r[st + 1]}".strip(": ")] + r[st + 2:]
        if len(r) < n:
            r = r + [""] * (n - len(r))
        out.append(dict(zip(head, r[:n])))
    return out


def main():
    args = sys.argv[1:]
    engine = "gemini"
    if "--engine" in args:
        i = args.index("--engine")
        engine = args[i + 1] if i + 1 < len(args) else ""
        args = args[:i] + args[i + 2:]
    if len(args) != 1 or engine not in ("gemini", "codex"):
        print(__doc__)
        return 2
    batch = args[0]
    gdir = os.path.join(ROOT, "claude", engine)
    sent = {}
    for l in open(os.path.join(gdir, "sent.tsv"), encoding="utf8"):
        b, rid, agent, cls = l.rstrip("\n").split("\t")
        if b == batch:
            sent[rid] = (agent, cls)
    if not sent:
        print(f"batch {batch} is not in {engine}/sent.tsv")
        return 1
    rows = load_csv(os.path.join(gdir, "out", batch + ".csv"))
    missing = [c for c in COLS if rows and c not in rows[0]]
    if missing:
        print(f"the answer lacks columns {missing}; re-ask the engine for the exact header")
        return 1
    today = datetime.date.today().isoformat()
    dossiers = {rid: {"id": rid, "batch": batch, "ingested": today, "status": "MISSING", "status_note": "", "facts": []}
                for rid in sent}
    rejected, reconfirm = [], []
    for r in rows:
        rid = (r.get("id") or "").strip()
        if rid not in dossiers:
            rejected.append((rid, "unknown id"))
            continue
        if (r.get("section") or "").strip().upper() == "STATUS":
            word = (r.get("fact_en") or "").strip().split()[0].strip(":,.").upper() if r.get("fact_en") else "MISSING"
            dossiers[rid]["status"] = word
            dossiers[rid]["status_note"] = (r.get("fact_en") or "").strip()
            continue
        fact = (r.get("fact_en") or "").strip()
        if not fact:
            rejected.append((rid, "empty fact"))
            continue
        if not (r.get("source_title") or r.get("url") or "").strip():
            rejected.append((rid, "no source: " + fact[:60]))
            continue
        opened = (r.get("checked") or "").strip().lower() == "opened"
        f = {k: (r.get(k) or "").strip() for k in COLS if k not in ("id",)}
        f["cite"] = bool(opened and (r.get("source_title") or "").strip())
        if not f["cite"]:
            reconfirm.append((rid, fact))
        dossiers[rid]["facts"].append(f)
    for rid, dos in dossiers.items():
        agent, cls = sent[rid]
        out = os.path.join(ROOT, "claude", engine + "-dossiers", agent, cls)
        os.makedirs(out, exist_ok=True)
        slug = rid.split("/", 1)[1]
        with open(os.path.join(out, slug + ".yaml"), "w", encoding="utf8") as fh:
            yaml.safe_dump(dos, fh, allow_unicode=True, sort_keys=False, width=1000)
    with open(os.path.join(gdir, "not-found.tsv"), "a", encoding="utf8") as fh:
        for rid, dos in dossiers.items():
            if dos["status"] in ("NOT_FOUND", "IDENTITY_UNCLEAR", "MISSING") and not any(f["cite"] for f in dos["facts"]):
                fh.write(f"{batch}\t{rid}\t{dos['status']}\t{dos['status_note'][:200]}\n")
    with open(os.path.join(gdir, "reconfirm.tsv"), "a", encoding="utf8") as fh:
        for rid, fact in reconfirm:
            fh.write(f"{batch}\t{rid}\t{fact[:200]}\n")
    found = sum(1 for d in dossiers.values() if any(f["cite"] for f in d["facts"]))
    facts = sum(len(d["facts"]) for d in dossiers.values())
    citable = sum(1 for d in dossiers.values() for f in d["facts"] if f["cite"])
    print(f"{batch}: {len(dossiers)} ids, {found} with citable facts, {facts} facts ({citable} citable), "
          f"{len(reconfirm)} to reconfirm, {len(rejected)} rows rejected")
    for rid, why in rejected[:20]:
        print("  rejected", rid, why)
    with open(os.path.join(gdir, "ingest-log.tsv"), "a", encoding="utf8") as fh:
        fh.write(f"{today}\t{batch}\t{len(dossiers)}\t{found}\t{facts}\t{citable}\t{len(reconfirm)}\t{len(rejected)}\n")
    return 0


if __name__ == "__main__":
    sys.exit(main())

#!/usr/bin/env python3
"""Triage for lane prose-gaps (docs/agents/lanes/prose-gaps.md; plan docs/delegation/prose-gaps-plan.md, dec-20261201-477).

Every record of the prose classes whose prose is not full in all seven languages gets a row:
its group (B, C, D as in scripts/prose-completion.ts), its owner (claude, devin, deepseek: the class split of the
lane document; group B always goes to devin), its route and a rank.

Routes:
  card-only   not meant to carry an essay: the card classes, and geo points whose card only locates them
  duplicate   another record carries the same Wikidata id: a merge proposal for the founder, no prose
  in-hand     a source is reachable: a fatwa URL, a cited biographical dictionary or gazetteer, a cited TDV
              article, a cited source that is not one of the generic ones (see GENERIC), or, for group B,
              the full language itself
  research    nothing but generic sources: TDV/Archnet through the Wikidata id first, then Gemini

Rank: 3 x inbound links (relations and authors in data/, wiki-links in content/ar/) + min(importance, 3) x 10.

Each agent runs it in its own checkout and writes only its own rows into its own folder:

  python3 scripts/research/triage.py --agent claude      writes <harvest>/prose-gaps/claude/triage/<class>.tsv
  python3 scripts/research/triage.py --summary           prints the counts only, writes nothing
"""
import argparse
import collections
import os
import re
import sys

import yaml

LANGS = ("ar", "en", "ur", "fr", "es", "tr", "id")
PROSE_CLASSES = ["award", "building", "concept", "course", "event", "exhibit", "group", "invention", "job", "journey",
                 "language", "listing", "object", "period", "person", "place", "polity", "practice", "question",
                 "screen", "work"]
OWNER = {}
for c in ("person", "group", "polity", "practice", "period", "journey"):
    OWNER[c] = "claude"
for c in ("building", "place", "object"):
    OWNER[c] = "devin"
for c in ("event", "concept", "work", "exhibit", "screen", "course", "question", "listing", "award", "language",
          "invention", "job"):
    OWNER[c] = "deepseek"
CARD_CLASSES = {"exhibit", "screen", "course", "question", "listing", "language"}
# sources cited by bulk imports that do not describe the record itself
GENERIC = {"source/tarikh-islam-hasan-ibrahim", "source/wikidata", "source/geonames-gazetteer", "source/wikipedia"}
DICTIONARIES = {"source/al-aalam", "source/shadharat-dhahab", "source/wafayat-ayan", "source/mawsuat-a3lam-ulama-adaba",
                "source/tabaqat-shafiiyya-subki", "source/siyar-alam-nubala", "source/durar-kamina"}
GAZETTEERS = {"source/mujam-al-buldan", "source/nuzhat-al-mushtaq-2002", "source/mujam-buldan"}
HARVEST = os.environ.get("HARVEST", "/Volumes/exmicroSD/islam-museum-harvest")
PARTIAL_MIN, PARTIAL_ONE = 500, 1500


def prose_state(path):
    if not os.path.exists(path):
        return "empty", 0
    raw = open(path, encoding="utf8").read()
    body = raw
    if raw.startswith("---"):
        i = raw.find("\n---", 3)
        if i > 0:
            body = raw[i + 4:]
    heads = len(re.findall(r"^#{2,3} ", body, re.M))
    b = re.sub(r"^#+ .*$", "", body, flags=re.M)
    b = re.sub(r"\{cite:[^}]*\}", "", b)
    b = re.sub(r"\[\[[^|\]]*\|?([^\]]*)\]\]", r"\1", b)
    n = len(re.sub(r"\s+", " ", b).strip())
    if n < PARTIAL_MIN or (heads < 2 and n < PARTIAL_ONE):
        return "partial", n
    return "full", n


def src_ids(d):
    out = []
    for s in d.get("sources") or []:
        if isinstance(s, str):
            out.append(s)
        elif isinstance(s, dict) and (s.get("id") or s.get("source")):
            out.append(s.get("id") or s.get("source"))
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--agent", choices=["claude", "devin", "deepseek"])
    ap.add_argument("--summary", action="store_true")
    ap.add_argument("--out-root", default=os.path.join(HARVEST, "prose-gaps"))
    a = ap.parse_args()
    if not a.agent and not a.summary:
        ap.error("give --agent <name> to write that agent's rows, or --summary")

    inbound = collections.Counter()
    recs, wd_of = [], collections.defaultdict(list)
    for cls in sorted(os.listdir("data")):
        d0 = os.path.join("data", cls)
        if cls == "passage" or not os.path.isdir(d0):
            continue
        for f in os.listdir(d0):
            if not f.endswith(".yaml") or f.startswith("_"):
                continue
            try:
                d = yaml.safe_load(open(os.path.join(d0, f), encoding="utf8")) or {}
            except Exception:
                continue
            if not isinstance(d, dict) or not d.get("id"):
                continue
            for r in d.get("relations") or []:
                if isinstance(r, dict) and r.get("target"):
                    inbound[r["target"]] += 1
            for au in d.get("authors") or []:
                t = au if isinstance(au, str) else (au or {}).get("id") if isinstance(au, dict) else None
                if t:
                    inbound[t] += 1
            wd = str((d.get("external_ids") or {}).get("wikidata") or "") if isinstance(d.get("external_ids"), dict) else ""
            if wd:
                wd_of[wd].append(d["id"])
            if cls in PROSE_CLASSES:
                recs.append((cls, f[:-5], d, wd))
    link = re.compile(r"\[\[([a-z]+/[a-z0-9-]+)")
    for cls in os.listdir(os.path.join("content", "ar")):
        dd = os.path.join("content", "ar", cls)
        if not os.path.isdir(dd):
            continue
        for f in os.listdir(dd):
            if f.endswith(".md"):
                for m in link.findall(open(os.path.join(dd, f), encoding="utf8").read()):
                    inbound[m] += 1

    rows, counts = [], collections.Counter()
    for cls, slug, d, wd in recs:
        st = {l: prose_state(os.path.join("content", l, cls, slug + ".md")) for l in LANGS}
        states = [st[l][0] for l in LANGS]
        if all(s == "full" for s in states):
            continue
        group = "B" if "full" in states else ("D" if all(s == "empty" for s in states) else "C")
        owner = "devin" if group == "B" else OWNER.get(cls, "deepseek")
        rid = d["id"]
        srcs = src_ids(d)
        specific = [s for s in srcs if s not in GENERIC]
        summ = d.get("summary") if isinstance(d.get("summary"), dict) else {}
        sum_en = re.sub(r"\s+", " ", str(summ.get("en") or ""))
        prov = d.get("provenance") if isinstance(d.get("provenance"), dict) else {}
        run = str(prov.get("run") or "")
        hint = ""
        if group == "B":
            full = [l for l in LANGS if st[l][0] == "full"]
            route, hint = "in-hand", "translate from " + ("ar" if "ar" in full else "en" if "en" in full else full[0])
        elif cls in CARD_CLASSES:
            route = "card-only"
        elif cls == "place" and (re.match(r"(person-place-geo|battles-geo)", run) or not specific) and len(sum_en) < 120:
            route = "card-only"
        elif wd and len(wd_of[wd]) > 1:
            route, hint = "duplicate", "same wikidata as " + ",".join(x for x in wd_of[wd] if x != rid)
        elif cls == "work" and d.get("kind") == "fatwa" and d.get("url"):
            route, hint = "in-hand", "fatwa url " + str(d["url"])
        elif any("tdv" in s for s in srcs):
            route, hint = "in-hand", "tdv " + ",".join(s for s in srcs if "tdv" in s)
        elif set(srcs) & DICTIONARIES and cls == "person":
            route, hint = "in-hand", "dictionary " + ",".join(sorted(set(srcs) & DICTIONARIES)) + " (check death year)"
        elif set(srcs) & GAZETTEERS:
            route, hint = "in-hand", "gazetteer " + ",".join(sorted(set(srcs) & GAZETTEERS))
        elif specific:
            route, hint = "in-hand", "cited " + ",".join(specific[:4])
        else:
            route, hint = "research", ("try TDV/Archnet via " + wd + ", then Gemini") if wd else "Gemini"
        imp = d.get("importance")
        imp = imp if isinstance(imp, int) else 0
        rank = 3 * inbound.get(rid, 0) + 10 * min(imp, 3)
        longest = max(st[l][1] for l in LANGS)
        label = d.get("label") if isinstance(d.get("label"), dict) else {}
        rows.append({"owner": owner, "cls": cls, "id": rid, "group": group, "route": route, "rank": rank,
                     "inbound": inbound.get(rid, 0), "wikidata": wd, "label_ar": str(label.get("ar") or ""),
                     "label_en": str(label.get("en") or ""), "longest": longest,
                     "thin": ",".join(l for l in LANGS if st[l][0] != "full"), "hint": hint})
        counts[(owner, group, route)] += 1

    print("owner     group route       records")
    for (o, g, r), n in sorted(counts.items()):
        print(f"{o:9s} {g:5s} {r:11s} {n:7d}")
    if a.summary:
        return 0
    mine = [r for r in rows if r["owner"] == a.agent]
    outdir = os.path.join(a.out_root, a.agent, "triage")
    os.makedirs(outdir, exist_ok=True)
    cols = ["rank", "id", "group", "route", "inbound", "wikidata", "label_ar", "label_en", "longest", "thin", "hint"]
    by = collections.defaultdict(list)
    for r in mine:
        by["align" if r["group"] == "B" else r["cls"]].append(r)
    for k, rs in sorted(by.items()):
        rs.sort(key=lambda r: (-r["rank"], r["id"]))
        with open(os.path.join(outdir, f"{k}.tsv"), "w", encoding="utf8") as fh:
            fh.write("\t".join(cols) + "\n")
            for r in rs:
                fh.write("\t".join(str(r[c]).replace("\t", " ").replace("\n", " ") for c in cols) + "\n")
        print(f"wrote {os.path.join(outdir, k + '.tsv')} ({len(rs)} rows)")
    return 0


if __name__ == "__main__":
    sys.exit(main())

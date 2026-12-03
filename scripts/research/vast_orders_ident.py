#!/usr/bin/env python3
"""Identity step of the extraction job (lane prose-gaps, 3 Dec 2026). The extract job needs a source passage that is certainly about
the museum's record. `triage/locate-person.tsv` has thousands of name matches whose identity was not settled ('name matches; death
year not compared', several candidate entries, a death year that differs). This step asks the Vast server one question per pair:
is this entry of al-A'lam or Wafayat al-A'yan about the same man as the record? The server answers yes, no or unsure with a
verbatim quote of at most 25 words; the Mac keeps only a 'yes' whose quote is really in the entry and whose own gates pass.

  python3 scripts/research/vast_orders_ident.py candidates [--limit N]    pairs that qualify (counts by book and row type)
  python3 scripts/research/vast_orders_ident.py build --limit N           write N ident orders (ident__<class>-<slug>__<book><line>.json)
                                                                           to the bridge to-vast/work/ (the balancer sends them to vast2)
  python3 scripts/research/vast_orders_ident.py ingest                    read results, write triage/ident-confirmed.tsv (yes only) and
                                                                           prose-gaps/vast/ident-ingest.tsv (every verdict)
Confirmed pairs are read by vast_orders_extract.py candidates (kind of book, line, page), which builds the extract orders.

Honest rules: unsure and no are never promoted; a 'yes' without a quote found in the entry is dropped; a record whose page is already
1.5 KB or more, that has a dossier, or whose book is not live in the harvest register is skipped; blocked-organisation text is not sent.
Run from the repository root. Reads data/ and content/ only; writes on the harvest drive.
"""
import argparse
import csv
import glob
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import quote_check  # noqa: E402
import vast_orders_extract as X  # noqa: E402

PG = X.PG
BR = X.BR
RES = X.RES
TEXTS = os.path.join(X.DOSS, "_texts", "ident")
CONFIRMED = os.path.join(PG, "claude", "triage", "ident-confirmed.tsv")
LOG = os.path.join(PG, "vast", "ident-ingest.tsv")
ENTRY_CAP = 450  # words of the entry sent; the first words carry the dates, places and teachers
HEAD = ["id", "book", "entry_header", "entry_line", "page", "oid", "reason", "quote"]


def known(d):
    parts = []
    for k, lab in (("born", "born"), ("died", "died")):
        v = d.get(k) or {}
        if isinstance(v, dict) and (v.get("edtf") or v.get("hijri")):
            parts.append(f"{lab} {v.get('edtf') or ''} CE {('/ ' + str(v['hijri'])) if v.get('hijri') else ''}".replace("  ", " ").strip()
                         + (" (tradition, derived)" if v.get("derived") else ""))
    if d.get("roles"):
        parts.append("role: " + ", ".join(map(str, d["roles"])))
    s = d.get("summary") or {}
    txt = s.get("en") or s.get("ar") or ""
    if txt:
        parts.append("card: " + re.sub(r"\s+", " ", txt)[:260])
    return "; ".join(parts)


def done_pairs():
    ok = set()
    if os.path.exists(LOG):
        for r in csv.reader(open(LOG, encoding="utf8"), delimiter="\t"):
            if r:
                ok.add(r[0])
    return ok


def candidates():
    reg = X.register_states()
    ext_ok = {c["record"] for c in X.candidates()}  # already extractable by the death-year floor: not needed here
    seen = done_pairs()
    out = []
    for r in csv.DictReader(open(X.LOCATE, encoding="utf8"), delimiter="\t"):
        if r["book"] not in X.BOOKS or not r.get("entry_line", "").isdigit():
            continue
        rid = r["id"]
        if not rid.startswith("person/") or rid in ext_ok:
            continue
        cls, slug = rid.split("/", 1)
        if X.has_dossier(slug) or X.page_size(cls, slug) >= X.SMALL:
            continue
        state = reg.get(X.BOOKS[r["book"]][2], "")
        if not state or "deleted" in state:
            continue
        oid = f"ident__{cls}-{slug}__{r['book']}{r['entry_line']}"
        if oid in seen:
            continue
        out.append({"oid": oid, "id": rid, "book": r["book"], "line": int(r["entry_line"]), "page": r["page"], "header": r["entry_header"],
                    "conf": r["confidence"], "note": r["note"]})
    # a record with one candidate entry first (the clearest), then the rest
    count = {}
    for c in out:
        count[c["id"]] = count.get(c["id"], 0) + 1
    out.sort(key=lambda c: (count[c["id"]], c["id"], c["line"]))
    return out


def build(limit):
    cands = candidates()[:limit]
    os.makedirs(TEXTS, exist_ok=True)
    wd = os.path.join(BR, "to-vast", "work")
    texts, orders = {}, []
    for c in cands:
        if os.path.exists(os.path.join(wd, c["oid"] + ".json")) or os.path.exists(os.path.join(BR, "to-vast2", "work", c["oid"] + ".json")):
            continue  # already queued (the balancer moves orders to the second server)
        d = X.record(c["id"])
        if not d:
            continue
        head, passage = X.book_entry(c["book"], c["line"])
        words = passage.split()
        passage = " ".join(words[:ENTRY_CAP])
        lab = d.get("label") or {}
        orders.append((c, {"id": c["oid"], "job": "ident", "record": c["id"], "label_ar": lab.get("ar", ""), "label_en": lab.get("en", ""),
                           "known": known(d), "passage": passage, "source": X.BOOKS[c["book"]][1], "page": X.page_loc(c["page"])}))
        texts[c["oid"]] = passage
    hits = X.blocked(texts) if texts else {}
    k = 0
    for c, o in orders:
        if o["id"] in hits:
            print(f"SKIP {c['oid']}: entry names a blocked organisation, not sent")
            continue
        open(os.path.join(TEXTS, o["id"] + ".txt"), "w", encoding="utf8").write(o["passage"] + "\n")
        json.dump({**o, "meta": {"book": c["book"], "line": c["line"], "page": c["page"], "header": c["header"], "conf": c["conf"],
                                 "text_file": os.path.relpath(os.path.join(TEXTS, o["id"] + ".txt"), X.HARVEST)}},
                  open(os.path.join(wd, o["id"] + ".json"), "w", encoding="utf8"), ensure_ascii=False, indent=1)
        k += 1
    print(f"{k} ident orders written to {wd}")


def ingest():
    wd = os.path.join(BR, "to-vast", "work")
    wd2 = os.path.join(BR, "to-vast2", "work")
    new_conf, rows = [], []
    have = set(open(CONFIRMED, encoding="utf8").read().split("\n")) if os.path.exists(CONFIRMED) else set()
    seen = done_pairs()
    stats = {"yes": 0, "no": 0, "unsure": 0, "yes_dropped": 0, "bad": 0, "waiting": 0}
    for of in sorted(glob.glob(os.path.join(wd, "ident__*.json")) + glob.glob(os.path.join(wd2, "ident__*.json"))):
        oid = os.path.basename(of)[:-5]
        if oid in seen:
            continue
        rf = os.path.join(RES, oid + ".json")
        if not os.path.exists(rf):
            stats["waiting"] += 1
            continue
        order, res = json.load(open(of, encoding="utf8")), json.load(open(rf, encoding="utf8"))
        same, quote = res.get("same", ""), res.get("quote", "")
        m = order["meta"]
        text = quote_check.text_of(m["text_file"])
        why = ""
        if not res.get("ok"):
            why = "bad answer"
            stats["bad"] += 1
        elif same == "yes":
            if not quote or len(quote.split()) > 25:
                why = "no quote or over 25 words"
            elif text is None or not quote_check.found(quote, text):
                why = "quote not in the entry"
            elif X.HONORIFIC.search(quote) or re.search("[﴾﴿]", quote):
                why = "honorific or Qur'an marker in the quote"
            if why:
                stats["yes_dropped"] += 1
            else:
                stats["yes"] += 1
                row = "\t".join([order["record"], m["book"], str(m["header"]).strip(), str(m["line"]), m["page"], oid,
                                 res.get("reason", "").replace("\t", " "), quote.replace("\t", " ")])
                if row not in have:
                    new_conf.append(row)
        elif same in ("no", "unsure"):
            stats[same] += 1
        rows.append("\t".join([oid, same, "KEPT" if same == "yes" and not why else "NOT", why, res.get("reason", "").replace("\t", " ")[:200]]))
    if new_conf:
        fresh = not os.path.exists(CONFIRMED)
        with open(CONFIRMED, "a", encoding="utf8") as f:
            if fresh:
                f.write("\t".join(HEAD) + "\n")
            f.write("\n".join(new_conf) + "\n")
    if rows:
        with open(LOG, "a", encoding="utf8") as f:
            f.write("\n".join(rows) + "\n")
    print(json.dumps(stats), f"confirmed pairs written: {len(new_conf)}")


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("cmd", choices=["candidates", "build", "ingest"])
    ap.add_argument("--limit", type=int, default=20)
    a = ap.parse_args()
    if a.cmd == "candidates":
        c = candidates()
        import collections
        print(len(c), "pairs;", dict(collections.Counter((x["book"], x["conf"]) for x in c)), "records:", len({x["id"] for x in c}))
        for x in c[:a.limit]:
            print(x["oid"], x["conf"], x["header"][:40])
    elif a.cmd == "build":
        build(a.limit)
    else:
        ingest()

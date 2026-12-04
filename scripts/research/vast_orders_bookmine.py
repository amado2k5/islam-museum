#!/usr/bin/env python3
"""Book-mining orders for the Vast servers (lane prose-gaps, book-mining step 3, 3 Dec 2026): a window of a book page that
names a museum record (any class) in, cited facts with verbatim quotes out, dossiers for the draft orders.

Chain: book_text_index.py (page text on the drive) -> book_locate.py (triage/book-locate.tsv: record, book, page,
confidence) -> `build`: one extract order per chosen page (job extract, the same shape as vast_orders_extract.py) and, for
every row that is not `strong`, an identity order on the same window (job ident; the worker's rule: yes only on positive
evidence) -> the servers -> `vast_sync.py sync` mirrors results -> `ingest`: identity verdicts first (a yes counts only with
a quote found in the window), then every fact through vast_orders_extract.gate() (quote_check against the window file,
quote at most 25 words, no honorific, no Qur'an marker or Qur'an text, no blocked organisation, no number in the claim
that is not in the quote) -> dossiers at prose-gaps/claude/dossiers/<class>/<slug>.yaml (the shape vast_sync.py
draft-orders and the assembler agents read) once a record has at least 3 passing facts.

Run from the repository root (reads data/, content/, docs/library/harvest-register.yaml; writes only on the drive):

  python3 scripts/research/vast_orders_bookmine.py candidates [--limit N] [--conf strong,good,ambiguous]
        records and pages that qualify, counts per class and confidence
  python3 scripts/research/vast_orders_bookmine.py build --limit N [--prefix bm1] [--per-record 2] [--lang ar]
        [--conf strong,good,ambiguous] [--server balance|vast|vast2] [--dry-run]
        write N extract orders (plus their identity orders) into the bridge work folders; the window is saved as
        dossiers/_texts/bookmine/<order id>.txt (the text every quote is checked against). --server balance (default)
        gives each order to the server with fewer orders waiting; orders for the A6000 are named research__<prefix>-...
        so the balancer of vast_sync.py keeps them there (book mining is mining, founder 3 Dec 2026; while the A6000
        is down the balancer moves them to the H100); orders for the H100 go straight to to-vast2/work.
  python3 scripts/research/vast_orders_bookmine.py ingest [--prefix bm1]
        read the results, write the dossiers, print the numbers (prose-gaps/vast/bookmine-ingest.tsv: one row per fact
        and per identity verdict, rewritten on every run; ingest is idempotent: facts are merged by their quote)

Honest rules. A page is sent only when the record's name stands there freely (not only after رواه/أخرجه/عن/قال ...), as
book_locate.py decides; a passage naming a blocked organisation, or a record whose label or card names one, is not sent;
a book whose register entry is missing or deleted, or that has no source record, is not sent; a record that already has a
dossier is skipped unless --with-dossier. Facts of a window whose identity answer is no, unsure or missing are dropped. At ingest every order is checked again against
the latest book-locate.tsv: an order whose page is no longer a match, or that now needs an identity order it was sent without,
is withdrawn (its facts are dropped), so tightening the locate rules also cleans orders already sent.
The worker's extract prompt reads label_ar, label_en and wikidata; the `known` line is in every order (the ident prompt
uses it; the extract prompt ignores it until the worker reads it).
"""
import argparse
import collections
import csv
import datetime
import json
import os
import re
import sys

import yaml

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import book_locate as L  # noqa: E402
import quote_check  # noqa: E402
import vast_orders_extract as X  # noqa: E402
import vast_orders_ident as I  # noqa: E402

PG, BR, RES, DOSS, HARVEST = X.PG, X.BR, X.RES, X.DOSS, X.HARVEST
TEXTS = os.path.join(DOSS, "_texts", "bookmine")
LEDGER = os.path.join(PG, "vast", "bookmine-orders.tsv")
LOG = os.path.join(PG, "vast", "bookmine-ingest.tsv")
LEDGER_HEAD = ["oid", "ident_oid", "record", "book", "volume", "page", "confidence", "server", "file", "ident_file", "date"]
WINDOW = 420          # words sent (the ident job refuses more than 600, the extract job more than 1,500)
MAX_WORDS = 560      # whitespace words; the ident job refuses more than 600
MIN_WORDS = 120
FRONT = 4            # PDF pages 1-4 are title, copyright and imprint pages: not sent
BEFORE = 120          # words kept before the mention (a headword: 15)
CONF_RANK = {"strong": 0, "good": 1, "ambiguous": 2, "single": 3}
ENTITY = {"person": "historical person", "work": "book or written work", "place": "place", "building": "building",
          "event": "historical event", "group": "group, tribe or dynasty", "concept": "concept or term", "practice": "religious practice",
          "journey": "expedition or journey", "polity": "state or polity", "object": "object", "invention": "invention",
          "job": "occupation", "period": "historical period", "language": "language", "sport": "sport"}


# ------------------------------------------------------------------ helpers
def ledger():
    rows = []
    if os.path.exists(LEDGER):
        rows = list(csv.DictReader(open(LEDGER, encoding="utf8"), delimiter="\t"))
    return rows


def known(d, cls):
    parts = [I.known(d)] if I.known(d) else []
    if d.get("kind"):
        parts.insert(0, f"kind: {d['kind']}")
    for k in ("date", "start", "end", "founded", "built"):
        v = d.get(k)
        if isinstance(v, dict) and (v.get("edtf") or v.get("hijri")):
            parts.append(f"{k} {v.get('edtf') or ''} {('/ ' + str(v['hijri']) + ' AH') if v.get('hijri') else ''}".strip())
    if cls == "work":
        for r in d.get("relations") or []:
            if isinstance(r, dict) and r.get("type") in ("author", "written_by", "authored_by"):
                parts.append(f"author: {r.get('target')}")
    return "; ".join(p for p in parts if p)[:600]


def find_key(toks, key, at=None):
    """Token index where `key` starts in canonical tokens (the first word may carry و/ف/بال...)."""
    L_ = len(key)
    for i in range(len(toks) - L_ + 1):
        if key[0] in L.first_variants(toks[i]) and tuple(toks[i + 1:i + L_]) == key[1:]:
            if at is None or i >= at:
                return i
    return -1


def window(pages, page, key, head, cls="other"):
    """Text of about WINDOW words around the first free mention of `key` on `page`, running into the pages before and after;
    returns (text, first page, last page) or None."""
    seq = [p for p in (page - 1, page, page + 1) if p in pages]
    texts, spans, owner = [], [], []
    off = 0
    for p in seq:
        t = pages[p]
        for m in L.TOK.finditer(t):
            spans.append((m.start() + off, m.end() + off))
            owner.append(p)
        texts.append(t)
        off += len(t) + 1
    full = "\n".join(texts)
    toks = [L.canon(full[a:b]) for a, b in spans]
    start_cur = owner.index(page)
    i = start_cur
    pos = -1
    while True:
        pos = find_key(toks, key, i)
        if pos < 0 or owner[pos] != page:
            pos = -1
            break
        if (pos == 0 or toks[pos - 1] not in L.CUE) and not L.bound(toks, pos, len(key), cls):
            break
        i = pos + 1
    if pos < 0:
        pos = find_key(toks, key, start_cur)
        if pos < 0 or owner[pos] != page:
            return None
    a = max(0, pos - (15 if head else BEFORE))
    b = min(len(spans), a + WINDOW)
    a = max(0, b - WINDOW)
    text = full[spans[a][0]:spans[b - 1][1]].strip()
    return text, owner[a], owner[b - 1]


_vol = {"key": None, "pages": None}


def volume_pages(book, vol):
    if _vol["key"] != (book, vol):
        _vol["key"] = (book, vol)
        _vol["pages"] = {p["p"]: p["t"] for p in L.pages_of(book, vol)}
    return _vol["pages"]


def multi_volume():
    c = collections.Counter(r["book"] for r in L.index_rows(set()))
    return {b for b, n in c.items() if n > 1}


# ------------------------------------------------------------------ candidates
def candidates(confs, with_dossier=False):
    if not os.path.exists(L.OUT):
        sys.exit("no locate table: run book_locate.py run first")
    reg = X.register_states()
    sent_recs = {r["record"] for r in ledger()}  # a record already sent waits for its ingest before more pages go out
    out = collections.defaultdict(list)
    for r in csv.DictReader(open(L.OUT, encoding="utf8"), delimiter="\t"):
        if r["confidence"] not in confs or not r["source"]:
            continue
        state = reg.get(r["book"], "")
        if not state or "deleted" in state:
            continue
        if r["record"] in sent_recs:
            continue
        cls, slug = r["record"].split("/", 1)
        if not with_dossier and X.has_dossier(slug):
            continue
        out[r["record"]].append(r)
    return out


def rank_rows(rows, per):
    """Best pages of one record: best confidence, a headword, most free mentions; not two neighbouring pages of one volume."""
    rows = sorted(rows, key=lambda r: (CONF_RANK[r["confidence"]], -int(r["headword"]), -int(r["free_mentions"]), r["book"], int(r["page"])))
    chosen = []
    for r in rows:
        if any(c["book"] == r["book"] and c["volume"] == r["volume"] and abs(int(c["page"]) - int(r["page"])) <= 1 for c in chosen):
            continue
        chosen.append(r)
        if len(chosen) >= per:
            break
    return chosen


def plan(cands, limit, per):
    """Round-robin over classes, empty pages first, then by best confidence, so every class gets its share."""
    by_cls = collections.defaultdict(list)
    for rid, rows in cands.items():
        best = min(CONF_RANK[r["confidence"]] for r in rows)
        by_cls[rid.split("/", 1)[0]].append((0 if rows[0]["ar_state"] == "empty" else 1, best, -len(rows), rid))
    for v in by_cls.values():
        v.sort()
    picks, k = [], 0
    while len(picks) < limit and any(by_cls.values()):
        for cls in sorted(by_cls, key=lambda c: -len(by_cls[c])):
            if not by_cls[cls]:
                continue
            rid = by_cls[cls].pop(0)[3]
            for r in rank_rows(cands[rid], per):
                if len(picks) < limit:
                    picks.append(r)
    return picks


# ------------------------------------------------------------------ build
def servers_waiting():
    import vast_sync
    return {"vast": len(vast_sync.pending("vast")), "vast2": len(vast_sync.pending("vast2"))}


def build(limit, prefix, per, lang, confs, server, dry, with_dossier):
    cands = candidates(confs, with_dossier)
    picks = plan(cands, limit, per)
    picks.sort(key=lambda r: (r["book"], r["volume"], int(r["page"])))  # one volume in memory at a time
    multi = multi_volume()
    led = ledger()
    count = collections.Counter(r["record"] for r in led)
    orders, scan = [], {}
    skipped = collections.Counter()
    for r in picks:
        rid = r["record"]
        cls, slug = rid.split("/", 1)
        d = X.record(rid)
        if not d:
            skipped["record missing"] += 1
            continue
        if int(r["page"]) <= FRONT:
            skipped["front matter page"] += 1
            continue
        key = tuple(r["name"].split())
        w = window(volume_pages(r["book"], r["volume"]), int(r["page"]), key, r["headword"] == "1", "person" if cls == "person" else "other")
        if not w:
            skipped["mention not found again"] += 1
            continue
        text, p0, p1 = w
        words = text.split()
        if len(words) > MAX_WORDS:
            text = " ".join(words[:MAX_WORDS])
        if len(words) < MIN_WORDS:
            skipped["window under %d words" % MIN_WORDS] += 1
            continue
        loc = f"PDF p. {p0}" if p0 == p1 else f"PDF pp. {p0}-{p1}"
        if r["source_map"] != "volume" and r["book"] in multi:
            loc += f" ({r['volume']})"
        count[rid] += 1
        n = count[rid]
        oid = f"ext__{cls}-{slug}__bm{n}"
        iid = f"ident__{cls}-{slug}__bm{n}" if r["confidence"] != "strong" else ""
        lab = d.get("label") or {}
        kn = known(d, cls)
        meta = {"origin": f"books/{r['book']}/{r['volume']} page {r['page']} (book_locate {r['confidence']}, name '{r['name']}', "
                          f"{r['free_mentions']} free mentions, headword {r['headword']})",
                "book": r["book"], "volume": r["volume"], "page": r["page"], "line": r["page"], "header": r["name"], "conf": r["confidence"],
                "source_map": r["source_map"], "ident_oid": iid, "name": r["name"], "label_ar": lab.get("ar", ""), "label_en": lab.get("en", ""),
                "text_file": os.path.relpath(os.path.join(TEXTS, oid + ".txt"), HARVEST), "built_by": "vast_orders_bookmine.py build"}
        ext = {"id": oid, "job": "extract", "record": rid, "label_ar": lab.get("ar", ""), "label_en": lab.get("en", ""), "wikidata": X.wikidata_of(d),
               "lang": lang, "known": kn, "passage": text, "source": r["source"], "page": loc}
        ide = {"id": iid, "job": "ident", "entity": ENTITY.get(cls, cls), "record": rid, "label_ar": lab.get("ar", ""), "label_en": lab.get("en", ""),
               "known": kn, "passage": text, "source": r["source"], "page": loc} if iid else None
        orders.append((r, ext, ide, meta))
        scan[oid] = text
        scan[oid + "#rec"] = f"{lab.get('ar', '')}\n{lab.get('en', '')}\n{kn}"
    hits = X.blocked(scan) if scan else {}
    waiting = servers_waiting() if server == "balance" else {}
    k = ki = 0
    rows_out = []
    for r, ext, ide, meta in orders:
        oid = ext["id"]
        if oid in hits or oid + "#rec" in hits:
            skipped["blocked organisation named"] += 1
            print(f"SKIP {ext['record']}: a blocked organisation is named in the {'passage' if oid in hits else 'record'}: not sent")
            continue
        srv = server if server != "balance" else min(waiting, key=lambda s: (waiting[s], s != "vast2"))
        wd = os.path.join(BR, "to-" + srv, "work")
        pre = ("research__" if srv == "vast" else "") + prefix
        fname = f"{pre}-{oid}.json"
        iname = f"{pre}-{ide['id']}.json" if ide else ""
        print(f"{'DRY ' if dry else ''}ORDER {srv} {fname}{' + ' + iname if iname else ''}: {ext['source']} {ext['page']} "
              f"{len(ext['passage'].split())} words; {meta['conf']}")
        if dry:
            continue
        os.makedirs(TEXTS, exist_ok=True)
        os.makedirs(wd, exist_ok=True)
        open(os.path.join(TEXTS, oid + ".txt"), "w", encoding="utf8").write(ext["passage"] + "\n")
        json.dump({**ext, "meta": meta}, open(os.path.join(wd, fname), "w", encoding="utf8"), ensure_ascii=False, indent=1)
        k += 1
        if ide:
            json.dump({**ide, "meta": meta}, open(os.path.join(wd, iname), "w", encoding="utf8"), ensure_ascii=False, indent=1)
            ki += 1
        if server == "balance":
            waiting[srv] += 2 if ide else 1
        rows_out.append([oid, meta["ident_oid"], ext["record"], r["book"], r["volume"], r["page"], r["confidence"], srv, fname, iname,
                         datetime.date.today().isoformat()])
    if rows_out:
        new = not os.path.exists(LEDGER)
        with open(LEDGER, "a", encoding="utf8") as f:
            w = csv.writer(f, delimiter="\t", lineterminator="\n")
            if new:
                w.writerow(LEDGER_HEAD)
            w.writerows(rows_out)
    by = collections.Counter(x[2].split("/")[0] for x in rows_out)
    print(f"{k} extract orders and {ki} identity orders written; by class {dict(by)}; by server "
          f"{dict(collections.Counter(x[7] for x in rows_out))}; skipped {dict(skipped)}")


# ------------------------------------------------------------------ ingest
def result_of(fname):
    for d in (RES, os.path.join(BR, "from-vast", "results"), os.path.join(BR, "from-vast2", "results")):
        p = os.path.join(d, fname)
        if os.path.exists(p):
            return json.load(open(p, encoding="utf8"))
    return None


def ident_verdict(res, text_file):
    if res is None:
        return "waiting", ""
    if not res.get("ok"):
        return "bad", res.get("error", "")[:80]
    same, quote = res.get("same", ""), str(res.get("quote", "")).strip()
    if same != "yes":
        return same or "bad", res.get("reason", "")[:120]
    t = quote_check.text_of(text_file)
    if not quote or len(quote.split()) > 25:
        return "yes-dropped", "no quote or over 25 words"
    if t is None or not quote_check.found(quote, t):
        return "yes-dropped", "quote not in the window"
    if X.HONORIFIC.search(quote) or re.search("[﴾﴿]", quote):
        return "yes-dropped", "honorific or Qur'an marker in the quote"
    return "yes", res.get("reason", "")[:120]


def current_locate():
    """(record, book, volume, page) -> confidence in the latest book-locate.tsv."""
    cur = {}
    for r in csv.DictReader(open(L.OUT, encoding="utf8"), delimiter="\t"):
        cur[(r["record"], r["book"], r["volume"], r["page"])] = r["confidence"]
    return cur


def ingest(prefix):
    led = [r for r in ledger() if r["file"].split("-ext__")[0].endswith(prefix)]
    cur = current_locate()
    rows, facts_by_rec, scan, results = [], collections.defaultdict(list), {}, {}
    st = collections.Counter()
    for r in led:
        now = cur.get((r["record"], r["book"], r["volume"], r["page"]))
        if now not in CONF_RANK or (now != "strong" and not r["ident_oid"]):
            # the locate rules were tightened after the order was sent: its page is no longer a match, or it now needs an identity order
            st["withdrawn by the current locate rules"] += 1
            rows.append([r["oid"], "", "DROP-ALL", f"withdrawn: locate now says {now or 'no match'}" + ("" if now not in CONF_RANK else " (identity required)"), "", "", ""])
            continue
        res = result_of(r["file"])
        if res is None:
            st["extract waiting"] += 1
            continue
        order = None
        for srv in ("vast", "vast2"):
            p = os.path.join(BR, "to-" + srv, "work", r["file"])
            if os.path.exists(p):
                order = json.load(open(p, encoding="utf8"))
        if order is None:
            st["order file missing"] += 1
            continue
        tf = order["meta"]["text_file"]
        if r["ident_oid"]:
            v, why = ident_verdict(result_of(r["ident_file"]), tf)
            st["ident " + v] += 1
            rows.append([r["ident_oid"], "", "IDENT", v, why, "", ""])
            if v == "waiting":
                st["extract held for identity"] += 1
                continue
            if v != "yes":
                rows.append([r["oid"], "", "DROP-ALL", f"identity {v}", "", "", ""])
                continue
        results[r["oid"]] = (order, res)
        for i, f in enumerate(res.get("facts") or []):
            scan[f"{r['oid']}#{i}"] = f"{f.get('claim', '')}\n{f.get('quote', '')}"
    hits = X.blocked(scan) if scan else {}
    for oid, (order, res) in results.items():
        tf = order["meta"]["text_file"]
        for i, f in enumerate(res.get("facts") or []):
            why = X.gate(f, tf, hits.get(f"{oid}#{i}"))
            flag = "faith/standing word" if X.FAITH_STANDING.search(str(f.get("claim"))) else ""
            rows.append([oid, i, "KEEP" if not why else "DROP", why, flag, str(f.get("claim", "")).replace("\t", " "), str(f.get("quote", "")).replace("\t", " ")])
            st["facts"] += 1
            if why:
                st["drop: " + why.split(":")[0]] += 1
                continue
            fact = {"fact": str(f["claim"]).strip(), "source": order["source"], "loc": order["page"], "text_file": tf,
                    "quote": str(f["quote"]).strip(), "origin": f"vast-bookmine {oid} ({res.get('model', '')}, prompt {res.get('prompt', '')})"}
            notes = [flag] if flag else []
            if order["meta"].get("source_map") == "title":
                notes.append("source record matched by title: the edition may differ; the loc names the PDF file and page")
            if notes:
                fact["flag"] = "; ".join(notes)
            facts_by_rec[order["record"]].append((order, fact))
            st["facts kept"] += 1
    made = 0
    for rid, lst in facts_by_rec.items():
        cls, slug = rid.split("/", 1)
        path = os.path.join(DOSS, cls, slug + ".yaml")
        dossier = yaml.safe_load(open(path, encoding="utf8")) if os.path.exists(path) else None
        have = {quote_check.norm(x.get("quote", "")) for x in (dossier or {}).get("facts") or []}
        new, seen = [], set(have)
        for _, f in lst:
            q = quote_check.norm(f["quote"])
            if q not in seen:
                seen.add(q)
                new.append(f)
        if not new:
            continue
        if dossier:
            dossier["facts"] = (dossier.get("facts") or []) + new
        elif len(new) >= X.MIN_FACTS:
            m = lst[0][0]["meta"]
            dossier = {"id": rid, "label": {"ar": m.get("label_ar", ""), "en": m.get("label_en", "")},
                       "built": {"by": "vast_orders_bookmine.py ingest", "date": datetime.date.today().isoformat(),
                                 "note": "facts extracted by the Vast server from book pages located by book_locate.py; every quote re-checked "
                                         "against the window file by quote_check; windows not marked strong passed the identity job"},
                       "facts": new}
        else:
            st["records under 3 facts (held)"] += 1
            continue
        os.makedirs(os.path.dirname(path), exist_ok=True)
        yaml.safe_dump(dossier, open(path, "w", encoding="utf8"), allow_unicode=True, sort_keys=False, width=1000)
        made += 1
    with open(LOG, "w", encoding="utf8") as lg:
        lg.write("order\tfact\tverdict\treason\tflag\tclaim\tquote\n")
        for r in rows:
            lg.write("\t".join(map(str, r)) + "\n")
    print(f"{len(led)} orders in the ledger for prefix {prefix}; {dict(st)}; dossiers written or extended: {made}")


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    c = sub.add_parser("candidates")
    c.add_argument("--limit", type=int, default=20)
    c.add_argument("--conf", default="strong,good,ambiguous")
    c.add_argument("--with-dossier", action="store_true")
    b = sub.add_parser("build")
    b.add_argument("--limit", type=int, required=True)
    b.add_argument("--prefix", default="bm1")
    b.add_argument("--per-record", type=int, default=2)
    b.add_argument("--lang", default="ar", choices=("ar", "en"))
    b.add_argument("--conf", default="strong,good,ambiguous")
    b.add_argument("--server", default="balance", choices=("balance", "vast", "vast2"))
    b.add_argument("--with-dossier", action="store_true")
    b.add_argument("--dry-run", action="store_true")
    g = sub.add_parser("ingest")
    g.add_argument("--prefix", default="bm1")
    a = ap.parse_args()
    if not os.path.isdir("data") or not os.path.isdir("content"):
        sys.exit("run from the repository root")
    if a.cmd == "candidates":
        cs = candidates(set(a.conf.split(",")), a.with_dossier)
        rows = [r for v in cs.values() for r in v]
        print(f"{len(cs)} records, {len(rows)} pages")
        print("records per class:", dict(collections.Counter(k.split("/")[0] for k in cs).most_common()))
        print("pages per confidence:", dict(collections.Counter(r["confidence"] for r in rows)))
        for rid in list(cs)[:a.limit]:
            r = rank_rows(cs[rid], 1)[0]
            print(f"{rid}\t{r['book']}\t{r['page']}\t{r['confidence']}\t{r['context'][:80]}")
    elif a.cmd == "build":
        build(a.limit, a.prefix, a.per_record, a.lang, set(a.conf.split(",")), a.server, a.dry_run, a.with_dossier)
    else:
        ingest(a.prefix)

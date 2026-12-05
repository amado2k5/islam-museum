#!/usr/bin/env python3
"""The Mac side of the harvest + mine box (docs/engineering/99-vast-crawl-box.md; founder's rulings of 5 Dec 2026, doc 98 R3, R9, R10).

One Vast A6000 fetches a book from shamela.ws or a section of dorar.net with a headless Chromium (BROWSER ONLY, never an API) and mines what
it fetched on the same box (job `crawl` of tools/crawl_job.py in the private bridge, then the existing `mine` job). Packets come back
through the bridge as every miner's do and are ingested with `vast_mine_book.py ingest`. The raw pages are deleted from the box only after
you record the packet here: `landed <book>` writes the `rawclean` order that carries the LANDED handshake.

  python3 scripts/research/vast_crawl.py queue <shamela|dorar> --rows N --box <name> [--limit-pages L] [--backlog-cap 200] [--start-row K] [--push]
        reads raw/<site>/fetch-plan.tsv in plan order; skips rows already filed, already queued, skipped-by-rules, already held, over 9,999 pages
        (the NNNN layout), and every title that the title screen matches (listed by title only, never queued); refuses when STOP-CRAWL or
        STOP-MINER exists, when the auto-stop rule of the miner is on, or when the site has a block on record (a 403, 429, captcha, login
        wall or challenge): after a block nothing is queued for that site until the founder decides and touches crawl/UNBLOCKED-<site>.
        Dorar: tafseer and feqhia (held), hadith (search tool) are never queued; frq only with --allow-frq (every title is screened on the box too).
  python3 scripts/research/vast_crawl.py status            orders, results, blocks, books waiting for `landed`, the fetch-to-packet funnel
  python3 scripts/research/vast_crawl.py landed <book> [--no-packets] [--allow-partial] [--push]
        the handshake: refuses until the crawl is finished, the final mine result says mined, and every packet of the book is ingested on this
        drive (prose-gaps/vast/packets/*/); then records it in crawl/landed.tsv and writes the order rawclean__<book> (LANDED marker, raw pages deleted)
  python3 scripts/research/vast_crawl.py stop --box <name> [--push]    writes to-<box>/STOP-CRAWL (the box stops at its next page); `go` removes it

STOP-CRAWL: a file named STOP-CRAWL in prose-gaps/vast/crawl/ or in the harvest root stops all queueing.
Nothing but text orders and results crosses the bridge; raw pages never leave the box and never enter git.
"""
import argparse
import csv
import datetime
import glob
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import vast_mine_book as V  # noqa: E402

HARVEST, PG, BR = V.HARVEST, V.PG, V.BR
RAW = os.environ.get("CRAWL_RAW", os.path.join(HARVEST, "raw"))
CRAWL = os.environ.get("CRAWL_DIR", os.path.join(PG, "vast", "crawl"))
MAX_PAGES = 9999
SITES = ("shamela", "dorar")
DORAR_NEVER = {"tafseer": "already held (raw/dorar/skipped-already-held.tsv)", "feqhia": "already held (raw/dorar/skipped-already-held.tsv)",
               "hadith": "a search tool, not a tree of entries: never scripted"}


def cj():
    """tools/crawl_job.py of the bridge: the one title screen the box uses (so the Mac applies it again, identically)."""
    V.mj()
    return __import__("crawl_job")


def today():
    return datetime.date.today().isoformat()


def tsv_rows(path):
    if not os.path.exists(path):
        return []
    with open(path, encoding="utf8", newline="") as f:
        return list(csv.DictReader(f, delimiter="\t"))


def append_tsv(name, head, row):
    os.makedirs(CRAWL, exist_ok=True)
    p = os.path.join(CRAWL, name)
    new = not os.path.exists(p)
    with open(p, "a", encoding="utf8") as f:
        if new:
            f.write(head + "\n")
        f.write("\t".join(" ".join(str(x).split()) for x in row) + "\n")


# ------------------------------------------------------------------ switches
def stop_requested():
    return any(os.path.exists(os.path.join(d, "STOP-CRAWL")) for d in (CRAWL, HARVEST))


def block_on_record(site):
    """The newest crawl result of this site that reports a block, unless crawl/UNBLOCKED-<site> is newer (the founder's decision)."""
    newest = 0
    why = ""
    for f in glob.glob(os.path.join(BR, "from-*", "results", "crawl__%s-*.json" % site)):
        try:
            r = json.load(open(f, encoding="utf8"))
        except ValueError:
            continue
        if r.get("blocked") and os.path.getmtime(f) > newest:
            newest, why = os.path.getmtime(f), r.get("error", "")
    unb = os.path.join(CRAWL, "UNBLOCKED-%s" % site)
    if newest and not (os.path.exists(unb) and os.path.getmtime(unb) > newest):
        return why or "blocked"
    return ""


def preflight(site):
    if stop_requested():
        return "STOP-CRAWL exists"
    if V.stop_requested():
        return "STOP-MINER exists (nothing would mine what the crawl fetches)"
    stop, why = V.auto_stop()
    if stop:
        return "miner auto-stop: " + why
    b = block_on_record(site)
    if b:
        return "%s has a block on record (%s): not retried; touch %s/UNBLOCKED-%s only after the founder decides" % (site, b[:100], CRAWL, site)
    return ""


# ------------------------------------------------------------------ queue
def ids_filed_shamela():
    ids = {r["id"] for r in tsv_rows(os.path.join(RAW, "shamela", "index.tsv"))}
    ids |= {os.path.basename(os.path.dirname(p)).split("-")[0] for p in glob.glob(os.path.join(RAW, "shamela", "*", "*-*", "meta.json"))}
    return ids


def ids_skipped_shamela():
    out = {}
    for f, why in (("skipped-by-rules.tsv", "skipped by rules"), ("skipped-already-held.tsv", "already held")):
        for r in tsv_rows(os.path.join(RAW, "shamela", f)):
            out[str(r.get("shamela_id", "")).strip()] = why
    return out


def queued_keys():
    return {os.path.basename(f)[:-5] for f in glob.glob(os.path.join(BR, "to-*", "work", "crawl__*.json"))}


def dorar_filed(section):
    return sorted(int(m.group(1)) for r in tsv_rows(os.path.join(RAW, "dorar", "index.tsv"))
                  for m in [re.fullmatch(r"https://dorar\.net/%s/(\d+)" % re.escape(section), r.get("url", ""))] if m)


def source_for(site, row):
    if site == "dorar":
        return "source/dorar", "dorar", "Dorar al-Saniyya, %s (dorar.net)" % row.get("title", "")
    sid = "shamela-%s" % row["id"]
    return "source/" + sid, sid, "%s, %s (al-Maktaba al-Shamela, shamela.ws)" % (row.get("author", "").strip(), row.get("title", "").strip())


def order_for(site, row, limit_pages, backlog_cap, skip_ids=None):
    key = row["id"]
    source, source_id, ref = source_for(site, row)
    o = {"id": "crawl__%s-%s" % (site, key.replace("dorar-", "") if site == "dorar" else key), "job": "crawl", "site": site, "book": key, "plan_row": row,
         "limit_pages": limit_pages, "backlog_cap": backlog_cap, "source": source, "source_id": source_id, "source_ref": ref, "base_commit": V.git_head()}
    if skip_ids:
        o["skip_ids"] = skip_ids
    return o


def queue_cmd(site, rows, box, limit_pages=0, backlog_cap=200, start_row=1, allow_frq=False, push=False):
    why = preflight(site)
    if why:
        print("NOT QUEUED (%s): %s" % (site, why))
        return []
    screen = cj().screen_title
    plan = tsv_rows(os.path.join(RAW, site, "fetch-plan.tsv"))
    already = queued_keys()
    filed = ids_filed_shamela() if site == "shamela" else set()
    skipped = ids_skipped_shamela() if site == "shamela" else {}
    od = V.work_dir(box)
    os.makedirs(od, exist_ok=True)
    made, paths, refused = [], [], []
    for i, row in enumerate(plan, 1):
        if len(made) >= rows:
            break
        if i < start_row:
            continue
        if site == "shamela":
            rid = row["id"]
            pages = int(row.get("expected_pages") or 0)
            if rid in filed or "crawl__shamela-%s" % rid in already or rid in skipped:
                continue
            if pages > MAX_PAGES:
                refused.append((row["title"], "%d pages: over the NNNN layout (%d)" % (pages, MAX_PAGES)))
                continue
            hit = screen("%s %s" % (row.get("title", ""), row.get("author", "")))
            if hit:
                refused.append((row["title"], "title screen: %s" % hit))
                append_tsv("skipped-titles.tsv", "date\tsite\ttitle\treason", [today(), site, row["title"], "title screen: " + hit])
                continue
            o = order_for(site, row, limit_pages, backlog_cap)
        else:
            section = row.get("section", "")
            if section in DORAR_NEVER:
                continue
            if section == "frq" and not allow_frq:
                refused.append((row["title"], "frq: titles need a screen; use --allow-frq (the box screens every title too)"))
                continue
            if "crawl__dorar-%s" % section in already:
                continue
            o = order_for(site, dict(row, id=section), limit_pages, backlog_cap, skip_ids=dorar_filed(section))
            o["book"] = section
        p = os.path.join(od, o["id"] + ".json")
        if os.path.exists(p):
            continue
        json.dump(o, open(p, "w", encoding="utf8"), ensure_ascii=False, indent=1)
        paths.append("to-%s/work/%s.json" % (box, o["id"]))
        made.append(o)
        V.log_order(o["id"], box, o["id"], "crawl")
        append_tsv("queued.tsv", "date\tsite\tbook\tbox\torder\tplan_row\tpages", [today(), site, o["book"], box, o["id"], i, row.get("expected_pages", "")])
        if not V.source_record(o["source"]):
            append_tsv("sources-needed.tsv", "source\ttitle\tauthor\turl\tnote", [o["source"], row.get("title", ""), row.get("author", ""), row.get("start_url", ""),
                       "no data/source record yet: the lander adds it before the packet lands"])
    for t, r in refused:
        print("  not queued: %s (%s)" % (t, r))
    print("%d crawl orders for %s on %s: %s" % (len(made), site, box, ", ".join(o["id"] for o in made) or "-"))
    if push and paths:
        V.bridge_commit(paths, "to-%s: %d crawl orders (%s)" % (box, len(made), site))
    return made


# ------------------------------------------------------------------ status
def results_of(prefix):
    out = {}
    for f in glob.glob(os.path.join(BR, "from-*", "results", prefix + "*.json")):
        try:
            out[os.path.basename(f)[:-5]] = (f.split(os.sep)[-3][5:], json.load(open(f, encoding="utf8")))
        except ValueError:
            continue
    return out


def packets_of(book):
    return sorted({os.path.basename(p) for p in glob.glob(os.path.join(BR, "from-*", "packets", "vastminer-%s-*" % book))})


def ingested(pk):
    return any(os.path.exists(os.path.join(V.PACKETS, st, pk)) for st in ("drafting", "verified", "landed", "rejected"))


def book_state(book):
    """{crawl, mined, packets, ingested, landed, box} from the results the bridge mirrors back."""
    crawl = box = None
    for k, (b, r) in results_of("crawl__").items():
        if r.get("book") == book:
            crawl, box = r, b
    final = next((r for k, (b, r) in sorted(results_of("mine__%s-g" % book).items()) if r.get("mined")), None)
    pk = packets_of(book)
    landed = any(r.get("ok") for k, (b, r) in results_of("rawclean__").items() if r.get("book") == book)
    return {"crawl": crawl, "mined": bool(final), "packets": pk, "ingested": [p for p in pk if ingested(p)], "landed": landed, "box": box}


def status():
    print("STOP-CRAWL: %s | STOP-MINER: %s" % ("YES" if stop_requested() else "no", "YES" if V.stop_requested() else "no"))
    for s in SITES:
        b = block_on_record(s)
        print("  %s: %s" % (s, ("BLOCKED: " + b) if b else "no block on record"))
    res = results_of("crawl__")
    print("crawl orders queued: %d, with a result: %d" % (len(queued_keys()), len(res)))
    fun = {"pages": 0, "empty": 0, "not_found": 0}
    waiting = []
    for k, (box, r) in sorted(res.items()):
        fun["pages"] += r.get("pages_total", r.get("pages_fetched", 0)) or 0
        fun["empty"] += r.get("pages_empty", 0)
        fun["not_found"] += r.get("not_found", 0)
        st = book_state(r.get("book", ""))
        ready = st["mined"] and r.get("ok")
        flag = "LANDED" if st["landed"] else ("mined, packets %d/%d ingested: run `landed %s`" % (len(st["ingested"]), len(st["packets"]), r.get("book")) if ready else "")
        print("  %-34s %-8s on %-7s pages %-5s %s%s" % (k, r.get("status", "?"), box, r.get("pages_total", r.get("pages_fetched", "")),
                                                        ("ERROR: %s " % r["error"][:80]) if r.get("error") else "", flag))
        if ready and not st["landed"]:
            waiting.append(r.get("book"))
    mined = [k for k in results_of("mine__") if re.search(r"-g\d+f?$", k)]
    books = {r.get("book", "") for _, r in res.values()}
    pk = {p for b in books for p in packets_of(b)}
    print("funnel: pages fetched %d (empty %d, 404 %d) | mine orders with a result %d | packets on the bridge %d | ingested %d | books awaiting `landed` %d %s" % (
        fun["pages"], fun["empty"], fun["not_found"], len(mined), len(pk), len([p for p in pk if ingested(p)]), len(waiting), waiting))
    print("windows -> entities -> packed funnel: python3 scripts/research/vast_mine_book.py report [--book <book>]")


# ------------------------------------------------------------------ landed: the handshake that releases the raw pages
def landed_cmd(book, no_packets=False, allow_partial=False, push=False):
    if not re.fullmatch(r"(shamela|dorar)-[A-Za-z0-9._-]+", book):
        sys.exit("not a crawled book key: %r (shamela-<id> or dorar-<section>)" % book)
    st = book_state(book)
    if not st["crawl"] or not st["crawl"].get("ok") or st["crawl"].get("status") not in ("complete", "limited"):
        sys.exit("%s: the crawl has no finished result yet (status %s): raw pages stay" % (book, (st["crawl"] or {}).get("status", "none")))
    if not st["mined"]:
        sys.exit("%s: the final mine result (mined: true) has not come back yet: raw pages stay" % book)
    if not st["packets"] and not no_packets:
        sys.exit("%s: mined, but no packet on the bridge. If the book genuinely yielded nothing, say so with --no-packets" % book)
    missing = [p for p in st["packets"] if p not in st["ingested"]]
    if missing:
        sys.exit("%s: packets not ingested yet on this drive (run vast_mine_book.py ingest): %s" % (book, ", ".join(missing)))
    box = st["box"]
    rec = {"packets": st["packets"], "ingested_at": datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
           "note": "packets ingested into prose-gaps/vast/packets and recorded in crawl/landed.tsv; landing on main follows the pipeline"}
    od = V.work_dir(box)
    os.makedirs(od, exist_ok=True)
    oid = "rawclean__%s" % book
    p = os.path.join(od, oid + ".json")
    if os.path.exists(p):
        print("%s already ordered on %s" % (oid, box))
        return oid
    append_tsv("landed.tsv", "date\tbook\tbox\tpackets\tpages\tpartial", [today(), book, box, ",".join(st["packets"]) or "-", st["crawl"].get("pages_total", ""), allow_partial])
    json.dump({"id": oid, "job": "rawclean", "book": book, "landed": rec, "allow_partial": bool(allow_partial)}, open(p, "w", encoding="utf8"), ensure_ascii=False, indent=1)
    print("%s written for %s (LANDED marker; the raw pages are deleted on the box when the order runs, and only if mining was complete)" % (oid, box))
    if push:
        V.bridge_commit(["to-%s/work/%s.json" % (box, oid)], "to-%s: %s (LANDED handshake)" % (box, oid))
    return oid


def stop_cmd(box, push):
    p = os.path.join(BR, "to-%s" % box, "STOP-CRAWL")
    os.makedirs(os.path.dirname(p), exist_ok=True)
    open(p, "w").write("stopped by the Mac %s\n" % today())
    print("wrote", p)
    if push:
        V.bridge_commit(["to-%s/STOP-CRAWL" % box], "to-%s: STOP-CRAWL" % box)


def go_cmd(box, push):
    p = os.path.join(BR, "to-%s" % box, "STOP-CRAWL")
    if os.path.exists(p):
        os.remove(p)
        if push:
            V.bridge_commit(["to-%s/STOP-CRAWL" % box], "to-%s: STOP-CRAWL removed" % box)
    print("STOP-CRAWL removed for", box)


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    q = sub.add_parser("queue")
    q.add_argument("site", choices=SITES)
    q.add_argument("--rows", type=int, default=1)
    q.add_argument("--box", required=True)
    q.add_argument("--limit-pages", type=int, default=0)
    q.add_argument("--backlog-cap", type=int, default=200)
    q.add_argument("--start-row", type=int, default=1)
    q.add_argument("--allow-frq", action="store_true")
    q.add_argument("--push", action="store_true")
    sub.add_parser("status")
    l = sub.add_parser("landed")
    l.add_argument("book")
    l.add_argument("--no-packets", action="store_true")
    l.add_argument("--allow-partial", action="store_true")
    l.add_argument("--push", action="store_true")
    for n in ("stop", "go"):
        s = sub.add_parser(n)
        s.add_argument("--box", required=True)
        s.add_argument("--push", action="store_true")
    a = ap.parse_args(argv)
    if a.cmd == "queue":
        queue_cmd(a.site, a.rows, a.box, a.limit_pages, a.backlog_cap, a.start_row, a.allow_frq, a.push)
    elif a.cmd == "status":
        status()
    elif a.cmd == "landed":
        landed_cmd(a.book, a.no_packets, a.allow_partial, a.push)
    elif a.cmd == "stop":
        stop_cmd(a.box, a.push)
    else:
        go_cmd(a.box, a.push)


if __name__ == "__main__":
    main()

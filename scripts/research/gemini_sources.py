#!/usr/bin/env python3
"""Source discovery with Gemini for records that have no readable source (lane prose-gaps, board of 2 Dec 2026).

Gemini is not asked for facts here. For each record it is asked where the facts can be read: books (with a
free copy to download where one exists), encyclopedia entries, websites, archives and registers, each with a URL
that can be opened. The agents then read the pages themselves in Chrome, download and OCR a book on the Mac, and
write their dossier from the source, as everywhere else in the lane.

  python3 scripts/research/gemini_sources.py build --agent devin --class building --n 25
        reads the agent's triage table (prose-gaps/<agent>/triage/<class>.tsv), takes the top-ranked `research`
        rows not yet asked, writes gemini/in/<batch>.csv and <batch>.prompt.md under Claude's folder, and
        records the ids in gemini/sources-sent.tsv. Only Claude runs Gemini, one request at a time.
  python3 scripts/research/gemini_sources.py ingest <batch>
        reads gemini/out/<batch>.csv, checks every URL (HEAD/GET, 8 s), and writes one lead file per agent and
        class: prose-gaps/<agent>/leads/<class>.tsv (id, source_type, title, author, url, http, language, why,
        access, confidence). Rows whose URL does not open are kept with http=dead.
"""
import csv
import datetime
import io
import os
import sys
import urllib.request

HARVEST = os.environ.get("HARVEST", "/Volumes/exmicroSD/islam-museum-harvest")
ROOT = os.path.join(HARVEST, "prose-gaps")
G = os.path.join(ROOT, "claude", "gemini")
IN_COLS = ["id", "label_ar", "label_en", "kind_or_region", "wikidata", "known"]
OUT_COLS = ["id", "source_type", "title", "author", "url", "language", "why_relevant", "access", "confidence", "checked"]

PROMPT = """THIS IS A NEW TASK: islam.museum SOURCE DISCOVERY batch {batch}. It has {n} rows (ids in the CSV below). Answer only this batch.

ROLE
You are a careful research librarian for islam.museum, an open, free, all-digital museum of Islam. For each row we have a record (a {cls}) but no readable source for it. DO NOT write facts about the subject. Find WHERE its facts can be read, so that our writers can open the source themselves, read it, and cite it page by page.

WORK ONE ROW AT A TIME. Do not start several searches or helpers in parallel and do not split the rows among sub-tasks: finish the first row completely, then take the next. Only one search or page request is open at any moment.

OUTPUT (follow exactly)
1. One CSV in a single code block, header first, nothing before it:
   {out_header}
2. 3 to 6 rows per id, best source first. Fields:
   - source_type: one of book, article, encyclopedia, website, register, archive, thesis, map, other.
   - title and author as published; url: a page you opened and that carries the subject (for a book: the page where a free full text can be read or downloaded, e.g. archive.org, HathiTrust, Google Books full view, Shamela, Waqfeya, Ketabonline, OpenITI, a university repository, a ministry or heritage-register page); language of the source.
   - why_relevant: one short sentence on what the source says about THIS subject (its entry, section or pages), not a summary of the subject.
   - access: open (text readable now), download (PDF or text downloadable free), paywall, library-only, or unknown.
   - confidence: high, medium or low. checked: "opened" if you opened the URL in this task and saw the subject there, "from-memory" if not.
3. For every id also one row with source_type = STATUS and why_relevant = FOUND, PARTIAL or NOT_FOUND, with a short note; if two subjects share the name, say which one you mean and how you told them apart (place, dates).
4. Quote every CSV field that contains a comma, and give exactly {n_out} fields per row. End with the line: Rows answered: <ids answered> of {n}.

HONESTY RULES (these matter more than completeness)
- Never invent a title, author, URL, page or edition. A NOT_FOUND is a good answer; a made-up source is a failure. Every URL must be one you opened.
- Do not name an author or book that the page itself does not carry.
- Prefer: primary and classical sources in Arabic, Persian and Turkish; national and municipal heritage registers and gazetteers; Archnet and other architectural archives; TDV İslâm Ansiklopedisi; Encyclopaedia of Islam and Iranica; academic monographs and survey articles with a free full text; local-history works. Use Wikipedia only to find the sources it cites, and say so; never offer Wikipedia itself as the source.
- Sunni frame by default for religious material; label any other tradition's source as such. Never offer material from terrorist organisations or their media; if a subject cannot be described without them answer NOT_FOUND with the note "out of scope".

THE ROWS
```csv
{csv}
```
"""


def triage_rows(agent, cls):
    p = os.path.join(ROOT, agent, "triage", f"{cls}.tsv")
    with open(p, encoding="utf8") as fh:
        return [r for r in csv.DictReader(fh, delimiter="\t") if r["route"] == "research"]


def build(agent, cls, n):
    os.makedirs(os.path.join(G, "in"), exist_ok=True)
    sent_p = os.path.join(G, "sources-sent.tsv")
    sent = set()
    if os.path.exists(sent_p):
        sent = {l.split("\t")[1] for l in open(sent_p, encoding="utf8") if "\t" in l}
    rows = [r for r in triage_rows(agent, cls) if r["id"] not in sent]
    rows.sort(key=lambda r: -int(r["rank"] or 0))
    chunk = rows[:n]
    if not chunk:
        print("nothing to ask for", agent, cls)
        return
    stamp = datetime.date.today().strftime("%Y%m%d")
    k = len([f for f in os.listdir(os.path.join(G, "in")) if f.startswith(f"{stamp}-sources-{agent}-{cls}-") and f.endswith(".csv")]) + 1
    batch = f"{stamp}-sources-{agent}-{cls}-{k:03d}"
    buf = io.StringIO()
    w = csv.writer(buf)
    w.writerow(IN_COLS)
    for r in chunk:
        w.writerow([r["id"], r.get("label_ar", ""), r.get("label_en", ""), cls, r.get("wikidata", ""), (r.get("hint") or "")[:200]])
    text = buf.getvalue().strip()
    open(os.path.join(G, "in", batch + ".csv"), "w", encoding="utf8").write(text + "\n")
    open(os.path.join(G, "in", batch + ".prompt.md"), "w", encoding="utf8").write(
        PROMPT.format(batch=batch, n=len(chunk), cls=cls, out_header=",".join(OUT_COLS), n_out=len(OUT_COLS), csv=text))
    with open(sent_p, "a", encoding="utf8") as fh:
        for r in chunk:
            fh.write(f"{batch}\t{r['id']}\t{agent}\t{cls}\n")
    print(f"built {batch} ({len(chunk)} rows)")


def check(url):
    if not url.startswith("http"):
        return "none"
    for method in ("HEAD", "GET"):
        try:
            req = urllib.request.Request(url, method=method, headers={"User-Agent": "Mozilla/5.0 (islam.museum source check)"})
            with urllib.request.urlopen(req, timeout=8) as r:
                return str(r.status)
        except urllib.error.HTTPError as e:
            if method == "GET" or e.code not in (403, 405, 501):
                return str(e.code)
        except Exception:
            if method == "GET":
                return "dead"
    return "dead"


def ingest(batch):
    sent = {}
    for l in open(os.path.join(G, "sources-sent.tsv"), encoding="utf8"):
        b, rid, agent, cls = l.rstrip("\n").split("\t")
        if b == batch:
            sent[rid] = (agent, cls)
    text = open(os.path.join(G, "out", batch + ".csv"), encoding="utf8").read()
    if "```" in text:
        text = text.split("```")[1].split("\n", 1)[1] if text.count("```") >= 2 else text
    lines = [l for l in text.splitlines() if l.strip() and not l.startswith("Rows answered")]
    rows = list(csv.reader(lines))
    head, body = rows[0], rows[1:]
    n = len(head)
    out, status = {}, {}
    for r in body:
        if len(r) < n:
            r += [""] * (n - len(r))
        d = dict(zip(head, r[:n]))
        rid = d.get("id", "").strip()
        if rid not in sent:
            continue
        if d.get("source_type", "").strip().upper() == "STATUS":
            status[rid] = d.get("why_relevant", "")
            continue
        d["http"] = check(d.get("url", "").strip())
        out.setdefault(rid, []).append(d)
    per = {}
    for rid, leads in out.items():
        per.setdefault(sent[rid], []).extend(leads)
    cols = ["id", "source_type", "title", "author", "url", "http", "language", "why_relevant", "access", "confidence", "checked"]
    for (agent, cls), leads in per.items():
        d = os.path.join(ROOT, agent, "leads")
        os.makedirs(d, exist_ok=True)
        p = os.path.join(d, f"{cls}.tsv")
        new = not os.path.exists(p)
        with open(p, "a", encoding="utf8") as fh:
            if new:
                fh.write("\t".join(cols) + "\n")
            for x in leads:
                fh.write("\t".join(str(x.get(c, "")).replace("\t", " ").replace("\n", " ") for c in cols) + "\n")
    found = sum(1 for r in sent if r in out)
    live = sum(1 for ls in out.values() for x in ls if x["http"].startswith("2"))
    allr = sum(len(ls) for ls in out.values())
    print(f"{batch}: {len(sent)} ids, {found} with leads, {allr} leads, {live} URLs opened (2xx), "
          f"{sum(1 for s in status.values() if s.upper().startswith('NOT_FOUND'))} NOT_FOUND")


if __name__ == "__main__":
    a = sys.argv[1:]
    if a[:1] == ["build"]:
        o = dict(zip(a[1::2], a[2::2]))
        build(o["--agent"], o["--class"], int(o.get("--n", 25)))
    elif a[:1] == ["ingest"] and len(a) == 2:
        ingest(a[1])
    else:
        print(__doc__)
        sys.exit(2)

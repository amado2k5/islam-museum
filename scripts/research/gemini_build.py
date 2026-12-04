#!/usr/bin/env python3
"""Build Gemini research batches for lane prose-gaps (docs/agents/lanes/prose-gaps.md, dec-20261201-477).

Reads every agent's request list, <harvest>/prose-gaps/<agent>/gemini-requests/<class>.tsv (columns id, label_ar,
label_en, wikidata, known, need; extra columns are ignored), skips ids already sent (gemini/sent.tsv), and writes batches
of 25 into Claude's folder:

  gemini/in/<batch>.csv          the rows Gemini reads
  gemini/in/<batch>.prompt.md    the whole prompt, CSV included, ready to paste into Gemini

Only Claude runs this (it writes Claude's folder; it only reads the other agents' request lists).

  python3 scripts/research/gemini_build.py                 build every pending batch
  python3 scripts/research/gemini_build.py --max 4         at most four batches
  python3 scripts/research/gemini_build.py --engine codex  batches for the Codex lane (docs/agents/lanes/codex.md): written to
                                                            codex/in/ instead of gemini/in/; ids already sent to Gemini are skipped
                                                            unless --cross is given (a deliberate second opinion)
  --class person                                           only that class
"""
import argparse
import csv
import datetime
import io
import os
import sys

HARVEST = os.environ.get("HARVEST", "/Volumes/exmicroSD/islam-museum-harvest")
ROOT = os.path.join(HARVEST, "prose-gaps")
AGENTS = ("claude", "devin", "deepseek")
IN_COLS = ["id", "label_ar", "label_en", "wikidata", "known", "need"]
OUT_COLS = ["id", "section", "fact_en", "source_author", "source_title", "edition_or_year", "volume", "page_or_entry",
            "url", "accessed", "quote", "confidence", "checked"]
NEED = {
    "person": "full name and nasab, kunya, laqab; birth and death (AH and CE) and places; teachers; students; offices held; works; travels; what the sources say of him or her",
    "building": "patron or founder; date of construction (AH and CE); architect; plan, materials and decoration; inscriptions; later history and restorations; present use and condition",
    "place": "location and identification (which modern place, if any); founding or first mention; role in Islamic history; what the classical geographers say; notable people from it",
    "event": "date (AH and CE); place; the parties and their leaders; causes; course; outcome; what the chronicles report and how their accounts differ",
    "work": "author and dates; date of composition; subject and structure; manuscripts and editions; commentaries and reception",
    "concept": "definition in the classical sources; its place in law, creed or practice; the main positions (Sunni first, others labelled); key texts",
}

PROMPT = """THIS IS A NEW TASK: islam.museum research batch {batch}. It has {n} rows, ids listed in the CSV below. Answer only this batch.

ROLE
You are a careful research assistant for islam.museum, an open, free, all-digital museum of Islam. For each row, find what reliable sources say about the subject, from sources you actually open and read during this task. You cannot see our files: everything we know is in the CSV ("known" is what our card says now; "need" is what our page needs).

OUTPUT (follow exactly)
1. One CSV, in a single code block, with this header and nothing else before it:
   {out_header}
2. One row per fact, with EXACTLY 13 fields, in the header's order: never split one field into two (the publisher and the article title go together in source_title, as "Publisher: Title"). Many rows per id are expected: aim for 8 to 15 facts per id wherever the sources allow, covering every item of the "need" list a source supports; three or four facts per id is too few for a museum page.
   - fact_en: the fact in your own words, at most 60 words.
   - source_author, source_title, edition_or_year, volume, page_or_entry: the source you read. For a dictionary or encyclopedia give the entry headword in page_or_entry if you have no page.
   - url: the page you opened, if online. accessed: today's date.
   - quote: optional, at most 25 words, in the source's own language.
   - confidence: high, medium or low. checked: "opened" if you read it in this task, "from-memory" if not.
3. For every id, one more row with section = STATUS and fact_en = FOUND, PARTIAL, NOT_FOUND or IDENTITY_UNCLEAR, then a short note: if two people, places or books share the name, say which one you mean and how you told them apart (full name, dates, place).
4. Quote every CSV field that contains a comma. End with the line: Rows answered: <ids answered> of {n}.

WORK ONE ROW AT A TIME. Do not start several searches or helpers in parallel and do not split the rows among sub-tasks: research the first row completely, finish it, then take the next. Only one search or page request is open at any moment.

HONESTY RULES (these matter more than completeness)
- Never invent or reconstruct a page number, volume, date, URL, name or coordinate. An honest NOT_FOUND is a good answer; a confident guess is a failure.
- Every fact must be stated on the page you cite. Never name an author, book or scholar that the page itself does not name (do not write "Ibn Kathir" because a story is told by him elsewhere). Never add a detail the page does not carry. The quote is copied from that page. A checker will open every URL and delete facts the page does not support.
- Prefer TDV İslâm Ansiklopedisi, Encyclopaedia Iranica, EI2/EI3 and the classical sources. Use forums, Q&A sites and news only for what their page plainly states, and say which.
- Do not transfer one person's dates or deeds to a namesake.
- Wikipedia and Wikidata only as a cross-check: say so in source_title when you use them, and prefer the source they cite.
- Prefer: the classical Arabic sources (al-Tabari, Ibn al-Athir, Ibn Kathir, al-Dhahabi, Ibn Khallikan, Yaqut, al-Maqrizi, Ibn Hajar, al-Sakhawi, al-Zirikli's al-A'lam), the Encyclopaedia of Islam (EI2, EI3), TDV İslâm Ansiklopedisi, Encyclopaedia Iranica, Archnet, national heritage registers, academic monographs.
- Sunni frame by default; label any other tradition before stating its view. Describe, do not prescribe; no rulings in your own voice.
- Do not add honorific phrases after names. Never type Qur'an verses: give sura and aya numbers only.
- Dates: give Hijri and Gregorian, and say when a Hijri year spans two Gregorian years.
- Never cite, name or use material from terrorist organisations or their media; if a subject cannot be described without them, answer NOT_FOUND with the note "out of scope".

THE ROWS
```csv
{csv}
```
"""


CODEX_PREFACE = """WHERE YOU WORK AND WHERE THE ANSWER GOES (Codex lane)
You are the research engine "codex" of islam.museum, working in the private repository islam-museum-vast-bridge. Read codex/README.md in that repository first: it is your standing brief. This task is the file to-codex/work/{batch}.prompt.md (this text) with its rows in to-codex/work/{batch}.csv.
- Do the research below on the live web (open the pages you cite; use the internet access of your environment).
- Write your answer, exactly as the OUTPUT section says, to from-codex/results/{batch}.csv (plain CSV file, no code fence, header first, last line "Rows answered: ...").
- Write one short report to from-codex/msg/{batch}-report.md (front matter: from: codex, to: claude, id, subject, sent; then three to ten lines: what was found, what was not, anything the founder should decide).
- Update status/codex.md (one line per batch: date, batch, rows answered, rows not found).
- Commit on a branch named codex/{batch} and open a pull request to main titled "codex: {batch}". Touch no other file. Never merge your own pull request.

"""


def read_requests():
    rows = []
    for agent in AGENTS:
        d = os.path.join(ROOT, agent, "gemini-requests")
        if not os.path.isdir(d):
            continue
        for f in sorted(os.listdir(d)):
            if not f.endswith(".tsv"):
                continue
            cls = f[:-4]
            with open(os.path.join(d, f), encoding="utf8") as fh:
                for r in csv.DictReader(fh, delimiter="\t"):
                    if r.get("id"):
                        r["_agent"], r["_class"] = agent, cls
                        rows.append(r)
    return rows


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--max", type=int, default=0)
    ap.add_argument("--size", type=int, default=25)
    ap.add_argument("--engine", choices=("gemini", "codex"), default="gemini")
    ap.add_argument("--cross", action="store_true", help="codex only: also take ids already sent to Gemini (second opinion)")
    ap.add_argument("--class", dest="only_class", default="")
    a = ap.parse_args()
    gdir = os.path.join(ROOT, "claude", a.engine)
    os.makedirs(os.path.join(gdir, "in"), exist_ok=True)
    sent_path = os.path.join(gdir, "sent.tsv")
    sent = set()
    if os.path.exists(sent_path):
        sent = {l.split("\t")[1] for l in open(sent_path, encoding="utf8") if "\t" in l}
    if a.engine == "codex" and not a.cross:  # one engine per id by default: Codex takes what Gemini has not been sent
        gp = os.path.join(ROOT, "claude", "gemini", "sent.tsv")
        if os.path.exists(gp):
            sent |= {l.split("\t")[1] for l in open(gp, encoding="utf8") if "\t" in l}
    pending = [r for r in read_requests() if r["id"] not in sent and (not a.only_class or r["_class"] == a.only_class)]
    groups = {}
    for r in pending:
        groups.setdefault((r["_agent"], r["_class"]), []).append(r)
    stamp = datetime.date.today().strftime("%Y%m%d")
    n_built = 0
    with open(sent_path, "a", encoding="utf8") as sent_fh:
        for (agent, cls), rs in sorted(groups.items()):
            for i in range(0, len(rs), a.size):
                if a.max and n_built >= a.max:
                    break
                chunk = rs[i:i + a.size]
                existing = [f for f in os.listdir(os.path.join(gdir, "in")) if f.startswith(f"{stamp}-{agent}-{cls}-") and f.endswith(".csv")]
                batch = f"{stamp}-{agent}-{cls}-{len(existing) + 1:03d}"
                buf = io.StringIO()
                w = csv.writer(buf)
                w.writerow(IN_COLS)
                for r in chunk:
                    need = r.get("need") or NEED.get(cls, NEED["concept"])
                    w.writerow([r.get("id", ""), r.get("label_ar", ""), r.get("label_en", ""), r.get("wikidata", ""), r.get("known", ""), need])
                text = buf.getvalue().strip()
                open(os.path.join(gdir, "in", batch + ".csv"), "w", encoding="utf8").write(text + "\n")
                open(os.path.join(gdir, "in", batch + ".prompt.md"), "w", encoding="utf8").write(
                    (CODEX_PREFACE.format(batch=batch) if a.engine == "codex" else "")
                    + PROMPT.format(batch=batch, n=len(chunk), out_header=",".join(OUT_COLS), csv=text))
                for r in chunk:
                    sent_fh.write(f"{batch}\t{r['id']}\t{agent}\t{cls}\n")
                n_built += 1
                print(f"built {batch} ({len(chunk)} rows)")
    if not n_built:
        print(f"nothing to build ({len(pending)} pending rows)")
    return 0


if __name__ == "__main__":
    sys.exit(main())

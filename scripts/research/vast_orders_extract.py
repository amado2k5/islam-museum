#!/usr/bin/env python3
"""Extract job for the Vast.ai server (lane prose-gaps, 3 Dec 2026): one source passage about one museum record in,
candidate facts with verbatim quotes out; the Mac keeps only the facts whose quote is really in the passage.

Chain: passage on the harvest drive -> extract order (to-vast/work/) -> the server's JSON facts (from-vast/results/,
mirrored by `vast_sync.py sync` to prose-gaps/vast/results/) -> `ingest`: quote_check on every fact, claim gates,
dossier at prose-gaps/claude/dossiers/<class>/<slug>.yaml (refused under 3 facts) -> `vast_sync.py draft-orders` ->
Vast draft -> Sonnet assembler -> packet -> a different agent verifies.

Run from the repository root (reads data/ and content/ read-only; writes only on the harvest drive):

  python3 scripts/research/vast_orders_extract.py candidates [--limit N]
        list records whose page (the larger of content/ar and content/en) is empty or under 1.5 KB, that have no
        dossier yet and a source passage on the drive: islamenc cards matched with confidence high
        (sources/islamenc/match*.tsv) and entries of Wafayat al-A'yan and al-A'lam that locate_entries.py marked
        confirmed (prose-gaps/claude/triage/locate-person.tsv), after this script's own death-year check
  python3 scripts/research/vast_orders_extract.py build --records class/slug,... --identity-checked-by <agent> [--prefix 000-pilot] [--lang en] [--dry-run]
        write one extract order per record (file <prefix>-ext__<class>-<slug>__<n>.json, order id ext__<class>-<slug>__<n>)
        and save the exact passage sent as dossiers/_texts/ext/<order id>.txt, the text_file every quote is checked against
  python3 scripts/research/vast_orders_extract.py ingest [--prefix 000-pilot]
        read the mirrored results, check every fact, merge the passing ones into the dossiers, print the numbers
        (prose-gaps/vast/extract-ingest.tsv keeps one row per fact with its verdict)

Gates. Builder: the record exists; the book is in docs/library/harvest-register.yaml and not deleted; the passage is
at most PASSAGE_CAP words (longer passages are cut at the cap, never sent whole); a passage naming a blocked
organisation (scripts/check-extremism.ts patterns, through scripts/research/blocked_scan.ts) is skipped. Ingest: the
quote must pass quote_check.found() against the passage file (and so the book); quote at most 25 words; no honorific
formula in claim or quote, no Qur'an marker (U+FD3E/U+FD3F) and no Qur'an text (any 4-word run of an aya of the
frozen Tanzil records, or a whole 3-word quote) in the quote; no blocked organisation in claim or quote; every number
written in digits in the claim must appear in the quote (as digits or Arabic words is not checked: flagged for the
reader). Faith and standing words in a claim are flagged, not dropped, for the human-equivalent reader.
"""
import argparse
import csv
import datetime
import glob
import json
import os
import re
import subprocess
import sys

import yaml

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import quote_check  # noqa: E402

HARVEST = os.environ.get("HARVEST", "/Volumes/exmicroSD/islam-museum-harvest")
PG = os.path.join(HARVEST, "prose-gaps")
BR = os.path.join(PG, "vast-bridge", "bridge")
RES = os.path.join(PG, "vast", "results")
DOSS = os.path.join(PG, "claude", "dossiers")
TEXTS = os.path.join(DOSS, "_texts", "ext")
ENC = os.path.join(HARVEST, "sources", "islamenc")
LOCATE = os.path.join(PG, "claude", "triage", "locate-person.tsv")
LOG = os.path.join(PG, "vast", "extract-ingest.tsv")
PASSAGE_CAP = 1500
SMALL = 1500
MIN_FACTS = 3

BOOKS = {  # book key of locate-person.tsv -> text file, source record, harvest-register id
    "wafayat": ("extracted/wafayat/wafayat.txt", "source/wafayat-ayan", "wafayat-ayan"),
    "alam": ("extracted/alam-zirikli-openiti/1396KhayrDinZirikli.Aclam.Sham30K0012286-ara1", "source/al-aalam", "alam-zirikli"),
}
ENC_REGISTER = "web-islamenc"
# the validator's set (scripts/validate.ts HONORIFIC) plus a few blessing formulae; "تعالى" is not an honorific there
HONORIFIC = re.compile("ﷺ|صلى الله عليه|صلي الله عليه|عليه السلام|عليه الصلاة|عليهم السلام|رضي الله عن|رضى الله عن|رحمه الله|رحمها الله|"
                       r"peace be upon|\bpbuh\b|\(saw\)|may god be pleased|may allah be pleased|may allah have mercy", re.I)
FAITH_STANDING = re.compile(r"\b(muslim|convert|embraced islam|sunni|shi'?i|shia|kharij|heretic|unbeliever|infidel|trustworthy|reliable|weak|"
                            r"companion|saint|pious|righteous|ascetic|great scholar|imam)\w*|أسلم|مسلم|سني|شيعي|رافض|خارج|زنديق|كافر|ثقة|ضعيف|صحابي|"
                            r"ولي|صالح|زاهد|إمام|امام", re.I)
ARABIC_DIGITS = str.maketrans("٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹", "01234567890123456789")


# ------------------------------------------------------------------ helpers
def page_size(cls, slug):
    return max([os.path.getsize(p) for p in (f"content/ar/{cls}/{slug}.md", f"content/en/{cls}/{slug}.md") if os.path.exists(p)] or [0])


def has_dossier(slug):
    return any(os.path.exists(os.path.join(DOSS, d, slug + ".yaml")) for d in os.listdir(DOSS) if not d.startswith("_"))


def record(rid):
    cls, slug = rid.split("/", 1)
    p = f"data/{cls}/{slug}.yaml"
    return yaml.safe_load(open(p, encoding="utf8")) if os.path.exists(p) else None


def wikidata_of(d):
    for k in ("ids", "identifiers", "external_ids"):
        v = d.get(k)
        if isinstance(v, dict) and v.get("wikidata"):
            return str(v["wikidata"])
    return str(d.get("wikidata") or "")


def register_states():
    """id -> completion/state text of docs/library/harvest-register.yaml (read before any harvest work)."""
    out = {}
    cur = None
    for line in open("docs/library/harvest-register.yaml", encoding="utf8"):
        m = re.match(r"^  - id: (\S+)", line)
        if m:
            cur = m.group(1)
            out[cur] = ""
        elif cur and re.match(r"^    (completion|state): ", line):
            out[cur] += line.strip() + " "
    return out


def died_ah(d):
    """The record's death year in AH (from died.hijri, or died.edtf converted), or None."""
    died = d.get("died") or {}
    if isinstance(died, dict):
        h = re.match(r"-?0*(\d+)", str(died.get("hijri") or ""))
        if h:
            return int(h.group(1))
        e = re.match(r"(-?\d{3,4})", str(died.get("edtf") or ""))
        if e:
            return int(round((int(e.group(1)) - 621.5643) / 0.970229))
    return None


def cap(text):
    words = text.split()
    return " ".join(words[:PASSAGE_CAP]) if len(words) > PASSAGE_CAP else text


def clean_book_lines(lines):
    out = []
    for l in lines:
        if l.startswith("###"):
            continue
        l = re.sub(r"PageV\d+P\d+", " ", l)
        l = re.sub(r"\bms\d+\b", " ", l)
        out.append(l.lstrip("#~ ").rstrip())
    txt = "\n".join(out)
    txt = re.sub(r"__________.*", "", txt, flags=re.S) if "__________" in txt[:200] else re.sub(r"__________[^\n]*(\n(?!#)[^\n]*)*", "", txt)
    return re.sub(r"[ \t]+", " ", re.sub(r"\n{2,}", "\n", txt)).strip()


_book_lines = {}


def book_entry(book, line_no):
    """The entry starting at 1-based line_no: Wafayat up to the next $BIO_MAN$ header; al-A'lam up to the next header
    that opens a different entry (a new short name, or a dated first line)."""
    path = os.path.join(HARVEST, BOOKS[book][0])
    if path not in _book_lines:
        _book_lines[path] = open(path, encoding="utf8").read().split("\n")
    lines = _book_lines[path]
    n = line_no - 1
    if book == "wafayat":
        end = next((i for i in range(n + 1, len(lines)) if lines[i].startswith("### $BIO_MAN$")), len(lines))
        return lines[n], clean_book_lines(lines[n:end])
    # al-A'lam (OpenITI): an entry runs over several `### ||| AUT` chunks (a page break opens a `NOTMATCH` chunk), and
    # footnotes sit inline from `__________` to the next page marker. Join a window, drop footnotes and headers, and
    # cut where the next entry's date line `(... ه = ... م)` begins.
    win = "\n".join(lines[n + 1:n + 400])
    win = re.sub(r"__________.*?(?=PageV\d+P\d+)", " ", win, flags=re.S)
    win = re.sub(r"^###[^\n]*$|^# NOTMATCH\s*$|NOTMATCH", " ", win, flags=re.M)
    win = re.sub(r"PageV\d+P\d+|\bms\d+\b", " ", win)
    win = re.sub(r"^[#~ ]+", "", win, flags=re.M).replace("\n", " ")
    win = re.sub(r"\s+", " ", win).strip()
    dates = [m.start() for m in re.finditer(r"\((?:نحو )?[\d٠-٩]+[^()]{0,40}ه\s*=\s*[^()]{0,40}م\)", win)]
    end = dates[1] if len(dates) > 1 else len(win)
    first = re.search(r"\)", win[dates[0]:]) if dates else None
    xref = win.find(" = ", dates[0] + first.end()) if first else -1  # al-Zirikli's cross-reference lists ("X = Y 1370")
    if 0 < xref < end:
        end = win.rfind(".", 0, xref) + 1 or xref
    body = win[:end].strip()
    # the next entry's printed short name sits just before its date line: drop a trailing fragment of up to 4 words
    # only when the cut came from a date line (an entry ends with a full stop, the next name follows it)
    if len(dates) > 1:
        stop = max(body.rfind("."), body.rfind("(2)"), body.rfind("(1)"))
        if stop > len(body) - 60:
            body = body[:stop + 1]
    return lines[n], body


def page_loc(page):
    m = re.match(r"V0*(\d+)P0*(\d+)", page or "")
    return f"vol. {m.group(1)} p. {m.group(2)}" if m else (page or "")


def enc_cards():
    cards = {}
    for f in glob.glob(os.path.join(ENC, "parsed", "*.jsonl")):
        if "101-full" in f:
            continue
        for l in open(f, encoding="utf8"):
            r = json.loads(l)
            cards[r["cite"]] = r
    return cards


def enc_passage(card):
    parts = [card.get("title", "")]
    for s in card.get("sections") or []:
        t = s.get("text") if isinstance(s, dict) else str(s)
        if isinstance(s, dict) and s.get("items"):
            t = (t or "") + " " + " ".join(map(str, s["items"]))
        if t:
            parts.append((s.get("label", "") + ": " if isinstance(s, dict) and s.get("label") else "") + str(t))
    return "\n".join(p for p in parts if p).strip()


def blocked(texts):
    """{key: text} -> {key: [hits]} with the validator's own patterns."""
    r = subprocess.run(["npx", "tsx", "scripts/research/blocked_scan.ts"], input=json.dumps(texts, ensure_ascii=False),
                       capture_output=True, text=True)
    if r.returncode != 0:
        sys.exit("blocked_scan failed: " + r.stderr[:300])
    return json.loads(r.stdout or "{}")


# ------------------------------------------------------------------ candidates
def candidates():
    out = []
    reg = register_states()
    for f in sorted(glob.glob(os.path.join(ENC, "match*.tsv"))):
        for r in csv.DictReader(open(f, encoding="utf8"), delimiter="\t"):
            mid = r.get("museum_id") or ""
            if r.get("confidence") != "high" or "/" not in mid:
                continue
            cls, slug = mid.split("/", 1)
            if not os.path.exists(f"data/{cls}/{slug}.yaml") or has_dossier(slug):
                continue
            sz = page_size(cls, slug)
            if sz < SMALL:
                out.append({"record": mid, "kind": "islamenc", "card": r["card"], "page_bytes": sz, "register": reg.get(ENC_REGISTER, "")})
    if os.path.exists(LOCATE):
        for r in csv.DictReader(open(LOCATE, encoding="utf8"), delimiter="\t"):
            if r["confidence"] != "confirmed" or r["book"] not in BOOKS:
                continue
            cls, slug = r["id"].split("/", 1)
            d = record(r["id"])
            if not d or has_dossier(slug):
                continue
            sz = page_size(cls, slug)
            if sz >= SMALL:
                continue
            ah, eah = died_ah(d), r.get("death_ah_in_entry")
            if not (ah and eah and eah.isdigit() and abs(ah - int(eah)) <= 1):
                continue  # this script's own identity floor: both death years known and within one year
            out.append({"record": r["id"], "kind": r["book"], "line": int(r["entry_line"]), "page": r["page"], "page_bytes": sz,
                        "register": reg.get(BOOKS[r["book"]][2], "")})
    ident_ok = os.path.join(PG, "claude", "triage", "ident-confirmed.tsv")  # pairs the server's identity step answered 'yes' with a verified quote
    if os.path.exists(ident_ok):
        for r in csv.DictReader(open(ident_ok, encoding="utf8"), delimiter="\t"):
            if r["book"] not in BOOKS or not r.get("entry_line", "").isdigit():
                continue
            cls, slug = r["id"].split("/", 1)
            if not record(r["id"]) or has_dossier(slug) or page_size(cls, slug) >= SMALL:
                continue
            out.append({"record": r["id"], "kind": r["book"], "line": int(r["entry_line"]), "page": r["page"], "page_bytes": page_size(cls, slug),
                        "register": reg.get(BOOKS[r["book"]][2], "")})
    seen, uniq = set(), []
    for c in out:
        if c["record"] not in seen:
            seen.add(c["record"])
            uniq.append(c)
    return uniq


# ------------------------------------------------------------------ build
def build(records, prefix, lang, dry, checker):
    cands = {c["record"]: c for c in candidates()}
    cards = enc_cards()
    reg = register_states()
    os.makedirs(TEXTS, exist_ok=True)
    wd = os.path.join(BR, "to-vast", "work")
    orders, texts = [], {}
    for rid in records:
        c = cands.get(rid)
        if not c:
            print(f"SKIP {rid}: not a candidate (page >= 1.5 KB, a dossier exists, no passage, or the identity floor failed)")
            continue
        d = record(rid)
        state = c["register"]
        if not state or "deleted" in state:
            print(f"SKIP {rid}: harvest register has no live entry for its source ({state or 'none'})")
            continue
        if c["kind"] == "islamenc":
            card = cards.get(c["card"])
            if not card:
                print(f"SKIP {rid}: card {c['card']} not parsed on the drive")
                continue
            passage, source, page, origin = enc_passage(card), "source/islamenc", c["card"], f"sources/islamenc/parsed card {c['card']}"
        else:
            head, passage = book_entry(c["kind"], c["line"])
            source, page = BOOKS[c["kind"]][1], page_loc(c["page"])
            origin = f"{BOOKS[c['kind']][0]} line {c['line']} ({head.strip()[:60]})"
        passage = cap(passage)
        cls, slug = rid.split("/", 1)
        n = 1
        while glob.glob(os.path.join(wd, f"*ext__{cls}-{slug}__{n}.json")):
            n += 1
        oid = f"ext__{cls}-{slug}__{n}"
        lab = d.get("label") or {}
        orders.append((oid, {"id": oid, "job": "extract", "record": rid, "label_ar": lab.get("ar", ""), "label_en": lab.get("en", ""),
                             "wikidata": wikidata_of(d), "lang": lang, "passage": passage, "source": source, "page": page},
                       {"origin": origin, "register": state.strip(), "identity_checked_by": checker}))
        texts[oid] = passage
    hits = blocked(texts) if texts else {}
    k = 0
    for oid, order, meta in orders:
        if oid in hits:
            print(f"SKIP {order['record']}: passage names a blocked organisation ({'; '.join(hits[oid])[:80]}): not sent")
            continue
        words = len(order["passage"].split())
        print(f"{'DRY ' if dry else ''}ORDER {prefix}-{oid}: {order['record']} {order['source']} {order['page']} {words} words; {meta['origin']}")
        if dry:
            continue
        open(os.path.join(TEXTS, oid + ".txt"), "w", encoding="utf8").write(order["passage"] + "\n")
        json.dump({**order, "meta": {**meta, "text_file": os.path.relpath(os.path.join(TEXTS, oid + ".txt"), HARVEST)}},
                  open(os.path.join(wd, f"{prefix}-{oid}.json"), "w", encoding="utf8"), ensure_ascii=False, indent=1)
        k += 1
    print(f"{k} extract orders written to {wd}")


# ------------------------------------------------------------------ ingest
_quran = {}


def _qtok(text):
    return [w[1:] if w[:1] in "وف" and len(w) > 3 else w for w in quote_check.norm(text).split()]


def quran_ngrams():
    """3- and 4-word runs of every aya, from the frozen Tanzil records (data/passage/quran-<s>-<a>.yaml, text_search)."""
    if not _quran:
        for f in glob.glob("data/passage/quran-*-*.yaml"):
            m = re.search(r'^text_search: "(.*)"$', open(f, encoding="utf8").read(), re.M)
            if m:
                t = _qtok(m.group(1))
                for n in (3, 4):
                    _quran.setdefault(n, set()).update(tuple(t[i:i + n]) for i in range(len(t) - n + 1))
    return _quran


def quran_text(quote):
    """True when the quote reproduces Qur'an text: the whole quote (3 words) or any 4-word run of it occurs in an aya.
    The pilot found two verses quoted without the U+FD3E/U+FD3F markers, so the marker test alone is not enough."""
    t = _qtok(quote)
    q = quran_ngrams()
    if len(t) == 3:
        return tuple(t) in q.get(3, set())
    return any(tuple(t[i:i + 4]) in q.get(4, set()) for i in range(len(t) - 3))


def digits(s):
    return set(re.findall(r"\d+", (s or "").translate(ARABIC_DIGITS)))


def gate(f, text_file, hits):
    claim, quote = str(f.get("claim") or "").strip(), str(f.get("quote") or "").strip()
    t = quote_check.text_of(text_file)
    if not claim or not quote:
        return "empty claim or quote"
    if len(quote.split()) > 25:
        return "quote over 25 words"
    if t is None or not quote_check.found(quote, t):
        return "quote not in passage"
    if HONORIFIC.search(claim):
        return "honorific in claim"
    if re.search("[﴾﴿]", claim + quote):
        return "Qur'an marker"
    if quran_text(quote):
        return "Qur'an text in quote"
    if HONORIFIC.search(quote):
        return "honorific in quote"
    if hits:
        return "blocked organisation: " + "; ".join(hits)[:60]
    extra = digits(claim) - digits(quote)
    if extra:
        return "number in claim not in quote: " + ",".join(sorted(extra))
    return ""


def ingest(prefix):
    wd = os.path.join(BR, "to-vast", "work")
    files = sorted(glob.glob(os.path.join(wd, f"{prefix}-ext__*.json")) + glob.glob(os.path.join(BR, "to-vast2", "work", f"{prefix}-ext__*.json")))  # the balancer moves orders to the second server
    rows, summary = [], []
    allfacts = {}
    for of in files:
        order = json.load(open(of, encoding="utf8"))
        rf = os.path.join(RES, os.path.basename(of))
        if not os.path.exists(rf):
            rf = os.path.join(BR, "from-vast", "results", os.path.basename(of))
        if not os.path.exists(rf):
            rf = os.path.join(BR, "from-vast2", "results", os.path.basename(of))
        if not os.path.exists(rf):
            summary.append((order["record"], "waiting", 0, 0, 0))
            continue
        res = json.load(open(rf, encoding="utf8"))
        allfacts[order["id"]] = (order, res)
    scan = {}
    for oid, (order, res) in allfacts.items():
        for i, f in enumerate(res.get("facts") or []):
            scan[f"{oid}#{i}"] = f"{f.get('claim', '')}\n{f.get('quote', '')}"
    hits = blocked(scan) if scan else {}
    for oid, (order, res) in allfacts.items():
        tf = order["meta"]["text_file"]
        cls, slug = order["record"].split("/", 1)
        kept = []
        for i, f in enumerate(res.get("facts") or []):
            why = gate(f, tf, hits.get(f"{oid}#{i}"))
            flag = "faith/standing word" if FAITH_STANDING.search(str(f.get("claim"))) else ""
            rows.append([oid, i, "KEEP" if not why else "DROP", why, flag, str(f.get("claim", "")).replace("\t", " "), str(f.get("quote", "")).replace("\t", " ")])
            if not why:
                kept.append({"fact": str(f["claim"]).strip(), "source": order["source"], "loc": order["page"], "text_file": tf,
                             "quote": str(f["quote"]).strip(), "origin": f"vast-extract {oid} ({res.get('model', '')}, prompt {res.get('prompt', '')})",
                             **({"flag": flag} if flag else {})})
        n_all = len(res.get("facts") or [])
        path = os.path.join(DOSS, cls, slug + ".yaml")
        if len(kept) < MIN_FACTS:
            summary.append((order["record"], f"refused: {len(kept)} facts pass (< {MIN_FACTS})", n_all, len(kept), res.get("seconds", 0)))
            continue
        os.makedirs(os.path.dirname(path), exist_ok=True)
        dossier = yaml.safe_load(open(path, encoding="utf8")) if os.path.exists(path) else None
        if dossier:
            have = {quote_check.norm(x.get("quote", "")) for x in dossier.get("facts") or []}
            new = [x for x in kept if quote_check.norm(x["quote"]) not in have]
            dossier["facts"] = (dossier.get("facts") or []) + new
        else:
            dossier = {"id": order["record"], "label": {"ar": order.get("label_ar", ""), "en": order.get("label_en", "")},
                       "built": {"by": "vast_orders_extract.py ingest", "date": datetime.date.today().isoformat(),
                                 "note": "facts extracted by the Vast server; every quote re-checked against the passage by quote_check"},
                       "facts": kept}
        yaml.safe_dump(dossier, open(path, "w", encoding="utf8"), allow_unicode=True, sort_keys=False, width=1000)
        summary.append((order["record"], f"dossier {os.path.relpath(path, PG)}", n_all, len(kept), res.get("seconds", 0)))
    new_log = not os.path.exists(LOG)
    with open(LOG, "a", encoding="utf8") as lg:
        if new_log:
            lg.write("order\tfact\tverdict\treason\tflag\tclaim\tquote\n")
        for r in rows:
            lg.write("\t".join(map(str, r)) + "\n")
    tot = sum(s[2] for s in summary)
    keep = sum(s[3] for s in summary)
    secs = [s[4] for s in summary if s[4]]
    for s in summary:
        print(f"{s[0]}: {s[1]}; {s[3]}/{s[2]} facts kept; {s[4]} s")
    reasons = {}
    for r in rows:
        if r[2] == "DROP":
            k = r[3].split(":")[0]
            reasons[k] = reasons.get(k, 0) + 1
    print(f"{len(summary)} orders; facts {tot}, kept {keep} ({100 * keep / max(1, tot):.0f}%); drops {reasons}; "
          f"mean {sum(secs) / max(1, len(secs)):.1f} s per order")


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    c = sub.add_parser("candidates")
    c.add_argument("--limit", type=int, default=0)
    b = sub.add_parser("build")
    b.add_argument("--records", required=True)
    b.add_argument("--prefix", default="000-pilot")
    b.add_argument("--lang", default="en", choices=("ar", "en"))
    b.add_argument("--dry-run", action="store_true")
    b.add_argument("--identity-checked-by", required=True, help="the agent that read each passage against its record")
    g = sub.add_parser("ingest")
    g.add_argument("--prefix", default="000-pilot")
    a = ap.parse_args()
    if not os.path.isdir("data") or not os.path.isdir("content"):
        sys.exit("run from the repository root")
    if a.cmd == "candidates":
        cs = candidates()
        for x in cs[: a.limit or None]:
            print("\t".join(str(x.get(k, "")) for k in ("record", "kind", "card", "line", "page", "page_bytes")))
        print(f"{len(cs)} candidates", file=sys.stderr)
    elif a.cmd == "build":
        build([r.strip() for r in a.records.split(",") if r.strip()], a.prefix, a.lang, a.dry_run, a.identity_checked_by)
    else:
        ingest(a.prefix)

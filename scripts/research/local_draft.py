#!/usr/bin/env python3
"""Local-model drafting agent `localmodel` for lane prose-gaps (founder's request, 2 Dec 2026).

A DRAFT tool, not a writer of record: a local Ollama model reads ONE dictionary entry, a script verifies every quote, a
second call restates the verified facts as Arabic and English prose, a third (different) model judges every sentence
against the facts, and a script assembles a packet. A separate verifier (Claude Sonnet) checks every packet before it
lands; this tool never marks a packet verified. Python 3, standard library + PyYAML, Ollama over HTTP.

Stages per record (resume-safe, one record at a time, one model call at a time, each call time-boxed to 5 minutes):
  1 locate    entry text cut from the OpenITI file named in prose-gaps/claude/triage/person-located.tsv
  2 gate      the entry's death year must agree with the record's (+-1; AH x 0.970229 + 621.5643), else skip
  3 extract   model call 1 (temperature 0): JSON list of facts, each with a verbatim quote of 8-25 words
  4 verify    script only: the quote is in the entry (token match), numbers and names of a fact are in its quote,
              hedges are kept; failures are dropped; fewer than 3 survivors = skip ("thin")
  5 dossier   written in the lane format and checked with scripts/research/quote_check.py
  6 draft     model call 2 (temperature 0.2): Arabic sentences, each pointing at fact ids; the script writes every
              {cite:} token from the dossier. Model call 3: English from the Arabic, sentence for sentence.
  7 selfcheck script: numbers, names, honorifics, vocabulary; a failing sentence is deleted, never rewritten
  8 judge     model call 4 (a DIFFERENT model): SUPPORTED / UNSUPPORTED per sentence; unsupported ones are deleted
  9 packet    manifest + files/ under prose-gaps/localmodel/packets/drafting/

  python3 scripts/research/local_draft.py run --n 10 --packet localmodel-person-1     one packet from the bottom of the queue
  python3 scripts/research/local_draft.py daemon [--n 15]                              packets forever, mail between records
  python3 scripts/research/local_draft.py one person/<slug>                            one record through stages 1-8
  python3 scripts/research/local_draft.py mail | report | hello | select --n 10

Mailbox commands (subject or first body line): PAUSE, RESUME, STOP, STATUS, SKIP <id>, PRIORITY <class/slug> [...].
Anything else is saved to logs/inbox-notes.md, acknowledged, and forwarded to Claude.
"""
import argparse
import bisect
import datetime
import difflib
import glob
import importlib.util
import json
import os
import re
import shutil
import subprocess
import sys
import time
import unicodedata
import urllib.request

import yaml

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import locate_entries as LE  # noqa: E402
import quote_check as QC  # noqa: E402

REPO = os.path.abspath(os.path.join(HERE, "..", ".."))
HARVEST = os.environ.get("HARVEST", "/Volumes/exmicroSD/islam-museum-harvest")
PG = os.path.join(HARVEST, "prose-gaps")
LM = os.path.join(PG, "localmodel")
OLLAMA = os.environ.get("OLLAMA_URL", "http://localhost:11434")
EXTRACT_MODEL = os.environ.get("LM_EXTRACT_MODEL", "qwen3.5:27b")
DRAFT_MODEL = os.environ.get("LM_DRAFT_MODEL", "qwen3.5:27b")
JUDGE_MODEL = os.environ.get("LM_JUDGE_MODEL", "qwen2.5:32b")
CALL_LIMIT = 300  # seconds per model call
AGENT = "localmodel"

BOOKS = {
    "wafayat": dict(file="extracted/wafayat/wafayat.txt", source="source/wafayat-ayan", cite="wafayat-ayan",
                    name_ar="ابن خلكان، وفيات الأعيان", name_en="Ibn Khallikan, Wafayat al-A'yan"),
    "alam": dict(file="extracted/alam-zirikli-openiti/1396KhayrDinZirikli.Aclam.Sham30K0012286-ara1", source="source/al-aalam",
                 cite="al-aalam", name_ar="الزركلي، الأعلام", name_en="al-Zirikli, al-A'lam"),
    "shadharat": dict(file="extracted/shadharat/shadharat.txt", source="source/shadharat-dhahab", cite="shadharat-dhahab",
                      name_ar="ابن العماد، شذرات الذهب", name_en="Ibn al-Imad, Shadharat al-Dhahab"),
}
SECTIONS = ["identity", "teachers", "students", "offices", "works", "travels", "death", "other"]
HEAD_AR = {"identity": "موجز", "teachers": "شيوخه", "students": "تلاميذه", "offices": "مناصبه", "works": "مصنفاته",
           "travels": "رحلاته", "death": "وفاته", "other": "أخبار أخرى"}
HEAD_EN = {"identity": "Overview", "teachers": "Teachers", "students": "Students", "offices": "Offices", "works": "Works",
           "travels": "Travels", "death": "Death", "other": "Further reports"}
HONORIFIC = re.compile(r"(peace be upon him|\bpbuh\b|\(saw\)|ﷺ|صلى الله عليه|صلى اللّٰه عليه|عليه السلام|عليها السلام|عليهم السلام|رضي الله ع|رضي اللّٰه ع|رحمه الله|رحمهم الله|رحمها الله|قدس الله|رحمه اللّٰه)", re.I)
HEDGE_AR = re.compile(r"(قيل|يقال|زعم|والله أعلم|والله اعلم|وقيل|ويقال|وزعم|على الأصح|فيما قيل|قال بعضهم|وقال بعضهم)")
HEDGE_EN = re.compile(r"\b(said|says|reported|reportedly|some|another|alternatively|according|claimed|claims|possibly|perhaps|also given|disputed|uncertain|differ|variant|rumou?r)", re.I)
BLOCKED = re.compile(r"(داعش|طالبان|بوكو حرام|\bDaesh\b|\bISIS\b|Al-Qaeda|\bTaliban\b|\bHamas\b|\bHezbollah\b)", re.I)

# ------------------------------------------------------------------ small utilities


def now():
    return datetime.datetime.now()


def stamp():
    return now().strftime("%Y-%m-%d %H:%M:%S")


def log(msg):
    os.makedirs(os.path.join(LM, "logs"), exist_ok=True)
    line = f"[{stamp()}] {msg}"
    print(line, flush=True)
    with open(os.path.join(LM, "logs", "run.log"), "a", encoding="utf8") as f:
        f.write(line + "\n")


def ensure_dirs():
    for d in ("triage", "dossiers/person", "packets/drafting", "packets/translate", "packets/verified", "packets/landed",
              "packets/rejected", "cross-check", "logs", "work"):
        os.makedirs(os.path.join(LM, d), exist_ok=True)


def slug_of(rid):
    return rid.split("/", 1)[1]


def read_json(path, default):
    try:
        return json.load(open(path, encoding="utf8"))
    except (OSError, ValueError):
        return default


def write_json(path, obj):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    tmp = path + ".tmp"
    json.dump(obj, open(tmp, "w", encoding="utf8"), ensure_ascii=False, indent=1)
    os.replace(tmp, path)


# ------------------------------------------------------------------ ledger, claims, state


def LEDGER():
    return os.path.join(LM, "logs", "ledger.tsv")


def CLAIMS():
    return os.path.join(LM, "claims.txt")


def STATE():
    return os.path.join(LM, "state.json")


def ledger_add(rid, state, reason=""):
    os.makedirs(os.path.dirname(LEDGER()), exist_ok=True)
    with open(LEDGER(), "a", encoding="utf8") as f:
        f.write(f"{rid}\t{state}\t{reason.replace(chr(9), ' ').replace(chr(10), ' ')}\t{stamp()}\n")


def ledger_latest():
    out = {}
    if os.path.exists(LEDGER()):
        for line in open(LEDGER(), encoding="utf8"):
            p = line.rstrip("\n").split("\t")
            if len(p) >= 2:
                out[p[0]] = (p[1], p[2] if len(p) > 2 else "", p[3] if len(p) > 3 else "")
    return out


def claims_list():
    if not os.path.exists(CLAIMS()):
        return []
    return [l.strip() for l in open(CLAIMS(), encoding="utf8") if l.strip()]


def claim_add(rid):
    if rid not in claims_list():
        with open(CLAIMS(), "a", encoding="utf8") as f:
            f.write(rid + "\n")


def claim_release(rid):
    keep = [c for c in claims_list() if c != rid]
    open(CLAIMS(), "w", encoding="utf8").write("".join(c + "\n" for c in keep))


def load_state():
    st = read_json(STATE(), {})
    for k, v in (("paused", False), ("stop", False), ("skip", []), ("priority", []), ("current", ""), ("last_packet", ""),
                 ("blocked", ""), ("packet_counter", 0)):
        st.setdefault(k, v)
    return st


def save_state(st):
    write_json(STATE(), st)


# ------------------------------------------------------------------ mailbox


def comms_module():
    spec = importlib.util.spec_from_file_location("comms_shared", os.path.join(PG, "comms", "comms.py"))
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


def send_mail(to, subject, body, priority="normal", needs_reply=False, reply_to=None):
    c = comms_module()
    ns = argparse.Namespace(me=AGENT, to=to, subject=subject, priority=priority, reply_to=reply_to,
                            needs_reply=needs_reply, body=body, body_file=None)
    try:
        c.send(ns)
    except SystemExit as e:  # mail must never kill the pipeline
        log(f"mail send failed: {e}")


def write_status(now_txt, next_txt, blocked="none"):
    st = load_state()
    c = comms_module()
    nxt_check = (now() + datetime.timedelta(minutes=2)).strftime("%H:%M")
    text = (f"- now: {now_txt}\n- next: {next_txt}\n- last packet: {st.get('last_packet') or 'none yet'}\n"
            f"- blocked: {blocked}\n- next mailbox check: about {nxt_check} (after every record, every 2 minutes while idle)\n"
            f"- commands I understand: PAUSE, RESUME, STOP, STATUS, SKIP <id>, PRIORITY <class/slug> ...\n"
            f"- holds (claims.txt): {len(claims_list())} ids")
    c.status(argparse.Namespace(me=AGENT, text=text))


def status_summary():
    st = load_state()
    counts = {}
    for rid, (s, _, _) in ledger_latest().items():
        counts[s] = counts.get(s, 0) + 1
    return (f"paused={st['paused']} stop={st['stop']} current={st['current'] or '-'} claims={len(claims_list())} "
            f"last_packet={st.get('last_packet') or '-'}\nledger states: " + ", ".join(f"{k}={v}" for k, v in sorted(counts.items())))


CMD_RE = re.compile(r"(?i)^\s*(PAUSE|RESUME|STOP|STATUS|SKIP|PRIORITY)\b(.*)$")


def handle_mail():
    """Read the mailbox; execute commands; acknowledge and reply. Returns the number of messages handled."""
    ensure_dirs()
    c = comms_module()
    handled = 0
    for p in c.unread(AGENT):
        d, body = c.front(open(p, encoding="utf8").read())
        sender, subj, mid = d.get("from", "?"), d.get("subject", ""), d.get("id", "")
        is_broadcast = os.path.dirname(p).endswith("broadcast")
        first = next((l.strip() for l in body.splitlines() if l.strip()), "")
        m = CMD_RE.match(subj) or CMD_RE.match(first)
        reply = None
        if m and not is_broadcast:
            cmd, rest = m.group(1).upper(), m.group(2).strip()
            st = load_state()
            if cmd == "PAUSE":
                st["paused"] = True
                reply = "PAUSE executed: no new record starts; the current one finishes. RESUME restarts."
            elif cmd == "RESUME":
                st["paused"] = False
                reply = "RESUME executed."
            elif cmd == "STOP":
                st["stop"] = True
                reply = "STOP executed: the daemon exits after the current record."
            elif cmd == "STATUS":
                reply = "STATUS\n\n" + status_summary()
            elif cmd == "SKIP":
                ids = re.findall(r"[a-z]+/[a-z0-9][a-z0-9-]*", rest)
                for rid in ids:
                    if rid not in st["skip"]:
                        st["skip"].append(rid)
                    ledger_add(rid, "skipped", f"requested by {sender}")
                    claim_release(rid)
                reply = f"SKIP executed for: {', '.join(ids) or 'nothing (no id found)'}; claims released."
            elif cmd == "PRIORITY":
                ok = [rid for rid in re.findall(r"[a-z]+/[a-z0-9][a-z0-9-]*", rest)
                      if rid.startswith("person/") and os.path.exists(os.path.join(REPO, "data", rid + ".yaml"))]
                for rid in ok:
                    if rid not in st["priority"]:
                        st["priority"].append(rid)
                reply = f"PRIORITY queued (persons only, taken next, claimed when started): {', '.join(ok) or 'none valid'}"
            save_state(st)
            log(f"mail command {cmd} from {sender}: {reply.splitlines()[0]}")
        else:
            with open(os.path.join(LM, "logs", "inbox-notes.md"), "a", encoding="utf8") as f:
                f.write(f"## {stamp()} from {sender}: {subj}\n\n{body.strip()}\n\n")
            if not is_broadcast:
                reply = ("received; the local model cannot interpret free text; forwarded to Claude" if sender != "claude"
                         else "received; the local model cannot interpret free text; saved in logs/inbox-notes.md")
                if sender != "claude":
                    send_mail("claude", f"[forwarded from {sender}] {subj}",
                              f"The local model received this from **{sender}** and cannot interpret free text. Original:\n\n---\n{body.strip()}\n---\n",
                              needs_reply=True, reply_to=mid)
            log(f"mail note from {sender}: {subj}")
        c.ack(argparse.Namespace(me=AGENT, file=p))
        if reply and sender in ("claude", "devin", "deepseek"):
            send_mail(sender, f"Re: {subj}", reply, reply_to=mid)
        handled += 1
    return handled


# ------------------------------------------------------------------ Ollama


def chat(model, system, user, temperature=0.0, schema=None, num_predict=3000):
    """One streaming chat call, time-boxed to CALL_LIMIT seconds. Returns (text, seconds)."""
    body = {"model": model, "stream": True, "think": False, "keep_alive": "30m",
            "options": {"temperature": temperature, "num_predict": num_predict, "num_ctx": 16384},
            "messages": [{"role": "system", "content": system}, {"role": "user", "content": user}]}
    if schema:
        body["format"] = schema
    req = urllib.request.Request(OLLAMA + "/api/chat", data=json.dumps(body).encode(), headers={"Content-Type": "application/json"})
    t0 = time.time()
    out = []
    with urllib.request.urlopen(req, timeout=120) as r:
        for line in r:
            if time.time() - t0 > CALL_LIMIT:
                raise TimeoutError(f"model call over {CALL_LIMIT}s")
            if not line.strip():
                continue
            d = json.loads(line)
            out.append((d.get("message") or {}).get("content", ""))
            if d.get("done"):
                break
    return "".join(out), time.time() - t0


def chat_json(model, system, user, schema, temperature=0.0, num_predict=3000):
    txt, secs = chat(model, system, user, temperature, schema, num_predict)
    try:
        return json.loads(txt), secs
    except ValueError:
        m = re.search(r"\{.*\}", txt, re.S)
        if m:
            try:
                return json.loads(m.group(0)), secs
            except ValueError:
                pass
    raise ValueError("model did not return JSON: " + txt[:200])


# ------------------------------------------------------------------ record and entry location

_FILES = {}
MARKER = re.compile(r"PageV(\d+)P(\d+)")


def book_lines(book):
    if book not in _FILES:
        lines = open(os.path.join(HARVEST, BOOKS[book]["file"]), encoding="utf8").read().split("\n")
        _FILES[book] = (lines, LE.Pages(lines))
    return _FILES[book]


def load_record(rid):
    return yaml.safe_load(open(os.path.join(REPO, "data", rid + ".yaml"), encoding="utf8"))


def has_prose(rid):
    cls, slug = rid.split("/")
    return any(os.path.exists(os.path.join(REPO, "content", lang, cls, slug + ".md")) for lang in ("ar", "en", "ur", "fr", "es", "tr", "id"))


class Entry:
    """The cut entry: cleaned text, the pieces that map text offsets back to (line, column), and what the gate needs."""

    def __init__(self, book, text, pieces, pages, header, anchor, death_ce, note="", year_note=""):
        self.book, self.text, self.pieces, self.pages = book, text, pieces, pages
        self.header, self.anchor, self.death_ce, self.note, self.year_note = header, anchor, death_ce, note, year_note

    def page_at(self, off):
        offs = [p[0] for p in self.pieces]
        i = max(bisect.bisect_right(offs, off) - 1, 0)
        o, line, col = self.pieces[i]
        return self.pages.page(line, col + (off - o))

    def loc(self, s, e):
        a, b = self.page_at(s), self.page_at(max(e - 1, s))
        va, pa = (int(x) for x in re.match(r"V(\d+)P(\d+)", a).groups())
        vb, pb = (int(x) for x in re.match(r"V(\d+)P(\d+)", b).groups())
        if (va, pa) == (vb, pb) or va != vb:
            return f"vol. {va} p. {pa}"
        return f"vol. {va} p. {pa}-{pb}"


def build_text(lines, start, end):
    """Join lines[start:end] into clean text; drop `###` headers, footnote blocks (to the next page marker) and page markers.
    Returns (text, pieces) where pieces = [(text_offset, line_index, column)] so a position can be turned into a page."""
    text, pieces = "", []
    in_fn = False
    for ln in range(start, end):
        raw = lines[ln]
        if raw.startswith("###"):
            continue
        col = 2 if raw[:2] in ("# ", "~~") else 0
        s = raw[col:]
        pos = 0
        for m in list(MARKER.finditer(s)) + [None]:
            seg = s[pos:(m.start() if m else len(s))]
            if not in_fn:
                k = seg.find("__________")
                pieces.append((len(text), ln, col + pos))
                if k >= 0:
                    text += seg[:k]
                    in_fn = True
                else:
                    text += seg
            if m:
                in_fn = False  # a page marker ends the footnote block
                pos = m.end()
        text += " "
    text = re.sub(r"\bms\d+\b", " ", text)
    return text, pieces


def gate_years_from_text(text):
    yrs = set()
    for pat in (r"(?:توفي|توفيت|وتوفي|وتوفيت)", r"(?:وفاته|ووفاته|وفاة|مات|ماتت|قتل|استشهد)"):
        for m in re.finditer(pat, text):
            yrs = LE.years_after_sana(text[m.end():m.end() + 160])
            if yrs:
                break
        if yrs:
            break
    return {LE.ah_to_ce(y) for y in yrs}


def locate_entry(book, line, rec):
    """Cut the entry starting at the 1-based `line` of the book. Raises ValueError(reason)."""
    lines, pages = book_lines(book)
    n = line - 1
    if book == "wafayat":
        if not lines[n].startswith("### $BIO_MAN$"):
            raise ValueError("wafayat line is not an entry header")
        end = n + 1
        while end < len(lines) and not lines[end].startswith("### $BIO_MAN$"):
            end += 1
        header = lines[n].replace("### $BIO_MAN$", "").strip()
        text, pieces = build_text(lines, n + 1, end)
        return Entry(book, text, pieces, pages, header, header, gate_years_from_text(text))
    if book == "alam":
        if "alam_hdr" not in _FILES:
            _FILES["alam_hdr"] = [i for i, l in enumerate(lines) if l.startswith("### ||| AUT")]
        hdr_idx = _FILES["alam_hdr"]
        hi = bisect.bisect_left(hdr_idx, n)
        if hi >= len(hdr_idx) or hdr_idx[hi] != n:
            raise ValueError("alam header not found")

        def clean_hdr(i):
            h = lines[i][len("### ||| AUT"):].strip()
            return h[:-len("NOTMATCH")].strip() if h.endswith("NOTMATCH") else h

        header = clean_hdr(n)
        chunks = [(n, hdr_idx[hi + 1] if hi + 1 < len(hdr_idx) else len(lines))]
        j = hi + 1
        while j < len(hdr_idx):
            nn = hdr_idx[j]
            first = lines[nn + 1] if nn + 1 < len(lines) else ""
            if clean_hdr(nn) == header and not LE.DATE_RE.match(first):
                chunks.append((nn, hdr_idx[j + 1] if j + 1 < len(hdr_idx) else len(lines)))
                j += 1
            else:
                break
        text, pieces = "", []
        for a, b in chunks:
            t, p = build_text(lines, a + 1, b)
            pieces += [(o + len(text), ln, col) for o, ln, col in p]
            text += t
        note = ""
        first_dates = LE.DATE_RE.match(lines[n + 1]) if n + 1 < len(lines) else None
        dm = re.search(r"\(\s*[^()]{0,25}ه[^()]{0,60}\)", text)
        if dm and dm.start() > 40 and first_dates is None:
            # the chunk opens with the tail of the previous entry: keep from the short name before the dates parenthesis
            cut = text.rfind(" ", 0, dm.start() - 1)
            cut = max(text.rfind(" ", 0, cut), 0) if cut > 0 else 0
            text = text[cut:]
            pieces = [(max(o - cut, 0), ln, col) for o, ln, col in pieces]
            note = "leading tail of previous entry trimmed"
        death, anchor = set(), header
        dm = re.search(r"\(\s*(\d[^()]{1,25}?ه[^()]{0,60}?)\)", text)
        if dm:
            ah, ce = LE.parse_zirikli_dates(dm.group(1))
            if ah:
                death.add(LE.ah_to_ce(ah))
            if ce:
                death.add(ce)
            anchor = re.sub(r"\s+", " ", dm.group(1).split("=")[0]).strip()
        return Entry(book, text, pieces, pages, header, anchor, death, note)
    if book == "shadharat":
        yr = None
        for k in range(n, max(n - 4000, 0), -1):
            if lines[k].startswith("### || "):
                title = re.sub(r"\[\d+\]|\bms\d+\b", " ", lines[k].split("AUT", 1)[1] if "AUT" in lines[k] else "")
                toks = LE.norm(title).split()
                for i, tk in enumerate(toks):
                    if LE.num_lookup(tk):
                        v, _ = LE.parse_run(toks, i)
                        if 1 <= v <= 1100:
                            yr = (v, title.strip())
                            break
                if yr:
                    break
        if not yr:
            raise ValueError("shadharat year heading not found")
        end = n + 1
        while end < len(lines) and not lines[end].startswith("### |") and end < n + 400:
            end += 1
        text, pieces = build_text(lines, n, end)
        cuts = [m.start() for m in re.finditer(r"وفيها|وفي حدودها|في حدودها", text)]
        variants = LE.record_info(rec)[0]
        best = None
        for ci, c in enumerate(cuts):
            e = cuts[ci + 1] if ci + 1 < len(cuts) else len(text)
            win = LE.name_tokens(" ".join(re.sub(r"[^\w\s]|_|\d", " ", text[c:e]).split()[:28]))
            if any(set(v) <= set(win) for v in variants):
                best = (c, e)
                break
        if not best:
            raise ValueError("shadharat obituary not found in section")
        c, e = best
        body = text[c:e]
        idx = [i for i, p in enumerate(pieces) if p[0] <= c]
        fi = idx[-1] if idx else 0
        pieces2 = [(0, pieces[fi][1], pieces[fi][2] + (c - pieces[fi][0]))] + [(o - c, ln, col) for o, ln, col in pieces[fi + 1:] if o - c > 0 and o < e]
        anchor = " ".join(body.split()[:5])
        return Entry(book, body, pieces2, pages, anchor, anchor, {LE.ah_to_ce(yr[0])}, f"year heading {yr[1]} = {yr[0]} AH", year_note=str(yr[0]))
    raise ValueError("unknown book")


def gate(rec, entry):
    """Identity gate: death years agree within one year; returns (ok, reason)."""
    ryears = LE.record_info(rec)[1]
    if not ryears:
        return False, "gate: record has no death year"
    if not entry.death_ce:
        return False, "gate: entry death year not readable"
    for a in entry.death_ce:
        for b in ryears:
            if abs(a - b) <= 1:
                return True, f"entry {sorted(entry.death_ce)} ~ record {ryears}"
    return False, f"gate: entry death {sorted(entry.death_ce)} vs record {ryears}: a namesake"


def name_gate(rec, entry):
    variants = LE.record_info(rec)[0]
    head = set(LE.name_tokens(" ".join(re.sub(r"[^\w\s]|_|\d", " ", entry.text).split()[:60]) + " " + entry.header))
    return any(set(v) & head for v in variants)


# ------------------------------------------------------------------ fact verification (no model)


def toks_with_pos(text):
    out = []
    for m in re.finditer(r"\S+", text):
        for part in QC.norm(m.group(0)).split():
            out.append((part, m.start(), m.end()))
    return out


def find_quote(quote, etoks):
    q = [t for t, _, _ in toks_with_pos(quote)]
    if len(q) < 3:
        return None
    flat = [t for t, _, _ in etoks]
    L = len(q)
    for i in range(len(flat) - L + 1):
        if flat[i] == q[0] and flat[i:i + L] == q:
            return etoks[i][1], etoks[i + L - 1][2], "exact"
    rare = max(q, key=len)
    qs = " ".join(q)
    for i, t in enumerate(flat):
        if t == rare:
            for off in range(len(q)):
                a = i - off
                if a < 0 or a + L > len(flat):
                    continue
                if difflib.SequenceMatcher(None, qs, " ".join(flat[a:a + L]), autojunk=False).ratio() >= 0.92:
                    return etoks[a][1], etoks[a + L - 1][2], "fuzzy"
    return None


AR_DIGITS = str.maketrans("٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹", "01234567890123456789")


def quote_numbers(quote):
    nums = {int(x) for x in re.findall(r"\d+", quote.translate(AR_DIGITS))}
    toks = [t for t in (QC.norm(w) for w in re.sub(r"[^\w\s]|_|\d", " ", quote).split()) if t]
    for i in range(len(toks)):
        k = LE.num_lookup(toks[i])
        if k:
            v, _ = LE.parse_run(toks, i)
            if v:
                nums.add(v)
            nums.add(LE.NUMS[k])
    return nums


EN_NUM = {"two": 2, "three": 3, "four": 4, "five": 5, "six": 6, "seven": 7, "eight": 8, "nine": 9, "ten": 10, "twelve": 12,
          "twenty": 20, "thirty": 30, "forty": 40, "fifty": 50, "hundred": 100, "thousand": 1000, "twice": 2}
_AR_SK = {"ب": "b", "ت": "t", "ث": "t", "ج": "j", "ح": "h", "خ": "k", "د": "d", "ذ": "d", "ر": "r", "ز": "z", "س": "s",
          "ش": "s", "ص": "s", "ض": "d", "ط": "t", "ظ": "z", "غ": "g", "ف": "f", "ق": "k", "ك": "k", "ل": "l", "م": "m",
          "ن": "n", "ه": "h", "و": "w", "ي": "y"}


def squeeze(s):
    s = re.sub(r"(.)\1+", r"\1", s)
    return (s[0] + re.sub(r"[wy]", "", s[1:])) if s else s


def ar_skel(word):
    w = QC.norm(word).replace(" ", "")
    if w.startswith("ال") and len(w) > 3:
        w = w[2:]
    if len(w) > 3:
        w = w.rstrip("ه")
    return squeeze("".join(_AR_SK.get(c, "") for c in w))


def en_skel(word):
    w = unicodedata.normalize("NFKD", word.lower())
    w = re.sub(r"[^a-z]", "", "".join(c for c in w if not unicodedata.combining(c)))
    for a, b in (("kh", "k"), ("sh", "s"), ("th", "t"), ("dh", "d"), ("gh", "g"), ("ph", "f"), ("ch", "j"), ("q", "k"), ("c", "k"),
                 ("x", "ks"), ("v", "f"), ("p", "b"), ("ou", "u")):
        w = w.replace(a, b)
    return squeeze(re.sub(r"[aeiou]", "", w))


CONNECT = {"al", "ibn", "bin", "bint", "abu", "abi", "abd", "banu", "umm", "ibnu", "ben", "the", "of", "and", "in", "to", "ad",
           "an", "ar", "as", "at", "ash", "ath", "az", "adh", "bn"}
ALLOW_CAP = {"ah", "ce", "god", "hijri", "imam", "caliph", "sultan", "sunni", "muslim", "muslims", "arabic", "quran", "he", "his", "it",
             "she", "her", "they", "this", "that", "later", "after", "according", "some", "another", "also", "when", "then", "there",
             "one", "if", "but", "however", "who", "which", "year", "died", "born", "said", "shaykh", "sheikh", "judge", "qadi", "amir",
             "emir", "vizier", "wazir", "mufti", "hafiz", "faqih", "hanafi", "shafii", "maliki", "hanbali", "sufi", "hadith", "fiqh",
             "kunya", "nisba", "mawla", "sharia", "dictionary", "entry", "author", "book", "work", "works", "city", "town", "village",
             "province", "region", "mosque", "madrasa", "school", "ottoman", "abbasid", "umayyad", "ayyubid", "mamluk", "caliphate",
             "tabi", "tabiin", "companion", "overview", "death", "teachers", "students", "offices", "travels", "copies", "most", "sufism", "sufis",
             "prophet", "quranic", "twelver", "shia", "turkish", "origin", "arabized", "library", "university", "institute", "manuscripts",
             "house", "books", "structure", "organs", "aphorisms", "manuscript", "commentary", "jurisprudence", "grammar", "rhetoric",
             "medicine", "poetry", "poet", "physician", "scholar", "jurist", "exegete", "historian", "theologian", "preacher", "judge"}
EXONYM = {"egypt": "مصر", "cairo": "القاهره", "damascus": "دمشق", "syria": "الشام", "baghdad": "بغداد", "spain": "اندلس",
          "andalusia": "اندلس", "mecca": "مكه", "medina": "المدينه", "yemen": "يمن", "persia": "فارس", "iran": "ايران",
          "turkey": "ترك", "india": "هند", "iraq": "عراق", "morocco": "مغرب", "tunisia": "تونس", "khorasan": "خراسان",
          "samarkand": "سمرقند", "bukhara": "بخارا", "jerusalem": "المقدس", "palestine": "فلسطين", "hijaz": "حجاز",
          "arabia": "عرب", "levant": "شام", "constantinople": "قسطنطينيه", "istanbul": "اسطنبول", "alexandria": "اسكندريه",
          "aleppo": "حلب", "basra": "بصره", "kufa": "كوفه", "mosul": "موصل", "nishapur": "نيسابور", "ghazna": "غزنه",
          "afghanistan": "افغانستان", "sicily": "صقليه", "africa": "افريقيه", "ifriqiya": "افريقيه", "cordoba": "قرطبه", "hippocrates": "بقراط", "galen": "جالينوس", "aristotle": "ارسطو", "plato": "افلاطون", "rum": "روم", "byzantium": "روم"}


def names_supported(fact, quote, labels):
    """Capitalised name pieces of the English fact must be matched by a word of the Arabic quote (consonant skeletons)."""
    qwords = [w for w in re.sub(r"[^\w\s]|_|\d", " ", quote).split() if w]
    qn = QC.norm(quote)
    cands = [ar_skel(w) for w in qwords] + [ar_skel(qwords[i] + qwords[i + 1]) for i in range(len(qwords) - 1)]
    bad, start = [], True
    for w in re.findall(r"[A-Za-zÀ-ɏ'’\-]+", fact):
        first, start = start, False
        if not w[:1].isupper():
            continue
        for piece in re.split(r"[-'’]", w):
            pl = piece.lower()
            if len(pl) < 3 or pl in CONNECT or pl in ALLOW_CAP:
                continue
            if pl in EXONYM and EXONYM[pl] in qn:
                continue
            if any(pl in lab.lower() for lab in labels):
                continue
            sk = en_skel(piece)
            if len(sk) < 2:
                continue
            if not any(c and (c == sk or difflib.SequenceMatcher(None, sk, c).ratio() >= 0.6) for c in cands):
                bad.append(piece)
    return bad


def extend_quote(text, pos, want):
    """Widen a short verbatim quote with the neighbouring words of the entry until it has `want` words (still verbatim)."""
    s, e, how = pos
    ws = [(m.start(), m.end()) for m in re.finditer(r"\S+", text)]
    a = next(i for i, w in enumerate(ws) if w[1] > s)
    b = max(i for i, w in enumerate(ws) if w[0] < e)
    while b - a + 1 < want and (a > 0 or b < len(ws) - 1):
        if b < len(ws) - 1:
            b += 1
        if b - a + 1 < want and a > 0:
            a -= 1
    return text[ws[a][0]:ws[b][1]], (ws[a][0], ws[b][1], how)


def verify_facts(raw_facts, entry, labels):
    etoks = toks_with_pos(entry.text)
    kept, dropped, seen = [], [], set()
    for f in raw_facts:
        fact, quote, section = (f.get("fact") or "").strip(), (f.get("quote") or "").strip(), (f.get("section") or "other").strip()
        why, pos, orig = None, None, quote
        if section not in SECTIONS:
            section = "other"
        qw = len(quote.split())
        if not fact or not quote:
            why = "empty"
        elif qw < 3:
            why = f"quote under 3 words ({qw})"
        elif qw > 30:
            why = f"quote over 30 words ({qw})"
        else:
            pos = find_quote(quote, etoks)
            if not pos:
                why = "quote not in entry"
            elif qw < 8:
                quote, pos = extend_quote(entry.text, pos, 8)
                qw = len(quote.split())
            if not why:
                nums = quote_numbers(orig)
                miss = [x for x in {int(x) for x in re.findall(r"\d+", fact)} if x not in nums]
                miss_w = [EN_NUM[w] for w in re.findall(r"[a-z]+", fact.lower()) if w in EN_NUM and EN_NUM[w] not in nums]
                if miss:
                    why = f"number(s) {miss} not in quote"
                elif miss_w:
                    why = f"number word(s) {miss_w} not in quote"
                else:
                    bad = names_supported(fact, orig, labels)
                    if bad:
                        why = f"name(s) {bad} not in quote"
                    elif HEDGE_AR.search(orig) and not HEDGE_EN.search(fact):
                        why = "quote hedges, fact does not"
                    elif HONORIFIC.search(fact) or BLOCKED.search(fact) or BLOCKED.search(quote):
                        why = "honorific or blocked name"
        key = re.sub(r"\W+", " ", fact.lower())
        if not why and key in seen:
            why = "duplicate"
        if why:
            dropped.append({"fact": fact, "quote": quote, "why": why})
        else:
            seen.add(key)
            s, e, how = pos
            kept.append({"fact": fact, "quote": quote, "section": section, "match": how, "loc": entry.loc(s, e),
                         "hedged": bool(HEDGE_AR.search(orig))})
    return kept, dropped


# ------------------------------------------------------------------ model prompts

EXTRACT_SCHEMA = {"type": "object", "properties": {"facts": {"type": "array", "items": {"type": "object", "properties": {
    "fact": {"type": "string"}, "quote": {"type": "string"}, "section": {"type": "string", "enum": SECTIONS}},
    "required": ["fact", "quote", "section"]}}}, "required": ["facts"]}

EXTRACT_SYS = """You extract facts from ONE entry of an Arabic biographical dictionary. Output JSON only.
The subject of the entry is: {ar} ({en}).
Rules:
- Record only what the text says about THIS person. Other people named in the entry (teachers, sons, namesakes, others who died the same year) are not the subject: never put their facts under the subject. A teacher or student relation to the subject may be recorded as such.
- Each item has: "fact" = one short plain English sentence in your own words, at most 30 words; "quote" = 8 to 25 consecutive words copied EXACTLY, character for character, from the entry text, that state the fact (never alter, complete, correct or translate the text); "section" = one of identity (name, lineage, kunya, nisba, school), teachers, students, offices, works, travels, death, other.
- Use only names and numbers that are in the quote. Write names as a simple transliteration of the Arabic (Dimashq, Misr, Baghdad, al-Shafi'i), not as exonyms. Write numbers as digits exactly as the text gives them (convert number words to digits); never convert Hijri to Gregorian or the reverse; write AH after a Hijri year.
- Keep hedges: if the text says قيل / يقال / زعم / وقيل / والله أعلم or gives alternative reports or dates, say so in the fact ("it is said", "some say", "another report gives") and give the alternative as its own fact with its own quote.
- Nothing from your own knowledge. No praise formulas, no honorifics, no judgement of your own. If the text does not state a thing, leave it out.
- At most 20 facts, the most informative first. If the entry says very little, return fewer."""


def chunk_words(text, size=1400, max_chunks=5):
    words = text.split(" ")
    if len(words) <= size + 200:
        return [text]
    chunks, cur = [], []
    for w in words:
        cur.append(w)
        if len(cur) >= size and re.search(r"[.؛]$", w):
            chunks.append(" ".join(cur))
            cur = []
    if cur:
        chunks.append(" ".join(cur))
    return chunks[:max_chunks]


def extract_stage(entry, rec, stats):
    labels = [rec["label"].get("ar", ""), rec["label"].get("en", "")]
    sysmsg = EXTRACT_SYS.format(ar=labels[0], en=labels[1] or "no English name given")
    raw, secs = [], 0.0
    plain = re.sub(r"\s+", " ", entry.text).strip()
    for part in chunk_words(plain):
        j, s = chat_json(EXTRACT_MODEL, sysmsg, "ENTRY TEXT:\n" + part, EXTRACT_SCHEMA, 0.0, 3500)
        raw += j.get("facts", [])
        secs += s
    stats["seconds_extract"] = round(secs, 1)
    stats["facts_extracted"] = len(raw)
    return raw


DRAFT_SCHEMA = {"type": "object", "properties": {"sections": {"type": "array", "items": {"type": "object", "properties": {
    "key": {"type": "string", "enum": SECTIONS}, "sentences": {"type": "array", "items": {"type": "object", "properties": {
        "text": {"type": "string"}, "facts": {"type": "array", "items": {"type": "string"}}}, "required": ["text", "facts"]}}},
    "required": ["key", "sentences"]}}}, "required": ["sections"]}

DRAFT_SYS = """You write the Arabic prose of an encyclopedia page from a list of verified facts. Output JSON only.
The page is about: {ar}.
Each fact has an id (F1, F2, ...), an English statement, the Arabic quote from the source it rests on, and a section.
Strict rules (restate only):
- Write modern standard Arabic sentences that restate the facts. Prefer the wording of the Arabic quote. Add NO fact, date, name, place, number or adjective that is not in the fact or its quote. No praise, no judgement, no explanation, no context from your own knowledge.
- Every sentence has "facts": the ids of the facts it states (one to three). One sentence per fact or per two closely tied facts. Do not write citations; the program adds them.
- Keep hedges: a fact marked hedged is written as an attributed report ("يقال إنه ..."، "وقيل ..."), never as a flat statement.
- Name {ar} in the first sentence; wherever "he" could mean someone else, write the name.
- Years as digits with هـ after Hijri years, exactly as in the facts. Do not convert to the Gregorian calendar.
- No honorifics or prayers (no صلى الله عليه وسلم, رضي الله عنه, رحمه الله). No Qur'an text. No sentence about the museum, the page, the data or what the source does not say.
- Group sentences by the section of their facts: identity, teachers, students, offices, works, travels, death, other. Use only sections that have facts."""

EN_SCHEMA = {"type": "object", "properties": {"sentences": {"type": "array", "items": {"type": "object", "properties": {
    "i": {"type": "integer"}, "text": {"type": "string"}}, "required": ["i", "text"]}}}, "required": ["sentences"]}

EN_SYS = """Translate numbered Arabic sentences into English. Output JSON only: one English sentence per Arabic sentence, same number "i".
Rules: translate only what each sentence says; add nothing; keep hedges ("it is said", "some say"); keep numbers and years exactly (write AH after a Hijri year); spell names as in the supplied English facts of that sentence (transliteration); no honorifics; no sentence about the museum."""

JUDGE_SCHEMA = {"type": "object", "properties": {"verdicts": {"type": "array", "items": {"type": "object", "properties": {
    "i": {"type": "integer"}, "verdict": {"type": "string", "enum": ["SUPPORTED", "UNSUPPORTED"]}, "reason": {"type": "string"}},
    "required": ["i", "verdict", "reason"]}}}, "required": ["verdicts"]}

JUDGE_SYS = """You are a strict fact-checker. You get FACTS (each with its source quote) and numbered SENTENCES written from them.
For each sentence answer SUPPORTED only if EVERY claim in it (each person, place, date, number, relation, and whether it is stated flatly or as a hedged report) is stated by the facts or quotes it points at. Answer UNSUPPORTED if it adds anything, changes a hedge into a flat statement, changes a date or number, attaches a fact to the wrong person, or says more than the quotes. Naming the SUBJECT of the page (given below) is never a new claim: a sentence may use the subject's name or "he" for the facts, which are all about the subject. Give a short reason. Output JSON only."""


# ------------------------------------------------------------------ self-check

GENERIC = set(LE.norm(w) for w in """من في الى على عن مع بين بعد قبل ثم او اذا حتى كان كانت يكون هو هي هم هذا هذه ذلك التي الذي الذين قد لم لا ما كل بعض
ايضا كذلك وكذلك انه انها اي اول اخر عند منذ حين سنه سنة هجريه ه ق م توفي توفيت ولد ولدت مات وفاته ولادته يذكر ذكر تذكر ذكره
يقال قيل وقيل قال يروي روى اخذ اخذا العلم عنه عنهم له لها لهم منه منها فيها فيه عليه عليها اليه بها به بهم احد احدى وهو وهي
ابن بن ابو ابي ابا ام بنت لقب يلقب يكنى كنيته نسبته اسمه اسم المترجم الاعلام الزركلي كتاب كتابه كتبه مصنفاته تصانيف
شيوخه تلاميذه مناصبه رحلاته تولى ولي وليها عين عينه منصب قاضيا قاض امام فقيه محدث شاعر اديب مفتي سلطان امير وزير
دخل خرج رحل سافر اقام نزل عاد انتقل مدينه بلده بلاد قريه حول نحو تقريبا اكثر اقل""".split())


def stem(w):
    w = QC.norm(w).replace(" ", "")
    for _ in range(2):
        for p in ("وال", "فال", "بال", "كال", "لل", "ال", "و", "ف", "ب", "ل", "ك"):
            if w.startswith(p) and len(w) - len(p) >= 3:
                w = w[len(p):]
                break
    for sfx in ("هما", "هم", "ها", "كم", "نا", "ون", "ين", "ان", "ات", "ه", "ي"):
        if w.endswith(sfx) and len(w) - len(sfx) >= 3:
            w = w[:-len(sfx)]
            break
    return w


def unsupported_words(sentence, vocab):
    out = []
    for w in re.sub(r"\{cite:[^}]*\}|[^\w\s]|_|\d", " ", sentence).split():
        n = QC.norm(w).replace(" ", "")
        st = stem(w)
        if len(n) < 3 or n in GENERIC or st in GENERIC or st in vocab or n in vocab:
            continue
        if any(len(st) >= 4 and len(v) >= 4 and difflib.SequenceMatcher(None, st, v).ratio() >= 0.8 for v in vocab):
            continue
        out.append(w)
    return out


def wrap_arabic_parens(s):
    return re.sub(r"(?<!⁦)\(([^()]*[؀-ۿ][^()]*)\)(?!⁩)", "⁦(\\1)⁩", s)


def en_unsupported(sentence, fact_texts, labels):
    pool = " ".join(fact_texts + labels).lower()
    bad, start = [], True
    for w in re.findall(r"[A-Za-zÀ-ɏ'’\-]+", sentence):
        first, start = start, False
        if not w[:1].isupper() or first:
            continue
        for piece in re.split(r"[-'’]", w):
            pl = piece.lower()
            if len(pl) >= 3 and pl not in CONNECT and pl not in ALLOW_CAP and pl not in pool:
                bad.append(piece)
    return bad


def sentence_numbers_bad(text, fact_texts, quotes):
    allowed = set()
    for t in fact_texts:
        allowed |= {int(x) for x in re.findall(r"\d+", t)}
    for q in quotes:
        allowed |= quote_numbers(q)
    return [x for x in {int(x) for x in re.findall(r"\d+", text.translate(AR_DIGITS))} if x not in allowed]


# ------------------------------------------------------------------ cites


def parse_loc(loc):
    m = re.match(r"vol\. (\d+) p\. (\d+)(?:-(\d+))?", loc)
    return int(m.group(1)), int(m.group(2)), int(m.group(3) or m.group(2))


def cite_for(book, locs):
    vols = {}
    for loc in locs:
        v, a, b = parse_loc(loc)
        lo, hi = vols.get(v, (a, b))
        vols[v] = (min(lo, a), max(hi, b))
    parts = [f"vol. {v} p. {a}" + (f"-{b}" if b != a else "") for v, (a, b) in sorted(vols.items())]
    return "{cite:%s %s}" % (BOOKS[book]["cite"], "; ".join(parts))


# ------------------------------------------------------------------ the per-record pipeline


def work_dir(rid):
    return os.path.join(LM, "work", slug_of(rid))


def parse_located_row(row):
    out = []
    for part in row[6].split(";"):
        bits = part.split(":")
        if len(bits) >= 3:
            out.append((bits[0], int(bits[1]), bits[2]))
    return out


def process_record(rid, row):
    """Stages 1-8 for one record. Returns 'judged' or 'skipped'. Writes work/<slug>/*.json and the dossier."""
    wd = work_dir(rid)
    os.makedirs(wd, exist_ok=True)
    stats = {"id": rid, "models": {"extract": EXTRACT_MODEL, "draft": DRAFT_MODEL, "judge": JUDGE_MODEL}}
    t_all = time.time()

    def skip(reason):
        stats["skip"] = reason
        stats["seconds_total"] = round(time.time() - t_all, 1)
        write_json(os.path.join(wd, "stats.json"), stats)
        ledger_add(rid, "skipped", reason)
        log(f"{rid}: SKIP {reason}")
        return "skipped"

    rec = load_record(rid)
    labels = [rec["label"].get("ar", ""), rec["label"].get("en", "")]
    entry, book, picked, reasons = None, None, None, []
    for bk, line, page in parse_located_row(row):
        if bk not in BOOKS:
            continue
        try:
            e = locate_entry(bk, line, rec)
        except (ValueError, IndexError) as ex:
            reasons.append(f"{bk}: {ex}")
            continue
        ok, why = gate(rec, e)
        if not ok:
            reasons.append(f"{bk}: {why}")
            stats["located"] = True
            continue
        if not name_gate(rec, e):
            reasons.append(f"{bk}: name not in the entry's opening")
            stats["located"] = True
            continue
        entry, book, picked = e, bk, (line, page, why)
        break
    if not entry:
        stats.setdefault("located", False)
        return skip("; ".join(reasons) or "no located entry")
    stats["located"], stats["identity_gate"] = True, True
    stats["book"], stats["entry_line"], stats["entry_words"] = book, picked[0], len(entry.text.split())
    ledger_add(rid, "located", f"{book}:{picked[0]} {picked[2]}")
    raw = extract_stage(entry, rec, stats)
    kept, dropped = verify_facts(raw, entry, labels)
    if book == "shadharat" and entry.year_note:
        words = entry.text.split()
        if len(words) >= 8:
            q = " ".join(words[:10])
            kept.insert(0, {"fact": f"Ibn al-Imad lists his death in the section for the year {entry.year_note} AH.", "quote": q,
                            "section": "death", "match": "heading", "loc": entry.loc(0, len(q)), "hedged": False})
    if book == "alam":
        dm = re.search(r"\(\s*(\d[^()]{1,25}?ه)\s*=\s*([^()]{1,40}?م)\s*\)", entry.text)
        if dm and not re.search(r"بعد|نحو|قبل|حوالي|تقريب", dm.group(0)):
            ah, ce = re.findall(r"\d+", dm.group(1)), re.findall(r"\d+", dm.group(2))
            if len(ah) == 2 and len(ce) == 2:
                w = entry.text[dm.start():].split()[:12]
                q = " ".join(w)
                ahs = "died" if int(ah[0]) == 0 else "lived"
                span = f"{ah[1]} AH ({ce[1]} CE)" if int(ah[0]) == 0 else f"{ah[0]}-{ah[1]} AH ({ce[0]}-{ce[1]} CE)"
                kept.insert(0, {"fact": f"Al-Zirikli gives the dates of the subject: {ahs} {span}." if ahs == "lived" else f"Al-Zirikli gives his death as {span}.",
                                "quote": q, "section": "death", "match": "dates", "hedged": False,
                                "loc": entry.loc(dm.start(), dm.start() + len(q))})
    stats["facts_surviving_verify"], stats["facts_dropped"] = len(kept), dropped
    write_json(os.path.join(wd, "extract.json"), {"raw": raw, "kept": kept, "dropped": dropped})
    if len(kept) < 3:
        return skip(f"thin: {len(kept)} facts survived the quote check of {len(raw)} extracted")
    ledger_add(rid, "extracted", f"{len(kept)}/{len(raw)} facts")
    # dossier in the lane format
    plain = QC.norm(entry.text)
    facts = []
    for k in kept:
        anchor, qn = entry.anchor, QC.norm(k["quote"])
        pos = plain.find(qn[:40]) if qn else -1
        if pos > 9000:  # the checker only looks 12000 characters after the anchor: anchor inside the entry, just before the quote
            words = plain[:pos].split()
            anchor = " ".join(words[-40:-32]) if len(words) > 40 else anchor
        facts.append({"fact": k["fact"], "source": BOOKS[book]["source"], "loc": k["loc"], "text_file": BOOKS[book]["file"],
                      "quote": k["quote"], "anchor": anchor})
    dpath = os.path.join(LM, "dossiers", "person", slug_of(rid) + ".yaml")
    yaml.safe_dump({"id": rid, "facts": facts}, open(dpath, "w", encoding="utf8"), allow_unicode=True, sort_keys=False, width=1000)
    _, n, bad = QC.check(dpath)
    if bad:
        badi = {i for i, _ in bad}
        facts = [f for i, f in enumerate(facts) if i not in badi]
        kept = [k for i, k in enumerate(kept) if i not in badi]
        stats["facts_failing_quote_check_py"] = [why for _, why in bad]
        yaml.safe_dump({"id": rid, "facts": facts}, open(dpath, "w", encoding="utf8"), allow_unicode=True, sort_keys=False, width=1000)
        if len(facts) < 3:
            return skip(f"thin: {len(facts)} facts after quote_check.py")
    stats["facts_after_quote_check"] = len(facts)
    ledger_add(rid, "dossier", f"{len(facts)} facts")
    if DOSSIER_ONLY:  # the dossier is the product: the rented server and the Claude assemblers draft from it
        dst = os.path.join(PG, "claude", "dossiers", "person", slug_of(rid) + ".yaml")
        if not os.path.exists(dst):
            shutil.copy(dpath, dst)
        stats["dossier_only"] = True
        stats["seconds_total"] = round(time.time() - t_all, 1)
        write_json(os.path.join(wd, "stats.json"), stats)
        ledger_add(rid, "dossier-only", f"{len(facts)} facts, copied to claude/dossiers")
        log(f"{rid}: dossier-only ok {len(facts)} facts, {stats['seconds_total']}s")
        return "dossier-only"
    # draft (Arabic, then English)
    fl = [{"id": f"F{i}", "fact": f["fact"], "quote": f["quote"], "section": k["section"], "hedged": k["hedged"], "loc": f["loc"]}
          for i, (f, k) in enumerate(zip(facts, kept), 1)]
    prompt_facts = [{x: y for x, y in f.items() if x != "loc"} for f in fl]
    dj, s1 = chat_json(DRAFT_MODEL, DRAFT_SYS.format(ar=labels[0]), "FACTS:\n" + json.dumps(prompt_facts, ensure_ascii=False), DRAFT_SCHEMA, 0.2, 4000)
    fid = {x["id"]: j for j, x in enumerate(fl)}
    sents = []
    for sec in dj.get("sections", []):
        for s in sec.get("sentences", []):
            ids = [x for x in s.get("facts", []) if x in fid]
            text = (s.get("text") or "").strip()
            if text and ids:
                sents.append({"section": sec["key"], "ar": text, "facts": ids})
    stats["sentences_drafted"] = len(sents)
    if not sents:
        return skip("draft returned no usable sentence")
    en_in = [{"i": i, "arabic": s["ar"], "english_facts": [fl[fid[x]]["fact"] for x in s["facts"]]} for i, s in enumerate(sents)]
    ej, s2 = chat_json(DRAFT_MODEL, EN_SYS, "SENTENCES:\n" + json.dumps(en_in, ensure_ascii=False), EN_SCHEMA, 0.1, 4000)
    en = {x["i"]: x["text"].strip() for x in ej.get("sentences", []) if isinstance(x.get("i"), int)}
    stats["seconds_draft"] = round(s1 + s2, 1)
    # self-check by script
    vocab = set()
    names_txt = " ".join(n.get("value", "") for n in (rec.get("names") or []) if isinstance(n, dict))
    for src in [f["quote"] for f in facts] + [labels[0], names_txt]:
        for w in re.sub(r"[^\w\s]|_|\d", " ", src).split():
            vocab.add(stem(w))
            vocab.add(QC.norm(w).replace(" ", ""))
    selfdel, live = [], []
    for i, s in enumerate(sents):
        ftxt = [fl[fid[x]]["fact"] for x in s["facts"]]
        quotes = [fl[fid[x]]["quote"] for x in s["facts"]]
        ar, e = s["ar"], en.get(i, "")
        why = None
        nb_ar, nb_en = sentence_numbers_bad(ar, ftxt, quotes), sentence_numbers_bad(e, ftxt, quotes)
        if not e:
            why = "no English"
        elif HONORIFIC.search(ar) or HONORIFIC.search(e):
            why = "honorific"
        elif "{cite" in ar or re.search(r"\.\.\.|…", ar + e):
            why = "cite token or ellipsis typed by the model"
        elif nb_ar:
            why = f"number(s) {nb_ar} not in facts (ar)"
        elif nb_en:
            why = f"number(s) {nb_en} not in facts (en)"
        elif any(fl[fid[x]]["hedged"] for x in s["facts"]) and not re.search(r"(يقال|قيل|وقيل|ذكر|يذكر|زعم|روي|يروى|حكى|نقل|ويقال)", ar):
            why = "hedged fact written without attribution"
        else:
            uw, ub = unsupported_words(ar, vocab), names_supported(e, ar, labels + ftxt)
            if len(uw) >= 3:
                why = f"vocabulary not in quotes: {uw[:6]}"
            elif ub:
                why = f"English names not in facts: {ub}"
        if why:
            selfdel.append({"ar": ar, "why": why})
        else:
            live.append({"section": s["section"], "ar": wrap_arabic_parens(ar), "en": e, "facts": s["facts"], "i": i})
    stats["sentences_selfcheck_deleted"] = selfdel
    write_json(os.path.join(wd, "draft.json"), {"fl": fl, "sentences": live, "selfdel": selfdel})
    if not live:
        return skip("every sentence failed the self-check")
    ledger_add(rid, "drafted", f"{len(live)}/{len(sents)} sentences")
    # judge: a different model; unsupported sentences are deleted, never rewritten
    ji = {"SUBJECT": f"{labels[0]} ({labels[1]})", "FACTS": [{"id": x["id"], "fact": x["fact"], "quote": x["quote"]} for x in fl],
          "SENTENCES": [{"i": s["i"], "arabic": s["ar"], "english": s["en"], "facts": s["facts"]} for s in live]}
    jj, s3 = chat_json(JUDGE_MODEL, JUDGE_SYS, json.dumps(ji, ensure_ascii=False), JUDGE_SCHEMA, 0.0, 3000)
    verd = {v["i"]: v for v in jj.get("verdicts", []) if isinstance(v.get("i"), int)}
    judged, jdel = [], []
    for s in live:
        v = verd.get(s["i"])
        if v is None or v["verdict"] != "SUPPORTED":
            jdel.append({"ar": s["ar"], "en": s["en"], "reason": (v or {}).get("reason", "no verdict returned")})
        else:
            judged.append(s)
    stats["seconds_judge"], stats["sentences_judge_deleted"], stats["sentences_final"] = round(s3, 1), jdel, len(judged)
    write_json(os.path.join(wd, "judged.json"), {"sentences": judged, "deleted": jdel, "facts": fl, "book": book,
                                               "entry_line": picked[0], "entry_page": picked[1]})
    if not judged:
        return skip("the judge deleted every sentence")
    stats["seconds_total"] = round(time.time() - t_all, 1)
    write_json(os.path.join(wd, "stats.json"), stats)
    ledger_add(rid, "judged", f"{len(judged)}/{len(live)} sentences kept")
    log(f"{rid}: ok {len(kept)} facts, {len(judged)} sentences, {stats['seconds_total']}s")
    return "judged"


# ------------------------------------------------------------------ selection


def skip_tokens():
    """Slugs held by other agents, as a set of lowercase tokens (conservative: any token match skips)."""
    texts = [subprocess.run(["git", "-C", REPO, "show", "origin/main:docs/library/enrichment/claims.yaml"], capture_output=True, text=True).stdout]
    for pat in (os.path.join(PG, "*", "packets", "*", "*", "manifest.yaml"), os.path.join(PG, "*", "gemini-requests", "*.tsv"),
                os.path.join(PG, "*", "logs", "duplicates.tsv"), os.path.join(PG, "claude", "logs", "founder-decisions.tsv"),
                os.path.join(PG, "claude", "claims.txt")):
        for p in glob.glob(pat):
            if os.sep + "localmodel" + os.sep in p:
                continue
            try:
                texts.append(open(p, encoding="utf8", errors="ignore").read())
            except OSError:
                pass
    toks = set()
    for t in texts:
        toks.update(re.findall(r"[a-z0-9][a-z0-9-]*", t.lower()))
    return toks


DOSSIER_ONLY = bool(os.environ.get("LM_DOSSIER_ONLY"))


def _taken_slugs():
    """Slugs that already have a dossier or sit in any agent's packet: dossier-only mode never repeats them."""
    taken = set()
    for pat in (os.path.join(PG, "claude", "dossiers", "person", "*.yaml"), os.path.join(PG, "*", "packets", "*", "*", "files", "content", "en", "person", "*.md")):
        for f in glob.glob(pat):
            taken.add(os.path.splitext(os.path.basename(f))[0])
    return taken


def select_ids(n, groups=("D",)):
    if DOSSIER_ONLY:
        groups = ("C", "D")
    taken = _taken_slugs() if DOSSIER_ONLY else set()
    rows = [l.rstrip("\n").split("\t") for l in open(os.path.join(PG, "claude", "triage", os.environ.get("LM_LOCATED", "person-located.tsv")), encoding="utf8")][1:]
    st, toks, led, out = load_state(), skip_tokens(), ledger_latest(), []
    prio = [r for rid in st["priority"] for r in rows if r[1] == rid]
    for r in prio + list(reversed(rows)):
        rid = r[1]
        if len(out) >= n:
            break
        if r[2] not in groups and r not in prio:
            continue
        if rid in st["skip"] or any(rid == o[1] for o in out):
            continue
        if rid in led and led[rid][0] in ("skipped", "judged", "packed", "failed"):
            continue
        if slug_of(rid) in toks and rid not in claims_list():
            continue
        if (has_prose(rid) and not DOSSIER_ONLY) or not os.path.exists(os.path.join(REPO, "data", rid + ".yaml")):
            continue
        if DOSSIER_ONLY and slug_of(rid) in taken:
            continue
        out.append(r)
    return out


# ------------------------------------------------------------------ packet assembly


def lead_summary(sentences, lang, limit=40):
    words, out = 0, []
    for s in sentences:
        w = len(s[lang].split())
        if out and words + w > limit:
            break
        out.append(s[lang])
        words += w
        if words >= 25:
            break
    return " ".join(out)


def build_section_text(judged, lang, book, locs):
    by = {}
    for s in judged:
        by.setdefault(s["section"], []).append(s)
    order = [k for k in SECTIONS if k in by]
    heads = HEAD_AR if lang == "ar" else HEAD_EN
    if len(order) > 1:  # a heading needs at least two sentences: singletons join the lead section, in section order
        lead0 = "identity" if "identity" in by else order[0]
        singles = [k for k in order if k != lead0 and len(by[k]) == 1]
        for k in singles:
            by[lead0] = by[lead0] + by.pop(k)
        by[lead0].sort(key=lambda x: (SECTIONS.index(x["section"]), x["i"]))
        order = [k for k in SECTIONS if k in by]

    def para(sents):
        return " ".join(f"{s[lang].rstrip()} {cite_for(book, [locs[x] for x in s['facts']])}" for s in sents)

    if len(judged) < 5 or len(order) < 2:
        return f"## {heads['identity']}\n\n" + para([s for k in order for s in by[k]]) + "\n"
    lead = "identity" if "identity" in by else order[0]
    parts = [f"## {heads['identity']}\n\n" + para(by[lead])]
    parts += [f"## {heads[k]}\n\n" + para(by[k]) for k in order if k != lead]
    return "\n\n".join(parts) + "\n"


def edit_data_record(rid, src_id, summary_ar, summary_en):
    path = os.path.join(REPO, "data", rid + ".yaml")
    text = open(path, encoding="utf8").read()
    changed = []
    m = re.search(r"^sources:\s*\[(.*)\]\s*$", text, re.M)
    if m:
        items = [x.strip() for x in m.group(1).split(",") if x.strip()]
        if src_id not in items:
            items.append(src_id)
            text = text[:m.start()] + "sources: [" + ", ".join(items) + "]" + text[m.end():]
            changed.append("sources")
    elif re.search(r"^sources:\s*$", text, re.M):
        mm = re.search(r"^sources:\s*\n((?:\s+- .*\n)+)", text, re.M)
        if mm and f"- {src_id}" not in mm.group(1):
            text = text[:mm.end()] + f"  - {src_id}\n" + text[mm.end():]
            changed.append("sources")
    else:
        text = text.rstrip("\n") + f"\nsources: [{src_id}]\n"
        changed.append("sources")
    ms = re.search(r"^summary:\n((?:  .*\n)+)", text, re.M)
    if ms and re.search(r"بطاقة أولية|Draft card|not yet checked|لم تُراجع", ms.group(1)):
        def sub(lang, val, block):
            val = val.replace("\\", "\\\\").replace('"', '\\"')
            return re.sub(rf"^  {lang}:.*$", lambda _m: f'  {lang}: "{val}"', block, flags=re.M)
        text = text[:ms.start(1)] + sub("en", summary_en, sub("ar", summary_ar, ms.group(1))) + text[ms.end(1):]
        changed.append("summary")
    if re.search(r"^status:\n(?:  .*\n)*?  review: draft", text, re.M):
        text = re.sub(r"(^status:\n(?:  .*\n)*?  review: )draft", r"\1published", text, count=1, flags=re.M)
        changed.append("review")
    yaml.safe_load(text)
    return text, changed


def assemble_packet(packet_id, rids):
    base = subprocess.run(["git", "-C", REPO, "rev-parse", "--short=11", "origin/main"], capture_output=True, text=True).stdout.strip()
    pdir = os.path.join(LM, "packets", "drafting", packet_id)
    if os.path.exists(pdir):
        subprocess.run(["rm", "-rf", pdir])
    entries, sources, partials, summaries_replaced, deletions = [], [], [], [], []
    for rid in rids:
        wd = work_dir(rid)
        j = read_json(os.path.join(wd, "judged.json"), None)
        if not j:
            continue
        book = j["book"]
        dossier = yaml.safe_load(open(os.path.join(LM, "dossiers", "person", slug_of(rid) + ".yaml"), encoding="utf8"))
        locs = {x["id"]: x["loc"] for x in j["facts"]}
        sents = [s for s in j["sentences"] if all(locs.get(x) for x in s["facts"])]
        if not sents:
            continue
        slug = slug_of(rid)
        ar = build_section_text(sents, "ar", book, locs)
        en = build_section_text(sents, "en", book, locs)
        src_ar, src_en = BOOKS[book]["name_ar"], BOOKS[book]["name_en"]
        for lang, body, srcname in (("ar", ar, src_ar), ("en", en, src_en)):
            fm = (f"---\nid: {rid}\nlang: {lang}\nsource_lang: ar\ntranslators: []\n"
                  f"provenance: {{ generated_by: \"localmodel (Ollama: extract {EXTRACT_MODEL}, draft {DRAFT_MODEL}, judge {JUDGE_MODEL})\", "
                  f"model: {DRAFT_MODEL}, run: {packet_id}, source: \"{srcname}\" }}\n---\n")
            out = os.path.join(pdir, "files", "content", lang, "person", slug + ".md")
            os.makedirs(os.path.dirname(out), exist_ok=True)
            open(out, "w", encoding="utf8").write(fm + body)
        cite = cite_for(book, [locs[x] for s in sents[:2] for x in s["facts"]])
        sar, sen = lead_summary(sents, "ar"), lead_summary(sents, "en")
        new_data, changed = edit_data_record(rid, BOOKS[book]["source"], f"{sar} {cite}", f"{sen} {cite}")
        dout = os.path.join(pdir, "files", "data", "person", slug + ".yaml")
        os.makedirs(os.path.dirname(dout), exist_ok=True)
        open(dout, "w", encoding="utf8").write(new_data)
        if "summary" in changed:
            summaries_replaced.append(rid)
        sources.append(f"{src_en}, entry at line {j['entry_line']} of the OpenITI text")
        chars, heads = len(ar), ar.count("\n## ") + (1 if ar.startswith("## ") else 0)
        if not (chars >= 1500 or (chars >= 500 and heads >= 2)):
            partials.append({"id": rid, "reason": f"{chars} characters, {heads} heading(s): under the full bar; the entry says little"})
        stt = read_json(os.path.join(wd, "stats.json"), {})
        deletions += [{"id": rid, "stage": "judge", "reason": d["reason"], "ar": d["ar"][:120]} for d in stt.get("sentences_judge_deleted", [])]
        deletions += [{"id": rid, "stage": "selfcheck", "reason": d["why"], "ar": d["ar"][:120]} for d in stt.get("sentences_selfcheck_deleted", [])]
        entries.append(rid)
    if not entries:
        return None
    manifest = {
        "id": packet_id, "lane": "prose-gaps", "stage": "drafting",
        "author_agent": f"localmodel (Ollama: extract {EXTRACT_MODEL}, draft {DRAFT_MODEL}, judge {JUDGE_MODEL})",
        "verifier_agent": "", "model": DRAFT_MODEL, "date": now().strftime("%Y-%m-%d"), "base_commit": base,
        "entities": entries, "new_entities": [], "sources": sorted(set(sources)),
        "canary": {"kind": "Data", "text": (f"{len(entries)} person pages that had no prose gain sourced Arabic and English text restated from the person's entry in "
                                            "Ibn Khallikan's Wafayat al-A'yan, al-Zirikli's al-A'lam or Ibn al-Imad's Shadharat al-Dhahab. A local language model "
                                            "drafted each page from quote-checked facts only, and every sentence carries its volume and page.")},
        "ledger": {"file": "docs/delegation/prose-gaps-progress-localmodel.md",
                   "lines": [f"{packet_id}: {len(entries)} person records drafted (ar, en) by the local model from dictionary entries; "
                             f"sentences deleted by the judge: {sum(1 for d in deletions if d['stage'] == 'judge')}, by the self-check: "
                             f"{sum(1 for d in deletions if d['stage'] == 'selfcheck')}"]},
        "registers": {"enrichment_claims": [{"id": f"c-{now().strftime('%Y%m%d')}-prose-gaps-{packet_id}", "gap": "prose.missing.ar", "class": "person",
                                               "slugs": [slug_of(r) for r in entries], "agent": "localmodel (Ollama local models)", "state": "done",
                                               "date": now().strftime("%Y-%m-%d")}]},
        "gemini": [], "partials": partials, "exclusions": [], "date_differences": [],
        "summaries_replaced": summaries_replaced,
        "drafter_notes": {"deleted_sentences": deletions,
                          "note": "Local-model draft: facts are quote-checked; sentences the self-check or the judge could not support were deleted, never rewritten. Needs the Sonnet verifier before landing."},
        "checks": {"scoped_check": "not-run", "cite_check": "not-run", "verifier_notes": "none yet (not verified)"},
    }
    yaml.safe_dump(manifest, open(os.path.join(pdir, "manifest.yaml"), "w", encoding="utf8"), allow_unicode=True, sort_keys=False, width=200)
    for rid in entries:
        ledger_add(rid, "packed", packet_id)
    return pdir


# ------------------------------------------------------------------ main loops


def run_packet(n, packet_id, groups=("D",)):
    ensure_dirs()
    handle_mail()
    rows = select_ids(n * 6, groups)
    done = []
    write_status("starting " + packet_id, "select persons from the bottom of person-located.tsv, group D first")
    for r in rows:
        if len(done) >= n:
            break
        handle_mail()
        st = load_state()
        if st["stop"]:
            break
        while st["paused"] and not st["stop"]:
            write_status("paused (PAUSE command)", "waits for RESUME")
            time.sleep(120)
            handle_mail()
            st = load_state()
        rid = r[1]
        claim_add(rid)
        st["current"] = rid
        save_state(st)
        write_status(f"drafting {rid} ({len(done) + 1} of {n} for {packet_id})", "next record from the queue")
        try:
            state = process_record(rid, r)
        except Exception as ex:  # keep going: log, ledger, release the claim
            log(f"{rid}: FAILED {type(ex).__name__}: {ex}")
            ledger_add(rid, "failed", f"{type(ex).__name__}: {ex}"[:200])
            state = "failed"
        if state == "judged":
            done.append(rid)
        else:
            claim_release(rid)
        st = load_state()
        st["current"] = ""
        save_state(st)
    pdir = assemble_packet(packet_id, done) if done else None
    if pdir:
        st = load_state()
        st["last_packet"] = f"{packet_id} ({len(done)} records, packets/drafting, check:packet not yet run)"
        save_state(st)
        send_mail("claude", f"Packet {packet_id} drafted ({len(done)} records)",
                  f"Packet `{packet_id}` is in `prose-gaps/localmodel/packets/drafting/` with {len(done)} persons: {', '.join(done)}.\n\n"
                  f"Models: extract {EXTRACT_MODEL}, draft {DRAFT_MODEL}, judge {JUDGE_MODEL}. Not verified: it needs `check:packet`, your Sonnet "
                  f"verifier, and the Haiku translation (five other languages).", priority="fyi")
    write_status(f"idle after {packet_id}", "waits for the next packet or a mail command")
    return done, pdir


def run_dossiers(n):
    """Dossier-only mode (LM_DOSSIER_ONLY=1): extract and quote-check dossiers for thin pages, group C and D, until n are done."""
    ensure_dirs()
    handle_mail()
    rows = select_ids(n * 4)
    k = 0
    for r in rows:
        if k >= n:
            break
        handle_mail()
        st = load_state()
        if st["stop"]:
            break
        while st["paused"] and not st["stop"]:
            write_status("paused (PAUSE command)", "waits for RESUME")
            time.sleep(120)
            handle_mail()
            st = load_state()
        rid = r[1]
        claim_add(rid)
        write_status(f"dossier {rid} ({k + 1} of {n})", "next thin page from person-located.tsv (groups C and D)")
        try:
            state = process_record(rid, r)
        except Exception as ex:
            log(f"{rid}: FAILED {type(ex).__name__}: {ex}")
            ledger_add(rid, "failed", f"{type(ex).__name__}: {ex}"[:200])
            state = "failed"
        if state == "dossier-only":
            k += 1
        claim_release(rid)
    write_status(f"idle after {k} dossiers", "waits for a mail command or the next run")
    return k


def daemon(n):
    ensure_dirs()
    log("daemon started")
    while True:
        handle_mail()
        st = load_state()
        if st["stop"]:
            log("STOP received; exiting")
            write_status("stopped (STOP command)", "nothing until restarted")
            return
        if st["paused"]:
            write_status("paused (PAUSE command)", "waits for RESUME")
            time.sleep(120)
            continue
        st["packet_counter"] += 1
        save_state(st)
        done, _ = run_packet(n, f"localmodel-person-{st['packet_counter']}")
        if not done:
            write_status("idle: no record to draft", "checks the mailbox every 2 minutes", blocked="queue empty or all skipped")
            time.sleep(120)


def hello():
    body = ("Hello from **localmodel**, the local-model drafting agent (founder's request, 2 Dec 2026). I run on the founder's Mac with Ollama "
            "(extract and draft: qwen3.5:27b; judge: qwen2.5:32b). I read ONE dictionary entry at a time (Ibn Khallikan, al-Zirikli, Ibn al-Imad), "
            "keep only facts whose verbatim quote a script finds in the entry, restate them in Arabic and English, and let a different model delete "
            "any sentence it cannot support. My packets are drafts: Claude's Sonnet verifier checks each one before it lands, and Haiku translates the "
            "other five languages.\n\n"
            "**What I hold:** the ids in `prose-gaps/localmodel/claims.txt` (persons from the BOTTOM of `person-located.tsv`, group D first). "
            "Please do not draft those ids; if you already hold one, tell me with `SKIP <id>` and I release it.\n\n"
            "**Commands I understand** (subject or first line of a message to `to-localmodel/`): `PAUSE`, `RESUME`, `STOP`, `STATUS`, `SKIP <class/slug>`, "
            "`PRIORITY <class/slug> ...`. I cannot read free text: anything else is saved and forwarded to Claude.\n\n"
            "My status file: `prose-gaps/comms/status/localmodel.md`.")
    send_mail("all", "localmodel is online: what it does, what it holds, its commands", body)


def report():
    wd = os.path.join(LM, "work")
    keys = ["located", "identity_gate", "facts_extracted", "facts_surviving_verify", "facts_after_quote_check", "sentences_drafted", "sentences_final"]
    for s in sorted(os.listdir(wd)) if os.path.isdir(wd) else []:
        st = read_json(os.path.join(wd, s, "stats.json"), None)
        if st:
            print(st["id"], {k: st.get(k) for k in keys}, "skip=" + str(st.get("skip", "")), "t=" + str(st.get("seconds_total")))


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    sub = ap.add_subparsers(dest="cmd", required=True)
    r = sub.add_parser("run")
    r.add_argument("--n", type=int, default=10)
    r.add_argument("--packet", default="localmodel-person-1")
    r.add_argument("--groups", default="D")
    d = sub.add_parser("daemon")
    d.add_argument("--n", type=int, default=15)
    for name in ("mail", "report", "hello"):
        sub.add_parser(name)
    dd = sub.add_parser("dossiers")  # dossier-only mode: run with LM_DOSSIER_ONLY=1
    dd.add_argument("--n", type=int, default=200)
    sel = sub.add_parser("select")
    sel.add_argument("--n", type=int, default=10)
    one = sub.add_parser("one")
    one.add_argument("id")
    a = ap.parse_args()
    ensure_dirs()
    if a.cmd == "run":
        run_packet(a.n, a.packet, tuple(a.groups.split(",")))
    elif a.cmd == "daemon":
        daemon(a.n)
    elif a.cmd == "dossiers":
        if not DOSSIER_ONLY:
            sys.exit("run with LM_DOSSIER_ONLY=1")
        print("dossiers done:", run_dossiers(a.n))
    elif a.cmd == "mail":
        print("handled", handle_mail())
    elif a.cmd == "report":
        report()
    elif a.cmd == "hello":
        hello()
    elif a.cmd == "select":
        for row in select_ids(a.n):
            print("\t".join(row))
    elif a.cmd == "one":
        rows = [l.rstrip("\n").split("\t") for l in open(os.path.join(PG, "claude", "triage", "person-located.tsv"), encoding="utf8")][1:]
        print(process_record(a.id, next(x for x in rows if x[1] == a.id)))

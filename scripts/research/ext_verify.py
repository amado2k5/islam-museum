#!/usr/bin/env python3
"""ext_verify.py: the external-verifier route (founder instruction, 5 Dec 2026): Gemini and ChatGPT, in the Mac browser, one request at a time.

A packet that needs outside verification carries <packet>/verification/items.tsv with the columns
    item <TAB> museum_text <TAB> source_text
(museum_text: the museum's new Arabic sentence(s); source_text: ONLY the minimal source sentence(s) that should support it, at most 150
words per item; never a whole page). Nothing under verification/ enters git (packets live on the microSD).

  python3 scripts/research/ext_verify.py build  <packet dir> [--max-chars 6000]
        writes verification/req-<n>.txt (each at most 6000 characters, the fixed instruction first, then numbered items) and
        verification/requests.json (which items are in which request)
  python3 scripts/research/ext_verify.py record <packet dir> <gemini|chatgpt> <n> <answer file>
        saves the answer verbatim as verification/<verifier>-<n>.json (+ the request as <verifier>-<n>-request.txt) and checks that it parses
  python3 scripts/research/ext_verify.py decide <packet dir>
        applies the decision rule per item: passes only if BOTH verifiers answer supported:true, empty unsupported_claims, empty
        wrong_names_dates_numbers and rules_in_the_museum_voice:false; prints pass / flagged (with the flagging verifier and the fix) /
        missing, writes verification/decision.tsv and counts for the manifest's verifier_notes
  python3 scripts/research/ext_verify.py reask  <packet dir> <gemini|chatgpt>
        writes verification/reask-<verifier>-<k>.txt: a request holding only the items that verifier flagged, with the fix applied to the
        museum text (verification/fixes.tsv: item <TAB> fixed_text), for the at most two re-asks
"""
import json
import os
import re
import sys

PREAMBLE = (
    "You are checking sentences for a free, neutral museum of Islam. For each numbered item below you get the museum's new Arabic "
    "sentence(s) and, beside them, the minimal source sentence(s) that should support them. The source text is given only as evidence "
    "for your check. Answer in JSON only, a list with one object per item: "
    "{\"item\": <id>, \"supported\": true|false, \"unsupported_claims\": [...], \"wrong_names_dates_numbers\": [...], "
    "\"rules_in_the_museum_voice\": true|false (does the sentence itself state an obligation, prohibition, grading or ruling as the "
    "museum's own judgment rather than attributing it to the source), \"fix\": \"<suggested corrected sentence or empty>\"}. "
    "Do not add facts that are not in the source text I gave you. Where an item gives a source reference (work, author, volume, page), the museum sentence may attribute the statement to that work and author, and you should treat that attribution as given. If you cannot tell, say supported:false. No text outside the JSON. "
)
VERIFIERS = ("gemini", "chatgpt")


def vdir(packet):
    d = os.path.join(packet, "verification")
    os.makedirs(d, exist_ok=True)
    return d


def read_items(packet):
    p = os.path.join(vdir(packet), "items.tsv")
    items = []
    for line in open(p, encoding="utf-8").read().splitlines():
        if not line.strip() or line.startswith("#"):
            continue
        c = line.split("\t")
        if len(c) < 3:
            sys.exit("bad row in items.tsv: " + line[:80])
        if len(c[2].split()) > 150:
            sys.exit("source_text over 150 words for item " + c[0])
        items.append({"item": c[0], "museum": c[1], "source": c[2], "ref": c[3] if len(c) > 3 else ""})
    return items


def block(i, it):
    one = lambda t: " ".join(str(t).split())  # single line: a newline typed into a chat box would send the message early
    ref = ("Source reference (the work, author, volume and page the source text is taken from; the museum may attribute a statement to this work and author): %s " % one(it["ref"])) if it.get("ref") else ""
    return "%d. [id %s] Museum sentence: %s %sSource text: %s " % (i, it["item"], one(it["museum"]), ref, one(it["source"]))


def build(packet, max_chars=6000):
    items = read_items(packet)
    d = vdir(packet)
    reqs, cur, cur_ids, n = [], PREAMBLE, [], 1
    for it in items:
        b = block(len(cur_ids) + 1, it)
        if len(cur_ids) and len(cur) + len(b) > max_chars:
            reqs.append((n, cur, cur_ids))
            n += 1
            cur, cur_ids = PREAMBLE, []
            b = block(1, it)
        cur += b
        cur_ids.append(it["item"])
    if cur_ids:
        reqs.append((n, cur, cur_ids))
    meta = {}
    for n, text, ids in reqs:
        open(os.path.join(d, "req-%d.txt" % n), "w", encoding="utf-8").write(text)
        meta[n] = ids
    json.dump(meta, open(os.path.join(d, "requests.json"), "w"), ensure_ascii=False, indent=1)
    print("%d items -> %d requests (max %d chars each)" % (len(items), len(reqs), max(len(t) for _, t, _ in reqs) if reqs else 0))


def parse_answer(text):
    m = re.search(r"\[.*\]", text, re.S)
    if not m:
        raise ValueError("no JSON list found in the answer")
    data = json.loads(m.group(0))
    if not isinstance(data, list):
        raise ValueError("answer is not a list")
    return data


def record(packet, verifier, n, answer_file):
    if verifier not in VERIFIERS:
        sys.exit("verifier must be gemini or chatgpt")
    d = vdir(packet)
    text = open(answer_file, encoding="utf-8").read()
    parse_answer(text)
    open(os.path.join(d, "%s-%s.json" % (verifier, n)), "w", encoding="utf-8").write(text)
    req = os.path.join(d, "req-%s.txt" % n)
    if os.path.exists(req):
        open(os.path.join(d, "%s-%s-request.txt" % (verifier, n)), "w", encoding="utf-8").write(open(req, encoding="utf-8").read())
    print("recorded", verifier, n)


def answers(packet):
    d = vdir(packet)
    out = {v: {} for v in VERIFIERS}
    for f in sorted(os.listdir(d)):
        m = re.match(r"(gemini|chatgpt)-([\w-]+)\.json$", f)
        if not m:
            continue
        try:
            for a in parse_answer(open(os.path.join(d, f), encoding="utf-8").read()):
                out[m.group(1)][str(a.get("item"))] = a  # later answers (re-asks) overwrite earlier ones
        except Exception as e:
            print("unreadable", f, e)
    return out


def clean(a):
    return (a.get("supported") is True and not a.get("unsupported_claims") and not a.get("wrong_names_dates_numbers")
            and a.get("rules_in_the_museum_voice") is False)


def decide(packet):
    items = [it["item"] for it in read_items(packet)]
    ans = answers(packet)
    rows, counts = [], {"pass": 0, "flagged": 0, "missing": 0}
    for it in items:
        have = {v: ans[v].get(it) for v in VERIFIERS}
        if not all(have.values()):
            status, who, fix = "missing", ",".join(v for v in VERIFIERS if not have[v]), ""
        else:
            bad = [v for v in VERIFIERS if not clean(have[v])]
            status, who = ("pass", "") if not bad else ("flagged", ",".join(bad))
            fix = " | ".join(str(have[v].get("fix") or "") for v in bad if have[v].get("fix"))
        counts[status] += 1
        rows.append((it, status, who, fix))
    with open(os.path.join(vdir(packet), "decision.tsv"), "w", encoding="utf-8") as f:
        f.write("item\tstatus\tverifier\tfix\n")
        for r in rows:
            f.write("\t".join(r) + "\n")
    print(json.dumps(counts), "of", len(items), "items; first-pass pass rate %.0f%%" % (100 * counts["pass"] / max(len(items), 1)))


def reask(packet, verifier):
    d = vdir(packet)
    items = {it["item"]: it for it in read_items(packet)}
    fixes = {}
    fp = os.path.join(d, "fixes.tsv")
    if os.path.exists(fp):
        for line in open(fp, encoding="utf-8").read().splitlines():
            c = line.split("\t")
            if len(c) >= 2:
                fixes[c[0]] = c[1]
    ans = answers(packet)[verifier]
    flagged = [i for i, a in ans.items() if i in items and not clean(a)]
    if not flagged:
        print("nothing flagged by", verifier)
        return
    k = len([f for f in os.listdir(d) if re.match(r"reask-%s-\d+-1\.txt$" % verifier, f)]) + 1
    parts, cur, ids = [], PREAMBLE, []
    for i in flagged:
        it = dict(items[i])
        it["museum"] = fixes.get(i, it["museum"])
        b = block(len(ids) + 1, it)
        if ids and len(cur) + len(b) > 6000:
            parts.append((cur, ids))
            cur, ids = PREAMBLE, []
            b = block(1, it)
        cur += b
        ids.append(i)
    parts.append((cur, ids))
    for n, (text, pid) in enumerate(parts, 1):
        open(os.path.join(d, "reask-%s-%d-%d.txt" % (verifier, k, n)), "w", encoding="utf-8").write(text)
    print("re-ask %d for %s: %d items in %d requests (reask-%s-%d-<n>.txt; record each answer as name reask%d-<n>)" % (k, verifier, len(flagged), len(parts), verifier, k, k))


if __name__ == "__main__":
    a = sys.argv[1:]
    if len(a) >= 2 and a[0] == "build":
        build(a[1], int(a[a.index("--max-chars") + 1]) if "--max-chars" in a else 6000)
    elif len(a) >= 5 and a[0] == "record":
        record(a[1], a[2], a[3], a[4])
    elif len(a) >= 2 and a[0] == "decide":
        decide(a[1])
    elif len(a) >= 3 and a[0] == "reask":
        reask(a[1], a[2])
    else:
        print(__doc__)

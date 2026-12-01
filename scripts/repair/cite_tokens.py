#!/usr/bin/env python3
"""Repair {cite:...} tokens that machine translation broke inside the language blocks of data records.

Lane prose-gaps, track 0 (plan docs/delegation/prose-gaps-plan.md, approved dec-20261201-477).

Machine translation turned tokens such as {cite:tabari-tarikh-abu-al-fadl j.6 p.454} into
{alıntı:Tabari-tarikh-abu-al-Fadl j.6 s.454}, {حوالہ: ...}, {cita:...}, {kutip:...}: the keyword, and often
the source slug, were translated. The renderer then shows them as raw text and the citation is lost.

For every language block of a data record (a mapping whose keys are language codes: summary, label, an
exhibit room's title and body, and so on), the tokens of each translated string are restored from the
string it was translated from: Urdu, Turkish and Indonesian from Arabic, French and Spanish from English
(docs/language.md), falling back to the other one when the pivot has no tokens.

  * Same number of tokens as the reference: token i becomes reference token i.
  * Different number: each broken token is matched to the reference token with the same source slug
    (compared without case, accents and punctuation) and the same anchor digits; a token that matches
    nothing is left as it is and the string is listed for re-translation.
  * A token that is already a valid {cite:<slug> ...} whose slug names an existing source record is kept.

The file is edited as text (only the broken token substrings are replaced), so YAML layout, quoting and
comments stay exactly as they were. A file whose replacement cannot be done unambiguously is not touched
and is listed.

  python3 scripts/repair/cite_tokens.py            report only
  python3 scripts/repair/cite_tokens.py --write    repair the files
  python3 scripts/repair/cite_tokens.py --list-out <path>   also write the strings left for re-translation
"""
import argparse
import difflib
import os
import re
import sys
import unicodedata

import yaml

LANGS = ("ar", "en", "ur", "fr", "es", "tr", "id")
PIVOT = {"ur": "ar", "tr": "ar", "id": "ar", "fr": "en", "es": "en"}
# any brace token with a short keyword before a colon (ASCII or full-width), as MT leaves them
TOKEN = re.compile(r"\{[^{}:：\n]{1,25}[:：][^{}\n]*\}")
VALID = re.compile(r"^\{cite:([a-z0-9-]+)(?:\s[^}]*)?\}$")


def fold(s):
    s = unicodedata.normalize("NFKD", s)
    s = "".join(c for c in s if not unicodedata.combining(c)).lower()
    s = s.replace("ı", "i")
    return re.sub(r"[^a-z0-9]+", "", s)


def parts(tok):
    """(folded source-slug head, every number in the token as ASCII) of a token, valid or broken."""
    body = re.split(r"[:：]", tok[1:-1], maxsplit=1)[1].strip()
    head = re.split(r"[\s,،]", body, maxsplit=1)[0]
    nums = [str(int(n)) for n in re.findall(r"\d+", body)]
    return fold(head), nums


def ref_tokens(s, known):
    toks = TOKEN.findall(s or "")
    ok = toks and all(VALID.match(t) and VALID.match(t).group(1) in known for t in toks)
    return toks if ok else None


def plan_string(target, ref, known):
    """Return (list of (broken, fixed), unresolved count) for one translated string."""
    toks = TOKEN.findall(target)
    if not toks:
        return [], 0

    def good(t):
        m = VALID.match(t)
        return bool(m) and m.group(1) in known

    bad = [i for i, t in enumerate(toks) if not good(t)]
    if not bad:
        return [], 0
    rparts = [parts(r) for r in ref]
    fixes, unresolved = [], 0
    for i in bad:
        h, d = parts(toks[i])
        # first, the one reference token with exactly the same numbers and a like slug (survives MT
        # reordering two citations of the same source with different pages)
        exact = {r for r, (rh, rd) in zip(ref, rparts)
                 if d and d == rd and (not h or not rh or difflib.SequenceMatcher(None, h, rh).ratio() >= 0.5)}
        if len(exact) == 1:
            fixes.append((toks[i], exact.pop()))
            continue
        if len(toks) == len(ref):  # same count: the token in the same place, if it plausibly is the one
            rh, rd = rparts[i]
            sim = difflib.SequenceMatcher(None, h, rh).ratio() if h and rh else 0.0
            # same anchor numbers, a similar slug, the reference numbers all present (MT may add a stray
            # number, as Urdu "ص۱۱۔ 224-225" for "p. 224-225"), or a single citation on each side
            if d == rd or sim >= 0.5 or (rd and set(rd) <= set(d)) or len(ref) == 1 or (not h and not d and not rd):
                fixes.append((toks[i], ref[i]))
                continue
        cands = []
        for r, (rh, rd) in zip(ref, rparts):
            sim = difflib.SequenceMatcher(None, h, rh).ratio() if h and rh else 0.0
            same = bool(d) and d == rd
            subset = bool(rd) and set(rd) <= set(d)
            if same or subset or sim >= 0.75:
                cands.append((sim + (1.0 if same else 0.5 if subset else 0.0), r))
        cands.sort(reverse=True)
        if cands and (len(cands) == 1 or cands[0][0] > cands[1][0] or cands[0][1] == cands[1][1]):
            fixes.append((toks[i], cands[0][1]))
        else:
            unresolved += 1
    return fixes, unresolved


def blocks(node, path=()):
    """Yield (path, mapping) for every language block in a parsed record."""
    if isinstance(node, dict):
        keys = [k for k in node if k in LANGS and isinstance(node[k], str)]
        if len(keys) >= 2:
            yield path, node
        for k, v in node.items():
            yield from blocks(v, path + (str(k),))
    elif isinstance(node, list):
        for i, v in enumerate(node):
            yield from blocks(v, path + (str(i),))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--write", action="store_true")
    ap.add_argument("--list-out")
    ap.add_argument("--root", default="data")
    a = ap.parse_args()
    known = {f[:-5] for f in os.listdir(os.path.join(a.root, "source")) if f.endswith(".yaml")}
    stats = {"files_seen": 0, "files_fixed": 0, "tokens_fixed": 0, "strings_left": 0, "files_skipped": 0}
    by_lang, left, skipped = {}, [], []
    for dp, _, fs in os.walk(a.root):
        for f in sorted(fs):
            if not f.endswith(".yaml"):
                continue
            if f.startswith("quran-") and os.path.basename(dp) == "passage":
                continue  # Qur'an passage records are frozen
            p = os.path.join(dp, f)
            raw = open(p, encoding="utf8").read()
            if "{" not in raw or not TOKEN.search(raw):
                continue
            try:
                doc = yaml.safe_load(raw)
            except Exception:
                continue
            stats["files_seen"] += 1
            mapping, conflict, need = {}, False, {}
            for path, blk in blocks(doc):
                for lang, pivot in PIVOT.items():
                    tgt = blk.get(lang)
                    if not isinstance(tgt, str) or not TOKEN.search(tgt):
                        continue
                    other = "en" if pivot == "ar" else "ar"
                    ref = ref_tokens(blk.get(pivot), known) or ref_tokens(blk.get(other), known)
                    if not ref:
                        bad = [t for t in TOKEN.findall(tgt) if not (VALID.match(t) and VALID.match(t).group(1) in known)]
                        if bad:
                            left.append(f"{p}\t{'.'.join(path)}.{lang}\tno valid reference tokens")
                            stats["strings_left"] += 1
                        continue
                    fixes, unresolved = plan_string(tgt, ref, known)
                    if unresolved:
                        left.append(f"{p}\t{'.'.join(path)}.{lang}\t{unresolved} token(s) unmatched")
                        stats["strings_left"] += 1
                    for broken, fixed in fixes:
                        if mapping.setdefault(broken, fixed) != fixed:
                            conflict = True
                        need[broken] = need.get(broken, 0) + 1
                        by_lang[lang] = by_lang.get(lang, 0) + 1
            if not mapping:
                continue
            # every broken token must appear in the raw text exactly as often as in the parsed strings
            if conflict or any(raw.count(b) != n for b, n in need.items()):
                skipped.append(p)
                stats["files_skipped"] += 1
                continue
            new = raw
            for broken, fixed in mapping.items():
                new = new.replace(broken, fixed)
            try:
                yaml.safe_load(new)
            except Exception:
                skipped.append(p)
                stats["files_skipped"] += 1
                continue
            stats["files_fixed"] += 1
            stats["tokens_fixed"] += sum(need.values())
            if a.write:
                open(p, "w", encoding="utf8").write(new)
    print(("repaired" if a.write else "would repair"), stats)
    print("tokens by language:", dict(sorted(by_lang.items())))
    if skipped:
        print(f"files skipped (ambiguous text replacement): {len(skipped)}")
        for s in skipped[:20]:
            print("  ", s)
    if a.list_out:
        with open(a.list_out, "w", encoding="utf8") as fh:
            fh.write("# strings left for re-translation: file<TAB>field<TAB>reason\n")
            fh.write("\n".join(left + [f"{s}\t-\tskipped: ambiguous replacement" for s in skipped]) + "\n")
        print(f"left for re-translation: {len(left)} strings, {len(skipped)} files -> {a.list_out}")
    return 0


if __name__ == "__main__":
    sys.exit(main())

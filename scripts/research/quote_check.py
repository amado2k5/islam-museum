#!/usr/bin/env python3
"""Check that every quoted fact in a prose-gaps dossier is really in its source text (lane prose-gaps, dec-20261201-477).

The chain that replaces a human reader: the source text on the harvest drive -> the dossier (each fact with a short
verbatim quote and the path of the text it came from) -> the prose (checked against the dossier by the judge). This
script checks the first link: each `quote` must occur in `text_file` (a path under the harvest root), after
normalising both sides (Arabic diacritics and tatweel removed, alef, ya, ta marbuta and hamza forms unified, Latin
lower-cased and accents removed, punctuation and spacing ignored). A quote that matches nothing at 85% or more of its
length fails.

Dossier format (YAML), one file per record:

  id: person/abu-al-zinad
  facts:
    - fact: "He died in Baghdad in 131 AH."
      source: source/al-aalam
      loc: "vol. 4 p. 85"
      text_file: extracted/alam-zirikli-openiti/<file>      # relative to the harvest root; omit for web sources
      quote: "توفي ببغداد سنة 131"                          # at most 25 words, verbatim from text_file
      url: ""                                               # for web sources

  python3 scripts/research/quote_check.py <dossier.yaml | dossier dir> [...]
Exit status 1 when any fact fails or carries neither a quote with text_file nor a url.
"""
import difflib
import os
import re
import sys
import unicodedata

import yaml

HARVEST = os.environ.get("HARVEST", "/Volumes/exmicroSD/islam-museum-harvest")
_cache = {}


def norm(s):
    s = unicodedata.normalize("NFKD", s or "")
    s = "".join(c for c in s if not unicodedata.combining(c))
    s = s.replace("ـ", "")
    for a, b in (("أ", "ا"), ("إ", "ا"), ("آ", "ا"), ("ٱ", "ا"), ("ى", "ي"), ("ة", "ه"), ("ؤ", "و"), ("ئ", "ي"), ("ی", "ي"), ("ک", "ك")):
        s = s.replace(a, b)
    s = re.sub(r"[^\w]+", " ", s.lower())
    return re.sub(r"\s+", " ", s).strip()


def text_of(path):
    if path not in _cache:
        full = path if os.path.isabs(path) else os.path.join(HARVEST, path)
        if os.path.isdir(full):
            parts = []
            for dp, _, fs in os.walk(full):
                for f in sorted(fs):
                    if f.endswith((".txt", ".md", "-ara1", "-ara2", ".mARkdown")) or "." not in f:
                        try:
                            parts.append(open(os.path.join(dp, f), encoding="utf8", errors="ignore").read())
                        except OSError:
                            pass
            _cache[path] = norm("\n".join(parts))
        elif os.path.exists(full):
            _cache[path] = norm(open(full, encoding="utf8", errors="ignore").read())
        else:
            _cache[path] = None
    return _cache[path]


def found(quote, text):
    q = norm(quote)
    if not q:
        return False
    if q in text:
        return True
    # fuzzy: anchor on the quote's longest word, compare windows around each occurrence
    words = sorted(q.split(), key=len, reverse=True)
    anchor = words[0] if words else ""
    if len(anchor) < 3:
        return False
    for m in re.finditer(re.escape(anchor), text):
        lo, hi = max(0, m.start() - len(q)), min(len(text), m.end() + len(q))
        sm = difflib.SequenceMatcher(None, q, text[lo:hi], autojunk=False)
        if sum(b.size for b in sm.get_matching_blocks()) >= 0.85 * len(q):
            return True
    return False


def check(path):
    d = yaml.safe_load(open(path, encoding="utf8")) or {}
    bad = []
    for i, f in enumerate(d.get("facts") or []):
        if not isinstance(f, dict):
            bad.append((i, "not a mapping"))
            continue
        q, tf, url = f.get("quote"), f.get("text_file"), f.get("url")
        if q and tf:
            t = text_of(tf)
            if t is None:
                bad.append((i, f"text_file not found: {tf}"))
            elif not found(q, t):
                bad.append((i, f"quote not in {tf}: {str(q)[:60]}"))
        elif not url:
            bad.append((i, "neither quote+text_file nor url"))
    return d.get("id", path), len(d.get("facts") or []), bad


def main():
    files = []
    for a in sys.argv[1:]:
        if os.path.isdir(a):
            files += [os.path.join(dp, f) for dp, _, fs in os.walk(a) for f in fs if f.endswith(".yaml")]
        else:
            files.append(a)
    if not files:
        print(__doc__)
        return 2
    total = failed = 0
    for f in sorted(files):
        rid, n, bad = check(f)
        total += n
        failed += len(bad)
        print(f"{'FAIL' if bad else 'PASS'} {rid}: {n} facts, {len(bad)} failing")
        for i, why in bad:
            print(f"   fact {i}: {why}")
    print(f"{len(files)} dossiers, {total} facts, {failed} failing")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())

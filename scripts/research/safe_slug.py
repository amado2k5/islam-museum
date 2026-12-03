#!/usr/bin/env python3
"""safe_slug(): never mint an id whose slug is a Windows device name (founder instruction of the laptop lane, 3 Dec 2026).

`nul`, `con`, `aux`, `prn`, `com0`-`com9`, `lpt0`-`lpt9` (and COM/LPT with a superscript digit) cannot be a file name on
Windows, with or without an extension: data/place/nul.yaml broke every plain Windows checkout until it was renamed
place/nul-lamta. Because every entity is a file named after its slug, a slug that is reserved must get a qualifier.

    safe_slug("con")                    -> "con-x"
    safe_slug("nul", "lamta")           -> "nul-lamta"     (a meaningful qualifier chosen by the caller)
    safe_slug("nul-lamta")              -> "nul-lamta"     (unchanged)

The plain name is NOT lost: the entity keeps the reserved id in `aliases` (aliases are only ids inside the file, never
file names), and the site turns every alias into a redirect, so the real-world name still resolves. Mirror: scripts/lib/safe-slug.ts.
"""
import re
import sys

RESERVED = re.compile(r"^(con|prn|aux|nul|com[0-9¹²³]|lpt[0-9¹²³])$", re.I)


def is_reserved(slug):
    """True when the slug, or its base name before any dot, is a Windows device name."""
    return bool(RESERVED.match(slug.split(".")[0]))


def safe_slug(slug, qualifier="x"):
    """The slug itself, or `<slug>-<qualifier>` when it is reserved. Keep the plain slug as an alias of the entity."""
    return f"{slug}-{qualifier}" if is_reserved(slug) else slug


if __name__ == "__main__":
    for s in sys.argv[1:]:
        print(safe_slug(s))

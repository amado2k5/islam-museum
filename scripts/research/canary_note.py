#!/usr/bin/env python3
"""Release notes as files of their own under canary.d/, written from Python.

The format has one definition, scripts/lib/canary.ts (parseNote reads a note, renderNote writes one; rule set
docs/engineering/15-release-notes-and-versioning.md, guide canary.d/README.md). The landers are Python, so this
module writes the same bytes as renderNote and then asks the reader itself, `scripts/canary.ts check` (the check
that `npm run validate` runs), whether the folder can be read. scripts/canary-writers.test.ts holds the two
together: the same bytes as renderNote, no problem from parseNote, the same list of kinds.

A note that cannot be read stops `npm run validate` and the site build for everyone, so nothing here writes a
note it has not checked, and nothing here writes over a note that exists. Nothing here opens CANARY.md: only the
fold (`npm run canary:fold`) writes that file.

Standard library only. Used by land_train.py (one note per packet) and pr_land.py (the check before a push).
"""
import datetime
import hashlib
import os
import re
import subprocess

# The kinds of scripts/lib/canary.ts (CANARY_KINDS), in the order the release notes print them.
KINDS = ("Added", "Changed", "Fixed", "Removed", "Performance", "Tests", "Data", "Breaking", "Rolled back")
BUMPS = ("patch", "minor", "major")
NOTES_DIR = "canary.d"
# NOTE_NAME of scripts/lib/canary.ts: <date>-<slug>.md, the slug in lower-case letters, digits and hyphens, 3 to 80.
NOTE_NAME = re.compile(r"^(\d{4}-\d{2}-\d{2})-([a-z0-9][a-z0-9-]{2,79})\.md$")
# What JavaScript's \s matches: renderNote turns every run of it into one space, so an entry is one line.
_JS_SPACE = re.compile("[\t\n\x0b\x0c\r    -     　﻿]+")
_PROBLEM_LINE = re.compile(r"^\s+" + re.escape(NOTES_DIR) + r"/([^:]+): (.*)$")


def clean(text):
    """An entry's text as renderNote writes it: runs of white space become one space, none at either end."""
    return _JS_SPACE.sub(" ", str(text)).strip(" ")


def kind_of(word):
    """The kind a manifest names, matched without regard to case; None when it is not one of the kinds."""
    w = clean(word).lower()
    for k in KINDS:
        if k.lower() == w:
            return k
    return None


def render(entries, bump=None):
    """The text of a note for (kind, text) entries: the same bytes as renderNote of scripts/lib/canary.ts."""
    if bump is not None and bump not in BUMPS:
        raise ValueError("bump must be one of %s, got %r" % (", ".join(BUMPS), bump))
    groups = {}
    for kind, text in entries:
        if kind not in KINDS:
            raise ValueError("%r is not a kind; use one of %s" % (kind, ", ".join(KINDS)))
        line = clean(text)
        if not line:
            raise ValueError("an entry is empty")
        groups.setdefault(kind, []).append(line)
    if not groups:
        raise ValueError("a note needs at least one entry")
    body = "\n\n".join("### %s\n%s" % (k, "\n".join("- " + s for s in groups[k])) for k in KINDS if k in groups)
    return ("---\nbump: %s\n---\n" % bump if bump else "") + body + "\n"


def slug_of(words, limit=80):
    """Lower-case letters, digits and hyphens from free words; may be empty."""
    return re.sub(r"[^a-z0-9]+", "-", str(words).lower()).strip("-")[:limit].rstrip("-")


def today():
    return datetime.date.today().isoformat()


def packet_note_name(date, packet_id, text):
    """<date>-<packet id>-<8 hex digits>.md for the note of one packet.

    The digits are the start of the SHA-1 of the id as the manifest writes it and the text of the note. Two packets
    with different ids, or one packet whose text changed, never share a name; two landers that write the same name
    have written the same bytes, which git merges without a conflict.
    """
    digest = hashlib.sha1((str(packet_id) + "\n" + text).encode("utf8")).hexdigest()[:8]
    name = "%s-%s-%s.md" % (date, slug_of(packet_id, 71) or "packet", digest)
    if not NOTE_NAME.match(name):
        raise ValueError("cannot name a release note %r" % name)
    return name


def write_note(root, name, text):
    """Write canary.d/<name> and return (path from the root, True when this call created the file).

    A note is never written over: a file of that name with the same bytes is left as it is, and one with other
    content raises FileExistsError.
    """
    if not NOTE_NAME.match(name):
        raise ValueError("%r is not <YYYY-MM-DD>-<slug>.md" % name)
    folder = os.path.join(root, NOTES_DIR)
    os.makedirs(folder, exist_ok=True)
    path = os.path.join(folder, name)
    rel = NOTES_DIR + "/" + name
    data = text.encode("utf8")
    try:
        with open(path, "xb") as fh:
            fh.write(data)
        return rel, True
    except FileExistsError:
        with open(path, "rb") as fh:
            if fh.read() == data:
                return rel, False
        raise FileExistsError("%s exists with other content; a note is never overwritten" % rel)


def check_folder(root="."):
    """Ask the one reader of the format whether canary.d/ is in order: `scripts/canary.ts check`.

    Returns a dict: ran (the check could run), ok (it ran and found nothing), problems ({file name: [what is
    wrong]}) and output (what it printed). Run from the root of a checkout that has node_modules.
    """
    try:
        r = subprocess.run(["node", "--import", "tsx", "scripts/canary.ts", "check"], cwd=root, capture_output=True, encoding="utf8", errors="replace")
    except OSError as e:
        return {"ran": False, "ok": False, "problems": {}, "output": "node could not be started: %s" % e}
    output = ((r.stdout or "") + (r.stderr or "")).strip()
    if r.returncode == 0:
        return {"ran": True, "ok": True, "problems": {}, "output": output}
    problems = {}
    for line in (r.stderr or "").splitlines():
        m = _PROBLEM_LINE.match(line)
        if m:
            problems.setdefault(m.group(1), []).append(m.group(2))
    # The tool names every problem it finds; a failure that names none is the tool itself not running.
    return {"ran": bool(problems), "ok": False, "problems": problems, "output": output}


def write_packet_notes(root, packets, date=None):
    """One note per packet, checked before the lander commits anything.

    packets: (key, packet id, kind, text) for each packet that has a release note; the key is whatever the caller
    tells its packets apart by. Returns (notes, refused, trouble):
      notes    {key: path of its note from the root} for the packets whose note stands;
      refused  {key: reason} for the packets that get none (an unknown kind, an empty entry, a name that is taken
               by other content, a note the reader cannot read); such a note is removed again;
      trouble  None, or what else is wrong with canary.d/ that is not this call's doing.
    When the check itself cannot run, every note this call wrote is removed and notes is None: apply nothing.
    """
    date = date or today()
    notes, refused, fresh = {}, {}, set()
    for key, packet_id, kind, text in packets:
        k = kind_of(kind)
        if not k:
            refused[key] = "canary.kind %r is not one of %s" % (kind, ", ".join(KINDS))
            continue
        try:
            body = render([(k, text)])
            rel, created = write_note(root, packet_note_name(date, packet_id, body), body)
        except (ValueError, OSError) as e:
            refused[key] = "its release note could not be written: %s" % e
            continue
        notes[key] = rel
        if created:
            fresh.add(rel)

    def take_back(rel):
        if rel in fresh:  # only a file this call created; a note that was there before is not ours to remove
            os.remove(os.path.join(root, rel))
            fresh.discard(rel)

    if not notes:
        return notes, refused, None
    res = check_folder(root)
    if res["ok"]:
        return notes, refused, None
    if not res["ran"]:
        for rel in list(notes.values()):
            take_back(rel)
        return None, refused, "the release notes check (scripts/canary.ts check) could not run, so no note was written:\n" + res["output"]
    mine = {os.path.basename(rel): key for key, rel in notes.items()}
    others = []
    for name, whys in res["problems"].items():
        if name in mine:
            key = mine[name]
            take_back(notes.pop(key))
            refused[key] = "its release note cannot be read: " + "; ".join(whys)
        else:
            others.extend("%s/%s: %s" % (NOTES_DIR, name, w) for w in whys)
    trouble = ("canary.d/ has problems that are not from these packets (npm run validate will stop on them):\n  " + "\n  ".join(others)) if others else None
    return notes, refused, trouble


def main(argv):
    """For the tests: print the kinds, or render entries given as JSON on standard input."""
    import json
    import sys
    if argv[:1] == ["kinds"]:
        print(json.dumps(list(KINDS)))
        return 0
    if argv[:1] == ["render"]:
        out = []
        for case in json.loads(sys.stdin.buffer.read().decode("utf8")):  # bytes in, escaped JSON out: no locale in between
            text = render([tuple(e) for e in case["entries"]], case.get("bump"))
            out.append({"text": text, "name": packet_note_name(case["date"], case["packet"], text) if "packet" in case else None})
        print(json.dumps(out))
        return 0
    print(__doc__)
    return 2


if __name__ == "__main__":
    import sys
    sys.exit(main(sys.argv[1:]))

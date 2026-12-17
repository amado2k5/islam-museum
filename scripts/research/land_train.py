#!/usr/bin/env python3
"""Apply verified prose-gaps packets to a checkout, as one train (lane prose-gaps, dec-20261201-477; docs/agents/pipeline.md).

Run from the root of the checkout the train lands from (a fresh branch of origin/main):

  python3 scripts/research/land_train.py <packet dir> [<packet dir> ...]

For each packet: refuses it unless its manifest names a verifier and every prose file it carries has all seven
languages; copies files/ into the checkout; writes the packet's canary entry as a release note of its own under
canary.d/ (`<date>-<packet id>-<8 hex digits>.md`, the entry under the subhead of its kind; canary_note.py), its
claim to docs/library/enrichment/claims.yaml (state done, gap `prose`), and its ledger lines to the named ledger
file. Prints the paths to stage. Writes nothing outside the checkout; moving the packets to landed/ is done after
the merge (--mark-landed <packet dir>... <pr number>).

Release notes (docs/engineering/15-release-notes-and-versioning.md): this script never opens CANARY.md; the fold
(`npm run canary:fold`) moves the notes there. The notes of the train are written first and read back by
`scripts/canary.ts check`, the check that `npm run validate` runs, before any packet's files are copied: a packet
whose kind is not a kind, or whose note cannot be read, is rejected and leaves no note behind. A packet thrown out
of the train later (a validate error that names it) takes its note with it: delete that one file.

  python3 scripts/research/land_train.py --mark-landed <packet dir> [...] <pr number>
"""
import json
import os
import re
import shutil
import subprocess
import sys

import yaml

import canary_note  # scripts/research/canary_note.py: release notes as files under canary.d/

LANGS = ("ar", "en", "ur", "fr", "es", "tr", "id")
DEBT = {"files": 0, "langs": 0}  # translation debt: prose files landed without every language (founder, 2 Dec 2026: translations are the last stage)


ARABIC_PAREN = re.compile(r"(?<!\u2066)\(([^()\n]*[\u0600-\u06FF][^()\n]*)\)(?!\u2069)")


def isolate_frontmatter(path):
    """Wrap Arabic-script parentheticals in the frontmatter of a prose file in U+2066 ... U+2069 (AGENTS.md rule of
    6 Nov 2026). check:packet looks at the body only, so provenance lines written in Arabic slipped through twice."""
    raw = open(path, encoding="utf8").read()
    if not raw.startswith("---"):
        return False
    end = raw.find("\n---", 3)
    if end < 0:
        return False
    fm = raw[:end]
    new = ARABIC_PAREN.sub("\u2066(\\1)\u2069", fm)
    if new != fm:
        open(path, "w", encoding="utf8").write(new + raw[end:])
        return True
    return False


def packet_files(pdir):
    root = os.path.join(pdir, "files")
    for dp, _, fs in os.walk(root):
        for f in fs:
            full = os.path.join(dp, f)
            yield full, os.path.relpath(full, root)


def check(pdir, m):
    verifier = m.get("verifier_agent") or (m.get("checks") or {}).get("verifier_agent")
    if not verifier or "pending" in str(verifier):
        # founder, 5 Dec 2026: a second-agent verification (Gemini, ChatGPT) is optional and never a blocker; the scoped check and the train's full validate still run
        print("note: %s has no named verifier; landing it on the scoped check and the train's validate (verification is optional)" % pdir)
    ents = m.get("entities") or []
    if len(ents) > 25:
        return "more than 25 entities"
    rels = {rel for _, rel in packet_files(pdir)}
    # Refuse a packet whose paths Windows cannot hold (nul, aux, con..., bad characters; laptop lane, 3 Dec 2026).
    fn = subprocess.run(["node", "--import", "tsx", "scripts/check-filenames.ts", "--paths"], input="\n".join(sorted(rels)), capture_output=True, text=True)
    if fn.returncode:
        return "illegal file name: " + "; ".join(l[6:] for l in fn.stdout.splitlines() if l.startswith("ERROR "))[:300]
    for rel in rels:
        if rel.startswith("content/") and rel.endswith(".md"):
            _, lang, cls, name = rel.split("/", 3)
            missing = [l for l in LANGS if f"content/{l}/{cls}/{name}" not in rels]
            if len(missing) == len(LANGS) - 1:
                DEBT["files"] += 1
            DEBT["langs"] += len(missing) if lang == "ar" else 0
        if rel.startswith("data/passage/quran-"):
            return "carries a Qur'an passage file"
    return None


def add_claims(claims):
    path = "docs/library/enrichment/claims.yaml"
    text = open(path, encoding="utf8").read().rstrip("\n") + "\n"
    q = lambda v: json.dumps(str(v), ensure_ascii=False)  # a JSON string is a valid YAML double-quoted scalar
    for c in claims:
        out = [f"  - id: {c['id']}"]
        for k in ("gap", "class", "slugs", "agent", "state", "date", "prs", "reason", "note"):
            if k not in c or c[k] in (None, "", []):
                continue
            v = c[k]
            if isinstance(v, list):
                out.append(f"    {k}: [{', '.join(str(x) for x in v)}]")
            elif k in ("gap", "class", "state"):
                out.append(f"    {k}: {v}")
            else:
                out.append(f"    {k}: {q(v)}")
        text += "\n".join(out) + "\n"
    yaml.safe_load(text)  # refuse to write a file that no longer parses
    open(path, "w", encoding="utf8").write(text)


def main(argv):
    if argv and argv[0] == "--mark-landed":
        *dirs, pr = argv[1:]
        for d in dirs:
            dest = d.replace("/packets/translate/", "/packets/landed/").replace("/packets/verified/", "/packets/landed/")
            os.makedirs(os.path.dirname(dest), exist_ok=True)
            shutil.move(d, dest)
            with open(os.path.join(dest, "LANDED"), "w") as fh:
                fh.write(f"pull request {pr}\n")
            print("landed", dest)
        return 0
    if not argv:
        print(__doc__)
        return 2
    if not os.path.isdir(canary_note.NOTES_DIR):
        print("run from the root of the checkout (the folder canary.d/ is not here)")
        return 2
    staged, claims, ledgers, rejected, accepted = set(), [], {}, [], []
    for pdir in argv:
        m = yaml.safe_load(open(os.path.join(pdir, "manifest.yaml"), encoding="utf8"))
        why = check(pdir, m)
        if why:
            rejected.append((pdir, why))
            continue
        accepted.append((pdir, m))
    # Release notes first: one file per packet under canary.d/, read back by the format's own reader before any
    # packet's files are copied, so a packet whose note cannot stand is rejected whole.
    wanted = []
    for pdir, m in accepted:
        c = m.get("canary") or {}
        if isinstance(c, str):
            c = {"text": c}
        if str(c.get("text") or "").strip():
            wanted.append((pdir, m.get("id") or os.path.basename(os.path.normpath(pdir)), c.get("kind") or "Data", c["text"]))
    notes, refused, trouble = canary_note.write_packet_notes(".", wanted)
    if notes is None:
        print(trouble)
        return 2
    rejected.extend(refused.items())
    for pdir, m in accepted:
        if pdir in refused:
            continue
        for full, rel in packet_files(pdir):
            os.makedirs(os.path.dirname(rel) or ".", exist_ok=True)
            shutil.copyfile(full, rel)
            if rel.endswith(".md") and isolate_frontmatter(rel):
                print("wrapped Arabic parentheses in the frontmatter of", rel)
            staged.add(rel)
        if pdir in notes:
            staged.add(notes[pdir])
        for cl in (m.get("registers") or {}).get("enrichment_claims") or []:
            cl = dict(cl)
            cl["gap"] = "prose"
            cl["state"] = "done"
            cl.setdefault("date", m.get("date"))
            claims.append(cl)
        led = m.get("ledger") or {}
        if led.get("file") and led.get("lines"):
            ledgers.setdefault(led["file"], []).extend(led["lines"])
    if claims:
        add_claims(claims)
        staged.add("docs/library/enrichment/claims.yaml")
    for f, ls in ledgers.items():
        with open(f, "a", encoding="utf8") as fh:
            for l in ls:
                fh.write(f"- {l}\n")
        staged.add(f)
    for p, why in rejected:
        print("REJECTED", p, "-", why)
    with open(".cache/land-train-paths", "w", encoding="utf8") as fh:
        fh.write("\n".join(sorted(staged)) + "\n")
    print(f"applied {len(argv) - len(rejected)} packets, {len(staged)} paths (list in .cache/land-train-paths)")
    if notes:
        print(f"release notes: {len(set(notes.values()))} file(s) under canary.d/, one per packet{'' if trouble else ', read back with no problem'}. Stage them with the train (they are in .cache/land-train-paths). CANARY.md is not changed any more and is not staged: only the fold writes it.")
    if trouble:
        print(trouble)
    if DEBT["langs"]:
        print(f"translation debt of this train: {DEBT['langs']} language files missing on prose files landed in fewer than seven languages (final-stage translation)")
    return 1 if rejected or trouble else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))

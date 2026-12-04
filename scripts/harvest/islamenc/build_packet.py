#!/usr/bin/env python3
"""build_packet.py <repo> <spec.json>

Spec: {"id": "islamenc-104-1", "set": "enc/104 (divine names)", "cards": "...", "canary": "...",
       "ledger_line": "...", "items": [{"id": "concept/x", "section": "text"}],
       "new": [{"id": "concept/y", "data": "<yaml text>", "prose": "<md body>"}],
       "exclusions": [{"id": ..., "reason": ...}], "notes": "..."}
Writes /Volumes/exmicroSD/islam-museum-harvest/packets/drafting/<id>/ (manifest.yaml + files/).
Enrichment: the existing data file gains `source/islamenc` in sources, the existing Arabic prose file gains
the section "## في موسوعة المحتوى الإسلامي" (created, with a short front matter, when the page does not exist).
"""
import json
import re
import subprocess
import sys
from pathlib import Path

import yaml

OUT = Path("/Volumes/exmicroSD/islam-museum-harvest/packets/drafting")
HEAD_RE = "## في موسوعة المحتوى الإسلامي"
BAD = re.compile(r"\.\.\.|…")
HONOR = re.compile(r"ﷺ|صلى الله عليه|صلى اللَّه عليه|عليه السلام|رضي الله عن|رضي اللَّه عن|رحمه الله")
ARPAREN = re.compile(r"(?<!⁦)\([^()\n]*[؀-ۿ][^()\n]*\)")


def add_source(text: str) -> str:
    if "source/islamenc" in text:
        return text
    lines = text.split("\n")
    for i, l in enumerate(lines):
        m = re.match(r"^sources:\s*(.*)$", l)
        if not m:
            continue
        rest = m.group(1).strip()
        if rest.startswith("["):
            inner = rest[1:rest.rindex("]")].strip()
            new = f"[{inner}, source/islamenc]" if inner else "[source/islamenc]"
            lines[i] = f"sources: {new}"
            return "\n".join(lines)
        if rest == "" or rest == "null":
            j = i + 1
            last = i
            while j < len(lines) and re.match(r"^\s*-\s", lines[j]):
                last = j
                j += 1
            indent = re.match(r"^(\s*)-", lines[last + 1 - 1 + 0]) if last > i else None
            ind = indent.group(1) if indent else ""
            lines.insert(last + 1, f"{ind}- source/islamenc")
            if rest == "null":
                lines[i] = "sources:"
            return "\n".join(lines)
        raise ValueError("unhandled sources line: " + l)
    return text.rstrip("\n") + "\nsources: [source/islamenc]\n"


def main() -> None:
    repo = Path(sys.argv[1])
    spec = json.load(open(sys.argv[2], encoding="utf8"))
    pid = spec["id"]
    pdir = OUT / pid
    files = pdir / "files"
    if pdir.exists():
        mf = pdir / "manifest.yaml"
        if mf.exists() and "verifier_agent: ''" not in mf.read_text(encoding="utf8") and "verifier_agent: ' '" not in mf.read_text(encoding="utf8") and "verifier_agent: \"\"" not in mf.read_text(encoding="utf8"):
            sys.exit(f"{pdir} has a verifier; not touching it")
        import shutil
        shutil.rmtree(pdir)
    sha = subprocess.check_output(["git", "-C", str(repo), "rev-parse", "HEAD"], text=True).strip()
    ents, new_ents, excl = [], [], list(spec.get("exclusions", []))
    stacked = []
    for it in spec.get("items", []):
        cls, slug = it["id"].split("/")
        dp = repo / "data" / cls / f"{slug}.yaml"
        pp = repo / "content" / "ar" / cls / f"{slug}.md"
        if not dp.exists():
            excl.append({"id": it["id"], "reason": "data record not found"})
            continue
        d = dp.read_text(encoding="utf8")
        p = pp.read_text(encoding="utf8") if pp.exists() else None
        stack = it.get("stack")
        if stack:
            for base in ("drafting", "verified"):
                for pk in sorted(OUT.parent.joinpath(base).glob("islamenc-*")):
                    if pk.name == pid:
                        continue
                    bd = pk / "files" / "data" / cls / f"{slug}.yaml"
                    bp = pk / "files" / "content" / "ar" / cls / f"{slug}.md"
                    if bp.exists():
                        p = bp.read_text(encoding="utf8")
                        if bd.exists():
                            d = bd.read_text(encoding="utf8")
                        stack = pk.name
                        break
                if stack is not True and isinstance(stack, str):
                    break
        for old, new_ in it.get("fix_data", []):
            if old not in d:
                sys.exit(f"{it['id']}: fix_data text not found: {old[:40]}")
            d = d.replace(old, new_)
        for old, new_ in it.get("fix_prose", []):
            if p is None or old not in p:
                sys.exit(f"{it['id']}: fix_prose text not found: {old[:40]}")
            p = p.replace(old, new_)
        po = it.get("prose_only")
        if not po and BAD.search(d) and not (p and BAD.search(p)):
            po = True  # only the data text has an ellipsis: add the note to the prose page alone
        if p and BAD.search(p):
            excl.append({"id": it["id"], "reason": "existing text contains an ellipsis, which fails check:packet; left unedited; proposal: fix the ellipsis from the cited source, then add the card section"})
            continue
        HEAD = HEAD_RE
        if it.get("stack"):
            HEAD = "## في موسوعة المحتوى الإسلامي: بطاقة أخرى"
            if p and HEAD in p:
                excl.append({"id": it["id"], "reason": "page already has the further-card section"})
                continue
        elif p and HEAD_RE in p:
            excl.append({"id": it["id"], "reason": "page already has the islamenc section"})
            continue
        sec = it["section"].strip()
        for pat, nm in ((BAD, "ellipsis"), (HONOR, "honorific"), (ARPAREN, "bare Arabic parenthesis")):
            if pat.search(sec):
                sys.exit(f"{it['id']}: section has {nm}: {pat.search(sec).group(0)}")
        d2 = d if po else add_source(d)
        yaml.safe_load(d2)
        if p is None:
            p2 = f"---\nid: {it['id']}\nlang: ar\nsource_lang: ar\ntranslators: []\n---\n\n{HEAD}\n{sec}\n"
        else:
            p2 = p.rstrip("\n") + f"\n\n{HEAD}\n{sec}\n"
        (files / "data" / cls).mkdir(parents=True, exist_ok=True)
        (files / "content" / "ar" / cls).mkdir(parents=True, exist_ok=True)
        if not po:
            (files / "data" / cls / f"{slug}.yaml").write_text(d2, encoding="utf8")
        (files / "content" / "ar" / cls / f"{slug}.md").write_text(p2, encoding="utf8")
        ents.append(it["id"])
        if isinstance(it.get("stack"), (bool, str)) and it.get("stack"):
            stacked.append(it["id"] + " (stacked on the packet that already edits this record, if any: land after it)")
    for it in spec.get("new", []):
        cls, slug = it["id"].split("/")
        if (repo / "data" / cls / f"{slug}.yaml").exists():
            excl.append({"id": it["id"], "reason": "record exists already"})
            continue
        yaml.safe_load(it["data"])
        for pat, nm in ((BAD, "ellipsis"), (HONOR, "honorific"), (ARPAREN, "bare Arabic parenthesis")):
            for txt in (it["data"], it["prose"]):
                if pat.search(txt):
                    sys.exit(f"{it['id']}: new text has {nm}: {pat.search(txt).group(0)}")
        (files / "data" / cls).mkdir(parents=True, exist_ok=True)
        (files / "content" / "ar" / cls).mkdir(parents=True, exist_ok=True)
        (files / "data" / cls / f"{slug}.yaml").write_text(it["data"].rstrip("\n") + "\n", encoding="utf8")
        (files / "content" / "ar" / cls / f"{slug}.md").write_text(
            f"---\nid: {it['id']}\nlang: ar\nsource_lang: ar\ntranslators: []\n---\n\n" + it["prose"].strip() + "\n", encoding="utf8")
        ents.append(it["id"])
        new_ents.append(it["id"])
    if len(ents) > 25:
        sys.exit(f"{len(ents)} entities, limit 25")
    man = {
        "id": pid, "lane": "islamenc", "stage": "drafting",
        "author_agent": "islamenc-harvest (Claude Code subagent, Sonnet 5.5)",
        "verifier_agent": "", "model": "claude-sonnet-5-5", "date": "2026-12-03", "base_commit": sha,
        "entities": ents, "new_entities": new_ents,
        "sources": [spec["cards"], "the cards' own reference lines are not reproduced and the works they name are not cited: those works were not read for this packet"],
        "canary": {"kind": "Data", "text": spec["canary"]},
        "ledger": {"file": "docs/delegation/lane-ledgers/islamenc.md", "lines": [spec["ledger_line"]]},
        "registers": {"enrichment_claims": []}, "gemini": spec.get("gemini", []),
        "exclusions": excl,
        "checks": {"scoped_check": "not-run", "cite_check": "not-run", "verifier_notes": ""},
    }
    if stacked:
        man["stack_notes"] = stacked
    if spec.get("sensitive"):
        man["sensitive"] = True
    (pdir).mkdir(parents=True, exist_ok=True)
    (pdir / "manifest.yaml").write_text(yaml.safe_dump(man, allow_unicode=True, sort_keys=False, width=1000), encoding="utf8")
    print(pid, len(ents), "entities,", len(new_ents), "new,", len(excl), "excluded")
    for e in excl:
        print("  excluded:", e["id"], "-", e["reason"][:80])


if __name__ == "__main__":
    main()

#!/usr/bin/env python3
"""Write the `books:egyptology` segment of docs/library/harvest-register.yaml from the Egyptology harvest's own records.

The harvest (download.py, ocr_queue.py in this folder) keeps its state on the microSD under $HARVEST/work/egyptology/:
manifest.jsonl (every book chosen, with its source and licence basis), downloaded.jsonl (file, bytes, sha1, sha256,
pages), download-errors.jsonl and ocr-done.jsonl. This script turns them into one register entry per book, between
`# BEGIN books:egyptology` and `# END books:egyptology`, and leaves every other line of the register untouched.
Run it again whenever the harvest moves on; it rewrites only its own segment.

  HARVEST=<harvest root> python3 scripts/harvest/egyptology/register.py
"""
import json, os, re, sys

HARVEST = os.environ.get("HARVEST", os.path.expanduser("~/islam-museum-harvest"))
W = f"{HARVEST}/work/egyptology"
REG = "docs/library/harvest-register.yaml"
BEGIN, END = "  # BEGIN books:egyptology\n", "  # END books:egyptology\n"


def jsonl(name, required=False):
    """A harvest record. The two inventories (manifest.jsonl, gutenberg.jsonl) are required and must not be empty, so a
    run against an unmounted drive stops instead of emptying the segment; the progress logs may be absent."""
    path = f"{W}/{name}"
    if not os.path.exists(path):
        if required: sys.exit(f"{path} not found: is the harvest drive mounted and HARVEST set? The register is unchanged.")
        return []
    rows = [json.loads(line) for line in open(path, encoding="utf8")]
    if required and not rows: sys.exit(f"{path} is empty; the register is unchanged.")
    return rows


CONTROL = re.compile(r"[\x00-\x08\x0b-\x1f\x7f-\x9f]")


def q(value):
    """A YAML scalar in double quotes (JSON strings are valid YAML). Catalogue text sometimes carries C0/C1 control
    characters (a stray U+0098 in "Trübner"), which YAML forbids, so they are dropped."""
    if isinstance(value, str): value = CONTROL.sub("", value)
    return json.dumps(value, ensure_ascii=False)


def main():
    manifest = jsonl("manifest.jsonl", required=True)
    items = [b["item"] for b in manifest]
    if len(items) != len(set(items)): sys.exit("an item has more than one PDF in manifest.jsonl; give each its own entry first")
    got = {r["id"]: r for r in jsonl("downloaded.jsonl")}
    failed = {r["id"]: r for r in jsonl("download-errors.jsonl") if r["id"] not in got}
    ocr = {}
    for r in jsonl("ocr-done.jsonl"):
        ocr[r["id"]] = r
    lines = []
    for b in sorted(manifest, key=lambda b: b["id"]):
        d, o = got.get(b["id"]), ocr.get(b["id"])
        out = f"books/egyptology/{b['item']}/{os.path.splitext(b['pdf'])[0]}"
        ocr_done = bool(o and o.get("ok")) and os.path.exists(f"{HARVEST}/{out}/pages.json")
        partial = not ocr_done and os.path.exists(f"{HARVEST}/{out}/pages.partial.json")
        completion = "ocr_done" if ocr_done else "downloaded" if d else "claimed"
        unverified = ["edition", "physical.offset", "ocr.quality"]
        if not b.get("creator"): unverified.append("author")
        if not b.get("date"): unverified.append("year")
        lines.append(f"  - id: {q(b['item'])}\n")  # the folder name under books/egyptology/, as the book index expects
        lines.append(f"    title: {q(b['title'])}\n")
        lines.append(f"    author: {q(b['creator'] or 'unknown')}\n")
        if b.get("volume"): lines.append(f"    volumes: {q(str(b['volume']))}\n")
        lines.append(f"    publisher: {q(b['publisher'] or 'unknown')}\n")
        lines.append(f"    year: {{ce: {q(b['date'] or 'unknown')}}}\n")
        lines.append(f"    language: {q(b['lang'])}\n")
        lines.append("    category: egyptology\n")
        stated = str(b.get("licence") or "none stated")
        if len(stated) > 110 or "@" in stated: stated = "a long rights note; read it on the source page"
        lines.append(f"    licence: {{basis: {q(b['licence_basis'])}, archive_org: {q(stated)}}}\n")
        acq = {"source": b["source_page"], "url": b["url"], "by": "egyptology harvest (work/egyptology/manifest.jsonl)"}
        if d:
            acq.update({"date": d["date"], "file_name": d["file"], "bytes": d["bytes"], "sha1": d["sha1"],
                        "sha256": d["sha256"], "sha256_status": "computed" if d["sha256"] else "pending"})
        else:
            acq.update({"bytes": b["size"], "sha1": b.get("sha1"), "sha256_status": "pending"})
            if b["id"] in failed: acq["error"] = failed[b["id"]]["error"][:120]
        lines.append("    acquisition: {" + ", ".join(f"{k}: {q(v)}" for k, v in acq.items() if v is not None) + "}\n")
        if d: lines.append(f"    physical: {{pages: {d['pages']}}}\n")
        if ocr_done:
            lines.append(f"    ocr: {{state: complete, engine: apple-vision, languages: {q(o['lang'])}, date: {q(o['date'])}, unzipped_location: {q(out + '/')}}}\n")
        elif partial:
            lines.append(f"    ocr: {{state: partial, engine: apple-vision, unzipped_location: {q(out + '/')}}}\n")
        else:
            lines.append("    ocr: {state: none}\n")
        lines.append("    ocr_archive: {state: none}\n    mining: {state: none}\n    ingestion: {state: none}\n")
        lines.append(f"    completion: {completion}\n")
        lines.append(f"    unverified: [{', '.join(unverified)}]\n")
        if b.get("duplicates"):
            lines.append(f"    notes: {q('other scans of the same volume on archive.org, not downloaded: ' + ', '.join(b['duplicates'][:6]))}\n")
    # Project Gutenberg: proofread transcriptions of public-domain books, so the text comes without OCR.
    gut_got = {r["pg"]: r for r in jsonl("gutenberg-downloaded.jsonl")}
    for b in sorted(jsonl("gutenberg.jsonl", required=True), key=lambda b: int(b["pg"])):
        n, d = b["pg"], gut_got.get(b["pg"])
        lines.append(f"  - id: {q('gutenberg-' + n)}\n")
        lines.append(f"    title: {q(b['title'])}\n")
        lines.append(f"    author: {q(b['authors'] or 'unknown')}\n")
        lines.append(f"    language: {q(b['lang'])}\n")
        lines.append("    category: egyptology\n")
        lines.append(f"    licence: {{basis: \"public domain in the United States (Project Gutenberg clears each book before it is posted)\", gutenberg: \"https://www.gutenberg.org/policy/license.html\"}}\n")
        acq = {"source": f"https://www.gutenberg.org/ebooks/{n}", "by": "egyptology harvest (work/egyptology/gutenberg.jsonl)"}
        if d: acq.update({"url": d["url"], "date": d["date"], "file_name": d["file"], "bytes": d["bytes"], "sha256": d["sha256"], "sha256_status": "computed"})
        lines.append("    acquisition: {" + ", ".join(f"{k}: {q(v)}" for k, v in acq.items()) + "}\n")
        if d:
            lines.append(f"    ocr: {{state: complete, engine: \"none: Project Gutenberg's proofread transcription\", date: {q(d['date'])}, unzipped_location: {q(f'books/egyptology/gutenberg-{n}/pg{n}/')}}}\n")
        else:
            lines.append("    ocr: {state: none}\n")
        lines.append("    ocr_archive: {state: none}\n    mining: {state: none}\n    ingestion: {state: none}\n")
        lines.append(f"    completion: {'ocr_done' if d else 'claimed'}\n")
        lines.append("    unverified: [year, edition]\n")
    text = open(REG, encoding="utf8").read()
    block = BEGIN + "".join(lines) + END
    if BEGIN in text:
        start, stop = text.index(BEGIN), text.index(END) + len(END)
        text = text[:start] + block + text[stop:]
    else:
        anchor = "  # BEGIN books:encyclopaedia-of-islam-2\n"
        if anchor not in text: sys.exit(f"cannot find {anchor.strip()} to insert before")
        text = text.replace(anchor, block + anchor, 1)
    open(REG, "w", encoding="utf8").write(text)
    counts = {}
    for line in lines:
        m = re.match(r"    completion: (\w+)", line)
        if m: counts[m.group(1)] = counts.get(m.group(1), 0) + 1
    print(f"books:egyptology: {sum(counts.values())} entries", counts)


if __name__ == "__main__":
    main()

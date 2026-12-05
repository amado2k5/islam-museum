#!/usr/bin/env python3
"""Assemble a packet of restated HadeethEnc explanations from a drafting agent's out-<n>.tsv (lane enc-family, 5 Dec 2026).
  python3 -I hadeethenc_expl_assemble.py <scratch dir> <n> <packet number>
Reads <dir>/in-<n>.txt (source) and out-<n>.tsv (slug TAB paragraph), appends each paragraph to the HadeethEnc section of the
passage page on origin/main, runs automatic fault checks (honorific, ellipsis, parentheses, Qur'an markers, a run of 8 or more
identical words with the source, missing cite), writes packets/drafting/enc-family-hadeethenc-expl-<k>/ with verification/items.tsv
(item id TAB new sentences TAB the minimal supporting source sentences, at most 150 words) and a NOTE.md. Items with a fault are
left out and listed in faults.txt."""
import os, re, subprocess, sys, yaml
ROOT = "/Volumes/exmicroSD/islam-museum-harvest"
d, n, k = sys.argv[1], sys.argv[2], sys.argv[3]
HON = re.compile(r"صلى الله|صلّى الله|عليه السلام|عليها السلام|عليهم السلام|رضي الله|رضى الله|رحمه الله|ﷺ")
def toks(s): return re.sub(r"[ً-ٰٟـ]", "", re.sub(r"[^\w\s{}:.]|[{][^}]*[}]", " ", s)).split()
def norm(w): return re.sub(r"^(وال|بال|لل|ال|و|ب|ل|ف)", "", w)
src = {}
for blk in open(f"{d}/in-{n}.txt", encoding="utf-8").read().split("=== ITEM ")[1:]:
    head, _, body = blk.partition("\n"); slug = head.split(" | ")[0].strip(); src[slug] = body
base = subprocess.run(["git", "rev-parse", "origin/main"], capture_output=True, text=True).stdout.strip()
pk = f"{ROOT}/packets/drafting/enc-family-hadeethenc-expl-{k}"; os.makedirs(pk + "/verification", exist_ok=True)
items = []; faults = []; ents = []
for line in open(f"{d}/out-{n}.tsv", encoding="utf-8").read().splitlines():
    slug, _, para = line.partition("\t"); para = para.strip()
    if not para or para == "SKIP": faults.append((slug, "skipped by drafter")); continue
    s = src[slug]; hid = re.search(r"cite:hadeethenc (\d+)", para)
    why = []
    if HON.search(para): why.append("honorific")
    if "..." in para or "…" in para: why.append("ellipsis")
    if "(" in para or ")" in para: why.append("parentheses")
    if re.search(r"[﴿﴾]", para): why.append("quran marker")
    if not hid: why.append("no cite")
    # longest common run of words with the source
    st = [norm(w) for w in toks(s)]; pt = [norm(w) for w in toks(re.sub(r"\{[^}]*\}", "", para))]
    idx = {}
    for i in range(len(st) - 7): idx.setdefault(tuple(st[i:i + 8]), 1)
    if any(tuple(pt[i:i + 8]) in idx for i in range(len(pt) - 7)): why.append("run of 8+ identical words with the source")
    if why: faults.append((slug, "; ".join(why))); continue
    # sentences: split at cite markers, add period before each marker
    segs = [x.strip() for x in re.split(r"(\{cite:hadeethenc \d+ v1\.8\.0\})", para) if x.strip()]
    sents = []; cur = ""
    for x in segs:
        if x.startswith("{cite:"): sents.append(cur.strip().rstrip(".،") + ". " + x); cur = ""
        else: cur += " " + x
    if cur.strip(): faults.append((slug, "text after last cite")); continue
    new = " ".join(sents)
    f = subprocess.run(["git", "show", f"origin/main:content/ar/passage/{slug}.md"], capture_output=True, text=True)
    if f.returncode: faults.append((slug, "no page on main")); continue
    t = f.stdout; m = re.search(r"\n## عند موسوعة الأحاديث النبوية المترجمة\n(.*?)(?=\n## |\Z)", t, re.S)
    if not m or "cite:hadeethenc " + hid.group(1) not in t: faults.append((slug, "page has no HadeethEnc section for this id")); continue
    body = m.group(1).rstrip("\n"); text = t[:m.start(1)] + body + "\n\n" + new + "\n" + t[m.end(1):].lstrip("\n").rjust(0) if False else t[:m.start(1)] + body + "\n\n" + new + t[m.end(1):]
    p = f"{pk}/files/content/ar/passage/{slug}.md"; os.makedirs(os.path.dirname(p), exist_ok=True); open(p, "w", encoding="utf-8").write(text)
    # minimal supporting source: best-overlap source sentences, 150 words max
    ssent = [x.strip() for x in re.split(r"(?<=[.؟!:])\s+|\n+", s) if len(x.strip()) > 15]
    pset = set(pt); scored = sorted(ssent, key=lambda x: -len(pset & set(norm(w) for w in toks(x))) / (1 + len(toks(x)) ** 0.5))
    pick = []; words = 0
    for x in scored:
        w = len(x.split())
        if words + w > 150: continue
        pick.append(x); words += w
        if words > 110: break
    items.append((slug, new, " | ".join(pick))); ents.append("passage/" + slug)
open(pk + "/verification/items.tsv", "w", encoding="utf-8").write("\n".join("\t".join(r).replace("\n", " ") for r in items) + "\n")
open(pk + "/faults.txt", "w", encoding="utf-8").write("\n".join("\t".join(x) for x in faults) + "\n")
man = dict(id=f"enc-family-hadeethenc-expl-{k}", lane="enc-family", stage="drafting", author_agent="Claude Code (coordinator enc-family; text drafted by a Sonnet subagent)", verifier_agent="", model="claude-sonnet-5-5", date="2026-12-05", base_commit=base,
           entities=ents, new_entities=[], depends_on=[],
           sources=["HadeethEnc.com Arabic edition 1.8.0, explanation and benefits of each cited hadith (pages saved 4 Dec 2026, equal to the mirror's text for these ids): " + ", ".join(sorted(set(re.findall(r"cite:hadeethenc (\d+)", " ".join(i[1] for i in items)))))],
           canary=dict(kind="Added", text=f"{len(ents)} hadith passage pages now summarise, in the museum's own words and attributed to the Encyclopedia, what its explanation and benefits say about the hadith; rulings are reported as the Encyclopedia's statements, never as the museum's."),
           ledger=dict(file="docs/delegation/lane-ledgers/enc-family-hadeethenc.md", lines=[f"2026-12-05 | enc-family-hadeethenc-expl-{k} | {len(ents)} passages given a restated summary of the Encyclopedia's explanation and benefits"]),
           registers={}, gemini=[], exclusions=[dict(what=s, reason=r) for s, r in faults], checks=dict(scoped_check="not-run", cite_check="not-run", verifier_notes=""))
open(pk + "/manifest.yaml", "w", encoding="utf-8").write(yaml.safe_dump(man, allow_unicode=True, sort_keys=False, width=1000))
open(pk + "/NOTE.md", "w", encoding="utf-8").write("Awaiting Gemini + ChatGPT verification (founder rule of 5 Dec 2026). verification/items.tsv: item id, new sentences, minimal supporting source (at most 150 words). Pilot packet; the orchestrator stops the pilot if the first-pass rate is under 90 percent or a fault is a fabricated claim.\n")
print(len(ents), "items;", len(faults), "faults", faults[:6])

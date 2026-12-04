# Which local voice speaks each conversation line (founder, 30 November 2026: "use local voices"). The speaker is
# read from the English talk file, whose lines are in the same film order as the Arabic one. Every voice is a stock
# synthetic voice; no real or known person's voice is used or imitated, and the scholars' lines are "imagined words".
import json, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + "/"
def kind(who: str) -> str:
    w = who.lower()
    if w == "hudhud": return "hudhud"
    if w in ("from the museum's record", "atlas", "storykeeper"): return "record"
    if w == "the cat": return "cat"
    if w.startswith("karima"): return "scholar_f"
    if "imagined words" in w or w == "ibn al-haytham": return "scholar_m"
    if "girl" in w: return "child_girl"
    if "keeper" in w or "papermaker" in w: return "adult"
    return "child_boy"
def kinds(lang: str):
    en = json.load(open(f"{ROOT}script/en-talk.json", encoding="utf8"))["lines"]
    mine = json.load(open(f"{ROOT}script/{lang}-talk.json", encoding="utf8"))["lines"]
    assert len(en) == len(mine), "the two talk files are not in step"
    return [(l, kind(e["who"]), e["who"]) for l, e in zip(mine, en)]

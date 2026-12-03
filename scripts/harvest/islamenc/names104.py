#!/usr/bin/env python3
"""Helpers for the divine-names cards (enc/104): who is quoted, and how the card grades the name."""
import json
import re

R = '/Volumes/exmicroSD/islam-museum-harvest/sources/islamenc/parsed/'
TASH = re.compile(r"[ؐ-ًؚ-ٰٟۖ-ۭـ​-‏⁦⁩]")


def clean(s: str) -> str:
    s = TASH.sub("", s)
    s = s.replace("ـ", "")
    return re.sub(r"\s+", " ", s).strip()


def cards():
    return [json.loads(l) for l in open(R + 'enc-104.jsonl', encoding='utf8')]


def section(card, label):
    for s in card['sections']:
        if s['label'] == label:
            return s['text']
    return ''


QUOTE = re.compile(r"(?:وقال|قال|وقالَ|قالَ)\s+((?:(?:الشيخ|الإمام|الإمامُ|العلامة|الحافظ)\s+)?[^\s:«»،.()]+(?:\s+(?:بن|ابن)\s+[^\s:«»،.()]+)?(?:\s+(?:ابن|بن)\s+[^\s:«»،.()]+)?)")


KNOWN = ["ابن تيمية", "ابن القيم", "السعدي", "ابن سعدي", "الخطابي", "الحليمي", "الزجاجي", "الزجاج", "ابن جرير", "الطبري", "البغوي", "أبو القاسم التيمي", "البيهقي", "الهراس", "الأصبهاني", "ابن كثير", "النووي", "البراك", "ابن الأثير", "ابن رجب", "ابن عثيمين"]
KRE = re.compile(r"قال\s+(?:ال(?:شيخ|إمام|علامة)\s+)?(" + "|".join(KNOWN) + r")(?![\u0600-\u06ff])")


def quoted(card):
    txt = clean(section(card, 'أقوال العلماء في المعنى'))
    out = []
    for m in KRE.finditer(txt):
        n = m.group(1)
        n = {"ابن سعدي": "السعدي", "ابن جرير": "الطبري"}.get(n, n)
        if n not in out:
            out.append(n)
    return out


def grade(card):
    t = clean(section(card, 'أقوال العلماء في الثبوت'))
    if re.search(r"المجمع|المتفق", t):
        return 'ijma', ''
    m = re.search(r"منهم:?\s*(.+?)(?:،?\s*وغيرهم\.?|\.)?$", t)
    if m and 'جمع' in t:
        return 'list', m.group(1).rstrip('.')
    if 'أغلب' in t or 'اغلب' in t:
        return 'most', ''
    return 'other', t


if __name__ == '__main__':
    for i, c in enumerate(cards()):
        print(i, c['cite'], c['title'], '|', quoted(c), '|', grade(c))

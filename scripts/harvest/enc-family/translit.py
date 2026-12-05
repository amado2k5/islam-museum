"""Standard Latin transliteration of a vowelled Arabic term, for ids (lane enc-family slug policy, 5 Dec 2026): no diacritics,
no apostrophes, long vowels as single letters (riba, ijtihad), pausal form (case endings dropped), ta marbuta a (t before a
following word of a compound), definite article al- inside a compound and dropped at the start of a single word.
slug() returns None when the text carries no short vowels (not safe to transliterate)."""
import re
C = {"ب": "b", "ت": "t", "ث": "th", "ج": "j", "ح": "h", "خ": "kh", "د": "d", "ذ": "dh", "ر": "r", "ز": "z", "س": "s", "ش": "sh", "ص": "s", "ض": "d", "ط": "t", "ظ": "z", "غ": "gh", "ف": "f", "ق": "q", "ك": "k", "ل": "l", "م": "m", "ن": "n", "ه": "h", "ع": "", "ء": "", "ئ": "", "ؤ": "", "ى": "a", "پ": "p", "چ": "ch", "گ": "g", "ڤ": "v"}
V = {"َ": "a", "ُ": "u", "ِ": "i"}
TAN = "ًٌٍ"; SH = "ّ"; SUK = "ْ"
def tokens(w):
    """list of [base, vowel, shadda] per letter"""
    w = w.replace("ٰ", "َا")
    L = []
    for ch in w:
        if ch in V: 
            if L: L[-1][1] = V[ch]
        elif ch in TAN:
            if L: L[-1][1] = "tan"
        elif ch == SH:
            if L: L[-1][2] = True
        elif ch in (SUK, "ـ") or "ۖ" <= ch <= "ۭ": pass
        else: L.append([ch, "", False])
    return L
def word(w, final_word, strip_article):
    L = tokens(w)
    if strip_article and len(L) > 2 and L[0][0] in "اٱأإ" and L[1][0] == "ل": L = L[2:] if not L[1][2] and len(L) > 2 else L[1:]; 
    if strip_article and L: L[0][2] = False                       # sun-letter assimilation is not written
    wasl_i = len(L) > 2 and L[0][0] in "اٱ" and not L[0][1] and not L[1][1]
    out = ["i"] if wasl_i else []
    for k, (b, v, sh) in enumerate(L):
        last = k == len(L) - 1
        if last and v: v = "" if v == "tan" else ""           # pausal form
        if b in "اأإٱآ":
            if b == "آ": out.append("a")
            elif k == 0 or (k == 1 and L[0][0] == "ا"): out.append(v if v in "aui" and v else "")
            continue
        if b == "و":
            prev = L[k - 1][1] if k else ""
            if prev == "u" and not v: continue          # long u
            out.append("w" + (v if v in ("a", "u", "i") else "")); continue
        if b == "ي":
            prev = L[k - 1][1] if k else ""
            if prev == "i" and not v: continue          # long i
            out.append("y" + (v if v in ("a", "u", "i") else "")); continue
        if b == "ة":
            out.append("" if final_word else "t"); continue
        c = C.get(b)
        if c is None: continue
        out.append(c * (2 if sh and c else 1) if sh else c)
        if v in ("a", "u", "i") and not (last): out.append(v)
        elif v in ("a", "u", "i") and last and False: out.append(v)
    s = "".join(out)
    return s
def slug(title):
    t = re.sub(r"[()«»\"'،:؛.\-/]", " ", title); words = t.split()
    if not words or not re.search("[َُِ]", t): return None
    res = []
    for k, w in enumerate(words):
        art = bool(re.match(r"^[اٱ][َِ]?ل", w)) and len(w) > 3
        s = word(w, k == len(words) - 1, art)
        if art and len(words) > 1: s = "al-" + s
        res.append(s)
    s = "-".join(x for x in res if x); s = re.sub(r"[^a-z-]", "", s); s = re.sub(r"-+", "-", s).strip("-")
    return s or None
if __name__ == "__main__":
    for t in ["تَجْوِيدٌ", "الرِّبَا", "الصِّرَاطُ الْمُسْتَقِيمُ", "الاجْتِهَادُ", "أَهْلُ البَيْتِ", "ثَوَابٌ", "فِطْرَةٌ", "وُضُوءٌ", "صَلَاةُ الْجِنَازَةِ", "زَكَاةٌ", "ذَاتُ عِرْقٍ"]: print(t, slug(t))

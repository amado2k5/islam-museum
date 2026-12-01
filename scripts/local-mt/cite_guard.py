"""Keep {cite:...} tokens intact through machine translation (lane prose-gaps, track 0, dec-20261201-477).

Machine translation turned thousands of tokens such as {cite:tabari-tarikh-abu-al-fadl j.6 p.454} into
{alıntı:Tabari-tarikh-abu-al-Fadl j.6 s.454}, {حوالہ: ...}, {cita:...}: the keyword and often the source slug were
translated (repaired by scripts/repair/cite_tokens.py). Every importer of translated strings calls guard(): the
translation's tokens are put back exactly as they stand in the source string, in order; a translation whose number
of tokens differs from the source's is refused.
"""
import re

TOKEN = re.compile(r"\{[^{}:：\n]{1,25}[:：][^{}\n]*\}")


def guard(src, t):
    """Return (translation with the source's tokens restored, None), or (None, reason) when it cannot be done."""
    st, tt = TOKEN.findall(src or ""), TOKEN.findall(t or "")
    if not st and not tt:
        return t, None
    if len(st) != len(tt):
        return None, "cite tokens differ"
    it = iter(st)
    return TOKEN.sub(lambda m: next(it), t), None


if __name__ == "__main__":
    s = "قال {cite:kamil-ibn-al-athir p. 236} ثم {cite:muntazam v12 p.335}"
    assert guard(s, "dijo {cita:Kamil p. 236} luego {cita:muntazam v12 p.335}") == ("dijo {cite:kamil-ibn-al-athir p. 236} luego {cite:muntazam v12 p.335}", None)
    assert guard(s, "dijo {cita:Kamil p. 236}")[1] == "cite tokens differ"
    assert guard("no tokens", "sin fichas") == ("sin fichas", None)
    print("cite_guard: ok")

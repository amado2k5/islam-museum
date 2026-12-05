"""The number strings of a text, for the number check of scripts/local-mt/import_gt.py (founder-delegated decision of 4 December 2026).

A translation must carry every number of its source unchanged. The check compares the multiset of number strings found in
the source with the ones found in the translation. Translators change only how a number is WRITTEN: 1500 becomes 1,500 or
1.500 or "1 500" or "1 500" with a no-break space; Arabic-Indic and Urdu digits are the same numbers as Western digits.
Reading each digit run as its own number turned "1,500" into 1 and 500 and rejected about half of the records of the
laptop's Word run (24-record test, 4 December 2026). Digit groups of exactly three digits that follow a group of one to
three digits, separated by one comma, full stop, space, no-break space, narrow no-break space or thin space, are therefore
joined into one number before the comparison. A group of any other length is never joined, so a real loss ("1299" missing)
or a changed number ("68" becoming "688") still differs. The existing allowance for digits written for a number the source
spells in words is unchanged (import_gt.py).
"""
import re
import unicodedata

# a group of 1-3 digits, then one or more separator+3-digit groups, not touching other digits
_GROUPED = re.compile(r"(?<![\d])(\d{1,3})((?:[,.    ]\d{3})+)(?![\d])")
_CITE = re.compile(r"\{cite:[^}]*\}|\[\[[^\]|]+")


def _ascii_digits(s):
    return "".join(str(unicodedata.digit(c)) if c.isdigit() else c for c in s)


def digit_strings(text):
    """Sorted list of the number strings of `text` (Western, Arabic-Indic and Urdu digits count the same), with the
    thousands-separated groups joined. Citations and link ids are ignored."""
    t = _ascii_digits(_CITE.sub("", text))
    t = _GROUPED.sub(lambda m: m.group(1) + re.sub(r"\D", "", m.group(2)), t)
    return sorted(str(int(d)) for d in re.findall(r"\d+", t))

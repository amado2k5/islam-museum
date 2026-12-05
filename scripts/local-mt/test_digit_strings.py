"""Tests for scripts/local-mt/digit_strings.py. Run: python3 -m unittest scripts/local-mt/test_digit_strings.py"""
import os
import sys
import unittest

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from digit_strings import digit_strings as ds  # noqa: E402


class DigitStrings(unittest.TestCase):
    def test_thousands_separators_are_the_same_number(self):
        for w in ("1,500", "1.500", "1 500", "1 500", "1 500", "1 500"):
            self.assertEqual(ds("in " + w + " men"), ds("in 1500 men"), w)

    def test_larger_groups(self):
        self.assertEqual(ds("12,345,678"), ds("12345678"))
        self.assertEqual(ds("1 234 567"), ds("1234567"))

    def test_real_losses_still_differ(self):
        self.assertNotEqual(ds("year 1299 and 1300"), ds("year 1300"))  # 1299 missing
        self.assertNotEqual(ds("68 men"), ds("688 men"))  # 68 became 688
        self.assertNotEqual(ds("1500"), ds("1,50"))  # not a three-digit group
        self.assertNotEqual(ds("1500"), ds("1,5000"))

    def test_changed_digit_still_differs(self):
        self.assertNotEqual(ds("1429"), ds("149"))

    def test_other_groupings_are_not_joined(self):
        self.assertEqual(ds("5 and 100"), ["100", "5"])
        self.assertEqual(ds("chapter 3, 12 verses"), ["12", "3"])  # '3, 12': group is not three digits
        self.assertEqual(ds("pages 1999, 2000"), ["1999", "2000"])  # four-digit group is never joined
        self.assertEqual(ds("1, 2, 3"), ["1", "2", "3"])

    def test_arabic_indic_and_urdu_digits(self):
        self.assertEqual(ds("١٥٠٠"), ds("1500"))
        self.assertEqual(ds("۱٬۵۰۰".replace("٬", ",")), ds("1500"))

    def test_citations_are_ignored(self):
        self.assertEqual(ds("fact {cite:book-1500} here"), ds("fact here"))


if __name__ == "__main__":
    unittest.main()

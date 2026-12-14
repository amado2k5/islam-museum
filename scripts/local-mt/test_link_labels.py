import os, sys, unittest
sys.path.insert(0, os.path.dirname(__file__))
from import_gt import bad_link

SRC = "See [[concept/shahada|the testimony]]. {cite:x p.1} [[passage/quran-1-1|1:1]]"


class BadLinkTest(unittest.TestCase):
    def test_good_labels_pass(self):
        self.assertIsNone(bad_link(SRC, "Bkz. [[concept/shahada|tanıklık]]. {cite:x p.1} [[passage/quran-1-1|1:1]]"))

    def test_empty_label(self):
        self.assertIn("empty", bad_link(SRC, "Tanıklık [[concept/shahada|]]."))

    def test_label_swallows_citation(self):
        self.assertIn("citation", bad_link(SRC, "[[concept/shahada|tanıklık {cite:x p.1}]]"))

    def test_stretched_label(self):
        self.assertIn("stretched", bad_link(SRC, "[[concept/shahada|" + "kelime " * 20 + "]]"))

    def test_nested_link(self):
        self.assertIn("inside", bad_link(SRC, "[[concept/shahada|a [[concept/tawhid|b]] c]]"))


if __name__ == "__main__":
    unittest.main()

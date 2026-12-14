import os, sys, unittest
sys.path.insert(0, os.path.dirname(__file__))
from import_gt import bad_link, relink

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


class RelinkTest(unittest.TestCase):
    T = staticmethod(lambda ident: {"concept/tawhid": ["Tevhid"]}.get(ident, []))

    def test_reversed_markers_are_put_back(self):
        out = relink("Tevhid</x1> girişinde <x1> anlatılır.", ["concept/tawhid"], self.T)
        self.assertEqual(out.count("<x1>Tevhid</x1>"), 1)

    def test_empty_link_is_rewrapped(self):
        self.assertIn("<x1>Tevhid'in</x1>", relink("Bu Tevhid'in <x1></x1> ilkesidir.", ["concept/tawhid"], self.T))

    def test_good_link_is_untouched(self):
        s = "<x1>birlik</x1> ve Tevhid"
        self.assertEqual(relink(s, ["concept/tawhid"], self.T), s)

    def test_title_twice_is_left_alone(self):
        s = "Tevhid ve Tevhid </x1><x1>"
        self.assertEqual(relink(s, ["concept/tawhid"], self.T), s)


if __name__ == "__main__":
    unittest.main()

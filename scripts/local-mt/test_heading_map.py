import os, sys, tempfile, unittest
sys.path.insert(0, os.path.dirname(__file__))
import import_gt


def write(root, lang, name, text):
    d = os.path.join(root, "content", lang, "passage")
    os.makedirs(d, exist_ok=True)
    open(os.path.join(d, name), "w", encoding="utf-8").write(text)


class HeadingMapTest(unittest.TestCase):
    def build(self, ur_heading, tr_heading, n=30, ur_english_share=0):
        root = tempfile.mkdtemp()
        for i in range(n):
            write(root, "en", f"p{i}.md", "## Place in the museum\ntext\n")
            write(root, "ar", f"p{i}.md", "## موقعه في المتحف\nنص\n")
            write(root, "ur", f"p{i}.md", f"## {ur_heading}\nمتن\n")
            write(root, "tr", f"p{i}.md", f"## {tr_heading}\nmetin\n")
        import_gt.ROOT = root
        return root

    def test_english_heading_is_not_learnt_for_urdu(self):
        self.build("Place in the museum", "Müzedeki yeri")
        self.assertEqual(import_gt.heading_map("en", "ur"), {})

    def test_urdu_heading_is_learnt_for_urdu(self):
        self.build("عجائب گھر میں مقام", "Müzedeki yeri")
        self.assertEqual(import_gt.heading_map("en", "ur"), {"Place in the museum": "عجائب گھر میں مقام"})

    def test_english_heading_is_not_learnt_for_turkish_from_arabic(self):
        self.build("x", "Place in the museum")
        self.assertEqual(import_gt.heading_map("ar", "tr"), {})

    def test_turkish_heading_is_learnt_for_turkish_from_arabic(self):
        self.build("x", "Müzedeki yeri")
        self.assertEqual(import_gt.heading_map("ar", "tr"), {"موقعه في المتحف": "Müzedeki yeri"})

    def test_copied_arabic_heading_is_not_learnt_for_urdu(self):
        self.build("موقعه في المتحف", "Müzedeki yeri")
        self.assertEqual(import_gt.heading_map("ar", "ur"), {})


if __name__ == "__main__":
    unittest.main()

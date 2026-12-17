"""A whole train through land_train.py in a scratch checkout: every packet's release note becomes a file of its own
under canary.d/, and CANARY.md is never opened.

  python3 -m unittest discover -s scripts/research -p test_land_train.py     (from the repository root)

Needs PyYAML, as land_train.py does, and node with tsx (the lander runs scripts/check-filenames.ts and
scripts/canary.ts check). scripts/canary-writers.test.ts runs this file from `npm test`; on a machine without
PyYAML the tests here are reported as skipped, and the note writer itself is still tested by test_canary_note.py.
"""
import contextlib
import io
import os
import shutil
import sys
import tempfile
import unittest

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)
try:
    import yaml  # noqa: F401
    import land_train
except ImportError:  # PyYAML is not installed
    land_train = None
import canary_note  # noqa: E402

CANARY = "# Canary\n\n## v3.9.2 — 2026-12-16\n\n### Data\n- An entry the fold wrote.\n"
MANIFEST = """id: {id}
lane: test
stage: verified
author_agent: a
verifier_agent: b
model: m
date: 2026-12-16
base_commit: abc
entities: [place/{slug}]
new_entities: [place/{slug}]
canary: {canary}
ledger: {{file: docs/delegation/test-ledger.md, lines: ["{id} landed"]}}
"""


@unittest.skipIf(land_train is None, "PyYAML is not installed, and land_train.py needs it")
class Train(unittest.TestCase):
    def setUp(self):
        self.repo = tempfile.mkdtemp(prefix="land-train-repo-")
        self.packets = tempfile.mkdtemp(prefix="land-train-packets-")
        self.addCleanup(shutil.rmtree, self.repo, True)
        self.addCleanup(shutil.rmtree, self.packets, True)
        for d in ("canary.d", ".cache", "docs/delegation"):
            os.makedirs(os.path.join(self.repo, d))
        self.write("canary.d/README.md", "# canary.d\n")
        self.write("CANARY.md", CANARY)
        os.symlink(os.path.join(ROOT, "scripts"), os.path.join(self.repo, "scripts"))
        os.symlink(os.path.join(ROOT, "node_modules"), os.path.join(self.repo, "node_modules"))
        cwd = os.getcwd()
        self.addCleanup(os.chdir, cwd)
        os.chdir(self.repo)

    def write(self, rel, text):
        with open(os.path.join(self.repo, rel), "w", encoding="utf8") as fh:
            fh.write(text)

    def read(self, rel):
        with open(os.path.join(self.repo, rel), encoding="utf8") as fh:
            return fh.read()

    def packet(self, pid, canary):
        slug = "zz-" + pid
        d = os.path.join(self.packets, "packets", "verified", pid)
        os.makedirs(os.path.join(d, "files", "data", "place"))
        with open(os.path.join(d, "manifest.yaml"), "w", encoding="utf8") as fh:
            fh.write(MANIFEST.format(id=pid, slug=slug, canary=canary))
        with open(os.path.join(d, "files", "data", "place", slug + ".yaml"), "w", encoding="utf8") as fh:
            fh.write("id: place/%s\n" % slug)
        return d

    def land(self, *dirs):
        out = io.StringIO()
        with contextlib.redirect_stdout(out):
            code = land_train.main(list(dirs))
        return code, out.getvalue()

    def notes(self):
        return sorted(n for n in os.listdir("canary.d") if n != "README.md")

    def test_each_packet_gets_a_note_of_its_own_and_canary_md_is_not_touched(self):
        a = self.packet("test-lane-1", '{kind: Data, text: "25 pages now cite the card."}')
        b = self.packet("test-lane-2", '{kind: added, text: "A second packet,\\n  whose text runs over two lines."}')
        c = self.packet("test-lane-3", '{text: "A packet that names no kind."}')
        code, out = self.land(a, b, c)
        self.assertEqual(code, 0, out)
        today = canary_note.today()
        names = self.notes()
        self.assertEqual(len(names), 3)
        for name, pid in zip(names, ("test-lane-1", "test-lane-2", "test-lane-3")):
            self.assertRegex(name, r"^%s-%s-[0-9a-f]{8}\.md$" % (today, pid))
        self.assertEqual(self.read("canary.d/" + names[0]), "### Data\n- 25 pages now cite the card.\n")
        self.assertEqual(self.read("canary.d/" + names[1]), "### Added\n- A second packet, whose text runs over two lines.\n")
        self.assertEqual(self.read("canary.d/" + names[2]), "### Data\n- A packet that names no kind.\n")
        # The reader of the format has no problem with the folder, and the one file only the fold writes is as it was.
        self.assertTrue(canary_note.check_folder(".")["ok"])
        self.assertEqual(self.read("CANARY.md"), CANARY)
        # The lander stages from this list: the notes are in it, CANARY.md is not.
        staged = self.read(".cache/land-train-paths").split("\n")
        for name in names:
            self.assertIn("canary.d/" + name, staged)
        self.assertNotIn("CANARY.md", staged)
        self.assertIn("data/place/zz-test-lane-1.yaml", staged)
        self.assertIn("docs/delegation/test-ledger.md", staged)
        self.assertEqual(self.read("docs/delegation/test-ledger.md"), "- test-lane-1 landed\n- test-lane-2 landed\n- test-lane-3 landed\n")
        self.assertIn("release notes: 3 file(s) under canary.d/", out)

    def test_a_packet_whose_kind_is_not_a_kind_is_rejected_whole(self):
        good = self.packet("test-lane-4", '{kind: Fixed, text: "A good packet."}')
        bad = self.packet("test-lane-5", '{kind: Docs, text: "A packet filed under a kind that does not exist."}')
        code, out = self.land(good, bad)
        self.assertEqual(code, 1, out)
        self.assertRegex(out, r"REJECTED \S+test-lane-5 - canary\.kind 'Docs' is not one of Added, Changed")
        self.assertEqual(len(self.notes()), 1)
        self.assertIn("-test-lane-4-", self.notes()[0])
        self.assertTrue(os.path.exists("data/place/zz-test-lane-4.yaml"))
        self.assertFalse(os.path.exists("data/place/zz-test-lane-5.yaml"))  # none of its files was copied
        self.assertEqual(self.read("docs/delegation/test-ledger.md"), "- test-lane-4 landed\n")
        self.assertEqual(self.read("CANARY.md"), CANARY)

    def test_a_packet_without_a_release_note_lands_without_one(self):
        d = self.packet("test-lane-6", "{}")
        code, out = self.land(d)
        self.assertEqual(code, 0, out)
        self.assertEqual(self.notes(), [])
        self.assertTrue(os.path.exists("data/place/zz-test-lane-6.yaml"))

    def test_another_agents_broken_note_stops_the_train_with_its_name(self):
        self.write("canary.d/2026-12-15-someone-else.md", "loose text that is no entry\n")
        d = self.packet("test-lane-7", '{kind: Data, text: "A good packet."}')
        code, out = self.land(d)
        self.assertEqual(code, 1, out)
        self.assertIn("canary.d/2026-12-15-someone-else.md", out)
        self.assertEqual(len(self.notes()), 2)  # theirs is left alone; ours is written

    def test_it_must_run_at_the_root_of_a_checkout(self):
        os.chdir(self.packets)
        code, out = self.land(self.packet("test-lane-8", '{kind: Data, text: "x"}'))
        self.assertEqual(code, 2)
        self.assertIn("canary.d/ is not here", out)


if __name__ == "__main__":
    unittest.main()

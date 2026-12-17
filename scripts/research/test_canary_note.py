"""Tests of canary_note.py, the Python writer of release notes (standard library; node and tsx for the folder check).

  python3 -m unittest discover -s scripts/research -p test_canary_note.py     (from the repository root)

scripts/canary-writers.test.ts runs this file from `npm test` and, beside it, holds the writer to the one
definition of the format (renderNote and parseNote of scripts/lib/canary.ts).
"""
import os
import shutil
import sys
import tempfile
import unittest
from unittest import mock

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)
import canary_note  # noqa: E402


def scratch_checkout(test):
    """An empty folder that the tools take for a checkout: canary.d/ with its README, and the real scripts/ and
    node_modules/ linked in, so `node --import tsx scripts/canary.ts check` runs there as it does in the repository."""
    d = tempfile.mkdtemp(prefix="canary-note-")
    test.addCleanup(shutil.rmtree, d, True)
    os.makedirs(os.path.join(d, "canary.d"))
    with open(os.path.join(d, "canary.d", "README.md"), "w", encoding="utf8") as fh:
        fh.write("# canary.d\n")
    os.symlink(os.path.join(ROOT, "scripts"), os.path.join(d, "scripts"))
    os.symlink(os.path.join(ROOT, "node_modules"), os.path.join(d, "node_modules"))
    return d


def notes_in(d):
    return sorted(n for n in os.listdir(os.path.join(d, "canary.d")) if n != "README.md")


class Render(unittest.TestCase):
    def test_one_entry_under_its_kind(self):
        self.assertEqual(canary_note.render([("Data", "25 pages gain prose.")]), "### Data\n- 25 pages gain prose.\n")

    def test_kinds_in_the_order_of_the_release_notes_and_a_version_step(self):
        text = canary_note.render([("Tests", "A test."), ("Added", "One."), ("Tests", "Another."), ("Added", "Two.")], "minor")
        self.assertEqual(text, "---\nbump: minor\n---\n### Added\n- One.\n- Two.\n\n### Tests\n- A test.\n- Another.\n")

    def test_an_entry_is_one_line_whatever_white_space_it_came_with(self):
        self.assertEqual(canary_note.clean("  a\n### Added\r\n- b\t c d e  "), "a ### Added - b c d e")
        self.assertEqual(canary_note.render([("Fixed", "line one\n  line two\n")]), "### Fixed\n- line one line two\n")

    def test_refuses_what_the_reader_would_refuse(self):
        for entries, bump in (([("Docs", "x")], None), ([("Data", " \n ")], None), ([], None), ([("Data", "x")], "huge")):
            with self.assertRaises(ValueError):
                canary_note.render(entries, bump)

    def test_a_kind_is_matched_without_regard_to_case(self):
        self.assertEqual(canary_note.kind_of("data"), "Data")
        self.assertEqual(canary_note.kind_of(" rolled  back "), "Rolled back")
        self.assertIsNone(canary_note.kind_of("Docs"))
        self.assertIsNone(canary_note.kind_of(None))


class Names(unittest.TestCase):
    def name(self, packet, text="### Data\n- x\n"):
        return canary_note.packet_note_name("2026-12-16", packet, text)

    def test_date_packet_id_and_eight_hex_digits(self):
        self.assertRegex(self.name("islamenc-104-1"), r"^2026-12-16-islamenc-104-1-[0-9a-f]{8}\.md$")

    def test_every_name_fits_the_rule_of_the_folder(self):
        for packet in ("islamenc-104-1", "Claude_Persons.12", "a", "", "ــ", "حزمة-٣", "x" * 200, "--weird--id--", 7, "UPPER CASE Id"):
            name = self.name(packet)
            m = canary_note.NOTE_NAME.match(name)
            self.assertTrue(m, name)
            self.assertLessEqual(len(m.group(2)), 80, name)

    def test_two_packets_never_share_a_name_and_a_changed_text_changes_it(self):
        self.assertNotEqual(self.name("lane-a_b-1"), self.name("lane-a-b-1"))  # both ids give the slug lane-a-b-1
        self.assertNotEqual(self.name("x" * 100 + "1"), self.name("x" * 100 + "2"))  # ids that differ after the cut
        self.assertNotEqual(self.name("p-1"), self.name("p-1", "### Data\n- y\n"))
        self.assertEqual(self.name("p-1"), self.name("p-1"))  # the same packet and text: the same name, the same bytes


class Write(unittest.TestCase):
    def test_never_writes_over_a_note(self):
        d = tempfile.mkdtemp(prefix="canary-note-")
        self.addCleanup(shutil.rmtree, d, True)
        name = "2026-12-16-p-1-0a1b2c3d.md"
        self.assertEqual(canary_note.write_note(d, name, "### Data\n- one\n"), ("canary.d/" + name, True))
        self.assertEqual(canary_note.write_note(d, name, "### Data\n- one\n"), ("canary.d/" + name, False))
        with self.assertRaises(FileExistsError):
            canary_note.write_note(d, name, "### Data\n- two\n")
        with open(os.path.join(d, "canary.d", name), encoding="utf8") as fh:
            self.assertEqual(fh.read(), "### Data\n- one\n")
        with self.assertRaises(ValueError):
            canary_note.write_note(d, "Not A Note.md", "### Data\n- one\n")


class PacketNotes(unittest.TestCase):
    """With the real reader: `scripts/canary.ts check` runs on the scratch folder."""

    def test_one_note_per_packet_read_back_by_the_reader(self):
        d = scratch_checkout(self)
        packets = [("dir/a", "islamenc-104-1", "Data", "25 pages now cite the card.\n"),
                   ("dir/b", "islamenc-104-2", "added", "صفحة ⁦(مثال)⁩ gains a section — with `code`, \"quotes\" and ### a hash."),
                   ("dir/c", "islamenc-104-3", "Docs", "A kind that is not a kind.")]
        notes, refused, trouble = canary_note.write_packet_notes(d, packets, "2026-12-16")
        self.assertIsNone(trouble)
        self.assertEqual(sorted(notes), ["dir/a", "dir/b"])
        self.assertIn("is not one of", refused["dir/c"])
        self.assertEqual(notes_in(d), sorted(os.path.basename(p) for p in notes.values()))
        with open(os.path.join(d, notes["dir/a"]), encoding="utf8") as fh:
            self.assertEqual(fh.read(), "### Data\n- 25 pages now cite the card.\n")
        with open(os.path.join(d, notes["dir/b"]), encoding="utf8") as fh:
            self.assertTrue(fh.read().startswith("### Added\n- صفحة ⁦(مثال)⁩ gains"))
        self.assertTrue(canary_note.check_folder(d)["ok"])
        # The same train again, as after a failed run: the same names, nothing written twice, nothing overwritten.
        again, refused2, _ = canary_note.write_packet_notes(d, packets, "2026-12-16")
        self.assertEqual(again, notes)
        self.assertEqual(len(notes_in(d)), 2)

    def test_another_agents_broken_note_is_reported_and_left_alone(self):
        d = scratch_checkout(self)
        with open(os.path.join(d, "canary.d", "2026-12-15-someone-else.md"), "w", encoding="utf8") as fh:
            fh.write("loose text that is no entry\n")
        notes, refused, trouble = canary_note.write_packet_notes(d, [("dir/a", "p-1", "Data", "A good entry.")], "2026-12-16")
        self.assertEqual(list(notes), ["dir/a"])
        self.assertEqual(refused, {})
        self.assertIn("canary.d/2026-12-15-someone-else.md", trouble)
        self.assertEqual(len(notes_in(d)), 2)  # theirs is still there, and so is ours

    def test_a_note_the_reader_cannot_read_is_taken_back_and_its_packet_refused(self):
        d = scratch_checkout(self)

        def reader_says_no(root):
            bad = [n for n in notes_in(root) if "-p-2-" in n]
            return {"ran": True, "ok": False, "problems": {bad[0]: ["line 2: made-up problem"]}, "output": ""}

        with mock.patch.object(canary_note, "check_folder", reader_says_no):
            notes, refused, trouble = canary_note.write_packet_notes(d, [("dir/a", "p-1", "Data", "Good."), ("dir/b", "p-2", "Data", "Bad.")], "2026-12-16")
        self.assertEqual(list(notes), ["dir/a"])
        self.assertIn("cannot be read: line 2: made-up problem", refused["dir/b"])
        self.assertIsNone(trouble)
        self.assertEqual(notes_in(d), [os.path.basename(notes["dir/a"])])

    def test_when_the_check_cannot_run_nothing_is_left_behind(self):
        d = tempfile.mkdtemp(prefix="canary-note-")  # no scripts/, no node_modules/: the tool cannot start
        self.addCleanup(shutil.rmtree, d, True)
        os.makedirs(os.path.join(d, "canary.d"))
        notes, refused, trouble = canary_note.write_packet_notes(d, [("dir/a", "p-1", "Data", "An entry.")], "2026-12-16")
        self.assertIsNone(notes)
        self.assertIn("could not run", trouble)
        self.assertEqual(os.listdir(os.path.join(d, "canary.d")), [])

    def test_a_note_that_was_there_before_is_never_removed(self):
        d = tempfile.mkdtemp(prefix="canary-note-")
        self.addCleanup(shutil.rmtree, d, True)
        body = canary_note.render([("Data", "An entry.")])
        name = canary_note.packet_note_name("2026-12-16", "p-1", body)
        canary_note.write_note(d, name, body)  # already on main, say
        notes, _, trouble = canary_note.write_packet_notes(d, [("dir/a", "p-1", "Data", "An entry.")], "2026-12-16")
        self.assertIsNone(notes)  # the check cannot run here either
        self.assertEqual(os.listdir(os.path.join(d, "canary.d")), [name])


class Folder(unittest.TestCase):
    def test_the_check_names_each_file_at_fault(self):
        d = scratch_checkout(self)
        self.assertTrue(canary_note.check_folder(d)["ok"])
        with open(os.path.join(d, "canary.d", "notes.txt"), "w") as fh:
            fh.write("x")
        with open(os.path.join(d, "canary.d", "2026-12-16-bad-kind.md"), "w") as fh:
            fh.write("### Docs\n- An entry under a subhead that is not a kind.\n")
        res = canary_note.check_folder(d)
        self.assertTrue(res["ran"])
        self.assertFalse(res["ok"])
        self.assertEqual(sorted(res["problems"]), ["2026-12-16-bad-kind.md", "notes.txt"])


if __name__ == "__main__":
    unittest.main()

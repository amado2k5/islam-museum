"""pr_land.py never pushes a release note that cannot be read.

  python3 -m unittest discover -s scripts/research -p test_pr_land.py     (from the repository root)

A scratch repository with a bare `origin` beside it; pr_land.py is run in it as an agent runs it. Standard library,
git, and node with tsx. The refusal comes before the push, so no test here reaches `gh`.
scripts/canary-writers.test.ts runs this file from `npm test`.
"""
import os
import shutil
import subprocess
import sys
import tempfile
import unittest

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)
import pr_land  # noqa: E402

GIT = ["git", "-c", "user.name=test", "-c", "user.email=test@example.invalid", "-c", "commit.gpgsign=false", "-c", "init.defaultBranch=main"]


class Push(unittest.TestCase):
    def setUp(self):
        self.base = tempfile.mkdtemp(prefix="pr-land-")
        self.addCleanup(shutil.rmtree, self.base, True)
        self.origin = os.path.join(self.base, "origin.git")
        self.repo = os.path.join(self.base, "repo")
        os.makedirs(self.repo)
        self.git("init", "-q", "--bare", self.origin, cwd=self.base)
        self.git("init", "-q")
        os.makedirs(os.path.join(self.repo, "canary.d"))
        self.write("canary.d/README.md", "# canary.d\n")
        self.write("CANARY.md", "# Canary\n\n## v3.9.2 — 2026-12-16\n")
        self.git("add", "canary.d/README.md", "CANARY.md")
        self.git("commit", "-q", "-m", "base")
        self.git("remote", "add", "origin", self.origin)
        self.git("push", "-q", "origin", "HEAD:main")
        self.git("checkout", "-q", "-b", "agent/change")
        # The tools, as in a real worktree; not tracked, so they are in no commit of the scratch repository.
        os.symlink(os.path.join(ROOT, "scripts"), os.path.join(self.repo, "scripts"))
        os.symlink(os.path.join(ROOT, "node_modules"), os.path.join(self.repo, "node_modules"))

    def git(self, *args, cwd=None):
        r = subprocess.run(GIT + list(args), cwd=cwd or self.repo, capture_output=True, text=True)
        self.assertEqual(r.returncode, 0, r.stdout + r.stderr)
        return r.stdout

    def write(self, rel, text):
        with open(os.path.join(self.repo, rel), "w", encoding="utf8") as fh:
            fh.write(text)

    def run_pr_land(self):
        env = dict(os.environ, GIT_AUTHOR_NAME="test", GIT_AUTHOR_EMAIL="test@example.invalid", GIT_COMMITTER_NAME="test", GIT_COMMITTER_EMAIL="test@example.invalid")
        return subprocess.run([sys.executable, os.path.join(HERE, "pr_land.py")], cwd=self.repo, capture_output=True, text=True, env=env, timeout=240)

    def pushed(self):
        return self.git("ls-remote", "--heads", "origin")

    def test_a_branch_with_an_unreadable_note_is_not_pushed(self):
        self.write("canary.d/2026-12-16-my-change.md", "### Docs\n- An entry under a subhead that is not a kind.\n")
        self.git("add", "canary.d/2026-12-16-my-change.md")
        self.git("commit", "-q", "-m", "a change with a bad note")
        r = self.run_pr_land()
        self.assertNotEqual(r.returncode, 0)
        self.assertIn("release notes under canary.d/ are not in order", r.stderr)
        self.assertIn("canary.d/2026-12-16-my-change.md", r.stderr)
        self.assertNotIn("agent/change", self.pushed())

    def test_a_note_left_out_of_the_commit_stops_the_push(self):
        self.write("change.txt", "a change\n")
        self.git("add", "change.txt")
        self.git("commit", "-q", "-m", "a change whose note was written and not staged")
        self.write("canary.d/2026-12-16-forgotten.md", "### Added\n- A good entry that is in no commit.\n")
        r = self.run_pr_land()
        self.assertNotEqual(r.returncode, 0)
        self.assertIn("release notes that are in no commit", r.stderr)
        self.assertIn("canary.d/2026-12-16-forgotten.md", r.stderr)
        self.assertNotIn("agent/change", self.pushed())

    def test_a_note_named_like_one_on_main_stops_the_merge_and_is_not_overwritten(self):
        name = "canary.d/2026-12-16-same-name.md"
        self.write(name, "### Added\n- My entry.\n")
        self.git("add", name)
        self.git("commit", "-q", "-m", "my note")
        # Meanwhile another agent's note of the same name lands on main.
        other = os.path.join(self.base, "other")
        self.git("clone", "-q", "--branch", "main", self.origin, other, cwd=self.base)
        with open(os.path.join(other, name), "w", encoding="utf8") as fh:
            fh.write("### Fixed\n- Their entry.\n")
        self.git("add", name, cwd=other)
        self.git("commit", "-q", "-m", "their note", cwd=other)
        self.git("push", "-q", "origin", "HEAD:main", cwd=other)
        r = self.run_pr_land()
        self.assertNotEqual(r.returncode, 0)
        self.assertIn("a release note of the same name is already on main: " + name, r.stderr)
        self.assertNotIn("agent/change", self.pushed())
        self.assertIn("Their entry.", self.git("show", "origin/main:" + name))

    def test_the_check_answers_for_a_folder(self):
        self.assertIsNone(pr_land.notes_not_in_order(self.repo))
        self.write("canary.d/2026-12-16-good.md", "### Added\n- A good entry.\n")
        self.assertIsNone(pr_land.notes_not_in_order(self.repo))
        self.write("canary.d/notes.txt", "x")
        self.assertIn("canary.d/notes.txt", pr_land.notes_not_in_order(self.repo))
        bare = tempfile.mkdtemp(prefix="pr-land-bare-")  # no tools here: the check cannot run, and says so
        self.addCleanup(shutil.rmtree, bare, True)
        self.assertIn("could not run", pr_land.notes_not_in_order(bare))


if __name__ == "__main__":
    unittest.main()

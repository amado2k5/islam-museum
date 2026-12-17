#!/usr/bin/env python3
"""Land your own pull request with the fewest conflicts (lane prose-gaps; every agent; doc 92 section 7b).

Run from your own worktree on your PR branch after committing:

  python3 scripts/research/pr_land.py [--title "..."] [--body "..."]

Steps (repeated up to 6 times until the merge goes through): fetch origin/main; merge it into your branch;
resolve the files every agent touches the same way, never by hand:
  docs/library/enrichment/claims.yaml  -> keep both sides (append-only)
  docs/coverage.md                     -> take main's, then regenerate it with `npm run coverage`
  CANARY.md                            -> keep both sides. Only a branch that still edits the file directly (the older
                                          way) can meet this; a release note is a new file under canary.d/ and never
                                          conflicts, and only the fold writes CANARY.md
                                          (docs/engineering/15-release-notes-and-versioning.md)
  canary.d/<a note>                    -> stop: a note of that name is already on main; rename your own, never edit theirs
any other conflicting file -> stop and print it (it is another agent's work: three-way merge it yourself, never overwrite);
then check the release notes under canary.d/: none left out of the commit, and every one readable by the check
`npm run validate` runs (a note that cannot be read stops the validator and the site build for everyone, so it is
never pushed); push, open the PR if none exists, and squash-merge it. Never force-pushes, never deploys.
"""
import os
import re
import subprocess
import sys
import time

import canary_note  # scripts/research/canary_note.py: the check of the release notes under canary.d/


def run(*a, check=False):
    r = subprocess.run(a, capture_output=True, text=True)
    if check and r.returncode:
        sys.exit((r.stdout + r.stderr)[-600:])
    return r


def conflicts():
    return [l[3:] for l in run("git", "status", "--porcelain").stdout.splitlines() if l[:2] in ("UU", "AA", "DU", "UD", "AU", "UA")]


def keep_both(path):
    t = open(path, encoding="utf8").read()
    t = re.sub(r"^(<<<<<<< .*|=======|>>>>>>> .*)\n", "", t, flags=re.M)
    open(path, "w", encoding="utf8").write(t)


def notes_not_in_order(root="."):
    """Why this branch must not be pushed as it is, or None: every file under canary.d/ has to be a note the reader
    can read (`scripts/canary.ts check`, the check `npm run validate` runs). One bad note on main stops the validator
    and the site build for every agent."""
    res = canary_note.check_folder(root)
    if res["ok"]:
        return None
    if not res["ran"]:
        return "the release notes check (node --import tsx scripts/canary.ts check) could not run, so nothing was pushed:\n" + res["output"]
    return "the release notes under canary.d/ are not in order, so nothing was pushed; fix your own note (canary.d/README.md):\n" + res["output"]


def main():
    args = sys.argv[1:]
    title = args[args.index("--title") + 1] if "--title" in args else None
    body = args[args.index("--body") + 1] if "--body" in args else "Prose-gaps lane change; checks run before this PR.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)"
    for attempt in range(6):
        run("git", "fetch", "-q", "origin")
        m = run("git", "merge", "-q", "origin/main", "-m", "Merge origin/main")
        if m.returncode:
            other = []
            notes = []
            regen = False
            for f in conflicts():
                if f in ("CANARY.md", "docs/library/enrichment/claims.yaml"):
                    keep_both(f)
                    run("git", "add", f)
                elif f == "docs/coverage.md":
                    run("git", "checkout", "--theirs", f)
                    run("git", "add", f)
                    regen = True
                elif f.startswith(canary_note.NOTES_DIR + "/"):
                    notes.append(f)
                else:
                    other.append(f)
            if notes:
                sys.exit("a release note of the same name is already on main: " + ", ".join(notes) + ". Give your own note another name (canary.d/README.md); never edit or overwrite the one on main.")
            if other:
                sys.exit("conflicts in other agents' files, merge these by hand (three-way, never overwrite): " + ", ".join(other))
            if regen:
                run("node", "--max-old-space-size=28000", "--import", "tsx", "scripts/report/coverage.ts")
                run("git", "add", "docs/coverage.md")
            run("git", "commit", "-q", "-m", "Merge origin/main")
        run(sys.executable, os.path.join(os.path.dirname(os.path.abspath(__file__)), "fix_claims.py"))  # a merge can drop the state/date lines of a claim
        if run("git", "status", "--porcelain", "docs/library/enrichment/claims.yaml").stdout.strip():
            run("git", "add", "docs/library/enrichment/claims.yaml")
            run("git", "commit", "-q", "-m", "claims: restore state/date after merge")
        # Never push a path Windows cannot hold (nul, aux, con..., bad characters; laptop lane, 3 Dec 2026).
        changed = run("git", "diff", "--name-only", "--diff-filter=ACMR", "origin/main...HEAD").stdout
        fn = subprocess.run(["node", "--import", "tsx", "scripts/check-filenames.ts", "--paths"], input=changed, capture_output=True, text=True)
        if fn.returncode:
            sys.exit("illegal file names in this branch, rename them (docs/agents/workflow.md):\n" + fn.stdout)
        # A release note is a new file, so it is easy to leave out of the commit: never push the change without it.
        loose = [l[3:] for l in run("git", "status", "--porcelain", "--", canary_note.NOTES_DIR).stdout.splitlines() if l[:2] == "??"]
        if loose:
            sys.exit("release notes that are in no commit, so nothing was pushed: " + ", ".join(loose) + ". Add them to your commit (git add, then commit), or remove the note of a packet you threw out: a change is pushed with its release note (canary.d/README.md).")
        why = notes_not_in_order()
        if why:
            sys.exit(why)
        run("git", "push", "-q", "-u", "origin", "HEAD")
        if run("gh", "pr", "view", "--json", "number").returncode:
            t = title or run("git", "log", "-1", "--format=%s").stdout.strip()
            run("gh", "pr", "create", "--base", "main", "--title", t, "--body", body, check=True)
        r = run("gh", "pr", "merge", "--squash")
        if r.returncode == 0:
            print("merged", run("gh", "pr", "view", "--json", "number", "-q", ".number").stdout.strip())
            return
        print("not merged yet (main moved?), retrying:", (r.stdout + r.stderr).strip()[-120:])
        time.sleep(5)
    sys.exit("could not merge after 6 tries")


if __name__ == "__main__":
    main()

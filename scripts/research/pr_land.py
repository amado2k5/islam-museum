#!/usr/bin/env python3
"""Land your own pull request with the fewest conflicts (lane prose-gaps; every agent; doc 92 section 7b).

Run from your own worktree on your PR branch after committing:

  python3 scripts/research/pr_land.py [--title "..."] [--body "..."]

Steps (repeated up to 6 times until the merge goes through): fetch origin/main; merge it into your branch;
resolve the files every agent touches the same way, never by hand:
  CANARY.md, docs/library/enrichment/claims.yaml  -> keep both sides (append-only; also the .gitattributes union rule)
  docs/coverage.md                                -> take main's, then regenerate it with `npm run coverage`
any other conflicting file -> stop and print it (it is another agent's work: three-way merge it yourself, never overwrite);
then push, open the PR if none exists, and squash-merge it. Never force-pushes, never deploys.
"""
import os
import re
import subprocess
import sys
import time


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


def main():
    args = sys.argv[1:]
    title = args[args.index("--title") + 1] if "--title" in args else None
    body = args[args.index("--body") + 1] if "--body" in args else "Prose-gaps lane change; checks run before this PR.\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)"
    for attempt in range(6):
        run("git", "fetch", "-q", "origin")
        m = run("git", "merge", "-q", "origin/main", "-m", "Merge origin/main")
        if m.returncode:
            other = []
            regen = False
            for f in conflicts():
                if f in ("CANARY.md", "docs/library/enrichment/claims.yaml"):
                    keep_both(f)
                    run("git", "add", f)
                elif f == "docs/coverage.md":
                    run("git", "checkout", "--theirs", f)
                    run("git", "add", f)
                    regen = True
                else:
                    other.append(f)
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

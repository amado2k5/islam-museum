# Proposal: release notes as separate files (`canary.d/`)

Status: **approved by the founder on 16 December 2026, in chat ("Yes, build it"), and built in the pull request
that adds this file (11711). The wording of `AGENTS.md` (section 7) and the daily fold were approved by the
founder the same day, in chat ("Yes, do both"), and the wording is applied as written in section 7.**

Risk rating: `non-impacting`. No submission document under `docs/outreach/` names `CANARY.md`; the public
changelog page keeps its address and its content.

Written by Claude Fable 5.2 (Claude Code) in the session that runs the school's course sessions.

## 1. What is proposed

Every change still carries a release note for readers in the same commit. The note is written as **a new file
of its own under `canary.d/`**, no longer as lines added at the top of `CANARY.md`. One step, the fold, moves
the waiting notes into `CANARY.md`. The changelog page reads both, so a note is public from the first build
after it lands, folded or not.

## 2. Why

The founder's question (16 December 2026): "can canary.md be designed in a way that it allows multiple writers
to write to it and aggregate later or come up with the most modern pattern that has solved this for AI agents",
and "even if you can explore using github features itself, anything".

What the repository showed that evening, at commit `7e2ccf14abe` of `main`:

| Measure | Value |
| --- | --- |
| Size of `CANARY.md` | 3,548,708 bytes, 12,088 lines, 29 release blocks |
| Commits that changed it in the 24 hours before | 121 |
| Commits that changed it in the 7 days before | 2,324 |
| Subheads repeated inside one release block | 71, in 17 of the 29 blocks |
| Entries (bullets over 60 characters) | 5,847 |
| Entries that appear word for word more than once | 113 |
| Entries standing under a release with no subhead | 8 |

`.gitattributes` already carries `CANARY.md merge=union`: on a writer's machine git keeps both sides and never
stops. That is how many agents have been able to write to the file at once, and it is the likely cause of the
repeated subheads and entries above (an inference: the repeats were counted, not traced to their merges).

GitHub's own merge check does not appear to use that setting. The evidence is a GitHub community discussion
("Pull request conflicts: Support merge=union", link in section 9) that is some years old; it could not be
confirmed from this repository's history, because agents merge `main` into their branch before they open a pull
request (of the last 250 merges into `main`, 7 had both sides changing the file and none would have conflicted).
It would explain why a pull request that waits a few minutes can no longer be merged until its branch has taken
`main` again.

## 3. The design

- **The note.** `canary.d/<YYYY-MM-DD>-<slug>.md`, written exactly as the entries were written in `CANARY.md`: a
  `### Kind` subhead, then one bullet per change. An optional front matter block carries
  `bump: patch | minor | major`. Nothing else may stand in the file. A note on `main` is never edited; a
  correction is a new note. Guide: `canary.d/README.md`.
- **The fold.** `npm run canary:fold` moves the waiting notes into `CANARY.md` and deletes the folded files. With
  no version step asked for, the entries join the current top block, each under its subhead, and that block is
  put in order on the way (one subhead per kind, in the order of the rule set, no entry twice). When a note asks
  for a version step, one new block opens on top for the highest step asked for. Everything outside the block
  that is written is kept byte for byte. One writer at a time, in a pull request of its own.
- **The page.** The changelog page shows the waiting notes in the newest release block.
- **The checks.** `npm run validate` checks every note; the site build stops on a note it cannot read; a new job
  of the Validate workflow checks that a pull request adds a note or changes `CANARY.md`.
- **The changeover.** Appending straight to `CANARY.md` keeps working. The scripts that write to it are moved
  over one at a time, in changes of their own.

This is the pattern that towncrier, Changesets and scriv use for the same problem (links in section 9), and the
repository already uses it for stubs (`data/_stubs.d/`), for the school's picture records
(`school/assets/register.d/`) and for decisions waiting to be recorded (`docs/decisions/inbox/`).

## 4. What was considered and not chosen

| Option | Why not |
| --- | --- |
| GitHub's merge queue | The proper GitHub tool for many writers to one branch, but GitHub offers it only to repositories owned by an organisation; this one is under a personal account. |
| The note in the pull request's text, collected by GitHub's release notes | No file to conflict over, but the notes would live in GitHub and not in git until collected, and one lander pull request carries many packets. |
| The union merge alone (today's state) | Already on. It hides the conflict on the writer's machine, repeats lines, and does not appear to help GitHub's merge check. |
| GitHub's auto-merge and "update branch" button | Both are off; neither removes the conflict. |
| Notes derived from commit messages | The rule asks for a note written for readers, "never a bare commit message". |

## 5. Files this change touches, and the intent of each

| File | Intent |
| --- | --- |
| `scripts/lib/canary.ts` (new) | The one reader of the note format; the fold; the changelog page's view of waiting notes. |
| `scripts/canary.ts` (new) | The tool: `new`, `check`, `fold`, `pr-check`. |
| `scripts/canary.test.ts` (new) | 14 tests of the format, the fold, the page's view and the tool. |
| `package.json` | `canary:new`, `canary:check`, `canary:fold`; `validate` runs the note check after the file-name check. |
| `site/src/lib/version.ts` | Reads the notes beside `CANARY.md`; stops on a note it cannot read; `changelogBlocks()`. |
| `site/src/pages/[lang]/changelog/index.astro` | Shows `changelogBlocks()`. No new string, no change of layout. |
| `.github/workflows/validate.yml` | A fourth job, `release-note`, beside the other three. |
| `canary.d/README.md` (new) | The writer's guide. |
| `canary.d/2026-12-16-release-notes-as-separate-files.md` (new) | This change's own release note, written the new way. |
| `CANARY.md` | The rules paragraph at its head. No release block is touched. |
| `docs/engineering/15-release-notes-and-versioning.md` | The rule set, with a new section "Notes as separate files". |
| `CONTRIBUTING.md`, `.github/PULL_REQUEST_TEMPLATE.md` | The one paragraph and the one checklist line about the release note. |
| `docs/delegation/canary-fragments-proposal.md` (new) | This file. |

## 6. What this change does not touch

- `AGENTS.md`. Its two rules ("Canary release notes", "Canary workflow") still say that an entry is appended to
  `CANARY.md`. Section 7 proposes their new wording.
- The lander of the packet pipeline (`scripts/research/land_train.py`, `pr_land.py`), the harvest and
  translation scripts and the other programs that append to `CANARY.md` (about thirty files under `scripts/`).
  They keep working as they are.
- The two deploy workflows. They read the version from the top block of `CANARY.md`, as before, so a version
  step asked for by a note shows on the site once the notes are folded.
- `.gitattributes`. The union merge stays while direct edits are still accepted.
- Every release block of `CANARY.md`. The repeats counted in section 2 are left as they are; the fold puts in
  order only the block it writes into, when it is first run.
- The other shared files where agents met on 16 December 2026 (the school's decision numbers and catalogue). The
  same pattern would serve them; that is a separate proposal.

## 7. Wording for `AGENTS.md` (approved by the founder on 16 December 2026 and applied)

In the rule **"Canary release notes"**, replace "appends its entry to `CANARY.md` in the same commit, under the
current version block, grouped by kind and written for readers" with:

> adds its entry in the same commit as **a new file of its own under `canary.d/`** (`<YYYY-MM-DD>-<slug>.md`;
> `canary.d/README.md`), grouped by kind and written for readers

and add after "A change without its canary entry is not finished and does not merge.":

> No agent writes into another agent's note, opens a release block by hand, or runs the fold
> (`npm run canary:fold`) inside the pull request of another change: the fold moves the notes into `CANARY.md`
> and opens a new release block when a note asks for a version step (`bump:`). Appending straight to
> `CANARY.md`, the older way, is accepted only from the scripts that have not been moved over yet.

In the rule **"Canary workflow"**, step (2), replace "Update `CANARY.md` in the same working tree: append the
entry under the current version block, grouped by kind; if the change bumps the version, open the new block on
top with the new version and today's date." with:

> Add your release note in the same working tree: a new file under `canary.d/`, grouped by kind; if the change
> bumps the version, say so in the note (`bump: patch | minor | major`).

## 8. Open points for the founder

1. **Who runs the fold, and when.** Decided by the founder on 16 December 2026 ("Yes, do both"): the session
   that runs the school's course sessions folds once a day, in a pull request of its own, until the founder
   names another writer. Since section 8a he can also fold himself, from the Actions tab. Until a fold, notes wait in `canary.d/` and are shown on the changelog page all the
   same.
2. **The wording of section 7.** Approved and applied on 16 December 2026.
3. **Moving the lander and the scripts over** (still open), so that `CANARY.md` has one writer, the fold. After that the
   union merge can be removed from `.gitattributes`.
   *16 December 2026: done for every program in the repository, in the change recorded in
   `docs/delegation/canary-writers-proposal.md` (the founder started that task the same day). Removing the union
   merge and the sentence of `AGENTS.md` that accepts direct edits is proposed there, section 7, and waits for the
   founder.*

## 8a. The fold as a workflow the founder starts (approved 16 December 2026)

The founder asked in chat whether a workflow could open the fold's pull request, so that he can run the fold
himself at any time, and approved it ("Yes, write it").

- **File added:** `.github/workflows/canary-fold.yml`, started by hand only (`workflow_dispatch`), with one
  input, "dry run".
- **What it does:** checks the waiting notes, runs `npm run canary:fold`, runs `scripts/canary.test.ts` on the
  result, commits `CANARY.md` and the removed notes to a new branch and opens the pull request against `main`.
  It never merges, never pushes to `main` and publishes nothing; it is not a deploy.
- **Why the checks are inside it:** GitHub starts no workflow for a pull request that a workflow opened, so the
  Validate run does not check this one.
- **The repository setting:** "Allow GitHub Actions to create and approve pull requests" was off on
  16 December 2026 (read through the API) and is the founder's to change. While it is off the workflow still
  pushes the branch and its summary gives the link that opens the pull request with one click.
- **Files touched besides it:** `scripts/canary.test.ts` (four tests that hold the workflow's shape),
  `docs/engineering/15-release-notes-and-versioning.md`, `canary.d/README.md`, this file.
- **Risk:** `non-impacting`. It is the first workflow of this repository that commits and pushes, and it asks
  for `contents: write` and `pull-requests: write` for that; it is started by hand, by someone with write
  access, and writes only to a branch named `chore/canary-fold-...`.
- **How it was tried:** each of its steps was run as written, in seven throw-away repositories with a stand-in
  for `gh` (two notes with the pull request allowed and refused, no note, a dry run, a fold pull request already
  open, a note that cannot be read, a note that asks for a version step).

## 9. Sources

- GitHub community discussion, "Pull request conflicts: Support merge=union":
  https://www.github.com/orgs/community/discussions/9288
- GitHub documentation, "Merging a pull request with a merge queue" (which repositories may use it):
  https://docs.github.com/en/pull-requests/how-tos/merge-and-close-pull-requests/merging-a-pull-request-with-a-merge-queue
- towncrier: https://github.com/twisted/towncrier
- "The changesets pattern" (scriv-release): https://whitphx.github.io/scriv-release/changesets/

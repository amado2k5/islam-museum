# Proposal: the fold becomes the only writer of `CANARY.md`

Status: **scope approved by the founder on 16 December 2026.** The founder started this task that day, through
the session that runs the school's course sessions, and the task brief states that his starting it is his
approval of this scope. It is point 3 of section 8 of `docs/delegation/canary-fragments-proposal.md` ("moving the
lander and the scripts over"). Built in the pull request that adds this file.

Risk rating: `non-impacting`. No submission document names `CANARY.md` (checked in the earlier proposal); the
public changelog page keeps its address and shows the same entries, because it already reads `canary.d/`.

Written by Claude Fable 5.2 (Claude Code), in a session started for this task, in a worktree of its own.

## 1. What is proposed

Every program in the repository that wrote release notes into `CANARY.md` writes them as note files under
`canary.d/` instead, in the format that `scripts/lib/canary.ts` reads. After this change the only program that
writes `CANARY.md` is the fold (`npm run canary:fold`, `scripts/canary.ts`), with one exception that is listed
and explained in section 5.

Nothing here changes the note format, the fold, the deploy workflows, `.gitattributes` or `AGENTS.md`. Nothing
here refuses a direct edit of `CANARY.md`: a lander that still runs from an older checkout keeps working exactly
as before.

## 2. The writers that were found

Searched on `origin/main` at `4c566c317f2` (16 December 2026): every tracked file outside `content/`, `data/` and
the prose of `docs/` that names `CANARY` or `canary`, in any case (`scripts/`, `tools/`, `workers/`, `.github/`,
`.githooks/`, `gaming/`, `university/`, `school/`, `site/`, and the root).

| Program | What it wrote | Who runs it |
| --- | --- | --- |
| `scripts/research/land_train.py`, `add_canary()` | One line per packet (`- <text>`) under the `### Kind` subhead of the top release block, from the packet manifest's `canary` field. | The landers of the packet pipeline, once per train. |
| `scripts/research/pr_land.py`, `keep_both()` | No note. On a merge conflict in `CANARY.md` it rewrote the file with both sides kept. | Any agent that lands its own pull request with it. |
| `scripts/local-mt/ship.sh` | No new line. It rewrote the count inside one old entry ("First Spanish prose: N records", today in the block of an older release). | The local translation lane; last run on 19 November 2026 (`autoship.sh` calls it). |
| `scripts/local-mt/ship_gt.sh` | The same count, the same way. | The document-translation rounds (`gt_round.sh`, `gm_round.sh`, `word_round.sh`); last run on 19 November 2026. |
| The lander's written brief, `docs/agents/orchestration/lander-brief.md` step 4 | Not a program: it tells the lander agent to add each manifest's text to `CANARY.md`. A lander that follows the brief by hand is a writer. | The lander agents. |

**The "about thirty scripts" are not writers.** The earlier proposal counted about thirty files under `scripts/`
that append to `CANARY.md`. The search finds 41 files under `scripts/harvest/` and `scripts/research/` that name
`canary` (the islamenc `spec*.py` and `make*.py` files, `build_packet.py`, the enc-family and gh generators,
`local_draft.py`). Each of them only fills the `canary` field of a packet manifest; none opens `CANARY.md`. The
lander is the one place where that field becomes a release note, so moving the lander moves all of them. They are
not changed.

**Readers, left alone:** `site/src/lib/version.ts`, the changelog page, `deploy-env.yml` and
`deploy-shared-env.yml` (the top `## v` line), `scripts/fable/concurrency.py` and `integrate.sh` (a merge report),
`scripts/courses/o12_baseline.py` (a list of shared files), `scripts/canary.test.ts`.

## 3. The design

**One note per packet.** For every packet it applies, the lander writes
`canary.d/<date>-<packet id>-<8 hex digits>.md` holding the packet's one entry under its `### Kind` subhead.

- The date is the day of landing. The packet id is put in lower case, with every run of other characters turned
  into one hyphen, and cut to 71 characters, so the slug is never longer than 80.
- The 8 hex digits are the start of the SHA-1 of the packet's id as written in the manifest and the text of the
  note. Two packets with different ids, or one packet whose text changed, can never share a name; two landers
  that write a note with the same name have written the same bytes, which git merges without a conflict.
- A note is never overwritten: if the name exists with other content, the packet is rejected.
- One note per packet, not one per train, so that a packet thrown out of a train after `npm run validate`
  (the rejection path of `docs/agents/pipeline.md`) takes its note with it by deleting one file.

**One small Python writer, checked by the one reader.** `scripts/research/canary_note.py` (standard library only)
renders a note. It is not a second definition of the format: a vitest test runs it beside `renderNote` of
`scripts/lib/canary.ts` and requires the same bytes, requires that `parseNote` reads every note with no problem,
and requires that its list of kinds equals `CANARY_KINDS`. The alternative, calling `npx tsx scripts/canary.ts
new` once per packet, would start one more Node process per packet in a train of a hundred or more.

**The lander checks what it wrote before anything is committed.** After writing the notes of a train and before
copying any packet's files, `land_train.py` runs the same check as `npm run validate`
(`scripts/canary.ts check`). A packet whose note cannot be read is rejected with the reason and its note is
removed, so an unreadable note never reaches a commit. If the check itself cannot run, nothing is applied.
`pr_land.py` runs the same check before every push and stops on a problem.

**A packet with an unknown kind is rejected.** The old lander wrote any word as a subhead. A note with a subhead
that is not one of the nine kinds stops the validator for everyone, so `land_train.py` now refuses such a packet
(after matching the kind without regard to case). `npm run check:packet` has always refused it at the scoped
check, so no verified packet should be affected.

**The translation scripts write a note per shipment.** `ship.sh` and `ship_gt.sh` no longer rewrite a count in
an old release block (history is never rewritten). Each shipment that adds prose files writes its own note
through `npx tsx scripts/canary.ts new`, by way of one shared helper, `scripts/local-mt/release_note.sh`.

## 4. Files this change touches, and the exact change in each

| File | Change |
| --- | --- |
| `scripts/research/canary_note.py` (new) | The Python writer: the kinds, the text rule of `renderNote`, the name of a packet's note, writing without overwriting, and the folder check through `scripts/canary.ts check`. |
| `scripts/research/land_train.py` | `add_canary()` is removed. Each packet's `canary` field becomes a note; the notes are checked before any file is copied; a packet with an unknown kind or an unreadable note is rejected; the note paths are in the list of paths to stage; the script no longer opens `CANARY.md`. |
| `scripts/research/pr_land.py` | Checks the notes before every push and stops on a problem; a conflict on a note file is reported as what it is (rename your own note). The handling of a conflict in `CANARY.md` stays (section 5). |
| `scripts/local-mt/release_note.sh` (new) | Writes the note of one shipment with `scripts/canary.ts new` and prints its path. |
| `scripts/local-mt/ship.sh`, `scripts/local-mt/ship_gt.sh` | The lines that rewrote the count in `CANARY.md` are removed; a shipment with new prose files writes its note; `CANARY.md` is no longer staged. |
| `scripts/check-packet.ts` | The list of kinds is imported from `scripts/lib/canary.ts`; its own copy is removed. |
| `scripts/canary-writers.test.ts` (new) | Vitest: the Python writer against `renderNote` and `parseNote` (the same bytes, no problem), the kinds, the names, the shipment helper, that the two ship scripts no longer name `CANARY.md` in their code, and the three Python test files below, run from `npm test`. |
| `scripts/research/test_canary_note.py`, `test_land_train.py`, `test_pr_land.py` (new) | Python tests of the writer, of a whole train in a scratch checkout (the notes written, `CANARY.md` byte for byte as it was, a packet with an unknown kind rejected whole), and of the push refusal in a scratch repository with a bare `origin`. `test_land_train.py` needs PyYAML, as the lander does; where PyYAML is missing its tests are reported as skipped. |
| `scripts/check-packet.test.ts` | One test: every kind of `CANARY_KINDS` passes, an unknown kind fails. |
| `docs/agents/pipeline.md` | Where it says the lander puts the notes into `CANARY.md`: change 1, stage 4, step 3 of the train, and the rejection path (a rejected packet's note is removed). |
| `docs/agents/orchestration/lander-brief.md`, `packet-pipeline.md`, `lane-rules.md` | The same sentences in the lander's brief and in the copies the lanes read. |
| `docs/engineering/15-release-notes-and-versioning.md`, `docs/engineering/92-prose-enrichment-operating-model.md`, `canary.d/README.md` | The sentences that say the lander and the scripts still append to `CANARY.md`. |
| `docs/delegation/canary-fragments-proposal.md` | Section 8, point 3: a dated line that it is done, with this file's name. |
| `docs/delegation/canary-writers-proposal.md` (new) | This file. |
| `canary.d/<date>-canary-writers-moved.md` (new) | This change's own release note. |

## 5. What is left, and why

1. **`pr_land.py` still resolves a conflict in `CANARY.md` by keeping both sides.** It writes no note there. It is
   the rule for a branch that still carries a direct edit, which is accepted until the founder says otherwise,
   and landers on older checkouts still make such branches. With `CANARY.md merge=union` in `.gitattributes` git
   does not report a conflict in that file at all, so this code does not run today. It should go in the same
   change that removes the union merge (section 7).
2. **The fold** (`scripts/canary.ts`), the one writer by design.
3. **Tests that write a scratch `CANARY.md` in a temporary folder** (`scripts/canary.test.ts`, the new tests).
4. **Programs outside the repository.** A lander's own helper on a Vast box or in a harvest folder cannot be seen
   from here. The briefs under `docs/agents/orchestration/` are updated so that a lander that reads them writes a
   note.
5. **Other prose that mentions `CANARY.md`** (lane progress files, older plans, `time-browser-plan/`,
   `marketing/arabiyya-walkthrough/HANDOFF.md`, the seven interface strings that describe the changelog page).
   They are records of what was done, or texts for readers, not instructions a running program follows; they are
   outside this task.

## 6. Judgements made in this task

- One note per packet rather than one per train (section 3), for the rejection path.
- A content hash in the name rather than a counter or a random token, so that a name clash is always a
  byte-identical file.
- Rejecting an unknown kind in the lander rather than filing it under `Data`: the worker said something the
  release notes cannot hold, and the scoped check already refuses it.
- The translation scripts write one entry per shipment rather than keeping a running count in one old entry.
  They last ran on 19 November 2026; if the founder prefers one running entry, that is a change to the two
  scripts' text only.
- No record in `docs/decisions/` was filed: these are engineering choices inside an approved scope and are
  recorded here.

## 7. Open points for the founder (proposed, not done)

1. **Remove `CANARY.md merge=union` from `.gitattributes`.** See section 8 for whether it is safe now.
2. **`AGENTS.md`, two sentences that this change makes out of date** (this task was told not to edit the file):
   - In "Canary release notes": "Appending straight to `CANARY.md`, the older way, is accepted only from the
     scripts that have not been moved over yet." Proposed: "Nothing but the fold writes to `CANARY.md`."
   - In "Canary workflow": "the lander puts every packet's note into `CANARY.md` in the same pull request as the
     content". Proposed: "the lander writes every packet's note as a file of its own under `canary.d/` in the
     same pull request as the content".
3. **Then tighten the check.** `scripts/canary.ts pr-check` still accepts a pull request whose only release note
   is a direct change to `CANARY.md`. Once point 2 is decided it can accept that only from the fold.

## 8. Checks run, and what was not run

Filled in when the work is finished (see the end of this file in the merged version).

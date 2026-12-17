# 15 · Release notes and versioning (the canary system)

Every change to islam.museum is recorded for readers, in the same commit that makes
the change. Since 16 December 2026 the entry is written as **a file of its own under
`canary.d/`**; one step, the fold, moves these notes into `CANARY.md` at the repo root
(see "Notes as separate files" below). The changelog page (`/{lang}/changelog/`)
renders `CANARY.md` together with the notes not folded yet, and the site build reads
the current version and date from the top block of `CANARY.md` and shows them in the
footer of every page. This document is the rule set; `AGENTS.md` carries the binding
one-line version.

## The file

- Newest release on top. Each release block opens with
  `## v<MAJOR>.<MINOR>.<PATCH> — <YYYY-MM-DD>` and is separated from the next by
  a `---` line.
- Entries sit under category subheads, in this order when present:
  `Added`, `Changed`, `Fixed`, `Removed`, `Performance`, `Tests`, `Data`,
  `Breaking`, `Rolled back`.
- One bullet per change, written for a reader: what changed and why it matters,
  in plain language — never a commit message, a PR number alone, or an internal
  codename. Name the page, class, endpoint or behaviour a reader would know.
- A rollback is an entry, not a deletion: if a change is reverted, add a
  `Rolled back` entry naming what was reverted and why. History is never
  rewritten to pretend a change did not happen.
- Breaking changes (a data shape, an id scheme, an API path, a removed page)
  are called out under `Breaking`, in the release that makes them, with the
  migration note a consumer needs.

## Who writes, and when

- The agent or contributor landing a change writes its entry in the same
  commit, as a new file under `canary.d/`. No entry, no merge — the change is
  not finished without it. The `release-note` job of the Validate workflow
  checks it on every pull request (`tsx scripts/canary.ts pr-check`).
- Entries for a batch of related commits land with the last commit of the batch.
- Entries accumulate under the current version block when the notes are folded.
  When a change warrants a version bump, its note says so (`bump:`), and the fold
  opens the new block on top (new version, the day of the fold) and puts the
  folded entries there. No agent opens a release block by hand any more.
- The programs that used to append to `CANARY.md` were moved over on 16 December
  2026 (`docs/delegation/canary-writers-proposal.md`): the lander of the packet
  pipeline (`scripts/research/land_train.py`) writes one note per packet,
  `canary.d/<date>-<packet id>-<8 hex digits>.md`, and reads its notes back before
  it copies a packet's files; `scripts/research/pr_land.py` checks the folder
  before every push and stops on a note that cannot be read or is in no commit; the translation ship scripts (`scripts/local-mt/ship.sh`,
  `ship_gt.sh`) write one note per shipment. The Python writer the landers share,
  `scripts/research/canary_note.py`, is held to the format by
  `scripts/canary-writers.test.ts` (the same bytes as `renderNote`, no problem
  from `parseNote`). The fold is the only program in the repository that writes
  `CANARY.md`.
- `AGENTS.md` says since 16 December 2026 that nothing but the fold writes to
  `CANARY.md` (wording approved by the founder that day). The checks still let
  the older way, a direct edit, through: `pr-check` counts it as a release note
  and the union merge stays in `.gitattributes`, because a lander that runs from
  an older checkout still makes one. Removing the union merge and tightening the
  check are the founder's to decide
  (`docs/delegation/canary-writers-proposal.md`, section 7).

## Notes as separate files (`canary.d/`)

Founder's approval, 16 December 2026, in chat; proposal and measurements:
`docs/delegation/canary-fragments-proposal.md`. Writer's guide: `canary.d/README.md`.

**Why.** Every writer used to add lines at the same place in one file. With many
agents at work at once (121 commits changed `CANARY.md` in the 24 hours before the
change), that one place is where all of them meet. Git is told to keep both sides
there (`CANARY.md merge=union` in `.gitattributes`), which avoids a stop on the
writer's machine but repeats subheads and entries without anyone noticing, and
GitHub's own merge check does not appear to use that setting. A file that only one
writer ever touches cannot conflict.

**The note.** One file per change, `canary.d/<YYYY-MM-DD>-<slug>.md`, written
exactly as the entries would have been written in `CANARY.md`: a `### Kind`
subhead, then one bullet per change. An optional front matter block carries
`bump: patch | minor | major`. Nothing else may stand in the file. A note on
`main` is never edited or renamed; a correction is a new note.

**The fold.** `npm run canary:fold` moves every waiting note into `CANARY.md` and
deletes the folded files. With no version step asked for, the entries join the
current top block, each under its subhead, and that block is put in order on the
way: one subhead per kind, in the order above, and no entry twice. When a note
asks for a version step, one new block opens on top for the highest step asked
for, and every folded entry goes there. Everything outside the block that is
written stays byte for byte: older releases are never rewritten. The fold is run
by one writer at a time, in a pull request of its own, before a release; it is
not run inside the pull request of another change. `--dry-run` prints what it
would do.

**The fold from the Actions tab.** The founder can fold at any time without a
checkout: Actions, "Fold release notes" (`.github/workflows/canary-fold.yml`),
"Run workflow". The workflow checks the waiting notes, runs the same
`npm run canary:fold`, runs the fold's tests on the result, commits `CANARY.md`
and the removed notes to a new branch `chore/canary-fold-<date>-run-<id>` and
opens the pull request against `main`. It never merges and publishes nothing:
it is not a deploy. With no note waiting, or with a fold pull request already
open, it changes nothing and says so; with "dry run" ticked it only reports.
Opening the pull request needs the repository setting "Allow GitHub Actions to
create and approve pull requests"; while that is off, the run still pushes the
branch and its summary gives the link that opens the pull request with one
click. GitHub starts no Validate run for a pull request that a workflow opened,
which is why the checks run inside the workflow.

**The version on the site.** The deploy still reads the version from the top
block of `CANARY.md` in the deployed commit. A version step asked for by a note
therefore shows on the site after the notes are folded, not before.

**The checks.** `npm run validate` runs `npm run canary:check`: every file in
`canary.d/` is a well-formed note (or the folder's `README.md`). The site build
stops on a note it cannot read. `scripts/canary.test.ts` holds the format, the
fold, the changelog page's view and the tool. The one reader of the format is
`scripts/lib/canary.ts`.

## Versioning

The museum as a product carries a semantic version, independent of the API's
own version (`v1` in every API address, which changes only on a breaking API
change):

- **MAJOR** — a breaking change to the data model, the id scheme, or the API.
- **MINOR** — a new feature, page, wing, record class, endpoint or edition.
- **PATCH** — fixes, corrections, enrichment, performance and test work.

The version means "the state of the museum a reader or a consumer is looking
at". Deployment is manual and the founder's alone: whatever the top block of
`CANARY.md` says when he deploys is the version the public site shows.

## Where the version surfaces

- The footer of every page: `islam.museum · v<version> · <date>`, linking to
  the changelog. The pages carry only the link; `site/public/shell/shell.js` fills in the
  version from `api/v1/meta/deploy.json`, which the deploy writes from the top block of
  `CANARY.md` of the deployed commit. A version in the page would make every release rewrite
  all 160,000 pages (`16-deploy-churn-proposal.md`). Without JavaScript, or where there is no
  deploy stamp (a local preview, the GitHub Pages mirror), the footer shows the link alone. The stamp is cached like the rest of `api/` (an hour, then stale-while-revalidate), so the footer can show the previous release for up to an hour after a deploy.
- The changelog page header, above the rendered notes (read at build time through
  `site/src/lib/version.ts`; that page changes with every `CANARY.md` edit and every new note in
  `canary.d/`, which is expected).
- Never hard-code the version in a page or a layout.

## Writing the entries in three languages

`CANARY.md` is kept in English as the engineering record. The changelog page's
own prose (title, introduction, what-comes-next) is ordinary i18n and ships in
Arabic, English and Urdu like every other page; the entries themselves render
from the file as written.

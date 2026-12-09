# Progress: lane `university`

Branch `university/foundation-fable`, worktree of its own. Nothing is pushed, no pull request is open and nothing is deployed beyond the holding page (see below). Numbers in this file are copied from `university/docs/coverage.md`, which is generated; when they disagree, that file is right.

## State on 9 December 2026

| Milestone of the commission | State |
|---|---|
| M0 Ground truth | Done: policies read, environment verified, decisions recorded (`university/docs/decisions.md`), founder's instructions kept verbatim, research and rights register in `university/docs/research/`. The legal gate on the name is met by the name "Open Islamic Education"; the host name is left to the founder. |
| M1 Academic architecture | The sixty places, ten strands, ten specializations and twenty domains are fixed and checked (`npm run check`). Course specifications: 66 of 102 units written and passing; the rest are being written. The review workflow exists as build targets and a `review.status` field; no reviewer is appointed. |
| M2 Functional slice | Built and exercised in a real browser, desktop and phone, English and Arabic: home, programme, explorer, pathways and plan, catalogue, course pages, the lesson studio with eight exercise types, review, dashboard, search, glossary, five labs. Pilot content: lessons of ISL101 (29 written and passing so far). |
| M3 Release engineering | Independent workspace and CI workflow (`.github/workflows/university-ci.yml`: check, types, tests, preview build, artefact). Offline: pages opened stay readable, and a course can be saved for offline use. Not done: a release workflow (founder only), rollback notes, automated accessibility tests. |
| M4 First-year content | Started: ISL101. The other eleven first-year courses follow in dependency order. |
| M5 Full programme | Not started beyond specifications. The programme is about 4,900 lessons; the site never states that more is available than is written, and the About page carries the generated coverage table. |
| M6 Long term | Not started. |

## What is live

- `https://university.islam.museum` serves a holding page that search engines are told not to index, from the Cloudflare Worker `islam-museum-university`. Made on 9 December 2026 on the founder's explicit word; recorded in `university/hosting/README.md` as a single exception to the rule that no agent deploys.
- The landing-page banner is committed and switched off.

## What the checks say

Run from `university/`: `npm run check` (curriculum consistent), `npm run typecheck` (clean), `npm test` (27 tests: inheritance cases from the classical books, calendar anchors, the 24 valid syllogistic moods), `npm run build` (preview builds in a few seconds).

Not yet run on this branch: the museum's own `npm run validate`, `npm test` and `npm run build`, which the banner change requires before it is proposed for merge. Two tests in `scripts/games-separation.test.ts` were already failing on Windows before this branch.

## Known gaps, stated plainly

- No lesson has been read by a qualified scholar. Every lesson is an AI-written draft.
- Interface text exists in English; the six other languages are being translated and will need a native reader's check, Urdu above all.
- Lessons exist in English only.
- Twenty of the twenty-five named labs are not built. The ones courses ask for most: source comparison, evidence inspector, review studio, argument map.
- The honorific rule of the museum is followed by omission (none typed); the site does not add them.

## Next

1. Finish the specifications of all 102 units.
2. Finish ISL101, then the rest of year one, in dependency order.
3. The four most-requested labs.
4. Museum checks for the banner; then ask the founder before pushing or opening a pull request.

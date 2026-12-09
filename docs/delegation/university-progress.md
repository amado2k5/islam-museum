# Progress: lane `university`

Branch `university/foundation-fable`, worktree of its own. The branch is pushed and its first pull request is `amado2k5/islam-museum#10065`; the founder's standing word (9 December 2026) is that this lane's pull requests may be merged by the agent once their checks are in. Nothing is deployed beyond the holding page (see below). Numbers in this file are copied from `university/docs/coverage.md`, which is generated; when they disagree, that file is right.

## State on 9 December 2026

| Milestone of the commission | State |
|---|---|
| M0 Ground truth | Done: policies read, environment verified, decisions recorded (`university/docs/decisions.md`), founder's instructions kept verbatim, research and rights register in `university/docs/research/`. The legal gate on the name is met by the name "Open Islamic Education"; the host name is left to the founder. |
| M1 Academic architecture | The sixty places, ten strands, ten specializations and twenty domains are fixed and checked (`npm run check`). Course specifications: 100 of 102 units written and passing; the last two (ASP511, ASP512) are being written. The review workflow exists as build targets and a `review.status` field; no reviewer is appointed. Overlaps between courses that specification authors reported are not yet reconciled. |
| M2 Functional slice | Built and exercised in a real browser, desktop and phone, in seven interface languages: home, programme, explorer, pathways and plan, catalogue, course pages, the lesson studio with eight exercise types, review, dashboard, search, glossary, nine labs. Pilot content: ISL101 complete (48 lessons). Not done: a usability test with real learners. |
| M3 Release engineering | Independent workspace and CI workflow (`.github/workflows/university-ci.yml`: check, types, tests, preview build, artefact), which passes on Linux. Offline: pages opened stay readable, and a course can be saved for offline use. Not done: a release workflow (founder only), rollback notes, automated accessibility and link tests. |
| M4 First-year content | ISL101 complete. The other five first-semester courses are being written module by module (68 lessons in all pass). The remaining first-year lessons follow in dependency order. |
| M5 Full programme | Not started beyond specifications. The 100 specifications plan 4,636 lessons; the site never states that more is available than is written, and the home and About pages carry the generated coverage. |
| M6 Long term | Not started. |

## What is live

- `https://university.islam.museum` serves a holding page that search engines are told not to index, from the Cloudflare Worker `islam-museum-university`. Made on 9 December 2026 on the founder's explicit word; recorded in `university/hosting/README.md` as a single exception to the rule that no agent deploys.
- The landing-page banner is committed and switched off.

## What the checks say

Run from `university/`: `npm run check` (curriculum consistent; 100 specifications and 68 lessons pass, none fail), `npm run typecheck` (clean), `npm test` (35 tests: inheritance cases from the classical books, calendar anchors, the 24 valid syllogistic moods, the workspace labs' helpers), `npm run build` (preview: about 900 pages in about ten seconds).

The museum's own `npm run validate` cannot be proven on the Windows checkout this lane is built on: the prose loader splits paths on `/` and reads no prose files there, and line-ending conversion changes the hash of the frozen Tanzil files in the working copy. It reports 910 errors of exactly those three kinds and none about this lane. The Validate workflow on the pull request is the gate. The banner's own test (`scripts/university-front.test.ts`, 7 tests) passes.

## Outside review

A review package (report, 63 screenshots, a walkthrough video and its storyboard, samples, a prompt) was made for the founder on 9 December 2026 to obtain an independent critique from ChatGPT. It is built on demand into `university/review-package/`, which is not tracked. The critique, when it comes back, is input to be checked against the code, not a list to apply blindly.

## Known gaps, stated plainly

- No lesson has been read by a qualified scholar. Every lesson is an AI-written draft. Each batch of lessons and specifications came with its author's list of facts, dates, references and paraphrases it was not certain of; those lists are the starting point for review and have not been worked through.
- 68 of 4,636 planned lessons are written (1.5%).
- The six translated interfaces are machine translations and need a native reader's check, Urdu above all. Names of years, strands, specializations, labs and courses are not translated yet.
- Lessons exist in English only.
- Sixteen of the twenty-five named labs are not built. The ones courses ask for most: fiqh comparison, research graph, hadith chain explorer, manuscript workspace, intellectual lineage.
- The honorific rule of the museum is followed by omission (none typed); the site does not add them.
- Checker gaps reported by authors: written-response limits are not enforced, a cloze with a repeated answer passes, the honorific pattern rejects the ordinary English "(as)".

## Next

1. The last two specifications; reconcile the overlaps the authors reported.
2. The rest of semester one, then the rest of year one, in dependency order.
3. Names of years, strands, specializations, labs and courses in the six other languages.
4. The most-requested labs.
5. Act on the outside review once the founder brings it back.
6. With the founder: reviewers and sign-off, licences, the release workflow, switching the banner on.

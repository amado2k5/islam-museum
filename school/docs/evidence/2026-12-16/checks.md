# Checks run on 16 December 2026

Run on one Mac (Node 25.4.0, installed Chrome through Playwright), in a partial checkout of the repository.
Nothing here ran on GitHub or Cloudflare. Each command's full output was saved under the name shown while the work
was done, but the repository ignores `*.txt` files, so those logs are **not in git**. This page is the record;
re-run a command to see its full output.

## The school (`cd school`)

| Command | Result | Log (not in git) |
| --- | --- | --- |
| `node tools/check.mjs` | 1 course, 8 units, 32 lessons, 8 investigations, 80 check prompts, 64 recall prompts, 4 refresher cards. No errors, 0 warnings. | `check.txt` |
| `node --test "test/*.stest.mjs"` | 106 tests, 106 pass, 0 fail | `unit-tests.txt` |
| `npx tsc -p jsconfig.json` | no errors | `typecheck.txt` |
| `node src/build.mjs --target preview` | 90 pages, 125 files, about 5 MB. Every page carries the draft notice. | `build-preview.txt` |
| `node src/build.mjs --target release` | **Refused** (exit 2): release gate closed, 145 approvals or conditions missing. Nothing was written. This is the intended result. | `release-gate.txt` |
| `node tools/coverage.mjs` | 32 of 32 lessons; 169 lesson activities; core reading 11,841 words (285 to 399 a lesson); 41 sources cited; 15 drawings; podcast script 1,720 words, audio not recorded; menus 349 of 349 keys in 7 languages, 6 unreviewed; approvals 0 of 74 records | `coverage.txt` |
| `node tools/measure.mjs` | 91 pages weighed; every page inside both budgets. Heaviest core 114.7 KB; lessons about 40 KB; heaviest first view 246.5 KB (409.6 KB with Urdu menus). Bytes only, not speed. | `measure.txt` |
| `npm run snapshot:verify` | 90 verses match the museum's records at commit 7a69c587b57 | `snapshot-verify.txt` |
| `SCHOOL_E2E_CHANNEL=chrome npx playwright test -c test/e2e/playwright.config.mjs` | 122 tests on the real 32-lesson course, desktop (1280) and phone (375): **113 passed, 9 skipped, 0 failed**. The 9 are desktop-only checks (keyboard journey, focus ring, skip link, forced colours, three fixed widths, two offline tests) that are not repeated on the phone layout, by design. | `e2e.txt` |

What the browser tests cover: a clean first visit with nothing stored; the whole of Lesson 1 by mouse and by
keyboard alone; answers opened without an attempt; remembering, not saving, and clearing; saving for offline
use and reading with no connection; menu language by browser, by choice and by memory, for en-CA, fr-CA,
es-MX, es-419, ar-EG, ur-PK, tr-TR, id-ID, fa-IR, German-then-Arabic, and empty, invalid or missing language
data; a browser that refuses storage; Arabic and Urdu menus
right to left around an English lesson; automated WCAG 2.2 AA checks on every page, folded and unfolded; no
sideways scroll at 320, 768 and 1440 pixels; the school's own Home against the museum link, followed to its
destination and back from the header, the footer and the lesson's own navigation, in seven languages, with and
without scripts.

## The school's Worker and release tools (repository root)

| Command | Result | Log (not in git) |
| --- | --- | --- |
| `node --test workers/school/test/*.test.mjs` | 195 tests: 194 pass, 0 fail, 1 skipped (an opt-in test that needs a built tree named in `SCHOOL_BUILT_TREE`) | `worker-tests.txt` |

## The museum's guards (repository root)

| Command | Result | Log (not in git) |
| --- | --- | --- |
| `vitest run scripts/school-front.test.ts scripts/university-front.test.ts scripts/shell-impact.test.ts scripts/site-deps.test.ts scripts/r2-registration.test.ts` | 5 files, 40 tests, all pass | `museum-guards.txt` |

**Not run, because they cannot run in a partial checkout:** the museum's `npm run validate`, its full `npm test`
and `npm run build`. A full `vitest run` here ends with 48 of 86 files failing, every one for a missing data
file or folder (`data/`, `kids/`, `cards/`, `tour/`, `gaming/`, `site/public/vendor/`) or the site's missing
packages. None of those failures names a file this work changed. That is not a pass: these checks are
**unverified** until they run in a full checkout or in the pull request.

The museum's test tools were borrowed by linking the main checkout's installed packages into the worktree. The
links were removed afterwards.

## Pictures (`screens/`)

Taken with `node tools/screens.mjs` from the preview build and from a stand-alone render of the museum banner
(the real component, its CSS and the seven dictionaries on the museum's dark background).

- School: home at 1440; course at 768; Lesson 1 at 390 and 320; Lesson 1 with Arabic menus at 1280 and Urdu
  menus at 390; the lesson's "Where am I?" panel open with Arabic menus at 390; the last lesson opened directly at 1440; Lesson 10's source panel; the answers page; the
  podcast page (no audio); Privacy at 768.
- Banner: at rest, under the pointer, under keyboard focus, with reduced motion, in forced colours (1440);
  at 768, 390 and 320; and all four rendered languages (English, Arabic, French, Urdu) at 1280.

## Defects found by these checks and fixed

- Two activities with the same question made two landmarks with one name (accessibility check, Lesson 14).
  Activities are now groups, not landmarks.
- The exhibition page scrolled sideways at 320 pixels. Long option text now wraps.
- The banner's button ran into its picture on a phone in the longer languages, and the arch sat under the words
  at 768 pixels. The picture now has a fixed height at the bottom of the card.
- Keyboard focus made the banner's small heading wrap (a layout shift). The line beside it is now scaled, not
  widened.
- The type check walked into the museum's installed packages when they were present one folder up. It now
  stays inside the school.
- Eleven sorting tasks had no hint although the Help page promised one. Hints were written and are now
  compulsory.
- Several promises on the Help, Privacy and adults' pages did not match the code. See
  `../../reviews/ai-pre-review.md`, last section.

## Found by the last review against the brief, and repaired

- The brief asks for the museum link in the lesson's own navigation as well as the header and footer. It is now
  in each lesson's "Where am I?" panel, and tested in seven languages.
- The brief names en-CA, es-MX, fa-IR, empty and invalid browser languages and blocked storage. The decision
  logic was already unit-tested for them; browser tests were added.
- The brief asks for unpublished examples for Grade 1, Grade 12, Arabic, Qur'an and an elective. One example
  (Grade 4 Qur'an) existed. Five now build side by side in the test, and none reaches a preview or a release.

## Run again after the AI review and the sign-off (later on 16 December 2026)

On the same Mac, on the corrected course with all 43 records marked released, before the pull request was opened.
Nothing here ran on GitHub or Cloudflare, and no log is in git.

| Command | Result |
| --- | --- |
| `node tools/check.mjs` | 1 course, 8 units, 32 lessons, 8 investigations, 80 check prompts, 64 recall prompts, 4 refresher cards. No errors, 0 warnings. |
| `node --test "test/*.stest.mjs"` | 132 tests, 132 pass, 0 fail (16 of them new: `sources.stest.mjs`, `release.stest.mjs`) |
| `npx tsc -p jsconfig.json` | no errors |
| `npm run snapshot:verify` | 90 verses match the museum's records |
| `node src/build.mjs --target preview` | builds (run inside the tests and the browser tests) |
| `node src/build.mjs --target release` | **Builds**: 90 pages, 128 files, about 5 MB. "Released on the AI review of is-g06 (decision D20), not on review by a person: 144 human approvals or conditions are unmet and the pages say so." `build.json`: `releasable: true`, `approved: false`, `release_basis: "ai-review"`. |
| `node tools/coverage.mjs` | 32 of 32 lessons, all released; 169 lesson activities; core reading 12,350 words (291 to 400 a lesson); 41 sources cited; 15 drawings, 0 with rights pending; podcast script 1,842 words, not recorded; menus 353 of 353 keys in each of seven languages, six unread by a native speaker; release gate open; approvals by people: 0 for 74 records. |
| `node tools/measure.mjs` | 91 pages weighed; every page inside both budgets. Heaviest first view 326.4 KB with Arabic menus, 379.0 KB with Urdu menus. Bytes only, not speed. |
| `node --test workers/school/test/*.test.mjs` (repository root) | 195 tests, 194 pass, 0 fail, 1 skipped |
| `SCHOOL_E2E_CHANNEL=chrome npx playwright test -c test/e2e/playwright.config.mjs` | 122 tests, desktop and phone: **112 passed, 9 skipped, 1 failed**. The one that failed ("pictures have words", desktop) ran out of its 30 seconds while other checks were running on the same machine; run by itself straight afterwards it passed on both desktop and phone (2 of 2, about 11 seconds each). The whole run was not repeated. |

Not run for this change: the museum's own `validate`, tests and build (the change touches only `school/` and one
entry in the root `CANARY.md`; this partial checkout cannot run them), and anything on GitHub or Cloudflare. The
founder's instruction is that the pull request is merged without waiting for its checks.

A comparison made by hand and not by a command: the 90 Arabic verses against the museum's copy of Tanzil's file
(identical), and the 90 English verses against a scan of the 1930 printing (nine corrected). Both were made by the
AI that revised the course; `../../rights.md` says how.

### The first release build on GitHub, and the fix

After the sign-off was merged (pull request #11651), "Build School" was started on `main` with the target `release`
(run 49852176131). It **failed** at `npm run snapshot:verify`: "The snapshot differs from the records at HEAD". The
push-triggered preview build of the same commit (run 49852136240) failed at the same step. Cause: the snapshot now
names the commit its verses were copied from, the workflow's checkout holds one commit, and `git log` there names
that one commit. The verses themselves matched. This had passed locally because the local checkout has the full
history; the local run was therefore not evidence for the workflow.

The fix (`src/lib/snapshot-check.mjs`, `tools/snapshot-quran.mjs`) was checked in a local clone made the way the
workflow makes its checkout (one commit, sparse): the old tool failed there with the same message; with the fix,
`npm run check`, `npm run snapshot:verify`, `npx tsc`, the unit tests (133 of 133), the release build and the host's
tests (194 pass, 1 skipped) all passed in that clone. Packing was not repeated there (the clone had uncommitted
copies of the fix, which the packer rightly refuses).

## The live school, checked from outside, and the two changes that followed

After the founder deployed release `20261216-55e2f435c56` to production, seven addresses of
`https://school.islam.museum` were fetched without a browser (`/build.json`, `/robots.txt`, the course page, lesson
"The nickname", `/en/sources/`, `/_channel`, `/llms.txt`): all answered 200, none set a cookie, every one carried a
content security policy and `X-Robots-Tag: noindex, nofollow`. `/build.json` named commit `55e2f435c56`, edition
`2026.12-ai.1`, `release_basis: "ai-review"`, `approved: false`; `/_channel` named the same release; the two pages
carried the AI notice and the "AI-reviewed" tag. Nobody walked the live site in a browser for this record.

The change that opens production to search engines (decision D25) and levels the breadcrumb was checked locally,
on the working tree before the commit: `node tools/check.mjs` (no errors, no warnings); the unit tests, 133 of 133;
`npm run typecheck`; the host's tests, 195 with 194 passing and 1 skipped; a release build (90 pages, 128 files);
`node tools/measure.mjs` (every page inside both budgets); the browser tests, 124 with 115 passing, 9 skipped and
none failing. The new breadcrumb test was first run against the old stylesheet, where it failed with the fault the
founder reported, and then against the new one, where it passed on desktop and phone. Not run: the pack and its
check (they need the commit), and the museum's own checks. That the open setting reaches the live host is not
tested by anything here: it shows only after the founder's next production deploy, whose smoke test checks it.

## The blocked-names rule (16 December 2026, evening; decision D30)

Run on the branch `school/blocked-names-check`, on `main` at `0ed9bfaa295` plus this change, on the founder's Mac
while six other sessions were using it:

| Check | Result |
| --- | --- |
| `npm run check` | 2 courses, 16 units, 64 lessons. No errors, 0 warnings. |
| `npm run snapshot:verify` | 99 verses match the records. |
| `npm run blocked:verify` | The school's copy matches the museum's `scripts/lib/extremism.ts`. |
| `npm run typecheck` | Clean. |
| `npm test` | 200 tests, 200 passed, none skipped (7 of them new, in `test/blocked.stest.mjs`). |
| `npm run build:release` | 174 pages, 212 files, 8556 KB. |
| `node tools/measure.mjs` | 175 pages weighed. Every page is inside both budgets. |
| `node --test workers/school/test/*.test.mjs` | 195 tests: 194 passed, 1 skipped, 0 failed. |

The scan read 185 files (about 2.4 MB) of the school as it stood and found no mention. The same scan, read
only, over the working folders of the six course sessions and the engine helper found none either. It added
between a quarter and half a second to a run of the checker that took about two seconds.

Not run for this change: the browser tests (no page, style or script changed) and the museum's own
`npm run validate`, `npm test` and `npm run build` (no museum file changed). On GitHub the new test that
compares the school's copy with the museum's file is skipped, because the build's checkout does not hold the
museum's file; nothing on GitHub was waited for before the merge (decision D27).

## Not tested by anyone

A real screen reader, switch or voice control, braille, 200% and 400% zoom, print on paper, a cold load on a
modest phone, a classroom, a child. See `../../accessibility.md`.

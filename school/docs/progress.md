# School lane: progress and continuation record

**Update, 16 December 2026 (live, and opened to search engines).** The founder deployed release `20261216-55e2f435c56` (edition 2026.12-ai.1) to production. Checked from outside the same day: `/build.json` names commit `55e2f435c56`, `release_basis: "ai-review"`, `approved: false`; the course and lesson pages carry the notice "Written and checked by AI. No teacher or scholar has reviewed these lessons yet."; no cookie is set; every response still said `X-Robots-Tag: noindex, nofollow`. He then asked for the school to be opened to search engines: `ROBOTS = "allow"` for production (D25). The same change fixes the breadcrumb, whose last part sat higher than its links. Both need one more "Build School" run (target `release`) and one more production deploy by the founder to show.

**Update, 16 December 2026 (the Grade 6 course is signed off and released in the repository).** ChatGPT and Gemini each reviewed the whole course from one PDF of 448 pages, and then every branch of the 11 branching activities, which that PDF could not show. Their findings are saved as they gave them (`reviews/is-g06/chatgpt-review-2026-12-16.md`, `gemini-review-2026-12-16.md`), and what was done about each one is in `reviews/is-g06/review-log.json`: every finding rated medium or high is fixed or rejected with its reason (neither reviewer rated anything critical), and low findings were not acted on, as the founder asked. All 43 records of the course are marked `released` with `human_review: none`. No person has reviewed the course, and every page says so. The same change carries a rights audit (`rights.md`): nine English verses now read as the 1930 book prints them, each verse shows its number, licence statements say exactly what they cover, the fonts ship with their licence texts, and one font was dropped. Not done by this change: no deploy (the founder's step); the released host stays closed to search engines (`ROBOTS = "noindex"`); the museum's links to the school stay off (`SCHOOL_IS_LIVE = false`); the podcast has no recording; the six translated menus are unread by a native speaker; the browser tests (`npm run e2e`) were not re-run on this change.

**Update, 16 December 2026 (later the same day).** The branch below was merged to `main` as pull request #11641. The founder's first "Deploy School to production" run stopped at its second step (the Environment `school-production` had no `R2_BUCKET`), and the deploys were then moved onto the Environments, variables and secrets of the open-learning programme's deploy (`decisions.md` D14). Nothing has been published: no release is in a bucket and neither Worker exists.

**Update, 16 December 2026 (release route).** The founder's first release build (run 49830127983) stopped at the release gate with 145 conditions unmet. He then decided, in chat, that no human approver is required and that a course is released on its AI review by ChatGPT and Gemini, as in the university (`decisions.md` D20, `reviews/ai-review.md`, `school/reviews/policy.yaml`). The gate, the checker, the page labels ("Draft", "AI-reviewed", "Reviewed"), the seven menu languages and the tests were changed for it. The Grade 6 course was sent to both reviewers the same day; it is released when its findings are settled and its review log is signed off, which is a separate change. Approvals by named people: still 0 of 74 records.

As first written: branch `school/grade6-pilot-fable`, worktree `~/islam-museum-school` (sparse: no `data/`, `content/`, `gaming/`). Nothing is pushed, merged or deployed. An agent that resumes this work reads this file, `decisions.md` and `requirements.md` first.

Statuses used here: **done** (built and checked, the check is named), **partial**, **pending** (needs a person or an asset), **unverified** (a check that could not be run), **not started**.

## Ownership of files

| Change set | Paths | Checks that apply |
|---|---|---|
| School | `school/**`, `workers/school/**`, `.github/workflows/school-*.yml` | `npm --prefix school run check`, `typecheck`, `test`, `build`, `e2e`; `node --test workers/school/test/*.test.mjs` |
| Museum integration | `site/src/components/SchoolFront.astro`, `school-front.css`, `Landing.astro`, `site/src/layouts/BaseLayout.astro`, `i18n/*.yaml` (`nav.school`, `school:`), `scripts/school-front.test.ts`, `scripts/university-front.test.ts`, `vitest.config.ts`, `workers/site/wrangler.production.toml`, `.github/workflows/validate.yml`, `build.yml`, `CANARY.md` | The two banner guards pass here (20 tests). The museum's `npm run validate`, full `npm test` and `npm run build` need a full checkout: **unverified**. See `museum-integration.md`. |
| University | none: no gap was found | n/a |

## Where things stand (16 December 2026)

The requirement-by-requirement record is `requirements.md`. This file is the short continuation record.

### Built and checked by machine
- [x] Handoff, repository rules and change gates read; decisions recorded (`decisions.md`).
- [x] Project skeleton, checker, build, local server, type check.
- [x] Unit 1 Lesson 1 complete and tested in a browser; then lessons 2 to 32, eight investigations, four
      refresher cards, 80 check prompts, 64 recall prompts, exhibition with rubric, print pack, answers page.
- [x] Seven menu languages with key parity (353 keys since 16 December 2026; 349 as first written); language-choice tests; right-to-left menus.
- [x] Optional memory, shared-device controls, offline pack.
- [x] 15 original drawings with alt text and text equivalents.
- [x] Podcast script, transcript, player and feed code. **No recording.**
- [x] Automated accessibility checks on every page.
- [x] Private plan for 60 courses (`../planning/courses.yaml`); a fixture course made and tested in
      `../test/planning.stest.mjs`.
- [x] Museum banner and links, switched off, with guards (`museum-integration.md`).
- [x] Worker, packer, release checker, publisher, IndexNow helper, smoke test, five workflows, runbook.
- [x] An AI pre-review of every unit by a second AI reader; its clear fixes applied; the rest listed for
      people (`reviews/ai-pre-review.md`).
- [x] Evidence: `evidence/2026-12-16/` (commands and results, pictures at 320 to 1440 pixels, banner states).

### Not done
- [ ] Every human review: scholar, teacher, safeguarding, health educator, accessibility, six languages,
      historian, privacy and operations, founder. **Approvals recorded: 0 of 74 records.**
      Since the founder's decision of 16 December 2026 (D20) these no longer hold a release back; they are
      still asked for, and still the only thing that makes a page say "Reviewed".
- [ ] A podcast recording, and the reciter's licence.
- [ ] PNG app icons and a podcast cover.
- [ ] A separate five-perspective review of the plan (`reviews/plan-review.md`), and stand-alone `schema.md`
      and `routes.md` (the code and `authoring.md` are the record today).
- [ ] The museum's own `validate`, full tests and build with these changes (not possible in the partial
      checkout; the pull request's checks will run them).
- [ ] Anything on GitHub or Cloudflare. No workflow has run. Nothing is deployed.

## Decisions taken while working

See `decisions.md`. After it was written:

- 16 Dec: hints are compulsory on sorting and ordering tasks, because the Help page promises one for every
  question (`src/lib/schema.mjs`).
- 16 Dec: activities are `role="group"`, not landmarks, after two activities with the same question failed the
  accessibility check.
- 16 Dec: the museum's header and footer links have a switch of their own, apart from the banner's, because the
  layout is baked into every museum page.
- 16 Dec: the public pages' claims were checked against the code and corrected (`reviews/ai-pre-review.md`,
  last section).
- 16 Dec: no fixture course is kept in the repository; the test makes one each run (`../fixtures/README.md`).

## Unresolved assets and approvals

Per asset: `../assets/register.yaml` and `../assets/register.d/` (`needs_human`). Per decision: `decisions.md`
section 4 and `founder-brief.md`.

## The four other Grade 6 courses (session of 16 December 2026, Claude Sonnet 5.5)

One branch and pull request per course, in the order Hadith, Islamic History, Qur'an, Arabic. A course enters
`content/catalog.yaml` on `main` only in the pull request that releases it.

- Engine for several courses: merged (amado2k5/islam-museum#11658).
- Hadith (`hd-g06`): **released in the repository** on its AI review; `reviews/hd-g06/`, `docs/evidence/2026-12-16/checks-hd-g06.md`.
- Islamic History (`ih-g06`): **released in the repository** on its AI review; `reviews/ih-g06/`, `docs/evidence/2026-12-16/checks-ih-g06.md`.
- Qur'an (`qr-g06`): **released in the repository** on its AI review; `reviews/qr-g06/`, `docs/evidence/2026-12-16/checks-qr-g06.md`.
- Arabic (`ar-g06`): **released in the repository** on its AI review; `reviews/ar-g06/`, `docs/evidence/2026-12-16/checks-ar-g06.md`. All five Grade 6 courses are released in the repository.

## Grade 7 (second session of 16 December 2026, Claude Sonnet 5.5)

Five courses in the order `is-g07`, `hd-g07`, `ih-g07`, `qr-g07`, `ar-g07`, one branch and pull request each.

- Baseline on `4f36069fa4a` before starting: checker no errors, 0 warnings (2 courses); snapshot 99 verses; types clean; unit tests 150 of 150; release build 174 pages, 212 files; page budgets met; host tests 194 pass, 1 skipped.
- `is-g07`: **released in the repository** on its AI review; `reviews/is-g07/`, `docs/evidence/2026-12-16/checks-is-g07.md`.
- `hd-g07`: **released in the repository** on its AI review; `reviews/hd-g07/`, `docs/evidence/2026-12-16/checks-hd-g07.md`.
- `ih-g07`: **released in the repository** on its AI review; `reviews/ih-g07/`, `docs/evidence/2026-12-16/checks-ih-g07.md`.
- `qr-g07`: **released in the repository** on its AI review; `reviews/qr-g07/`, `docs/evidence/2026-12-16/checks-qr-g07.md`.
- `ar-g07`: **released in the repository** on its AI review; `reviews/ar-g07/`, `docs/evidence/2026-12-16/checks-ar-g07.md`. All five Grade 7 courses are released.
- Next: `ih-g07`, then `qr-g07` and `ar-g07` (the Arabic and verse-word mechanism is now on `main`, D28).

## Grade 8 (session of 16 December 2026, Claude Sonnet 5.5)

Order: `is-g08`, `hd-g08`, `ih-g08`, `qr-g08`, `ar-g08`, one branch and pull request each. Qur'an and Arabic wait
for the Grade 6 session's mechanisms on `main`.

- Islamic Studies 8 (`is-g08`): **released in the repository** on its AI review; `reviews/is-g08/`,
  `docs/evidence/2026-12-16/checks-is-g08.md`. Merged as amado2k5/islam-museum#11674.
- Hadith 8 (`hd-g08`): **released in the repository** on its AI review; `reviews/hd-g08/`,
  `docs/evidence/2026-12-16/checks-hd-g08.md`. Merged as amado2k5/islam-museum#11689.
- Islamic History 8 (`ih-g08`): **released in the repository** on its AI review; `reviews/ih-g08/`,
  `docs/evidence/2026-12-16/checks-ih-g08.md`. Next: Qur'an (`qr-g08`), then Arabic (`ar-g08`), with the
  vocabulary and verse-words mechanism now on `main` (D28).


## Next action

As of 16 December 2026: the founder starts "Build School" with the target `release` and then "Deploy School"
(UAT first, then production), by hand. The next course follows `reviews/ai-review.md` from step 1. The human
reviews are still wanted (`reviews/how-to-approve.md`); none is recorded.

## Grade 9 (session of 16 December 2026, Claude Sonnet 5.5)

- 16 Dec: the teaching band 9 to 12 needs no engine or checker change beyond amado2k5/islam-museum#11666 (lesson and unit lengths from the records), which is merged. See decision D29. Grade 10 can write with `main` as it is, apart from two-digit grades.
- 16 Dec: **`is-g09` released** in the repository on its AI review (`reviews/is-g09/`, `docs/evidence/2026-12-16/checks-is-g09.md`). ChatGPT 6.2 Sol High and Gemini Hydrogen read all of it; 94 log entries, none medium or worse left open. No teacher or scholar reviewed it.
- 16 Dec: **`hd-g09` released** in the repository on its AI review (`reviews/hd-g09/`). ChatGPT and Gemini read all of it; no medium or worse finding left open.
- 16 Dec: **`ih-g09` released** in the repository on its AI review (`reviews/ih-g09/`).
- 16 Dec: **`qr-g09` released** in the repository on its AI review (`reviews/qr-g09/`); 97 log entries, none medium or worse left open.
- 16 Dec: **`ar-g09` released** in the repository on its AI review (`reviews/ar-g09/`); no medium or worse finding left open. All five Grade 9 courses are released.


## The blocked-names rule (session of 16 December 2026, Claude Fable 5.2)

- 16 Dec: the checker now refuses any mention of a blocked organisation in the school's written files (decision D30). The school as it stood had none, and neither had the working folders of the six course sessions when they were read. Every session gets the rule when it merges `main`; a branch whose draft names one will stop at `node tools/check.mjs`.

## Grade 10 (session of 16 December 2026, Claude Sonnet 5.5)

Order: `is-g10`, `hd-g10`, `ih-g10`, `qr-g10`, `ar-g10`, one branch and pull request each.

- Engine: courses are listed by grade number (amado2k5/islam-museum#11670). Grade 10 needed nothing else.
- Islamic Studies 10 (`is-g10`): **released in the repository** on its AI review; `reviews/is-g10/`,
  `docs/evidence/2026-12-16/checks-is-g10.md`. Next: Hadith (`hd-g10`).

## Grade 11 (session of 16 December 2026, Claude Sonnet 5.5)

Order: `is-g11`, `hd-g11`, `ih-g11`, `qr-g11`, `ar-g11`, one branch and pull request each.

- Islamic Studies 11 (`is-g11`): **released in the repository** on its AI review; `reviews/is-g11/`,
  `docs/evidence/2026-12-16/checks-is-g11.md`. Next: Hadith (`hd-g11`).

## Grade 12 (session of 16 December 2026, Claude Sonnet 5.5)

Order: `is-g12`, `hd-g12`, `ih-g12`, `qr-g12`, `ar-g12`, one branch and pull request each.

- Baseline on `f1143bf61ef`: checker no errors, 0 warnings (2 courses); snapshot 121 verses; types clean; unit tests
  204 of 204; release build 256 pages, 294 files.
- Readiness map: `docs/syllabus/g12-readiness.md`.
- Grade 12: `is-g12` **released in the repository** on its AI review; `reviews/is-g12/`,
  `docs/evidence/2026-12-16/checks-is-g12.md`. Next: `hd-g12` (syllabus drafted).

- Grade 11, 16 December 2026: Hadith 11 (`hd-g11`) **released in the repository** on its AI review; `reviews/hd-g11/`,
  `docs/evidence/2026-12-16/checks-hd-g11.md`. Next: Islamic History (`ih-g11`).


- Hadith 10 (`hd-g10`): **released in the repository** on its AI review; `reviews/hd-g10/`,
  `docs/evidence/2026-12-16/checks-hd-g10.md`. Next: Islamic History (`ih-g10`).
- 16 Dec, two-digit grades: nothing more is needed for `g10`, `g11` or `g12` than amado2k5/islam-museum#11670 (decision
  D29 gives the band; routes, checker and fixtures already take any grade number). The Grade 11 and 12 sessions can
  write with `main` as it is.

- `hd-g12` **released in the repository** on its AI review; `reviews/hd-g12/`, `docs/evidence/2026-12-16/checks-hd-g12.md`.

- Grade 11, 16 December 2026: Islamic History 11 (`ih-g11`) **released in the repository** on its AI review; `reviews/ih-g11/`,
  `docs/evidence/2026-12-16/checks-ih-g11.md`. 

- `ih-g12` **released in the repository** on its AI review; `reviews/ih-g12/`, `docs/evidence/2026-12-16/checks-ih-g12.md`.

- Grade 8: `qr-g08` **released in the repository** on its AI review; `reviews/qr-g08/`,
  `docs/evidence/2026-12-16/checks-qr-g08.md`. Next: `ar-g08`.

- Grade 11, 16 December 2026: Qur'an 11 (`qr-g11`) **released in the repository** on its AI review; `reviews/qr-g11/`,
  `docs/evidence/2026-12-16/checks-qr-g11.md`. 

- `qr-g12` **released in the repository** on its AI review; `reviews/qr-g12/`, `docs/evidence/2026-12-16/checks-qr-g12.md`.


- Islamic History 10 (`ih-g10`): **released in the repository** on its AI review; `reviews/ih-g10/`,
  `docs/evidence/2026-12-16/checks-ih-g10.md`. Next: Qur'an (`qr-g10`).
- Qur'an 10 (`qr-g10`): **released in the repository** on its AI review; `reviews/qr-g10/`,
  `docs/evidence/2026-12-16/checks-qr-g10.md`. Next: Arabic (`ar-g10`).
- Arabic 10 (`ar-g10`): **released in the repository** on its AI review; `reviews/ar-g10/`,
  `docs/evidence/2026-12-16/checks-ar-g10.md`. All five Grade 10 courses are now released in the repository. Nothing
  is deployed.

- Grade 11, 16 December 2026: Arabic 11 (`ar-g11`) **released in the repository** on its AI review; `reviews/ar-g11/`,
  `docs/evidence/2026-12-16/checks-ar-g11.md`. 

- `ar-g12` **released in the repository** on its AI review; `reviews/ar-g12/`, `docs/evidence/2026-12-16/checks-ar-g12.md`. All five Grade 12 courses are released.

- Grade 8: `ar-g08` **released in the repository** on its AI review; `reviews/ar-g08/`,
  `docs/evidence/2026-12-16/checks-ar-g08.md`. All five Grade 8 courses are released in the repository.


## Grade 5, 16 December 2026 (Claude Sonnet 5.5)

Baseline on `origin/main` at the start: `node tools/check.mjs` 34 courses, no errors, 0 warnings. Written first: the
grade map (`syllabus/g05-overview.md`) and the five syllabi (`is`, `hd`, `ih`, `qr`, `ar`). Next: `is-g05`. The lessons
wait for the young-grades engine only for pictures and the Grade 5 limits.

- Grade 2, 16 December 2026: grade map (`docs/syllabus/g02-overview.md`) and syllabi for `is-g02`, `hd-g02`, `ih-g02`, `qr-g02`, `ar-g02` written (documents only, AI, no teacher or scholar review). Baseline at `1bb20b3e0ef`: `node tools/check.mjs` 34 courses, no errors, 0 warnings. Next: `is-g02` records.

- Museum banner, 16 December 2026: `SCHOOL_IS_LIVE` set to `true` at the founder's instruction, and the banner's lede and note
  rewritten in seven languages (they said "one course so far"). A release build from `main` at `e8cbdedbc22` lists 34
  courses on the home page (Grades 6 to 12; Grade 10 has four, Arabic 10 not yet released). Not live: the founder deploys
  the school first, then the museum. `docs/museum-integration.md` has the record and what was not checked.

**Grade 3, 16 December 2026.** The grade map (`docs/syllabus/g03-overview.md`) and the five syllabi (`is-g03`, `hd-g03`, `ih-g03`, `qr-g03`, `ar-g03`) are written. Next: `is-g03` lessons; pictures wait for the engine for Grades 1 to 5.

## Grade 4, 16 December 2026

- Grade 4 map and five syllabi written (documents only) by Claude Sonnet 5.5; baseline on `1bb20b3e0ef`: checker 34 courses, 0 errors, 0 warnings; unit tests 329 of 329. Courses next, in order: is-g04, hd-g04, ih-g04, qr-g04, ar-g04. Waiting on the engine for Grades 1 to 5 for pictures.

## Grade 5, `is-g05` released in the repository (17 December 2026, Claude Sonnet 5.5)

Islamic Studies 5: 8 units, 32 lessons, 29 AI-made pictures and its own SVG diagrams. ChatGPT and Gemini read the
whole review PDF (379 pages) and then a confirmation pass on the changed units; 228 findings are settled in
`reviews/is-g05/review-log.json`. Signed off by an AI; no teacher or scholar has reviewed it and no child has tried
it. Open points for a person: the fasting wording about maturity, "suhur is encouraged", the Ramadan start-date
note, and the wrong options in Unit 4. A site-wide string ("Try the second set" also after form B) is a defect
outside this course. Next: `hd-g05` (drafted on `school/grade5-wip`).
## Grade 1, 16 December 2026 (Claude Sonnet 5.5)

- Grade 1 map and the five syllabi merged (amado2k5/islam-museum#11738).
- `is-g01`: 32 lessons, 8 units, refresher cards, exhibition, podcast script and adults' guide drafted on
  `school/grade1-islamic-studies` (status draft; not in the catalogue). 49 pictures made with ChatGPT's image tool and
  looked at by the AI; not yet registered, because the engine change for these grades is not yet on `main`.
- Note on the pictures: the first six were first saved by a script in the ChatGPT page. That was stopped, because
  OpenAI's terms forbid extracting output by program, and every picture was saved again with the page's own download
  button.
- Next: the drawings (SVG), then, when the engine is on `main`, registration, checks and review. Meanwhile drafting
  `hd-g01`.

Grade 1, 17 December 2026: **`is-g01` released** on the AI review route (D20): ChatGPT (334 pages) and Gemini (315 pages) reviewed it, 179 findings settled, log in `reviews/is-g01/review-log.json`. `hd-g01`, `ih-g01`, `qr-g01` and `ar-g01` are written, checked and reviewed by ChatGPT on their branches; Gemini is next.

Grade 1, 17 December 2026: **`hd-g01` released** on the AI review route (D20); log in `reviews/hd-g01/review-log.json`.

Grade 1, 17 December 2026: **`ih-g01` released** on the AI review route (D20); log in `reviews/ih-g01/review-log.json`.

Grade 1, 17 December 2026: **`qr-g01` released** on the AI review route (D20); log in `reviews/qr-g01/review-log.json`.

Grade 1, 17 December 2026: **`ar-g01` released** on the AI review route (D20); log in `reviews/ar-g01/review-log.json`.
- Grade 2, 16 December 2026: the engine for Grades 1 to 5 is on `main` and merged into `school/grade2-islamic-studies`. `is-g02` records are written (32 lessons, 8 units) and check clean except for pictures not yet registered. Picture bank for `is-g02`: 70 pictures from ChatGPT plus 14 SVG drawings (made-up people appear in present-day story scenes only). ChatGPT asked the account to slow down once ("try again in 2 minutes"), so generation now runs in one chat with pauses. Next: convert, register, check, review, sign off `is-g02`.

- Grade 2, 17 December 2026: Islamic Studies 2 (`is-g02`) **released in the repository** on its AI review (ChatGPT 6.2 Sol High and Gemini "Hydrogen", each said it read all 334 pages); `reviews/is-g02/`, 69 ChatGPT pictures and 18 drawings. 189 findings: 165 fixed, 17 rejected with reasons, 7 low ones deferred. No teacher or scholar has reviewed it and no child has tried it. Next: Hadith (`hd-g02`).
## Grade 4, is-g04 drafted, 16 December 2026

- All 32 lessons, 8 units, cards, exhibition, podcast script and guide written (Claude Sonnet 5.5, with four helper agents). Checker with the old limits: no errors; core-reading warnings only. Waiting for the young-grades engine to make pictures, then review.

## Grade 4, is-g04 released, 16 December 2026

- `is-g04` **released in the repository** on its AI review; `reviews/is-g04/`, `docs/evidence/2026-12-16/checks-is-g04.md`. Next: `hd-g04` (drafted), `ih-g04` (drafted), `qr-g04`, `ar-g04`.

- Note for `is-g04`: the two whole-site browser crawls did not finish on this machine under load; see `evidence/2026-12-16/checks-is-g04.md`.

**Grade 3, Islamic Studies (`is-g03`), released in the repository on 16 December 2026.** 8 units, 32 lessons, 19 pictures made with ChatGPT and 30 SVG diagrams. ChatGPT and Gemini reviewed the whole course; findings and decisions are in `reviews/is-g03/review-log.json`. No teacher or scholar has reviewed it and no child has tried it. Not deployed.

## Grade 4, hd-g04 drafted, 16 December 2026

- All 32 lessons, 8 units and course records written (Claude Sonnet 5.5, with helper agents). Checker with the catalogue temporarily listing it: no errors. 27 pictures for is-g04 made and looked at; waiting for the young-grades engine to add them.

## Grade 4, hd-g04 released, 17 December 2026

- `hd-g04` **released in the repository** on its AI review; `reviews/hd-g04/`, `docs/evidence/2026-12-16/checks-hd-g04.md`. Next: `ih-g04` (in review), `qr-g04`, `ar-g04`.

**Grade 3, Hadith (`hd-g03`), released in the repository on 17 December 2026.** 8 units, 32 lessons, reviewed by ChatGPT and Gemini (`reviews/hd-g03/`). No teacher or scholar has reviewed it and no child has tried it. Not deployed.

## Grade 5, `hd-g05` released in the repository (17 December 2026, Claude Sonnet 5.5)

Hadith 5: 32 lessons, AI-made pictures and SVG diagrams; reviewed by ChatGPT and Gemini (whole PDF, then a
confirmation pass), signed off by an AI. No teacher or scholar has reviewed it and no child has tried it. For a
person to look at: the wording about mercy and the report of al-Bukhari 5998, and Qur'an 39:53 applied to the
warning, which is the course's own reading. Next: `ih-g05`.
- Grade 2, 17 December 2026: Hadith 2 (`hd-g02`) **released in the repository** on its AI review (ChatGPT 6.2 Sol High and Gemini "Hydrogen", both said all 311 pages); `reviews/hd-g02/`. 95 findings: 84 fixed, 5 rejected with reasons, 6 low deferred. No teacher or scholar has reviewed it and no child has tried it. Next: Islamic History (`ih-g02`).

**Grade 3, Islamic History (`ih-g03`), released in the repository on 17 December 2026.** 8 units, 32 lessons, reviewed by ChatGPT and Gemini (`reviews/ih-g03/`); ChatGPT did not check the revised copy. No teacher or scholar has reviewed it and no child has tried it. Not deployed.

## Grade 4, ih-g04 drafted, 16 December 2026

- All 32 lessons, 8 units and course records written. Checker (catalogue temporarily listing it): no errors, 0 warnings. Pictures and review to come.

## Grade 4, ih-g04 released, 17 December 2026

- `ih-g04` **released in the repository** on its AI review; `reviews/ih-g04/`, `docs/evidence/2026-12-16/checks-ih-g04.md`. Next: `qr-g04` (drafted), `ar-g04`.

**Grade 3, Qur'an (`qr-g03`), released in the repository on 17 December 2026.** 8 units, 32 lessons, reviewed by ChatGPT and Gemini (`reviews/qr-g03/`); neither checked the revised copy. No teacher, reciter or scholar has reviewed it and no child has tried it. Not deployed.

## Grade 5, `ih-g05` released in the repository (17 December 2026, Claude Sonnet 5.5)

Islamic History 5: 32 lessons, AI-made pictures and SVG sketches; reviewed by ChatGPT and Gemini (whole PDF, then a
confirmation pass), signed off by an AI. No historian or teacher has reviewed it and no child has tried it. For a
person to look at: the added sources (Folkerts 2001, Di Branco 2012, a page summary of State Library Victoria, the
Emirate of Cordoba page), the al-Hasan wording, and the House of Wisdom hedges. The museum record for the algebra
book lacks Segovia 1145.
- Grade 2, 17 December 2026: Islamic History 2 (`ih-g02`) **released in the repository** on its AI review (ChatGPT 6.2 Sol High and Gemini "Hydrogen", both said all 302 pages); `reviews/ih-g02/`. 140 findings and notes: 132 fixed, 7 rejected with reasons, 1 low deferred. No teacher or scholar has reviewed it and no child has tried it. Next: Qur'an (`qr-g02`).


**Grade 3, Arabic (`ar-g03`), released in the repository on 17 December 2026.** 8 units, 32 lessons, reviewed by ChatGPT and Gemini (`reviews/ar-g03/`); neither checked the revised copy. No Arabic teacher has checked it and no child has tried it. Not deployed. With this all five Grade 3 courses are released in the repository.

**Grade 3, closing notes, 17 December 2026.** All five Grade 3 courses are released in the repository (not deployed). The Latin spelling rule chosen for `ar-g03` while settling its reviews: long vowels doubled (aa, ii, uu), ʿ for ayn, ʾ for hamza inside or at the end of a word, no dotted letters; an Arabic teacher should confirm it. Diagrams redrawn after the AI reviews say in the picture register that the new version was not reviewed. Open for a person: Arabic forms and spellings (`ar-g03`); tafsir-level wording in `qr-g03` (yatim, "We", al-Kawthar's river report) and the huwa note in `ar-g03.u4`; the reports summarised in `hd-g03` and `ih-g03`; and a trial with children for reading level and lesson length.

## Grade 5, `qr-g05` released in the repository (17 December 2026, Claude Sonnet 5.5)

Qur'ann 5: 32 lessons, AI-made pictures and SVG diagrams; reviewed by ChatGPT and Gemini (whole PDF, then a confirmation
pass), signed off by an AI. No teacher, scholar or reciter has reviewed it and no child has tried it. For a person
to look at: the commentary points on surahs 93 and 94, the pause-sign meanings, and the descriptions of the shaddah
and sukun shapes. Left for site code: contents clipping in the review PDF and run-together exhibition cards.
- Grade 2, 17 December 2026: Qur'an 2 (`qr-g02`) **released in the repository** on its AI review (ChatGPT 6.2 Sol High and Gemini "Hydrogen", both said all 312 pages; Gemini after being given its last ten pages as a second file); `reviews/qr-g02/`. 99 findings: 78 fixed, 14 rejected with reasons, 7 low ones deferred. No teacher or scholar has reviewed it and no child has tried it. Next: Arabic (`ar-g02`).

## Grade 4, qr-g04 released, 17 December 2026

- `qr-g04` **released in the repository** on its AI review; `reviews/qr-g04/`, `docs/evidence/2026-12-16/checks-qr-g04.md`. Next: `ar-g04`.

## Grade 5, `ar-g05` released in the repository (17 December 2026, Claude Sonnet 5.5)

Arabic 5: 32 lessons, AI-made pictures and SVG tables; reviewed by ChatGPT and Gemini (whole PDF, then a confirmation
pass), signed off by an AI. No Arabic teacher has reviewed it and no child has tried it. For a teacher to look at: verb
forms built from the printed rule, the added whole-sentence entries, and the notes on anaa and naafidhatun. Left for
site code: unit-check verses missing from the Sources page, the second check form wording, and the Listen button on
Arabic lessons. All five Grade 5 courses are now released in the repository.
- Grade 2, 17 December 2026: Arabic 2 (`ar-g02`) **released in the repository** on its AI review (ChatGPT 6.2 Sol High and Gemini "Hydrogen", both said all 333 pages; Gemini after being given its last twelve pages as a second file); `reviews/ar-g02/`. 126 findings: 108 fixed, 15 rejected with reasons, 3 low ones deferred. No Arabic teacher or scholar has reviewed it and no child has tried it. All five Grade 2 courses are now released in the repository; nothing is live until the founder deploys.


## Grade 4, ar-g04 released, 17 December 2026

- `ar-g04` **released in the repository** on its AI review; `reviews/ar-g04/`, `docs/evidence/2026-12-16/checks-ar-g04.md`. All five Grade 4 courses are now released.
- Grade 2, 17 December 2026: pictures added so that every lesson of the Grade 2 courses has at least three different ones (`is-g02` one lesson, `hd-g02` 24, `ih-g02` 21; 13 new drawings, the rest shown again). Made after the two reviews: ChatGPT and Gemini did not see these additions.

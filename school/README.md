# Islam Museum School

`school.islam.museum`: a free, open school of Islamic learning from Islam Museum. It holds **60 courses**:
five subjects (Islamic Studies, Qur'an, Arabic, Islamic History and Hadith) for each of Grades 1 to 12,
every course with eight units and 32 lessons (1,920 lessons in all), in English, with menus in seven
languages. Optional companion books for all 60 courses are published on Lulu (19 December 2026); each course
page links its book. Income from book sales supports the free education and helps keep the museum
free for everyone.

**Status, 18 December 2026: the 60 courses above are listed on the school home page.** Every lesson was drafted with AI help.
No teacher, scholar, safeguarding lead or native-language reviewer has approved anything, and no audio has
been recorded. The founder decided on 16 December 2026 that a course is released on its AI review, with no human approver
(`docs/decisions.md` D20, `docs/reviews/ai-review.md`): the release gate opens for a course once ChatGPT and
Gemini have reviewed all of it and every finding rated medium or worse is settled and signed off. See `docs/requirements.md` for what is done and what is not.

This folder is a workspace of its own: its own `package.json`, tests, Worker (`../workers/school/`)
and workflows (`../.github/workflows/school-*.yml`). The small static input
[`../shared/page-tools/`](../shared/page-tools/README.md) supplies the same optional local page utilities
as the museum; it is bundled into the school's own assets and offline pack. It shares no progress,
preferences or runtime request with another product. The school's check/build sparse checkout includes
that exact folder; no other product is built or deployed.

## Open it on your machine

```bash
cd school
npm ci
npm run build      # a draft preview in dist/preview (every page says "Draft")
npm run serve      # http://localhost:4321/
```

## Commands

| Command | What it does |
| --- | --- |
| `npm run check` | Checks every record: structure, sources, word counts, ids. Must end "No errors". |
| `npm test` | Unit tests of the build, the release gate, the evidence model, the podcast and the plan. |
| `npm run typecheck` | Type check of the build and tools. |
| `npm run e2e` | Browser tests (Playwright): the learner's journey, languages, offline use, accessibility, links. `SCHOOL_E2E_CHANNEL=chrome` uses the Chrome already installed. |
| `npm run coverage` | Counts what the course really contains, and its review status. |
| `npm run measure` | Weighs every built page against the budgets. |
| `npm run build:release` | Builds a public edition. **Refuses** until every course has a signed-off AI review (`docs/reviews/ai-review.md`), or, where the policy requires approvals, until every record has its named reviewers' approvals. |
| `npm run snapshot:verify` | Confirms the Qur'an text is unchanged from the museum's records. |
| `npm run blocked:verify` | Confirms the school's copy of the blocked-names patterns is the museum's list (`node tools/sync-blocked.mjs` rewrites it). The checker itself refuses any mention of a blocked organisation in the school's files. |
| `node tools/screens.mjs` | Takes evidence pictures of a built school. |

## One course or several

The generator takes the courses `content/catalog.yaml` lists and never names one. With one course, the
school-wide pages (home, explore, practice, parents and teachers) are that course's. With several:

- the home page shows a card for each course, and the menu's "Courses" leads to the grade page;
- `/en/explore/`, `/en/practice/` and `/en/parents-and-teachers/` list the courses, and each course has its own
  pages at `<course>explore/`, `<course>practice/` and `<course>parents-and-teachers/`;
- `/en/sources/`, `/en/my-work/`, search, the offline copy and `llms.txt` cover every course;
- the grade page suggests ways to study, each only when every course it names is released;
- school-wide pages show the newest of the courses' editions.

Messages only a school with several courses shows are under `many:` in `i18n/`. To try it before a second
course exists: `SCHOOL_E2E_ROOT=courses npm run e2e` (a temporary school of three copies).

A course is added by listing it in `content/catalog.yaml`, marking its row in `planning/courses.yaml`
`pilot` or `published`, and recording its review. The tools take a course id: `node tools/review-pdf.mjs
<id> --out <folder>`, `node tools/screens.mjs --course <id>`; `npm run coverage` counts every course.

## Where things are

| Path | What |
| --- | --- |
| `content/` | `catalog.yaml`, fixed pages, and one folder per course, such as `courses/is-g06/` (units, lessons, exhibition, podcast script, adults' guide). |
| `sources/` | The frozen Qur'an snapshot, the hadith register, the works register. Qur'an text is never typed. |
| `assets/` | Original drawings and their register (alt text, text equivalents, status). |
| `i18n/` | Menu dictionaries: English (source) and six translations, all unreviewed. |
| `reviews/` | `policy.yaml` (who must approve what) and `approvals.yaml` (empty). |
| `planning/` | Private plan for future courses. Never read by the build. |
| `src/` | The generator (`build.mjs`, `lib/`) and the browser scripts (`client/`). |
| `test/` | Unit tests (`*.stest.mjs`) and browser tests (`e2e/`). |
| `docs/` | Decisions, authoring guide, requirements table, reviews, runbooks, evidence. |

## Read next

For interface changes, start with the shared
[interface engineering guide](../docs/engineering/museum-interface.md).
School keeps its own styles and client code: appearance tokens live in
`src/styles/site.css`, initial settings in `src/client/ui.js`, and the Settings
controls in `src/client/panels.js`. UI words belong in all seven `i18n/` dictionaries;
lesson prose stays in `content/`. System, Light, Dark and White choices use the
existing optional memory modes. A setting must never enable storage by itself.
A reader who follows the museum's link arrives with the museum's appearance in
the fragment (`#theme=`): it is taken only where School would otherwise open in
the opposite of it, saved where a memory is already chosen, and otherwise kept
for the visit without storage and without leaving anything on the tab for
another site (decision D47). `test/e2e/appearance.spec.mjs` holds each kind of
visit, and that a reader who opens School on its own gets what they got before.
Check actual lesson/activity states in each appearance, including no-script,
print, large text, native form controls and the clear-memory flow.

Keep the Settings radio focus ring visible after native arrow-key selection;
WebKit can focus these controls without matching `:focus-visible`. Inline teaching
SVGs that declare `role="img"` need an accessible name. The figure renderer reuses
the approved registered alternative only when the SVG has no existing name;
named drawings, internal labels, artwork files and review hashes stay intact.
`test/figures.stest.mjs` covers these boundaries. Run the full browser accessibility
suite after changing the renderer; targeted image checks do not replace it.

- `docs/founder-brief.md`: what only the founder can do, and the order to do it in.
- `docs/requirements.md`: every requirement, where it lives, how it is tested, and its status.
- `docs/reviews/how-to-approve.md`: how a human reviewer approves a lesson.
- `docs/reviews/ai-pre-review.md` and `docs/facts-to-verify.md`: where the reviewers should look first.
- `docs/release-boundary.md` and `docs/cloudflare-runbook.md`: how a release is built, checked and published.
- `docs/museum-integration.md`: the banner and links on the museum, and how to turn them on.

## Rules that do not bend

- No account, no cookie, no analytics, no advert. Nothing about a learner leaves the browser.
- No AI review is ever shown as a human one. A draft says "Draft".
- No agent deploys anything. Publishing is the founder's, by hand (`../AGENTS.md`).
- A release check is never weakened to get a green build.

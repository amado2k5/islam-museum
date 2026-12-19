# ISLAM.MUSEUM Open Islamic Education

A free, self-paced, non-degree programme of Islamic studies for `university.islam.museum`: sixty course places of eighty hours each (4,800 hours, ten semesters, five years part-time), ten specializations, a two-part capstone, and six optional bridge units. Every lesson, source passage, exercise and review card is on the site itself. There are no accounts, no fees and no tracking; a learner's record lives in their own browser.

The public name is **Open Islamic Education**. The address says "university", but no page calls the programme a university, and it grants no degree, academic credit, ijaza or licence. See `docs/decisions.md`, decision 3.

**Status.** Everything here is written by AI. A completed course is released after an AI review of its English text (ChatGPT finds the issues, Claude verifies and fixes them) with no human review, by the founder's decision of 10 December 2026 (`docs/authoring/ai-review.md`, logs in `reviews/`); every other course is a draft. No scholar has reviewed any of it. The preview build labels it so on every page and is not indexed. The release build publishes the courses released after the AI review (founder's decision of 10 December 2026, `docs/decisions.md` decision 11) and anything a reviewer has approved in the signed registry, where at present nothing is. Honest numbers: `docs/coverage.md`.

## This is a workspace of its own

`university/` has its own `package.json`, tests, checks, build and CI workflow (`.github/workflows/university-ci.yml`). It shares the repository with the museum and reads exactly three things from it, all read-only:

- `data/work/quran-source/` (the frozen Tanzil text: lessons name a verse by number, the build prints the text, nobody types it)
- `data/passage/` (verified wording of hadith and other passages, by record id)
- `shared/page-tools/` (the optional fullscreen/share/local-capture utilities, bundled into this app's own assets and offline packs; see its README for generated-source ownership).

No other product is built or deployed by these workflows. The shared utility module reads no learner
progress or preferences, and makes no runtime request to another product. Existing lesson Focus,
Explorer fullscreen, print styles and local exports remain available.

## Commands

Run from `university/`. Node 22 or later.

```
npm ci
npm run check          # places, prerequisites, every course specification and lesson
npm run typecheck
npm test
npm run build          # preview: dist/ with drafts labelled and not indexed
npm run build:release  # only reviewed content; exits 2 while nothing is approved
npm run serve          # http://127.0.0.1:4321/
npm run coverage       # writes docs/coverage.md and docs/coverage.json
npm run registry       # evidence registry: every packet's schema, graph and what blocks eligibility (registry/README.md)
node tools/check-course.mjs ISL101
node tools/check-lesson.mjs ISL101 01-01
node tools/passage.mjs quran 2:131      # look up text before citing it
```

## Layout

```
curriculum/
  programme.yaml     the sixty places, ten strands, five years, bridge units
  tracks.yaml        ten specializations: four courses each, foundations, boundaries
  domains.yaml       the twenty subject domains
  labs.yaml          the labs and what each one must not be used for
  courses/<CODE>/course.yaml          specification: outcomes, modules, lessons, readings, assessment
  courses/<CODE>/lessons/MM-LL.en.md  one lesson
  names/<lang>.yaml  names of years, strands, specializations, domains, labs and courses in the
                     other interface languages (`node tools/names.mjs check | source | missing <lang>`)
docs/
  authoring/         the contracts authors write to (course-spec, lesson, course-table, progressions)
  decisions.md       architecture and policy decisions, with reasons
  founder-requirements.md   the founder's instructions, verbatim
  research/          what other programmes offer; the rights register
  coverage.md        generated
src/
  client/            the scripts: record, exercises, studio, explorer, dashboards, labs
  styles/app.css
  i18n/<lang>.yaml   interface text in seven languages
  content/           long-form pages
registry/            evidence packets per lesson: works, editions, locators, rights, claims, reviews (registry/README.md)
tools/               checkers, the static generator, the local server
hosting/             the holding page now on the host, and how the host is set up
test/
```

## How a page is made

For UI maintenance, read the [interface engineering guide](../docs/engineering/museum-interface.md).
Appearance tokens belong in `src/styles/app.css`, the native theme selector in
`tools/lib/pages.mjs` and `src/client/main.ts`, and its labels in all seven
`src/i18n/` dictionaries. Preserve System, Light, Dark, White and Sepia choices.
A reader who follows the museum's link arrives with the museum's appearance in
the fragment (`#theme=`). The prepaint script and `src/client/appearance.ts`
take it only where the page would otherwise open in the opposite of it (dark for
light, or light for dark; the museum's White always), save it as `prefs.theme`
and take the fragment out of the address. Sepia and White therefore outlast a
visit from a light museum, and a reader who opens the University on its own is
not touched; `test/appearance.test.ts` holds every combination.
The prepaint reader and `src/client/store.ts` must agree on recovery preferences;
`test/store.test.ts` covers transaction completion, reset, import, unavailable
storage and the optional `oie-pending` journal. Real immediate-reload browser
checks supplement those tests. Keep course prose and source passages in their
existing editorial locations, independently of visual changes.

`tools/build.mjs` reads the curriculum and writes plain HTML to `dist/`. Every page reads without scripts: the lesson text, the passages, the answers to exercises (folded), the explorer as a table. Scripts add the learner's record, the interactive exercises, the highlighting in the explorer and the labs.

Interface text is in seven languages (ar, en, ur, fr, es, tr, id). Every written lesson has a route in each interface language, so menus, outlines and navigation retain the reader's locale. Instructional text remains English until translated, with the appropriate English marker; Arabic titles and source passages retain their own language.

## Rules that bind every change

The repository's `AGENTS.md` applies in full. In this folder that means, among other things:

- Qur'an text is never typed. A lesson writes `quran: "2:131"`; the build inserts the Tanzil text and Pickthall's 1930 translation. The checker rejects any five consecutive Arabic words that match the Qur'an.
- No honorific formulas are typed, in any script.
- No source is invented. Every lesson lists at least two real sources and cites them where they are used.
- No external links inside lessons: the learner should never need to leave.
- Where the schools differ, the lesson reports each position with its attribution and does not rule.
- Nothing is deployed by an agent. Release is the founder's step.

## Writing content

Read `docs/authoring/course-spec.md` and `docs/authoring/lesson.md`. The model course is `curriculum/courses/ISL101/`, and its first lesson, `lessons/01-01.en.md`, is the model lesson. Both checkers must pass before a file counts as written.

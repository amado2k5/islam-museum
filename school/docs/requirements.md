# Requirements, where they live, and how they are tested

Stable ids follow the nine phases of the founder's brief (`Claude-Fable-5.2-Prompt.md`, December 2026) and the
master plan (`School-Islam-Museum.md`). Status words:

- **done**: implemented and checked by the evidence named.
- **draft**: written by AI and checked by machine only. A human has not reviewed it.
- **pending (role)**: needs a named human. An AI cannot do it.
- **unverified**: built, but a check could not be run here. The reason is given.
- **not done**: not built.

Paths are inside `school/` unless they start with `../`. Evidence for 16 December 2026 is in
`docs/evidence/2026-12-16/`.

## 1. Review and design

| Id | Requirement | Decision and owning file | Evidence | Status |
| --- | --- | --- | --- | --- |
| R1.1 | Read the repository's rules, the plan, the three sites; record decisions | `docs/decisions.md` | The record itself | done |
| R1.2 | Route map, lesson schema, asset inventory, release boundary | Routes: `src/lib/routes.mjs`, `docs/decisions.md`. Schema: `src/lib/schema.mjs`, `docs/authoring.md`. Assets: `assets/register.yaml`, `assets/register.d/`. Boundary: `docs/release-boundary.md` | `npm run check`; `test/schema.stest.mjs` | done. No separate `routes.md` or `schema.md` was written: the code and the authoring guide are the record. |
| R1.3 | Smallest design that holds 60 grade-course pairs and electives with no later migration | 12 grades and 6 subjects in `content/catalog.yaml`; ids `xx-gNN`; addresses `/en/grades/N/subject/` | `test/planning.stest.mjs`: five example courses (Grade 1 Islamic Studies, Grade 4 Qur'an, Grade 7 Arabic, a Grade 8 elective, Grade 12 Hadith) build side by side at their own addresses | done for graded courses. An elective that belongs to no grade has no address yet: that would be one added route, not a change to any existing address. |
| R1.4 | Five-perspective review of the plan | Departures from the plan are in `docs/decisions.md` | none | not done as a separate document |
| R1.5 | Verify the linked IndexNow job and helper before choosing | `docs/decisions.md`; `../workers/school/tools/indexnow.mjs` | `../workers/school/test/indexnow.test.mjs` (mock server) | done locally; IndexNow never contacted |

## 2. Permanent commitments

| Id | Requirement | Decision and owning file | Evidence | Status |
| --- | --- | --- | --- | --- |
| R2.1 | Free; no account, sign-in, cookie, advert, analytics or tracking | No such code exists. `src/client/store.js` | `test/build.stest.mjs` (no outside address, no inline script); e2e "nothing is stored" | done |
| R2.2 | The same materials go to everyone; browser-local memory is optional: remember, use without saving, clear | `src/client/store.js`, `src/client/panels.js` | e2e journey and locale specs; `test/evidence.stest.mjs` | done |
| R2.3 | No raw answers, typed text, identity or fine-grained time kept | Only a per-goal state, lesson ids, review days and settings | `test/evidence.stest.mjs`; e2e storage checks | done |
| R2.4 | Honest hosting statement: transient processing, provider logs, default observability | `content/pages.yaml` (Privacy), `docs/cloudflare-runbook.md` sections 6 and 8; Worker has logging and observability off | `../workers/school/test/privacy.test.mjs` | **pending (founder)**: what Cloudflare itself keeps is not confirmed. The Privacy page says so. A privacy blocker for launch. |
| R2.5 | One visible pilot; future courses only as private planning and unpublished fixtures; no empty card or false count | `planning/courses.yaml`, `fixtures/README.md` | `test/planning.stest.mjs` (6 tests): the examples never reach a preview or a release | done |
| R2.6 | No AI review shown as human; a draft says "Draft"; release gate bound to the exact text | `src/lib/release.mjs`, `reviews/policy.yaml`, `reviews/approvals.yaml` (empty), `docs/reviews/ai-review.md` | `test/build.stest.mjs` (gate tests, both routes); `npm run build:release` refuses until the course's AI review is signed off | **changed by the founder on 16 December 2026 (D20):** a course is released on its AI review, with no human approver. Still true: no AI review is shown as a person's (a released page says "AI-reviewed", never "Reviewed"), a draft says "Draft", and an approval by a named person is bound to the exact text. No longer true: a release waits for those approvals. **Approvals: 0 of 74 records.** |
| R2.7 | Qur'an text never typed; frozen from the museum's Tanzil records; no honorific typed | `sources/quran.snapshot.json`, `tools/snapshot-quran.mjs` | `npm run snapshot:verify`: "90 verses match the records at 7a69c587b57" (read from git objects) | done. Whether each verse is the right one for its lesson is the scholar's check (R5.9). |
| R2.8 | Public claims on Help, Privacy, About and the adults' page are true of the site as built | `content/pages.yaml`, `content/courses/is-g06/adults.yaml` | Claim-by-claim check in `docs/reviews/ai-pre-review.md` | done for the code's behaviour; hosting claims wait for R2.4 |

## 3. Language

| Id | Requirement | Decision and owning file | Evidence | Status |
| --- | --- | --- | --- | --- |
| R3.1 | English lessons at one canonical `/en/` address; never the museum's Arabic default | `src/lib/routes.mjs`, `src/lib/render/shell.mjs` | `test/build.stest.mjs`; e2e locale spec | done |
| R3.2 | Menus in seven languages: explicit choice, then remembered, then the browser's first language, then English | `src/client/locale.js`, `src/client/i18n.js`, `i18n/*.yaml` (349 keys each) | `test/locale.stest.mjs`; e2e locale spec: en-CA, fr-CA, es-MX, ar-EG, ur-PK, tr-TR, id-ID, de-DE then ar, fa-IR, empty, invalid and missing language data, refused storage, an explicit change, a returning visit, scripts off | done |
| R3.3 | Arabic and Urdu menus right to left; English lesson stays left to right, `lang="en"`; Arabic sources `lang="ar"` right to left | `[data-chrome]` carries the menu language; `#main` stays English | e2e locale spec (incl. automated accessibility pass in right-to-left); picture `school-lesson1-arabic-menus-1280.jpg` | done by machine; **pending (native readers)** |
| R3.4 | Native-language review of the six translated dictionaries | `docs/reviews/menu-languages.md` lists the least-sure choices | none | **pending (six language reviewers)**. A release offers only dictionaries a reviewer approved. |

## 4. The three sites

| Id | Requirement | Decision and owning file | Evidence | Status |
| --- | --- | --- | --- | --- |
| R4.1 | Museum: School and University as sibling links in the header, mobile menu and footer, in seven languages, behind a switch | `../site/src/layouts/BaseLayout.astro` (`SCHOOL_LINKS_ARE_LIVE = false`), `../i18n/*.yaml` | `../scripts/school-front.test.ts` | built, **switched off**; the switched-on state is **unverified** (the museum cannot be built in this partial checkout) |
| R4.2 | Museum: an original SchoolFront banner directly below the university's, with hover, focus, reduced-motion, forced-colours, right-to-left and phone treatments | `../site/src/components/SchoolFront.astro`, `school-front.css`, `Landing.astro` (`SCHOOL_IS_LIVE = true` since 16 December 2026) | `../scripts/school-front.test.ts`; stand-alone render looked at in a browser; pictures `banner-*.jpg` | built, **switched on in the repository on 16 December 2026** at the founder's instruction, live at the museum's next deploy; inside a real museum page: **unverified** |
| R4.3 | School: own brand, Home and first breadcrumb go to the school; a separate "Back to Islam Museum" link in the header's More panel (which is also the phone menu), in each lesson's own "Where am I?" navigation and in the footer, in the menu language, `/en/` without scripts | `src/lib/render/shell.mjs`, `src/lib/render/pages.mjs`, `src/client/i18n.js` | `test/e2e/family.spec.mjs` (20 tests: follows each link and comes Back, seven languages, desktop and phone, scripts off); `test/build.stest.mjs` | done. The lesson's bottom bar (Unit, step, Listen, Help, Next) carries no museum link, so a learner does not leave by a slip of the thumb. |
| R4.4 | University: check its museum return links; fix only verified gaps | Read `../university/tools/lib/pages.mjs` (main navigation and footer, page's language, seven labels) | Reading only | no gap found; no change; not browser-tested here |
| R4.5 | Plain same-tab links, no tracking or progress data | No parameters; `no-referrer` | `family.spec.mjs` (the museum receives no query, referrer or cookie); `school-front.test.ts` | done |
| R4.6 | A school-only change starts no museum or university work, and the reverse | `../.github/workflows/validate.yml`, `build.yml` (`paths-ignore`); school workflows' `paths` | `school-front.test.ts`; `../workers/school/test/workflows.test.mjs` | done on paper; **unverified on GitHub** (no workflow has run) |
| R4.7 | Zero school bytes in the museum's and university's releases, apart from the banner and links | No imports either way; the site Worker does not serve a school folder | `school-front.test.ts` | reasoned and guarded; before-and-after package inventories **not measured** (no museum build here) |
| R4.8 | The museum's appearance comes with the museum's link; a reader who opens the school on its own gets what they got before; with no memory chosen nothing is stored, nothing is sent, and nothing is left on the tab for another site (D47) | `../site/src/shell/shell.js`; `src/client/ui.js`, `src/client/panels.js` | `test/e2e/appearance.spec.mjs` (28 tests, desktop and phone); `../scripts/museum-shell.test.ts` | done in Chromium, the suite's browser; Firefox and WebKit were checked on 19 December 2026 with a script kept outside the repository, **not in CI** |

## 5. The learning experience

| Id | Requirement | Decision and owning file | Evidence | Status |
| --- | --- | --- | --- | --- |
| R5.1 | Unit 1 Lesson 1, "The missing box", as a complete working example, tested and repaired | `content/courses/is-g06/lessons/l01.yaml` | `test/e2e/journey.spec.mjs` | draft |
| R5.2 | The other 31 lessons | `lessons/l02.yaml` to `l32.yaml` | `npm run check`; `npm run coverage`: 32 of 32, core reading 285 to 399 words | draft |
| R5.3 | 8 investigations, 80 check prompts (two forms per unit), 64 recall prompts | `units/u1.yaml` to `u8.yaml`, lessons' `recall` | `npm run coverage`: 8, 80, 64 | draft |
| R5.4 | 4 bridge (refresher) cards, the exhibition with its rubric, printables | `bridges.yaml`, `exhibition.yaml`; print pack and answers pages | `npm run coverage`; e2e a11y spec visits every page | draft |
| R5.5 | Evidence that tells finishing, understanding, applying, later recall and self-report apart | `src/client/evidence.js` | `test/evidence.stest.mjs` | done |
| R5.6 | Every interaction has an accessible, untimed equivalent of the same skill | Sorting by radio buttons, ordering by buttons, no timers anywhere | e2e keyboard journey; automated accessibility pass on every page | done by machine; **pending (assistive-technology testers)** |
| R5.7 | A hint and an openable answer for every question; "I am not sure yet" on choices | `src/lib/schema.mjs` (hints required), `src/lib/render/blocks.mjs` | `npm run check`; `test/schema.stest.mjs` | done |
| R5.8 | Prayer, maturity, illness and safety handled without asking anything private | Lesson 10's optional cards, safety blocks in Units 1, 3, 4, 5 | AI pre-review only | draft; **pending (safeguarding lead, health educator, scholar)**. Lesson 10's placeholder for a "fuller explanation" card was removed on 16 December 2026; a short note sends a child to a parent, a carer or a trusted teacher. |
| R5.9 | Fidelity of every restatement of the Qur'an and of each report | `sources/`, `docs/facts-to-verify.md`, `docs/reviews/ai-pre-review.md` | Five AI pre-review reports; no human check | **pending (scholar)**. Open edition question on Sahih Muslim 8; Lesson 25 is flagged as possibly misdescribing its report. |

## 6. Design and assets

| Id | Requirement | Decision and owning file | Evidence | Status |
| --- | --- | --- | --- | --- |
| R6.1 | Original art with alt text and text equivalents; no people who must not be shown; no sacred text as decoration | 15 drawings in `assets/art/`, registered | e2e "every figure carries a text equivalent"; reviewers confirmed no people | draft; **pending (teacher, scholar)** for each drawing's `needs_human` questions |
| R6.2 | Emblem, favicon, app icons, podcast cover | `favicon.svg` and the in-page emblem only | none | **not done**: no PNG icons and no podcast cover (nothing here can make raster images). The web manifest lists the SVG only. |
| R6.3 | Optional second opinion from ChatGPT or Codex | Not sought: sending project material to another service needs the founder's word | none | not done, by choice. Review briefs can be prepared on request. |

## 7. Podcast and accessibility

| Id | Requirement | Decision and owning file | Evidence | Status |
| --- | --- | --- | --- | --- |
| R7.1 | One podcast package: script, transcript, accessible player, feed, truthful status | `content/courses/is-g06/podcast.yaml`, `src/client/podcast.js`, `docs/podcast-production.md` | `test/podcast.stest.mjs` (9 tests) | script: draft. **Audio: not recorded. No episode exists.** The gate stays closed without an approved recording. |
| R7.2 | WCAG 2.2 AA | `src/styles/site.css`, templates | e2e a11y spec: automated checks on all 90 pages, folded and unfolded, desktop and phone; focus ring, skip link, forced colours, no sideways scroll at 320, 768, 1440 | automated: pass. **pending (accessibility reviewer)**: screen readers, switch and voice control, 200% and 400% zoom, braille, print. No conformance claim is made. `docs/accessibility.md` |
| R7.3 | Page weight: 250 KB compressed core, 1 MB illustrated first view | `tools/measure.mjs` | Heaviest core 114.7 KB (answers page); lessons about 40 KB; heaviest first view 246.5 KB, 409.6 KB with Urdu menus | done for bytes; speed on a modest phone: **pending (a person with the device)** |
| R7.4 | Offline study, with sizes shown and files checked | `src/client/offline.js`, `src/client/sw.js` | e2e offline spec | done |

## 8. Build and deployment

| Id | Requirement | Decision and owning file | Evidence | Status |
| --- | --- | --- | --- | --- |
| R8.1 | A school-only build | `src/build.mjs`: 90 pages, 125 files, about 5 MB | `test/build.stest.mjs` (two builds are byte-identical) | done |
| R8.2 | Five workflows: CI, build, deploy to UAT, deploy by environment, deploy to production | `../.github/workflows/school-*.yml` | `../workers/school/test/workflows.test.mjs`, `workflow-steps.test.mjs`; YAML parses; 29 scripts pass `bash -n` | built; **never run on GitHub** |
| R8.3 | Worker, packer, release checker, publisher to R2, rollback, smoke test | `../workers/school/` | `node --test workers/school/test/*.test.mjs`: 195 tests, 194 pass, 1 opt-in skip | built; **never deployed**. wrangler has never read the config. |
| R8.4 | IndexNow for the school's own host only, only for an indexable release | `../workers/school/tools/indexnow.mjs` | mock server test | built; never submitted |
| R8.5 | Founder-only publication: nothing starts by itself | Deploy workflows start by hand only, in the existing Environments `production` and `uat` (shared with the open-learning programme's deploy since 16 December 2026) | `school-front.test.ts` (triggers); `environment.test.mjs`; `workflows.test.mjs` | done in code and tested; no run has yet got past its first steps |
| R8.6 | Cloudflare runbook; rollback; what is still unproven | `docs/cloudflare-runbook.md`, `docs/release-boundary.md` section 9 | The documents | done |

## 9. Proof and hand-back

| Id | Requirement | Evidence | Status |
| --- | --- | --- | --- |
| R9.1 | Clean first visit, last-lesson deep link, answers without an attempt, offline, cleared storage, menu switching, seven-locale navigation, Home versus museum links | e2e: 122 tests, 113 pass, 9 skipped by design (desktop-only checks not repeated on the phone layout) | done |
| R9.2 | Layouts at 320, 390, 768 and 1440 pixels | e2e sideways-scroll checks at 320, 768, 1440 and the 375-pixel phone project; pictures at 320, 390, 768, 1280, 1440 | done by machine and by looking at the pictures |
| R9.3 | Banner at rest, hover, keyboard focus, reduced motion | Pictures `banner-*.jpg`; layout measured unchanged between rest and focus | done on the stand-alone render |
| R9.4 | Broken links, wrong package, modified media, workflow filters, disclosure-free traffic | `test/build.stest.mjs`, `../workers/school/test/` (pack, check-release, publish, privacy), `test/podcast.stest.mjs` | done locally |
| R9.5 | Release-readiness report | The hand-back message of 16 December 2026; this table | done |

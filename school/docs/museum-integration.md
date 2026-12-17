# The school on the museum: proposal record

This is the written proposal that `docs/ai-change-gates.md` (section 1) asks for, for the museum-side part of
the school work. The founder's handoff brief for school.islam.museum (December 2026) asked for these changes;
the founder approves them by merging them. Nothing here is committed, pushed or deployed.

**Risk rating: `non-impacting` while both switches are off.** With the switches off no museum page changes.
The change adds no cookie, form, script, network call or analytics to any page, on or off.
Turning a switch on is a separate, visible change that the founder makes (see "Turning it on").

**Update, 16 December 2026: the banner's switch is on in the repository.** The founder asked for it in chat that
day ("add the banner on islam.museum main landing page for the school as requested and discussed before. toggle
it to show and mark the school as ready."). `SCHOOL_IS_LIVE` is `true` in `Landing.astro`; `SCHOOL_LINKS_ARE_LIVE`
stays `false`, because it rewrites every page. Risk rating of that change: seven landing pages change at the
museum's next deploy, and no other page. Nothing is live until the founder deploys the museum.

- **The banner's words changed in the same pull request, in all seven languages,** because they still said the
  school had one course. The lede now names the five subjects and no grade. The note says there are courses for
  Grades 6 to 12 so far, in English, written by AI and checked by no teacher or scholar. The last clause is new:
  the school's own pages say it, and an invitation on the museum should say it too. When Grades 1 to 5 are
  released, the note's grade range needs one more seven-page change.
- **What the banner leads to.** A release build from `main` at `e8cbdedbc22` on 16 December 2026 lists 34 courses
  on the school's home page: five for each of Grades 6, 7, 8, 9, 11 and 12 and four for Grade 10 (Arabic 10 was
  not released yet). The live host showed one course that day, from the first deploy. **The school must be
  deployed before the museum,** or the banner promises more than the address shows.
- **Step 2 below was not done.** No native speaker has read the six translations; the new sentences are the AI's
  too.
- **Checked:** `scripts/school-front.test.ts` (11) and `scripts/university-front.test.ts` (9) pass. **Not
  checked:** `npm run validate`, the full `npm test` and `npm run build` for the museum (this checkout has no
  `content/` and only two folders of `data/`), and the banner inside a real museum landing page.

## Files and intent

| File | Change | Why |
| --- | --- | --- |
| `site/src/components/SchoolFront.astro` (new) | The banner "Explore Islam at school": one link to `https://school.islam.museum/`, an original drawing inside the page (no file fetched), five strings from the dictionary. | The founder's brief: a second illustrated invitation right below the university's. |
| `site/src/components/school-front.css` (new) | The banner's own styles, written into the landing page only. Scoped `.scf-` names. Hover and keyboard-focus answer within 0.5 s; still under reduced motion (system setting and the museum's own switch); border and link kept in forced colours; hidden in print; mirrored for right-to-left. | Same. |
| `site/src/components/Landing.astro` | Imports the banner; adds `const SCHOOL_IS_LIVE = false;`; renders `{SCHOOL_IS_LIVE && <SchoolFront lang={lang} />}` on the line after the university banner. | The publication-switch convention the university banner uses, so no dead link is published. |
| `site/src/layouts/BaseLayout.astro` | Adds `const SCHOOL_LINKS_ARE_LIVE = false;`. Behind it: a School chip right before the University chip in the header tools (which is also the mobile menu), and a School and University pair at the end of the footer's Resources column. | School and University as distinct sibling links in the top navigation, mobile navigation and footer. |
| `i18n/{en,ar,ur,fr,es,tr,id}.yaml` | Ten lines added to each (nothing removed or reordered): `nav.school` and a `school:` block (`eyebrow`, `title`, `lede`, `go`, `note`). | The banner's and the link's words in seven languages. |
| `scripts/school-front.test.ts` (new) | Eleven guards: switches, placement, one link per region, no tracking, no fetch, scoped names, motion limits, strings in seven languages that say the course is in English, no cross-imports, workflow separation. | So the rules stay true. |
| `scripts/university-front.test.ts` | One assertion changed: the university's host is named once in the header and once in the footer (it was "once in the layout"). | The footer now names the university beside the school, behind the school's switch. |
| `vitest.config.ts` | `"school/**"` added to `exclude`. | The school's tests run with node:test and Playwright; the museum's vitest must not collect them. |
| `workers/site/wrangler.production.toml` | `school.islam.museum=uat-school.islam.museum` added to the UAT `HOST_REWRITES`. | In UAT the museum's links lead to the school's UAT host, as the university's do. |
| `.github/workflows/validate.yml`, `build.yml` | `school/**`, `workers/school/**`, `.github/workflows/school-*.yml` added to `paths-ignore`. | A change to a school lesson starts no website work. |
| `CANARY.md` | Entries under v3.9.2. | The repository's rule: every change is recorded. |

No university file is changed. Its "Back to the museum" link was checked by reading its source
(`university/tools/lib/pages.mjs`, lines 64 and 78): it is in the main navigation, which is also the mobile
menu, and in the footer, in the page's language, with a label in all seven dictionaries. No gap was found.
It was not tested in a browser here.

## Decisions worth knowing

- **Two switches, not one.** `Landing.astro` is on seven pages. `BaseLayout.astro` is baked into every page
  (`tools/deploy/shell-paths.list`), so showing the header and footer links rewrites the whole site at the next
  publish (about 164,000 pages). The banner can go first; the links can wait for a planned full publish.
- **The switched links are written with no space or line break around them**, so a page built with the switch
  off should be the same as before, byte for byte. This was reasoned from the template, **not measured**: the
  museum cannot be built in this partial checkout.
- **The pull-request check will still label the change "rewrites every page"**, because it looks at which
  files changed (`BaseLayout.astro`), not at the output. If the output is identical, the publish uploads nothing.
- **The link carries no language** (`https://school.islam.museum/`). The school chooses its menu language from
  the visitor's own browser and never inherits the museum's.
- **The copy differs from the plan's proposal** in one phrase. The plan suggested "listen to a story"; no audio
  exists, so the banner says "weigh what you find".
- **The six translations are the AI's and unreviewed.** A native speaker should read them before the switch is
  turned on.
- **`neo4j-sync.yml` starts on any change to `i18n/*.yaml` on main.** Merging this will start one sync run. That
  is the workflow's existing rule, not something this change adds.

## What was and was not checked

Checked here:

- `scripts/school-front.test.ts` (11 tests) and `scripts/university-front.test.ts` (9) pass, with
  `shell-impact`, `site-deps` and `r2-registration` (40 tests in 5 files).
- The banner was rendered stand-alone from the real component, its CSS and the seven dictionaries, and looked at
  in a browser at 320, 390, 768, 1280 and 1440 pixels: at rest, under the pointer, under keyboard focus, with
  reduced motion, in forced colours, and mirrored in Arabic and Urdu. Pictures:
  `school/docs/evidence/2026-12-16/screens/banner-*.jpg`.

Not checked here (the checkout has no `data/` or `content/`, so the museum cannot be built or fully tested):

- `npm run validate`, the full `npm test` and `npm run build` for the museum. 48 of 86 test files fail in this
  checkout for missing data files; none of the failures names a changed file. **Run them in a full checkout or
  let the pull request's checks run them.**
- The banner inside a real museum landing page, and the header and footer links with the switch on.
- That museum pages are byte-identical with the switches off.

## Turning it on (founder)

1. Release the school and confirm `https://school.islam.museum/` answers with a reviewed edition
   (`school/docs/cloudflare-runbook.md`).
2. Have a native speaker read the `school:` block and `nav.school` in the six translated dictionaries.
3. In `site/src/components/Landing.astro` set `SCHOOL_IS_LIVE = true`. Seven pages change. Publish as usual.
   **Done in the repository on 16 December 2026** at the founder's instruction (see the update at the top); the
   publish is still the founder's.
4. When a full-site publish is planned anyway, set `SCHOOL_LINKS_ARE_LIVE = true` in
   `site/src/layouts/BaseLayout.astro`. Every page changes.

To take it back, set the switch to `false` and publish again.

# School: architecture decisions

Lane `school`. Product: `school.islam.museum`, a free open school of Islamic learning for Grades 1 to 12. First and only public course: **Grade 6 Islamic Studies** (`is-g06`).

This file records what was decided, on what evidence, and what is still the founder's to decide. It was written on 16 December 2026 from the repository at `origin/main` 7a69c587b57 and from the live sites on that day. Where it says "verified", the check is named. Where a check was not possible, it says "unverified".

The founder's instructions for this lane are kept in `school/docs/founder-brief.md` (the plan's decisions, summarised with section numbers) and take priority over older proposals.

## 1. What was verified before designing

| Fact | How it was checked |
|---|---|
| `school.islam.museum` and `uat-school.islam.museum` answer 404 with a GitHub Pages "Site not found" page, through a wildcard `*.islam.museum` record on Cloudflare. | `curl` and `dig`, 16 Dec 2026. An unknown name (`nonexistent-zz9`) resolves the same way. |
| No `school/`, `workers/school/` or `school-*.yml` exists on `main`. | `git ls-tree origin/main`. |
| The museum's `build.yml` (push) and `validate.yml` (pull request) ignore only games and DIVE paths. A school-only commit would start both today. | Read of both files; the same is observed for university-only commits (514c400a8eb, 8fe76b4564f, c21db7fc7fb each started "Build islam.museum"). |
| The repository ruleset has no required status checks, so a `paths-ignore` line cannot strand a pull request. | `gh api` rulesets, read-only. |
| The root `vitest.config.ts` excludes `university/**` and `workers/**/test/**` but not `school/**`. | Read. |
| `.gitignore` ignores `*.txt` and `*.pdf` everywhere. | Read. `robots.txt`, `llms.txt` and the key file are therefore generated at build time, never committed. |
| The IndexNow helper `scripts/indexnow.mjs` accepts four hosts and throws for any other. The job the plan links to (run 49425221280) ran it for `islam.museum`: 25 URLs, `200 OK`. | Read of the helper; `gh run view --log`. |
| University serves `sitemap.xml` as `application/octet-stream`, because its Worker has no `.xml` type. | `curl -I`; `workers/university/src/route.js`. Reported, not changed (outside this lane). |
| The museum layout has one university link: a header chip labelled "Open Islamic Education". There is no footer link. The chip is moved into the phone menu by `shell.js`. | `site/src/layouts/BaseLayout.astro:160`; `site/public/shell/shell.js`. |
| University has two "Back to the museum" links (header, footer) to `https://islam.museum/<lang>/` in all seven languages. | `university/tools/lib/pages.mjs:64,78`; `university/src/i18n/*.yaml`. No gap found, so no university change is made. |
| The Qur'an text of record is `data/passage/quran-<sura>-<aya>.yaml` (Tanzil Uthmani v1.1, byte-identical) with the Pickthall 1930 English translation, marked public domain. | Read of the records. |
| The eight Sahih al-Bukhari numbers in the syllabus (1, 3, 1117, 2320, 2731-2732, 3905, 6018) resolve to the expected reports. | Open hadith dataset the museum already registers as a source (`fawazahmed0/hadith-api`), 16 Dec 2026. `sunnah.com` refused automated reading, so its pages are unverified. |
| Sahih Muslim 8 (the report of Jibril's questions): the museum's own record mixes the wording of two versions. | `data/passage/muslim-0008.yaml`. Logged as an open edition check in `school/sources/hadith.yaml`. |

## 2. Decisions

**D1. A separate project in the same repository.** `school/` has its own `package.json`, lockfile, build, content, tests and release notes. `workers/school/` has its own host, packer, verifier, publisher, notifier and lockfile. Nothing in either imports from `university/`, `site/`, `gaming/` or the repository root, and no root install is needed. Patterns learned from the university lane are rewritten here as independently owned code.

**D2. A small static generator, no framework.** Node ESM, one runtime build dependency (`yaml`), `esbuild` to bundle and minify the browser scripts and styles, self-hosted open fonts. Every page is a real HTML file with the full lesson text, the answers and the sources in it.

**D3. Content is typed records, not pages.** A course is `course.yaml`, eight `units/*.yaml` and thirty-two `lessons/*.yaml`. A lesson is an ordered list of steps; a step is an ordered list of typed blocks. The block types are a closed list (`school/docs/schema.md`); an unknown type, an unknown field or a missing feedback text fails the check and the build. Authors cannot write HTML or scripts. The same records render the web lesson, the no-script reading, the print pack, the answer key, the review prompts and the search index.

**D4. Stable identifiers.** Every grade, subject, course, unit, lesson, step, activity, option, outcome, source, asset and review prompt has an id that never changes (`is-g06.u1.l1.case`). Titles and URL slugs may change; a renamed slug leaves a redirect record. Browser progress is keyed by id, so an edit never loses a learner's place.

**D5. One canonical English URL per page; menus are translated in the browser.** Lessons exist in English only and live under `/en/`, which names the teaching language. The interface is delivered in English in the HTML and replaced in the browser from dictionaries for `en, ar, ur, fr, es, tr, id`. There are no per-language copies of a page, no `hreflang` for pages that are not translated, and the optional `?ui=` parameter never appears in a canonical link or a sitemap. This is the main departure from the university site, which builds seven copies of each English lesson.

**D6. Choosing the menu language.** In order: a valid explicit choice (the switcher or `?ui=`), then a menu preference the visitor chose to remember, then the browser's first language only. The first language is parsed as a BCP 47 tag; case, script and region are ignored. An invalid, missing or unsupported first language gives English, even when a supported language comes second. Nothing is inferred from geography and nothing is sent to the server. The pure function is `school/src/client/locale.js`, tested in `school/test/locale.stest.mjs`.

**D7. Direction.** The English lesson is always `lang="en" dir="ltr"`. With Arabic or Urdu menus the page chrome is `dir="rtl"`. Arabic source text is `lang="ar" dir="rtl"` inside the English lesson. Layout uses logical CSS properties only. Maps, timelines and media controls are never mirrored.

**D8. Memory is optional and stays in the browser.** With no choice made, nothing is written to storage. "Remember on this browser" stores a compact record (place, finished ids, outcome states, due days, bookmarks, settings). "Use without saving" keeps the visit in memory. "Clear this browser" removes everything the site stored, caches included. Answers, free text, timestamps finer than a day and identifiers are never stored. Nothing is transmitted.

**D9. Offline is an explicit action.** A service worker is registered only when the learner chooses "Save for offline use". The pack is listed in a manifest with the size and SHA-256 of every file; each file is verified before it replaces a working copy. A text-only printable pack of the whole course is a single page.

**D10. Two build targets.** `preview` builds every record that passes the checks, with a visible draft band and `noindex`. `release` builds only records whose content hash is covered by named human approvals for every role the policy requires (`school/reviews/policy.yaml`, `school/reviews/approvals.yaml`). With no approvals the release build stops with a clear message and writes nothing. Agents never write approvals. Today every lesson is an AI-written draft and there are no approvals. **Changed on 16 December 2026 by D20:** a release no longer waits for these approvals; they are still asked for, and still the only thing that makes a page say "Reviewed".

**D11. Qur'an text is never typed.** `school/tools/snapshot-quran.mjs` copies the verses the course cites from the museum's frozen records at a named commit into `school/sources/quran.snapshot.json`, with the hash of each record. The build reads only the snapshot and fails if a cited verse is missing or a hash does not match. The Arabic is shown unchanged with the Tanzil notice and link; the English translation is credited to Pickthall (1930, public domain); the school's own plain-English explanation is a separate, labelled paragraph.

**D12. Hadith by reference and paraphrase.** A report is cited by collection and number with its narrator, summarised in the school's own words, and linked to the source register. No translation is quoted beyond a short cited phrase. Every reference carries its verification state.

**D13. Honorifics are not typed.** The repository rule stands. The school renderer adds ﷺ after the exact phrase "Prophet Muhammad" and nowhere else, with a spoken alternative for screen readers. Lesson text names him in full for that reason. Whether the school should render more than this is a founder decision.

**D14. Hosting resources (changed on 16 December 2026).** A Worker `islam-museum-school` with the custom domain `school.islam.museum`, and a UAT Worker `islam-museum-school-uat` at `uat-school.islam.museum`. As first decided, the school was also to have private R2 buckets (`islam-museum-school`, `islam-museum-school-uat`) and GitHub Environments (`school-production`, `school-uat`) of its own. The founder's first production run on 16 December 2026 stopped because that Environment had no variables, and the founder then instructed, in chat, that the school's deploys use the same secrets and variables as the open-learning programme's deploy and that none be created to do the same thing. So both deploys now read the GitHub Environments `production` and `uat`, their variables `R2_BUCKET` (`islam-museum-search`, `islam-museum-uat`) and `WRANGLER_ENV`, and the secrets `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`. The school's objects live under `school/` in the museum's bucket of each environment. What this gives up, stated plainly: the bucket keys can write anywhere in the museum's bucket, so the school is kept to `school/` by the publisher's own code and tests (`workers/school/publish.mjs` refuses any other key; `publish.test.mjs`), not by the credential; and the museum's clean-up tool had to be told to leave `school/` alone (`scripts/r2-cleanup.mjs`, checked by `scripts/r2-cleanup.test.ts`). The two Workers and their Custom Domains are created by the first release run of each environment; on 16 December 2026 neither exists.

**D15. Release = immutable folder + pointer.** A build produces `school-release`: the public tree, the Worker bundle and a manifest with the commit, workflow run, target, schema version, approvals digest and the SHA-256 and byte count of every file. Deploy never rebuilds: it selects a run by id, verifies the manifest against the commit, uploads only objects the bucket does not already hold (content-addressed, to keep R2 writes low), then switches a pointer. Rollback switches the pointer back.

**D16. IndexNow is school-local.** `workers/school/tools/indexnow.mjs` accepts exactly `school.islam.museum`, has its own key, submits only added, changed and removed URLs against the last notified manifest, and is tested against a mock endpoint. The shared helper is not edited.

**D17. School keeps its own release notes.** `school/CANARY.md`. A root `CANARY.md` entry in every school commit would start a museum build each time, which the founder's separation rule forbids. The one-time museum integration has its root `CANARY.md` entry. This needs the founder's word (section 4).

**D18. Museum links ship switched off.** `site/src/lib/school.ts` holds `SCHOOL_IS_LIVE = false`. While it is false the museum's pages are byte-identical to today's. Turning it on is a whole-site rewrite and is the founder's step after the school is live.

**D19. The university chip keeps its name.** The plan asks for "School" and "University" as sibling links. The existing chip reads "Open Islamic Education" because the university lane's rule is that the programme is never called a university. It is not renamed. "School" is added beside it.

**D20. A course is released on its AI review, with no human approver (the founder, 16 December 2026, in chat).** The founder's first release build stopped at the gate of D10 with 145 conditions unmet, and he gave two instructions the same day, recorded word for word in `school/reviews/policy.yaml`: "please remove the requirement to have an approver. i authorize all the courses to be released as part of the initial school launch.", and then that the school's reviewing and approving follows the university's: ChatGPT and Gemini review the course, their feedback is processed, and once every finding rated medium to critical is resolved or dealt with the course is signed off and released by the AI agent, with no human sign-off. So `release.approvals` is `not-required` and `route` is `ai-review`: `src/lib/release.mjs` opens the gate for a course when `reviews/<course id>/review-log.json` records a review of the whole course by each of the two, every medium, high and critical finding fixed or rejected with a reason, and the sign-off of the AI, and when every record of the course says `released` with `human_review: none`. The procedure is `docs/reviews/ai-review.md`. What this gives up, said plainly: no teacher, scholar, safeguarding lead, accessibility lead or privacy lead reviews a course before children can read it; the open questions on sources and the unrecorded podcast no longer hold a release back. What it keeps: every page of a released course says that it was written and reviewed by AI and that no teacher or scholar reviewed it; the build records `approved: false`; a picture with unsettled rights still stops a release; a record cannot call itself approved without the named approvals; and one line (`approvals: required`) restores D10. It settles item 2 of section 4.

## 3. What is deliberately not built

A general map editor, an Arabic composition engine, public collaboration, automated essay marking, accounts, any server-side code per visitor, any model call from a page, analytics of any kind.

## 4. Decisions that need the founder

1. Reviewers: a subject scholar, an Arabic specialist and reciter, an experienced teacher, a safeguarding lead, a health educator for the maturity card, an accessibility reviewer, a rights reviewer, a managing editor. Until 16 December 2026 only the preview could be built without them; since D20 a release no longer waits for them, and none of them has reviewed anything.
2. Whether the school follows the museum's ruling of 15 November 2026 (publication without a human read) or the plan's stricter rule (human approval first). The code implemented the stricter rule. **Settled by the founder on 16 December 2026 (D20):** neither exactly; a course is released on its AI review by ChatGPT and Gemini, as in the university.
3. School release notes in `school/CANARY.md` (D17).
4. Licences: course text CC BY-SA 4.0, code MIT, original art CC BY-SA 4.0, to match the museum. Confirm or change.
5. Hosting retention: Cloudflare processes each request and keeps its own security and operational records. A static site cannot by itself meet "no visitor information retained by anyone". The gap is described in `school/docs/cloudflare-runbook.md`.
6. The wildcard DNS record that sends unknown subdomains to GitHub Pages (takeover caveat already noted in `university/hosting/README.md`).
7. Human recitation, English narration and the podcast recording: none exists yet. Scripts and players are ready; the media gate stays closed.
8. Native-reader review of the six translated menus, Urdu first.

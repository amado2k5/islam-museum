# Decisions

Each decision states what was chosen, why, and what would make us change it. Items marked **for the founder** are choices an agent made so that work could continue; they stand until the founder confirms or changes them.

## 1. A workspace of its own inside the museum's repository

**Chosen.** Everything lives under `university/`, with its own `package.json`, lockfile, tests, checkers, build and CI workflow. It reads three read-only inputs from the museum (`data/work/quran-source/`, `data/passage/`) and imports none of the museum's code. The museum's root test run excludes `university/**`.

**Why.** The commission asks for a programme that is built, tested and released independently, yet the hard rules of the museum (Qur'an text only by reference, verified wording of passages) are enforced by files that live in the museum's repository. One repository keeps those files one checkout away; a separate workspace keeps a failure on either side from blocking the other.

**Would change if** the founder wants a separate repository. Nothing here assumes the shared one beyond the two data folders, which could be vendored as a release artefact.

## 2. A small static generator, not a framework

**Chosen.** `tools/build.mjs` (Node, ESM) turns YAML and Markdown into static HTML. Scripts are TypeScript bundled by esbuild into one entry and lazy chunks. No framework, no runtime dependency in the browser. Fonts are self-hosted (Inter, Source Serif 4, Noto Naskh Arabic, Amiri Quran, all under the SIL Open Font Licence).

**Why.** The site is several thousand long reading pages with a few interactive islands. A generator of a few hundred lines builds the whole site in seconds, produces pages that read without scripts, and leaves nothing to upgrade. The museum's own site stack (Astro, Svelte) is not shared, so the two can change independently.

**Would change if** authoring needs outgrow Markdown with fenced blocks, or build time passes a few minutes.

## 3. The name, and what the programme does not claim

**Chosen.** The public name is "Open Islamic Education" in every language. No page calls the programme a university, college or academy. Every page footer, the home page and the About page state that it grants no degree, academic credit, ijaza or licence. Records of completion are called records, never certificates or diplomas, and exist only in the learner's browser.

**Why.** The commission's naming gate. "University" in most jurisdictions is a protected title, and a degree claim would mislead learners.

**The address.** `university.islam.museum` was the founder's choice of host name. The holding page and the site use the open-learning name under that address. **For the founder:** whether the host name itself should change before release.

## 4. Two build targets; nothing unreviewed in a release

**Chosen.** `preview` builds everything on disk that passes the automatic checks, puts a draft band on every page and tells search engines to stay away. `release` builds only units whose `review.status` is `approved`, and exits with an error while there are none. Every specification and lesson carries `review: { status: draft, authored_by: … }`.

**Why.** The commission requires qualified human review of religious content before publication. An agent cannot perform that review. The build makes the rule mechanical instead of relying on memory.

**For the founder.** Who the reviewers are, what a sign-off record looks like, and whether a partial release (for example the Arabic and study-skills courses first) is wanted.

**Amended 10 December 2026.** Courses released after the AI review enter the release build too (decision 11).

## 5. Content policy

1. **Sunni mainstream at the centre, every tradition described accurately.** Where the four Sunni schools or the theological schools differ, each position is reported with its attribution and none is ranked. Other Muslim traditions are described in terms their own adherents would recognise.
2. **Description, not ruling.** Lessons and labs teach how to find, read and attribute. They do not issue fatwas, grade hadith on their own authority, or assess anyone's faith. Each course specification has a `scope_notes` field saying what it does not do.
3. **Sources.** Every lesson lists at least two real sources and cites them inline. No source is invented; an author who cannot verify a detail leaves it out or marks the uncertainty in the lesson's draft notes.
4. **Qur'an.** Never typed. Lessons reference verses; the build inserts the frozen Tanzil text (Uthmani for display) and Pickthall's 1930 translation, which is in the public domain. The checker rejects any five consecutive Arabic words that match the Qur'an.
5. **Hadith and other passages.** Arabic wording comes from a museum passage record by id (`museum: "passage/…"`), or the passage is given in English as a marked paraphrase or the course's own translation.
6. **Honorifics.** Not typed in any script, following the museum's rule. The museum's renderer adds them on its own pages; this site does not yet do so. **For the founder:** whether the programme should render them and by what rule.
7. **No content from, or sympathetic to, listed terrorist organisations.** The museum's hard block applies unchanged.
8. **Languages.** Interface in seven languages. Course texts in English first, with Arabic titles, terms and passages. Translation of lessons is a later phase and should start from reviewed English text, not from drafts.

## 6. Licences

**Chosen, for the founder to confirm.** Course texts: CC BY-SA 4.0, matching the museum's articles. Code: MIT. Qur'an text: Tanzil Project, used unchanged under its terms, with the notice reproduced on the About page. Translation: Pickthall 1930, public domain. Fonts: SIL OFL.

`docs/research/rights-register-notes.md` lists what was checked about other texts. Anything not cleared there is cited and paraphrased, never reproduced.

## 7. The learner's record

**Chosen.** One JSON document in the browser's IndexedDB (localStorage as a fallback). Nothing is sent anywhere; there is no account, no analytics and no cookie. Export and import are plain files. Mastery states are derived from the record: not started, learning, practised (lesson marked complete), demonstrated and retained (the lesson's review cards have reached the third and fifth boxes of a Leitner schedule with gaps of 1, 3, 7, 14, 30 and 90 days), and needs review (a card has lapsed or is long overdue).

**Why.** The commission asks for local-first progress, and a site with no accounts has nothing to leak. Deriving states instead of storing them means a rule can be corrected without migrating anyone's data.

**Cost.** A learner who clears the browser loses the record unless they exported it. The dashboard says so.

## 8. Hosting

**Chosen.** One Cloudflare Worker with static assets, `islam-museum-university`, on the custom domain `university.islam.museum`. It serves a holding page today (`hosting/README.md`). The built site is a folder of files and can be uploaded to the same Worker.

**Release.** No agent deploys. The CI workflow builds the preview and keeps it as an artefact for seven days. Release workflows that the founder runs now exist (`.github/workflows/university-deploy-uat.yml` and `university-deploy.yml`, with a `check`, `release` or `rollback` action).

*Until they were added, this entry said that no deploy workflow existed.*

**Known limit.** Lesson pages are generated once, under `/en/`, to keep the site near 5,000 lesson files instead of 35,000. Cloudflare's limit for static assets is 20,000 files on the free plan and 100,000 on the paid plan.

## 9. How content is written

**Chosen.** Authors, human or AI, write to two contracts (`docs/authoring/course-spec.md`, `docs/authoring/lesson.md`) and two checkers enforce them. A file counts as written only if its checker passes. Courses are written in dependency order. Parallel authors each own a disjoint set of files.

**What the checkers cannot see.** Whether a statement is true. They enforce structure, length, the presence of sources, exercises and review cards, and the hard rules above. Correctness is the reviewers' work, which is why nothing is released on a checker's word.

## 10. Translating lessons

**Chosen, at the founder's instruction of 10 December 2026.** Lessons and course texts are translated by Microsoft Word's Translate Document (Microsoft Translator), on the Mac unattended or on Windows by computer use, into the six languages besides English, always from the English. One tool builds the Word files and imports the result with checks: `tools/translate-word.mjs` (method, checks and measurements in `docs/translation.md`). The translations are machine drafts, marked `read_by_human: false` in the file and with a notice on the page. They begin the translation that item 8 of decision 5 left for later, from draft English by the founder's choice; each file records the hash of the English it came from, so it can be redone once the English is reviewed.

**Two tools made one.** Two tools were written in parallel the same day, one on each machine, and were made one that day; every existing translation was moved to one frontmatter block. Arabic made before the checks existed and failing them stays published (golden-set rule) and is listed in `tools/translation-baseline.tsv`, a list that only shrinks.

**For the founder.** The Qur'an check matches the testimony formula «أنه لا إله إلا الله» (also five words of 47:19) when Word renders a hadith wording; the import keeps such a stretch in English. Whether that formula should be an exception of the check is open.

## 11. Courses released after an AI review, without human review

**Chosen, at the founder's instruction of 10 December 2026 (in chat).** A completed course is reviewed in full by
ChatGPT against one PDF of its English text; Claude checks every finding against the sources, fixes or rejects it with
a reason, and signs the course off; the course is then released without human review
([authoring/ai-review.md](authoring/ai-review.md)). Every course signed off this way is released, public and open to
everyone: the `--target release` build carries it, recorded apart from the signed approval registry as
`ai_release` in `release-manifest.json`. This amends decision 4 for these courses; the signed registry and its trust
root are unchanged for anything a human reviewer may approve later.

**What it says.** Every record, log and page says that the English text was reviewed by an AI model (ChatGPT), revised
by Claude (AI) and released without human review, that no scholar has reviewed it, and that the programme is not
accredited and grants no degree, credit or licence. No reviewer name appears, because none reviewed it.

**Amended 11 December 2026, at the founder's written instruction in chat.** For the Year 2 and later review run,
Devin (SWE-2.1 Medium) may perform the check, fix and sign-off role. Every course record, log and page must name
the AI that actually revised and signed it off. Claude-attributed records remain unchanged because Claude did that
work; no other part of this decision changes.

**Scope.** The English text only. Translations follow in a later stage and stay machine drafts.

**Open for the founder.** `.github/workflows/university-deploy-env.yml` still asks for the `OIE_TRUST_SHA256`
variable before it publishes any release. An agent was not permitted to edit that deploy workflow. Either set the
variable (the pack checker accepts an AI-only release whatever the pin), or change the workflow so that a release
whose manifest names no trust root skips the pin.

## 12. The remaining courses released without the AI review

**Chosen, at the founder's instruction of 13 December 2026 (in chat: "mark all courses released and public").** Three
courses were complete but had not finished the review of decision 11: HIS202, QUR202 and THE201.
They are released and public without it. Their records say `ai_review: none` and `released_by: founder`, name no
reviewer, reviser or log, and their pages say that no AI model, scholar or other person has reviewed them. This
amends decision 11 for these courses only. A later completed AI review replaces the record with the reviewed form
([authoring/ai-review.md](authoring/ai-review.md)).

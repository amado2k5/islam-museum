# Open work register, 19 December 2026

What a read of the repository, the open issues and a test of the three live sites found, ranked. It is one day's
snapshot: check an item again before working on it. Production ran `f5842a5dc3e` (v4.0.0) when it was tested.

## How it was tested

- A headless browser sweep, desktop and phone widths, with accessibility rules: 36 pages of islam.museum, 25 of the
  University, 23 of the School, and about 250 to 290 internal links on each.
- Every menu destination of islam.museum (170) in Arabic, English, Urdu and Turkish: loading, script errors,
  sideways scrolling, raw template text.
- Search in eight languages, one School lesson page, University course lists in four languages, the phone menu and a
  few pages without JavaScript.
- Not tested: screen readers, real devices, signed-in or saved-progress flows, every lesson, every record page.

## Fixed

| What | Where |
|---|---|
| Games build failed on `main` | PR 11914, merged |
| Stray braces around reference numbers on person and passage pages and in descriptions | PR 11917 |
| School CI never finished | separate session, not yet merged |

## Open, by priority

| P | Item | Note | Who |
|---|---|---|---|
| 1 | Homepage Lighthouse 84 to 89 against a budget of 90 (`docs/engineering/05-testing.md`) | fails every pull request | agent, with an approved proposal |
| 2 | University translations made from an older English lesson: Urdu 643 of 644 (the sampled ones differ in the text); Arabic 246 of 2,066 (11 of 12 sampled differ only in the file's metadata) | re-translate by the Word route; a reader notice needs a text-only fingerprint first | translation |
| 2 | QUR201 lesson 5.4 says Ibn al-Jazari gives three positions; the print-check note says two; "fifteen years" in its course file | check the *Nashr* before changing | agent |
| 2 | Nature pages with no `{cite:}` in the summary show no sources (`site/src/pages/[lang]/nature/[slug].astro`) | list the record's `sources` | agent |
| 2 | `/en/learn/` and `/en/future/` have no breadcrumb (issue 6515) | page files only | agent |
| 2 | Footer repeats "Change log" and "Screening Room" (issue 6519) | rewrites all pages: weekly batch | agent, founder's timing |
| 2 | Explore menu is one very long column (issue 6510) | rewrites all pages | agent, founder's timing |
| 2 | No menu path to the Grand Tour or courses; Learn's three names (issues 6514, 6516) | where they go is a choice | founder |
| 2 | `/api/v1/` returns 404; `index.json` works (issue 6501) | changes a data route: submission-impacting | founder |
| 3 | `/en/collection/gallery/` has three top headings | | agent |
| 3 | University pages: some tables scroll but cannot be reached by keyboard on a phone; course links under the minimum touch size | | agent |
| 3 | No `security.txt` on any site; Dependabot alerts off | contact address and settings are the founder's | founder |
| 3 | 17 Hadith collections show no reports on their book pages (issue 6504) | data links | agent |
| 3 | 7,993 person records have no Wikidata id (issue 4315); 22,610 records no Urdu label (issue 7251) | bulk content work | lanes |

## Search ranking (standing goal: top five for Islam, Muhammad, new to Islam and similar)

Checked in Google (United States, English; one Arabic query) on 19 December. islam.museum was not in the first
results for any of them. This is one sample, not a tracked rank.

| Query | Who ranks first |
|---|---|
| islam | Wikipedia, Britannica, History.com |
| muslim | Wikipedia, mmwconline.org, Britannica |
| what is islam | Wikipedia, Britannica, muslimunitycenter.org, eastwest.org |
| ما هو الإسلام | ar.wikipedia, binbaz.org.sa, islamweb.net |
| prophet muhammad | Wikipedia, Britannica, the Met |
| new to islam | abdurrahman.org, Reddit, whyislam.org, aboutislam.net |
| how to become a muslim | pluralism.org, Reddit, islamicfoundation.ie, BBC, Dar al-Ifta |
| help me understand islam | mymasjid.ca, Yaqeen Institute, Britannica |

What this suggests (judgement, not proof):

- Head words ("islam", "muslim") belong to sites with decades of links. A top five is unlikely soon.
- The intent queries look winnable: several of the pages that rank are short and plain. Correction (19 December,
  same day): the museum already has these pages, at `/en/questions/what-is-islam/`,
  `/en/questions/how-does-a-person-become-muslim/` and `/en/questions/who-was-muhammad/`, with fitting titles and
  question structured data; `/en/for/new/` is "New to Islam". No new guide pages are needed. A `site:` search showed
  Google holds some question pages but did not show these three. `/en/for/curious/` and
  `/en/questions/what-is-islam/` share one title and description, so they may compete.
- Yaqeen's page carries article, question-and-answer and breadcrumb structured data; ours carries collection page
  data only.

| P | Step | Note |
|---|---|---|
| 1 | Verify the domain in Google Search Console and read the real queries and positions | founder; everything below should be judged by it |
| 1 | Redirect `www.islam.museum` to `islam.museum` (it answers 200 today, and Google has indexed `www` addresses) | Cloudflare setting, founder |
| 1 | Link "How does a person become a Muslim?" from the homepage or `/en/for/curious/` (the homepage links only What is Islam and Who is the Prophet) | where it sits is the founder's choice |
| 1 | Give `/en/for/curious/` its own title and description | founder |
| 2 | Add breadcrumb structured data to the question pages that lack it; a fuller title for the Prophet's page ("Prophet Muhammad") | page-level |
| 2 | Decide whether `x-default` should stay Arabic or be English | founder |
| 3 | Links from other sites (the outreach already planned) | founder |

## Needs the founder

Deploy what is merged; rule on the pending proposals in `docs/delegation/`; recruit reviewers; check that the
wildcard DNS record pointing at GitHub Pages is covered by a verified domain; the Museums + Heritage final entry is
due 29 January 2027.

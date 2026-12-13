# Proposal: harvesting AboutIslam, New Muslim Academy, NewMuslims.com and SeekersGuidance Answers

Status: **approved as written by the founder in chat, 13 December 2026** ("Approve as written"). Written the same day from a survey of the four sites.

Change after approval: Devin claimed NewMuslims.com lessons (lane `khutab-durus`, 13 December 2026) on the harvest board, so packet A leaves out `source/newmuslims-com` and `listing/newmuslims-com` and cites nothing from that site. `exhibit/path-hijra-converts` is also left out: an unlanded packet already holds it. The approval of D4 does not by itself approve `converts-proposal.md`.

Risk rating: **non-impacting**. Content only, inside existing classes.

## 1. What was found

| Site | Size (from sitemaps or listings) | Terms | Value to the museum |
|---|---|---|---|
| [aboutislam.net](https://aboutislam.net) | 23,045 article URLs, 9,213 counselling and Q&A, 4,244 live-session entries | robots allows all; "All Rights Reserved"; no terms page found | Fatwa index; faith and spirituality topics. News (8,443) and videos (5,988) mostly not museum material |
| [newmuslimacademy.org](https://www.newmuslimacademy.org) | 167 post URLs, 106 lesson URLs (many behind a login), about 111 e-books | no terms page found | Small: a checklist of newcomers' questions, and a directory entry |
| [newmuslims.com](https://www.newmuslims.com) | 279 lessons; 26 read in full, 253 only listed | "All rights reserved"; downloads disallowed by robots; no terms page found | A topic checklist. The gap it shows: the life of a new Muslim |
| [seekersguidance.org/answers](https://seekersguidance.org/answers/) | 17,087 English answer URLs | **Terms of 9 June 2026 forbid copying and derivative works without written permission** (checked twice) | Fatwa Explorer, especially Hanafi and Shafi'i answers |

Already in the museum: five `source/aboutislam-*` records, `work/seekersguidance`, `person/faraz-rabbani`, `person/shazia-ahmad`. The museum already covers most doctrine, worship and history topics.

Not verified: any site's Sunni leaning beyond small samples; most articles, answers and lessons; video, audio and e-books.

## 2. Method

1. Work by topic, not by article. Match each topic to records that exist and enrich those first.
2. Take facts, questions and attributed positions. Write them in the museum's words with citations. No article-by-article paraphrase.
3. Confirm doctrine and history from stronger sources (Qur'an passage records, hadith collections, classical and reference works). Cite these sites mainly for what they themselves say.
4. A fatwa index record states who answered, the subject, the date and the link. It holds no answer text and nothing about the asker.
5. Before mining a site or a scholar, check the Sunni leaning, and record the check.
6. One writer per record. Land through the packet pipeline, with harvest-register entries.

## 3. Decisions for the founder

| # | Question | Recommendation |
|---|---|---|
| D1 | SeekersGuidance forbids derivative works. What now? | Write and ask permission (I can draft the letter; you send it). Until then, record only the site, its named scholars from independent sources, and no answers |
| D2 | Leave out the items in section 4? | Yes |
| D3 | Practical advice for new Muslims: omit, or record as attributed description? | Attributed ("guides for new Muslims advise ..."), inside question records |
| D4 | `docs/delegation/converts-proposal.md` covers the same ground and still awaits approval. | Decide it with this one; do not build the two apart |
| D5 | Approve the pilot in section 5? | Yes |

## 4. Proposed exclusions (held for approval or override)

- Counselling, parenting and youth Q&A about a person's own circumstances; conversion stories and testimonials of private people; forum posts.
- AboutIslam news read article by article; photo galleries; videos and other media.
- Anything behind a login.
- newmuslims.com lesson 325 (it names blocked organisations; the hard block applies to that material whatever is decided here) and lessons 128-129 (unreliable on other groups).
- Comparative or polemical pieces; rulings stated as settled where the schools differ.

## 5. Pilot (three packets, each at most 25 records)

| Packet | Records | Lane |
|---|---|---|
| A. Becoming Muslim | The 25 listed below | new batch under `web-sources`, approved by this proposal |
| B. AboutIslam fatwa index | `listing/aboutislam`, `source/aboutislam`, and 20 index records from "Ask the Scholar", each opened and checked for an existing museum copy from its original issuer | `fatwa` |
| C. New Muslim Academy | `listing/new-muslim-academy` and its source record | `web-sources` |

Packet A: enrich `concept/shahada`, `concept/maana-al-shahadatayn`, `concept/al-nutq-bil-shahadatayn`, `question/what-is-shahada`, `question/what-is-islam`, `concept/islam-din`, `question/what-are-five-pillars`, `concept/five-pillars`, `concept/shirk`, `concept/tasmiya-naming`, `concept/khitan-circumcision`, `practice/khitan`, `practice/ghusl-al-janaba`, `practice/birr-al-walidayn`, `practice/greeting-salam`, `exhibit/path-creed-iman`, `exhibit/path-islam-in-30-minutes`, `exhibit/path-hijra-converts`; new `question/how-does-a-person-become-muslim`, `question/must-the-shahada-be-said-before-witnesses`, `question/must-a-new-muslim-change-their-name`, `question/is-circumcision-required-of-a-new-muslim`, `question/how-do-new-muslims-tell-their-families`, `source/newmuslims-com`, `listing/newmuslims-com`.

Files: `data/{concept,question,practice,exhibit,listing,source,work}/`, the matching `content/<lang>/`, `docs/library/harvest-register.yaml`, `docs/agents/lanes.md` (one row), and what the lander regenerates.

## 6. After the pilot

Each wave needs a yes, informed by what the pilot yields.

1. AboutIslam "Ask the Scholar" index (3,560 URLs).
2. AboutIslam faith and spirituality sections, by topic (about 4,400 article URLs in shariah, reading-islam and spirituality).
3. The rest of the newmuslims.com lessons, by topic.
4. SeekersGuidance, according to D1.

Time and cost are not estimated yet.

## Later founder instructions (13 December 2026, in chat)

- "Yes, next 100", then "continue waves non stop": waves run one after another without a new approval each. This replaces "each wave needs a yes" in section 6.
- Each wave is committed, pushed, raised as a pull request and merged to `main`.
- One-answer fatwa cards are allowed for contested and sensitive subjects (the "single answer card" hold is relaxed), with `sensitivity` set. The hard block and the exclusion of private people's cases stand. SeekersGuidance answers still wait for written permission.
- SeekersGuidance (after being told their terms forbid derivative works and that rewording alone does not satisfy them): "do not use their wording, rephrase, resummarize, rewrite", then "ask chatgpt to evaluate what you will rephrase/rewrite/resummarize". A 20-question trial is landed as facts, links and short attributed positions in the museum's own words; ChatGPT reviewed it in two rounds (13 of 20 passed round two; its replacements for the other 7 were applied after a source check). No written permission from SeekersGuidance is on record.


# Rights and licences: what the school ships, and on what basis

**Written 16 December 2026 by the AI that maintains the course (Claude Fable 5.2), after an audit of
everything a release of the Grade 6 course publishes. It is an engineer's record, not legal advice.
No lawyer has read it. Nobody can promise that no claim will ever be made; this file separates what
was checked from what is assumed, so that a person who does have the standing to decide can see both.**

The public version of this record is the Sources page of the school (`sources/register.yaml`,
`sources/hadith.yaml`, `assets/register.yaml`). When this file and that page disagree, fix both.

## 1. What a release contains

| What | Whose | Terms the school relies on | Where the terms are shown |
| --- | --- | --- | --- |
| Arabic text of 177 Qur'an verses | Tanzil Project, Uthmani text v1.1 | CC BY 3.0 with Tanzil's own terms: verbatim only, source named, link to tanzil.net, notice kept | Under every verse; in the print pack's header; the full notice on the Sources page |
| English meaning of those verses | Marmaduke Pickthall, *The Meaning of the Glorious Koran*, London: A. A. Knopf, 1930 | Public domain in the United States (published 1930) and in countries with a term of life plus 80 years or less (Pickthall died in 1936) | Under every verse; Sources page, with the link to the scan |
| Hadith | Sahih al-Bukhari, Sahih Muslim (classical Arabic collections) | No text of a report and no translation is reproduced: each report is cited by number and narrator and described in the school's own words | Under every report; Sources page |
| Lessons, questions, answers, podcast script | Islam Museum (written with an AI system) | CC BY-SA 4.0, "to the extent that Islam Museum holds rights" | Footer of every page; Sources page |
| 399 drawings (`assets/art/*.svg`: 11 in Arabic 6, 16 in Hadith 6, 16 in Islamic History 6, 15 in Islamic Studies 6, 12 in Qur'an 6, 14 in Arabic 7, 16 in Hadith 7, 16 in Islamic History 7, 13 in Islamic Studies 7, 14 in Qur'an 7, 10 in Arabic 8, 13 in Hadith 8, 10 in Islamic History 8, 15 in Islamic Studies 8, 8 in Qur'an 8, 8 in Arabic 9, 13 in Hadith 9, 15 in Islamic History 9, 12 in Islamic Studies 9, 8 in Qur'an 9, 10 in Hadith 10, 10 in Islamic History 10, 10 in Islamic Studies 10, 9 in Qur'an 10, 8 in Arabic 11, 8 in Hadith 11, 8 in Islamic History 11, 8 in Islamic Studies 11, 8 in Qur'an 11, 8 in Arabic 12, 12 in Hadith 12, 16 in Islamic History 12, 16 in Islamic Studies 12, 13 in Qur'an 12) | Islam Museum (drawn by an AI system to the school's brief, as SVG code) | The same | Sources page, per picture |






| Line icons and the emblem | Written by hand in `src/lib/render/shell.mjs` | MIT, with the software | Sources page ("The school's software") |
| Scripts and stylesheet | Islam Museum | MIT (`LICENSE` at the repository root) | Sources page |
| Fonts: Atkinson Hyperlegible Next, Noto Naskh Arabic, Noto Nastaliq Urdu, Amiri Quran | Their project authors | SIL Open Font Licence 1.1 | Each family's licence text is published at `/assets/fonts/licences/<family>.txt`; Sources page |
| Build-only tools (`yaml`, `esbuild`; `@playwright/test` for tests) | Their authors | ISC, MIT, Apache-2.0. Not shipped to a browser | Sources page (the two build tools) |

Nothing else is published: no photograph, no map tile, no audio (the podcast is a script; no
recording exists), no third-party script, analytics or embed.

## 2. What was checked on 16 December 2026, and how

- **Tanzil.** All 90 verses in `sources/quran.snapshot.json` are identical, character by character,
  to the museum's copy of Tanzil's file (`data/work/quran-source/tanzil-uthmani-v1.1.txt`). The
  snapshot records the commit it was copied from, and `tools/snapshot-quran.mjs --verify` passed. The
  credit and the link appear under every verse and in the print pack; the notice is on the Sources
  page. JSON-LD on a page that shows Qur'an text no longer declares the whole page CC BY-SA; the
  footer says that the Qur'an text and its English meaning keep their own terms.
- **Pickthall.** The 90 English verses were compared with a scan of the 1930 London printing
  (archive.org item `MN40248ucmf_9`; printed page = scan leaf minus 12). 66 matched the scan's text
  layer exactly; the rest were read against the page. Nine differ in words in the digital file and
  are shown as printed (`sources/translation-corrections.yaml`); the page images were read for all
  nine. The scan and its text are not in the repository.
- **Hadith.** Every report a lesson cites was read in an open dataset (`fawazahmed0/hadith-api`,
  released under the Unlicense) for number, narrator and content. The descriptions in
  `sources/hadith.yaml` are the school's own sentences. They were not compared by machine with
  published English translations.
- **Fonts.** The licence file of each of the four families was read: OFL 1.1, no Reserved Font Name.
  The build now publishes each licence text and stops if one is missing. Source Serif 4 was removed
  from the school on this date because its upstream licence reserves the name "Source"; headings now
  use a serif font already on the reader's device, so no heading font is shipped.
- **Outside requests.** Tests fail if a page, the stylesheet or a drawing fetches anything from
  another website (`test/build.stest.mjs`, `test/sources.stest.mjs`).
- **Commentaries and reference sites** read while revising the course (Ibn Kathir abridged and
  Ma'arif al-Qur'an in English on quran.com, the Quranic Arabic Corpus) are named on the Sources
  page. Nothing is quoted from them.

## 3. What is assumed, not verified

1. **Pickthall outside the United States and life-plus-80 countries.** The term has run in every
   country whose term is life plus 80 years or less. No country-by-country check was made, and
   nobody checked whether a later revised edition differs in ways that matter (the school follows
   the 1930 printing, not a revision).
2. **Tanzil and short passages.** Tanzil's terms ask for verbatim copies with the notice. The school
   shows whole verses, never part of one, with the credit and the link, and prints the notice once
   on the Sources page. Tanzil has not been asked whether a few verses at a time, each with a
   credit line and not the full notice, is what its terms intend.
3. **Who owns AI output.** In some countries the law gives no copyright in text or pictures made by
   an AI system alone. The CC BY-SA 4.0 statement therefore says "to the extent that Islam Museum
   holds rights". The terms of the AI service used to write them were not reviewed for this audit.
4. **The drawings resemble nothing in particular.** They were generated as SVG code from a written
   brief, contain no trademark, map tile, photograph or traced image, and no person. No
   reverse-image search was run.
5. **The descriptions of hadith** are short factual summaries in the school's words. That they are
   not close paraphrases of one modern translation was judged by reading, not measured.
6. **Trade marks and names.** "Islam Museum" and "School" were not searched in any trade mark
   register.
7. **Children's privacy law** (for example COPPA, the UK Children's Code, GDPR) is a separate
   question from copyright. The school collects nothing and keeps progress only in the browser, and
   the Privacy page says what the hosting company's retention is not yet confirmed in writing.

## 4. Open items for the founder (outside the school's lane, so reported and not edited)

- `LICENSE-CONTENT.md` at the repository root lists no `school/` path. The school states its own
  terms on its pages and in this file; a row for `school/` would make the root file complete.
- The museum's record `data/passage/muslim-0008.yaml` carries the shorter wording of Abu Hurayrah
  beside a summary of Umar's version of the report. The school does not show that text.
- The nine slips in the digital Pickthall file are in the museum's own passage records too
  (the school corrects only what it shows). The passage records are frozen by a commit guard.

## 5. Rules that keep this true

- A picture whose rights are pending stops a release on either route (`src/lib/release.mjs`).
- A font family without its licence file stops the build (`src/build.mjs`).
- A snapshot that does not record its commit, or a correction that does not fit its verse or names
  no page of the printed book, stops the build (`src/lib/schema.mjs`, `src/lib/load.mjs`).
- A new source, picture, font or recording is added to the registers in the same change, with its
  rights line, before it is used.

## Islamic Studies 7 (`is-g07`), 16 December 2026

Same rules as above. New sources: al-Bukhari 13, 39, 893, 1117, 1312, 1933, 1943, 1946, 1947, 1968, 2410, 2449,
4505, 4507, 5534, 6011, 6114, 6126, 6309; Muslim 686, 687, 2626; Sunan Abi Dawud 4398 (graded sound by al-Albani
and others, weak by Zubayr Ali Zai); al-Nawawi's opening of the chapter on repentance in Riyad al-Salihin. All are
cited by number or name and described in the school's words; no translation is reproduced. The new verses of the
Pickthall English were compared with the 1930 scan; one printed spelling (5:8) is recorded as a correction.
13 drawings were written as SVG code by an AI system. No recording exists. This is not legal advice.

## Islamic Studies 9 (`is-g09`), 16 December 2026

Same rules as above. New sources: al-Bukhari 52, 71, 100, 946, 1947, 2410, 2442, 6056, 6064, 6245, 7352; Muslim 2589
(already registered), described in the school's words with no translation reproduced; the museum's records on the sources
of law, the legal schools and traditions (CC0 data and the museum's CC BY-SA prose, restated); and the St Andrews
Encyclopaedia of Theology's article on Zaydi Shi'ism (in copyright; one point restated, nothing copied). The new verses
of the Pickthall English were compared with the 1930 scan and the differences recorded as corrections. 12 drawings were
written as SVG code by an AI system. No recording exists. This is not legal advice.

## Hadith 7 (`hd-g07`), 16 December 2026

Same rules as above. Reports: al-Bukhari 1, 67, 87, 89, 103, 113, 2463, 6014 to 6017, 6019, 6020; Muslim 2625.
Facts about the collections come from the museum's records, which cite reference works; the school read none of
those works. No translation is reproduced. 16 drawings were written as SVG code by an AI system. No recording
exists. This is not legal advice.

## Hadith 9 (`hd-g09`), 16 December 2026

Same rules as above. Reports: al-Bukhari 1, 10, 54, 107, 946, 2410 (refreshers), 3461, 6018; Muslim 8, 35; Abu Dawud 4398;
each described in the school's words with no translation reproduced. Gradings of 4398 are quoted as labels seen on
sunnah.com and the hadith-api dataset, not from the scholars' books. Terms and definitions come from the museum's records
(CC0 data and the museum's CC BY-SA prose, restated), which cite works the school did not open. 13 drawings were written
as SVG code by an AI system. No recording exists. This is not legal advice.

## Islamic History 7 (`ih-g07`), 16 December 2026

Text and drawings are the school's own (CC BY-SA 4.0). The facts come from the museum's records (CC0 data, CC BY-SA
4.0 prose) listed in `sources/register.yaml`, and, for the Baghdad gate directions, from Guy Le Strange, *Baghdad
during the Abbasid Caliphate* (1900, out of copyright; read in a scan, described in the school's words). The verses
are the museum's frozen Tanzil records; no recording is used and no picture of a person was made.

## Islamic Studies 10 (`is-g10`), 16 December 2026

- **Text and drawings:** written and drawn (SVG as code) by an AI, Claude Sonnet 5.5, for this course; CC BY-SA 4.0.
  No third-party picture, photograph or recording. No ChatGPT or Gemini picture was used.
- **Qur'an:** whole verses from the museum's frozen Tanzil records; Pickthall 1930, compared with the scan
  (archive.org `MN40248ucmf_9`); differences are in `sources/translation-corrections.yaml`.
- **Reports:** cited by collection and number in the school's words; checked in the open hadith dataset.
- **Classical Arabic works** (al-Mustasfa, al-Munqidh, Fasl al-Maqal, Kitab al-Tawhid, Dar' Ta'arud al-'Aql
  wa-al-Naql, al-Muwafaqat, Tafsir Ibn Kathir): public domain works, read as OpenITI digital texts of named
  editions and restated; no editor's note, translation or verbatim passage is reproduced.
- **Museum records:** facts on theology, pasture reserves and endowments, CC0.

## Arabic 9 (`ar-g09`), 16 December 2026

Grammar restated from G. W. Thatcher, Arabic Grammar of the Written Language (1911), marked by the Internet Archive as not
in copyright. Words and sentences written by an AI; news items and letters are invented. Verse words from the frozen
Tanzil records with Pickthall 1930. 8 diagrams written as SVG code by an AI system; none shows a person. No recording
exists. This is not legal advice.

## Qur'an 9 (`qr-g09`), 16 December 2026

Verses of surah Yusuf from the frozen Tanzil records, shown unchanged, with Pickthall's English of 1930 (seven places in
the sura Joseph corrected to the printed book, listed in `sources/translation-corrections.yaml`). Commentary points are
restated from the abridged English Ibn Kathir, which is in copyright; none of its wording is copied. 8 diagrams and
drawings of objects were written as SVG code by an AI system; none shows a person. No recording exists. This is not legal
advice.

## Islamic History 9 (`ih-g09`), 16 December 2026

Facts and dates from the museum's records (CC0 data, CC BY-SA 4.0 prose, restated), which cite works the school did not
open. Verses from the frozen Tanzil records with Pickthall 1930. 15 timelines and diagrams were written as SVG code by
an AI system; any map places points from the records' coordinates. No recording exists. This is not legal advice.

## Islamic Studies 12 (`is-g12`), 16 December 2026

Same rules as above. Reports: al-Bukhari 13, 39, 52, 59, 100, 893, 2320, 2363, 2442, 6014, 6016, 6018, 6022, 6464,
7352; Muslim 102, 2162, 2699. All are cited by number and described in the school's words; no translation is
reproduced. The new verses of the Pickthall English were compared with the 1930 scan (5:2 and 29:46 are shown as
printed). Ibn Kathir (abridged) on quran.com was read for 16:43 and 76:8 and nothing is quoted from it. 16 drawings
were written as SVG code by an AI system. No recording exists. This is not legal advice.

## Qur'an 7 (`qr-g07`), 16 December 2026

Text and drawings are the school's own (CC BY-SA 4.0). Verses 67:15 to 30 are the museum's frozen Tanzil records,
shown unchanged, with Pickthall's 1930 English (67:22 restored from the printed page). The four rules are restated
from al-Jamzuri's Tuhfat al-Atfal (public domain); Ibn Kathir's abridged commentary was read and nothing quoted. No
recording is used or made.

## Arabic 7 (`ar-g07`), 16 December 2026

Text and drawings are the school's own (CC BY-SA 4.0). The Arabic was written for the course; forms follow Thatcher's
grammar (1911, marked not in copyright by the archive) and some words Hava's dictionary (1899, taken to be out of
copyright by its date), restated and not quoted. Verses are the museum's frozen Tanzil records, shown unchanged, with
Pickthall's 1930 English. No recording is used or made.

## Hadith 10 (`hd-g10`), 16 December 2026

- **Text and drawings:** written and drawn (SVG as code) by an AI, Claude Sonnet 5.5; CC BY-SA 4.0. No third-party
  picture, photograph or recording.
- **Reports:** cited by collection and number in the school's words; no translation is reproduced.
- **Classical Arabic works** (Muslim's introduction, Abu Dawud's letter, al-Tirmidhi's al-Ilal al-Saghir, Ibn al-Salah,
  Nuzhat al-Nazar, Jami al-Ulum wa-al-Hikam, Tafsir Ibn Kathir): public domain works read as OpenITI digital texts of
  named editions and restated; nothing is quoted.
- **Qur'an:** whole verses from the frozen records; Pickthall 1930.

## Hadith 12 (`hd-g12`), 16 December 2026

Same rules as above. Reports are restated in the school's own words with collection, number and narrator, read in the open dataset named in `sources/hadith.yaml`; no translation is reproduced. Verses are shown from the frozen snapshot. Drawings were written as SVG code by an AI system. No recording exists. This is not legal advice.

## Islamic History 12 (`ih-g12`), 16 December 2026

Same rules as above. Facts are restated from the public pages listed in `sources/register.yaml` with their publisher; no text is copied from them. Verses are shown from the frozen snapshot. Drawings were written as SVG code by an AI system. No recording exists. This is not legal advice.

## Qur'an 12 (`qr-g12`), 16 December 2026

Same rules as above. Verses are shown from the frozen snapshot with Pickthall's 1930 meaning. Commentary statements are restated in the school's words from the pages listed in `sources/register.yaml`; nothing is quoted. Drawings were written as SVG code by an AI system. No recitation or recording exists. This is not legal advice.

## Islamic History 10 (`ih-g10`), 16 December 2026

- **Text and drawings:** written and drawn (SVG as code) by an AI, Claude Sonnet 5.5; CC BY-SA 4.0. No photograph,
  portrait or court painting.
- **Sources:** the museum's records (CC0), which name works the school did not open; and, for a few points, TDV Islam
  Ansiklopedisi articles, one Encyclopaedia Iranica article and one Archnet page, all in copyright, restated only.

## Arabic 12 (`ar-g12`), 16 December 2026

Same rules as above. The Arabic passages are the course's own, written by an AI. Words of the Qur'an are shown inside whole verses from the frozen snapshot with Pickthall's 1930 meaning. Drawings were written as SVG code by an AI system. No recording exists. This is not legal advice.

## Qur'an 10 (`qr-g10`), 16 December 2026

The school's own text and drawings (CC BY-SA 4.0), drawn or written by AI for this course. Arabic: the frozen Tanzil
text, shown unchanged. English: Pickthall, 1930, with eight corrections from the printed page. Al-Tabari and Ibn
Kathir were read in Arabic in OpenITI digital texts and are restated, never quoted. No recording exists, and no
person of any story is pictured.

## Arabic 10 (`ar-g10`), 16 December 2026

The school's own text, Arabic sentences, letters and drawings (CC BY-SA 4.0), written or drawn by AI for this course.
Qur'an words: the frozen Tanzil text with Pickthall's English of 1930. Grammar restated from Thatcher's 1911 book and
common rules; nothing is quoted. The letter formulas are common ones written from an AI's knowledge and checked
against no reference. No recording exists, and no person is pictured.

## Pictures made with ChatGPT's image tool (Grades 1 to 5), terms read 16 December 2026

**What was read**, by an AI (Claude Sonnet 5.5) in a browser, on 16 December 2026:

- OpenAI's Terms of Use, effective 1 January 2026, at https://openai.com/policies/row-terms-of-use/ (the address the
  browser was served; OpenAI has a separate text for the European Economic Area, Switzerland and the United Kingdom).
- OpenAI's Usage Policies, effective 20 November 2026, at https://openai.com/policies/usage-policies/.

**In this record's own words, what they say that matters here:**

- As between the user and OpenAI, and as far as law allows, the user keeps the rights in what they put in and owns
  what comes out; OpenAI assigns to the user any right it has in the output.
- Output may not be unique: other people may get a similar picture, and the assignment does not cover theirs.
- Output must not be presented as made by a person. Data or output must not be extracted automatically or by program.
- The user must judge whether output is accurate and suitable before using or sharing it.
- A user must be at least 13 (under 18 with a parent's permission). Content that harms or is unsuitable for children,
  and infringing others' rights, are forbidden.

**What the school does:** an AI session writes the request in the founder's own ChatGPT account, one picture at a
time, saves it with the page's own download button, looks at it, and records the tool, the date and the exact
request. Every page credits the pictures as made with an AI tool and not photographs. No prophet, writing,
logo or real place is asked for. Since the founder's answer of 16 December 2026, made-up, drawn people of today may
be asked for, never a real person (D44, `docs/authoring.md` section 11).

**Assumed, not verified:** that these terms apply to the founder's account and country; that copyright exists in a
generated picture at all (in some countries it may not, so the school's CC BY-SA licence covers only whatever rights
exist); and that no picture resembles another person's work. This is not legal advice.

## Islamic Studies 1 (`is-g01`), 17 December 2026

49 pictures made with ChatGPT's image tool (WebP, `assets/register.d/is-g01.yaml`, each with its exact prompt) on the terms recorded above; the other pictures are drawings written as code by an AI. No person, writing, logo or real building is shown, except one drawing of the Ka'bah made as code from the museum's records and labelled a drawing. No third-party picture or recording.

## Hadith 1: Good words (`hd-g01`), 17 December 2026

4 pictures made with ChatGPT's image tool and 4 drawings written as code by an AI, each recorded in `assets/register.d/hd-g01.yaml`, on the terms recorded above. No third-party picture or recording.

## Islamic History 1: First, then next (`ih-g01`), 17 December 2026

21 pictures made with ChatGPT's image tool and 15 drawings written as code by an AI, each recorded in `assets/register.d/ih-g01.yaml`, on the terms recorded above. No third-party picture or recording.

## Qur'an 1: Listen and learn (`qr-g01`), 17 December 2026

7 pictures made with ChatGPT's image tool and 14 drawings written as code by an AI, each recorded in `assets/register.d/qr-g01.yaml`, on the terms recorded above. No third-party picture or recording.

## Arabic 1: My first letters (`ar-g01`), 17 December 2026

1 pictures made with ChatGPT's image tool and 44 drawings written as code by an AI, each recorded in `assets/register.d/ar-g01.yaml`, on the terms recorded above. No third-party picture or recording.

## Islamic Studies 2 (`is-g02`), 17 December 2026

- Pictures: 69 WebP pictures made with ChatGPT's image tool from the school's prompts (recorded word for word in `assets/register.d/is-g02.yaml`), on the terms of D43, converted by `tools/picture.mjs` settings; made-up children and adults appear only in present-day story scenes. 18 SVG drawings written by the AI as code. No third-party picture.
- Text: written by AI. Qur'an text from the snapshot; Pickthall 1930 English with the corrections file (20:14 and 64:13 added after reading the page images of the 1930 printing).
- Reports: cited by collection and number from the open dataset `fawazahmed0/hadith-api`; no translation is reproduced; no scholar has checked them.
## Islamic Studies 4 (`is-g04`)

- 27 pictures made with ChatGPT on 16 December 2026 (WebP, `assets/register.d/is-g04-pics.yaml`, each with its exact prompt and who looked at it) and 31 SVG drawings written as code. Terms of the tool as recorded under D43. The pictures show no person, writing or real named place.
- Verses added to the snapshot: 2:189, 3:97, 10:5, 14:1, 15:9, 17:106, 23:8, 97:1-5, with three corrections of the digital Pickthall (17:106, 97:1, 97:5) read on the page image.
- Reports from the two Sahihs, numbers checked in the open dataset on 16 December 2026, restated, never quoted.

## Hadith for Grade 4, "Sunnah, truth and care" (`hd-g04`)

- 13 pictures made with ChatGPT on 16 and 17 December 2026 (WebP, `assets/register.d/hd-g04-pics.yaml`, each with its exact prompt and who looked at it), plus pictures shared with other Grade 4 courses, and 32 SVG drawings written as code. Terms of the tool as recorded under D43. No person, writing or real named place.
- Reports from the two Sahihs, numbers checked in the open dataset, restated, never quoted.
## Hadith 2 (`hd-g02`), 17 December 2026

- Pictures: its own ChatGPT pictures (prompts in `assets/register.d/hd-g02.yaml`) and its own SVG drawings, on the terms of D43, together with pictures of `is-g02` shown again. No third-party picture.
- Reports: cited by collection and number from the open dataset; no translation is reproduced; no scholar has checked them.

## Islamic History for Grade 4, "Leading, asking and building" (`ih-g04`)

- 14 pictures made with ChatGPT on 16 and 17 December 2026 (WebP, `assets/register.d/ih-g04-pics.yaml`, each with its exact prompt and who looked at it), plus pictures shared with other Grade 4 courses, and 32 SVG drawings written as code. Terms of the tool as recorded under D43. No person, writing or real named place.
- Reports from the two Sahihs, numbers checked in the open dataset, restated, never quoted.
## Islamic History 2 (`ih-g02`), 17 December 2026

- Pictures: its own ChatGPT pictures and SVG drawings (`assets/register.d/ih-g02.yaml`, each generated picture with its exact prompt and who looked at it), on the terms of D43, together with pictures of the other Grade 2 courses shown again. No third-party picture.
- Reports from Sahih al-Bukhari, numbers checked in the open dataset, restated, never quoted. Museum records (CC0 data, CC BY-SA 4.0 prose) restated in the school's own words.

## Qur'an 2 (`qr-g02`), 17 December 2026

- Pictures: SVG drawings made for the course (`assets/register.d/qr-g02.yaml`) and pictures of the other Grade 2 courses shown again. No third-party picture.
- Qur'an text comes only from the frozen records, shown whole with Pickthall (1930); verses 41:37 and 72:11 were added to `sources/quran.refs.yaml`.

## Qur'an for Grade 4, "Al-Fil, Quraysh and two signs" (`qr-g04`)

- 19 pictures made with ChatGPT on 16 and 17 December 2026 (WebP, `assets/register.d/qr-g04-pics.yaml`, each with its exact prompt and who looked at it), plus pictures shared with other Grade 4 courses, and 32 SVG drawings written as code. Terms of the tool as recorded under D43. No person, writing or real named place.
- No report from the Sahih collections is used.
## Arabic 2 (`ar-g02`), 17 December 2026

- Pictures: SVG drawings made for the course and its family pictures made with ChatGPT (`assets/register.d/ar-g02.yaml`, each with its exact prompt and who looked at it), with pictures of the other Grade 2 courses shown again. Any people are made up and of today. No third-party picture.
- Arabic words were compared with the Grade 1 vocabulary where it has them; no dictionary page was opened for the others.

## Arabic for Grade 4, "A tour of a school" (`ar-g04`)

- 27 pictures made with ChatGPT on 16 and 17 December 2026 (WebP, `assets/register.d/ar-g04-pics.yaml`, each with its exact prompt and who looked at it), plus pictures shared with other Grade 4 courses, and 33 SVG drawings written as code. Terms of the tool as recorded under D43. No person, writing or real named place.
- No report from the Sahih collections is used.

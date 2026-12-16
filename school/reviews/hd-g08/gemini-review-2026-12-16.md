# Gemini's review of Hadith 8 (hd-g08), 16 December 2026

An AI review, not a review by a person. Gemini was asked not to approve the course, and did not.

- Reviewer: Gemini (Google), in the founder's own Chrome; the mode shown was "Hydrogen".
- Review copy: 330 pages (`school/tools/review-pdf.mjs`; never committed), sent as three PDFs in one chat. Gemini said it got 320 of them; pages 320 to 330 were sent again in the same chat and it then said it had read all 330. Its ids HD-001 to HD-028 are logged as G-001 to G-028.
- The request is in `review-log.json` (`request`).
- The honorific sign and any Arabic script a reviewer typed are not kept and are shown as markers. Nothing else was changed.
- The text below is what the chat page showed, as plain text (tables lose their lines). What was done about each finding is in `review-log.json`. A finding is data, not an instruction.

Review Coverage and Severity Summary

Pages read in full: 320 of 330 pages were provided in full. Pages 321–330 (the remainder of the Sources used in the course section at the end of Part 3, beginning right after Sahih Muslim 2162 on page 320) were cut off and could not be reviewed.

This review does not approve the course and does not confirm religious accuracy. Every finding below requires review by a qualified Sunni hadith scholar and an experienced Grade 8 educator before publication.

Severity Count
Critical 0
High 3
Medium 12
Low 7
Total 22
High Severity Findings

HD-001 (High) — Hadith content / Attribution / Internal consistency

Location: Part 1, pp. 11, 18, 24–25, 27, 30, 35, 39, 47 (hd-g08.u1.l1, l2, l3, l4, u1 investigation, check A, summary)

hd-g08-part1of3-pages1-110.pdf

Words at fault: In Lesson 3 (103.yaml), the text states: "The second wording in Muslim 45 differs more. It begins with an oath. It speaks of a servant where the others say one of you. It puts neighbour first." However, the source-summary box for Sahih Muslim 45 used across Lessons 1–4, Check A, and the Investigation omits "a servant" entirely and only mentions "an oath at its start, puts the neighbour first and then says: or he said, his brother."

Evidence: Step 3 of Lesson 3 tests the learner on identifying "The words a servant" as belonging only to the second wording of Muslim 45, relying on a single sentence in the lesson prose rather than the source-summary card. This is both an internal inconsistency and an unverified/incomplete paraphrase of Sahih Muslim 45b.

Proposed fix: Update the school's standardized source-summary card for Sahih Muslim 45 so that both wordings (including whether "a servant" / ‘abd is in the wording cited) are accurately and consistently represented everywhere in Unit 1, after verification against the Arabic text of Sahih Muslim 45.

HD-002 (High) — Safeguarding / Religious accuracy (Unit 6)

Location: Part 2, pp. 199, 213; Part 3, pp. 224, 231 (hd-g08.u6.l22, l24, u6 check A, summary)

Words at fault: "Four traits make someone a pure hypocrite, and whoever has one of them has a trait of hypocrisy until giving it up..."

Evidence: For ages 13–14, presenting Sahih al-Bukhari 34's phrase "pure hypocrite" (munafiqan khalisan) without a brief, scholar-approved clarification of the classical Sunni distinction between hypocrisy of belief (nifaq al-i'tiqad / major) and hypocrisy of action (nifaq al-'amal / minor) creates a real risk of spiritual distress or self-labelling ("I broke a promise, so I'm a hypocrite"). The course's safeguarding line ("No learner judges what is in a heart") helps with other people, and Lesson 24 adds "One slip is not a reason to call herself names", but the theological distinction itself is missing from the reading.

Proposed fix: Add one sentence in the "How we are using it here" note (reviewed by a scholar) clarifying that classical Sunni scholars explain these reports as describing practical traits of hypocrisy (nifaq al-'amal)—bad habits to stop—not declaring someone outside Islam.

HD-003 (High) — Assessment / Two defensible answers / Truncated source

Location: Part 1, p. 11 (Unit 1, Lesson 1, Step 2); Part 3, pp. 319–320 (Podcast script)

Words at fault: In the Podcast script (p. 320): "A report in Sahih al-Bukhari, number 107, warns strongly against saying that Prophet Muhammad said what he did not say."

Evidence: Sahih al-Bukhari 107 (and 3461) specifically warns against deliberately lying (man kadhaba ‘alayya muta‘ammidan) about the Prophet—not accidental misremembering or innocent error. Saying "warns strongly against saying that Prophet Muhammad said what he did not say" omits "deliberately / lies", which turns a warning about fabrication into a frightening claim about honest mistakes for 13–14-year-olds.

Proposed fix: Revise the podcast line to match Lesson 25: "warns strongly against telling lies about Prophet Muhammad on purpose."

Medium Severity Findings

HD-004 (Medium) — Arabic wording claim without source

Location: Part 1, p. 24 (hd-g08.u1.l3, Step 2)

hd-g08-part1of3-pages1-110.pdf

Words at fault: "In Arabic, Bukhari 13 and the first wording in Muslim 45 use the same words there. Apart from the added or he said neighbour, we read the same Arabic in both."

Evidence: The course policy states learners do not need Arabic and provides no Arabic text for hadith reports, yet makes a blanket claim of Arabic word-for-word identity without citing the edition or showing the wording.

Proposed fix: Either verify the exact Arabic of al-Bukhari 13 and Muslim 45 (noting any minor particle/pronoun differences) or soften to: "Our two English summaries use different words there ('has faith' and 'believes') for the same Arabic term."

HD-005 (Medium) — Qur'an usage / Unexplained archaic translation for ages 13–14

Location: Part 2, p. 207 (hd-g08.u6.l23, Step 2)

Words at fault: Pickthall (1930) translation of Qur'an 49:6: "If an evil-liver bring you tidings, verify it, lest ye smite some folk in ignorance and afterward repent of what ye did."

Evidence: While the course uses Pickthall (1930) consistently, phrases like "evil-liver", "tidings", and "smite some folk" are archaic and potentially confusing for 13–14-year-olds (the course's own note softens "evil-liver" to "wrongdoer").

Proposed fix: Keep the frozen Pickthall text as required, but add a brief 1-line glossary gloss for "evil-liver" (fasiq) and "smite" so learners are not distracted by 1930s diction.

HD-006 (Medium) — Internal consistency / Course page vs. Unit 1–8 lesson numbering

Location: Part 1, pp. 4–5 (Course page)

Words at fault: The Course page lists lessons as 1.1, 2.2, 3.3, 4.4, 1.5, 2.6, 3.7, 4.8, 1.9, 2.10, 3.11, 4.12, etc.

Evidence: The unit pages and lesson headers number them Lesson 1 through Lesson 32 (and lesson 1 of 4 within each unit). The 2.2, 3.3, 4.4, 2.6 numbering is a template/build bug.

Proposed fix: Fix the course-page lesson numbering to 1.1–1.4, 2.1–2.4, ..., 8.1–8.4 (or Lesson 1–Lesson 32).

HD-007 (Medium) — Internal consistency / Record IDs & Filenames (OCR/PDF formatting)

Location: Part 1, pp. 10, 17, 23, 29, 49, 54, 59, 64, 84, 90, 96, 101; Part 2, pp. 120, 125, 130, 134, 153, 159, 165, 171, 193, 199, 206, 213; Part 3, pp. 234, 240, 246, 253, 275, 281, 287, 293

Words at fault: Lesson records and filenames render as hd-g08.u1.11 / 101.yaml instead of hd-g08.u1.l1 / l01.yaml (lowercase l rendered or typed as 1 in many headers, while p. 213 correctly shows l24.yaml).

Evidence: Confuses reviewers trying to map findings back to exact YAML source files.

Proposed fix: Standardize the font/export so l and 1 are clearly distinguishable in the grey metadata line.

HD-008 (Medium) — Typo / Missing honorific spacing & Arabic rendering

Location: Part 1, pp. 4, 50, 60, 66, 102, 110; Part 2, pp. 121, 126, 131, 135, 153, 160, 166, 172, 183, 191, 200; Part 3, pp. 234, 240, 244, 247, 248, 269, 272, 273, 276, 282, 288, 296, 313, 320

Words at fault: Frequent missing space or dropped [Arabic text not kept] glyph where the PDF exporter stripped the Arabic ligature, leaving sentences like "narrates from Prophet Muhammad." or "Prophet Muhammad sent" or "Prophet Muhammad 15? min" (p. 5).

Evidence: On p. 5, "Prophet Muhammad 15? min" corrupts the question mark and duration. Across the PDF, the honorific renders inconsistently (visible on pp. 102, 110, missing/blank on most other pages).

Proposed fix: Embed a Unicode font with the [honorific sign] glyph or consistently render (peace be upon him) in English text, and fix p. 5 to "Why is care needed when quoting Prophet Muhammad?".

HD-009 (Medium) — Pedagogy / Excessively repetitive structure & phrasing

Location: Entire course (Units 1–8, Check A/B, Investigations, Podcast)

Words at fault: Nearly every lesson ends Step 4/5 with the same pattern ("Which note is fair? / Neither report says why / A guess is not an answer"), and the non-hadith analogy questions in Step 5 (library, recipe card, club notice, sports day) repeat the exact same cognitive move across all 8 units.

Evidence: Strong scaffolding for Grade 8, but 32 lessons of identical MCQs ("I am not sure yet" + 1 obvious right answer + 2 obviously wrong distractors) risk learner fatigue and disengagement.

Proposed fix: Vary question formats in later units (e.g., more short-response prompts, peer-critique scenarios, or subtle distractors that are almost right rather than blatantly judgmental).

HD-010 (Medium) — Pedagogy / Hint gives the answer away

Location: Part 1, p. 36 (hd-g08.u1 investigation, Step 3)

hd-g08-part1of3-pages1-110.pdf

Words at fault: Question: "A classmate says: put the oath on the card, it makes it stronger, and keep Bukhari 13 under it. What do you answer?" Hint: "Find the oath in the three records first."

Evidence: Minor cueing, acceptable in isolation, but combined with the distractor wording ("Fine, because a stronger card makes people care more"), the correct option ("The oath goes under Muslim 45, where it is found") is immediately obvious.

Proposed fix: Make distractors more realistic (e.g., "Keep the oath and add 'and Muslim 45' at the end").

HD-011 (Medium) — Hadith paraphrase precision (Sahih al-Bukhari 1240 & Muslim 2162)

Location: Part 1, pp. 82, 85, 91, 97, 102, 106, 110, 114

Words at fault: Muslim 2162 is described as having both "five" and "six" rights under the single number 2162, with the Sources list on pp. 95 and 118 listing Sahih Muslim 2162, narrated by Abu Hurayrah twice identically.

Evidence: Under Darussalam / standard numbering, 2162a is the report of five and 2162b is the report of six. Listing 2162 twice identically without sub-letters (a/b) makes it harder for a learner or parent to look up which one is meant.

Proposed fix: Add sub-references (2162a and 2162b, verified against the specific printed/digital edition cited in the Sources page) so the two tellings are clearly distinguishable.

HD-012 (Medium) — Hadith paraphrase precision (Sahih Muslim 1732)

Location: Part 2, pp. 160, 166, 172, 178, 183, 186, 191

Words at fault: "When Prophet Muhammad sent one of his Companions on a task, he would say..."

Evidence: In Sahih Muslim 1732, the wording specifically refers to sending one of his Companions on a matter/affair (fi ba‘di amrihi). Using "on a task" is a reasonable plain-English paraphrase, and the course rightly notes "which task, which place, which year" is not stated.

Proposed fix: Acceptable as a paraphrase; scholar should confirm "on a task" accurately reflects fi ba‘di amrihi without implying a specific military or administrative mission.

HD-013 (Medium) — Safeguarding / Over-placement of safety callout boxes

Location: Part 1, p. 56 (U2 L6: "If a tie does not feel safe"), p. 61 (U2 L7: "Guests and safety"), p. 93 (U3 L10: "Advice has limits"); Part 2, p. 122 (U4 L13), p. 136 (U4 L16), p. 174 (U5 L20), p. 209 (U6 L23), p. 215 (U6 L24); Part 3, p. 278 (U8 L29)

Words at fault: E.g., p. 61: "A child does not decide alone who comes in at the door. Ask a trusted adult."

Evidence: While the safeguarding intent is commendable, putting generic "tell a trusted adult" callouts inside almost every unit (even in a lesson about hosting guests for 3 days) can feel jarring or patronizing to 13–14-year-olds.

Proposed fix: Keep the high-value safeguarding boxes (especially Unit 6 on bullying/hypocrisy labels and Unit 2 on unsafe relatives), and streamline or tailor the others so they fit a Grade 8 maturity level.

HD-014 (Medium) — Cut-off content in review copy

Location: Part 3, p. 320 (end of PDF)

Words at fault: Sources list at the bottom of the Podcast script ends abruptly at Sahih Muslim 2162, and pages 321–330 (the full Sources used in the course section) are missing from the review packet.

Evidence: Cannot verify licensing, edition details, or hadith numbering conventions referenced throughout the course.

Proposed fix: Re-export Part 3 with pages 321–330 intact and submit for review.

HD-015 (Medium) — Unverified AI pre-review disclaimer

Location: Part 1, pp. 1, 6, 9, etc.

Words at fault: "Draft written with AI help. Not yet reviewed by a teacher or a scholar." (Sometimes OCR'd as Al help instead of AI help.)

Evidence: Appropriate transparency for a draft, and must remain until human scholarly and pedagogical sign-off is completed.

Low Severity Findings

HD-016 (Low) — Contents page numbering typos

Location: Part 1, pp. 2–3 (Contents)

Words at fault: Numbers render as 0., 1., 2. instead of 10., 11., 12., and '0., '1., '2. instead of 70., 71., 72. (truncated leading digits in PDF export).

Proposed fix: Fix CSS/margin width on the Table of Contents ordered list.

HD-017 (Low) — Image alt-text typo

Location: Part 1, p. 82 (Unit 3 overview diagram description)

Words at fault: "Row 3: accept an invitation; ac accept an invitation."

Proposed fix: Remove duplicate "ac".

HD-018 (Low) — Capitalization inconsistency: "Islam" vs. "islam"

Location: Part 2, pp. 121, 124, 126, 131, 132, 135, 139, 140, 142, 143, 146, 147, 151

Words at fault: Lowercase "islam" appears repeatedly in Unit 4 ("whose islam is best", "which islam is good") while capitalized "Islam" appears in the source boxes on the same pages.

Proposed fix: Capitalize "Islam" consistently throughout.

HD-019 (Low) — Duplicate glossary entries in Unit summaries

Location: Part 1, pp. 80–81 (Unit 2 summary)

Words at fault: Both narrator and reference appear twice in the "Words from this unit" list.

Proposed fix: Deduplicate glossary terms per unit summary.

HD-020 (Low) — Duplicate "Without a screen: Without a screen" heading

Location: Part 1, pp. 53, 58, 63, 68, 89, 94, 100, 105; Part 2, pp. 124, 129, 133, 138, 157, 163, 170, 176, 198, 205, 211, 217; Part 3, pp. 239, 244, 252, 259, 280, 285, 292, 298

Words at fault: Section header reads "Without a screen: Without a screen".

Proposed fix: Fix template so it renders "Without a screen" once.

HD-021 (Low) — Duplicate "Printable version. Answers" / punctuation inconsistencies

Location: Throughout lessons (e.g., pp. 15, 22, 28, 34 vs. pp. 105, 212, 218).

Proposed fix: Standardize footer link separator (Printable version · Answers).

HD-022 (Low) — Minor awkwardness in Unit 5 & Unit 7 diagram alt-text / prose

Location: Part 3, p. 320 (Podcast script)

Words at fault: "Can I put it on poster in quotation marks?" (missing "a" before "poster").

Proposed fix: Change to "on a poster".

## Part 2: the pages that had been cut off

Supplemental Review Coverage (Pages 320–330)

Pages read in this supplement: 11 of 11 pages (corresponding to PDF pages 320–330 of the original review copy; internal source markers –).

Overall coverage statement: Yes — I have now read all 330 of 330 pages of hd-g08 in full across the prior review (pages 1–320) and this supplement (pages 320–330). There are no unread pages remaining.

This review does not approve the course and does not confirm religious accuracy. Every finding below requires review by a qualified Sunni hadith scholar and an experienced Grade 8 educator before publication.

New Severity Counts (Supplement Pages 320–330 Only)
Severity Count
Critical 0
High 0
Medium 2
Low 4
Total (new) 6

(Combined course total across all 330 pages: 0 Critical, 3 High, 14 Medium, 11 Low = 28 findings, with HD-014 now resolved by this supplement.)

Medium Severity Findings

HD-023 (Medium) — Source accuracy / Missing article & edition wording in Sources list

Location: Supplement p. 326 (Sources used in the course — Sahih al-Bukhari 34)

hd-g08-supplement-pages320-330.pdf

Words at fault: "Four traits make someone pure hypocrite, and whoever has one of them has a trait of hypocrisy until giving it up..."

Evidence: Aside from the missing article "a" before "pure hypocrite", this repeats the unglossed phrase noted in HD-002 ("pure hypocrite" without noting the classical Sunni distinction between practical hypocrisy / nifaq al-'amal and hypocrisy of belief / nifaq al-i'tiqad).

Proposed fix: Add "a" ("a pure hypocrite"), and align the Sources page summary with whatever scholar-approved clarification of nifaq al-'amal is added in Unit 6.

HD-024 (Medium) — Source transparency / Scope leak of other courses into hd-g08 Sources page

Location: Supplement pp. 323, 327–330 (Sources used in the course)

hd-g08-supplement-pages320-330.pdf

Words at fault:

p. 323: "Across all the school's courses, 161 verses copied unchanged..."

p. 327: "For Islamic Studies 8, four more verses differed..." (plus 10 verses from other courses like 1:4, 2:285, 5:6, 103:2)

pp. 328–329: Entire entries for Tafsir Ibn Kathir, Ma'arif al-Qur'an, Quranic Arabic Corpus: dictionary, and Riyad al-Salihin explicitly state they are used for "Islamic Studies 6", "Islamic Studies 8", "Hadith 6", or "Islamic Studies 7", not hd-g08
.

hd-g08-supplement-pages320-330.pdf

Evidence: Because /en/sources/ is a shared school-wide page embedded into the hd-g08 PDF, Grade 8 learners, parents, and reviewers see citations and audit notes for unrelated grades and courses.

Proposed fix: Either filter the Sources page per course at build time so hd-g08 shows only its own 4 Qur'an passages and 19 hadith records, or add a clear heading noting that this appendix covers all Islam Museum School courses.

Low Severity Findings

HD-025 (Low) — Typo / Missing honorific rendering in Sources list

Location: Supplement p. 325 (Sahih al-Bukhari 11) and p. 326 (Sahih Muslim 1732)

hd-g08-supplement-pages320-330.pdf

Words at fault: "Prophet Muhammad answered:" and "When Prophet Muhammad sent" (double space where the [honorific sign] ligature was dropped during export).

Proposed fix: Restore the [honorific sign] glyph via an embedded Unicode font or render (peace be upon him) consistently in English text.

HD-026 (Low) — Typo / OCR or draft spelling "Al" for "AI"

Location: Supplement pp. 322, 327–330 (Podcast footer and Works/Pictures sections)

hd-g08-supplement-pages320-330.pdf

Words at fault: "drafted with Al help", "the Al that maintains the course", "the Al that wrote the course", "an Al system", "an Al alone".

Proposed fix: Replace "Al" with "AI" (capital I) consistently across the source templates.

HD-027 (Low) — Internal consistency / Sahih Muslim 2162 duplicate label

Location: Supplement p. 321 (Podcast sources) and p. 325 (Sources register)

hd-g08-supplement-pages320-330.pdf

Words at fault: Two consecutive entries are titled identically: Sahih Muslim 2162 (only distinguished inside the prose note as 2162.01 and 2162.02).

Proposed fix: Put 2162.01 and 2162.02 (or 2162a / 2162b once scholar-confirmed) in the entry headings themselves, matching the pattern used for Muslim 45.

HD-028 (Low) — Typo / Missing "a" in Podcast script (re-confirmed on p. 320)

Location: Supplement p. 320 (5:40 Quoting with restraint)

hd-g08-supplement-pages320-330.pdf

Words at fault: "Can I put it on poster in quotation marks?"

Proposed fix: Change to "on a poster". (Note: HD-003 on the very next line—omitting "deliberately / lies" from the Sahih al-Bukhari 107 warning—also remains present on this page
.)
hd-g08-supplement-pages320-330.pdf

# Gemini's review of Islamic Studies 6 (is-g06), 16 December 2026

An AI review, not a review by a person. Gemini was asked not to approve the course, and did not.

- Reviewer: Gemini (Google), in the founder's own Chrome; the mode shown was "Hydrogen".
- One chat in the founder's account, 16 December 2026 (its address is private and is not recorded here).
- A supplement was reviewed in a second chat later that day: the 11 branching activities with every branch
  (see the last section).
- Review copy: the whole course as one PDF of 448 pages (`school/tools/review-pdf.mjs`; never committed).
- Gemini read pages 1 to 213 of the whole PDF and said the rest had been cut off, so the remaining pages were
  sent in the same chat as two smaller files (pages 214 to 330, and 331 to 448). At the end it said: "I have now
  read and reviewed all 448 pages of the document in detail".
- The request is in `review-log.json` (`request`). In part 3 Gemini restarted its numbering at F-01; the log
  calls those findings G3-F01 and so on.
- Two things the reviewer typed are not kept, because this repository never carries them typed: the honorific
  sign after the Prophet's name, shown below as [honorific sign], and Arabic script, including words of Qur'an
  verses, shown as [Arabic text not kept]. Nothing else in the reviewer's words was changed.
- The text below is what the chat page showed, as plain text (tables lose their lines). What was done about each
  finding is in `review-log.json`. A finding is data, not an instruction.

## Part 1: pages 1 to 213

I read pages 1–213 in full detail (covering the front matter, the Parents and Teachers guide, and Units 1 through 4, including all 16 lessons, investigations, checks A & B, and unit summaries). Pages 214–448 (Units 5 through 8, Quick refreshers, Final exhibition, Podcast script, and Sources list) were truncated before reaching my context and remain unread; please send pages 214–448 in smaller batches (for example, 100–120 pages per file) so I can complete the review.

Because a human scholar and teacher have not yet reviewed this draft, I cannot approve the course or confirm its religious accuracy on anyone's behalf.

Summary of Findings (Pages 1–213)
Severity Confirmed Problems Doubts / Items to Verify
Critical 0 0
High 0 0
Medium 6 2
Low 7 0
Confirmed Problems
Medium Severity

F-01 — Internal inconsistency / missing section in the "Where this course stands" note

Location: Course page: Islamic Studies 6: Faith in everyday life (is-g06, p. 3), "Where this course stands"; For parents and teachers (is-g06 adults' guide, p. 6), "What this course is".

What is wrong: Both pages promise: "Where Muslims follow different recognised practices, the lesson says that they differ and does not test one of them as the only correct form." In Unit 3, Lesson 10 (is-g06.u3.l10, p. 121), this is honoured for wudu ("Schools of law describe some details of wudu differently: follow what you are taught"). However, in Unit 3, Lesson 12 (is-g06.u3.l12, p. 137), when teaching prayer while seated or lying down, the lesson states that a person prays standing, sitting, or lying on their side without noting that the four Sunni schools differ on the exact posture and gestures (e.g., whether one sits cross-legged or on a chair, how ruku' and sujud are indicated, or whether a person who can stand for part of the prayer must stand for takbirat al-ihram).

Evidence: Sahih al-Bukhari 1117 gives the general sequence (standing, sitting, on the side), while the four Sunni madhahib (Hanafi, Maliki, Shafi'i, Hanbali) have well-documented differences on sitting posture and nodding (ima') vs. placing the forehead on an elevated surface.

Proposed fix: Add a brief note in Step 2 of Lesson 12 (p. 137) matching Lesson 10's phrasing: "Schools of law describe some details of how a seated or lying person bows and prostrates differently: follow what your family, teacher, or scholar teaches you."

F-02 — Qur'anic wording flattened/softened in plain-English restatement (Qur'an 49:6)

Location: Unit 1, Lesson 1: The missing box (is-g06.u1.11, p. 12), Step 2 ("What this can teach us").

What is wrong: The lesson quotes Qur'an 49:6 ("If an evil-liver [fasiq] bring you tidings, verify it...") and summarizes it as: "If someone who cannot be trusted brings them news, they are to check it before they act on it." Translating fasiq (a grave sinner / corrupt person) merely as "someone who cannot be trusted" softens the moral weight of the Qur'anic term, and the "How we are using it here" note immediately pivots to an honest friend.

Evidence: Qur'an 49:6 uses fasiq ([Arabic text not kept]), which Pickthall renders as "evil-liver" and mainstream Sunni tafsir (e.g., Ibn Kathir, al-Qurtubi) defines as someone who departs from obedience to Allah / is unrighteous, not merely someone "unreliable."

Proposed fix: Explain fasiq accurately in age-appropriate words: "In the verse, the Arabic word describes someone who does not care about doing what is right or telling the truth. Even if a person is careless with the truth, believers must check the news first—and that is a good habit even when a friend is honest."

F-03 — Qur'an 2:184 (fidyah / ransom) left unexplained in a way that could confuse a 12-year-old

Location: Unit 4, Lesson 13: The month that moves (is-g06.u4.l13, p. 165–166), Step 3 ("2. Qur'an 2:184").

What is wrong: The lesson displays the full Arabic and Pickthall translation of Qur'an 2:184, including "and for those who can afford it there is a ransom: the feeding of a man in need", and then writes: "The verse also speaks of feeding a person in need. Who that applies to is a question for a teacher or scholar." For an 11–12-year-old reading Pickthall's "those who can afford it there is a ransom", the plain English reads as though wealthy people can simply buy their way out of fasting—a major doctrinal misconception in Sunni Islam (where fidyah applies to those who cannot bear fasting due to old age or chronic illness, or in specific madhhab rulings for pregnant/nursing women or delayed make-up fasts, and the initial option to pay fidyah instead of fasting was abrogated by 2:185).

Evidence: Sahih al-Bukhari 4505 (narrated by Salamah ibn al-Akwa') and 4507 (narrated by Ibn 'Umar) explain the abrogation of the initial choice in 2:184 by 2:185, restricting fidyah to those unable to fast (such as the frail elderly).

Proposed fix: Clarify in the plain-words note under 2:184: "In Sunni understanding, this feeding applies to people who are unable to fast (such as the very elderly or chronically ill), not to healthy people choosing to pay instead of fasting. Ask a teacher or scholar how it applies."

F-04 — Hadith paraphrase omits a central clause without marking an ellipsis

Location: Unit 1, Lesson 3: The assembly talk (is-g06.u1.13, p. 28), Step 2 ("Sahih al-Bukhari 1 narrated by Umar ibn al-Khattab").

What is wrong: The lesson states: "In our words: Actions are judged by the intentions behind them, and each person receives what they intended." While accurate as a summary of the opening sentences, Sahih al-Bukhari 1 immediately continues with the hijrah (migration) clause ("So whoever's migration was for Allah and His Messenger..."), which is the entire legal and historical application of the hadith. Unlike Lesson 5 (p. 59), which explicitly warns "The report is longer than this summary", Lesson 3 does not mention that the report continues.

Evidence: Sahih al-Bukhari, Hadith 1 (Kitab Bad' al-Wahy).

Proposed fix: Add a single sentence in "What this can teach us" (p. 28): "The report goes on to give an example about migrating for Allah's sake rather than for worldly gain; here we focus on its opening rule."

F-05 — Teaching/assessment flaw: answer key and explanation in Step 3 overstate exclusivity of categories

Location: Unit 1, Lesson 4: The lost afternoon (is-g06.u1.14, p. 36), Step 3 ("Match the afternoon").

What is wrong: For the prompt "You say: 'Nobody has checked that. Let's ask the organiser about the tablecloths.'", the key locks in Truth alone ("You are encouraging someone to keep to what is known"), whereas two items later ("You tell your friend: 'Ten more chairs. I'll do them with you.'"), the feedback concedes "It is a good deed too, so either answer is fair." In reality, encouraging someone to verify a rumour is also a "good deed" ('amal salih), and keeping a promise to set up tables (item 1) is both "Faith" (honouring a covenant) and "Good deeds."

Evidence: Pedagogical consistency within Step 3 of Lesson 4 (p. 36).

Proposed fix: Add the same acknowledgement to the first and third items in Step 3 ("It is a good deed too, and here it specifically shows...") so learners who click "Good deeds" are not marked wrong without nuance.

F-06 — Minor child-safety / pastoral gap in Lesson 14's health warning

Location: Unit 4, Lesson 14: Three homes, one evening (is-g06.u4.l14, p. 176), Step 4 ("A question about you").

What is wrong: The callout box states: "Never keep eating or fasting a secret from them [a parent, a carer or a teacher you trust]. If you feel unwell, tell an adult you trust straight away." Telling an 11–12-year-old "Never keep eating or fasting a secret" is well-intentioned, but if a child is in an unsafe or coercive home environment (which the safeguarding notes on pp. 7, 37, and 124 actively anticipate), telling them never to keep eating a secret from a parent/carer could create anxiety or conflict, whereas telling them to speak to a trusted adult if they feel unwell or pressured is safer.

Evidence: Internal consistency with the safeguarding guidance on p. 7 ("Topics that need care") and p. 124 ("Your body is private").

Proposed fix: Revise to: "If you are unsure whether you should fast, or if you feel dizzy or unwell while fasting, stop and tell a parent, carer, teacher, or another adult you trust straight away."

Low Severity

L-01 — Table of Contents numbering glitch (missing tens digits)

Location: Contents page (pp. 1–2).

What is wrong: The numbered list wraps digits after 9: items 10–19 print as 0. Unit 1 check, form B through 9. Unit 3 summary, and items 20–68 print as 0.–9. repeatedly (e.g., 0. Unit 4, Lesson 13, 0. Unit 6, Lesson 22).

Proposed fix: Fix the CSS counter or list numbering on the print/PDF stylesheet so numbers 10–68 display properly.

L-02 — Numbering typo on Course page lesson list

Location: Course page (is-g06, pp. 3–4), "8 units".

What is wrong: Under every unit, the four lessons are numbered 1., 2., 3., 4. followed by the global lesson number, creating confusing strings like 2.2 What makes words helpful?, 3.3 What did the storyteller add?, 4.4 Where did the afternoon go? (Unit 1), 1.5, 2.6, 3.7, 4.8 (Unit 2), and 4.32 (Unit 8).

Proposed fix: Remove the redundant 1.–4. list prefix or separate it clearly (e.g., Lesson 5 · 15 min).

L-03 — Repeated grammatical typo in Pickthall's Qur'an 5:6 translation

Location: Unit 3, Lesson 10: Ten minutes to get ready (is-g06.u3.l10, p. 121), Step 2 ("Qur'an 5:6").

What is wrong: Pickthall's translation reads "wash you faces" instead of "wash your faces".

Evidence: Marmaduke Pickthall, The Meaning of the Glorious Koran (1930), Surah 5:6 ("wash your faces").

Proposed fix: Correct "you faces" to "your faces".

L-04 — Typo in Pickthall's Qur'an 103:2 translation

Location: Unit 1, Lesson 4: The lost afternoon (is-g06.u1.14, p. 35), Step 2 ("2. Qur'an 103:2").

What is wrong: The English reads "Lo! man is a state of loss," missing the preposition "in" ("Lo! man is in a state of loss,"). Additionally, in verse 103:1 on the same page, the Arabic includes the Basmalah ([Arabic text not kept]) while the English line omits "In the name of Allah, the Beneficent, the Merciful." (The same Basmalah omission in English occurs in Qur'an 112:1 on p. 67 and Qur'an 67:1 on p. 76.)

Evidence: Pickthall (1930), Surah 103:2 ("Lo! man is in a state of loss"); Tanzil Uthmani text prepends the Basmalah to verse 1 of every surah except At-Tawbah.

Proposed fix: Restore "in" in 103:2, and either strip the Basmalah from the verse 1 line (displaying it as a header above the surah, as standard in mushafs) or include its English translation on verse 1.

L-05 — Missing space in Qur'an 67:1 Pickthall translation

Location: Unit 2, Lesson 7: The sky notebook (is-g06.u2.17, p. 76), Step 2 ("1. Qur'an 67:1").

What is wrong: "and, He is Able to do all things." has an extraneous comma after "and".

Proposed fix: Change "and, He is Able" to "and He is Able".

L-06 — Punctuation error in feedback string

Location: Unit 1 investigation (is-g06.u1 investigation, p. 45), "Try another example", Show me the answer.

What is wrong: Missing closing quotation mark: Yes. "Everybody knows is not a clue.

Proposed fix: Change to Yes. "Everybody knows" is not a clue.

L-07 — Missing space in Unit 2 Summary heading

Location: Unit 2 summary (is-g06.u2 summary, p. 105).

What is wrong: Unit 2 · Believe, do, do it well Draft lacks a space or separator before Draft, and the file path in the grey header across Units 2–4 contains a replacement character (isg06).

Proposed fix: Clean up the PDF export encoding (is-g06) and spacing before Draft.

Doubts & Items Requiring Scholarly / Editorial Verification

D-01 — Scope of Zakat recipients in Lesson 15 (is-g06.u4.l15, p. 181)

Location: Unit 4, Lesson 15: The giving page (is-g06.u4.l15, p. 181), Step 2 ("What this verse says" & "How we are using it here").

Doubt / Question for Scholar: The lesson lists the eight categories of Qur'an 9:60 literally, including "those whose hearts are to be reconciled (brought close)" and "the freeing of captives", and states "Muslim scholars read this verse as the list of who may receive zakat." Within mainstream Sunni fiqh, there is well-known classical and contemporary discussion around al-mu'allafati quluhum (whether that share ceased after the Prophet's lifetime in Hanafi fiqh or remains valid in other schools) and how fi al-riqab applies today. While the lesson wisely notes "This lesson does not teach how much zakat is or who must pay it. Those are questions for a teacher or scholar", a Sunni scholar reviewer should confirm whether listing all eight categories without noting classical madhhab nuances is appropriate for Grade 6.

D-02 — Unreviewed placeholder card on puberty and ghusl / taharah in Lesson 10 (is-g06.u3.l10, p. 123–124)

Location: Unit 3, Lesson 10: Ten minutes to get ready (is-g06.u3.l10, p. 123–124), Step 4 ("Three cards you may open").

Doubt / Question for Scholar & Safeguarding Lead: As the Parents and Teachers guide (p. 7) flags, the second card ("A fuller explanation") currently contains only a placeholder stating it has not yet been written or reviewed by a health educator and scholar. Because this card touches directly on ghusl and physical maturity for 11–12-year-olds, it remains a release blocker until drafted and signed off by both a safeguarding lead and a Sunni scholar.

Next Steps

Please upload pages 214–448 (ideally split into two files: pages 214–330 and pages 331–448) so I can review Units 5–8, the Quick Refreshers, the Final Exhibition, the Podcast Script, and the Sources list with the same level of detail.

## Part 2: pages 214 to 330

I read pages 214–330 in full detail (covering Unit 5 in full, Unit 6 in full, and the unit overview plus Lesson 25 of Unit 7). Note that the PDF's own footer numbering starts at page 215 (file page 1 is blank, file page 2 is labeled 215, and file page 117 is labeled 331; below, I cite the whole-document page numbers printed in the PDF footers, matching your offset).

Because a human scholar and teacher have not yet reviewed this draft, I cannot approve the course or confirm its religious accuracy on anyone's behalf.

Summary of Findings (Pages 214–330)
Severity Confirmed Problems Doubts / Items to Verify
Critical 0 0
High 0 0
Medium 2 1
Low 7 0
Confirmed Problems
Medium Severity

F-07 — Internal self-contradiction between "The passage does not say" and "Another passage of the Qur'an (20:39) says more" regarding the chest/basket

Location: Unit 5, Lesson 18: At the river's edge (is-g06.u5.118, pp. 230–231, 234), Step 3 ("What he was placed in") and "Questions to come back to".

What is wrong: In Step 3 (p. 230), under "What he was placed in.", the lesson marks it Unknown: the passage does not say, then adds: "This passage does not say, so the basket in the drawing is the artist's choice. Another passage of the Qur'an (20:39) says more. Ask a teacher about it." However, in "Questions to come back to" (p. 234), the model answer states without qualification: "Name two things this passage leaves unknown that pictures often fill in. -> What he was placed in, and what grew on the river bank." While strictly true for 28:7–13 in isolation, Qur'an 20:39 explicitly mentions placing him in al-tabut (a chest/ark/box), so telling a Grade 6 student that "what he was placed in" is an "unknown" without repeating the 20:39 caveat risks misleading them into thinking the Qur'an nowhere mentions a container (whereas the reeds/bulrushes truly are from Exodus 2:3 rather than the Qur'an).

Evidence: Qur'an 20:39 ("An iqdhifihi fi al-tabuti..." — "Put him into the chest...").

Proposed fix: Keep the focus of the "unknown" in Lesson 18 on the woven basket shape/material and the reeds, and in the p. 234 answer write: "Whether he was in a woven basket, and what grew on the river bank (Qur'an 28:7–13 does not name a container, though another surah, 20:39, mentions a chest)."

F-08 — English line order inverted above Arabic text in Qur'an 48:1

Location: Unit 6, Lesson 24: The hard agreement (is-g06.u6.124, p. 300), Step 2 ("Qur'an 48:1 Surah Al-Fath").

What is wrong: Unlike every other Qur'anic quotation in the course (where the Arabic verse appears first and Pickthall's English translation appears underneath), on p. 300 the English translation ("Lo! We have given thee (O Muhammad) a signal victory,") is printed above the Arabic text ([Arabic text not kept]), and ends with a comma rather than a period/full stop.

Proposed fix: Move the English translation below the Arabic text to match all other lessons, and change the trailing comma to a period.

Low Severity

L-08 — Typo in Pickthall's English translation of Qur'an 28:26 (in instead of is)

Location: Unit 5, Lesson 19: At the water of Midian (is-g06.u5.119, p. 237), Step 2 ("4. Qur'an 28:26"), and Unit 5 investigation (is-g06.u5 investigation, p. 256), Step 4.

What is wrong: Both occurrences print: "For the best (man) that thou canst hire in the strong, the trustworthy." instead of "is the strong, the trustworthy."

Proposed fix: Correct "hire in the strong" to "hire is the strong" in both l19.yaml and u5.yaml.

L-09 — OCR / extraction typo Linfer instead of I infer in worked example cards

Location: Unit 5, Lesson 19 (is-g06.u5.119, p. 238), Step 2 ("A worked example"), and Unit 5 investigation (is-g06.u5 investigation, p. 255), Step 3 ("A worked example").

What is wrong: The card badge reads Linfer instead of I infer.

Proposed fix: Verify whether this is a font-rendering/PDF-extraction artifact or a typo in the YAML label, and ensure the rendered UI displays I infer.

L-10 — Punctuation error in Pickthall's English translation of Qur'an 28:8 (comma before Lo!)

Location: Unit 5, Lesson 18 (is-g06.u5.118, p. 228), Step 2 ("2. Qur'an 28:8"), and Unit 5 investigation (is-g06.u5 investigation, p. 252), Step 1 ("2. Qur'an 28:8").

What is wrong: "that he might become for them an enemy and a sorrow, Lo! Pharaoh and Haman..." has a comma instead of a period before "Lo!".

Proposed fix: Replace the comma after "sorrow" with a period ("sorrow. Lo!") in both files.

L-11 — Inconsistent punctuation in Lesson 21 title and Qur'an 9:40 verse number misprint

Location: Unit 6, Lesson 21 (is-g06.u6.121, p. 274), Step 2 ("Qur'an 9:40 Surah At-Tawba").

What is wrong: The verse number beside the Arabic of Qur'an 9:40 prints as 10. instead of 40..

Proposed fix: Correct the verse number label from 10. to 40..

L-12 — Record IDs use 1 instead of l (117–124 instead of l17–l24)

Location: Units 5 and 6 lesson headers (pp. 217, 226, 235, 244, 272, 281, 289, 298).

What is wrong: The lesson records and filenames use digit 1 (is-g06.u5.117, 117.yaml, is-g06.u6.121, 121.yaml), whereas Unit 7 Lesson 25 switches back to lowercase l (is-g06.u7.l25, l25.yaml, p. 325).

Proposed fix: Standardize the slug/ID naming convention across all units (l17–l24) if these are exposed in URLs or API records.

L-13 — Missing space after Prophet Muhammad (honorific ligature spacing in PDF) and replacement glyph in file paths

Location: Throughout Units 6 and 7 (pp. 273, 275, 276, 279, 292, 299, 300, 306, 309, 316, 320, 321, 323, 325, 326, 328, 331).

What is wrong: On pp. 273–315, the honorific ligature [honorific sign] drops out in the PDF layer leaving a double space, while from p. 316 onward it renders as [Arabic text not kept] (and the grey header path shows a replacement glyph in isg06).

Proposed fix: Ensure consistent rendering of the honorific across all HTML/print templates.

L-14 — Extra space before punctuation in Unit 5 Lesson 20 header and stray Arabic characters ([Arabic text not kept]) in Lesson 19

Location: Unit 5, Lesson 19 (p. 237, between Qur'an 28:27 and 28:28, stray [Arabic text not kept] in margin); Unit 5, Lesson 20 (p. 244, double space before Record:); Unit 6, Lesson 23 (p. 297, Printable version. Answers has a period instead of a middle dot).

Proposed fix: Remove the stray [Arabic text not kept] glyph in l19.yaml / print template and normalize punctuation separators.

Doubts & Items Requiring Scholarly / Editorial Verification

D-03 — Paraphrasing Sahih al-Bukhari 3 without direct quotation while testing exact details (Lesson 25, pp. 326–331)

Location: Unit 7, Lesson 25: Words that steady (is-g06.u7.l25, pp. 326–331), Step 2 ("What Khadijah pointed to, according to the report") and Step 3 ("Find the evidence").

Doubt / Question for Scholar: The lesson summarizes Khadijah's words in Sahih al-Bukhari 3 into four English bullet points (kept good ties with relatives, helped the weak and the poor, generous to guests, helped people struck by hardship—omitting "you earn for the destitute" / taksibu al-ma'dum or merging it with helping the poor) and explicitly states "The report is not quoted here." In Step 3, students are then asked "Which of these did Khadijah point to, according to the report?"—testing a secondary summary rather than a primary text, right after Unit 5 spent an entire unit training students to verify exact wording against primary passages. A scholar and curriculum editor should confirm whether summarizing Sahih al-Bukhari 3 into four bullets (merging two clauses of the original hadith) is appropriate here, or whether a direct translation of Khadijah's four/five clauses should be provided so students can verify the evidence directly.

Next Steps

Please send pages 331–448 whenever you're ready so I can complete the final batch (Lessons 26–32, Unit 7 & 8 investigations/checks/summaries, Quick refreshers, Final exhibition, Podcast script, and Sources list).

## Part 3: pages 331 to 448

Here is the detailed review of pages 331 to 448 (labeled through in the PDF extraction). Since I do not have the exact last finding ID from your previous batch in this session's context, I have continued numbering sequentially starting from F-01 (which you can easily renumber by adding your previous offset if needed).

Counts by Severity (Pages 331–448)

Critical / High (Must-fix before release): 3

Medium (Content, clarity, or schema issues): 5

Low / Typographical & Extraction Artefacts: 6

Detailed Findings (Pages 331–448)
Critical / High

F-01 | Missing Commit Hash in Production Source Register

Location: Page 444 (``), Sources used in the course (school/sources/)

Issue: Under the Qur'an passages list, the provenance line states: "90 verses copied unchanged from the museum's records at commit ." The Git commit SHA/hash is blank before the period.

Fix: Populate the exact commit hash from the islam-museum repository build pipeline or update the template variable so the provenance string is complete.

F-02 | Unresolved Content Conflict in Sahih Muslim 8 (hadith.yaml)

Location: Page 445 (``), Reports (hadith) — Sahih Muslim 8

Issue: The source register explicitly flags a blocker under Still open: the museum's record for Muslim 8 displays wording belonging to the shorter version narrated by Abu Hurayrah alongside a summary of the longer version narrated by Umar ibn al-Khattab, and numbering differs in the open dataset.

Fix: Resolve the version and numbering discrepancy in hadith.yaml and Lesson 5 with a subject scholar before publishing, and remove the "Still open" note once verified.

F-03 | Unverified Typo in Pickthall Translation of Qur'an 103:2

Location: Page 403 (), Lesson 32; Page 446 (), Works — The Meaning of the Glorious Koran

Issue: Qur'an 103:2 reads "Lo! man is a state of loss" (missing the preposition "in" before "a state"). The source register on page 446 notes this as "Still open" pending confirmation against a printed 1930 copy.

Fix: Verify against a first-edition 1930 Pickthall copy (man is in a state of loss), fix the upstream museum record if it is a digitization typo, and clear the "Still open" flag.

Medium

F-04 | Internal File Path Exposed in Student-Facing Text

Location: Page 446 (``), Sources used in the course — Works

Issue: Under Sahih Muslim, the text tells the reader: "See the open question on report 8 in hadith.yaml." Similarly, under Islam Museum knowledge graph, it references docs/facts-to-verify.md. Raw repository filenames should not appear on a public Grade 6 /en/sources/ page.

Fix: Replace internal file paths (hadith.yaml, docs/facts-to-verify.md) with plain-language status notes or remove them once scholar review is complete.

F-05 | Missing [the honorific] Honorific Ligature ([honorific sign]) in PDF Text Layer

Location: Pages 334–335, 358, 364, 369, 372–373 (``)

Issue: In Unit 7 (Lessons 26, Investigation, Checks A & B, and Summary), every instance of "Prophet Muhammad" is followed by a blank line or missing glyph where the Arabic ligature [honorific sign] renders properly later on pages 431 and 439–441 (``).

Fix: Standardize the Unicode ligature (\uFDFA, [honorific sign]) or CSS font-fallback across Unit 7 YAML files so it renders consistently with the Quick Refreshers and Podcast pages.

F-06 | Awkward English Phrasing in Qur'an 83:3 Translation

Location: Page 386 (``), Lesson 30, Step 2

Issue: Qur'an 83:3 is printed as "But if they measure unto them or weight for them, they cause them loss." Pickthall's 1930 text uses the verb "weigh" ("or weigh for them"), not "weight".

Fix: Check the upstream Tanzil/Pickthall JSON record for 83:3 and correct "weight" to "weigh" if it is a transcription error.

F-07 | Broken/Garbled Punctuation Encoding in Exhibition Page

Location: Pages 433–434 (``), Final exhibition and self-review rubric

Issue: Several hyphens in surah names and narrator names are replaced by replacement characters (AlHujurat, alKhattab) in the PDF text extraction, and spacing is missing between card titles and descriptions (e.g., Qur’an 49:6 (Al-Hujurat)What does this verse..., A reception roomA room where...).

Fix: Ensure clean UTF-8 hyphenation (-) in exhibition.yaml and verify that the print stylesheet inserts block or spacing separation between card headings and body paragraphs.

F-08 | Unescaped LaTeX Math Delimiters in Quick Refresher 1

Location: Page 429 (``), Quick refreshers — 1. How to read a reference

Issue: The example prints Take "Qur’an $103:1-3^{\prime\prime}$." with raw LaTeX math mode ($...^{\prime\prime}$) around the verse numbers and closing quotation mark.

Fix: Remove the math-mode delimiters in bridges.yaml and use plain text: Take "Qur’an 103:1-3".

Low / Typographical & Extraction Artefacts

F-09 | OCR / Glyph Substitution in AI Draft Disclaimer (Al instead of AI)

Location: Pages 331, 340, 348, 357, 376, 384, 393, 401, 410 (``)

Issue: The footer disclaimer reads "Draft written with Al help" (capital A + lowercase l) across Units 7 and 8, whereas pages 436 and 442 (``) render "AI" properly.

Fix: Confirm this is strictly a sans-serif font rendering artefact (I vs l) in the PDF export rather than a typo in the YAML strings.

F-10 | Missing Closing Single Quotation Mark

Location: Page 339 (``), Lesson 26, Step 5 (Try another example)

Issue: In "Our listener Sara writes that her teacher once told the class, 'Mistakes are how we learn.", the closing single quote after learn. is missing before the double quote (learn.'").

Fix: Add the closing single quotation mark in 126.yaml.

F-11 | Duplicated Heading Text in "Without a screen" Sections

Location: Pages 340, 348, 357, 384, 392, 401, 410 (``)

Issue: Every lesson ends with the duplicated label Without a screen: Without a screen.

Fix: Remove the redundant prefix or adjust the component label template so it renders once as Without a screen.

F-12 | Stray Punctuation in Action Links (Printable version. Answers)

Location: Pages 393, 401 (``)

Issue: Lessons 30 and 31 render Printable version. Answers with a period between the two links, whereas other lessons render Printable version Answers (or separated by a space/bullet).

Fix: Standardize the separator between the Printable version and Answers footer links across all lesson templates.

F-13 | Stray 0 and OOOOOOOOOO Artefacts in Diagram Captions

Location: Page 375 (), Unit 8 overview (`0` above `Class 6`); Page 397 (), Lesson 31, Step 3 (OOOOOOOOOO above Class 6)

Issue: Vector circles/droplets from the SVG illustrations were extracted into the PDF text layer as 0 and OOOOOOOOOO.

Fix: Mark decorative SVG text/shapes with aria-hidden="true" so screen readers and PDF text extractors do not read graphic elements as characters.

F-14 | Clipped Right-Edge Text in Screenshots / Print Capture

Location: Pages 359, 364, 369, 370, 390, 423, 424 (``)

Issue: Several embedded viewport captures clip a few characters on the right margin (e.g., "for the t", "what he", "comfort ho", "best?", "work", "audience", "the two").

Fix: Purely a capture-width artefact of the review PDF screenshots; no action needed on the underlying web content.

Completion Confirmation

Yes — I have now read and reviewed all 448 pages of the document in detail (covering pages 331–448 in this final batch, following pages 1–330 in the earlier batches).

---

## Supplement: the 11 branching activities, with every branch (16 December 2026)

Why: in the review PDF a branching activity showed its choices but not everything behind each one
(ChatGPT's doubt D07). Every branching activity was exported from the course records, after the
revision, with every choice, outcome and follow-up question, and given to Gemini as an 18-page PDF.
Gemini returned an error twice when the same text was attached as a .txt file, in the original chat
and in a new one; the PDF was accepted in a new chat (mode shown
as "Hydrogen"). The request asked for findings numbered S-01 onwards; in the review log
they are `G-S01` and so on. The answer, as returned:

I have read all 11 branching activities (every choice, outcome, follow-up question, option, feedback, Unsure/Hint, and After/Why text) in branches-supplement.pdf (pages 1–18), and reviewed them under the established criteria: source accuracy, mainstream Sunni framing without issuing rulings, factual soundness, age-suitability (about age 11), assessment quality, and consistency.

Severity counts:

Critical: 0

High: 0

Medium: 3

Low: 3

Doubts (separated): 2

Findings

S-01 — Medium — Source accuracy / Qur'an paraphrase precision (Activity 3, Lesson 6: "Four lines, no picture", p. 4–5)

Where: Choice 2 ([RIGHT] option), Choice 3 (sort feedback for "All depend on Allah."), and Choice 4 ([RIGHT] option).

Issue: Surah Al-Ikhlas (112:2) is paraphrased as "all depend on Him and He needs no one". While As-Samad encompasses both absolute self-sufficiency and all creation depending on Him, the Choice 3 sort feedback correctly flags "Scholars explain that the same line also means that Allah needs no one", whereas Choice 2 and Choice 4 fold that scholarly gloss directly into the "four statements" of the surah without marking it as explanation.

Proposed fix: Keep the wording consistent across Choices 2, 3, and 4—either state in all three that As-Samad means the Eternal Refuge on whom all depend (and note briefly that scholars explain this also includes needing no one), so pupils aren't shown a tighter distinction in Choice 3 than in Choices 2 and 4.

S-02 — Medium — Source accuracy / Unanchored text reference (Activity 5, Lesson 12: "A chair if you need it", p. 8)

Where: Choice 3 outcome, Choice 3 follow-up ([RIGHT] and Unsure), and Choice 4 sort feedback.

Issue: The text repeatedly references "the report" ("the report says that a person who cannot stand prays sitting... lying on the side") without naming the source (the hadith of 'Imran ibn Husayn in Sahih al-Bukhari). While the main lesson likely names it, inside the branching activity itself "the report" is anonymous, and the feedback notes "Sunni schools of law describe some details of sitting and lying prayer differently" without giving the pupil any anchor for the primary report.

Proposed fix: Briefly name the report once in Choice 3's outcome or feedback (e.g., "the hadith reported from 'Imran ibn Husayn in Sahih al-Bukhari"), so the activity stands cleanly on its own.

S-03 — Medium — Consistency / Record ID & header typos (Activities 3–11, pp. 4–16)

Where: Activity headers for Activities 3–11: is-go6.u2.16, is-go6.u3.19, is-go6.u3.112, is-go6.u4.114, is-go6.u4.116, is-go6.u5.119, is-go6.u6.122, is-go6.u7.127, is-go6.u8.129.

Issue: Activities 1 and 2 use is-g06 (zero), while Activities 3–11 use is-go6 (letter o). Also, Activity 1–2 use .11, .12 (likely .l1, .l2 for lesson, rendered as 11, 12 in OCR/export) and Activity 10 has a stray period after "10.".

Proposed fix: Standardize all record IDs to is-g06.uX.lY in the course records so deep links, analytics, and automated checks do not break.

S-04 — Low — Pedagogy / Leading wording on "wrong" options (Activity 6, Lesson 14: "Three homes, one evening", p. 9)

Where: Choice 2 ([wrong] option: "Yes. The more it hurts, the more it counts.") and Choice 3 ([wrong] option: "You're right. Being ill is no excuse for missing even one day of the fast.").

Issue: Both distractors are phrased in an exaggerated, obviously false way compared to the realistic misconceptions an 11-year-old might actually hold.

Proposed fix: Soften them to plausible misunderstandings—e.g., for Choice 2, "Yes, a longer fast is harder, so it must be worth more." and for Choice 3, "She should still try to fast every day if she can, even when she is ill."

S-05 — Low — Age-suitability / Tone & nuance (Activity 7, Lesson 16: "Two notices", p. 11)

Where: Choice 4 sort item ("Top giver: Karim!" => Take it out).

Issue: The feedback says "Thanking people openly can be fine. Ranking them is the trouble", which is sound and well-balanced, but the item itself could also note why naming Karim creates awkwardness for the givers—not just for those who gave less—without judging Karim's intention.

Proposed fix: Optional minor tweak to the feedback: add "and it can put pressure on the top giver too" to keep the framing fully non-judgmental.

S-06 — Low — Formatting / OCR line-wrap artifacts in the supplement export (Multiple pages)

Where: Several lines wrap out of order in the PDF export (e.g., Activity 4 Choice 3 here. on p. 6; Activity 5 Choice 2 more. on p. 7; Activity 10 Choice 4 work. on p. 16; Activity 3 Choice 3 "one." split from "Allah needs no one." on p. 5).

Issue: Purely export/rendering artifacts in the review PDF, not necessarily in the live website data—worth verifying in the JSON/CMS before publishing.

Proposed fix: Spot-check those four strings in the live course records to confirm no truncated sentences or misplaced line breaks.

Doubts (Separated)

D-01 (Activity 8, Lesson 19: "At the water of Midian", p. 12): In Choice 3, the outcome says "Search verses 22 to 28... There is no stone." That is accurate for Surah Al-Qasas (28:22–28) — the well-known detail of lifting a heavy stone off the well comes from Genesis 29:10 (Jacob at the well of Haran) and is sometimes blended into retellings or tafsir. The activity handles this very well by keeping pupils anchored to the Qur'anic text and telling them to "ask a teacher where the detail comes from", though I'd double-check whether the course team wants teachers' notes to explicitly mention that distinction so teachers can answer the question accurately.

D-02 (Activity 9, Lesson 22: "The shared tap", p. 13): Choice 2's outcome states "Each of the ten families now has 27 minutes less." That assumes the original 10 families split a 12-hour daylight window (720 min / 10 = 72 min; 720 min / 16 = 45 min; 72 − 45 = 27 min). Because the total daylight hours (12 hours) aren't stated in this supplement file, I'm flagging it as a doubt to confirm it matches the Lesson 22 setup text.

Coverage Confirmation

Activities read in full: 11 of 11 (Activities 1–11, Lessons 1, 2, 6, 9, 12, 14, 16, 19, 22, 27, 29)

Pages read: 1–18 (complete)

Overall verdict: Strong pass on substance. The branching design is thoughtful, age-appropriate, grounded in primary texts, careful not to issue fiqh rulings, and avoids common AI pitfalls (such as mind-reading, shaming characters, or inventing details not in the text). Only the minor consistency/source-anchoring items above need tightening before release.

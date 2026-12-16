# Gemini's review of Arabic 6 (ar-g06), 16 December 2026

An AI review, not a review by a person. Gemini was asked not to approve the course, and did not.

- Reviewer: Gemini (Google), in the founder's own Chrome; the mode shown was "Hydrogen".
- One chat in the founder's account, 16 December 2026 (its address is private and is not recorded here).
- Review copy: the whole course as one PDF of 366 pages (`school/tools/review-pdf.mjs`; never committed), sent
  in three parts in the one chat (pages 1 to 122, 123 to 244, 245 to 366). It said: "366 of 366 pages".
- The request is in `review-log.json` (`request`).
- Below are its three answers as the page gave them. Honorific signs and Arabic script are replaced by a marker.

---
## Part 1 (pages 1 to 122)

Review of ar-g06 — Part 1 of 3 (Pages 1–122 of 366)

This is a strict pre-publication review of Arabic 6: Guide a visitor (ar-g06), Part 1 of 3 (pages 1–122). The course is not approved for publication.

Note on PDF rendering: The Arabic script in several inline and table cells displays cleanly on the rendered page, while the PDF text layer reverses/scrambles some Arabic characters and drops diacritics from Latin transliterations (e.g., ḥ, ṣ, ḍ, ṭ, ẓ, ʿ, ʾ). Findings below are judged from the rendered pages and actual linguistic/pedagogical content rather than PDF text-extraction artifacts, except where a genuine rendering or raw-markup leak appears on the visible page.

Severity Counts (Part 1: Pages 1–122)

Critical: 0

High: 3

Medium: 5

Low: 6

High Severity Findings

G-H01 | High (Substantial error of Arabic grammar / incomplete rule presented as complete)

Location: Page 22–23 (ar-g06.u1.l3, Unit 1, Lesson 3: Sun letters, moon letters, Step 2 "The rule")

Words at fault: "Sun letters are t, th, d, dh, r, z, s, sh, l and n. ṣ, ḍ, ṭ and ẓ, written with a dot under them, are sun letters too."

Evidence: The course is teaching sun letters for learners who are expected to read the Arabic script from Lesson 2 onward, yet it lists the sun letters only by Latin transliteration without showing their Arabic letter forms ([Arabic script removed] ). More importantly, it uses t without distinguishing [Arabic script removed] from [Arabic script removed] until the second sentence, and never states the total count (14 sun letters, 14 moon letters). On the rendered page, ṣ, ḍ, ṭ, ẓ also lose their underdots in some sentences or render inconsistently.

Proposed fix: Add a clean two-row Arabic reference box showing all 14 sun letters ([Arabic script removed] ) with their names/transliterations, and note that the other 14 letters are moon letters.

G-H02 | High (Substantial error of Arabic / inaccurate lexical & diacritical claim)

Location: Page 60 (ar-g06.u2.l7, Unit 2, Lesson 7: You, boy or girl, Step 2 "ta- and -īna")

Words at fault: "The verb read has a girl's form with a spelling this course has not checked, so we use it only for a boy : [Arabic script removed] (taqra'u)."

Evidence: First, the Arabic word printed is truncated to [Arabic script removed] (missing the final hamza on alif [Arabic script removed] and the damma [Arabic script removed] : it should be [Arabic script removed] ). Second, leaving an editorial disclaimer ("a spelling this course has not checked") inside a Grade 6 learner-facing lesson undermines accuracy and confidence—and the standard 2fs present form of [Arabic script removed] is well-established: [Arabic script removed] (taqraʾīna, hamza on a yāʾ carrier / nabira).

Proposed fix: Either fix the Arabic to [Arabic script removed] (taqraʾu) and remove the "not checked" disclaimer while keeping the scope note simple ("We use taqraʾu for a boy here; you will meet the girl's form later"), or verify and teach [Arabic script removed] (taqraʾīna) directly.

G-H03 | High (Substantial error of Arabic / wrong verb-form explanation for hamza & alif)

Location: Page 103 (ar-g06.u3.l12, Unit 3, Lesson 12: What you will do, Step 2 "sa- and the present") and Page 117 (ar-g06.u3 check B, Q2)

Words at fault: [Arabic script removed] transliterated as sa-ʾadkhulu vs. Lesson 6 [Arabic script removed] transliterated as adkhulu (and a- described as the prefix for "I").

Evidence: The course teaches the 1st-person singular prefix as a- (no hamza), then suddenly introduces ʾ in sa-ʾadkhulu without ever telling a Grade 6 learner that ʾ is the hamza catch-in-the-throat that appears in [Arabic script removed] too. Worse, in the Lesson 12 table, the learner sees sa-nanẓuru, sa-naqraʾu, sa-ʾadkhulu, sa-yadkhulūna with no explanation of why ʾ appeared before adkhulu (and why the prefix a- is written on an alif with hamza [Arabic script removed] ).

Proposed fix: Either explicitly note in Step 2 of Lesson 12 that sa- joins right in front of ʾadkhulu (the hamza catch in the throat is always there at the start of adkhulu, and sa- makes you hear it clearly), or keep transliteration consistent across Units 2–3.

Medium Severity Findings

G-M01 | Medium (Raw LaTeX / markup leak visible to learners)

Location: Page 44 (ar-g06.u1 summary, Unit 1 summary, "The main ideas")

Words at fault: "A long vowel uses alif, $y\overline{a}$ or wāw."

Evidence: Raw LaTeX markup ($y\overline{a}$) leaked directly into the learner-facing summary text instead of rendering yāʾ.

Proposed fix: Replace $y\overline{a}$ with yāʾ.

G-M02 | Medium (Over-broad / misleading phrasing on sa- + ghadan and future tense)

Location: Page 104 (ar-g06.u3.l12, Unit 3, Lesson 12: What you will do, Step 2) and Page 107 (Step 5)

Words at fault: "The word for tomorrow is [Arabic script removed] (ghadan). It helps the listener know when. The word for today is [Arabic script removed] (al-yawma). A plan can use either word." / Step 5 Q2 distractor: "Every verb in a written note takes sa-."

Evidence: Telling beginners that a "plan can use either word" (ghadan or al-yawma) is fine for "later today," but the lesson never gives an example of a plan using al-yawma, so learners may think al-yawma is interchangeable with ghadan. In Step 5, the distractor "Every verb in a written note takes sa-" is a weak give-away.

Proposed fix: Add a brief example with al-yawma ("later today we will enter: sa-nadkhulu al-yawma") or keep the lesson focused on ghadan, and replace the overly broad distractor in Step 5 with a realistic mistake (e.g., "Any verb about two people takes sa-").

G-M03 | Medium (Give-away / implausible distractors in multiple-choice checks)

Location: Page 36 (ar-g06.u1 check A, Q2), Page 40 (ar-g06.u1 check B, Q1), Page 100 (ar-g06.u3.l11, Step 5)

Words at fault:

Page 36: wa ("wa means and. It does not mean this.") as a distractor for hādhā/hādhihi.

Page 100: "A verb about a girl never takes the letter w."

Evidence: These distractors are trivially easy to eliminate without knowing the Arabic rule, reducing the diagnostic value of the questions for 11–12-year-olds.

Proposed fix: Replace wa on page 40 with a real distractor such as hādhā / hādhihi / dhālika (or hādhān), and replace "A verb about a girl never takes the letter w" on page 100 with a plausible misconception (e.g., "The w drops only when speaking about one person").

G-M04 | Medium (Missing / inconsistent diacritics in Arabic and Latin tables)

Location: Page 17 (ar-g06.u1.l2, Step 3 sorting), Page 23 (ar-g06.u1.l3, Step 2 worked example), Page 65 (ar-g06.u2.l8, Step 2 table)

Words at fault:

Page 17: [Arabic script removed] (masjidun) — Arabic has a kasra [Arabic script removed] on the final [Arabic script removed] while the Latin says masjidun (should be [Arabic script removed] ).

Page 65: [Arabic script removed] (yaqra'u) / [Arabic script removed] (taqra'u) — the Arabic cell for taqra'u is blank on page 65.

Evidence: In a course that explicitly teaches short vowel marks and asks learners to read the Arabic first, a wrong final vowel ([Arabic script removed] vs. [Arabic script removed] ) or a missing Arabic word directly contradicts the lesson goal.

Proposed fix: Change [Arabic script removed] to [Arabic script removed] on page 17, and populate [Arabic script removed] in the table cell on page 65.

G-M05 | Medium (Incomplete/ambiguous wording in "Read a source" Qur'an counting questions)

Location: Page 37 (ar-g06.u1 check A, Q3), Page 41 (ar-g06.u1 check B, Q3), Page 74 (ar-g06.u2 check A, Q3), Page 78 (ar-g06.u2 check B, Q3), Page 114 (ar-g06.u3 check A, Q3), Page 118 (ar-g06.u3 check B, Q3)

Words at fault: "In the verse shown, count the Arabic words from where the line starts, to word 3. Which short vowel mark is on its first letter?" (Q96:4 [Arabic script removed] , Q67:5 [Arabic script removed] ..., Q2:2 [Arabic script removed] ...).

Evidence: In Q96:4 ([Arabic script removed] ), the prefix [Arabic script removed] is joined to [Arabic script removed] , which works for "word 3 holds the word for a pen" and "first letter has a kasra." However, in Q67:5 ([Arabic script removed] ), beginners may reasonably wonder whether [Arabic script removed] counts as its own word or is part of word 1 ([Arabic script removed] ), and the feedback does not clarify that attached single-letter prefixes ([Arabic script removed] , [Arabic script removed] ) stay inside the word count.

Proposed fix: Add a one-line learner note in the prompt: "(Attached small letters like wa- and bi- count as part of the word they join.)"

Low Severity Findings

G-L01 | Low (Missing Arabic letters / punctuation in Latin-letter guide)

Location: Page 6 (ar-g06 adults' guide) and Page 10 (ar-g06.u1.l1, Step 2)

Words at fault: "A dot under a letter (h, , d, , z) marks a different Arabic letter from the one without it. is the letter 'ayn and 'is hamza, a catch in the throat."

Evidence: Several special characters (ḥ, ṣ, ḍ, ṭ, ẓ, ʿ, ʾ) were dropped or poorly spaced in the rendered font, leaving blank gaps in the adults' guide and Lesson 1.

Proposed fix: Use a font that supports full ALA-LC/DIN diacritics (ḥ, ṣ, ḍ, ṭ, ẓ, ā, ī, ū, ʿ, ʾ) and re-export the PDF.

G-L02 | Low (Minor typo in Unit 3 Lesson 9 table)

Location: Page 85 (ar-g06.u3.l9, Step 2 table)

Words at fault: talisuna for [Arabic script removed] Evidence: Missing j and macron ū (should be tajlisūna).

Proposed fix: Change talisuna to tajlisūna.

G-L03 | Low (Duplicate/corrupted table row label in Lesson 1)

Location: Page 10 (ar-g06.u1.l1, Step 2 "One letter, three sounds")

Words at fault: Rows for [Arabic script removed] , [Arabic script removed] , [Arabic script removed] render inconsistently in alignment with blank Arabic cells.

Evidence: On the rendered page, [Arabic script removed] appears shifted below its vowel row.

Proposed fix: Rebuild the table row alignment so each cell holds [Arabic script removed] , [Arabic script removed] , [Arabic script removed] cleanly beside ba, bi, bu.

G-L04 | Low (Inconsistent naming of the course's source dictionary)

Location: Page 6 (adults' guide), Page 54 (l6), Page 104 (l12)

Words at fault: "Arabic-English Dictionary for the Use of Students" vs. "Hava's dictionary of 1899"

Evidence: Minor inconsistency in how the same reference is named across lessons.

Proposed fix: Use a consistent short title ("Hava's dictionary, 1899") with a link to the Sources page.

G-L05 | Low (Minor phrasing repetition in "Without a screen")

Location: Page 13, 19, 25, 30, 51, 57, 62, 67, 89, 95, 101, 107

Words at fault: Without a screen: Without a screen

Evidence: The heading label is doubled on every lesson's offline activity box.

Proposed fix: Remove the duplicate label so it reads Without a screen.

G-L06 | Low (Editorial typo in Unit 3 Lesson 11 & 12 headers/text)

Location: Page 97 (ar-g06.u3.l11), Page 111–112 (ar-g06.u3 investigation)

Words at fault: ]Correct answer[ bracket reversal on pages 87, 88, 93, 94, 98, 100, 111, 114, 118.

Evidence: The review-edition tag [Correct answer] reverses to ]Correct answer[ when placed adjacent to right-to-left Arabic text.

Proposed fix: Wrap the [Correct answer] tag in an explicit LTR isolate (dir="ltr") in the review PDF build script.

Coverage

Pages of Part 1 read in full: pages 1 to 122 of 122 (Course page, For parents and teachers, Units 1–3 including Lessons 1–12, Investigations, Check Forms A & B, and Summaries).

This course is not approved for publication. Send Part 2 (pages 123–244) when ready.

## Part 2 (pages 123 to 244)

Review of ar-g06 — Part 2 of 3 (Pages 123–244 of 366)

This is a strict pre-publication review of Arabic 6: Guide a visitor (ar-g06), Part 2 of 3 (pages 123–244: Units 4, 5, and 6). The course is not approved for publication.

As in Part 1, findings below are judged from the rendered pages rather than PDF text-extraction artifacts, except where a genuine rendering error, raw-markup leak, or typo appears on the visible page. New issues are numbered from G-H04, G-M06, and G-L07.

Severity Counts (Part 2: Pages 123–244)

Critical: 0

High: 3 (running total: 6)

Medium: 5 (running total: 10)

Low: 6 (running total: 12)

High Severity Findings

G-H04 | High (Substantial error of Arabic grammar / wrong pattern formula)

Location: Page 178 (ar-g06.u5.119, Unit 5, Lesson 19: Ma- with an ending, Step 2 "The longer mould")

Words at fault: "Some place words have ma at the front and an ending with a at the back. The pattern is mafala shown without its case ending; the examples carry -un."

Evidence: The rendered page drops the ʿayn and the feminine tāʾ marbūṭa ending in the pattern name (mafala instead of mafʿala / mafʿalatun). Calling the pattern mafala omits the exact -a / -atun suffix the lesson is teaching, and drops the middle root placeholder ʿayn.

Proposed fix: Write the pattern clearly as [Arabic script removed] (mafʿala, shown with the ending as mafʿalatun) in both Arabic and Latin letters.

G-H05 | High (Substantial error of Arabic / corrupted Arabic text & missing ḥarakāt on key example)

Location: Page 166 (ar-g06.u5.117, Unit 5, Lesson 17: The word mould, Step 2 "Meet the mould")

Words at fault: "Grammar books show it with the model word `
𝐽
⊊
𝐿
𝑠
˙
~
(
𝑓
𝑎
‾
𝑖
𝑙
)
.
J⊊
L
s
˙
~
(f
a
il). Here the letters
𝑓
𝑎
‾
⋅
f
a
⋅
'ayn and lām only hold the three places"

Evidence: On the rendered page, the Arabic model word [Arabic script removed] (fāʿil) is completely corrupted by a raw LaTeX/math rendering leak ($J\subsetneq\tilde{L\dot{s}}...$), and the Latin transliteration drops ʿ (fāil instead of fāʿil).

Proposed fix: Replace the corrupted markup with properly rendered Arabic [Arabic script removed] and Latin fāʿil, and write fāʾ, ʿayn, and lām with proper diacritics.

G-H06 | High (Substantial error of Arabic / wrong waṣl vowel teaching on [Arabic script removed] )

Location: Page 220 (ar-g06.u6.123, Unit 6, Lesson 23: Go, enter, look, Step 2 "Three commands") and Page 221–222 (Step 3 & 4)

Words at fault: [Arabic script removed] (unzur) and [Arabic script removed] (unzuri), and [Arabic script removed] / [Arabic script removed] / [Arabic script removed] / [Arabic script removed] Evidence: Across Lesson 23, the Arabic imperative verbs are printed with hamzat al-qaṭʿ (a hamza written on/under the alif: [Arabic script removed] , [Arabic script removed] , [Arabic script removed] , [Arabic script removed] , [Arabic script removed] , [Arabic script removed] ) instead of hamzat al-waṣl ([Arabic script removed] , [Arabic script removed] , [Arabic script removed] , [Arabic script removed] , [Arabic script removed] , [Arabic script removed] , or plain unhamzated [Arabic script removed] ). In addition, [Arabic script removed] has a fatḥa on the initial alif instead of a ḍamma ([Arabic script removed] means "I look" / anẓuru with a sukūn if jussive, NOT "look!"). The same error repeats on [Arabic script removed] ("I enter"!) instead of [Arabic script removed] ("enter!").

Proposed fix: Replace every imperative alif in Lesson 23 (and in Unit 6 Investigation / Checks) with proper hamzat al-waṣl (no hamza: [Arabic script removed] , [Arabic script removed] , [Arabic script removed] , [Arabic script removed] , [Arabic script removed] , [Arabic script removed] ) and fix the vowel on [Arabic script removed] / [Arabic script removed] to ḍamma ([Arabic script removed] ).

Medium Severity Findings

G-M06 | Medium (Raw LaTeX / markup leaks visible to learners)

Location: Page 139 (ar-g06.u4.115), Page 161 (ar-g06.u4 check B, Q5), Page 163 (ar-g06.u4 summary), Page 214 (ar-g06.u6.122, Step 2)

Words at fault: $kh-r-j$, $k-t-b$, and $\hat{9}(wa)$

Evidence: Raw LaTeX delimiters leaked into learner-facing prose on four separate pages in Part 2.

Proposed fix: Strip all $ math-mode wrappers and replace $\hat{9}(wa)$ with [Arabic script removed] (wa).

G-M07 | Medium (Wrong Arabic word / extra letter typo in Unit 4 Lesson 14 Step 4)

Location: Page 134 (ar-g06.u4.114, Unit 4, Lesson 14: The k-t-b family, Step 4 "Fix a slip")

Words at fault: [Arabic script removed] (maktabun)

Evidence: The Arabic word has a duplicated final [Arabic script removed] ([Arabic script removed] instead of [Arabic script removed] ).

Proposed fix: Fix to [Arabic script removed] .

G-M08 | Medium (Inconsistent Qur'an word-counting rule in Unit 5 Check B)

Location: Page 200 (ar-g06.u5 check B, Q3)

Words at fault: "Qur'an 67:5 ... Find word 5 of the verse shown, counting from the right. After its joined beginning it starts with ma."

Evidence: Same issue as G-M05 in Part 1: [Arabic script removed] (word 1) and [Arabic script removed] (word 5) both contain attached single-letter prefixes ([Arabic script removed] and [Arabic script removed] ), and the prompt relies on the learner knowing that attached prefixes stay inside the word count without stating it. Also, [Arabic script removed] is missing the alif after ṣād in the rendered Uthmani script (it has a dagger alif/maddah indicator depending on font) — verify it renders cleanly on screen.

Proposed fix: Add a one-line counting hint ("Attached small letters like wa- and bi- count as part of the word they join") and verify the Uthmani rendering of [Arabic script removed] .

G-M09 | Medium (Editorial placeholder / hedging in learner-facing source box)

Location: Page 172 (ar-g06.u5.118, Unit 5, Lesson 18) and Page 185 (ar-g06.u5.120, Unit 5, Lesson 20)

Words at fault: "It does not print madkhalun and makhrajun. This course built those two from the rule, so check them."

Evidence: Both [Arabic script removed] (madkhal) and [Arabic script removed] (makhraj) are completely standard, dictionary-attested Modern Standard and Classical Arabic words (and appear in Hava 1899 and Hans Wehr). Telling Grade 6 learners to "check them" as if the course invented them undermines confidence unnecessarily.

Proposed fix: Either cite Hava/Hans Wehr directly for madkhalun and makhrajun, or remove the "so check them" caveat.

G-M10 | Medium (Typo in Arabic word [Arabic script removed] vowel mark)

Location: Page 185 (ar-g06.u5.120, Step 2), Page 187 (Step 4)

Words at fault: [Arabic script removed] (ayna al-makhraju?) and [Arabic script removed] (ayna al-maktabatu?)

Evidence: On pages 185 and 187, the mīm prefix in [Arabic script removed] and [Arabic script removed] is printed with a ḍamma ([Arabic script removed] , [Arabic script removed] ) instead of a fatḥa ([Arabic script removed] , [Arabic script removed] ).

Proposed fix: Change the ḍamma on [Arabic script removed] to fatḥa ([Arabic script removed] ) in both words: [Arabic script removed] and [Arabic script removed] .

Low Severity Findings

G-L07 | Low (Bracket reversal on [Correct answer] tags)

Location: Pages 141, 142, 147, 152, 156, 160, 187, 195, 197, 209, 210, 215, 216, 217, 221, 222, 223, 228, 229, 233, 234, 241

Words at fault: ]Correct answer[ / [answer Correct[

Evidence: Same RTL/LTR bidirectional rendering issue as G-L06 in Part 1.

Proposed fix: Wrap [Correct answer] in dir="ltr" in the review PDF build script.

G-L08 | Low (Minor Latin typo in qā'atun)

Location: Page 197 (ar-g06.u5 check A, Q4) and Page 202 (ar-g06.u5 check B, Q5)

Words at fault: gaatun instead of qāʿatun

Evidence: Letter q is printed as g on two check pages.

Proposed fix: Change gaatun to qāʿatun.

G-L09 | Low (Minor Latin typo in maṭbakhun)

Location: Page 199 (ar-g06.u5 check B, Q1)

Words at fault: [Arabic script removed] (matbakhun)

Evidence: Missing dot on [Arabic script removed] (printed as [Arabic script removed] : [Arabic script removed] instead of [Arabic script removed] ).

Proposed fix: Change [Arabic script removed] to [Arabic script removed] .

G-L10 | Low (Missing Arabic letters / dropped diacritics in table cells)

Location: Page 126 (ar-g06.u4.113, Step 2), Page 132 (ar-g06.u4.114, Step 2), Page 172 (ar-g06.u5.118, Step 2), Page 184 (ar-g06.u5.120, Step 2)

Words at fault: Dropped ā, ḥ, ṣ, ḍ, ṭ, ẓ, ʿ, ʾ in several rendered Latin cells and table labels (e.g., matbakhun, al-mişbāņu).

Proposed fix: Standardize the PDF export font to one with full ALA-LC/DIN glyph coverage.

G-L11 | Low (Duplicate Without a screen: Without a screen label)

Location: Pages 130, 136, 143, 149, 170, 176, 182, 188, 211, 218, 224, 230

Evidence: Same doubled heading label as G-L05 in Part 1.

Proposed fix: Deduplicate to Without a screen.

G-L12 | Low (Reversed Arabic/Latin parenthetical ordering in Unit 6 Investigation)

Location: Page 232 (ar-g06.u6 investigation, Step 2)

Words at fault: (ṭāwilati-aṭ taḥta bisāṭu-al ([Arabic script removed] Evidence: Bidirectional text scrambling makes the Arabic and Latin option text unreadable in the extracted/rendered line.

Proposed fix: Wrap each Arabic span in <span dir="rtl"> and each Latin transliteration in <span dir="ltr">.

Coverage

Pages of Part 2 read in full: pages 123 to 244 of 244 (Unit 4: Lessons 13–16, Investigation, Checks A & B, Summary; Unit 5: Lessons 17–20, Investigation, Checks A & B, Summary; Unit 6: Lessons 21–24, Investigation, Checks A & B, Summary).

This course is not approved for publication. Send Part 3 (pages 245–366) when ready.

## Part 3 (pages 245 to 366)

Part 3 Review Findings (ar-g06, pages 245–366)

Per your instructions, new issues are numbered continuing from G-H07, G-M11, and G-L13. Only Arabic or dotted-letter issues directly visible on the rendered pages are reported below.

High

G-H07 — Wrong verb prefix in Unit 8, Lesson 31 table (p. 300, ar-g06.u8.l31)

In the We do and we will table, the Arabic cell for sa-nanẓuru (we will look) reads [Arabic script removed] (sa-tanẓuru, you [m.] / she will look) instead of [Arabic script removed] (sa-nanẓuru).

Fix: Change [Arabic script removed] to [Arabic script removed] ([Arabic script removed] ) to match the transliteration, English meaning, and the na- rule taught directly below the table.

Medium

G-M11 — Awkward code-switching in Unit 8 Check B, Question 3 (p. 321–322, ar-g06.u8 check B)

Answer options mix Arabic and English mid-phrase (e.g., [Arabic script removed] (nanzuru) at a [Arabic script removed] (misbahun)), whereas the parallel question in Check A (p. 317) uses a complete Arabic sentence (nanẓuru ilā al-qalami).

Fix: Rewrite Check B Q3 options as full, natural Arabic sentences (e.g., [Arabic script removed] / nanẓuru ilā miṣbāḥin) matching the pattern taught in Lesson 31.

G-M12 — Site-wide Sources page included without ar-g06 scoping (pp. 337–346, /en/sources/)

The Sources used in the course section includes citations for unrelated courses (Islamic Studies 6–12, Hadith 6–11, Qur'an 6, Islamic History 6–7), including hadith reports (Sahih al-Bukhari 6245, 6020) not used in ar-g06.

Fix: Either add a clear banner stating that /en/sources/ covers all school courses, or include an ar-g06-only source list at the end of the course PDF.

Low

G-L13 — kabīrun / kabīratun omitted from Unit 7, Lesson 27 vocabulary table (pp. 260–263, ar-g06.u7.l27)

The Describing words in pairs table (p. 260) lists only qadīmun / qadīmatun, jadīdun / jadīdatun, and ṣaghīrun / ṣaghīratun, even though kabīrun / kabīratun is tested as a distractor on p. 262, required as the correct answer on p. 263, and mentioned in the Read more note on p. 261.

Fix: Add [Arabic script removed] (kabīrun) / [Arabic script removed] (kabīratun) to the table on p. 260.

G-L14 — Duplicated speaker labels in Podcast draft script (pp. 333–335, ar-g06 podcast)

Several turns show stacked or repeated labels (e.g., Guide / Guide, Learner / Guide / Guide) where layout formatting dropped a line break.

Fix: Clean up the speaker prefixes in podcast.yaml before recording.

Doubts / Items Requiring Source-File Verification

RTL/ligature corruption in the PDF export (pp. 349–366, vocabulary.yaml): In the rendered vocabulary table, Arabic words frequently show reversed or split letters (e.g., [Arabic script removed] for [Arabic script removed] , [Arabic script removed] for [Arabic script removed] ). This appears to be a PDF RTL-rendering/extraction artifact rather than necessarily an error in vocabulary.yaml, so no new finding ID was assigned. Verify directly in the source YAML and live web build.

Missing Arabic cell for bi-jānibi (p. 254): The table cell appears blank in text extraction; confirm on the live page that [Arabic script removed] renders cleanly.

Minor vowel-mark check (pp. 296, 307, 331): Spot-check [Arabic script removed] (to confirm [Arabic script removed] rather than [Arabic script removed] and [Arabic script removed] rather than [Arabic script removed] ) and the final kasra on [Arabic script removed] in the Lesson 32 / Exhibition model tours directly in the YAML files.

Whole-Course Counts by Severity (ar-g06, Parts 1–3)
Severity Parts 1 & 2 Part 3 (new) Total
High (G-H01–G-H07) 6 1 7
Medium (G-M01–G-M12) 10 2 12
Low (G-L01–G-L14) 12 2 14
Total 28 5 33

Pages read in full: 366 of 366 pages (Part 3: pages 245–366, all 122 pages read).

Approval status: Not approved — this remains an AI-assisted draft awaiting human Arabic teacher/scholar review and source-YAML verification of the flagged Arabic strings.

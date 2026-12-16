# Gemini's review of Hadith 6 (hd-g06), 16 December 2026

An AI review, not a review by a person. Gemini was asked not to approve the course, and did not.

- Reviewer: Gemini (Google), in the founder's own Chrome; the mode shown was "Hydrogen".
- One chat in the founder's account, 16 December 2026 (its address is private and is not recorded here).
- Review copy: the whole course as one PDF of 345 pages (`school/tools/review-pdf.mjs`; never committed), sent
  in three parts in the one chat (pages 1 to 115, 116 to 230, 231 to 345). At the end it said: "I have read all
  345 of 345 pages in full".
- The request is in `review-log.json` (`request`).
- Below are its three answers as the page gave them. Part 1 was copied from the page in overlapping pieces and
  joined by script. Honorific signs and Arabic script are
  replaced by a marker.

---
## Part 1 (pages 1 to 115)

Here is the strict review of Part 1 (pages 1–115) of Hadith 6: Who said it, and what does it ask?.

I cannot approve the course or confirm religious accuracy on anyone's behalf. Notably, the course's own review policy states that no teacher or scholar has reviewed it and that AI reviews alone govern publication; that itself is flagged below as a governance and accuracy concern.

Confirmed problems and doubts are separated. IDs are grouped by category (G-H Hadith/Qur'an, G-F Facts, G-S Sunni scholarship, G-A Age-fit/safeguarding/clarity, G-P Pedagogy/assessment, G-C Internal consistency) and numbered continuously for Part 1.

Confirmed Problems
1. Hadith and Qur'an

G-H01 | High

Location: Unit 3, Lesson 10 (hd-g06.u3.l10, p. 97) and Unit 3 Investigation (hd-g06.u3 investigation, p. 113) — Qur'an 2:285 Arabic text

Words at fault: In the Uthmani text of 2:285, the PDF rendering on p. 97 is garbled/corrupted in the OCR/font layer ([Arabic script removed] ), and on p. 113 it is severely scrambled ([Arabic script removed] ...).

Evidence: Comparing p. 97 against p. 113 shows the exact same verse (2:285) rendered with broken glyphs/reordered Arabic letters on p. 113 (likely a PDF font-embedding or RTL shaping failure in the build pipeline). For a course that commits to showing the "frozen Tanzil text... unchanged"
, publishing garbled Qur'anic Arabic is a serious defect.   
hd-g06-review-part1.pdf

Proposed fix: Audit the PDF/HTML font embedding and RTL rendering for all Qur'anic Arabic blocks (specifically re-rendering 2:285 and checking 33:21 as well) using a standard Unicode-safe Uthmani font before publication.

G-H02 | Medium

Location: Unit 1, Lesson 3 (hd-g06.u1.l3, p. 23) — Sahih al-Bukhari 3 description

Words at fault: "In our words: The beginning of revelation, and how Khadijah reassured Prophet Muhammad: she said, with an oath, that Allah would never disgrace him, and reminded him of what he did for other people."

Evidence: Sahih al-Bukhari 3 is a long narration about the beginning of revelation (Cave of Hira, Jibril's embrace, Iqra', returning home trembling, Khadijah's reassurance, and the meeting with Waraqah ibn Nawfal). Reducing the entire report to one sentence omits the core event of the revelation itself and slightly narrows "what he did for other people" without mentioning the specific traits Khadijah lists (upholding ties of kinship, helping the poor/destitute, hosting guests, supporting those afflicted by calamity). For a course that later insists a fair retelling must keep every part and not drop things (Unit 1, Lesson 4), its own summary of Bukhari 3 is very selective.

Proposed fix: Either label the summary explicitly as "From Sahih al-Bukhari 3 (the reassurance)" so learners know it is an excerpt, or give a concise overview that mentions the first revelation in Hira and Waraqah ibn Nawfal alongside Khadijah's reassurance.

G-H03 | Medium

Location: Unit 2, Lesson 8 (hd-g06.u2.l8, p. 70) — Sahih al-Bukhari 50 summary

Words at fault: "The answer on islam is to worship Allah and join nothing with Him, to pray, to give the required zakat and to fast in Ramadan. Hajj is not named here."

Evidence: In standard editions of Sahih al-Bukhari (Book 2, Hadith 50), the answer on islam is indeed worship of Allah without associating partners, establishing prayer, paying obligatory zakat, and fasting Ramadan—without mentioning Hajj. However, the source box immediately above it (p. 70) summarises Bukhari 50 as saying "speaks of some signs" and does not give the actual signs, while p. 58 and p. 70 both leave out that in Bukhari 50 the Prophet also mentions the five things known only to Allah (citing Qur'an 31:34). That omission is fine if noted, but the text should explicitly state that the source box is a short overview rather than a complete paraphrase.

Proposed fix: Add a note under the source boxes for long reports (Muslim 8, Bukhari 3, Bukhari 50) stating: "Short overview of a longer report."

G-H04 | Low

Location: Unit 1, Lesson 1 (hd-g06.u1.l1, p. 10) — Sahih al-Bukhari 6018 summary

Words at fault: "In our words: Whoever believes in Allah and the Last Day should not harm a neighbour, should be generous to a guest, and should say what is good or stay silent."

Evidence: In Bukhari 6018 (Book 78, Hadith 48 / USC-MSA 6018), the order is: (1) speak good or remain silent, (2) honour/be generous to the neighbour (in some narrations "not harm" is in 6018 or parallel 6019/6475). In Bukhari 6018, the Arabic explicitly says wa man kana yu'minu billahi wal-yawmil-akhiri fala yu'dhi jarahu ("let him not harm his neighbour"), falyukrim dayfahu ("let him honour his guest"), falyaqul khayran aw liyasmut ("let him say what is good or keep silent"). That matches the course's order and meaning accurately. However, the course consistently uses the phrase "In our words" without specifying which standard numbering edition it follows (Darussalam vs. Fath al-Bari vs. USC-MSA), even though p. 17 warns: "Some editions count reports in other ways."

Proposed fix: State the numbering edition used across the course (e.g., Darussalam/Sunnah.com numbering) once on the Course page and in the Sources section.

2. Facts

G-F01 | Medium

Location: Course page (hd-g06, p. 3) and For parents and teachers (hd-g06 adults' guide, p. 7) — Review status

Words at fault: "The museum's founder decided that a course is published once two other AI systems, ChatGPT and Gemini, have each reviewed the whole of it and every problem they rated medium or worse has been corrected or answered. No teacher or scholar has to approve it first, and none has reviewed it."

Evidence: While transparent, publishing a religious education course for 11-to-12-year-olds with zero human scholarly or pedagogical review is a substantial quality and trust risk. AI models can miss subtle theological nuances, edition discrepancies, or child-safeguarding blind spots.

Proposed fix: Retain the honest disclosure while the draft is in review, but strongly reconsider the publication gate: require at least one qualified Sunni scholar and one Grade 6 educator to sign off before publishing to children.

3. Sunni Scholarship

G-S01 | Low

Location: Unit 2, Lesson 7 (hd-g06.u2.l7, p. 64) — Definition of zakat

Words at fault: "Word zakat means a set share of wealth that is given, for example to people in need."

Evidence: Accurate as a beginner summary, though Sunni schools define zakat as an obligatory annual charity (fard) due on specific types of wealth above a threshold (nisab), distributed to the eight Qur'anic categories (9:60). Saying "for example to people in need" avoids wrongly restricting it to the poor only, which is good.

Proposed fix: Minor improvement—add "by those who have enough" or "when wealth reaches a set amount" so 11-year-olds do not assume every child owes zakat on pocket money.

4. Suitability for Ages 11–12, Clarity, Tone, Safeguarding

G-A01 | Low

Location: Course page / Contents (pp. 1–2) and lesson headers throughout Part 1

Words at fault: Typographical/extraction glitches in the PDF table of contents (0. Unit 1 check, form B, 10. Unit 5, Lesson 17, 12. Unit 6, Lesson 24, '0. Unit 8, Lesson 32, etc.) and broken glyph `` in file paths (hdg06/lessons/l11.yaml, pp. 102, 108, 113).

Evidence: Clearly visible in the PDF text. Does not affect online HTML directly if it is a PDF-generation issue, but affects the Print Pack / Review PDF readability.

Proposed fix: Fix the list numbering/CSS and character encoding in the PDF build script.

G-A02 | Positive Safeguarding Note (No Defect)

Unit 1, Lesson 4 (hd-g06.u1.l4, p. 31) explicitly addresses "When silence is wrong" ("Speak up to get help... Tell a trusted adult straight away. You do not need proof first.") and Unit 3, Lesson 12 (hd-g06.u3.l12, p. 110) addresses bullying/exclusion over beliefs. No task in Part 1 asks a child for private personal details. Both are strong, age-appropriate safeguarding inclusions.

5. Teaching and Assessment

G-P01 | Medium

Location: Unit 1, Lesson 3 (hd-g06.u1.l3, p. 25) — Step 4, "Mend a sentence"

Words at fault: Correct answer feedback and question stem: "A card says: 'Al-Bukhari told Prophet Muhammad that Allah would never disgrace him.' Which sentence repairs it?"

Evidence: The distractor "All three said it together, since all three are linked to this one report" is somewhat implausible ("silly option"), making elimination trivial rather than diagnostic of the actual misconception (confusing compiler, narrator, and speaker).

Proposed fix: Replace that distractor with a realistic misconception, such as "Al-Bukhari passed it on from Khadijah, who wrote it down in her collection."

G-P02 | Medium

Location: Unit 2, Lesson 6 (hd-g06.u2.l6, p. 60) — Step 4, "Why does your choice help?"

Words at fault: Option 1: "The asker is shown to know more than the others." vs. [Correct answer]: "The listeners hear what was asked and what was answered."

Evidence: A two-option question where the wrong option is visibly self-centered ("shown to know more") gives the answer away immediately.

Proposed fix: Add a plausible third distractor, e.g., "The teacher does not need to repeat the rule later in the week."

G-P03 | Low

Location: Unit 1, Lesson 4 (hd-g06.u1.l4, p. 29) and Lesson 4 summary (p. 33)

Words at fault: "By the end you can retell a report in my own words, keeping every part and adding none."

Evidence: Pronoun shift from "you" to "my" ("you can retell... in my own words"). Appears in both the lesson header (p. 29), the end screen (p. 33), and the Unit 1 summary (p. 47).

Proposed fix: Change "in my own words" to "in your own words" across all three locations.

6. Internal Consistency

G-C01 | Low

Location: Unit 1, Lesson 1 (hd-g06.u1.l1, p. 14) — "Without a screen"

Words at fault: "Write one label on each: ... and 'Sahih Muslim, number 
8
′
′
8
′′
"

Evidence: Stray LaTeX/formatting artifact ($8^{\prime\prime}$) instead of plain 8".

Proposed fix: Replace with plain "Sahih Muslim, number 8".

G-C02 | Low

Location: Multiple pages (pp. 10, 12, 13, 14, 17, 23, 24, etc.)

Words at fault: The honorific sallallahu alayhi wa sallam ([Arabic script removed] ) appears cleanly in Arabic on pp. 102–115, but is dropped/rendered as blank space in the PDF text layer on earlier pages (e.g., pp. 10–99).

Evidence: Inconsistently rendered between Units 1–3a and Units 3b–3c (likely a font or ligature issue in the PDF generator).

Proposed fix: Ensure the honorific ligature renders consistently across all pages in both HTML and PDF exports.

Doubts (Needs Human Scholar / Source Verification)

G-H05 | Doubt

Location: Unit 1, Lesson 2 (hd-g06.u1.l2, p. 18) — Sahih Muslim 8

Words at fault: "Number 8. It is the first report of that book."

Evidence: In Sahih Muslim, the Kitab al-Iman (Book of Faith) begins with hadith 8 in the Darussalam / Sunnah.com numbering (because 1–7 are in the Muqaddimah / Introduction in some editions), whereas in Fu'ad 'Abd al-Baqi's numbering Kitab al-Iman starts at #1 (the Hadith of Jibril is #8 in Muslim, specifically #1 of Book 1 after the introduction? No—in Abd al-Baqi, the Introduction is not numbered with the main hadith sequence, so Kitab al-Iman starts at hadith 8a / #1 depending on whether the Muqaddimah narrations are counted). I am unsure which edition the museum follows without checking its Sources appendix (in Part 3).

Proposed fix: Verify against the museum's stated edition and clarify if needed ("number 8 in this numbering; the first report of the Book of Faith").

Pages Read

I read pages 1 to 115 of Part 1 (hd-g06-review-part1.pdf) in full. Ready for Part 2 whenever you send it.

## Part 2 (pages 116 to 230)

Here is the strict review of Part 2 (pages 116–230) of Hadith 6: Who said it, and what does it ask?, continuing the category prefixes and ID numbering from Part 1 (G-H Hadith/Qur'an, G-F Facts, G-S Sunni scholarship, G-A Age-fit/safeguarding/clarity, G-P Pedagogy/assessment, G-C Internal consistency).

Confirmed Problems
1. Hadith and Qur'an

G-H06 | High

Location: Unit 6, Lesson 23 (hd-g06.u6.l23, p. 222) — Qur'an 49:12 Arabic text

Words at fault: The Uthmani Arabic text of Qur'an 49:12 (Surah Al-Hujurat) is severely garbled and reordered in the PDF text layer ([Arabic script removed] ... [Arabic script removed] ... [Arabic script removed] ...).

Evidence: Same root defect as G-H01 in Part 1, now affecting a second verse (49:12). In contrast, 2:285 (pp. 116, 120), 98:5 (p. 185), 33:70–71 (p. 209), and 50:18 (p. 215) appear clean in the text layer.

Proposed fix: Re-verify and fix the PDF/HTML font embedding and RTL text shaping for Qur'an 49:12 alongside 2:285 so the frozen Tanzil text renders identically and legibly everywhere.

G-H07 | Low

Location: Unit 5, Lesson 17 (hd-g06.u5.l17, p. 166) — Sahih al-Bukhari 1 vs. 54

Words at fault: Bukhari 1 is summarised as "whoever migrated for something of this world, or to marry, their migration was for that", while Bukhari 54 includes "for Allah and His Messenger" before "something of this world, or to marry".

Evidence: Accurate in matching the well-known distinction between the wording of Bukhari 1 and Bukhari 54 in standard editions (Bukhari 1 omits the first clause "for Allah and His Messenger" in some printed editions/USC-MSA, while Bukhari 54 includes it). Because p. 170 explicitly asks "Which one did you read the full example from?" and answers "number 54", the text is internally aware of the difference—no error, just worth keeping the note explicit so readers do not assume the two narrations are word-for-word identical.

Proposed fix: Optional minor clarity edit on p. 166 noting that Bukhari 1 and 54 have slightly different wording in the example.

2. Suitability for Ages 11–12, Clarity, Tone, Safeguarding

G-A03 | Low

Location: Unit 5, Lesson 17–20 (hd-g06.u5.l17–l20), Unit 6, Lesson 21–24 (hd-g06.u6.l21–l24), and Unit 4, Lesson 13–16 (hd-g06.u4.l13–l16) — Record/file IDs and URLs

Words at fault: Several PDF headers show l113.yaml, 114.yaml, 115.yaml, 116.yaml, l117.yaml, 118.yaml, 119.yaml, 120.yaml, 121.yaml, 122.yaml instead of l13.yaml–l22.yaml (an OCR/font misread of l as 1 in the source extraction or template), whereas pp. 221 and 226 show l23.yaml and l24.yaml properly.

Evidence: Clearly a typography/extraction artifact (lower-case l rendered or read as 1), similar to the TOC numbering glitches noted in G-A01.

Proposed fix: Use a visually distinct monospace font for file paths and record IDs in the review PDF.

G-A04 | Positive Safeguarding Note (No Defect)

Unit 4, Lesson 15 (hd-g06.u4.l15, p. 142) handles anxiety about the Hour gently ("If something you heard or saw is bothering you, tell a trusted adult"), Unit 5 investigation (hd-g06.u5, p. 193) explicitly restricts the intention diary to "only made-up people. Do not write anything about yourself or anyone you know", and Unit 6, Lessons 21–24 (pp. 210–211, 217, 223, 229) consistently reinforce that silence and "not backbiting" never override reporting harm or danger to a trusted adult.

3. Teaching and Assessment

G-P04 | Low

Location: Unit 4, Lesson 16 (hd-g06.u4.l16, p. 148) — Step 4, "Try another example"

Words at fault: "A pupil says, 'Only the things in this report matter. Being kind to a guest is not in it, so it is not part of being a Muslim.'"

Evidence: Clean, age-appropriate transfer question tying back to Unit 1 (Bukhari 6018). No defect—good vertical spiral across units.

4. Internal Consistency

G-C03 | Low

Location: Unit 4 investigation (hd-g06.u4, p. 150)

Words at fault: [Correct answer] "The report of Jibril: Sahih al-Bukhari, number $50"$

Evidence: Same stray LaTeX math-mode formatting artifact ($50"$) seen in Part 1 (G-C01: $8^{\prime\prime}$).

Proposed fix: Replace with plain "The report of Jibril: Sahih al-Bukhari, number 50".

G-C04 | Low

Location: Unit 5 summary (hd-g06.u5, p. 204) — "Words from this unit"

Words at fault: The word intention is defined four separate times in the same glossary list (pp. 204–205).

Evidence: Appears identically four times, clearly auto-aggregated from the four lessons (l17, l18, l19, l20) without deduplicating the unit summary list.

Proposed fix: Deduplicate the "Words from this unit" glossary on Unit 5 summary so intention appears once.

G-C05 | Low

Location: Unit 5 summary (hd-g06.u5, p. 205) — "Questions to come back to"

Words at fault: "What two things does Sahih Muslim 2564 say Allah looks at?" (question 3) and "Which two things does Sahih Muslim 2564 name that Allah looks at?" (question 7).

Evidence: Near-duplicate retrieval question appearing twice on the same summary page.

Proposed fix: Remove or merge the duplicate question.

G-C06 | Low

Location: Unit 4–6 pages (pp. 125–230)

Words at fault: The honorific sallallahu alayhi wa sallam ([Arabic script removed] ) is dropped/blank in the PDF text layer throughout Units 4, 5, and 6a (pp. 125–214), then appears cleanly again in l23 (p. 222).

Evidence: Continuation of G-C02. Likely tied to how the PDF generator embeds Arabic ligatures on specific pages.

Proposed fix: Fix the ligature/font embedding uniformly across all pages.

Doubts (Needs Human Scholar / Source Verification)

None new in Part 2. The core hadith texts used here (Muslim 8, Bukhari 50, Bukhari 1/54, Muslim 2564, Bukhari 6491, Bukhari 6018, Bukhari 10, Muslim 2589, Bukhari 6094) are all mainstream Sunni canonical narrations cited accurately in summary form, pending the final edition-numbering confirmation from Part 3's Sources appendix.

Pages Read

I read pages 116 to 230 of Part 2 (hd-g06-review-part2.pdf) in full. Ready for Part 3 whenever you send it.

## Part 3 (pages 231 to 345)

Here is the strict review of Part 3 (pages 231–345) of Hadith 6: Who said it, and what does it ask?, continuing the category prefixes and ID numbering from Parts 1 and 2 (G-H Hadith/Qur'an, G-F Facts, G-S Sunni scholarship, G-A Age-fit/safeguarding/clarity, G-P Pedagogy/assessment, G-C Internal consistency).

Confirmed Problems (Part 3)
1. Hadith and Qur'an

G-H08 | Medium

Location: Sources appendix (p. 341) — Sahih Muslim entry

Words at fault: "Sahih Muslim — One report cited by number and described in the school's own words."

Evidence: The course cites three reports from Sahih Muslim, not one: Muslim 8 (Umar ibn al-Khattab), Muslim 2564 (Abu Hurayrah, pp. 334, 340), and Muslim 2589 (Abu Hurayrah, pp. 233, 240, 334, 340).

Proposed fix: Update the description to "Three reports cited by number and described in the school's own words" (or "Reports cited by number..." to match Sahih al-Bukhari above it).

G-H09 | Low

Location: Unit 7, Lesson 25 (hd-g06.u7.l25, p. 251) vs. Lesson 27 (hd-g06.u7.l27, p. 262) — Sahih al-Bukhari 1 vs. 54

Words at fault: Cleanly handled in Part 3—Lesson 27 (p. 262) explicitly contrasts the two chains (Sufyan → al-Humaydi vs. Malik → Abdullah ibn Maslamah, meeting at Yahya ibn Sa'id) and explicitly notes that number 54 includes the sentence "whoever migrated for Allah and His Messenger" while number 1 does not. No defect in Part 3.

2. Facts, Dates, Names, and Sources

G-F01 | Medium

Location: Sources appendix (p. 337) — Qur'an passages list

Words at fault: "97 verses copied unchanged from the museum's records at commit 6dc1c38c6c3."

Evidence: The bulleted list immediately above it names only 8 verses used in Hadith 6 (2:285, 17:36, 33:21, 33:70–71, 49:6, 49:12, 50:18, 98:5). The "97 verses" figure, the Pickthall 1930 comparison listing 1:4, 2:125, 4:135, 5:6, 12:90, 28:26, 49:11, 83:3, and 103:2 (p. 341), the Tafsir Ibn Kathir / Ma'arif al-Qur'an verse lists (p. 342), and the Quranic Arabic Corpus note for "lesson 24: that the Arabic verb in Qur'an 48:1 can mean to open as well as to give victory" (p. 342) are all shared site-wide register text from other courses rather than Hadith 6 (where Lesson 24 is on Bukhari 6094, truthfulness and lying).

Proposed fix: Either label the Sources appendix clearly as a site-wide register covering all courses (so reviewers do not expect every verse to appear in Hadith 6), or filter the rendered appendix per course so Hadith 6 lists only its own sources.

G-F02 | Low

Location: Sources appendix (p. 341) — The Meaning of the Glorious Koran (Pickthall 1930)

Words at fault: "In the public domain in the United States since 1 January 2026, and in countries where copyright lasts for the author's life plus 80 years or less."

Evidence: Pickthall died in 1936, so life+70 expired on 1 January 2007 and life+80 expired on 1 January 2017 (not 2026), while 1930 works entered the US public domain on 1 January 2026 under the 95-year rule. The statement is factually accurate for 2026.

3. Suitability for Ages 11–12, Clarity, Tone, Safeguarding

G-A05 | Low

Location: Unit 7–8 file/record headers (pp. 249, 255, 261, 267, 290, 296, 301, 307)

Words at fault: Same OCR/font artifact as G-A03: l25.yaml–l32.yaml appear as 125.yaml–132.yaml, and hd-g06.u7.l25–hd-g06.u8.l32 appear as hd-g06.u7.125–hd-g06.u8.132.

Proposed fix: Use a visually distinct monospace font for file paths and record IDs in the review PDF.

G-A06 | Positive Safeguarding Note (No Defect)

Unit 6 investigation (pp. 232–235), Unit 6 checks A & B (pp. 236–243), Unit 8 Lesson 32 (p. 309), the final exhibition (pp. 329–330), and the podcast script (p. 334) consistently and clearly reinforce that silence and "not backbiting" never apply when someone is being hurt or is in danger, and that a pupil must tell a trusted adult straight away even without proof or if asked to keep it secret.

4. Internal Consistency

G-C07 | Low

Location: Unit 8, Lesson 31 (p. 301) through Podcast (p. 335) vs. earlier pages (pp. 249–300)

Words at fault: The honorific sallallahu alayhi wa sallam ([Arabic script removed] ) continues to be dropped/blank in the PDF text layer on most lesson and summary pages (e.g., pp. 250, 256, 267, 268, 272, 273, 295, 302, 308, 312, 315, 324), then appears cleanly in the Podcast script (pp. 332–335) and Sources appendix (pp. 338–340).

Evidence: Continuation of G-C02 and G-C06. Likely tied to how the PDF generator embeds Arabic ligatures on specific pages/templates.

Proposed fix: Fix the ligature/font embedding uniformly across all pages.

G-C08 | Low

Location: Unit 8 Lesson 29 (hd-g06.u8.l29, p. 295), Lesson 30 (p. 300), Unit 8 summary (p. 324)

Words at fault: Stray punctuation/word ordering in the PDF text layer around dropped Arabic honorifics (e.g., p. 270: "That saying is false. Prophet Muhammad / If you choose this / never said anything like it."; p. 273: warn that whoever tells lies about him should expect a / place in the Fire; p. 295: says / that whoever believes...).

Proposed fix: Cleanly re-export the PDF once the Arabic ligature font issue is resolved so line breaks and inline text stay aligned.

G-C09 | Low

Location: Unit 6 check B (p. 243) — "Finished?" footer

Words at fault: "Try the second set when you are ready."

Evidence: Check B is the second set (same minor boilerplate copy-paste seen on earlier Unit Check B pages).

Proposed fix: Change Check B's footer to "You have finished both sets." or "Go back to the unit summary when you are ready."

Doubts (Needs Human Scholar / Source Verification)

Sahih al-Bukhari 6094 (p. 339): The Sources appendix itself notes an open scholarly check: "The chain names only Abdullah, understood to be Abdullah ibn Masud: a scholar should confirm it."

Sahih Muslim 8 (p. 338): The Sources appendix flags a known mismatch in the upstream museum knowledge graph (islam.museum quotes words from a shorter Abu Hurayrah report beside a summary of Umar's report). The course lessons correctly follow Umar's longer narration and do not use the mismatched wording.

Whole-Course Severity Counts (Parts 1–3, pp. 1–345)
Severity Count Finding IDs
Critical 0 —
High 2 G-H01 (Qur'an 2:285 garbled RTL), G-H06 (Qur'an 49:12 garbled RTL)
Medium 2 G-H08 (Sources appendix says "One report" for Sahih Muslim instead of three), G-F01 (Site-wide Sources appendix mixed into Hadith 6 without scoping label)
Low 12 G-H07, G-A01, G-A03, G-A05, G-C01, G-C02, G-C03, G-C04, G-C05, G-C06, G-C07, G-C08, G-C09 (note: G-C02, G-C06, and G-C07 track the same PDF Arabic-ligature drop across Parts 1–3; G-A03 and G-A05 track the same l→1 monospace font artifact)
Total 16 (across all three parts; positive safeguarding notes G-A04, G-A06 and non-defect pedagogy note G-P04 excluded from defect count)
Pages Read

Across the three parts, I have read all 345 of 345 pages in full (Part 1: pages 1–115; Part 2: pages 116–230; Part 3: pages 231–345). Zero pages were skipped or unread.

## Follow-up: the changed passages, sent as text in the same chat

I see no problems of medium severity or worse in these four additions. Each is accurate, mainstream Sunni in framing, age-appropriate for Grade 6 (ages 11–12), and avoids issuing personal rulings:

Lesson 19 (Sahih al-Bukhari 7501, Abu Hurayrah): Accurately states the core point of the narration—an intended bad deed is not recorded unless carried out, and leaving it for Allah's sake earns a good deed—without overstating or dropping the condition ("for Allah's sake").

Lesson 9 (Decree / qadar and Qur'an 76:3): Sound, balanced mainstream Sunni framing. Affirming human responsibility alongside belief in the decree (qadar), clarifying that decree does not mean Allah approves of harm, and pointing to scholars for deeper explanation—paired with Qur'an 76:3 (guiding to the way, whether grateful or ungrateful)—is appropriate for this age group and avoids fatalism.

Lesson 11 (Sahih Muslim 35 — branches of iman): Accurately reflects the well-known narration (iman has seventy-odd or sixty-odd branches, with removing harm from the road as one of them) and cleanly explains why other reports use iman in a broader sense than the six beliefs listed in the hadith of Jibril.

Lesson 23 (Exception to backbiting, Qur'an 4:148, and distinction from face-to-face mocking): Mainstream Sunni scholarship recognizes exceptions to ghibah (backbiting) when informing someone who can stop a wrong or protect a person from harm. Pairing this with Qur'an 4:148 and distinguishing absent ghibah from mocking someone to their face keeps the terminology clear and reinforces safeguarding.

As requested, this is a review of those specific changes only—not an approval of the course.

# Gemini's review of Islamic Studies 5 (is-g05), 16 December 2026

An AI review, not a review by a person. Gemini was asked not to approve the course.

- Reviewer: Gemini, in the founder's own Chrome; the model shown was "Hydrogen".
- Review copy: the whole course as one PDF of 379 pages (`school/tools/review-pdf.mjs`; never committed).
- Read all 379 pages after two follow-ups. A confirmation pass on the revised PDF covered Units 4 to 6, the adults' guide, the podcast and the refreshers.
- Private chat addresses are removed and any typed Arabic script in the answer is replaced with [Arabic].

The log numbers the confirmation pass findings with -c: F-C01-c, F-C02-c, F-C03-c.

<!-- is-g05 review by Gemini; model shown in the chat window: "Hydrogen" (mode menu: "Everyday help 4 Hydrogen"). Three passes in one chat, as shown on the page, unaltered. -->

<!-- pass 1 -->

I am performing a strict pre-human review of the draft Grade 5 Islamic Studies course (is-g05, "Guidance and good deeds") for Islam Museum School (school.islam.museum).

Important Coverage Note: I have read 327 of 379 pages in full across is-g05-part1.pdf (pp. 1–127), is-g05-part2.pdf (pp. 128–254), and is-g05-part3.pdf (pp. 255–327). The remaining 52 pages of is-g05-part3.pdf (pages 328–379, containing the rest of the Podcast draft script, the Sources list, and the AI Pictures list) were not extracted as readable text in the document provided here, so I cannot review them.

This response is a review report only and does not approve the course.

Summary of Findings by Severity

Critical: 2

High: 7

Medium: 9

Low: 6

Detailed Findings
Critical

F-01 | Severity: Critical

Location: Course page & Lesson 11, Step 2 (is-g05.u3.l11 / p. 101–102); Lesson 12, Step 2 (is-g05.u3.l12 / p. 107); Unit 3 Checks (is-g05.u3 / pp. 115, 119); Unit 6 Checks (is-g05.u6 / pp. 232, 236).

What is wrong: Corrupted/garbled Arabic Qur'an text in rendered PDF extraction layers. For example, on p. 107 (Qur'an 2:136), the Uthmani text appears fragmented and out of order ([Arabic]...); similarly on pp. 115 (33:21), 119 (3:159), 126 (2:183), 232 (2:267), 236 (76:8–9), and 243 (4:58, 16:90).

Evidence: In the provided PDF text layers, the Arabic script for these verses is heavily corrupted/misordered compared to the standard Tanzil Uthmani text (e.g., 2:183 reads [Arabic] instead of [Arabic]...). Even if this is a PDF font-encoding artifact rather than an HTML source bug, any learner printing the PDF or copying from it gets broken Qur'an text.

Proposed fix: Verify the live HTML source against the frozen Tanzil Uthmani text. Fix the PDF build pipeline's Arabic font embedding/shaping (using HarfBuzz/RTL-aware rendering) so that every Qur'anic verse renders intact and copy-pastes cleanly.

F-02 | Severity: Critical

Location: Unit 2, Lesson 6, Step 2 (is-g05.u2.l6 / p. 56) & Unit 2 Check B, Q3 (is-g05.u2 check B / p. 80).

What is wrong: "Appoint for me a henchman from my folk, Aaron, my brother." (Qur'an 20:29–30, Pickthall 1930).

Evidence: In modern English for a 10–11-year-old, "henchman" strongly means a villain's hired thug or criminal sidekick. The lesson adds a tiny note saying "The word henchman here means a helper", which is not enough to prevent confusion or shock when the child reads the bolded verse translation.

Proposed fix: Replace Pickthall's archaic word "henchman" with a parenthetical gloss or modern note directly inline, or use a clearer public-domain/modern-friendly translation for wazīran (e.g., "a helper / minister from my family"), while noting the Pickthall wording if strict consistency is required.

High

F-03 | Severity: High

Location: Unit 1, Lesson 1, Step 2 (is-g05.u1.l1 / p. 11) & Lesson 2, Step 2 (is-g05.u1.l2 / p. 17).

What is wrong: Qur'an 16:36 quotes "Do but travel in the land and see the nature of the consequence for the deniers!" and "error had just hold".

Evidence: Archaic Pickthall phrasing ("just hold", "deniers!") is dense for 10–11-year-olds reading alone, and the end of the verse introduces a heavy tone of judgment/punishment that the lesson's explanation ("We do not use this verse to judge anyone today") does not adequately unpack for a child.

Proposed fix: Add a plain-English glossary note for "error had just hold" and "consequence for the deniers," or excerpt only the first half of 16:36 ("And verily We have raised in every nation a messenger...") to match the Grade 5 learning objective.

F-04 | Severity: High

Location: Unit 1, Lesson 4, Step 3 (is-g05.u1.l4 / p. 31–32).

What is wrong: Sorting task asks: "Which of these names are in verses 6:84 to 6:86?" and lists "Prophet Muhammad" as "Not in these verses".

Evidence: Pedagogically, asking a 10-year-old to put "Prophet Muhammad" into a box labelled "Not in these verses" is technically accurate for 6:84–86, but creates a high risk of a child remembering "Muhammad is not named in the Qur'an" if they skim.

Proposed fix: Add an explicit clarifying note in the feedback: "These three verses do not include his name, though other surahs in the Qur'an do name him."

F-05 | Severity: High

Location: Unit 2, Lesson 7, Step 2 (is-g05.u2.l7 / p. 62).

What is wrong: The lesson does not actually display Qur'an 38:44 (neither Arabic nor English). It only says: "Verse 44 of Surah Sad ends with praise for him... You can read the whole verse with a grown-up."

Evidence: Every other lesson in the course shows the Tanzil Arabic text and Pickthall translation. Omitting the verse here forces a child reading alone to take the summary on trust—contradicting the course's own rule of "Say only what the verse says" and checking sources directly.

Proposed fix: Include at least the praised closing clause of 38:44 ([Arabic]) with translation, and briefly explain why the first half of the verse (about the bundle of grass/oath) is left for older grades.

F-06 | Severity: High

Location: Unit 4, Lesson 13, Step 2 (is-g05.u4.l13 / p. 126) & Lesson 14, Step 2 (is-g05.u4.l14 / p. 133).

What is wrong: Pickthall translation of 2:183 uses "that ye may ward off (evil)".

Evidence: In Lesson 14, the entire concept of taqwa is reduced to "taking care to keep away from what is wrong". While safe for children, "ward off (evil)" is a narrow rendering of tattaqūn that omits God-consciousness/mindfulness of Allah (which the glossary word taqwa does mention).

Proposed fix: Keep the glossary definition ("remembering Allah and taking care to keep away from what is wrong") prominent inside the "What this verse says" box, not just as a side vocabulary word.

F-07 | Severity: High

Location: Unit 4, Lesson 16, Step 2 (is-g05.u4.l16 / p. 145).

What is wrong: Qur'an 2:184 includes Pickthall's "for those who can afford it there is a ransom: the feeding of a man in need".

Evidence: In Sunni fiqh, the interpretation of wa 'alā alladhīna yuṭīqūnahu differs (whether it was abrogated by 2:185 or applies to those who can only fast with extreme hardship/old age/chronic illness). The lesson summarizes it simply as "in some cases" without explicitly saying recognised Sunni scholars differ on who this applies to.

Proposed fix: Add a brief sentence: "Sunni scholars differ on exactly who this feeding option applies to today; grown-ups can ask a scholar or trusted teacher about their family's situation."

F-08 | Severity: High

Location: Unit 6, Lesson 21, Step 2 (is-g05.u6.l21 / p. 206).

What is wrong: Qur'an 9:60 lists "those whose hearts are to be reconciled, and to free the captives and the debtors".

Evidence: None of these phrases ("hearts to be reconciled", "captives", "debtors", "wayfarer") are explained for a 10–11-year-old reading alone.

Proposed fix: Add a short plain-language explanation of the eight categories (or note that these are eight groups named in the verse, including people who owe money they cannot pay back and travellers far from home).

F-09 | Severity: High

Location: Unit 7, Lesson 25, Step 2 (is-g05.u7.l25 / p. 243–244) & Lesson 28 (is-g05.u7.l28 / p. 262).

What is wrong: Qur'an 16:90 includes Pickthall's "forbiddeth lewdness and abomination and wickedness".

Evidence: The words "lewdness" and "abomination" are both archaic and inappropriate/confusing for 10–11-year-olds reading independently without an adult to explain them.

Proposed fix: Add a simple gloss directly beneath the verse explaining that those words mean "shameful, harmful, and wrong actions."

Medium

F-10 | Severity: Medium

Location: Unit 1, Lesson 1, Step 2 (is-g05.u1.l1 / p. 11).

What is wrong: Picture description in Lesson 1 shows "A park path splits into two ways at a plain wooden post" with nothing written on it.

Evidence: In the story, Sami is told to "Look for the park sign". Having a completely blank post in the illustration could momentarily confuse a child looking for the sign.

Proposed fix: Note in the caption that it is an unmarked post, which is why Sami needs to look for a real sign or ask a helper.

F-11 | Severity: Medium

Location: Unit 2, Lesson 8, Step 2 (is-g05.u2.l8 / p. 68–69).

What is wrong: Qur'an 27:19 uses "thy righteous slaves" (Pickthall).

Evidence: Children aged 10–11 reading alone often react negatively or confusedly to the word "slaves" without knowing it means "devoted servants" ('ibādika) in Pickthall's 1930 translation.

Proposed fix: Add a parenthetical note: "Here 'slaves' means devoted servants of Allah."

F-12 | Severity: Medium

Location: Unit 3, Lesson 10, Step 2 (is-g05.u3.l10 / p. 94).

What is wrong: Qur'an 3:159 says "if thou hadst been stern and fierce of heart they would have dispersed from round about thee".

Evidence: Minor vocabulary barrier: "dispersed" and "lenient" are not in the lesson's word list, though the lesson text paraphrases them as "gentle" and "scattered."

Proposed fix: Add lenient and dispersed to the inline glossary or "What this verse says" box.

F-13 | Severity: Medium

Location: Unit 3, Lesson 12, Step 2 (is-g05.u3.l12 / p. 107).

What is wrong: Qur'an 2:136 uses "unto Him we have surrendered".

Evidence: "Surrendered" can sound like losing a battle to a 10-year-old.

Proposed fix: Add a quick note: "Here 'surrendered' means submitted peacefully to Allah (the root meaning of Islam)."

F-14 | Severity: Medium

Location: Unit 4, Lesson 13, Step 2 (is-g05.u4.l13 / p. 127) vs. Unit 5, Lesson 17, Step 2 (is-g05.u5.l17 / p. 166).

What is wrong: Both lessons define dawn, slightly differently ("the first light of morning" vs. "the first light of the day, before the sun rises").

Evidence: Consistency issue; also, technically in Sunni practice, fasting begins at true dawn (fajr ṣādiq), not sunrise.

Proposed fix: Standardize the definition across Units 4 and 5 to "the first true light of morning, before the sun rises."

F-15 | Severity: Medium

Location: Unit 5, Lesson 19, Step 2 (is-g05.u5.l19 / p. 178).

What is wrong: Sahih al-Bukhari 1903 is summarized as "gains nothing with Allah from only leaving food and drink" (meaning Allah has no need of his leaving food and drink).

Evidence: Subtle risk of shaming or discouraging a 10-year-old who tries a practice fast and slips up with a grumpy word or small fib.

Proposed fix: Add a reassuring line for children: "If you slip up with your words, you can say sorry and try again—learning takes practice."

F-16 | Severity: Medium

Location: Unit 6, Lesson 23, Step 2 (is-g05.u6.l23 / p. 218).

What is wrong: Qur'an 2:267 uses "save with disdain" and "Absolute, Owner of Praise".

Evidence: disdain is defined, which is good, but Absolute, Owner of Praise is not explained.

Proposed fix: Briefly gloss "Absolute, Owner of Praise" as "not needing anything from us, and worthy of all praise."

F-17 | Severity: Medium

Location: Unit 6, Lesson 24, Step 2 (is-g05.u6.l24 / p. 224).

What is wrong: Qur'an 76:8 uses "the needy wretch, the orphan and the prisoner".

Evidence: "wretch" is an archaic and harsh word for a person in need when read by a 10–11-year-old.

Proposed fix: Add an inline note that "needy wretch" simply means a poor or struggling person in need of food.

F-18 | Severity: Medium

Location: Unit 7, Lesson 26, Step 1 (is-g05.u7.l26 / p. 249–250).

What is wrong: Story gives away the ending's tension too early by asking "What do you think Prophet Muhammad asked about?" right after "One gift, one child", making the correct answer ("Whether the father gave the same to all his children") overly obvious.

Evidence: Answer-key / hint leakage.

Proposed fix: Broaden the distractors slightly or keep the heading neutral (e.g., "A gift for al-Nu'man").

Low

F-19 | Severity: Low

Location: Table of Contents (pp. 1–2).

What is wrong: Broken list numbering in the PDF Table of Contents (10. ... 0. ... 1. ... '0. ... '1.).

Evidence: Formatting/OCR artifact in the PDF TOC (e.g., 10. rendered as 0., 70. as '0.).

Proposed fix: Regenerate the PDF TOC with clean numbering.

F-20 | Severity: Low

Location: Unit 1, Lesson 1–4; Unit 2, Lesson 5–8; etc. (pp. 9–327).

What is wrong: Record IDs in the grey header line show l1, l2 misrendered as 11, 12 (is-g05.u1.11, is-g05.u2.15, is-g05.u3.110, etc.) in the PDF text layer.

Evidence: Font/glyph rendering issue where lowercase l looks like 1.

Proposed fix: Use a clear sans-serif or monospace font for the grey metadata bar so l and 1 are visually distinct.

F-21 | Severity: Low

Location: Unit 6, Lesson 22, Step 1 (is-g05.u6.l22 / p. 211).

What is wrong: Text story is about Yusra carrying a heavy basket for her neighbour, while the picture beside it shows "A boy in a wheelchair waters three potted plants by an open doorway, with his grandmother beside him."

Evidence: Mild mismatch between the story character/action and the illustration.

Proposed fix: Either update the story character to match the illustration or add a caption clarifying the picture is a second example of helping without money.

F-22 | Severity: Low

Location: Unit 5, Lesson 18, Step 1 (is-g05.u5.l18 / p. 171).

What is wrong: Picture description says "A family of four sits at a table..." while the course's Parents & Teachers guide (p. 6) says "No picture shows a person, a prophet or an angel."

Evidence: Policy inconsistency! Lessons 18 (p. 171), 20 (p. 185), 22 (p. 211), 24 (p. 223), 28 (p. 262), and 30 (p. 289) all show AI-generated people (families, mothers, children, grown-ups).

Proposed fix: Update the Parents & Teachers guide (p. 6) to accurately state: "No picture shows a prophet or an angel. Some pictures show everyday, made-up families and children."

F-23 | Severity: Low

Location: Unit 2, Lesson 5, Step 4 (is-g05.u2.l5 / p. 53) & Lesson 7, Step 4 (p. 65).

What is wrong: Instructions say "Do not draw people" and "draw no people", which feels slightly abrupt/unexplained to a 10-year-old if other lessons depict people in AI art.

Evidence: Consistency between drawing prompts and AI illustrations.

Proposed fix: Soften to "Draw only objects, not people" or explain briefly in the unit intro why the course avoids drawing prophets.

F-24 | Severity: Low

Location: Unit 3, Lesson 9 (is-g05.u3.l9 / p. 87).

What is wrong: Minor typo in learning objective: "restate in own words" (missing "your").

Evidence: Also repeated in the Unit 3 summary (p. 122).

Proposed fix: Change to "restate in your own words".

Teacher Review Summary (Ages 10–11)

Scope & Progression (Grade 4 to Grade 6): The course transitions smoothly from Grade 4 (Ramadan, the lunar year, keeping a trust) and stays well within Grade 5 boundaries. It introduces taqwa, suhur, iftar, zakat, sadaqah, and fairness/sharing without drifting into Grade 6's heavier topics (news verification, detailed prayer mechanics, full Musa/Yusuf narratives, or early community history).

Pacing & Skill Level: The 10-minute, 4-step lesson structure is well-paced and manageable. The biggest reading barrier is Pickthall's (1930) archaic English (henchman, wretch, lewdness, abomination, slaves, disdain, error had just hold). Adding inline plain-English glosses directly inside "What this verse says" will make independent reading much smoother.

Emotional Safety: The course handles safeguarding very well—explicitly reminding children that secrets about feeling unsafe should not be kept (p. 51), that patience does not mean staying silent when hurt (p. 62), and that children feeling unwell during Ramadan should tell a grown-up immediately (pp. 127, 146).

What Children Will Enjoy vs. Where They Might Give Up: They will enjoy the concrete, relatable scenarios (the split park path, the potted plants, the bruised vs. fresh apples, the crowded art table) and the interactive branching choices. They are most likely to bog down in the dense Pickthall verse translations where unfamiliar words aren't immediately unpacked.

Pages read in full: 327 of 379 pages (is-g05-part1.pdf pp. 1–127, is-g05-part2.pdf pp. 128–254, is-g05-part3.pdf pp. 255–327).

What I did not check: Pages 328–379 of is-g05-part3.pdf (the remainder of the draft Podcast script, the full Sources list, and the AI Pictures metadata table), which were not readable in the provided PDF text extraction; and the visual quality/pixel details of the 31 AI-generated illustrations (assessed from their alt-text/captions only).

Status: Draft reviewed — not approved.

---

<!-- pass 2 -->

I cannot open or read is-g05-part3.pdf pages 328–379 or view the embedded images inside the three PDF files—those files are not attached to this turn, and I do not have access to their underlying image data or unextracted pages. Because I have not read those 52 pages or seen the rendered images, I am not adding any new findings (F-25 onward) and cannot invent or assume what they contain.

Pages read in full: 327 of 379 pages (is-g05-part1.pdf pp. 1–127, is-g05-part2.pdf pp. 128–254, and is-g05-part3.pdf pp. 255–327).

Pages still not readable / not checked:

Pages 328–379 of is-g05-part3.pdf (52 pages: the remainder of the draft Podcast script, the Sources list, and the AI Pictures list), which remain unread because they are not accessible in this turn.

The rendered AI-generated pictures themselves across all three PDFs (only their alt-text/captions were previously checked; pixel-level details, text inside images, hands/faces, and visual consistency with the Parents & Teachers guide remain unchecked).

To finish this review, please upload pages 328–379 of is-g05-part3.pdf (or paste the text from those sections) and share screenshots or image exports of the AI pictures you want visually inspected. Once provided, I will add the remaining findings starting at F-25.

Status: Draft reviewed partially — not approved.

---

<!-- pass 3 -->

I have read all 52 pages of is-g05-part3b.pdf (course pages 328–379, mapped to source IDs through). This covers the remainder of the draft podcast script, the Sources register, the AI-drawn SVG diagrams list, and the AI-generated picture register (including full prompts and alt text).

Coverage Note: Although I have read all text on these 52 pages, I cannot view rendered pixel-level images embedded in the PDF (only their text metadata, prompts, alt text, text equivalents, and the authoring AI's inspection notes).

Below are the additional findings only, continuing from F-25.

Summary of Additional Findings (pp. 328–379)

Critical: 0

High: 1

Medium: 5

Low: 5

Additional Findings (F-25 to F-35)
High

F-25 | Severity: High

Location: Podcast script, Segment 2:15 (Fasting) & Segment 3:25 (Giving) (is-g05-part3b.pdf pp. 1–2 / course pp. 328–329).

What is wrong: The podcast script asserts "A report asks for more. A fasting person should leave false words and bad behaviour too" and "A verse says hidden giving is better for you. It also says open giving is good." without naming either source inline. Meanwhile, the Sources block at the end of the script (p. 3 / course p. 330) omits Qur'an 2:271 (hidden vs. open giving) completely.

Evidence: The podcast script's Sources list cites 16:36, 4:164–165, 21:107, 2:183–185, Sahih al-Bukhari 1903, 6021, 2:267, and 2486—it does not list Qur'an 2:271 (which is where "hidden giving is better for you" comes from)
.   
is-g05-part3b.pdf

Proposed fix: Add Qur'an 2:271 (Al-Baqara) to the podcast script's Sources block and ensure all paraphrased verses/reports in the dialogue can be traced directly by a parent or teacher.

Medium

F-26 | Severity: Medium

Location: Picture register, is-g05-pic-round-table (is-g05-part3b.pdf p. 42 / course p. 369).

What is wrong: Direct numerical mismatch between the picture's title/alt text/text equivalent and its actual prompt and inspected image.

Evidence: The title, alternative text, and text equivalent all state six chairs ("A round table with six chairs" / "A round table with six empty chairs"), whereas both the Prompt and the Looked at by note explicitly state seven chairs ("seven empty chairs around it" / "A round wooden table with seven empty chairs")
.   
is-g05-part3b.pdf

Proposed fix: Regenerate the image with six chairs or update the title, alt text, and text equivalent to say seven chairs.

F-27 | Severity: Medium

Location: Sources page, The Meaning of the Glorious Koran (is-g05-part3b.pdf p. 7 / course p. 334).

What is wrong: Overstatement / incomplete check note for Grade 5 verses.

Evidence: The audit paragraph lists specific textual corrections checked against the 1930 London printing for several courses (Islamic Studies 8, Islamic Studies 9, Qur'an 9), but never mentions whether is-g05 (Grade 5) had any discrepancies or was explicitly verified in that pass—leaving is-g05's 25 Qur'anic passages implied rather than explicitly logged
.   
is-g05-part3b.pdf

Proposed fix: Explicitly add Islamic Studies 5 to the Pickthall 1930 verification log (noting either the discrepancies found or that all 25 passages matched).

F-28 | Severity: Medium

Location: Sources page, Islam Museum School: the lessons and their pictures & Pictures made with an AI image tool (is-g05-part3b.pdf pp. 11, 39 / course pp. 338, 366).

What is wrong: The course's Parents & Teachers guide (previously noted in F-22, p. 6) contradicts the actual picture-policy text on course page 366.

Evidence: Course page 366 clearly states: "Made-up, drawn people of today may be part of a present-day scene, fully and modestly dressed. A picture must not show a prophet, an angel, a Companion or anything of the unseen..."—confirming that the policy does allow everyday drawn people, and that the error is in the earlier Parents & Teachers guide summary (p. 6)
.   
is-g05-part3b.pdf

Proposed fix: Copy the accurate policy wording from course page 366 into the Parents & Teachers guide on page 6 so they agree.

F-29 | Severity: Medium

Location: Sources page, Pictures SVG list (is-g05-part3b.pdf pp. 32–38 / course pp. 359–365).

What is wrong: Inconsistent QA sign-off criteria across the 39 SVG diagrams.

Evidence: Unit 1–2 SVGs (pp. 359–360) and Unit 7–8 SVGs (pp. 364–365) state only "Pending: a teacher to confirm the labels can be read at phone width", whereas Unit 3–6 SVGs (pp. 361–364) state "Pending: a subject scholar to check the wording [against the cited sources]; a teacher to check the labels at phone width."
   
is-g05-part3b.pdf

Proposed fix: Standardize the pending-review requirement so that a subject scholar checks wording on all diagrams that summarize Qur'anic verses or hadith (including Unit 1's "Many messengers, one message" and "What the messengers brought", Unit 2's "Three words of praise", and Unit 7's "The report in four steps").

F-30 | Severity: Medium

Location: Sources page, Tanzil Quran Text (is-g05-part3b.pdf p. 6 / course p. 333).

What is wrong: Unresolved licensing compliance question explicitly flagged in the course's own text.

Evidence: The Sources page notes: "Tanzil has not been asked whether its terms allow showing a few verses at a time, as lessons do."
   
is-g05-part3b.pdf

Proposed fix: Seek written clarification from Tanzil Project regarding excerpting individual verses across lesson pages before public launch, or document the legal basis clearly.

Low

F-31 | Severity: Low

Location: Sources page, Reports (hadith) & Works (is-g05-part3b.pdf pp. 5, 7–9 / course pp. 332, 334–336).

What is wrong: Minor typo/OCR-style error repeatedly renders "AI" as "Al" (lowercase L instead of uppercase I) throughout the Sources and Picture register pages (e.g., "written by Al and checked by Al", "Al (Claude Sonnet 5.5)", "an Al system", "Al image tool")
.   
is-g05-part3b.pdf

Evidence: Appears dozens of times across pp. 328–379.

Proposed fix: Replace "Al" with "AI" across the HTML template and register metadata (or switch to a font where capital I has serifs/crossbars so it cannot be misread as Al).

F-32 | Severity: Low

Location: Picture register, is-g05-pic-garden-tap (is-g05-part3b.pdf p. 51 / course p. 378).

What is wrong: Truncated inspection note in the "Looked at by" field.

Evidence: Multiple inspection notes cut off mid-sentence with ellipses or dangling commas (e.g., "Three people only, calm,", "No p....", "Two people only,", "Small leaf-texture strokes on...")
.   
is-g05-part3b.pdf

Proposed fix: Remove the character-truncation limit when rendering Looked at by notes into the Sources/register PDF so human reviewers can read the complete inspection notes.

F-33 | Severity: Low

Location: Picture register, is-g05-pic-envelopes (is-g05-part3b.pdf p. 39 / course p. 366).

What is wrong: Colour-palette drift in generated asset.

Evidence: The prompt explicitly specifies "in a small palette of teal, golden yellow, sand and dark blue-grey", but the inspected image includes a coral envelope ("teal, yellow, sand, coral, blue-grey")
.   
is-g05-part3b.pdf

Proposed fix: Accept as harmless visually, or note the palette deviation in the register if strict brand-palette compliance is required.

F-34 | Severity: Low

Location: Sources page, Works (is-g05-part3b.pdf pp. 7–25 / course pp. 334–352).

What is wrong: Global, unfiltered Sources dump included in a Grade 5 course PDF.

Evidence: The /en/sources/ page reproduced in is-g05-part3b.pdf lists sources for all school courses—including Grade 6–12 Arabic, Islamic History 6–12, Hadith 7–12, and adult/academic works like Devşirme, Alexis de Tocqueville, Das deutsch-türkische Anwerbeabkommen von 1961, Zaydi Shi'ism, and Ghadir Khumm—which are completely irrelevant to a Grade 5 PDF
.   
is-g05-part3b.pdf

Proposed fix: For future PDF exports of individual courses, filter the Sources appendix to show only works actually cited in that course.

F-35 | Severity: Low

Location: Sources page, Sahih al-Bukhari 2587 (is-g05-part3b.pdf p. 5 / course p. 332).

What is wrong: Cross-course copy-paste artifact in the verification note.

Evidence: The note for Sahih al-Bukhari 2587 (used in Guidance and good deeds: Lesson 26) says: "Checked: Read in English in the open dataset on 16 Dec 2026 by the Al revising Qur'an 12."
   
is-g05-part3b.pdf

Proposed fix: Update the note to reflect when/how it was checked for is-g05 (Grade 5), or keep the note generic to the shared dataset.

Coverage & Status

Pages read in full: 379 of 379 pages (is-g05-part1.pdf pp. 1–127, is-g05-part2.pdf pp. 128–254, is-g05-part3.pdf pp. 255–327, and is-g05-part3b.pdf pp. 328–379).

What I did not check:

The rendered pixels of the 31 AI-generated pictures and 39 SVG diagrams: While I read all prompts, alt text, text equivalents, and the authoring AI's "Looked at by" inspection notes, I cannot visually inspect the actual raster/vector image pixels inside the PDF files. Visual quality, text legibility at phone width, hand/face rendering, and exact alignment between image pixels and alt text remain unchecked by a human or visual reviewer.

Status: Full text of course read (379 of 379 pages) — not approved.


---

## Confirmation pass on the revised course

<!-- is-g05 confirmation by Gemini; model shown in the chat window: "Hydrogen". Two answers in the same chat, as shown on the page, unaltered. -->

<!-- answer 1 -->

Here is the confirmation check of the revised is-g05 PDF, limited to the requested sections that are present in the provided files.

Pages Read and Coverage

Adults' guide: Read in full (part 1, PDF pages 6–7; ``).

Unit 4 (What is fasting for?): Read in full (part 1, PDF pages 125–128; part 2, PDF pages 1–37; ``).

Unit 5 (A good fast): Read in full (part 2, PDF pages 38–78; ``).

Unit 6 (Giving): Read in full (part 2, PDF pages 79–116; ``).

Refreshers and Podcast: Not read / not available in the provided files. is-g05-v2-part3.pdf cuts off at the start of the Unit 8 summary (``, line: "Verses 4:58 and 5:8 ask for justice. Verse 5"). The quick refreshers, final exhibition, podcast draft script, sources list, and AI image list are not present in the extracted text of the three attached PDFs, so they could not be checked.

Confirmation of Main Changes (in the pages read)

Fasting obligation and safeguarding: Units 4 and 5 and the adults' guide now consistently state that fasting Ramadan is a duty only for Muslims who have reached maturity and meet its conditions, that children are not yet obliged and must not be pressed, and that a child who feels unwell, hungry, or thirsty should tell a trusted adult straight away. Unit 4 Lesson 16 and Unit 5 use made-up adults (Mr Jamal, Uncle Zayd, Aunt Salma, Aunt Maryam, Uncle Idris, Uncle Ali, Aunt Nadia, Uncle Hamid, Mr Hadi, Mr Idris) in fasting scenarios.

Zakat and sadaqah: The adults' guide and Unit 6 consistently describe zakat as a duty share for Muslims who have enough wealth, and sadaqah as voluntary / chosen giving.

Plain-English meanings before Pickthall verses: In the pages read, Units 1–3 and Unit 6 (Lessons 23 and 24) include "In plain words:" introductions before the Pickthall verses, though Unit 4 and Unit 6 Lesson 21 vary (see finding below).

Findings Rated Medium or Worse (Remaining or New)

Only one medium-severity item was found in the requested sections that were readable:

ID	Severity	Location	Quoted words	Fix
IS-G05-C01	Medium	Unit 4, Lessons 13–16 & Unit 5, Lesson 20 (is-g05.u4.l13–l16, is-g05.u5.l20, PDF ``)	(Pickthall Qur'an 2:183, 2:184–185 appear immediately after the verse heading with no preceding plain-English line, unlike Units 1–3 and 6.)	Add a short plain-English summary line before the Pickthall translation for Qur'an 2:183 and 2:184–185 in Unit 4 Lessons 13–16 and Unit 5 Lesson 20 to match the stated revision ("plain-English meanings now come before the Pickthall verses").
Approval Status

Do not approve this course. This check is incomplete because the refreshers and podcast draft script (along with the final exhibition, sources list, and AI image list) were cut off after `` in is-g05-v2-part3.pdf and could not be read. In addition, the course has still not been reviewed by a human teacher or scholar.

---

<!-- answer 2 -->

Here is the confirmation check for the remaining pages in is-g05-v2-part3b.pdf (course pages 322–335).

Course Pages Read

Previously read (parts 1–3a): Adults' guide (PDF pages 6–7), Unit 4 (part 1 pages 125–128; part 2 pages 1–37), Unit 5 (part 2 pages 38–78), Unit 6 (part 2 pages 79–116).

Now read (is-g05-v2-part3b.pdf, course pages 322–335):

Unit 8 summary: course pages 322–323 (``)

Quick refreshers (cards 1–4): course pages 324–327 (``)

Final exhibition and self-review rubric: course pages 328–329 (``)

Podcast draft script: course pages 330–333 (``)

Sources used in the course (partial): course pages 334–335 (``, cutting off at Sahih al-Bukhari 8 Book 2 (Belief), report 1)

Findings Rated Medium or Worse (New in Pages 322–335)

Two new medium-severity items were found in the newly read pages (the previous finding IS-G05-C01 on Unit 4/5 plain-English verse introductions remains open):

ID	Severity	Location	Quoted words	Fix
IS-G05-C02	Medium	Quick refreshers, card 4 (is-g05 refreshers, course pp. 326–327, ``)	"A report says every good deed is sadaqah."	Add the report reference (Sahih al-Bukhari 6021) either in the card text or on a sources line, consistent with card 2's rule that a report needs a book name and number so a reader can check it.
IS-G05-C03	Medium	Sources used in the course (school/sources/, course p. 335, ``)	"Checked: Read in English in the open dataset on 16 Dec 2026 by the Al revising Qur'an 12."	Replace the internal note ("by the Al revising Qur'an 12") with a standard source-check statement (and verify the Arabic as well as the English) before publishing the course.

(Minor note for awareness, not rated medium: the exhibition object card has a spacing typo, "A water juga jug that can hold a measured amount.", on course p. 328, ``, and the podcast Fasting section uses "A report says" / "A report asks" without inline numbers, though those numbers are listed in the podcast Sources block on course p. 333.)

Approval Status

Do not approve this course. Although the Unit 8 summary, refreshers, final exhibition, and podcast draft script have now been read, IS-G05-C01, IS-G05-C02, and IS-G05-C03 remain open, the end of the Sources list (Sahih al-Bukhari 8 onward) is still cut off, and the course has not yet been reviewed by a human teacher or scholar.

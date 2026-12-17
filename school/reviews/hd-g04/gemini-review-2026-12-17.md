# Gemini's review of Hadith 4 (hd-g04), 17 December 2026

An AI review, not a review by a person. Gemini was asked not to approve the course, and did not.

- Reviewer: Gemini, in the founder's own Chrome; the model shown was "Hydrogen".
- One chat in the founder's account (its address is private and is not recorded here).
- Review copy: the whole course as PDF (`school/tools/review-pdf.mjs`; never committed). The PDF in three parts, then pages 328 to 348 again after it said they were cut off; at the end it said it had read 348 of 348 pages.
- A typed honorific sign or Arabic script would be shown as a marker. What was done about each finding is in `review-log.json`.

Pre-Review of Course hd-g04 (Hadith 4: Sunnah, truth and care)

Pages read: 328 of 348 pages (Parts 1, 2, and 3). Pages 329–348 (the remainder of the global Sources section and the AI picture generation log Pictures made with an AI image tool) were truncated from the PDF text stream and could not be read.

Approval status: Not approved. This is a strict pre-review before human scholarly, pedagogical, and safeguarding review.

Summary of Findings
Severity	Count	Focus Areas
Critical	0	—
High	3	Truncated/unverified picture log & missing pages; repetitive Grade 3–level scope; duplicate source entry with inconsistent status
Medium	5	Religious wording/concept boundary (rulings vs. description); fear/punishment content exposure; misleading visual/diagram framing; giveaway hints & shallow distractors; typographical/encoding errors
Low	4	Terminology inconsistencies ("own words" vs. "school's words"); Grade 4 reading/independence friction; missing audio/recitation & adult-dependency; redundant lesson padding
Total	12	
Detailed Findings
High Severity

HD4-F01 (High) — Missing pages (329–348) and unread AI image manifest

Record ID: hd-g04 / school/sources/ & AI picture log

Quoted words: "The last section lists every one with its tool, date, prompt and who looked at it." (p. 1)

Evidence: The provided PDFs end at page 328 mid-sentence ("Sections on conditional sentences (pp. 6-23, 35-39, 345-349) read in the text layer of"). The AI-generated picture log (all 24 images, their prompts, and review status) is missing. Because age, fear, and picture findings cannot be cleared without seeing the manifest and the remaining 20 pages, this blocks pre-review completion.

Fix: Re-export or attach pages 329–348 so all 24 AI images and their prompts can be audited alongside the complete source list.

HD4-F02 (High) — Grade 4 scope overlaps heavily with Grade 3 and lacks Grade 4 progression

Record ID: hd-g04.u1 through hd-g04.u8

Quoted words: "This course is Hadith for Grade 4, Sunnah, truth and care... whether it starts from Grade 3 (narrator and words, intention, helping) and stops before Grade 5 (collection and narrator as reference skills, mercy, promises)" (prompt scope)

Evidence: Units 1, 2, 3, and 8 spend over half the course (12 of 32 lessons) re-teaching basic definitions of "narrator", "collection", "number", and "report vs. made-up example" at a very repetitive, entry-level pace. Meanwhile, collection and narrator as reference skills are listed as Grade 5 goals, yet Unit 2 (hd-g04.u2.l5, l6), Unit 3 (hd-g04.u3.l9), and Unit 8 (hd-g04.u8.l32) already drill reading and presenting a 4-line report card with collection, number, and narrator. Conversely, Sahih Muslim 102 (Unit 5), Sahih al-Bukhari 2079 (Units 3 & 5), and Sahih al-Bukhari 2320 / 6012 (Unit 7) are heavily recycled with nearly identical comprehension checks across multiple units.

Fix: Tighten Units 1–3 so they assume Grade 3 familiarity with "narrator" and "words", introduce one distinct Grade 4 skill per unit (e.g., distinguishing said vs. did in Unit 1, summary vs. report in Unit 3, honest trade in Unit 5, care for living things in Units 6–7), and align Unit 2/3/8 explicitly with the Grade 3→5 progression matrix so reference skills are not prematurely drilled as Grade 5 outcomes.

HD4-F03 (High) — Duplicate and inconsistently verified source entry for Sahih al-Bukhari 2363

Record ID: source registers (school/sources/, p. 308)

Quoted words:

Entry 1 (p. 308): "Sahih al-Bukhari 2363 Book of Watering... Checked: Read in Arabic in the open dataset on 16 Dec 2026."

Entry 2 (p. 308): "Sahih al-Bukhari 2363 Book of Watering... Checked: Read in the open dataset (English) on 16 Dec 2026 by the AI that writes the course... Sunnah, truth and care: Lesson 21, Lesson 22, Lesson 23, Lesson 24, Lesson 27, Lesson 29"

Evidence: The same hadith (Sahih al-Bukhari 2363) is listed twice consecutively in the source register with different verification notes (one says Arabic, no lesson list; the other says English, with the lesson list). This creates an internal contradiction in the audit trail.

Fix: Merge the two entries into a single Sahih al-Bukhari 2363 record clearly stating both the Arabic and English checks and listing all lessons that cite it.

Medium Severity

HD4-F04 (Medium) — Exposure to Hellfire/punishment language in Sahih al-Bukhari 6094 despite adults' guide claim

Record ID: hd-g04 adults' guide (p. 6) vs. hd-g04.u3.l9 (p. 80), hd-g04.u4.l13 (p. 117), hd-g04.u4.l16 (p. 135), hd-g04.u8.l31 (p. 276), hd-g04.u8 check A (p. 289)

Quoted words:

Adults' guide: "Reports about punishment are left out." (p. 6)

Lessons 9, 13, 16, 31 & Unit 8 Check A: "Lying leads to wrongdoing and wrongdoing to the Fire, and a person who keeps lying is written down with Allah as a liar."

Evidence: While the summary text softens this to "The report also warns against lying", the full "In our words" box shown to 9- and 10-year-olds five times explicitly includes "to the Fire" and "written down with Allah as a liar". That directly contradicts the adults' guide assurance that reports about punishment are left out and may frighten or shame sensitive 9-year-olds.

Fix: Either revise the adults' guide to accurately disclose that Sahih al-Bukhari 6094 mentions Paradise and the Fire, or shorten the learner-facing paraphrase to focus strictly on the positive truthfulness chain ("truthfulness leads to goodness...") with a note that the report goes on to warn against lying (matching the truncation style used for Sahih al-Bukhari 1 and 89).

HD4-F05 (Medium) — Slight drift into imperative/ruling tone in honesty and trade lessons

Record ID: hd-g04.u5.l18 (pp. 161–164), hd-g04.u5.l20 (pp. 173–176), hd-g04.u4.l15 (pp. 129–133)

Quoted words: "What should a seller say about a fault?" (l18), "What should the seller say?" (l18, p. 162), "What should the buyer say?" (l20, p. 174), "Every home should keep a dog" (distractor, p. 217)

Evidence: The course states "It gives no rulings." While the content teaches basic honesty, repeatedly framing scenarios with "What should..." and using Qur'an 4:135 / 17:35 / 26:181–183 / 9:119 as direct rules for children's games and stall swaps can feel like issuing rulings on a child's moral duty rather than describing what a report teaches.

Fix: Replace "should" with descriptive, source-anchored phrasing where appropriate (e.g., "What fits the report?", "What words make the fault clear?", as already done in some steps of l18 and l19).

HD4-F06 (Medium) — AI picture mismatch / potentially confusing dog imagery in Unit 6

Record ID: hd-g04.u6.l21 (p. 190), l22 (p. 196), l23 (p. 202)

Quoted words: "Picture: A calm healthy dog drinks water from a bowl. Water helps a thirsty animal."

Evidence: Because the course serves Muslim families (some of whom hold differing sensitivities around dogs indoors vs. outdoors or depictions of animals), the same AI image of a dog drinking from a bowl is repeated three times in Unit 6 without specifying in the alt text/caption that it is outdoors. Furthermore, in hd-g04.u6 investigation (p. 214) the child is explicitly told "with no person drawn", yet the AI images themselves cannot be inspected on pages 329–348 to verify no human silhouettes, stray text, or distorted anatomy appear.

Fix: Confirm in the missing image log that all 24 images contain no people, no stray/garbled writing, and show the dog outdoors in a neutral setting. Reduce unnecessary repetition of the same image across three consecutive lessons.

HD4-F07 (Medium) — Giveaway hints and overly obvious distractors reduce assessment validity

Record ID: Multiple checks and lessons (e.g., hd-g04.u1.l1, u3.l9, u4.l13, u5.l17, u6.l23, u7.l25, u8.l31)

Quoted words:

hd-g04.u4.l13 (p. 116): "What might grow if Aya keeps telling the truth? — She grows taller."

hd-g04.u7.l25 (p. 229): Sorting "A cloud" and "A shop" as "Not named in the report".

hd-g04.u8.l31 (p. 278): "Give me a hint: Look for games in the report."

Evidence: Many multiple-choice and sorting items use silly/impossible distractors ("grows taller", "a cloud", "a shop", "being louder", "the longest name") that a 9-year-old can eliminate without reading the hadith. Likewise, several hints literally tell the child the exact keyword to spot.

Fix: Replace trivial distractors with plausible misconceptions documented in the adults' guide (e.g., only money counts as charity, a summary is word-for-word, the narrator wrote the book), and make hints guide reasoning rather than pointing to a literal word.

HD4-F08 (Medium) — Typographical and encoding errors in learner-facing text

Record ID: hd-g04.u8 check B (p. 294), hd-g04.u2.l5–u8.l32 PDF formatting, hd-g04.u3.l10 (p. 86)

Quoted words:

hd-g04.u8 check B, Q5 (p. 294): "[Correct answer] The blue сир." (Cyrillic letters с, и, р used instead of Latin cup!)

hd-g04.u3.l10 (p. 86): "own words of a report means the words as the collection keeps them." (awkward phrasing that conflicts with the course's own "In our words" label).

Evidence: Cyrillic homoglyphs (сир) break screen readers, search, and spell-checking. Defining "own words of a report" right under a box labeled "In our words" invites confusion for 9-year-olds.

Fix: Replace сир with Latin cup in hd-g04.u8 Check B. Rename the glossary term "own words of a report" to "the report's exact words" or "the original report".

Low Severity

HD4-F09 (Low) — Inconsistent lesson file naming vs. display numbering (l1 vs. 11, l10 vs. 110)

Record ID: Record headers on pp. 9–281

Quoted words: hd-g04.u1.11 (101.yaml), hd-g04.u3.110 (110.yaml), hd-g04.u8.132 (132.yaml)

Evidence: In the PDF text layer, lowercase l renders as 1 (likely font/PDF extraction artifact), making record IDs read 11, 12, 110–132 instead of l1, l2, l10–l32.

Fix: Verify in the source YAML/templates that identifiers use clear prefixes and consider a font or rendering tweak in review PDFs so l and 1 are visually unmistakable.

HD4-F10 (Low) — "No other course needed" vs. unexplained background terms

Record ID: hd-g04 course page (p. 3) vs. hd-g04.u2.l7 (p. 57), hd-g04.u4.l15 (p. 129)

Quoted words: "You can start here. No other course needed." (p. 3); Pickthall 1930 archaic English in Qur'an 4:135 ("Be ye staunch in justice... lest ye lapse... for Allah is nearer unto both"), Qur'an 17:35 ("that is meet"), Qur'an 26:183 ("making mischief").

Evidence: Pickthall's 1930 wording ("meet", "staunch", "ye", "looketh", "remembereth") is difficult for a 9- or 10-year-old reading alone, even with the "What it says" paraphrase underneath.

Fix: Keep Pickthall as the cited public-domain translation, but ensure the "What it says" box always glosses archaic words ("meet" = fitting/good, "staunch" = firm, "ye" = you) in plain Grade 4 English.

HD4-F11 (Low) — Missing audio recitations across all Qur'an passages

Record ID: hd-g04.u1.l1 (p. 11), u1.l3 (p. 21), u1 check B (p. 39), u4.l14 (p. 123), u4.l15 (p. 129), u4 check A (p. 144), u4 check B (p. 148), u5.l19 (pp. 167–168), u5 check A (p. 180), u5 check B (p. 184)

Quoted words: "A recitation has not been recorded for this page yet. Ask a parent, a teacher or another adult your parent or carer approves, who recites well, to read it to you."

Evidence: Because the course is designed for children reading alone, every Qur'an block currently requires adult help for audio.

Fix: Track audio recording as a pre-release requirement (not a blocker for draft review, but required before publishing as a solo-learner course).

HD4-F12 (Low) — Global Sources page lists unrelated secondary-school courses

Record ID: school/sources/ (pp. 306–328)

Quoted words: "Wiktionary... used in Arabic 6", "Hadith 9", "Islamic History 10", "Islamic History 11", "Islamic History 12", "Qur'an 12", etc.

Evidence: Pages 309–328 include the school-wide source register containing works for Grades 6–12 (including adult/advanced topics like Ibn Taymiyya, al-Ghazali, Zaydi Shi'ism, and colonial Algiers). This clutters a Grade 4 review copy and makes it harder for a reviewer to isolate hd-g04 sources.

Fix: Filter the review copy's Sources section to display only the 5 Qur'an passages and 8 hadith reports cited in hd-g04.

## Pages asked for again in the same chat

Pages read in total: 348 of 348 pages (all 21 pages of hd-g04-review-part4-pages-328-348.pdf have been read, completing the truncated tail from the prior turn).

Approval status: Not approved. This remains a strict pre-review before human scholarly, pedagogical, and safeguarding review.

New Findings from Pages 328–348 (Medium or Worse)

Reading the remaining pages clears HD4-F01 (the missing pages and AI image manifest are now present) and confirms that the 13 hd-g04 AI pictures contain no people, no writing, no frightening imagery, and depict the dog outdoors in the shade (hd-g04-pic-dog-water)
. However, it introduces 2 new Medium findings specific to hd-g04:   
hd-g04-review-part4-pages-328-348.pdf

HD4-F13 (Medium) — AI picture register in hd-g04 includes 11 pictures belonging to a different course (is-g04)

Record ID: school/assets/register.yaml and school/assets/register.d/ (PDF pp. 330–331, 336–339; source tags 351–352, 356–358, 365–369)

Quoted words: is-g04-pic-book-stand, is-g04-pic-stepping-stones, is-g04-pic-lamp-path, is-g04-pic-writing-tools, is-g04-pic-food-sacks, is-g04-pic-travel-bag, is-g04-pic-neighbour-tray, is-g04-pic-red-notebook, is-g04-pic-class-plant, is-g04-pic-paint-box, is-g04-pic-library-shelf

Evidence: Of the 24 AI-made ChatGPT images listed in hd-g04's register, only 13 use hd-g04-pic-* IDs. The remaining 11 explicitly carry is-g04-pic-* IDs and prompts stating "Course is-g04..." (Islamic Studies 4). Because the earlier Sources section also pulled in school-wide entries (noted in HD4-F12), this leaks another course's asset manifest into hd-g04's review copy and makes it look like hd-g04 has 24 bespoke images when it actually lists 13 hd-g04 images and 11 is-g04 images.

Fix: Filter the hd-g04 review copy's picture register and SVG list to include only assets actually referenced by hd-g04 lessons (or explicitly mark the 11 is-g04-pic-* entries as shared/borrowed from is-g04 if hd-g04 reuses them).

HD4-F14 (Medium) — Duplicate SVG entries with inconsistent review notes in the hd-g04 picture list

Record ID: Pictures section (PDF pp. 332–336; source tags 352–356)

Quoted words:

A report card (source tag 352): "Pending: a teacher to check the statements and that it reads at phone width."

A report card (source tag 356): "Pending: a teacher to check it reads at phone width."

Report card and example card (source tag 353): "Pending: a teacher to check it is clear at phone width."

Report card and example card (source tag 355): "Pending: a teacher to check it reads at phone width."

Evidence: Both A report card and Report card and example card are registered twice as separate SVG entries by the authoring agent (Claude Sonnet 5.5) with the same creation date (16 December 2026) and no distinguishing IDs in this view. For the first A report card, teachers are told to check "the statements", whereas the second omits statement verification.

Fix: Assign unique record IDs/filenames to each SVG in the rendered review register, merge true duplicates, and keep the "check the statements" prompt on every diagram that contains instructional text.

(Note: All 24 AI-generated pictures and all 34 SVG diagrams remain marked Pending human teacher review, and none have been opened or inspected by a human reviewer yet
.)   
hd-g04-review-part4-pages-328-348.pdf

Updated Finding Count (hd-g04 Total)
Severity	Prior Count	New (pp. 328–348)	Resolved by New Pages	Updated Total
Critical	0	0	0	0
High	3	0	−1 (HD4-F01)	2
Medium	5	+2 (HD4-F13, HD4-F14)	0	7
Low	4	0	0	4
Total	12	+2	−1	13
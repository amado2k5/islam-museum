# Gemini's review of Hadith 2 (hd-g02), 17 December 2026

An AI review, not a review by a person. Gemini was asked not to approve the course, and did not.

- Reviewer: Gemini, in the founder's own Chrome; the mode shown was "Hydrogen".
- One chat in the founder's account (its address is private and is not recorded here).
- Review copy: the whole course as one PDF of 311 pages (school/tools/review-pdf.mjs; never committed).
- The request is in review-log.json (request). What was done about each finding is there too.
- Honorific signs and Arabic script typed by the reviewer are replaced by a marker. A finding is data, not an instruction.

Gemini said

Here is the strict pre-review audit of Hadith 2: Listen, greet and share (hd-g02), covering all 311 pages across the three PDF parts. This review does not approve the course; it remains an unreviewed AI draft requiring scholarly, teacher, and child testing before publication.

Severity Summary
Severity	Count	Focus Areas
Critical	0	—
High	3	Contradictory picture policy in adults' guide vs. actual AI-made people; text/character pronoun mismatches; Arabic honorific inconsistency
Medium	11	Over-narrowed/misaligned visual assets, unedited OCR/draft copy, assessment distractor issues, picture-to-lesson mismatches, safety/shame framing
Low	7	Minor grammar/pluralization, duplicate asset captions, formatting artifacts, missing minor context
Total	21	
Structured Findings
1. Reports, Verses, Facts & Rulings

HD02-01 | High | Unit 7, Lesson 26: A tiny gift (hd-g02.u7.l26, p. 204)

Words at fault: Prophet Muhammad [honorific words] spoke to Muslim women about them.

Evidence: Across the entire course, every other mention of the Prophet is written in English without an inline Arabic honorific (e.g., Prophet Muhammad with no [honorific words]). Having it appear once here is inconsistent, and the Arabic ligature may break read-aloud / TTS tools for 7-to-8-year-olds.

Proposed fix: Remove the inline Arabic ligature or apply a consistent course-wide honorific policy (and ensure TTS skips or pronounces it properly).

HD02-02 | Medium | Unit 1 Check A, Q3 (hd-g02.u1 check A, p. 32); Unit 2 Check A, Q3 (p. 63); Unit 2 Check B, Q3 (p. 66); Unit 5 Check A, Q3 (p. 158); Unit 8 Check B, Q3 (p. 256); Sources (p. 269)

Words at fault: Sahih al-Bukhari 95 narrated by Anas ibn Malik — In our words: Prophet Muhammad often said things three times so people understood. He greeted three times when he asked to come in.

Evidence: The course relies on Sahih al-Bukhari 95 for both "repeating words three times" (Lessons 1–3, 5–8) and "greeting three times when asking to come in" (Lessons 17, 19). While al-Bukhari 95 does mention repeating words three times and greeting three times, the Sources page notes "Arabic wording not read. Edition check by a scholar: pending."

Proposed fix: Flag for a scholar to verify the exact Arabic of al-Bukhari 95 and confirm whether "when he asked to come in" belongs to 95 or is better anchored solely to al-Bukhari 6245 (Abu Musa / Abu Said al-Khudri) so reports are not conflated.

HD02-03 | Medium | Unit 3, Lesson 11: Answer kindly (hd-g02.u3.l11, p. 82–83)

Words at fault: A verse tells believers about greetings... Qur'an 4:86 (An-Nisa)

Evidence: The course introduces Pickthall's 1930 archaic English ("When ye are greeted with a greeting, greet ye with a better than it or return it. Lo! Allah taketh count of all things.") to 7–8-year-olds. While the "What it says" gloss simplifies it well, reading "ye" and "Lo! Allah taketh count" aloud can confuse early readers.

Proposed fix: Keep the frozen Tanzil/Pickthall text as required, but add a short adult-read note explaining "ye" = "you" and "taketh count" = "knows and keeps track of".

HD02-04 | Medium | Unit 6, Lesson 21: Do not hurt (hd-g02.u6.l21, p. 167)

Words at fault: It speaks of believing in Allah. It also speaks of the Last Day.

Evidence: In a Grade 2 lesson (ages 7–8), "the Last Day" is dropped into the story with zero explanation or glossary entry.

Proposed fix: Either briefly explain "the Last Day" in a gentle, non-frightening way appropriate for age 7–8 (or move that clause to the "Read more" adult box), so children are not left confused by an unexplained theological term.

HD02-05 | Low | Unit 7, Lesson 26: A tiny gift (hd-g02.u7.l26, p. 204) & Check B, Q3 (p. 224)

Words at fault: Story says Do not look down on a small gift. Even a very tiny gift can be given. Check B says even if it is only a sheep's trotter.

Evidence: The child-facing story omits "sheep's trotter" (understandably, as 7-year-olds may not know "trotter"), yet Check B Q3 surfaces it inside the "Read a source" box without defining "trotter".

Proposed fix: Add a parenthetical gloss ("a sheep's foot, a very small piece of meat") or keep the Check B summary consistent with the lesson vocabulary.

2. Inconsistencies & Editorial Errors

HD02-06 | High | For parents and teachers (hd-g02 adults' guide, p. 6)

Words at fault: About the pictures: Pictures were made with an AI tool and are not photographs. None shows a person. Drawings show order and letters.

Evidence: Direct contradiction. The course contains six AI-generated pictures showing made-up present-day people: A grandmother reading to two children (hd-g02-story-listen, p. 15), A boy greeting a neighbour (hd-g02-story-greet, p. 72), Knocking at a neighbour's door (hd-g02-story-door, p. 136), Taking soup to a neighbour (hd-g02-story-soup, p. 209), Cutting an apple together (hd-g02-story-share, p. 214), and Offering a guest water (hd-g02-story-guest, p. 182). The adults' guide also says "Drawings show order and letters", which is a leftover from another course (there are no letter drawings in hd-g02).

Proposed fix: Rewrite the "About the pictures" paragraph in adults.yaml to accurately state that some AI pictures show made-up present-day people and remove the leftover reference to "letters".

HD02-07 | High | Unit 1, Lesson 2 (hd-g02.u1.l2, p. 15) & Unit 5, Lesson 17 (hd-g02.u5.l17, p. 136)

Words at fault:

Lesson 2, p. 15: Omar looks at grandmother. / Wait: He does not talk over him. (him instead of her).

Lesson 17, p. 136: Lina visits Grandma with her dad. Lina knocks softly... He does not push the door. Grandma says, "Come in." Omar smiles and steps inside with Dad. (Switches mid-story from Lina to He and Omar).

Evidence: Unedited AI drafting errors that will confuse a 7-year-old listening aloud.

Proposed fix: Fix Lesson 2 to "He does not talk over her." Fix Lesson 17 to consistently use Lina and she.

HD02-08 | Medium | Unit 1, Lesson 1 (hd-g02.u1.l1, p. 8) & Unit 6, Lesson 22 (hd-g02.u6.l22, p. 175)

Words at fault:

Lesson 1, Home question: A friend did not hear you. / I am not sure feedback: Look at the pictures again. (There are no pictures in Step 1 Home.)

Lesson 22, "Questions to come back to" (p. 175): What can we do if unsure? -> Stay quiet. (Directly contradicts Unit 1 & Unit 2, which teach "Ask again" when unsure! Lesson 22 meant "if unsure a word is kind", not "if unsure what was said").

Proposed fix: Update Lesson 22's Q&A to: What can we do if we cannot think of a kind word? -> Stay quiet. Replace the boilerplate "Look at the pictures again" feedback across lessons where the question has no picture.

HD02-09 | Low | Unit 4, Lesson 15 (hd-g02.u4.l15, p. 117) & Picture register (p. 292)

Words at fault: There are one cups.

Evidence: Grammatical error in both the lesson alt/text equivalent and the picture register title (one cups).

Proposed fix: Change to There is one cup.

HD02-10 | Low | PDF Contents (pp. 1–2)

Words at fault: Page numbering in TOC wraps (0., 1., '0., '1., 10., 54., 37.).

Evidence: Layout/export artifact in the review PDF build.

Proposed fix: Fix CSS/counter width in the PDF generator.

HD02-11 | Low | Unit 4, Lesson 13 (hd-g02.u4.l13, p. 103) vs. Unit 1–8 Lesson Record IDs

Words at fault: hd-g02.u1.11, hd-g02.u1.12 etc. vs. hd-g02.u4.l13.

Evidence: OCR/font rendering of l (lowercase L) as 1 in record headers (l1 reads as 11), which can cause confusion in file/ID references.

Proposed fix: Use a clearer monospace font for record IDs in review PDFs.

3. Assessment Keys, Distractors & Feedback

HD02-12 | Medium | Unit 1, Lesson 3 (hd-g02.u1.l3, p. 20)

Words at fault: Lina says, "Bring the red one." Sami hears, "Bring the bread."

Evidence: Phonetic stretch: "the red one" does not obviously sound like "the bread" when read aloud clearly, though it works loosely as a playful mix-up.

Proposed fix: Consider a closer minimal pair (e.g., "Bring the red ball" vs. "Bring the bread bowl") so 7-year-olds immediately hear why the rush caused a mix-up.

HD02-13 | Medium | Unit 2, Lesson 5 (hd-g02.u2.l5, p. 43)

Words at fault: Distractor: A secret nobody may hear. -> Feedback: She is sharing it with you.

Evidence: The feedback doesn't clearly reinforce the safety message around secrets that the course later emphasizes in Lesson 12 ("Keep our hello secret" -> Tell your grown-up).

Proposed fix: Refine the feedback to: A rule Mum tells you is meant to be shared and known, not kept as a secret.

HD02-14 | Medium | Unit 6, Lesson 21 (hd-g02.u6.l21, p. 168)

Words at fault: What should a believer not do to a neighbour? Options: Harm them. / Share food with them. / Visit them with a grown-up.

Evidence: Good question, but "I am not sure yet" feedback ("Look at the pictures again") is unhelpful because the picture is a generic closed blue book (hd-g02-closed-book).

Proposed fix: Tailor the "I am not sure yet" feedback to point back to the story ("Think back to Lina moving her ball away from the window.").

HD02-15 | Low | Course-wide "Show me the answer" & "Give me a hint"

Words at fault: Generic repeated hints ("Picture yourself there. What would you try?" / "Think back to the story.").

Evidence: Hints are identical boilerplate across dozens of questions rather than scaffolding the specific reasoning step.

Proposed fix: Write one brief, specific hint per question during teacher review.

4. Teacher Review (Ages 7–8): Read-Aloud, Length, Safety, Pictures & Scope

HD02-16 | Medium | Picture-to-Lesson Mismatch (Multiple Lessons)

Location & words at fault:

Unit 1, Lesson 2 (hd-g02.u1.l2, p. 17): Step 4 shows a picture of a drum (is-g02-drum) with no explanation tying it to the story's "noisy toy".

Unit 2, Lesson 7 (hd-g02.u2.l7, p. 51): Story is about two apples, but the picture shown is a shared plate of flat bread (is-g02-share-plate).

Unit 3, Lesson 10 (hd-g02.u3.l10, p. 77): Story is about Anas greeting children, but the picture is an empty toy box (is-g02-toy-box).

Unit 3, Lesson 11 (hd-g02.u3.l11, p. 85): Step 4 shows both a sunrise (is-g02-sunrise) and after sunset (The sun has gone down), neither connected to the story.

Unit 6, Lesson 21 (hd-g02.u6.l21, p. 167): Story is about Lina moving her ball away from a neighbour's window, but the picture is a closed blue book (hd-g02-closed-book).

Unit 6, Lesson 22 (hd-g02.u6.l22, p. 174): Step 4 shows a folded towel (is-g02-towel) and a food basket (is-g02-food-basket), unrelated to good words.

Unit 7, Lesson 25 (hd-g02.u7.l25, p. 199): Story is about two doors (nearest vs. across the road), but the picture shows one door (is-g02-door).

Evidence: For 7-to-8-year-olds, unrelated filler pictures actively distract from comprehension and contradict the "Look at the pictures again" feedback.

Proposed fix: Replace filler images with story-relevant drawings (e.g., two doors side by side for Lesson 25, two apples for Lesson 7), or remove unrelated Step 4 filler images.

HD02-17 | Medium | Unit 4, Lesson 13 (hd-g02.u4.l13, p. 104)

Words at fault: In the report, riding could mean an animal.

Evidence: Slight disconnect with the picture (hd-g02-bicycle) without briefly noting "like a camel or horse in those days, and today it can be a bike or scooter."

Proposed fix: Add one short sentence connecting past riding (animals) to present riding (bike/scooter).

HD02-18 | Medium | Safety Framing Check — Unit 3, Lesson 12 (hd-g02.u3.l12, p. 86–89) & Unit 5, Lesson 20 (hd-g02.u5.l20, p. 151–154)

Words at fault: A stranger calls you to their car., A person you do not know asks you to follow., Someone says, "Keep our hello secret.", A stranger says, "Let me in."

Evidence: The safety advice itself is sound and protective (never go with a stranger, tell a trusted grown-up, never open the door alone, unsafe secrets are never kept). However, reading four consecutive stranger-abduction/luring scenarios in two lessons can feel mildly frightening to a sensitive 7-year-old if read without warmth.

Proposed fix: Add a brief "For the adult with you" reassurance line: "Keep your voice calm and matter-of-fact so your child feels safe and prepared, not scared."

HD02-19 | Medium | Unit 8 (hd-g02.u8, pp. 228–259) & Final Exhibition (hd-g02 exhibition, pp. 263–264)

Words at fault: We look at scenes without people.

Evidence: Abstract visual-symbol matching ("three cups" = "Prophet Muhammad repeating words three times"; "a quiet night street" = "do not harm neighbours") is a big conceptual leap for some 7-year-olds. They will enjoy the concrete sorting in Units 1–7, but may stall on Unit 8 unless the adult explicitly models why an object stands for a teaching.

Proposed fix: Add one sentence in Unit 8's "For the adult with you" note prompting adults to say "We use an object to remind us of the story" before starting the matching game.

HD02-20 | Low | Grade 1 → Grade 2 → Grade 3 Scope Alignment

Assessment: The course properly begins from Grade 1 Hadith (what a reported teaching is, kindness, good words) and properly stops before Grade 3 (no heavy chain analysis, no formal separation of isnad/matn, no intention rulings). It introduces just one narrator card at a time (Anas, Abdullah, Abu Hurayrah, Aishah, Abu Said, Abu Dharr, Abdullah ibn Amr) as simple "Who told us?" facts.

Note for teacher review: Lesson 2 (hd-g02.u1.l2, p. 15) and Lesson 10 (hd-g02.u3.l10, p. 77) nicely validate neurodivergent/shy children ("Some children listen better with busy hands", "Feeling shy is all right"), which is a strong age-appropriate strength.

HD02-21 | Low | Child Engagement & Pacing (Lessons 1–32)

Enjoyment: Short 4-step lessons (~6 minutes each), relatable everyday characters (Lina, Sami, Omar), concrete sorting tasks, and "Without a screen" drawing prompts will engage 7–8-year-olds well.

Drop-off risks: The three-cups/speech-bubbles SVG drawings repeat very frequently across Units 1, 2, 3, and 8; children may get bored seeing the exact same two speech bubbles repeatedly. Varying those simple SVGs or trimming duplicate Step 4 images will keep attention higher.

Page Coverage

311 of 311 pages read (hd-g02-part1.pdf: pages 1–103; hd-g02-part2.pdf: pages 104–207; hd-g02-part3.pdf: pages 208–311).

Status: Draft reviewed only. Not approved for publication pending scholarly verification of the Arabic source texts, teacher/parent guide corrections, picture-alignment fixes, and testing with children aged 7–8.




Hydrogen

Gemini is AI and can make mistakes.

# Gemini's review of Arabic 5 (ar-g05), 16 December 2026

An AI review, not a review by a person. Gemini was asked not to approve the course.

- Reviewer: Gemini, in the founder's own Chrome; the model shown was "Hydrogen".
- Review copy: the whole course as one PDF of 379 pages (`school/tools/review-pdf.mjs`; never committed).
- Read all 379 pages in four parts, from extracted text and image crops. A confirmation pass checked the revised PDF.
- Private chat addresses are removed and any typed Arabic script in the answer is replaced with [Arabic].

<!-- ar-g05 review by Gemini; model shown in the chat window: "Hydrogen", thinking level High. Four answers in one chat (parts 1-4 of the PDF), as shown on the page, unaltered. -->

<!-- answer 1 (part 1) -->

Gemini said

This is a strict pre-review of ar-g05 Part 1 (pages 1–95 of 379). I do not approve this draft for publication or child use.

Before the itemised findings, one extraction caveat: in the PDF text layer, Arabic vowel marks, underdots (ḥ, ṭ, ṣ, ẓ), macrons, and whole Arabic cells were intermittently dropped or distorted (for example, al- rendered with I instead of l, l1 rendered as 11, and some Arabic words omitted from text extraction). Where an embedded image crop allowed direct visual inspection (pp. 9, 12, 17, 20, 23, 24, 29, 42, 48, 50, 55, 57, 58, 63, 69, 71, 79, 83, 86, 87, 89, 90, 92, 95), I verified the rendered marks directly. Where no image crop was available, I flag suspicious marks as "verify in source YAML/rendered PDF" rather than assuming an author typo.

Findings

G-01 | High

Location: Course page (ar-g05, p. 4), For parents and teachers (ar-g05 adults' guide, p. 7), and all lessons/checks (pp. 10–95) — the "Listen" button.

What is wrong: Only the parents' guide warns: "The Listen button uses an English voice on the device. It is not an Arabic voice, so do not use it to learn how Arabic sounds." Neither the course page nor any lesson, check, or Qur'an card carries this warning.

Evidence: A 10- to 11-year-old reading alone—the stated target audience ("written for children of 10 or 11 who read alone", p. 7)—will click "Listen" and hear an English TTS voice mispronounce Arabic vocabulary and, worse, Qur'anic verses (Q 2:2, Q 1:2, Q 1:6).

Proposed fix: Disable the Listen button on Arabic script, transliterated Arabic, and Qur'an blocks. If kept for English text, place a short, plain warning directly beside the button on every page ("English voice only — do not use for Arabic words or Qur'an").

G-02 | High (Critical if confirmed in the rendered PDF)

Location: Unit 1 check, form B (ar-g05.u1 check B, p. 43), Q3 — Qur'an 1:2 (Surah Al-Fatiha).

What is wrong: The extracted text displays "[Arabic]"—missing the initial preposition lām in [Arabic] (lillāhi, "to Allah")—while the same verse on p. 82 renders "[Arabic]". Additionally, small Uthmani marks (dagger alif, hamzat al-waṣl [Arabic], and pause marks [Arabic]) do not appear in the text layer of Q 2:2 (p. 39), Q 1:2 (pp. 43, 82), or Q 1:6 (pp. 51, 78).

Evidence: Because p. 82 preserves [Arabic] and the text labels the source "Tanzil Project, Uthmani text, shown unchanged", the missing [Arabic] on p. 43 and missing Uthmani marks are very likely OCR/text-extraction losses, not source errors—but I cannot verify the rendered glyphs visually in this extraction. If [Arabic] actually appeared on p. 43, it would corrupt a verse of Surah Al-Fatiha.

Proposed fix: Visually inspect the rendered website/PDF pages for Q 2:2 (p. 39), Q 1:2 (pp. 43, 82), and Q 1:6 (pp. 51, 78) character-by-character against tanzil.net Uthmani text, and lock the script to verified Unicode text with proper Arabic font shaping.

G-03 | High

Location: For parents and teachers (ar-g05 adults' guide, p. 7), section "Point of view and limits".

What is wrong: States: "One lesson shows a verse of the Qur'an whole, with its English meaning. Treat any page that shows it with respect."

Evidence: False count. In Part 1 alone, three distinct Qur'an verses appear whole with English meaning across five pages: Q 2:2 (p. 39), Q 1:2 (pp. 43, 82), and Q 1:6 (pp. 51, 78). Because the site offers a "Print pack" and "Printable version", parents and teachers who care about respectful handling or disposal of printed pages containing Qur'an verses are given inaccurate information. (The wording "Treat any page that shows it with respect" appropriately avoids issuing a single fiqh ruling, though noting that recognised Sunni views differ on handling printed sheets with verses alongside English text would strengthen transparency.)

Proposed fix: Replace "One lesson shows..." with an accurate count covering the whole course and list the exact pages/print-pack sheets that carry Qur'anic verses, noting briefly that recognised Sunni scholars differ on rules for handling printed pages containing verses alongside translation.

G-04 | High

Location: Unit 1, Lesson 3: The word for the (ar-g05.u1.l3, pp. 22–25), goal line, Step 2, Step 3, and p. 27 Q&A.

What is wrong: The lesson tells a solo reader with no audio: "By the end you can read a noun with al- and hear whether the l is heard or joined", "Try the two words aloud: the sun and the moon. Listen to the first sounds.", and "Say each word to yourself. Then decide what happens to the l." It never gives a visual rule in Arabic script or any list/pattern explaining which letters are sun letters vs moon letters. Meanwhile, the fact that the sun letter is doubled ("said more strongly") appears only in the post-lesson recap (p. 27), never in Step 2.

Evidence: A 10- to 11-year-old reading alone with no Arabic speaker literally cannot tell from sound whether [Arabic] is a sun letter and [Arabic] is a moon letter. Yet the lesson's own Arabic table image (p. 23) clearly shows the exact visual clue: moon letters keep a sukūn on the lām ([Arabic], [Arabic], [Arabic]), while sun letters drop the sukūn and put a shadda on the next letter ([Arabic]).

Proposed fix: Rewrite the goal from "hear" to "spot" (unless audio is added). Add the sukūn vs shadda visual clue directly into Step 2 and the diagram on p. 24, explain that the sun letter is pronounced doubled (shadda), and briefly list the common sun letters appearing in this course (sh, ṣ, ṭ, ẓ, t, d, s, n, r, etc.).

G-05 | High

Location: Unit 2, Lesson 5 (ar-g05.u2.l5, pp. 51–53), Lesson 8 (ar-g05.u2.l8, pp. 68–72), Investigation (ar-g05.u2 investigation, p. 75), Check A (ar-g05.u2 check A, pp. 78–80).

What is wrong: Three new sun-letter assimilations appear with zero prior explanation: aṣ-ṣirāṭa ([Arabic], p. 51), aṣ-ṣaghīru (pp. 52–53, 75), aṭ-ṭāwilati ([Arabic], pp. 68–72), and an-naẓīfatu (p. 79). In Lesson 5 Step 4, feedback on al-kitābu aṣ-ṣaghīru tells the child "Both words have al-."

Evidence: Lesson 3 only taught ash-shamsu (sh → ash-). Every Step 3–4 practice item besides ash-shamsu was a moon letter (al-baytu, al-bābu, al-qamaru, al-kitābu, al-ghurfatu). A 10- to 11-year-old seeing aṣ-ṣaghīru or an-naẓīfatu will reasonably think the word does not start with al-.

Proposed fix: Preview ṣ, ṭ, and ẓ/n as sun letters in Lesson 3 (and add short reminder callouts the first time aṣ-, aṭ-, and an- appear in Unit 2, e.g. "aṣ- is al- joined to ṣ, a sun letter").

G-06 | High

Location: Unit 1, Lesson 2: The clue at the end (ar-g05.u1.l2, pp. 17–18, 20), Step 2 prose, diagram "Look at the end of the word", and Step 4 drawing prompt.

What is wrong: Step 2 defines the round ta by its Arabic shape ("It looks like a small round letter with two dots") and tells learners: "Arabic is read from right to left. So the end of an Arabic word is at the left side of the page." Step 4 asks them to "Circle the ending in each." Yet the teaching diagram on p. 17 shows only left-to-right Latin letters ([ṭāwil][at][un], [ḥaqīb][at][un]), putting the gold [at] box on the right side, and never displays isolated [Arabic] or joined [Arabic].

Evidence: Directly verified in the p. 17 image. Putting the "end" on the right inside a diagram explaining that the Arabic end is on the left will actively confuse a 10- to 11-year-old, and a child who cannot yet read Arabic script is left without a visual reference for [Arabic] vs [Arabic] (e.g. [Arabic] vs [Arabic]).

Proposed fix: Show the actual Arabic words right-to-left alongside the Latin breakdown in the diagram, highlight [Arabic] (detached) and [Arabic] (joined) with the same gold box on the left end of the Arabic word, and note that Latin reads left-to-right.

G-07 | High

Location: Unit 2, Lesson 7: Ask what it is (ar-g05.u2.l7, pp. 62, 64–66), Step 4, follow-up question, model answer, and "Without a screen".

What is wrong: Step 4 states: "Tom holds up a bag, a feminine thing, and asks mā hādhā? Which answer fits?" Feedback says: "The answer follows the thing, not the question." Model answer writes: "[Arabic] (mā hādhā?) hādhihi ḥaqībatun." The lesson never mentions mā hādhihi?, never explains why masculine hādhā is used in the question, and never states that mā is for non-human things, not people.

Evidence: In Standard Arabic, when pointing at an unidentified object whose name/gender the speaker does not yet know, asking mā hādhā? by default and receiving hādhihi ḥaqībatun is valid; however, when the object is known to be feminine (as framed in "holds up a bag, a feminine thing"), [Arabic] (mā hādhihi?) is standard. Without explaining that distinction, Lesson 7 appears to flatly contradict Unit 1 Lesson 1's gender rule and invites confusion before Unit 3 introduces people (man vs mā).

Proposed fix: Add a concise rule in Step 2/Step 4: (1) "Use mā hādhā? for a thing, not a person." (2) "If you do not know what an object is yet, Arabic often asks mā hādhā? by default, and the answer switches to hādhihi if the thing is feminine. If you already know the thing is feminine, you can ask mā hādhihi?."

G-08 | Medium

Location: Course page (ar-g05, p. 4), Unit openers (ar-g05.u1 p. 9, ar-g05.u2 p. 48, ar-g05.u3 p. 87), and every lesson's "Where am I?" block.

What is wrong: Repeatedly invites learners: "Take them in any order. Nothing is locked."

Evidence: Unlike topical museum units, language grammar here is strictly cumulative. Unit 2 Lesson 6 assumes Unit 1 Lesson 2 ([Arabic]) and Lesson 5 (no al- on predicate); Lesson 8 assumes Unit 1 Lesson 3 (al-) and Lesson 4 (no is); later units assume Units 1–4. A 10-year-old reading alone who jumps into a later unit will stall and quit.

Proposed fix: Keep "Nothing is locked", but drop "Take them in any order". Replace with "Nothing is locked, so you can jump back to revise—if you are new, follow the numbers in order."

G-09 | Medium

Location: Unit 1, Lesson 1 (ar-g05.u1.l1, p. 11) and Unit 1 summary (ar-g05.u1 summary, p. 46).

What is wrong: "To say this, use one word for masculine nouns. Use another word for feminine nouns." / "hādhā goes with a masculine noun and hādhihi with a feminine noun."

Evidence: True only for singular nouns. Non-human Arabic plurals (even of masculine nouns like kitābun → kutubun, books) take hādhihi, and human plurals take hāʾulāʾi.

Proposed fix: Add "one" / "(singular)": "for one masculine noun" and "for one feminine noun". Add a one-line footnote in the parents' guide noting plural exceptions come later.

G-10 | Medium

Location: Unit 1, Lesson 4 (ar-g05.u1.l4, p. 29) and Unit 1 summary (ar-g05.u1 summary, p. 46), glossary entries for "nominal sentence" and "verb".

What is wrong: Defines "nominal sentence" as "a sentence that starts with a noun or this and needs no verb" and "verb" as "a word for an action or a happening, such as ran or ate".

Evidence: In Arabic grammar (jumla ismiyya), a nominal sentence starts with a noun/pronoun/demonstrative and can contain a verb later in its predicate (e.g. Zayd went—a structure the learner will encounter in Unit 5). Also, defining "verb" without "being (like is or am)" blurs why the lesson says there is "no verb" in "This is a book".

Proposed fix: Change "nominal sentence" to "a sentence that starts with a noun, a pronoun or this, and often needs no verb for is, am or are." Change "verb" to "a word for an action, a happening or being, such as ran, ate or is."

G-11 | Medium

Location: Unit 1, Lesson 2 (ar-g05.u1.l2, pp. 17, 19).

What is wrong: Step 2 says: "In Latin letters you see it as a-t-u-n at the end." Step 4 says: "A few words without it are still feminine".

Evidence: -atun only appears on indefinite nominative nouns; the very next lesson drops -n (al-ghurfatu, p. 26) and Lesson 8 changes -u to -i (aṭ-ṭāwilati, p. 68). Also, "a few" understates common feminine nouns without [Arabic] (female relatives/names, paired body parts like eye/ear/foot/hand, shamsun, arḍun, dārun, nārun, etc.).

Proposed fix: Say "often a-t-u-n (or -atu / -ati when the word changes ending)" and change "A few words" to "A number of common words".

G-12 | Medium

Location: Unit 1, Lesson 3 diagram (ar-g05.u1.l3, p. 24) and Unit 2, Lesson 5 Step 3 (ar-g05.u2.l5, pp. 51–52).

What is wrong: P. 24 diagram shows al- + qamaru = al-qamaru, al- + shamsu = ash-shamsu, stating "qamaru means moon. shamsu means sun." P. 51–52 orders slips: 1. al- (the), 2. baytu (house), 3. ṣaghīrun (small).

Evidence: Directly verified in p. 24 image. Standalone Arabic nouns taught everywhere else take tanwīn (qamarun, shamsun, baytun); bare qamaru/shamsu/baytu only exist once al- attaches. P. 24 even contradicts its own worked example directly below (baytun → al-baytu, "The ending changes too"). Putting al- on a separate slip also undermines Lesson 3's point that al- attaches as one word.

Proposed fix: Write qamarun / shamsun (showing -n drops when al- joins), and in Lesson 5 Step 3 make two slips (al-baytu and ṣaghīrun), or clearly attach al- with a join cue.

G-13 | Medium

Location: For parents and teachers (ar-g05 adults' guide, p. 7), Unit 3 opener (ar-g05.u3, p. 87), Unit 3 Lesson 9 (ar-g05.u3.l9, p. 89).

What is wrong: The adults' guide does not tell parents/fluent speakers why every single word keeps full formal case endings (-un, -atun, -u, -i), and [Arabic] is transliterated anā with no note on spoken length.

Evidence: In everyday spoken Arabic and pausal reading (waqf), -un and the t of -atun are dropped (kitāb, ṭāwila), and the final alif of [Arabic] is pronounced short (ana) in normal connected speech (long only in pause/special contexts). A fluent Arabic-speaking helper sitting beside a child may think the course is wrong or teach conflicting pronunciations.

Proposed fix: Add two sentences on p. 7 explaining that the course prints full written endings (-un, -atun, -u, -i) so learners see grammar clearly, even though speakers often drop them in pause/speech, and add a brief pronunciation note that anā is written with a final alif but usually read with a short final a (ana).

G-14 | Medium

Location: Unit 1, Lesson 3 (ar-g05.u1.l3, p. 25), Step 3 hint.

What is wrong: Hint says: "Read the Latin letters and look for the l."

Evidence: Gives away 100% of the sorting task (al- vs ash-) without checking understanding of sun/moon letters or Arabic script.

Proposed fix: Replace with a hint tied to the Arabic clue (once G-04 is fixed): "Look at the Arabic letter lām ([Arabic]): does it carry a small circle (sukūn), or does the next letter carry a w-mark (shadda)?"

G-15 | Medium

Location: Unit openers (ar-g05.u1 p. 9, ar-g05.u2 p. 48, ar-g05.u3 p. 87), Lesson 9–10 diagrams (pp. 89, 95), and model answers (ar-g05.u1 investigation p. 36, ar-g05.u2.l5 p. 53, l6 p. 59, l7 p. 65, u2 investigation p. 75).

What is wrong: All three unit opener teaching charts and both Lesson 9–10 diagrams display zero Arabic script (only Latin transliteration), and several model answers drop Arabic script halfway or entirely (e.g. p. 53 gives Arabic for al-baytu kabīrun but not al-baytu ṣaghīrun; p. 65 gives Arabic for mā hādhā? but not the answers; pp. 36, 59, 75 omit Arabic entirely).

Evidence: Verified directly in the chart images on pp. 9, 48, 87, 89, 95 and model-answer text. This breaks the course's own promise ("Every Arabic word comes with its Latin letters and its meaning", p. 4) and slows script familiarity for 10- to 11-year-olds.

Proposed fix: Show vocalised Arabic script alongside transliteration on all teaching charts and consistently across every model answer.

G-16 | Medium

Location: Vocabulary tables and prose (pp. 11, 19, 26, 34, 35, 56, 57, 62, 95) — incomplete/corrupted Arabic marks in text layer.

What is wrong: The extracted PDF text shows missing or incomplete harakat / glyphs at these exact spots:

p. 11 table: [Arabic] (no harakat; should be [Arabic]) and blank Arabic cell for haqibatun ([Arabic]).

p. 19 Step 4: [Arabic] (missing shadda on [Arabic] and tanwīn [Arabic]; should be [Arabic]).

p. 26 Step 4: [Arabic] (damma instead of [Arabic]; should be [Arabic]).

p. 34 table: [Arabic] and [Arabic] (missing [Arabic]), blank Arabic cell for haqibatun; p. 35: [Arabic] (looks like [Arabic] for [Arabic], should be [Arabic]).

p. 56 table: [Arabic] (no harakat; should be [Arabic]), [Arabic] and [Arabic] (missing [Arabic]); p. 57: [Arabic] (missing [Arabic]).

p. 62 table: [Arabic] ([Arabic]), [Arabic] ([Arabic]), [Arabic] ([Arabic]), blank Arabic cell for kursiyyun ([Arabic]).

p. 95 table & prose: blank Arabic cell for huwa ([Arabic]), [Arabic] ([Arabic]), [Arabic] ([Arabic]), and [Arabic] / [Arabic] (missing [Arabic]).

Evidence: Unsure whether these are YAML bugs or OCR drops. Several words that lost marks in text extraction ([Arabic], [Arabic], [Arabic], [Arabic], [Arabic], [Arabic], [Arabic], [Arabic]) rendered cleanly inside image crops on pp. 17, 20, 23, 29, 42, 58, 71, 79, 83, 90, 92. However, no Arabic teacher has checked the YAML files, so every item above must be audited directly in source.

Proposed fix: Run an automated script + native Arabic teacher check on every YAML entry in ar-g05 to verify full, consistent tashkīl (shadda, sukūn, tanwīn, fatḥa/kasra/ḍamma) on every word and table cell.

G-17 | Medium

Location: Unit 1 Check A Q3 (pp. 39–40), Unit 1 Check B Q3 (pp. 43–44), Unit 2 Check A Q3 (p. 78), Unit 2 Check B Q3 (p. 82).

What is wrong: Each question tells learners "The verse's spelling has extra marks", while wrong-option feedback and hints instruct: "Look for an alif and then a lam at the start of a word."

Evidence: In Uthmani script (Tanzil), initial al- is written with hamzat al-waṣl ([Arabic])—an alif with a tiny [Arabic]-like loop above it—not plain [Arabic], and [Arabic] (Q 2:2) / [Arabic] (Q 1:2) / [Arabic] (Q 1:6) also use dagger alif ([Arabic]). Saying only "extra marks" gives a 10-year-old who reads alone no way to identify [Arabic] as the alif of al- (or understand why [Arabic] looks different from [Arabic] in Lesson 1).

Proposed fix: Add a one-line mini-key on those Qur'an cards showing [Arabic] ("an alif with a tiny loop on top, meaning it connects smoothly in reading") and [Arabic] ("a tiny standing alif for the long ā sound"), keeping the Tanzil text itself untouched.

G-18 | Medium

Location: Unit 2, Lesson 7 (ar-g05.u2.l7, p. 63) and Lesson 8 (ar-g05.u2.l8, p. 69) "Read more" citations; For parents and teachers (ar-g05 adults' guide, p. 7).

What is wrong:

Lesson 7 cites "Thatcher's grammar of 1911, pages 53 and 426. It gives the words for this and what."

Lesson 8 cites "Thatcher's Arabic grammar of 1911, page 384. The ending after a place word is on page 41."

Adults' guide states words were checked against "Thatcher's Arabic grammar of 1911 and Hava's dictionary of 1899, and against Wiktionary", plus "Some forms are worked out from a printed rule".

Evidence: The Internet Archive table of contents/index for Thatcher (1911) lists Demonstrative pronouns on p. 53 f., Interrogative pronouns on p. 54 f., Personal pronouns on p. 31, Declension/Genitive from p. 40, and Adverbs on p. 305. I could not inspect pp. 5, 8, 24, 26, 41, 384, or 426 directly; however, p. 426 (near the end of the book) and p. 384 appear likely to be vocabulary/index entries rather than grammar explanations of mā and ayna—so verify those exact page numbers. Also, 1899/1911 reference books plus crowdsourced Wiktionary and AI-derived forms are not a substitute for modern pedagogical Arabic review.

Proposed fix: Check every Thatcher 1911 page citation against the actual 1911 print scan (fix p. 426 → likely p. 54 if citing the grammar rule for mā, and confirm p. 384 vs p. 305 or vocabulary listing). Have a qualified Modern Standard Arabic teacher review every form. (Note also: Part 1 cites only Thatcher, never Hava or Wiktionary.)

G-19 | Medium

Location: Unit 1 check, forms A and B (ar-g05.u1 check A, pp. 38–41; check B, pp. 42–45).

What is wrong: Neither check form tests sun letters vs moon letters at all.

Evidence: Sun vs moon assimilation is the core focus of Lesson 3 (1 of only 4 lessons in Unit 1). Both checks only test recognising al- as meaning "the" or locating al- inside a Qur'anic verse.

Proposed fix: Add at least one sun/moon identification question (with Arabic sukūn/shadda cue visible) to both Form A and Form B.

G-20 | Medium

Location: Unit 2 check, form B (ar-g05.u2 check B, p. 83), Q4.

What is wrong: Asks learners to sort [Arabic] (jamīlatun), [Arabic] (qaṣīratun), [Arabic] (ṭawīlun), and [Arabic] (jamīlun) into "A book" vs "A bag".

Evidence: Visually verified in the p. 83 image crop: all four Arabic words, harakat, and transliterations are correct. However, none of these three adjectives were taught in Unit 2, and no English meanings are given (beautiful, short, long/tall). While ending-based sorting still works as a transfer check, dropping three unglossed words into a check form without saying they are new can throw a 10-year-old off.

Proposed fix: Add a short line above the sort: "These words are new—use the ending to sort them!" and give their meanings in parentheses or feedback (beautiful, short, long).

G-21 | Medium

Location: Unit 2, Lesson 8 (ar-g05.u2.l8, pp. 68–72).

What is wrong: Introduces [Arabic] (fī, "in") in Step 2 prose and the "Words for this lesson" table, then never uses fī in the diagram, worked example, ordering task, MCQs, model answer, handout, or Unit 2 checks. (OCR also prints fin for fī in Step 2 prose—verify YAML.)

Evidence: Every single sentence in Lesson 8 uses only ʿalā ("on").

Proposed fix: Either add at least one full practice sentence with fī (e.g. [Arabic], al-qalamu fī al-ḥaqībati — "the pen is in the bag"), or remove fī from the Lesson 8 vocab table if Unit 4 covers it.

G-22 | Medium

Location: Contents (p. 2), Course page (p. 5), Unit 2 opener (p. 48), and Unit 2, Lesson 8 heading (ar-g05.u2.l8, p. 67).

What is wrong: Lesson 8 is titled "Where did it go?"

Evidence: Uses English past tense in Unit 2 (three units before past verbs begin in Unit 5), while the Arabic taught is purely a present-location nominal question (ayna al-qalamu? — "Where is the pen?").

Proposed fix: Rename to "Where is it?" or "The lost pen".

G-23 | Medium

Location: Unit 2, Lesson 6 (ar-g05.u2.l6, pp. 55–56) and Unit 2 investigation (ar-g05.u2 investigation, p. 73).

What is wrong:

Lesson 6 Step 1 says: "He wants labels that say the thing is new, or the thing is old." Yet old (qadīmun/qadīmatun) is never taught in Lesson 6—it only appears later in the Unit 2 Investigation (p. 73).

Unit 2 Investigation intro says: "A classroom shelf has a new book, an old bag, a clean room and a big house. Make a two-column match of the words that describe them." Yet the table "Pairs to match" omits clean (naẓīfun/naẓīfatun)—and a "clean room and a big house" cannot sit on a "classroom shelf".

Evidence: Direct text comparison across pp. 55–57 and p. 73.

Proposed fix: Either add qadīmun/qadīmatun to Lesson 6 or remove "or the thing is old" from its Step 1 prompt. In the Investigation (p. 73), add naẓīfun/naẓīfatun to the pairs table and change "A classroom shelf has..." to "A school has..." (or keep the shelf to classroom objects).

G-24 | Medium

Location: Unit 1, Lesson 1 (ar-g05.u1.l1, p. 10) Step 1; Unit 1, Lesson 4 (ar-g05.u1.l4, p. 32); Unit 1 investigation (pp. 36–37); Unit 2 investigation (p. 75); Unit 2 Check A (p. 80).

What is wrong:

Lesson 1 Step 1 correct answer says "The word depends on the group of the thing." — directly conflicting with Step 2 and the hint ("Look at the words, not at the things", "The groups are about words").

Feedback repeatedly hedges: "it is feminine here" (p. 32), "A chair is masculine here." (p. 36), "A room is feminine here." (pp. 37, 75), "The school is feminine here." (p. 80).

Evidence: "here" sounds like a room or chair might switch gender elsewhere, which confuses a 10-year-old trying to learn fixed grammatical gender.

Proposed fix: Change "group of the thing" to "group of the noun (word)" and drop "here" from every "is masculine/feminine here" feedback line.

G-25 | Medium

Location: Unit 1, Lesson 4 (ar-g05.u1.l4, p. 30), Step 3 "Put the parts in order".

What is wrong: Instructions say: "Sentence parts are on two slips. Put them in the order you say them. Then check the English." The actual interaction underneath is not an ordering task—it is a 3-choice "Open any choice. You can try them all." menu with no English sentence to check.

Evidence: Mismatch between prompt directions and interactive format; a child looking for draggable slips will be confused.

Proposed fix: Either turn Step 3 into an actual two-slip ordering task (matching Step 3 of Lesson 5, p. 51) or rewrite the prompt to match the 3-choice exploration ("Try each choice to see what happens").

G-26 | Medium

Location: Course page (ar-g05, p. 4), Unit 1 opener (ar-g05.u1, p. 9), Lesson 1 (p. 10), Lesson 2 (p. 17), Unit 1 Check A (p. 40), Unit 2 summary (p. 86), Unit 3 Lesson 9 (pp. 89–91).

What is wrong: Inconsistent transliteration and hyphenation in plain headings and prose: hadha/hadhihi (pp. 4, 9, 10, 40) vs hādhā/hādhihi (everywhere else—including on p. 40 right above hādhihi with macron!); ma or ayna (p. 86 handout) right below mā (p. 86 Q&A); ta marbuta without macrons/dot (p. 17); -atun (pp. 89–91) vs atun (pp. 17–21, 35, 58).

Evidence: Confirmed on same pages (hadha vs hādhihi on p. 40; ma vs mā on p. 86). Note that this needs double-checking against YAML for OCR losses vs real plain-ASCII inconsistencies.

Proposed fix: Pick one transliteration rule (full macrons/underdots everywhere—even in headings and handouts—or plain ASCII in headings with a note) and standardise -atun with a leading hyphen everywhere it represents an ending.

G-27 | Medium

Location: Unit 1, Lessons 1–2 (ar-g05.u1.l1–l2, pp. 10–21) and For parents and teachers (ar-g05 adults' guide, p. 7).

What is wrong: Grade 4–5–6 progression check:

Entry (from Grade 4): Grade 4 ends with nouns and gender, this for masculine and feminine, places, in and on. Lessons 1–2 spend two full lessons plus a 20-minute investigation re-teaching gender and hādhā/hādhihi from zero with no "quick review / skip ahead if you know this" bridge. (By contrast, Lesson 8 handles ʿalā/fī smoothly with "Two place words you may know".)

Exit (before Grade 6): Part 1 properly stays out of present tense, roots/patterns, and directions. However, the adults' guide (p. 7) says "It does not teach the present tense or word roots"—omitting patterns and directions. (Note also for reviewing later parts: Contents p. 2/p. 5 lists Unit 7 Lesson 25 "Yesterday, today, tomorrow", which should be checked for any stray present/future verb creep.)

Evidence: Direct comparison against the stated Grade 4–6 boundaries.

Proposed fix: Keep Lessons 1–2 accessible to newcomers (since "No other course needed", p. 4), but label them "Review / quick start" for learners already comfortable with hādhā/hādhihi and gender. On p. 7, update the boundary sentence to mention present tense, roots and patterns, and directions.

G-28 | Low

Location: Unit 3, Lesson 10 (ar-g05.u3.l10, p. 95), Step 2 table and prose.

What is wrong: States "Use huwa for a boy or a man. Use hiya for a girl or a woman." without noting they also mean "it" for masculine/feminine objects; table glosses waladun as "a boy" while bintun is "a girl; a daughter".

Evidence: Accurate so far, but slightly incomplete and asymmetrical (waladun can also mean "child/son").

Proposed fix: Add a brief adults' guide note that huwa/hiya double as "it" for things; either trim bintun to "a girl" or align waladun ("a boy; a son").

G-29 | Low

Location: Unit 1, Lesson 1 (ar-g05.u1.l1, pp. 10–14).

What is wrong: qalamun (pen) and ghurfatun (room) appear in the teaching diagram (p. 12) and Step 4 MCQs (pp. 13–14) without being listed in "Words for this lesson" (p. 11). Also, Step 1 says each label must say "this is" and Step 2 gives hādhā kitābun without noting "is" is omitted (which is held back until Lesson 4), even though Lesson 1 can be read standalone.

Evidence: Text comparison pp. 10–14.

Proposed fix: Add [Arabic] (qalamun) and [Arabic] (ghurfatun) to the Lesson 1 vocab table, and add a 6-word preview note in Step 2: "(Arabic leaves out 'is' here—Lesson 4 explains why.)"

G-30 | Low

Location: Unit 1, Lesson 2 (ar-g05.u1.l2, p. 20) Step 4 rubric; Unit 1, Lesson 4 (ar-g05.u1.l4, p. 30) Step 4 lead-in.

What is wrong:

Lesson 2 prompt: "On paper, write three words with a round ta. Circle the ending in each." Rubric bullet 3 adds an unrequested requirement: "I wrote hādhihi next to one of them."

Lesson 4 Step 4 lead-in: "Now write a label for something you have not labelled."—followed by an MCQ, not a writing task.

Evidence: Direct quote mismatch on pp. 20 and 30.

Proposed fix: Either add "and write hādhihi next to one of them" to the Lesson 2 prompt or remove bullet 3; change Lesson 4 Step 4 lead-in to "Now choose a label...".

G-31 | Low

Location: Systemic template/UI issues across Part 1:

Course page (ar-g05, p. 4): button reads "Start the first case" (leftover detective/mystery wording).

Course page (ar-g05, pp. 4–5): lesson list jams <ol> numbers onto global lesson numbers, rendering 1.5, 2.6, 3.7, 4.8, 1.9… 4.32 (looks like decimal lesson numbers).

Unit openers (ar-g05.u1 p. 9, u2 p. 48, u3 p. 87): clipped header reads "What did you do? Unit 1 Draft" (etc.), referencing past tense before Unit 5.

Eight lessons (ar-g05.u1.l1–l4, ar-g05.u2.l5–l8, pp. 15, 21, 27, 33, 54, 60, 66, 72): doubled heading "Without a screen: Without a screen". (Compare Lesson 9 p. 93, which uses a proper custom subtitle.)

Writing/drawing tasks (pp. 15, 20, 32, 36, 53, 59, 65, 71, 75): boilerplate rubric heading "A good explanation does three things:" on tasks asking for labels, drawings, or word pairs—not explanations.

Check Form B closing blocks (ar-g05.u1 check B p. 45, ar-g05.u2 check B p. 84): copy-pasted "Try the second set when you are ready." on Form B itself (which is the second set).

Evidence: Observed consistently across rendered text headings.

Proposed fix: Fix the YAML/UI templates: rename button to "Start Lesson 1"; remove duplicate list numbering; show full course title or drop "What did you do?" from unit headers; give each "Without a screen" box a unique title; change rubric header to "Check your work:"; and change Form B's closing message to "You finished both sets!".

G-32 | Low

Location: Proofreading, wording, and minor story/task slips:

p. 9 (ar-g05.u1): "You use the and read..." → put "the" in quotes.

p. 2 & p. 6: Contents lists "Podcast: draft script (no recording exists)" vs Course page link "Podcast episode".

p. 6 vs p. 7: "Draft written with AI help" vs "It was written by AI".

p. 8 (ar-g05 adults' guide): references "the Corrections page", which is not visible in Course page links (p. 6). Confirm it is linked in the live footer.

p. 40 (ar-g05.u1 check A, Q4): run-on "kursiyyunA chair is masculine." (missing full stop/space).

p. 40 (ar-g05.u1 check A, Q5): "She says is is missing." → "She says 'is' is missing."

p. 47 (ar-g05.u1 summary, Handout Box 3): "draw the sun and the moon with al-" → clarify "with ash-shamsu and al-qamaru".

p. 67 (ar-g05.u2.l8, Step 1): story says Sara "cannot find her pen", while the picture caption directly below says "A pen lies on the table." (Slightly spoils the story.)

p. 72 (ar-g05.u2.l8, "Without a screen"): "Move the pen and try again." risks the child placing the pen under or beside things before Unit 4 teaches those words. Specify "on a table, on a book, or in a bag" (once fī is taught).

pp. 90–92 (ar-g05.u3.l9, Steps 3–4): visually verified in p. 90 & p. 92 crops—pairs muʿallimun word-by-word ([Arabic] (anā) [Arabic] (muʿallimun)), while keeping tilmīdhun whole ([Arabic] (anā tilmīdhun)).

Evidence: Direct quotes from the specified pages.

Proposed fix: Apply each copy edit directly.

G-33 | Low

Location: Qur'an items in Unit 1 Check A Q3 (p. 39), Check B Q3 (p. 43), Unit 2 Lesson 5 (p. 51), Check A Q3 (p. 78), Check B Q3 (p. 82).

What is wrong: Pickthall's (1930) exact translations ("This is the Scripture whereof there is no doubt, a guidance unto those who ward off (evil).", "Praise be to Allah, Lord of the Worlds,", "Show us the straight path,") match the published 1930 text, but archaic phrasing like "whereof", "unto", "Scripture", and "ward off (evil)" is hard for a 10- to 11-year-old reading alone. In addition, Check B Q3 of Unit 2 repeats Q 1:2 from Unit 1 Check B Q3, and Check A Q3 of Unit 2 repeats Q 1:6 already worked through in Lesson 5.

Evidence: Direct text check against Pickthall (1930) and cross-unit comparison.

Proposed fix: Keep Pickthall unchanged as stated, and add a tiny one-line plain-wording note beneath Q 2:2 ("whereof = in which; unto = for"). Where possible, swap repeated check verses for fresh short verses showing al- so checks test transfer rather than recall.

G-34 | Low

Location: Minor hints and explanation phrasing:

Lesson 1 Q&A (ar-g05.u1.l1, p. 15): "Does the word for this come before or after the noun? | Before." — add "in sentences like 'this is a book'" (since post-noun hādhā occurs in phrases like kitābī hādhā).

Lesson 2 Step 1 hint (ar-g05.u1.l2, p. 16): "Compare the word for a bag with the word for a table." — learners have not seen those words yet in Step 1 (especially if starting at Lesson 2).

Lesson 3 Step 4 hint (ar-g05.u1.l3, p. 25): "Which card has al- at the front?" — nearly gives away the answer since only one option starts with al-.

Lesson 5 Step 2 (ar-g05.u2.l5, p. 50): calls the big house "a thing, not a full sentence" — clearer as "a phrase, not a full sentence".

Evidence: Direct quotes on pp. 15, 16, 25, 50.

Proposed fix: Tighten each line to match the student's knowledge at that exact step.

G-35 | High (pending visual inspection)

Location: AI-generated scene illustrations across Part 1 — classroom corner (pp. 10, 18, 28, 34), sky (p. 22), big/small house (p. 49), two children at a table (p. 61), tidy room (p. 67), teacher at blank board with boy and girl (pp. 88, 94).

What is wrong: Only one AI illustration—the wooden shelf with two books and two backpacks (ar-g05.u2.l6, p. 55)—was visually rendered in the copy I received (and it passed cleanly: accurate new vs old contrast, no gibberish writing, no logos, nothing objectionable). The other seven scene illustrations (used across 10 pages) could not be inspected visually. In addition, reusing the exact same classroom-corner illustration four times across Unit 1 (Lessons 1, 2, 4, and the Investigation) gives children little visual novelty or task support.

Evidence: Extraction limitation. In particular, pp. 61, 88, and 94 depict human figures (children and a teacher); while the adults' guide discloses that they are drawings of made-up modern people and no prophets/angels/Companions appear, a human reviewer must verify modest clothing, natural hands/faces, zero stray AI text, and whether offering a non-human/text-only option on the page itself helps conservative Muslim families.

Proposed fix: Have a human reviewer inspect every AI illustration at full site size (checking for writing artifacts, hands/faces, modesty, and accurate matching of story objects—e.g. closed door, bag beside table, ball under bed, pen on table) and consider varying or annotating Unit 1's four-times-reused classroom image.

Teacher's Review for Ages 10 to 11 (Part 1 Overview)

Clarity & solo reading (1): Generally calm, short sentences well-calibrated for 10- to 11-year-olds. Main friction points are Pickthall's archaic English in Q 2:2 (G-33), "group of the thing" / "feminine here" (G-24), unexplained aṣ-/aṭ-/an- (G-05), Uthmani [Arabic] (G-17), and consistent British English ("full stop", "colour", "carer", "practise"—fine as long as intentional).

Length & skills required (2): Four-step 10-minute lessons are punchy, readable, and forgiving (realistically 6–10 minutes; 20-minute investigations take ~10–12 minutes). Zero typing, no maps, no dates, no heavy abstract comparisons. The two real skill mismatches are asking solo readers to "hear" Arabic without audio in Lesson 3 (G-04), exposing them to an English TTS voice on the Listen button (G-01), and asking them to spot/circle the round ta in Arabic script without showing [Arabic]/[Arabic] (G-06).

Safety, tone & rulings (3): No frightening, shaming, or child-duty rulings found anywhere in Part 1. Tone is genuinely supportive ("A wrong guess is fine. It shows you where to look.", "No timer.", "counts as practice"). Safeguarding is strong: strictly made-up children, no recordings/uploads/accounts, and "another adult your parent or carer approves" for Qur'an recitation.

Pictures (4): Visually verified teaching diagrams on pp. 9, 12, 17, 24, 29, 48, 50, 57, 63, 69, 87, 89, 95 and the shelf illustration on p. 55. Diagrams on pp. 50 (al-baytu kabīrun) and 69 (al-qalamu ʿalā aṭ-ṭāwilati) are genuinely clear and helpful; p. 17 (Look at the end of the word) and p. 24 (qamaru/shamsu) need fixing; unit opener charts need Arabic script. The remaining AI illustrations could not be viewed (see G-35).

Curriculum boundaries (5): Entry re-teaches Grade 4 basics from scratch without flagging them as a review option (G-27); Part 1 cleanly stops before Grade 6's present tense, roots/patterns, and directions.

What a 10–11-year-old would enjoy vs where they'd give up (6): They will enjoy the concrete micro-stories (sticky labels, mystery object game, pretend-play teacher badge, model houses), zero-timer reassurance, short 4-step rhythm, and crisp visual card diagrams (pp. 50, 69). They are most likely to give up if they click "Listen" and hear mangled English-accented Arabic, follow "Take them in any order" into a later unit, hit Lesson 3 with no audio or sukūn/shadda clue, get baffled by sudden aṣ-/aṭ-/an- mutations in Unit 2, or try Lesson 2's round-ta circling task without seeing [Arabic]/[Arabic] in the diagram.

Answer Keys Summary

I checked every [Correct answer], sorting model answer, ordering model answer, and "Show me the answer" panel across pages 1–95. No incorrect or double-defensible answer keys were found in Part 1. (The only assessment flaws are the giveaway hint in G-14, missing sun/moon check in G-19, unglossed new adjectives in G-20, and repeated Qur'anic verses in G-33.)

Pages read: 95 of 95 pages.

What I did not / could not check:

Pages 96–379 (Parts 2, 3, and 4: rest of Unit 3, Units 4–8, refreshers, final exhibition, podcast script, sources, vocabulary list, and AI image log).

Seven AI-generated scene illustrations (pp. 10, 18, 22, 28, 34, 49, 61, 67, 88, 94) that were not visually rendered in this extraction—only their captions and alt text were visible.

Exact rendered Arabic script and harakat on pages without image crops (especially Qur'an verses on pp. 39, 43, 51, 78, 82 and the vocab table spots listed in G-16), because the PDF text layer dropped or distorted some glyphs and vowel marks.

Audio / live site UI behaviour (the Listen button, interactive drag/sort controls, links such as "Corrections" and "Print pack", and whether ar-g05's site styling renders <ol> numbers fused onto lesson numbers as in G-31).

Thatcher (1911) exact page contents for pp. 5, 8, 24, 26, 41, 384, and 426 (only the TOC/index locations of Demonstratives p. 53 f., Interrogatives p. 54 f., Personal pronouns p. 31, Declension/Genitive p. 40, and Adverbs p. 305 were verified).

Not approved. Ready for Part 2 (pages 96–190) whenever you send it.

<!-- answer 2 (part 2) -->

Gemini said

Not approved for publication. This is a pre-human draft review of ar-g05-part2.pdf (PDF pages 96–190: Unit 3 Lesson 10 through Summary, all of Unit 4, and Unit 5 Lessons 17–20, Investigation, and Check A Q1 into the start of Q2).

Because the final G- number from Part 1 is not visible in this thread, findings below are numbered G-P2-01 through G-P2-18 so they can be renumbered directly after Part 1's last ID. Clear PDF/OCR extraction artifacts (such as [Arabic] for [Arabic], [Arabic] for [Arabic], $M_{9}$ for [Arabic], reversed parentheses )huwa(, l11–l20 read as 111–120, and dropped macrons/underdots where images confirm correct rendering) are excluded unless noted as requiring source verification.

High Priority (Verify Before Publishing)

G-P2-01 — Qur'an 20:14 ending vowel ([Arabic] vs [Arabic]) and Pickthall punctuation: The extracted Arabic ends in [Arabic] (with a fatḥa on [Arabic]), whereas standard Ḥafṣ ʿan ʿĀṣim / Tanzil Uthmani text has an unvowelled final yāʾ ([Arabic], li-dhikrī). No image of the Qur'an box appeared for this page, so confirm whether this is an OCR artifact or an actual vowel error in the source YAML; the page promises Tanzil Uthmani text "shown unchanged." Also check Pickthall (1930) punctuation at "I, even I, am Allah, There is no God save Me." (capital T after a comma suggests a period was replaced by a comma). Word 2 ([Arabic], anā) is correct as keyed
.

ar-g05-part2.pdf
Medium Findings

G-P2-02 — Arabic/Latin mismatch on [Arabic] vs Hindun (diptote vs triptote): Visually confirmed on p. 190: the Arabic prints [Arabic] (single ḍamma, Hindu), while the transliteration immediately beside it prints Hindun (-un). The same mismatch appears in the text layer of p. 172, while pp. 107, 121–122, and 187 give Hindun. Classical grammar permits either triptote or diptote for three-letter feminine proper names with a vowelless middle consonant, though modern school Arabic commonly prefers diptote [Arabic] (Hindu). Fix: choose one form ([Arabic] / Hindu or [Arabic] / Hindun), standardize it throughout Arabic and Latin text, and note the classical optionality in the adults' guide
.

G-P2-03 — Tautological model sentences in Lesson 12 Step 4: Visually confirmed on both pages. Lesson 12 teaches "Sentence 1 names the person; Sentence 2 says what he/she is," yet both Step 4 items give no name for the teacher and key "[Arabic]. [Arabic]." ("This is a teacher. She is a teacher.") and "[Arabic]. [Arabic]." ("This is a teacher. He is a teacher."). Fix: give the made-up teachers names (e.g., Maryam / Salīm) for sentence 1, or switch sentence 2 to an adjective already taught (e.g., hādhihi muʿallimatun. hiya nashīṭatun.)
.

G-P2-04 — Mixed LTR word-by-word Arabic vs RTL Arabic sentences: Visually confirmed on pp. 103, 109, 110, and 112: inline glosses place Arabic words left-to-right inside English prose ([Arabic] (huwa) [Arabic] (tilmīdhun) puts [Arabic] on the left and [Arabic] on the right), reversing Arabic word order for a learner reading RTL. On those very same pages (and cleanly across Unit 4, e.g., [Arabic] on p. 146), full Arabic phrases run RTL. Fix: keep every Arabic sentence intact in RTL order, followed by its LTR transliteration in parentheses
.

G-P2-05 — Check tanwīn rendering on [Arabic] and [Arabic]: In the cropped images on p. 103 ([Arabic]) and p. 118 ([Arabic]), [Arabic] (and [Arabic] on p. 118) appear to show a single ḍamma ([Arabic]) rather than the twin-stroke ḍammatān ([Arabic]) visible on [Arabic] (p. 109), [Arabic] (p. 110), and [Arabic] / [Arabic] (p. 112). Fix: inspect the YAML source for Lesson 11 and Unit 3 Check A Q4 to confirm U+064C ([Arabic]) is used wherever the Latin ends in -un
.

G-P2-06 — Unidiomatic phrase [Arabic] ("he washed the face"): Even with p. 177's note ("Here it is Zayd's face."), [Arabic] sounds unnatural in Arabic compared with [Arabic] (ghasala wajhahu, "he washed his face"). Fix: either introduce wajhahu as a set phrase for this lesson, or explicitly tell teachers/learners that natural Arabic adds -hu ("his") and al-wajha is simplified only to defer possessive endings
.

G-P2-07 — Confirm Uthmani orthography in uncropped Qur'an boxes (Q 112:1, Q 30:18, Q 48:18): Extracted text loses dagger alifs and hamzat al-waṣl ([Arabic], [Arabic], [Arabic]), and no image crops appeared for these three Qur'an boxes. All three word-count answers (Q 112:1 word 2 = [Arabic], Q 30:18 word 3 = [Arabic], Q 48:18 word 8 = [Arabic]) and their Pickthall (1930) translations are accurate. Fix: verify visually on the rendered pages that unmodified Tanzil Uthmani glyphs display intact
.

ar-g05-part2.pdf
Low Findings

G-P2-08 — Thatcher (1911) citation typos and double p. 279 claim: "pages 31" (p. 102) and "pages 41" (p. 128) use plural "pages" for a single page number. In addition, "page 279" is cited for both ṣabāḥan (p. 177) and the nominative doer ending -u (p. 183). Fix: change "pages" to "page" and verify both p. 279 references—plus pp. 24, 31, 41, 53, 62–63, and 299–301—against the 1911 book directly
.   
ar-g05-part2.pdf

G-P2-09 — Unused vocabulary item [Arabic] (dhahaba) and unglossed supporting words: Lesson 20's table introduces [Arabic] (dhahaba, "he went"), yet it never appears in any diagram, example, question, investigation, or check item through p. 190. Fix: put it into a model sentence (it fits Step 1's "Off to school" scene naturally) or remove it. Also confirm that words used without appearing in these lessons' word tables—waladun, bintun, ayna, al-bayti, al-bābi, al-wajha, al-khubza, and al-ḥalība—were already introduced in Part 1 or Grade 4, or gloss them inline on first appearance
.   
ar-g05-part2.pdf

G-P2-10 — Copy typo "doors choose" and tahta ahta check: On p. 140, "It is next to the doors choose bi-janibi" should read "door, so choose bi-jānibi." On p. 147, the text layer reads (al-kuratu tahta ahta as-sarīri); the p. 147 image crop shows taḥta once cleanly, so confirm the underlying YAML has no duplicate ahta
.   
ar-g05-part2.pdf

G-P2-11 — Wrong closing message on Check B: Both Unit 3 Check B (p. 122) and Unit 4 Check B (p. 160) end with Check A's copy: "Try the second set when you are ready." Fix: update Form B's ending to invite learners to revisit the first set or move to the unit summary
.   
ar-g05-part2.pdf

G-P2-12 — Duplicate "Without a screen: Without a screen" heading in Unit 5: Every lesson in Unit 5 repeats the section label as the task title, unlike Units 3 and 4 (Two cards, Fold a hiding card, etc.). Fix: supply short activity titles for Lessons 17–20 (e.g., Ticked boxes, Fold a verb strip, Three morning boxes, Two-box arrow)
.   
ar-g05-part2.pdf

G-P2-13 — Template leak "A good explanation does three things:" + Unit 3 Investigation alignment: That checklist header appears on non-explanation tasks across all three investigations (name card lines, room labels, rewriting sentences for Hind). Fix: match the label to each deliverable ("A good card / label set / rewrite does three things:"). In Unit 3's Investigation Step 2, the model uses anā ... huwa ... rather than Lesson 12's hādhā ... huwa ...—acceptable, but make the instruction clearly link both patterns
.   
ar-g05-part2.pdf

G-P2-14 — Unit 4 diagram clarity: On p. 125, khalfa shows a half-circle peeking above the box, which can momentarily look like a cap/sun rather than occlusion (khalfa on p. 133 with the house and tree is much clearer). On p. 128, fī al-ghurfati sarīrun shows a bed with no room walls or window to convey "in the room." On pp. 133 and 144, the chair overlaps the tabletop awkwardly, blurring depth separation for amāma
.   
ar-g05-part2.pdf

G-P2-15 — Linguistic/feedback polish for teachers and older readers:

Transliterations assimilate sun letters (aṭ-ṭāwilati, as-sarīri) while leaving preceding vowels unelided (fī al-ghurfati, ʿalā aṭ-ṭāwilati, khalfa al-bayti, bi-jānibi al-bābi)—fine for beginner word-matching, but note that policy in the adults' guide.

Unit 4 groups prepositions (fī, ʿalā, ḥurūf jarr) with locative adverbs (amāma, khalfa, taḥta, ẓurūf makān taking iḍāfa) and bi-jānibi under "place words"; clarify that distinction for teachers.

Lesson 18's rule ("Take the last -a off... Put -at in its place") yields the right output, though teachers should note Arabic actually retains the final fatḥa and appends silent [Arabic].

Defining amāma strictly as "nearer to you" works for houses/gates, less so for objects with intrinsic fronts (chairs, people); p. 150's "nearer than a door" should read "nearer to you than a door."

On p. 190 (Check A Q1 distractor 2), [Arabic]. [Arabic]. also switches verb gender back to masculine in sentence 2—mention that in the feedback alongside Hind.

Verify qara'at keeps its apostrophe on p. 172 (extracted as qaraat)
.   
ar-g05-part2.pdf

G-P2-16 — Inconsistent draft/review disclaimers: "No Arabic teacher has checked this course yet." appears in Unit 3–4 "Read more" boxes but disappears in Unit 5 (pp. 166, 172, 177, 183). Investigations, Checks, and Summaries also omit the "Draft written with AI help..." footer present on unit intros and lessons. Standardize across printable pages
.   
ar-g05-part2.pdf

G-P2-17 — Context sensitivity, offline-task focus, and Grade 4 overlap: Lesson 11 Step 4 places Zayd and Hind at a "made-up swimming pool"; for an Islamic school Grade 5 course (ages 10–11), swapping to a park or classroom avoids an unnecessary cultural friction point if ever illustrated. (No Sunni-framing or doctrinal errors were found across pp. 96–190; Zayd's morning routine on p. 177 rightly adds "one example, not a rule for every family.") On p. 143, "Write tahta next to the bed" could confuse a child making a hiding card—"under the bed" or "on the ball" is clearer. Offline tasks across Units 3–5 use Latin transliteration only; confirm Grade 5 intends to defer Arabic recognition/copying that heavily. Also verify how Units 3–4 (demonstratives, basic room prepositions) clearly advance beyond Grade 4 (ar-g04) rather than re-teaching it unchanged
.   
ar-g05-part2.pdf

G-P2-18 — Minor formatting & English clarity nits: Inline examples alternate between word-by-word glosses ([Arabic] (huwa) [Arabic] (waladun)) and whole-phrase glosses ([Arabic] (anti bintun nashīṭatun)). Lesson 20 Step 4 uses lowercase t after a period (akala al-khubza. thumma ...). On p. 165, "he read" can briefly look like present tense until Step 3 clarifies it; "he read (already finished)" eliminates hesitation
.   
ar-g05-part2.pdf

Answer-Key Verification

All keyed answers on pp. 96–190—every lesson Step 1/3/4 check, try-another item, investigation prompt, Unit 3 Checks A & B, Unit 4 Checks A & B, Unit 5 Investigation, and Unit 5 Check A Q1—match the intended Arabic/English meanings and Qur'an word positions (subject to the Lesson 12 tautology in G-P2-03, the [Arabic]/Hindun mismatch in G-P2-02, and the Q 20:14 vowel check in G-P2-01). Unit 5 Check A Q2 cuts off mid-choice at the bottom of p. 190 and continues into Part 3
.   
ar-g05-part2.pdf

Pages Read and What Was Not Checked

Pages read: 95 of 95 pages (extracted text of PDF pages 96–190 in full, plus partial cropped images where provided—diagrams, tables, and page-top snippets across 46 pages).

What I did not check:

Full rendered page layouts beyond the partial image crops attached in this PDF (so uncropped Arabic text—especially the Qur'an boxes on pp. 116, 120, 154, and 158, and the bottom of p. 147—must be visually verified in the live site/YAML).

The AI-generated scene illustrations described in captions (pp. 100, 106, 126, 132, 145, 164, 170, 175, 176, 181); only p. 138's bedroom picture appeared visually.

Thatcher's Arabic Grammar of the Written Language (1911) physical/PDF pages (24, 31, 41, 53, 62–63, 279, 299–301), live tanzil.net files, or the 1930 Pickthall source directly.

Audio recordings (none exist yet in this draft).

Unit 5 Check A Q2–Q5, Check B, Summary, and Units 6–8 (Part 3 onward), as well as Part 1 (pp. 1–95) and the actual ar-g04 PDF pages.

Status: Not approved—human Arabic teacher and curriculum review required before publication.

<!-- answer 3 (part 3) -->

Gemini said

Not approved for publication. This is a pre-human draft review of ar-g05-part3.pdf (PDF pages 191–285: Unit 5 Check A Q2–Q5 through Summary, all of Units 6 and 7, and Unit 8 Lessons 29–30 into the start of Lesson 30's "Try another example")
.   
ar-g05-part3.pdf

Continuing Part 2's G-P2-xx convention so IDs can be renumbered directly after Part 1 and Part 2, findings below are numbered G-P3-01 through G-P3-16 (continuing from G-P2-18). Obvious OCR/PDF-extraction glitches verified clean in attached page images—such as [Arabic] omitted from text extraction on p. 207, [Arabic] / [Arabic] for [Arabic] on pp. 217–218, [Arabic] for [Arabic] on p. 229, and l21–l30 read as 121–130—are excluded, while uncropped text anomalies are flagged strictly for YAML verification
.   
ar-g05-part3.pdf

High Priority (Verify Before Publishing)

G-P3-01 — "Drew, five ways" table lists only three forms (p. 282): Under Lesson 30 Step 2 ("The five endings"), the table heading promises five ways to say "drew", yet only three rows appear ([Arabic] / rasama / he drew, [Arabic] / rasamat / she drew, and [Arabic] / rasamtu / I drew). The two "you" forms are missing ([Arabic] / rasamta / you wrote/drew to a boy and [Arabic] / rasamti / you drew to a girl). No image crop covers this table, so inspect lessons/130.yaml and the full rendered page immediately, add the two missing rows, and confirm full vowel marks on [Arabic]
.

G-P3-02 — Row 4 of "The four lines" table omits [Arabic] / thumma / Then (p. 256): Lesson 28's table prints Row 4 as [Arabic] | jalasa | he sat down, contradicting the diagram right below it (4 Then he sat down.), the explanation on p. 257 ("The word for then starts lines two, three and four."), and Step 3 on p. 258 ("4. Then he sat down." / "Each line after the first starts with then."). Fix Row 4 in lessons/128.yaml to [Arabic] | thumma jalasa | then he sat down
.

ar-g05-part3.pdf
Medium Findings

G-P3-03 — Unit 8 intro and Lesson 29 diagrams contradict the course's verb-first rule (pp. 274, 276): Both the diagram and its "Describe this picture" text give Box 1 as amsi + child + past verb ([Arabic]), contradicting Unit 5 Summary (p. 199: "Where does the verb go in these sentences? First, before the name of the doer.") as well as Lesson 29's own worked example (amsi istayqaẓa Zaydun, p. 277) and Step 4 (amsi istayqaẓat Hindun, p. 279). Fix Box 1 and its alt text to amsi + past verb + child
.   
ar-g05-part3.pdf

G-P3-04 — Mixed LTR word-by-word Arabic order continues (G-P2-04 continuation): Visually confirmed in attached images on p. 238 ([Arabic] (amsi) [Arabic], putting [Arabic] on the LEFT of the sentence it starts), p. 253 ([Arabic] (istayqaẓa) [Arabic] (ṣabāḥan)), p. 278 ([Arabic] (thumma) [Arabic] (akala)), and p. 280 ([Arabic] (thumma) [Arabic] (rasamat)). The same inline pattern appears uncropped across pp. 225, 244–246, 250, 252, 258, 262, 277, 279, and 285. This directly clashes with Unit 7 Check A Q3's core rule ("Arabic starts at the right", p. 265). Contrast with Unit 5 Check B Q2 (p. 195 image), where the RTL Arabic option runs cleanly right-to-left. Fix: print each full Arabic phrase intact in RTL order, followed by its LTR transliteration in parentheses
.   
ar-g05-part3.pdf

G-P3-05 — Space placed after [Arabic] (wa) in Arabic text (pp. 244, 277): Extracted text shows [Arabic] (p. 244) and [Arabic] (p. 277). In Arabic orthography, [Arabic] attaches directly to the following word with no space ([Arabic], [Arabic]). Confirm in YAML/rendered PDF and remove the intervening space
.   
ar-g05-part3.pdf

G-P3-06 — Uncropped Arabic/text anomalies to verify in YAML:

Missing [Arabic] in [Arabic] (Lesson 27 table, p. 249) and [Arabic] (Lesson 29 table, p. 276) — confirm both are [Arabic] / [Arabic] (no image crops).

[Arabic] (tanwīn kasr on indeclinable amsi, p. 238 Step 3 item 4) — confirm single kasra [Arabic] (confirmed clean in images on pp. 240 and 261).

[Arabic] (for [Arabic], p. 244), [Arabic] (for [Arabic], p. 246), [Arabic] (for [Arabic], p. 284), and in Unit 6 Check A Q1 (p. 225): [Arabic] in distractor 2 and [Arabic] in Show-me-answer (confirm [Arabic] / [Arabic]).

Missing label I on Unit 6 Check B Q3 distractor 3 (pp. 230–231; likely an OCR drop of capital I, confirm visually).

Missing Arabic question mark [Arabic] on [Arabic] (p. 213, whereas [Arabic] right beside it includes [Arabic])
.   
ar-g05-part3.pdf

G-P3-07 — Qur'an Uthmani boxes, Pickthall checks, and Q 18:73 / 18:75 precision (pp. 191, 195, 226–227, 230–231, 265, 269): No image crops appeared for Q 55:7 (p. 191), Q 18:85 (p. 195), Q 18:73 (p. 226), Q 18:75 (p. 230), or Q 1:2 (pp. 265, 269). Extracted text strips hamzat al-waṣl, maddah ([Arabic]), dagger alif ([Arabic]), and dotless yāʾ ([Arabic], [Arabic]); visually verify unmodified Tanzil Uthmani glyphs in every box. On Q 18:73 (pp. 226–227), the feedback says "Look at who the verse says is speaking" and keys Prophet Musa, speaking about himself (without honorific); note that the bare Arabic says only [Arabic] ("he said"), while (Moses) is supplied by Pickthall from surrounding narrative context—also confirm course policy on prophet honorifics (ʿalayhi as-salām / peace be upon him). On Q 18:75 (pp. 230–231), thou also addresses the listener in the verse alongside keyed thee; adding a brief note ("thee — and thou, too") prevents an observant learner from wondering why thee alone was named
.   
ar-g05-part3.pdf

G-P3-08 — Recurring [Arabic] vs Hindun mismatch (G-P2-02 continuation, pp. 258, 279, 285): [Arabic] (diptote single ḍamma) appears alongside Latin Hindun (-un) on p. 258 ([Arabic] (sharibat Hindun al-ḥalība)), with Hindun also used on pp. 279 and 285. Standardize one spelling ([Arabic] / Hindu or [Arabic] / Hindun) across Arabic and Latin text throughout the course
.   
ar-g05-part3.pdf

Low Findings

G-P3-09 — Wrong closing message on Check B (G-P2-11 continuation): All three Check B pages in Part 3—Unit 5 (p. 197), Unit 6 (p. 232), and Unit 7 (p. 271)—still end with Check A's line: "Try the second set when you are ready." Update Form B's ending to invite learners to review the first set or go to the unit summary
.   
ar-g05-part3.pdf

G-P3-10 — Duplicate "Without a screen: Without a screen" heading (G-P2-12 continuation): Occurs on all four lessons of Unit 6 (pp. 205, 210, 215, 220). Units 7 and 8 fixed this cleanly (Three day cards, A then chain, Two boxes, Four strips, My plan sheet)
.   
ar-g05-part3.pdf

G-P3-11 — Checklist template leak "A good explanation does three things:" (G-P2-13 continuation): Appears on non-explanation tasks in Unit 6 Investigation (p. 222, Q&A card), Lesson 28 (p. 260, retelling), and Unit 7 Investigation (p. 262, day strip). Match the header to each deliverable
.   
ar-g05-part3.pdf

G-P3-12 — Thatcher (1911) page 279 over-citation and incomplete source lines (G-P2-08 continuation): page 279 is now cited for al-yawma and ghadan (p. 238) and ṣabāḥan (p. 250), on top of Part 2's ṣabāḥan (p. 177) and nominative doer -u (p. 183). Also verify p. 55 (mādhā, p. 213), pp. 62–63 (past verbs, pp. 203, 208, 218, 257, 277, 283), and p. 383 (amsi, p. 238). Lesson 26 Read more (p. 244) omits a page number and cites unnamed "other references". Unit Summaries (pp. 199, 234, 273) print only the book title without Thatcher's name, year, or pages
.   
ar-g05-part3.pdf

G-P3-13 — Supporting vocabulary gaps and minor prompt-vs-answer omissions:

Confirm whether labisa (labisat p. 197, labistu p. 232), ilā (p. 250), al-bayti (p. 250), al-ḥadīqati (pp. 218, 222), and kitāban (pp. 203, 222) were introduced in Part 1, Part 2, or Grade 4; otherwise gloss them inline (especially labisat/labistu if meant as unseen ending-transfer items).

Lesson 24 Step 4 (p. 219): prompt asks "went to school", answer gives only thumma dhahabtu ("then I went").

Lesson 27 Step 4 (p. 252): prompt gives "sat down and read in the evening", answer gives only masāʾan jalasa.

Unit 7 Investigation Step 3 (p. 262): model answer omits amsi and the child's name established in Step 1
.   
ar-g05-part3.pdf

G-P3-14 — Duplicate questions in Unit 5 and Unit 7 Summaries: Unit 5 Summary (p. 199) asks both "What does thumma mean?" and "Which word means then?". Unit 7 Summary (pp. 272–273) includes three overlapping thumma questions ("What do wa and thumma mean?", "Which word do you use to show what came next?", and "Which word means then?")
.   
ar-g05-part3.pdf

G-P3-15 — Diacritic, punctuation, and English-clarity inconsistencies:

Missing macrons/underdots: plain ASCII sabahan / masaan in the Unit 7 diagram image (p. 249), Check A/B (pp. 266, 270), Summary (pp. 272–273), and Without a screen (p. 253); madha missing macrons (pp. 211–213, 233); al-yawm missing final -a (p. 238 Step 3 item 2). Confirm ʿ/ʾ in YAML where OCR dropped them (rajaʿa, laʿiba, faʿalta, qaraʾtu, masāʾan).

Lowercase t after periods (. thumma, pp. 196, 219–220, 222, 277); stray periods in Check A Q1 distractor 2 (p. 225) and Lesson 26 Step 3 item 4 (p. 244); unhyphenated "mid story" (p. 229).

Quote pronoun mentions ("about I and you" p. 200, "I uses -tu" p. 191, "for I" p. 194, "I is not a person" p. 226) as 'I', 'you', etc. Smooth "you, to a boy, wrote" (pp. 207, 212, 221–222) to "you wrote (to a boy)".

"I read" ambiguity (G-P2-18 continuation) recurs across Unit 6 (pp. 202–203, 205, 221–222, 229)—write "I read (already finished)" or "I read (past)"
.   
ar-g05-part3.pdf

G-P3-16 — Disclaimers, teacher notes, and minor polish:

"No Arabic teacher has checked this course yet." is absent from all Read more boxes in Units 6–8, and the "Draft written with AI help..." footer is absent on Investigations, Checks, and Summaries (G-P2-16 continuation).

Lesson 21's rule ("Take off the last -a... Put -tu there", p. 202) works in Latin letters; add a teacher note on Arabic sukūn + suffix [Arabic] ([Arabic]) and on hamzat al-waṣl elision in [Arabic]. Note that Unit 6 Lesson 24 uses bare [Arabic] ("I washed", p. 218), whereas Lesson 28 (pp. 256–257) nicely flags al-wajha ("the Arabic says: the face").

Lesson 25 (p. 237): "A finished action goes with yesterday" should note finished actions can also happen earlier today.

Unit 6 Check B Q1 (p. 229): "tells you that she read" is clearer in direct quotes (tells you: "I read.").

Unit 7 Check A and B (pp. 265, 269) reuse the exact same verse (Q 1:2), unlike Units 5–6 which assign distinct verses to each form.

Unit 7 Intro (p. 235) says "about a made-up boy", overlooking Hind in Lesson 27 (p. 248) and Lesson 28 Step 4 (p. 258).

Unit 8 Lesson 29: add a brief teacher note that chaining thumma three times is a beginner scaffold; natural Arabic varies connectors and writes one connected paragraph.

Minor layout/consistency nits: Lesson 27's footer alone spills onto p. 254; Lesson 29's worked example mixes English "Yesterday" with Arabic [Arabic] (p. 277); Lesson 21/22 Step 3 mix Arabic+Latin items with Latin-only items (pp. 203, 208)
.   
ar-g05-part3.pdf

(No Sunni-framing or safeguarding defects were found on pp. 191–285; Units 6–8 consistently instruct learners to write about made-up children rather than their own days, and Lesson 27/30 depict Hind inclusively in a wheelchair
.)   
ar-g05-part3.pdf

Answer-Key Verification

All keyed answers on pp. 191–285—Unit 5 Check A Q2–Q5 and Check B Q1–Q5, Units 6 and 7 Lessons 21–28, Investigations, Checks A and B, Unit 8 Lesson 29, and Lesson 30 Step 1 through Step 4 Q1—match their intended Arabic meanings, grammar rules, and question prompts, subject to the issues flagged above (G-P3-01 missing table rows, G-P3-02 missing thumma, G-P3-06 YAML checks including I on p. 230–231, G-P3-07 Q 18:73 / 18:75 precision, and G-P3-08 [Arabic]/Hindun)
. Lesson 30 Step 4's "Try another example" cuts off mid-choice at the bottom of p. 285 and continues into Part 4
.   
ar-g05-part3.pdf

Pages Read and What Was Not Checked

Pages read: 95 of 95 pages (extracted text of PDF pages 191–285 in full, plus all partial cropped images attached across Part 3)
.   
ar-g05-part3.pdf

What I did not check:

Full rendered page layouts beyond the partial image crops attached in this PDF—in particular uncropped Arabic Qur'an boxes (pp. 191, 195, 226, 230, 265, 269), the "Drew, five ways" table (p. 282), "The four lines" table (p. 256), [Arabic]/[Arabic] tables (pp. 249, 276), and Check A Q1 / Check B Q3 (pp. 225, 230–231)
.   
ar-g05-part3.pdf

Unshown AI-generated scene illustrations described only in captions (pp. 201, 206, 211, 218, 236, 242, 281); only pp. 216, 248, 255, and 275 appeared visually
.   
ar-g05-part3.pdf

Physical/PDF pages of Thatcher's Arabic Grammar of the Written Language (1911: pp. 55, 62, 63, 279, 383), live tanzil.net Uthmani text, and the 1930 Pickthall edition directly (no web lookups were performed).

Audio recordings (none exist yet in this draft).

Part 4 (pp. 286 onward: rest of Lesson 30, Lessons 31–32, Unit 8 Investigation/Check/Summary, and any back matter/adults' guide), as well as re-reading Part 1, Part 2, or ar-g04.

Status: Not approved—human Arabic teacher and curriculum review required before publication.

<!-- answer 4 (part 4) -->

Gemini said

Not approved for publication. This is a pre-human draft review of ar-g05-part4.pdf (PDF pages 286–379: end of Lesson 30, Lessons 31–32, Unit 8 Investigation/Checks/Summary, Quick Refreshers, Final Exhibition, Podcast Script, Sources, Picture List, Vocabulary List, and AI Image Register), followed by a whole-course assessment across all 32 lessons and the full four-part page count
.   
ar-g05-part4.pdf

Continuing the G-Px-xx scheme from Part 2 (G-P2-01–G-P2-18) and Part 3 (G-P3-01–G-P3-16), new and continued findings in Part 4 are numbered G-P4-01 through G-P4-14. Because ar-g05-part4.pdf contains only a handful of partial page crops (pp. 288, 289, 290, 296, 297, 311, 314, 315), obvious OCR drops confirmed clean elsewhere are excluded where noted, while uncropped anomalies in vocabulary.yaml and the lessons are flagged directly for YAML verification
.   
ar-g05-part4.pdf

High Priority (Part 4 — Verify Before Publishing)

G-P4-01 — Root cause of missing Lesson 30 rows (G-P3-01) confirmed, plus uncropped vocabulary.yaml defects (pp. 355–366):

Missing entries: vocabulary.yaml (pp. 363–364) lists only drew-he (rasama), drew-she (rasamat), and drew-i (rasamtu)—drew-m ([Arabic] / rasamta) and drew-f ([Arabic] / rasamti) do not exist, explaining why Lesson 30's "Drew, five ways" table (p. 282) printed only three rows. Add both entries and rebuild l30.yaml
.

Uncropped Arabic/row defects to verify in vocabulary.yaml immediately: woke-i [Arabic] ([Arabic] for [Arabic], p. 360); woke-m [Arabic] (fatḥa for sukūn on [Arabic] and [Arabic], p. 360); tilmidha [Arabic] ([Arabic] for [Arabic], p. 358); s-ana-f [Arabic] (fatḥa for kasra on [Arabic], p. 365); s-hiya reversed text + [Arabic] (missing tāʾ marbūṭa dots, p. 365); khubz [Arabic] (dot-drop for [Arabic], p. 358); saff / tuffaha missing shadda (p. 358); qalam / matbakh missing tanwīn (p. 357); wrote-she [Arabic] (p. 362); and blank Arabic cells for hadhihi (p. 355), tahta (p. 356), slept-she (p. 364), garden-house (p. 365), and evening (p. 366). Several may be PDF extraction glitches, but the whole table needs a raw YAML audit
.

ar-g05-part4.pdf

G-P4-02 — Course Sources page omits all unit-check Qur'an verses and fails to credit Arabic 5 for Wiktionary and Hava (pp. 323–324, 327):

Under Qur'an passages (p. 323), What did you do? lists only two verses: Qur'an 1:2 (Lesson 31) and Qur'an 1:6 (Lesson 5). It omits Qur'an 55:7 (p. 191), 18:85 (p. 195), 18:73 (p. 226), 18:75 (p. 230), and the 1:2 appearances in Unit 7 Checks (pp. 265, 269) and Unit 8 Checks (pp. 304, 308)—plus any verses in Unit 1–4 Checks. The source-register generator likely reads lessons/*.yaml and skips units/*.yaml.

Wiktionary (p. 324) names Arabic 6, Arabic 1, and Arabic 3, omitting Arabic 5 despite vocabulary.yaml citing Wiktionary across dozens of entries (pp. 355–364). Hava (1899) (p. 327) likewise omits Arabic 5, despite vocabulary.yaml citing Hava for miṣbāḥ (p. 357) and rasama (p. 363).

Pickthall (1930) (p. 324) lists printed-scan discrepancy checks for several other courses, but never explicitly confirms ar-g05's six verses (1:2, 1:6, 55:7, 18:85, 18:73, 18:75) against the 1930 London scan
.   
ar-g05-part4.pdf

G-P4-03 — Visually confirmed LTR/reversed Arabic order in the capstone Lesson 32 model (G-P2-04 / G-P3-04 continuation, pp. 297–300, 302, 318):

The attached p. 297 image ("Here is a model for Hind.") visually confirms [Arabic] (amsi) [Arabic] (istayqaẓat) [Arabic] (Hindun). rendered left-to-right (placing [Arabic] on the LEFT end), and places [Arabic] (thumma) on the LEFT side of [Arabic], [Arabic], and [Arabic]—directly contradicting Lesson 31's diagram (p. 290: "Start here, at the right end") just two lessons earlier. The same pattern repeats on pp. 298–300, 302, and 318 (where lines 2–3 keep Arabic intact while line 4 splits [Arabic] and [Arabic]). Fix: output each full Arabic clause intact in RTL order, followed by its LTR transliteration in parentheses
.

ar-g05-part4.pdf
Medium Findings (Part 4)

G-P4-04 — Confirmed YAML contradiction: [Arabic] vs [Arabic] vs Latin Hindun (G-P2-02 / G-P3-08 continuation, pp. 297, 300, 318, 359, 366): The p. 297 image shows Arabic [Arabic] (single ḍamma) next to (Hindun) (-un) in both lines 1 and 2, while p. 300, p. 318 Line 1, and p. 366 (s-hind-milk) extract [Arabic] (tanwīn ḍamm)—and p. 318's "Strong" model mixes [Arabic] (line 1) and [Arabic] (line 2). In classical Arabic, three-letter feminine names with medial sukūn ([Arabic]) may be either triptote ([Arabic] / Hindun, matching Thatcher p. 26) or diptote ([Arabic] / Hindu, standard in modern Arabic). Neither is wrong alone, so pick one spelling and enforce it across both Arabic and Latin text
.

G-P4-05 — Uncropped Qur'an 1:2 boxes, inline highlight-dumping, and rabbi / comma notes (pp. 289–290, 304, 308): Extraction drops [Arabic] in [Arabic] on p. 289 ([Arabic] / [Arabic], vs clean [Arabic] on pp. 304, 308) and the dagger alif in [Arabic] (p. 290). Visually inspect all three uncropped Q 1:2 pages against Tanzil Uthmani v1.1. Also check the rendered PDF for Lesson 31's "Two words from the verse" table (p. 289) and worked example (p. 290): both dump the entire verse inside the cell/sentence where HTML highlights one word—verify the marked word stays unmistakable in print/greyscale. Add a 1-line teacher note that rabbi ([Arabic]) ends in -i because it links to the next word ("Lord of..."), not rabbī ([Arabic], "my Lord"), and briefly note why Pickthall's 1:2 ends with a comma ("Worlds,", continuing into 1:3)
.

G-P4-06 — Repeated [Arabic] (tanwīn), shubbāk register choice, and hollow-verb warning (pp. 298–299, 318, 357, 359, 364):

Indeclinable amsi extracts as [Arabic] (tanwīn kasr) three more times—Lesson 32 Step 4 Try another example correct option + Show-me-answer (p. 299) and Exhibition Clear model (p. 318)—in contrast to the p. 297 image ([Arabic]). Verify l32.yaml and exhibition.yaml directly (along with [Arabic] vs [Arabic] on pp. 298–299, 318, 359, 366 and [Arabic] for [Arabic] on p. 318)
.

shubbākun ([Arabic], p. 357): vocabulary.yaml notes Wiktionary marks "window" as dialectal and lists [Arabic] (nāfidhatun) as the literary standard (and notes Hans Wehr was not opened). An Arabic teacher should pick whether Grade 5 MSA uses nāfidhatun or shubbākun
.

Hollow verb nāma / nāmat (p. 364): Correctly omits slept-i/m/f (since *nāmtu is wrong; the real form is nimtu), but Lesson 21's "take off -a, put -tu" rule needs a teacher note warning that it applies only to regular verbs with unchanged stems, not hollow verbs like nāma (or explaining that medial -i- stays in shariba, laʿiba, labisa)
.

G-P4-07 — Podcast script drops amsi, skips Qur'an verses, breaks audio-only coherence, and doubles speaker labels (pp. 319–322):

Immediately after teaching "Use amsi for yesterday, and thumma for then", Zayd's spoken model (p. 321) omits amsi ("istayqaẓa Zaydun ṣabāḥan..."). The script also skips Lesson 23 (mādhā faʿalta) and leaves out the Qur'an strand entirely (no mention of Q 1:6 or Q 1:2)
.

Audio-only clash on p. 320: tells listeners "Look at the Latin letters" and "The two words for you look very alike" (anta / anti sound distinct aloud)
.

Duplicate Guide / Guide speaker labels appear across pp. 319–322, and no Arabic script appears beside transliterations for voice actors to check ḥ, ẓ, ṭ, ʿ (and three pause prompts likely push the episode past 6 min)
.

G-P4-08 — Lesson 32 shows a boy for Hind; Exhibition leaks museum-label template and uses untaught "went out" (pp. 295, 317–318):

Lesson 32 (p. 295) introduces "Hind is a made-up girl" and models Hind, yet displays ar-g05-pic-day-schoolway ("A boy with a backpack walks toward a building"). Swap to ar-g05-pic-day-drawing (p. 379) or ar-g05-pic-day-evening (p. 377)
.

exhibition.yaml (pp. 317–318) retains the history/museum exhibition schema: Zayd/Hind/time choices are labeled "A source", Arabic Grammar of the Written Language collides with the next word with no space (LanguageUse, LanguageBegin, LanguageEnd), and the story rubric says "Two model labels" / "Check your own labels"
.

"A day with a return" (p. 317) asks for "went out and came back", but kharaja ("went out") is not taught in ar-g05 (only dhahaba, "went"). Change to "went (to school / the garden) and came back"
.

On p. 318's rubric, both "Clear" and "Strong" models include ṣabāḥan, even though time of day is the rubric's "Strong" differentiator for Order—while "Strong" never models the "Strong" criteria for Endings ("say why each ending is right") or Honesty ("say a teacher or fluent speaker is needed"). Add a brief teacher note explaining why Line 2 retains Hindun (sharibat Hindun al-ḥalība avoids the vowel-clash shift sharibati al-ḥalība). Also inspect A playing day : $\therefore(thumma)\cong\bigcup_{...}^{*}(taibat).$ visually to confirm it is OCR garbling of [Arabic] (thumma) [Arabic] (laʿibat).
.

G-P4-09 — 21-page cross-school Sources dump inside the ar-g05 PDF (pp. 323–343): Nearly a quarter of Part 4 consists of unrelated citations for Islamic Studies 6–12, Islamic History 2–12, Hadith 6–12, Qur'an 6–12, and Arabic 1–11, burying the ~5 entries that actually belong to ar-g05. Provide a course-scoped ar-g05 Sources page for printable downloads
.

ar-g05-part4.pdf
Low Findings (Part 4)

G-P4-10 — Template leaks, wrong Check B ending, and missing draft footers (G-P2-11/13/16, G-P3-09/11/16 continuations): Unit 8 Check B (p. 310) still says "Try the second set when you are ready." Lesson 32 (p. 300) and Unit 8 Investigation (p. 302) say "A good explanation does three things:" on story tasks. The "Draft written with AI help..." footer is missing on Unit 8 Investigation (p. 302), Check A (p. 306), Check B (p. 310), Summary (p. 312), and Quick Refreshers (p. 316). "No Arabic teacher has checked this course yet." is missing from Lesson 31–32 Read more boxes (pp. 290, 297). Lesson 30's footer spills alone onto p. 287
.   
ar-g05-part4.pdf

G-P4-11 — Quick Refreshers scope mismatches and minor Unit 8 consistency edits (pp. 302, 307, 311, 313–316):

Card 2 (al-, p. 314) lists "Units 1, 2, 4 and 8" (omitting Units 5–7, which use al-wajha, al-khubza, al-ḥalība, al-yawma). Card 3 (Who did it, pp. 314–315) covers only -a, -at, -tu despite pointing to "Units 5 to 8" (omitting -ta/-ti). Card 4 (Then and yesterday, p. 316) lists "Units 7 and 8" (omitting Unit 5, where thumma is already tested on p. 199) and omits English translations on its example (same on Card 1 vs Cards 2–3)
.

Unit 8 Investigation Check your own work (p. 302) lists 3 checkboxes instead of Lesson 32's 4 (dropping "past verb"). Unit 8 Check B Q1 (p. 307) keys "Four, one in each"—soften to "at least one in each" so it aligns with Lesson 26 (akala wa-shariba). Unit 8 Summary (p. 311) omits (boy / girl) on "-ta and -ti for you"
.

ar-g05-part4.pdf

G-P4-12 — Repeated Q 1:2 and incomplete source / vocabulary.yaml metadata (pp. 286, 290, 294, 300, 304, 308, 312, 322, 355–366):

Q 1:2 appears five times across Units 7–8 (Unit 7 Check A/B, Lesson 31, Unit 8 Check A/B); diversify Checks with other short verses where feasible.

Sources blocks print bare "Arabic Grammar of the Written Language" without Thatcher, 1911, or pages (pp. 286, 294, 300, 312, 322). Lesson 31 Read more (p. 290) cites al- (pp. 5, 8) without sourcing al-ḥamdu or rabbi.

Wrong boilerplate on verbal s-* rows (pp. 364–366): every verbal example sentence (s-zayd-woke, s-hind-milk, s-i-book, etc.) cites "copula not expressed, p. 24; after a preposition kasra, p. 41; subject -u and object -a, p. 279" instead of past endings (p. 62) and time adverbs; s-i-ball (p. 366) leaves "How it was checked" completely blank; v-al-hamdu/v-rabbi leave the Arabic cell blank (add a 1-line note linking to the whole-verse Tanzil rule).

ID / typo cleanup (vocabulary.yaml): -wokeshe (p. 360), tawila-long (p. 360), garden-house (p. 365), --sqwhat and -what-q f and evening (p. 366); doubled "a / a teacher (" in muallima (p. 358); typo tuffāņa in tuffaha note (p. 358); blank meaning for ana in extraction (p. 355); awkward "you, to a boy, wrote" glosses (pp. 360–364). Also confirm Thatcher p. 55 (mādhā, OCR-only, p. 356), p. 411 (ṭāwila, p. 357), and teacher preference between faṭūr and fuṭūr (p. 359)
.   
ar-g05-part4.pdf

G-P4-13 — Diacritic, punctuation, and quote-mention polish (pp. 289–293, 303–305, 308, 311, 313–315, 320–321, 355–366): Plain ASCII leaks in al-hamdu (pp. 289–293, 304, 311, 366, vs al-ḥamdu on p. 290 diagram), fi (pp. 355, 365), nazīfatun (p. 320), masa'an (p. 321), and inconsistent la'iba/laiba/laʻibat/qaratu; unquoted pronoun mentions ("I is-tu", p. 304; "He is -a", "She is -at", pp. 303, 308); extra space before [Arabic] in [Arabic] (p. 364)
.   
ar-g05-part4.pdf

G-P4-14 — Picture-register boilerplate, heading collision, near-duplicate AI scenes, and character consistency (pp. 343–354, 367–379): Every AI picture duplicates "Made with ChatGPT...", says "opened it. Opened and viewed:", and ends with .. (pp. 344–349); Unit 7–8 SVGs repeat "No third-party material." twice (pp. 353–354); p. 350 stacks "Where is the pen" and "I am" headings together before their metadata; all 25 prompts say "nine to eleven" instead of 10–11; there are 6 near-duplicate scene pairs (basin/day-basin, breakfast/day-breakfast, desk/day-desk, morning/day-waking, walk/day-schoolway, bedroom/ball-under-bed); Hind's glasses/wheelchair traits vary between day-evening/day-drawing (both), welcome/walk (wheelchair only), and classroom (glasses only); and internal model labels (ChatGPT image tool (6.2 Sol High), Claude Sonnet 5.5) appear verbatim on public pages—confirm whether intentional
.   
ar-g05-part4.pdf

(No Sunni-framing or safeguarding defects were found on pp. 286–379: Qur'an page-respect adab on p. 293 is gentle and accurate, all 25 AI-image prompts follow strict modesty and no-prophet/Companion/unseen rules, and the made-up child rule protects pupil privacy
.)   
ar-g05-part4.pdf

Answer-Key Verification (Part 4)

Every keyed answer on pp. 286–316—Lesson 30 Try another example (p. 286), Lessons 31–32 (pp. 288–300), Unit 8 Investigation (pp. 301–302), Unit 8 Checks A and B (pp. 303–310), and Quick Refreshers 1–4 (pp. 313–316)—is linguistically and logically correct, subject to verifying [Arabic] on p. 299 (G-P4-06), tightening Check B Q1's wording (G-P4-11), and fixing the LTR Arabic rendering (G-P4-03) and [Arabic]/Hindun mismatch (G-P4-04)
.   
ar-g05-part4.pdf

Whole-Course Review (ar-g05: All 32 Lessons)
Systemic Finding Summary Across Parts 1–4
Part	PDF Pages	Findings (High / Med / Low)	Total
Part 1	1–95	6 High / 11 Med / 6 Low	23
Part 2 (G-P2-01–18)	96–190	5 High / 10 Med / 3 Low	18
Part 3 (G-P3-01–16)	191–285	2 High / 6 Med / 8 Low	16
Part 4 (G-P4-01–14)	286–379	3 High / 6 Med / 5 Low	14
Total (with continuations)	1–379	16 High / 33 Med / 22 Low	71

(Systemic issues repeated across Parts 1–4—LTR mixed Arabic order, [Arabic]/Hindun, Check B closing text, template leaks, missing AI-draft footers, and Thatcher p. 279 over-citation—are counted where they appear in each part, so fixing them centrally in YAML/templates clears dozens of findings at once.)

Overall Course Quality (All 32 Lessons)

Solid architectural spine, weak polish pass: The 8-unit, 32-lesson cadence (4 lessons + investigation + Check A/B + summary, culminating in Refreshers, Exhibition, and Podcast) is remarkably disciplined and age-scaled in lesson length (10 min, 4 steps)
. Its honesty about AI drafting, zero tracking, and lack of human review is exemplary
.

Three structural blockers before any pupil uses it:

Audio and pronunciation gap (English TTS / missing recordings across all 32 lessons and the podcast)
.

Broken RTL rendering of inline Arabic + transliteration across worked examples and models—teaching "Arabic starts at the right" while printing [Arabic] and [Arabic] on the left
.

Source/YAML audit gaps: incomplete Sources register (omitting unit-check verses and Arabic 5 under Wiktionary/Hava), missing drew-m/drew-f, and unverified Arabic diacritics ([Arabic], [Arabic]/[Arabic], woke-i/woke-m, s-hiya, s-ana-f, tilmidha)
.

Missing Arabic-literacy & dialogue balance: Across all 32 lessons, there is no letter-decoding/handwriting instruction, no dual/plural forms, no attached possessives (wajhahu → awkward "the face"), no negation, and almost no everyday dialogue beyond mādhā faʿalta amsi?
.

ar-g05-part4.pdf
Progression: Grade 4 (ar-g04) → Grade 5 (ar-g05) → Grade 6 (ar-g06)

(Note: Based on ar-g05 p. 327 and pp. 355–363 plus prior review summaries of ar-g04 and ar-g06—I did not re-open the ar-g04 or ar-g06 PDFs directly in this turn.)

Heavy Grade 4 → Grade 5 overlap: Units 1–4 of ar-g05 (16 of 32 lessons: demonstratives hādhā/hādhihi, gender, nominal "is", al-, prepositions, home/school nouns) heavily re-cover ar-g04's territory (nouns, gender, demonstratives, prepositions, school/home places, labelled tour). Only Units 5–8 (singular past verbs, mādhā faʿalta, time adverbs, wa/thumma, 4-sentence story) move genuinely into Grade 5 territory—yet the Quick Refreshers (pp. 313–316) never frame themselves as a bridge from Grade 4
.   
ar-g05-part4.pdf

Grade 5 → Grade 6 inversion: ar-g05's own Sources page (p. 327) describes Arabic 6 as teaching "the letters and vowel marks, the present tense, the article, place patterns, directions and many words"—and ar-g05's vocabulary.yaml (pp. 355–359) literally copies core Grade 5 words (hādhā, al-bayt, ash-shams, fī, thumma, amsi, etc.) from ar-g06! That leaves an upside-down progression where Grade 5 assumes learners can read vowelled Arabic + al- sun/moon rules (with optional copying in Lesson 32), while Grade 6 re-teaches "the letters and vowel marks" and "the article"
.   
ar-g05-part4.pdf

Recommended sequence fix: Lock one master G4–G6 scope map: G4 = letters/vowels, basic nouns, gender, hādhā/hādhihi, core places; G5 = quick 1-unit review, adjectives, pronouns, attached possessives (kitābī, wajhahu), singular past verbs + mā/mādhā/ayna, connectors, and short narrative; G6 = present tense, plurals/duals, negation, directions, visitor-guide dialogue, and Qur'anic vocabulary (dropping duplicate alphabet/article intro).

What a 10–11-Year-Old Would Enjoy vs. Where They Would Give Up

Would enjoy:

Low-stress, forgiving pacing (10 min, untimed, nothing locked, "I am not sure yet", "other correct answers are fine")
.

Clear, learnable pattern payoff (-a / -at / -tu / -ta / -ti clicks fast, and building four whole Arabic sentences by Lesson 32 feels genuinely earned)
.

Hands-on "Without a screen" tasks (ending cards, four-box verse map, day strips)
 and warm, respectful, inclusive illustrations featuring Hind in a wheelchair naturally across everyday scenes
.

Where they would give up:

Zero audio / pronunciation support—a solo 10-year-old without an Arabic-speaking adult stalls immediately on ḥ, ʿ, ṣ, ḍ, ṭ, ẓ, and q, especially where prose strips macrons/underdots (sabahan, al-hamdu)
.

Backwards Arabic sentences ([Arabic] and [Arabic] rendered on the left) directly contradict Lesson 31's right-to-left instruction and shatter trust in what the student is decoding
.

Extreme repetition and flat characters—Zayd waking up, washing his face, eating bread, and sitting down (plus Hind drinking milk, playing, drawing, and Q 1:2 repeated five times across Units 7–8) lacks humor, mystery, surprise, or dialogue; capable 10–11-year-olds lose interest well before Lesson 32
.

Robotic / broken-feeling templates—history-exhibition terms ("A source", "Two model labels"), "Check B: Try the second set", "A good explanation" on stories, and clunky English ("you, to a boy, wrote") signal an unfinished draft, while repeating "never write about yourself" over eating bread feels slightly patronizing at age 10–11
.

Script mismatch—non-readers bounce off un-translated Arabic options, while Arabic-reading kids get slowed down by word-by-word inline (thumma) ... (akala) clutter (toggleable transliteration would solve both)
.

PDF bloat—379 pages for 32 ten-minute lessons (nearly 12 pages per lesson, including 21 unrelated source pages and 13 pages of raw AI prompts) overwhelms parents trying to print
.

ar-g05-part4.pdf
Pages Read and What Was Not Checked

Total read across the whole ar-g05 course: 379 of 379 pages (extracted text in full, plus all partial image crops embedded in the four PDFs).

Part 1 (pp. 1–95): 95 of 95 pages

Part 2 (pp. 96–190): 95 of 95 pages

Part 3 (pp. 191–285): 95 of 95 pages

Part 4 (pp. 286–379): 94 of 94 pages

Pages not read in full: None in extracted text; however, full-page rendered images were NOT present for most pages—only partial screenshot/diagram crops were embedded inside each PDF (in Part 4, only pp. 288, 289, 290, 296, 297, 311, 314, 315)
.   
ar-g05-part4.pdf

What I did not check:

Full visual renders of uncropped Part 4 pages—specifically Q 1:2 boxes (pp. 289, 304, 308), Lesson 31 inline highlight table/example (pp. 289–290), [Arabic] on pp. 299 and 318, $\therefore(thumma)...$ on p. 318, p. 350 heading collision, and all rows of vocabulary.yaml (pp. 355–366)
.   
ar-g05-part4.pdf

The 25 AI-generated scene illustrations themselves (only their prompts/metadata appeared in Part 4, pp. 343–349, 367–379)
.   
ar-g05-part4.pdf

Source YAML/HTML/SVG files, live interactive browser behavior, and phone-width readability.

External reference works directly (Thatcher 1911 scans/OCR pages, Hava 1899, live Wiktionary, live tanzil.net, and the 1930 London Pickthall scan—no web lookups were performed).

Audio recordings (none exist yet in the draft)
.   
ar-g05-part4.pdf

Full ar-g04 and ar-g06 PDFs directly in this turn (progression comments rely on ar-g05's own cross-references on pp. 327 and 355–363 plus earlier review summaries).

Final status: Not approved for publication. Human Arabic teacher, Qur'an-verification, and age-10–11 curriculum review—plus audio recording and bidi-rendering fixes—are required before release.

---

## Confirmation pass on the revised course

<!-- ar-g05 confirmation by Gemini; model shown in the chat window: "Hydrogen" (thinking level High set for the chat; picker later showed no High label). Four answers, revised parts 1-4, as shown on the page, unaltered. -->

<!-- answer 1 (revised part 1) -->

Gemini said

Not approved for publication. This is a confirmation review of ar-g05-rev-part1.pdf only (PDF pages 1–106: Cover/Contents, Course page, For parents and teachers, Units 1–2 in full, and Unit 3 through Lesson 11), reporting only Medium-or-worse findings that remain or need verification
. No earlier files were used.   
ar-g05-rev-part1.pdf

Findings (Medium or Worse — Part 1)

R1-01 | High | Course page (p. 4), Adults' guide (p. 7), Lessons 1–11 (pp. 12–105) — Words: "There is no recording, and the Listen button uses an English voice, not an Arabic one." (p. 4) and "do not use it to learn how Arabic sounds." (p. 7). Even with honest disclosure, an active Listen button that speaks Arabic through an English TTS voice teaches wrong sounds to solo 10–11-year-olds (especially emphatic letters, ḥ, ʿ, q, and vowel length). Fix: Hide or disable the Listen button on Arabic words and phrases until real Arabic recordings exist, showing a plain "Audio not recorded yet" label instead.

R1-02 | Medium | Unit 1 Check B Finished? (p. 46) & Unit 2 Check B Finished? (p. 85) — Words: "Try the second set when you are ready." Check B is the second set, so this sends learners looking for a nonexistent third set. Fix: Replace Check B's closing line in u1.yaml and u2.yaml (and check Units 3–8) with a line pointing to the unit summary instead (e.g., "You have finished both sets. Open the unit summary when you are ready.").

R1-03 | Medium | Unit 1–2 Investigations, Checks A/B, and Summaries (pp. 38, 42, 46, 48, 77, 81, 85, 87) vs. Adults' guide (p. 8) — Words: p. 8 states "Every page says where it stands." Yet none of these eight standalone/printable pages displays "Draft written with AI help. Not yet reviewed by a teacher or a scholar." (only the bare badge "Draft" appears in the breadcrumb). Fix: Add the full AI-draft/unreviewed footer to the Investigation, Check A, Check B, and Summary templates.

R1-04 | Medium | Unit 1 Summary Sources (p. 48) & Unit 2 Summary Sources (p. 87) — Words: Unit 1 Summary lists only "Arabic Grammar of the Written Language", omitting Qur'an 2:2 (Check A Q3, p. 40) and Qur'an 1:6 (Check B Q3, p. 44). Unit 2 Summary lists "Arabic Grammar of the Written Language" and "Qur'an 1:6 (Al-Fatiha)", omitting Qur'an 1:2 (Check B Q3, p. 83). Fix: Update the summary source generator to pull Qur'an references from unit checks (units/*.yaml) as well as lessons (lessons/*.yaml).

R1-05 | Medium | Lesson 3 Step 2 (p. 24), Unit 1 Check A Q3 (pp. 40–41), Check B Q3 (pp. 44–45), Lesson 5 (p. 52), Unit 2 Check A Q3 (pp. 79–80), Check B Q3 (pp. 83–84) — Words: "A moon word has a small circle on the l." (p. 24); "Yes. The l has a small circle, so you hear it." (pp. 40–41, on Q 2:2); "Its alif may carry a tiny loop." (pp. 41, 44, 52, 80, 84). Lesson words use plain sukūn ([Arabic], small circle), whereas Tanzil Uthmani text encodes Uthmani sukūn ([Arabic], open wedge/hook in many mushaf fonts) and hamzat al-waṣl ([Arabic], small ṣād-head hook, not a closed loop). This PDF has no embedded page image of the Q 2:2, 1:6, or 1:2 verse boxes to confirm which glyph shapes render. Fix: Visually inspect Q 2:2, 1:6, and 1:2 in the live font; adjust "small circle" and "tiny loop" to match the exact rendered shapes and add a short note that the Qur'an verse font looks slightly different from the lesson cards.

R1-06 | Medium | Lesson 4 Step 4 (p. 31) & Unit 1 Investigation (pp. 35–37) — Words: "A window is shubbākun, a masculine noun." (p. 31) and "[Arabic] / shubbākun / a window" (p. 35). In classical/formal Modern Standard Arabic, [Arabic] primarily denotes a lattice/grating (or ticket window) and is standard for "window" mainly in dialects/informal usage, while literary MSA primers generally teach [Arabic] (nāfidhatun, feminine). Fix: Have an Arabic teacher decide whether Grade 5 MSA keeps shubbākun (adding a note that nāfidhatun is also used in formal writing) or switches to nāfidhatun (which would also change hādhā to hādhihi in Lesson 4 Step 4 and Unit 1 Investigation).

R1-07 | Medium | Adults' guide (p. 7), Unit 3 overview (p. 88) & Lesson 9 (pp. 89–94) — Words: "A line over a vowel (ā, ī, ū) means it is held longer." (p. 7) paired with anā throughout Unit 3 and Lesson 9 without a pronunciation note. Lesson 1 properly warns that hādhā/hādhihi have a long ā not written in ordinary Arabic spelling, but Lesson 9 omits the reverse rule for [Arabic]: it is spelled with a final alif (so Latin letters often show anā), yet in standard connected speech the final -a is pronounced short (ana). With no audio, solo learners following p. 7's rule will hold the last vowel long. Fix: Add a one-line note in Lesson 9 Step 2 (e.g., "In spelling, [Arabic] ends with an alif, so Latin letters show anā; in normal speech the last vowel is said short, like ana."), or confirm with an Arabic teacher whether to write ana.

ar-g05-rev-part1.pdf

Part 1 total (Medium or worse): 7 findings (1 High, 6 Medium).

Verified Fixes Confirmed in Part 1 Images

Whole-sentence RTL Arabic: Spot-checked in rendered page crops on p. 13 ([Arabic]), p. 30 ([Arabic], [Arabic]), p. 72 ([Arabic] and [Arabic] each intact RTL in normal LTR English sentence order), p. 91 ([Arabic], [Arabic], [Arabic], [Arabic]), and p. 100 ([Arabic], [Arabic]). All read right-to-left cleanly with crisp dots and vowel marks
.

Precision of grammar rules & ordering prompts: Round tāʾ (p. 18: "In other sentences the ending sound can change. ... Say many, not all."), sun/moon letters (p. 24: "said doubled, not louder"), nominal sentences (p. 30: "ours need no word for is"), mā hādhā / mā hādhihi (p. 63: distinguishes not yet knowing the object vs. knowing it is feminine), and ordering prompts on pp. 52 and 70 are all clear and accurate
.

All Part 1 answer keys verified: Every keyed item in Lessons 1–11, Units 1–2 Investigations, and Unit 1–2 Checks A and B is linguistically and logically accurate (subject to the shubbākun register choice in R1-06 and visual check of Lesson 11 below)
.

OCR-garbled items filtered out (not reported): Apparent errors in extracted text such as [Arabic] (pp. 92, 94) were visually confirmed clean ([Arabic]) in page crops on pp. 91, 92, and 100
. Uncropped text-extraction drops ([Arabic] p. 27, $(a/\overline{a})$ and $\underline{S}_{-}^{\underline{S}}(f_{i})$ p. 69, [Arabic] p. 83, [Arabic] p. 40, missing underdots/half-rings in body text on pp. 4 and 7, and reversed Arabic strings on pp. 102–105) were not reported as defects
.

ar-g05-rev-part1.pdf
Pages Read and What Was Not Checked

Pages read: 106 of 106 pages of ar-g05-rev-part1.pdf (PDF pages 1–106; extracted text in full, plus all embedded partial page/diagram crops)
.   
ar-g05-rev-part1.pdf

Visual inspection limits: Most pages include only partial screenshot crops, not full-page renders. In particular, no rendered text images exist for Lesson 11 (pp. 101–106, only the garden illustration on p. 101), the Qur'an verse boxes (2:2 p. 40, 1:6 pp. 44/52/79, 1:2 p. 83), Words for this lesson tables on pp. 12, 63, 69, and 90, or Unit 1–2 Investigations (pp. 35–38, 74–77)
. Visually confirm Lesson 11's rendered Arabic direction, vowel marks, and parentheses, as well as the body font's rendering of ḥ, ṣ, ṭ, ẓ, ʿ, ʾ and the Tanzil Uthmani verse boxes directly in the browser.   
ar-g05-rev-part1.pdf

Not checked in Part 1: External reference verification (Thatcher 1911 scans, live tanzil.net, 1930 Pickthall scan), live site/phone layout, and audio (none exists).

Final status: Not approved for publication. Send Part 2 when ready.

<!-- answer 2 (revised part 2) -->

Gemini said

Not approved for publication. This is a confirmation review of ar-g05-rev-part2.pdf only (PDF pages 107–207: Unit 3 Lesson 12 through Unit 6 Lesson 21), reporting only Medium-or-worse findings that remain or are new
. No earlier files were used.   
ar-g05-rev-part2.pdf

Findings (Medium or Worse — Part 2)

R2-01 | Medium | Unit 3 Summary Sources (PDF p. 125) — Words: "Qur'an 112:4 (Al-Ikhlas)". Unit 3 does not cite 112:4 anywhere; Check A Q3 cites Qur'an 112:1 (p. 117) and Check B Q3 cites Qur'an 20:14 (p. 121). Fix: In units/u3.yaml, replace Qur'an 112:4 (Al-Ikhlas) with Qur'an 112:1 (Al-Ikhlas) and Qur'an 20:14 (Ta-Ha).

R2-02 | Medium | Unit 4 Summary Sources (PDF p. 163) & Unit 5 Summary Sources (PDF p. 201) — Words: Both summaries list only "Arabic Grammar of the Written Language", omitting the Qur'an verses used in their unit checks: Qur'an 30:18 (Unit 4 Check A Q3, p. 155), Qur'an 48:18 (Unit 4 Check B Q3, p. 159), Qur'an 55:7 (Unit 5 Check A Q3, p. 192), and Qur'an 18:85 (Unit 5 Check B Q3, p. 197). Fix: Update the summary source generator (and u4.yaml/u5.yaml) to include all Qur'an citations from Checks A and B.

R2-03 | Medium | Unit 3 Check B Finished? (p. 123), Unit 4 Check B Finished? (p. 161), & Unit 5 Check B Finished? (p. 199) — Words: "Try the second set when you are ready." Check B is the second set, so this sends learners looking for a nonexistent third set. Fix: Replace Check B's closing line in u3.yaml, u4.yaml, and u5.yaml to point to the unit summary instead.

R2-04 | Medium | Unit 3–5 Investigations, Checks A/B, and Summaries (PDF pp. 113–125, 151–163, 190–201) — Words: None of these standalone/printable pages displays "Draft written with AI help. Not yet reviewed by a teacher or a scholar." (only the bare badge "Draft" appears in the breadcrumb), contradicting the adults' guide promise that every page says where it stands. Fix: Add the full AI-draft/unreviewed footer to the Investigation, Check A, Check B, and Summary templates.

R2-05 | Medium | Unit 3 Investigation (p. 113), Unit 3 Check A Q1 & Q3 (pp. 116–117), Unit 3 Check B Q3 (pp. 121–122) — Words: anā appears repeatedly with no reminder that its final -a is pronounced short in normal speech (ana), contradicting the course's pronunciation rule that a macron means a long vowel (continuing R1-07 from Part 1). Fix: Add a brief note where anā is taught/assessed (or confirm with an Arabic teacher whether to write ana).

R2-06 | Medium | Unit 4 Check B Q3 (PDF p. 159) — Words: "The round sign at the start is not a word. Find word 8 of the verse." In Q 48:18, the Arabic text ([Arabic]...) starts directly with [Arabic]; there is no opening round sign in the verse box (unlike the verse-end marker at the end of a verse). Fix: Remove "The round sign at the start is not a word." or clarify what glyph is actually rendered at the start of Q 48:18 in the live font.

R2-07 | Medium | Unit 3 Summary (p. 124), Unit 5 Check A Q2 (p. 191), Unit 5 Check B Q1 (p. 195), Unit 5 Investigation (p. 189), Unit 6 Lesson 21 (p. 204) — Words: In Unit 5 Check A Q2 ("I uses -tu"), Check B Q1 ("-tu — That is for I"), and Lesson 18 Step 4 ("rasamtu — That ending is for I"), the -tu ending is referenced as a distractor before it is taught in Unit 6 (Lesson 21), and in Unit 5 Lesson 18/20 the course uses Hindun / Zaydun as subjects without noting that Hindun is an Arabic proper name whose tanwīn (-un) differs from Zaydun only in that women's names in classical Arabic ([Arabic]) are often diptote (no tanwīn), though [Arabic] is also accepted in classical grammar. More practically, Unit 5 Check A Q3 (p. 192) and Check B Q3 (p. 197) ask learners to identify English past-tense verbs (uplifted and set, followed) rather than an Arabic word from the verse ([Arabic], [Arabic], [Arabic]), breaking the pattern of every other "Read a source" question in Units 1–4. Fix: Have an Arabic teacher confirm whether Q 55:7 and Q 18:85 should ask about the Arabic verb form directly (pointing to its -a ending), and consider replacing -tu distractors in Unit 5 with -a/-at or noun distractors so learners aren't tested on an untaught suffix.

ar-g05-rev-part2.pdf

Part 2 total (Medium or worse): 7 findings (0 High, 7 Medium).

Pages Read and What Was Not Checked

Pages read: 101 of 101 pages of ar-g05-rev-part2.pdf (PDF pages 107–207; extracted text in full, plus all embedded partial page/diagram crops)
.   
ar-g05-rev-part2.pdf

Visual inspection limits: Most pages include only partial screenshot crops. No rendered text images were present for the Qur'an verse boxes (112:1, 20:14, 30:18, 48:18, 55:7, 18:85) or several vocabulary tables/check questions; check those directly in the browser. Apparent text-extraction glitches (e.g., [Arabic] for [Arabic], [Arabic] for [Arabic], missing parentheses/Arabic words) were filtered out as OCR/extraction artifacts where page crops confirmed clean rendering.

Not checked in Part 2: External reference verification (Thatcher 1911 scans, live tanzil.net, 1930 Pickthall scan), live site/phone layout, and audio (none exists).

Final status: Not approved for publication. Send Part 3 when ready.

<!-- answer 3 (revised part 3) -->

Gemini said

Not approved for publication. This is a confirmation review of ar-g05-rev-part3.pdf only (PDF pages 208–318: Unit 6 Lesson 22 through Quick refreshers)
, reporting only Medium-or-worse findings that remain or are new. No earlier files were used.   
ar-g05-rev-part3.pdf

Findings (Medium or Worse — Part 3)

R3-01 | Medium | Unit 6 Summary Sources (PDF p. 236) — Words: Lists only "Arabic Grammar of the Written Language", omitting the two Qur'an verses used in Unit 6's unit checks: Qur'an 18:73 (Check A Q3, p. 228) and Qur'an 18:75 (Check B Q3, p. 232). Fix: Add Qur'an 18:73 (Al-Kahf) and Qur'an 18:75 (Al-Kahf) to units/u6.yaml and the summary source generator
.

R3-02 | Medium | Unit 7 Summary Sources (PDF p. 275) — Words: Lists only "Arabic Grammar of the Written Language", omitting the two Qur'an verses used in Unit 7's unit checks: Qur'an 1:2 (Check A Q3, p. 267) and Qur'an 12:12 (Check B Q3, p. 271). Fix: Add Qur'an 1:2 (Al-Fatiha) and Qur'an 12:12 (Yusuf) to units/u7.yaml and the summary source generator
.

R3-03 | Medium | Unit 6 Check B Finished? (p. 234), Unit 7 Check B Finished? (p. 273), & Unit 8 Check B Finished? (p. 312) — Words: "Try the second set when you are ready." Check B is the second set, so this sends learners looking for a nonexistent third set (same template issue as R2-03 in Part 2). Fix: Replace Check B's closing line in u6.yaml, u7.yaml, and u8.yaml to point to the unit summary instead
.

R3-04 | Medium | Unit 6–8 Investigations, Checks A/B, Summaries, and Quick refreshers (PDF pp. 223–236, 263–275, 303–318) — Words: None of these standalone/printable pages displays "Draft written with AI help. Not yet reviewed by a teacher or a scholar." (continuing R2-04 from Part 2). Fix: Add the full AI-draft/unreviewed footer to the Investigation, Check A, Check B, Summary, and Quick refreshers templates
.

R3-05 | Medium | Unit 6 Lesson 24 (pp. 219–220), Unit 6 Investigation (p. 224), Unit 7 Lesson 27 (p. 251), Unit 7 Lesson 28 (pp. 258, 260), Unit 8 Lesson 32 (pp. 299–300) — Words: Several worked examples and model answers introduce al-ḥadīqati, kitāban, al-wajha, al-khubza, al-ḥalība, and Hindun/Zaydun without reminding learners why noun endings (-i, -an, -a, -un) vary in these frames, and al- before ṣ / ḥ / w is mixed silently. More notably, Unit 7 Check A Q3 (p. 267) asks only where the first word sits ("At the right end.") on Q 1:2, whereas Unit 8 Lesson 31 and Unit 8 Check A/B Q3 later teach Q 1:2 in depth (al-ḥamdu and rabbi) — meaning Q 1:2 is reused three times (U7 Check A, U8 L31, U8 Check A/B). Fix: Have an Arabic teacher decide whether to swap U7 Check A Q3 for a verse with a taught time/joining word (e.g., thumma or amsi/al-yawma), and add a brief parent/teacher note explaining why al-khubza/al-wajha/al-ḥalība end in -a after a verb and al-ḥadīqati ends in -i after fī
.

ar-g05-rev-part3.pdf

Part 3 total (Medium or worse): 5 findings (0 High, 5 Medium).

Pages Read and What Was Not Checked

Pages read: 111 of 111 pages of ar-g05-rev-part3.pdf (PDF pages 208–318; extracted text in full, plus all embedded partial page/diagram crops)
.   
ar-g05-rev-part3.pdf

Visual inspection limits: Most pages include only partial screenshot crops; Qur'an verse boxes (18:73, 18:75, 1:2, 12:12) and several tables/cards had no rendered image crop or only partial crops. Apparent OCR/extraction glitches (such as [Arabic] for [Arabic], [Arabic] for [Arabic], reversed parentheses, or [Arabic] in Quick refreshers) were filtered out as text-extraction artifacts where rendered crops confirmed clean Arabic.

Not checked in Part 3: External reference verification (Thatcher 1911 scans, live tanzil.net, 1930 Pickthall scan), live site/phone layout, and audio (none exists).

Final status: Not approved for publication. Send Part 4 (if any) when ready.

<!-- answer 4 (revised part 4) -->

Gemini said

Not approved for publication. This is the final confirmation pass on ar-g05-rev-part4.pdf (PDF pages 319–384: Exhibition, Podcast script, Sources register, Vocabulary table, and AI-image register)
, reporting only Medium-or-worse findings that remain or are new.   
ar-g05-rev-part4.pdf

Findings (Medium or Worse — Part 4)

R4-01 | Medium | Sources used in the course — Qur'an passages (PDF p. 704 / printed p. 325) — Words: The Qur'an passages table lists only three verses for ar-g05: Qur'an 1:2 (Al-Fatiha) Lesson 31, Qur'an 1:6 (Al-Fatiha) Lesson 5, and Qur'an 112:4 (Al-Ikhlas) Lesson 10
. It omits the verses used in the unit checks seen in Part 3 — Qur'an 18:73 (Unit 6 Check A Q3), Qur'an 18:75 (Unit 6 Check B Q3), and Qur'an 12:12 (Unit 7 Check B Q3) — as well as the duplicate appearance of Qur'an 1:2 in Unit 7 Check A Q3. Fix: Add the unit-check Qur'an verses to the school/sources/ register (or confirm the source-generator pulls from checks as well as lessons)
.

R4-02 | Medium | Final exhibition — Strong model label (PDF p. 699 / printed p. 320) — Words: [Arabic] )amsi istayqazat Hindun sabahan — the opening Arabic word [Arabic] (amsi) is missing in the extracted Arabic text, even though the transliteration prints amsi and the rubric requires line one to start with amsi ("Line one starts with amsi.")
. Fix: Visually confirm on the rendered web page that [Arabic] is present at the start of the Strong model in exhibition.yaml (and not accidentally dropped or clipped before [Arabic])
.

R4-03 | Medium | Sources, Vocabulary, and Picture register pages (PDF pp. 704–763 / printed pp. 325–384) — Words: None of these standalone/printable appendix pages displays the footer "Draft written with AI help. Not yet reviewed by a teacher or a scholar." (continuing R2-04 and R3-04 from Parts 2–3)
. Note that the Exhibition (p. 699) and Podcast (p. 703) do include the footer
. Fix: Add the AI-draft/unreviewed footer to the Sources, Vocabulary, and Picture register templates.

ar-g05-rev-part4.pdf

Part 4 total (Medium or worse): 3 findings (0 High, 3 Medium).

Whole-Course Confirmation Summary (ar-g05-rev, 384 pages)

Pages read (384 of 384 pages):

Part 1: Read in an earlier turn (not re-attached here).

Part 2: Read in an earlier turn (not re-attached here).

Part 3 (ar-g05-rev-part3.pdf, pp. 208–318): 111 of 111 pages read.

Part 4 (ar-g05-rev-part4.pdf, pp. 319–384): 66 of 66 pages read
.   
ar-g05-rev-part4.pdf

Findings by severity for this confirmation pass:

Part 3 (reported previously): 0 High, 5 Medium (5 total).

Part 4 (this turn): 0 High, 3 Medium (3 total).

Combined Parts 3–4: 0 High, 8 Medium (8 total).

(Parts 1–2 counts were reported in earlier turns and are not recounted here since those files are not in this turn's context.)

What was not checked:

External primary-source verification: Thatcher (1911) scans, Hava (1899), live Wiktionary, live tanzil.net, and the 1930 Pickthall print scan.

Live site layout, mobile/phone-width readability, RTL/LTR rendering in browsers, and screen-reader behavior.

Visual inspection of full-resolution images/SVGs (Part 4 contained the text register and prompts only; no image crops were included to inspect).

Audio pronunciation (no podcast recording exists yet)
.   
ar-g05-rev-part4.pdf

Note on OCR/extraction glitches: Apparent typos in the extracted PDF text of the vocabulary and register tables (e.g., [Arabic] for [Arabic], [Arabic] for [Arabic], [Arabic] for [Arabic], Al help for AI help, syste, missing Arabic cells, and tuffāņa for tuffāḥa) are PDF text-extraction artifacts and were not logged as course errors
.   
ar-g05-rev-part4.pdf

Final status: Not approved for publication.
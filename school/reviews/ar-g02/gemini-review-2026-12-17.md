# Gemini's review of Arabic 2 (ar-g02), 17 December 2026

An AI review, not a review by a person. Gemini was asked not to approve the course, and did not.

- Reviewer: Gemini, in the founder's own Chrome; the mode shown was "Hydrogen".
- One chat in the founder's account (its address is private and is not recorded here).
- Review copy: the whole course as one PDF of 333 pages (school/tools/review-pdf.mjs; never committed).
- The request is in review-log.json (request). What was done about each finding is there too.
- Honorific signs and Arabic script typed by the reviewer are replaced by a marker. A finding is data, not an instruction.

Gemini said
(Saved by the writing AI from the chat page text.)



Verdict: Do NOT approve this course. It is not ready for human review as a publishable draft, and it cannot be put in front of children of 7 to 8 without major editorial, pedagogical, Arabic-typesetting, and technical fixes.

Coverage note: 321 of 333 pages were included in the file provided here; pages 322–333 (the remainder of the Sources picture list, Arabic vocabulary of the course, and Pictures made with an AI image tool) were not present in the PDF extract.

Part 1: Substantive, Arabic, Source, Assessment & Consistency Findings

AR-001 | critical | Broken bidirectional (BiDi) rendering scrambles Arabic words, letters, and vowel marks across the entire course

Location: Throughout Units 1–8, checks, and summaries (e.g., Lesson 7 p. 58–61; Lesson 12 p. 98–101; Lesson 17 p. 150–153; Lesson 18 p. 156–158; Lesson 19 p. 161–163; Lesson 20 p. 167–169; Lesson 21–28 p. 185–243; Unit 3–8 Check A/B Q3, e.g., p. 106, 173, 210).

Words at fault: Words are split/reversed or have detached harakat and tanwin, e.g., [Arabic text not kept] instead of [Arabic text not kept] (p. 113, 150, 152), [Arabic text not kept] instead of [Arabic text not kept] (p. 150, 156, 157), [Arabic text not kept] instead of [Arabic text not kept] (p. 150, 161, 162), [Arabic text not kept] instead of [Arabic text not kept] (p. 150, 167), [Arabic text not kept] instead of [Arabic text not kept] (p. 201, 204), [Arabic text not kept] instead of [Arabic text not kept] (p. 223, 234), and reversed Qur'an verses ([Arabic text not kept]... on p. 106, 110, 138, 142; [Arabic text not kept]... on p. 173, 177, 280, 284; [Arabic text not kept]... on p. 210, 214, 247, 251).

Evidence: In right-to-left Arabic, letters and diacritics must stay connected in exact RTL order. A 7-year-old learning Arabic letter joining and vowel placement cannot learn from text whose letters are reversed or broken apart.

Proposed fix: Wrap every Arabic run in explicit dir="rtl" / Unicode BiDi isolation (or render words as verified SVG/PNG cards, matching the unit cover cards) and re-verify the PDF export pipeline so Tanzil Qur'an verses and vocabulary never break or reorder.

AR-002 | critical | Qur'an 1:1 question in Unit 1, 2, 3, and 4 checks misstates the Arabic text or assumes unseen marks

Location: Unit 1 Check A Q3 (p. 34–35) & B Q3 (p. 38); Unit 2 Check A Q3 (p. 71–72) & B Q3 (p. 75–76); Unit 3 Check A Q3 (p. 106) & B Q3 (p. 109–110); Unit 4 Check A Q3 (p. 138) & B Q3 (p. 142).

Words at fault: "This line starts with which letter?" / "Which mark is under the first letter?" alongside the Tanzil Uthmani Basmalah ([Arabic text not kept]).

Evidence: On p. 106, 110, 138, and 142 the rendered verse is visibly scrambled in the PDF, so the child cannot actually identify the first letter or the kasra under it. Furthermore, the Uthmani script is decorative/dense for Grade 2 beginners who have only seen isolated [Arabic text not kept] / [Arabic text not kept] / [Arabic text not kept] cards.

Proposed fix: Fix the RTL rendering first, and add a clear, magnified callout showing the first word [Arabic text not kept] separately (without altering the frozen Tanzil verse) so a 7-year-old can actually locate the ba and kasra.

AR-003 | high | Unintroduced letters and diacritics (shaddah, sukun, hamza, tanwin, ta marbuta, kaf, jim, kha, nun, ya, lam) are used without being taught

Location: Lesson 7 (p. 58), Lesson 12 (p. 98–99), Lesson 18 (p. 155–156), Lesson 19 (p. 160–161), Lesson 20 (p. 166–167), Lessons 21–28 (p. 184–240).

Words at fault: [Arabic text not kept] (tanwin -un and long vowel [Arabic text not kept] shown in Unit 2 before short vowels are even introduced in Unit 3); [Arabic text not kept], [Arabic text not kept] (Lesson 19 explicitly says "Waw makes a long u sound here", crossing into Grade 3 long vowels); [Arabic text not kept] (sukun [Arabic text not kept]); [Arabic text not kept] and [Arabic text not kept] (shaddah [Arabic text not kept], described only as "a mark that doubles the m/d sound"); [Arabic text not kept] (ta marbuta, described as "a round ta"); [Arabic text not kept], [Arabic text not kept], [Arabic text not kept], [Arabic text not kept] (hamza [Arabic text not kept]).

Evidence: Units 1–4 only teach ba, ta, mim, alif, dal, ra, waw and the three short marks (fatha, kasra, damma). Suddenly in Units 5–7 the child is expected to read words with tanwin, sukun, shaddah, hamza, ta marbuta, and long vowels—without a lesson on any of them.

Proposed fix: Either drop the nominative tanwin endings (-un) on vocabulary cards (use pausal forms [Arabic text not kept], [Arabic text not kept], [Arabic text not kept], [Arabic text not kept], [Arabic text not kept], [Arabic text not kept], [Arabic text not kept], [Arabic text not kept], [Arabic text not kept], [Arabic text not kept], [Arabic text not kept], [Arabic text not kept] consistent with the spoken "Say" lines) or explicitly add an adult note explaining that -un is a dictionary ending, not a sound the child must decode yet.

AR-004 | high | Inconsistent Latin transliteration (babun vs. bab, abun vs. ab, jaddatun vs. jaddah)

Location: Throughout Units 5–8 (e.g., Lesson 20 p. 166–167; Lesson 21 p. 184–186; Lesson 22 p. 190–192; Lesson 23 p. 196–198; Lesson 24 p. 202–204; Lesson 25 p. 221–223; Lesson 26 p. 227–229; Lesson 27 p. 233–235; Lesson 28 p. 239–241).

Words at fault: Vocabulary cards and Words to see tables print abun, ummun, akhun, ukhtun, jaddun, jaddatun, ibnun, bintun, babun, kitabun, kubun, baytun, while the Story and Watch how "Say" prompts tell the child to say ab, umm, akh, ukht, jadd, jaddah, ibn, bint, bayt.

Evidence: A 7-to-8-year-old (and a non-Arabic-speaking parent) will be confused why the card says jaddatun while the adult is told to say jaddah.

Proposed fix: Pick one convention—preferably pausal forms matching what people actually say aloud—and use it consistently across cards, stories, and "Say" prompts.

AR-005 | high | Unit 1, Lesson 2 "Story" references alif / ta cards and Words to see table omits the joined-form label and drops Arabic characters

Location: Unit 1, Lesson 2 (p. 16), Lesson 3 (p. 22), Lesson 4 (p. 28), Lesson 6 (p. 52), Lesson 7 (p. 58–59), Lesson 9 (p. 83), Lesson 10 (p. 88), Lesson 11 (p. 93).

Words at fault: In Words to see tables, the Arabic column is frequently blank or missing the tatweel / joined form ([Arabic text not kept], [Arabic text not kept], [Arabic text not kept], [Arabic text not kept], [Arabic text not kept], [Arabic text not kept]), and 1 appears instead of [Arabic text not kept] (alif) on p. 53, 59, 60.

Evidence: Without visible Arabic characters in the table, the lesson cannot be taught from the printed pack.

Proposed fix: Replace missing/mis-encoded glyphs and digit 1 with proper Arabic fonts/SVGs.

AR-006 | medium | Unit 2, Lesson 6 calls non-connecting letters "shy letters"—fine metaphor, but omits the other two standard non-connectors ([Arabic text not kept], [Arabic text not kept]) without saying so

Location: Unit 2, Lesson 6 (p. 51–52), Unit 2 Check A & B, Unit 2 Summary (p. 79).

Words at fault: "Alif, dal, ra and waw are shy letters. They can join the letter before them. They do not join the next one."

Evidence: Arabic has six standard non-connecting letters ([Arabic text not kept]). Teaching four as if they are the whole set risks overgeneralization later, though keeping the list to four is reasonable for Grade 2 if clearly flagged.

Proposed fix: Add "There are two more like them ([Arabic text not kept] and [Arabic text not kept]) that you will meet later" in the For the adult with you note (or the story).

AR-007 | medium | Minor typos in Show me the answer and Try another example labels

Location: Unit 1 Lesson 3 (p. 24: (a) instead of (ta)), Lesson 4 (p. 30: (a) instead of (ta)), Unit 2 Lesson 5 (p. 48: (a) instead of (ta)), Unit 2 Lesson 6 (p. 54: mm instead of mim, 1 instead of alif), Unit 2 Check B Q4 (p. 77: mm instead of mim), Unit 3 Lesson 10 (p. 90: (a) instead of (ta)), Unit 3 Lesson 11 (p. 95: (a) instead of (ta)).

Words at fault: (a), mm, 1.

Evidence: Corrupted/truncated transliterations directly inside answer keys confuse both adults and children.

Proposed fix: Restore (ta), (mim), and [Arabic text not kept] (alif) in every answer key and option label.

AR-008 | medium | Unit 1–8 checks repeat the exact same Qur'an question verbatim in both Form A and Form B

Location: Unit 5 Check A Q3 (p. 173) vs. Check B Q3 (p. 177); Unit 6 Check A Q3 (p. 210) vs. Check B Q3 (p. 214); Unit 7 Check A Q3 (p. 247) vs. Check B Q3 (p. 251); Unit 8 Check A Q3 (p. 280) vs. Check B Q3 (p. 284).

Evidence: Check B is meant to be "a second set of questions", yet Q3 is identical (only option order swaps).

Proposed fix: Vary the Q3 prompt or verse between Form A and Form B, or note that Q3 is repeated deliberately.

AR-009 | medium | Hint/feedback quality is unhelpful across almost every multiple-choice item

Location: All 32 lessons, all 8 investigations, and all 16 checks.

Words at fault: Wrong-answer feedback is almost universally "Look again." or "Think again." Right-answer feedback is universally "Yes." Hints frequently say "Look at the verse." or "Think of Sami's card."

Evidence: For a 7-year-old, "Look again." gives no clue what to look at (the dot? the line above? the gap?). "Yes." misses the chance to reinforce the rule.

Proposed fix: Give targeted 1-sentence feedback (e.g., "Look under the letter—ba has one dot below.", "Yes! Fatha sits above and says a.").

AR-010 | medium | Adults' guide contradicts course page on audio

Location: For parents and teachers (p. 7) vs. Course page (p. 4).

Words at fault: Adults' guide: "Read the story aloud, or tap Listen." Course page: "The school plays no letter or word sounds."

Evidence: Parents will look for a Listen button that the course explicitly says does not exist for Arabic. (If Listen refers only to English text-to-speech, say so clearly.)

Proposed fix: Clarify "or tap Listen for the English text (there is no Arabic audio)" on p. 7.

AR-011 | low | Unit 8, Lesson 30–31 wording inconsistency: "on" vs. "beside"

Location: Unit 8 Summary (p. 287), Lesson 29 (p. 258: "beside"), Lesson 30 (p. 263: "sets the card on top" vs. p. 264: "By the book"), Lesson 31 (p. 268: "on the house").

Proposed fix: Standardize on "beside or on" so children are not marked wrong in their minds for putting a label next to a drawing rather than on top of it.

Part 2: Pedagogical Review as a Grade 2 Teacher (Ages 7 to 8)

(a) Read-aloud load & concepts: The English sentences are short, warm, and very easy to read aloud to 7–8-year-olds. The recurring characters (Sami, Lina, Omar) and family scenes work well. However, fatha / kasra / damma are introduced quickly (Unit 3–4) with zero audio, so the course relies 100% on the adult knowing how to pronounce Arabic accurately.

(b) Length & prerequisite skills: Each lesson fits comfortably inside 6 minutes. The Home → Story → Try → My work rhythm is predictable and reassuring. The main missing prerequisite is letter recognition beyond Grade 1 basics: Units 5–8 jump straight to [Arabic text not kept], [Arabic text not kept], [Arabic text not kept], [Arabic text not kept], [Arabic text not kept] without a quick visual refresher.

(c) Safety, fear, shame & rulings: Very strong overall. The course repeatedly says "I am not sure yet" is fine, "A miss is just a new try", "Every family is different. All are welcome", and explicitly instructs adults: "Never ask about your child's family." One sensitive picture/text note (not low):

PED-001 | medium | Unit 6–7 "Never ask about your child's family" vs. Final exhibition and My work prompts

Location: Unit 6 Lesson 21 (p. 183) vs. Unit 8 Lesson 32 (p. 276) & Final exhibition (p. 292).

Evidence: The course is very gentle and careful not to assume a child lives with both parents or grandparents; keep that same sensitivity in the exhibition's "A family picture: Which words can you say?" option so a child can choose objects only if they prefer.

(d) Pictures:

The AI-made object drawings (wooden door, closed blue book, glass of water, small yellow-roof house) are clean, uncluttered, and genuinely helpful for 7–8-year-olds.

The AI-made family drawings (mother reading, father cooking, boy tying a ribbon, girl painting, older man watering plants, older woman knitting, boy with blocks, girl drawing) are modest, present-day, friendly, and gender-balanced (father cooks, mother reads).

PIC-001 | medium | Unit 5–8 checks show the AI object pictures after the answer/hint section rather than beside the question options

Location: Unit 5 Check A Q2–Q3 (p. 172–174), Unit 5 Check B Q3 (p. 177–178), Unit 8 Check A Q3 (p. 280–281), Unit 8 Lesson 29–32 (p. 260, 271, 274, 276).

Evidence: In the PDF export, pictures float away from the options they illustrate, forcing the child to hunt down the page.

Proposed fix: Anchor each picture thumbnail directly inside its option card.

(e) Grade 1 → Grade 2 → Grade 3 scope:

Starts appropriately from Grade 1 (right-to-left, letter names, dots).

Drifts slightly into Grade 3 in Unit 5 Lesson 19 by introducing long vowel [Arabic text not kept] ("Waw makes a long u sound here") and using [Arabic text not kept] as a long vowel in [Arabic text not kept] / [Arabic text not kept], plus sukun and shaddah in Units 5–7. Either remove those explanations from Grade 2 or explicitly flag them as "just a sneak peek for Grade 3."

(f) Enjoyment vs. frustration: Children will enjoy the physical, hands-on "Without a screen" tasks (making a paper chain, labelling a real door/book at home, sorting cards with a grown-up). They will get frustrated and give up in Units 5–7 when the broken RTL Arabic text on the screen looks different from the card picture above it, and in Unit 3–4 if the adult with them doesn't know how to say the short vowels without audio.

Bottom Line

Do not approve. Before sending to an Arabic teacher or scholar for review:

Fix the RTL/BiDi rendering of all Arabic words and Tanzil Qur'an verses (AR-001, AR-002).

Restore missing Arabic glyphs and truncated transliterations (AR-005, AR-007).

Decide whether to drop -un (tanwin) endings or explicitly explain them to adults, and align Latin transliterations with the spoken "Say" prompts (AR-003, AR-004).

Clarify the "tap Listen" line in the adults' guide (AR-010) and replace generic "Look again." / "Yes." feedback with brief, specific guidance (AR-009).

Pages read: 321 of 333 pages. Remaining: pages 322–333 (end of Sources picture entries, Arabic vocabulary of the course, and Pictures made with an AI image tool).

PDF
ar-g02-review-part2

## Second answer (pages 322 to 333)



Do not approve this course. Below are the further findings from pages 322–333 in the same one-line form:

AR-012 | critical | vocabulary.yaml table omits Arabic characters (alif, ta-a, ta-u, ab, umm, akh, ukht, jadd, jaddah) and drops vowel marks (harakat / tanwin) from ba-a, mim-a, ba-i, ba-u, ta-i, bayt, ibn, bint — p. 325–327: The reference table leaves Arabic cells blank or unvowelled (and shows [Arabic text not kept] / [Arabic text not kept] with single damma instead of tanwin -un), making the course's master vocabulary record unreliable for checking or typesetting
.

AR-013 | high | vocabulary.yaml table uses isolated [Arabic text not kept] / [Arabic text not kept] instead of joined positional forms ([Arabic text not kept], [Arabic text not kept], [Arabic text not kept], [Arabic text not kept], [Arabic text not kept], [Arabic text not kept]) — p. 325: Entries ba-start, ba-mid, ba-end, ta-start, ta-mid, and ta-end all render as the same isolated glyph in the PDF, matching the broken positional displays noted earlier
.

AR-014 | medium | Inconsistent transliteration in vocabulary.yaml: ba-a is listed as ba instead of ba with vowel mark clarified, and bayt/ab/umm IDs use pausal forms while Latin columns use -un (tanwin) — p. 325–326: Matches AR-004 inside the master vocabulary.yaml source itself
.

AR-015 | low | OCR/layout artifacts and garbled text in Sources and vocabulary.yaml ("Al" for "AI", scrambled "Thatcher, Arabic teacher" lines) — p. 322–326: Copy-editing / export formatting issue across the picture attribution lines and the How it was checked column
.

AR-016 | low | Picture register (register.yaml) entries for A door and A boat are swapped/misaligned on p. 324, and is-g02-* / hd-g02-* asset IDs are reused across courses without noting ar-g02 usage — p. 324, 331–333: Check asset alignment on p. 324 before publishing
.


Pages read: 333 of 333 pages (all pages of the review copy have now been read).


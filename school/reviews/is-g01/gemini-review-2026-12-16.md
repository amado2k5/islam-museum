# Gemini's review of Islamic Studies 1 (is-g01), 16 December 2026

An AI review, not a review by a person. Gemini was asked not to approve the course, and did not ("Not Approved").

- Reviewer: Gemini (Google), in the founder's own Chrome; the mode shown was "Hydrogen".
- One chat in the founder's account, 16 December 2026 (its address is private and is not recorded here).
- Review copy: the course as one PDF of 315 pages, after ChatGPT's findings had been applied
  (`school/tools/review-pdf.mjs`; never committed). Gemini said it had read pages 1 to 286 and that the rest was cut off,
  so pages 287 to 315 were sent in the same chat; it then said: "I have now read 315 of 315 pages in full".
- The findings below are the Markdown file Gemini exported from its own answer.
- The honorific sign and Arabic script typed by the reviewer are replaced by markers, because this repository never
  carries them typed. Nothing else in the reviewer's words was changed.
- After the revision, Gemini was told what changed and asked whether it introduced an error (supplement at the end).

# Complete Review Findings — Course `is-g01`

**Date:** 2026-12-16  
**Reviewer:** Gemini  
**Status:** Not Approved  
**Pages read in full:** 315 of 315 pages (pp. 1–286 in initial pass; pp. 287–315 in tail pass)

## Summary of Counts by Severity

| Severity | Count |
| :--- | :--- |
| **Critical** | 3 |
| **High** | 6 |
| **Medium** | 15 |
| **Low** | 9 |
| **Total** | **33** |

---

## Critical Issues

**IS-G01-GEM-001**
* **Severity:** Critical
* **Location:** `is-g01.u4.l2` (p. 111), `is-g01.u4.l4` (p. 121), `is-g01.u7.l1`–`l3`, `check-a/b` (pp. 202, 207, 212, 224, 228), `is-g01.u8.l2`, `l4` (pp. 240, 250) — Qur'an Arabic text blocks
* **Words at fault:** Arabic script for Qur'an **76:8**, **2:185**, and **2:83** is completely garbled/broken (disconnected letters, reversed order, broken ligatures and misplaced vowel marks—e.g., `[Arabic text not kept]` for 76:8).
* **Evidence:** While the earlier verses (2:172, 16:114, 10:67, 31:14) render properly, the font/encoding pipeline broke on 76:8, 2:185, and 2:83. Shipping broken Qur'an text violates Tanzil's verbatim terms and is unacceptable in an Islamic Studies course.
* **Proposed fix:** Re-export/re-embed the frozen Tanzil Uthmani text for 76:8, 2:185, and 2:83 using proper RTL Arabic shaping and verify every rendered glyph visually before release.

**IS-G01-GEM-002**
* **Severity:** Critical
* **Location:** `is-g01.u3.l1`–`l4` (pp. 75, 80, 85, 89), `is-g01.u4.l1`, `l3` (pp. 106, 116), `is-g01.u5.l1`–`l4` (pp. 138, 143, 148, 153), `is-g01.u3/u4/u5` checks, `is-g01` exhibition (p. 270) — *Sahih al-Bukhari 8*
* **Words at fault:** `In our words: Prophet Muhammad [honorific sign] taught that Islam is built on five things, which are the testimony of faith, prayer, zakat, pilgrimage and fasting in Ramadan.`
* **Evidence:** The *matn* of Sahih al-Bukhari 8 specifically states **"prayer" (*salah*), "zakat", "Hajj", and "fasting in Ramadan"**, which matches the summary—*however*, in `is-g01.u3.l2` (p. 80), "What this can teach us" says: `The report says: worship only Allah. Prophet Muhammad is the messenger.` That specific wording ("worship only Allah") is not in the provided summary of Bukhari 8 (which simply says "testimony of faith"). Additionally, **across all 10+ uses**, Bukhari 8 is repeatedly cited as the *only* hadith for five pillars, including for *wudu*/prayer mats, *zakat* rules, and *Makkah*.
* **Proposed fix:** Keep "What this can teach us" strictly faithful to the cited text of Bukhari 8. Add specific, age-appropriate primary sources for *salah* / prayer place, *zakat*, and the Ka'bah/Makkah.

**IS-G01-GEM-003**
* **Severity:** Critical
* **Location:** `is-g01.u1.l3` (p. 20), `is-g01.u1.l4` (p. 25), `is-g01.u1` summary (p. 39), `is-g01.u3.l2` (p. 82), `is-g01.u3.l3` (p. 84) — Missing/mismatched salawat (`[honorific sign]`) and broken source metadata
* **Words at fault:** In `is-g01.u3.l1` (p. 75), `is-g01.u3.l2` (p. 80, 82), `is-g01.u3.l4` (p. 91), `is-g01.u3` check A (p. 96), check B (p. 100), and summary (p. 103), the honorific `[honorific sign]` is inconsistently dropped/stripped in the PDF rendering (e.g., `Prophet Muhammad said Islam is built on five`, `Who is Prophet Muhammad`), leaving awkward gaps and missing honorifics.
* **Evidence:** Mainstream Sunni teachers and families expect consistent *salawat* after mentioning the Prophet Muhammad [honorific sign].
* **Proposed fix:** Ensure the honorific renders reliably in print/screen/Listen audio across every single instance—using `(peace be upon him)` or `[honorific sign]` consistently.

---

## High Issues

**IS-G01-GEM-004**
* **Severity:** High
* **Location:** `is-g01.u4.l1` (p. 106), `is-g01.u4` check A Q1 & Q5 (pp. 126, 128–129), `is-g01.u4` check B Q1 (p. 130), `is-g01.u5` check B Q5 (p. 164) — *Zakat* definition and adult-level framing
* **Words at fault:** `Zakat is a special required giving. It has rules.` / `Sharing is charity, not zakat.`
* **Evidence:** Saying "Sharing is charity, not zakat" and distinguishing obligatory *zakat* from voluntary *sadaqah* via "rules apply" is technically accurate, yet **6-year-olds have no mental hook for "rules apply"**. Worse, repeating "zakat is a special required giving" without naming *who* gives it (grown-ups who have enough) risks confusing a child into thinking *they* might break a rule when sharing or saving coins.
* **Proposed fix:** Say plainly in the lesson and glossary: *"Grown-ups who have enough give zakat each year to help people in need. Kids your age do not pay zakat."*

**IS-G01-GEM-005**
* **Severity:** High
* **Location:** `is-g01.u4.l3` (p. 116) — *Sahih al-Bukhari 1919* summary and missing nuance
* **Words at fault:** `Fasting starts at dawn. Sahih al-Bukhari 1919, narrated by Aisha`
* **Evidence:** In the Sources page (p. 276), Bukhari 1919 is summarized as *"told people to keep eating and drinking until the call made at dawn."* In Lesson 15, the "Try it like" card only says `Dawn: Grown-ups stop eating and drinking` without explaining the *suhur* meal or the *adhan* call. That is fine for a 6-year-old, but the source citation in the lesson box over-simplifies Bukhari 1919.
* **Proposed fix:** Update the adult note to say: *"Eating and drinking stop at dawn (the morning call to prayer)."*

**IS-G01-GEM-006**
* **Severity:** High
* **Location:** `is-g01.u7.l1`–`l3` (pp. 202, 207, 212), `is-g01.u7` check A Q3 & check B Q3 (pp. 224, 228), `is-g01.u8.l2`, `l4` (pp. 240, 250) — Qur'an **2:83** out of context
* **Words at fault:** Using Qur'an 2:83 (*"And (remember) when We made a covenant with the Children of Israel... and speak kindly to mankind..."*) as the single Qur'an verse for **five** different lessons about saying "thank you for showing me," bumping blocks, taking turns with a ball, and Sami being glad after drinking water.
* **Evidence:** The Pickthall English translation of 2:83 ends with *"Then, after that, ye slid back, save a few of you, being averse."* Reading that aloud to a 6- or 7-year-old introduces confusing historical/covenantal framing ("Children of Israel", "kindred", "poor-due", "slid back", "averse") that no Grade 1 child can follow.
* **Proposed fix:** Replace 2:83 in these lessons with shorter, clearer verses on kind speech or good deeds (e.g., 17:53 or 41:34 excerpt, or keep only a concise hadith on kind words like Bukhari 2989).

**IS-G01-GEM-007**
* **Severity:** High
* **Location:** `is-g01.u4.l1` (p. 107), `is-g01.u4.l2` (p. 110), `is-g01.u6.l1` (p. 170), `is-g01.u6.l4` (p. 186), `is-g01.u8.l1` (p. 236), `is-g01.u8.l2` (p. 241), `is-g01.u8.l4` (p. 251), and `is-g01-drum` picture register (p. 303 / tail p. 17) — **Toy drum picture** used as a distractor
* **Words at fault:** AI-generated image of a drum with two drumsticks (`A toy drum` / `is-g01-drum`).
* **Evidence:** The parents' guide (p. 6) warns *"Some show an animal or a toy drum; skip any your family prefers not to use."* While the transparency note is good, mainstream Sunni families who avoid musical instruments (or drums beyond the *duff*) may object to a two-stick toy drum appearing repeatedly in Islamic Studies 1 (7+ times as a distractor).
* **Proposed fix:** Swap the toy drum distractor image (`is-g01-drum`) for a completely neutral household object (e.g., a wooden block, a hat, or a cup) so families never have to skip a lesson.

**IS-G01-GEM-008**
* **Severity:** High
* **Location:** `is-g01.u1`–`u8` (`Step 1` & `Step 3` images throughout) — **Picture / prompt mismatches & missing images in PDF**
* **Words at fault:**
  * In `is-g01.u1.l3` (p. 19), the text describes *"A window with open curtains and the sun rising outside"*, but the rendered image above it is the plain sun over hills (no window or curtains).
  * In `is-g01.u3.l1` (p. 73), the roof-post diagram is five simple pillars drawn in code, which looks like a wooden fence/bench rather than posts holding up a house roof.
  * In `is-g01.u3.l2` (p. 78) and `u3.l4` (p. 88), the speech bubble is blank/solid green. A 6-year-old tapping a blank green box needs a visual cue that it means "speaking words."
  * In `is-g01.u7.l1` (p. 201), `u7` (p. 200), `u5.l2` (p. 142), `u8` (p. 233), and `u4.l4` (p. 120), several **drawn-as-code images are completely missing** from the rendered PDF pages (blank space under the heading/description).
* **Proposed fix:** Audit every image slot in the build pipeline so no image is missing or mismatched against its alt text. Add simple lines inside the speech bubble and improve the Ka'bah/pillars drawings.

**IS-G01-GEM-009**
* **Severity:** High
* **Location:** `is-g01.u1.l1`–`u8.l4` — **Unreadable / archaic Pickthall (1930) read aloud to 6–7-year-olds**
* **Words at fault:** Every verse uses Marmaduke Pickthall's 1930 English (*"O ye who believe! Eat of the good things wherewith We have provided you, and render thanks..."*, *"His mother beareth him in weakness upon weakness, and his weaning is in two years"*, *"the needy wretch, the orphan and the prisoner"*, *"peradventure ye may be thankful"*).
* **Evidence:** Pickthall is public domain and accurate, which helps with licensing, but **a 6-year-old cannot understand it when read aloud**. The "What this can teach us" plain line helps, yet the unit check *"Read a source"* questions ask the child to listen to the archaic verse and answer from it.
* **Proposed fix:** Keep Pickthall clearly labeled *"For the grown-up"* and make the plain, child-friendly paraphrase the primary text read aloud during *"Read a source"* checks.

---

## Medium Issues

**IS-G01-GEM-010**
* **Severity:** Medium
* **Location:** `is-g01.u1.l1` (p. 11), `u1.l2` (p. 16), `u1.l3` (p. 21), `u1.l4` (p. 26), `u2.l1` (p. 43), `u2.l2` (p. 48), `u2.l3` (p. 53), `u2.l4` (p. 58), `u3.l1` (p. 75), `u3.l3` (p. 85), `u4.l1` (p. 107), `u4.l3` (p. 117), `u4.l4` (p. 122), `u5.l1` (p. 138), `u5.l2` (p. 144), `u5.l3` (p. 149), `u6.l1` (p. 170), `u6.l2` (p. 175), `u6.l3` (p. 180), `u6.l4` (p. 185), `u7.l1` (p. 203), `u7.l2` (p. 208), `u7.l3` (p. 213), `u7.l4` (p. 218), `u8.l1` (p. 236), `u8.l2` (p. 241), `u8.l4` (p. 251) — **Too-obvious / silly distractors throughout**
* **Words at fault:** Nearly every *"Try"* question pairs the right answer with absurd objects: *A shoe / An apple / A stone*; *A coat / A ball / Water*; *A spoon / A shoe / The sun*; *A plate / A school bus / The moon*; *Soup and socks / Toys and sleep / Shahada and salah*; *A boat and a whale / Hills and the Kaaba*.
* **Evidence:** A 6- or 7-year-old does not need to think to rule out "a shoe" for "what can we eat?" This makes the course feel babyish (preschool level, ages 3–4) and risks boredom / giving up by Unit 4.
* **Proposed fix:** Replace absurd distractors with *plausible* distractors from the child's own world (e.g., *a toy apple vs. a real apple*; *thank only Gran vs. thank Allah and Gran*; *fasting at night vs. fasting from dawn to sunset*).

**IS-G01-GEM-011**
* **Severity:** Medium
* **Location:** `is-g01.u1.l3` (p. 21) — **Hint gives the answer away / confusing phrasing**
* **Words at fault:** Question: *"Which one is in the night sky?"* Hint: *"Look up, not down."* (Distractors are *A plate* and *A school bus*).
* **Evidence:** Combined with the absurd distractors, *"Look up, not down"* makes it trivially obvious. Similar give-away hints appear in `u1.l1` (*"Which grows on a tree?"* for apple/shoe/stone), `u4.l1` (*"Listen for the Z word"* for Zakat), and `u5.l3` (*"Which holds coins?"* for coin jar).
* **Proposed fix:** Write hints that prompt memory of the *concept* or *story* rather than naming the object's shape or starting letter.

**IS-G01-GEM-012**
* **Severity:** Medium
* **Location:** `is-g01.u1.l1` (p. 11) — **Two defensible answers**
* **Words at fault:** `Which one can we eat?` / Options: `A shoe`, `An apple`, `A stone`. Feedback for apple is fine, *however* in `u1.l3` (p. 21), *"Which one is in the night sky? / The moon"*—the story on that exact page just told the child *"Sometimes the moon shows in the day too."* A bright 7-year-old could feel tricked.
* **Proposed fix:** Keep question stems consistent with the nuance taught in the story (e.g., *"Which one can shine in the night sky?"*).

**IS-G01-GEM-013**
* **Severity:** Medium
* **Location:** `is-g01.u3.l3` (p. 84) & `is-g01.u3` check B Q4 (p. 100) — **Unintroduced term tested in unit check**
* **Words at fault:** `is-g01.u3.l3` mentions *dua* in a single passing sentence at the end of Step 2 (`They also talk to Allah in dua.`), without putting it in the glossary (`Words in this lesson`) or practicing it in Step 3. Then `check-b` Q4 tests it: *"Which word means speaking to Allah too? [Correct answer] Dua."*
* **Proposed fix:** Add *dua* to the vocabulary list and practice it in Lesson 11, or remove it from Check B.

**IS-G01-GEM-014**
* **Severity:** Medium
* **Location:** `is-g01.u4.l2` (p. 111) — **Qur'an 76:8 mentions "wretch", "orphan", and "prisoner"**
* **Words at fault:** `And feed with food the needy wretch, the orphan and the prisoner, for love of Him`
* **Evidence:** "Prisoner" and "wretch" can be confusing or mildly scary for a 6-year-old with no adult note explaining them.
* **Proposed fix:** Add a brief *"For the grown-up"* note on how to answer if a child asks what an orphan or prisoner is (e.g., *"a child whose parents have died, or someone who cannot leave where they are kept"*).

**IS-G01-GEM-015**
* **Severity:** Medium
* **Location:** `is-g01.u7.l4` (p. 216–217) and `is-g01-cat-bowl` picture register (p. 312 / tail p. 26) — **AI cat image & family preference**
* **Words at fault:** `A sleeping cat next to a small bowl of water.`
* **Evidence:** The parents' guide (p. 6) acknowledges that some families prefer not to use animal pictures. However, cats are widely loved in Sunni tradition (and no person is depicted), so this is manageable as long as the image is actually rendered and parents are warned on the unit page too, not just buried in the general guide.
* **Proposed fix:** Keep the cat (no face of a person), and add a short *"Note for families: includes a cat picture"* on Lesson 28's opener.

**IS-G01-GEM-016**
* **Severity:** Medium
* **Location:** `is-g01.u1`–`u8` — **Heavy repetition & pacing risk ("Where they would give up")**
* **Words at fault:** Every lesson follows an identical 4-step script (`Home → Story → Try → My work`) with 3 multiple-choice questions. Units 6, 7, and 8 reuse the same core hadiths (`Bukhari 6021` 3 times, `Bukhari 2989` 3 times) and Qur'an verse (`2:83` 5 times).
* **Evidence:** By Unit 5–6, a 6- or 7-year-old will find the identical format predictable and repetitive. The story of Lina giving Sami water is stretched across **four** full lessons (29–32) *and* the podcast script *and* the final exhibition.
* **Proposed fix:** Vary the activity mechanics (e.g., interactive ordering, matching cards, simple listening games) and condense the water-sharing story into 2 lessons so Unit 8 stays lively.

**IS-G01-GEM-017**
* **Severity:** Medium
* **Location:** `is-g01.u1.l1`–`u8.l4` — **No interactive audio for Arabic words (`Alhamdulillah`, `Shahada`, `Salah`, `Zakat`, `Ramadan`, `Hajj`, `Makkah`, `Kaaba`, `Salam`, `Dua`)**
* **Words at fault:** The parents' guide (p. 6) states *"The school has no recitation and no Arabic audio. Listen reads English only."*
* **Evidence:** Grade 1 children who are learning these foundational Arabic terms for the first time *by ear* need to hear them pronounced accurately, especially if the grown-up sitting with them is a new Muslim or non-Arabic speaker.
* **Proposed fix:** Record short, verified audio clips for at least the key vocabulary words and *salam* / *Alhamdulillah* before full release.

**IS-G01-GEM-018**
* **Severity:** Medium
* **Location:** `is-g01.u5.l3` (p. 148) — **Ordering of pillars**
* **Words at fault:** `In our row, fasting comes next. Then Hajj. Another report lists Hajj before fasting.`
* **Evidence:** Good catch by the author to cite both `Bukhari 8` and `Muslim 16`! However, for a 6-year-old, immediately explaining *"another report lists Hajj before fasting"* in the same breath as learning all five names for the first time adds unnecessary cognitive load.
* **Proposed fix:** Teach one consistent order to the child, and keep the Bukhari 8 vs. Muslim 16 order note in *"Read more: For the grown-up"*.

**IS-G01-GEM-019**
* **Severity:** Medium
* **Location:** `is-g01` scope vs. Grade 2 (`is-g01.u4.l3`–`l4`, `u3.l3`) — **Boundary with Grade 2**
* **Evidence:** The prompt states Grade 2 will teach *"belief and trust, cleanliness and prayer, and Ramadan."* Grade 1 wisely stops before teaching *how* to do *wudu*/prayer movements or imposing fasting rules, and repeatedly affirms children do not have to fast. However, `u4.l3` and `u4.l4` already teach dawn-to-sunset fasting, breaking with dates/water, and illness/travel excuses—leaving a slight overlap with Grade 2's Ramadan unit unless Grade 2 builds directly on this intro.
* **Proposed fix:** Add a one-line scope note in the adults' guide confirming that Grade 2 will revisit Ramadan in greater depth (and keep Grade 1 focused on the joyful family experience).

**IS-G01-GEM-020**
* **Severity:** Medium
* **Location:** `is-g01.u8` (pp. 233–254) — **Missing "no forcing" note in Lesson 31**
* **Words at fault:** `is-g01.u8.l3` ("My own gift") asks the child to choose a gift to give, and the adults' guide says *"Never make a child thank, hug, share, give, fast or obey."* That reminder is placed in Unit 1 Lesson 4 and Unit 7 Lesson 3, but is omitted on Lesson 31's *"For the adult with you"* line.
* **Proposed fix:** Add *"Offering is always a choice; never force a child to give."* to Lesson 31's adult note.

**IS-G01-GEM-021**
* **Severity:** Medium
* **Location:** `is-g01.u1.l1`–`u8.l4` — **No child testing / time estimate unverified**
* **Evidence:** Every lesson is marked *"6 min · not yet measured"*. With a grown-up reading aloud, handling the Qur'an verse + plain line + 3 MCQs + *"Try it like..."* + *"My work"*, a Grade 1 child will likely take 8–12 minutes—slightly over the 5–8 minute target.
* **Proposed fix:** Pilot with at least 3–5 families of 6–7-year-olds and time each lesson before locking duration labels.

**IS-G01-GEM-029** *(New from pp. 287–315)*
* **Severity:** Medium
* **Location:** Global Sources register (pp. 287–296 / tail pp. 1–10) — **Unrelated upper-grade sources bundled into `is-g01-review.pdf`**
* **Words at fault:** The global Sources register includes entries explicitly marked for other courses—*Islamic History 7, 8, 10, 11, 12*, *Hadith 10, 11*, *Qur'an 11, 12*, and *Arabic 11*—rather than filtering to `is-g01` sources only.
* **Evidence:** Every entry repeats *"No scholar has checked..."* or *"No historian has checked..."* and references AI helpers reading *OpenITI*, *shamela.ws*, *Turkish TDV*, *French Wikisource*, and *English Wikipedia*. Bundling the entire school's unverified bibliography into a Grade 1 review packet creates noise for reviewers and obscures which sources actually belong to `is-g01`.
* **Proposed fix:** Filter the Sources appendix in course review exports so only sources actually cited in `is-g01` appear.

**IS-G01-GEM-030** *(New from pp. 287–315)*
* **Severity:** Medium
* **Location:** Pictures register (pp. 296–301 / tail pp. 10–15) — **No human/teacher visual verification of any AI-generated image or SVG**
* **Words at fault:** Every single picture entry states: `Pending: a teacher to confirm a child of this grade reads the picture as intended.` and `Looked at by AI (Claude Sonnet 5.5): opened the picture...`
* **Evidence:** Relying solely on an AI model to inspect AI-generated images (and zero human teachers to verify child comprehension) means subtle visual ambiguities—such as `is-g01-broken-cup` looking merely tipped over or `is-g01-table` looking like an empty table—have not been cleared by a real person.
* **Proposed fix:** Complete a human teacher/reviewer sign-off pass on all 39 images and SVG drawings before publishing.

**IS-G01-GEM-031** *(New from pp. 287–315)*
* **Severity:** Medium
* **Location:** Picture register, `is-g01-drum` (p. 303 / tail p. 17) & `is-g01-cat-bowl` (p. 312 / tail p. 26) — **Image audit confirms thumbnail rendering & AI visual style**
* **Words at fault:** Visual inspection of the actual rendered thumbnails in the tail PDF confirms `is-g01-drum` clearly depicts a teal/gold cylindrical drum with **two drumsticks** beside it, and `is-g01-cat-bowl` depicts a sleeping orange striped cat curled beside a water bowl (no face visible, only ears/back/tail).
* **Evidence:** The `is-g01-cat-bowl` thumbnail is tasteful and discreet (face tucked under tail), which lowers concern for families uncomfortable with drawn facial features. By contrast, `is-g01-drum` is unmistakably a two-stick musical drum—reinforcing **IS-G01-GEM-007**.
* **Proposed fix:** Keep `is-g01-cat-bowl` with its family note; replace `is-g01-drum` with a neutral object.

---

## Low Issues

**IS-G01-GEM-022**
* **Severity:** Low
* **Location:** `is-g01` Contents (pp. 1–2) — **Broken page/item numbering in PDF table of contents**
* **Words at fault:** Item numbers read `1..9, 0, 1, 2..29, 30..39, 10..19, 10, 51, 2, 13, 54, 15, 56, 57..59, 30, $1, 2, 13, 14, 15, 16..19, '0..'9`.
* **Proposed fix:** Fix the CSS counter/font glyph bug in the PDF generator.

**IS-G01-GEM-023**
* **Severity:** Low
* **Location:** `is-g01.u1.l1`–`u8.l4` — **Record ID typo in grey line (`11`/`12`/`13`/`14` instead of `l1`/`l2`/`l3`/`l4`)**
* **Words at fault:** Units 1–3 show `is-g01.u1.11`, `is-g01.u1.12` etc. (`1` instead of `l`), whereas Units 4–8 correctly show `is-g01.u4.l1`.
* **Proposed fix:** Standardize OCR/PDF text mapping or record ID display to `l1`–`l4`.

**IS-G01-GEM-024**
* **Severity:** Low
* **Location:** `is-g01.u1`–`u8` (`unit-x/summary`) — **Stray orphan text & wrapping glitches**
* **Words at fault:** On p. 38 (`u1 summary`), `it` floats awkwardly below the `thankful` definition; on p. 82 (`u3.l2`), a stray `?` floats between `shahada` and `the Muslim testimony of faith`.
* **Proposed fix:** Clean up table/layout CSS for the summary pages.

**IS-G01-GEM-025**
* **Severity:** Low
* **Location:** `is-g01.u1`–`u8` — **British vs. mixed spelling inconsistency**
* **Words at fault:** Uses British spellings (*colour, neighbour, tyre/practise, carer, traveller*), which is fine, just confirm it matches the school's house style across all grades.
* **Proposed fix:** State British English in the style guide and apply uniformly.

**IS-G01-GEM-026**
* **Severity:** Low
* **Location:** `is-g01.u2` (p. 40), `is-g01.u6` (p. 168), `is-g01.u7` (p. 200) — **Generic unit cover pictures**
* **Words at fault:** Unit 2 ("People who help us") uses a picture of *"A mug standing on a saucer."* That does not visually suggest helpers.
* **Proposed fix:** Replace the Unit 2 cover image with something more evocative of helping (e.g., a basket of bread/groceries or a folded clean towel).

**IS-G01-GEM-027**
* **Severity:** Low
* **Location:** `is-g01` Podcast script (p. 274) — **Minor dialogue stiffness**
* **Words at fault:** `A child voice: Can I thank the plant? / A grown-up voice: Plants do not understand words as people do.` — accurate, slightly robotic phrasing.
* **Proposed fix:** Lightly smooth the read-aloud rhythm during voice actor recording.

**IS-G01-GEM-028**
* **Severity:** Low
* **Location:** `is-g01` Refresher 1 (p. 266) — **Note on "Muslims do not draw Allah"**
* **Evidence:** Mainstream, clear, and well-phrased. Just ensure the wording *"We talk about Him with words"* doesn't confuse children about *tawhid* vs. anthropomorphism—a tiny tweak like *"We learn about Him from His words and names"* is even cleaner.
* **Proposed fix:** Optional wording polish.

**IS-G01-GEM-032** *(New from pp. 287–315)*
* **Severity:** Low
* **Location:** Pictures register (pp. 299–300, 310 / tail pp. 13–14, 24) — **Formatting / OCR & pairing glitches in picture list**
* **Words at fault:**
  * On tail p. 13 (`A table set for two` and `A mug`), both headings run together before either description block.
  * On tail p. 14 (`A morning window` and `Socks`), both headings run together before either description block.
  * On tail p. 24 (`is-g01-water-bottle`), a stray `11111` column artifact appears beside the entry.
  * On tail p. 21 (`is-g01-toys`), punctuation broke into `, : Landscape32.` instead of `Landscape, 3:2.`.
* **Proposed fix:** Clean up the layout table / PDF export stylesheet for the Pictures register.

**IS-G01-GEM-033** *(New from pp. 287–315)*
* **Severity:** Low
* **Location:** Pictures register (`is-g01-drum`, `is-g01-soup`, `is-g01-coin-jar`, `is-g01-table`, `is-g01-towel`, `is-g01-cat-bowl`, `is-g01-blanket`, `is-g01-shirt`, pp. 303–314 / tail pp. 17–28) — **Missing thumbnails for most entries in the 39-image audit log**
* **Evidence:** Only **8 thumbnails** actually rendered inside the "Pictures made with an AI image tool" audit section (drum, soup, coin jar, table, towel, cat-bowl, blanket, shirt), while the remaining entries show text prompts with no thumbnail.
* **Proposed fix:** Ensure all AI-generated image thumbnails render in the audit register so human reviewers can visually inspect every asset without hunting through lessons.

---

## What a Child Would Enjoy vs. Where They Would Give Up

* **What works well:** The safeguarding tone is exceptional (never forcing a child to thank, hug, share, fast, or obey; validating shy or non-speaking kids via pointing/signing; zero shaming around accidents). The 2-minute Quick Refreshers, the *"Without a screen"* drawing prompts, and the *"My thank-you museum"* final exhibition stations are warm, tactile, and right in the Grade 1 sweet spot. The AI illustrations that did render (soup, coin jar, folded blanket, shirt, towel, table set for two, and sleeping cat with face tucked) are gentle, cohesive, and visually appealing.
* **Where they would give up:** The identical 3-question MCQ pattern repeated 32 times with overly silly distractors (*shoe/stone/drum*), combined with dense, archaic Pickthall verses read aloud in every unit, will lose an average 6- or 7-year-old's attention halfway through the course. Fixing the broken Arabic text, swapping out the toy drum distractor (`is-g01-drum`), adding plausible choices, and completing a human teacher/scholar sign-off on the sources and images are essential before release.

## Supplement: confirmation after the revision

Gemini answered: "These revisions resolve the major issues cleanly and introduce no errors of source, doctrine, or safety."
It confirmed each of the changes listed to it, downgraded its own IS-G01-GEM-001 and 003 to resolved, and raised one
minor, non-blocking note:

- IS-G01-GEM-034 (low): check that the adult note says that someone excused from a fast makes up missed days later, or
  gives fidyah if unable to fast permanently. Its status line: "Not yet approved pending final human scholar and Grade 1
  teacher review of the revised renders."

# Gemini's review of Arabic 1 (ar-g01), 16 and 17 December 2026

An AI review, not a review by a person. Gemini was asked not to approve the course, and did not.

- Reviewer: Gemini, in the founder's own Chrome; the model or mode shown was "Hydrogen".
- One chat in the founder's account (its address is private and is not recorded here).
- Review copy: the whole course as one PDF (`school/tools/review-pdf.mjs`; never committed). It read pages 1 to 317, then 318 to 337 in the same chat and then said it had read all 337 pages.
- The findings below are the Markdown file downloaded from the reviewer's own answer.
- Honorific signs and Arabic script typed by the reviewer are replaced by markers; nothing else was changed.
- After the revision the reviewer was told what changed and asked to confirm (supplement at the end).

# Complete Review of Course `ar-g01`

**Review Date:** 2026-12-16  
**Reviewer:** Gemini  
**Coverage:** **337 of 337 pages read in full** (pages 1–317 reviewed previously; pages 318–337 read in full via `ar-g01-tail.pdf`).

---

## Executive Summary & Verdict

**Verdict: Do not approve the course.**

`ar-g01` is a well-structured, gentle draft that generally stays within Grade 1 scope (isolated letters, no joining, no short-vowel instruction, and explicit warnings that no audio exists). However, it contains **critical** rendering and corrupted-text defects in Unit 8's Arabic and transliteration, **critical** pedagogical/assessment errors (wrong or misleading visual distractors on letter-position questions and leaked/unrendered markup), and systemic quality issues stemming from unreviewed AI generation—including a newly discovered wrong Arabic glyph (`[Arabic text not kept]` instead of `[Arabic text not kept]`) in the course vocabulary table, garbled Unicode/diacritics in `vocabulary.yaml`, and an uncurated Sources register that dumps dozens of unrelated upper-grade sources into Grade 1.

| Severity | Count |
| :--- | :---: |
| Critical | 5 |
| High | 6 |
| Medium | 6 |
| Low | 4 |
| **Total** | **21** |

---

## Detailed Findings

### Critical Issues

* **AR-G01-GEM-001** — **Critical**
  * **Location:** Unit 8, Lessons 29–31 and Checks A & B (`ar-g01.u8.l1`, `l2`, `l3`, `check A`, `check B`; pages 263–294)
  * **Words at fault:** Corrupted right-to-left Arabic, reversed transliteration, and broken answer markup, e.g., `(ʿalaykum salāmu-as ([Arabic text not kept] [answer Correct[`, `(salām-s ʿalaykumu-wa ([Arabic text not kept]`, `(khayr-l ṣabāḥu ([Arabic text not kept]`, and `(nūr-n ṣabāḥu ([Arabic text not kept]`.
  * **Evidence:** Throughout Unit 8, bidirectional (BiDi) text handling completely reverses the transliteration (`ʿalaykum salāmu-as` instead of `as-salāmu ʿalaykum`), mangles the Arabic words/diacritics (e.g., `[Arabic text not kept]` instead of `[Arabic text not kept]`, `[Arabic text not kept]` instead of `[Arabic text not kept]`), and even reverses the answer marker (`[answer Correct[`). A Grade 1 learner or non-Arabic-speaking adult cannot read or use these phrases accurately.
  * **Proposed fix:** Rebuild all Unit 8 greeting strings in proper Unicode RTL/LTR isolation (`<bdi dir="rtl">` for Arabic, `<bdi dir="ltr">` for transliteration). Verify every diacritic against a standard vocalized text: [Arabic text not kept] (*as-salāmu ʿalaykum*), [Arabic text not kept] (*wa-ʿalaykumu s-salām*), [Arabic text not kept] (*ṣabāḥu l-khayr*), and [Arabic text not kept] (*ṣabāḥu n-nūr*).

* **AR-G01-GEM-002** — **Critical**
  * **Location:** Multiple lessons — Step 3 "Where is/are the dot(s) on [letter]?" (`ar-g01.u1.l2` p. 18, `u1.l3` p. 23, `u1.l4` p. 29, `u2.l3` p. 59, `u3.l1` p. 85, `u3.l3` p. 95, etc.)
  * **Words at fault:** Using the wrong letter card as the illustration for the correct answer (e.g., showing **[Arabic text not kept]** *kha* as the `[Correct answer] Above the shape` for *ta*, *tha*, *dhal*, and *zay*; showing **[Arabic text not kept]** *ya* as the `[Correct answer] Below the shape` for *ba*; showing **[Arabic text not kept]** *nun* as `[Correct answer] Above the shape` for *kha*).
  * **Evidence:** On the rendered page, when a child is asked "Where are the dots on ta?", the card beside the correct option "Above the shape" shows **[Arabic text not kept]** (one dot above, hook shape), not **[Arabic text not kept]** (two dots above, boat shape). Likewise, the distractors show **[Arabic text not kept]** (*ba*) and **[Arabic text not kept]** (*jim*). A 6-year-old learning visually will associate the wrong letter shape and dot count with the target letter.
  * **Proposed fix:** Replace the generic positional placeholder cards with either (a) the actual target letter card (highlighted or zoomed to the dot area), or (b) abstract neutral shape-and-dot diagrams (a blank box with a dot above, inside, or below) so no conflicting Arabic letter is shown.

* **AR-G01-GEM-003** — **Critical**
  * **Location:** Multiple lessons — "Read a source" questions in Unit Checks (`ar-g01.u3 check A` p. 108, `check B` p. 113; `ar-g01.u4 check A` p. 144, `check B` p. 149; and `u1`–`u8` check A/B Q3)
  * **Words at fault:** Identical AI-generated teal closed-book image repeated next to every multiple-choice option (3 identical book pictures per question on `u3`–`u4` checks, and next to letter-name options in `u4 check A` Q4 and `u4 check B` Q4).
  * **Evidence:** In `u3 check A` Q4 ("Lina needs seen. Which card?") and `u4 check A` Q4 ("Lina needs loop ta. Which card?"), the options are rendered with three identical teal book images instead of the Arabic letter cards (**[Arabic text not kept]**, **[Arabic text not kept]**, **[Arabic text not kept]** and **[Arabic text not kept]**, **[Arabic text not kept]**, **[Arabic text not kept]**). The learner literally cannot see the letter cards to answer the question.
  * **Proposed fix:** Audit every image reference in the YAML build for `check-a` and `check-b` across all 8 units. Restore the actual letter-card SVGs/images on letter-identification questions and remove the redundant decorative book image from text-only Qur'an comprehension options.

* **AR-G01-GEM-004** — **Critical**
  * **Location:** Unit 1–7 lessons — inline Arabic/transliteration in feedback and Story steps (e.g., `u1.l1` p. 12–14, `u1.l2` p. 17–19, `u1.l3` p. 22–24, `u2.l1` p. 48–50, `u2.l3` p. 59–60)
  * **Words at fault:** Dropped Arabic glyphs and garbled LaTeX/math rendering in feedback, e.g., `$I(alif).$`, `$<(b\overline{a}).$`, `$\Xi(\overline{i}m).$`, `$\mathcal{E}(\overline{i}m).$`, `$\dot{\tau}$` (where *kha* renders as a math-mode dotted tau), `$\omega(r\overline{a}).$`, and blank spaces before `(ba)` / `(ta)` / `(tha)`.
  * **Evidence:** The PDF rendering of inline Arabic/transliteration inside feedback panels repeatedly drops the Arabic character or converts it into broken LaTeX symbols (`\mathcal{E}`, `\Xi`, `\omega`, `$I$`).
  * **Proposed fix:** Replace any inline math/LaTeX-wrapped Arabic or transliteration in the source YAML/templates with plain UTF-8 text styled with the course's declared `Noto Naskh Arabic` / `Atkinson Hyperlegible Next` fonts, and re-verify the rendered PDF.

* **AR-G01-GEM-017** — **Critical** *(New from pages 318–337)*
  * **Location:** Arabic vocabulary table (`ar-g01.vocabulary`, `school/content/courses/ar-g01/vocabulary.yaml`; p. 334 / tail p. 17)
  * **Words at fault:** `letter-mim` displays the wrong Arabic characters **`[Arabic text not kept]`** (Urdu *he* + *bari ye*) instead of **`[Arabic text not kept]`** (Arabic *mīm*, U+0645).
  * **Evidence:** In the rendered vocabulary table row for `letter-mim`, the "Arabic" column literally prints `[Arabic text not kept]`, even though the "How it was checked" column claims `U+0645 ARABIC LETTER MEEM checked by script`. This is a glaring glyph/font substitution or data corruption error in the course's authoritative vocabulary list.
  * **Proposed fix:** Inspect `vocabulary.yaml` at `letter-mim` to confirm whether the underlying bytes are U+0645 or corrupted, fix any font-fallback/shaping issue in the PDF generator, and re-render and visually inspect all 28 letter glyphs in the table.

---

### High Issues

* **AR-G01-GEM-005** — **High**
  * **Location:** `ar-g01 adults' guide` (p. 8)
  * **Words at fault:** `şabāņu l-khayr`
  * **Evidence:** Typo/encoding error in the adults' guide transliteration: `ş` (s with cedilla) and `ņ` (n with cedilla) are used instead of `ṣ` (s with dot below) and `ḥ` (h with dot below). It should read `ṣabāḥu l-khayr`.
  * **Proposed fix:** Correct to `ṣabāḥu l-khayr` and run a character-set check across `adults.yaml` and all lesson files for stray cedillas/combining marks.

* **AR-G01-GEM-006** — **High**
  * **Location:** `ar-g01 adults' guide` (p. 8), `ar-g01.u2` (`l6` p. 52–55), `ar-g01.u4` (`l16` p. 135–138), `ar-g01.u5` (`l17` p. 154–158), `ar-g01.u7` (`l26` p. 231–235), and `vocabulary.yaml` (pp. 332–334)
  * **Words at fault:** Non-standard English invented letter names: **"hook ha"** ([Arabic text not kept]), **"loop ta"** ([Arabic text not kept]), **"loop za"** ([Arabic text not kept]), and **"round ha"** ([Arabic text not kept]).
  * **Evidence:** While well-intentioned for telling pairs apart without audio, these names are not standard Arabic letter names (*ḥāʾ*, *ṭāʾ*, *ẓāʾ*, *hāʾ*). Using "hook ha" and "round ha" throughout Grade 1 can confuse children when they move to a real Arabic teacher or Grade 2, especially since in Arabic *round ha* ([Arabic text not kept]) can also be confused with *tāʾ marbūṭa* ([Arabic text not kept]), which is never mentioned.
  * **Proposed fix:** Use the standard transliterated names with a parenthetical visual cue on first mention (e.g., *ḥāʾ* (the smooth/hook one), *ṭāʾ* (the loop one)), or at minimum add a prominent note in each lesson's "For the adult with you" box giving the real name so teachers/parents do not drill non-standard names.

* **AR-G01-GEM-007** — **High**
  * **Location:** Multiple lessons — Step 1 "How many dots can you see?" (`u1.l1`–`u7.l4`) and Step 3 "Which card shows [letter]?"
  * **Words at fault:** Formulaic, near-identical option wording and text descriptions directly printed underneath every card image (e.g., `A flat boat, two dots above` printed right under **[Arabic text not kept]**).
  * **Evidence:** Every single lesson prints the exact visual description (`A flat boat, one dot below`, `A hook with a dot inside`, etc.) directly beside the letter card in Step 1, Step 3, and the unit checks. A 6-year-old who can read English—or a parent reading the options aloud—gets the answer given away before looking at the Arabic shape.
  * **Proposed fix:** On visual recognition questions ("Which card shows *ba*?"), show **only** the Arabic letter card as the clickable option (putting the descriptive text only in screen-reader `alt` text and post-answer feedback).

* **AR-G01-GEM-008** — **High**
  * **Location:** Unit 3–7 Qur'an text rendering (`u3 check A` p. 107, `u4.l3` p. 130, `u5.l3` p. 166, `u6.l3` p. 202, `u7.l3` p. 238, `u8.l3` p. 274)
  * **Words at fault:** Severely broken glyph shaping and reversed word order in the embedded Qur'an verses in the PDF (e.g., `[Arabic text not kept]` on p. 107; `[Arabic text not kept]` on p. 130; `[Arabic text not kept] ... [Arabic text not kept]` on p. 166).
  * **Evidence:** Although the Sources page states that the Tanzil Uthmani text is copied verbatim, the PDF renderer breaks ligatures, disconnects Arabic letters, and reverses reading order in multiple Qur'an blocks. Because this is sacred text, broken/disconnected rendering violates Tanzil's verbatim presentation expectations and confuses learners.
  * **Proposed fix:** Re-generate the PDF using a HarfBuzz/Pango-capable engine with proper Arabic OpenType shaping for `Amiri Quran` and verify every rendered verse image character-by-character before release.

* **AR-G01-GEM-018** — **High** *(New from pages 318–337)*
  * **Location:** Arabic vocabulary table (`ar-g01.vocabulary`, `school/content/courses/ar-g01/vocabulary.yaml`; pp. 332–335 / tail pp. 15–18)
  * **Words at fault:** Widespread wrong/corrupted transliteration diacritics in the "Latin letters" column: `hã` instead of `ḥāʾ` (for `letter-ha`), `hã` instead of `hāʾ` (for `letter-ha-soft`), `şabāhu l-khayr` instead of `ṣabāḥu l-khayr`, `şabāņu n-nur` instead of `ṣabāḥu n-nūr`, plus missing macrons on `tha`, `jim`, `sin`, `fa`, `qaf`, `mim`, and `ya` / inconsistent dots on `sād`, `dād`, `tā`, `zā`. Also `sabah-an-nur` is missing the shadda on `[Arabic text not kept]` (printed `[Arabic text not kept]` instead of `[Arabic text not kept]`).
  * **Evidence:** In `vocabulary.yaml`, the course uses Portuguese tildes (`ã`), Turkish cedillas (`ş`), and Polish/Latvian cedillas (`ņ`) in place of standard Arabic transliteration diacritics (`ā`, `ṣ`, `ḥ`). Furthermore, `letter-ha` and `letter-ha-soft` are given the **exact same** transliteration (`hã`), erasing the distinction between *ḥāʾ* and *hāʾ*.
  * **Proposed fix:** Standardize all 32 entries in `vocabulary.yaml` using proper Unicode Academic Transliteration (`ā`, `ī`, `ū`, `ḥ`, `ṣ`, `ḍ`, `ṭ`, `ẓ`, `ʿ`, `ʾ`) and restore the shadda and kasra on `[Arabic text not kept]`.

* **AR-G01-GEM-019** — **High** *(New from pages 318–337)*
  * **Location:** Sources register (pp. 318–326 / tail pp. 1–9)
  * **Words at fault:** Unfiltered global sources dump unrelated to Grade 1 Arabic (`Sahih Muslim`, `al-Ilal al-Saghir`, `Jami al-Ulum wa-al-Hikam`, `Nuzhat al-Nazar`, `Marifat Anwa Ulum al-Hadith`, `Convention of capitulation of Algiers`, `Alexis de Tocqueville`, `Dadabhai Naoroji`, `TDV Encyclopaedia`, `Saudipedia`, `UNESCO`, `al-Qurtubi`, `al-Zamakhshari`, `al-Razi`, `al-Jalalayn`, `Tafsir al-Sa'di`, `W. Wright vol. 2`, `E. Harder`, etc. — all tagged for Grades 10–12 Hadith, Islamic History, Qur'an, and Arabic 11).
  * **Evidence:** Pages 318–326 of the `ar-g01` review PDF list dozens of upper-secondary sources from completely different courses (Hadith 10, Islamic History 10–12, Qur'an 11–12, Arabic 11). Every single entry also repeats the disclaimer that it was read by AI on 16 December 2026 and that *"No scholar has checked the restatements"* / *"No historian has checked it"* / *"No Arabic teacher has checked the lessons."*
  * **Proposed fix:** Filter the Sources export in the course build pipeline so `ar-g01`'s review PDF and public course page list **only** sources actually cited in `ar-g01`.

---

### Medium Issues

* **AR-G01-GEM-009** — **Medium**
  * **Location:** Unit 1–7 "Read a source" Qur'an selections (`u1.l3` p. 22, `u2.l3` p. 58, `u3.l3` p. 94, `u4.l3` p. 130, `u5.l3` p. 166, `u6.l3` p. 202, `u7.l3` p. 238)
  * **Words at fault:** Repeating **Qur'an 96:1** in both Unit 1 (Lesson 3, Check A/B) and Unit 7 (Lesson 27, Check A/B), and repeating archaic Pickthall (1930) English ("thy Lord Who createth", "Most Bounteous", "portents", "he knew not") for 6-to-7-year-olds.
  * **Evidence:** For Grade 1 children, archaic Early Modern English words like *createth*, *teacheth*, *Bounteous*, *portents*, and *heedful* are difficult to follow without constant adult translation, and repeating 96:1 in Unit 7 adds unnecessary duplication when another short verse could be used.
  * **Proposed fix:** Keep Pickthall as the cited formal translation if required by policy, but add a one-sentence plain-English child paraphrase directly under it in every "What this can teach us" box. Replace the duplicate 96:1 in Unit 7 with a distinct short verse.

* **AR-G01-GEM-010** — **Medium**
  * **Location:** `ar-g01.u1`–`ar-g01.u7` Step 3 "Try another example" questions (e.g., `u1.l1` p. 14, `u1.l2` p. 18, `u2.l2` p. 54, `u5.l3` p. 167, `u6.l1` p. 193)
  * **Words at fault:** Distractors drawn from letters that have **not been taught yet** (e.g., **[Arabic text not kept]** *nun* and **[Arabic text not kept]** *ya* appearing in Unit 1 Lessons 2–3 and Check A/B; **[Arabic text not kept]** *ayn* appearing in Unit 2 Lesson 5 and Check B; **[Arabic text not kept]** *qaf* and **[Arabic text not kept]** *mim* in Unit 5 Lesson 20).
  * **Evidence:** The course claims "Start at lesson 1 and follow the numbers", yet Lesson 1 asks a child to distinguish **[Arabic text not kept]** from **[Arabic text not kept]** and **[Arabic text not kept]** (Lessons 23 and 8), and Lesson 2 asks them to distinguish **[Arabic text not kept]** from **[Arabic text not kept]** and **[Arabic text not kept]** (Lessons 25 and 28). Introducing untaught letters as wrong answers adds cognitive load and breaks strict cumulative progression.
  * **Proposed fix:** Restrict distractors in Units 1–7 to (a) letters taught in the current unit or earlier units, or (b) simple non-letter shapes in Unit 1 Lesson 1.

* **AR-G01-GEM-011** — **Medium**
  * **Location:** `ar-g01.u1`–`ar-g01.u7` Step 3 questions & `check A`/`check B` (all 28 letters)
  * **Words at fault:** Extremely repetitive question templates ("How many dots can you see?", "Which card shows X?", "Where is/are the dot(s) on X?", "Which card has no dots / one dot above?").
  * **Evidence:** Every single letter lesson uses the exact same 4-question template verbatim, swapping only the letter name and description. By Unit 4–7, the monotony risks disengagement for 6-to-7-year-olds.
  * **Proposed fix:** Vary task types across units—add simple visual odd-one-out, matching pairs, "spot the difference between two look-alike letters," and "which of these two has the dot on top?" tasks.

* **AR-G01-GEM-012** — **Medium**
  * **Location:** `ar-g01.u8` Check A & B, Q3 (`u8.l3` p. 274, `check A` p. 287, `check B` p. 292)
  * **Words at fault:** "O ye who believe! Enter not houses other than your own without first announcing your presence and invoking peace upon the folk thereof." + Check A Q3: "What does the verse say to do first? [Ask, then greet]"
  * **Evidence:** Not frightening or shaming, and `u8.l3` rightly notes "The verse is for you, not your child," but the assessment then immediately tests the child on the verse in both Check A and Check B—contradicting the parent note.
  * **Proposed fix:** Either remove the adult-only note or replace Check A/B Q3 with a simple greeting-scenario question that matches what the child actually practised.

* **AR-G01-GEM-013** — **Medium**
  * **Location:** Course-wide AI-generated images (pages 9–10, 31, 45, 67, 81, 103, 117, 139, 153, 175, 189, 211, 225, 247, 263, 273; and Pictures registers pp. 326–331, 336–337 / tail pp. 9–14, 19–20)
  * **Words at fault:** Unit overview cards (`Four letter cards`), Lesson 29/31 illustrations (`ar-g01-open-door`, `is-g01-window-morning`), and `is-g01-book`.
  * **Evidence:** The rendered **Unit 1–3** letter-card graphics are clean, correctly shaped, and ordered right-to-left with a clear teal arrow. The picture register (pp. 336–337) is transparent and records tool (`ChatGPT image tool`), date (`2026-12-16`), exact prompt, alt text, and AI self-check ("No person, no writing"). However: (1) on Unit 1–3, calligraphic Naskh diamond dots contrast with circular multiple-choice dot icons; (2) all 3 AI-tool pictures and all 37 SVG drawings are marked *"Pending: a teacher to confirm a child of this grade reads the picture as intended"*—no human has reviewed them; and (3) `is-g01-book` is misused repeatedly inside multiple-choice options (see AR-G01-GEM-003).
  * **Proposed fix:** Have a human Grade 1 teacher review the 3 AI-tool pictures and 37 SVG drawings to clear the pending status, and remove the repeated `is-g01-book` image from unit-check options.

* **AR-G01-GEM-020** — **Medium** *(New from pages 318–337)*
  * **Location:** Arabic vocabulary provenance (`ar-g01.vocabulary`, pp. 332–335 / tail pp. 15–18)
  * **Words at fault:** Repeated provenance note on all 28 letters: *"Name and order read on 16 Dec 2026 in the text layer of the archive.org scan of Thatcher (1911), which is garbled; ... Shape description from the AI writer's general knowledge. No Arabic teacher has checked it."* Also on `salam`/`wa-alaykum`: *"the page was not reopened for this course"*; and on `sabah-al-khayr`: *"the final vowel marks are from the AI writer's general knowledge."*
  * **Evidence:** Every single entry in the course's core vocabulary table relies on a garbled OCR text layer of a 1911 textbook, un-reopened citations, Wiktionary, or AI memory, with zero human teacher verification.
  * **Proposed fix:** Replace Thatcher (1911) OCR checks and Wiktionary checks with verification by a qualified Grade 1 Arabic teacher against a modern standard primary Arabic primer, and update the provenance column accordingly.

---

### Low Issues

* **AR-G01-GEM-014** — **Low**
  * **Location:** `ar-g01.u1.l1`–`ar-g01.u7.l4` (e.g., p. 11, 16, 21)
  * **Words at fault:** Distractor `I am not sure yet` appears as a clickable multiple-choice option in every question.
  * **Evidence:** Having an "I am not sure yet" option is supportive and non-shaming, which is good for 6-year-olds, though it is presented identically to wrong answers in some checks rather than as a distinct gentle helper button.
  * **Proposed fix:** Style "I am not sure yet" visually as a separate soft helper button alongside "Give me a hint" so it does not compete with the three content choices.

* **AR-G01-GEM-015** — **Low**
  * **Location:** `ar-g01.u1.l1` (p. 11), `ar-g01.u2.l2` (p. 52), etc.
  * **Words at fault:** Generic hint text: `Look above, inside and below the shape.`
  * **Evidence:** The hint is identical on every single dot-counting question regardless of letter shape. It does not give away the answer, which is good, but it quickly becomes unhelpful boilerplate.
  * **Proposed fix:** Tailor hints lightly to the letter family (e.g., "Check under the boat," "Peek inside the big hook").

* **AR-G01-GEM-016** — **Low**
  * **Location:** Course-wide scope check (`ar-g01` p. 4, 7–8, 297–306)
  * **Words at fault:** Scope boundary between Grade 1 and Grade 2.
  * **Evidence:** The course **does** start from nothing (Refreshers cover "What is a letter?", "What is a dot?", "Which way do we go?", and "What is a greeting?") and **does** stop cleanly before Grade 2 (no letter-joining, no short vowel marks taught, *alif/waw/ya* long-vowel jobs are explicitly deferred to "later"). The only minor boundary leak is showing joined vocalized Arabic phrases in Unit 8 and full Qur'an verses before Grade 2, though the text explicitly tells children they are *not* expected to read them.
  * **Proposed fix:** Keep the explicit "you do not need to read these joined words" reassurance, and fix the Unit 8 and Qur'an rendering issues (AR-G01-GEM-001 and AR-G01-GEM-008) before piloting with any Arabic teacher or child.

* **AR-G01-GEM-021** — **Low** *(New from pages 318–337)*
  * **Location:** `Pictures` register (`ar-g01-tail.pdf`, p. 13–14 / full PDF pp. 330–331)
  * **Words at fault:** Seven separate SVG entries all identically titled `Four letter cards` with no unit number or letter list distinguishing them.
  * **Evidence:** On pages 330–331, the title `Four letter cards` is repeated verbatim 7 times for Units 1–7, making it hard for reviewers or teachers to know which asset belongs to which unit.
  * **Proposed fix:** Include the unit number or letter group in each asset title (e.g., `Four letter cards — Unit 1 (alif, ba, ta, tha)`).

---

## Recommended Path to Approval

1. **Fix all 5 Critical defects** (`AR-G01-GEM-001` through `004`, plus `017`): BiDi/RTL isolation in Unit 8, target-letter or neutral dot-position diagrams, unit-check letter-card images, UTF-8 Arabic rendering in inline feedback, and the corrupted `letter-mim` glyph (`[Arabic text not kept]` → `[Arabic text not kept]`) in `vocabulary.yaml`.
2. **Fix all 6 High defects** (`AR-G01-GEM-005` through `008`, plus `018` and `019`): transliteration diacritics/shadda in `vocabulary.yaml` and `adults.yaml`, standard Arabic letter names, hiding English shape giveaways on visual-recognition options, proper HarfBuzz/Pango shaping for `Amiri Quran` verses, and filtering the Sources register to `ar-g01` only.
3. **Conduct human sign-off:** Have a qualified Grade 1 Arabic teacher review all 28 letters, sound guides, Unit 8 greetings, 3 AI-tool pictures, and 37 SVG drawings prior to piloting with children.

## Supplement: confirmation after the revision

It said the described changes address the earlier issues without an obvious error of fact, Arabic or safety, but that it could not confirm without inspecting the revised files.

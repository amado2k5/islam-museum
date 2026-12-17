# ChatGPT's review of Arabic 3 (ar-g03), 17 December 2026

An AI review, not a review by a person. ChatGPT was asked not to approve the course, and did not.

- Reviewer: ChatGPT (OpenAI), in the founder's own Chrome; the model shown was "6.2 Sol High".
- One chat in the founder's account (its address is private and is not recorded here).
- Review copy: the whole course as one PDF of 323 pages (`school/tools/review-pdf.mjs`; never committed). It said it
  reviewed 323 of 323 pages through the text layer, with visual checks of parts, not of every page.
- The text below is its report as downloaded from that chat as a Markdown file. Arabic script it quoted is shown as
  [Arabic text not kept].

---

# AR-G03 — strict independent AI pre-review

**Course:** Arabic 3: Long sounds, little words and hello  
**School:** Islam Museum School — school.islam.museum  
**Review copy:** ar-g03-review.pdf, edition 2026.12-ai.1, built 17 December 2026  
**Review date:** 17 December 2026  
**Decision: DO NOT APPROVE / HOLD FOR CORRECTION AND HUMAN REVIEW.**

## Executive decision

The course has a promising child-safe fictional framework, uncluttered artwork and a sensible progression from sounds to a brief greeting. However, it is not fit for publication as an Arabic-language course: **the Latin sound notation contradicts the central objective of distinguishing long and short vowels**, several Arabic consonants disappear in the reading aid, one worked classroom example uses the wrong imperative gender, and an assessment prompt suggests a feminine command in the context of a Qur'anic passage containing the masculine command. The assessments frequently let children bypass Arabic entirely. The absence of audio makes accurate pronunciation dependent upon a qualified adult, not a child's independent engagement with the site.

This is an independent AI pre-review, neither a teacher sign-off nor a reciter/scholar sign-off. No child trial was conducted. A marked answer in the review PDF is not by itself a bug: the PDF intentionally exposes answer panels. Verify the hidden learner-state on the actual site.

**Issue counts: 102 findings — 1 critical, 24 high, 75 medium, 2 low.** Repeated manifestations of a systemic issue are grouped under a single ID with affected records rather than inflating the count with duplicates.

### Severity scale

- **Critical:** foundational release-blocker that makes the central learning aim unreliable.
- **High:** substantial language, assessment, access, age, safety, theological-context or learning-design defect; resolve before release.
- **Medium:** meaningful correction affecting clarity, accessibility, engagement, transfer or consistency; requires a fix and recheck.
- **Low:** localized editorial/wording correction with limited effect on the outcome. Age, fear, shame and picture issues are assessed on their actual consequence and not automatically labelled low.

## Scope and coverage

**323 of 323 PDF pages covered in the text review.** The full page-by-page text layer was extracted with Poppler, page breaks retained, and inspected across all 8 units, 32 lessons, 8 investigations, 16 check forms (80 numbered check questions), 8 summaries, 4 refreshers, exhibition/rubric, podcast, global sources, 3-page vocabulary and all 18 registered pictures. Exact repeated UI boilerplate, duplicated feedback, and repeated wording were read using a deduplicated line pass, then cross-checked by record using the assessment-key extraction; this is not a claim that I visually read all 323 page images. I visually inspected all three vocabulary pages (315–317), all 16 Qur'anic source-question displays, representative Arabic lesson tables and forms (including the affected masculine/feminine example), selected instructional diagrams, the exhibition and the 18 distinct embedded raster pictures. Pages with only continuation/footer content were included. Arabic extraction fragments and misplaced combining marks were cross-checked on these rendered pages; I distinguish verified display defects from extraction artefacts. This is a rigorous text-layer audit and targeted image inspection, not a Unicode-equality audit against the underlying YAML, the original font stream, Tanzil archive or 1930 printed edition. I have not tested the live site, actual drag/drop/collapsed answers, screen reader, mobile layout, human pronunciation or timing with a child. The current PDF is the only course artefact supplied; intended Grade 4 content was not supplied and cannot be audited here.

### Page-to-record coverage ledger

PDF page numbers are physical pages, not the contents-list numbering. Record identifiers below come from the grey record line. An abbreviated record such as `ar-g03.u6.l21/l22` in a finding denotes both `ar-g03.u6.l21` and `ar-g03.u6.l22`; a range denotes every numbered record in that range. Continuation pages inherit the preceding grey record.

| PDF pages | Records reviewed |
|---|---|
| 1–3 | Review cover / contents (no grey line) |
| 4–6 | ar-g03 |
| 7–8 | ar-g03 adults' guide |
| 9–42 | ar-g03.u1; lessons l1–l4 (10–14, 15–19, 20–24, 25–30); investigation 31–32; check A 33–36; check B 37–40; summary 41–42 |
| 43–75 | ar-g03.u2; l5–l8 (44–48, 49–53, 54–58, 59–63); investigation 64–65; check A 66–69; check B 70–73; summary 74–75 |
| 76–108 | ar-g03.u3; l9–l12 (77–81, 82–86, 87–91, 92–96); investigation 97–98; check A 99–102; check B 103–106; summary 107–108 |
| 109–142 | ar-g03.u4; l13–l16 (110–114, 115–119, 120–125, 126–130); investigation 131–132; check A 133–136; check B 137–140; summary 141–142 |
| 143–175 | ar-g03.u5; l17–l20 (144–148, 149–153, 154–158, 159–163); investigation 164–165; check A 166–169; check B 170–173; summary 174–175 |
| 176–208 | ar-g03.u6; l21–l24 (177–181, 182–186, 187–191, 192–196); investigation 197–198; check A 199–202; check B 203–206; summary 207–208 |
| 209–242 | ar-g03.u7; l25–l28 (210–215, 216–220, 221–225, 226–230); investigation 231–232; check A 233–236; check B 237–240; summary 241–242 |
| 243–276 | ar-g03.u8; l29–l32 (244–248, 249–253, 254–258, 259–264); investigation 265–266; check A 267–270; check B 271–274; summary 275–276 |
| 277–280 | ar-g03 refreshers |
| 281–282 | ar-g03 exhibition |
| 283–286 | ar-g03 podcast |
| 287–314 | source registers (shared, including unrelated other courses) |
| 315–317 | ar-g03.vocabulary |
| 318–323 | picture register |

### Release priorities

1. Freeze publication; repair sound notation and the canonical vocabulary (not a patch to the PDF only).
2. Correct gender/role-play examples and every derivative; manually confirm all imperative forms with a native/qualified MSA teacher.
3. Replace transliteration-driven assessment with Arabic-first recognition and optional supported speaking; audit the Qur'an items with a qualified reciter/scholar, and avoid conflating everyday language and religious contexts.
4. Show actual Arabic shapes and joining; use RTL word strips, strong picture-to-meaning links, clear child-level language, no required public speaking, no personal information, no moralizing rubric.
5. Put all corrected strings through source, PDF and live-site visual testing; obtain teacher + scholar/reciter review and a small, consent-based child usability pilot before any release.

## Detailed defect register

Each finding includes the record, evidence in the attached review copy, affected wording, and a proposed repair. Proposals are illustrative, not a substitute for teacher review.

### AR-G03-001 — CRITICAL

- **Record ID(s):** ar-g03.vocabulary; ar-g03.u1.l2–l4; ar-g03.u2.l5–l8; ar-g03.u5.l17/l20; ar-g03.u6.l21–l24; ar-g03.u7.l25–l28; ar-g03.u8.l29–l32; ar-g03 refreshers; ar-g03 exhibition; ar-g03 podcast; all corresponding checks, summaries, investigations and SVGs
- **PDF pages:** 16–74, 145–175, 178–208, 211–242, 245–282, 283–286, 315–317
- **Words at fault:** “two a letters show it: baa” versus bab, kitab, talib, tut, dik, fil, la, uktubi, etc.
- **Evidence / consequence:** Core course objective is distinguishing vowel duration. The model spells [Arabic text not kept] /bā/ baa but [Arabic text not kept] /bāb/ bab, [Arabic text not kept] /kitāb/ kitab, [Arabic text not kept] /ṭālib/ talib, [Arabic text not kept] /tūt/ tut, [Arabic text not kept] /dīk/ dik, [Arabic text not kept] /fīl/ fil. In the other direction it calls [Arabic text not kept] naam, which misleadingly looks like a long vowel. The conflict is visible on the rendered vocabulary pages, not an extraction artefact. As there is no audio, the written scaffold will actively teach inconsistent pronunciation.
- **Proposed fix:** Choose one child-friendly phonemic convention everywhere (e.g. aa/ii/uu for long vowels, or ā/ī/ū with a key; never mix without explanation). Update the source vocabulary, all inline strings, SVG labels/alt text, feedback, handouts, checks, podcast and exhibition. Examples with double letters: baab, kitaab, ṭaalib, tuut, diik, fiil, laa, uktubii. Build a linter comparing every display token to the canonical reading. Do not release until a qualified Arabic teacher tests it.

### AR-G03-002 — HIGH

- **Record ID(s):** ar-g03; ar-g03 adults' guide; ar-g03.u1–u8 (all lessons, checks, investigations, summaries); ar-g03 exhibition; ar-g03 podcast
- **PDF pages:** 4–8, 9–286
- **Words at fault:** “You can start here. No other course needed”; “The school cannot play a sound”; speaking/listening objectives
- **Evidence / consequence:** The main objective cannot be independently achieved in a text-only course. Latin letters are approximate even when consistent; a helper who merely speaks a dialect may not model Standard Arabic or correct emphatics, ʿayn, hamza, duration. A child without such a helper cannot verify their sounds.
- **Proposed fix:** Make the audio-free strand explicitly visual recognition only; show a prerequisite/helper readiness check, do not present speech as mastered unless a competent MSA teacher confirms it. Have a teacher record/approve native pronunciation and contrast pairs before enabling a speaking/listening completion claim; give a written alternative and no penalty if no helper is available.

### AR-G03-003 — HIGH

- **Record ID(s):** ar-g03.vocabulary; ar-g03.u3.l9–l12; ar-g03.u4.l15; ar-g03.u5.l17/l19/l20; ar-g03.u6.l21–l24; ar-g03.u7.l25–l28; ar-g03.u8.l29–l32; ar-g03 podcast
- **PDF pages:** 78–321
- **Words at fault:** ana, nahnu, alaykum, fadlika, naam, iqra, iqrai, isma, ismai, unzur, unzuri, talib, muallim
- **Evidence / consequence:** Transliteration erases Arabic consonants or contrasts: hamza [Arabic text not kept] in [Arabic text not kept]/[Arabic text not kept] and especially final [Arabic text not kept] /iqraʾ/; [Arabic text not kept] in [Arabic text not kept], [Arabic text not kept], [Arabic text not kept] and [Arabic text not kept]; [Arabic text not kept] in [Arabic text not kept]; [Arabic text not kept] in [Arabic text not kept]; [Arabic text not kept] in [Arabic text not kept]; [Arabic text not kept] in [Arabic text not kept]. English h/t/d/z cannot teach these distinct sounds. “iqrai” can be read as a diphthong; “isma” omits its final consonant.
- **Proposed fix:** Add a one-card reading key with ʾ = little catch, ʿ = separate Arabic sound modelled by teacher (do not imply a second a), ḥ/ṭ/ḍ/ẓ as separate letters. Offer teacher notes and a child-friendly double-vowel version. Use naʿam, naḥnu, ʿalaykum, faḍlika/faḍliki, iqraʾ/iqraʾii, ismaʿ/ismaʿii, unẓur/unẓurii, ṭaalib, muʿallim. Never ask a child to approximate these based solely on English.

### AR-G03-004 — HIGH

- **Record ID(s):** ar-g03.u1.l1; ar-g03.vocabulary
- **PDF pages:** 11–14, 315
- **Words at fault:** “A letter shows one sound, like b”; “A small sign adds a short vowel sound”; “Only kasra sits below the letter”
- **Evidence / consequence:** Works for the three signs under review but is false as a general statement: letters can bear sukūn/shadda, and [Arabic text not kept]/[Arabic text not kept]/[Arabic text not kept] have multiple functions; other signs can be below. The table also calls bi and bu “ba with [sign]”, not the letter bāʾ with a vowel.
- **Proposed fix:** Say 'In today's three examples the letter [Arabic text not kept] stands for b. These three marks tell which short vowel follows. Of these three, only kasra is below.' Use [Arabic text not kept] ba, [Arabic text not kept] bi, [Arabic text not kept] bu, then show a tiny mark on each exact form in a larger graphic. Reserve general rules for later.

### AR-G03-005 — MEDIUM

- **Record ID(s):** ar-g03.u1.l1; ar-g03.u1.l2; ar-g03.vocabulary
- **PDF pages:** 11, 16, 315, 317
- **Words at fault:** “ba with the small sign above/below/round sign”; “ba then alif”
- **Evidence / consequence:** The Arabic examples are visually correct, but the base letter is bāʾ [Arabic text not kept], not the syllable ba when combined with kasra/damma. A learner may try adding i/u to ba.
- **Proposed fix:** Label the letter bāʾ ([Arabic text not kept]), not ba, and say b + a/i/u. For the long a example, say [Arabic text not kept] followed by [Arabic text not kept] gives [Arabic text not kept] (bā).

### AR-G03-006 — HIGH

- **Record ID(s):** ar-g03.u1.l2; ar-g03.u1.l3; ar-g03.u2.l5–l8; ar-g03.u1/u2 summaries; ar-g03 adults' guide; ar-g03 podcast
- **PDF pages:** 15–24, 43–75, 8, 284
- **Words at fault:** “a quick ba. Then comes a slow baa”; “say ba and baa slowly”; “quick sound” versus “slow”
- **Evidence / consequence:** Vowel quantity is a contrast, not an instruction to slow the whole utterance, speak louder or elongate every segment. English learners can produce separate a sounds (ba-a) rather than one continuous vowel.
- **Proposed fix:** Model a steady short beat versus about two beats for the vowel while keeping the consonant constant. Add paired minimal examples e.g. [Arabic text not kept]/[Arabic text not kept], [Arabic text not kept]/[Arabic text not kept], [Arabic text not kept]/[Arabic text not kept]. Label short/long, not fast/slow; teacher model only for speech.

### AR-G03-007 — MEDIUM

- **Record ID(s):** ar-g03.u1.l3
- **PDF pages:** 20–24
- **Words at fault:** Lesson question “Which word is longer?”; graphic “short: quick a”; sorting “Long a / Only short sounds”
- **Evidence / consequence:** The task is about long /aː/, not overall word length. The short category includes [Arabic text not kept] and [Arabic text not kept] with short u, so the graphic's 'quick a' is too narrow.
- **Proposed fix:** Change question to 'Which word contains a long a?' Label other category 'No long vowel in these examples' or 'only short vowels'; include matching short/long a examples.

### AR-G03-008 — HIGH

- **Record ID(s):** ar-g03.u2.l5; ar-g03.u2.l6; ar-g03.u2.l7; ar-g03.u2 summary; ar-g03 adults' guide; ar-g03 podcast
- **PDF pages:** 8, 45–58, 74, 284
- **Words at fault:** “If it has no sign, it stretches the u”; “With a sign, they say w or y”
- **Evidence / consequence:** An unvowelled [Arabic text not kept]/[Arabic text not kept] in ordinary unvowelled text need not be a long vowel. The relevant immediate preceding short vowel matters; waw/ya after fatḥa may make aw/ay, often marked with sukūn. 'With a sign' also includes sukūn and is not simply a short vowel on a consonant. The given huwa/hiya contrasts are correct.
- **Proposed fix:** Qualify to 'In these fully marked practice words, an unmarked [Arabic text not kept] after [Arabic text not kept] shows ū; an unmarked [Arabic text not kept] after [Arabic text not kept] shows ī. A waw/ya with a vowel of its own may be w/y. Other patterns exist; later grades.' Briefly demonstrate the given [Arabic text not kept]/[Arabic text not kept] visually; do not imply no sign alone is sufficient.

### AR-G03-009 — MEDIUM

- **Record ID(s):** ar-g03.u2.l5; ar-g03.u2.l6; ar-g03.vocabulary
- **PDF pages:** 45, 50, 317
- **Words at fault:** “buu ba then waw”; “bii ba then ya”
- **Evidence / consequence:** These descriptions imply adding waw/ya to the short-a syllable. [Arabic text not kept], [Arabic text not kept] and [Arabic text not kept] visibly have different preceding marks; ba is not the base syllable of buu or bii.
- **Proposed fix:** Replace by '[Arabic text not kept] (bu) + [Arabic text not kept] = [Arabic text not kept] (buu)' and '[Arabic text not kept] (bi) + [Arabic text not kept] = [Arabic text not kept] (bii)' in diagrams, tables and descriptions.

### AR-G03-010 — HIGH

- **Record ID(s):** ar-g03.u1.l2–l4; ar-g03.u2.l5–l8; ar-g03.u7.l25–l28; ar-g03.vocabulary
- **PDF pages:** 16–74, 211–242, 315–317
- **Words at fault:** [Arabic text not kept]
- **Evidence / consequence:** The displayed final sukūn is a pausal teaching convention, not inherently a spelling error; it is not explained. A learner who is promised vowel-sign mastery may think sukūn is always part of those nouns, or later read a connected nominative predicate with the final sukūn. The rendered register confirms sukūn, not a missing letter. Feminine [Arabic text not kept] at pause differs from [Arabic text not kept] in connected speech.
- **Proposed fix:** State 'We read these word cards at a stop, so we do not say case endings. In connected fully marked Arabic you may see different endings.' Keep pausal forms consistently or use nominative dictionary forms with explicit pause note (e.g. [Arabic text not kept], [Arabic text not kept] / [Arabic text not kept]). Show [Arabic text not kept] vs [Arabic text not kept] and a teacher-led pause model (ṭāliba(h), muʿallima(h)); do not teach case declension in Grade 3.

### AR-G03-011 — MEDIUM

- **Record ID(s):** ar-g03.u3.l9; ar-g03.u8.l30; ar-g03.vocabulary; ar-g03 podcast
- **PDF pages:** 78, 250, 315, 284
- **Words at fault:** [Arabic text not kept] ana; “an alif after a fatha makes the a long”
- **Evidence / consequence:** [Arabic text not kept] has a final alif. MSA teaching commonly uses ana/anā with pausal/connected variation; an unqualified statement about all alifs makes this look like a contradiction to the learner.
- **Proposed fix:** Give the teacher note 'ana is a special common word; often ana in connected speech and anā at a stop. Follow your teacher's MSA model.' Do not force a false universal rule or introduce Qur'anic pause rules in this grade.

### AR-G03-012 — MEDIUM

- **Record ID(s):** ar-g03.u4.l13; ar-g03.u4.l14; ar-g03.u8.l30/l32; ar-g03.vocabulary
- **PDF pages:** 111, 116, 250, 260, 316
- **Words at fault:** [Arabic text not kept] sami; [Arabic text not kept] lina
- **Evidence / consequence:** Both common Arabic names are correctly scripted and refer to fictional children here. The Latin forms obscure two long vowels in each: Sāmī and Līnā; the tables use lowercase names.
- **Proposed fix:** Keep the ordinary display names Sami and Lina in English prose, but mark the Arabic reading Sāmī/Līnā or Saamii/Liinaa in pronunciation and capitalize proper names. Distinguish 'invented character' from 'invented name.'

### AR-G03-013 — HIGH

- **Record ID(s):** ar-g03.u5.l17; ar-g03.u5 summary/check A/check B; ar-g03.u8.l29–l32; ar-g03 refreshers; ar-g03 exhibition; ar-g03 podcast; ar-g03.vocabulary
- **PDF pages:** 143–175, 243–286, 316
- **Words at fault:** [Arabic text not kept] / [Arabic text not kept]; as-salamu alaykum / wa-alaykumu s-salam
- **Evidence / consequence:** Arabic printed greeting/reply are standard; the Latin hides ā and ʿ. Reply Arabic has final damma, while Latin correctly intends a pause on salām but never states why. The connected /u/ in [Arabic text not kept] before the sun-letter article is useful to explain, not an error. Greeting is grammatically plural yet conventionally used even to one person; children who learned gender-specific singular forms may expect ka/ki here.
- **Proposed fix:** Teacher-approved paired complete expressions as-salāmu ʿalaykum / wa-ʿalaykumu s-salām (pause at end; full case ending salāmu in connected reading). Explain 'a set greeting, used to one person or a group; these are the conventional forms we're learning.' Provide one visual of two speakers/doors with actual Arabic, stacked and RTL.

### AR-G03-014 — HIGH

- **Record ID(s):** ar-g03.u5.l20; ar-g03.u5 checks/summary/investigation; ar-g03 podcast; ar-g03.vocabulary
- **PDF pages:** 159–175, 285, 316
- **Words at fault:** [Arabic text not kept] naam; [Arabic text not kept] la
- **Evidence / consequence:** Both Arabic spellings render correctly. Yes contains short vowels divided by the consonant [Arabic text not kept] (naʿam), not /naːm/; no contains the long ā (lā). Latin notation reverses the course's own aa rule. This is a particularly conspicuous risk for pronunciation and meaning.
- **Proposed fix:** Use naʿam and lā (or naʿam, laa), with adult model and separated syllables na–ʿam. Include a visual comparison of the vowel marks/alif; update all occurrences, answers and feedback.

### AR-G03-015 — MEDIUM

- **Record ID(s):** ar-g03.u5.l19; ar-g03.u5 investigation/checks/summary; ar-g03.vocabulary
- **PDF pages:** 155–175, 316
- **Words at fault:** [Arabic text not kept] / [Arabic text not kept], min fadlika/fadliki; “look at the end of each word”; “a please”
- **Evidence / consequence:** The Arabic gender forms and the selected keys are correct. It is a two-word phrase, not one word, and the k-vowel ending on [Arabic text not kept] is the sole difference; Latin d misses emphatic [Arabic text not kept]. English 'a please' is awkward.
- **Proposed fix:** Use 'the phrase please' and highlight the final [Arabic text not kept] / [Arabic text not kept]. In transliteration use faḍlika/faḍliki. Teach the form changes with one addressee, not the speaker.

### AR-G03-016 — MEDIUM

- **Record ID(s):** ar-g03.u5.l18; ar-g03.vocabulary
- **PDF pages:** 150, 316
- **Words at fault:** [Arabic text not kept] shukran; “thanks are words that show you are glad”
- **Evidence / consequence:** Spelling and conventional spoken shukran are correct. Tanwīn fatḥ and the supporting alif look unlike the Grade 3 fatha+alif pattern; no explanation. Thanks express gratitude, which is possible without feeling glad or accepting a gift.
- **Proposed fix:** Keep shukran; give a tiny recognition note 'This is a special ending called tanween; here we say shukran, not shukraa. We will learn it later.' Define thanks as showing appreciation for help/kindness.

### AR-G03-017 — HIGH

- **Record ID(s):** ar-g03.u6.l21; ar-g03.u6.l24; ar-g03.u6 investigation/checks/summary; ar-g03 refreshers; ar-g03.vocabulary; ar-g03 podcast
- **PDF pages:** 178–181, 193–208, 279–280, 285, 316
- **Words at fault:** [Arabic text not kept] iqra / [Arabic text not kept] iqrai; 'girl form ends with a long i'
- **Evidence / consequence:** Arabic forms are correct on the page image (hamza on alif vs hamza on a chair). Latin removes the final hamza in both forms and hides the long ī; iqrai is likely to be misread 'iq-ray'. Particularly serious for the famous Qur'anic form.
- **Proposed fix:** Use iqraʾ / iqraʾī (or iqraʾii). Mark [Arabic text not kept] and final [Arabic text not kept] in the card. Teacher models two distinct sounds, explains the letter seat changes; initial alif here has hamzat al-waṣl, vowel pronounced when beginning at the word. Do not change Qur'an spelling.

### AR-G03-018 — HIGH

- **Record ID(s):** ar-g03.u6.l22; ar-g03.u6.l24; ar-g03.u6 investigation/checks/summary; ar-g03.vocabulary; ar-g03 podcast
- **PDF pages:** 183–208, 285, 317
- **Words at fault:** [Arabic text not kept] uktub / [Arabic text not kept] uktubi
- **Evidence / consequence:** Arabic forms are correct; the Latin does not distinguish short/long i although the lesson explicitly says the feminine ending is long. One of the course's central cross-unit opportunities is squandered.
- **Proposed fix:** Use uktub / uktubī (uktubii), point at final [Arabic text not kept] versus [Arabic text not kept]. In teacher notes distinguish initial hamzat al-waṣl; model independently before any audio-free quiz.

### AR-G03-019 — HIGH

- **Record ID(s):** ar-g03.u6.l23; ar-g03.u6.l24; ar-g03.u6 investigation/checks/summary; ar-g03.vocabulary; ar-g03 podcast
- **PDF pages:** 188–208, 285, 317
- **Words at fault:** [Arabic text not kept] isma / [Arabic text not kept] ismai
- **Evidence / consequence:** Both Arabic forms are correct, but [Arabic text not kept] is omitted from both Latin forms, and ī is not marked. Child may literally pronounce 'isma' with no final consonant. ismai is potentially misread as a diphthong.
- **Proposed fix:** Use ismaʿ / ismaʿī (ismaʿii), explicitly point to [Arabic text not kept] in both. Teacher demonstrates; avoid pretending a Latin substitute is equivalent.

### AR-G03-020 — HIGH

- **Record ID(s):** ar-g03.u6.l23; ar-g03.u6.l24; ar-g03.u6 investigation/checks/summary; ar-g03.vocabulary; ar-g03 podcast
- **PDF pages:** 188–208, 285, 317
- **Words at fault:** [Arabic text not kept] unzur / [Arabic text not kept] unzuri
- **Evidence / consequence:** Arabic forms are correct, but z is not [Arabic text not kept] and the feminine ī is hidden. The course must not model z as equivalent pronunciation when no sound is available.
- **Proposed fix:** Use unẓur / unẓurī (unẓurii), mark the distinct emphatic/interdental sound for the adult, and highlight final [Arabic text not kept].

### AR-G03-021 — HIGH

- **Record ID(s):** ar-g03.u6.l24
- **PDF pages:** 192–193
- **Words at fault:** “Sami says read in Arabic” to Lina; “Sami says [Arabic text not kept] (uktub). Lina hears ... She moves a pretend pencil.”
- **Evidence / consequence:** Explicit masculine singular imperative addressed to the girl Lina directly after p193 teaches the two gender-specific forms. Rendered p193 confirms [Arabic text not kept], not extraction corruption. The opening also fails to model which form Sami should use when giving Lina a reading command.
- **Proposed fix:** Change to Sami says [Arabic text not kept] (uktubī) to Lina. On p192 explicitly give [Arabic text not kept] (iqraʾī) or switch listener to Sami/Omar if masculine is intended. Re-audit every speaker/listener/action combination in role-play and checks.

### AR-G03-022 — HIGH

- **Record ID(s):** ar-g03.u6.l21/l22/l23/l24; ar-g03.u6 summary; ar-g03 adults' guide; ar-g03.vocabulary
- **PDF pages:** 178–208, 8, 316–317
- **Words at fault:** “Learn the form your teacher uses with you”; “girl form adds the long i ending”
- **Evidence / consequence:** For these four singular commands the morphology is not mechanically adding a Latin i to the masculine written form: sukūn becomes kasra + yāʾ; the hamza seat changes for [Arabic text not kept]/[Arabic text not kept]. The wording can also imply a child must choose based on their own gender even while they are the speaker giving commands.
- **Proposed fix:** Say 'Choose according to the made-up person being spoken to. In these four verbs the feminine singular form ends in ī. We learn both so we can speak to other people.' Show actual paired forms; use fictional roles and teacher guidance. Plural/dual later.

### AR-G03-023 — HIGH

- **Record ID(s):** ar-g03.u6 check B
- **PDF pages:** 204
- **Words at fault:** Q3, Qur’an 96:3: “The verse says Read. A girl is asked to do that. Which word is for her?” [Correct answer] [Arabic text not kept]
- **Evidence / consequence:** The verse actually has masculine singular [Arabic text not kept], not the feminine imperative. Wording without an explicit switch of context risks a child thinking a girl is being addressed in the verse or that the verse has/should have the feminine form. The selected feminine form is right only in a separate hypothetical classroom.
- **Proposed fix:** Separate: 'The verse has [Arabic text not kept], the male singular command. Now leave the verse unchanged. In our separate imaginary classroom, a teacher speaks to Lina. Which form would the teacher use?' Key [Arabic text not kept]. Reciter/scholar review required.

### AR-G03-024 — MEDIUM

- **Record ID(s):** ar-g03.u6 check A
- **PDF pages:** 200–201
- **Words at fault:** Q3 Qur’an 96:1 “This verse begins with the word Read ... to a boy?”
- **Evidence / consequence:** Form [Arabic text not kept] is masculine singular, and Arabic lesson spelling [Arabic text not kept] is standard. The verse is not a teacher addressing a boy; in traditional Islamic reading it addresses the Prophet. The text presents a basmala before the verse, so an early reader may not see 'Read' first.
- **Proposed fix:** Say 'After the opening basmala, find the first word of verse 1 (not the opening line). It is a masculine singular command. In ordinary classroom Arabic, which form matches it?' Use adult reciter and avoid character depiction.

### AR-G03-025 — MEDIUM

- **Record ID(s):** ar-g03.u6.l21
- **PDF pages:** 177–180
- **Words at fault:** “A teacher says [Arabic text not kept]. Which thing should Sami pick up?”; book/pencil/cup
- **Evidence / consequence:** Reading is an action, not a command to pick something up, and one can read a page on a desk or screen. The picture shows a book already open on a table. The key book is only pragmatically likely.
- **Proposed fix:** Ask 'Which action should Sami do?' options read, write, drink; or 'Which of these objects is for reading in our story?' Do not imply picking up a book is required.

### AR-G03-026 — MEDIUM

- **Record ID(s):** ar-g03.u6.l22
- **PDF pages:** 182–185
- **Words at fault:** “What will Lina do with the pencil?”; “Writing needs something that makes marks.”
- **Evidence / consequence:** A pencil can also be used to draw, as the feedback itself admits; the story never gives the Arabic command in Step 1. This is English-world guessing, not Arabic comprehension.
- **Proposed fix:** State that teacher actually says [Arabic text not kept] to Lina (with approved reading), then ask what it means. Use 'In this story Lina writes,' not a universal claim.

### AR-G03-027 — MEDIUM

- **Record ID(s):** ar-g03.u6.l23/l24; ar-g03.u6 investigation/check A/check B
- **PDF pages:** 187–206
- **Words at fault:** “to listen is to use your ears”; “to look is to use your eyes”; “Point to your eyes ... hand by her ear”
- **Evidence / consequence:** These are accessible gestures for many, but too reductive as definitions; children who are Deaf/hard of hearing or visually impaired may not be able to complete the tasks as instructed, and 'act the correct thing' could gate achievement unnecessarily.
- **Proposed fix:** Define listen as paying attention to a sound or spoken message; look as directing attention/eyes in this lesson. Permit pointing to labelled cards, tactile/large-print material, signing, teacher support or alternate matching. No speech or bodily gesture required for completion.

### AR-G03-028 — MEDIUM

- **Record ID(s):** ar-g03.u6 summary; ar-g03.u6 investigation
- **PDF pages:** 197–208
- **Words at fault:** Four action cards show only masculine written forms; summary says learn the one shown; handout 'Write read, write, listen and look in Latin letters'
- **Evidence / consequence:** The unit claims learners can choose both genders; consolidation does not model the feminine forms and handout prioritizes romanization/English over Arabic script.
- **Proposed fix:** Make every card carry masculine/feminine Arabic forms with a named made-up addressee; allow match/select/copy actual Arabic with optional transliteration. Distinguish receptive vs productive goals.

### AR-G03-029 — MEDIUM

- **Record ID(s):** ar-g03.u3; ar-g03.u3.l10–l12; ar-g03.u3 summary; ar-g03 adults' guide; ar-g03 podcast
- **PDF pages:** 8, 76–108, 284–285
- **Words at fault:** “Arabic has one word for you to a boy, and one for a girl”; “Arabic has two words for you”; “One word does not fit both.”
- **Evidence / consequence:** Correct for addressing one person in MSA but false as a complete inventory (dual and plural forms exist); singular male/female forms don't apply to all discourse. Some colloquial varieties differ.
- **Proposed fix:** Qualify every statement: 'For one person in Standard Arabic, [Arabic text not kept] to a male and [Arabic text not kept] to a female. We learn these two now; Arabic also has forms for more than one.' No need to teach the remaining paradigm this grade.

### AR-G03-030 — MEDIUM

- **Record ID(s):** ar-g03.u3.l10
- **PDF pages:** 85–86
- **Words at fault:** “A teacher puppet asks a boy puppet about you. Which word?”
- **Evidence / consequence:** 'About you' can refer to the learner, whereas the teacher is speaking to the boy puppet; context is ambiguous. Key anta is intended but the role needs to be explicit.
- **Proposed fix:** Replace with 'A teacher puppet speaks directly to Omar, a boy puppet, and wants to say “you”. Which Arabic word?'

### AR-G03-031 — MEDIUM

- **Record ID(s):** ar-g03.u3.l11
- **PDF pages:** 87–88
- **Words at fault:** “You still need a word for you”; “Arabic has two forms for you.”
- **Evidence / consequence:** Arabic often omits the independent subject pronoun because a verb identifies the addressee; standalone forms are not always required. In this game the prompt is to say the independent word.
- **Proposed fix:** Say 'In this game the puppet wants to say the separate word “you”. In Standard Arabic we use anti for one girl/woman.'

### AR-G03-032 — MEDIUM

- **Record ID(s):** ar-g03.u3.l9
- **PDF pages:** 79
- **Words at fault:** “Lina points to herself and says hello. Which word fits?”
- **Evidence / consequence:** Greeting does not require [Arabic text not kept]; she could say a greeting instead. The intended pronoun is right among the provided choices, but the story and language function conflict.
- **Proposed fix:** Change to 'Lina points to herself and wants to say “I”. Which word fits?'

### AR-G03-033 — MEDIUM

- **Record ID(s):** ar-g03.u3.l12; ar-g03.u4.l13/l16
- **PDF pages:** 93–96, 110–114, 127–130
- **Words at fault:** “Ask who the word is about. If it is yourself, say ana. If not, is the listener a boy or a girl?”; “A boy you talk about is huwa.”
- **Evidence / consequence:** Decision tree assumes any non-self person is the listener; that conflates talking to with talking about, the very contrast Unit 4 teaches. 'A boy ... is huwa' also risks teaching the pronoun as a noun.
- **Proposed fix:** Use separate questions: 'Am I the one speaking about myself? Am I speaking directly to someone? Am I talking about someone else?' In Unit 3 restrict to I/you contexts, explicitly foreshadow he/she. Say 'When talking about a boy, use huwa.'

### AR-G03-034 — MEDIUM

- **Record ID(s):** ar-g03.u4.l13
- **PDF pages:** 110–112
- **Words at fault:** “Sami, who is not there”; “third one is far across the room”; “You do not talk to him.”
- **Evidence / consequence:** Third-person pronouns don't require distance or absence. A child can talk about someone who is present; feedback p113 correctly says being close doesn't decide the word, contradicting the emphasis.
- **Proposed fix:** Use the same puppet both present and absent. 'Talk about him (whether near or far); talk to him with anta.'

### AR-G03-035 — MEDIUM

- **Record ID(s):** ar-g03.u4.l14
- **PDF pages:** 115–119
- **Words at fault:** “The word sounds like hiya”; “Arabic hiya sounds like an English hello”
- **Evidence / consequence:** The English interjection 'hiya' is commonly /ˈhaɪə/, whereas [Arabic text not kept] is /hiya/ (two short vowels); the resemblance is mainly visual/English romanization, not exact. Story teaches misleading English sound when audio unavailable.
- **Proposed fix:** Say 'The Latin spelling hiya may remind English readers of hi/hiya, but the Arabic word is hi-ya with short i and a, as modelled by your helper, and means she.' Use 'hi-ya (short i)' versus English hiya, not an imitation of English greeting.

### AR-G03-036 — MEDIUM

- **Record ID(s):** ar-g03.u4.l15; ar-g03.u4.l16; ar-g03.u4 investigation
- **PDF pages:** 121–132
- **Words at fault:** “A group with you in it is nahnu”; “A group with me in it is we.”
- **Evidence / consequence:** In the learner-facing shift 'you', the group might contain the addressee but not the speaker, in which case we is not appropriate. The broader lesson correctly defines we by the speaker. The visual ring is fine but words 'the speaker' are abstract.
- **Proposed fix:** Use consistently 'A group that includes the person speaking = nahnu; if the speaker is not included, it is not we.' Have two fictional name cards and one toy as the speaker; use 'Sami and I' / 'Sami and me' only where English grammar fits.

### AR-G03-037 — MEDIUM

- **Record ID(s):** ar-g03.u4.l16
- **PDF pages:** 129
- **Words at fault:** Wrong-option feedback “You are not in this group.” for nahnu in a question about Nora
- **Evidence / consequence:** Nora alone isn't a group at all; 'you' could confuse participant role rather than define subject.
- **Proposed fix:** Say 'Nahnu means we, a group including the speaker. Here we are talking about one girl, so use hiya.'

### AR-G03-038 — HIGH

- **Record ID(s):** ar-g03.u4.l13/l14/l16; ar-g03.u4 check A; ar-g03.u7 check A/check B
- **PDF pages:** 110–130, 134, 234, 238
- **Words at fault:** “Use it to talk about a boy or man”; “Huwa is for a he”; Qur'an 112:1, 18:38, 67:14 use [Arabic text not kept] for Allah
- **Evidence / consequence:** The classroom gloss 'he' is correct but hu(wa) is also grammatically masculine for nonhuman nouns and Arabic uses [Arabic text not kept] of Allah without implying male biological sex or a human. The juxtaposition of boy/man-only teaching and Qur'anic examples can produce a serious misconception in an Islamic school.
- **Proposed fix:** Qualify 'In our people examples huwa refers to a boy/man; it also has other grammatical uses. In the Qur'an the pronoun refers to Allah; this does not mean Allah is a man or a boy.' Use teacher/scholar-reviewed explanatory note. If not age-appropriate, replace source task with a secular classroom sentence and leave verse as optional supervised enrichment.

### AR-G03-039 — MEDIUM

- **Record ID(s):** ar-g03.u7.l25/l26/l27/l28; ar-g03.u7 summary; ar-g03.u8.l30; ar-g03.vocabulary; ar-g03 podcast
- **PDF pages:** 211–242, 250, 284, 317
- **Words at fault:** “Arabic needs no word for am”; “Arabic puts two words side by side”; “No word for am or is is needed.”
- **Evidence / consequence:** True for simple present-tense nominal sentences in these models, not all sentences/tenses. Arabic uses kāna and other constructions in different contexts; nominative predicate/case is omitted at a stop. Any two words do not form a sentence (the course correctly rejects that on p229).
- **Proposed fix:** Add 'In our simple present-tense sentences, Arabic does not need a separate word for am/is/are.' Keep example templates limited and clear; teacher note on case endings/pausal reading.

### AR-G03-040 — MEDIUM

- **Record ID(s):** ar-g03.u7.l25/l26/l27/l28; ar-g03.vocabulary
- **PDF pages:** 211, 217, 222, 227, 316–317
- **Words at fault:** [Arabic text not kept] talib / [Arabic text not kept] taliba; [Arabic text not kept] muallim / [Arabic text not kept] muallima
- **Evidence / consequence:** Arabic forms/agreements are correct in the intended pausal readings. In English [Arabic text not kept]/[Arabic text not kept] are student/pupil (not only child); [Arabic text not kept] and [Arabic text not kept] are male/female teacher. Transliteration misses ṭ and ā and ʿ; feminine ending needs recognition, not a blanket rule for all feminine nouns.
- **Proposed fix:** Use ṭālib / ṭāliba(h); muʿallim / muʿallima(h), preserving doubled l for shadda. Explain specifically these pairs show [Arabic text not kept]; Grade 4 can teach grammatical gender in more detail. Use natural English 'I am a student/pupil' with a separate note that the Arabic form indicates male/female.

### AR-G03-041 — MEDIUM

- **Record ID(s):** ar-g03.u7.l27
- **PDF pages:** 222, 225
- **Words at fault:** “A woman is a grown-up girl.”
- **Evidence / consequence:** Simplistic definition is not necessary to teach grammatical gender and may infantilize adult women. Likewise 'man teacher'/'woman teacher' is unnatural English.
- **Proposed fix:** Use 'woman: an adult female person' or simply 'Ms Huda is a woman and a teacher; the Arabic feminine teacher word is ...'. Use 'male teacher / female teacher' or 'a teacher (female form)' in gloss.

### AR-G03-042 — MEDIUM

- **Record ID(s):** ar-g03.u7.l25
- **PDF pages:** 212
- **Words at fault:** “Who might say each sentence?” sorting includes [Arabic text not kept] alone, with “Lina, a girl”
- **Evidence / consequence:** The lone noun is not a sentence, and anyone can say a word about a female pupil; the speaker identity cannot be inferred from an isolated noun. Correct category only works if the item is a label for the pupil.
- **Proposed fix:** Split items: 'Which word describes each pupil?' for nouns; 'Which sentence would each pupil say about themself?' for full [Arabic text not kept] ... statements. Or make all items complete sentences.

### AR-G03-043 — MEDIUM

- **Record ID(s):** ar-g03.u7.l26
- **PDF pages:** 218
- **Words at fault:** Step 3 ordering: 1 The sentence is done, 2 muallim, 3 huwa
- **Evidence / consequence:** Third item is a meta-comment rather than part of the target sentence; the task can be solved without reading Arabic. “The sentence is done” can be said before or after as an English procedural step, while the goal is actual word order.
- **Proposed fix:** Use two actual Arabic cards [Arabic text not kept] and [Arabic text not kept]; arrange in Arabic reading order, then provide meaning separately. Label start on the right.

### AR-G03-044 — HIGH

- **Record ID(s):** ar-g03.u7.l26/l28; ar-g03.u7 investigation/summary/check A; ar-g03.u8.l30/l32; ar-g03.u8 investigation/checks/exhibition
- **PDF pages:** 218–242, 250–282
- **Words at fault:** “Draw two boxes”; “Read them from your first box”; separately printed Arabic+Latin cards; “write two lines”
- **Evidence / consequence:** Card tasks and visual arrows are left-to-right English while Arabic is right-to-left. Rendered p228–229 and p250 show separately embedded Arabic tokens with Latin glosses in LTR sequence; the child is never consistently shown a full Arabic-script model in a single RTL line for the final card. They may copy the words in reverse spatial order.
- **Proposed fix:** Always render each complete Arabic sentence as one RTL span ([Arabic text not kept]; [Arabic text not kept]; [Arabic text not kept]; [Arabic text not kept]) with phonetic line below. In manipulatives label 'start here' on the right, use right-to-left arrangement for the Arabic strip and distinguish from English reading-order instructions. Test actual site and print layout.

### AR-G03-045 — MEDIUM

- **Record ID(s):** ar-g03.u7.l28; ar-g03.u7 investigation
- **PDF pages:** 227–232
- **Words at fault:** “Then swap one card and read the new sentence.”
- **Evidence / consequence:** Swapping just one card can create a gender mismatch ([Arabic text not kept] or [Arabic text not kept]) despite the rule 'words must fit'; an unsupported learner may copy an incorrect sentence.
- **Proposed fix:** Give two matching pairs, then ask child to swap both or identify and repair a mismatch with teacher-led feedback. Use explicit correct and deliberately wrong models marked as such.

### AR-G03-046 — MEDIUM

- **Record ID(s):** ar-g03.u7 check A
- **PDF pages:** 233–236
- **Words at fault:** Q1 I, Q2 she, Q3 he, Q4 order huwa/talib, Q5 female pupil
- **Evidence / consequence:** Three of five questions retest pronouns previously covered; teacher noun agreement is not directly assessed. Q4 uses Latin-only words and metastep 'say what it means', not constructing actual RTL Arabic.
- **Proposed fix:** Add a genuine matching/production item for huwa muʿallim vs hiya muʿallima; make one noun-agreement contrast without Latin clue; label correct Arabic strip.

### AR-G03-047 — MEDIUM

- **Record ID(s):** ar-g03.u7 check B
- **PDF pages:** 237–240
- **Words at fault:** Q5 “About a man or a woman?” labels he/she and male/female teacher words
- **Evidence / consequence:** Correct intended categories but he/she alone may refer to children, not exclusively adults, or nonhuman grammatical gender. The question does not establish a fictional adult context.
- **Proposed fix:** Say 'In our teacher story, which card fits Mr Karim/Ms Huda?' or label 'male person/female person in these examples.'

### AR-G03-048 — MEDIUM

- **Record ID(s):** ar-g03.u8.l29; ar-g03.u8.l32; ar-g03 exhibition
- **PDF pages:** 244–264, 281–282
- **Words at fault:** “Can you say your two lines?”; “what should go on the card?”; “Your own full name” distractor; “the place where you live” distractor
- **Evidence / consequence:** The course repeatedly makes the names fictitious and rejects private data—good. Direct possessive 'your' and naming phrases may still trigger a literal young learner to disclose personal details to a helper, especially if they do not read feedback. Distractors present the private details as possible prompts even though marked wrong.
- **Proposed fix:** Change learner-facing titles to 'Say two lines for a pretend child.' Keep a simple prominent rule before the activity: use a pretend name/place, keep card offline, never put full name/school/address. Instead of inviting private-data distractors, use unrelated fictional word cards.

### AR-G03-049 — MEDIUM

- **Record ID(s):** ar-g03.u8.l30
- **PDF pages:** 251–253
- **Words at fault:** Wrong-option feedback: “That greets Sami” for as-salamu alaykum Sami; “That thanks Lina” for shukran Lina
- **Evidence / consequence:** These strings are awkward mixtures rather than fully modelled direct address, and learners might copy them. The conventional greeting can be addressed to Sami, but vocative yā with punctuation would be clearer; the task is not teaching vocative grammar.
- **Proposed fix:** Use feedback 'This begins with a greeting, not I; line two must begin with [Arabic text not kept].' For the thank-you distractor say 'That is thanks, not an introduction.' Do not teach accidental Arabic syntax.

### AR-G03-050 — MEDIUM

- **Record ID(s):** ar-g03.u8.l31/l32; ar-g03.u8 check A/check B; ar-g03 exhibition
- **PDF pages:** 254–282
- **Words at fault:** “You may stop after line two”; optional shukran; check A Q4 orders 3 cards; rubric Strong includes thank you
- **Evidence / consequence:** Learner choice conflicts with assessed completion in the strong-model example and three-part ordering. A quiet child who does exactly two lines may think they did less well.
- **Proposed fix:** Explicitly label thanking as an optional extra, not a required third line or marker of strong work. Ask only to order the two required Arabic lines, with optional labelled extra. Strong rubric should value accuracy/meaning rather than extra social performance.

### AR-G03-051 — HIGH

- **Record ID(s):** ar-g03 exhibition
- **PDF pages:** 282
- **Words at fault:** Rubric row “Honesty” / “I say the sounds are right with nobody listening.”
- **Evidence / consequence:** A child unable to access a competent helper is labelled under honesty for an inability, not a moral fault. This can shame a child or encourage them to tick something false to achieve strong. Explicitly discloses that school cannot verify speech.
- **Proposed fix:** Rename row 'Sound practice (optional)' or 'How I checked'. 'I matched/read the words; I have not checked my speech yet' = equally valid. 'I practised with a helper' if available. Never equate unassessed pronunciation with dishonesty. Remove score penalties and make alternative literacy route equally strong.

### AR-G03-052 — MEDIUM

- **Record ID(s):** ar-g03.u8.l29; ar-g03.u5.l18; ar-g03.u8.l31
- **PDF pages:** 244–245, 150, 255
- **Words at fault:** “He is nervous, but he has a plan”; “Smile when you say it”; “Smile as you say it”; “quiet voice is fine if people can hear you”
- **Evidence / consequence:** Nervousness is a plausible normal feeling, not inherently frightening. Telling children to smile and speak audibly to count as kind can pressure shy, autistic, speech-disabled or anxious learners. Kindness does not require eye contact, a smile, voice or public performance.
- **Proposed fix:** Normalize a quiet, signed, written or waved greeting and the option to pass; 'You can smile if you like. You can show the card silently.' Let child choose private, trusted helper rather than class performance.

### AR-G03-053 — MEDIUM

- **Record ID(s):** ar-g03.u5.l17/l18/l19/l20
- **PDF pages:** 144–163
- **Words at fault:** “Lina may think Sami did not see her”; “No would turn the gift away”; “Thanks show that you are glad”; “A greeting is for anyone.”
- **Evidence / consequence:** Prompts could make politeness sound necessary to appease others or accept gifts; children do not owe speech, gifts acceptance or greeting to strangers. Unit 5 does say please does not require yes and a kind no is fine—retain this.
- **Proposed fix:** Make safe autonomy consistent: 'In the pretend friendly scene, Sami can greet if he wants. You never need to accept a gift or talk to a stranger. You may say no, thank you or ask your trusted adult.' Thank someone for kindness without requiring emotion or compliance.

### AR-G03-054 — LOW

- **Record ID(s):** ar-g03.u5.l20
- **PDF pages:** 159, 162
- **Words at fault:** Correct feedback for No begins “Yes. The empty cup has no water” and “Yes. It is a book, not a pencil.”
- **Evidence / consequence:** This generic affirmation can sound like the opposite of the Arabic answer being taught. The key itself is correct.
- **Proposed fix:** Use 'Correct — the answer is no (lā).' or 'Right: it is a book, so say lā.'

### AR-G03-055 — MEDIUM

- **Record ID(s):** ar-g03.u5.l20; ar-g03.u5 check A
- **PDF pages:** 161, 169
- **Words at fault:** “Is one cup full?” feedback “One cup has water.”; “Is the cup full?”/empty scenario
- **Evidence / consequence:** Having some water does not entail being full. The story and picture specify one full and one empty, but feedback uses a weaker condition and abstractly says look at picture even when check provides only text.
- **Proposed fix:** Use 'one cup is filled to the top' (in picture it is near the rim) and 'one cup has no water.' In check show the referenced object or state it in the stem; ask 'Does this cup have water?' if testing water presence.

### AR-G03-056 — MEDIUM

- **Record ID(s):** ar-g03.u5.l19
- **PDF pages:** 154–158
- **Words at fault:** Title “Can I have a crayon?”; teaches min faḍlika/min faḍliki only.
- **Evidence / consequence:** Isolated phrase is a politeness marker, not a full request equivalent to 'Can I have a crayon?' Model story only says please before the object is passed, so learner cannot express requested object or action in Arabic.
- **Proposed fix:** Change objective/title to 'Choose the polite word for please'. If teacher wants full request, supply a vetted, short formula as optional exposure, not required additional grammar.

### AR-G03-057 — MEDIUM

- **Record ID(s):** ar-g03.u5 investigation
- **PDF pages:** 164–165
- **Words at fault:** Pick four words; list includes as-salāmu ʿalaykum, min faḍlika, naʿam; “one word” per card
- **Evidence / consequence:** Two items are phrases; one gender form of please is represented and the greeting reply/negative response are omitted. A child who chooses the other valid forms may wonder whether they are allowed.
- **Proposed fix:** Say 'choose four words or phrases, including a greeting/reply, thanks, please or yes/no as you prefer; draw a matching cue'. Offer both singular please forms and include laa as equally valid.

### AR-G03-058 — MEDIUM

- **Record ID(s):** ar-g03 refreshers
- **PDF pages:** 278
- **Words at fault:** Hint for 'Which word means I?' — “It is the shortest of the three.”
- **Evidence / consequence:** In Latin 'ana' is shorter than anta/anti, but all three Arabic words ([Arabic text not kept]) have three base letters, and length in this course has a phonological meaning. Gives away instead of supporting meaning.
- **Proposed fix:** Hint 'Point to the pretend speaker's chest; which word means I?' Let Arabic be primary, not count Latin letters.

### AR-G03-059 — HIGH

- **Record ID(s):** ar-g03.u1/u2 checks; ar-g03.u3/u4 checks; ar-g03.u5/u6/u7/u8 checks (all A/B forms)
- **PDF pages:** 33–40, 66–73, 99–106, 133–140, 166–173, 199–206, 233–240, 267–274
- **Words at fault:** “Read a source” question in every check
- **Evidence / consequence:** 16 source items, one per form, use full Uthmani Qur'anic verses even though Grade 3 has only a few MSA words and no audio. Long script, unfamiliar marks, tiny line, archaic translation ('thou', 'createth', 'Subtile', 'ye', etc.) and recitation are beyond scope. Some ask only matching English meaning, not source-reading. Child could skip Arabic or feel expected to decode scripture beyond current skill; don't treat reading Holy text as failed due to no reciter.
- **Proposed fix:** Keep exact Tanzil and Pickthall if displayed, with separate child-friendly paraphrase clearly labelled (scholar-reviewed); put as optional, respectful 'notice one pattern with an adult'. Mark target outside the verse or visually point to it without altering text. Replace graded Q3 with an ordinary fully vocalised MSA example aligned to the unit. Adult reciter only, no child solo recitation requirement.

### AR-G03-060 — MEDIUM

- **Record ID(s):** ar-g03.u1 check A/check B; ar-g03.u2 check A/check B
- **PDF pages:** 34, 38, 67, 71
- **Words at fault:** Q3 18:64 [Arabic text not kept]; 55:7 [Arabic text not kept]; 2:5 [Arabic text not kept]; 1:2 [Arabic text not kept] (Uthmani spellings)
- **Evidence / consequence:** The four keyed vowel answers (a, a, u, i) are sound for the target words; visual inspection confirms script, despite extraction fragmenting lam-alif and marks. However 55:7 and 1:2 include other long sounds; 1:2 Uthmani dagger-alif differs from ordinary school spelling. The tiny text asks child to locate an unhighlighted leftmost word among unfamiliar forms.
- **Proposed fix:** Provide a teacher-led pointer and a large separate ordinary Arabic practice word with the target pattern; label it as ordinary spelling, not a modified Qur’an quotation. Avoid 'long letter always obvious' rule. Ask which particular letter the teacher points to.

### AR-G03-061 — MEDIUM

- **Record ID(s):** ar-g03.u3 check A/check B; ar-g03.u4 check B
- **PDF pages:** 100, 104, 138
- **Words at fault:** Q3 109:4 [Arabic text not kept] ...; 88:21 ... [Arabic text not kept] ...; 12:44 ... [Arabic text not kept] ...; prompts use Pickthall “thou art”, “ye worship”, “Jumbled dreams”
- **Evidence / consequence:** Selected pronouns are correct; but the archaic/abstract context is not child-ready. Q3 asks English equivalence and doesn't require finding/reading the Arabic, and 109:4 can be a sensitive religious-context text to use as a pronoun drill. No depiction problem.
- **Proposed fix:** Optional teacher-supervised word hunt, gently explain what pronoun means in the passage; use friendly classroom examples for checks and use the modern child-friendly meaning separately without editing Pickthall. For 88:21 clarify thou refers to one addressee and context is religious, not role-play with a boy.

### AR-G03-062 — MEDIUM

- **Record ID(s):** ar-g03.u5 check A; ar-g03.u8 check A
- **PDF pages:** 167, 268
- **Words at fault:** Qur’an 2:152 [Arabic text not kept] ... ; 16:114 [Arabic text not kept] ...; “Give thanks/thank ... Which course word means thank you?”
- **Evidence / consequence:** The verses contain a plural imperative of the root [Arabic text not kept] (wa-shkurū), not the formula [Arabic text not kept]. Answer shukran is the correct course expression but source label can imply it is literally in the verse or means exactly 'give thanks' as a verb.
- **Proposed fix:** Say 'The verse has a different word from the same root about giving thanks. In our everyday pretend scene, what do we say to thank a person?' Do not present a lexical match. If roots are out of scope, use a secular practice item instead.

### AR-G03-063 — MEDIUM

- **Record ID(s):** ar-g03.u5 check B; ar-g03.u8 check B
- **PDF pages:** 171–172, 272
- **Words at fault:** Q3 Qur’an 97:5 [Arabic text not kept] ...; “Which greeting wishes peace?”
- **Evidence / consequence:** Verse contains salāmun (peace) but not the greeting [Arabic text not kept]. The key is correct among offered answers; the item checks a semantic association from translation, not Arabic source reading.
- **Proposed fix:** Label as a connection, not quotation: 'In the verse the word is salām, peace. Our greeting uses the same idea; which of our everyday phrases wishes peace?' Make optional; add an ordinary Arabic match in the check.

### AR-G03-064 — MEDIUM

- **Record ID(s):** ar-g03.u7 check A/check B
- **PDF pages:** 234, 238
- **Words at fault:** Q3 Qur’an 18:38 and 67:14 'Which word in the meaning matches it?'
- **Evidence / consequence:** The Arabic target huwa is correct; in 67:14 translation contains more than one 'He', but the one corresponding to [Arabic text not kept] is after 'And'. 'Subtile' is obscure to Grade 3. The translation gives the answer outright and source-reading is untested.
- **Proposed fix:** Ask adult to point to [Arabic text not kept] and the second He. Keep quoted translation intact, add child's gloss outside quote, and use a classroom pronoun item for actual assessment. See also AR-G03 finding on referring to Allah.

### AR-G03-065 — HIGH

- **Record ID(s):** ar-g03.u1.l1–l4; ar-g03.u2.l5–l8; ar-g03 refreshers; ar-g03.vocabulary
- **PDF pages:** 9–75, 277, 315–317
- **Words at fault:** Course promise to revisit joining letters; “this is how ya joins”; “move left to the next letter”
- **Evidence / consequence:** Actual letter-joining practice is effectively absent: the SVGs render English labels, not Arabic joining shapes; no explicit right/left-joining examples, no contrast that alif/waw/dal don't join onward to the left, no initial/medial/final form revisit. Rendered [Arabic text not kept] correctly has a break after [Arabic text not kept] and a connected [Arabic text not kept], but a learner may think it is a spacing error.
- **Proposed fix:** Add a 2–3 minute prerequisite refresh or optional mini-lesson with exact Arabic SVG/LTR-isolated RTL text: [Arabic text not kept] / [Arabic text not kept] / [Arabic text not kept] / [Arabic text not kept]; [Arabic text not kept]/[Arabic text not kept]/[Arabic text not kept] connect from the right only; [Arabic text not kept] + [Arabic text not kept] versus [Arabic text not kept] + [Arabic text not kept]; demonstrate [Arabic text not kept], [Arabic text not kept], [Arabic text not kept] with arrows and visible joins. Use tracing/copying only when teacher-checked.

### AR-G03-066 — HIGH

- **Record ID(s):** ar-g03.u1.l1/l2/l3/l4; ar-g03.u2.l5/l6/l7/l8; ar-g03.u3.l9–l12; ar-g03.u4.l13–l16; ar-g03.u5.l17–l20; ar-g03.u6.l21–l24; ar-g03.u7.l25–l28; ar-g03.u8.l29–l32
- **PDF pages:** 9–264
- **Words at fault:** “look at the picture”; “cards show the sign, its place and its sound”; “mirror and arrow”; “ear and eye”; answer-label diagrams
- **Evidence / consequence:** Most instructional SVGs are text-only English/Latin boxes (visually checked examples pp9,12,46,51,84,112,122,156,179,194,212,223,228,246,261). They do not actually show the Arabic sign/letter, a mirror, ear, eye, etc. They are merely redundant answer labels, not visual teaching for an 8–9-year-old. Step 3 often claims the picture shows a thing it only names.
- **Proposed fix:** Replace with actual teaching diagrams: large correctly shaped Arabic letter/sign and arrow locating marks; mirror/arrow icon and labelled fictional roles; ear/eye pictograms; two Arabic cards with RTL arrangement. Preserve no-person/no-writing rule for generated raster assets; use exact Arabic only in vetted SVGs. Images should help a child solve rather than repeat prose.

### AR-G03-067 — HIGH

- **Record ID(s):** ar-g03.u1.l1–l4; ar-g03.u2.l5–l8; ar-g03.u3.l9–l12; ar-g03.u4.l13–l16; ar-g03.u5.l17–l20; ar-g03.u6.l21–l24; ar-g03.u7.l25–l28; ar-g03.u8.l29–l32; all unit checks
- **PDF pages:** 10–274
- **Words at fault:** Every Arabic choice shown with Latin reading; 'Check the card that says ...'; 'Look at the last sentence'; identical labelled cards immediately before quiz
- **Evidence / consequence:** Where the goal is decoding Arabic, the child can answer by recognising Latin labels, English story, or copying the graphic, without looking at Arabic. This is appropriate as early scaffold but becomes an invalid assessment if never faded. The assessment PDF includes intentionally expanded hints; the mere presence of '[Correct answer]' in review copy isn't a learner leakage bug.
- **Proposed fix:** Use scaffolded practice then unlabelled Arabic choices in the second form, with optional reveal of transliteration marked as practice, no penalty. Add an Arabic-only visual recognition task in each unit that does not need audio. Keep English story/meaning support as separate prompts. Test that answer and feedback are truly collapsed on site.

### AR-G03-068 — MEDIUM

- **Record ID(s):** ar-g03.u1.l4; ar-g03.u2.l6; ar-g03.u3.l9/l10; ar-g03.u4.l14; ar-g03.u6.l21–l24; ar-g03.u7.l25–l28; ar-g03.u8.l29–l32
- **PDF pages:** 27, 49–51, 77–86, 115–119, 177–242, 244–264
- **Words at fault:** Stems answer themselves, e.g. 'The word has a long i. Which sound do you think is stretched?'; 'Sami wants to say I'; 'Which card says hello?'
- **Evidence / consequence:** English narrative and very silly distractors let learner pass while knowing no Arabic. Examples: l6 explicitly gives i, l21 open book vs jump/snack, l22 pencil vs sit/drink, l23 bell vs taste, l25 pupil seated at desk vs chair/doctor, l29 greeting before entering a team.
- **Proposed fix:** Keep one warm-up as prediction, then show a new Arabic example with plausible distractors from already taught words, identify vowel/sign or meaning; use no hints before first response. Avoid making the initial question look like evidence of mastery.

### AR-G03-069 — MEDIUM

- **Record ID(s):** ar-g03.u1 check A/check B; ar-g03.u2 check A/check B; ar-g03.u3 check A/check B; ar-g03.u4 check A/check B; ar-g03.u5 check A/check B; ar-g03.u6 check A/check B; ar-g03.u7 check A/check B; ar-g03.u8 check A/check B
- **PDF pages:** 33–274
- **Words at fault:** Hints such as 'the reply starts with wa', 'it starts with shu/hu', 'a boy hears a short a ending', 'look for two dots', 'it starts with uk', 'which one lacks a tall alif'
- **Evidence / consequence:** Hints often reveal the distinctive spelling/answer, particularly when the Latin strings are shown. Some ('only word lacking alif') are not a generally sufficient test of short vowels. End note already treats hints as practice, which is good.
- **Proposed fix:** Use layered hints: first reason/meaning, second pointer to specific Arabic character, third show answer. Separate unsupported check from assisted practice; don't infer ability from hinted correct answers. Add fresh parallel examples with no required audio.

### AR-G03-070 — MEDIUM

- **Record ID(s):** ar-g03.u1 investigation; ar-g03.u2 investigation; ar-g03.u3 investigation; ar-g03.u4 investigation; ar-g03.u5 investigation; ar-g03.u6 investigation; ar-g03.u7 investigation; ar-g03.u8 investigation
- **PDF pages:** 31–32, 64–65, 97–98, 131–132, 164–165, 197–198, 231–232, 265–266
- **Words at fault:** “Make cards” repeated, “15 min”, cut paper/fold/draw/write/ask helper
- **Evidence / consequence:** Most of eight investigations repeat the same cut/fold/label task; limited authentic inquiry, variation or language use. Fine-motor or supply barriers and helper availability may cause giving up. Some only practise Latin labels and the checklist does not check Arabic accuracy.
- **Proposed fix:** Offer quick choice: point/match household objects, arrange reusable cards on a table, use existing scrap paper, make one card rather than four, pretend toy dialogue, sequence actual Arabic cards. No scissors requirement; adult helps if cutting. One meaningful oral/visual goal per investigation and flexible time.

### AR-G03-071 — HIGH

- **Record ID(s):** ar-g03; ar-g03 adults' guide; all eight unit records; ar-g03.u1.l1–ar-g03.u8.l32
- **PDF pages:** 4–8, 9–264
- **Words at fault:** “10 min · 4 steps”; 32 lessons; eight units about 63 minutes each
- **Evidence / consequence:** Review copy contains about 885–1,095 words per lesson (median ~992, including intentionally expanded hints/answers/metadata), 4–6 printed pages per lesson. Even with learner panels collapsed, four steps, stories, tables, several questions, explanation feedback, word list, recall, offline task, helper speech and Arabic decoding create an unrealistic 10-minute promise for many Grade 3 novices. No child piloting. The review page count is not itself the live learner word count.
- **Proposed fix:** Pilot three representative lessons at Grade 3 (long vowels, feminine commands, introduction) with 8–9-year-olds or teachers timing screen and helper steps; target one 100–180-word core explanation plus 2–3 quick tasks, chunk optional practice and sources. Present 10–15+ minutes flexible or split lesson into two short sittings; don't pressure completion.

### AR-G03-072 — HIGH

- **Record ID(s):** ar-g03; ar-g03 adults' guide; all unit overview records
- **PDF pages:** 4–9, 43, 76, 109, 143, 176, 209, 243
- **Words at fault:** “Start with any lesson”; “Take them in any order. Nothing is locked. New to a subject? Follow the numbers”; “No other course needed.”
- **Evidence / consequence:** Unit dependencies are real (waw and ya assume alif/short signs, pronouns assume previous forms, gender forms assume listener distinction, final introduction assumes greeting and ana, and script reading assumes joining). 'Any order' and no prior course conflict with design for absolute beginners.
- **Proposed fix:** Keep technically unlocked navigation but place a recommended path and readiness checks: 'Know these letters/marks? If not, do 2-minute refresher and joining practice. Start at 1 unless you already know prerequisites.' Add cross-links where needed and offer catch-up instead of gating or shaming.

### AR-G03-073 — MEDIUM

- **Record ID(s):** ar-g03; ar-g03 adults' guide; ar-g03.u1–u8
- **PDF pages:** 4–8, unit outlines
- **Words at fault:** “about 63 minutes” = four 10-minute lessons + 15-minute investigation + one 8-minute check; two check forms listed; 'a second set of questions'
- **Evidence / consequence:** 63 minutes excludes second form (8 more minutes) and summary/handout/refreshers. If both checks intended, estimate is at least 71 minutes, before off-screen activity. Learner may feel behind.
- **Proposed fix:** Specify 'about 63 min core; optional second form +8 min; summary/offline practice flexible'; guide adult to choose alternate form after practice rather than require both.

### AR-G03-074 — MEDIUM

- **Record ID(s):** ar-g03; ar-g03.u1.l1–ar-g03.u8.l32; ar-g03 adults' guide
- **PDF pages:** 4–8, throughout
- **Words at fault:** “Where am I?”, “Start the first case”, “Read more: Where this comes from”, “investigation”, “exhibition”
- **Evidence / consequence:** Navigation copy and repeated source boxes are adult/system vocabulary; 'case' is not a lesson and 'exhibition' may confuse a child. The English language of instruction is disclosed but language learners also face abstract verbs 'sort', 'source', 'pronoun', 'form', 'listener'.
- **Proposed fix:** Use 'Start lesson 1', 'Make something', 'Show what you learned' with short child definitions. Collapse citations and provenance for adults; keep clear skip/continue buttons and child's core instruction separate. Use one short directive at a time.

### AR-G03-075 — MEDIUM

- **Record ID(s):** ar-g03.u1.l4; ar-g03.u2.l8; ar-g03.u3.l9/l10/l11/l12; ar-g03.u4.l13–l16; ar-g03.u5.l17–l20; ar-g03.u6.l21–l24; ar-g03.u7.l25–l28; ar-g03.u8.l29–l32
- **PDF pages:** 25–264
- **Words at fault:** Without-a-screen activities generally say write/copy Latin names, words or sentence strips; final card 'write two lines'
- **Evidence / consequence:** Arabic literacy is the subject. Repeated Latin-only labels give little joining, vowel-mark or reading fluency practice; a child can do the whole art task without producing Arabic. Conversely asking a large new Arabic expression to be written with no practice could overwhelm.
- **Proposed fix:** Offer copying/tracing one correctly shaped Arabic word per session (optional Latin aid below), then word recognition, then actual complete Arabic greeting and introduction from a printable model. Do not require independent dictation or case endings in this course.

### AR-G03-076 — MEDIUM

- **Record ID(s):** ar-g03.u2.l5; ar-g03.u2.l6; ar-g03.u2.l7; ar-g03.u2.l8; picture register
- **PDF pages:** 44, 49, 54, 59, 322–323
- **Words at fault:** Basket of fruit/food for [Arabic text not kept]; sunrise window for [Arabic text not kept]; crayons for long-letter sorting; desk for fil/tut/bab
- **Evidence / consequence:** Rendered food basket contains pear/apple/bread/jar, no identifiable mulberry; no rooster or elephant is shown in the relevant long-i lesson, only a sunrise. Attractive illustrations fit the story objects but do not anchor word meanings, so young child must read a gloss rather than match a concrete thing.
- **Proposed fix:** Use three separate no-writing/no-person images: door, mulberries (distinct cluster), elephant; add rooster and book images for additional words. Keep sunrise and basket only as optional scene setting if useful. Alt text should accurately describe picture. Have children identify them without captions.

### AR-G03-077 — MEDIUM

- **Record ID(s):** ar-g03.u3.l9–l12; ar-g03.u4.l13–l16; ar-g03.u7.l25–l28; picture register
- **PDF pages:** 77–142, 210–242, 318–323
- **Words at fault:** Chair, bag, desk, envelope, tree/bench, shared bowls, shelf reused for pronoun and job scenarios
- **Evidence / consequence:** All 18 unique rasters visually checked; no person, readable writing, frightening imagery, logos or flags observed. Several reused pictures indicate scenery, not who is speaking/listening or teacher/pupil roles. The no-person requirement limits facial cues but doesn't prevent useful symbols.
- **Proposed fix:** Use object icons for fictional participants, speech bubbles without text in raster or Arabic in SVG, arrows showing from/to/about, distinct name cards. Avoid visually coding boys/girls by stereotyped colour or object. Keep calm style and match actual task.

### AR-G03-078 — MEDIUM

- **Record ID(s):** ar-g03.u4.l15; picture register
- **PDF pages:** 120–122, 319
- **Words at fault:** “Karim ... and two puppets ... bowls on a cloth”; picture shows eight bowls
- **Evidence / consequence:** Number of bowls does not map to the three participants; child may count the bowls rather than understand speaker included. The diagram circles are English words, not the concrete three figures in the story.
- **Proposed fix:** Use three unmarked counters or three cups for two puppets plus imaginary speaker and one circle around all three, with arrow identifying speaker. Make the number and relation visually match.

### AR-G03-079 — MEDIUM

- **Record ID(s):** ar-g03.u5.l18; ar-g03.u8.l31; picture register
- **PDF pages:** 149–151, 254–255, 323
- **Words at fault:** Basket from a neighbour; wrapped parcel on doorstep for concluding an introduction
- **Evidence / consequence:** Basket shows a gift appropriately but the doorstep parcel has no relationship to a class listening to an introduction; it can confuse why child must thank. It also risks modelling politeness in response to accepting an unexplained package if story is read loosely; no unsafe instruction actually given.
- **Proposed fix:** Use a closed plain card and two icon speech bubbles or a blank card on desk for ending a classroom introduction; use parcel only in a gift-context lesson, with trusted-adult boundaries.

### AR-G03-080 — MEDIUM

- **Record ID(s):** ar-g03.u6.l21; ar-g03.u6.l23; picture register
- **PDF pages:** 177–179, 187–191, 320, 323
- **Words at fault:** “A big open book” with completely blank pages; bell picture while story opens window; diagram 'ear: listen, eye: look'
- **Evidence / consequence:** Blank book follows design rule, but no readable object for actual reading—child is asked to read a blank page. L23 asks children to match ear and eye 'drawings', but SVG is text labels, not drawings. This is a learning mismatch, not prohibited imagery.
- **Proposed fix:** Keep generated pages blank (don't add hallucinated writing). Overlay separate teacher-approved SVG/text Arabic on card beside the book, or give actual separate word card. Add simple non-person ear/eye symbols (SVG rather than generated image if policy prohibits body parts in rasters) or neutral action symbols; show window and bell distinctly.

### AR-G03-081 — MEDIUM

- **Record ID(s):** ar-g03.u8.l29–l32; ar-g03 exhibition
- **PDF pages:** 244–264, 281–282
- **Words at fault:** Unit title card and final task require child drawing; images show only door/envelope/parcel/tree
- **Evidence / consequence:** Drawing a pretend child is permitted by brief (no generated person); but no visual model of a completed two-line card as an artifact is provided. Child may copy Latin boxes, be unsure where to place the Arabic or focus on decoration.
- **Proposed fix:** Provide a printable blank card template and completed fictional example in large exact Arabic RTL (with optional symbol silhouette or object drawing rather than requiring a face). Drawing should not be a measure of Arabic skill; allow icons/objects or no drawing.

### AR-G03-082 — MEDIUM

- **Record ID(s):** ar-g03.u3 investigation; ar-g03.u4 investigation; ar-g03.u3.l9; ar-g03.u4.l15; ar-g03.u7 summary; ar-g03.u8.l32/exhibition
- **PDF pages:** 81, 97–98, 124, 131–132, 242, 259–282
- **Words at fault:** “never faces”, “I drew no faces”, “I did not draw faces”, later “Draw two made-up people”/“Draw a made-up child.”
- **Evidence / consequence:** The brief prohibits persons and writing for generated pictures, not necessarily a child's ordinary modern drawing; picture register permits fictional modern people under conditions. Learner-facing no-face rules are unexplained and later drawing tasks do not repeat them. A child who draws a normal face may feel they broke a moral rule.
- **Proposed fix:** Explain this is an art choice for the specific card ('simple dots/shape cards work; you do not need to draw faces') rather than moral/graded requirement. If school policy truly forbids child drawing faces, apply consistently and offer alternative, not a punitive self-check. Keep generated-image rule separate.

### AR-G03-083 — MEDIUM

- **Record ID(s):** ar-g03.u2 investigation
- **PDF pages:** 64–65
- **Words at fault:** “Draw something for a, u and i.”; “Each card shows one long sound. I used alif, waw and ya.”
- **Evidence / consequence:** No explicit object mapping or model of a complete card. Children may draw arbitrary English a/u/i things or write a lone alif/waw/ya, which does not show the target sound pattern.
- **Proposed fix:** Model three cards with [Arabic text not kept], [Arabic text not kept], [Arabic text not kept] plus door/mulberries/elephant words (with accurate length), or choose bā/bū/bī and trace one long line under the vowel. State the initial short sign must be included.

### AR-G03-084 — MEDIUM

- **Record ID(s):** ar-g03.u4.l16; ar-g03.u4 investigation
- **PDF pages:** 126–132
- **Words at fault:** “Each card shows a made-up person”; “draw three name cards”/“write a made-up name and a word on each”
- **Evidence / consequence:** The game needs one group card for nahnu but instructions ask one name per card. Two other cards identify single people, so child lacks correct setup for third group.
- **Proposed fix:** Specify 'Card A Sami (boy), card B Lina (girl), card C “Sami and I” with two counters including the pretend speaker.' Give a sample label for each and no real names.

### AR-G03-085 — MEDIUM

- **Record ID(s):** ar-g03.u6.l24
- **PDF pages:** 193
- **Words at fault:** “Nobody keeps a score ... Count how many words you can act without any help.”
- **Evidence / consequence:** Self-counting isn't external scoring, but the wording juxtaposes no score with independent performance and can pressure children who need a helper. The adult is required for sound elsewhere.
- **Proposed fix:** Say 'Notice one word you remember and one you want to practise. You can always use your helper or word cards; no score and no comparison.'

### AR-G03-086 — MEDIUM

- **Record ID(s):** ar-g03.u3.l9–l12; ar-g03.u4.l13–l16; ar-g03.u7.l25–l28; ar-g03.u8.l29–l32
- **PDF pages:** 77–264
- **Words at fault:** Pronoun lessons require many repetitive English 'why' questions and same role names; every lesson ends recall + offline activity
- **Evidence / consequence:** Likely boredom/drop-off at Units 3–4 (six pronouns over 8 lessons with repeated sorting) and Units 7–8 (formula repeated after mastery). The issue is age/engagement; not an observed child result. Many fictional stories are shallow wrappers around the same MC template.
- **Proposed fix:** Use a cumulative puppet treasure game, object hunt, mini dialogue, turn-taking, genuine spot-the-error, selectable challenge and 'I already know this' retrieval option. Keep four steps but make one 2-minute playful active task; pilot enjoyment and stopping points.

### AR-G03-087 — MEDIUM

- **Record ID(s):** ar-g03 podcast
- **PDF pages:** 283–286
- **Words at fault:** “We cannot speak Arabic aloud here”; “In Latin letters you can hear them”; “Twice we will ask you to pause and answer”; seven-minute audio draft with numerous Arabic Latin strings
- **Evidence / consequence:** Podcast promises listening but lacks approved Arabic recording. A TTS system reading 'naam','iqrai','muallim','fil' can produce incorrect pronunciation. Moreover 'in Latin letters you can hear them' is false for text and confusing about production. Two explicit pauses are indeed labelled, while multiple other 'Try this' moments need a clear duration.
- **Proposed fix:** Do not synthesize final Arabic from the Latin spellings. Have a qualified MSA speaker record/approve each word, test audio pace with children; use an Arabic script pronunciation sheet (all full phrases, distinct consonants/length) and pause cues. Until then label as text-only read-aloud guide and word pronunciation optional.

### AR-G03-088 — MEDIUM

- **Record ID(s):** ar-g03 podcast
- **PDF pages:** 284
- **Words at fault:** “baa, buu and bii. These are practice sounds, not words.”; “bab means a door. fil means an elephant.”
- **Evidence / consequence:** The practice syllables are used here as phonics, but [Arabic text not kept]/[Arabic text not kept] can be an actual written form meaning 'by/in/with me' in context; saying these can never be words is too broad. Real examples hide long vowels.
- **Proposed fix:** Say 'Here we use bā, bū, bī as practice syllables.' Contrast bāb, fīl and tūt in a teacher-recorded model. Avoid blanket lexical claim.

### AR-G03-089 — MEDIUM

- **Record ID(s):** ar-g03 podcast
- **PDF pages:** 284–285
- **Words at fault:** “Speaking to someone uses anta or anti. Speaking about someone uses huwa or hiya”; “Arabic needs no word for am.”
- **Evidence / consequence:** Repeats over-generalisation from course without singular/people/present-tense constraints. Audible podcast can reinforce a wrong rule more powerfully.
- **Proposed fix:** Say 'To one person in our pretend Standard Arabic dialogue ... When talking about one boy/girl ... In these simple sentences about now ...'. Include plural and grammar deferred note; no new personal questions.

### AR-G03-090 — MEDIUM

- **Record ID(s):** ar-g03 exhibition
- **PDF pages:** 281–282
- **Words at fault:** “Choose your three things / A source / A place or an object / A new case” options rendered concatenated: 'edition)Use', 'doorThe ... door.Use'
- **Evidence / consequence:** Exhibition is template carry-over from history/source work, not child-friendly oral/reading objective. Rendered p281 confirms run-together labels/linked text; visual clutter, no meaningful 'source' needed for a novice introduction task.
- **Proposed fix:** Replace with three clear short steps (pick pretend name, choose greeting and write/say Arabic, optionally draw an object); keep adult source links separately. Fix spaces/line breaks and interactive card accessibility on live site.

### AR-G03-091 — MEDIUM

- **Record ID(s):** ar-g03 exhibition
- **PDF pages:** 281–282
- **Words at fault:** “25 min”; rubric drawing row 'There is no drawing'/'My drawing shows where the child is.'
- **Evidence / consequence:** Drawing and contextual place count towards strong even though intended learning is a two-line Arabic introduction. A child with motor or visual disability or a child who knows the language may be penalised or asked to spend too long on art.
- **Proposed fix:** Make artwork optional/alternative; rubric assess greeting first, ana + fictional name second, meaning, script or supported reading. Offer 5–10-minute basic route, extra 15 minutes for illustration if desired.

### AR-G03-092 — MEDIUM

- **Record ID(s):** ar-g03.vocabulary; source registers
- **PDF pages:** 315–317, 288, 291, 306
- **Words at fault:** kursi — [Arabic text not kept] kursiyy 'a chair'; no explicit corresponding teaching episode
- **Evidence / consequence:** Arabic and meaning are correct; this standalone lexical entry uses the long yāʾ/doubled consonant convention (kursiyy) without explanation and the course chair pictures are not named in Arabic. Hidden vocabulary adds burden and can be mistaken for assessed material.
- **Proposed fix:** Either remove unused word from Grade 3 core glossary or label as optional with teacher model kursiyy and explanation of shadda; otherwise add a concrete chair match. Do not assess unseen vocabulary.

### AR-G03-093 — MEDIUM

- **Record ID(s):** ar-g03.vocabulary; source registers; ar-g03 adults' guide
- **PDF pages:** 7, 288, 291, 315–317
- **Words at fault:** Wiktionary entry says used for Arabic 6 and Arabic 1; Thatcher register lists Arabic 6–10/1, later separate Arabic 11; Grade 3 not explicitly named; vocabulary checks dates 17 Dec versus general register 16 Dec
- **Evidence / consequence:** Course's per-word entries are more specific than shared sources, but register is stale/incomplete for AR-G03 and broad 'Arabic entries' supplies no stable entry/revision/page for each modern word. Reply directly admitted unchecked; commands merely derived from a 1911 rule. Arabic teacher cannot reproduce verification easily.
- **Proposed fix:** Add AR-G03 to relevant source usage and fix dates/edition details; link specific entries/revisions and Thatcher pp31,84 with exact forms or note inferred. Use authoritative modern MSA textbook/dictionary, native teacher validation, and independently verify all words, pronoun forms, imperative conjugations, vowel signs and greetings.

### AR-G03-094 — MEDIUM

- **Record ID(s):** source registers; ar-g03
- **PDF pages:** 287–314
- **Words at fault:** 28 pages of all-school source register, including unrelated advanced theology/history/fiqh/hadith, for a Grade 3 Arabic review
- **Evidence / consequence:** Shared register transparency is good, but entire unrelated bibliography floods a course-specific 323-page handoff and is not needed by children. A reviewer must read irrelevant sections to locate AR-G03 sources. 'Every source these courses use' is not a scoped course bibliography.
- **Proposed fix:** Generate an AR-G03 filtered register (Tanzil, Pickthall, grammar, dictionary, asset licences, sources for each word, exact 16 verse uses); link to global register for adults. Keep verbatim notices intact. Do not ask children to read global notes.

### AR-G03-095 — MEDIUM

- **Record ID(s):** source registers; all unit checks
- **PDF pages:** 287–288, 33–274
- **Words at fault:** “Shown unchanged”; older translation comparison; “Tanzil has not been asked whether its terms allow showing a few verses at a time”
- **Evidence / consequence:** Integrity assertion is based on the museum's frozen file and AI checks. Rendered verse shapes look coherent, but PDF extraction cannot prove Unicode identity with Tanzil or exact Pickthall 1930 print. Source integrity and permissions remain an open gate, not a finding that Qur'anic text is actually corrupted.
- **Proposed fix:** Re-run automated byte-level comparison against frozen authorized Tanzil file and documented 1930 translation as part of release; have a qualified reader compare display/recitation at every verse location and verify source licensing/credit separately with appropriate owner/legal resources.

### AR-G03-096 — MEDIUM

- **Record ID(s):** ar-g03; ar-g03 exhibition; picture register
- **PDF pages:** 1, 6, 281–282, 318
- **Words at fault:** Cover contents clipped numbers (10–19 visually lose tens digit); menu 'Final exhibition: three things I can explain' but final work is a two-line card; generic picture policy permits drawn people, brief for AR-G03 no person
- **Evidence / consequence:** Rendered p1 confirms clipped numbering (not extraction only); learner page p6 describes different exhibition. Global picture policy not explicitly scoped to course's stricter image constraints.
- **Proposed fix:** Increase TOC marker width/remove leading clipping and verify all 80 entries. Replace menu label 'Make an introduction card'. In AR-G03 register add course-specific generated-raster constraint; continue allowing exact Arabic only in vetted SVG.

### AR-G03-097 — LOW

- **Record ID(s):** ar-g03 adults' guide; ar-g03
- **PDF pages:** 4, 7
- **Words at fault:** “No Arabic teacher, teacher or scholar”; “Start the first case”
- **Evidence / consequence:** Repetitive/odd copy in public guide; 'case' is leftover template language. Minor compared with content defects.
- **Proposed fix:** Use 'No Arabic teacher or scholar has reviewed this draft.' and 'Start lesson 1.'

### AR-G03-098 — MEDIUM

- **Record ID(s):** ar-g03.u1.l1; ar-g03.u1.l2–l4; ar-g03.u2.l5–l8; ar-g03.vocabulary
- **PDF pages:** 11–63, 315–317
- **Words at fault:** Small inline marks and Arabic table cells, especially adjacent to Latin text; extraction produces strings with artificial gaps (e.g. [Arabic text not kept], [Arabic text not kept])
- **Evidence / consequence:** Rendered vocabulary and targeted page images show correct joins/lam-alif; extraction issues are NOT Arabic spelling defects. Nevertheless minute marks and tightly packed paired text are challenging to novice eyes. PDF does not show live-site mobile sizing/readability.
- **Proposed fix:** Increase Arabic practice glyphs/words substantially, isolated lines with adequate leading and contrast, clear RTL spans, target marks emphasized with accessible color+shape. Run visual regression on mobile/print including correct shaping, no clipping, and keyboard-accessible sort interaction. Do not auto-correct Arabic based on pdftotext.

### AR-G03-099 — MEDIUM

- **Record ID(s):** ar-g03.u1.l4; ar-g03.u5.l17; ar-g03.u6.l21–l23; ar-g03.u7.l25–l28
- **PDF pages:** 25–29, 145–148, 177–191, 210–230
- **Words at fault:** Unnecessary distinction 'boy pupil/girl pupil' everywhere; most captions and English keys repeat gender; 'man teacher/woman teacher'
- **Evidence / consequence:** The relevant grammatical agreement is valid, but unnatural English glosses make the course harder to read and imply professions or pupil roles intrinsically gendered. Some meanings should be natural English while form is noted separately.
- **Proposed fix:** Use plain meaning 'student/pupil' or 'teacher', with parenthetic 'male/female form' only where relevant. In matched full sentences use 'I am a student' and label fictional speaker role. Grade 4 may introduce broader noun gender; do not imply grammatical gender equals biological sex generally.

### AR-G03-100 — MEDIUM

- **Record ID(s):** ar-g03.u4.l13/l14; ar-g03.u6.l21–l24; ar-g03.u7.l28; ar-g03.u8.l29–l32
- **PDF pages:** 110–130, 177–208, 226–264
- **Words at fault:** Many learner-facing 'Read the word card'/'Listen for the ending' without the actual Arabic first; role labels primarily English
- **Evidence / consequence:** A child who can read the Latin word but not Arabic may claim reading success; a child who cannot hear helper/audio cannot do listening prompts. Distinguish 'read' from 'recognise' and from 'repeat'.
- **Proposed fix:** Each lesson state visible outcome (point to Arabic form, match meaning) plus optional teacher-checked spoken outcome. Offer non-speaking alternatives; don't ask the child to verify sounds from the printed spelling.

### AR-G03-101 — MEDIUM

- **Record ID(s):** ar-g03.u1 check A/check B; ar-g03.u2 check A/check B; ar-g03.u3 check A/check B; ar-g03.u4 check A/check B; ar-g03.u5 check A/check B; ar-g03.u6 check A/check B; ar-g03.u7 check A/check B; ar-g03.u8 check A/check B
- **PDF pages:** 33–274
- **Words at fault:** “Five questions about the whole unit ... You can look at any answer”; repeat of prior lesson stems/feedback
- **Evidence / consequence:** Assessment mostly recognition, not actual production or transfer; forms A/B use same answer words and often identical conceptual questions. This is helpful practice yet may overestimate readiness for grade 4, especially as teacher never listens.
- **Proposed fix:** Rename as 'practice check', clearly distinguish independent/assisted. For each form include one fresh transfer item with varied order, a mix of Arabic-only recognition and accessible response, and helper-observation checklist for speech/writing. Don't record score or certify mastery.

### AR-G03-102 — MEDIUM

- **Record ID(s):** ar-g03.u1 summary; ar-g03.u2 summary; ar-g03.u3 summary; ar-g03.u4 summary; ar-g03.u5 summary; ar-g03.u6 summary; ar-g03.u7 summary; ar-g03.u8 summary
- **PDF pages:** 41–42, 74–75, 107–108, 141–142, 174–175, 207–208, 241–242, 275–276
- **Words at fault:** Summary lists repeat outcomes and handout prompts, not necessarily compact Arabic visual anchors
- **Evidence / consequence:** A summary should be the go-to memory aid. Romanized statements and generic task titles often omit actual Arabic forms or length/marks, though word tables appear separately. Child must scroll to locate evidence.
- **Proposed fix:** Make one Arabic-first illustrated reference card per unit with big text, minimal English, two examples and one self-check; include correct forms in safety/grammar notes and optional Latin below, not only Latin.

## Arabic vocabulary verification ledger (all printed vocabulary entries)

The Arabic column below is normalized to readable Unicode, from the **rendered** vocabulary pages, rather than trusting visually reordered text extraction. I use macrons ā ī ū here to show length and ʿ/ʾ to distinguish ʿayn/hamza; a consistent child-facing doubled-vowel system is equally acceptable. The course may use the ordinary spelling of names in English prose. The pausal sukūn in the noun examples is discussed in the findings; it is not a missing letter or an inherently invalid isolated reading. Do not apply these normalized spellings to the Qur'anic quotations, which must retain Tanzil's exact orthography.

| ID in vocabulary.yaml | Arabic as printed (normalised) | Printed Latin / meaning | Review and proposed reading |
|---|---|---|---|
| alif | [Arabic text not kept] | alif / letter | Correct isolated form; explain letter's function in specific examples, not universal lengthening. |
| waw | [Arabic text not kept] | waw / letter | Correct isolated form; wāw as letter name; w or ū depending on context (also aw). Does not join leftward. |
| ya | [Arabic text not kept] | ya / letter | Correct isolated form; yāʾ as letter name; y or ī (also ay). Include joining forms. |
| ba-a | [Arabic text not kept] | ba / ba with fatha | Correct; bāʾ + fatḥa, short ba. |
| ba-i | [Arabic text not kept] | bi / ba with kasra | Correct form/reading; label bāʾ + kasra, short bi. |
| ba-u | [Arabic text not kept] | bu / ba with damma | Correct form/reading; label bāʾ + ḍamma, short bu. |
| ana | [Arabic text not kept] | ana / I | Correct; ʾana/ʾanā depending on connected/pausal convention; explain exception to introductory alif rule. |
| anta | [Arabic text not kept] | anta / you to a boy/man | Correct; ʾanta, singular masculine, final short a. |
| anti | [Arabic text not kept] | anti / you to a girl/woman | Correct; ʾanti, singular feminine, final short i. |
| huwa | [Arabic text not kept] | huwa / he | Correct; short u/a, w consonant, grammar not necessarily biological male in all contexts. |
| hiya | [Arabic text not kept] | hiya / she | Correct; short i/a, y consonant; not English hiya pronunciation. |
| nahnu | [Arabic text not kept] | nahnu / we | Correct Arabic/meaning; naḥnu, distinguish [Arabic text not kept]. |
| bab | [Arabic text not kept] | bab / door | Correct isolated stop-form; bāb (baab). |
| kitab | [Arabic text not kept] | kitab / book | Correct isolated stop-form; kitāb (kitaab). |
| dik | [Arabic text not kept] | dik / rooster | Correct isolated stop-form and break after [Arabic text not kept]; dīk (diik). |
| fil | [Arabic text not kept] | fil / elephant | Correct isolated stop-form; fīl (fiil). |
| tut | [Arabic text not kept] | tut / mulberries | Correct isolated stop-form; tūt (tuut); berry/mulberry in this context; show actual fruit. |
| kursi | [Arabic text not kept] | kursiyy / chair | Correct with shadda; optional/unused, needs teaching note if retained. |
| talib | [Arabic text not kept] | talib / boy pupil | Correct isolated stop-form; ṭālib (ṭaalib). Student/pupil, male form. |
| taliba | [Arabic text not kept] | taliba / girl pupil | Correct isolated stop-form; ṭāliba(h), long first vowel; [Arabic text not kept] at pause. |
| muallim | [Arabic text not kept] | muallim / man teacher | Correct isolated stop-form and doubled l; muʿallim. |
| muallima | [Arabic text not kept] | muallima / woman teacher | Correct isolated stop-form; muʿallima(h). |
| sami | [Arabic text not kept] | sami / fictional Sami | Correct script; Sāmī, two long vowels. Common real-world name for a fictional character. |
| lina | [Arabic text not kept] | lina / fictional Lina | Correct script; Līnā, two long vowels. |
| salam | [Arabic text not kept] | as-salamu alaykum / hello, peace be on you | Correct conventional greeting; as-salāmu ʿalaykum. |
| salam-reply | [Arabic text not kept] | wa-alaykumu s-salam / and peace be on you | Correct conventional reply; wa-ʿalaykumu s-salām at stop (salāmu if connected). |
| shukran | [Arabic text not kept] | shukran / thank you | Correct common formula; explain tanwīn separately, not long ā. |
| fadlak | [Arabic text not kept] | min fadlika / please to a boy | Correct singular masculine; min faḍlika. |
| fadlik | [Arabic text not kept] | min fadliki / please to a girl | Correct singular feminine; min faḍliki. |
| naam | [Arabic text not kept] | naam / yes | **Pronunciation aid wrong/misleading; naʿam**, short vowels separated by [Arabic text not kept]. |
| la | [Arabic text not kept] | la / no | Correct Arabic; **lā (laa)**, long a. |
| iqra | [Arabic text not kept] | iqra / read to a boy | Correct Arabic; iqraʾ, final hamza. |
| iqrai | [Arabic text not kept] | iqrai / read to a girl | Correct Arabic; iqraʾī, final long ī, medial hamza on chair. |
| uktub | [Arabic text not kept] | uktub / write to a boy | Correct. |
| uktubi | [Arabic text not kept] | uktubi / write to a girl | Correct Arabic; uktubī. |
| isma | [Arabic text not kept] | isma / listen to a boy | Correct Arabic; ismaʿ. |
| ismai | [Arabic text not kept] | ismai / listen to a girl | Correct Arabic; ismaʿī. |
| unzur | [Arabic text not kept] | unzur / look to a boy | Correct Arabic; unẓur. |
| unzuri | [Arabic text not kept] | unzuri / look to a girl | Correct Arabic; unẓurī. |
| s-ana-talib | [Arabic text not kept] | ana talib / I am a boy pupil | Correct agreement in this present-tense isolated stop-form; ʾana ṭālib. |
| s-ana-taliba | [Arabic text not kept] | ana taliba / I am a girl pupil | Correct agreement; ʾana ṭāliba(h). |
| s-huwa-muallim | [Arabic text not kept] | huwa muallim / he is a teacher | Correct matching masculine forms; huwa muʿallim. |
| s-hiya-muallima | [Arabic text not kept] | hiya muallima / she is a teacher | Correct matching feminine forms; hiya muʿallima(h). |
| long-a | [Arabic text not kept] | baa / ba then alif | Correct sound; bā, b + fatha + alif. |
| long-u | [Arabic text not kept] | buu / ba then waw | Correct sound; bū, bu + waw, not ba + waw. |
| long-i | [Arabic text not kept] | bii / ba then ya | Correct sound; bī, bi + ya, not ba + ya. |

The additional combinations in lessons/checks are also grammatically valid when their fictional subject matches the noun: [Arabic text not kept] (huwa ṭālib), [Arabic text not kept] (hiya ṭāliba(h)), [Arabic text not kept] (ʾana Sāmī), [Arabic text not kept] (ʾana Līnā), [Arabic text not kept] (lā, shukran). Wrong-gender strings printed as *distractors* (e.g. [Arabic text not kept]) are intended to be wrong; they are not erroneous keys provided the feedback explains the mismatch. The erroneous worked example is the masculine command to Lina, not the Arabic conjugation inventory itself. Latin-only fictional names beyond Sami/Lina are not new Arabic spellings and are not independently assessed; if printed in Arabic, validate them before use, especially names chosen by learners.

## Unit check audit — selected keys and model answers

The 16 forms each have five numbered questions. The following is the key/model-order audit, independent of whether it is a strong learning measure. Text here is condensed, not a replacement set of questions. I found no additional unequivocally wrong marked multiple-choice key in these forms beyond the contextual defects identified in the findings (particularly U6 B Q3); this is not a site implementation test. Several questions could be answered without Arabic knowledge and some open contextual stems permit other real-world responses. The lesson feedback and ordering activities also need the repairs listed above.

| Check | Q1 | Q2 | Q3 source | Q4 | Q5 |
|---|---|---|---|---|---|
| U1 A pp33–36 | Kasra | alif lengthens a | Q18:64 a | kitāb | door |
| U1 B pp37–40 | short u | bā longer than ba | Q55:7 a | naḥnu | kitāb |
| U2 A pp66–69 | waw | lengthens i | Q2:5 u | tūt | i in fīl |
| U2 B pp70–73 | tūt | kasra + ya | Q1:2 i | dīk | a in bāb |
| U3 A pp99–102 | ana | male singular addressee | Q109:4 ana | anti | ana |
| U3 B pp103–106 | ana | female singular addressee | Q88:21 anta | anta | male/female listener sort (anta/anti) |
| U4 A pp133–136 | huwa | she | Q112:1 He (context qualification) | naḥnu | huwa |
| U4 B pp137–140 | huwa | speaker and others | Q12:44 naḥnu | hiya | hiya / huwa / naḥnu sort |
| U5 A pp166–169 | greeting reply | yes | Q2:152 shukran (semantic link, not same word) | min faḍliki | empty cup: no water/no full; yes empty |
| U5 B pp170–173 | shukran | no | Q97:5 greeting (semantic link) | min faḍlika | greeting → reply → help → thanks (scenario) |
| U6 A pp199–202 | listens | write, female singular | Q96:1 iqraʾ | look/eyes; listen/ears | she reads |
| U6 B pp203–206 | uktub | look | Q96:3 iqraʾī **only in separate girl scenario; verse masculine** | listening | masculine/feminine imperative sort |
| U7 A pp233–236 | ana | she | Q18:38 huwa | huwa → ṭālib → meaning | ana ṭāliba |
| U7 B pp237–240 | huwa | I am a student (male) | Q67:14 He (second He in translation corresponds to huwa) | hiya muʿallima | classify pronouns/teacher nouns in story |
| U8 A pp267–270 | greeting | I am Lina | Q16:114 shukran (semantic link) | greeting → name → optional thanks | ana Zayd |
| U8 B pp271–274 | ana | thank you | Q97:5 greeting (semantic link) | line one greeting, line two name, extra thanks | greeting + ana Sami |

### Qur'an display audit and scope

All 16 source displays were inspected in rendered page image, including the visually fragmented extraction of Q55:7, Q2:5, Q1:2 and Q67:14 and both surah-opening basmala displays at 112:1 and 96:1. The target words look coherent, with Qur'anic marks distinct from ordinary modern orthography. No apparent display-level substitution of the target Arabic words is reported. This is not certification of all characters in every verse or Pickthall edition accuracy. Do not change the actual Qur'an quotes to fix pedagogical questions; fix the prompt, English gloss, target pointer, and context. Relevant verses:
- 18:64, 55:7, 2:5, 1:2: sound examples.
- 109:4, 88:21, 112:1, 12:44: pronouns. In the Allah reference, avoid suggesting biological gender or human category.
- 2:152, 97:5, 16:114, 97:5: thanksgiving/peace connections; not identical phrases.
- 96:1, 96:3: male singular imperative; feminine form only in a hypothetical modern classroom.
- 18:38, 67:14: third-person pronoun with divine referent; clarify context.

### Visual asset audit (all 18 distinct generated pictures)

I inspected the 18 picture-register embedded images, which are reused in the lessons. No visible readable letters/numbers/writing, identifiable person/face/body part, flag, map, watermark, logo or frightening imagery was seen in this set. This is a positive observation about the supplied 360 × 240 embedded JPEGs, not a full-resolution original-asset validation.

| Register ID | Depicted subject / child usefulness |
|---|---|
| ar-g03-desk | desk and chair; matching story, not a pronoun visual |
| ar-g03-pencil | pencil, eraser, blank paper; accurate |
| ar-g03-classroom | desks, blank board, window; accurate |
| ar-g03-chair | chair; accurate, contextual only |
| hd-g03-letter | sealed envelope; accurate, contextual only |
| hd-g03-sharing-cloth | eight bowls on cloth; mismatch to three pretend participants |
| hd-g03-bookshelf | plain books and plant; accurate, neutral scenery |
| hd-g03-two-doors | two doors and flowers; accurate for greeting |
| hd-g03-bell | hand bell; accurate cue for listening |
| is-g03-shoes-door | shoes by open door and mat; accurate |
| is-g03-two-cups | one water-filled, one empty cup; accurate, useful concrete contrast |
| is-g03-school-bag | bag, notebook, pencil; accurate, scene-setting |
| is-g03-sunrise-window | sunrise through window; no rooster, weak cue for dīk |
| is-g03-crayons | box with crayons; accurate, scene-setting |
| is-g03-shade-tree | tree and bench; accurate, not a pronoun or introduction visual |
| is-g03-food-basket | bread/fruit/jar/ribbon; no identifiable mulberries for tūt |
| is-g03-big-book | book with blank pages and bookmark; accurate compliant image; do not expect child to read it |
| is-g03-letters-parcel | parcel at doorstep; accurate image but poor relationship to ending an introduction |

Reused cross-course asset IDs are not inherently a problem; preserve provenance. The main visual issues are instructional relevance and text-only SVGs, rather than prohibited image content.

## External cross-check references (limited)

The principal evidence is the supplied PDF. The following were consulted as corroboration for the general language fixes, not as certification of every item. No claim is made to have consulted every source named in the 28-page global source register.

- Library of Congress, *Arabic Romanization Table* (2011), pp. 1–2: distinction of long vowels, hamza/ʿayn and contexts of wāw/yāʾ — https://www.loc.gov/catdir/cpso/romanization/arabic-2011.pdf
- University of California, Davis, *Arabic Without Walls — Alif Baa Unit 4–5: Language Highlights*, singular pronouns and the present-tense lack of a separate copula — https://arabicwithoutwalls.ucdavis.edu/alifbaa_unit5/Alif_Ba_4_5_lang_highlights.pdf . Note dialect-oriented variants in the example resource; retain the course's MSA huwa/hiya.
- University of Montana Arabic Section, *Classroom Commands*, explicitly separates male/female/plural forms of 'write' and 'read' — https://www.umt.edu/world-languages-culture/arabic/resources/classroom_commands.pdf
- Al Jazeera Learning Arabic, *The verbal tenses* (elementary), examples of [Arabic text not kept] and [Arabic text not kept] imperative forms — https://learning.aljazeera.net/en/generallanguage/[Arabic text not kept]-[Arabic text not kept]-17
- Course's stated sources: Thatcher, *Arabic Grammar of the Written Language* (1911), pp. 31, 84 per the vocabulary; Wiktionary (individual entries not pinned in the PDF); Tanzil Uthmani v1.1 and Pickthall 1930 (as identified in the course). The underlying frozen files or printed source scans were not supplied here.

## Human release gates (not passed)

- A qualified native/proficient MSA primary teacher signs off a canonical Arabic vocabulary, gendered commands, sound notation, pause conventions, every question/key/feedback and exact joining/RTL word cards.
- Teacher approves complete speech models, pronunciation recordings or explicit independent visual-only pathway. Run a check that long vowels and Arabic consonants are retained globally and no Latin-only challenge is called Arabic reading.
- Qualified Qur'an reader/scholar checks exact Tanzil display, educational suitability, theological reference, source-versus-everyday distinction and recitation guidance; publisher verifies source/terms and version.
- Accessibility/readability QA of live learner state and print, including enlarged Arabic and combining marks, source/hint reveals, RTL arrangement, sorting with keyboard, and no upload/storage claims confirmed against implementation.
- Short child usability pilot with appropriate adult consent: time three representative lessons and a check; watch for dropping out at dense blocks, confusion about Arabic vs Latin length, gendered listener roles, helper dependency, boredom, and whether children can produce the fictional introduction. No real names/addresses or recordings shared.
- Regression: re-run every check A/B, verification of all 18 images/diagram alt text and final two-line model; re-review updated PDF before human approval.

**Final judgement: DO NOT APPROVE.** The course is an AI draft and must remain unpublished pending corrections and human review. The positives (fictional names, repeated privacy reminders, low-threat imagery, no timers, encouraging feedback, optional extra activities and explicit disclosure of no audio) should be preserved while the substantive issues are resolved.

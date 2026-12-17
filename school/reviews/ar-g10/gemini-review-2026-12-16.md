# Gemini's review of Arabic 10 (ar-g10), 16 December 2026

An AI review, not a review by a person. Gemini was asked not to approve the course, and did not.

- Reviewer: Gemini (Google; the mode shown was "Hydrogen"), in the founder's own Chrome.
- One chat in the founder's account, 16 December 2026 (its address is private and is not recorded here).
- Review copy: the course printed as three PDF parts (106, 109 and 117 pages, 332 in all; the same text as the 328-page file, never committed), sent in one chat. It said it read all of it.
- The request is in `review-log.json` (`request`).
- Below is what the reviewer answered, as the page gave it. Honorific signs and Arabic script are replaced by a marker. Link labels of web pages it consulted may appear as stray lines.

---
=== ARPART 1 ===
Gemini said

This is a pre-human review of ar-g10 part 1 of 3 (ar-g10-part1.pdf, 106 pages, covering the course page, parents' and teachers' guide, Units 1 and 2 in full, and Unit 3 through the Unit 3 investigation). It is not an approval.

Coverage statement

Pages in part 1: 106 (PDF pages 1–106).

Read: Yes — all 106 pages, using the rendered page images where Arabic appears.

Not checked in this pass:

Unit 3 check forms A and B, Unit 3 summary, Units 4–8, Quick refreshers, Final exhibition, Podcast script, Sources list, and the full Arabic vocabulary table (those are in parts 2 and 3).

External verification of G. W. Thatcher (1911) lesson numbers (e.g., Lesson 31 for relative pronouns, Lessons 6–7 for case endings) and Tanzil/Pickthall character-level checksums.

Audio/pronunciation (no recordings exist in this draft).

Findings (part 1 of 3)
High

AR10-01 | High | Unit 3, Lesson 11 (ar-g10.u3.l11, p. 95–98) and Unit 3 investigation (ar-g10.u3, p. 106) — Self-contradictory transliteration and spelling rule for allaati vs allati

Where: Unit 3 overview diagram description (p. 81), Lesson 11 Steps 1–5 (pp. 94–98), and Unit 3 investigation "Try another example" (p. 106).

Problem: The lesson correctly teaches [Arabic text] as allaati (with double aa) in Step 1, the word table, and Step 5, but repeatedly contradicts itself in the surrounding prose and exercises:

Step 2 (p. 95): "Its Latin letters differ from those of (allati) only in the long first vowel" — wrong: it is the second vowel (-aa- in allāti / allaati), not the first (a-).

Step 2 worked example (p. 95): uses Llati instead of Llaati, and At-talibatu / Nashitatun without marking the long vowels that it just asked learners to distinguish.

Step 3 (p. 96) "Rebuild the card": uses llati (who, women or girls) instead of llaati.

Step 4 heading (p. 96): "Two words, one spelling in Latin" — false, since the lesson itself writes allaati vs allati.

Questions to come back to (p. 98): "Allati, the word for women and girls, which is spelled differently in Arabic from allati for one feminine" — contradicts Step 1/2/5 where it is allaati.

Unit 3 investigation (p. 106): "spelled like allati in simple letters" — repeats the same error.

Fix: Pick one consistent transliteration (e.g., allaati / allātī for [Arabic text] and allati / allatī for [Arabic text]) and apply it everywhere across the Unit 3 diagram, Lesson 11 Steps 1–5, Step 4 heading, "Questions to come back to", and the Unit 3 investigation. Fix "long first vowel" to "long middle vowel (-aa-)".

Medium

AR10-02 | Medium | Unit 3, Lesson 11 (ar-g10.u3.l11, p. 95) — Rendered Arabic sentence has [Arabic text] / [Arabic text] / [Arabic text] mixed vowel/case presentation without explaining why -ti appears on al-bitaqati

Where: Lesson 11 Step 2 word table (p. 95).

Problem: The Arabic sentence [Arabic text] is grammatically correct (sound feminine plural direct object takes kasra -i: al-bitaqati). However, the lesson transliterates at-talibaatu llaati katabna l-bitaqati nashitaatun and in the prose says "Our simple letters also write one girl student in a similar way" without flagging that the long aa is what marks the plural (at-talibaatu vs at-talibatu), and without a brief note that al-bitaqati is plural object here.

Fix: Keep the correct Arabic, and add a one-line gloss in Step 2 noting that -aat- marks the feminine plural in at-talibaatu and nashitaatun, and that al-bitaqati means "the labels" (plural object, ending in -i).

AR10-03 | Medium | Unit 1–3 — Missing/inconsistent transliteration of al- and I/l optical confusion

Where: Multiple pages across Units 1–3, e.g., pp. 11, 21, 29, 37, 41, 47, 58, 84, 100.

Problem: In the rendered PDF typography, lowercase l and uppercase I look very similar, and several transliterations drop or garble the l- hyphenation in the running prose/tables (e.g., I-qa'ata, I-mafatihu, I-kharitatu, I-misbahu, r-rajulalladhi without a space). This is a real readability hazard for learners aged 15–16 who are relying on transliteration.

Fix: Normalize all transliterations in the YAML source (l-qa'ata, l-mafatihu, l-kharitatu, l-misbahu, r-rajula lladhi, as-sunduqu lladhi), and use a font or explicit al- / l- styling where lowercase l is visually distinct from capital I.

AR10-04 | Medium | Unit 2, Lesson 6 (ar-g10.u2.l6, pp. 52, 55) — Unresolved internal code labels s4 and s5 exposed to learners

Where: Lesson 6 objective (p. 52) and "You reached the end" (p. 55), plus Unit 2 summary (p. 79).

Problem: Learners are told: "By the end you can compare s4 and s5 and say why one has a pointing ending and the other does not." s4 and s5 are internal sentence IDs that are never defined anywhere on the learner-facing page.

Fix: Replace s4 and s5 with plain English: "the sentence about the man who wrote the letter and the sentence about the book that I read".

AR10-05 | Medium | Unit 1, Lesson 4 (ar-g10.u1.l4, p. 26) — Basmalah counted in Surah al-Alaq 96:1 display

Where: Unit 1 Lesson 4 Step 2 (p. 26) and Unit 1 check A Q3 (p. 36).

Problem: The Arabic block for 96:1 displays the Basmalah on the line above [Arabic text]. The note correctly explains that Pickthall's English does not repeat it, but calling alladhi "word 4" (Mark B, word 4: alladhi) works only if the Basmalah is excluded from the word count (1: iqra', 2: bismi, 3: rabbika, 4: alladhi). A careful learner counting from the top of the Arabic box would count alladhi as word 8.

Fix: Add a brief clarification to Mark A/B: "(counting from iqra', after the opening line)".

Low

AR10-06 | Low | Course-wide — Minor punctuation/spacing glitches around Arabic and parenthetical transliteration

Where: Throughout Units 1–3 (e.g., pp. 11, 16, 21, 31, 47, 54, 58, 63, 84, 94, 100).

Problem: Several RTL/LTR inline mixes render parentheses backwards or drop a period/space inside the running text (e.g., )hadha huwa ...) or leading periods .[Arabic text]...).

Fix: Wrap inline Arabic spans in <span dir="rtl" lang="ar">...</span> and transliterations in <span dir="ltr">...</span> so bidirectional rendering stays clean in both web and PDF exports.

AR10-07 | Low | Unit 1, Lesson 2 (ar-g10.u1.l2, p. 16) — Grammar rule over-simplification on al-bitaqatu llati

Where: Lesson 2 Step 2 worked example (p. 16).

Problem: The course introduces [Arabic text] without marking the hidden is (nominal sentence) or explaining why bi-janibi s-sunduqi needs no resumptive pronoun (hiya) here (it is a prepositional phrase, not a verb clause like the others).

Fix: Add a short note in Step 2 or defer it to Unit 2 Lesson 7 so learners are not surprised by the missing pronoun when they reach Unit 2.

Summary of part 1 severity counts

Critical: 0

High: 1 (AR10-01)

Medium: 4 (AR10-02 to AR10-05)

Low: 2 (AR10-06, AR10-07)

Send part 2 of 3 when ready.

=== ARPART 2 ===
Gemini said

This is a pre-human review of ar-g10 part 2 of 3 (ar-g10-part2.pdf, 109 pages, PDF pages 107–215, covering Unit 3 check forms A & B, Unit 3 summary, Units 4 and 5 in full, and Unit 6 through the Unit 6 investigation). It is not an approval.

Coverage statement

Pages in part 2: 109 (PDF pages 107–215).

Read: Yes — all 109 pages, using the rendered page images where Arabic appears.

Not checked in this pass:

Unit 6 check forms A & B, Unit 6 summary, Units 7–8, Quick refreshers, Final exhibition, Podcast script, Sources list, and the full Arabic vocabulary table (those are in part 3).

External verification of G. W. Thatcher (1911) lesson numbers and Tanzil/Pickthall character-level checksums.

Audio/pronunciation (no recordings exist in this draft).

Findings (part 2 of 3)
High

AR10-08 | High | Unit 3 check A (ar-g10.u3 check A, p. 111), Unit 3 check B (ar-g10.u3 check B, p. 113), and Unit 3 summary (ar-g10.u3 summary, pp. 117–118) — Continued self-contradiction on allaati vs allati

Where: Check A Q4 (p. 111), Check B Q1 (p. 113), Unit 3 summary "The main ideas" (p. 117), and "Questions to come back to" (p. 118).

Problem: Same inconsistency flagged in AR10-01: Check A Q4 and Check B Q1 rightly use allaati for [Arabic text], while the Unit 3 summary on p. 117 says "A group of women or girls takes its own word, also written allati in simple letters" and p. 118 repeats "Allati, the word for women and girls, which is spelled differently in Arabic from allati for one feminine."

Fix: Update both summary lines to allaati so the summary matches the check items and Unit 3 lessons.

Medium

AR10-09 | Medium | Unit 4, Lesson 13 (ar-g10.u4.l13, p. 122) & Unit 6, Lesson 22 (ar-g10.u6.l22, p. 201) — Unresolved internal code labels s14, s15, s20, s21 exposed to learners

Where: Lesson 13 Step 2 (p. 122: "as in s15"), Step 3 (p. 122: "in s14", "in s15"), and Lesson 22 "Without a screen" (p. 201: "s20 for inna, s21 for kana").

Problem: Learners have no way to look up internal YAML sentence IDs like s14, s15, s20, and s21. (This is the same pattern as AR10-04 for s4/s5.)

Fix: Replace all bare s## IDs with the actual plain-English phrase or the short transliteration (e.g., "in the visitor card", "in the lamp card").

AR10-10 | Medium | Unit 4–6 — Systematic I/l optical confusion and dropped al-/l- in transliteration

Where: Pervasive across PDF pp. 121–215 (e.g., I-bitaqata, I-qa'ata, I-misbaha, I-mudiru, I-'amilu, I-mathafi, I-mu'allimina, I-ma'ridi, I-kharitata).

Problem: Lowercase l is frequently replaced by capital I or dropped entirely (e.g., qaraa z-za'iru I-bitaqata, wada'a-'amilu, gara'tu ma katabahu). For learners aged 15–16 relying on transliteration, I-bitaqata reads as "ee-bitaqata" or a typo.

Fix: Normalize the transliteration strings in the YAML source (l-bitaqata, l-qa'ata, l-misbaha, l-'amilu, l-mathafi, l-mu'allimina, l-ma'ridi, l-kharitata) and fix gara'tu → qara'tu and qaraa → qara'a.

AR10-11 | Medium | Unit 5, Lesson 17 (ar-g10.u5.l17, p. 158) & Unit 6, Lesson 21 (ar-g10.u6.l21, p. 193) — Corrupted inline Arabic glyphs in prose

Where: Lesson 17 Step 2 prose (p. 158: $\mathcal{\Delta}_{\overline{\epsilon}}(ila)$, $\dot{\omega}_{?}(min)$) and Lesson 21 Step 2 prose (p. 193: $\dot{\omega}_{\dot{z}}^{\prime}$ )inna)).

Problem: In the PDF rendering, those inline Arabic words broke into math-symbol garbage instead of [Arabic text], [Arabic text], and [Arabic text].

Fix: Re-export with proper Unicode Arabic shaping and RTL spans so inline Arabic words render identically to the tables.

AR10-12 | Medium | Unit 5 check B (ar-g10.u5 check B, p. 186) — Basmalah counted / displayed above 96:1 without word-count clarification

Where: Unit 5 check B Q3 (96:1, p. 186).

Problem: Same as AR10-05: the Basmalah is shown above [Arabic text]. Q3 asks only about the English meaning ("of thy Lord"), so it is less confusing than Unit 1 Check A, but keeping the Basmalah in the Arabic box while excluding it from Pickthall's line still deserves consistent visual separation.

Fix: Keep the note, and visually separate the Basmalah line with a subtle divider or label.

AR10-13 | Medium | Unit 6, Lesson 22 (ar-g10.u6.l22, p. 197) — Typo in Arabic spelling of [Arabic text]

Where: Lesson 22 Step 1 prose (p. 197).

Problem: The Arabic text prints [Arabic text] (double [Arabic text]) instead of [Arabic text]. The Step 2 table (p. 198) spells it correctly ([Arabic text]).

Fix: Fix Step 1 prose to [Arabic text].

Low

AR10-14 | Low | Unit 5, Lesson 18 (ar-g10.u5.l18, p. 163) — Typo in Arabic table for [Arabic text]

Where: Lesson 18 Step 2 "Words for this lesson" table (p. 163).

Problem: [Arabic text] (with nūn) appears instead of [Arabic text] (with tāʾ).

Fix: Correct to [Arabic text].

AR10-15 | Low | Unit 5 check B (ar-g10.u5 check B, p. 187) — Wrong script glyph in Q4 distractor

Where: Unit 5 check B Q4 first option (p. 187).

Problem: Reads Give the second noun -น. (Thai character น instead of Latin -u).

Fix: Replace -น with -u.

AR10-16 | Low | Course-wide — Minor RTL/LTR parenthesis and period reversals

Where: Throughout pp. 109–215 (e.g., )hadha misbahun ...) on p. 109, )allaati on p. 113, al-misbahu qadimun) (the lamp is old( on p. 142).

Problem: Bidirectional rendering occasionally flips parentheses or places periods before Arabic words.

Fix: Wrap inline Arabic in <span dir="rtl" lang="ar">...</span> and transliterations in <span dir="ltr">...</span>.

Summary of part 2 severity counts

Critical: 0

High: 1 (AR10-08)

Medium: 5 (AR10-09 to AR10-13)

Low: 3 (AR10-14 to AR10-16)

(Running total across parts 1–2: 215 of 324+ pages read; 0 Critical, 2 High, 9 Medium, 5 Low.)

Send part 3 of 3 when ready.

=== ARPART 3 ===
Gemini said

This is a pre-human review of ar-g10 part 3 of 3 (ar-g10-part3.pdf, 117 pages, PDF pages 216–332, covering Unit 6 check forms A & B, Unit 6 summary, Units 7 and 8 in full, Quick refreshers, Final exhibition and self-review rubric, Podcast draft script, Sources used in the course, and the Arabic vocabulary table). It is not an approval.

Coverage statement

Pages in part 3: 117 (PDF pages 216–332).

Read: Yes — all 117 pages, using rendered page images where Arabic appears.

All three parts read in full? Yes. Parts 1 (pp. 1–106), 2 (pp. 107–215), and 3 (pp. 216–332) total 332 pages, and all 332 pages have been read.

Not checked in this pass:

External verification of G. W. Thatcher (1911) lesson numbers and Tanzil/Pickthall character-level checksums.

Audio/pronunciation (no recordings exist in this draft).

Findings (part 3 of 3)
High

AR10-17 | High | Unit 6 check A (ar-g10.u6 check A, p. 220) & Sources (school/sources/, p. 304) — Qur'an 96:5 used in checks but missing from the Sources verse index

Where: Unit 6 check B Q3 (p. 223), Unit 7 check B Q3 (p. 257), Unit 8 check B Q3 (p. 291), and the Sources page list of Qur'an passages (p. 304).

Problem: On p. 304, the "Qur'an passages" list for Who and which lists only 2:3, 96:1, 96:3, and 96:4. It omits 96:5, even though 96:5 is displayed and tested in at least three unit checks and listed in the vocabulary table (q-ma-965, p. 332).

Fix: Add Qur'an 96:5 (Al-Alaq) to the Sources index for ar-g10 and name the exact lessons/checks that use it.

Medium

AR10-18 | Medium | Unit 6 summary (ar-g10.u6 summary, p. 227), Unit 7 summary (ar-g10.u7 summary, p. 261), Unit 8 Lesson 30 (ar-g10.u8.130, p. 270), Lesson 32 (ar-g10.u8.132, p. 280), Unit 8 investigation (ar-g10.u8 investigation, pp. 283–284), and Unit 8 summary (ar-g10.u8 summary, p. 295) — Unresolved internal code labels exposed to learners

Where:

Unit 6 summary handout (p. 227): "s20, s21, s23, s25".

Unit 7 summary handout (p. 261): "11 as-sayyidu l-mudiru -muhtaramu, 12 tahiyyatan tayyibatan wa-ba'du" (l1/l2 rendered as 11/12 without explanation).

Unit 8 Lesson 30 Step 3 (p. 270): "The Arabic is s5".

Unit 8 Lesson 32 Step 3 (p. 280): "Use the lamp card, s10."

Unit 8 investigation (pp. 283–284): "s1", "s10", "s3", "s2", "s5", "e1".

Unit 8 summary handout (p. 295): "the lamp (s1), the box (s3), the map (s2) and the sand clock (e1)."

Problem: Learners cannot look up internal YAML IDs like s1–s25, e1, or l1/l2 inside the lessons (same pattern as AR10-04 and AR10-09).

Fix: Replace all bare internal IDs with the full sentence/transliteration or a plain-English label (e.g., "the lamp card", "the sand clock card").

AR10-19 | Medium | Unit 7, Lesson 26 (ar-g10.u7.126, p. 235) — Wrong Arabic consonant in [Arabic text] and [Arabic text]

Where: Lesson 26 Step 2 table (p. 235).

Problem: The table prints [Arabic text] and [Arabic text] (with nūn) instead of [Arabic text] and [Arabic text] (with tāʾ). The prose right below it spells it correctly ([Arabic text], though with a damma on [Arabic text] instead of fatha [Arabic text]).

Fix: Change both table entries to [Arabic text] and [Arabic text], and normalize [Arabic text] → [Arabic text] in prose.

AR10-20 | Medium | Unit 7, Lesson 28 (ar-g10.u7.128, p. 245) — vasurruna typo in transliteration

Where: Lesson 28 Step 2 prose (p. 245).

Problem: Prints )vasurruna an nad'uwakum ila I-ma'ridi) with a v instead of y (yasurruna).

Fix: Replace vasurruna with yasurruna (and I-ma'ridi with l-ma'ridi).

AR10-21 | Medium | Unit 7 check A (ar-g10.u7 check A, p. 252) & Unit 7 check B (ar-g10.u7 check B, p. 256) — Duplicated transliteration strings in Q2

Where: Unit 7 check A Q2 (p. 252) and Unit 7 check B Q2 (p. 256).

Problem:

Check A Q2 prints (arju an tukhbiruni bil-maw'idi l-munasibi( twice in a row.

Check B Q2 prints (tahiyyatan tayyibatan wa-ba'du) twice in a row.

Fix: Remove the duplicate parenthetical transliteration in both questions.

AR10-22 | Medium | Units 6–8, Exhibition, Podcast, and Vocabulary — Continued I/l optical confusion and dropped l- in transliteration

Where: Pervasive across PDF pp. 218–332 (e.g., I-mu'allimuna, I-mu'allimina, I-mu'allimayni, I-mathafi, I-ma'ridi, I-kharitatu, I-bitaqata, I-qa'ata, I-mudiru, I-muhtaramu, inna -misbaha, wada'a -'amilu -misbaha, babu mathafi).

Problem: Same systematic issue as AR10-10: lowercase l is frequently swapped with capital I or dropped altogether.

Fix: Run a global normalization pass over the YAML transliteration fields so l- is always lowercase l.

Low

AR10-23 | Low | Unit 6 check A Q2 (ar-g10.u6 check A, p. 218) — Vowel mismatch in kanal-mathafu

Where: Unit 6 check A Q2 prompt (p. 218).

Problem: Arabic shows [Arabic text] (with damma on [Arabic text]), while transliteration says kanal-mathafu (with a). In Unit 6 Lesson 22 and elsewhere, the course teaches mathaf ([Arabic text]).

Fix: Standardize to [Arabic text] (kana l-mathafu).

AR10-24 | Low | Unit 7 Lesson 27 (ar-g10.u7.127, p. 240) & Unit 7 investigation (p. 250) — Hamzat al-wasl marked with hamza in [Arabic text]

Where: Lesson 27 Step 2 table and prose (p. 240), and Unit 7 investigation table (p. 250).

Problem: Prints [Arabic text] (with an explicit hamza below the alif) instead of [Arabic text] (hamzat al-wasl, since Form VIII verbal nouns take waṣl).

Fix: Update to [Arabic text].

AR10-25 | Low | Course-wide — Minor RTL/LTR parenthesis reversals

Where: Throughout pp. 218–301 (e.g., )kanal-mathafu mughlaqan), )hadhihi saatun..., )hadha huwa l-misbahu Illadhi...).

Problem: Same bidirectional rendering issue as AR10-16.

Fix: Wrap inline Arabic in <span dir="rtl" lang="ar">...</span> and transliterations in <span dir="ltr">...</span>.

Summary of part 3 severity counts

Critical: 0

High: 1 (AR10-17)

Medium: 5 (AR10-18 to AR10-22)

Low: 3 (AR10-23 to AR10-25)

Final full-course totals (parts 1–3, all 332 pages read)

Critical: 0

High: 3 (AR10-01, AR10-08, AR10-17)

Medium: 14

Low: 8

Status: Not approved (pre-human draft review complete; requires YAML/RTL cleanup and Arabic teacher/scholar review before publication).

## Check of the changed text, in the same chat (the first file was cut off; the rest was sent separately)

Gemini said

The major revisions—switching to standard case terminology (nominative, accusative, genitive), introducing tanwīn, properly handling passive subjects and prepositional predicates, clarifying allātī vs. allatī and alladhīna (mixed/male groups), and adding the ʾiḍāfa definiteness and dual/plural nūn-drop rules—are all accurately reflected in the diff.

Below are the remaining errors and new inconsistencies introduced in the new (+) lines. (This is a strict pre-review check, not an approval.)

High Severity

Truncated diff / unverified remainder: The diff cuts off mid-file inside units/u6.yaml at line 172 (ar-g10.u6.cb.2 / feedback: Yes. kāna means was.). Any changes after that point—including the rest of u6.yaml, u7.yaml, u8.yaml, and the course vocabulary/sentence files (such as the newly referenced {w:s26}–{w:s30}, {w:l9}, {w:l10}, kanat, alladhayni, allatani, allatayni)—are not in the attached file and could not be checked.

Medium Severity

Missing macrons on tanwīn and alladhī / allatī in new text:

tanwin appears without the macron in l17.yaml, l18.yaml, l19.yaml, l20.yaml, l31.yaml, and u5.yaml, whereas l13.yaml and u4.yaml consistently use tanwīn.

l05.yaml (paper.text) introduces hadhihi instead of hādhihi (compare l29.yaml, which correctly uses hādhihi).

l05.yaml (read and recall) and l08.yaml (read, try, paper) keep -ha without the macron while writing rasamahā, yastaʿmiluhā, and ummuhā with it. Similarly, l20.yaml writes bi- while l27.yaml writes biqabūli (no hyphen) and l20.yaml/l26.yaml write bi-al-ʿarabiyyati / bi-al-mawʿidi (hyphenated).

Inconsistent Arabic transliteration of al- with sun letters vs. course rule: l01.yaml adds the note: "The course writes al- as it is spelled." However, in l25.yaml (recall.r2) the unchanged line still asks about wa-ba'du without ʿ, and l28.yaml (recall.r2) / l29.yaml (read) / l01.yaml (read) still mix plain and diacriticized forms in the same context (e.g., l01.yaml line 52 uses {w:alladhi} next to alladhī in line 54; l22.yaml read uses kāna alongside kana keys; l27.yaml writes biqabūli while the rest of the course uses bi-).

Imprecise wording on tanwīn:

l13.yaml (read): "It is -un when the noun has tanwīn, the n sound, written as a doubled vowel mark rather than the letter nūn. Tanwīn usually goes with indefinite nouns, but it is not a sure sign of them." That is accurate for proper names like Muḥammadun. However, l17.yaml (read), l18.yaml (recall), u4.yaml (summary_points, checks), and u5.yaml (summary_points) revert to treating tanwīn as a clean two-column opposite of definite (definite vs. with tanwīn), which blurs the distinction for a learner who just read that tanwīn is not a sure sign of indefiniteness.

Low Severity

Residual "doer" / "job" / "relative word" terms:

l24.yaml (example.moves): Label still says Doer, while the rest of the lesson was updated to Subject.

l24.yaml (paper.text): Says "what job the pair does" instead of "what case" / "what role".

l31.yaml (read and paper.text): Uses job (name its job, then its ending, write its job and case), which is fine alongside case, though the lesson outcome and l16.yaml shifted to grammatical role.

u1.yaml (example.moves): Redundant parenthetical allatī (allatī). left over from replacing llati (allati).

l01.yaml (read) and u1.yaml (summary_points): Notice that l01.yaml updated term to relative pronoun and relative clause, and u1.yaml updated alladhī to "word 4 of verse 96:1, counting after the opening line", which is accurate. No factual error there.

Gemini said

Below are the remaining errors and inconsistencies found in units/u6.yaml, units/u7.yaml, units/u8.yaml, and vocabulary.yaml. This is a strict pre-review check, not an approval.

Medium Severity

Residual "job" wording instead of "case" / "grammatical role" in u6.yaml and u8.yaml:

u6.yaml (investigation.sheet criteria): "Each reason names inna, kāna or the job of the word." (Wait: the next line says "chosen by the case the job needs", which is fine, though u6.yaml self_check still says "I asked what job the word does" and u6.yaml ar-g10.u6.cb.4 feedback says "-ayni is for the other two jobs" rather than "accusative and genitive".)

u8.yaml (ar-g10.u8.cb.1 feedback): "Its case follows its own job; the second noun is genitive." (Accurate, though mixed with u8.yaml ar-g10.u8.cb.1 options still mentioning "no tanwīn" correctly.)

Outdated "subject form" label left in vocabulary.yaml:

Entry alladhani (line 16) still defines the meaning as "who, which (two masculine, subject form)", while the newly added entries alladhayni, allatani, and allatayni (lines 419–433) all use the updated case terminology ("nominative", "accusative or genitive").

Imprecise alladhīna gloss in vocabulary.yaml:

Entry alladhina (line 21) says "who (a group of people)" without noting that in Standard Arabic it is used for a masculine or mixed group (contrast with allātī right below it, which specifies "a group of women or girls").

Low Severity

Inconsistent punctuation / capitalization / phrasing:

u6.yaml (ar-g10.u6.cb.3 feedback): Writes "al-insāna, man, is who is taught, and mā, that which he knew not, is what is taught" without quotes or italics around the English glosses man and that which he knew not, making the English word man easy to misread at a glance.

u7.yaml (ar-g10.u7.cb.3 options & feedback): Similarly leaves that which unquoted in prose ("that which follows man; allatī follows yesterday", "man is who is taught, not what that which describes"), which creates awkward double-function-word reading ("what that which describes").

vocabulary.yaml (s26–s30 and l9–l12): l12 ("[Arabic text]") transliterates maryamu with a lowercase m instead of Maryamu, unlike the rest of the proper names in the course.

u7.yaml (investigation.entries): Lists l1, l11, l2, l3, l4, l5, l6, l12 with no trailing explanation of the l11 (subject) and l12 (closing) numbering jump, which is fine for internal IDs but slightly opaque for anyone reading the handout.

ar-g10-changes-rest.txt

Logged as G-F01 to G-F05 (the points of the two follow-up answers).

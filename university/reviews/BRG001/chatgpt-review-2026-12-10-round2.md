# BRG001 — Arabic script and pronunciation: Round 2 review findings

**Open Islamic Education · Optional entry bridge · 12 December 2026**

## Review coverage and limits

- Source: `BRG001-review.pdf` (206 physical PDF pages), same English draft as round 1; comparison file: `BRG001-review-findings.md` (BRG001-001–077).
- Full extracted-text pass in this round: lessons **5.4 (pp. 130–135), 6.1 (136–141), 6.2 (142–147), 6.3 (148–152), 6.4 (153–158), 7.1 (159–164), 7.2 (165–170), 7.3 (171–176), 7.4 (177–182), 8.1 (183–188), 8.2 (189–194), 8.3 (195–200), 8.4 (201–206)**. Teaching paragraphs, tables, exercise prompts, keyed answers, feedback, rubrics, model answers, summaries and cards were read through the extracted layout text. Selected rendered pages were used to check potentially misleading Arabic extraction (including p. 154). The 13 target lessons were all covered; the visual glyph-by-glyph and font-level audit remains selective, not a complete visual inspection of every page. No claim is made that every Arabic codepoint in the original Markdown has been verified.
- Earlier lessons 1.1–5.3 were consulted only when required to resolve a cross-reference or duplicate; they were not re-reviewed in full. Full cited textbook editions, live interactive behavior, source Markdown, site fonts, and the frozen Tanzil dataset were not examined. Citation checking is targeted, not exhaustive; the PDF cannot show whether an implementation renders or grades correctly. PDF text extraction can reverse Arabic or introduce apparent spaces, so such artifacts are not treated as source errors without supporting evidence.
- Only new findings are listed; previously identified root issues (e.g. broad notation mergers, unavailable sound models, incorrect textbook unit locators, general joining rules, incomplete final assessment, final vowel convention and syllable algorithm) are intentionally not re-numbered. New distinct manifestations are included when they require a separate correction, rather than merely repeating a prior issue. All page references use 1-based physical PDF pages.

**New findings: 27 — 2 high, 13 medium, 12 low, 0 critical.** Severity is editorial: high = material teaching/attribution error; medium = substantive correction; low = localized clarification. No release decision is implied.

Categories: (1) factual claims; (2) citations, names, dates, numbers; (3) attributions; (4) adult beginner pedagogy, accessibility, Arabic examples and notation; (5) Sunni scholarly framing and boundaries. Findings may span categories.

## Boundary checks

- **Certification/ijāza:** no new claim of a degree, credit, licence, ijāza or Qur’an-recitation certification found. The unit’s readiness check is advisory; new scoring issues below do not constitute credential claims.
- **Fatwas:** no religious ruling or fatwa in the museum’s own voice identified in the 13 target lessons. The Ibn al-Jazarī excerpt is a labelled paraphrase of a non-Qur’anic scholarly primer, not a verse translation or a fatwa.
- **Sunni framing:** no sectarian polemic identified. The new specific attribution concern is the relation between modern phonetic voicing and the classical jahr/hams categories (R2-001). The earlier distinction between modern emphatics and traditional istiʿlāʾ remains necessary, but is not re-listed.
- **Qur’an text and English verse renderings:** no intentional complete Qur’anic verse or verse rendering identified in the target lessons. Ordinary lexical items and isolated alphabet letters can coincide with Qur’anic vocabulary or isolated-letter verses; context matters. I did not compare every practice string against the frozen Tanzil corpus, so accidental complete-verse matches are not independently ruled out. No typed verses or verse renderings are proposed in this report.
- **Autonomous text-based learning:** all fixes retain the programme’s self-paced, non-accredited model. Pronunciation attempts remain optional/unverified; the proposed assessed tasks are written. No additional approval gate or staffing dependency is proposed.

## Targeted reference verification

A. Ibn al-Jazarī, *al-Muqaddima al-Jazariyya*, ṣifāt section, lines 19–20: https://maqraah.net/corpus/matn/jazariyya/?lang=en ; Arabic transcription: https://ar.wikisource.org/wiki/الجزرية . Numbering varies between editions. These lines support the specific traditional classification in R2-001; the modern phonetic distinction is not attributed to the poem.

B. Dictionaries of the Scots Language, phonetic comparison, §73: https://dsl.ac.uk/about-scots/the-scots-language/phonetic-comparison-between-modern-scots-and-modern-standard-english/ . The course's own earlier loch example also supplies internal evidence.

C. Charles A. Ferguson, “The Emphatic l in Arabic,” *Language* 32 (1956), 446–452, DOI https://doi.org/10.2307/410565 . The article documents the presence of the emphatic lateral; the precise phonological analysis varies by variety and author. The proposed beginner correction does not require resolving that analysis.

D. Unicode Standard 17.0, chapter 9, §9.2.3, figure 9-8: https://unicode.org/versions/Unicode17.0.0/core-spec/chapter-9/ ; W3C Arabic and Persian Layout Requirements §4.2.6: https://www.w3.org/TR/alreq/#h_ligatures . The Unicode specification explicitly discusses the differing component arrangement in the two ligature traditions.

E. Unicode Arabic names list, U+0652/U+06E1: https://www.unicode.org/Public/UCD/latest/charts/nameslist/0600/ ; Arabic Mark Rendering, alternate sukūn forms: https://www.unicode.org/reports/tr53/ . These sources confirm variation in sign rendering, not a requirement to teach Qur’anic orthography.

The first-round bibliographic and locator checks remain applicable. No additional incorrect publication date or author name was confirmed in this pass. The new issues chiefly concern factual accuracy, attribution and pedagogy rather than fresh bibliographic metadata errors.

## New findings

### Module 5

#### BRG001-R2-001 — Traditional jahr/hams is not modern phonetic voicing

- **Location:** 5.4, p. 133, Read the source → What it does not show
- **Category:** 1, 3, 5
- **Severity:** high
- **Description:** The claim that the idea of which sounds use the voice comes from the same tradition in other terms invites a false equivalence with jahr/hams. Ibn al-Jazarī classifies qāf and hamza among the letters outside his ten hams letters, whereas the modern phonetic targets /q/ and /ʔ/ are not voiced stops. This is a specific attribution problem beyond round 1’s articulation-map correction (048).
- **Proposed fix:** Attribute the modern vocal-fold vibration contrast only to modern phonetics. If mentioning the traditional classification at all, explain that jahr/hams describe breath-flow properties in the recitation tradition and do not map one-to-one onto modern voiced/voiceless labels. See Ibn al-Jazarī, ṣifāt lines 19–20, reference A below. No recitation exercise is needed.

#### BRG001-R2-002 — English-variety generalization excludes learners who already have khāʾ-like sounds

- **Location:** 5.4, pp. 130, 132; 8.4, pp. 202, 206
- **Category:** 1, 4
- **Severity:** low
- **Description:** The opening says all five sounds are ones English speakers never make in their own language. This is inconsistent with 3.1’s Scottish loch example; some varieties and loanword pronunciations use [x]. Round 1 item 072 addressed hamza, not this separate khāʾ claim.
- **Proposed fix:** Say these sounds may be unfamiliar to speakers of many English varieties; some already use a velar fricative in words such as loch. Use the learner’s actual language background rather than claiming universal absence. Reference B.

#### BRG001-R2-003 — The pronunciation checkpoint omits qāf

- **Location:** 5.4, p. 132, Checkpoints and rubric
- **Category:** 4
- **Severity:** medium
- **Description:** Five target sounds are listed, but the Sounds checkpoint addresses only the two voiced/voiceless pairs. A learner replacing every qāf with kāf can satisfy that particular checkpoint, although the worked example explicitly treats that substitution as central.
- **Proposed fix:** Make the written self-check cover all three contrasts, including qāf vs kāf by place and stop identity. Include a keyed qāf/kāf identification item and record pronunciation attempts as unverified, consistent with round 1 item 001.

### Module 6

#### BRG001-R2-004 — Lām is presented as invariably clear

- **Location:** 6.1, p. 137, Lam: shape and sound; pp. 139–141 q4, model, summary, cards
- **Category:** 1, 4
- **Severity:** low
- **Description:** The course tells learners to keep every lām light, never like the dark l of full. The ordinary plain /l/ is an appropriate starting target, but Arabic has emphatic/velarized lateral realizations, notably in the divine name Allāh and in some phonetic contexts and varieties. This is about the modern language target, not the traditional conditional tafkhīm correction already made in round 1 item 010.
- **Proposed fix:** Qualify the exercise: for the ordinary plain lām in these examples, aim for a clear lateral [l]; other realizations exist and are outside this bridge. Do not teach a religious pronunciation rule. Reference C.

#### BRG001-R2-005 — A static glyph cannot tell a novice its stroke direction

- **Location:** 6.2, p. 143, Mim: a small loop
- **Category:** 4
- **Severity:** medium
- **Description:** The instruction to draw mīm clockwise or anticlockwise as the printed model shows gives no method for determining movement direction from a static printed outline. The learner cannot check which movement was followed.
- **Proposed fix:** Select one consistent handwriting model and add numbered stroke arrows and entry/exit points for the isolated, initial, medial and final variants. Explain that other styles can use different ductus. Keep the comparison visual and self-contained.

#### BRG001-R2-006 — Wrong hāʾ form identified in dhahab

- **Location:** 6.2, p. 144, Read the source → What it shows
- **Category:** 1, 4
- **Severity:** high
- **Description:** The commentary identifies hāʾ in ذَهَب (gold) as the middle form. It is the middle letter in spelling, but dhāl does not join forward, so ه has the initial/left-joining glyph هـ, joining only the following bāʾ. This directly contradicts the course’s joining rules and is a new wrong example distinct from round 1 item 051.
- **Proposed fix:** Correct the commentary: “hāʾ is the second letter; after non-joining dhāl it uses its initial joining form.” Contrast ذَهَب with فَهِمَ, in which hāʾ actually joins on both sides. Update any linked identification task.

#### BRG001-R2-007 — No actual word tests the final consonantal /h/ being taught

- **Location:** 6.2, pp. 144–147, final hāʾ explanation, example list and q6
- **Category:** 4
- **Severity:** medium
- **Description:** The text teaches final hāʾ with no following vowel, yet the example ending in hāʾ is كَرِهَ (kariha), whose final hāʾ carries a fatḥa. It cannot demonstrate the claimed word-final consonant /h/. Round 1 item 051 identified the different omission of a joined final glyph.
- **Proposed fix:** Add a clearly marked pause-form word ending in /h/, e.g. وَجْه (wajh, face), as a labelled preview of sukūn or after lesson 7.2. Distinguish final /h/ from /ha/ and make the written comparison explicit; do not claim an auditory outcome is verified.

#### BRG001-R2-008 — Hamza position is not a complete vowel key

- **Location:** 6.3, pp. 149, 150, 152, Key idea, worked example and summary
- **Category:** 1, 4
- **Severity:** medium
- **Description:** The detailed table correctly says hamza above alif can represent a or u, yet the summary says that in unmarked text its place tells the first vowel. Above alone does not decide whether a or u is intended. This is a different defect from round 1 item 053’s madda, waṣl and alphabet-count issues.
- **Proposed fix:** State that in the simple initial hamzat al-qaṭʿ examples إ signals i, while أ without a vowel mark leaves a/u ambiguous. Add a written ambiguity question; use the vowel mark or lexical context to distinguish the latter. Do not imply all words can be decoded from unvowelled seats.

#### BRG001-R2-009 — Holding glottal closure is an unnecessary practice instruction

- **Location:** 6.3, p. 149, What the hamza is → step 2
- **Category:** 4
- **Severity:** medium
- **Description:** The learner is told to stop the air in the throat and hold it. A glottal stop is a brief closure; sustained breath-holding is unnecessary to demonstrate it. Unlike the ḥāʾ/ʿayn exercises covered in round 1, this is a separate instruction specifically for hamza.
- **Proposed fix:** Use a naturally brief interruption in uh-oh and a gentle restart into a vowel. Remove “Hold it”; discourage forceful closure or prolonged breath-holding. A written comparison of closure versus airflow is sufficient for the assessed skill.

#### BRG001-R2-010 — Lām-alif component orientation is style-dependent

- **Location:** 6.4, pp. 154, 157, ligature explanation, q6 model and Common mistakes
- **Category:** 1, 4
- **Severity:** medium
- **Description:** The text identifies the right stroke as lām and the left stroke as alif without qualification. This holds in predominant Ḥafṣ-style rendering, but the al-Dānī style used in parts of North Africa reverses the visual components while retaining the logical letter order. The earlier report dealt with reading the ligature, not this visual exception.
- **Proposed fix:** Say that this is the arrangement in the displayed teaching style. In all cases decode the logical sequence lām then alif, not the physical component positions as an invariant rule. Provide a recognition-only note on the alternative style. See Unicode chapter 9 §9.2.3, reference D.

### Module 7

#### BRG001-R2-011 — Direction reversal and uncontrolled random practice

- **Location:** 7.1, p. 161, Through the whole alphabet; This module’s practice
- **Category:** 4
- **Severity:** low
- **Description:** The learner is told to read the vowel row backwards from the left, and to construct a 60-syllable set by random selection. Reversed traversal can undermine the unit’s established right-to-left scanning habit; self-selected items may omit difficult letters and do not guarantee coverage. This is a practice-design issue rather than the missing final assessment package.
- **Proposed fix:** Use a pre-shuffled right-to-left row or isolated cards, not a reversed scanning direction. Supply a balanced written drill of 60 items with a separate unambiguous key and deliberate coverage of difficult letters and all three vowels; let learners repeat missed items.

#### BRG001-R2-012 — Incorrect statement about prior learning

- **Location:** 7.2, p. 165, Why this matters
- **Category:** 1, 4
- **Severity:** low
- **Description:** The introduction says every syllable previously read ended in a vowel. Earlier lessons explicitly read nouns ending in consonants, e.g. bāb, qalam, ṭarīq and ʾab, and 4.4 even introduces a sukūn in a practice word. This misstates the learning sequence.
- **Proposed fix:** Say that learners have already encountered bare final consonants and an occasional preview of sukūn, but now learn the sign systematically, including closed syllables inside words.

#### BRG001-R2-013 — Alternative sukūn shape is acknowledged but not usable in the checks

- **Location:** 7.2, pp. 166, 168–170, sukūn explanation, q1 and cards
- **Category:** 1, 4
- **Severity:** low
- **Description:** The lesson briefly describes a noncircular variant, yet its classification, common-mistake correction and cards define sukūn only by a plain circle. A learner encountering the alternative shape receives no recognition model. The shape is a font/orthography convention, not a universal necessary property of the sign.
- **Proposed fix:** Show the standard circle and a labelled dotless-head variant (isolated marks only), noting that some Qur’anic annotation signs have different functions and are outside the unit. Use a recognition question keyed by sign meaning, not circle geometry. Unicode U+0652 and U+06E1, reference E.

#### BRG001-R2-014 — The example diagnoses the wrong vowel error

- **Location:** 7.2, p. 169, Common mistakes, first item
- **Category:** 1, 4
- **Severity:** medium
- **Description:** The course identifies saying maktaba for maktab as adding a vowel to a letter with sukūn. In the stated reading mak-ta-ba the internal kāf still has no vowel; the extra a comes after final bāʾ. The example does not illustrate the error it claims to diagnose.
- **Proposed fix:** For ignoring the internal sukūn, use ma-ka-tab (extra a after kāf) contrasted with mak-tab. Treat mak-ta-ba as a separate departure from the chosen pause-form ending convention. Keep these error labels separate in the answer key.

#### BRG001-R2-015 — Unsupported probability of misreading

- **Location:** 7.3, p. 171, Why this matters
- **Category:** 1, 4
- **Severity:** low
- **Description:** The assertion that a reader guessing from the shared consonant skeleton will be wrong two times out of three assumes three equiprobable words, random choices and no context. Neither the distribution nor the chance model is supplied.
- **Proposed fix:** Replace the probability with a factual statement that the same unmarked consonant string can represent several words and a guessed reading may be wrong. The three marked examples suffice.

#### BRG001-R2-016 — Inconsistent rereading instructions

- **Location:** 7.3, p. 174, What it shows; pp. 175–176, Common mistakes and Summary
- **Category:** 4
- **Severity:** low
- **Description:** The summary says to reread a hesitation “at once”, while teaching, common mistakes and the review card say to finish the list before returning. A complete beginner is given two incompatible default procedures.
- **Proposed fix:** Specify a single default, such as finish a short set, then immediately review its marked items. Allow immediate correction during an untimed accuracy drill and optional breaks. Align the summary and card.

#### BRG001-R2-017 — Question-mark annotation can be mistaken for an Arabic mark

- **Location:** 7.4, p. 178, Writing from what you hear, last paragraph; pp. 181–182, review card and Common mistakes
- **Category:** 4
- **Severity:** low
- **Description:** Learners are instructed to put a small question mark above the uncertain letter, exactly where dots, fatḥa, ḍamma and sukūn belong. That can obscure the very mark being checked.
- **Proposed fix:** Use a margin note or a separate numbered uncertainty column, not an extra mark above an Arabic glyph. Allow “not sure” without guessing and show how an unanswered item is recorded.

#### BRG001-R2-018 — The claimed contrast coverage is weaker at the word level

- **Location:** 7.4, p. 179, dictation list and explanation
- **Category:** 4
- **Severity:** medium
- **Description:** The ten-word list is described as built from the common confusion pairs, but only qalb/kalb is an explicit minimal pair. Most of the other target contrasts are represented by one word, or by unrelated words differing in several segments. The syllable list contains pairs but cannot substitute for controlled word-level contrasts.
- **Proposed fix:** For the written transcription replacement, give balanced matched pairs with only one target contrast changed, or label the existing list as mixed review. Keep a separate key and tag each item by the contrast it tests. Do not infer auditory discrimination from this text-based exercise.

#### BRG001-R2-019 — The model’s remedial plan drops one of its own identified confusions

- **Location:** 7.4, p. 181, q6 model
- **Category:** 4
- **Severity:** low
- **Description:** The example reports two sīn/ṣād substitutions and one tāʾ/ṭāʾ substitution, but the three-line plan addresses only sīn/ṣād, the two h sounds and sukūn. It never addresses the reported tāʾ/ṭāʾ error.
- **Proposed fix:** Include both emphatic contrasts in the first line (or allow four lines), and link each diagnosed error to a corresponding written practice item.

### Module 8

#### BRG001-R2-020 — Subjective shape-change ranking is treated as a fact

- **Location:** 8.1, pp. 185–188, change-most table, q2, cards
- **Category:** 1, 4
- **Severity:** low
- **Description:** The course claims light hāʾ changes most, calls one subset the source of most medial-form errors, and awards a single correct answer for the maximum. No criterion for measuring shape change or learner-error data is supplied. The distinction between four joining contexts and two body shapes is already addressed in round 1.
- **Proposed fix:** Use observable tasks instead: identify the four hāʾ forms and match changed shapes to letters. Describe some forms as noticeably different in this typeface without ranking all letters or claiming error-frequency data.

#### BRG001-R2-021 — Rubrics assume the learner must have errors

- **Location:** 8.1, p. 187, q6; 7.4, p. 181, q6; 8.3, p. 199, q6
- **Category:** 4
- **Severity:** medium
- **Description:** 8.1 requires naming forms that were wrong; 7.4 requires at least two confused pairs; 8.3 requires a pattern of errors. A learner with zero errors or only one confusion cannot meet these criteria honestly. This is distinct from round 1 item 076’s word-count concern.
- **Proposed fix:** Allow zero errors and zero or one confusion as valid outcomes. For a clean check, ask for the evidence and a maintenance/transfer plan; if there are errors, ask for the actual number and target patterns, with no invented minimum.

#### BRG001-R2-022 — Baseline rule omits isolated and some medial descenders

- **Location:** 8.2, p. 191, Copying neatly on the line
- **Category:** 1, 4
- **Severity:** medium
- **Description:** The list says only certain “end forms” descend, but the course’s own 8.1 chart and earlier lessons show descenders in isolated forms too (e.g. nūn, qāf and jīm). It also overlooks the medial mīm variation that 6.2 explicitly describes as sometimes dipping below the line.
- **Proposed fix:** Use a labelled baseline illustration for both isolated and connected contexts in the selected handwriting style. Treat shape proportions and baseline attachment as style-dependent. Do not mark normal descenders as faults.

#### BRG001-R2-023 — The body-only writing model already has dots

- **Location:** 8.2, p. 192, Worked example, step 6
- **Category:** 4
- **Severity:** low
- **Description:** The step instructs learners to write the bodies, and illustrates the joined qāf/tāʾ marbūṭa group as قة, already dotted, before saying to add two dots to each. This does not actually show the prescribed intermediate step.
- **Proposed fix:** Label قة as the completed dotted segment or provide a genuine numbered-stroke undotted outline followed by its dotted result. Avoid using unrelated dotless Unicode letters as though they were the correct underlying graphemes.

#### BRG001-R2-024 — A line number is not a reliable diagnosis of which module to revisit

- **Location:** 8.3, p. 196, line-to-module guidance; p. 200, final review card
- **Category:** 4
- **Severity:** medium
- **Description:** The explanation maps lines of the 60-word page onto modules and tells learners the line with the most differences identifies the module to revisit. There are ten lines for eight modules, and line 6 combines ṭāʾ, ẓāʾ, ʿayn, ghayn and ṣād. The worked example itself records both module 4 and module 5 errors in that line.
- **Proposed fix:** Tag each word by its relevant features and map actual letter/mark errors to the corresponding lessons. Use line numbers only to locate the practice items; do not infer a single weak module from a line total.

#### BRG001-R2-025 — Slow correct reading is conflated with hesitation

- **Location:** 8.3, pp. 198–200, worked example step 2; q5 and review card
- **Category:** 4
- **Severity:** low
- **Description:** The worked example and q5 categorize a correctly but slowly read word as a hesitation, even without a pause or uncertainty. The review card instead defines hesitation as a correct reading after a pause. Slow deliberate decoding is expected in a beginner bridge.
- **Proposed fix:** Record an observable pause, restart or self-reported uncertainty as a hesitation, if useful. Treat deliberate slow correct decoding as accurate and do not penalize it. Keep speed optional and separate from accuracy.

#### BRG001-R2-026 — The sample readiness items conflate different skill types and error contrasts

- **Location:** 8.4, pp. 202–205, readiness check q1 and q2
- **Category:** 4
- **Severity:** medium
- **Description:** Part 1 promises naming core letters in forms, but q1 includes a two-letter ligature and tāʾ marbūṭa alongside core letters without marking them as a separate recognition preview. Part 2 q2 asks for a multiple-choice reading of ṣaghīr, with a distractor changing both ṣād to sīn and ghayn to khāʾ; another changes ghayn to ʿayn and removes vowel length information. Even a correct answer cannot localize which contrast is secure. This is separate from the round 1 missing assessment bank and denominator problems.
- **Proposed fix:** Separate core-letter recognition from optional additional-sign recognition. Use written single-contrast items with independent keys for ṣ/s, gh/kh, gh/ʿ and ī/i. Label these as decoding checks, not proof of speech production; make the scoring domain explicit.

#### BRG001-R2-027 — Readiness decision omits the guide’s own pronunciation condition

- **Location:** 8.4, p. 205, q5 first scenario and feedback
- **Category:** 4
- **Severity:** medium
- **Description:** The preceding guide requires both numerical scores at or above eight and the recording to distinguish heavy/light and throat sounds most of the time. q5’s first scenario supplies only scores (9,9,8,8) yet marks progression unconditionally correct. Even under the draft’s own rule, the additional evidence is absent.
- **Proposed fix:** Once the check is rewritten as a valid text-only assessment, make every scenario provide all relevant written evidence or explicitly mark an unassessed skill as such. If preserving a separate optional pronunciation reflection, do not use it as an unsupported eligibility gate.

## Suggested correction priority

Correct the specific wrong hāʾ example and the traditional/modern voicing attribution first. Then fix the ambiguous vowel key, style-dependent ligature rule, mismatched sukūn example, and assessment logic; finally revise the practice design and localized feedback. Apply these changes alongside, not in place of, the first-round findings.

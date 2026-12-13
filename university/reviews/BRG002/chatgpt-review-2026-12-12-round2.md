# BRG002 — Reading and note-taking: Round 2 findings (new issues only)

**Source:** `BRG002-review.pdf` (106 pages, 12 December 2026 build).  
**Comparison baseline:** `BRG002-review-findings.md`, findings BRG002-001 to BRG002-100.  
**Programme:** Open Islamic Education; optional, free, autonomous, text-based, non-accredited bridge unit.

## Coverage and limitations

The Round 1 report stated that no lesson had been deliberately sampled only. For this round I revisited the available complete extracted text of every lesson and the specification, comparing the teaching paragraphs, source lists, source passages, examples, all exercise blocks (including options, explanations, rubrics and model answers), summaries and review cards with the 100 existing findings. I also ran a structural check of the choice blocks against the PDF text.

- **Full text pass:** specification pp. 1–9; lessons **1.1, 1.2, 1.3, 1.4** (pp. 10–33); **2.1, 2.2, 2.3, 2.4** (pp. 34–58); **3.1, 3.2, 3.3, 3.4** (pp. 59–82); **4.1, 4.2, 4.3, 4.4** (pp. 83–106). All sixteen were available in full searchable text and revisited; no lesson was confined to a selected excerpt. This is a text-content review, not a claim to have visually inspected every page or collated every line against the original cited books.
- **Selectively reviewed only:** no lesson restricted to selective text coverage. Visual inspection and independent source verification remained selective. The live platform, actual unseen assessment passages and any runtime randomisation/feedback were not available in the PDF. I do not infer implementation failures from the authored option order alone.
- **Deduplication:** a repeated problem already captured by Round 1 is excluded, even when it occurs again in another exercise or card. Where a specific newly identified defect is adjacent to an earlier broad finding, the description explains the distinction. New source checks do not turn every unverified claim into an established error.
- **Fixed constraints:** no human instruction/review recommendations, audio/video, additional approval gates, or credentials. All fixes preserve the founder’s existing editorial process.

## Results

**28 new findings.** Critical: 0; high: 3; medium: 18; low: 7.

| Category | New findings |
|---|---:|
| 1. Factual claims, including learning research | 3 |
| 2. Citations, dates, names, numbers | 3 |
| 3. Misattributions | 1 |
| 4. Adult continuing-education practice | 18 |
| 5. Sunni scholarly material and boundaries | 3 |
| **Total** | **28** |


Severity scale follows Round 1. Conditional findings are identified as such; evidence of a source-order vulnerability does not establish the runtime behaviour.

## Boundary checks (whole-unit recheck)

| Boundary | Round 2 result |
|---|---|
| Independent hadith gradings | No new explicit grading of an individual hadith found. A new loss of a qualification in the 2.3 model is reported below; the broader chain-strength defect remains in Round 1. |
| Fatwas or own-voice religious rulings | No new direct fatwa identified. The waqf-law generalisations were already recorded in Round 1 and are not duplicated. |
| New authoritative interpretation | No new authoritative Qur’an or hadith interpretation found. Historical explanation of a classical saying is not itself a new fatwa or authoritative exegesis. |
| Typed Qur’an text | None identified. The Arabic saying in 3.1 is not a Qur’an verse. |
| English renderings of Qur’an verses | None identified. The compilation preview describes history, not the wording or translation of verses. |
| Sunni frame, other views labelled, no sectarian polemic | No new polemic or unlabelled sectarian doctrine identified. New historical-context and model-fidelity issues appear in 2.3, 2.4 and 4.3. |
| Accreditation, credentials and autonomous delivery | No new credential promise found. Existing teacher/submission references were already reported in Round 1. No new release or admission gate is recommended. |

## Findings

### BRG002-R2-001

- **Location:** Course specification, pp. 2, 8–9; BRG002.O5 and final blueprint
- **Category:** 4 — Adult continuing-education practice
- **Severity:** medium
- **Description:** O5 requires creation of a realistic weekly routine including reading, note-making and review. The final assessment description instead asks for a small review schedule; a set of return dates alone does not demonstrate creation of a weekly routine. The blueprint nonetheless assigns O5 10% at create level. This is an alignment issue separate from the absent assessment passages in Round 1.
- **Proposed fix:** Include a short weekly-plan task with realistic available time, new study, note-making, review and contingency; or revise the blueprint so the final checks only the outcomes it actually samples and identify where O5 is self-assessed.

### BRG002-R2-002

- **Location:** Course specification, p. 8, authentic task and rubric
- **Category:** 4 — Adult continuing-education practice
- **Severity:** medium
- **Description:** The instruction says there is no single right answer to any part. A summary may have multiple valid phrasings, but the passage’s claims, quotation fidelity, and whether an answer has been added or changed are objectively checkable. The wording may encourage a beginner to accept a materially inaccurate summary as personal variation.
- **Proposed fix:** Distinguish open choices (layout, schedule, phrasing) from source-constrained criteria (faithfulness, accurate quotation, complete attribution and correct cue answers). Give exemplars of different acceptable summaries and examples of objectively incorrect ones.

### BRG002-R2-003

- **Location:** Course specification, pp. 2, 9; entry assumptions
- **Category:** 4 — Adult continuing-education practice
- **Severity:** medium
- **Description:** The unit has no prerequisites and expressly does not teach English, yet immediately expects reading several hundred words of English historical exposition and handling abstract academic terms. A learner referred by the diagnostic may not distinguish a study-method difficulty from an unfamiliar instructional language.
- **Proposed fix:** State in plain language what basic reading ability the unit assumes; offer an optional short untimed sample paragraph with a worked self-check, and explain that learners may use a supported language edition or shorter chunks. Do not turn the bridge into a mandatory admission requirement.

### BRG002-R2-004

- **Location:** All modules, choice exercise source blocks (pp. 10–105)
- **Category:** 4 — Adult continuing-education practice
- **Severity:** high
- **Description:** All 67 choice blocks in the supplied source have the correct answer as the FIRST listed option. This is a concrete positional cue distinct from Round 1’s observation about weak distractors. A learner could select the first answer without reading any question if the delivery layer retains the order. The PDF does not establish whether the website shuffles choices.
- **Proposed fix:** Ensure the renderer randomises choice options independently of correctness and keeps feedback tied to stable option identifiers; if it does not, diversify authored positions. Test keyboard navigation and answer-feedback mapping with shuffled options. Do not mark the live implementation defective until checked.

### BRG002-R2-005

- **Location:** Module 1, 1.1, pp. 11–15; q4 and review cards
- **Category:** 4 — Adult continuing-education practice
- **Severity:** low
- **Description:** The classification forces headings into skimming and an index into looking up as if the tools were exclusive. A heading is often the quickest way to locate a single fact, and an index can reveal the subjects a book covers. A beginner may wrongly infer that using headings for lookup is incorrect.
- **Proposed fix:** Ask which tool is especially useful for a specified goal, not which reading type owns it; add an example in which the same heading serves both purposes. Accept justified alternative classifications.

### BRG002-R2-006

- **Location:** Module 1, 1.1 p. 11; 1.2 p. 17; 1.3 p. 23; 2.3 p. 48; related cards
- **Category:** 3 — Misattributions
- **Severity:** low
- **Description:** Several passages ascribe the advice directly to Adler alone although their bibliographic source is the co-authored 1972 revised edition of How to Read a Book. The original edition was Adler’s; the PDF does not demonstrate which wording derives from that edition or which coauthor supplied the revised treatment. This is not an assertion that Adler did not hold the views.
- **Proposed fix:** Use Adler and Van Doren when describing the jointly cited edition, or explicitly identify and cite the solo edition for a historically specific attribution.

### BRG002-R2-007

- **Location:** Module 1, 1.2, p. 19, Worked example
- **Category:** 4 — Adult continuing-education practice
- **Severity:** medium
- **Description:** The supplied chapter description includes a title, headings and closing, but steps 2 and 4 introduce an opening paragraph and a route map not supplied to the learner. Those steps model inspecting evidence that the learner cannot actually inspect. This undermines the worked example even apart from the absence of external practice materials.
- **Proposed fix:** Include the actual short opening and a textual description of the example map, or say that neither was supplied and model a preview using only available components. Show how to handle missing structural features.

### BRG002-R2-008

- **Location:** Module 1, 1.2, p. 20, q6
- **Category:** 4 — Adult continuing-education practice
- **Severity:** low
- **Description:** The response prompt requests the book/chapter title, sentence and two predictions; its rubric additionally requires how long the preview took. That requirement is not requested in the prompt, although the model includes it.
- **Proposed fix:** Explicitly ask for optional elapsed time as a planning observation, not a success threshold, or remove it from the rubric. Keep prompt, model and self-check aligned.

### BRG002-R2-009

- **Location:** Module 1, 1.3, pp. 22–27, question and answer routine; 1.4 p. 29
- **Category:** 4 — Adult continuing-education practice
- **Severity:** medium
- **Description:** The search-for-answers metaphor and the routine do not provide a step for unexpected evidence, a false premise in a question, or an alternative interpretation. An answered question can be factually wrong if a novice looks only for confirming phrases. This is distinct from Round 1’s warning about selective lookup and yes/no questions.
- **Proposed fix:** Add a fourth diagnostic label such as revise question, or a separate line for evidence that contradicted my expectation. Give a small example where a heading-based prediction is challenged and the learner rewrites the question and answer. Require checking the author’s actual evidence, not merely finding a match.

### BRG002-R2-010

- **Location:** Module 1, 1.4 p. 30, paper practice passage; pp. 31–33; derivatives in 2.4, 3.2, 3.3
- **Category:** 1 — Factual claims, including learning research
- **Severity:** high
- **Description:** A specific chronology missed in Round 1: the source states papermaking became known in Central Asia in the eighth century. Jonathan Bloom himself describes paper as already widely known, and presumably manufactured, in Central Asia before Islam. This is not merely a missing pinpoint reference (Round 1-029); the lesson’s dating of first knowledge of the craft is too late or at least unjustifiably precise. [R2-S1]
- **Proposed fix:** Distinguish pre-Islamic knowledge/use and probable manufacture in Central Asia from the later spread of manufacture into Islamic lands. Preserve the distinction between secure evidence and inferred production, then update the model answers, chronological notes, and paper journey exercise wherever this wording is repeated.

### BRG002-R2-011

- **Location:** Module 1, 1.4, pp. 29, 31–33, q6 workshop record
- **Category:** 4 — Adult continuing-education practice
- **Severity:** medium
- **Description:** Step 7 calls for answers first from memory and then checked. The response prompt/rubric asks only for final questions and answers, and the model shows final answers without indicating what was retrieved before checking. Copying accurate answers directly from the passage can therefore satisfy the published self-check without practising the target procedure.
- **Proposed fix:** Request a brief before/after answer record for at least one question, including any correction or an explicit no change after checking. Make the self-check assess both the recall attempt and final accuracy, without requiring an error.

### BRG002-R2-012

- **Location:** Module 2, 2.1, pp. 35–39, main-idea procedure and worked examples
- **Category:** 4 — Adult continuing-education practice
- **Severity:** medium
- **Description:** The procedure gives no method for deciding between a topic sentence and a conclusion that expresses nearly the same point. In the Baghdad exercise the opening already announces the advantages of the location, while the closing restates them; the teaching labels only the last as the main-idea location. A learner who identifies the point from both sentences has no stated way to record that legitimate observation.
- **Proposed fix:** Teach that an idea may be signalled or restated more than once; accept both opening and closing where justified, and ask the learner to distinguish the broad opening claim from the fuller closing synthesis. This supplements rather than repeats the general one-main-idea criticism in Round 1-032.

### BRG002-R2-013

- **Location:** Module 2, 2.2, p. 41, context-clue table and c1
- **Category:** 4 — Adult continuing-education practice
- **Severity:** medium
- **Description:** The exercise asks for the clue that helps guess a new word without identifying which word is new. For example, the contrast between fierce summer and mild winter could teach either adjective; spices and cloves could be inferred at different levels. The table’s Samarqand-paper contrast does not actually identify a target word either.
- **Proposed fix:** Mark the target vocabulary in text (e.g. target: mild) and ask for a tentative meaning as well as the clue type. Add an explicit confirmation step and accept partial meanings rather than rewarding mere recognition of a clue label.

### BRG002-R2-014

- **Location:** Module 2, 2.2, pp. 42, 44–45, transliteration guidance, q4, Common mistakes
- **Category:** 1 — Factual claims, including learning research
- **Severity:** medium
- **Description:** The warning against thinking a different spelling means a different word is only half the problem. Distinct Arabic terms can also collapse to the same simplified Latin spelling when diacritics are omitted: sūra (a Qur’an chapter) and ṣūra (form/image) may both be rendered sura. The lesson’s lookup advice does not warn against a wrong match. [R2-S2]
- **Proposed fix:** Say variant spellings may represent the same term, but the same plain spelling can also represent distinct terms. Compare the Arabic script, subject context and fuller transliteration before confirming a term; supply a paired example without reproducing Qur’an text.

### BRG002-R2-015

- **Location:** Module 2, 2.2, pp. 43–45, module practice, q1 and q6
- **Category:** 4 — Adult continuing-education practice
- **Severity:** medium
- **Description:** The module practice calls for six terms to be looked up and plain meanings written. q1 supplies six ready-made matches, and q6’s personal list explicitly requests four entries, including unchecked ones. The module never gives a clear completion record for six independently confirmed entries. Round 1-043 noted that matching cannot establish lookup; this is the separate mismatch of the output count and check criterion.
- **Proposed fix:** Use q6 or a follow-on template to collect all six entries, each with a tentative meaning, verified meaning, and source entry. Allow additional entries to remain provisional; distinguish matching practice from completing the lookup objective.

### BRG002-R2-016

- **Location:** Module 2, 2.3, pp. 47, 49, 52, al-Zarnuji source and review card
- **Category:** 2 — Citations, dates, names, numbers
- **Severity:** medium
- **Description:** The listed chapters on perseverance and on asking questions imply a distinct asking-questions chapter, but the available translation’s contents contain no chapter of that name. Asking and dialogue occur within chapter 6, and proper timing of questions appears in chapter 4. The exact assertion about not being ashamed to ask is not pinpointed in this lesson. [R2-S3]
- **Proposed fix:** Cite chapter 5 for perseverance, and the actual passage in chapter 6 or chapter 4 for questioning; verify wording against the edition used. If the no-shame statement is the course’s adaptation, label it as such rather than presenting it as a paraphrase of a specific unlocated sentence.

### BRG002-R2-017

- **Location:** Module 2, 2.3, pp. 49–50, long hadith sentence and Worked example step 3
- **Category:** 5 — Sunni scholarly material and boundaries
- **Severity:** medium
- **Description:** The source explicitly says report reliability was judged not only by wording but also by narrator standing. The first sentence of the model’s simplified version drops the wording side entirely. This is a new paraphrase-fidelity error, separate from Round 1-048’s insufficient chain-strength criterion. The final main idea partly repairs it, but the example of splitting sentences should preserve the relationship.
- **Proposed fix:** Rewrite the first short sentence to preserve both dimensions: critics examined report wording as well as its transmission, and studied narrators. Explain that simplifying syntax must not discard a substantive qualification; keep the example descriptive and do not grade any report.

### BRG002-R2-018

- **Location:** Module 2, 2.4, pp. 55–57, worked Sufism summary and self-check
- **Category:** 5 — Sunni scholarly material and boundaries
- **Severity:** medium
- **Description:** The passage specifically describes al-Junayd’s discipline as tied to the law and a teacher’s guidance. The model summary reduces this to a sober, disciplined path and its audit identifies only the wool etymology as a missing point. For this Sunni-framed source, the law–spiritual practice relationship is an important qualification, not interchangeable with generic discipline. This is separate from the linear historical narrative already flagged in Round 1-054.
- **Proposed fix:** In the model, explicitly retain the link to Islamic law and scholarly guidance as a historical description of al-Junayd’s teaching. In the audit, identify this substantive omission, and omit a less central biographical detail if necessary to meet the summary length.

### BRG002-R2-019

- **Location:** Module 3, 3.1, pp. 60–61, What to note and What to leave out; c1
- **Category:** 4 — Adult continuing-education practice
- **Severity:** medium
- **Description:** The note-selection rule says to keep main ideas, names, terms and questions but has no explicit category for the author’s supporting evidence, contrary evidence, or degree of certainty; the quiz reinforces keeping a single example without considering why the examples differ. Lesson 3.3 later teaches cautions, but evidence selection is not practised here. This is distinct from Round 1-059’s advice about exact wording and already-known items.
- **Proposed fix:** Add an example of a claim accompanied by its main evidence and a contrasting case; show a concise note retaining both. Add the source’s strength of evidence and important limitations to the selection checklist and explain when multiple examples are necessary.

### BRG002-R2-020

- **Location:** Module 3, 3.2, p. 68, worked example, first cue
- **Category:** 4 — Adult continuing-education practice
- **Severity:** low
- **Description:** The supplied passage says Baghdad became a centre for translation, but the model cue asks where translation was centred, inviting the learner to treat Baghdad as the unique centre. The underlying notes also use the singular formulation. This is a small but teachable loss of scope distinct from the House of Wisdom institutional issue in Round 1-020.
- **Proposed fix:** Use “Which city is the focus of this passage, and in what period?” or “What made Baghdad a translation centre?” Preserve the indefinite article and scope in the corresponding note.

### BRG002-R2-021

- **Location:** Module 3, 3.3, pp. 73–74, faulty page commentary
- **Category:** 2 — Citations, dates, names, numbers
- **Severity:** low
- **Description:** The commentary says the sentence about Rabi’a was copied word for word. Comparing it with lesson 2.4 shows that the distinctive clause is copied, but the opening is changed from being remembered in later sources to a direct assertion that she taught it. The lesson correctly identifies the lost caution separately, but inaccurately describes the whole sentence as verbatim.
- **Proposed fix:** Explain that the clause is copied verbatim while the opening attribution is altered. Model two separate repairs: quote or paraphrase the copied clause, and restore the source’s attribution and uncertainty. Do not describe a modified sentence as an exact quotation.

### BRG002-R2-022

- **Location:** Module 3, 3.4, p. 78, Cornell-page checklist; module 4, 4.4 pp. 102–103
- **Category:** 4 — Adult continuing-education practice
- **Severity:** high
- **Description:** Neither checklist explicitly requires checking whether the facts or paraphrases in notes are accurate against the underlying text (apart from retaining cautions). A page can pass every listed check despite swapping dates, misconstruing a definition or silently dropping an important main idea. This is a separate assessment defect from Round 1-082 (checking later recall against potentially faulty notes) and Round 1-093 (thresholds).
- **Proposed fix:** Add a direct source-comparison item: verify meanings, main claims, names, dates, numbers, negations and qualifiers; verify that every cue answer agrees with the source. Show an erroneous but neatly sourced paraphrase and its corrected version. Treat unresolved factual discrepancies as requiring correction irrespective of total yes count.

### BRG002-R2-023

- **Location:** Module 3, 3.4, pp. 80–82, worked and q6 models
- **Category:** 4 — Adult continuing-education practice
- **Severity:** low
- **Description:** The source passage includes the important point that a substantial share of property in some cities was endowed. Both model pages omit it without identifying it as a deliberate selection decision, while including lengthy examples of waqf-funded services. That deprives a beginner of a demonstration of selecting a historical main point rather than a list.
- **Proposed fix:** Retain a short qualified note on the scale of endowments (“some cities; substantial share; no figures here”), or explain why it is excluded for this task. Add a cue that tests the scope qualifier rather than encouraging memorisation of an invented quantity.

### BRG002-R2-024

- **Location:** Module 4, 4.1, pp. 83–88, contrast of free recall and recognition; also the unit’s choice exercises
- **Category:** 1 — Factual claims, including learning research
- **Severity:** medium
- **Description:** The lesson omits the fact that well-designed multiple-choice questions can themselves provide retrieval opportunities and improve retention; recognition is not a single passive mechanism. This creates a conceptual disconnect with the unit’s own heavy use of choice quizzes. Round 1-079 addressed rereading and the false exclusivity claim; the new point is the evidence concerning recognition-format testing. [R2-S4]
- **Proposed fix:** Distinguish passive familiarity from an active attempt to retrieve, including cue-based and multiple-choice formats. Explain why generating an answer before seeing choices is useful for self-diagnosis, but acknowledge benefits of well-designed choice tests with feedback. Do not treat recognition-format quizzes as useless.

### BRG002-R2-025

- **Location:** Module 4, 4.1, pp. 83–84, 88, source list and Going further
- **Category:** 2 — Citations, dates, names, numbers
- **Severity:** low
- **Description:** The illusion-of-knowing discussion is referred to Make It Stick chapters 1 and 2, while the book has a dedicated chapter 5 on illusions of knowing. Chapters 1 and 2 may still discuss the phenomenon; the issue is incomplete navigation, not a claim that they cannot support it. [R2-S5]
- **Proposed fix:** Add chapter 5 and the relevant pages to the source list and Going further reference for metacognitive misjudgment. Retain chapters 1–2 for the broader rereading and retrieval discussion.

### BRG002-R2-026

- **Location:** Module 4, 4.2, pp. 90–93, return-date table and worked example
- **Category:** 4 — Adult continuing-education practice
- **Severity:** medium
- **Description:** The third return is labelled a blank page but directs attention to previously circled cues. If the learner views the circled questions, it is a cued recall test rather than the title-only blank-page procedure taught in 4.1. Both formats are useful, but the schedule does not distinguish the two phases.
- **Proposed fix:** Specify a short free-recall attempt with only the title visible, then a separate targeted cued check of prior misses. Alternatively call the whole third return targeted recall. Check and correct answers after every return, not just the first.

### BRG002-R2-027

- **Location:** Module 4, 4.3, pp. 95–100, al-Zarnuji and time-of-learning advice
- **Category:** 5 — Sunni scholarly material and boundaries
- **Severity:** medium
- **Description:** The lesson reduces the cited classical advice to selecting personally productive times and moderate consistency. Chapter 8 of the cited translation specifically identifies dawn and the period after sunset, locates its recommendations in a devotional scholarly setting, and discusses lifelong study and shifting subjects when fatigued. The modern strong/light-hours framework is an adaptation, not a description of his original schedule. [R2-S3]
- **Proposed fix:** Briefly describe the specific historical advice and devotional setting as al-Zarnuji’s own, distinguish it from the modern flexible weekly plan, and retain the latter as a practical choice. Do not reproduce embedded verse text or renderings or present historical sleep or devotional recommendations as binding, evidence-based prescriptions.

### BRG002-R2-028

- **Location:** Module 4, 4.4, pp. 103–106, choosing your next step and q6
- **Category:** 4 — Adult continuing-education practice
- **Severity:** medium
- **Description:** The learner is asked to name the habit that helped most, and the model bases the choice on immediate subjective impressions. There is no prompt to compare that feeling with the actual delayed-recall or source-check record. This sits uneasily with the preceding lesson about familiarity and illusory mastery.
- **Proposed fix:** Ask for one observable indicator (e.g. fewer untraceable notes, accurate answers at a later review, or improved summary fidelity) and a short explanation of the learner’s preference. If evidence is insufficient, label the chosen habit provisional and compare it after a further review.

## External verification (Round 2)

The following references support specific new findings. The course PDF itself is the source for all internal mismatches. These checks do not establish that all cited editions were read in full.

- **R2-S1:** Jonathan M. Bloom, “Paper i. Paper in the Iranian World Prior to Printing,” *Encyclopaedia Iranica* (2017, updated 2018), https://www.iranicaonline.org/articles/paper-iran-prior-printing/ . Bloom describes pre-Islamic Central Asian paper use and probable manufacture, and differentiates this from its subsequent diffusion into Islamic lands.
- **R2-S2:** Cambridge University Press, IJMES Translation and Transliteration Guide, https://www.cambridge.org/core/journals/international-journal-of-middle-east-studies/information/author-resources/ijmes-translation-and-transliteration-guide. The transliteration system distinguishes s and ṣ, and the example illustrates the effect of removing diacritics.
- **R2-S3:** al-Zarnuji, *Instruction of the Student: The Method of Learning*, trans. G. E. von Grunebaum and Theodora M. Abel; searchable reproduction of the 2000 reprint of the 1947 translation, https://www.scribd.com/document/36877312/Instruction-of-the-Student-The-Method-of-Learning-Imam-Al-Zarnuji . Contents and chapters 4, 5, 6 and 8 consulted. The reprint has chapter 8 at p. 37. This is a searchable reproduction with OCR imperfections; establish the exact original-edition locator and wording from the edition actually used before changing the course citation. A separate edition’s contents corroborate the chapter structure: https://books.google.com/books/about/The_Art_of_Learning_A_Classical_Islamic.html?id=-5JkEAAAQBAJ .
- **R2-S4:** “Using Testing as a Learning Tool” (2019), https://pmc.ncbi.nlm.nih.gov/articles/PMC6920642/ . Discusses benefits and design considerations of multiple-choice and other testing formats, including corrective feedback.
- **R2-S5:** Brown, Roediger and McDaniel, *Make It Stick* (2014), publisher-hosted contents: https://www.degruyterbrill.com/document/doi/10.4159/9780674419377/html . Chapter 5 starts at p. 102 in the displayed edition; verify exact claim-level pages before finalising the lesson.

## Conclusion

Round 2 reveals further concrete assessment-design, source-fidelity and historical-context weaknesses but no newly identified critical boundary breach. In particular, verify choice randomisation and strengthen checking notes against their sources. The Round 1 findings remain applicable and are not reproduced here. Preserve the optional, self-paced design and the existing editorial workflow.

# DSP510 — Course review findings (Round 1)

**Course:** Corpus and graph methods: counting texts and mapping transmission  
**Source:** DSP510-review.pdf, English review export dated 2026-12-12, 527 PDF pages, 48 lessons. Page numbers below are one-based PDF pages.

## Coverage and limits — read before using this report

The full PDF was accessible and text was extracted for all 527 pages. The specification and lessons 1.1–3.2 received the closest reading of teaching text, examples, exercises, model answers and review cards. Lessons 3.3–12.4 received a selective, targeted pass covering every lesson, concentrating on worked examples, numeric answer fields, data/code, source claims and the transmission and sacred-text boundaries. Lesson 11.2 and portions of 3.3 received additional detailed scrutiny. I did **not** complete an exhaustive line-by-line review of all 48 lessons or independently consult every cited book/article, and I did not execute every code block or recompute every number. All pages were extracted, not all pages visually inspected; selected rendered pages were inspected to resolve Arabic extraction issues. This is a substantive first-pass defect list, not a clean bill of health or a claim that all errors have been found. In particular, the initial suspicion that the 2.3 tokenisation totals were wrong was resolved by looking at the rendered page and distinguishing the plural from the singular; the totals are correct.

External checks were targeted, not exhaustive. I distinguish confirmed internal errors from methodological weaknesses and citation/verification gaps. Constructed datasets are not treated as fabrications merely because they are invented. Numerical cross-checks include direct arithmetic and selected Python/NetworkX reruns. No live site implementation, other courses, repository rules or interactive runtime was tested. No change to the founder's approval/release process is recommended.

## Categories

1. Factual accuracy and mathematical correctness.
2. Citations, names, dates, datasets, tools and verifiability.
3. Attribution of claims, positions and methods.
4. Adult independent learning, reproducibility, accessibility and pedagogy.
5. Sunni scholarly framing and religious boundaries.

Severity: **critical** = fundamental boundary breach or pervasive unusability; **high** = substantive error or outcome-threatening defect; **medium** = material clarification or reproducibility gap; **low** = local wording/precision. Multiple categories may apply. Proposed fixes preserve the free, asynchronous, text-based, non-accredited design.

## Findings summary

75 findings: 0 critical, 28 high, 46 medium, 1 low.

### DSP510-001

- **Location:** Specification, pp. 3–20
- **Categories:** 4
- **Severity:** high
- **Description:** The 80-hour course is exactly 48×70 + 12×80 + 300 + 180 = 4,800 minutes. However, authentic assessment requires public publishing and external accounts, and O8 promises a published product; this unnecessarily excludes anonymous learners.
- **Proposed fix:** Permit a complete locally saved reproducibility package or optional public deposit; assess files, licence and rerun equally. Keep publication as a demonstrated workflow rather than a condition of access.

### DSP510-002

- **Location:** Specification, readings r1–r22 and lessons throughout
- **Categories:** 2,4
- **Severity:** high
- **Description:** The main readings identify books or journals but usually lack page/section locators, stable URLs and a pinned corpus version. Several are marked library access while exercises depend on reading originals. This makes independent verification and free study difficult.
- **Proposed fix:** Add DOI or stable official link, exact chapter/page or section, release identifier and accessible excerpts or lawful open author versions for every required reading. Mark genuinely optional paid readings separately.

### DSP510-003

- **Location:** Specification, description and scope; 2.3, 5.2
- **Categories:** 2,4
- **Severity:** high
- **Description:** The assertion that all named tools are openly available conflates free access, open source and permitted use. Farasa's official site restricts use to research/academic purposes; the universal claim is not justified for every component/model.
- **Proposed fix:** Distinguish software, model/data licences, fees and use restrictions; provide a freely runnable path for every lab. See https://farasa.qcri.org/; verify Buckwalter and MADAMIRA against the precise distribution used.

### DSP510-004

- **Location:** Specification, module 11 and 11.2
- **Categories:** 5
- **Severity:** high
- **Description:** The module overview introduces modern common-link theories before classical Sunni method, even though the detailed lesson begins with a classical section. Its required practice asks what Juynboll and Motzki would infer, without a parallel classical methodological task.
- **Proposed fix:** Lead the overview with the Sunni descriptive and critical framework; add a text-based comparison of what named classical critics required, without assigning a grade or making a modern verdict.

### DSP510-005

- **Location:** 1.1, pp. 21, 25–26
- **Categories:** 1,4
- **Severity:** medium
- **Description:** The introductory 412 and 380 counts are called real and the later source calls them true counts, but the same example explicitly says the numbers are constructed.
- **Proposed fix:** Use hypothetical counts consistently; preserve the correct rates 686.67 and 422.22 per million.

### DSP510-006

- **Location:** 1.1, p. 27, q7 model
- **Categories:** 1,4
- **Severity:** medium
- **Description:** If B is twice as long as A, 150 in B corresponds to 75 per A-sized text, versus 90 in A. Calling the rates about equal obscures a 16.7% lower B rate (A is 20% higher).
- **Proposed fix:** Use the actual comparison; say 150 would equal the rate for 90 only if B were 150/90 = 1.667 times as long.

### DSP510-007

- **Location:** 1.1, p. 24; 1.4, pp. 49–55
- **Categories:** 4
- **Severity:** high
- **Description:** Validation repeatedly depends on a second independent person (worked examples, sample plans, answer keys and cards). A deterministic repeat of a count also differs from independent validation.
- **Proposed fix:** Provide a frozen independently annotated example and a blinded self-recoding exercise with a supplied key. Distinguish precision checking, repeatability and sensitivity analysis; make every core task doable alone.

### DSP510-008

- **Location:** 1.2, pp. 31–38
- **Categories:** 2,3
- **Severity:** medium
- **Description:** The historical claim about half of Iran converting in the ninth century lacks a page/figure, exact date and a distinction between the author's estimated population curve and the underlying sample. The 25-year generation/death-date anchor is a teaching simplification but the text repeatedly attributes the simplified procedure directly to Bulliet.
- **Proposed fix:** Locate the exact Iranian curve and methodological passage in Bulliet (1979); state the original dating conventions and label the arithmetic as a toy adaptation unless demonstrated identical. Do not present name-derived belief as fact.

### DSP510-009

- **Location:** 1.2, p. 35, worked example step 7
- **Categories:** 1,4
- **Severity:** high
- **Description:** The example dates the inferred convert Mihran to 270 AH, then reports that the first Muslim name occurs around 270 AH. Under its own 25-year rule Hasan is one generation closer to Ali (295 AH).
- **Proposed fix:** Distinguish estimated conversion-generation proxy (270) from first marker-name generation (295); avoid categorical identification of anyone's religion.

### DSP510-010

- **Location:** 1.2, pp. 33–34
- **Categories:** 2,3
- **Severity:** medium
- **Description:** The criticisms of Bulliet are presented as the views of unnamed historians and referenced to Bulliet himself; the Abu Hanifa genealogy citation says to check the entry rather than specifying where the variants are found.
- **Proposed fix:** Name critics, provide page locators and distinguish Bulliet's self-qualification from later criticisms; cite the exact Wafayat entry/edition and variant traditions.

### DSP510-011

- **Location:** 1.3, pp. 41–47
- **Categories:** 2,3
- **Severity:** medium
- **Description:** The replies to Da and the assertion that both sides accept the course's five-step workflow are not directly sourced. The latter is the course's synthesis, not an established joint declaration.
- **Proposed fix:** Cite the named Critical Inquiry responses and locators in Underwood and Da; label the shared checklist as a pedagogical synthesis rather than their agreed wording.

### DSP510-012

- **Location:** 1.3, pp. 42, 44–46
- **Categories:** 1,4
- **Severity:** medium
- **Description:** A result that changes under another spelling rule is declared never a finding. Sensitivity itself is a finding, and changes may reveal a different operational definition rather than an error.
- **Proposed fix:** Say the broader conclusion is not robust across the tested definitions; report both results and explain why they differ.

### DSP510-013

- **Location:** 1.4, pp. 50–55
- **Categories:** 4
- **Severity:** medium
- **Description:** The q6 model sets aside entries lacking place information but divides by the sample size without defining whether excluded items remain in the denominator. It also fails to state the baseline city reliably.
- **Proposed fix:** Report eligible denominator, exclusions and missingness; distinguish all-entry and eligible-entry proportions. Define city and teacher/place coding with examples.

### DSP510-014

- **Location:** 2.1, pp. 58, 64
- **Categories:** 1,4
- **Severity:** low
- **Description:** The classification c1 glosses bare كتاب as the book, whereas its example has no definite article. A free-standing preposition is also labelled stem alone, which confuses lexical stems and standalone function words.
- **Proposed fix:** Use book/a book and rename categories no attached clitic versus attached clitic(s).

### DSP510-015

- **Location:** 2.1, pp. 59–60
- **Categories:** 1,4
- **Severity:** medium
- **Description:** The text says ordinary Arabic print shows only the consonant skeleton, despite long-vowel letters being written, and promises that splitting errors are small without measurement.
- **Proposed fix:** Say short-vowel and related marks are often absent; errors may be large and depend on corpus and method. Avoid equating code points, glyphs and grapheme clusters.

### DSP510-016

- **Location:** 2.2, pp. 66–70
- **Categories:** 1,4
- **Severity:** medium
- **Description:** NFKC is called harmless for plain Arabic, though compatibility decomposition can alter ligatures, symbols and presentation distinctions. The supplied normalise function does not execute the NFKC step that its model log says was applied.
- **Proposed fix:** Make NFKC explicit and separately logged with input/output hashes and before/after samples; preserve raw text and check changes even in Arabic-only data. Reference https://unicode.org/reports/tr15/.

### DSP510-017

- **Location:** 2.2, pp. 69–70
- **Categories:** 1,4
- **Severity:** medium
- **Description:** Collision cost is defined as number of pairs, but the code returns groups and reduction in distinct forms. The constructed 12→6 result has five collision groups and seven unordered pairs (three pairs from the group of three, plus four pairs from groups of two). The semantic distinction count is a separate judgement.
- **Proposed fix:** Name and compute distinct-type loss (6), collision groups (5), colliding unordered pairs (7) separately; identify the four potentially meaning-merging groups by context.

### DSP510-018

- **Location:** 2.3, pp. 78, 81, q3
- **Categories:** 4
- **Severity:** medium
- **Description:** The type-token ratio is taught as a measure comparable once tokenisation agrees, without warning that it is strongly length-dependent. The printed 19/15, 34/17 and 34/14 counts themselves are correct when Arabic plural الطلاب is distinguished from الطالب (PDF extraction obscures that distinction).
- **Proposed fix:** Use equal-length samples or an explicitly length-adjusted lexical-diversity measure; add the full token lists in a machine-readable fixture. Do not change the correct counts.

### DSP510-019

- **Location:** 2.3, pp. 76–79
- **Categories:** 1,4
- **Severity:** medium
- **Description:** The passage retains إن and سأل, while the lesson says B assumes the text was normalised as in 2.2. Applying that lesson's alif fold would change these forms and invalidate the lexicon unless it is folded too.
- **Proposed fix:** State exact preparation (e.g. no alif folding) and apply the same chosen normalisation to the input, stem list and lemma mapping; test the end-to-end pipeline.

### DSP510-020

- **Location:** 2.4, pp. 86–91
- **Categories:** 1,4
- **Severity:** medium
- **Description:** The noun regex accepts an article plus a possessive suffix at the same time, e.g. the folded الكتابه. That is a useful deliberate false match for the normalisation demonstration but not a grammatical noun template. The score function also treats no predictions as precision zero, not undefined, and fails if no positives exist.
- **Proposed fix:** Separate intentionally broad candidate retrieval from grammatically valid patterns; include negative combinations, homographs and punctuation; handle undefined denominators explicitly and use fullmatch for token tests.

### DSP510-021

- **Location:** 2.4, pp. 89–94
- **Categories:** 4,5
- **Severity:** medium
- **Description:** The extractor assumes قال terminates a name and takes all subsequent tokens until a formula; in real chains it can capture matn or nested reporting, omit conjunction/punctuation variants and lose branch information. Its tiny toy test is not a chain extraction validation.
- **Proposed fix:** Keep the toy labelled; add a supplied gold set with chain boundaries, multiple narrators, variant formulae and an explicit end marker, and evaluate extracted links rather than only line-level presence. No reliability inference.

### DSP510-022

- **Location:** 3.1, pp. 96–97
- **Categories:** 1,4
- **Severity:** medium
- **Description:** Forty biographical dictionaries supposedly cover the seven centuries 3rd–9th AH in equal numbers. 40 is not divisible by 7; the classification task's example is impossible as stated.
- **Proposed fix:** Use 42 (six per century) or explicitly near-equal strata. Clarify that library collections can have selection policies and that balance does not imply representativeness.

### DSP510-023

- **Location:** 3.2, pp. 106–113
- **Categories:** 2,4
- **Severity:** medium
- **Description:** The OpenITI URI explanation calls ara1 a language code, but ara is the ISO 639-2 code and 1 is an additional version number. It also leaves markup syntax and actual records entirely to the learner, although reading real metadata is an objective.
- **Proposed fix:** Teach the two fields separately and give one pinned genuine example from https://openiti.org/documentation/ (e.g. 0748Dhahabi.TarikhIslam.Shamela0035100-ara1), with correct release-specific metadata and status handling.

### DSP510-024

- **Location:** 3.2, p. 113
- **Categories:** 1,4
- **Severity:** medium
- **Description:** Common mistakes says a book may be composed long after its author's death date, contrary to the earlier explanation for a genuine authored work.
- **Proposed fix:** Say it may have been composed long before death; a later recension, posthumous compilation or misattribution is a separate case with separate dating.

### DSP510-025

- **Location:** 3.3, pp. 116–122
- **Categories:** 1,4
- **Severity:** high
- **Description:** The verse validator stores keys in sets and calls their cardinality verse lines; duplicate rows disappear silently. It can also miss invalid sura identifiers, unexpected trailing keys and changed wording with valid keys. Structural agreement is not text integrity.
- **Proposed fix:** Check raw row count, uniqueness, complete expected key set for all 114 suras, order and exact pinned-file digest; fail explicitly on malformed input or duplicate keys. Keep the protected file immutable. No verse text need be printed.

### DSP510-026

- **Location:** 3.3, pp. 117–123 and 5.3
- **Categories:** 2,4,5
- **Severity:** high
- **Description:** The lesson treats linguistic annotation as a verified standard comparable to verified Qur'an wording. It describes the syntactic treebank as an annotation for each word without specifying version or coverage; scholarly alternative parses and data alignment matter.
- **Proposed fix:** Pin the QAC release, distinguish morphology, syntactic treebank coverage and ontology, identify annotation provenance and benchmark agreement rather than religious correctness. See https://corpus.quran.com/documentation/. Do not treat disagreements as a new authoritative grammatical interpretation.

### DSP510-027

- **Location:** 3.3, pp. 116, 121; 12.3 and specification
- **Categories:** 4,5
- **Severity:** high
- **Description:** The course teaches removal of marks for Qur'an counts but does not explicitly distinguish ephemeral analytical features from redistributable modified verse text in the publication task. Tanzil's terms prohibit changing distributed text and require notice/source link.
- **Proposed fix:** Keep immutable input and use in-memory transformations only for aggregate counts; publish references, code, hashes and aggregate data, not modified verses. Include the Tanzil notice where required. https://tanzil.net/download/ and https://tanzil.ca/docs/text_license.

### DSP510-028

- **Location:** 3.4, pp. 124–133
- **Categories:** 4
- **Severity:** medium
- **Description:** The datasheet exercise uses constructed metadata and requires real release documentation without a supplied versioned example. The stated completeness goal is unrealistic if no edition, licence or quality field exists.
- **Proposed fix:** Add a pinned mini dataset and a finished datasheet that marks unverified and unavailable fields explicitly; verify that the 7 retained rows have 2 proofread, 4 typed, 1 OCR; 5 named editions and 2 unknown.

### DSP510-029

- **Location:** 4.1, pp. 134–143, worked example
- **Categories:** 1,4
- **Severity:** medium
- **Description:** It asserts both counts are in the hundreds (4,500 is in the thousands) and that hundreds guarantee sufficiently stable rates without a warning. High counts do not remove genre, document clustering, sampling or preprocessing effects.
- **Proposed fix:** Correct wording and use uncertainty/dispersion appropriate to the sampling unit; the 1,500 vs 3,000 rates and ratio 0.5 are correct.

### DSP510-030

- **Location:** 4.2, pp. 144–154
- **Categories:** 4
- **Severity:** medium
- **Description:** Concordance classification and percentage estimates assume hits are sampled uniformly, while context may be truncated and ambiguous senses are forced elsewhere in the exercise. The requirement for two coders creates a dependency for a solitary learner.
- **Proposed fix:** Supply a fixed reference coding set with full context and an explicit unclear category; use a reproducible draw, distinguish hit-level precision from recall and show uncertainty for small samples.

### DSP510-031

- **Location:** 4.3, pp. 155–165, G2 code/table
- **Categories:** 1,4
- **Severity:** high
- **Description:** The contingency table treats all window slots as a subset of the N corpus positions. If windows overlap, one corpus token can be counted multiple times, so f_coll−O can be negative and slot margins cease to represent a partition. The toy scores reproduce but the general procedure is invalid for overlapping windows.
- **Proposed fix:** Use nonoverlapping distinct positions for a valid 2×2 table, or an explicitly defined pair-event sample space with appropriate marginals and document-aware permutation. State edge/boundary handling. Do not attach conventional significance to dependent slots.

### DSP510-032

- **Location:** 4.3, pp. 155–165
- **Categories:** 1,4
- **Severity:** medium
- **Description:** The score called mutual information is pointwise mutual information for a pair, not the full mutual information over joint outcomes. The rare-word example adds a third hit to a word with total corpus frequency two while holding expectation fixed, inconsistent for a nonoverlapping sample.
- **Proposed fix:** Call it PMI, noting corpus-linguistic naming convention; describe the hypothetical as a change of co-occurrence while holding marginal count sufficiently large, or update the marginal and expectation. A frequency floor reduces instability but does not correct bias.

### DSP510-033

- **Location:** 4.4, pp. 166–176
- **Categories:** 1,4
- **Severity:** high
- **Description:** G² is signed in code and called positive/negative G². The likelihood-ratio statistic itself is nonnegative; direction is an attached sign. The cutoff 15.13 is only an asymptotic single-test threshold, and a row of three hits has expected count 0.222 in the study corpus.
- **Proposed fix:** Label signed G² separately; compare absolute values to thresholds only when assumptions hold, use an exact or permutation alternative for rare cases, and explain multiple testing and document dependence. All eight displayed G² magnitudes recalculate correctly.

### DSP510-034

- **Location:** 4.4, pp. 166–176
- **Categories:** 4
- **Severity:** medium
- **Description:** The zero-reference log ratio is reported as 6.23 using an artificial denominator; without smoothing the ratio is infinite/undefined. Smoothing can change the ranking and must be symmetric or clearly defined.
- **Proposed fix:** State the exact pseudocount convention, explain the zero-count case, and show how alternative smoothing changes the result; keep the raw zero visible.

### DSP510-035

- **Location:** 5.1, pp. 177–187, worked example and q numeric
- **Categories:** 4
- **Severity:** medium
- **Description:** Four levels mix segmentation, stem counts and lemma counts without saying whether clitics count as tokens. The example وللكتاب contributes four segment tokens under module 2, not just one; its claim that no new type occurs only follows for the content stem.
- **Proposed fix:** Give separate complete segment inventory and content-stem/lemma/root counts. Qualify the five-token exercise as counting content lemmas only (two), not all retained clitic lemmas.

### DSP510-036

- **Location:** 5.2, pp. 188–198
- **Categories:** 2,4
- **Severity:** high
- **Description:** The toy morphological analyser is explicitly not a real interface, so the promised ability to run a real analyser on classical Arabic is not demonstrated by it. Licence, model revision and training domain are not pinned for the actual tool choice.
- **Proposed fix:** Provide a small runnable CAMeL Tools or other permitted versioned example with install instructions, model ID, input fixture, expected output and a no-install fallback. Mark the toy's 0.273/0.455/0.273 scores as simulated.

### DSP510-037

- **Location:** 5.3, pp. 199–208
- **Categories:** 1,4
- **Severity:** medium
- **Description:** For the name category F1 is correctly 0.4375, but the text says from 12 tokens only: 12 is the gold-positive count, 20 are predicted positives, and the entire 100-token sample is the evaluation frame.
- **Proposed fix:** Report TP=7, FP=13, FN=5, support=12 and n=100; distinguish per-category support, predicted support and sample size. Overall F1=158/194=0.81443.

### DSP510-038

- **Location:** 5.4, pp. 209–219
- **Categories:** 1,4
- **Severity:** high
- **Description:** A 14/15 clitic recall produces a correction factor 15/14, exactly correcting the same sample by construction. This cannot establish fitness to within 5% on new data. P/R correction can be badly unstable for low recall and assumes transportable precision and recall.
- **Proposed fix:** Estimate on a representative calibration sample and test on held-out material; provide confidence bounds and refuse to certify the 5% tolerance if uncertainty crosses it. Handle R=0 explicitly.

### DSP510-039

- **Location:** 6.1, pp. 220–231
- **Categories:** 4
- **Severity:** medium
- **Description:** A directional containment score is taught as answering whether one passage is quoted in another. It only establishes shared types; even matching adjacent shingles does not alone establish quotation, author, direction or intentional borrowing.
- **Proposed fix:** Use the question whether A's vocabulary occurs in E; add a contiguous sequence/offset check and label quotation a historical hypothesis after source comparison. The example 6/17 and 7/sqrt(120) are correct.

### DSP510-040

- **Location:** 6.2, pp. 232–243
- **Categories:** 1,4
- **Severity:** medium
- **Description:** The seed offset code takes the first two positions of a seed even when a seed appears more than once in the same document. The offset may compare positions from one document rather than a pair. A frequency cap is a heuristic, not a formula detector.
- **Proposed fix:** Enumerate cross-document occurrence pairs or a documented index strategy, add repeated-seed tests and avoid automatically declaring high-frequency seeds formulas. Explain toy versus passim's actual implementation.

### DSP510-041

- **Location:** 6.3, pp. 244–254
- **Categories:** 1,4
- **Severity:** medium
- **Description:** The worked example says metadata agreement and 0.999 overlap establish two copies of the same text; similarly two later variants with different details cannot derive from each other alone. Textual dependence, interpolation, edition metadata mistakes and common intermediaries remain possible.
- **Proposed fix:** Label both candidate interpretations and preserve evidence; test metadata/edition provenance and variant histories before merging or asserting direction. Allow indeterminate as a valid answer.

### DSP510-042

- **Location:** 6.4, pp. 255–265
- **Categories:** 1,4
- **Severity:** medium
- **Description:** The 65% coverage is called a lower bound on reuse, although detected matches can include formulaic or accidental overlaps and edition artefacts. The 650 is an exact union of candidate matched positions, not a guaranteed minimum of historical borrowing.
- **Proposed fix:** Report candidate overlap coverage; give checked precision and missed-overlap estimates, and separate direction and historical interpretation. The union and unique counts (350, 100, 100) are correct.

### DSP510-043

- **Location:** 7.1, pp. 266–276; 7.2, pp. 277–287
- **Categories:** 1,4
- **Severity:** high
- **Description:** Stylometry uses whitespace tokens, no clitic splitting, but counts bare ال as a common function word in the reference/sample tables. Arabic definite article is attached, so standalone ال normally is not a lexical whitespace token. The feature conflicts with the declared preprocessing.
- **Proposed fix:** Replace with a genuine standalone feature or segment the article in all texts and recalculate the feature vectors and Delta. Also harmonise الى/إلى after the stated alif folding.

### DSP510-044

- **Location:** 7.2, pp. 277–287
- **Categories:** 2,4
- **Severity:** medium
- **Description:** The toy Delta uses population standard deviations, a defensible declared choice but not automatically identical to every implementation of Burrows's Delta. Tool default, feature selection and standardisation corpus matter.
- **Proposed fix:** Name this as population-SD classical Delta variant and compare with a pinned package configuration; explicitly handle zero-variance features. The supplied 6×10 table yields candidate distances A 1.2001, B 0.3743, C 1.5948 with population SD.

### DSP510-045

- **Location:** 7.3, pp. 288–298
- **Categories:** 4
- **Severity:** high
- **Description:** A leave-one-out toy validation on very few texts can leak author/edition/genre information if excerpts of one work occur in both reference and test. The minimum distance is not a calibrated probability or open-set decision.
- **Proposed fix:** Add leave-one-work-out splits before feature selection/standardisation, a baseline, an unknown-author/reject example and an independent test set; preserve cautious non-verdict wording.

### DSP510-046

- **Location:** 7.4, pp. 299–309
- **Categories:** 1,4
- **Severity:** medium
- **Description:** A topic is simplified as a group of words occurring together. In LDA it is a probability distribution over vocabulary, and documents are mixtures; coherence and stability do not establish historical themes.
- **Proposed fix:** Use the probabilistic definition consistently in cards and distinguish token assignments, document mixtures and inferred labels. The constructed probabilities 0.216, 0.104 and 108 expected tokens are correct.

### DSP510-047

- **Location:** 8.1, pp. 310–319
- **Categories:** 1,4
- **Severity:** medium
- **Description:** The worked parser treats the word before the first ibn as the given name, and assumes ancestor names are one word (or two following a few prefixes). Multiword names, Ibn-based nicknames, multiple honorifics and variant forms violate that heuristic.
- **Proposed fix:** Label it a constrained toy parser; add counterexamples such as compound given names and Ibn-based names, retain uncertainty and source spellings. Distinguish nisba category from confirmed residence or affiliation.

### DSP510-048

- **Location:** 8.2, pp. 320–328
- **Categories:** 2,3,4
- **Severity:** high
- **Description:** The required Romanov reading explicitly says it has not reproduced the article's figures and is only an account as understood by the author. The two reported patterns have no named region, observed value, figure, or page. This does not support the learning objective to identify two actual findings and their evidence.
- **Proposed fix:** Replace with two precise, page/figure-located findings from the 2017 article and distinguish exact study methods from toy regex. An open author preprint is listed at https://maximromanov.github.io/publications/; author project overview https://maximromanov.github.io/research/ describes almost 30,000 biographies.

### DSP510-049

- **Location:** 8.3, pp. 329–341
- **Categories:** 1,2,4
- **Severity:** high
- **Description:** The date table/model calls Julian-calendar dates Gregorian ranges (including the A3 example and cloze). These calendars are distinct; the seven-day offset is only appropriate for part of the medieval period and varies over centuries. The 681 AH range 9 Apr 1282–2 Apr 1283 is under a solar year, not a little over a year.
- **Proposed fix:** Use explicit calendar-qualified fields (e.g. ce_julian_start/end and proleptic_gregorian_start/end if required). State the tabular method and margin, preserve original AH, and independently check conversion fixtures for dates spanning relevant centuries. Do not label Julian dates ISO Gregorian.

### DSP510-050

- **Location:** 8.3, pp. 329–341, A4
- **Categories:** 4
- **Severity:** medium
- **Description:** The row for after 650 AH has a finite 650-year date range despite the prose acknowledging that the death could be later. A downstream reader or graph can mistakenly treat it as a bounded death interval.
- **Proposed fix:** Store the qualifier and a lower-bound constraint with unknown upper bound; store the converted anchor interval separately from the event interval; include a machine-readable test.

### DSP510-051

- **Location:** 8.4, pp. 342–352
- **Categories:** 1,4
- **Severity:** medium
- **Description:** The worked example says independent sources agreeing count twice and suggests a third source would settle an identity. Independent-looking dictionaries may share an earlier source; matching common names and one year remain probabilistic.
- **Proposed fix:** Use source-dependency notes and candidate evidence, not a fixed witness multiplier; allow indefinitely unresolved identities and demonstrate alternative split/merge analyses.

### DSP510-052

- **Location:** 9.1, pp. 353–362
- **Categories:** 4
- **Severity:** medium
- **Description:** The edge definition correctly distinguishes work citations from citation events, but graph representation does not by itself preserve multiple passage locators or claims. Repeated statements and alternative source readings may be lost in a simple DiGraph.
- **Proposed fix:** Store assertion/event records with provenance separately and derive the simple graph explicitly; add tests for duplicate citations and isolated nodes.

### DSP510-053

- **Location:** 9.2, pp. 363–373 and 11.1, 11.3
- **Categories:** 1,4
- **Severity:** medium
- **Description:** Agreement of degree sums with edge count is called proof that no edge was dropped or double counted. It only checks internal consistency; a graph missing an edge can still obey the handshake rule.
- **Proposed fix:** Say it is a necessary check, not proof of faithful extraction; independently compare edge set against the supplied input fixture. Include n<2 density convention and simple graph assumptions.

### DSP510-054

- **Location:** 9.3, pp. 374–384
- **Categories:** 4
- **Severity:** medium
- **Description:** A BFS shortest path counts hops only; if graph weights encode distances or costs, BFS is not the correct algorithm, and if weights encode transmission frequency they are not distances. The lesson's context could invite learners to reuse BFS indiscriminately.
- **Proposed fix:** Explicitly restrict the lab to unweighted equal-cost paths, contrast Dijkstra for nonnegative cost weights, and preserve the distinction between graph reachability and a historical route.

### DSP510-055

- **Location:** 9.4, pp. 385–395
- **Categories:** 4
- **Severity:** medium
- **Description:** Projection of a scholar/book graph creates many edges from a popular work and can dominate centrality; the example correctly totals four weighted pairs but does not make the size effect operational.
- **Proposed fix:** Add a comparison with a large book readership, a degree-preserving bipartite null or fractional weighting; retain the original graph and report the projection rule.

### DSP510-056

- **Location:** 10.1, pp. 396–407
- **Categories:** 1,4
- **Severity:** medium
- **Description:** The worked example says betweenness as defined needs every pair to have a path; raw betweenness can be calculated by omitting unreachable pairs, unlike the connected-only closeness convention. The lesson should not conflate the two.
- **Proposed fix:** Define disconnected conventions separately and specify whether betweenness is raw or normalised, directed or undirected. NetworkX documentation: https://networkx.org/documentation/stable/reference/algorithms/centrality.html.

### DSP510-057

- **Location:** 10.2, pp. 408–420
- **Categories:** 4
- **Severity:** medium
- **Description:** Modularity maximisation is treated as a division into meaningful communities without sufficiently distinguishing heuristic optimisation, resolution and competing partitions. A high score alone is not validation.
- **Proposed fix:** Show a fixed-seed run, alternative resolution/partition and graph-specific null; preserve actual edge lists and note that multiple partitions can have similar scores. Worked scores 0.50 and 0.1111 are correct.

### DSP510-058

- **Location:** 10.3, pp. 421–433
- **Categories:** 1,4
- **Severity:** high
- **Description:** The lesson/model says a small p-value rules out chance under a null. It indicates the statistic is unusual conditional on that null, not logical exclusion or proof of a cause. Rewiring also requires specifying swaps, mixing and the graph constraints.
- **Proposed fix:** Use conditional probability language; specify seed, number of successful swaps, graph constraints, null statistic, replicate independence and multiple-test plan. The 3/5 single-edge robustness result and +1 p-value formula arithmetic are correct.

### DSP510-059

- **Location:** 10.4, pp. 434–445, output and audit sheet
- **Categories:** 1,4
- **Severity:** high
- **Description:** The Basra graph's top() prints only two names; the audit says Harun and Ishaq have highest degree 3. From the seven listed edges, Harun, Ishaq, Jundab AND Kinana all have degree 3; Mundhir and Rafi have 1. The degree tie is truncated, contradicting the lesson's caution about ties.
- **Proposed fix:** Return all names tied at the cutoff and amend audit/keys; distinguish ranking from top-k display. Recomputed raw betweenness: Ishaq=4, Kinana=4, Harun=2, Jundab=2, Mundhir=Rafi=0; removing Ishaq–Mundhir gives Kinana=3 and Ishaq=0 as stated.

### DSP510-060

- **Location:** 10.4, pp. 434–445, book_graph
- **Categories:** 1,4
- **Severity:** medium
- **Description:** The implementation adds nodes only when an edge passes the filter. A person with an entry but no eligible recorded tie disappears despite the docstring stating that persons named in entries appear as nodes.
- **Proposed fix:** Add all has_entry nodes before processing edges, preserve isolates and distinguish people with entries from people mentioned only. Test a person with no recorded ties.

### DSP510-061

- **Location:** 11.1, pp. 446–455
- **Categories:** 4,5
- **Severity:** medium
- **Description:** Chain edge weight code increments every occurrence and calls it number of chains. If a malformed or cyclic recorded chain repeats an edge, the count is events, not unique chains. The exercise also risks interpreting a merged path as an actual isnad, despite the lesson warning about ghost paths.
- **Proposed fix:** Use per-chain unique edge sets for chain counts, retain original ordered chains and source keys, validate repeated nodes, and provide a query returning only actually attested complete chains. Never infer authenticity.

### DSP510-062

- **Location:** 11.1, pp. 446–455 and specification
- **Categories:** 2,4,5
- **Severity:** high
- **Description:** The course specification names Malik's Muwatta as a source and asks learners to draw eight actual chains, but the lesson's main data are constructed and no pinned recension, report locator or source-grounded answer fixture is supplied by the worked example.
- **Proposed fix:** Supply a lawful edition-specific small bundle of recorded chains with report and page identifiers and a reference graph; explicitly preserve wording/recension distinctions. Keep fabricated examples clearly separate from real reports.

### DSP510-063

- **Location:** 11.2, p. 457, classical typology
- **Categories:** 2,5
- **Severity:** high
- **Description:** The summary of Ibn Hajar says aziz has two transmitters and mashhur several, and defines mutawatir only by impossibility of collusion. It omits minimum across levels, the sensory basis, continuity of multiplicity and knowledge condition; it then describes these simply as route patterns.
- **Proposed fix:** Give Ibn Hajar's definitions with edition/pages: gharib has a one-transmitter bottleneck; aziz no fewer than two at any level with a two-person bottleneck; mashhur more than two without fulfilling tawatur; mutawatir requires the stated classical conditions. Distinguish ahad categories from tawatur, and no graph-based classification as authoritative. Compare https://www.islam.museum/en/concept/al-hadith-al-mutawatir/ and https://www.islam.museum/en/concept/al-hadith-al-aziz/ (museum cross-references to Nuzhat, not independent primary verification).

### DSP510-064

- **Location:** 11.2, pp. 457–460
- **Categories:** 2,5
- **Severity:** high
- **Description:** The description of classical criticism reduces continuity to whether narrators could have met, and repeatedly says narrator plus corroboration determine the case. Possibility of meeting is not identical to established transmission; the classical criteria also include integrity, precision, absence of shudhudh and hidden defects.
- **Proposed fix:** Attribute the standard criteria to Ibn al-Salah and Ibn Hajar, explain differences in continuity evidence and transmission formulae, and place this classical account before comparisons. Do not grade any chain or narrator in the course's voice.

### DSP510-065

- **Location:** 11.2, pp. 458–459
- **Categories:** 2,3,5
- **Severity:** high
- **Description:** Juynboll's common-link death date is described as a rough date before which the report cannot be traced. A death date alone cannot establish a lower date bound; at most it bounds the lifetime of dissemination under the hypothesis. The strong claims about his defenders and Michael Cook have no precise citations.
- **Proposed fix:** Attribute competing hypotheses using exact pages, distinguish earliest proposed dissemination from origin and from a terminus ante quem, cite Cook's specific work or remove the claim. Do not equate a graph-derived fan-out with the scholar's complete method.

### DSP510-066

- **Location:** 11.2, p. 459
- **Categories:** 2,3
- **Severity:** high
- **Description:** Motzki's 1991 Musannaf paper is cited as if it demonstrates the described systematic isnad-cum-matn variant comparison. It is chiefly tradition-historical source analysis of the compiler's source profiles; this should not be conflated with later ICMA.
- **Proposed fix:** Distinguish the 1991 paper (https://www.jstor.org/stable/545412) from a documented ICMA case study and cite the exact methodological passages in Motzki's 2005 survey. Attribute conclusions as academic dating hypotheses.

### DSP510-067

- **Location:** 11.2, pp. 459–460
- **Categories:** 2,3,5
- **Severity:** medium
- **Description:** Ibn Sirin's statement about the fitna is said to place demands for chains in the first century, without noting that the identification of the fitna and historical implications are debated. Ibn al-Madini's dictum is given without a named transmitting work or locator; Abbott and Sezgin are unnamed as to works.
- **Proposed fix:** Cite Muslim's Muqaddima precisely; distinguish the report from conclusions about the fitna; add a traceable source for Ibn al-Madini and exact Abbott/Sezgin works. Retain Sunni framing without treating modern theories as rulings.

### DSP510-068

- **Location:** 11.2, pp. 461–466, worked comparison
- **Categories:** 4,5
- **Severity:** high
- **Description:** The within-line mean 3.5 and selected between-line mean 1/3 are arithmetically correct, but pairs are selected after grouping, observations share texts, and Idris appears via two branches. Saying recorded lines are corroborated by wording risks overclaiming evidence of transmission.
- **Proposed fix:** Call this a constructed descriptive agreement exercise; predefine all pair/group rules, handle multiple paths, and distinguish dependence or borrowing from independent evidence. Do not use agreement to authenticate, weaken or grade a hadith.

### DSP510-069

- **Location:** 11.3, pp. 467–477, worked example
- **Categories:** 1,4
- **Severity:** medium
- **Description:** The explanation says the two graphs have opposite time orders, whereas teacher/student lives overlap and citations can occur in later revisions.
- **Proposed fix:** Describe directions as relation conventions rather than universal chronological orders; retain per-assertion provenance, one-sided reports and dated editions. Distinguish distinct citing works (in-degree) from number of citation events.

### DSP510-070

- **Location:** 11.4, pp. 478–487
- **Categories:** 1,4,5
- **Severity:** medium
- **Description:** Triples are described as facts; source assertions and inferred or tentative links are not necessarily facts. The possiblySameAs row with no source is an analyst hypothesis, not an attested relation.
- **Proposed fix:** Model claim provenance, assertion status and uncertainty separately; avoid owl:sameAs for unresolved mentions, use an explicitly non-transitive candidate relation. Require source qualifiers in queries.

### DSP510-071

- **Location:** 12.1, pp. 488–497
- **Categories:** 1,4
- **Severity:** high
- **Description:** The validation examples treat hit-only sample error as evidence a table is fit to count teachers, but it estimates false discovery proportion, not missed teacher mentions. Strict/lenient rates are scenario estimates rather than population confidence bounds.
- **Proposed fix:** Sample non-hits or raw entries with a gold annotation to estimate recall as well; report both 5/30 and 8/30 with Wilson intervals and distinguish classification ambiguity from sampling uncertainty. Do not certify fitness solely from precision.

### DSP510-072

- **Location:** 12.1, pp. 488–497
- **Categories:** 4
- **Severity:** medium
- **Description:** Wilson intervals presume a binomial-like independent sample; sampling without replacement from 180 and clustered entries complicates this. The lesson uses seed alone for reproducibility and suggests an additional reader.
- **Proposed fix:** Save the selected row identifiers, ordering and environment; state interval approximation and finite-population/cluster caveats. Provide a frozen answer set or blinded solo re-coding instead of requiring another participant.

### DSP510-073

- **Location:** 12.2, pp. 498–507
- **Categories:** 4
- **Severity:** medium
- **Description:** The rerun example tells learners to delete data/clean and results without specifying a safe disposable workspace or checking that no manually curated file is stored there.
- **Proposed fix:** Use a copy or temporary clean directory and regenerate only documented derived files; verify inputs/checksums and compare outputs. 40−2=38 and 1000−37−13=950 are correct.

### DSP510-074

- **Location:** 12.3, pp. 508–517
- **Categories:** 2,4
- **Severity:** high
- **Description:** The worked licence example infers that counts and checking sheet are automatically the student's to release under CC0 because they contain no verbatim text. Database rights, contractual terms and sensitive provenance can still apply. It also requires a stranger to run the package.
- **Proposed fix:** State jurisdiction and source-specific rights; distinguish copying, adapted material and database extraction; provide an offline clean-environment self-rerun with an expected manifest. Do not require external advice or a second participant for the exercise.

### DSP510-075

- **Location:** 12.4, pp. 518–527
- **Categories:** 4
- **Severity:** high
- **Description:** The final plan tests 30 extracted ties only, has a 15% failure threshold but no recall or explicit treatment of ambiguous identity. It also allocates only 300 minutes for the entire 1,500–2,000-word project and release, without a complete example package.
- **Proposed fix:** Provide a bounded dataset, starter notebook/table and full exemplar, check missed ties from raw entries, define 5/30 as the first strict error count at or above 15%, and include a self-check rubric and optional local release.

## Boundary checks (within reviewed coverage)

- The course repeatedly states that a chain graph or count neither grades reports nor judges narrators. No direct museum-issued hadith grade was identified in the reviewed material. Findings in module 11 concern incomplete classical definitions, misattribution, and overinterpretation risks; they are not allegations that the course issued a grade.
- Lesson 3.3 uses the reference 112:1–4 and placeholders for verse text. A search of the extracted text identified that explicit Qur'an block as a reference-only block. No typed verse or English verse rendering was identified in the reviewed portions; a complete comparison against all verse text was not performed. The separate Tanzil integrity and redistribution issues are recorded above.
- No museum-voice fatwa, independent authoritative tafsir, qualification claim, degree, diploma, credit, ijaza or licence claim was identified in the reviewed portions. The explicit non-credential wording would benefit from being visible in the learner-facing course introduction if it is not already inherited from the programme page; this export does not establish the live UI.
- Classical Sunni criticism is presented first in the detailed common-link lesson, but its precision and the specification's order need correction as recorded. Modern scholarly positions should remain named and descriptive.

## Selected successful numerical checks (not a complete ledger)

- Course time: 4,800 minutes; assessment weights 100%. Lesson 1.2 cumulative counts 3, 7, 12, 17, 20 and shares 15%, 35%, 60%, 85%, 100%. Lesson 1.4 systematic sample gives 56.
- 2.3: 19/15, 34/17, 34/14 tokens/types; ratios 0.7895, 0.5, 0.4118; book counts 1, 2, 4. The plural was confirmed on the rendered page.
- 3.1: representation indices 0.5455, 0.7273, 0.7273, 0.7273, 1.0909, 2.0364, 1.8182. 3.2: ten versions, seven books; four missing edition fields.
- 4.3: MI values 0.90689, 3.43741, 4.22882, 5.55075, 5.96578; displayed toy G² values reproduce (309.2, 810.5, 385.0, 20.3, 16.5), subject to the window-model issue. 4.4 G² magnitudes 421.1342, 202.3935, 175.3700, 15.6162, 2.3805, 0, 103.9671, 78.6005.
- 5.3: 79/94 precision, 79/100 recall, F1 0.814433; names F1 14/32 = 0.4375. 5.4: corrected estimate 300×0.35/(7/12)=180.
- 6.1: Jaccard 6/17=0.35294, cosine 7/sqrt(120)=0.63901. 6.4: union 650/1000; unique coverage 350/100/100. 7.2: recomputed population-SD candidate distances 1.200055, 0.374275, 1.594827. 7.4: 0.3×0.02+0.7×0.30=0.216.
- 9.2: degrees 3,2,2,2,1; density 0.5 undirected and 0.25 directed. 9.4: projected weights 1,1,2. 10.1: eight-node graph betweenness Hilal 12, Fadl 10, Jarir 10, Qays 6, others zero. 10.3: Hilal alone first in four of nine single-edge deletions; verified via NetworkX. 10.4: degree tie defect identified separately.
- 11.1: 17 nodes, 17 distinct edges, Hakim→Layla weight 3. 11.2: selected feature means 3.5 and 1/3. 12.1: 8/30=0.2667 and 5/30=0.1667; 180 times these sample rates gives 48 and 30, respectively, not population confidence bounds.

End of findings.

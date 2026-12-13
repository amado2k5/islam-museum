# DSP510 — Round 2 review findings (new issues only)

Source: `DSP510-review.pdf`, 527 PDF pages, English course build dated 12 December 2026. Compared against `DSP510-review-findings.md` (75 Round 1 findings). Locations use the PDF's physical page numbers and lesson identifiers.

## Coverage and limitations — read first

- **Fully read line by line in this round:** none of the 38 requested lessons can honestly be certified as fully read line by line including every teaching paragraph, exercise, model answer, review card, source and calculation.
- **Selective second-pass review:** 3.3–3.4 and all lessons in modules 4–12 (3.3–12.4). I reopened the original PDF, inspected the lesson-specific extracted text, compared against the first report, and targeted worked examples, numeric answers, code, data tables, classifications, selected models and the religious boundaries. Depth varied: this is not a completed exhaustive second review. Some lessons yielded no new finding in this pass; absence of an entry is not a clean bill of health.
- **Numerical checks:** independently recomputed selected examples and code/table outputs; arithmetic not explicitly listed as checked below is not certified. No claim that every code listing was executed or every metric independently recomputed. External verification was targeted, not a complete examination of the cited books, articles, software versions or historical dates. Internal museum implementation and cross-course references were not tested.
- **Deduplication:** each item is intended to identify a distinct defect rather than re-list Round 1. Where a closely related earlier issue exists, the distinction is explained. No new IDs are assigned to Round 1 corrections.
- **Arabic extraction:** the PDF's bidirectional text can reverse glyph order in extracted Arabic. On visual inspection of p. 278 the disputed feature in Round 1 item DSP510-043 is actually لا (the negative particle), not ال (the definite article). Withdraw that specific allegation; do not replace the correctly printed feature with a different one. This is a correction to the earlier report, not a new Round 2 finding.
- **Boundary checks:** targeted checks found no direct new museum-issued hadith grade, fatwa, authoritative tafsir, typed Qur'an verse/English rendering or qualification claim. Items below address narrower risks in exercises and inference, not a claim of confirmed direct boundary violations. No exhaustive boundary clearance is implied. The existing non-accredited, autonomous, asynchronous, text-only model remains unchanged.

## Categories

1. Factual accuracy; 2. Sources, dates, numbers, tools, datasets and bibliographic verification; 3. Attribution; 4. Adult continuing-education practice and technical pedagogy; 5. Sunni scholarly accuracy, framing and boundaries. Multiple categories may apply. Severity reflects potential learner impact, not an approval/release decision.

## Summary

**41 new findings**: 0 critical, 10 high, 29 medium, 2 low.

### DSP510-R2-001

- **Location:** 3.3, p. 121, q7 model
- **Categories:** 5,4
- **Severity:** high
- **Description:** The model says the learner decides which side is wrong when the analyser disagrees with the Qur'anic corpus. The assessment can distinguish transcription/tokenisation errors from agreement with a specified annotation, but an unresolved legitimate grammatical reading is not a mistake the learner can authoritatively adjudicate.
- **Proposed fix:** Replace with classification of disagreements against named published grammatical analyses; use unresolved where appropriate. Report agreement with the pinned annotation, not a new authoritative grammatical or exegetical judgment. Preserve verse-reference-only policy.

### DSP510-R2-002

- **Location:** 3.4, pp. 125–126, composition table, c1 and worked example
- **Categories:** 1,4
- **Severity:** medium
- **Description:** The code bins AUTHOR DEATH years correctly (2,3,1,1 for centuries 4,5,6,8), but labels the resulting values as texts from those centuries. A work can be composed before the author's death century. This undermines the composition interpretation even though the arithmetic is right.
- **Proposed fix:** Use 'works by authors whose recorded death dates fall in ...' throughout the datasheet and answer keys; for a composition-date study use explicitly evidenced date intervals and unknowns, not death dates.

### DSP510-R2-003

- **Location:** 4.1, p. 136, interpreting table
- **Categories:** 1,4
- **Severity:** medium
- **Description:** The explanation claims every raw count is larger simply because the reference is 12.5 times longer, yet the example shows genuinely unequal rates. The raw count ratio equals the length ratio multiplied by the rate ratio: 25 for shaykh, 2.5 for the transmission formula, and 12.5 for mata.
- **Proposed fix:** Say larger raw counts combine corpus length and token rate; size alone explains only the equal-rate example. Keep the correct six rows.

### DSP510-R2-004

- **Location:** 4.2, pp. 146–150, c1 feedback
- **Categories:** 1,4
- **Severity:** high
- **Description:** The distractor feedback says every one of the 11 regex hits is a noun form. The lesson itself classifies lines 6 and 9 as the adjective meaning new/recent (and one line as ambiguous). It is false to treat the extra matches as unqualified gains in noun recall.
- **Proposed fix:** Define the regex target as orthographic forms, not a noun lemma or sense. For a noun-specific search show the adjective hits as false positives and retain the unclear label. Recompute sense-specific scores only against a full labelled frame.

### DSP510-R2-005

- **Location:** 4.3, pp. 156–158, observed slots and expected count
- **Categories:** 1,4
- **Severity:** medium
- **Description:** The toy example has 47 observed collocate slots but a full-window approximation assumes 11×6=66. Using the full 66 for short lines overstates the expected frequency by 66/47=1.404 (40.4%). The course acknowledges truncation, but never provides the corresponding exact-slot correction for the displayed example.
- **Proposed fix:** Teach E=actual eligible slots × appropriate background probability (47×f(y)/68 under the simplest approximation); show how the score differs by log2(66/47)=0.490 bits. Use a boundary-aware null when needed; distinguish this from R1-031's overlapping-window contingency-table issue.

### DSP510-R2-006

- **Location:** 4.4, p. 169, output table
- **Categories:** 1,4
- **Severity:** medium
- **Description:** The printed table claims descending signed G² and code sorts descending, but the last two rows are shaykh −104.0 followed by qala −78.6. Independent recomputation yields −103.9671 and −78.6005; −78.6 must precede −104.0. The individual magnitudes are correct.
- **Proposed fix:** Swap the last two rows or explicitly state a different sorting rule. Generate the table from the actual sorted result. Keep this separate from R1-033 (the sign/statistic distinction).

### DSP510-R2-007

- **Location:** 4.4, pp. 169–170, reading the keyness table
- **Categories:** 1,4
- **Severity:** medium
- **Description:** A minimum count of 10 only in the study corpus is offered as a general floor, which can systematically remove strong negative keywords that are absent or rare in the study corpus but frequent in the reference. For example 0 versus 1000 is removed despite an informative contrast.
- **Proposed fix:** Define floors separately by purpose (combined support, count in the enriched corpus, or a separate negative-key rule); report the zero-count policy and retain negative cases where supported.

### DSP510-R2-008

- **Location:** 5.1, pp. 178–179, definition of lemma
- **Categories:** 1,4
- **Severity:** medium
- **Description:** The wording says a noun lemma is conventionally the singular without article, without explaining plural-only lexical entries, collective nouns or lexicalised plurals. A learner may mechanically force every nominal form into an unattested singular.
- **Proposed fix:** Use 'usually the singular citation form, where the lexeme has one'; document dictionary/tool conventions and exceptions and distinguish a plural lexeme from an inflected form.

### DSP510-R2-009

- **Location:** 5.2, pp. 190–192, toy analyser
- **Categories:** 1,4
- **Severity:** high
- **Description:** The prefix generator only allows combined preposition+article when the preposition is lam. Its elif p=='' or a=='' excludes valid bi+al and ka+al combinations, although the earlier module teaches them. It also fails to enforce the article versus possessive-suffix incompatibility. The four displayed tests do not exercise these cases.
- **Proposed fix:** Permit p+a for bi and ka, use the special spelling only for li+al, and reject article+possessive for nominal analyses in the toy. Include بالكتاب and كالكتاب as positive tests and الكتابهم as a negative test. Keep toy results separate from real-analyser coverage.

### DSP510-R2-010

- **Location:** 5.2, p. 192, choosing among analyses
- **Categories:** 1,4
- **Severity:** medium
- **Description:** The prose describes 0.05/0.50/0.10 as the chance of seeing each analysis after the word 'from', while the code comment describes the chance of seeing 'from' just before each analysis. These are reverse conditionals: multiplying priors by P(analysis
- **Proposed fix:** context) is not Bayes' rule.|Label the numbers P(previous word = from | analysis, ambiguous form), and show P(analysis | previous word, form) ∝ prior × likelihood. The displayed 0.272727, 0.454545, 0.272727 are correct given that interpretation.

### DSP510-R2-011

- **Location:** 5.3, pp. 202–204, combined score and intervals
- **Categories:** 1,4
- **Severity:** medium
- **Description:** F1 is described as a number that moves only if both precision and recall are good. It actually increases when either positive component increases with the other fixed: P=0.5,R=0.2 gives 0.286, while P=0.9,R=0.2 gives 0.327. It is not a threshold requiring both to be good.
- **Proposed fix:** Say F1 rewards both and penalises imbalance, but can improve as one improves. Define the P+R=0 convention and retain separate metrics. The worked F1 values for 0.75/0.60 and the name example remain correct.

### DSP510-R2-012

- **Location:** 5.3, p. 203, category-specific boundaries
- **Categories:** 1,4
- **Severity:** medium
- **Description:** The text says 60 tokens carry a boundary, then counts gold boundary EVENTS as 60. A token may have several clitic boundaries, as taught in module 2. The counts 49/58 and 49/60 are coherent only if 60 is the number of eligible annotated boundary events (or if each token has exactly one).
- **Proposed fix:** Define each event by token ID and character offset; say 60 gold boundaries rather than 60 tokens, or explicitly constrain the toy to one boundary per token. Recompute event-level F1=98/118=0.830508.

### DSP510-R2-013

- **Location:** 5.3, pp. 203–204, interval planning code
- **Categories:** 1,4
- **Severity:** low
- **Description:** The minimum n for a nominal half-width of 0.05 at p=0.8 is 245.8624, so 246 is correct here. However round(n_needed) is not a safe general minimum: it may round down. The normal approximation also gives zero-width intervals at 0 or 1.
- **Proposed fix:** Use math.ceil for planning; explicitly cross-reference the later Wilson treatment and use a conservative planning p=0.5 (385 with z=1.96) when p is unknown.

### DSP510-R2-014

- **Location:** 6.1, pp. 221–223, Jaccard and cosine code
- **Categories:** 1,4
- **Severity:** medium
- **Description:** The code divides by zero for two empty sets, or for cosine if either vector is zero. Such cases arise after markup or stopword filtering. The formula's range claim silently assumes nonempty/nonzero inputs.
- **Proposed fix:** Define empty-set and zero-vector conventions explicitly; return not applicable for undefined comparisons or document a justified convention. Add test cases for empty vs empty and empty vs nonempty rather than letting a lab crash.

### DSP510-R2-015

- **Location:** 6.2, pp. 233–235, seed-candidate explanation
- **Categories:** 1,4
- **Severity:** medium
- **Description:** The prose says that without a cap d3 and d4 would be reported as reusing each other. At this stage a shared seed creates only a candidate pair, and the lesson's own later alignment stage may reject it. The frequency cap changes candidate generation rather than demonstrating historical reuse.
- **Proposed fix:** Replace 'reported as reusing' with 'sent to the candidate-alignment stage'; report candidate recall separately from verified reuse classifications. This is distinct from R1-040's repeated-position bug.

### DSP510-R2-016

- **Location:** 6.3, pp. 245–246, difflib explanation
- **Categories:** 1,4
- **Severity:** medium
- **Description:** The lesson says the SequenceMatcher alignment gives the reading a person would on short passages. Its heuristic matches contiguous blocks, is not a minimum-edit-distance alignment and can select a different match when words recur or order changes. Short length does not guarantee a unique philologically sound alignment.
- **Proposed fix:** Label the displayed 12/18 identity as conditional on this alignment; show a repeated-word example with an alternative plausible alignment and let the learner flag it. Python docs: https://docs.python.org/3/library/difflib.html .

### DSP510-R2-017

- **Location:** 7.1, pp. 273–274, q6 and common mistakes
- **Categories:** 1,4
- **Severity:** medium
- **Description:** The model makes same genre/period and inclusion of the true author categorical prerequisites for a fair style comparison. They are sensible controls for this closed-set attribution exercise, not universal requirements for studying stylistic variation. The truth of membership in a disputed set cannot be assumed from a catalogue.
- **Proposed fix:** Distinguish descriptive style comparison from closed-set identification and open-set attribution; identify genre and period as factors to control or explicitly model. Do not require knowing the answer as a condition of investigating it.

### DSP510-R2-018

- **Location:** 7.3, p. 291–292, exercise c2
- **Categories:** 1,4
- **Severity:** medium
- **Description:** The key 23.8 assumes the 300 quoted tokens are part of the total 1000 (700 own words). The wording can also be read as 1000 tokens of B plus 300 quoted tokens, which gives (22×1000+28×300)/1300=23.3846 per 1000.
- **Proposed fix:** State explicitly that the total length including quotation is 1000 tokens, of which 700 are B's own; or accept the alternative interpretation if stated. The model's arithmetic is correct under its intended reading.

### DSP510-R2-019

- **Location:** 7.4, pp. 300–301, constructed co-occurrence example
- **Categories:** 4
- **Severity:** medium
- **Description:** The claim that the merchant word belongs to neither group clearly is based on presence in both, but no numeric comparison of its group associations is shown. Recomputing the given documents yields merchant's co-occurrences with the first three terms =3,3,3, versus 3,2,2,2 with the travel terms. It is not equally associated by this metric.
- **Proposed fix:** Show both means (3.0 and 2.25), discuss why marginal frequencies and sample size matter, and present the ambiguous assignment as a modelling choice rather than a conclusion from the counts. The cross-group mean of 19/12=1.5833 is correct.

### DSP510-R2-020

- **Location:** 8.1, p. 312, named-entity recognition
- **Categories:** 1,4
- **Severity:** medium
- **Description:** The text calls cutting a known person's name into ism, kunya, nasab, laqab and nisba named-entity recognition. NER identifies mention spans and entity types; parsing internal name structure is a related but separate task, and a person-labelled span need not supply its internal fields.
- **Proposed fix:** Differentiate mention detection, name-part tagging/parsing and identity linking. Show the outputs and measure their errors separately. This is independent of R1-047's particular name-parser heuristic.

### DSP510-R2-021

- **Location:** 8.2, pp. 321–324, entry as unit and interpretations
- **Categories:** 1,4
- **Severity:** high
- **Description:** The chapter claims one entry equals one person and that counting entries counts persons. Later module 8 explicitly distinguishes mentions from resolved persons; duplicate or alternative entries, cross-references and multiple biographies of one person can invalidate this equation.
- **Proposed fix:** Use 'entries/biographical records' as the unit until identity is resolved. Report separate entry counts and deduplicated person counts with uncertain merges and provenance. The toy 12-entry table remains correct.

### DSP510-R2-022

- **Location:** 8.2, pp. 321–323, tagging dates and code
- **Categories:** 1,4
- **Severity:** medium
- **Description:** The prose implies Arabic-Indic digits must be converted before Python can recognise them. Python 3 Unicode \d and int() handle Arabic-Indic decimal digits; the supplied explicit character class also already matches them. Additionally tag() returns None for a missing date, yet binning unconditionally executes year//50, which crashes on missing dates.
- **Proposed fix:** Explain explicit ASCII [0-9] versus Unicode \d; digit folding is a reproducibility choice, not a universal necessity. Add missing-year and missing-region categories/exclusion counts and a test for each. See https://docs.python.org/3/library/re.html and https://docs.python.org/3/library/functions.html#int .

### DSP510-R2-023

- **Location:** 8.2, pp. 322–324, region tagging
- **Categories:** 1,4
- **Severity:** medium
- **Description:** The assertion that a nisba tag gives one value per man at most is a limitation of the toy's next(...) call, not a feature of Arabic biography. Module 8.1 teaches multiple nisbas, which may refer to different places or kinds of attribution.
- **Proposed fix:** Store each attested nisba separately, with type, source and uncertainty. Declare a specific precedence or multi-label counting rule only if the research question requires a single region.

### DSP510-R2-024

- **Location:** 8.3, pp. 332–333, GOLD and found/score
- **Categories:** 1,4
- **Severity:** high
- **Description:** The evaluation reduces records to (entry,field,value). It ignores span, status, qualifiers and competing assertions. Thus a system returning 650 as an exact death year and 703 as an unqualified exact date can still score perfect against the key, even though one is a lower bound and the other an alternative.
- **Proposed fix:** Include assertion status, qualifier, source span and calendar in the gold record. Score value extraction and qualifier/provenance accuracy separately; add deliberately wrong exact-date records to the test. This differs from R1-050's finite-range encoding.

### DSP510-R2-025

- **Location:** 8.3, pp. 332–333, scoring and extract2
- **Categories:** 4
- **Severity:** medium
- **Description:** The same four invented entries are used to identify the missing teacher pattern, repair the extractor and report improved performance (recall 2/3→3/3). This is a regression/development test, not independent validation, and the apparent 100% recall cannot generalise.
- **Proposed fix:** Label the improvement as a development-set result, provide a separate unseen self-check fixture containing other formulas, and report the two scores separately.

### DSP510-R2-026

- **Location:** 9.2, pp. 363–365, degree and density definitions
- **Categories:** 1,4
- **Severity:** medium
- **Description:** The simple graph formulas require no loops and no parallel edges; without those constraints an undirected loop contributes two to degree, and density for a multigraph can exceed one. The course introduces weighted/two-mode graphs nearby, so learners may transfer the formulas incorrectly.
- **Proposed fix:** State graph-class assumptions next to each formula and supply a self-loop/parallel-edge counterexample or reject such inputs explicitly. Distinguish edge weight from multiplicity and simple degree from weighted degree.

### DSP510-R2-027

- **Location:** 9.4, pp. 386–388, confirming hand figures
- **Categories:** 4
- **Severity:** medium
- **Description:** The text concludes that agreement on the small example establishes that loading is right and the same calls can be applied to the large graph. The check establishes behaviour for this fixture, not integrity of the actual source import; the toy does not exercise duplicate rows, blank IDs, unexpected whitespace or conflicting identifiers.
- **Proposed fix:** Add an import audit on the real dataset: input/output node and edge IDs, duplicate and rejected rows, isolates and direction checks. Add a malformed fixture with expected failures rather than treating a seven-measure smoke test as sufficient.

### DSP510-R2-028

- **Location:** 10.2, pp. 412–414, exhaustive partition search
- **Categories:** 1,4
- **Severity:** medium
- **Description:** The claim that nobody can check the best partition on a large graph is categorical. Exhaustive Bell-number enumeration is infeasible in general, but exact optimisation, bounds and certificates may be practical for some instances; heuristics can also be compared.
- **Proposed fix:** Say exhaustive search rapidly becomes infeasible and Louvain does not guarantee optimality; use bounds, alternative algorithms or repeated runs where appropriate. This is a distinct statement from R1-057's interpretation of communities.

### DSP510-R2-029

- **Location:** 10.3, pp. 422–423, exact-label example and c1
- **Categories:** 4
- **Severity:** low
- **Description:** The numeric c1 asks two outputs (number of qualifying labellings and p-value), while its answer schema accepts only the decimal p-value 0.33. The correct outputs are 2 of 6, exact p=1/3.
- **Proposed fix:** Split into two numeric items or clearly ask only for the decimal, retaining the exact count in the worked steps. The six-node enumeration is consistent with 2,8,8,2 counts for 4,2,1,0 same-city edges.

### DSP510-R2-030

- **Location:** 10.4, pp. 436–438, constructed author-selection model
- **Categories:** 1,4
- **Severity:** high
- **Description:** The prose defines the author as writing entries for local men and retaining ties that appear in those entries, but the code drops EVERY edge incident to a woman when include_women=False, including ties that could be named in a man's entry. It therefore models both entry exclusion and total suppression of female names/relations, not just absence of women's entries.
- **Proposed fix:** Separate include_women_as_entry_subjects from retain_women_as_mentioned_people. Run both scenarios and label the additional omission assumption; update downstream comparisons accordingly. Do not interpret this constructed exclusion rule as a finding about actual biographical works.

### DSP510-R2-031

- **Location:** 11.1, pp. 447–448, chain length definition and c1
- **Categories:** 1,4,5
- **Severity:** medium
- **Description:** The n−1 formula gives adjacent transmission assertions in a recorded path; if an identity is repeated, a merged graph may have fewer DISTINCT edges. The exercise asks how many edges the chain 'gives' without distinguishing path positions from deduplicated edges.
- **Proposed fix:** Specify n−1 link occurrences for a list of n named positions; distinct graph edges may be fewer. Include an explicitly malformed repeated-ID toy and flag rather than infer a historical transmission. This is separate from R1-061's chain-weight count.

### DSP510-R2-032

- **Location:** 11.2, pp. 457–458, common-link working rule
- **Categories:** 1,4,5
- **Severity:** medium
- **Description:** The code selects the highest fan-out by shortest graph distance from the authority. In a merged graph, bypass routes or ghost paths can change shortest distance without reflecting a transmitter's generation; the rule works for the hand-built bundle but is not a reliable ranking of transmission generations.
- **Proposed fix:** Name the output a topological fan-out candidate in this specific toy; compare original chain positions and branch provenance before any academic discussion. Never infer soundness, origin, or a grading from this result.

### DSP510-R2-033

- **Location:** 11.4, p. 481, all_teachers
- **Categories:** 1,4
- **Severity:** medium
- **Description:** The traversal starts with seen empty and queue containing the person. A cyclic asserted teacher graph can therefore add the starting person to its own list of indirect teachers. The function is not a safe general-purpose query even though the toy is acyclic.
- **Proposed fix:** Initialize visited with the starting ID and omit it from returned ancestors; flag cycles separately, retain path evidence and distinguish direct ties from indirect reachability. Add a two-node cycle test. No transmission judgment follows.

### DSP510-R2-034

- **Location:** 11.4, pp. 480–481, identifiers and relation direction
- **Categories:** 1,4
- **Severity:** medium
- **Description:** The assertion that two tables using the same identifier can join facts 'without argument' overstates identifier reliability. A shared ID may itself have been misassigned, or two source assertions may disagree. The lesson also says to write each fact once although later it preserves multiple attestations.
- **Proposed fix:** Say a shared identifier enables a mechanical join, not verification; preserve per-source assertions and reconcile identity/provenance separately. Distinguish canonical relation rows from assertion records.

### DSP510-R2-035

- **Location:** 12.1, pp. 490–492, coding guideline
- **Categories:** 1,4,5
- **Severity:** high
- **Description:** The guideline declares a hit wrong if it is inside a quotation, verse, heading or note. A quoted passage or note may itself preserve an actual recorded chain, depending on the defined corpus and unit. Blanket exclusion can hide genuine instances and distort comparisons between authors who quote differently.
- **Proposed fix:** First define included textual layers and whether the target is chain openings or any link; code a quoted chain as included, excluded-by-scope or ambiguous rather than inherently false. Keep transmission extraction descriptive and source-attributed.

### DSP510-R2-036

- **Location:** 12.1, p. 492, stratified error comparison
- **Categories:** 1,4
- **Severity:** high
- **Description:** The lesson compares 250 vs 162 detected formulas, then precision-adjusted 236.111 vs 121.5 and interprets the direction as book A 'uses the formula more'. No token denominators are given; even the precision-adjusted counts cannot establish relative frequency. The ratio 1.9433 is a ratio of estimated correct hits, not usage rates.
- **Proposed fix:** Supply token counts for both books under one rule and compute per-million estimated correct-hit rates; without these, restrict the finding to counts of correctly detected hits. R1-071 addresses recall; this is the independent missing-denominator issue.

### DSP510-R2-037

- **Location:** 12.1, pp. 492–493, lab checkpoints
- **Categories:** 4
- **Severity:** medium
- **Description:** The lab offers the constructed table of 412 hits as an alternative to a learner's own result, but gives aggregate counts and example sampling positions rather than the 412 actual labelled contextual records. A learner cannot carry out the promised random-sample reading on those numbers alone.
- **Proposed fix:** Provide a compact frozen synthetic fixture of contextualised rows with source IDs, a checking sheet and a separately revealed answer key, or specify an accessible previous fixture. Supply at least enough records for a genuine 30-case draw.

### DSP510-R2-038

- **Location:** 12.2, pp. 499–500, manifest code
- **Categories:** 1,4
- **Severity:** high
- **Description:** The sample runs write_manifest immediately before check_manifest. A learner rerunning the entire snippet after editing a raw file overwrites the baseline and gets 'ok'. The checker also ignores unexpected new raw files, and an unchanged digest is strong evidence, not mathematical proof of equality.
- **Proposed fix:** Separate one-time manifest creation from later verification, keep the baseline read-only, compare the current and expected file sets, and test altered/missing/extra files. State SHA-256's collision limitation. Do not regenerate the reference manifest during verification.

### DSP510-R2-039

- **Location:** 12.2, pp. 500–501, cleaning example
- **Categories:** 4
- **Severity:** medium
- **Description:** The worked cleaner drops a distinct row ID on the basis of matching name and death year, contrary to the mention/person separation taught in 8.4. It acknowledges this is a choice, but demonstrates the unsafe choice as the normal cleaning workflow.
- **Proposed fix:** Use truly identical source-record IDs for the duplicate fixture, or retain both Ghalib rows and flag a possible identity match. Preserve an exclusion ledger, not merely counts. The stated 6=3+2+1 reconciliation is arithmetically correct for the current toy.

### DSP510-R2-040

- **Location:** 12.3, pp. 509–511, licence guidance
- **Categories:** 2,4
- **Severity:** high
- **Description:** The licence table omits CC BY-NC-SA 4.0 despite OpenITI being the principal course corpus and its official documentation specifying that licence. The generic discussion of attribution and share-alike alone omits the noncommercial restriction that matters for reuse.
- **Proposed fix:** Add the actual OpenITI release licence, its noncommercial and share-alike conditions, and release-specific citation examples. Explain what is and is not covered by the licence rather than treating all derived data identically. Official documentation: https://openiti.org/documentation/ . This specific omission differs from R1-074's general CC0 problem.

### DSP510-R2-041

- **Location:** 12.4, pp. 522–523, cumulative review code
- **Categories:** 4
- **Severity:** medium
- **Description:** The instruction says if any result differs, find which definition the learner misremembered; a discrepancy could instead come from the published code, an ambiguous direction, input transcription or rounding. This contradicts the earlier insistence on not assuming the tool is right.
- **Proposed fix:** Tell learners to reconcile definitions, inputs, rounding and code before attributing the discrepancy. The six listed worked outputs independently check as 1500, 3, 0.8/0.6667/0.7273, 0.4/0.6667, 0.8, and 12/0.6/0.3.

## Selected independent arithmetic checks (not new findings)

These checks are recorded for traceability, not as additional defect IDs.

- 3.4: 7 kept versions, century counts 2+3+1+1=7; 5 named editions, 2 unknown; quality 2+4+1=7.
- 4.1: six pairs of rates per million: 11000/14000, 6500/6000, 2000/1800, 1500/3000, 2500/500, 800/800.
- 4.2: 5/11=45.45%, 3/11=27.27%, 2/11=18.18%, 1/11=9.09%. Rounded whole percentages sum to 99%; not an arithmetic defect.
- 4.3: 64/10=6.4, log2=2.6781; 3/0.06=50, log2=5.6439.
- 4.4: unsigned four-cell G² recalculated for eight rows: 421.1342, 202.3935, 175.3700, 15.6162, 2.3805, 0, 103.9671, 78.6005; see ordering issue above.
- 5.2: priors 0.6,0.1,0.3, unnormalised 0.03,0.05,0.03, total 0.11; scores 0.2727,0.4545,0.2727.
- 5.3: 45/55=0.81818, 85/100=0.85, harmonic mean of 0.60 and 0.30=0.40; 49/58=0.84483 and 49/60=0.81667.
- 5.4: 300×0.35/(7/12)=180; 25/40=62.5% increase.
- 6.1: Jaccard 5/7=0.7143, cosine 5/6=0.8333; repeated-count example 9/10=0.9; exercise 3/7=0.4286 and 3/sqrt(24)=0.6124.
- 6.2: 9−3+1=7; 2000×1999/2=1,999,000; 8×2−1−2=13.
- 6.3: 12 agreement columns +1 change +3 first-only +2 second-only=18; identity 2/3.
- 7.1: ten sample rates 18,23,13,9,8,9,7,7,5,3 from the counts given.
- 7.2: small hand example distances 0.500, 1.167, 0.833 (P,Q,R); correct ranking P,R,Q.
- 7.4: mixture 0.3×0.02+0.7×0.30=0.216; expected 108 of 500; market probability 0.104; exercise 0.2×0.01+0.8×0.25=0.202.
- 8.2: precision 27/30=0.9; corrected count 3000×0.9/0.8=3375 under stated assumptions.
- 8.4: 6 choose 2=15.
- 9.2–9.4: 10 nodes, 9 edges, degree sum 18, density 9/45=0.2, components 1,3,6; directed fixture 7/30=0.23333.
- 10.2: two triangles plus bridge Q=2×(3/7−(7/14)^2)=0.357143; 12-node fixture Q=16/19−484/1444=0.506925.
- 10.3: 6 choose 3=20, 2/20=0.1; 4 choose 2=6, 2/6=0.33333; Monte Carlo example (4+1)/(999+1)=0.005.
- 10.4: union of 6 and 6 with intersection 2 =10.
- 11.3–11.4: 15 statements −9 distinct ties =6 repeated statements; 18 rows−12 triples=6.
- 12.1: 4/30=0.13333, 26/30=0.86667; 412×26/30=357.07; stratification 30×250/412=18.204 and 30×162/412=11.796; 6/30=0.2.
- 12.2: 1000−37−13=950.
- 12.4: cumulative numeric outputs as above.

## External source checks consulted

- OpenITI official documentation, licence and citation: https://openiti.org/documentation/
- Smith, Cordell and Mullen, article record (author names, year, volume and pages E1–E15): https://doi.org/10.1093/alh/ajv029
- Rybicki and Eder, article record (2011, 26(3), 315–321): https://doi.org/10.1093/llc/fqr031
- Dukes, Atwell and Habash, University of Leeds repository record (2013): https://eprints.whiterose.ac.uk/id/eprint/81650/

The checked article metadata do not in themselves verify every paraphrase in the lessons. Other technical corrections follow from the supplied examples and standard definitions; documentation URLs in the issues are suggested verification references.

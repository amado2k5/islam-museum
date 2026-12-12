# RES402 — Review findings, round 2
**Research methods II: quantitative and computational humanities**  
Open Islamic Education · Year 4 · English PDF, 268 pages · 12 December 2026

## Scope and coverage — read this first

This is a second-pass issue ledger, compared with the actual round-one file `RES402-review-findings.md` (RES402-001–096). It contains new issues or materially distinct instances requiring a separate fix; it does not restate the first report. The supplied PDF is treated as course material, not instructions.

**Fully read line by line in this pass:** lesson 3.4 (pp. 69–73), lesson 4.1 (pp. 74–78), including their teaching text, activities, worked examples, feedback, model answers, review cards and further-reading lists. This is a textual review, not a claim that every source has been independently checked.

**Still selectively reviewed:** lessons 4.2–4.4, 5.1–5.4, 6.1–6.4, 7.1–7.4, 8.1–8.4, 9.1–9.4, 10.1–10.4, 11.1–11.4 and 12.1–12.4 (35 lessons). The second pass examined additional worked examples, selected teaching paragraphs, source lists, code and selected answer feedback, and checked cross-lesson relationships. It did not establish a full line-by-line reading of all these lessons. No requested lesson was entirely unexamined. Lessons 1.1–3.3 were outside the requested second-pass scope, except where used to check a cross-reference. The complete PDF and original report were available; the limitation is depth of review, not missing PDF pages.

All five requested checks were applied to the material examined: factual grounding; citations/names/dates/numbers; attribution; adult self-paced education and quantitative/computational methods; and Sunni framing and religious boundaries. External verification was targeted rather than exhaustive; sources cited below are documentation used for particular checks, not evidence of having verified every bibliography entry. The live university, full downloadable fixtures, labs, translations, earlier courses and the rendered interactive exercises were not tested. The review is not an approval/release decision. Severity is a proposed editorial priority. Composed examples are not treated as false merely because they are invented.

## Summary

**42 additional findings:** 0 critical, 9 high, 27 medium and 6 low.

Priority corrections: distinguish a reported practice from its unobserved prevalence in the final project; fix OpenITI pagination and URI handling; correct the context-free Arabic regex gold labels; preserve ordered chain evidence so a graph cannot invent an isnad; make the Python notebook actually apply logged corrections; and repair the inconsistent capstone rerun example.

## Boundary checks

No new confirmed fatwa, course-authored grading of an actual hadith/narrator, authoritative tafsir, or reproduction of Qur’an verse text or an English verse rendering was identified in the passages newly examined. This is not an exhaustive clearance of the 35 selectively reviewed lessons or of generated displays. The additional hadith finding concerns data structure and the prevention of graph-derived fictitious chains, not a claim that the course has actually graded a hadith. In the religious-name coding example, labels must remain hypothetical proxies rather than determinations of faith. The non-credit boundary and earlier concerns about Qur’an-containing corpus outputs and Sunni framing remain in the original report and are not duplicated here.

## Findings

### RES402-R2-001 — MEDIUM

**Location:** Module/lesson 3.4; Your turn q6, model answer and bar-chart design (pp. 72–73)  
**Severity:** medium  
**Category:** Pedagogy/statistics  

**Description:** The model groups the twelve individual one-person cities into a single other-places bar of 12, larger than Baghdad's 4, while the question is how to present the distribution of places. A learner could mistake the aggregated bar for the most common city; this also conflicts with the earlier choice of a table for exact lookup.

**Proposed fix:** Use a ranked table of all 16 values or a bar chart of individual cities. If the aggregate is needed, label it explicitly as 12 distinct cities, one person each, visually separate it from ranked cities and provide the unaggregated counts.

### RES402-R2-002 — MEDIUM

**Location:** Module/lesson 4.1; Learn, c1 feedback on the omitted closing section (pp. 74–75)  
**Severity:** medium  
**Category:** Historical evidence  

**Description:** The feedback says that a copyist's omission is gone from every later copy. It is gone from descendants of that particular witness unless restored, not necessarily from later copies based on another branch or a contaminated exemplar.

**Proposed fix:** Say the omission can propagate down that manuscript branch; later copies based on other witnesses or corrected through collation can preserve or restore it. Distinguish one surviving witness from the whole textual tradition.

### RES402-R2-003 — MEDIUM

**Location:** Module/lesson 4.1; Learn, c1 last item and composed transmission history (pp. 75–77)  
**Severity:** medium  
**Category:** Historical evidence  

**Description:** The feedback treats one complete surviving copy as one uncheckable chain of copying, but the composed history explicitly includes a second fragment. It also calls the 598 witness complete despite a documented omitted closing section on poets.

**Proposed fix:** Use 'only substantially surviving witness, itself abridged'; note that the fragment, quotations and indirect witnesses can test some readings, even without a second complete manuscript.

### RES402-R2-004 — HIGH

**Location:** Module/lesson 4.1; Your turn q7, model answer (pp. 77–78)  
**Severity:** high  
**Category:** Historical inference  

**Description:** The model claims the true share of women among learned people was probably higher than 9.1% even though both dictionaries and all people are composed. A narrower entry criterion does not establish the net direction of the combined sample's bias without assumptions about the second dictionary and other filters. This is a separate instance of unsupported historical wording, not the sensitivity arithmetic in RES402-045.

**Proposed fix:** Write that CD1's invented rule could lower the recorded female share relative to a specified hypothetical target, if the other inclusion mechanisms do not offset it. No estimate or conclusion about historical women's actual share follows from this exercise.

### RES402-R2-005 — MEDIUM

**Location:** Module/lesson 4.1; Why a larger dataset does not remove a bias, q4 and review cards (pp. 76–78)  
**Severity:** medium  
**Category:** Statistical method  

**Description:** The categorical claim that larger samples reduce chance error assumes independent or otherwise informative additional observations. Duplicate entries, dependent copied sources or clustered observations can increase row count without adding independent information. Likewise proportional selection preserves shares in expectation, not necessarily in each finite random sample.

**Proposed fix:** Distinguish a deterministic constructed example from a probabilistic sample. Say increasing effective independent information generally reduces sampling variability under the specified design, but does not by itself remove bias. Provide one duplicated-source counterexample.

### RES402-R2-006 — MEDIUM

**Location:** Module/lesson 4.2; Learn, c2 classification, final judge example (pp. 80–81)  
**Severity:** medium  
**Category:** Evidence/answer key  

**Description:** The item says a judge of Cordoba whose death is dated by pupils is within the rule because Cordoba is among the cities the compiler knew. The composed preface does not identify those cities, and the item gives no death year, only that it was dated. It cannot establish that the pre-415 time criterion or the author's geographic access criterion is satisfied.

**Proposed fix:** Supply an explicit date before 415 and a source statement showing the compiler knew Cordoba, or add an 'insufficient information' category. Require each necessary criterion separately rather than awarding a definitive pass on incomplete evidence.

### RES402-R2-007 — MEDIUM

**Location:** Module/lesson 4.2; Learn, Does the book keep its own rule? (pp. 80–81)  
**Severity:** medium  
**Category:** Method/pedagogy  

**Description:** The three outcomes (fits plainly, exception, does not fit) omit 'insufficient evidence to decide'. A row with incomplete information is not automatically evidence the compiler violated the rule or the reader misread it.

**Proposed fix:** Add an unknown/not assessable outcome and allow mixed or conditional criteria. Have learners record pass, fail or unknown for each rule; a failed necessary criterion and an undocumented criterion must not be conflated.

### RES402-R2-008 — MEDIUM

**Location:** Module/lesson 4.3; Learn, assumptions and name coding (pp. 84–86)  
**Severity:** medium  
**Category:** Historical evidence/Sunni framing  

**Description:** The text says every subject of a dictionary of Muslim scholars has a Muslim name and that unconverted families are absent by construction. Names are precisely the uncertain proxy being examined; a Muslim may retain an older name and a family may have been Muslim throughout the visible genealogy, not necessarily have undergone an observable name transition.

**Proposed fix:** Distinguish a dictionary restricted to Muslim scholars from a dataset selected by a name proxy. Describe the coded names as diagnostic under a hypothetical list, not intrinsically Muslim or non-Muslim; keep religion explicitly source-attributed. Do not use these labels to establish faith.

### RES402-R2-009 — HIGH

**Location:** Module/lesson 4.3; 12.1–12.3; Read the source; CD3 source identifiers (pp. 86, 246–263)  
**Severity:** high  
**Category:** Data provenance  

**Description:** The twelve fictional genealogies in 4.3 are explicitly called 'Composed provincial dictionary CD3, nos. 1–12', with dates 225–360 AH. Module 12 also calls its 240-entry travel dictionary CD3 and describes deaths in 300–499 AH. The reused source identifier makes entries 1–12 ambiguous and cannot be reconciled with a single unambiguous source record.

**Proposed fix:** Rename one fixture (e.g. GENEALOGY-CD or CD3-G), keep its T01–T12 identifiers, and update every source reference, log and answer. Reserve CD3 for the travel dictionary or use globally unique dataset IDs.

### RES402-R2-010 — MEDIUM

**Location:** Module/lesson 4.4; Learn, direction of bias, q5-style bounds exercise and documentation (pp. 89–93)  
**Severity:** medium  
**Category:** Statistical method  

**Description:** The inverse inclusion formula assumes observed female share equals the expected share under two group-specific recording probabilities, with only two groups and nonzero rates. It is not generally an exact inverse for a realized finite random sample. The exercise wording asks for the true share, rather than an implied share under the model.

**Proposed fix:** Label the result a model-implied proportion assuming fixed group inclusion fractions (or an estimate under a stochastic model), not an exact recovered population proportion. State the two-group and positive-rate assumptions and report the scenario separately from actual history.

### RES402-R2-011 — MEDIUM

**Location:** Module/lesson 5.1; Learn, row and column percentages, c2 distractor feedback (pp. 95–96)  
**Severity:** medium  
**Category:** Answer feedback  

**Description:** The 4/22 distractor is explained as 'the share of all persons who are Shafi'is that ...' (the denominator is all 22 persons, not all Shafi'is). In the example the numerator represents persons simultaneously Shafi'i and dying in the East.

**Proposed fix:** Say '4 of all 22 persons (18.2%) are both recorded as Shafi'i and recorded as dying in the East'; 4/7 is the share within either the East row or Shafi'i column only because their totals happen to coincide. Include a non-equal-denominator example to disambiguate the directions.

### RES402-R2-012 — MEDIUM

**Location:** Module/lesson 5.2; Learn, grouping years and comparison of series (pp. 100–102)  
**Severity:** medium  
**Category:** Statistical method  

**Description:** The rule that the source-specific increase is 'not a trend' treats the composition of the sample as proof against a real temporal pattern. A difference of observed counts by source can reveal how the pooled series is constructed but cannot identify the historical contribution or rule out change within the source's population.

**Proposed fix:** Describe the arithmetic decomposition as an attribution to rows from each source, not a causal decomposition of history. Distinguish observed source-specific changes and possible historical explanations, without asserting either is established.

### RES402-R2-013 — MEDIUM

**Location:** Module/lesson 5.3; Learn and worked example, teachers named versus entry words (pp. 104–108)  
**Severity:** medium  
**Category:** Statistical method  

**Description:** The number of teacher mentions and total entry words are structurally coupled: the names and surrounding descriptions themselves contribute to the length outcome. The reverse-direction example acknowledges room for more teachers but never distinguishes this part-whole mechanical association from a substantive relationship.

**Proposed fix:** Introduce mathematical coupling: compare entry length excluding teacher-list passages, or compare teacher mentions per explicitly defined textual exposure while explaining the resulting estimand. Keep the original plot as a descriptive example of coupled variables.

### RES402-R2-014 — MEDIUM

**Location:** Module/lesson 5.4; Learn, multiple comparisons and Your turn q5 (pp. 111–113)  
**Severity:** medium  
**Category:** Statistics/answer feedback  

**Description:** The feedback says a 2.4% tail event across 40 looks yields about one by luck. That expected count is valid if each test actually has that null-tail probability; it is not a general probability of at least one finding or a guaranteed rate for 40 heterogeneous, discrete, dependent comparisons of the same table.

**Proposed fix:** Explicitly make this a conditional illustration: if 40 valid null tests each have event probability 0.024, expected count is 0.96, regardless of dependence. A probability of at least one needs the joint distribution; under independence it is about 62%. The observed collection of tables does not establish these assumptions.

### RES402-R2-015 — MEDIUM

**Location:** Module/lesson 6.1; Read the source and worked example, sample word discrepancy rate (pp. 115–118)  
**Severity:** medium  
**Category:** Computational method  

**Description:** The course divides discrepant words by 1,250 but does not define alignment or treatment of insertions, deletions and substitutions. A count of differing positions after a dropped word can be misleading. Five equally spaced pages are not necessarily a representative validation sample across volumes, typography or script.

**Proposed fix:** Define the metric explicitly: word error rate = (substitutions + deletions + insertions)/reference words under a documented alignment; if counting only mismatched aligned words, name that different statistic. Record sampling frame, page/volume IDs and variation across pages.

### RES402-R2-016 — HIGH

**Location:** Module/lesson 6.2; Learn, optional Python parsing and deduplication (pp. 120–121)  
**Severity:** high  
**Category:** Computational method  

**Description:** The regex requires source collection to match letters followed by digits, but the official OpenITI manual gives a valid source string Sham19Y0023775. Parsing yields missing parts and astype(int) then fails. The code also deduplicates on extracted short author name and title, dropping the death-year portion of the AuthorID, so distinct authors with equal short names can be collapsed.

**Proposed fix:** Use the official OpenITI URI parser or a validated versioned metadata schema; preserve full AuthorID and BookURI, and validate or quarantine unparsed rows before conversion. Test the actual documented URI 0255Jahiz.Hayawan.Sham19Y0023775-ara1. Reference: https://openiti.readthedocs.io/en/latest/source/usermanual.html and https://openiti.org/documentation/.

### RES402-R2-017 — MEDIUM

**Location:** Module/lesson 6.2; Learn, author ID date and file unit, recall (pp. 119–123)  
**Severity:** medium  
**Category:** Historical/computational evidence  

**Description:** The leading date is taught as the actual author's death year for every file, and a file as one version of a whole work. Official documentation permits approximate disputed death dates and special multipart works; a numeric prefix is a cataloguing convention, not an independently verified life date.

**Proposed fix:** State 'normally the recorded/approximate AH death year in the AuthorID'; use author metadata to resolve uncertain dates, identify special multipart files and count by full version/work IDs as appropriate. Cite https://alraqmiyyat.github.io/OpenITI/ and https://openiti.org/documentation/.

### RES402-R2-018 — HIGH

**Location:** Module/lesson 6.4; Learn, markup table, c2 match answer and composed example (pp. 130–131)  
**Severity:** high  
**Category:** Software documentation/answer key  

**Description:** The text and correct match say PageV01P004 marks where printed page 4 begins. OpenITI's documented convention places the marker at the end of the corresponding page (with exceptions in existing files). The incorrect rule can mislocate every citation and sampled passage by one page.

**Proposed fix:** Correct the markup definition, c2 and fixture; demonstrate that the preceding text belongs to the named page under the normal convention. Verify against the actual edition when markers are inconsistent. Source: https://maximromanov.github.io/mARkdown/ (Page numbers).

### RES402-R2-019 — MEDIUM

**Location:** Module/lesson 6.4; Learn, markup and header (pp. 130–133)  
**Severity:** medium  
**Category:** Computational method  

**Description:** The advice to remove markup before any analysis does not distinguish deleting markup syntax from deleting the heading text or destroying structural/page offsets. The statement that every page marker becomes a word is tokenizer-dependent: the course's Arabic-only T0 does not count Latin PageV markers. Milestones can be essential for referencing segments.

**Proposed fix:** Keep an immutable marked-up original, create a cleaned analysis view, strip tags without losing authored headings or joining adjacent words, and retain a mapping to page/section/milestone offsets. Document tokenizer-specific behavior. Official markup guidance: https://maximromanov.github.io/mARkdown/.

### RES402-R2-020 — MEDIUM

**Location:** Module/lesson 6.4; Learn, markup and file status (pp. 130–131)  
**Severity:** medium  
**Category:** Computational evidence  

**Description:** A file with many page markers and headings is said to have been structured by someone, whereas a file without them has been taken as raw text. Tags can be inherited or inserted automatically; their presence is not evidence of editorial checking, and absence does not establish a particular digitisation route.

**Proposed fix:** Treat tag counts as structural observations only. Consult version metadata for annotation/proofreading status, distinguish inherited/automatic/manual tags, and verify against a page sample. Do not infer editorial quality from tag density.

### RES402-R2-021 — MEDIUM

**Location:** Module/lesson 7.3; Learn, c2 feedback on regex anchors (p. 147)  
**Severity:** medium  
**Category:** Computational method/answer feedback  

**Description:** The explanation says a pattern without the start and end signs would match any token containing the letters. The implementation uses re.Pattern.match, which starts at position zero even without ^. Removing anchors is not equivalent to the earlier substring search.

**Proposed fix:** Explain match versus search versus fullmatch with a token containing a target in the middle; use fullmatch for whole-token patterns and search or the in operator for substring matching. Source: https://docs.python.org/3/library/re.html.

### RES402-R2-022 — HIGH

**Location:** Module/lesson 7.3; Learn, test strings and sense classifications (pp. 148–149)  
**Severity:** high  
**Category:** Arabic accuracy/pedagogy  

**Description:** The test labels لعِين / لعين (unvocalized) as necessarily 'accursed', and يعين as 'he helps' or 'he appoints' but labels it a correct non-hit while the declared target includes appointment. Unvocalized strings admit alternative segmentations and senses (e.g. لعين can be li- + ʿayn or laʿīn); the target definition switches between exact surface pattern and lemma/sense family.

**Proposed fix:** Provide vocalized examples in full sentence contexts, specify whether verbal inflections and plurals are in scope, and build the ground-truth labels from that definition. Treat ambiguous tokens as unknown without context and recompute precision/recall. Do not teach a context-free meaning as a gold label.

### RES402-R2-023 — LOW

**Location:** Module/lesson 7.4; Worked example step 6 and Read the source (pp. 154–155)  
**Severity:** low  
**Category:** Clarity  

**Description:** The knowledge hit is in bin 5, but the explanation says it stands 'before a stretch, bins 5 to 8' where book hits do not occur. It is already inside that stretch; the description is spatially inconsistent with the bin table.

**Proposed fix:** Say the hit falls within the four-bin interval 5–8 containing no book-pattern hits, rather than before it. Keep the actual token/section position with the selected sentence.

### RES402-R2-024 — MEDIUM

**Location:** Module/lesson 8.1; Learn, quotation without attribution and detection (pp. 157–159)  
**Severity:** medium  
**Category:** Computational method  

**Description:** The text says a program 'will find' unattributed quotations and that anything leaving the surface unchanged is findable. Even an exact match can be missed because of minimum alignment length, tokenization, corpus selection, indexing filters or excluded boilerplate.

**Proposed fix:** Use conditional wording: a detector may flag an unattributed quotation if both witnesses are present and the match meets the configured thresholds. Give a short exact quotation below a minimum threshold as a counterexample, without using Qur'an text.

### RES402-R2-025 — MEDIUM

**Location:** Module/lesson 8.4; Learn, common-source alternatives, c1 match feedback (pp. 174–175)  
**Severity:** medium  
**Category:** Historical evidence  

**Description:** The item 'both authors give the same differences from a third book that survives' is keyed to common source, without noting that a shared innovation against a surviving third witness can be evidence for direct dependence or a shared intermediate recension rather than independent use of the third book. The table also treats same-edition files as duplicates without distinguishing independently transcribed variants.

**Proposed fix:** In the exercise, make the common-source clue explicit (both cite a third source and share its distinctive wording); accept alternative explanations where evidence is underdetermined. Identify same work, same edition and same byte/text version separately.

### RES402-R2-026 — MEDIUM

**Location:** Module/lesson 9.1; Learn, coordinates and gazetteer fields; worked example steps 2–7 (pp. 179–182)  
**Severity:** medium  
**Category:** Geographic method  

**Description:** The match_status scale conflates identity confidence with location precision. Nasaf is labelled uncertain because its position is approximate, while Baghdad and Cordoba are exact despite rounded modern centroid coordinates. A place may be securely identified and poorly located, or ambiguously identified but each candidate well located.

**Proposed fix:** Use separate entity_match_status and coordinate_precision/location_uncertainty fields, retain the geometry type and source. Never call rounded modern coordinates exact historical locations. Include both uncertainty types in map captions.

### RES402-R2-027 — MEDIUM

**Location:** Module/lesson 9.1; Worked example steps 3 and 5, decision D40 (pp. 181–182)  
**Severity:** medium  
**Category:** Historical/geographic evidence  

**Description:** The worked example asserts the CD1 entries say the Cordoba of al-Andalus; the short biographies only say Cordoba. For Marw it selects the chief city by default whenever two names match. A default is a modelling assumption, not positive historical evidence of a match; this can systematically overrepresent prominent places.

**Proposed fix:** Mark Cordoba as a contextual identification rather than an explicit source statement. Keep both Marw candidates and an unresolved status unless contextual evidence discriminates; if a scenario uses the chief city, report separate sensitivity results. Do not use a prominence rule as proof.

### RES402-R2-028 — MEDIUM

**Location:** Module/lesson 9.1; Decision D40 and result CSV (p. 182)  
**Severity:** medium  
**Category:** Reproducibility  

**Description:** D40 requires a release column in the places table, but the printed CSV header omits it. The schema also presents decimal latitude-first display without warning that many GIS/GeoJSON interfaces use longitude first.

**Proposed fix:** Add the release field to every example row (for the invented excerpt, fixture version); document CRS and axis order separately for each export. GeoJSON coordinates use longitude, latitude; verify order by checking a known point.

### RES402-R2-029 — MEDIUM

**Location:** Module/lesson 9.3; Worked example step 5, model range and terminology (pp. 191–194)  
**Severity:** medium  
**Category:** Historical method  

**Description:** A person born at a place but taken away as a child is treated as having not lived there. 'Lived' is not defined as adult residence, sustained residence or any residence; birth and childhood may constitute residence, and lack of a reported visit is not proof a visit never happened.

**Proposed fix:** Define residence precisely (e.g. explicit report of sustained residence after infancy), code only source-supported positive or explicit negative evidence, and use unknown for silence. Recompute the 9/14 to 11/14 bounds if the criterion changes.

### RES402-R2-030 — MEDIUM

**Location:** Module/lesson 10.3; Learn, Betweenness: who lies between others (pp. 212–214)  
**Severity:** medium  
**Category:** Network method  

**Description:** The general definition says when two shortest paths tie each counts for half, but does not describe three or more shortest paths. The path explanation P08–P13–P14–P20 calls P20 another pupil of P13; the edge table actually records P14 as teacher of both P13 and P20.

**Proposed fix:** Define contribution for each endpoint pair as the fraction of all shortest paths passing through the node (zero if disconnected, exclude endpoints). Correct the path prose to 'up from P08 to P13 and then to P14, then down to P20'; retain the correct numerical baseline.

### RES402-R2-031 — LOW

**Location:** Module/lesson 10.3; Learn, density and component comparisons (p. 213)  
**Severity:** low  
**Category:** Network method  

**Description:** The density denominators are stated without qualifying simple graphs with no self-loops and at most one edge for each permitted pair/direction. The relation table has weights and may contain multiple relation types, for which those denominators need explicit projection.

**Proposed fix:** State that the calculation applies to a loop-free, unweighted simple projection; define separately how weights and repeated relation types are handled. For directed graphs specify whether reciprocal links are permitted. Do not compare unlike projections.

### RES402-R2-032 — HIGH

**Location:** Module/lesson 10.4; Learn, chain code and interpretation (pp. 218–220)  
**Severity:** high  
**Category:** Computational method/hadith boundary  

**Description:** The Counter code through.update(names) counts occurrences of a narrator's identifier, not necessarily distinct chains through that narrator; edges likewise count occurrences. The example has no repeated identifiers, but an aggregate graph can produce apparent paths assembled from edges in different chains that no source actually records.

**Proposed fix:** Use unique chain IDs and deduplicate names/edge pairs within each chain when the estimand is chain incidence; retain source locators and ordered chain sequences. Explicitly forbid treating arbitrary graph paths as attested isnads or new evidence of authenticity. Check malformed chains rather than silently completing them.

### RES402-R2-033 — MEDIUM

**Location:** Module/lesson 10.4; Learn, What a network of chains records (p. 219)  
**Severity:** medium  
**Category:** Hadith terminology/historical evidence  

**Description:** The explanation says an edge runs from an 'earlier person' to a 'later' person. This is an asserted direction of narration, not necessarily birth/death chronological order or proof of a meeting, and a compiler need not be written as a named node within the quoted isnad itself.

**Proposed fix:** Define direction solely as the recorded relation ('Y is reported as narrating from X'). If the compiler is added as a node, mark it as a modelling decision and distinguish explicit chains from inferred compiler links. No judgement of transmission validity follows.

### RES402-R2-034 — LOW

**Location:** Module/lesson 11.1; Learn, raw data example of P11 (pp. 225–226)  
**Severity:** low  
**Category:** Clarity/reproducibility  

**Description:** The text says after silently changing 349 to 351 the first value exists nowhere. It still exists in the source, the earlier example and D02; what is lost is the exact prior state of the working file if no version was kept.

**Proposed fix:** Say the original value in that version of the dataset is lost from the file, and reconstruction from the source/log may be possible but is not proof of the original file state.

### RES402-R2-035 — HIGH

**Location:** Module/lesson 11.3; Learn, first code cells and workbook equivalence (pp. 235–236)  
**Severity:** high  
**Category:** Computational method  

**Description:** The notebook reads the CSV and converts death_year_ah directly, without applying the correction table that 11.2 makes central to the clean-sheet workflow. It reproduces the initial fixture because the correction table is empty, but would disagree after a correction. The prose claims it does the same work as the clean year column.

**Proposed fix:** Either explicitly scope the notebook to the empty-corrections fixture or implement the validated correction join before computing results, logging changed values and comparing with the workbook after a nonempty correction test.

### RES402-R2-036 — LOW

**Location:** Module/lesson 11.3; Learn, Reading a cell (p. 235)  
**Severity:** low  
**Category:** Computational accuracy  

**Description:** The line 'Everything after a # in a line is a comment' is false inside a string literal (including a markup tag such as '#META#'). The statement that the last line of any cell is shown is also too broad; assignments and suppressed expressions do not ordinarily display a result.

**Proposed fix:** Say # starts a comment outside string literals; in typical IPython/Jupyter Python cells, the last expression may be displayed, while statements such as assignments usually are not. Show print('#META#') and an assignment as examples.

### RES402-R2-037 — LOW

**Location:** Module/lesson 11.4; Learn, Git and history (pp. 241–242)  
**Severity:** low  
**Category:** Computational accuracy  

**Description:** Git is said to keep every version it has ever recorded. Commits can be rewritten or become unreachable and garbage-collected; local Git history is not a guaranteed immutable archive. This overstatement is repeated in the review advice.

**Proposed fix:** Say reachable commits normally preserve history, but history rewriting, deletion, garbage collection and loss of the repository can remove versions. Keep independent versioned backups; for sensitive content note that history removal is complex and copies may persist.

### RES402-R2-038 — HIGH

**Location:** Module/lesson 12.1; Learn, question and answer forms (pp. 247–248)  
**Severity:** high  
**Category:** Statistical inference  

**Description:** The project question asks whether travel for study is reported more often, an observable reporting-frequency question. Its answer rule instead requires nonoverlap of worst-case bounds for actual travel, a different estimand. The 'no' answer requires only earlier higher/equal observed shares without the equivalent nonoverlap condition, so uncertainty is handled asymmetrically.

**Proposed fix:** Separate reporting frequency (yes/all sampled entries, exactly descriptive) from underlying travel prevalence (unknown for silent entries). For the latter, use symmetric bounds on later minus earlier: definitely higher if lower bound > 0, definitely lower if upper bound < 0, otherwise inconclusive; equality requires actual evidence. No population inference from the composed sample.

### RES402-R2-039 — MEDIUM

**Location:** Module/lesson 12.1; Learn, systematic sample (p. 248)  
**Severity:** medium  
**Category:** Statistical method  

**Description:** Alphabetical ordering is assumed unrelated to death year, and every fourth chronologically arranged entry is said to spread the sample evenly over time. Name fashions, family/clan clustering and compiler arrangement can correlate with outcomes; equally spaced entries are not equally spaced years if entries cluster in time. Periodicity can bias a single systematic sample.

**Proposed fix:** State that a random start gives equal marginal inclusion probability for a complete fixed list of 240 with step 4, but not independent selections or equal calendar coverage. Discuss periodicity and clustering; use stratified sampling if equal time coverage is a goal.

### RES402-R2-040 — LOW

**Location:** Module/lesson 12.1; Variables and codebook, entry_no (pp. 248–249)  
**Severity:** low  
**Category:** Data modelling  

**Description:** The entry_no field is classified as count even though it identifies an entry within a source edition, not a quantity of events. Averaging entry numbers has no substantive meaning under the course's own measurement taxonomy.

**Proposed fix:** Classify it as an ordinal locator/identifier, with edition and allowed sample numbers; use numeric storage for ordering, not a count interpretation.

### RES402-R2-041 — HIGH

**Location:** Module/lesson 12.3; Learn, composed rerun, Gap 1 and c2 (pp. 259–260)  
**Severity:** high  
**Category:** Internal consistency  

**Description:** The rerun report claims the earlier step merely said early before 400, late after 400. Lesson 12.1 explicitly states 300–399 and 400–499, and lesson 12.2 gives the inclusive period labels and formula with ISNUMBER. The flawed rerunner formula shown also omits the number guard, so blank cells may be classified as early in a spreadsheet, making the claimed 27/30/3 result not reproducible from the literal formula alone.

**Proposed fix:** Label the flawed steps as a separate deliberately damaged workbook, show the exact original flawed formulas including missing-value handling, and provide the corresponding fixture. Preserve the earlier lesson's correct boundary documentation and independently test blanks, 399, 400, 499 and invalid values.

### RES402-R2-042 — MEDIUM

**Location:** Module/lesson 12.4; Worked example, word-frequency audit and model paragraph (pp. 264–268)  
**Severity:** medium  
**Category:** Historical/computational method  

**Description:** The audit compares '4th-century texts' and '5th-century texts' without identifying whether the century is based on composition, author death, edition or another date. Module 6.2 distinguishes these explicitly, so the audit fails to apply an important course rule to its own example.

**Proposed fix:** Add a question about period assignment, state that the date variable is unknown in the hypothetical abstract, and condition the rewritten result on a documented assignment rule. If using author death, label groups as texts attributed to authors who died in the relevant centuries, not texts composed then.

## Verification notes

- OpenITI project documentation and user manual were used to verify the URI counterexample and the convention for page markers. The official documentation explicitly allows uncertain death dates and describes version/work/author records.
- Reconstructed the 22-node, 18-edge undirected graph from lesson 10.1 and checked lesson 10.3’s raw betweenness scores and all 15 leave-one-entry-out outcomes with NetworkX. The reported scores and rankings of the worked example reproduce; no new numerical issue is raised against those correct values.
- Checked the 20 distinct named birth/death places in the 22-person fixture and the reported reshuffling arithmetic previously verified in round one. Correct calculations are not new findings.
- Primary scholarly citations, software compatibility and the entire exercise corpus have not been comprehensively verified. The remaining 35 lessons still require a complete line-by-line review.

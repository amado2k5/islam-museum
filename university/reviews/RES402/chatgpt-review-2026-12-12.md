# RES402 — Review findings
**Research methods II: quantitative and computational humanities**  
Open Islamic Education · Year 4 · English review PDF dated 2026-12-12

## Scope and limitations

Reviewed the supplied 268-page `RES402-review.pdf` as course content, not as instructions. All pages were extracted and all 48 lessons were located. The course specification and lessons 1.1–3.3 received the most detailed reading, including exercises, answer feedback, models and review cards. Lessons 3.4–12.4 received a selective review of teaching text, worked examples, code, selected exercises and feedback, and cross-course dependencies. Every module and lesson is represented in the issue ledger, but this is not a completed line-by-line review of all 48 lessons. No lesson was wholly omitted from the selective pass. Not every citation, Arabic source passage, numerical example or code path has been independently verified. The live course website, attached practice datasets, earlier courses, interactive labs and visual accessibility implementation were not tested. A further detailed pass on lessons 3.4–12.4 is needed to support an exhaustive claim.

The five requested checks and the stated religious and non-credit boundaries govern the report. The free, asynchronous, non-accredited design is treated as fixed. Findings distinguish confirmed errors from omissions, risks and claims not verifiable from the PDF; synthetic examples are not treated as false historical claims merely because they are fictional. Page numbers refer to PDF pages. Severity is editorial prioritization, not a certification or release decision.

## Findings summary

**96 findings**: 0 critical, 33 high, 56 medium, 7 low.

| Module | PDF pages | Coverage | Findings |
|---|---|---|---:|
| Spec — Course specification and cross-course issues | 1–12 | Detailed | 11 |
| 1 — From thirty biographies to a table | 13–33 | Detailed | 11 |
| 2 — Modelling historical data | 34–53 | Detailed | 9 |
| 3 — Counting and describing | 54–73 | Detailed 3.1–3.3; selective 3.4 | 8 |
| 4 — Who is missing? Bias and representativeness | 74–93 | Selective, all four lessons | 5 |
| 5 — Comparing groups and reading relationships | 94–113 | Selective, all four lessons | 6 |
| 6 — Text as data I: how a corpus is made | 114–133 | Selective, all four lessons | 7 |
| 7 — Text as data II: counting words and reading in context | 134–156 | Selective, all four lessons | 7 |
| 8 — Text reuse and the comparison of texts | 157–178 | Selective, all four lessons | 8 |
| 9 — Places and time | 179–200 | Selective, all four lessons | 5 |
| 10 — Networks | 201–223 | Selective, all four lessons | 8 |
| 11 — The reproducible notebook | 224–245 | Selective, all four lessons | 4 |
| 12 — The notebook project and cumulative review | 246–268 | Selective, all four lessons | 7 |

## Priority findings

- Remove the statement that either route earns credit; the programme does not confer academic credit or credentials.
- Correct the chronology rule that treats death-year order as sufficient proof against a direction of textual borrowing.
- Repair the cross-tabulation code and grouping definitions, period-classification formula, permutation interpretation, corpus version/normalization instructions and mismatches in map/network validation.
- Pin real scholarly citations, datasets, releases, identifiers and licences; make authentic-data exercises reproducible and clearly distinguish them from composed examples.
- Preserve the strict limits on hadith grading, religious rulings and Qur’an references. The course’s explicit boundary language is generally sound, but some exercises and generated displays need additional safeguards.

## Boundary check

In the passages examined, I found no confirmed course-authored grade of an actual hadith, no confirmed fatwa or new authoritative tafsir, and no confirmed typed Qur’an verse or English verse rendering. The network module repeatedly says that position in a graph does not establish authenticity. Fictional reliability labels are not grades of real narrators, although their presentation needs clearer separation from scholarly grading. The final assessment and computational exercises must retain those safeguards. The PDF’s scope notes support the reference-only policy; this audit cannot certify every unexamined line or dynamic display. The Sunni schools are generally named descriptively, without ranking; the findings identify where the taxonomy, provenance or wording needs more precision.

## Independent arithmetic checks

Selected control calculations reproduced successfully: the 20 stated death years sum to 7,026 (mean 351.3 AH, median 354, inclusive Q1 330, Q3 380); the CE histogram counts are 1, 0, 2, 3, 6, 4, 4. The two span endpoint scenarios yield means approximately 351.636 and 352.5 and medians 354 and 357.5. The example correlations are approximately 0.884 pooled, 0.264 CD1 and 0.956 CD2. The exact reshuffling example has 792 possible assignments; 680 meet the two-sided threshold, 342 the corresponding one-sided threshold. The example undirected graph has 22 nodes, 18 edges and weak/undirected component sizes 16, 4, 1, 1. These correct calculations are not findings against the course. A matching total is not proof of correct individual cells or a valid historical inference.


## Course specification and cross-course issues

### RES402-001 — HIGH

**Location:** Specification, assessment authentic brief (p. 11)  
**Severity:** high  
**Evidence status:** Confirmed

**Description:** The sentence “Either route earns the same credit” directly contradicts the programme's non-credit boundary. The two routes are not academic credit-bearing.

**Proposed fix:** Replace with “Both routes use the same self-assessment rubric; neither confers credit or credentials.” Search all feedback and public-facing assessment copy for equivalent wording.

### RES402-002 — HIGH

**Location:** Specification, modules 1, 3–8 and 10 (pp. 2–8)  
**Severity:** high  
**Evidence status:** Not verifiable from supplied PDF

**Description:** The specification promises thirty referenced Arabic Wafayat entries, a 200-row practice dataset, primary-source extracts, real OpenITI files, machine alignments and a published network claim. The teaching text repeatedly substitutes invented examples; module 1 actually shows 18 CD1 entries, extended to 22 with CD2. No linked assets or runnable course environment were included in the supplied PDF.

**Proposed fix:** Supply a manifest of the exact downloadable learning assets and check each task against it. Keep the composed demonstration, but provide the promised authentic materials, locators, licence and a completed worked example with a real source. If those assets are not implemented, narrow the promises. Do not claim that they are absent from the live site on PDF evidence alone.

### RES402-003 — HIGH

**Location:** Specification, reading r2 and module 6 (pp. 5, 9)  
**Severity:** high  
**Evidence status:** Confirmed documentation gap

**Description:** r2 promises that each lesson names the OpenITI release it uses, but the module 6 demonstrations use fictional identifiers and the 6.4 model note literally says “release as named in the corpus documentation.” Neither identifies a fixed real release.

**Proposed fix:** Choose a specific immutable release (e.g. 2023.1.8, DOI https://doi.org/10.5281/zenodo.10007820, if appropriate to the supplied assets), supply exact file URIs, metadata and checksums. Label invented files as having no real OpenITI release.

### RES402-004 — LOW

**Location:** Specification, reading r3 (p. 9)  
**Severity:** low  
**Evidence status:** Unverified superlative

**Description:** Calling al-Dhahabi’s Ta'rikh al-islam “the largest biographical history in Arabic” has no defined comparison by number of biographies, volumes or words, or date range. Romanov describes it as a major collection and reports nearly 30,000 biographies in his study; that does not establish a universal superlative.

**Proposed fix:** Say “a very large biographical history, studied computationally by Romanov” and cite his dissertation, https://deepblue.lib.umich.edu/handle/2027.42/102300. Define the comparison if retaining any superlative.

### RES402-005 — HIGH

**Location:** Specification, O8 and assessment (pp. 2, 10–12); modules 4, 8, 10  
**Severity:** high  
**Evidence status:** Confirmed alignment gap in PDF

**Description:** O8 requires evaluation of a published claim, but the worked audits of reuse and networks are invented abstracts and the Bulliet exercise is explicitly not his calculation. A fictional exercise can test reasoning but does not demonstrate evaluation of a real published computational result.

**Proposed fix:** Add a short openly accessible real study excerpt with page/table locator, data and method, and a text-based evaluation task and model answer. Keep the synthetic examples as scaffolding. One verifiable resource is the KITAB text-reuse data, https://zenodo.org/records/11501559, or the Romanov dissertation.

### RES402-006 — MEDIUM

**Location:** Specification, glossary (pp. 10–11)  
**Severity:** medium  
**Evidence status:** Confirmed

**Description:** Definitions of variable, corpus and source/dataset throughout the early lessons unnecessarily restrict these concepts to columns, digital texts and researcher-built tables. A corpus need not be digital and historical datasets can themselves be primary sources; a variable is a property measured or coded, not necessarily a literal column in every representation.

**Proposed fix:** Distinguish the general concepts from their working implementation in this course. A corpus is a collection of texts selected for study, here machine-readable; a variable is a measured or coded characteristic; a dataset may be reused, relational, textual or graph-structured.

### RES402-007 — MEDIUM

**Location:** Specification, glossary (p. 10); 5.3  
**Severity:** medium  
**Evidence status:** Confirmed

**Description:** Confounding is defined as any third factor that produces an association. This omits causal structure, and invites treating mediators or colliders as confounders.

**Proposed fix:** Define confounding as distortion of a causal comparison arising from a common cause or other open noncausal path; introduce a simple common-cause diagram and distinguish it from mediation and selection. Keep the course descriptive.

### RES402-008 — LOW

**Location:** Specification, glossary (p. 10); 6.3  
**Severity:** low  
**Evidence status:** Confirmed

**Description:** Unicode does not assign a distinct number to every visible character of every script; combining marks, grapheme clusters, unencoded characters and private-use code points complicate this.

**Proposed fix:** Define Unicode as a standard assigning code points to encoded characters and other elements; distinguish code points, grapheme clusters and UTF-8 bytes.

### RES402-009 — MEDIUM

**Location:** Specification and recurring “Read the source” blocks (modules 1–12)  
**Severity:** medium  
**Evidence status:** Confirmed provenance-label defect

**Description:** Invented passages often carry `paraphrase: true` and are associated in surrounding prose with a real primary-source tag such as [wafayat]. Although the prose clearly labels them invented, they are not paraphrases of the primary source. This can contaminate automated provenance and citation displays.

**Proposed fix:** Use a distinct synthetic/illustrative source type, explicitly `not a quotation or paraphrase`, and separate inspiration bibliography from the evidence cited for the invented dataset.

### RES402-010 — MEDIUM

**Location:** Specification and recurring response exercises (modules 1–12)  
**Severity:** medium  
**Evidence status:** Pedagogical recommendation

**Description:** Repeated minimum word counts on response tasks reward length even where a short formula, exact row or clearly justified result would demonstrate mastery. The learner has no instructor to adjudicate alternative valid formulations.

**Proposed fix:** Make word counts guidance rather than a correctness condition; allow terse correct arithmetic or codebook rows with explanations where needed. Provide multiple acceptable answers and concrete self-check criteria.

### RES402-011 — MEDIUM

**Location:** Specification, labs and software routes (modules 6–11)  
**Severity:** medium  
**Evidence status:** Implementation not verified

**Description:** The PDF describes interactive labs and browser tools but does not establish keyboard operation, screen-reader access, right-to-left Arabic handling or whether a learner can complete each task without a paid account or personal upload.

**Proposed fix:** Provide equivalent text/tabular routes, downloadable UTF-8 fixtures, explicit keyboard instructions, accessible chart/network equivalents and a no-account local route. Test actual implementation separately; this is not a claim that the live labs fail.


## Module 1 — From thirty biographies to a table

### RES402-012 — MEDIUM

**Location:** Module 1, 1.1, Read the source (pp. 15–16)  
**Severity:** medium  
**Evidence status:** Confirmed

**Description:** The invented entry mentions one work, but the explanation codes this as number of works = one, implying the scholar authored only one. The anecdote about the cloak and the author’s judgement are also described as impossible to count, although mention of an anecdote or use of an evaluative term can be coded.

**Proposed fix:** Use “number of works named in this entry = 1”; distinguish counts of reported labels/anecdotes from proof of the underlying characteristic. Apply the same distinction to pre2 and summary.

### RES402-013 — MEDIUM

**Location:** Module 1, 1.1, Learn and worked example (pp. 13–16)  
**Severity:** medium  
**Evidence status:** Confirmed overstatement

**Description:** The sharp opposition between counting and questions of cause, meaning, absence or individuals makes counts incapable of providing evidence in those questions. Quantitative observations may help test a causal hypothesis, language use or the credibility of independent reports, even though they cannot settle those alone.

**Proposed fix:** Say “these simple descriptive counts alone cannot establish motive, meaning or truth.” Explain that counting can support a mixed-method argument, not replace source criticism.

### RES402-014 — LOW

**Location:** Module 1, 1.1, worked example step 4 (p. 16)  
**Severity:** low  
**Evidence status:** Confirmed

**Description:** The aggregate total of 30 is treated as proof no row was lost. A duplicated row and a missing row can offset one another.

**Proposed fix:** Call it a necessary reconciliation, not sufficient proof. Also check unique identifiers and category membership for every input row. Apply throughout modules 1–12 wherever this inference appears.

### RES402-015 — HIGH

**Location:** Module 1, 1.2, entering rows and review cards (pp. 20–23)  
**Severity:** high  
**Evidence status:** Confirmed

**Description:** Saving the table as CSV is presented as sufficient while the learner is required to maintain a separate sources sheet. CSV does not preserve multiple worksheets, formulae, formatting or validation; repeatedly saving a multi-sheet workbook as CSV can discard essential data.

**Proposed fix:** Keep an ODS/XLSX workbook, export each table separately as UTF-8 CSV, preserve sources/log/README and verify round-trip import. Explicitly identify text columns for IDs and prevent automatic date/number conversions.

### RES402-016 — MEDIUM

**Location:** Module 1, 1.2, entering rows (p. 20)  
**Severity:** medium  
**Evidence status:** Confirmed

**Description:** The lesson simultaneously instructs learners to type as the source gives it and to use one spelling for a place. The raw source form may already have been overwritten before the separation of raw and clean sheets is introduced in 2.2.

**Proposed fix:** Record original Arabic/source spelling and a separate standardized place label or ID from the outset. Reserve normalization for a documented clean table.

### RES402-017 — HIGH

**Location:** Module 1, 1.2, q7 and 1.3 CD1-11 (pp. 22, 26)  
**Severity:** high  
**Evidence status:** Confirmed

**Description:** CD1-11 identifies Khalaf b. Mansur al-Tusi in 1.2 q7, but Salih b. Nasr al-Ahwazi in 1.3. Both would receive P11, contradicting the instruction that IDs are never reused.

**Proposed fix:** Give the standalone practice item a different set/identifier (e.g. EX-01) and state not to append it to CD1. Reconcile all downloadable assets and answer feedback with the canonical CD1-11.

### RES402-018 — LOW

**Location:** Module 1, 1.3, new header and worked example (pp. 25–26)  
**Severity:** low  
**Evidence status:** Confirmed

**Description:** The text says add four columns and rename one. The actual old eight-column header becomes thirteen columns: two year fields, two additional occupation slots and a note, or five additions and one rename.

**Proposed fix:** Correct to five additions and one rename. Clarify that occupation_1 replaces occupation.

### RES402-019 — HIGH

**Location:** Module 1, 1.3–1.4, CD1-14 and sensitivity example (pp. 26, 30–32)  
**Severity:** high  
**Evidence status:** Confirmed

**Description:** CD1-14 merely says “in the fifties,” with no century. Lesson 1.4 silently uses 355 and treats the person as definitely on or after 350; later 2.3 acknowledges the assumption. Also 355 is not the exact midpoint of inclusive years 350–359 (354.5).

**Proposed fix:** Specify “in the fifties of the fourth century AH” in the composed source or carry unknown century; use [350,359] directly for threshold analysis. If testing a rounded midpoint, label it as imputed/rounded and never a stated year. Recompute all related feedback if source wording is retained.

### RES402-020 — MEDIUM

**Location:** Module 1, 1.3, identity rule and cards (pp. 25–28)  
**Severity:** medium  
**Evidence status:** Confirmed

**Description:** Two entries of the same name must remain separate persons unless an entry explicitly identifies them as one, even where multiple independent identifiers, date ranges and textual evidence establish identity. This also conflicts with one person per row.

**Proposed fix:** Distinguish entry IDs from provisional entity IDs. Permit documented evidence-based entity resolution with match confidence, source locators and a sensitivity check for unresolved matches.

### RES402-021 — MEDIUM

**Location:** Module 1, 1.4, c2 and summary (pp. 30–33)  
**Severity:** medium  
**Evidence status:** Confirmed

**Description:** The 38.9–47.1% range is presented as applying to people with a stated death year even though one scenario imputes a year for P14. The robustness statement also treats all plausible rules as exhausted without testing other uncertain dates or identity choices.

**Proposed fix:** Use “under the four scenarios tested, share of included people classified before 350.” Keep separate denominator definitions, and distinguish robustness to the tested assumptions from general robustness.

### RES402-022 — LOW

**Location:** Module 1, 1.4, CSV note and example (p. 31)  
**Severity:** low  
**Evidence status:** Confirmed

**Description:** The explanation of CSV escaping says a value with a quote must be enclosed in double quotes but does not explain that embedded double quotes must be doubled; the example visually wraps a record across lines.

**Proposed fix:** Show valid RFC 4180-style quoting including `"He said ""yes"""`, and provide a downloadable CSV so visual line wrapping is not mistaken for a new record.


## Module 2 — Modelling historical data

### RES402-023 — MEDIUM

**Location:** Module 2, 2.1, measurement and tidy data (pp. 34–38)  
**Severity:** medium  
**Evidence status:** Confirmed

**Description:** Stevens' interval and ratio scales are presented as folded into date and count, implying an exhaustive equivalence. Other interval/ratio variables (length, duration, proportion) are not counts or dates. Earlier and glossary descriptions of Wickham omit the separate observational-unit rule while this lesson supplies it.

**Proposed fix:** Present the four course types as selected examples, not a replacement for Stevens' measurement scales; distinguish storage type from measurement scale. State Wickham's three rules consistently, including one observational unit type per table.

### RES402-024 — MEDIUM

**Location:** Module 2, 2.1, q6/q7 and worked example (pp. 36–37)  
**Severity:** medium  
**Evidence status:** Confirmed

**Description:** Counting rows of a long study or occupation table equals counting distinct persons only if each person/category pair is unique. The instruction does not require this invariant; repeated study episodes or repeated mentions inflate the count.

**Proposed fix:** Define the grain of the relationship table (unique person–category vs. event/statement) and demonstrate distinct person IDs or a deduplicated projection. Check keys as well as row totals.

### RES402-025 — MEDIUM

**Location:** Module 2, 2.2, school vocabulary and q6 (pp. 39–43)  
**Severity:** medium  
**Evidence status:** Confirmed taxonomy concern

**Description:** The code `other` combines all non-four-school affiliations, including the Zahiri tradition and Ja'fari jurisprudence, with no structured distinction. A single final school also erases changes, no affiliation and ambiguous cases in early Islamic history.

**Proposed fix:** Keep the four Sunni schools central, but preserve separately labelled school identifiers, Sunni/other tradition where sourced, reported non-affiliation, ambiguity and changing affiliation. Aggregate into other only for a stated display, retaining the underlying category. Do not infer tradition from a name.

### RES402-026 — MEDIUM

**Location:** Module 2, 2.2, validation formula and code (p. 40)  
**Severity:** medium  
**Evidence status:** Confirmed

**Description:** COUNTIF and the Python `isin` test are presented as equivalent. COUNTIF usually ignores case and may interpret wildcards or regular expressions; `isin` is case-sensitive and literal. A typed but wrong allowed value is also still possible.

**Proposed fix:** Normalize/validate case and whitespace explicitly, use a literal case-sensitive comparison when required, document Calc criteria settings, and test a known good and deliberately bad row including case and trailing-space variants.

### RES402-027 — MEDIUM

**Location:** Module 2, 2.3, opening and calendars (pp. 44–45)  
**Severity:** medium  
**Evidence status:** Confirmed

**Description:** The claim that a program averaging a blank will treat it as a fact conflicts with the later correct explanation that standard spreadsheet averages skip blank cells. A lunar year usually but not always spans two CE years; a named month can itself span New Year. Europe did not uniformly adopt Gregorian dating in 1582.

**Proposed fix:** Differentiate blank from zero, explain month/year boundaries, and call the Julian-before-1582 rule a stated conversion convention rather than a universal historical adoption date. Use date intervals and the relevant local calendar where precision matters.

### RES402-028 — MEDIUM

**Location:** Module 2, 2.3, dates and worked example (pp. 45–48)  
**Severity:** medium  
**Evidence status:** Confirmed design gap

**Description:** `death_year_ce` is the CE year in which the AH year begins, not necessarily the death year. Its name and later chart descriptions invite treating a derived start year as the actual year of death.

**Proposed fix:** Rename to `ah_year_start_ce` and add end-year bounds where needed; retain alternate AH dates and derived uncertainty. Explicitly label CE histogram bins as bins of AH-year start, not confirmed CE deaths.

### RES402-029 — LOW

**Location:** Module 2, 2.3, names and recall (pp. 45, 48)  
**Severity:** low  
**Evidence status:** Confirmed

**Description:** “A name has five parts” and the form-based rule suggest that every Arabic name can be divided unambiguously into the five components; naming conventions can overlap and multiple laqabs/nasab chains are possible.

**Proposed fix:** Say these are common categories, not mandatory exhaustive parts; preserve verbatim source names and flag uncertain parse, multiple affiliations and aliases. Give an ambiguous example rather than assigning a category solely by suffix.

### RES402-030 — HIGH

**Location:** Module 2, 2.4, codebook validation code (p. 51)  
**Severity:** high  
**Evidence status:** Confirmed

**Description:** The code claims to implement the last three checks, including nominal allowed-value checks, but never checks any nominal vocabulary. `pd.to_numeric(errors='coerce')` also treats invalid nonempty text as missing, so a row with status span and a garbage string can pass. Unique IDs may be empty and interval/alternate constraints are not checked.

**Proposed fix:** Add explicit tests for allowed status/school/place values, actual empty vs invalid text, nonempty unique IDs, required alternate year, ordered span bounds, integer years and valid joins. Test intentionally invalid fixtures and report exact offending IDs, not just “all checks passed.”

### RES402-031 — MEDIUM

**Location:** Module 2, 2.4, codebook excerpt and q6 (pp. 51–53)  
**Severity:** medium  
**Evidence status:** Confirmed

**Description:** The school list of 2.4 includes not_applicable whereas 2.2's validation list has six values and excludes it. The text claims they match. The birth-place code `not_stated` means silence but the codebook also assigns it when a region or journey is explicitly stated.

**Proposed fix:** Publish synchronized versioned vocabularies and distinguish `not_stated` from `non_city_location` / `unresolved`. Keep the original location assertion and mapping status.


## Module 3 — Counting and describing

### RES402-032 — MEDIUM

**Location:** Module 3, 3.1, formulas and sorting (pp. 55–58)  
**Severity:** medium  
**Evidence status:** Confirmed

**Description:** A malformed formula `=COUNTA(` is printed in the trap about empty values. A stable identifier alone cannot detect a column sorted independently of its rows (ID/name may remain unchanged). Also not all pivot tables need manual refresh, e.g. some Sheets workflows update automatically.

**Proposed fix:** Complete the formula and use exact file column names/ranges. Compare each ID's affected value against immutable raw data or a checksum after sorting; teach tool-specific refresh behavior. Clarify COUNTA also counts formula-generated empty strings in common spreadsheets.

### RES402-033 — MEDIUM

**Location:** Module 3, 3.2, denominator and bounds (pp. 59–63)  
**Severity:** medium  
**Evidence status:** Confirmed

**Description:** 7/22 and 7/21 are shares recorded as Shafi'i, not the actual shares belonging to the school if unknown people may belong to it. A complete-case percentage is not inherently assuming equal distributions when it describes only stated cases; such an assumption is needed for extrapolation.

**Proposed fix:** Label the estimands precisely: recorded share of all rows, recorded share of eligible rows, conditional share of known schools. Use the bounds only under the explicit assumptions of correct classification and the set of eligible cases. Make the distinction in q6 and cards.

### RES402-034 — HIGH

**Location:** Module 3, 3.2, cross-tab Python and presentation (p. 61)  
**Severity:** high  
**Evidence status:** Confirmed

**Description:** The printed table combines the two unknown/not-applicable categories, but the provided `pd.crosstab` uses `persons['school']` unchanged and produces separate categories. The code also initializes all invalid or missing years to “350 or later,” not only the two verified spans.

**Proposed fix:** Explicitly map categories for the presentation (retain originals), compute periods from verified status and bounds, flag genuinely missing/straddling dates, and verify the resulting cells against the displayed table. Add the `normalize='columns'` example to implement both taught directions.

### RES402-035 — MEDIUM

**Location:** Module 3, 3.2–3.4, small-group rule (pp. 61–73)  
**Severity:** medium  
**Evidence status:** Confirmed internal inconsistency

**Description:** The course mandates no percentages for n<10, yet 3.2 prints 3/7, 2/5 and 3/9 percentages, while 3.4 repairs a chart by retaining n=5 and n=7 bars and then logs that shares under ten are not charted. Small proportions are mathematically meaningful even when uncertain.

**Proposed fix:** Use a consistent rule: show small-n counts, optionally proportions with prominent denominators and a caution; never present them as stable population estimates. If suppressing chart bars, disclose all suppressed categories and provide counts in an accessible table.

### RES402-036 — MEDIUM

**Location:** Module 3, 3.3, skew example c1 and distribution interpretation (pp. 64–65)  
**Severity:** medium  
**Evidence status:** Confirmed

**Description:** c1 says seven of nine wrote fewer than the mean 7.9; the list has eight such values. Mean and median being close does not establish symmetry, and IQR is resistant to extremes, not absolutely invariant to adding/removing them.

**Proposed fix:** Correct eight; inspect distribution shape directly; say mean/median agreement can occur in asymmetric or multimodal distributions. State that the median/IQR are robust, not immune, and quartiles with ties need not separate exactly equal counts.

### RES402-037 — MEDIUM

**Location:** Module 3, 3.3, summaries and sensitivity (pp. 65–68)  
**Severity:** medium  
**Evidence status:** Confirmed limitation

**Description:** The calculated mean/median values and CE histogram are arithmetically correct, but the reported range of 351.3–352.5 combines the complete-case mean with an all-22 interval. If all 22 are included the bounds for the two spans alone are 351.636–352.5. Other uncertain dates are not jointly tested.

**Proposed fix:** Distinguish sample-changing complete-case scenarios from fixed-sample interval bounds. State which uncertainty sources are held fixed; test P11 and both approximate values jointly if claiming robustness of the whole sample.

### RES402-038 — HIGH

**Location:** Module 3, 3.4, chart 4 title and repair (pp. 71–72)  
**Severity:** high  
**Evidence status:** Confirmed

**Description:** “Who died young” labels a threshold on calendar year, not age at death. The repair still says “how early death differs by school,” which can be mistaken for mortality or longevity.

**Proposed fix:** Use “Recorded deaths before 350 AH, by reported school.” If teaching age at death, supply birth dates and uncertainty, calculate age and separate it from calendar period.

### RES402-039 — MEDIUM

**Location:** Module 3, 3.4, chart instructions (pp. 69–72)  
**Severity:** medium  
**Evidence status:** Confirmed pedagogical gap

**Description:** The Python chart example says codes are grey and last, but plots all bars in the same default color and leaves not_stated before Hanbali. Accessibility advice covers color and descriptions but does not make the full category/count table available alongside the plot in this demonstration.

**Proposed fix:** Order the four schools first, code rows last; use direct labels and optionally patterns/colors, provide the actual underlying table and a useful text alternative. See WCAG 2.2, https://www.w3.org/TR/WCAG22/.


## Module 4 — Who is missing? Bias and representativeness

### RES402-040 — MEDIUM

**Location:** Module 4, 4.1, recording/survival example (pp. 74–78)  
**Severity:** medium  
**Evidence status:** Confirmed overstatement

**Description:** The text attributes the small fifth-century count to the compiler's cutoff (“It is a cut, not a decline”). A cutoff makes the observed count incomparable but cannot rule out a genuine decline. An invented missing section on poets also does not determine the direction of all occupational biases.

**Proposed fix:** Say the observed fall may be caused by partial coverage and cannot distinguish historical change from the source filter. State directional claims as conditional and preserve unknown direction where evidence is insufficient.

### RES402-041 — HIGH

**Location:** Module 4, 4.2, worked criteria C1–C6 (pp. 79–83)  
**Severity:** high  
**Evidence status:** Confirmed

**Description:** The example infers that 15 people meet the learning criterion and that the other three entered under the exception merely from occupations. The original short composed biographies do not demonstrate every required teacher/evidence/patron condition, and the preface does not explicitly exclude non-Muslims as a group.

**Proposed fix:** Distinguish apparent eligibility from verified admission under a criterion. Supply the required qualifying clauses per entry or mark eligibility unknown; remove the religious exclusion claim unless supported by the actual preface. Do not infer religious community from occupation.

### RES402-042 — HIGH

**Location:** Module 4, 4.3, “What the critics ask” (pp. 84–88)  
**Severity:** high  
**Evidence status:** Confirmed citation gap

**Description:** The central lesson advertises Bulliet “and its critics” but does not cite named critics for its four summarized objections. Romanov's dissertation is an example of later computational method, not automatically the source of these particular criticisms.

**Proposed fix:** Attribute each criticism to a named work and page or label as the course's methodological questions. Add Alwyn Harrison, “Behind the Curve” (2012), pp. 35–51, https://doi.org/10.1080/09503110.2012.655582, and Bulliet's own reassessment (2017), pp. 69–80, https://doi.org/10.3366/edinburgh/9781474417129.003.0004, after checking the exact claims in each.

### RES402-043 — HIGH

**Location:** Module 4, 4.3, composed genealogy calculation (pp. 85–87)  
**Severity:** high  
**Evidence status:** Confirmed limitation

**Description:** The lesson subtracts generations from the subject's death year and calls the result a date of name change. Death is not naming/birth or conversion, so all eight estimated dates are anchored to the wrong life event unless an age/lag assumption is included. The four all-marked chains are described as necessarily having changed before the horizon, although they may never show a change.

**Proposed fix:** Call the results a deliberately artificial death-anchored index, or use estimated birth year with explicitly assumed ages, generation lengths and conversion-to-naming lag. Treat no observed transition as left-censored/unknown under the model, not evidence of a conversion date. Distinguish onomastic categories from personal faith.

### RES402-044 — MEDIUM

**Location:** Module 4, 4.4, direction-of-bias calculation (pp. 89–93)  
**Severity:** medium  
**Evidence status:** Confirmed limitation

**Description:** The illustrative adjustment to women's recorded share using relative inclusion rates is a sensitivity scenario, not a historical estimate. The data statement labels the observed share “probably too low” and gives numeric bounds even though the rates are hypothetical and the composition is invented. A stricter inclusion criterion for women does not itself quantify or prove a lower inclusion probability across compilers.

**Proposed fix:** Name the assumed selection-rate ratio, present only conditional scenario results, and avoid presenting that range as a confidence interval or known historical bounds. Apply to the worked data statement and model answers.


## Module 5 — Comparing groups and reading relationships

### RES402-045 — HIGH

**Location:** Module 5, 5.1, worked example step 7 (pp. 96–97)  
**Severity:** high  
**Evidence status:** Confirmed

**Description:** The sentence reports that 3 of 4 Maliki with stated death places died in the west and “the fifth died in Fustat.” In the five-person group the fourth known death is Fustat (P04), and P15's location is not stated.

**Proposed fix:** Replace with “Three of the four Maliki with a stated death place died in the west, the fourth in Fustat; one further person has no stated death city.” Update the model and any reuse of this sentence.

### RES402-046 — MEDIUM

**Location:** Module 5, 5.1, pivot instructions (pp. 94–98)  
**Severity:** medium  
**Evidence status:** Confirmed

**Description:** The worked output groups not_stated and not_applicable into one column, but instructions use the unmodified school column. A direct pivot therefore has separate categories, not the promised output; the collapsed display also obscures a substantive distinction. The Python route uses `school_group` without showing the transformation that constructs it.

**Proposed fix:** Create a documented `school_display` category or keep separate columns. Show the two underlying counts in the caption, and validate cells against the 22-row fixture rather than only margins.

### RES402-047 — MEDIUM

**Location:** Module 5, 5.2, half-century periods and adjusted rates (pp. 99–103)  
**Severity:** medium  
**Evidence status:** Confirmed

**Description:** Calling 300–349/350–399 the equivalent of historical centuries risks confusion with ordinal centuries (fourth century AH is 301–400). Dividing the final period's observed deaths by 15 years adjusts for calendar coverage but not differences in the compiler's access or person-years at risk.

**Proposed fix:** Label these explicitly as zero-aligned 50-year bins rather than ordinal centuries; call 2/15 an observed records-per-covered-year rate, not a mortality or population rate. Keep partial coverage visible, even after adjustment.

### RES402-048 — MEDIUM

**Location:** Module 5, 5.3, correlation, scatter and causal language (pp. 104–108)  
**Severity:** medium  
**Evidence status:** Confirmed

**Description:** The correlation formula and published synthetic coefficients recalculate correctly, but r is undefined if either variable has no variation, and a high absolute r describes linear association, not necessarily the strength of every relationship. Saying most of the correlation “comes from” compiler differences goes beyond a comparison of pooled and within-source coefficients.

**Proposed fix:** Add a constant-column example and a non-linear example. Use “the pooled association is much larger than the within-CD1 association; between-source differences contribute to this pattern,” without causal partition claims. Make the four-row CD2 coefficient explicitly descriptive, not meaningless.

### RES402-049 — HIGH

**Location:** Module 5, 5.4, reshuffling (pp. 109–113)  
**Severity:** high  
**Evidence status:** Confirmed methodological problem

**Description:** The exact 680/792 and 342/792 counts are correct, but the lesson interprets random relabeling as what “chance alone makes” and “ruling out chance.” Permutation interpretation requires exchangeability under a defined null. In a compiler-selected historical dataset, school/source labels and death periods are not randomly assigned or necessarily exchangeable. The source-length example builds the group difference into the data.

**Proposed fix:** Describe a hypothetical random-label reference distribution only; state the exchangeability assumption and that it is implausible for some historical comparisons. No historical null, causal inference, power or probability of a hypothesis follows from these numbers. Replace “ruling out chance” with “unusual under this artificial reference model.”

### RES402-050 — MEDIUM

**Location:** Module 5, 5.4, general rule D27 (pp. 111–113)  
**Severity:** medium  
**Evidence status:** Confirmed

**Description:** Every gap between groups with fewer than ten is required to receive a reshuffle statistic, despite possible dependence, repeated entities, unequal exposure or no defensible null. Thirty random spreadsheet reshuffles give a very noisy tail estimate.

**Proposed fix:** Make reshuffling conditional on an explicit question/design and defensible exchangeability. Prefer exact enumeration where feasible; otherwise report iterations, seed or saved permutations and simulation uncertainty. For a descriptive comparison with no null use counts, bounds and documented limitations instead.


## Module 6 — Text as data I: how a corpus is made

### RES402-051 — HIGH

**Location:** Module 6, 6.1, OCR calculation and model report (pp. 114–118)  
**Severity:** high  
**Evidence status:** Confirmed

**Description:** A general 38/1,250 word discrepancy rate is applied to 12 occurrences of a specific term as expected losses, then the nine detected hits are called a lower bound. OCR can create false hits as well as miss true ones, and a sample error fraction does not determine a term's precision or recall.

**Proposed fix:** Audit predicted hits for false positives and sample source pages for false negatives; define denominator and alignment/error metric. Report nine raw matches, three verified misses, and unresolved false positives/other misses. Claim a lower bound only for verified genuine matches.

### RES402-052 — HIGH

**Location:** Module 6, 6.2, identifiers, c1 and review cards (pp. 119–123)  
**Severity:** high  
**Evidence status:** Confirmed against official docs

**Description:** The suffix digit is taught as a sequential count of versions of a work in a language, rather than additional versioning of a particular source/edition ID. Different source collections/editions of one work may all end in ara1.

**Proposed fix:** Use the official URI hierarchy and a real example such as `0748Dhahabi.TarikhIslam.Shamela0035100-ara1`. Explain VersionID, language code, version suffix and file status extension independently. Source: https://openiti.org/documentation/ and https://openiti.readthedocs.io/en/latest/source/usermanual.html.

### RES402-053 — HIGH

**Location:** Module 6, 6.2, licensing (pp. 121–123); 11.4  
**Severity:** high  
**Evidence status:** Confirmed omission

**Description:** An explicit outcome requires knowing how OpenITI is licensed, but the lesson only says to read the release conditions. OpenITI's official documentation states CC BY-NC-SA 4.0 for releases. “Open” is not equivalent to unrestricted redistribution, and a general CC0 illustration may mislead when used with OpenITI-derived materials.

**Proposed fix:** Teach the stated release-level licence, with file-level provenance and any separately applicable restrictions. Explain attribution, noncommercial and share-alike conditions where applicable, and cite the exact release's record. See https://openiti.org/documentation/ and https://creativecommons.org/licenses/by-nc-sa/4.0/.

### RES402-054 — MEDIUM

**Location:** Module 6, 6.2, metadata example and interpretation (pp. 120–123)  
**Severity:** medium  
**Evidence status:** Confirmed

**Description:** The character-length share answers a file-weighted question, not a distinct-work question. It sums multiple versions of a work; versions with different lengths and editorial material make comparisons sensitive to representation. The metadata fields are not anchored to a specific schema.

**Proposed fix:** Keep file-based share explicitly distinct from a one-version-per-work share, use the release's actual metadata field names, define counting of metadata and editorial parts, and demonstrate with one pinned real release.

### RES402-055 — HIGH

**Location:** Module 6, 6.3, Unicode normalization and Python (pp. 124–128)  
**Severity:** high  
**Evidence status:** Confirmed

**Description:** The custom N1 mark range omits combining hamza/madda (U+0653–0655), extended Arabic marks and presentation forms. The basic Arabic range is not the complete Arabic script, and canonically equivalent forms can be counted differently. Calling N0–N3 common standard levels risks confusing them with Unicode NFC/NFKC.

**Proposed fix:** Label N0–N3 as local course conventions, apply or explicitly test NFC before analysis, document every excluded code point, and test decomposed alif, extended letters, marks and mixed script. Preserve raw text. See https://unicode.org/reports/tr15/.

### RES402-056 — MEDIUM

**Location:** Module 6, 6.3, word-count invariant and summary (pp. 125–128)  
**Severity:** medium  
**Evidence status:** Confirmed overstatement

**Description:** The invariant that normalization cannot change token counts is only true for this selected fixture and these particular operations under suitable tokenization. A combining mark that acts as a boundary before normalization can merge runs; Persian/extended characters may be split by the whitelist.

**Proposed fix:** State the invariant as an expected result of this fixture, not a general law. Add a deliberately failing example and report tokenization effects when normalization changes segmentation.

### RES402-057 — HIGH

**Location:** Module 6, 6.4, worked provenance note (pp. 129–133)  
**Severity:** high  
**Evidence status:** Confirmed

**Description:** The model note converts a hypothetical comparison of six pages with a fictional 1962 edition into a first-person completed check (9/1,200), assigns an unspecified real release to an invented URI, and calls an unbroken pagination sequence a positive sign of completeness. It teaches the appearance of evidence not actually inspected.

**Proposed fix:** Label every simulated field and comparison as simulated; use “if 9 differences were observed” rather than a claimed verification. Provide one real versioned file and its actual YML/edition evidence, with an independently repeatable small check. Pagination continuity cannot prove complete text.


## Module 7 — Text as data II: counting words and reading in context

### RES402-058 — MEDIUM

**Location:** Module 7, 7.1, tokenization and lemma counts (pp. 134–139)  
**Severity:** medium  
**Evidence status:** Confirmed

**Description:** The supplied code selects four lines using `text.splitlines()[:4]`; this works for the explicitly prescribed one-sentence-per-line input, but needs the exact fixture to reproduce it. The hand exercise also calls `له` a single lemma despite being preposition plus enclitic, and suggests that progressively abstracting words must reduce counts, which need not hold when segmentation changes the token unit.

**Proposed fix:** Supply the exact line-separated fixture or implement explicit sentence selection; describe the hand count as a course-specific count of normalized lexical units, not standard lemmas, or segment preposition and pronoun. Distinguish stemming, morphological segmentation, lemmatization and roots.

### RES402-059 — LOW

**Location:** Module 7, 7.1, T1 error example and feedback (pp. 135–137)  
**Severity:** low  
**Evidence status:** Confirmed

**Description:** The stripped form `صلوا` is asserted to be the verb “pray” without acknowledging that unvocalized Arabic is ambiguous. More importantly T1's name `split_particles` actually discards prefixes, not segments them into tokens.

**Proposed fix:** Call the operation heuristic prefix stripping; describe `صلوا` as a string that can be read as a form of praying, not a unique analysis. Keep original token and stripped string side by side.

### RES402-060 — MEDIUM

**Location:** Module 7, 7.2, frequency-list denominators (pp. 140–145)  
**Severity:** medium  
**Evidence status:** Confirmed methodological caveat

**Description:** Stopword removal changes the base from 100 to 73 and 77. Rates per kept token answer a conditional question and are sensitive to how much each chapter uses function words; they cannot be treated interchangeably with frequencies per original running tokens. The objective compares 50 words while the worked cut-off of three yields far fewer on the 100-token chapters.

**Proposed fix:** Report both rates, identify the conditional denominator, and offer a larger versioned fixture for the 50-word task. Use consistent top-k/tie handling and specify whether filtering happens before ranking.

### RES402-061 — MEDIUM

**Location:** Module 7, 7.3, KWIC and pattern search (pp. 146–151)  
**Severity:** medium  
**Evidence status:** Confirmed

**Description:** The code concatenates two chapters and presents context crossing every boundary as ordinary KWIC, which can make the last words of one chapter appear as grammatical context for the first words of another. The word-pattern exercise is a heuristic orthographic search, not an exhaustive morphological query.

**Proposed fix:** Preserve chapter/document IDs and forbid KWIC crossing document boundaries by default; disclose sentence-crossing behavior. Provide a precision/recall audit on a small manually annotated fixture, including missed forms, and say “hits found by this pattern.”

### RES402-062 — MEDIUM

**Location:** Module 7, 7.4, dispersion function (pp. 152–153)  
**Severity:** medium  
**Evidence status:** Confirmed code generalization error

**Description:** `size = len(words)//bins` followed by `min(i//size,bins-1)` places all remainder tokens in the last bin and fails with division by zero for fewer tokens than bins. It is correct only on the supplied 200/10 fixture, not general equal segmentation.

**Proposed fix:** Use integer boundaries `floor(k*n/bins)` for each bin, guard zero-length bins, and show each bin's token denominator. Use counts only for equal-size bins or normalize for unequal exposure.

### RES402-063 — MEDIUM

**Location:** Module 7, 7.4, frequency and dispersion prose (pp. 153–156)  
**Severity:** medium  
**Evidence status:** Confirmed

**Description:** The text generalizes “A quarter of any text is the small words that every sentence needs” from 50/200 tokens in two invented chapters. It calls an orthographic pattern matching كتاب/كتب “books” even though 7.3 establishes that unvocalized كتب may mean “wrote.”

**Proposed fix:** Restrict the quarter claim to the fixture. Label raw pattern-hit dispersion as such, then classify hits and show a separate semantic-category plot with checked positions. Do not rank concepts by ambiguous strings.

### RES402-064 — MEDIUM

**Location:** Module 7–8, corpus search and reuse displays; specification scope notes  
**Severity:** medium  
**Evidence status:** Boundary implementation risk, not a confirmed violation

**Description:** The corpus includes works that can quote Qur’an passages. A generic concordance or automatic alignment can surface those passages in the course interface even if the authored PDF does not type a verse. The course boundary concerns displayed learning content, not merely the authored examples.

**Proposed fix:** Choose fixtures without Qur’an quotations or mask quoted verse text in teaching outputs and show surah:ayah references only. Do not imply that word counts establish tafsir or doctrinal conclusions. Check actual generated displays separately.


## Module 8 — Text reuse and the comparison of texts

### RES402-065 — HIGH

**Location:** Module 8, 8.1 and 8.4; 6.2, 8.3, 12.4 (pp. 157–178, 264–268)  
**Severity:** high  
**Evidence status:** Confirmed recurring historical inference error

**Description:** The course explicitly says an author dying in 350 could not have used a book by an author dying in 450, and marks that inference correct in 8.1 q2. Death years alone do not establish non-overlapping lives or the dates when the books were available. A later-dying author could write while the earlier-dying author is alive.

**Proposed fix:** Use independently sourced birth/life and composition/circulation bounds. Exclude a direction only when the relevant version demonstrably postdates the potential user's death or other dated event. Correct all assessments/cards referring to death-year order as sufficient.

### RES402-066 — MEDIUM

**Location:** Module 8, 8.1, real examples (pp. 157–161)  
**Severity:** medium  
**Evidence status:** Confirmed citation gap

**Description:** Specific relations among al-Mizzi's Tahdhib al-kamal, Ibn Hajar's Tahdhib al-tahdhib and further abridgement, and the Ibn Ishaq/Ibn Hisham recension, are used as real examples but exact primary prefaces/editions are not cited.

**Proposed fix:** Name Abd al-Ghani al-Maqdisi's al-Kamal fi asma' al-rijal and Ibn Hajar's Taqrib al-tahdhib, cite their relevant prefaces and the respective editions. For the sira give exact bibliographic references and distinguish recension from direct manuscript transmission. Do not imply these works' hadith assessments are the course's own.

### RES402-067 — MEDIUM

**Location:** Module 8, 8.2, alignment source and settings (pp. 162–167)  
**Severity:** medium  
**Evidence status:** Confirmed omission

**Description:** The Infectious Texts paper is identifiable, but only year/title are given; the simplified word-trigram procedure is not pinned to an actual KITAB/passim run and cannot establish the real algorithm's exact settings.

**Proposed fix:** Complete Smith, Cordell and Dillon (2013), IEEE Big Data, pp. 86–94, https://doi.org/10.1109/BigData.2013.6691675. Distinguish demonstration from the Arabic passim pipeline and cite a particular KITAB data version and its actual preprocessing/parameters: https://zenodo.org/records/11501559.

### RES402-068 — MEDIUM

**Location:** Module 8, 8.2, shared trigram count (pp. 164–167)  
**Severity:** medium  
**Evidence status:** Confirmed methodological gap

**Description:** “Shared trigrams” is ambiguous between distinct n-gram types, occurrences in A that also occur in B, and one-to-one multiset matches. These differ with repeated phrases, while the denominator 21 is the number of A's trigram occurrences. The current fixture has 21 distinct trigrams in A, so the worked set calculation need not be changed; the general definition and algorithm do.

**Proposed fix:** Define exactly which quantity is counted, use occurrence-based denominator for an occurrence-based numerator, and add a repeat example to show why set intersection and multiset overlap are not interchangeable.

### RES402-069 — MEDIUM

**Location:** Module 8, 8.3, worked hand alignment (pp. 168–173)  
**Severity:** medium  
**Evidence status:** Confirmed

**Description:** The pairing rule “most alike” is not operationalized and does not specify ties, repeated tokens or a move represented twice. The checks of word totals alone cannot validate the actual alignment or guarantee unique correspondence.

**Proposed fix:** Supply a row-by-row alignment fixture with token positions and stable move IDs, a deterministic tie rule or explicit decision notes, and check that each token index is matched at most once. Report alternative alignments when plausible.

### RES402-070 — HIGH

**Location:** Module 8, 8.4, worked report (pp. 174–178)  
**Severity:** high  
**Evidence status:** Confirmed inference gap

**Description:** Summed alignment lengths are divided by both books' lengths as though they were unique shared words in each, without proving intervals do not overlap or giving the separate token lengths of the two sides. The model says nearly all of both books is unshared, which a detector's non-detection cannot establish.

**Proposed fix:** Use unique union-of-interval coverage on each book separately, or label totals “sum of reported aligned lengths” with overlap caveat. Say “no additional reuse detected at these settings,” not “unshared.” Include alignments' side-specific endpoints, lengths and duplicate handling.

### RES402-071 — HIGH

**Location:** Module 8, 8.2, Python token normalization (pp. 162–167)  
**Severity:** high  
**Evidence status:** Confirmed code/definition mismatch

**Description:** The `tokens(text, level=0)` implementation removes diacritics and tatweel before checking level. N0 is taught as no normalization; the code therefore cannot reproduce a literal N0 comparison for vocalized text.

**Proposed fix:** Make level 0 preserve original characters, define preprocessing shared across levels separately if needed, and add a vocalized Arabic regression fixture. Recompute affected match results and align the spreadsheet route.

### RES402-072 — MEDIUM

**Location:** Module 8, 8.3, alignment spreadsheet formula (pp. 168–173)  
**Severity:** medium  
**Evidence status:** Confirmed edge case

**Description:** The formula first checks `B2=C2` and therefore labels a row with two blank cells as S (shared). Manual overrides of the formula for moves can also hide the transformation.

**Proposed fix:** Check both-empty first and reject or ignore that row; preserve computed status and documented manual override in different columns. Use indexed token positions and test all empty/match/change cases.


## Module 9 — Places and time

### RES402-073 — MEDIUM

**Location:** Module 9, 9.1, gazetteer exercise and codebook (pp. 179–183)  
**Severity:** medium  
**Evidence status:** Confirmed gap

**Description:** GZ-001-style identifiers and coordinates are explicitly invented, yet the real lookup objective is to retrieve stable identifiers in al-Thurayya/Pleiades. No actual edition/release/record URL is demonstrated in the worked example.

**Proposed fix:** Provide a real, attributed lookup of at least one historical place, record gazetteer version/URI, coordinates' provenance, spatial uncertainty, place type and temporal scope; keep stand-in data separate. Do not treat a reference point as the entire historical place.

### RES402-074 — HIGH

**Location:** Module 9, 9.2, spreadsheet join and plausibility checks (pp. 184–186)  
**Severity:** high  
**Evidence status:** Confirmed code fault

**Description:** The VLOOKUP example is conditional on latitude being column 3 of a specially arranged range; the fuller schema in 9.1 includes other fields before latitude, so learners must explicitly construct the range. The `status` range also needs to be defined. More importantly, the `.between(...).all()` assertion rejects NaNs for deliberately unlocated places.

**Proposed fix:** Specify the exact lookup range and field order or use named-column lookup; resolve `coord_status` explicitly. Check ranges only for located rows and require non-null coordinates there. Reconcile all join counts and unmatched reasons. Bounds are project-specific, not proof coordinates are correct.

### RES402-075 — MEDIUM

**Location:** Module 9, 9.2, coordinate accuracy and map (pp. 185–189)  
**Severity:** medium  
**Evidence status:** Confirmed methodological limitation

**Description:** A cosine adjustment to longitude/latitude aspect is a local approximation, not a generally valid geographic projection across the Maghrib–Central Asia extent. A coordinate can pass numeric bounds while being the wrong place.

**Proposed fix:** Label the simple point plot an approximate visualization; record CRS (e.g. WGS84 for coordinates, appropriate display projection), avoid measuring distances/areas from it, and use a real geospatial layer if claiming geographic distances. Test sign/order with known locations.

### RES402-076 — MEDIUM

**Location:** Module 9, 9.3, nisba coding (pp. 190–194)  
**Severity:** medium  
**Evidence status:** Confirmed limitation

**Description:** The categories mix the referent of a nisba (place, trade, tribe, school) with the biographical relationship to that referent (birth, family, residence). Treating them as mutually exclusive is a fixture choice and may conceal multiple valid associations.

**Proposed fix:** Separate referent type and relationship as variables or assertions; allow multiple values and ambiguity. Report confirmation as a statement of the source, not proof of actual residence. Retain the well-stated caution against inferring birthplace from nisba.

### RES402-077 — MEDIUM

**Location:** Module 9, 9.4, timeline (pp. 195–200)  
**Severity:** medium  
**Evidence status:** Confirmed modeling limitation

**Description:** The approximate dates ±5 and ±10 are arbitrary visualization windows, and a variant date 349 or 351 is displayed as a continuous interval including 350 even though no source reports 350. Calculating supposedly settled ordering from those windows overstates what is historically known.

**Proposed fix:** Represent discrete variants as separate markers, spans as intervals and approximate dates with visibly labelled hypothetical display widths. Report the number of pairs ordered under each plotting convention, not historically certain ordering.


## Module 10 — Networks

### RES402-078 — HIGH

**Location:** Module 10, 10.1, edge boundary calculation (pp. 201–205)  
**Severity:** high  
**Evidence status:** Confirmed unit error

**Description:** 18 unique internal edges are divided by 56 named-teacher mentions from the composed 5.3 dataset to give 32.1%. These are different units: 19 internal statements become 18 unique edges, and at least one of the 19 is phrased from the teacher's entry rather than a student's list. The text also calls invented teachers “real people.”

**Proposed fix:** Compute coverage on a common statement-level dataset, separating incoming mentions, duplicate statements and distinct teacher–student pairs. If all 56 mentions are not supplied, say the fraction cannot be calculated. Keep 18 edges/19 included statements/20 demonstration statements distinct, and label all as composed.

### RES402-079 — HIGH

**Location:** Module 10, 10.1, edge semantics and date check (pp. 202–205)  
**Severity:** high  
**Evidence status:** Confirmed

**Description:** General “pupil” is coded as “heard” without source evidence, changing an unspecified learning relation into a particular transmission claim. Requiring a teacher to die before a student as a plausibility expectation is also poorly grounded; teachers can outlive their students by many years.

**Proposed fix:** Use `pupil_of_unspecified` or generic `learned_from`, preserving source wording and relation type. Check possible lifespan overlap and dated encounter evidence, not death order alone; a teacher outliving a student is not inherently anomalous. Maintain statement-level certainty before aggregation.

### RES402-080 — MEDIUM

**Location:** Module 10, 10.2, research graph and lab (pp. 206–211)  
**Severity:** medium  
**Evidence status:** Not verifiable from PDF

**Description:** The lesson directs learners to a research graph lab or Gephi, but only the text is available here; input schema mapping, handling of isolated nodes, accessible controls and actual installed lab behavior cannot be verified. Force-directed layouts also depend on initialization and settings.

**Proposed fix:** Supply an exact node/edge fixture and expected outputs (22 nodes, 18 edges, components 16/4/1/1, degree sum 36), document source/target mapping, directed and weighted settings, layout options and a keyboard-accessible tabular route. Record layout seed/positions when the exact drawing matters.

### RES402-081 — MEDIUM

**Location:** Module 10, 10.3, “Read the source” (pp. 212–217)  
**Severity:** medium  
**Evidence status:** Confirmed

**Description:** It says “the 56 teachers who are outside the table.” Lesson 5.3's 56 is the total number of named-teacher mentions, not the number of outside teachers (nor distinct people).

**Proposed fix:** Correct to “the 56 named-teacher mentions in the illustrative column, of which an unknown share are outside this bounded network.” Use the corrected common-unit coverage calculation from 10.1.

### RES402-082 — MEDIUM

**Location:** Module 10, 10.3, betweenness denominators (pp. 212–217)  
**Severity:** medium  
**Evidence status:** Confirmed precision issue

**Description:** The example gives P01 68 of 120 pairs in its 16-node component. 120 includes the 15 pairs with P01 as an endpoint, which cannot pass through P01 as an intermediate vertex. The standard component-normalized denominator for undirected betweenness is choose(15,2)=105; full-network normalization differs again.

**Proposed fix:** If reporting a share of eligible other-node pairs, use 68/105 ≈64.8%; if retaining 68/120, explicitly define a nonstandard share of all component pairs. State graph direction, weights, normalization scope and whether endpoints are excluded. The raw 68 is correct.

### RES402-083 — HIGH

**Location:** Module 10, 10.4, common-link discussion (pp. 218–223)  
**Severity:** high  
**Evidence status:** Confirmed Sunni framing/citation gap

**Description:** The treatment names Schacht, Juynboll and Motzki, but does not clearly distinguish modern historical-critical hypotheses from Sunni hadith-critical methodology. The general conclusion that position cannot settle reliability is appropriate, but the review question and framing risk treating these modern approaches as the full disciplinary landscape.

**Proposed fix:** Explicitly label modern historical-critical scholarship; give a concise sourced account of Sunni hadith-critical criteria (continuity, narrator integrity/precision, absence of shudhudh and hidden defects) using named classical methodological works, e.g. Ibn al-Salah's Muqaddima and Ibn Hajar's Nuzhat al-nazar with exact edition/sections. No new grading or verdict; distinguish the common-link research model from authentication.

### RES402-084 — HIGH

**Location:** Module 10, 10.4, invented critic and rewritten abstract (pp. 220–222)  
**Severity:** high  
**Evidence status:** Confirmed boundary/accuracy risk

**Description:** The hypothetical unnamed critic labels B and C trustworthy/weak, and the model rewrite supplies “normalised, undirected” and a stability test not given in the fictional abstract. The original text makes clear the letters are invented, so this is not an actual new hadith grading; however, it models adding unknown method facts and uses grading-like labels without named attribution.

**Proposed fix:** Use arbitrary non-evaluative labels for the invariance demonstration or clearly attributed fictional labels identified as not hadith assessments. Rewrite the abstract as “reported centrality 0.31; normalization, direction and stability not stated,” and condition any corrected statement on actual evidence. Require named scholar, work/locator and exact object of any real assessment.

### RES402-085 — MEDIUM

**Location:** Module 10, 10.1, edge aggregation (pp. 201–205)  
**Severity:** medium  
**Evidence status:** Confirmed specification gap

**Description:** The grouping code keys by teacher, student, relation kind and certainty, whereas later exercises count edges as unique teacher–student pairs. Multiple kinds or certainty levels for one pair can create multiple rows, despite the simple-graph assumption.

**Proposed fix:** Define the statement table, typed multigraph and simple projected graph separately. Aggregate to one pair for simple density and degree, retain provenance and multiplicity separately, and specify how conflicting certainty is represented.


## Module 11 — The reproducible notebook

### RES402-086 — MEDIUM

**Location:** Module 11, 11.1, reproducibility and hash (pp. 224–228)  
**Severity:** medium  
**Evidence status:** Confirmed overstatement

**Description:** A fingerprint is called the only way to know two files differ; ordinary byte comparison or comparing the relevant value also works. A matching hash identifies a file but does not establish that transcription is correct. The specification's “a result that cannot be rerun is an anecdote” dismisses legitimate nonrepeatable historical evidence.

**Proposed fix:** Say a cryptographic checksum is a practical integrity check, not validation of claims. Distinguish computational reproducibility, replication and historical evidence, and explain lawful restricted-access reproducibility without calling all such research anecdotal.

### RES402-087 — HIGH

**Location:** Module 11, 11.2, formula-driven correction table (pp. 229–233)  
**Severity:** high  
**Evidence status:** Confirmed

**Description:** VLOOKUP returns the first matching ID, so adding a second correction for a person may leave the old correction active. It does not validate old value or status, uses a fixed 49-row range, and silently falls back on any IFERROR. `ISNUMBER` can silently drop numeric text, while formula-produced `""` is not an actual blank for all spreadsheet functions.

**Proposed fix:** Define an append-only corrections log with unique active correction or explicit latest version and old-value check, expandable range, and error handling specific to no match. Validate input numeric type/status and test repeated corrections, intentional blank corrections and imported text values. Compare with the notebook path.

### RES402-088 — MEDIUM

**Location:** Module 11, 11.3, Python environment and optional execution (pp. 234–239)  
**Severity:** medium  
**Evidence status:** Confirmed incompleteness

**Description:** The installation instructions list pandas and matplotlib but tell learners to start Jupyter, which is not necessarily installed in a clean virtual environment. A pinned package list without Python/platform/version and notebook engine can be insufficient for a reproducible environment.

**Proposed fix:** Include the notebook engine (e.g. JupyterLab and ipykernel) in the documented environment, a tested launch command and exact data paths, plus supported Python version. Keep the complete spreadsheet route available without a login or programming.

### RES402-089 — HIGH

**Location:** Module 11, 11.4, licences and museum statement (pp. 240–245)  
**Severity:** high  
**Evidence status:** Needs verification / legal precision

**Description:** The lesson asserts the museum's repository uses CC0 data, CC BY-SA prose and MIT code; the supplied PDF does not establish these exact current terms. The general statement that source credit restrictions must always transfer to a derived table is too broad: rights depend on whether protected material/database rights are used, among other factors.

**Proposed fix:** Cite the actual versioned repository licence files and applicable exceptions; if not verified, label the three-part arrangement hypothetical. Distinguish facts, copyrighted expression, database rights and source licence conditions. Add CC BY-NC-SA 4.0 for OpenITI releases and avoid automatically licensing inherited protected material CC0. This is a documentation correction, not legal advice.


## Module 12 — The notebook project and cumulative review

### RES402-090 — HIGH

**Location:** Module 12, 12.1, travel coding definition (pp. 246–251)  
**Severity:** high  
**Evidence status:** Confirmed

**Description:** Coding yes when the entry names a teacher located in another town equates teacher's location with the learner's journey; a teacher may travel, teach remotely by correspondence, or be located there at another time. A source naming a trade journey does not itself establish no study travel. The codebook includes spans but period assignment only handles a single year.

**Proposed fix:** Require explicit reported study travel or documented encounter at a different location; distinguish inferred or ambiguous cases. Define the no category as explicit evidence, not silence. Add status/interval-aware period assignment and preserve uncertainty.

### RES402-091 — MEDIUM

**Location:** Module 12, 12.1, practice testing (pp. 246–251)  
**Severity:** medium  
**Evidence status:** Confirmed design mismatch

**Description:** “Give them to a second reader, and compare” is presented as a required workflow, despite the self-paced autonomous programme. Second-reader coding is a legitimate research method, but the course has no required instructor or peer.

**Proposed fix:** Explain inter-coder reliability as an optional research design concept, not a course dependency; supply a pre-coded fixture with explanations and a blinded self-recode comparison or automated validation for the required exercise.

### RES402-092 — HIGH

**Location:** Module 12, 12.2, period formula (pp. 252–257)  
**Severity:** high  
**Evidence status:** Confirmed code error

**Description:** `=IF(ISNUMBER(C2); IF(C2<400; "early"; "late"); "not_assigned")` assigns every numeric value below 400 to early (including 0, 299) and every numeric value at least 400 to late (including 500 or 4010). It also doesn't distinguish a span with a known bin from a missing date.

**Proposed fix:** Check both explicit bounds (300–399 and 400–499), valid integer and status; flag out-of-range separately. Handle span bounds and disputed dates under a stated rule. Add tests for 299, 300, 399, 400, 499, 500, 4010 and blank. Update all outputs and the rerun exercise.

### RES402-093 — MEDIUM

**Location:** Module 12, 12.2, findings and chart (pp. 252–257)  
**Severity:** medium  
**Evidence status:** Confirmed

**Description:** The lesson reports rates and bounds from the 60-entry synthetic sample correctly, but a histogram of 58 dated rows cannot establish equivalent coverage/selection in the two periods; approximate and unknown dates are not independently tested. Calling the chart a check of comparably filled periods confuses recorded rows with exposure.

**Proposed fix:** State that it describes the observed date distribution only. Show date uncertainty and exclusions; separately document sampling frame/source coverage and test period-boundary sensitivity. Preserve the correct overlapping bounds conclusion as conditional.

### RES402-094 — MEDIUM

**Location:** Module 12, 12.3, worked repair step 4 (pp. 258–263)  
**Severity:** medium  
**Evidence status:** Confirmed

**Description:** The correction from 4010 to 410 is called “digits transposed.” This is removal of an extraneous zero, not a transposition. The corrected rule says not_assigned only when missing, but out-of-range or straddling dates may also be unassignable.

**Proposed fix:** Say “extraneous zero; verified against entry” and keep a distinct `invalid/out_of_scope` or `ambiguous_period` status. Run the boundary tests and document the exact error state before the correction.

### RES402-095 — MEDIUM

**Location:** Module 12, 12.3, self-review and scoring (pp. 258–263)  
**Severity:** medium  
**Evidence status:** Confirmed pedagogical limitation

**Description:** The model awards maximum reproducibility score after a rerun with expected totals; identical totals can conceal wrong cells or an incorrectly coded source. The step later changes a travel code but must also regenerate all downstream outputs.

**Proposed fix:** Check full cell-level tables, exact denominators, source-to-cell traceability and saved outputs rather than totals alone. After recoding, update all dependent figures, charts, findings and limits with an explicit new expected output. Treat scores as self-assessment only.

### RES402-096 — HIGH

**Location:** Module 12, 12.4, cumulative audit (pp. 264–268)  
**Severity:** high  
**Evidence status:** Confirmed

**Description:** The audit correctly obtains rates 2 and 3 per thousand, but says the raw decline “reflects only that there is half as much text.” The count actually reflects both half the exposure and a 50% higher rate (0.5×1.5=0.75). The rewrite says files are in the folder and normalisation is “to be stated,” although the original only offers them on request.

**Proposed fix:** Explain the count ratio explicitly. Do not claim unavailable files or settings have been supplied; write “not stated/not supplied; reproducibility not yet demonstrated.” Use a separate corrected hypothetical example only after the missing information is actually provided.

## Selected external verification references

The following sources were used for targeted bibliography or technical checks; this is not a claim to have read every cited work in full.

- OpenITI documentation: https://openiti.org/documentation/ and https://openiti.readthedocs.io/en/latest/source/usermanual.html
- OpenITI 2023.1.8 release: https://doi.org/10.5281/zenodo.10007820
- KITAB text reuse dataset record: https://zenodo.org/records/11501559
- Miller, Romanov and Savant (2018), *Digitizing the Textual Heritage of the Premodern Islamicate World*, IJMES 50(1), 103–109: https://doi.org/10.1017/S0020743817000964
- Romanov (2013), dissertation: https://deepblue.lib.umich.edu/handle/2027.42/102300
- Bernards and Nawas (2003), Islamic Law and Society 10(2), 168–181: https://doi.org/10.1163/156851903322144934
- Harrison (2012), *Behind the Curve*: https://doi.org/10.1080/09503110.2012.655582
- Bulliet (2017), reassessment: https://doi.org/10.3366/edinburgh/9781474417129.003.0004
- Smith, Cordell and Dillon (2013), IEEE Big Data, 86–94: https://doi.org/10.1109/BigData.2013.6691675
- Savant et al., *From networks to named entities and back again* (2023): https://doi.org/10.25517/jhnr.v8i1.135

## Remaining review work

A complete second pass should read lessons 3.4–12.4 line by line (all teaching prose, citations, source blocks, exercises, feedback, model answers, review cards and code); independently check each referenced publication and source locator, and test the exact supplied practice fixtures. The course specification and lessons 1.1–3.3 received detailed content review, not exhaustive independent source verification. The supplied PDF alone cannot demonstrate that external datasets and interactive labs actually work. This report adds no accreditation, human-grading or approval requirement.

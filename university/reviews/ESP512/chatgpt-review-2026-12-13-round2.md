# ESP512 — Additional course review findings (Round 2)

**Course:** Contemporary social research: ethics, evidence and the case study  
**Source:** ESP512-review.pdf (509 pages, export 2026-12-13); ESP512-review-findings.md (81 Round 1 issues).  
**Scope:** Lessons 3.3–12.4 only.  
**New findings:** 43 (0 critical, 8 high, 34 medium, 1 low).

## Coverage — important limitation

I reopened the original PDF and the complete Round 1 report. All 509 pages are accessible and the text of the target 38 lessons (pp. 118–509) was extracted and segmented. I made a further **selective** pass over all target modules, looking at source lists, selected teaching paragraphs, worked examples, exercise feedback, model answers and project materials, and compared candidate findings against the 81 earlier entries. I did not finish an exhaustive line-by-line reading of any of the target lessons in this pass; I therefore do not claim any of 3.3–12.4 as fully audited line by line. All remain selective to varying degrees. Extracting all text is not equivalent to reading and verifying all of it. In particular, not every table, card, answer key, named source, calculation or code clause was independently checked. A subset of official and original sources was checked externally; links are provided where used. Other corrections are internal inconsistencies or methodological points, not claims that every citation has been checked. No live-site accessibility testing, verification of companion course content, original script execution, or comprehensive book/edition verification was performed.

Only newly identified points are listed below; where an issue touches an earlier theme, the newly identified location or separate error is specified rather than repeating the previous finding. Severity is a judgement of instructional impact, not a release decision. Page references denote PDF pages; question IDs denote the lesson's own exercise IDs.

## Additional findings

### ESP512-R2-001

- **Location:** 3.3, p.118, Why this matters
- **Category:** 4 — pedagogy
- **Severity:** medium
- **Description:** The opening calls the wording neutral while using “why is it so reluctant to join local committees?”, which presupposes reluctance and places agency in an entire community. This contradicts the frame test from 3.1.
- **Proposed fix:** Describe the initial wording as still framed, or use a genuinely neutral question about published rates of participation; distinguish the frame test from Smith’s additional ownership question.

### ESP512-R2-002

- **Location:** 3.3, pp.120–121, From communities to community approval
- **Category:** 2 — ethics code
- **Severity:** medium
- **Description:** The heading conflates engagement and approval. TCPS 2 (2022), arts. 9.1–9.2 and 9.10, distinguishes engagement from a particular approval mechanism; its form depends on the community and project. This is distinct from Round 1’s missing version and public-source exemption.
- **Proposed fix:** Rename the section community engagement; identify approval as one possible form for appropriately constituted communities, not a synonym for engagement. Cite https://ethics.gc.ca/eng/tcps2-eptc2_2022_chapter9-chapitre9.html .

### ESP512-R2-003

- **Location:** 3.3, p.119, core argument; q6 model
- **Category:** 3 — attribution
- **Severity:** medium
- **Description:** The model calls kaupapa Māori research Smith’s “own term”. It is a wider Māori research tradition, not her personal coinage; the lesson’s teaching text more carefully calls it an associated approach.
- **Proposed fix:** Say Smith is a major contributor to kaupapa Māori research and distinguish her own account from the broader approach. Use the spelling Māori, Ngāti Awa, Ngāti Porou, and cite the edition and relevant chapter.

### ESP512-R2-004

- **Location:** 3.4, pp.132–133, worked headline
- **Category:** 4 — statistical interpretation
- **Severity:** medium
- **Description:** The replacement headline says “Similar shares of residents”, although the accompanying text explicitly limits the result to respondents with a 40% response rate. Furthermore an interval including zero does not establish similarity/equivalence.
- **Proposed fix:** Use “Council-listening responses differ by three points in survey of three wards”; give 18% versus 21% among respondents and interval approximately −8 to +2 points; say the evidence is inconclusive about the population gap, not that groups are equivalent.

### ESP512-R2-005

- **Location:** 4.1, pp.138–139, Town Y frame and sample
- **Category:** 4 — statistical methods
- **Severity:** high
- **Description:** The frame is an address register and the sample is one adult per selected address, yet the target is adults. The method does not specify within-address selection or unequal probabilities for adults in households of different sizes. Random addresses alone do not imply random adults.
- **Proposed fix:** Specify a random within-household selection rule, address inclusion probabilities and adult selection weights (e.g. number of eligible adults conditional on equal address selection); or use a synthetic simple random sample of adults. Distinguish this from poststratification and nonresponse weights.

### ESP512-R2-006

- **Location:** 4.1, q6 model; q7 model
- **Category:** 1/4 — inference
- **Severity:** medium
- **Description:** The model says only probability samples support claims with stated uncertainty; probability-based inference is not the only possible inferential framework. A convenience sample cannot justify a conventional design-based margin, but model-based inference can be attempted under explicit additional assumptions.
- **Proposed fix:** State the narrower design-based claim; distinguish sampling intervals from model-dependent uncertainty and explain why the course does not extrapolate the convenience sample.

### ESP512-R2-007

- **Location:** 4.3, q7 model, 25 comparisons
- **Category:** 4 — statistics
- **Severity:** medium
- **Description:** The model concludes three significant flags are not far from noise using only the expected count of 1.25. Expected count is not the probability of three or more. Under 25 independent true nulls at .05, P(X≥3)≈.127; other dependence structures change this.
- **Proposed fix:** Add the binomial calculation as a conditional illustration and distinguish expected false positives from probability, individual evidence, multiplicity-adjusted inference and the global null. No claim of equivalence follows.

### ESP512-R2-008

- **Location:** 4.4, p.169, Country Z cross-tabulation
- **Category:** 1/4 — statistics
- **Severity:** high
- **Description:** The teaching states that an answer to one question “does not predict” another, although 638/737 (86.6%) of those giving a religion report belief, compared with 90/463 (19.4%) of those giving no religion. The variables are strongly associated in this synthetic table.
- **Proposed fix:** Say one answer does not determine another or substitute for measuring it; show both conditional proportions. Retain the distinction between affiliation, belief and practice.

### ESP512-R2-009

- **Location:** 4.4, q7 model, split ballot
- **Category:** 4 — causal interpretation
- **Severity:** medium
- **Description:** The model describes the realised 4.7-point difference as caused by wording alone, and transfers that example to a five-point difference between countries. Random allocation supports estimating a wording effect, but sampling/randomisation variation remains, and an effect from the constructed population need not transfer to another.
- **Proposed fix:** Describe the 4.7-point observed contrast as an estimate of the wording effect; calculate its approximate independent-groups interval (about 0.4 to 9.0 points for n=1,000 each); treat it as an illustration of possible bias, not a correction to another survey.

### ESP512-R2-010

- **Location:** 5.1, q7 model, hospital register
- **Category:** 4 — boundary / missing data
- **Severity:** medium
- **Description:** The model asks the learner to say who is likely missing and suggests religiosity of patients or clerk behaviour without evidence. An aggregate register can reveal missingness rates but not necessarily identify mechanisms; the wording also risks directing attention toward individual records.
- **Proposed fix:** Describe these as untested missingness mechanisms. Restrict the analysis to an already-published aggregate register table and compare documented coverage only; do not ask a learner to inspect patient records.

### ESP512-R2-011

- **Location:** 5.2, pp.194–195, worked example; q6 model
- **Category:** 4 — statistics
- **Severity:** medium
- **Description:** The worked conclusion describes the crude comparison as saying H has twice the illness of G and calls the adjusted comparison the fair one. The outcome is self-reported long-term illness, and a rate at a common age mix is a different estimand; it is not inherently fairer for a question about actual healthcare burden.
- **Proposed fix:** Say H has approximately twice the reported crude prevalence, and give the adjusted comparison explicitly as a hypothetical common age mix. Specify which estimand serves which question and do not infer objective illness from self-report.

### ESP512-R2-012

- **Location:** 5.3, pp.200–201, definition; review card
- **Category:** 4 — methods
- **Severity:** medium
- **Description:** The definition “a comparison between two groups that holds, or even reverses, within every subgroup” is ambiguous: a comparison that holds in the same direction both overall and in all strata is not Simpson’s paradox.
- **Proposed fix:** Define it as an aggregate association that reverses or disappears upon stratification (depending on the definition adopted); clearly contrast with consistent direction overall and within strata.

### ESP512-R2-013

- **Location:** 5.3, pp.204–205, provider worked example
- **Category:** 4 — causal interpretation
- **Severity:** medium
- **Description:** The claim that applying the same mix “makes the single figure fair” treats easy/hard status as sufficient to compare performance. A provider may affect case assignment or the measured difficulty; unmeasured differences within strata may also persist.
- **Proposed fix:** Call 65% vs 60% a descriptive standardisation, not a causal estimate of provider effectiveness. Specify that the common-mix contrast answers a conditional comparison only, and retain the raw placement rates.

### ESP512-R2-014

- **Location:** 5.4, pp.215–216, worked example; q7 model
- **Category:** 4 — measurement
- **Severity:** medium
- **Description:** The inference that rank is “not a measurement” because the order reverses under reweighting is too broad. Rank is an ordinal representation of a particular index; sensitivity indicates dependence on the index definition, not absence of measurement.
- **Proposed fix:** Say rank is not a cardinal measure of the size of a difference or an invariant measure of development. Report scores and sensitivity to weights rather than treating any rank as meaningless.

### ESP512-R2-015

- **Location:** 6.1, pp.220–229, extraction and model answers
- **Category:** 4 — pedagogy
- **Severity:** medium
- **Description:** The exercise on interpreting a paper’s abstract requires uncertainty information while the given abstract is not a full methods/results record. A learner cannot always extract an interval, sample denominator or exact adjusted estimate from an abstract alone.
- **Proposed fix:** Explicitly allow “not reported in the supplied excerpt” as a correct extraction response; do not reward filling an empty field with a guessed result. Distinguish author conclusion, reported estimate and information unavailable.

### ESP512-R2-016

- **Location:** 6.2, pp.230–239, uncertainty section and cards
- **Category:** 4 — statistics
- **Severity:** medium
- **Description:** The description treats SEs, intervals and significance stars as three ways of showing the same uncertainty and uses 1.96 as a universal multiplier. Stars provide only a category of a p-value and do not recover precision; small-sample t reference distributions and survey degrees of freedom matter.
- **Proposed fix:** Distinguish the three quantities; use an appropriate t or design-based critical value when applicable, and state the large-sample normal approximation for the invented table. Explicitly say the 95% CI also requires the assumed variance estimator.

### ESP512-R2-017

- **Location:** 6.3, confounder classification and explanation
- **Category:** 4 — methods
- **Severity:** medium
- **Description:** The statement that a confounder must relate to both variables and come before the predictor may be read as a purely statistical criterion. Association with exposure and outcome is insufficient: a causal structure is needed and variables may proxy unmeasured common causes.
- **Proposed fix:** Describe confounding in causal terms (open noncausal paths/common causes), distinguish potential confounders from mere correlates, and use a pre-exposure common-cause diagram. This is separate from Round 1’s panel identification issue.

### ESP512-R2-018

- **Location:** 7.1, qualitative coding and grounded theory section
- **Category:** 4 — pedagogy
- **Severity:** medium
- **Description:** Saturation is presented as the point where new material no longer changes ideas and an exercise says grounded theory stops at saturation. Saturation has method-specific meanings and is not demonstrably achieved by a reader of excerpts; thematic analysis does not universally require it.
- **Proposed fix:** Distinguish theoretical saturation of categories from code or meaning saturation, and say that the course assesses the authors’ sampling and saturation justification rather than declaring saturation itself.

### ESP512-R2-019

- **Location:** 7.2, p.272 and thin/thick section
- **Category:** 3 — attribution
- **Severity:** low
- **Description:** The opening says Geertz gave the difference a name in 1973, whereas the source list correctly explains that the terminology was borrowed from Gilbert Ryle. This is an attribution inconsistency distinct from the incomplete Ryle locator in R1.
- **Proposed fix:** Say Geertz adapted Ryle’s distinction to interpretive anthropology in the 1973 essay; avoid implying that he coined the terms.

### ESP512-R2-020

- **Location:** 7.3, reading quotations critically, pp.281–290
- **Category:** 4 — evidence
- **Severity:** medium
- **Description:** The lesson says “A quotation shows that someone said something.” A published quotation shows the author represents someone as having said it; accuracy of transcription, selection, translation and editing cannot be independently established by the reader.
- **Proposed fix:** Use “reports that a participant said X”; identify transcript/translation limitations and permit an appraisal of not assessable from the article rather than demand direct verification or raw transcripts.

### ESP512-R2-021

- **Location:** 7.4, p.295, Study Q ethics statement
- **Category:** 4 — ethics/pedagogy
- **Severity:** high
- **Description:** The model reports that participants can withdraw “at any time” while recordings will be destroyed when the study is complete. It does not distinguish stopping participation from withdrawing data once anonymised, aggregated or published.
- **Proposed fix:** In the hypothetical consent appraisal, distinguish prospective withdrawal and data removal, specify the practical withdrawal cutoff and limits; do not imply a reader of this course may collect data.

### ESP512-R2-022

- **Location:** 8.1, pp.302–303, simulation and c1 feedback
- **Category:** 1/4 — pedagogy
- **Severity:** medium
- **Description:** The feedback says the invented studies “were genuine” and selecting by result “guarantees an inflated average”; the simulation itself is fictional. Selecting positive significant results often biases estimates upward, but preregistration alone cannot remove publication or selection bias.
- **Proposed fix:** Call them simulated estimates; state the bias demonstrated in this particular simulation; distinguish selective inclusion, publication bias and residual missing evidence. Replace the guarantee and “only” claim with conditional language.

### ESP512-R2-023

- **Location:** 8.2, p.314, search string benchmark; 11.4, pilot and q6
- **Category:** 4 — search methods
- **Severity:** medium
- **Description:** The lesson says a string is finished once it retrieves known studies and that a missing benchmark means a word is missing. The known set is not an exhaustive gold standard; indexing coverage, publication type, field restrictions or dates may be the cause. The 2/3 and 3/4 pilot fractions in 11.4 are called recall.
- **Proposed fix:** Label these known-item retrieval fractions, not corpus recall. Investigate indexing and eligibility before changing terms. Use a documented benchmark check as one test of the search, not proof of completeness.

### ESP512-R2-024

- **Location:** 8.2, p.314, clarification versus change
- **Category:** 4 — review methods
- **Severity:** medium
- **Description:** Changing the vague criterion “regular” to “at least monthly” is called a clarification, even though it sets a new numerical eligibility threshold that may change the included set.
- **Proposed fix:** Treat substantive threshold decisions as amendments; date, justify and re-screen all records, and where relevant show sensitivity to a reasonable alternate threshold. Do not equate a documented amendment with a bias-free one.

### ESP512-R2-025

- **Location:** 8.4, p.334, c1 classification
- **Category:** 4 — answer key
- **Severity:** medium
- **Description:** The item “Membership recruited from one association’s mailing list” is classified as Measure, although recruitment from a mailing list describes the sampling frame and selection mechanism. The statement may also mention exposure, but recruitment is not an exposure measurement.
- **Proposed fix:** Split into two items: membership ascertained using a specified question = measure; recruited via one association’s list = sample/design. Update key and explanation.

### ESP512-R2-026

- **Location:** 8.4, pp.334–335, constructed appraisals
- **Category:** 4 — risk of bias
- **Severity:** high
- **Description:** Study M is rated low for confounding because age and income are adjusted. These two covariates are not enough to establish that important confounding is absent; the example provides insufficient rationale about baseline motivation or other plausible common causes.
- **Proposed fix:** Use a domain-specific rationale and rate some concerns/insufficient information where key confounders are not assessed. Distinguish measured adjustment from low risk, even for synthetic appraisal.

### ESP512-R2-027

- **Location:** 8.4, appraisal and synthesis; 12.1 appraisal summary
- **Category:** 4 — evidence synthesis
- **Severity:** medium
- **Description:** The individual-study domain ratings are used as the main evidence-weighting framework, without a separate assessment of certainty across the body of studies (imprecision, inconsistency, indirectness and missing results). A set of individually well-reported studies can still be weak evidence for the case.
- **Proposed fix:** Add a short body-of-evidence assessment suitable for the small structured review, explicitly distinct from study-level risk of bias. PRISMA 2020 items 15 and 22 address methods/results of certainty assessment when performed; see https://www.prisma-statement.org/prisma-2020-checklist .

### ESP512-R2-028

- **Location:** 9.2, pp.356–357, emotional contagion case
- **Category:** 2/3 — source verification
- **Severity:** high
- **Description:** The platform data-use policy is described as mentioning research at the time of the experiment, but the lesson does not identify the version in force in the 2012 experiment. It also compresses the university determination and journal concern into a generic account. The 2014 article asserts consent via policy; that assertion is not itself proof of 2012 policy wording.
- **Proposed fix:** Separate the documented authors’ 2014 assertion, the contemporaneous policy version (verify or omit), Cornell’s limited institutional role, and the editor’s concerns. Cite the original https://pmc.ncbi.nlm.nih.gov/articles/PMC4066473/ and the editor’s https://pmc.ncbi.nlm.nih.gov/articles/PMC4115552/ ; provide dated primary documentation for any claim about policy terms or university review.

### ESP512-R2-029

- **Location:** 9.3, pp.365–366, Sweeney and Golle
- **Category:** 2 — citation / accuracy
- **Severity:** medium
- **Description:** The comparison says Golle used the same type of data and “more careful methods” without explaining that his estimate used the 2000 census, unlike Sweeney’s 1990 census-based estimate. The methodological superiority claim is unsupported as phrased; changes in population also matter.
- **Proposed fix:** State both census years and treat them as estimates based on different data/methods rather than a direct correction with identical input. Golle’s own abstract confirms the 2000 census and 63% estimate: https://crypto.stanford.edu/~pgolle/papers/census.pdf .

### ESP512-R2-030

- **Location:** 9.3, anonymity definition following Recital 26
- **Category:** 2 — legal accuracy
- **Severity:** medium
- **Description:** After correctly mentioning means reasonably likely to be used, the text says no one can be found in the dataset. GDPR Recital 26 is a reasonable-likelihood identifiability test, not absolute impossibility against every hypothetical adversary.
- **Proposed fix:** Preserve the reasonableness language and distinguish legal anonymisation from residual disclosure risk. The course may adopt stricter aggregate-only boundaries without presenting them as the statutory test.

### ESP512-R2-031

- **Location:** 9.4, p.379, model register Entry 1
- **Category:** 4 — reproducibility
- **Severity:** medium
- **Description:** The model permits a table of residents who gave a religion, but its named census example may report shares of the whole population including no response and no religion. A generic source type and denominator are not adequate for reproduction.
- **Proposed fix:** Specify exact table ID and denominator in the register; explicitly distinguish stated religion, no religion and not answered. ONS 2021 bulletin uses the overall population denominator: https://www.ons.gov.uk/peoplepopulationandcommunity/culturalidentity/religion/bulletins/religionenglandandwales/census2021 .

### ESP512-R2-032

- **Location:** 10.1, pp.386–387 and worked example; q6 rubric
- **Category:** 4 — measurement
- **Severity:** medium
- **Description:** The lesson treats absence of reverse-worded items as missing validity evidence and rewards naming reverse-worded items as evidence. Reverse wording is an item-design choice, not itself evidence for validity; negative wording can add comprehension or method effects.
- **Proposed fix:** Require evidence from response processes, internal structure, relations or appropriate content review; assess acquiescence and possible wording effects separately. Do not make reverse items obligatory.

### ESP512-R2-033

- **Location:** 10.1, pp.385–386, reliability/validity analogy
- **Category:** 4 — measurement
- **Severity:** medium
- **Description:** The claim that item errors tend to cancel and the total becomes more stable needs assumptions; correlated errors or multiple constructs can make summation misleading. The lesson’s own acquiescence example illustrates correlated errors.
- **Proposed fix:** Specify independent or weakly correlated errors and a coherent score interpretation; note that repeated shared bias does not cancel. Clarify why a scale can have high consistency for the wrong construct.

### ESP512-R2-034

- **Location:** 10.3, p.410, worked steps 3–7
- **Category:** 4 — statistics
- **Severity:** high
- **Description:** The indirect estimate is 22.4% (9.7–35.1) and direct is 8.2% (6.5–9.9). The model compares the indirect interval with the direct point estimate rather than an interval for the difference; it then equates the larger SE with the cost of honesty.
- **Proposed fix:** Using the stated independent samples and normal approximations, compute difference 14.2 points with approximate interval 1.4–27.0 points. This is evidence of a difference between methods under the simulation assumptions, not proof of truthfulness or that direct answers are necessarily biased downward.

### ESP512-R2-035

- **Location:** 10.4, pp.416–417, hate crime/incident definition
- **Category:** 2 — ethics/legal terminology
- **Severity:** high
- **Description:** The lesson groups hate crime and hate incident into one perceived-hostility definition without distinguishing a criminal offence from a non-crime incident or the applicable recording safeguards. The phrase “any other person” is not unlimited under current operational guidance.
- **Proposed fix:** Separate police-recorded hate crime (a criminal offence with a perceived hostility marker) from non-crime hate incident rules; date and scope the guidance. College of Policing guidance qualifies whose perception is relevant: https://www.college.police.uk/app/major-investigation-and-public-protection/hate-crime/responding-hate . This is conceptual instruction, not operational legal advice.

### ESP512-R2-036

- **Location:** 11.2, q6 model protocol
- **Category:** 4 — denominator
- **Severity:** high
- **Description:** The model defines the weekly-attendance share using all adults who answered and gave a religion, but asks for estimates separately for those giving Muslim and another religion. Using a common denominator would estimate joint shares rather than within-group attendance rates.
- **Proposed fix:** Define the denominator separately for each group in each wave (eligible group members with a valid attendance response, with missingness recorded); state whether those reporting no religion are excluded or a comparator. Apply the same definition in the difference-in-changes calculation.

### ESP512-R2-037

- **Location:** 11.3, pp.447–448, risk classification and q6 model
- **Category:** 5 — Sunni attribution
- **Severity:** medium
- **Description:** The lesson cites Riyad al-Salihin for the legal proposition that harm is to be avoided and removed, while the earlier 2.4 names the juristic maxim and al-Suyuti/Ibn Nujaym. The generalised present-tense duty is not attributed to those jurists here.
- **Proposed fix:** Refer explicitly to the maxim as recorded by named jurists, with edition/section and cross-reference to the attributed hadith discussion; distinguish the educational risk-assessment analogy from a religious ruling. No new grading or verse rendering is needed.

### ESP512-R2-038

- **Location:** 11.3, pp.447–448, risk form
- **Category:** 4 — ethics pedagogy
- **Severity:** medium
- **Description:** The lesson says a desk review adds to research fatigue merely by adding another study and suggests one residual risk is none known beyond the producer’s tables. Desk research can contribute to repeated framing but does not itself impose the participant burden Clark studied; producer release does not remove downstream risk.
- **Proposed fix:** Distinguish research fatigue from cumulative representational harm, and list residual risks (linkage, selective quotation, re-use) as assessed, not assumed absent. Avoid suggesting participant contact.

### ESP512-R2-039

- **Location:** 11.4, pp.455–464, survey feasibility and q6 model
- **Category:** 4 — statistics
- **Severity:** medium
- **Description:** The model says a margin of 8.3 points can show a gap of fifteen points but not a change of five. A margin for one proportion is not the margin of a gap or change; the latter needs the other estimate and covariance/independence assumptions. This concerns the pilot decision, not the final regional table in R1.
- **Proposed fix:** Calculate uncertainty for the exact planned contrast using both effective sample sizes and dependence assumptions, or say the single-estimate interval is only a rough feasibility check. Do not promise detection of a 15-point gap.

### ESP512-R2-040

- **Location:** 12.1, p.467, reasons for full-text exclusions
- **Category:** 4 — PRISMA implementation
- **Severity:** medium
- **Description:** Four further reports of included studies are recorded as exclusions. This loses potentially useful companion evidence (different measures, timepoints, methods) even if they are not separate studies. Round 1 flagged the counts distinction; this is the additional issue of retaining companion information.
- **Proposed fix:** Link companion reports to study IDs and extract complementary evidence without double-counting. Exclude a report only for a stated independent eligibility reason; document how the companion report was used.

### ESP512-R2-041

- **Location:** 12.2, q6 model report
- **Category:** 4 — reporting
- **Severity:** medium
- **Description:** The sentence describes the employment share “of adults aged 25 to 44 who answered the religion question and were in employment,” confusing the numerator condition with the denominator. It also omits the sex restriction in the analogous course project if this is intended to model the Marenne framing.
- **Proposed fix:** State the eligible population first, e.g. of each religion-defined group of adults aged 25–44 who answered the religion question, X% were in employment. If the example is the women-only study, explicitly say women; otherwise label the separate synthetic example.

### ESP512-R2-042

- **Location:** 12.3, q7 model self-review
- **Category:** 4 — pedagogy
- **Severity:** medium
- **Description:** The answer prioritises a revision because it moves a criterion one level over narrowing or withdrawing three unsupported general claims. Rubric optimisation should not outrank accuracy and foreseeable harm.
- **Proposed fix:** Prioritise withdrawing unsupported claims first (especially stigmatising claims), then fix the protocol documentation; give an explicit reason based on accuracy, reproducibility and risk rather than gaining a rubric level.

### ESP512-R2-043

- **Location:** 12.4, cumulative review and q6 model
- **Category:** 4 — assessment
- **Severity:** medium
- **Description:** The cumulative model recites a list-experiment mean difference without stating its assumptions, and treats subtracting each PRISMA stage as the full evidence of a valid flow diagram. This assesses mechanical recall rather than the limitations that the course’s advanced learning objectives require.
- **Proposed fix:** Add a short diagnostic requiring the learner to name one list-experiment assumption and distinguish reports from studies; include a failed-assumption scenario with a worked answer, while retaining the simple arithmetic question.

## Boundary checks (limited to reviewed passages)

- **Human participants / personal data:** The reviewed passages maintain the explicit prohibition. New issues include unclear sampling and denominator descriptions, withdrawal wording in a hypothetical study, and potential confusion between aggregate and individual records. All corrective exercises remain based on published aggregates or fictional material.
- **No clinical or professional advice or credentials:** The reviewed project and review cards repeatedly disclaim professional credentials. No new claim of a credential was found in the passages checked. The general welfare signposting in 11.3 is not diagnosis or a clinical instruction. Regulatory examples should be explicitly contextual and not operational advice.
- **Sunni frame, named scholarship, and no rulings:** The new attribution issue in 11.3 is reported. The 3.3 consultation analogy was already flagged in Round 1. References to Shi‘i communities in the qualitative reading list are expressly labelled where inspected. No new explicit fatwa or new authoritative interpretation was established in the passages checked. This does not certify every sentence.
- **No own hadith grading; Qur'an reference only:** No new unauthorised hadith grading or direct verse rendering was established in the reviewed target passages. The thematic references to consultation in 3.3 and the issues in 2.4 were already covered in Round 1. A complete boundary check requires reading all remaining text and comparing it with the underlying source records.
- **Programme design:** No proposed change adds human teaching, participant contact, audio/video, accreditation or an approval gate. All suggested practice remains text-based and independent.

## Outstanding verification

The report is an incremental audit, not a certification of all 38 lessons. Remaining work includes complete reading of each lesson's teaching text and each exercise/card in order; checking all editions and exact source passages, including current official versions of codes; recalculating all synthetic tables directly from their inputs and checking original scripts where available; checking all cross-course citations against the cited course records; and assessing the live course's interaction and accessibility behaviour separately from the PDF.

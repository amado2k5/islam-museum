# DSP511 — Assessment research: measuring learning honestly
## Round 1 course review — 12 December 2026

**Source:** `DSP511-review.pdf`, 521 PDF pages; specification pp. 3–20; 48 lessons. Page numbers refer to physical PDF pages. This is an issue-only audit, not approval or a release decision.

### Coverage and limitations (important)

I inspected the full PDF text extraction and identified all 48 lesson boundaries. I read the specification and lessons **1.1–3.2** closely, including their exercises, answers and review cards. I reviewed **3.3–12.4 selectively**, focusing on teaching claims, worked examples, formulas, datasets, key exercises and cross-course consistency; I did not complete a line-by-line or rendered-page review of those 38 lessons. I independently recalculated selected examples from available inputs (see appendix); I did **not** recompute every simulation, every question, or verify every citation, date, study or scholarly attribution against the original publication. Some examples lack raw data or reproducibility information. Historical source checks were targeted, not a comprehensive review of every classical source. No runtime/site functionality or repository files were audited. Do not treat an unflagged passage as verified.

The review uses the five requested categories: **1** factual/unsupported claims; **2** citations, dates, names, counts and calculations; **3** attribution; **4** adult continuing-education practice; **5** classical Sunni material and fair attribution. Severity denotes the consequence of the specific defect: low = local clarification; medium = material precision or pedagogy; high = significant incorrect inference, historical representation or boundary risk; critical = direct serious boundary violation or pervasive invalidation. No additional approval gates are proposed. Fix repeated wording wherever it appears in the source lesson, exercises, answer keys, models and cards.

**Findings:** 82 total — 0 critical, 22 high, 54 medium, 6 low.

### Boundary checks

- **Fatwas/rulings and new authoritative interpretation:** no direct museum-issued fatwa identified in inspected passages. Module 2 nonetheless risks implying a universal museum judgment of valid/invalid ijaza; see the historical findings below. Report classical positions as attributed descriptions, not present-day rulings.
- **Hadith grading:** no independent hadith grading identified in inspected material. The course discusses transmission modes and narrator precision; those are not themselves grades of individual hadith. Full verification of every lesson remains incomplete.
- **Qur’an:** text extraction searches found references to recitation, memorisation and understanding, rather than a typed verse or English verse rendering; no such violation identified in inspected text. The full PDF was not visually checked page by page.
- **Credentials:** explicit disclaimers occur in the specification, lessons 1.4, 2.1–2.4 and 12.4. No direct claim of programme qualification, credit, degree or ijaza identified. Hypothetical certification examples are permissible as examples, but the course’s own summative self-checks must remain non-certifying.
- **Autonomous study:** preserve free asynchronous text-based learning. Examples involving teachers or raters are legitimate historical/research descriptions; actual assignments should use constructed/published data or the learner’s own records. No human review/teaching, audio/video, external grading or additional release gates are proposed.

## Findings

### DSP511-001 — Specification, pp. 3–20

- **Category:** 4
- **Severity:** medium
- **Description:** The 80-hour total is arithmetically correct: 48 × 70 + 12 × 80 + 300 + 180 = 4,800 minutes exactly. However, module 12 requires a four-week prospective record and the lessons do not clearly distinguish elapsed time from study time.
- **Proposed fix:** Keep 80 active hours; add a prospective record-start prompt in module 1 and an optional supplied simulated record for learners who study in a compressed schedule. Do not require a four-week gate.

### DSP511-002 — Specification, readings r1–r22; all modules

- **Category:** 2,4
- **Severity:** medium
- **Description:** Core citations frequently lack chapter/page/section locators and stable open links; the course repeatedly asks the learner to check the author’s own remembered claims. Library-only materials are listed for an open worldwide course.
- **Proposed fix:** Supply edition-specific locators and lawful open links or self-contained attributed paraphrases. Mark optional readings that are not freely available; do not shift verification of factual teaching claims onto learners.

### DSP511-003 — Specification, terms; lessons 1.4, 10.2

- **Category:** 1,4
- **Severity:** medium
- **Description:** Random assignment is defined as making groups alike; it balances measured and unmeasured pretreatment characteristics in expectation, not in each realised finite trial. A control group may receive an active comparator rather than no treatment.
- **Proposed fix:** Revise glossary, cloze and cards to distinguish randomisation from guaranteed baseline equality and define a control as the specified comparison condition.

### DSP511-004 — Specification, assessment authentic rubric; 12.3

- **Category:** 4
- **Severity:** high
- **Description:** Requires uncertainty of each statistic at the highest rubric level without teaching uncertainty intervals for alpha, D, kappa or item correlations. Requiring publication of learner work/data may also conflict with privacy and voluntary self-study.
- **Proposed fix:** Provide worked bootstrap or analytic examples where appropriate, state when sample size makes estimates unstable, and allow a local reproducibility bundle or explicitly opt-in deidentified publication; never require personal logs to be public.

### DSP511-005 — Specification, term summative assessment; 1.2

- **Category:** 1,4
- **Severity:** medium
- **Description:** Summative assessment is repeatedly defined as certifying achievement. It may summarize learning for the learner without awarding a credential, which is the actual use here.
- **Proposed fix:** Define summative assessment as an end-of-period summary or judgment of achievement; certification is one possible external use, not a necessary property. Explicitly label course checks as non-certifying.

### DSP511-006 — 1.1, worked example steps 3–5, pp. 26–27

- **Category:** 1,4
- **Severity:** medium
- **Description:** A plain answer key is asserted to be reliable, but a stable marking rule is only scoring consistency, not evidence of score reliability. The example also cites poetry as omitted evidence for a claim specifically about prose.
- **Proposed fix:** Distinguish repeatable scoring from reliability across items/occasions; use legal, theological and narrative prose as the missing genres. State that a one-point gap may be uncertain, not invariably indistinguishable.

### DSP511-007 — 1.1, pp. 25, 29–30; 2.1 pre1

- **Category:** 5
- **Severity:** high
- **Description:** An ijaza is generalized as an attestation that a named person read or heard a named text. A bare ijaza authorizes transmission and need not attest hearing, reading or competence.
- **Proposed fix:** Distinguish audition/reading certificates from permission-only ijaza; use wording specific to the documented mode and revise the repeated analogy. See Ibn al-Salah, type 24, section 3 [S1].

### DSP511-008 — 1.2, pp. 33–34, table and formative reading

- **Category:** 1,4
- **Severity:** high
- **Description:** A change on the same q4 from 1/8 to 6/8 is said to show that teaching worked; the same item was repeated, and no comparison or control for guessing/practice exists. This contradicts 1.4 and 10.1.
- **Proposed fix:** Say six rather than one answered correctly on the second occasion; use a fresh parallel item and an appropriate comparison before a causal claim. The printed item proportions and mean 3.25 themselves are correct.

### DSP511-009 — 1.2, p. 33, summative reading

- **Category:** 2
- **Severity:** low
- **Description:** Pass marks are cross-referenced to module 10, but the cut-score lesson is 9.3.
- **Proposed fix:** Change reference to module 9, lesson 9.3.

### DSP511-010 — 1.2, pp. 34–39, c3 and checklist

- **Category:** 1,4
- **Severity:** medium
- **Description:** Identical timing/conditions are presented as a requirement for fairness, without accommodations; formative tests are described as necessarily short and summative tests as long/rare.
- **Proposed fix:** Distinguish standardised construct-relevant conditions from equitable accommodations; timing and length depend on purpose. Provide an untimed solo example and an accessible text alternative.

### DSP511-011 — 1.3, pp. 45–46, source paraphrase

- **Category:** 2
- **Severity:** medium
- **Description:** Roediger and Karpicke Experiment 1 is described as using 5-minute and 1-week delays but omits the 2-day group. The materials were 256 and 275 words, not just unspecified paragraph-length passages; the learning-condition contrast was within subjects.
- **Proposed fix:** Report the three intervals, two passages and mixed design accurately; cite experiment 1, pp. 250–251, DOI 10.1111/j.1467-9280.2006.01693.x [S2].

### DSP511-012 — 1.3, pp. 44–49, c4, q1, summary, cards

- **Category:** 1,4
- **Severity:** high
- **Description:** Immediate test performance is repeatedly said to overstate learning categorically; familiar exposure is keyed as raising performance only, and a good score supposedly shows the explanation was clear. Immediate scores can underestimate later learning, and exposure can contribute to retention.
- **Proposed fix:** Use “may overestimate durable retention” and “does not establish later retention”; separate retrieval-enhanced learning from the inference supported by an immediate score. Good immediate results do not independently establish clarity or causality.

### DSP511-013 — 1.3, pp. 43–44, constructed table

- **Category:** 2
- **Severity:** low
- **Description:** Displayed B means 12.33 and 11.17 subtract to 1.16, whereas loss is printed 1.17. This is plausible if calculated from unrounded means (148/12 and 134/12). Raw responses are not supplied, so SDs cannot be recomputed.
- **Proposed fix:** Show exact totals or unrounded means, state rounding policy and supply the 12 scores per cell if this is to model reproducible computation.

### DSP511-014 — 1.4, pp. 54–59, worked example and q6 model

- **Category:** 1,4
- **Severity:** high
- **Description:** The allegedly honest rewrite inserts unsupported details: 30 completers, same form, published scores, no comparison, immediate post-test. The Abbasid example similarly invents a before-and-after design and publication from the word “doubles.”
- **Proposed fix:** Separate facts supplied from hypothetical additions; rewrite “The provider reports scores of 40 and 70, but does not give the instrument, sample, comparison or data; causation cannot be inferred.” Label any richer version explicitly conditional.

### DSP511-015 — 1.4, pp. 52–60, rule and q3

- **Category:** 1,4
- **Severity:** high
- **Description:** Measure, comparison and published data are treated as sufficient for a claim of benefit. A comparison may be confounded, and open data may be unethical. The course itself later acknowledges these constraints.
- **Proposed fix:** Make the three a minimum transparency checklist rather than sufficient evidence for causation. Distinguish descriptive differences from causal effects; allow lawful controlled access or aggregate reporting when raw data cannot be shared.

### DSP511-016 — 1.4, p. 54, effect-size example

- **Category:** 1,4
- **Severity:** low
- **Description:** The large-sample d interval is reported without its formula at this point. The statement that a raw difference “has no meaning” without spread is too strong; raw differences can be educationally interpretable.
- **Proposed fix:** Show SE(d) = sqrt((n1+n2)/(n1*n2)+d²/(2*(n1+n2))) or identify the actual convention; retain raw units. With n=10 per group, d≈0.877 and approximate interval −0.04 to 1.80 are consistent with that convention; label the approximation and prefer a small-sample approach when inference matters.

### DSP511-017 — 2.1, pp. 62–71, ladder, c1, q5, summary/cards

- **Category:** 3,5
- **Severity:** high
- **Description:** The order in Ibn al-Salah’s chapter is misrepresented as a strict evidential ranking in which bare ijaza stands above all munawala. He explicitly calls munawala accompanied by ijaza the highest form of ijaza, and reports disagreement about its equivalence to hearing.
- **Proposed fix:** Preserve eight-section order but separate it from rankings of subtypes. Explain the different views and cite type 24 section 4 [S1]. Update every exercise/card that tests a single universal ladder.

### DSP511-018 — 2.1, pp. 62–65, pre2, c2, q1 and cards

- **Category:** 1,5
- **Severity:** high
- **Description:** Reading to the shaykh is said to establish the named student’s own performance. The lesson’s own table acknowledges that someone else may read in the student’s presence; an attendee may hear the reader without personally rendering the text.
- **Proposed fix:** Distinguish the reader from attending hearers; specify what a document identifies. Treat a direct observation of the student reading as a particular scenario, not the definition of qira’a/ard.

### DSP511-019 — 2.1, pp. 63–66, modes 4–7

- **Category:** 2,5
- **Severity:** high
- **Description:** Correspondence is reduced to a message with permission; munawala and correspondence can be with or without ijaza, and scholars differed on the latter forms. Bequest is characterized as necessarily containing a direction to transmit.
- **Proposed fix:** Present Ibn al-Salah’s distinctions, including mukataba with/without permission, i‘lam and wasiyya, and his reported disputes; do not imply all lower modes authorize transmission. Cite type 24 sections 4–7 [S1].

### DSP511-020 — 2.1, pp. 65–66, licence conditions, c4 and cards

- **Category:** 3,5
- **Severity:** high
- **Description:** Recommendations and disputed conditions are presented as universally required by Ibn al-Salah, including fitness of the licensee and a definite work. His chapter describes seven forms and reports stricter views (e.g. Ibn Abd al-Barr); it does not impose the most specific form on every accepted ijaza.
- **Proposed fix:** Distinguish Ibn al-Salah’s preferences, the stricter conditions he attributes to others, and the majority/disputed acceptance of each kind. Give the seven kinds and subsection locators [S1].

### DSP511-021 — 2.1, pp. 64–65, q3 and review card

- **Category:** 3,5
- **Severity:** medium
- **Description:** The course infers that all authorities in the hearing-versus-reading dispute shared one criterion, “constraining error.” It explicitly admits its rationale is speculative but later tests it as historical fact.
- **Proposed fix:** Mark it as a modern assessment analogy; report named classical positions and their stated reasons from type 24 sections 1–2 instead of assigning a single motive to all scholars.

### DSP511-022 — 2.2, pp. 73–81, definition of precision and q1

- **Category:** 5
- **Severity:** high
- **Description:** Dabt is repeatedly equated with exact word-for-word reproduction, although the same lesson acknowledges transmission by meaning by a person who knows what alters meaning. Precision includes accurate retention/transmission, not simply verbatim memorisation.
- **Proposed fix:** Distinguish dabt al-sadr and dabt al-kitab, accuracy, and attributed scholarly conditions/disputes over riwaya bi-l-ma‘na. Do not turn this into a museum rule; cite the narrator-qualification section of Ibn al-Salah.

### DSP511-023 — 2.2, pp. 74–76, “How a reading back was done”

- **Category:** 1,5
- **Severity:** medium
- **Description:** A fixed public standard, immediate correction, single sitting and a teacher’s go/no-go decision are asserted as general features of historical reading back. Manuscript variants and different forms of sessions make these conditional; the lesson itself notes correction could be delayed.
- **Proposed fix:** Describe the particular documented form as an example; distinguish accurate rendering, collation, attendance and memorisation. Cite specific manuscript records or primary passages for historical claims.

### DSP511-024 — 2.2, pp. 76–78, binomial example and worked step 5

- **Category:** 2,4
- **Severity:** low
- **Description:** The observed 2/300 rate is rounded to 0.7 per 100 and the 16% probability is calculated for p=0.007, not the exact estimate p=2/300. At exact p the probability of ≥4 slips is 14.23%; at p=.007 it is 16.08%.
- **Proposed fix:** Declare the chosen hypothetical rate and use either 14.2% for 2/300 or 16.1% for .007. An observed correction count is not necessarily the total number of slips.

### DSP511-025 — 2.2, pp. 75–81, repeat hearing and collation

- **Category:** 3,5
- **Severity:** medium
- **Description:** Repeated hearings and collation are presented as the scholars’ answer to measurement sampling noise. Collation checks copies, not necessarily repeated performances by the same person; the claimed historical motive is not demonstrated.
- **Proposed fix:** Label repeated-measure comparison as the course’s modern analogy; give primary evidence for historical purposes separately. Avoid “the practice had no way to estimate reliability” as an unqualified historical universal.

### DSP511-026 — 2.3, pp. 83–91, conditions for giving opinions

- **Category:** 5
- **Severity:** high
- **Description:** The qualifications of muftis are compressed into a generic list. Al-Nawawi’s discussion distinguishes independent and affiliated/non-independent muftis and levels of competence; a single licence does not establish each status.
- **Proposed fix:** Present the categories as al-Nawawi’s attributed historical account, with precise sections and distinction between permission, competence, appointment and public standing. No present-day verdict on anyone’s fitness.

### DSP511-027 — 2.3, pp. 87–88, composed licence and worked steps 1–4

- **Category:** 1,4
- **Severity:** medium
- **Description:** Model says eight years of study of the one book and several judges assessed performance. The fictional document states eight years of attendance and that other masters were present, not that they scored or attested the performance independently.
- **Proposed fix:** Say book read in full, eight years of attendance, three disputations witnessed by others and one grantor’s stated judgment. Distinguish a witness from an independent rater.

### DSP511-028 — 2.3, pp. 86–91, Ottoman hierarchy

- **Category:** 1,5
- **Severity:** medium
- **Description:** The Ottoman progression is presented as a single universal linear path beginning with the fifteenth-century hierarchy headed by the Shaykh al-Islam. The office’s relative authority, entry routes and mulazemet arrangements developed over time.
- **Proposed fix:** Anchor the outline to specified reigns and institutional arrangements in Repp and Zilfi, and say “one stylised route.” Give page references for claims about ranks, waiting lists and family advantage.

### DSP511-029 — 2.3, pp. 87, 89–91, debated comparison

- **Category:** 2,5
- **Severity:** medium
- **Description:** Unnamed historians are said to doubt Makdisi’s influence thesis; Berkey’s description of personal licences does not itself establish that he rejected the proposed transmission to Europe.
- **Proposed fix:** Cite a named response to Makdisi with exact pages, separating institutional differences from explicit criticism of influence. Keep the debate labelled and avoid asserting a consensus.

### DSP511-030 — 2.4, pp. 93, 97, q1, summary/cards

- **Category:** 2,3,5
- **Severity:** medium
- **Description:** The saying about ijaza making travel pointless is assigned to Shu‘ba alone, though Ibn al-Salah explicitly reports it from the two Shafi‘i jurists Husayn al-Marwazi and Abu al-Hasan al-Mawardi and then reports it also from Shu‘ba and others. The attribution is not wholly wrong, but it is incomplete.
- **Proposed fix:** Name both jurists and the additional reported attribution to Shu‘ba; give exact locator and do not imply a unique origin. See type 24 section 3 [S1].

### DSP511-031 — 2.4, pp. 94–100, c2, q5 and cards

- **Category:** 5
- **Severity:** high
- **Description:** The modern three-question rubric is turned into a general Sunni criterion of validity for ijaza, implying all permissions require prior contact and observed fitness. The lesson itself admits that an authorization can truthfully claim only permission. Infant licences are also cast as necessarily unfit/honorific, rather than a disputed transmission category.
- **Proposed fix:** Distinguish authenticity of a document, validity of permission under a named scholar’s view, actual reception, and evidence of competence. Cite the classical disagreement about ijaza to a child and do not pronounce a licence invalid in the museum’s voice.

### DSP511-032 — 2.4, p. 100, Common mistakes

- **Category:** 1,4
- **Severity:** high
- **Description:** The course claims many licences rested on real study “as lesson 2.3’s constructed example shows.” A fictional record cannot establish historical frequency or existence.
- **Proposed fix:** Replace with a cited genuine documented example; avoid “many” without an evidential basis. Retain the constructed example only as practice in interpretation.

### DSP511-033 — 2.4, pp. 94–95, terminology

- **Category:** 1,4
- **Severity:** medium
- **Description:** A licence or career appointment is treated literally as a score, and connection is labelled construct-irrelevant variance. A biased permission decision is not necessarily variance in a measured score.
- **Proposed fix:** Use “analogous to construct-irrelevant influence or decision bias,” explicitly as modern analytic vocabulary, not as a historical or psychometric identity.

### DSP511-034 — 3.1, pp. 103–111, evidence and consequences

- **Category:** 1,4
- **Severity:** medium
- **Description:** All consequences of testing are loosely treated as validity evidence. The Standards distinguish consequences traceable to construct underrepresentation/irrelevance from broader policy or implementation effects.
- **Proposed fix:** Clarify that harmful consequences warrant inquiry, but do not all by themselves invalidate an interpretation. Distinguish Messick’s broader framework and the Standards’ narrower evidential distinction.

### DSP511-035 — 3.1, pp. 106, 109–110, q7 model

- **Category:** 4
- **Severity:** high
- **Description:** The fairness section says DIF tools belong to a later module (11.2, not immediately identified). The q7 model asks learners to interview three real learners and a colleague, despite the no-testing-on-others constraint.
- **Proposed fix:** Cross-reference 11.2; make q7 a hypothetical plan or use supplied simulated think-aloud transcripts and a prewritten content-review record. No actual recruitment.

### DSP511-036 — 3.2, pp. 115–118, SEM preview and weakest link

- **Category:** 1,4
- **Severity:** medium
- **Description:** The ±1 SEM range around 15 is used to infer uncertainty without identifying its approximate 68% coverage under normal constant error. A reliability of .70 alone does not locate precision at a cut score.
- **Proposed fix:** Label a one-SEM illustrative band (3√.30=1.643), not a 95% interval or conditional precision estimate; give 95% illustration ±3.22 under assumptions and distinguish classification accuracy.

### DSP511-037 — 3.2, pp. 116–118, table and worked step 7

- **Category:** 1,4
- **Severity:** medium
- **Description:** Content proximity is rated well-supported extrapolation without actual performance evidence, and the repair proposes observing only admitted learners, whose restricted range excludes those wrongly rejected.
- **Proposed fix:** Rate evidence as preliminary; use simulated target outcomes across the full score range or discuss selection/range restriction in a proposed future study, and treat unexamined and unsupported links distinctly.

### DSP511-038 — 3.3, lab, correlation example

- **Category:** 4
- **Severity:** medium
- **Description:** Near-perfect .99 correlation of reading ability with 14 reading items and zero typing association are idealised; a learner cannot infer real-world magnitude or fairness from these constructed correlations.
- **Proposed fix:** State the generating equation, seed, range and simulated data if not already present in the lab source bundle; distinguish correlation, validity and fairness. Include a scenario in which typing is a legitimate part of the construct.

### DSP511-039 — 3.4, validity argument workshop

- **Category:** 4
- **Severity:** medium
- **Description:** A paper validity argument can specify evidence but cannot establish actual validity of the learner’s newly written test. Hypothetical evidence collection may be confused with the evidence in hand.
- **Proposed fix:** Use separate columns “provided simulated evidence”, “not yet gathered” and “proposed study only”; report validity as a draft argument, not a demonstrated claim about new items.

### DSP511-040 — 4.1, classical test theory, glossary and formula

- **Category:** 1,4
- **Severity:** medium
- **Description:** True score is described as the real amount of ability, or as fixed across parallel tests, without consistently distinguishing the expected score for a specified measurement procedure from an underlying construct.
- **Proposed fix:** Define T=E(X|person, defined universe of replications), with zero expected error and zero population covariance under the model; note true score changes with procedure and is not a direct measure of knowledge.

### DSP511-041 — 4.2, pp. 155–164, interpretation of alpha

- **Category:** 1,4
- **Severity:** medium
- **Description:** Alpha is described as a share of common signal, and very easy/hard items as unable to separate learners. Positive covariance may reflect local dependence or multiple correlated traits; alpha may be negative, undefined with zero variance, or inappropriate as an estimate of reliability when error correlations violate assumptions.
- **Proposed fix:** Teach alpha as a covariance-based statistic; state its assumptions for interpreting it as reliability, including essentially tau-equivalent items for equality and uncorrelated errors. Retain near-cut informative easy/hard items where justified. Provide a negative/undefined example.

### DSP511-042 — 4.3, SEM lab

- **Category:** 1,4
- **Severity:** medium
- **Description:** Using a symmetric normal-error band on a bounded discrete score can imply impossible scores and an unconditional SEM can conceal variation at the cut. The text notes an upper endpoint beyond 5 but the practical interpretation remains limited.
- **Proposed fix:** Explain clipping does not restore nominal coverage, and conditional SEM or a model for discrete responses may be needed. Label normal-tail probabilities as continuous approximations, not exact pass probabilities.

### DSP511-043 — 4.4, split-half and length predictions

- **Category:** 1,4
- **Severity:** medium
- **Description:** The Spearman–Brown correction is applied to odd/even halves of a five-item test, which have different lengths and maximum scores. The usual 2r/(1+r) split-half formula assumes parallel halves.
- **Proposed fix:** Use an even number of parallel items or identify the unequal-half example as an illustrative approximation; do not interpret it as a valid estimate without the relevant assumptions.

### DSP511-044 — 5.1, Constructed-response items, c3

- **Category:** 1,4
- **Severity:** medium
- **Description:** The claim that an explain/compare/describe outcome must always use constructed response ignores scenario-based selected-response items that can assess reasoning or recognition of explanations. A silly distractor does not necessarily make the entire item a measure of common sense.
- **Proposed fix:** Distinguish producing an explanation from recognising/evaluating one; choose the format according to the intended inference. Describe cueing as reducing information, not replacing the construct completely.

### DSP511-045 — 5.2, blueprint workshop; specification O3

- **Category:** 4
- **Severity:** medium
- **Description:** Counts of items can be an inadequate blueprint for a rubric-scored extended task because its point weight and cognitive demand may differ from a one-point item.
- **Proposed fix:** Add columns for points, intended score weighting, time and demand; demonstrate separately item-count and point-weight coverage.

### DSP511-046 — 5.3, upper/lower groups and item correlations

- **Category:** 4
- **Severity:** medium
- **Description:** Sorting by total including the item introduces part-whole effects into D as well as the uncorrected point-biserial; in small groups a tie-break can alter the index. The 27% rule is a heuristic under assumptions, not a universal optimal sample split.
- **Proposed fix:** Show D based on rest-score groups as a sensitivity check, report ties and group sizes, and state Kelley’s distributional context. Do not treat cutoffs as universal quality thresholds.

### DSP511-047 — 5.4, re-keying item 6

- **Category:** 1,4
- **Severity:** high
- **Description:** A wrong key is inferred from distractor behavior; the printed re-keyed item has p=.30 and D=1.0, which looks excellent partly because groups are re-ranked on the changed item. Statistics do not establish substantive correctness.
- **Proposed fix:** Include actual stem/options and the cited authoritative answer for the simulated item; report original-group and re-ranked/rest-score sensitivity. Re-key only after checking content, not to optimize alpha.

### DSP511-048 — 6.1, levels and shuffle test

- **Category:** 1,4
- **Severity:** medium
- **Description:** Four levels are claimed sufficient; two supposedly cannot show progress and six/seven cannot be distinguished. No universal number of rubric levels has those properties. The shuffle test calls for involving another person.
- **Proposed fix:** Choose level count for the task and available evidence. Use the existing solo shuffle option and supplied anchor responses; do not require another person’s performance.

### DSP511-049 — 6.2, agreement and kappa

- **Category:** 1,4
- **Severity:** medium
- **Description:** Chance agreement in kappa is modelled from the two marginal distributions, not a direct measurement of actual guessing. High kappa is not evidence of scoring accuracy or validity.
- **Proposed fix:** Explicitly name the independent-marginal null model, discuss prevalence/marginal imbalance and report the full table, observed agreement and weighting convention; distinguish agreement from correctness.

### DSP511-050 — 6.3, training raters, simulation of double marking

- **Category:** 1,4
- **Severity:** medium
- **Description:** A reduction from error SD 1.0 to about .70 for double marking assumes independent equal-variance zero-mean errors. Shared bias, common rubric errors and correlated drift do not disappear when two scores are averaged.
- **Proposed fix:** Add Var((E1+E2)/2)=(Var(E1)+Var(E2)+2Cov(E1,E2))/4 and a correlated-error example. All practical exercises should use supplied simulated ratings.

### DSP511-051 — 6.4, research on self-assessment, Panadero paragraph

- **Category:** 2,3
- **Severity:** high
- **Description:** Panadero, Jonsson and Botella’s 2017 paper is described as four meta-analyses including performance. The publisher abstract identifies three meta-analyses of self-regulated learning (effect sizes .23, .65, .43) and one of self-efficacy (.73), based on 19 studies and 2,305 students. It does not report a separate achievement-performance meta-analysis.
- **Proposed fix:** Report the actual outcomes, with [publisher abstract](https://doi.org/10.1016/j.edurev.2017.08.004). Cite a separate performance-outcome review if needed; distinguish accuracy of self-assigned scores from learning benefit.

### DSP511-052 — 7.1, one scale, separation

- **Category:** 1,4
- **Severity:** medium
- **Description:** Ability and item difficulty entering through their difference does not by itself ensure sample-independent item estimates; the Rasch property depends on model fit, connected design, calibration and identification.
- **Proposed fix:** Explain conditional/specific objectivity, arbitrary origin and sampling error. Avoid interpreting the scale as a universally invariant measure across groups.

### DSP511-053 — 7.2, probability lab

- **Category:** 4
- **Severity:** low
- **Description:** A formula written as 1/(1+exp(−(theta−b))) is mathematically correct but numerical overflow is possible for extreme negative differences. Graph-sketch tasks also benefit from an accessible table.
- **Proposed fix:** For ordinary inputs retain the formula; provide a stable branch or expit for extreme values and a tabulated accessible alternative to drawing the curve.

### DSP511-054 — 7.3, assumptions and misfit

- **Category:** 1,4
- **Severity:** medium
- **Description:** Equal discrimination and local independence are presented at outline level; local independence must be conditional on the latent variable, not unconditional zero correlations.
- **Proposed fix:** State conditional independence explicitly, distinguish it from observed correlations, and include a shared-passage/testlet example and a conditional diagnostic.

### DSP511-055 — 7.4, item bank, anchors and adaptive testing

- **Category:** 1,4
- **Severity:** medium
- **Description:** Large anchor-gap differences are treated as proof an anchor changed meaning; estimation error or local misfit can also create discrepancies. Equating/linking is also not sufficient for comparable decisions.
- **Proposed fix:** Describe discrepancies as flags; inspect uncertainty and anchor stability and report scale-link error. Mark adaptive test simulation as illustrative, not a working validated CAT.

### DSP511-056 — 8.1, Fuchs and Fuchs example

- **Category:** 1,2,4
- **Severity:** medium
- **Description:** The .70 estimate is accurate, but calling it a strong source for its setting without reporting the 21 studies, 96 effects and variable study quality obscures dependence and limitations. It is not evidence specific to autonomous adults.
- **Proposed fix:** Cite the actual study counts and moderators [S3], explicitly separate primary-school/special-education evidence from the target population; include the limits of the later critique.

### DSP511-057 — 8.1, percentile effect-size conversion

- **Category:** 1,4
- **Severity:** medium
- **Description:** Percentile statements for d=.2/.4/.7 assume normally distributed comparison scores and a common SD. They are not universal percentile conversions or probability that a randomly chosen treated learner beats a random control.
- **Proposed fix:** State Φ(d) under equal normal spread, contrast Φ(d/√2) for probability of superiority under equal normal variances. Values Φ(d) are 57.9%, 65.5%, 75.8%.

### DSP511-058 — 8.2, Kingston and Nash; Wiliam 2004

- **Category:** 2
- **Severity:** low
- **Description:** The paper counts and mean effects are left approximate with a directive to verify before quoting. Exact results are available: 13 studies, 42 independent effect sizes, weighted mean .20, median .25; Wiliam et al. report .32, with reported 95% CI .16–.48.
- **Proposed fix:** Replace recalled approximations with the source-reported numbers, designs and locators [S4, S5]. Do not treat the estimates as effects on this course.

### DSP511-059 — 8.2, later Black and Wiliam definition

- **Category:** 3,4
- **Severity:** medium
- **Description:** The lesson interprets “better than decisions ... without evidence” as requiring a different decision. The definition also allows a better-founded decision that remains the same.
- **Proposed fix:** Include the “better, or better founded” distinction from Black and Wiliam (2009), DOI 10.1007/s11092-008-9068-5; adapt c/cards that equate formative assessment with necessarily changing action.

### DSP511-060 — 8.3, Kluger and DeNisi discussion

- **Category:** 1,4
- **Severity:** medium
- **Description:** The negative-feedback result is discussed as if it directly established learning effects. Their outcome is performance across varied contexts, not exclusively durable learning or online adult education.
- **Proposed fix:** Preserve d=.41 and over one-third negative effects as source-reported performance findings; note 607 effect sizes and 23,663 observations [S6]. Do not equate performance with delayed retention.

### DSP511-061 — 8.4, automatic feedback workshop

- **Category:** 4
- **Severity:** medium
- **Description:** The text says free-text feedback can offer only a model and checklist. Rule-based numeric/symbolic checking, structured comparison, and learner-controlled diagnostics can also offer text feedback.
- **Proposed fix:** Provide an accessible self-check with explicit required elements, alternatives and worked error branches; never equate automated agreement with validated grading of unrestricted prose.

### DSP511-062 — 9.1, Bloom two sigma

- **Category:** 1,4
- **Severity:** medium
- **Description:** Comparing average tutored learners to the 98th percentile is dependent on distribution assumptions and not a universal guarantee; teaching conditions bundle tutoring, corrective practice and time.
- **Proposed fix:** Mark 98th percentile as approximate normal-distribution illustration; distinguish the actual comparisons from a promise about any method or learner.

### DSP511-063 — 9.2, Kulik et al. citation

- **Category:** 2
- **Severity:** medium
- **Description:** The lesson asserts that the abstract gives 0.52. The publisher’s abstract provides 108 controlled evaluations and qualitative results, not that numerical mean.
- **Proposed fix:** Locate the exact numerical estimate in the article body/table or quote its approximate half-SD discussion with page locator; cite DOI 10.3102/00346543060002265 [S7]. Include self-paced completion-rate caveat when applying it to autonomous learners.

### DSP511-064 — 9.2, VanLehn comparison

- **Category:** 3,4
- **Severity:** medium
- **Description:** The answer-based .31 comparison was imported from Kulik and Kulik (1991), rather than generated by the same set of tutoring experiments. Similar means for human and step-based tutoring are not a formal equivalence demonstration.
- **Proposed fix:** Attribute the imported estimate separately; give numbers of comparisons, comparator definition and heterogeneity. Describe .79 and .76 as source-reported means, not proof of equivalent effectiveness [S8].

### DSP511-065 — 9.3, Angoff uncertainty and Bookmark

- **Category:** 1,4
- **Severity:** medium
- **Description:** A t interval over five judges assumes independent draws from a meaningful judge population; judges selected purposively and trained together may not satisfy this. Bookmark’s response-probability threshold is rounded .67/.33, not exactly 2/3.
- **Proposed fix:** Label panel spread/SE as conditional illustration, not universal confidence in the standard; distinguish exact log(2)=.693 from log(.67/.33)=.708. State whether the bookmark marks the last item likely to be mastered or the first beyond it.

### DSP511-066 — 9.4, retakes

- **Category:** 1,4
- **Severity:** medium
- **Description:** Independent repeated chances assume unchanged ability and error independence; real practice/feedback may improve genuine knowledge as well as item familiarity. A repeated pass is not necessarily weaker evidence if the form and delayed transfer evidence are stronger.
- **Proposed fix:** Keep the probability illustration conditional; contrast best score, latest fresh-form score, and delayed evidence. Do not create a progression gate or imply a programme credential.

### DSP511-067 — 10.1, threats and regression

- **Category:** 1,4
- **Severity:** medium
- **Description:** Regression toward the mean is sometimes treated as an inevitable individual drift, rather than an expectation for extreme groups under imperfect repeated measurement.
- **Proposed fix:** Distinguish expected group change from individual change, and specify selection on noisy observed scores. Show that reliable measurement and a matched comparison address the problem.

### DSP511-068 — 10.2, causal designs

- **Category:** 1,4
- **Severity:** medium
- **Description:** Difference-in-differences cannot establish its parallel-trends assumption from a single before measurement, and a cutoff design requires continuity/no manipulation plus appropriate local specification. Crossover can be invalid for durable learning.
- **Proposed fix:** Keep numerical example 4 as arithmetic; label it conditional on assumptions. Add pretrend illustration, manipulation/continuity checks, and use different matched item sets for self-study rather than assuming learning washes out.

### DSP511-069 — 10.3, pooled SD definition

- **Category:** 1,4
- **Severity:** medium
- **Description:** The first sentence says pooled SD is a weighted average of SDs, though the formula correctly takes the square root of a weighted average of variances. Equal-variance pooled t inference is conditional.
- **Proposed fix:** Change wording to root of weighted within-group variances; use Welch’s method if unequal variances matter. Distinguish standard error of difference from SEM and population effect from the small-sample biased d estimator.

### DSP511-070 — 10.4, pre-specified plan

- **Category:** 4
- **Severity:** medium
- **Description:** A plan written before data exist does not by itself prevent selective reporting; it needs a dated/versioned record, documented deviations and a distinction between exploratory and confirmatory analysis.
- **Proposed fix:** Provide a locally timestamped or versioned plain-text template, list exclusions/missing data, primary outcome, analysis and deviations. Publication optional where privacy applies.

### DSP511-071 — 11.1, international assessments

- **Category:** 1,4
- **Severity:** medium
- **Description:** PISA is described simply as testing age 15 in school, while coverage/exclusions and grade eligibility matter; TIMSS/PIRLS target grades with national exceptions. A single design-effect formula assumes equal cluster size and simple intraclass correlation.
- **Proposed fix:** Cite a specified cycle’s technical documentation and define target population, exclusions and sampling weights. Label design effect and effective N as simplified illustrations, not a replacement for replicate weights and plausible-value procedures.

### DSP511-072 — 11.2, rankings and DIF

- **Category:** 1,4
- **Severity:** medium
- **Description:** Simulated rank ranges using independent normal perturbations of published estimates are not automatically official confidence sets for ranks, particularly where estimates share dependencies or multiple comparisons matter.
- **Proposed fix:** Label as simulation-based illustrative uncertainty under assumed independence; use the assessment’s official rank-comparison methodology for actual figures. For Mantel–Haenszel, explain matching-variable limitations and do not equate DIF with bias.

### DSP511-073 — 11.3, OULAD counts and source

- **Category:** 2,4
- **Severity:** medium
- **Description:** The course withholds exact dataset counts and asks learners not to trust recalled numbers despite having an open data descriptor. No need to guess: 22 presentations across seven modules, 32,593 student-presentation records, 10,655,280 click-summary rows, CC BY 4.0.
- **Proposed fix:** Give precise counts, distinguish enrolments from unique individuals and cite article 170171, DOI 10.1038/sdata.2017.171 [S9]. Add versioned download and a small lawful reproducible example.

### DSP511-074 — 11.3, OULAD joins and simulation

- **Category:** 1,4
- **Severity:** medium
- **Description:** The simulation reports r=.52, partial r=−.02 and quartile means without providing its generated rows or code in the lesson passage. These cannot be independently reproduced from quartile summaries. Clicks per week enrolled also do not automatically remove informative attrition.
- **Proposed fix:** Supply seed, code, parameters, CSV and expected results. Demonstrate a common observation window and report attrition/selection limits. Do not call the simulated result an OULAD finding.

### DSP511-075 — 11.4, privacy, k-anonymity

- **Category:** 1,4
- **Severity:** high
- **Description:** “Age alone is safe” is too strong even with minimum group size seven; k-anonymity addresses a specified reidentification threat, not attribute disclosure, linkage or membership inference. Complementary suppression with no single hidden cell in any row/column is not a universal sufficient condition.
- **Proposed fix:** Say k=7 for the chosen fields, not safe. Test feasible integer bounds and complementary releases; check attribute homogeneity. Example table totals 60 and six cells below five are correct.

### DSP511-076 — 11.4, programme privacy claims

- **Category:** 1,2
- **Severity:** high
- **Description:** Design records said to have been read 12 Dec 2026 are used to claim no analytics, cookies or collection; the lesson admits it has not audited hosting logs, then says there is nothing to leak and no consent to obtain. The PDF alone cannot verify implementation.
- **Proposed fix:** Cite repository path, immutable commit and exact documented scope; distinguish design intention from live infrastructure behavior. Replace absolute leak/consent statements with conditional descriptions of local-only records and remaining shared-device, logs and export risks.

### DSP511-077 — 12.1, one-participant design and specification

- **Category:** 1,4
- **Severity:** medium
- **Description:** Alternating conditions across different item sets can conflate treatment and materials, and repeated retrieval itself teaches. One-person consent does not resolve publication/privacy or possible third-party data.
- **Proposed fix:** Use matched item sets, random allocation at the relevant unit, counterbalancing, equal exposure and fixed follow-up; permit simulated practice or private self-record. Describe inference as limited to the person/items/conditions.

### DSP511-078 — 12.2, randomisation test and interval

- **Category:** 1,4
- **Severity:** high
- **Description:** The exact randomisation calculation treats words within weekly blocks as exchangeable units; the normal interval treats 48 binary observations as independent. Repeated measurements within one learner, item dependencies and assignment by set can violate those assumptions.
- **Proposed fix:** State exactly what was randomised, and permute at that level. If only schedules assigned by set, do not permute individual words. Report 20/24 vs 15/24 descriptively; normal interval conditional on independent observations only.

### DSP511-079 — 12.3, re-keyed item table

- **Category:** 2,4
- **Severity:** medium
- **Description:** The post-rekey D column cannot be reproduced by stable descending sort on total with ties kept in original order and using the first/last five. That convention gives D=[.2,.4,.8,1.0,.2,.6,.4,.6,.8,.2], unlike printed [−.2,.4,.6,.8,.4,.8,1.0,.8,.6,.0]. Ties at both boundaries are material; some other tie choice might produce the published result.
- **Proposed fix:** Publish the exact tie-break rule, selected respondent IDs and code. Recompute using that rule; consider all ties or rest-score grouping. The supplied matrix does reproduce pre/post alpha .4300/.6836 and SEM 1.4316/1.3463.

### DSP511-080 — 12.3, re-keyed item 7 and model validity argument

- **Category:** 1,4
- **Severity:** high
- **Description:** The binary column is flipped as though all originally incorrect responses chose the newly correct option. This is only valid for binary alternatives or if option-level data establish that fact; the option counts/source used to justify re-keying are not displayed in the excerpt.
- **Proposed fix:** Provide the original options and selection rows, source for correct answer and corrected coding. If it is binary, state explicitly. Statistics on a comparable simulated test cannot substantiate validity of a newly authored test.

### DSP511-081 — 12.3, planned self-study, failure criterion

- **Category:** 1,4
- **Severity:** high
- **Description:** The plan says a difference less than three items OR p>.05 counts against the unit, while also saying a null result is inconclusive. Nonsignificance is not evidence of failure or equivalence; Fisher’s exact test is not automatically an assignment-respecting randomisation test.
- **Proposed fix:** Predefine success, evidence against a practically meaningful effect, and inconclusive outcomes separately. Use an assignment-consistent test and confidence interval; show 10/12 vs 4/12 gives two-sided Fisher p=.03607 and 9/12 vs 5/12 gives .21376 under its assumptions.

### DSP511-082 — 12.4, worked app claim, effect size

- **Category:** 1,4
- **Severity:** medium
- **Description:** A pre/post gain of 8 divided by SD 9 is described as d=.89 without identifying whether 9 is baseline SD, pooled pre/post SD or SD of paired differences. These are different standardisations.
- **Proposed fix:** Say “8/9=.889 on the stated SD scale” and identify denominator before naming effect-size estimator. A paired interval needs paired differences or correlation; avoid causal language.

## Appendix A — Selected independent arithmetic checks

These are calculations from the supplied PDF, not a claim to have checked every number. Correct results are recorded here to avoid manufacturing defects.

| Lesson | Check | Recomputed result / note |
|---|---|---|
| Specification | Planned active hours | (48×70+12×80+300+180)/60=80 hours; final blueprint weights sum to 100. |
| 1.1 | Binomial n=20, p=.70 | Mean 14; SD 2.04939; P(X≥14)=.6080098; P(X≤11)=.1133315; 5th/95th quantiles 11,17. Correct. |
| 1.2 | 8×5 response table | Item proportions .875,.875,.500,.125,.875; mean 3.25. Correct. |
| 1.4 | d from 15,13.5, SDs 1.83,1.58 and equal n | pooled SD≈1.7096; d≈.8774; large-sample interval approximately −.04 to 1.80. |
| 2.2 | Binomial 300, pass ≤3 | p=.005: .93483; .01: .64723; .02: .14851; .03: .01989. P(X≥6) at .01=.08290; P(X=0)=.04904. Correct to rounding. |
| 3.2 | SEM with SD=3,r=.70 | 1.64317; ±1 SEM around 15 = 13.3568–16.6432. |
| 4.1 | Eight constructed true/error scores | sample variances 8.285714, 2.696429, observed 11.125. Printed values consistent to rounding. |
| 4.2 | Five-item raw alpha | .625; omit 1–5: .615385,.586288,.516129,.533333,.586288. Correct. |
| 4.2 | Three polytomous items | item variances 2/3,17/30,4/15; sum 1.5; total variance 3.5; alpha .857143. Correct. |
| 4.3 | SD 3.5,r=.80 | SEM=1.56525. For SD 2,r=.65: 1.18322. |
| 4.4 | Spearman–Brown .625 ×2, ×3, ×4 | .769231,.833333,.869565; factor to .80=2.4 (12 items). For r=.65 target .80: 2.153846×15=32.3077, round upward to 33. |
| 8.1 | Φ(.2), Φ(.4), Φ(.7) | .57926,.65542,.75804. Correct under normal-distribution assumption. |
| 9.3 | Five Angoff sums 6.7,6.0,7.2,5.8,6.7 | mean 6.48; sample SD .571839; SE .2557; t interval ≈5.77–7.19. |
| 9.3 | Bookmark at θ=.71,1.11,1.51 | expected total 6.0154,6.6993,7.3358. Correct to approximate rounding. |
| 9.3 | Gaussian classification illustration | numerical integration: correctly passed 12.858%, false fails 4.754%, false passes 9.805%, correctly failed 72.584%, agreement .79644. Matches rounded values. |
| 10.2 | Difference-in-differences | (61−52)−(55−50)=4. |
| 10.3 | pooled SD, means 74.2 and 70, SDs 10.1 and 9.6, 30 per group | pooled SD≈9.8532, d≈.4263, SE difference≈2.544. |
| 11.2 | Mantel–Haenszel common odds ratio | (30×80+55×62+78×40+90×20)/(70×20+45×38+22×60+10×80)=2.051625. Correct. |
| 11.3 | Quartile score gap | 66.7−51.5=15.2. Raw correlation not independently reproducible from summary alone. |
| 11.4 | Age/region table | row totals 11,21,21,7; six cells below 5; three singletons. Correct. |
| 12.2 | Difference in proportions | 20/24−15/24=.208333; independent-binomial SE≈.1244, 95% interval≈−.0355 to .4522 (assumptions flagged above). |
| 12.3 | Original raw response matrix | mean 5.4375, SD 1.89627, alpha .430024, SEM 1.43162. |
| 12.3 | Flipping item 7 | mean 5.5625, SD 2.39357, alpha .683636, SEM 1.34629; corrected item-rest correlation .496258. |
| 12.3 | Kappa 3×3 table | observed .75; expected .3475; unweighted .616858; quadratic weighted .780702. Correct. |
| 12.3 | Fisher exact two-sided | 10/12 vs 4/12: .03607484; 9/12 vs 5/12: .21375690. Correct arithmetic, conditional inference. |

## Appendix B — Targeted external sources consulted

- **S1:** Ibn al-Salah, *Muqaddima*, type 24, [Arabic text](https://ar.wikisource.org/wiki/مقدمة_ابن_الصلاح/النوع_الرابع_والعشرون); [section on munawala](https://www.islamweb.net/ar/library/content/90/90/القسم-الرابع-المناولة); [section on ijaza](https://www.islamweb.net/ar/library/content/90/82/القسم-الثالث-الإجازة). Online text witnesses used for targeted comparisons, not a verification of all editions or chains.
- **S2:** Roediger & Karpicke (2006), [publisher record](https://doi.org/10.1111/j.1467-9280.2006.01693.x), experiment 1; [PubMed](https://pubmed.ncbi.nlm.nih.gov/16507066/).
- **S3:** Fuchs & Fuchs (1986), [publisher abstract](https://doi.org/10.1177/001440298605300301); [later reading-focused review and limits](https://pmc.ncbi.nlm.nih.gov/articles/PMC9443994/).
- **S4:** Kingston & Nash (2011), [ERIC record](https://eric.ed.gov/?id=EJ951173).
- **S5:** Wiliam, Lee, Harrison & Black (2004), [ERIC record](https://eric.ed.gov/?id=EJ680303), DOI [10.1080/0969594042000208994](https://doi.org/10.1080/0969594042000208994), results p. 60.
- **S6:** Kluger & DeNisi (1996), [article DOI](https://doi.org/10.1037/0033-2909.119.2.254), abstract.
- **S7:** Kulik, Kulik & Bangert-Drowns (1990), [publisher abstract](https://doi.org/10.3102/00346543060002265).
- **S8:** VanLehn (2011), [article DOI](https://doi.org/10.1080/00461520.2011.611369), Table 1; author’s comparative-results presentation.
- **S9:** Kuzilek, Hlosta & Zdrahal (2017), [open data descriptor](https://pmc.ncbi.nlm.nih.gov/articles/PMC5704676/), DOI 10.1038/sdata.2017.171.

Other proposed methodological corrections draw on standard psychometric/statistical definitions and the course's own internal contradictions. Proposed source checks that have not been independently completed are explicitly framed as checks, rather than confirmed false citations. Remaining work: a line-by-line audit of lessons 3.3–12.4 and exhaustive source and code replication across the course.

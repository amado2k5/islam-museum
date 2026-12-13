# DSP511 — Assessment research: measuring learning honestly
## Round 2 review findings (new issues only)

**Sources:** `DSP511-review.pdf`, physical PDF pp. 122–521; `DSP511-review-findings.md` (Round 1, DSP511-001–082). Review date: 12 December 2026.

### Actual coverage and limitations — read first

- **Fully read line by line in this round:** none of the 38 requested lessons can honestly be certified as completely reviewed line by line, including every interactive block and every citation. I reopened the original PDF text and inspected selected sections across the remaining modules, including tables, worked examples, model answers, selected keys and review prompts. This is an additional targeted second pass, not an exhaustive completion of the first-pass gap.
- **Selective review:** 3.3–3.4 (pp. 122–142); 4.1–4.4 (143–185); 5.1–5.4 (186–229); 6.1–6.4 (230–277); 7.1–7.4 (278–317); 8.1–8.4 (318–359); 9.1–9.4 (360–398); 10.1–10.4 (399–438); 11.1–11.4 (439–479); 12.1–12.4 (480–521). Some lessons received substantially deeper attention than others. A lesson with no new finding is not thereby verified.
- **Recalculation:** selected new checks are independently recomputed from the PDF's inputs (appendix). I did not recompute every calculation or execute every supplied code block, nor independently reproduce simulations lacking inputs. I verified selected external source claims, not every citation, date, name, source paraphrase or historical assertion. I did not audit rendered pages exhaustively or inspect the live platform.
- **Deduplication:** compared with all 82 Round 1 finding headings and relevant descriptions. Where a new downstream scoring or answer-key defect depends on an earlier conceptual error, it is identified as a separate repair; the original underlying finding is not reissued. The five categories and severity convention are the same as Round 1. No new approval or release gate is proposed.

**New findings: 43** — 0 critical, 10 high, 32 medium, 1 low.

### Boundary checks (limited to inspected material)

- **Museum-issued fatwas or rulings:** no direct new violation identified. Historical transmission and assessment examples must remain attributed descriptions; the downstream scoring risk identified in this file warrants correction.
- **New authoritative religious interpretation:** no direct new interpretation identified. Distinguish modern pedagogical analogies from historical Sunni scholars’ own reasons and views.
- **Own hadith gradings:** no individual hadith graded in the inspected text; hypothetical questions on sound-report conditions are not themselves hadith grading. No new grading violation identified.
- **Typed Qur’an or English verse renderings:** none identified in inspected passages; not a complete visual or text-by-text verification of every verse reference.
- **Qualification, accreditation or certification:** no direct claim that the programme qualifies or certifies its learners identified. References to hypothetical external certificates are not violations by themselves; wording about a certifying attempt and historical analogies is flagged where it can blur the course’s scope.
- **Autonomous Phase 1:** retain self-paced text study, supplied simulations, open datasets, and optional private own records. Do not introduce human grading, human teaching, audio/video, compulsory group work or any additional release gate. Actual research on other people is outside DSP511.

Categories: 1 = factual/unsupported; 2 = citation/date/name/count/calculation; 3 = misattribution; 4 = adult continuing-education practice; 5 = Sunni scholarly material and attribution. Severities are local repair priorities, not a course approval decision.

## New findings

### DSP511-R2-001 — 3.3, p. 123, two kinds of irrelevant variance

- **Category:** 1,4
- **Severity:** medium
- **Description:** A demand that lowers every score by exactly the same amount is called construct-irrelevant variance. A uniform additive shift changes the mean but not the variance or ranking, although it can bias absolute interpretations and cut-score decisions.
- **Proposed fix:** Distinguish systematic score bias/construct-irrelevant difficulty from between-person construct-irrelevant variance. Give a uniform shift and a differential shift as separate examples.

### DSP511-R2-002 — 3.3, p. 127, Lab 3, item 2

- **Category:** 1,4
- **Severity:** medium
- **Description:** The rewrite of the double-negative stem as “Why did the shop open late?” is asserted to preserve meaning. Not opening early does not logically imply opening late: the shop might not have opened at all or might have opened at the usual time.
- **Proposed fix:** Use a positive stem asking for the author’s stated reason that the shop did not open early, and retain the actual passage and defensible options. Check semantic equivalence before judging the rewrite.

### DSP511-R2-003 — 3.4, pp. 137–138, constructed placement argument

- **Category:** 1,4
- **Severity:** high
- **Description:** The withdrawal rule compares coping ratings of students placed in different courses. Comparable ratings could mean placement was successful because both groups received appropriately challenging work; different ratings could reflect course difficulty rather than predictive validity.
- **Proposed fix:** Use a common criterion for readiness for the second course, or an explicitly defined placement-success criterion applicable to both groups; document selection and range restriction. Compare alternative placement predictions using supplied synthetic data only.

### DSP511-R2-004 — 3.4, p. 138, worked construct; downstream 5.1–5.2 and 6.1 historical tasks

- **Category:** 3,5
- **Severity:** high
- **Description:** The quiz operationalises transmission knowledge as ordering all eight modes by closeness of contact. Even after the historical description is corrected under DSP511-017, this separate outcome and scoring criterion would continue to reward the unsupported strict ladder.
- **Proposed fix:** Replace the construct with identifying Ibn al-Salah’s order of exposition, describing the relevant subtypes and distinguishing named disagreements. Preserve the history-only boundary; revise the dependent item blueprint and model rubric so a qualified answer is not penalised.

### DSP511-R2-005 — 4.1, pp. 145–147, interpretation of reliability 0 and 1

- **Category:** 1,4
- **Severity:** medium
- **Description:** A reliability of zero is said to rank people no better than a lottery, and reliability one is said to make every difference real. Reliability is a population variance ratio for a specified replication universe, not a measure of randomness relative to every possible criterion. A perfectly reproducible construct-irrelevant ranking can have reliability one.
- **Proposed fix:** Say r=0 implies no between-person true-score variance under the specified model (assuming positive observed variance); r=1 implies zero random error variance for that universe, not valid ability differences. Avoid implying that systematic bias disappears.

### DSP511-R2-006 — 4.2, p. 162, q4 explanation

- **Category:** 1,4
- **Severity:** medium
- **Description:** The nested binary response ladder (111,110,100,000) is described as items agreeing perfectly. The item columns are not identical and their pairwise Pearson correlations are not all one. Alpha=.75 is correct but contradicts the lesson’s own perfect-agreement illustration.
- **Proposed fix:** Call the pattern perfectly nested (Guttman-like) rather than perfect inter-item agreement. Retain alpha=.75 and show item correlations 0.57735, 0.33333 and 0.57735; identical nonconstant columns would give alpha=1.

### DSP511-R2-007 — 4.3, p. 167, bands for a parallel sitting

- **Category:** 1,2,4
- **Severity:** high
- **Description:** The text says X±1 SEM covers a future parallel score about two times in three, and X±1.96 SEM covers it 95% of the time. For independent normal equal-variance errors and a fixed true score, X2−X1 has SD √2 SEM. Unconditional repeated-pair coverage is 52.05% and 83.42%, respectively. This differs from the confidence procedure for the fixed true score and from the bounded-score issue reported in R1.
- **Proposed fix:** Separate a confidence interval for T based on X from a repeated-pair prediction interval for X2−X1. Use ±√2 SEM and ±1.96√2 SEM for the latter under these assumptions (68.27% and 95% coverage). If conditioning on observed X within a population model, explain regression and use the appropriate conditional predictive variance.

### DSP511-R2-008 — 4.3, p. 170, c4, third classification

- **Category:** 1,4
- **Severity:** high
- **Description:** The item marks “The same SEM applies to every learner, so the error cannot be blamed on the marker” as a fair reading. The conclusion does not follow and the premise contradicts p. 167 on conditional errors. Rater inconsistency can be part of SEM.
- **Proposed fix:** Mark this statement a misreading; say a common SEM is a simplifying estimate and cannot identify or exclude a source of error. Explain that a coefficient based on one fixed marker may omit rater variation.

### DSP511-R2-009 — 5.1, p. 193, worked example step 5

- **Category:** 1,4
- **Severity:** medium
- **Description:** The stated misconception “any contact with a written book is wijada” is said to draw the learner to munawala. A learner holding that misconception would be inclined toward wijada, which is the correct key for the presented scenario; the proposed distractor rationale is reversed.
- **Proposed fix:** Describe munawala as tempting someone who confuses finding a manuscript with receiving a copy handed over by a teacher; use actual misconception evidence or clearly label these as hypothetical.

### DSP511-R2-010 — 5.1, p. 193, worked example step 7

- **Category:** 4
- **Severity:** medium
- **Description:** The worked instruction directly says to give the item to a trial group, without labeling the step a hypothetical research plan. That conflicts with this course’s restriction on testing others.
- **Proposed fix:** Write “In a hypothetical external trial, one would…; for DSP511 use the supplied response table and do not recruit or test anyone.” Make the exercise entirely autonomous.

### DSP511-R2-011 — 5.2, pp. 199–203, worked format choices

- **Category:** 1,4
- **Severity:** medium
- **Description:** The lesson chooses format by the outcome’s verb, then labels C (classify) as suited to selected response but actually assigns a short written task to it. The broad rule masks the distinction between recognising and independently generating a classification and its rationale.
- **Proposed fix:** Specify the exact response required for each item, including the one written C item and its two-mark scoring rule. Explain that the format is chosen from intended evidence, not the verb in isolation. The numerical target 4+7+9+5=25 is correct.

### DSP511-R2-012 — 6.1, pp. 235–236, trial rubric and worked step 5

- **Category:** 1,4
- **Severity:** medium
- **Description:** The repaired rubric is declared to have already passed the shuffle test, but the example is expressly composed and tried on no one. A set of ordered descriptors can be checked for logical order, but that does not demonstrate reproducible marking.
- **Proposed fix:** Say the revised descriptors are logically orderable in this illustrative example, not empirically tested. Add supplied borderline responses and explain why each belongs to one level, including plausible alternative interpretations.

### DSP511-R2-013 — 6.1, p. 236, criterion A

- **Category:** 4,5
- **Severity:** medium
- **Description:** The top band gives credit for contrasting hearing with the learner personally reading to the teacher, but the historical source also recognises reading by another person in the recipient’s presence. A historically careful response could therefore be marked down by the simplified rubric.
- **Proposed fix:** Score accurate identification of reader, teacher and any attending recipients; allow source-supported distinctions. For the supplied scenario explicitly state that this student is the actual reader. Keep the rubric a historical analysis rather than assessment of licence fitness.

### DSP511-R2-014 — 6.2, pp. 244, 247–249, uncertainty for kappa

- **Category:** 1,2,4
- **Severity:** high
- **Description:** The rough SE formula sqrt(po(1−po)/(n(1−pe)^2)) treats estimated pe as fixed. Its approximation is not the general sampling variance of kappa; Fleiss, Cohen and Everitt (1969) corrected this problem. For these particular C and D tables a multinomial delta-method SE is 0.11085 and 0.07715, giving intervals [0.307,0.741] and [0.665,0.967], close to the printed rounded ranges. Agreement of rounded results does not validate the formula generally.
- **Proposed fix:** Identify the approximation and its limitation; use the full multinomial delta method or a justified resampling interval for paired ratings. Cite Fleiss, Cohen and Everitt, Psychological Bulletin 72 (1969), 323–327, https://doi.org/10.1037/h0028106 (see also https://www.ime.usp.br/~abe/lista/pdf5BEy4kEmzd.pdf).

### DSP511-R2-015 — 6.2, p. 249, worked steps 1–3

- **Category:** 1,4
- **Severity:** high
- **Description:** The overlap of two separate 95% kappa ranges is used to establish that criterion C is weaker than D. The same forty scripts were rated on both, so uncertainty of their difference depends on paired observations; neither comparing separate intervals nor similar pe establishes a statistically reliable difference. Two-way disagreement also does not uniquely diagnose vague wording.
- **Proposed fix:** Report the observed difference .816176−.523810=.292367 descriptively. To quantify its uncertainty, supply paired per-script scores across both criteria and bootstrap scripts as units or use a suitable paired test. Inspect disagreement examples before selecting the remedy.

### DSP511-R2-016 — 6.2, p. 247, ICC explanation

- **Category:** 1,4
- **Severity:** medium
- **Description:** Consistency ICC is described as asking only whether raters put answers in the same relative order. It is not a rank correlation: a nonlinear or differently scaled set of scores may preserve order but reduce consistency ICC.
- **Proposed fix:** Define the two-way single-measure consistency ICC used in the code; say it ignores additive rater mean differences but not all differences in scale or residual interaction. Distinguish rank agreement from consistency of quantitative ratings.

### DSP511-R2-017 — 6.2, p. 249, worked step 5

- **Category:** 4
- **Severity:** medium
- **Description:** Requiring a reason to appear “in a clause of its own, beginning with a word such as because” rewards a particular grammatical form rather than the quality of reasoning. A semantically explicit reason can be conveyed in other syntax or in accessible bullet form.
- **Proposed fix:** Define Meets as an explicit, logically relevant reason linked to the limit, regardless of connective or sentence structure. Include diverse acceptable examples and an implicit-reason counterexample.

### DSP511-R2-018 — 6.3, p. 263, q6

- **Category:** 4
- **Severity:** low
- **Description:** The response task frames a learner’s own study group marking each other’s work as the default assignment, despite the programme’s solo design. It can be answered hypothetically, but does not explicitly say so.
- **Proposed fix:** Label the group as fictional and ask the learner to design a procedure on supplied scripts and ratings, without conducting it on anyone.

### DSP511-R2-019 — 7.3, pp. 298–301, fit simulation

- **Category:** 1,4
- **Severity:** medium
- **Description:** The simulation computes infit/outfit at generating person abilities and fixed item parameters, including for the artificial anomalous person. An actual Rasch analysis estimates these quantities from responses; fit residual distributions depend on that estimation and the data structure. The example can teach residual arithmetic but not establish operational fit cutoffs.
- **Proposed fix:** Call the output oracle-parameter residual diagnostics; distinguish it from fitted-model diagnostics and avoid transferring numerical thresholds mechanically. Provide an explanation of why fitting consumes information and note person fit instability at extreme totals.

### DSP511-R2-020 — 7.4, pp. 310–311, adaptive testing

- **Category:** 1,4
- **Severity:** medium
- **Description:** The adaptive demonstration describes choosing the closest remaining item as ensuring no time goes to items far too easy or hard. The six-item run exhausts nearby difficulties and serves item 2.5 to the simulated learner with theta=1.0, whose Rasch success probability is only .1824.
- **Proposed fix:** Say selection is relative to the current estimate and available bank. Report that item 2.5 is 1.5 logits above the true ability; in a real bank content, exposure and uncertainty constraints may override maximum information.

### DSP511-R2-021 — 8.2, pp. 331–333, selective-reporting simulation interpretation

- **Category:** 1,2,4
- **Severity:** medium
- **Description:** The simulation is used to say “small studies are not biased in themselves” because mean d rounds to .20. Uncorrected sample Cohen d is positively biased in magnitude for nonzero effects under the normal equal-variance model. Rounding to two decimals hides the bias.
- **Proposed fix:** Distinguish sampling variance, finite-sample estimator bias and publication selection; use Hedges g or show its correction factor. For n=15/group and true d=.20, the expected uncorrected d is approximately .2056, not exactly .20. The five-study mean .37 and sample SD .370135 are correct.

### DSP511-R2-022 — 8.3, pp. 340–341, normal distribution illustration

- **Category:** 1,2,4
- **Severity:** medium
- **Description:** The mean effect .41 and proportion of negative effects are called the same finding seen in two ways. They are distinct distribution summaries. A mean does not determine the proportion negative without a distribution and spread. Moreover, the distribution of observed effect estimates includes sampling error, not only true heterogeneity.
- **Proposed fix:** Retain the explicitly hypothetical normal example; describe it as one possible joint explanation, not a deduction of actual heterogeneity from the published mean. The normal shares at SD .30,.60,.95,1.20 are 8.59%,24.72%,33.30%,36.63%, respectively.

### DSP511-R2-023 — 9.1, p. 363, conventional group percentile

- **Category:** 1,2,4
- **Severity:** medium
- **Description:** The conventional class’s mean is the 50th percentile “by definition.” The 50th percentile is the median; the mean equals it under symmetry, not by definition.
- **Proposed fix:** Say approximately the 50th percentile under the bell-shaped symmetric illustration. Distinguish mean, median, percentile of the treated mean and probability of superiority.

### DSP511-R2-024 — 9.1, pp. 360–364, Bloom study conditions and source paraphrase

- **Category:** 2,3
- **Severity:** medium
- **Description:** Tutoring is repeatedly reduced to one-to-one tutoring. Bloom’s original 1984 description explicitly includes tutoring of two or three students simultaneously as well as one student. It also identifies Anania (1982, 1983) and Burke (1984) as the doctoral researchers.
- **Proposed fix:** Give the actual tutoring condition and the doctoral research attributions, with p. 4 of Bloom (1984), https://doi.org/10.3102/0013189X013006004. Do not imply each experiment used an exclusively 1:1 arrangement.

### DSP511-R2-025 — 9.2, pp. 370–374, chronology and constructed comparison

- **Category:** 2,3,4
- **Severity:** medium
- **Description:** The narrative groups Cohen, Kulik and Kulik (1982) into “later” syntheses after Bloom’s 1984 report, even though the lesson’s own reference date is two years earlier. The earlier review cannot be a subsequent replication of that report.
- **Proposed fix:** Call it an earlier tutoring meta-analysis providing an independent historical comparison; retain genuinely later studies as later evidence. Separate chronological replication from cross-study comparison.

### DSP511-R2-026 — 9.2, pp. 371, 374, effect-size terminology and selection simulation

- **Category:** 1,2,4
- **Severity:** medium
- **Description:** The worked calculation uses the comparison group SD only and implies the same calculation underlies the synthesis of studies. That standardisation is Glass-type delta, not generally pooled Cohen d. The simulation likewise says estimates are unbiased although its reported .31 differs from true .30, and the estimator is unspecified.
- **Proposed fix:** Name the denominator and distinguish delta, d and Hedges g; identify the estimator, selection threshold, seed and code for the 20,000-study simulation. Preserve the simple arithmetic 6/12=.5 but avoid treating different standardisations as interchangeable.

### DSP511-R2-027 — 9.4, p. 393, regression and remedies

- **Category:** 1,4
- **Severity:** medium
- **Description:** The text tells the reader to subtract the simulated regression gain or compare with a group that did not retake. A simulated gain is not a valid correction for another sample, and a no-retest group has no second measurement for estimating a retest change.
- **Proposed fix:** Use a comparison with the same selection mechanism and measurement schedule but without the intervention, or a defensible model fitted to the actual data. Treat the hypothetical regression magnitude as illustrative, not a transferable adjustment.

### DSP511-R2-028 — 9.4, p. 393, retake design and programme application

- **Category:** 4,5
- **Severity:** medium
- **Description:** The course refers to a “certifying attempt” and connects averaging independent repeated measurements to the scholars’ historical reasons for repeated hearing. The former is a general assessment example, not an explicit claim of a programme credential; the latter is an unestablished historical causal motive.
- **Proposed fix:** Explicitly label the certifying example as outside DSP511; in this programme distinguish fresh-form self-check from practice, never certification. Label the historical comparison a modern analogy rather than a reason asserted for the scholars’ practice.

### DSP511-R2-029 — 10.1, pp. 401–402, expected retest formula

- **Category:** 1,2,4
- **Severity:** medium
- **Description:** The text gives E(X2|X1)=μ+r(X1−μ) as a general expectation for parallel tests. Parallel measurements and equal means/variances determine the linear regression coefficient, not necessarily the conditional expectation for every selected group. The stated equation is exact under joint normality or a suitable linear conditional model.
- **Proposed fix:** Name the normal/linear-model assumption and distinguish best linear prediction from a general conditional expectation. Retain 45 and 66 as correct answers for the specified linear example.

### DSP511-R2-030 — 10.3, pp. 422–423, power table and winner’s curse

- **Category:** 1,4
- **Severity:** medium
- **Description:** The 21% power at d=.3 is two-sided significance, but the selected simulated mean .67 is ambiguous as to whether it includes both significant tails or only positive effects. These give different conditional means.
- **Proposed fix:** State the selection event (positive and p<.05, or either tail) and distinguish two-sided power from positive-tail detection. Supply the simulation code/seed or exact integration. The noncentral-t sample size table itself is correct.

### DSP511-R2-031 — 10.4, pp. 433–434, model and worked steps 5–7

- **Category:** 1,2,4
- **Severity:** high
- **Description:** The planned 100 participants/group is justified by 80% power for rejecting d=0 at true d=.4. The actual success rule ALSO requires estimated d≥.4. Under a near-normal unbiased estimator with true d=.4, about half the estimates reach .4; the joint rule therefore has near 50%, not 80%, probability of success. This is a different defect from merely dating the plan.
- **Proposed fix:** Align power calculation with the prespecified decision. If success means detecting a nonzero difference, use the stated t-test power; if it requires a practical threshold, simulate or calculate the probability of that combined event, or define a meaningful-effect confidence bound and choose an alternative larger than the boundary. Report the threshold’s units consistently.

### DSP511-R2-032 — 10.4, pp. 433–434, stopping rule and missing outcomes

- **Category:** 1,4
- **Severity:** high
- **Description:** The model says no analysis until all 200 learners have completed the quiz while simultaneously allowing withdrawal, switches and missing quizzes. Waiting for every learner can prevent analysis indefinitely; counting missing outcomes does not implement an intention-to-treat analysis.
- **Proposed fix:** Use a fixed follow-up window after allocation and a data-freeze date independent of completion. Specify treatment-policy estimand, missingness assumptions, handling of missing outcomes and sensitivity analyses. Keep it a hypothetical plan only, without adding a programme gate.

### DSP511-R2-033 — 11.1, pp. 442–443, plausible values

- **Category:** 1,4
- **Severity:** medium
- **Description:** “Each set of draws is an unbiased picture of the distribution” is too unconditional: proper imputation and a correctly specified conditioning/measurement model matter. A single realised set is noisy and a mean estimate need not be unbiased under a misspecified model.
- **Proposed fix:** Say plausible values support population inference under the sampling and imputation model, combine across the supplied values and use cycle-specific weights/variance methods. Cite OECD PISA technical documentation and preserve the correct warning against individual use: https://www.oecd.org/en/publications/pisa-2025-results-volume-i_73451bc5-en/full-report/technical-notes-on-analyses-in-this-volume_46a7001c.html.

### DSP511-R2-034 — 11.2, p. 452, rank-range interpretation

- **Category:** 1,4
- **Severity:** medium
- **Description:** “Only the bottom two keep their places” converts a middle-95% range of 9–9 and 10–10 into an absolute claim. A 95% simulated range can omit rare reversals; all normal distributions in the simulation have unbounded tails.
- **Proposed fix:** Say the middle 95% of ranks for those two are unchanged, not that they never change. If desired report the fraction of simulated reversals with the seed and code. The 36/45 unadjusted and 27/45 Bonferroni pair counts are correct.

### DSP511-R2-035 — 11.3, p. 463, causal interpretation of activity

- **Category:** 1,4
- **Severity:** medium
- **Description:** “Only a design that changes activity for some students and not others” can separate the explanations. Randomised interventions on a well-defined activity can identify an intervention effect under assumptions; other causal identification designs may also help. Simply changing click counts may be a different intervention from meaningful studying.
- **Proposed fix:** Distinguish manipulation of a meaningful learning activity from manipulating its click proxy. Discuss appropriate assumptions for alternative identification designs rather than claiming one method is logically exclusive.

### DSP511-R2-036 — 11.4, p. 472, constructed disclosure table

- **Category:** 2,4
- **Severity:** medium
- **Description:** The table’s disability-inclusive results (18 groups, eight unique rows, seven disabled learners) are not derivable from the supplied age-by-region counts because the joint disability counts are not given. The program is described as run outside the museum but the inputs/seed are missing in this passage.
- **Proposed fix:** Supply an entirely synthetic 60-row CSV or the 4×3×2 cross-tab and computation of group counts, unique rows and minimum cell size. Do not publish real learner rows. Distinct from R1’s warning that k-anonymity is not sufficient privacy.

### DSP511-R2-037 — 12.1, pp. 483–485, schedule and worked steps 4–5

- **Category:** 1,4
- **Severity:** high
- **Description:** The massed condition finishes on day 1 and the spaced condition on day 10; tests are described as week 1 through week 4 without specifying a common origin. A week-1 test measured from day 1 precedes completion of spacing. Calendar-matched tests also confound spacing with time since last exposure.
- **Proposed fix:** Specify whether the estimand compares schedules at a common endpoint or retention at matched delays from each schedule’s final session. For equal retention intervals, arrange the last massed session on day 10, or schedule separate tests at exact post-study delays and document calendar differences. Allocate matched pairs to delay strata before study.

### DSP511-R2-038 — 12.1, p. 483, matching simulation

- **Category:** 2,4
- **Severity:** medium
- **Description:** Unmatched allocation is described as a separate coin for each word, while the comparison refers to means for two sets intended to contain twelve words each. Independent coins do not enforce 12:12 allocation and can produce empty groups; different allocation mechanisms have different imbalance distributions.
- **Proposed fix:** Specify complete random allocation of exactly 12 of 24 words (or independent Bernoulli allocation with a declared handling rule); supply the familiarity ratings and seed. Report whether .46 is mean absolute difference, not signed mean. Do not assert reproducibility without inputs.

### DSP511-R2-039 — 12.1, p. 483, alternation explanation

- **Category:** 1,4
- **Severity:** medium
- **Description:** The claim that random alternating order shares a trend equally is too strong: random allocation balances in expectation, and simple alternation can still confound a linear trend with odd/even days. The reported residual −1.9 may include time imbalance, not only random measurement noise.
- **Proposed fix:** Distinguish expected balance from realised balance. Provide actual condition-by-day schedule, trend and errors; use balanced blocks/counterbalancing and calculate condition-specific mean day. Treat simulated difference as descriptive.

### DSP511-R2-040 — 12.2, p. 494, rival-explanation table

- **Category:** 4
- **Severity:** medium
- **Description:** The table proposes marking by someone else if a record is shared. This is not required by the research explanation, and is inconsistent with the fixed autonomous study model if taken as practical advice.
- **Proposed fix:** Use prewritten answer keys, conceal condition labels during solo scoring, randomise record order, and report residual inability to blind oneself. Keep all records private unless voluntary safe publication is appropriate.

### DSP511-R2-041 — 12.3, pp. 505–507, outcome-level score inference; 12.4 pre1

- **Category:** 1,4
- **Severity:** high
- **Description:** The Spearman–Brown length-halving result .52 is used as the reliability of a specific five-item outcome subscore. The formula predicts a parallel shorter measure, not a content-specific subscore with potentially different covariance structure; the ten-item table is a comparable test and supplies no outcome-to-item mapping. A score profile cannot establish which lesson outcome needs rewriting rather than which outcome the learner should review.
- **Proposed fix:** Label .68×.5/(1−.5×.68)=.51515 as a hypothetical parallel-length prediction only. Supply outcome-coded simulated responses and estimate each subscore’s precision, or report item-level evidence without a subscore inference. Distinguish learner revision from designer diagnosis of instructional quality. Update 12.4 pre1.

### DSP511-R2-042 — 12.3, p. 507, worked step 7

- **Category:** 1,4
- **Severity:** medium
- **Description:** Adjacent rubric disagreements are used to conclude that wording should be sharpened “and not to retrain the raters.” Adjacent disagreement could arise from severity, drift, inconsistent exemplars or item ambiguity, so the table does not select one remedy uniquely.
- **Proposed fix:** Inspect supplied discrepant scripts and fictional rater rationales; compare marginal distributions and patterns. Present sharpening descriptors as a hypothesis to test against another synthetic set, not a conclusion excluding calibration.

### DSP511-R2-043 — 12.4, pp. 515–516, cumulative research summary

- **Category:** 1,4
- **Severity:** medium
- **Description:** The heading “what the research shows” generalises that later and larger studies usually yield smaller effects. The selected examples do not establish a universal chronological tendency across the research literature; selection, intervention definitions and outcome measures can also change.
- **Proposed fix:** Scope the statement to the named examples, say that publication selection can inflate early reported estimates, and note that later estimates may also be larger. Teach comparing compatible estimands rather than treating chronology as a quality criterion.

## Appendix — independently recalculated checks in this pass

Correct values are included to distinguish verified arithmetic from methodological defects. Values are conditional on the stated models; this is not a full numerical audit.

| Location | Recalculation |
|---|---|
| 3.3 p. 126, six Pearson correlations | From the ten printed rows, in printed order: .986282, .485643, .903414, .778114, .000000, .327687. All round correctly. |
| 4.2 p. 162, ladder | Item variances .25, .333333, .25; total variance 1.666667; alpha .75. Pairwise correlations .577350, .333333, .577350. |
| 4.3 p. 167, future parallel-score band | Under independent normal errors: 2Φ(1/√2)−1=.520500; 2Φ(1.96/√2)−1=.834232. |
| 5.2 p. 203, marks blueprint | .16×25=4; .28×25=7; .36×25=9; .20×25=5. |
| 6.2 pp. 245–249, C/D kappa | C: n=40, po=.675, pe=.3175, κ=.5238095; D: n=40, po=.875, pe=.32, κ=.8161765. Full multinomial delta SE .110847/.077151. C and D paired difference interval not identifiable from two marginal cross-tabs alone. |
| 8.2 p. 332, five effects | Mean .37, sample SD .370135, range −.05 to .80; correct. |
| 8.3 pp. 340–341, normal illustration | Φ(−.41/s) for s=.30,.60,.95,1.20 gives .0859,.2472,.3330,.3663 (rounded). |
| 9.4 p. 391, repeat-pass table | With exactly SEM=1.18 and T=10, p=.04504575, cumulative p at 1,2,3,5,10 attempts .045,.088,.129,.206,.369. Printed figures are close and reflect using the unrounded SEM 2√.35≈1.183216. Keep intermediate precision in code. |
| 10.3 p. 422, noncentral t | For d=.2,.3,.4,.5,.8, per-group n for 80% power =394,176,100,64,26; for 90%=527,235,133,86,34. Correct for two-sided independent equal-sized groups and alpha=.05. |
| 11.2 pp. 450–452, country table | 45 pairs; 36 exceed 1.96; 27 exceed Bonferroni critical z=3.260767; both reported counts correct. |
| 12.2 pp. 491–493, block hypergeometric test | Recomputed the exact convolution over weekly totals 12,9,8,6, six assigned to each arm: two-sided p=.1668276627. Correct conditional on the block-exchangeable assignment model; see Round 1 DSP511-078 for its limitations. |
| 12.3 p. 506, Fisher exact power | Enumerating independent Binomial(n,p) counts and two-sided Fisher p<.05: n=12, (.8,.3): .609780; (.7,.4): .210635; (.8,.5): .210196; n=24, (.7,.4): .470762. Printed approximations correct under independent-binomial model; assignment validity remains a separate issue (DSP511-081). |
| 12.3 p. 506, length-halving | Using rounded r=.68, predicted parallel half-length reliability=.5151515; arithmetic correct, not a demonstrated reliability of a specific outcome subscore. |

### External checks used selectively

- Fleiss, Cohen and Everitt (1969), “Large Sample Standard Errors of Kappa and Weighted Kappa,” *Psychological Bulletin* 72, 323–327. https://www.ime.usp.br/~abe/lista/pdf5BEy4kEmzd.pdf — corrected variance formulas; used for the new kappa uncertainty finding.
- Bloom (1984), “The 2 Sigma Problem,” *Educational Researcher* 13(6), 4–16. https://doi.org/10.3102/0013189X013006004 ; accessible text https://web.mit.edu/5.95/readings/bloom-two-sigma.pdf — comparison conditions and researchers. 
- OECD, technical notes to PISA results: https://www.oecd.org/en/publications/pisa-2025-results-volume-i_73451bc5-en/full-report/technical-notes-on-analyses-in-this-volume_46a7001c.html — cycle-specific methods; not a claim to have rerun the international assessment.

**Remaining work not completed:** full continuous reading of all 38 lessons, every source-to-claim verification, every generated table or simulation with reproducibility checks, every exercise/card/key and a complete visual boundary audit. No unflagged content should be treated as approved or verified merely because it is absent from these findings.

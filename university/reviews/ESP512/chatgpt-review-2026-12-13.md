# ESP512 — Course review findings (Round 1)

**Course:** Contemporary social research: ethics, evidence and the case study  
**Source:** `ESP512-review.pdf`, export dated 2026-12-13, 509 PDF pages, course specification and 48 lessons.  
**Review date:** 2026-12-13  
**Findings:** 81 (20 high, 3 low, 58 medium).

## Coverage and verification limits

The entire PDF was accessible and its text was extracted. I inspected the specification and all 12 modules, with the most detailed reading of lessons 1.1–3.2 (PDF pp. 21–117), including teaching text, exercises, model answers and review cards. Lessons 3.3–12.4 were reviewed selectively: source lists, selected teaching sections, worked examples and answer keys, project materials and cross-course consistency; they were **not** all read line by line. Consequently this is not an exhaustive audit of every issue or an independent verification of every reference, statistic or simulated calculation. I have not checked the live course, source YAML, cited companion courses, publisher-only books, or each museum passage. I used targeted external checks for selected official codes, citations and hadith references; other findings are text-based inconsistencies, methodological corrections, or explicit verification requests, not assertions that a citation is fabricated. PDF page numbers are physical page numbers. Severity refers to the effect on course accuracy or learning, not a publication-approval decision.

## Main findings

The course maintains a clear no-participant/no-personal-data design in its stated scope, and most exercises explicitly identify fictional data. The principal corrections concern universal claims about ethics approval, the difference between aggregate and respondent-level data, verse paraphrases and under-specified Sunni source attributions, limitations of survey intervals and causal inference, PRISMA reporting distinctions, and the final project's non-response scenarios, which are incorrectly described as bounds. The latter can materially change the substantive interpretation. No accreditation, instructor grading, interviews, or other changes to the programme model are proposed.

## Findings register

### ESP512-001

- **Location:** Spec; 11.1–12.4
- **Severity:** high
- **Category:** Project / pedagogy
- **Description:** The authentic task requires at least eight studies, data analysis, 3,000–4,000 words and a reproducibility appendix in 600 minutes. The design stage also requires a protocol and ethics assessment. A genuine search and full-text appraisal alone can consume much of that time, particularly for an independent learner.
- **Proposed fix:** Provide an open, preselected public aggregate dataset and an openly accessible practice corpus; keep the authentic task but describe the 600 minutes as indicative, allow staged completion and offer an alternative smaller scope when fewer eligible studies exist.

### ESP512-002

- **Location:** Spec, r4 and 4.1–4.4; 9.4
- **Severity:** high
- **Category:** Boundary / feasibility
- **Description:** The reading list describes public survey data and registration; the primary-source task asks learners to recompute two reported estimates using weights. Public-use survey microdata are respondent-level records, whereas 9.4 restricts this course to published aggregates. Published percentages and a general weight description often do not suffice to reproduce weighted estimates or design-based standard errors.
- **Proposed fix:** Specify aggregate tables with numerator/denominator, weighted totals and published SE/CI or replicate-ready aggregate information. Explicitly exclude unit records even when downloadable, and supply a synthetic practice table for computations that require microdata.

### ESP512-003

- **Location:** Spec, authentic rubric; 11.1; 12.1
- **Severity:** medium
- **Category:** Pedagogy
- **Description:** The rubric requires margins of error for estimates, yet 12.1 correctly says a full census count has no sampling margin. This drives the model to add a regional survey that does not answer the city question.
- **Proposed fix:** Require uncertainty appropriate to the source, including published sampling uncertainty, rounding, disclosure perturbation, coverage or missing-data sensitivity. Do not require an unrelated survey solely to satisfy the rubric.

### ESP512-004

- **Location:** Spec, terms; 4.2
- **Severity:** medium
- **Category:** Accuracy
- **Description:** Margin of error is defined as a range around an estimate; technically it is the half-width of a symmetric interval, not the interval itself.
- **Proposed fix:** Define margin as the half-width (e.g. 3 percentage points), confidence interval as the range. State conditions for the interval construction.

### ESP512-005

- **Location:** 1.1, p22–25, four kinds and worked example
- **Severity:** medium
- **Category:** Methods
- **Description:** The hierarchy of difficulty (description easier than comparison easier than explanation) and the claim that differently suggests a problem are overly categorical. An unbiased question asking whether groups differ need not presuppose a difference. Descriptions may be extremely difficult.
- **Proposed fix:** Present the difficulty hierarchy as a tendency for particular inferential tasks; differentiate neutral 'does X differ?' from 'why does X fail?'. Allow descriptive and interpretive questions without compulsory comparators.

### ESP512-006

- **Location:** 1.1, p21–29, q6, summary and cards; 11.2
- **Severity:** medium
- **Category:** Methods
- **Description:** The repeated assertion that a study unable to be wrong cannot teach and all research should specify what counts against an expectation imposes confirmatory falsification on exploratory and descriptive work.
- **Proposed fix:** Distinguish confirmatory predictions from exploratory and interpretive questions; predefine scope and analytic process rather than a forced hypothesis for the latter.

### ESP512-007

- **Location:** 1.2, pp31–38, experimental design, c2 and cards
- **Severity:** high
- **Category:** Methods
- **Description:** Random assignment balances covariates in expectation, not necessarily in the actual groups; the text alternates 'on average' with 'groups made equal by chance'. Attrition, noncompliance, interference and chance can still affect an estimate.
- **Proposed fix:** Describe randomized assignment as supporting causal inference under stated assumptions, not a guarantee. Correct c2 and cards; distinguish randomized from other experimental designs.

### ESP512-008

- **Location:** 1.2, p33, three more designs
- **Severity:** medium
- **Category:** Accuracy
- **Description:** The sentence that the first two designs involve contact with people contradicts the documentary-study row, which can use public records without contact.
- **Proposed fix:** Say ethnography normally involves interaction/observation, but documentary research can be desk-based; explicitly permit safe public institutional documents within the stated aggregate-only boundary.

### ESP512-009

- **Location:** 1.3, pp41–49, Yin definition, q1, q7 and review cards
- **Severity:** medium
- **Category:** Attribution
- **Description:** Yin's propositions are presented as invariably required and fixed before reading. His design components qualify propositions where applicable; exploratory case studies may lack propositions. Citation also blends multiple editions without pinning which.
- **Proposed fix:** Use an identified edition and exact definition/section; distinguish propositions when appropriate from exploratory purpose and guiding questions.

### ESP512-010

- **Location:** 1.3, p45–46 worked example and q2
- **Severity:** high
- **Category:** Logic / answer key
- **Description:** The claim 'a training scheme fails when resources are scarce' is not directly tested by failure at the best-resourced centre. Likewise the claim about unevenness where staff are few cannot be established by unevenness in a well-resourced town without monotonicity and comparable conditions.
- **Proposed fix:** Change the critical-case hypothesis to 'adequate resources are sufficient for success', or explicitly justify a monotonic most/least-likely test. Revise worked example and q2 rationale.

### ESP512-011

- **Location:** 1.4, p53, statistical generalisation, q6 model
- **Severity:** medium
- **Category:** Statistics
- **Description:** The worked calculation specifies n=1,000, but q6 model omits sample size while asserting a three-point margin; it states the population share is within that range as a certainty.
- **Proposed fix:** Specify a simple random sample of 1,000 and approximate 95% interval, assuming appropriate design and response; avoid guaranteed coverage language.

### ESP512-012

- **Location:** 1.4, p54–58 case cards
- **Severity:** high
- **Category:** Methods
- **Description:** Model cards propose evaluating whether employment or ownership rises with length of settlement using a two-census aggregate or one census ownership table; neither model lists a measure of length of settlement or cohort composition.
- **Proposed fix:** Either include a published cross-tab by duration of residence (with compatible definitions) or revise the proposition to a pattern in the observed census periods; avoid using elapsed time as individual settlement duration.

### ESP512-013

- **Location:** 2.1, p63, Declaration of Helsinki, source list; specification r2
- **Severity:** medium
- **Category:** Citation / date
- **Description:** Helsinki is cited as 1964 with later revisions; the lesson correctly says version matters but does not identify the operative revision or updated title.
- **Proposed fix:** Identify 1964 as historical and October 2024 as current WMA version, Medical Research Involving Human Participants; link both where needed. WMA: https://www.wma.net/what-we-do/medical-ethics/declaration-of-helsinki/ .

### ESP512-014

- **Location:** 2.1, pp62,65, Nuremberg points 9–10
- **Severity:** medium
- **Category:** Code attribution
- **Description:** The paraphrase of point 9 omits its stated physical/mental condition for ending the experiment and the commentary attributes a duty to stop to both participant and scientist. Point 9 is a liberty, point 10 the investigator's duty.
- **Proposed fix:** Render point 9 historically with its condition; distinguish the participant's liberty from the scientist's obligation. Separately describe later unconditional withdrawal protections rather than retrojecting them.

### ESP512-015

- **Location:** 2.1, pp64,68, Milgram and Stanford narratives
- **Severity:** medium
- **Category:** Citation
- **Description:** Gina Perry (2012), Milgram's response to Baumrind, and Zimbardo's response to Le Texier are mentioned but not separately cited. The source list provides the original reports and criticisms, not the replies.
- **Proposed fix:** Add Perry's identified edition of Behind the Shock Machine, Milgram's 1964 Issues in the Study of Obedience: A Reply to Baumrind, and the precise Zimbardo response or remove its unsupported specificity. Name Christina Maslach in the Stanford account with a source.

### ESP512-016

- **Location:** 2.1, p66, worked example
- **Severity:** medium
- **Category:** Code attribution
- **Description:** The youth-club observation is said to fail Nuremberg Code consent directly, although the lesson itself recognises the Code concerns experiments and does not address ordinary interviews or observation.
- **Proposed fix:** Explicitly apply the historical Code by analogy, not as directly governing the hypothetical social observation; distinguish later social-research policies.

### ESP512-017

- **Location:** 2.2, pp71–77, practice versus research, q7 model
- **Severity:** high
- **Category:** Ethics / answer key
- **Description:** The model says a school counsellor's intention to publish makes the whole activity research. Dissemination alone does not establish the regulatory research purpose. A routine evaluation may be published; research may never be published.
- **Proposed fix:** Use the design and purpose of generating generalisable knowledge, not publication intent as a sufficient criterion; distinguish applicable regulatory definitions from Belmont's discussion.

### ESP512-018

- **Location:** 2.2, p74, reading critics
- **Severity:** medium
- **Category:** Attribution
- **Description:** Beauchamp and Childress are characterised as separating Belmont beneficence into two principles, which implies a straightforward derivation. Their four-principle biomedical framework is distinct, and respect for autonomy is not identical to Belmont respect for persons.
- **Proposed fix:** Name autonomy, nonmaleficence, beneficence and justice, describe the relationship as overlapping frameworks rather than a simple split, cite the relevant edition and chapter.

### ESP512-019

- **Location:** 2.2, pp73–78, principle/application table and worked example
- **Severity:** medium
- **Category:** Ethics
- **Description:** The lesson says 'three lists are one list' and treats a concern such as a voucher or easy access as sufficient to say the design fails Belmont. The same issue can engage multiple principles, and convenience or payment is not automatically unethical.
- **Proposed fix:** Teach the pairings as Belmont's organisational scheme, not mutually exclusive classifications. Assess payment and recruitment in context and describe unresolved risks instead of an automatic failure.

### ESP512-020

- **Location:** 2.3, pp79–88; spec and repeated throughout
- **Severity:** high
- **Category:** Legal accuracy / boundary
- **Description:** The statement that every human-participant project everywhere requires committee approval and trained supervision is false as a universal legal assertion; exemptions, limited review, non-research determinations and jurisdictional differences exist. This does not change the programme's prohibition.
- **Proposed fix:** State the ban as an unconditional course rule; describe formal review and supervision as dependent on applicable law and institutional policy outside this course. 45 CFR 46.104: https://www.govinfo.gov/content/pkg/CFR-2025-title45-vol1/xhtml/CFR-2025-title45-vol1-sec46-104.html .

### ESP512-021

- **Location:** 2.3, p80 and p87–88 cards
- **Severity:** medium
- **Category:** Code citation
- **Description:** The text calls all of Title 45 Part 46 the Common Rule; the Common Rule is Subpart A (other subparts address additional protections and IRB registration). Its own source list identifies Subpart A correctly.
- **Proposed fix:** Correct the prose and cards to 45 CFR Part 46, Subpart A; retain the 2018 requirements/general compliance date of January 21, 2019.

### ESP512-022

- **Location:** 2.3, pp80–81, what a committee reviews
- **Severity:** medium
- **Category:** Accuracy
- **Description:** A committee 'does not ask whether the science is clever' is useful rhetoric but risks implying scientific adequacy is irrelevant. 46.111(a)(1) links risk minimisation to sound research design; monitoring data for safety where appropriate is not explicit in the ten headings.
- **Proposed fix:** State that ethical review considers scientific soundness where it affects risk and value; distinguish the course's example checklist from the actual statutory criteria.

### ESP512-023

- **Location:** 2.3, pp81–84, consent checklist and model; q7
- **Severity:** medium
- **Category:** Code / pedagogy
- **Description:** The model says 'no expected risks' while acknowledging difficult questions; the outline omits some applicable 46.116 basic elements such as alternatives when appropriate, injury information for more-than-minimal-risk research and future use of identifiable information. It is not a complete Common Rule model.
- **Proposed fix:** Label as a simplified fictional illustration, explicitly name foreseeable distress, clarify data-access and withdrawal limits, and reference 46.116(b)–(c) for the actual conditional elements: https://www.law.cornell.edu/cfr/text/45/46.116 .

### ESP512-024

- **Location:** 2.3, p85, q1
- **Severity:** medium
- **Category:** Answer key
- **Description:** Conditional approval is treated as operative once the researcher makes changes. Depending on the board's decision the amendments may need confirmation before work may start.
- **Proposed fix:** Say required modifications must be accepted/confirmed under the applicable board process and effective approval issued before covered work. Keep exercise hypothetical.

### ESP512-025

- **Location:** 2.4, pp90–91, Amana and Tathabbut; p91–92 Sitr/Tajassus
- **Severity:** high
- **Category:** Qur'an boundary
- **Description:** The English prose gives clause-by-clause renderings of Qur'an 4:58, 49:6 and 49:12 despite the stated verses-by-reference-only constraint. They are introduced as 'in substance', but approach a translation rather than a short thematic label.
- **Proposed fix:** Retain verse numbers and use named tafsir commentary to discuss the topic (trust, verification, privacy) without rendering the verse in English or Arabic. Check all summaries and cards for the same distinction.

### ESP512-026

- **Location:** 2.4, p90, Amana
- **Severity:** high
- **Category:** Hadith / attribution
- **Description:** The claim that Abu Dawud and al-Tirmidhi report that what is said in a gathering is a trust conflates reports: Abu Dawud 4868 (Jabir) concerns a speaker who turns away; Abu Dawud 4869 is the meetings-in-confidence report with exceptions. The lesson cites no precise number or source entry for either.
- **Proposed fix:** Identify the intended narration precisely, preserve its qualifications, and attribute the relevant grading to a named scholar rather than the course. Abu Dawud 4868: https://sunnah.com/abudawud/43/96 ; adjacent 4869: https://sunnah.com/abudawud/43 . Verify the Tirmidhi counterpart and its edition before retaining.

### ESP512-027

- **Location:** 2.4, pp90–92, Amana, Tathabbut and Sitr; spec r6
- **Severity:** high
- **Category:** Sunni scholarship / citation
- **Description:** Unnamed 'writers on conduct', 'commentators', 'some scholars of hadith', and 'Ibn al-Salah and others' are not reproducible references. The lesson does not give precise Nawawi chapters, commentary sections or the introduction to Sahih Muslim entry despite using them to ground important distinctions.
- **Proposed fix:** Cite identified Sunni sources with chapter/entry and edition, e.g. al-Nawawi's Sharh Sahih Muslim on 2563/2590 and the chapter on permitted backbiting in Riyad al-Salihin; distinguish named commentary from the course's modern analogy. Supply exact locator after verification.

### ESP512-028

- **Location:** 2.4, p92, Darar; review cards
- **Severity:** medium
- **Category:** Hadith / attribution
- **Description:** The Forty no. 32 is described with its routes, but al-Nawawi's own classification and strengthening through multiple routes are omitted while the lesson cautions that grading must be attributed. This is an opportunity to ground the source rather than leave its status implicit.
- **Proposed fix:** Report al-Nawawi's description of the hadith as hasan and his discussion of routes, expressly attributed to him, not a fresh grade; identify the source edition and the two legal-maxim chapters.

### ESP512-029

- **Location:** 2.4, pp92–96, comparison table, c2 and worked example
- **Severity:** high
- **Category:** Sunni framing / misattribution
- **Description:** Statements that the tradition has no committee, that only it asks whether a claim has been checked, and that only Belmont asks about fair selection are categorical comparisons of a modern report with an entire tradition. The text also attributes a competing Islamic bioethics view to unnamed 'other scholars' through Sachedina.
- **Proposed fix:** Limit the comparison to the named texts; identify particular Sunni authorities for justice, evidence, and protection from harm; cite a specific named author for the alternative to Sachedina. Keep Sachedina's labelled Twelver background and separate his argument from the Sunni sources.

### ESP512-030

- **Location:** 2.4, pp93–96, scenario and q7
- **Severity:** medium
- **Category:** Boundary / ethics
- **Description:** The exercise asks whether a living individual could be asked and offers naming the lapse as a live option; the final model implies a historian decides whether to name the person. The hypothetical discussion is legitimate but can blur the course's absolute no-contact and no-collection boundaries.
- **Proposed fix:** Mark questions about contact as counterfactual only; state the actual learner project must not contact, compile personal histories or reproduce identifiable sensitive details. Keep the comparison of principles descriptive, not an Islamic ruling.

### ESP512-031

- **Location:** 3.1, p100, Havasupai example
- **Severity:** high
- **Category:** Accuracy / citation
- **Description:** The Havasupai dispute is said to illustrate research that treated each donor correctly on paper, despite the central dispute being the consent and scope of secondary use. No case-specific source is listed.
- **Proposed fix:** Remove that assertion; say individual consent scope and collective harm were both at issue. Cite the settlement and a named historical account, e.g. the 2010 Havasupai case literature, distinguishing allegations from findings.

### ESP512-032

- **Location:** 3.1, pp102–103, Prevent and securitisation
- **Severity:** high
- **Category:** Citation / chronology
- **Description:** The 2015 duty and 2023 Shawcross review have no primary citations; Kundnani's listed works predate the statutory duty and cannot support claims specifically about its subsequent operation. Supporters' positions are anonymous.
- **Proposed fix:** Cite section 26 and Schedule 6 of the Counter-Terrorism and Security Act 2015, the 2023 Independent Review of Prevent and government response; add specific dated critic/supporter sources, distinguish pre-2015 strategy from statutory duty and limit jurisdiction. https://www.legislation.gov.uk/ukpga/2015/6/section/26 .

### ESP512-033

- **Location:** 3.1, pp102–107, definition of securitisation and cards
- **Severity:** medium
- **Category:** Attribution
- **Description:** The summary drops the audience-acceptance requirement that the teaching text acknowledges; merely presenting an issue as existential threat is a securitising move, not necessarily successful securitisation.
- **Proposed fix:** Retain the audience acceptance distinction in q1, q4, summary and cards; cite the relevant section of Buzan, Waever and de Wilde.

### ESP512-034

- **Location:** 3.1, p106, q7 model
- **Severity:** low
- **Category:** Answer key
- **Description:** The rewrite refers to published surveys but explanation says the group is defined by the census question.
- **Proposed fix:** Change to survey's religion question; also set age band, survey wave and city coverage in the model.

### ESP512-035

- **Location:** 3.2, pp109–117, q7 model
- **Severity:** medium
- **Category:** Answer key
- **Description:** The prompt says invent no facts, but the model adds English ability, reason for choosing the topic and an asserted faith identity from upbringing in a Muslim family.
- **Proposed fix:** Remove invented biographical details; say upbringing rather than current faith, and describe language limits only as given. Keep proposed analytic checks conditional on available published sources.

### ESP512-036

- **Location:** 3.2, p112–114, checks
- **Severity:** medium
- **Category:** Boundary
- **Description:** The instruction to include studies by Muslim authors and by men/women or different traditions risks asking the learner to classify authors' sensitive identities, which conflicts with the non-inference rule and no personal-data collection.
- **Proposed fix:** Use perspectives explicitly stated in publications and source-language or methodological diversity; no identity register, inference or personal-data collection. Allow authors' positions to remain unspecified.

### ESP512-037

- **Location:** 3.3, pp118–123, TCPS and First Nations governance
- **Severity:** medium
- **Category:** Code / citation
- **Description:** TCPS is cited without version or articles. Community engagement is not universally required for publicly available research; TCPS 2 (2022) art 9.21 specifically qualifies the rule. OCAP is introduced without its source.
- **Proposed fix:** Cite TCPS 2 (2022), arts 2.2, 9.1 and 9.21, and First Nations Information Governance Centre's OCAP principles with their First Nations scope. Distinguish community engagement from approval and individual consent. https://ethics.gc.ca/eng/tcps2-eptc2_2022_chapter9-chapitre9.html .

### ESP512-038

- **Location:** 3.3, p118, source [birt]; p121, consultation
- **Severity:** medium
- **Category:** Citation / Sunni frame
- **Description:** Birt is cited as unspecified writings with titles to be found by the learner. Qur'an 42:38 and 3:159 are used to support an institutional consultation analogy without a named Sunni exegete or jurist.
- **Proposed fix:** Identify the precise Birt publication and passage. Cite named tafsir or Sunni scholarship on shura for the historical context; retain verse references only, mark the research-governance analogy as a course comparison, not a ruling.

### ESP512-039

- **Location:** 3.4, pp128–136, media scholarship
- **Severity:** medium
- **Category:** Citation / access
- **Description:** The sources describe studies of media representations only in outline, and the source list explicitly gives no figures from Moore et al. The learner's real evidence-evaluation task cannot audit the claims against a specific passage or dataset.
- **Proposed fix:** Add report page/table identifiers and a stable open link for the Cardiff report; identify Poole's corpus dates and relevant chapter rather than implying generalisability to all reporting. Provide an openly accessible worked real example alongside the fictional headline.

### ESP512-040

- **Location:** 4.1, pp137–146; spec glossary
- **Severity:** medium
- **Category:** Statistics
- **Description:** The probability-sample definition says every unit has a known chance of selection, without specifying nonzero chance in the covered population. A weighting factor is said to make the sample match the population, which overstates what weighting can repair.
- **Proposed fix:** Define known nonzero inclusion probability, distinguish frame from target population, and explain that weighting balances specified auxiliary variables under assumptions, not all features.

### ESP512-041

- **Location:** 4.1–4.2, worked examples and ESS source
- **Severity:** medium
- **Category:** Statistics
- **Description:** Age poststratification and Kish weight-only design effect do not capture all design features or nonresponse bias. Applying the full-sample design effect to an age subgroup (4.2 step 6) is hypothetical, not a valid subgroup variance estimator.
- **Proposed fix:** Label weight-only design effect as an approximation under restrictive assumptions; use survey-published subgroup variance or design-specific estimates; don't apply full-sample DEFF automatically. Retain synthetic computations as exercises.

### ESP512-042

- **Location:** 4.2, pp147–156; 4.3
- **Severity:** medium
- **Category:** Statistics
- **Description:** The normal/Wald approximation is taught as the margin formula; it can fail with sparse counts or p near zero or one and complex survey weights. Reported CI language also risks treating a realised interval as a probability statement.
- **Proposed fix:** State large-sample conditions, including sufficient successes/failures, and give Wilson or appropriate design-based intervals as alternatives; explain repeated-sampling coverage and no guarantee for a realised interval.

### ESP512-043

- **Location:** 4.3, pp157–166, difference formula
- **Severity:** medium
- **Category:** Statistics
- **Description:** The independent-samples calculation is appropriate for the worked example but is not sufficient for overlapping groups, same respondents or shared complex sample designs; examples elsewhere compare a subgroup with all residents.
- **Proposed fix:** Add covariance term Var(A−B)=Var(A)+Var(B)−2Cov(A,B), a clear example of subgroup-vs-total dependence, and instruction to use published design-based intervals for real surveys.

### ESP512-044

- **Location:** 4.4, pp167–177, survey programmes
- **Severity:** high
- **Category:** Dataset attribution
- **Description:** After correctly describing Pew's 2013 survey of Muslims, the text says the question in each survey is for adults of whatever religion and Muslims are a subgroup. That does not describe Pew's targeted Muslim samples. ESS/WVS question and sampling descriptions are not tied to specific rounds/countries.
- **Proposed fix:** Separate targeted Muslim sample from general-population surveys; cite exact survey wave, country, population and questionnaire item for each example. Do not calculate subgroup margin from general national n when the design differs.

### ESP512-045

- **Location:** 5.1, pp178–188, invented census worked example
- **Severity:** medium
- **Category:** Methods
- **Description:** Attributing eight percentage points exclusively to the form and six exclusively to change depends on a strong counterfactual harmonisation assumption. Even after harmonising the form, coverage, nonresponse and population composition may differ.
- **Proposed fix:** Describe the 8/6 decomposition as conditional on invented harmonisation assumptions, not a generally identifiable causal decomposition; distinguish recorded affiliation from underlying belief.

### ESP512-046

- **Location:** 5.2, pp189–198, crude and standardised rates
- **Severity:** medium
- **Category:** Methods
- **Description:** The objective says populations with differing age structures cannot be compared using crude rates. Crude rates are useful for actual overall burden; they do not isolate age-independent differences. Also yes-answer prevalence per thousand is not a person-time incidence rate.
- **Proposed fix:** Differentiate crude burden, age-specific rates and standardised comparison; name the outcome as prevalence or proportion per 1,000 in this example, not an incidence rate.

### ESP512-047

- **Location:** 5.3, pp199–208; 11.4, Robinson source
- **Severity:** medium
- **Category:** Attribution
- **Description:** Robinson's 1950 paper is described in 11.4 as the paper that named the ecological fallacy. It is a classic demonstration of ecological correlations but that is not evidence he coined the label.
- **Proposed fix:** Say foundational demonstration rather than coining the term unless a textual locator establishes that claim; cite Robinson's actual article.

### ESP512-048

- **Location:** 5.4, pp209–219, HDI methodology
- **Severity:** medium
- **Category:** Citation / methods
- **Description:** The HDI goalposts are described as 'recent technical notes' without year, and GNI is in unspecified international dollars. The PPP base year and capping rules matter for reproduction.
- **Proposed fix:** Pin an identified UNDP technical-note edition, its PPP units, goalposts and capping; distinguish the current method from historical 2010 changes. Keep arithmetic examples synthetic.

### ESP512-049

- **Location:** 6.1, pp220–229; 6.2–6.3, Study K
- **Severity:** medium
- **Category:** Pedagogy
- **Description:** The central quantitative paper is invented (Study K), which is transparent but cannot teach independent verification of a real paper's design, tables and limitations without a companion primary example.
- **Proposed fix:** Provide one open real paper with identified methods/results table and a bounded extraction exercise; retain the synthetic example for scaffolded practice.

### ESP512-050

- **Location:** 6.2, pp230–239, regression tables
- **Severity:** medium
- **Category:** Methods
- **Description:** Regression controls and coefficient intervals should not be assumed to resolve all confounding. The six-congregation constructed sample creates a plausible cluster-dependence issue if standard errors assume independent members.
- **Proposed fix:** Explicitly state the model and independence assumptions for the synthetic intervals, note clustered members and small number of clusters; teach why precision for real clustered data must come from appropriate analysis, not the ordinary SE formula.

### ESP512-051

- **Location:** 6.3, pp240–250, causal alternatives
- **Severity:** medium
- **Category:** Methods
- **Description:** A panel with controls or a sequence in time is not itself sufficient for identifying causality; conditioning on a mediator or collider can introduce bias. Earlier 1.2 model implies strong controls are sufficient.
- **Proposed fix:** Make identification assumptions explicit (exchangeability, temporal order, positivity and appropriate adjustment). Add a simple diagram distinguishing confounder, mediator and collider; preserve the descriptive case-study boundary.

### ESP512-052

- **Location:** 6.4, pp251–261, 2015 replication project
- **Severity:** medium
- **Category:** Citation / accuracy
- **Description:** The study is described as 100 psychology studies without specifying the three journals and sampling scope. Gilbert et al.'s 2016 comment and reply are not identified in the source list. 'Most failures reflect chance...' is stronger than demonstrated by the project.
- **Proposed fix:** Identify the three-journal sampling frame, specify 36% significant replications versus 97% original results if using that metric, cite comment and response by title/DOI, and describe possible explanations rather than attributing proportions of failures without evidence.

### ESP512-053

- **Location:** 6.4, q7 model
- **Severity:** medium
- **Category:** Statistics
- **Description:** The 54% chance of one flag in 15 tests is calculated for independent true nulls at alpha=.05; the prompt concerns p=.03 and subgroups may be dependent. The chance of at least one p≤.03 under independent true nulls is 1−.97^15≈36.7%.
- **Proposed fix:** Clearly distinguish the 5% flag example from the observed 0.03; state independence and true-null assumptions, and show the adjusted threshold .05/15≈.00333 as one option.

### ESP512-054

- **Location:** 7.1, pp262–271, qualitative generalisation
- **Severity:** medium
- **Category:** Methods
- **Description:** The blanket statement that qualitative research cannot show how common something is should be limited to population prevalence from purposive/nonrepresentative qualitative samples. Qualitative studies can report counts within their observed corpus and may use systematic sampling.
- **Proposed fix:** Distinguish descriptive counts within the corpus from inference about a population; avoid treating qualitative and quantitative research as mutually exclusive design categories.

### ESP512-055

- **Location:** 7.2, pp272–280, thick description and Ryle reference
- **Severity:** low
- **Category:** Citation
- **Description:** The Ryle source is only 'two lectures on thinking and reflecting' mediated through Geertz. Learners cannot trace the original account from this citation.
- **Proposed fix:** Identify Ryle's The Thinking of Thoughts: What is 'Le Penseur' Doing? and/or Thinking and Reflecting as applicable, with edition/page, explicitly mediated through Geertz if not directly consulted.

### ESP512-056

- **Location:** 7.3, pp281–290, trustworthiness and appraisal
- **Severity:** medium
- **Category:** Methods
- **Description:** Lincoln and Guba's four criteria are a particular naturalistic framework; applying them as a generic mandatory checklist across all qualitative paradigms can misclassify studies, especially if member checking or multiple coders are treated as requirements.
- **Proposed fix:** Label framework as one approach; assess congruence with the study's stated methodology and distinguish reflexive thematic analysis from coding-reliability approaches. Do not require learners to contact participants.

### ESP512-057

- **Location:** 7.4, pp291–300, protection and Study Q
- **Severity:** medium
- **Category:** Boundary / ethics
- **Description:** Anonymity and confidentiality are framed as two promises; anonymity is a property of data and identifiability, not merely a promise. Removing or altering distinctive details can weaken interpretation and is not proof of anonymity.
- **Proposed fix:** Differentiate pseudonymity, confidentiality and anonymous data; for desk learners only analyse published anonymised extracts as supplied and avoid copying identifiable quotations or attempting linkage.

### ESP512-058

- **Location:** 8.1, pp301–310, review types and framework
- **Severity:** medium
- **Category:** Methods
- **Description:** The lesson describes a five-stage scoping framework, but Arksey and O'Malley also discuss consultation as an optional additional stage. In a desk-only course this is excluded, not a feature absent from the source.
- **Proposed fix:** Explicitly identify the optional consultation stage as part of the original framework, not practised here; distinguish scoping review from systematic effect estimation and cite PRISMA-ScR where applicable.

### ESP512-059

- **Location:** 8.2, pp311–320, search and criteria
- **Severity:** medium
- **Category:** Adult learning
- **Description:** The requirement to use a fixed set of eight studies and the open-access constraints can encourage eligibility changes after seeing results. Search terms, platforms and indexing differ, so a generic string cannot be guaranteed reproducible.
- **Proposed fix:** Offer a documented open corpus and database-specific example; log date, exact field syntax, limits, retrieval failures and changes; treat eight as a planning target, not a reason to include ineligible work. Include a language/access bias statement.

### ESP512-060

- **Location:** 8.3, pp321–331, flow diagram and q4/q6
- **Severity:** high
- **Category:** PRISMA / answer key
- **Description:** The diagram calculates studies included directly as reports assessed minus reports excluded, and says the included count must equal that difference. This only holds if one report equals one study, and PRISMA 2020 explicitly distinguishes included studies and reports. The exercise also implies reasons for each title/abstract exclusion are mandatory under PRISMA.
- **Proposed fix:** Label the synthetic one-report-per-study assumption; maintain separate report and study IDs. Give aggregate title/abstract exclusions and full-text exclusion reasons (with citations for apparently eligible studies). See https://pmc.ncbi.nlm.nih.gov/articles/PMC9014944/ .

### ESP512-061

- **Location:** 8.3, two reviewers and kappa
- **Severity:** low
- **Category:** Statistics / scope
- **Description:** Chance agreement in kappa is calculated from marginal proportions under a model of independent ratings, not literally a measured chance-only process. A repeated solo screening is not inter-rater reliability.
- **Proposed fix:** State that expected agreement uses marginal rates; call repeated solo screening an intra-reviewer consistency check and do not claim it substitutes for independent screening.

### ESP512-062

- **Location:** 8.4, pp332–342, pooled estimate
- **Severity:** high
- **Category:** Methods
- **Description:** The inverse-variance worked numbers are arithmetically consistent, but the lesson presents the fixed and random-effects pooling of studies with different designs/adjustments as if they share an estimand, and describes heterogeneity I² as the spread exceeding chance. Differences may reflect different constructs or bias, not exchangeable effects.
- **Proposed fix:** Keep the numerical exercise explicitly conditional on comparable effect definitions and independent estimates; explain I² as estimated proportion of variability attributable to heterogeneity rather than sampling error, and do not choose pooling based solely on Q. Add a no-pooling example; identify DerSimonian–Laird original citation and small-k interval limitations.

### ESP512-063

- **Location:** 9.1, pp343–352, contextual integrity
- **Severity:** medium
- **Category:** Attribution / copyright
- **Description:** Nissenbaum's contextual integrity concerns appropriateness and distribution/information-flow norms, not merely whether a setting was public. If used as a test of permission to reuse, it cannot substitute for licence, data-protection rules or the course restriction.
- **Proposed fix:** Explicitly distinguish sender, recipient, subject, attribute and transmission principle and identify the source for each formulation (2004 article or later book); teach ethics, rights and course admissibility as separate questions.

### ESP512-064

- **Location:** 9.2, pp353–362; spec r3; 9.4; 11.3
- **Severity:** medium
- **Category:** Citation / date
- **Description:** AoIR IRE 3.0 is uniformly cited as 2019. It was approved October 6, 2019, but the document's recommended citation is 2020; distinguish approval from publication.
- **Proposed fix:** Use franzke, Bechmann, Zimmer, Ess and AoIR (2020), Internet Research: Ethical Guidelines 3.0 (approved 2019). Cite the relevant section and link https://aoir.org/reports/ethics3.pdf .

### ESP512-065

- **Location:** 9.3, pp363–373, GDPR Article 9
- **Severity:** high
- **Category:** Legal accuracy
- **Description:** The lesson calls data manifestly made public by the data subject 'one ground for processing'. Article 9(2) provides an exception to its special-category prohibition, not by itself the Article 6 lawful basis. Research requires the relevant legal basis, safeguards and proportionality.
- **Proposed fix:** Explicitly separate Article 6 and Article 9(2), and identify Article 9(2)(e), (j), Article 89(1) and Recital 26. Retain educational, non-advisory framing and prohibition on learner personal data. Regulation: https://eur-lex.europa.eu/eli/reg/2016/679/oj .

### ESP512-066

- **Location:** 9.3, pp363–373, re-identification demonstration
- **Severity:** medium
- **Category:** Methods / boundary
- **Description:** The smallest equivalence class k is presented as a safety check; k alone cannot protect against attribute disclosure when everyone in a cell shares a sensitive trait, nor linkage/composition attacks. The synthetic script is acceptable but should not be reused on actual person-level records here.
- **Proposed fix:** Teach the limitation with a fictional cell in which all records share one attribute, distinguish k-anonymity from a guarantee of anonymity, and forbid individual-level linkage/re-identification using real data in the course.

### ESP512-067

- **Location:** 9.4, pp374–383, permitted data and online quotations
- **Severity:** high
- **Category:** Boundary / feasibility
- **Description:** Public survey programmes may make respondent-level microdata available and published qualitative papers may include searchable quotes. A source being published or de-named is not sufficient to make its underlying personal records admissible.
- **Proposed fix:** Use an explicit three-way decision: permitted published aggregate, published research findings without extracting identifiable details, prohibited person-level data or posts. Offer exact aggregate alternatives rather than simply links to survey repositories.

### ESP512-068

- **Location:** 10.1, pp384–392, reliability
- **Severity:** medium
- **Category:** Methods
- **Description:** A high Cronbach alpha and test-retest correlation cannot establish unidimensionality or agreement; correlation remains high even if every score shifts. Reliability does not prove validity, as the lesson correctly notes.
- **Proposed fix:** Add alpha assumptions and distinguish internal consistency from dimensionality; show a systematic shift yielding r=1 and distinguish correlation from agreement. Attribute validity as evidence for a specific score interpretation/use in the Standards framework.

### ESP512-069

- **Location:** 10.2, pp393–403, religiosity dimensions and four mismatches
- **Severity:** medium
- **Category:** Sunni framing / methods
- **Description:** The text claims ritual prayer can be offered alone versus Friday congregation and explains ibada, salat and du'a without named Sunni sources. It could suggest ordinary congregational prayer has no distinctive role, and survey attendance has different interpretations by sex, exemptions and context.
- **Proposed fix:** Use named Sunni legal or lexical sources for the distinction and present school differences where relevant, not a ruling. Say survey measures capture reported behaviour, not observance standards, and clarify that valid attendance comparisons may depend on context and measurement invariance.

### ESP512-070

- **Location:** 10.3, pp404–414, matched applications
- **Severity:** medium
- **Category:** Attribution / inference
- **Description:** Adida, Laitin and Valfort are described as varying only the religion signalled by a name. The actual experimental signals must be described precisely (matched Senegalese-origin applications and religious signals), and a name can carry multiple perceived traits.
- **Proposed fix:** Quote no new details without checking the paper's method, cite its exact experimental design and signals, and distinguish callback discrimination from actual religious identity or motivation. Maintain the ban on learners sending applications.

### ESP512-071

- **Location:** 10.3, list experiment and randomised response
- **Severity:** medium
- **Category:** Methods
- **Description:** Indirect estimates require no design effects from adding the sensitive item (in the list-experiment sense), truthful counts, random assignment and absence of problematic floor/ceiling effects; randomised response requires compliance and known probabilities. A difference of means does not inherently protect every respondent.
- **Proposed fix:** Teach these as explicit assumptions and limitations in exercises; never infer an individual answer, and retain simulated data only.

### ESP512-072

- **Location:** 10.4, pp415–424, incident counts and victimisation survey
- **Severity:** medium
- **Category:** Methods
- **Description:** Police incidents and survey victim prevalence measure different units and coverage; a flat prevalence does not exclude changes in repeated victimisation or categories outside survey coverage. The model implies the police rise is explained by recording rules, while the evidence supports compatibility, not attribution.
- **Proposed fix:** Use 'may reflect recording/reporting changes; the sources cannot determine how much'; explicitly distinguish incidents, persons, reference periods, offences, population coverage and uncertainty. Identify the bulletin year and recording guidance version for real comparisons.

### ESP512-073

- **Location:** 11.1, pp425–434, answerability checks
- **Severity:** medium
- **Category:** Feasibility
- **Description:** The course proposes verifying feasibility of eight studies and comparable city-level cross-tabs, but source availability is only modelled with invented Marenne. The student could invest weeks before learning the required tables don't exist.
- **Proposed fix:** Supply a real open example with exact table identifiers and accessible source corpus, or clearly allow a bounded change of question and smaller eligible corpus; keep learner activity desk-only.

### ESP512-074

- **Location:** 11.2, pp435–444, protocol and expectation
- **Severity:** medium
- **Category:** Methods
- **Description:** A public-data protocol cannot guarantee that a learner has never seen results; feasibility and pilot checks often require reading published abstracts/tables. The model gives a sharp two-point threshold without a substantive rationale.
- **Proposed fix:** Record prior knowledge and results already seen, separate metadata feasibility from exploratory analysis, justify threshold in context, label any retrospective tests transparently. No new approval gate is required.

### ESP512-075

- **Location:** 11.3, pp445–454, ethics assessment
- **Severity:** medium
- **Category:** Ethics / pedagogy
- **Description:** The risk likelihood in the worked example is lowered because a small unpublished study has few readers, though the course also discusses public dissemination and future reuse. The eventual audience is not fixed.
- **Proposed fix:** Assess private self-study and public release separately, including persistence, onward sharing and group harm; avoid implying a private draft is automatically safe. Keep self-assessment as educational, not formal ethical clearance.

### ESP512-076

- **Location:** 11.4, pp455–464, sensitivity check; 12.1, pp465–475
- **Severity:** high
- **Category:** Statistics
- **Description:** The non-response scenarios assign 20%, 50% or 100% of nonrespondents to the Muslim group and assume the other women's employment rate, then call these bounds and conclude that even the extreme scenario remains above two points. They are scenario estimates, not worst-case bounds; employment among missing cases may differ arbitrarily and allocations may differ across years.
- **Proposed fix:** Relabel as sensitivity scenarios; show actual extreme bounds or explicitly state remaining assumptions. For example, assigning all 2011 missing women as employed to the group and all 2021 missing women as not employed yields 5270/9300=56.7% and 3195/9500=33.6%, reversing the trend. This is an illustrative extreme, not an assertion about anyone's faith. Recompute comparator scenarios consistently and revise conclusion and rubric.

### ESP512-077

- **Location:** 12.1, pp465–475, regional survey table and difference
- **Severity:** medium
- **Category:** Statistics
- **Description:** The combined interval assumes independent estimates across groups and waves and a common design effect of 1.4, although the source is a complex survey. The interval is a valid illustrative calculation only under these assumptions.
- **Proposed fix:** Label assumptions explicitly and use design-published SEs/covariances for real survey estimates; do not claim the regional survey confirms a city-specific pattern just because intervals overlap.

### ESP512-078

- **Location:** 12.1, pp465–475, census definition departure
- **Severity:** high
- **Category:** Methods
- **Description:** The model keeps the planned unharmonised analysis primary after discovering 2021 includes temporarily absent workers and makes the comparable-definition recomputation secondary. Transparency about departures does not justify privileging a known non-comparable measurement.
- **Proposed fix:** Preserve original result in the log but present the harmonised estimate as preferred for the comparative question, state why change was made and report both transparently. Check 12.2 and 12.3 model report and appendices use the revised hierarchy.

### ESP512-079

- **Location:** 12.2, pp476–487, reporting and rival explanations
- **Severity:** medium
- **Category:** Methods
- **Description:** The model report uses the phrase 'age mix accounts for 0.7' and draws support from the difference across a fixed age mix. This is a descriptive standardisation decomposition, not evidence of an age-composition causal effect. Different group-specific standards do not create one common cross-group standard.
- **Proposed fix:** Say changing from crude to the specified standard changed the estimate by 0.7 points; give the chosen standards and explain limitations. If comparing groups on the same age distribution, calculate an explicitly common standard as a sensitivity analysis.

### ESP512-080

- **Location:** 12.3, pp488–498, reproducibility and FAIR
- **Severity:** medium
- **Category:** Pedagogy / rights
- **Description:** Reproducibility from a method appendix is described strongly; exact reproduction may fail if databases update, tables are revised, or licensing restricts redistribution. FAIR does not require everything to be open.
- **Proposed fix:** Require stable version, table ID, retrieval date, archived permitted aggregate snapshot or checksum, exact formulas and search details. Explain access conditions and avoid redistributing protected content or personal data. Distinguish auditable/recomputable from guaranteed reproducible.

### ESP512-081

- **Location:** 12.4, pp499–509, capstone note and cross-course records
- **Severity:** medium
- **Category:** Boundary / citation
- **Description:** The capstone note and claims about CAP501/CAP502/RES501 requirements rely on course records not included in this PDF, and the phrase no ethics approval for published sources is broader than the restricted course context.
- **Proposed fix:** Check exact course versions, lesson references and rubric against their actual records; label as programme-specific scope rather than legal exemption. Keep the capstone outside the scope of this review, and preserve no participant contact or personal-data collection in ESP512.

## Boundary check summary

- **No interviews, surveys, observation, or personal data:** repeatedly stated; important ambiguities around public-use microdata, published identifiable material and research ethics scenarios are identified above. Simulated examples are not real human-participant research.
- **No rulings or fatwas / new authoritative interpretation:** no explicit fatwa found in the reviewed passages; some generalisations about Islamic duties need named source attribution and clear separation from the course's modern research-ethics analogy.
- **Sunni main frame / other views labelled:** lesson 2.4 draws on al-Nawawi, al-Suyuti and Ibn Nujaym, and explicitly labels Sachedina's Twelver background; citation precision and named Sunni commentary need strengthening. Deeb's Shi'i Lebanon subject is labelled in 7.1. Not every later reference was independently verified.
- **No own hadith gradings:** no original grading identified in the inspected passages; lesson 2.4 should give exact narrations and explicitly attributed scholarly gradings where used.
- **Qur'an by reference only:** thematic references are permitted; close English paraphrases of the cited verses in 2.4 are flagged under the stricter reference-only policy. No full Arabic verse transcription identified in inspected passages. This is not a complete automated/visual audit of every page.
- **No professional/clinical advice or credential:** disclaimers are repeated; distinguish describing law or ethical-review practice from offering legal determinations. No clinical advice or credential identified in inspected passages.
- **Non-accredited open self-paced study:** retain the programme's educational structure. Suggested changes are text-based, synthetic or public-aggregate exercises, documentation and self-assessment only.

## Coverage by module

| Module | PDF pages | Scope |
|---|---:|---|
| Specification | 3–20 | Detailed |
| 1 | 21–59 | Detailed |
| 2 | 60–98 | Detailed |
| 3 | 99–136 | Detailed 3.1–3.2; selective 3.3–3.4 |
| 4 | 137–177 | Selective |
| 5 | 178–219 | Selective |
| 6 | 220–261 | Selective |
| 7 | 262–300 | Selective |
| 8 | 301–342 | Selective |
| 9 | 343–383 | Selective |
| 10 | 384–424 | Selective |
| 11 | 425–464 | Selective |
| 12 | 465–509 | Selective |

A selective review does not imply that unlisted lessons or exercise keys are free of errors. The remaining work for a genuinely exhaustive audit is a line-by-line reading of 3.3–12.4 and direct source-level checks of every externally attributed claim, including all edition-specific details and calculations.

# FIQ201 — strict content review (first pass)

## Summary and severity counts

**Total findings: 64**

| Severity | Count |
|---|---:|
| critical | 0 |
| high | 16 |
| medium | 48 |
| low | 0 |

The comparative four-school framework, fictional cases, distinction between learning and issuing a fatwa, and many numerical examples are useful. The most consequential findings are inaccurate or overgeneralized liability rules, missing school-specific conditions, inconsistent intention and fidya measurements, and later review material that suppresses exceptions. This report describes the law as attributed to its sources; it does not issue personal rulings or change the programme's design.

## Scope and limitations

- Reviewed source: `FIQ201-review.pdf`, build dated 2026-12-10, 460 PDF pages, course specification and 48 lessons. All pages were successfully extracted, and all lesson boundaries were located. Page references are physical PDF page numbers, beginning at 1.
- Detailed reading was concentrated on Modules 1–2 and Lessons 3.1–3.2, with targeted reading of later lesson teaching sections, comparisons, examples and selected keys across Modules 3–12. **This is not a completed line-by-line review of all 48 lessons at equal depth.** Lessons 3.3–12.4 (38 lessons) still need a systematic full-text and answer-key pass. Even for the detailed early lessons, not every external source claim or grading was independently verified.
- Where an external source was directly checked, the entry identifies it. Other findings are internal contradictions, pedagogical defects, or source-dependent corrections requiring precise edition-level collation; these should not be mistaken for verified source quotations. A citation proposed for verification is not represented as one that was fully examined. The live website, Tanzil rendering and exercise engine were not tested.
- Severity: high = material doctrinal, numerical or assessment error affecting outcomes; medium = substantive qualification, attribution, traceability or educational design issue; low = minor local editorial issue; critical = immediately severe systemic failure. No critical finding is asserted in this pass; that is not proof that none exists. Repeated manifestations of one defect are grouped, not counted multiple times.

## Findings

### FIQ201-001

- **Location:** Course specification, readings and primary-source activities (pp. 5–16); Lessons 1.1, 1.4, 3.4, 7.1, 10.2
- **Severity:** medium
- **Description:** The specification promises Arabic with facing translation and the full Jabir report, but the PDF frequently supplies English summaries or truncated museum excerpts. A paraphrase cannot support exercises that ask learners to extract the source wording.
- **Proposed fix:** Provide the actual Arabic and aligned translation or a stable direct link to the exact passage, distinguish quotation, translation and paraphrase, and ensure source-dependent tasks can be completed without buying a book.

### FIQ201-002

- **Location:** Course specification, assessment (pp. 19–20)
- **Severity:** medium
- **Description:** The authentic assessment says to submit corrections and the final assessment promises different cases and figures; the export does not demonstrate a complete worked key for the supplied authentic assessment or the variant generator. These are unverified delivery claims, not demonstrated defects in the live site.
- **Proposed fix:** Include the actual assessment cases, worked keys, self-check rubric with anchors, and sample alternative variants in the reviewable package. Verify that feedback accepts equivalent valid school-specific reasoning.

### FIQ201-003

- **Location:** Course specification, glossary (pp. 17–19)
- **Severity:** medium
- **Description:** Several definitions read as unconditional universal rules: hawl for wealth generally, nisab below which no zakat is owed, and zakat al-fitr for each member of a household. Lessons 4.3, 5.3 and 7.3 qualify these rules.
- **Proposed fix:** Add category and school qualifiers: many holdings require a hawl, crops and finds do not, Abu Hanifa's crop rule lacks the five-wasq threshold, and fitr depends on liability, means and school-specific dependency rules.

### FIQ201-004

- **Location:** Module 1, Lesson 1.1, Why this matters; Kinds of fast (pp. 21–24)
- **Severity:** medium
- **Description:** The claim that fasting is the next act after prayer in the order every primer follows is false: the named primers commonly place zakat before fasting. The explanation that Hanafis reserve fard for Ramadan also oversimplifies the evidence-based distinction between fard and wajib.
- **Proposed fix:** Say that this is the course sequence, not a universal book order. Explain fard/wajib as grades of binding obligation associated with definitive/probabilistic proof; do not imply all other binding fasts necessarily share one technical rank.

### FIQ201-005

- **Location:** Module 1, Lessons 1.1 and 1.4, Read the source, intention table, worked example and keys (pp. 24–27, 43–48)
- **Severity:** high
- **Description:** Hanafi 'before midday' is repeatedly taught as the deadline despite a brief acknowledgement of the legal-day midpoint. Solar noon and the midpoint from true dawn to sunset are not the same. Karim's waking time is unspecified, so the unconditional valid Hanafi outcome is not established. Not eating alone is not proof that no other nullifier occurred.
- **Proposed fix:** Distinguish al-Quduri's wording from the later technical rule (before al-dahwa al-kubra, midpoint of dawn–sunset); require absence of all nullifiers since dawn. Specify times and show a calculation, and update all exercises, summaries and review cards.

### FIQ201-006

- **Location:** Module 1, Lesson 1.2, Conditions of validity; summary and classification (pp. 29–34)
- **Severity:** high
- **Description:** The categorical statement that an Eid fast is invalid conflicts with the Hanafi treatment of prohibited fasting and binding vows explained in 4.1. The two-list classification also treats all schools' obligation/validity categories as the same despite noting the differences.
- **Proposed fix:** Separate prohibited performance from legal validity and resulting liability in the Hanafi analysis. Show school-specific categories (including obligation to perform now), and allow more than one classification where appropriate.

### FIQ201-007

- **Location:** Module 1, Lesson 1.2, worked and model cases (pp. 30–33)
- **Severity:** medium
- **Description:** Nur is explicitly said to be prepubescent, but the q1 nine-year-old and q6 ten-year-old are assumed prepubescent simply from age; the model also infers Islam, discernment and other conditions without stating them.
- **Proposed fix:** Make the relevant conditions explicit in every case. Distinguish puberty from age alone and avoid treating a name as evidence of religion.

### FIQ201-008

- **Location:** Module 1, Lesson 1.3, Modern position and associated exercises (pp. 37–41)
- **Severity:** high
- **Description:** IIFA resolution 18 is misnumbered 18 (3/3). Its official Arabic page gives 18 (3/6), official English 18 (6/3). It contains a second clause requiring sighting and allowing astronomical assistance, omitted from the account. The English rendering limits the first clause to Muslims in that country, whereas the Arabic says Muslims generally; that discrepancy should not be silently resolved.
- **Proposed fix:** Cite the official Arabic and English texts, 11–16 October 1986, journal issue 3 part 2 p.811; report both clauses and the translation discrepancy. Correct q7, cards and source metadata. https://iifa-aifi.org/1669.html and https://iifa-aifi.org/en/1669.html (directly checked).

### FIQ201-009

- **Location:** Module 1, Lesson 1.3, witnesses and worked example (pp. 36–40)
- **Severity:** high
- **Description:** The worked case deliberately specifies a female sole witness, but the Shafi'i and Hanbali answers defer precisely the decisive fact. The usual Shafi'i testimony rule requires a male witness, whereas the Hanbali school accepts an upright woman's report for Ramadan. The generic one-witness table hides this difference.
- **Proposed fix:** Provide the sex/eligibility requirements from the schools' detailed crescent chapters (e.g., al-Nawawi, al-Majmu'; al-Buhuti, Kashshaf al-qina'), with the position explicitly named; give determinate answers under stated assumptions and distinguish testimony from a person's own sighting. Exact source locators still need checking.

### FIQ201-010

- **Location:** Module 1, Lesson 1.3, cloudy night, q2 and summary (pp. 36–41)
- **Severity:** medium
- **Description:** The Hanbali cloudy-night exception contradicts the unqualified claim that all four primers always complete thirty when no crescent is seen. Q2 calls it the cloudy night of the thirtieth, ambiguously implying the night after day thirty.
- **Proposed fix:** Present the two ordinary methods with the 'Umda's cloud exception in the same sentence; say evening following 29 Sha'ban (night preceding the possible thirtieth). Distinguish the primer's narration from other Hanbali views.

### FIQ201-011

- **Location:** Module 1, Lesson 1.4, q6 model answer and comparison table (pp. 43–47)
- **Severity:** medium
- **Description:** The key calls the Shafi'i school the strict model and the Hanbali the most lenient, contrary to the neutral comparison policy and the explicit instruction against such rankings in Lesson 2.2. The Maliki uninterrupted-fast condition disappears in the condensed table.
- **Proposed fix:** Use descriptive language about timings, not school rankings; place the uninterrupted condition in the table and model and include a scenario involving renewal after an interruption.

### FIQ201-012

- **Location:** Module 2, Lesson 2.1, agreed core, c1, summary and cards (pp. 50–59)
- **Severity:** high
- **Description:** The core, c1 and review key say all deliberate vomiting invalidates the fast; later the same lesson correctly notes al-Quduri's mouthful condition. The two statements cannot both be used as unconditional rules.
- **Proposed fix:** Use 'deliberately induced vomiting meeting the school's amount conditions' throughout, and include a Hanafi small-amount example. Cross-check 2.2 pre1 and 4.4 review.

### FIQ201-013

- **Location:** Module 2, Lesson 2.1, jawf definition; q4 (pp. 51–57)
- **Severity:** medium
- **Description:** The definition says a nullifier must reach the jawf, even though cupping, menstruation and ejaculation in the same lesson plainly do not involve ingress. Describing classical cavities as literal anatomy risks misleading readers.
- **Proposed fix:** Limit the jawf framework to ingress-based nullifiers; describe it as a historical legal category, not a modern anatomical claim. Correct the cloze and cards.

### FIQ201-014

- **Location:** Module 2, Lesson 2.1, report of Abu Hurayra on vomiting (p. 50)
- **Severity:** medium
- **Description:** The report is attributed to al-Tirmidhi without an exact identifier or the grading discussion. Al-Tirmidhi 720 records the report and his assessment; the transmission has been disputed by hadith critics.
- **Proposed fix:** Add the collection and number, exact version and qualified grading, with Abu Dawud 2380 as a parallel reference. Distinguish the jurists' acceptance of the rule from agreement on the report's chain.

### FIQ201-015

- **Location:** Module 2, Lessons 2.2–2.4, conditions and excuses for expiation; Module 4, Lesson 4.4 review (pp. 62–79, 81–89, 165–175)
- **Severity:** high
- **Description:** A universal requirement of deliberateness and recollection for kaffara is contradicted by 2.3's own account of the later Hanbali rule for forgetful intercourse. General statements about compulsion similarly need an act-specific limit. In the 'Umda, the non-intercourse nullifier chapter expressly excuses forgetfulness and compulsion; intercourse is discussed separately.
- **Proposed fix:** Separate ordinary nullifiers, the 'Umda's intercourse rule and later Hanbali authoritative positions; state the exception in all comparison tables and keys, distinguish forced ingestion from forced intercourse, and identify each source. The Arabic nullifier text was checked at https://parallelquran.com/fiqh/umdat-al-fiqh/40/; the intercourse section requires separate exact collation.

### FIQ201-016

- **Location:** Module 2, Lesson 2.2, trigger table and worked cases (pp. 62–68)
- **Severity:** high
- **Description:** The comparison omits the important difference in liability of the woman in intercourse: the relied-upon Shafi'i rule normally imposes the Ramadan kaffara on the man, unlike the rules that may impose it on both consenting parties in other schools. The broad statement that whoever has intercourse owes it encourages false generalization.
- **Proposed fix:** Add a separate comparison of consenting parties, coercion and school-specific requirements for a valid Ramadan fast; cite the relevant commentaries, distinguish qada from kaffara, and revise universal wording.

### FIQ201-017

- **Location:** Module 2, Lesson 2.2, delayed make-up; Module 3, Lesson 3.3, tables and keys; Module 4, Lesson 4.4, review (pp. 64, 67–69, 112–120, 165–175)
- **Severity:** high
- **Description:** One mudd per delayed day is assigned to all three schools. The Hanbali measure depends on the food (one mudd wheat or half a sa' of other qualifying food), which 3.2 itself teaches for fidya generally.
- **Proposed fix:** State school-specific measures; if a numerical exercise intends wheat, say so. Correct Hanbali cells and repeated review statements. Corroboration: https://www.islamweb.net/ar/fatwa/150761/ quoting Ibn Qudama and comparing the measures; supply primary locator from al-Mughni as well.

### FIQ201-018

- **Location:** Module 2, Lesson 2.2, introduction and common mistakes (pp. 60, 68)
- **Severity:** medium
- **Description:** Two consecutive lunar months are equated with sixty days, although a consecutive two-month lunar interval can be shorter. The Arabic formulation is two months, not invariably sixty days.
- **Proposed fix:** Retain two consecutive months, explain when a sixty-day count is used in a named school and distinguish the separate sixty recipients.

### FIQ201-019

- **Location:** Module 2, Lesson 2.4, method, facts and cases (pp. 81–86)
- **Severity:** medium
- **Description:** The decision routine leaves out whether a qualifying valid fast had begun, whether illness/travel excuses apply, sex/role in intercourse and whether the circumstances trigger a school-specific exemption. The practice tells learners to discard facts before they know whether they matter.
- **Proposed fix:** Add an explicit eligibility and missing-facts step before the nullifier analysis, and keep all assumptions visible. The simplified seven cases can remain but must not be presented as an exhaustive decision method.

### FIQ201-020

- **Location:** Module 3, Lesson 3.1, travel conditions and examples (pp. 92–99)
- **Severity:** medium
- **Description:** Classical travel distance is treated as journey duration in a modern lorry or train. Forty minutes of driving is assumed to be short without specifying distance; a two-day train trip also lacks the legal distance. Residence rules omit how arrival/departure days and prayer counts are calculated.
- **Proposed fix:** Specify distance independently of modern travel time and give a sourced approximate conversion or say explicitly that the classical distance has been met. Clarify school-specific residence counting, and use hypothetical dates with arrival/departure times.

### FIQ201-021

- **Location:** Module 3, Lesson 3.1, illness and end of excuse (pp. 94–100)
- **Severity:** high
- **Description:** The statement that a sick person who never recovers owes nothing is ambiguous and conflicts with 3.2's mandatory fidya in three schools for permanently incapacitating illness. The text may intend a temporary illness followed by death before opportunity to make up.
- **Proposed fix:** Distinguish (a) temporary illness with death before recovery, (b) chronic inability with fidya where applicable, and (c) recovery followed by unperformed make-up. Repeat the qualification in the summary/cards. Keep the historical physician criteria attributed and distinguish them from modern clinical risk assessment.

### FIQ201-022

- **Location:** Module 3, Lesson 3.2, Fidya table and c1 (pp. 103–104)
- **Severity:** medium
- **Description:** Comparing a Hanafi half-sa' directly to two Shafi'i mudds assumes identical sa' sizes, contradicted by Lesson 4.3's explanation of different measures. The 'twice' claim is not a valid physical-volume comparison across traditions.
- **Proposed fix:** Use 2 Hanafi mudds and 1 majority/Shafi'i mudd as each school's own units; for physical comparison supply one sourced ratl/volume convention and its uncertainty. Keep quantities and grain types explicit.

### FIQ201-023

- **Location:** Module 3, Lesson 3.2, pregnancy/nursing table, worked example and q4 (pp. 104–109)
- **Severity:** medium
- **Description:** The distinction between fear for the child alone and fear for oneself as well is not made explicit in the table; the Maliki wet-nurse condition is noted but not supplied as a fact in Hafsa's scenario or q4. Outcomes are therefore underdetermined.
- **Proposed fix:** Add a third column 'fear for both' (check the relied-upon rules), state when no viable alternative nursing arrangement exists, and make conditional keys when facts are missing. Distinguish fidya in addition to qada from fidya replacing qada in definition and glossary.

### FIQ201-024

- **Location:** Module 3, Lesson 3.3, Fasts owed by a person who has died (pp. 113–120)
- **Severity:** medium
- **Description:** The treatment of fasting for the deceased presents the Shafi'i new position as the primer rule and al-Nawawi's preference for the old position, but does not adequately distinguish a historical opinion from the relied-upon teaching position used for keys. This matters when grading either food or proxy fasting.
- **Proposed fix:** Give the precise wording of Abu Shuja', al-Nawawi's commentary and the status assigned in later Shafi'i manuals; separate Ramadan debts from vowed fasts and ability before death. Mark the answer by named authority rather than simply 'Shafi'i'. Exact later authority needs collation.

### FIQ201-025

- **Location:** Module 3, Lesson 3.4, Ibn Rushd and his book; four positions (pp. 121–130)
- **Severity:** medium
- **Description:** The account says Ibn Rushd does not argue for the Maliki school, a sweeping claim about authorial method, and presents a reconstructed set of positions from a paraphrase rather than the exact passage; the course spec also promises a different Ibn Rushd topic (deliberate eating), while 3.4 studies pregnancy and nursing.
- **Proposed fix:** Describe the comparative method without claiming authorial neutrality everywhere; align specification with the actual reading or supply the promised expiation passage. Give exact chapter/question and Arabic text and distinguish Ibn Rushd's reported positions from additional Hanbali material.

### FIQ201-026

- **Location:** Module 4, Lesson 4.1, recommended fasts and day of doubt (pp. 131–142)
- **Severity:** medium
- **Description:** The teaching relies on broad references to reports for several voluntary fasts and day-of-doubt views, while the cloudy-day rule must be distinguished from the clear-day no-sighting case and from fasting as a habitual voluntary or owed fast.
- **Proposed fix:** Provide exact report locators and grades where outside the Sahihayn (including 'Ammar's report on the day of doubt); state each school's exceptions for habitual, vowed and make-up fasts instead of a simple permitted/disliked label.

### FIQ201-027

- **Location:** Module 4, Lesson 4.2, retreat minimum and mosque requirements (pp. 143–153)
- **Severity:** medium
- **Description:** The minimum-length comparison needs separation of a valid minimum, a recommended duration and the rule of a vow. The Risala prefers ten days but addresses vows of shorter periods, not a universal ten-day validity minimum. A vow of a night has special treatment.
- **Proposed fix:** Give the exact Risala text and distinguish validity from preference and vowed duration; cross-reference Friday mosque and departure conditions. Primary Arabic and English cross-check: https://dhspriory.org/kenny/RISALA.htm chapter 24.

### FIQ201-028

- **Location:** Module 4, Lesson 4.3, definition and liability (pp. 155–164)
- **Severity:** medium
- **Description:** The opening describes wealth zakat as universally dependent on a year, contradicted by the crop and find lessons. Fitr for each household member also hides the distinction between independent wealthy children and dependents, and the scope of maintenance.
- **Proposed fix:** Restrict the hawl statement to applicable holdings; distinguish obligation attaching to a person from who pays out of whose assets, with school-specific ownership assumptions. Add conditional cases of a minor owning wealth, adult dependent and non-Muslim dependent.

### FIQ201-029

- **Location:** Module 4, Lesson 4.3, purpose, Abu Dawud 1609 (p. 155)
- **Severity:** medium
- **Description:** The report is quoted without a grading or a named edition; 'accepted zakat' after/before prayer is used alongside later-school payment windows without sufficiently separating merit, validity, lateness and continuing debt.
- **Proposed fix:** Identify the collection numbering and named grading (Abu Dawud 1609; Ibn Majah 1827 parallel); explain the hadith's wording alongside each school's timing and treatment of delayed payment, without implying every late payment ceases to discharge the liability.

### FIQ201-030

- **Location:** Module 4, Lesson 4.4, comparison table (pp. 165–175)
- **Severity:** medium
- **Description:** The review compresses conditional rules into one-cell answers; notably the midday intention cutoff, delayed fidya measure, Hanafi festival-fast validity and the Maliki intention after interruption require qualifiers. This propagates earlier teaching errors rather than supplying a safe retrieval tool.
- **Proposed fix:** Use linked footnotes or expandable textual notes for each exception, correct the upstream issues first, and update auto-feedback to accept qualified answers; no single universal rule where the schools differ.

### FIQ201-031

- **Location:** Module 5, Lesson 5.1, The report of Mu'adh, source and model answer (pp. 179–182)
- **Severity:** medium
- **Description:** The source is identifiable but broad collection/book references do not distinguish the variants used for the course's paraphrase. The direction of distribution to the poor must not be read as excluding the other seven classes.
- **Proposed fix:** Provide hadith numbers and exact variant (e.g. Bukhari 1395 and Muslim 19 variants), original wording and source for each interpretive inference. Explicitly relate the poor mentioned in the report to the wider 9:60 categories.

### FIQ201-032

- **Location:** Module 5, Lesson 5.2, owner conditions and full ownership (pp. 183–189)
- **Severity:** medium
- **Description:** The common full-ownership rule is a useful starting point but 'at the owner's disposal' is too broad if taken literally: debt receivables and inaccessible holdings can still attract liability in some schools. Hanafi exceptions for minor's wealth require separate treatment of fitr and crop liabilities.
- **Proposed fix:** Teach a matrix distinguishing ownership, possession, collectability and payment time. Specify the type of zakat and distinguish liability on the wealth from a child's personal responsibility.

### FIQ201-033

- **Location:** Module 5, Lesson 5.3, hawl definition, threshold/rate and exercises (pp. 190–196)
- **Severity:** high
- **Description:** The definition implies the threshold must be held continuously for a full year by all schools; 6.3 explains Hanafi start/end and Shafi'i trade valuation rules. The proportional rate statement lacks Abu Hanifa's stepped excess exception (correctly explained in 6.1).
- **Proposed fix:** Teach the baseline and explicit school/asset exceptions immediately, and label any exercise assuming proportional excess as the majority or the two Hanafi disciples' method. Link the review cards to 6.1 and 6.3.

### FIQ201-034

- **Location:** Module 5, Lesson 5.4, debts owed/owing (pp. 197–203)
- **Severity:** medium
- **Description:** The debt table gives broad rules for 'strong' debt but does not give a sufficiently operational classification for the later calculations: recoverable versus disputed, trade versus loan versus other claims, and whether due now or deferred. The Hanbali apparent-wealth disagreement is easily lost.
- **Proposed fix:** Add concrete tests and exact school-text locations for receivable classification and payment timing. Keep accrued obligation separate from currently payable amount and avoid transferring a rule on debts to every zakatable category.

### FIQ201-035

- **Location:** Module 6, Lesson 6.1, Gold/silver thresholds, check c1 (pp. 204–213)
- **Severity:** medium
- **Description:** The first calculation (360 dirhams / 40) happens to agree with Abu Hanifa's bands; the explanation states the rate applies to all wealth without naming method, before teaching the stepped exception. A learner could generalize incorrectly to 239 dirhams.
- **Proposed fix:** Label the exercise proportional or explain why both methods agree here; add 239 dirhams contrasting five with 5.975 dirhams. Al-Quduri's metallic bands and the two disciples' proportional view should remain distinct; do not erase the existing correct explanation of the disagreement.

### FIQ201-036

- **Location:** Module 6, Lesson 6.2, adding gold/silver; comparison calculations (pp. 214–222)
- **Severity:** medium
- **Description:** The Hanbali method of adding the metals is left unresolved despite the course's goal to give all four schools' calculations. For a learner completing later mixed holdings, the chosen combination method and treatment of pure-metal thresholds need a named authority.
- **Proposed fix:** Give separate Hanbali reports and identify the relied-upon method from a specific later manual; include worked calculation for each relevant method and label the policy for modern money distinctly. Verification needed, not a claim that every existing cell is wrong.

### FIQ201-037

- **Location:** Module 6, Lesson 6.3, conditions and valuation (pp. 223–232)
- **Severity:** medium
- **Description:** Trade goods are described as acquired through exchange with intent, but later cases do not consistently specify how assets were acquired or whether the capital/stock remained above the school's threshold. The Maliki turnover/holding distinction is not simply annual versus no annual liability without conditions on sale proceeds and elapsed time.
- **Proposed fix:** Add explicit acquisition and intention, capital history, qualifying holding-trader sale proceeds and valuation assumptions in cases; cite the named school passages instead of a generic '[jaziri]'.

### FIQ201-038

- **Location:** Module 6, Lesson 6.4, shop calculations and model answers (pp. 233–242)
- **Severity:** high
- **Description:** The lab treats a single gold-based currency threshold as the default for multiple schools, while 6.3 says Hanafi and Hanbali trade-stock valuation uses the more beneficial benchmark and 6.1 acknowledges disagreement. A gold-threshold simulation is legitimate, but cannot be presented as an unqualified school outcome. Q6's 7,000 Hanafi net is zero on gold yet 175 on the supplied silver threshold.
- **Proposed fix:** Label each result as a combined classical-school plus independently named modern currency convention. In rows about Hanafi/Hanbali valuation, add the alternative required by the named valuation authority and distinguish the two outputs. Avoid conflating the benchmark for paper money with classical trade valuation.

### FIQ201-039

- **Location:** Module 7, Lesson 7.1, Abu Bakr letter, source and tables (pp. 243–251)
- **Severity:** medium
- **Description:** The source reading is excerpted and paraphrased, with rules on substitution and compensation of camel age grades, collection exclusions and other parts not fully available to the learner despite the specification's primary reading claim.
- **Proposed fix:** Link the complete Anas report (Bukhari 1454) with exact edition and translation; identify which clauses are excerpted, and give or explicitly scope the omitted age-grade replacement rules rather than silently presenting the table as the whole letter.

### FIQ201-040

- **Location:** Module 7, Lesson 7.2, cattle tables and mixed herds (pp. 252–260)
- **Severity:** medium
- **Description:** The two owners with 20 sheep each example says that mixing raises the due, but this holds only for schools that count the joint threshold without each partner already reaching it. The Maliki qualification is stated just above, so the unqualified example invites a wrong Maliki answer. The cattle band between 40 and 60 also omits Abu Hanifa's differing reports.
- **Proposed fix:** Label the 20+20 example Shafi'i/Hanbali, and give the Maliki/Hanafi zero under the assumptions. Clearly mark the cattle table as majority or the named Hanafi opinion and link the alternate rule with exact source before assessing all-school calculations.

### FIQ201-041

- **Location:** Module 7, Lesson 7.3, threshold conversion and crop eligibility (pp. 261–268)
- **Severity:** medium
- **Description:** Five wasqs are a volumetric threshold, whereas 653 kg is used as the teaching threshold; it is a particular estimate, not a uniform mass conversion for all crops. The Hanafi position of Abu Hanifa versus his two disciples also needs to stay visible in every table/key.
- **Proposed fix:** Specify the commodity and measurement state (e.g. clean dry wheat), give a separate conversion if a different crop appears, and retain the classical volume and named disagreement in each calculation. Do not convert olives, grapes and other crops by one wheat mass constant.

### FIQ201-042

- **Location:** Module 7, Lesson 7.4, minerals/rikaz (pp. 269–277)
- **Severity:** medium
- **Description:** The summary and table use the same 'buried treasure' label across schools although the Hanafi meaning of rikaz extends to minerals, and the destination of the fifth differs. Ownership of the land, signs of later Muslim ownership, and mineral type are decisive in actual school doctrine.
- **Proposed fix:** Separate pre-Islamic finds from lost property and mines, specify land status and mineral class in each fictional exercise, and provide recipient rules with school-specific references. Do not treat the fifth automatically as ordinary zakat.

### FIQ201-043

- **Location:** Module 8, Lesson 8.1, poor and needy; other recipients (pp. 278–286)
- **Severity:** medium
- **Description:** The grouping of Hanafi and Maliki poor/needy definitions gives a superficial reversal of the Shafi'i/Hanbali definitions but obscures the Hanafi nisab-based eligibility test and Maliki sufficiency framework. The binary reversal is not an adequate eligibility algorithm.
- **Proposed fix:** Give distinct thresholds/criteria for each school, including means and earning ability, and limit examples to the specific definitions being tested. Cite the exact classical and modern source for fi sabil Allah extensions and mark modern interpretations explicitly.

### FIQ201-044

- **Location:** Module 8, Lesson 8.2, spouses and recipients (pp. 287–295)
- **Severity:** medium
- **Description:** The wife's ability to pay zakat to her husband is left as 'two reports from Ahmad and the Maliki position' without actually stating the Maliki position. This frustrates the four-school comparison objective and creates an incomplete dependency for the household lesson.
- **Proposed fix:** Specify the Maliki rule and its conditions, and the named Hanbali reports from precise school references; distinguish support already owed from a separate debt-based eligibility and update practice keys.

### FIQ201-045

- **Location:** Module 8, Lesson 8.3, advance and transfer (pp. 296–303)
- **Severity:** medium
- **Description:** Advance-payment rules are stated across all zakat without consistently restricting them to holdings for which hawl applies. The distance and need exceptions for transfers need distinguish prohibition/dislike from validity of discharge.
- **Proposed fix:** Separate the prepayment conditions for money from harvest and other non-hawl assets, specify time limits and whether the owner/recipient must retain eligibility, and state the consequence of each school's transfer rule rather than just 'not allowed'.

### FIQ201-046

- **Location:** Module 8, Lesson 8.4, household calculation, alternative Shafi'i and Hanafi results (pp. 304–312)
- **Severity:** high
- **Description:** The household calculations combine gold and cash under one gold benchmark, then describe the resulting zero or amount as a school's outcome. The course's modern threshold convention is acknowledged, but the same classical-school labels are retained when alternative benchmarks give different liability (Rania 0 vs 87.5).
- **Proposed fix:** Make the convention part of every answer label, not an afterthought. Distinguish each owner's property, benchmark selection, the metal's classical threshold and the modern cash convention; reconcile with 6.3. Preserve the separate owners rather than aggregating a household's obligations.

### FIQ201-047

- **Location:** Module 9, Lesson 9.1, obligation and ability (pp. 313–321)
- **Severity:** medium
- **Description:** The condition of a mahram/safe company is described in classical terms, but 'able' also requires the relevant journey safety, debts, dependents' maintenance and, where applicable, present access to travel. The course must not infer a contemporary travel authorization from a medieval rule.
- **Proposed fix:** Add an explicit classical-versus-present access note, not a statement of current government policy; distinguish legal obligation, ability to perform personally, and proxy liability; state the facts needed in each example.

### FIQ201-048

- **Location:** Module 9, Lesson 9.2, umra pillars/obligations and timing (pp. 322–330)
- **Severity:** medium
- **Description:** The comparative table omits the order of acts despite the preceding text correctly listing order as a Shafi'i pillar. It also omits the station obligation from the comparative columns. A student rebuilding the table cannot recover all required classifications.
- **Proposed fix:** Include order, miqat and the required amount of tawaf in separate rows or explicitly label the four columns as selected acts only. Distinguish Abu Shuja's two positions on shaving from the later relied-upon list. Qualify the glossary's 'any time' for the Hanafi disliked days and an ongoing hajj.

### FIQ201-049

- **Location:** Module 9, Lesson 9.3, passing a station; sources (pp. 331–339)
- **Severity:** medium
- **Description:** The Hanafis' and Shafi'is' return-to-miqat rule is summarized as returning before any rite removes the penalty. The Hanafi account needs the additional details of whether talbiya is renewed at the miqat and which jurist's opinion is meant. The five stations also have different historical attribution of Dhat 'Irq.
- **Proposed fix:** Give named Hanafi opinions and actual requirements, and distinguish reports attributing Dhat 'Irq to the Prophet from Umar's designation (Bukhari 1531). Keep all stations with exact cited variants.

### FIQ201-050

- **Location:** Module 9, Lesson 9.4, sacrifice and tamattu conditions (pp. 340–347)
- **Severity:** medium
- **Description:** A compact sacrifice rule for tamattu/qiran and 'present at the Sacred Mosque' risks implying that residency is the only relevant exception; the schools also examine returning home or travel between the two rites and other conditions.
- **Proposed fix:** Add a school-specific conditions matrix for the sacrifice, with precise citation; keep the definitions of the three forms and the separate obligation of the offering distinct.

### FIQ201-051

- **Location:** Module 10, Lesson 10.1, prohibitions and school differences (pp. 348–356)
- **Severity:** medium
- **Description:** The prohibition list can be misread as prohibiting any sewn item, rather than clothes fitted to the body/limb as traditionally described. The wording on perfume applied beforehand needs distinguish scent and remaining substance, and avoid treating every school's rule as identical.
- **Proposed fix:** Use concrete clothing examples (including sewn hems that do not themselves constitute fitted clothing) and precise qualifiers from each school; separate wearing perfume before intention from applying it afterwards.

### FIQ201-052

- **Location:** Module 10, Lesson 10.2, Read the report of Jabir (pp. 357–365)
- **Severity:** medium
- **Description:** The promised full report is replaced by a narrative stitched from Muslim, al-Nasa'i, Malik and other sources, including a museum excerpt cut off at 'Dhu ...'. A learner cannot extract ten phrases from the full Muslim text as the specification requires.
- **Proposed fix:** Provide Muslim 1218's complete exact variant with Arabic and translation, and label parallel reports as separate witnesses. Use a line-linked sequence exercise with exact source wording, not a composite presented as one report.

### FIQ201-053

- **Location:** Module 10, Lesson 10.3, tawaf and sa'y conditions (pp. 366–374)
- **Severity:** medium
- **Description:** The shorthand 'the place (inside the mosque, around the House)' does not teach the decisive rule that the Hijr must be outside the route; there is also a danger of treating an incomplete seven-circuit tawaf as equally invalid in every school, despite the Hanafi four-circuit pillar distinction.
- **Proposed fix:** Explicitly state that passing through the Hijr does not complete a valid circuit around the whole Ka'ba, with source, and separate validity, obligation and school-specific compensation for incomplete circuits. Reconcile the school comparison with 11.2.

### FIQ201-054

- **Location:** Module 10, Lesson 10.4, first and second releases (pp. 375–384)
- **Severity:** medium
- **Description:** The sequence explanation abbreviates the exceptions after the Maliki first release and the acts necessary for full release, especially where sa'y has not yet been performed. A reader can confuse the first release with removal of every prohibition other than intercourse.
- **Proposed fix:** Add school-specific release tables with the remaining prohibitions (including Maliki hunting and perfume status) and conditional outstanding sa'y; teach the difference between the narrated normal sequence and legal earliest valid times.

### FIQ201-055

- **Location:** Module 11, Lesson 11.1, three ranks; Module 11, Lesson 11.3, missed-rite sacrifice; Module 12, Lesson 12.4 fixed quantities (pp. 385–394, 404–413, 452–460)
- **Severity:** high
- **Description:** A missed wajib is repeatedly equated with an offering and sometimes automatically a ten-day fast if no animal is available. This is not a uniform four-school fallback, and compensation for omitted rites is not interchangeable with the sacrifice for tamattu. The Shafi'i scheme is being generalized beyond its named source.
- **Proposed fix:** Restrict the fallback to the authority and kind of dam for which it applies; give a four-school consequence table including excused omission, non-repairable conditions and inability to pay. Ensure the summary distinguishes completed versus invalid/incomplete pilgrimage.

### FIQ201-056

- **Location:** Module 11, Lesson 11.2, four primer lists (pp. 395–403)
- **Severity:** medium
- **Description:** The course properly notes that Abu Shuja' differs from later Shafi'i authorities, but several table cells still cite 'umda' plus general comparative references rather than exact primer wording. The Hanbali pillar list in particular must be demonstrably tied to the specific primer version versus later relied-upon manuals.
- **Proposed fix:** Quote exact lists from each primer, show separate columns for later relied-upon positions where different, and mark the authority in each key rather than grading a historical primer answer as simply wrong.

### FIQ201-057

- **Location:** Module 11, Lesson 11.3, Intercourse before the first release, worked example and review (pp. 404–413)
- **Severity:** high
- **Description:** The blanket 'only intercourse spoils hajj' is not a valid four-school claim. Maliki doctrine also treats deliberately caused ejaculation (under specified circumstances) as invalidating; its time rules after Arafat are more precise than the simple first-release rule, including the day-of-sacrifice boundary. After stoning and before ifada, Malik's Muwatta includes an additional umra plus offering, not merely a smaller offering.
- **Proposed fix:** Limit Abu Shuja's formulation to its Shafi'i context; add Maliki exceptions, timing and post-stoning remedy, and distinguish other schools' variants. Direct textual corroboration: Khalil's commentary Minah al-jalil https://www.islamweb.net/ar/library/content/24/1860/ ; al-Shinqiti, Adwa al-bayan, discussion of hajj prohibitions https://www.islamweb.net/ar/library/content/64/1388/ (includes Muwatta passage). Revise all keys using the universal statement.

### FIQ201-058

- **Location:** Module 11, Lesson 11.4, Missing the standing; source excerpt (pp. 414–422)
- **Severity:** medium
- **Description:** The opening says failure to reach Arafat before dawn means missed hajj, but simply reaching it before dawn is insufficient unless it is within that school's valid window. The lesson later recognizes morning-only attendance can count for Hanbalis but not others; the quoted museum report also ends mid-sentence on an unrelated emancipation issue.
- **Proposed fix:** State failure to be present within the school's valid window. Separate the complete Urwa report from Malik's subsequent comment and do not leave an incomplete quotation as evidence. Add school-specific details for ihsar, missed rites and proxy hajj with exact locators.

### FIQ201-059

- **Location:** Module 12, Lesson 12.1, case method and rule vs exception (pp. 423–432)
- **Severity:** medium
- **Description:** The six-step routine teaches learners to select relevant facts but does not consistently require a check of missing facts, multiple authoritative views or the scope of an analogy before generating a numeric or legal outcome. It repeats the simplification of Hanafi debt deduction without specifying the liability type in every example.
- **Proposed fix:** Add an explicit 'facts not supplied/conditional result' branch and name the selected position and modern convention. Grade a well-supported conditional answer as valid when the case is underspecified.

### FIQ201-060

- **Location:** Module 12, Lesson 12.2, Case 2 and repeated 425-unit answer (pp. 433–442)
- **Severity:** high
- **Description:** The 425-unit alternative under Abu Hanifa's stepped excess method applies his classical gold-weight bands to a mixed modern money and gold holding without establishing that the conversion and band application are adopted for that mixed holding. 425 is arithmetically consistent if treating 18,000 units as 180 g pure gold at the stated price, but that is a separate legal/valuation assumption.
- **Proposed fix:** Do not label 425 as Abu Hanifa's definitive result for cash plus jewellery. Either explicitly define and cite the hypothetical gold-equivalent convention including the method of combining cash and metal, or use a pure gold holding to illustrate the steps. Keep the 450 proportional case conditional on the specified threshold and benchmark.

### FIQ201-061

- **Location:** Module 12, Lesson 12.3, fatwa definition and model answers (pp. 443–451)
- **Severity:** medium
- **Description:** The lesson defines fatwa too narrowly as necessarily an answer to a particular individual's case and asserts it cannot leave alternative views or hedges open. Classical legal responsa can answer general/hypothetical questions and can state conditional alternatives where facts are uncertain; a fatwa is also not a binding judicial verdict.
- **Proposed fix:** Distinguish a nonbinding legal opinion responding to a question from a qada/judicial determination; explain that personal application is one form, not the definition. Preserve the museum's descriptive boundary and accept properly attributed conditional answers. Cite Ibn al-Salah and al-Nawawi with exact passages.

### FIQ201-062

- **Location:** Module 12, Lesson 12.4, fixed quantities (pp. 452–460)
- **Severity:** high
- **Description:** The crop threshold is listed without the Abu Hanifa exception and the metallic rate without his stepped excess exception. Cattle 'a tabi per thirty; musinna per forty' lacks the initial bands/variant qualification. These are presented as fixed quantities for retrieval rather than conditional school rules.
- **Proposed fix:** Make the school and applicability part of the memorized statement. Add explicit majority versus Abu Hanifa crop rule, metallic excess disagreement, and cattle bands and named variants. Correct dependent final-assessment items as well.

### FIQ201-063

- **Location:** All modules, sources, worked examples, assessment keys
- **Severity:** medium
- **Description:** Most citations are author/book/chapter tags rather than edition, page, section or stable source identifier; many '[jaziri]'/'[zuhayli]' attributions are unverifiable at the individual table-cell level from the PDF. Source lists may be correct but that does not establish the asserted claim. Hadith cards sometimes use internal API indexes with no external numbering crosswalk.
- **Proposed fix:** Attach claim-level Arabic passage locators, edition/version details, hadith book/chapter/number and grading authority where relevant; distinguish source's direct statement from reconstruction. Include exact source excerpts or stable links sufficient for a self-paced learner. This is a traceability defect, not a claim that the works or all citations are fabricated.

### FIQ201-064

- **Location:** All modules, adult continuing education and accessibility
- **Severity:** medium
- **Description:** The PDF's exercises are raw source records, with embedded correct answers, inline Arabic and large comparison tables. This is expected for this review export, but it prevents confirmation of the live interaction, answer hiding, keyboard navigation, screen reader reading order, Arabic directionality and feedback behavior. Some comparison tables span pages (e.g. 1.4 pp.43–44).
- **Proposed fix:** Treat these as unverified live delivery features, not proven website defects. Test actual rendered text exercises for meaningful labels, keyboard access, feedback, table headings and bidirectional text; provide text alternatives and unambiguous units. Offer worked explanations as well as recall, and allow equivalent correct wording.

## Coverage register

| Module | PDF pages | Depth in this report |
|---|---:|---|
| 1 | 21–48 | Detailed text pass; source verification selective |
| 2 | 49–89 | Detailed text pass; source verification selective |
| 3 | 90–130 | Lessons 3.1–3.2 detailed; 3.3–3.4 targeted |
| 4 | 131–175 | Targeted review; full line-by-line pass outstanding |
| 5 | 176–203 | Targeted review; full line-by-line pass outstanding |
| 6 | 204–242 | Targeted review; full line-by-line pass outstanding |
| 7 | 243–277 | Targeted review; full line-by-line pass outstanding |
| 8 | 278–312 | Targeted review; full line-by-line pass outstanding |
| 9 | 313–347 | Targeted review; full line-by-line pass outstanding |
| 10 | 348–384 | Targeted review; full line-by-line pass outstanding |
| 11 | 385–422 | Targeted review; full line-by-line pass outstanding |
| 12 | 423–460 | Targeted review; full line-by-line pass outstanding |

The remaining detailed-review scope is Lessons 3.3–12.4. The findings above are not an exhaustive defect inventory or certification of the course.

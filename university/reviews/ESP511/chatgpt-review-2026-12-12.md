# ESP511 — Round 1 course review findings

**Source:** ESP511-review.pdf, 496 pages, build 2026-12-12. Page numbers refer to PDF pages (1-based).

## Coverage and limitations

- Specification and lessons 1.1–3.1: detailed text review including exercises, answer keys, model answers and cards. Lesson 3.2: detailed review of teaching text and selected exercises; the final portion was not fully read line by line.
- Lessons 3.3–12.4: selective review of extracted source lists, teaching passages, and selected exercises and calculations across all modules. The entire PDF was extracted, but extraction is not equivalent to a full line-by-line review. These lessons need a deeper pass.
- External verification was limited to selected points; unchecked citations are identified as traceability defects, not asserted to be fabricated. Not every calculation, date, hadith identifier or school attribution was independently checked. This is not an exhaustive clearance.
- Categories: 1 factual accuracy; 2 citations/dates/numbers; 3 attribution; 4 adult learning; 5 Sunni scholarly framing. Boundary issues are marked separately. Severity refers to content impact, not release approval.

## Boundary audit (limited to reviewed content)

The specification repeatedly rejects financial advice and product verdicts, and uses reference-only Qur’an passages in the inspected text. No clear new hadith grading or credential claim was identified in the inspected portions. This is not a full-course negative assurance. The invented prophetic report, religiously scored occupations, unqualified rules and ambiguous scope note are flagged below. The course remains non-accredited, self-paced and text-based. No change to founder approval or programme design is proposed.

## Selected independent references

- Hugh Kennedy, “Baghdad I: The Iranian Connection: Before the Mongol Invasion,” Encyclopaedia Iranica: https://www.iranicaonline.org/articles/baghdad/baghdad-iranian-connection-i-pr-mongol/ (foundation 145/762).
- Beck, Demirgüç-Kunt and Merrouche, Journal of Banking & Finance 37 (2013), 433–447: https://doi.org/10.1016/j.jbankfin.2012.09.016.
- Pólya urn result can be derived directly: if A share is p and total is n, expected next share is (np+p)/(n+1)=p. No random seeds were supplied to verify printed realizations.

## Findings

### ESP511-001

- **Location:** Specification, hours (pp. 3–19)
- **Category:** 4
- **Severity:** medium
- **Description:** 48 × 70 + 12 × 80 + 300 + 180 = 4,800 minutes (80 hours), but the specification promises an analysis and final assessment while many lessons also require external reading without explicit time allocation.
- **Proposed fix:** Clarify that source-reading and exercise time is included in the stated lesson/practice allocations; give realistic time estimates for the 1,800–2,200-word task.

### ESP511-002

- **Location:** Specification, scope notes (p. 20)
- **Category:** 5 / boundary
- **Severity:** medium
- **Description:** The phrase “rulings belong to the courses on law” implies that other museum courses issue rulings, inconsistent with the programme boundary.
- **Proposed fix:** Say that law courses describe attributed juristic positions and do not issue rulings.

### ESP511-003

- **Location:** 1.1, transaction costs (pp. 24–25)
- **Category:** 1
- **Severity:** medium
- **Description:** Expected default loss of 50 or 10 is counted as a transaction cost without distinguishing credit risk from resources spent arranging/enforcing trade. The arithmetic 110 and 30 is correct given the definition.
- **Proposed fix:** Separate direct costs (60 and 20) from expected credit losses (50 and 10); state zero recovery assumed.

### ESP511-004

- **Location:** 1.1, worked example (p. 26)
- **Category:** 1
- **Severity:** medium
- **Description:** Refusing to deliver is said to cost the seller nothing. Foregone margin and customer replacement can be costly. Reputation seeking is also classified as conscience despite possible external incentives.
- **Proposed fix:** State refusal may be cheaper than litigation but has opportunity costs; distinguish intrinsic conscience from reputation incentives.

### ESP511-005

- **Location:** 1.1, learn and cards (pp. 23, 29)
- **Category:** 1
- **Severity:** medium
- **Description:** A rule with no enforcement is only advice is an overgeneralization, especially for formal legal rules with weak enforcement.
- **Proposed fix:** Distinguish existence, legitimacy and enforcement effectiveness; revise recall items.

### ESP511-006

- **Location:** 1.2, simulation (pp. 33–36)
- **Category:** 1 / 2
- **Severity:** high
- **Description:** The proportional adoption process is a Pólya urn. Its share is a martingale: conditional expected next share equals current share; an early lead does not tend to grow in proportional terms. There is no explicit switching or switching cost, and no absorbing lock-in.
- **Proposed fix:** Teach reinforcement and persistent random shares, not irreversible lock-in. Supply executable code, seeds and whether 1,000 counts initial users. The 8 outputs cannot be reproduced from the PDF alone.

### ESP511-007

- **Location:** 1.2, opening and coin example (pp. 31–33)
- **Category:** 1
- **Severity:** medium
- **Description:** “Almost every record” priced in dirhams and dinars is an unsupported generalization across regions and currencies. The motive for keeping a debased coin name is asserted without documentary support.
- **Proposed fix:** Narrow to specified monetary records and present contract continuity as a possible mechanism requiring evidence.

### ESP511-008

- **Location:** 1.2, pre2 (p. 32)
- **Category:** 1
- **Severity:** medium
- **Description:** Debasement is said to make a coin buy less in real terms necessarily. Purchasing power need not track metal content proportionally.
- **Proposed fix:** Separate metal content from purchasing power; refer to lesson 7.3.

### ESP511-009

- **Location:** 1.3, source typology (pp. 44–45)
- **Category:** 4
- **Severity:** low
- **Description:** Documents and normative texts are presented as mutually exclusive categories, though court records and deeds themselves contain normative rules.
- **Proposed fix:** Teach overlapping genres and classify individual claims by evidential function.

### ESP511-010

- **Location:** 1.4, q5 (p. 56)
- **Category:** 2
- **Severity:** high
- **Description:** Baghdad is said to have become Abbasid centre from 132/750, twelve years before al-Mansur founded his capital in 145/762.
- **Proposed fix:** Separate Abbasid accession 132/750 from Baghdad foundation 145/762. See Hugh Kennedy, Encyclopaedia Iranica, Baghdad I.

### ESP511-011

- **Location:** 1.4, timeline (p. 51)
- **Category:** 2
- **Severity:** high
- **Description:** Fatimid caliphate “in Egypt” dated 297/909–567/1171 includes its initial North African period; Mamluk rule in Syria is dated from 648/1250, the Egyptian accession date.
- **Proposed fix:** Distinguish Fatimid foundation in Ifriqiya in 909 from conquest of Egypt in 969; distinguish Mamluk Egypt from Syrian expansion in 1260.

### ESP511-012

- **Location:** 1.4, phase 7 (p. 52)
- **Category:** 2
- **Severity:** medium
- **Description:** Modern Islamic finance is dated from the 1970s, omitting the 1960s experiments that module 11 explicitly teaches.
- **Proposed fix:** Use 1960s experiments and 1970s institutional expansion.

### ESP511-013

- **Location:** 1.4, coins (pp. 53–55)
- **Category:** 1
- **Severity:** medium
- **Description:** Coins are treated as necessarily revealing issue date, mint and ruler, and as proving the metal in which taxes were paid. Not all coins carry all information; circulating coins alone cannot identify settlement medium.
- **Proposed fix:** Distinguish inscriptions, physical tests, attribution and payment receipts.

### ESP511-014

- **Location:** 2.1, sadaqa (pp. 60–61, 67)
- **Category:** 5 / boundary
- **Severity:** high
- **Description:** Zakat thresholds and rates are taught as direct universal rules; “passes” the minimum excludes equality, and a lunar holding year and school differences are not explained. The judgement that trade zakat is small is unsupported relative to profit.
- **Proposed fix:** Attribute to named juristic sources, state assumed qualifying holdings and elapsed lunar year, include threshold equality and relevant differences; remove “small”.

### ESP511-015

- **Location:** 2.1, worked ledger (pp. 64–65)
- **Category:** 1
- **Severity:** high
- **Description:** Fictional proportions are used to explain why jurists wrote most about land and poll tax. Invented values cannot establish historical priorities. Arithmetic: 180 + 1920 + 218 = 2318; shares 7.77%, 82.83%, 9.40%.
- **Proposed fix:** Retain calculation but remove historical causal inference or support separately from textual evidence.

### ESP511-016

- **Location:** 2.1, khums and accounts (pp. 63–68)
- **Category:** 5
- **Severity:** medium
- **Description:** A universal account of fifth and treasury allocation glosses over differences in rikaz and mine classification and spending rules; q6 implies absolute prohibition on canal spending from zakat without attributed scope.
- **Proposed fix:** Attribute the specific scheme to Abu Ubayd and al-Mawardi; distinguish school differences and avoid a present-day verdict.

### ESP511-017

- **Location:** 2.2, argument steps and q4 (pp. 71,75–76)
- **Category:** 1 / 3
- **Severity:** high
- **Description:** Step 3 says cultivator keeps more in good years under share, whereas 2.3 explicitly shows 980 versus 1100 under fixed. It also switches attribution of step 3 between book and lesson.
- **Proposed fix:** State the comparison depends on the rates; distinguish source statement from reconstruction, correct q4 “anticipates modern taxation” to a labelled comparison rather than an asserted anticipation.

### ESP511-018

- **Location:** 2.2, abuses and source (pp. 72–75)
- **Category:** 2 / 3
- **Severity:** high
- **Description:** The Abu Dawud Hims report is introduced as a report of the kind used by Abu Yusuf but later said to be the specific report he cites, without locating it in Kitab al-Kharaj. Several abuses are explicitly marked unverified.
- **Proposed fix:** Locate exact passages for each abuse and distinguish corroborating hadith from a report actually cited by Abu Yusuf; identify edition and page/section.

### ESP511-019

- **Location:** 2.2, appraisal (p. 72)
- **Category:** 1
- **Severity:** medium
- **Description:** Selecting and monitoring officials is dismissed as not a mechanism, only hope, even though monitoring is an enforcement mechanism by the course definition.
- **Proposed fix:** Explain that selection and oversight are mechanisms whose effectiveness is an empirical question.

### ESP511-020

- **Location:** 2.3, one-year table (pp. 80–81, 85–88)
- **Category:** 1 / 4
- **Severity:** high
- **Description:** Seed is said to be reserved first but bad-year fixed payment is 300 leaving only 100 against 150 seed. Later model caps payment at 250. q1 and cards conflate assessed and collected amounts.
- **Proposed fix:** Label 300 as assessed, 250 paid under seed-first assumption, 50 arrears; actual retained 150 and shortfall 500, not 550. Distinguish full-payment counterfactual consistently.

### ESP511-021

- **Location:** 2.3, risk (pp. 82–87)
- **Category:** 1 / 4
- **Severity:** high
- **Description:** The all-risk-on-farmer claim applies only to fully paid fixed levy, not capped actual receipts. With probabilities .25,.5,.25 and harvests 1400,1000,400, mean 950 and SD sqrt(127500)=357.07; capped receipts 300,300,250 have SD 21.65, retained 1100,700,150 have SD 337.19. Share SDs 107.12 and 249.95.
- **Proposed fix:** Teach both variants and update q2/q4/q6 and cards; identify variance assumptions explicitly.

### ESP511-022

- **Location:** 2.3, break-even (pp. 83,86)
- **Category:** 1
- **Severity:** high
- **Description:** 2.85 per jarib is break-even only for full collection. Under the cap, .75F + .25×250 = 285 yields F=296.6667, or 2.9667 per jarib. q3 merges these definitions.
- **Proposed fix:** Show both break-even assessments. Expected collected difference at 300 is 2.5, not 15; 5.26% is assessed difference relative to share, 0.88% is collected difference.

### ESP511-023

- **Location:** 2.3, six-year model (pp. 82,87)
- **Category:** 1 / 4
- **Severity:** medium
- **Description:** The stated totals 1700 and 1560 and shortfalls 1000 and 740 are correct for annual isolated shortfalls, but the script omits arrears collection, household carryover and initialization. Negative treasury balances imply borrowing or unpaid bills. q7 says result depends on arrears not being forgiven although current receipts do not.
- **Proposed fix:** Specify no arrears recovery, no household carryover, starting balances zero; distinguish cash deficit from debt and correct q7.

### ESP511-024

- **Location:** 2.4, school table (p. 92)
- **Category:** 2 / 5
- **Severity:** high
- **Description:** The course explicitly says it has not checked each school’s own text yet marks school positions as correct in exercises. Al-Mawardi alone is not a sufficient direct source for four schools, especially the Hanbali variants.
- **Proposed fix:** Cite school-specific texts, e.g. al-Sarakhsi/al-Kasani, Maliki Mudawwana, al-Umm, Ibn Qudama, with exact sections; check Abu Ubayd in Nyazee before retaining answer keys.

### ESP511-025

- **Location:** 2.4, constructed report (pp. 94–95)
- **Category:** 5 / boundary
- **Severity:** high
- **Description:** The invented model entry attributes a fictional action to the Prophet and a Companion and claims an invented chain (none actually displayed). Even labelled fiction is unnecessary and can be detached from its disclaimer.
- **Proposed fix:** Use a genuine located report or wholly secular hypothetical actors; never invent prophetic or Companion reports for teaching.

### ESP511-026

- **Location:** 2.4, method (pp. 90–91)
- **Category:** 1 / 4
- **Severity:** medium
- **Description:** The claim that a juristic book requires the reader to trust its reasoning contrasts it falsely with a report collection; juristic books frequently expose evidence and reasoning.
- **Proposed fix:** Compare the two actual books rather than generalizing genres; give an identifiable real entry for the five-move exercise.

### ESP511-027

- **Location:** 3.1, attribution (pp. 101–102)
- **Category:** 4 / 2
- **Severity:** low
- **Description:** The lesson says two types of evidence and then lists three. It does not identify a specific scholarly study of the transmission or named summaries that differ.
- **Proposed fix:** Say three categories, supply edition introduction and named competing readings; distinguish date of the surviving layer from date of attributed text.

### ESP511-028

- **Location:** 3.1, camel report (pp. 100–101)
- **Category:** 2
- **Severity:** medium
- **Description:** The camel saying has no collection or number despite mention of disputed transmission.
- **Proposed fix:** Supply Jami al-Tirmidhi 2517 (verify edition and wording) and any grading only with named attribution, or remove.

### ESP511-029

- **Location:** 3.1, ranking (pp. 103–108)
- **Category:** 5 / 4
- **Severity:** high
- **Description:** Invented scores rate trade lowest in avoidance of doubtful dealing and score resemblance to the first community. The numbers are correct (equal 17/16/14/12; independence 26/25/22/16; doubt 25/24/20/18) but imply unsupported religious judgments about occupations.
- **Proposed fix:** Use nonreligious fictional criteria (time, cost, volatility) for numerical sensitivity; present actual named juristic comparisons separately with citations.

### ESP511-030

- **Location:** 3.1, report interpretation (p. 104)
- **Category:** 5 / boundary
- **Severity:** high
- **Description:** The paraphrase shifts “his child is from his earning” into a claim that the child’s earning is counted as his, risking a broad property entitlement interpretation.
- **Proposed fix:** Keep the attributed wording distinct from interpretation; use a named commentary on context, do not infer an entitlement to a child’s property.

### ESP511-031

- **Location:** 3.2, model returns (pp. 110–112)
- **Category:** 1 / 4
- **Severity:** medium
- **Description:** The expected agent return is 140×.9775×.9×.95−108 = 9.01475; three cargoes 27.04425 (27.04), not 27.02. At 30% short-report chance the result is 6.3135. The model assumes total loss when road loss occurs.
- **Proposed fix:** Correct total to 27.04; specify timing, independence, commission base, loss severity and whether the costs require additional capital.

### ESP511-032

- **Location:** 3.2, quotations (p. 112)
- **Category:** 1
- **Severity:** medium
- **Description:** The first mean is 541/5=108.2, median 101; second mean 807/8=100.875, median 100.5. Agreement does not establish accuracy if informants share a biased source.
- **Proposed fix:** Retain arithmetic; distinguish precision from accuracy and explain independence and comparable quality/date.

### ESP511-033

- **Location:** 3.2, handbook source (pp. 110,114)
- **Category:** 2 / 4
- **Severity:** high
- **Description:** The main reading is an unverified summary of an edition not identified, with Arabic labels and order deferred to learner.
- **Proposed fix:** Supply exact edition, chapter/pages and verified Arabic merchant labels; give a located excerpt or accessible link.

### ESP511-034

- **Location:** 3.3–3.4, sources (pp. 119,130)
- **Category:** 2 / 5
- **Severity:** high
- **Description:** Price-fixing hadith numbering and Ibn Khaldun passages are explicitly deferred; the lesson promises to test priority claims against the passage itself.
- **Proposed fix:** Provide exact hadith identifiers, attributed scholarly assessments if used, and Muqaddima chapter/section and translation pages; distinguish Ibn Taymiyya’s position from each Sunni school.

### ESP511-035

- **Location:** 4.1–4.3, partnership (pp. 141–169)
- **Category:** 5 / 2
- **Severity:** high
- **Description:** The contract coverage focuses on Hanafi and Maliki texts, with Shafi‘i and Hanbali cells combined or hedged. Specific rules are assessed while citations are left to be checked.
- **Proposed fix:** Give separate four-school rows for capital, profit ratio, liability, termination, credit and labour partnerships, supported by named school texts; explicitly distinguish general agreement from variants.

### ESP511-036

- **Location:** 4.3, terminology (p. 160 onward; specification glossary)
- **Category:** 1 / 5
- **Severity:** high
- **Description:** “Limited partnership” for inan and “unlimited” for mufawada risk conflation with modern limited liability, a distinction the course itself warns against.
- **Proposed fix:** Use restricted/general authority and mutual agency/guarantee where appropriate, stating that these are not modern limited-liability entities.

### ESP511-037

- **Location:** 4.4, commenda (p. 170 onward)
- **Category:** 2 / 4
- **Severity:** medium
- **Description:** The comparison cites document collections but leaves document numbers and the origin argument pages unchecked.
- **Proposed fix:** Supply earliest dated examples with archive/document numbers and exact Udovitch passages, clearly separating analogy from evidence of transmission.

### ESP511-038

- **Location:** 5.1–5.2, merchant letters (pp. 180–197)
- **Category:** 2 / 4
- **Severity:** high
- **Description:** Specification requires three translated Goitein letters; the lessons instead use fictional letters and no real translation for the extraction practice.
- **Proposed fix:** Keep fictional scaffolding, then supply three identifiable Geniza documents with shelfmarks, dates, edition/translation locator and accessible excerpts or links.

### ESP511-039

- **Location:** 5.3, simulation (p. 198 onward)
- **Category:** 4 / 2
- **Severity:** medium
- **Description:** Constructed wage model is not evidence for Greif’s actual empirical estimates; the specification asks learners to weigh his model, but source pages are deferred.
- **Proposed fix:** Provide exact Greif paper equations/pages and distinguish the simplified course model from the original assumptions; include full reproducible code.

### ESP511-040

- **Location:** 5.4, debate (p. 208 onward)
- **Category:** 2 / 3
- **Severity:** high
- **Description:** Greif’s response to criticism is explicitly not checked, yet the lesson asks which claims survive criticism.
- **Proposed fix:** Add the author’s actual response, precisely cited, and compare its claims with Edwards/Ogilvie and Goldberg before asking for judgment.

### ESP511-041

- **Location:** 6.1, deed (pp. 218–227)
- **Category:** 4 / 2
- **Severity:** high
- **Description:** The required published endowment deed is replaced by a wholly composed deed.
- **Proposed fix:** Add a located genuine deed (archive, shelfmark, date, edition and passage) with a worked extraction; label any missing amounts as unknown.

### ESP511-042

- **Location:** 6.2–6.4, waqf (pp. 228–259)
- **Category:** 5 / 2
- **Severity:** high
- **Description:** The treatment of cash waqf and exchange/leases relies on modern summaries and unchecked page locators. Ottoman Hanafi dispute does not substitute for a four-school baseline.
- **Proposed fix:** Give separate classical school positions on permanence, movables and cash, then historically locate Ebussuud, Birgivi and other Ottoman authorities; cite exact primary and Mandaville passages.

### ESP511-043

- **Location:** 7.1, riba and sarf (pp. 260–268)
- **Category:** 5 / 2
- **Severity:** high
- **Description:** The text groups Maliki and Shafi‘i rationales and describes Hanbali variants vaguely; source list lacks direct Maliki and Shafi‘i texts for this comparison.
- **Proposed fix:** Cite direct texts for all four schools; separately identify monetary and food rationales, and rules for same/different genus and deferment, without applying them to current products.

### ESP511-044

- **Location:** 7.3, historical numerical evidence (pp. 278–286)
- **Category:** 4
- **Severity:** medium
- **Description:** The price index is composed despite specification emphasis on computing historical figures.
- **Proposed fix:** Add a clearly sourced historical price/coin series with units, dates, edition/table and a reproducible conversion, retaining fictional practice separately.

### ESP511-045

- **Location:** 8.1, occupation lab (pp. 297–308)
- **Category:** 4 / 2
- **Severity:** medium
- **Description:** The thirty names and comparative counts are composed rather than drawn from the published list promised in specification.
- **Proposed fix:** Add a small real Shatzmiller sample with original occupational labels, page/table and classification rationale.

### ESP511-046

- **Location:** 8.2–8.3, guild evidence (pp. 309–329)
- **Category:** 4 / 2
- **Severity:** high
- **Description:** The guild feature test and court-register entry use constructed evidence; the specification promises a published court case.
- **Proposed fix:** Add a located Ottoman court record with register number, folio, date and translation; distinguish the course’s seven-feature operational definition from named scholars’ definitions.

### ESP511-047

- **Location:** 8.4, inspector manual (pp. 330–339)
- **Category:** 2 / 4
- **Severity:** medium
- **Description:** The relationship of the manuals to earlier texts is flagged as unchecked.
- **Proposed fix:** Identify the edition and exact al-Shayzari chapter for each material/fraud, distinguishing textual borrowing from independent observation.

### ESP511-048

- **Location:** 9.1–9.2, inheritance and firm (pp. 340–357)
- **Category:** 5 / 2
- **Severity:** high
- **Description:** The Hanafi manual is paraphrased with edition, volume and page deferred; model inheritance cases must not function as actual estate calculators.
- **Proposed fix:** Provide precise Hanafi source and separate four-school baseline on dissolution/continuation. Explicitly stipulate net estate after expenses, debts and bequests and no other heirs; use only invented cases.

### ESP511-049

- **Location:** 9.3–9.4, divergence (pp. 358–377)
- **Category:** 2 / 3
- **Severity:** high
- **Description:** Pamuk and Shatzmiller arguments/data are explicitly left to be checked. Learners are asked to discriminate rival explanations without precise empirical locators.
- **Proposed fix:** Give each claim’s actual dataset/table, date range and page, with distinct predictions; do not treat early growth alone as refuting a later institutional handicap.

### ESP511-050

- **Location:** 10.1, treaties (pp. 378–386)
- **Category:** 2
- **Severity:** medium
- **Description:** Owen and other source passages are described in substance with pages deferred.
- **Proposed fix:** Give treaty article and date for tariff claims, separate import/export and domestic/transit levies, and cite Owen’s specific export series.

### ESP511-051

- **Location:** 10.2, debt lab (pp. 387–395)
- **Category:** 4 / 2
- **Severity:** high
- **Description:** The specification promises a published table for two dates; the lab instead uses fictional Qamar and asks learner to repeat on a published table without providing it.
- **Proposed fix:** Supply a real Ottoman or Egyptian fiscal table with original currency, accounting year, revenue and debt-service definition; include a checked worked answer.

### ESP511-052

- **Location:** 10.3–10.4, land and waqf reform (pp. 396–413)
- **Category:** 2 / 4
- **Severity:** medium
- **Description:** Legal and historical claims are cited to broad works with pages deferred; 10.4 uses a composed legal provision rather than actual legislation.
- **Proposed fix:** Give named law, year, article, jurisdiction and accessible official or scholarly text; distinguish enacted provisions and observed outcomes.

### ESP511-053

- **Location:** 11.1–11.2, standards (pp. 414–433)
- **Category:** 2 / 5
- **Severity:** high
- **Description:** AAOIFI standards are cited across successive editions without identifying the applicable version or clauses, and standard numbers are explicitly to be checked.
- **Proposed fix:** Use dated editions and precise clauses for murabaha, ijara, mudaraba, musharaka, sukuk and tawarruq; separate standard-setter positions from classical four-school doctrines and national law.

### ESP511-054

- **Location:** 11.2, sukuk / specification glossary
- **Category:** 1 / 5
- **Severity:** medium
- **Description:** Sukuk are glossed as tradable investments categorically, overlooking different underlying rights and restrictions on trading debt-dominant certificates.
- **Proposed fix:** Define certificates representing specified interests according to the cited standard, with tradability dependent on structure and attributed rules; no current-product verdict.

### ESP511-055

- **Location:** 11.3, form/substance (pp. 434–443)
- **Category:** 2 / 5
- **Severity:** medium
- **Description:** Usmani and El-Gamal are presented through broad summaries with pages deferred; AAOIFI clauses are also deferred.
- **Proposed fix:** Locate exact passages for each criticism and each response; keep juristic and economic arguments distinct and avoid implying the museum endorses either.

### ESP511-056

- **Location:** 11.4, banking evidence (pp. 444–453)
- **Category:** 2 / 4
- **Severity:** medium
- **Description:** The course uses constructed banks and leaves the second study details unchecked. The Beck et al. paper is identifiable and its abstract reports 22 mixed-system countries, 1995–2009, lower cost-effectiveness, higher intermediation, asset quality and capitalization, with heterogeneity.
- **Proposed fix:** Provide actual published table and model specification; distinguish association from causal effect and sample-specific findings. Cite DOI 10.1016/j.jbankfin.2012.09.016; check second study independently.

### ESP511-057

- **Location:** 12.1, state zakat (pp. 454–464)
- **Category:** 2 / 5
- **Severity:** high
- **Description:** Named jurisdictions are explicitly to be checked against current law; the specification requires two published accounts of coverage, cost and reach but practice uses composed cases.
- **Proposed fix:** Date jurisdiction descriptions and cite relevant legislation and actual administrative reports with definitions and coverage; retain historical framing, not compliance guidance.

### ESP511-058

- **Location:** 12.2, Findex lab (pp. 465–475)
- **Category:** 4 / 2
- **Severity:** high
- **Description:** Eight countries A–H are invented, despite the specification promising public data comparisons. A learner cannot verify real Findex statistics from these numbers.
- **Proposed fix:** Provide dated Findex release, indicator codes, questionnaire, denominators and eight actual country rows with reproducible extraction; keep fictional calculations as preliminary practice.

### ESP511-059

- **Location:** 12.2, denominator wording (p. 465 onward)
- **Category:** 1 / 4
- **Severity:** medium
- **Description:** Conditional religious-reason rates and all-adult rates are correctly distinguished numerically (A 6%×22%=1.32%, E 42%×14%=5.88%, H 73%×12%=8.76%, F 53%×9%=4.77%). However the model sentence “5.88 per cent of all adults without an account” is ambiguous and could mean 5.88% of unbanked adults.
- **Proposed fix:** Say 5.88% of all adults both lack an account and cite religion; retain 14% as conditional rate.

### ESP511-060

- **Location:** 12.3–12.4, analysis planning (pp. 476–496)
- **Category:** 4
- **Severity:** high
- **Description:** The model question card and capstone plan rely on constructed examples, including the cost-plus sale. The capstone requires published evidence, yet no complete model analysis using real data is provided.
- **Proposed fix:** Add an accessible real-data worked mini-analysis with source locators, table, limitations and self-assessment rubric. Do not treat invented figures as evidence or offer product selection guidance.

## Totals

60 findings: 27 medium, 31 high, 2 low.

# ESP511 — Round 2: new findings only

Source: ESP511-review.pdf (496 pages, build 2026-12-12); compared against the actual ESP511-review-findings.md (60 Round 1 findings). Locations are 1-based PDF pages. Scope is lessons 3.3–12.4 (38 lessons, pp. 119–496).

## Actual coverage and limitations

- Fully read line by line, including every exercise, model answer, card and source: **none of the 38 lessons can be certified at that level in this pass**.
- Deeper selective inspection: **3.3–3.4, 4.1–4.4, 5.1–5.4, 6.1–6.4, 7.1–7.4, 8.1–8.4, 9.1–9.4, 10.1–10.4, 11.1–11.4, 12.1–12.4**. The exact PDF and Round 1 report were reopened. I scanned the extracted text across the target pages for calculations and reviewed selected passages, sources, exercises and answer keys, using the PDF page image for the finance table at p. 427. The intensity varied by lesson; I did not visually inspect every page or read every line of every exercise/card. All 38 still require completion of the line-by-line pass.
- Recomputed selected tables and examples, not every figure. Several are arithmetically correct but have incorrect assumptions or interpretations. Random outputs without full inputs/seeds were not independently reproduced. Historical dates, hadith identifiers and all four-school attributions were not comprehensively verified. Selected external checks included World Bank Findex documentation; not all listed works were available in full.
- The findings are distinct from the Round 1 broad citation, school-coverage and composed-document issues. Specific newly located defects are reported rather than restating those general issues. This is a partial second pass, not exhaustive clearance.

## Categories and boundary checks

1. Factual accuracy / unsupported claims; 2. citations, dates, figures and source verification; 3. attribution; 4. adult continuing-education practice; 5. Sunni scholarly material and framing. Boundary flags are included where applicable.

The selected text repeatedly states no advice or product verdicts. The new issues include the potential slide into product-comparison guidance, imprecise legal characterization and a classical school position reduced to a modern argument. The inspected passages did not reveal a clear new independently assigned hadith grade, typed Qur’an verse or English verse rendering, credential claim, or direct museum verdict on a named modern product. This is a limited negative finding only; the boundary audit of every line remains unfinished. All proposed fixes preserve the non-accredited, free, asynchronous, text-based and self-paced programme and its established founder approval process.

## Selected arithmetic verification (not an exhaustive audit)

- 3.3: ordinary market 20/60, poor harvest 24/52, increased demand 23/72, collusion 35/30; ceiling shortages 30 and 48; cost illustration 70, 77, 93.5. Correct under stipulated equations.
- 4.1: expected final value 1150, expected positive profit 180, expected loss 30; agent expected returns 45, 60, 90, 120 and investor net expected returns 105, 90, 60, 30. Correct. 4.2 case E gains 150/100, 125/125, 100/150; loss 60/40. Correct. 4.4 unilateral profit 7.50/22.50; bilateral profit 22.50 each, loss 20/10. Correct.
- 5.3: wage table 215, 141, 67, 48.5 correct; bilateral equation and values given in finding below.
- 6.1: 900 gross, 580 fixed, 320 margin; stressed income 684 and 540, residual 104 and 0; 44.44% break-even. Pro rata at 540/580 = .931034. 6.2: discount examples broadly reproduce the printed values as gross flows; not a complete investment comparison. 6.3: recurrence reproduces 585.5, 0, 0; 1000 throughout; and 1276.3, 2265.0, 9130.6. 6.4: five-generation recursion reproduced analytically; long-run issue below.
- 7.1: 4.25×.7=2.975g; 600×2.975=1785g. Exchange equivalents correct. 7.3: basket sums 670, 923, 1493; coin indices 100, 137.761, 222.836; silver amounts 1876, 1938.3, 2090.2; silver indices 100, 103.321, 111.418. 7.4: factors 1.2/.95/.75, correct as conversions.
- 8.3: cost of batch 54/60/69; initial price 59.4/130=.456923; cost-based margins +10%, −1%, −13.913%. 8.4: 40×7=280; 12×1.2=14.4. 9.2: example estates sum to 2400 and 3600 respectively; individual shares and proportional business interests correct under stipulated heirs. 9.4: (1.002/1.001)^400≈1.491 and power 800≈2.223; catch-up ln(1.3)/ln(1.001/1.0002)≈328.15 years.
- 10.2: service ratios 7.5%, 23.846%, 38%; differences 30.5 points, annual bond yields (annual coupons and redemption after 20 years) 6%, 8.0437%, 9.3746%. 10.3: 60+30+10=100 plots; 4/20=20% unregistered. 10.4: 360−36−36=288.
- 11.2: annual nominal rates for flat markup of 9%/12 months, 18%/24, 27%/36: 16.2165%, 16.4255%, 16.2443%. Effective rate for 12-month case 17.4778%. 30,000 cost and 33,000 price over 24 months: 1375 monthly; implied 9.3235% nominal annual rate. These match displayed rounded results. 11.4: pooled means from displayed rounded country means approximately 13.025 and 9.6525; individual bank-level outputs cannot be reconstructed from means alone.
- 12.1: 55×.94=51.7; 51.7×.7=36.19; 25×.94=23.5; 23.5×.85=19.975; 66×.94×.6=37.224, /1.08=34.4667. 12.2: all-adult products in the invented table 1.32, .90, 2.40, 1.36, 5.88, 4.77, 3.25, 8.76%; illustrative differences SE 2.206 and 2.233 points. Actual Findex denominators require the correction below. 12.3: event averages −6.3667 and .9333 from printed rounded values (−6.4 and about 1.0 may reflect underlying unrounded values); standardized magnitude 6.34. 12.4: word budget 200+550+250+350+450+200=2000; 450/2000=22.5%; 40+27=67.

## New findings

### ESP511-R2-001

- **Location:** Module 3, 3.3, composed market, pp. 122–123
- **Category:** 1, 4
- **Severity:** high
- **Description:** The final row restores 60 units after collusion by compelling sale at 20. The equations only show that 60 would be supplied at 20 under the original competitive supply schedule; the collusion constraint of 30 has to be removed independently. A price order alone does not mathematically restore supply. Moreover, the prose groups demand growth and a poor harvest as moving price and quantity together, although the poor harvest raises price and lowers quantity. Recomputed: ordinary (20,60); poor harvest (24,52); demand shift (23,72); quantity restriction (35,30); ceiling shortages 30 and 48.
- **Proposed fix:** State explicitly that the final row assumes enforcement of quantity and a return to the original supply curve. Distinguish the directions of the two shocks and do not present the model as proving the jurist’s normative judgment.

### ESP511-R2-002

- **Location:** Module 3, 3.3, Ibn Khaldun cost example, p. 123
- **Category:** 1, 4
- **Severity:** medium
- **Description:** The loaf example equates production cost plus a levy to selling price without stating zero profit or full pass-through. The sums 70, 77 and 93.5 are correct for those assumptions, not a general theory of tax incidence.
- **Proposed fix:** Label the figures as cost inclusive of the levy; if calling them prices, stipulate zero further margin and complete pass-through. Keep this modern illustration separate from Ibn Khaldun’s text.

### ESP511-R2-003

- **Location:** Module 3, 3.4, priority-test criteria, pp. 132–134
- **Category:** 1, 4
- **Severity:** medium
- **Description:** The checklist makes a quantity schedule and market-clearing price necessary to count a theory of supply and demand. A qualitative theory can exist without a formal schedule; the test confuses a particular modern formalization with all theoretical reasoning.
- **Proposed fix:** Distinguish qualitative anticipation, general explanatory theory and mathematical equilibrium model, and assess the claim at the level actually asserted.

### ESP511-R2-004

- **Location:** Module 4, 4.1, profit and loss, pp. 142–144
- **Category:** 1, 5
- **Severity:** medium
- **Description:** The opening says that the capital is returned and profit divided, while the later section correctly allows capital loss. The unqualified opening can be read as a guarantee of principal.
- **Proposed fix:** Say that remaining capital is returned and any net profit distributed under the attributed contract rules; principal is not necessarily recovered.

### ESP511-R2-005

- **Location:** Module 4, 4.1, fixed sum and riba, p. 143
- **Category:** 3, 5 / boundary
- **Severity:** high
- **Description:** The text moves from a fixed remuneration clause in a purported mudaraba to a loan with an addition. An invalid profit-sharing stipulation is not automatically a loan or riba. The legal characterization and consequences depend on the actual contract and school; the text conflates two different issues.
- **Proposed fix:** Distinguish a fixed amount of venture profit, guaranteed capital plus return on a loan, and remuneration under another contract. Attribute the classification and consequences to identified jurists; do not infer a verdict.

### ESP511-R2-006

- **Location:** Module 4, 4.3, Udovitch thesis, p. 164
- **Category:** 3
- **Severity:** medium
- **Description:** The sentence calls the commenda part of Hanafi law, although 4.4 distinguishes the Italian commenda from qirad/mudaraba and debates their relationship. Udovitch sometimes uses commenda comparatively as an analytical label, which is not a Hanafi contract name.
- **Proposed fix:** Replace with the Hanafi law of partnership and mudaraba (which Udovitch compares with the commenda); explain his comparative vocabulary.

### ESP511-R2-007

- **Location:** Module 4, 4.4, origins seminar, pp. 173–175
- **Category:** 1, 4
- **Severity:** medium
- **Description:** The hierarchy says only direct testimony or a transitional document shows transmission. Historians may establish diffusion through converging independent indirect evidence; direct testimony can itself be mistaken. The ordering exercise makes a debatable method a universal rule.
- **Proposed fix:** Say direct, securely dated evidence would strengthen the case, but assess converging evidence, reliability and rival hypotheses rather than require a single decisive document.

### ESP511-R2-008

- **Location:** Module 5, 5.1, Geniza sampling, p. 181, pre2 and teaching
- **Category:** 1, 4
- **Severity:** high
- **Description:** The Geniza is called a chance sample. Unplanned survival does not mean probability sampling: deposit, preservation, discovery, selection and publication are all potentially selective. This distinction matters to the later debate about frequencies of legal and reputational enforcement.
- **Proposed fix:** Replace chance sample with non-random surviving corpus; explain selection and preservation bias. Apply the correction to retrieval feedback.

### ESP511-R2-009

- **Location:** Module 5, 5.2, extraction table, p. 190
- **Category:** 4
- **Severity:** low
- **Description:** Learners are told to copy the words of the letter in their own paraphrase. Copying and paraphrasing are different evidence practices and the instruction makes source audit harder.
- **Proposed fix:** Provide separate fields for locator, short exact evidence where allowed, paraphrase, and inference; allow not stated/uncertain entries.

### ESP511-R2-010

- **Location:** Module 5, 5.3, bilateral punishment, p. 201
- **Category:** 1, 4
- **Severity:** medium
- **Description:** The reported table is consistent with a specific model, but the formula for the n-principal comparison is omitted. With outside wage w0 and retained wage w−(w−w0)/n after cheating, equality is w=(1−d)G+d[w−(w−w0)/n], so w=[(1−d)G+(d/n)w0]/[(1−d)+d/n]. This gives 67, 97.2727, 122.5, 162.1429 and 224.7368. It assumes equal principals, no replacement, and that G replaces the entire current wage.
- **Proposed fix:** Show this derivation and the timing convention. If G instead denotes an extra gain in addition to current wages, derive a different condition. Do not imply the result generalizes to arbitrary contracts.

### ESP511-R2-011

- **Location:** Module 6, 6.1, shortage clause, pp. 222–225
- **Category:** 1, 4
- **Severity:** medium
- **Description:** Clause 4 says payments are made each in full before the next and unpaid amounts are lost for the year. The worked example assumes partial payment of the bread allocation (40 of 80). That is a plausible waterfall, but the clause is ambiguous as to whether partial payment is allowed. Also the poor receive nothing refers only to the residual distribution, not the 40 of feast bread.
- **Proposed fix:** Specify that the next line receives the remaining partial balance and later lines zero. Say residual poor allocation is zero while feast bread is 40. In q6 note that lamp oil also loses under pro rata: 37.24 versus 40.

### ESP511-R2-012

- **Location:** Module 6, 6.2, discounted lease and exchange comparison, pp. 232–234
- **Category:** 1, 4
- **Severity:** high
- **Description:** The model includes the 500 advance in the lease’s present value, but the worked example says it is raised to rebuild the bath. If that amount is spent on rebuilding, it is not 500 of free net revenue. The market-rent alternative uses a rebuilt asset without including the costs of achieving that condition. The comparison therefore cannot establish that the lease is fair or unfair even in the model.
- **Proposed fix:** Use the same initial asset condition, specify who pays reconstruction, include the capital cost and terminal asset value consistently, and distinguish gross contractual receipts from net endowment cash flows. Retain the arithmetic as a limited gross-receipts illustration.

### ESP511-R2-013

- **Location:** Module 6, 6.3, cash endowment model, p. 241
- **Category:** 1, 4
- **Severity:** medium
- **Description:** The numerical table correctly follows C(t+1)=max(0,1.07 C(t)−S), with fixed spending S=100,70,50. But once capital falls below the scheduled payment the floor hides unpaid distributions; after depletion the model still describes fixed annual spending although it cannot be funded. It also subtracts bad-loan losses from the stated return as if return is earned on all capital and losses have no timing effects.
- **Proposed fix:** Print actual distribution, unmet commitment and closing capital separately. Explicitly stipulate both rates are applied to opening capital and that spending is capped by available funds; no prescription for real endowments.

### ESP511-R2-014

- **Location:** Module 6, 6.4, drift model, p. 253
- **Category:** 1, 2
- **Severity:** medium
- **Description:** The five-generation output is correct, but the claimed long-run share near a third for p=.2 is imprecise and confuses the fifth-generation value .320 with the limit .375. The recurrence is s_next=(1−p)(.15+.85s); the fixed point is .15(1−p)/(1−.85(1−p)). At p=.5 the limit is .130435; at p=0 it is 1.
- **Proposed fix:** Distinguish finite-horizon outputs from the steady state and print 37.5% and 13.0% for the two positive redirection rates. State assumptions such as costless redirection.

### ESP511-R2-015

- **Location:** Module 6, 6.4, Wilson interval table, p. 254
- **Category:** 2, 4
- **Severity:** medium
- **Description:** The introductory text says the observed share is 37.5% at all four sample sizes. The first row is 6/12=50%. Its Wilson interval is appropriate for 50%, but it is not an equal-proportion demonstration.
- **Proposed fix:** Change the first sample to 6/16=37.5% (Wilson 95% interval approximately .185–.614), or explicitly state that the first observed share differs and avoid attributing all interval differences to sample size.

### ESP511-R2-016

- **Location:** Module 7, 7.1, exchange-rate table, p. 262
- **Category:** 1, 4
- **Severity:** medium
- **Description:** The header “Silver in 40 dinars” suggests that the gold coins contain silver. The last column actually gives silver-equivalent purchasing value at the stated exchange rate: 1428, 1785, 2142 g.
- **Proposed fix:** Rename the column “Silver equivalent of 40 gold dinars at stated exchange rate (g)”; retain separate physical gold content of 170 g and clarify that the rate is hypothetical.

### ESP511-R2-017

- **Location:** Module 7, 7.3–7.4, debasement inference, pp. 280–281, 289–292
- **Category:** 1, 4
- **Severity:** high
- **Description:** The reciprocal conversion correctly holds silver prices constant, but the prose then treats the unit change as explaining most of the historical price rise and claims that without it the factors would not be so large. Converting coin prices to grams of silver is an accounting identity, not identification of the causal effect of debasement. The silver price itself can respond to policy and other shocks.
- **Proposed fix:** Say the coin-content change accounts arithmetically for the difference between the two measures; a causal conclusion needs a monetary regime, evidence about exchange rates and other shocks, and a counterfactual. Apply to the worked answer and cards.

### ESP511-R2-018

- **Location:** Module 7, 7.4, fiscal motive, pp. 290–291
- **Category:** 1
- **Severity:** medium
- **Description:** The mint’s gain is said to fall to nothing when compensating prices have fully adjusted. That is not a universal statement about seigniorage or redistribution: mint fees, outstanding nominal liabilities, taxes, acceptance and issuance arrangements matter. The 357/476/714 coin counts are approximate metal equivalents before costs.
- **Proposed fix:** Qualify as the temporary purchasing-power gain in the simplified example, not all seigniorage. State mint costs, rounding, and nominal obligation assumptions.

### ESP511-R2-019

- **Location:** Module 8, 8.1, labour-day exercise, p. 302
- **Category:** 2, 4
- **Severity:** low
- **Description:** 22.5/2=11.25 days, printed as 11.2. This is consistent with round-to-even, but ordinary school rounding to one decimal often gives 11.3 and learners are not told the convention.
- **Proposed fix:** Use 11.25 days or explicitly specify rounding mode. If describing complete workdays needed, use 12 rather than a fractional workday and explain the distinction.

### ESP511-R2-020

- **Location:** Module 8, 8.4, fraud gain, p. 333, c2
- **Category:** 1, 4
- **Severity:** medium
- **Description:** The answer 280 is correct as the seller’s dye-cost saving (40×(9−2)). The prompt asks for an extra amount charged to buyers, which is not necessarily the same as the cost saving.
- **Proposed fix:** Specify whether 7 is the input-cost difference or the price premium; only the former directly gives 280 in avoided costs. State equal sale price and other costs if interpreting as extra margin.

### ESP511-R2-021

- **Location:** Module 9, 9.1, inheritance narrative, p. 342
- **Category:** 1, 3, 5
- **Severity:** medium
- **Description:** The claim that seventh-century Arabian practice gave women little is a broad historical characterization presented as part of Kuran’s argument, without distinguishing local practices, evidence and the author’s interpretation.
- **Proposed fix:** Locate Kuran’s actual passage and qualify geographic and social scope; distinguish reported pre-Islamic practices from attributed legal changes, without a general judgment on the religion.

### ESP511-R2-022

- **Location:** Module 9, 9.4, rival explanations and growth calculation, pp. 369–370
- **Category:** 1, 4
- **Severity:** medium
- **Description:** The extra-growth figures 0.696%, 0.173%, 0.087% are correct annual compounded relative growth factors for a twofold ratio. But “extra growth” could mean an additive percentage-point difference between rates, which depends on the baseline growth rate. The exercise does not define this distinction.
- **Proposed fix:** State g_relative=2^(1/n)−1, with (1+g_B)/(1+g_A)=1+g_relative. If reporting percentage-point gaps, specify baseline g_A. Keep timing experiments as constructed examples, not estimated divergence rates.

### ESP511-R2-023

- **Location:** Module 10, 10.4, comparison of classical and ministry administration, p. 407, classification exercise
- **Category:** 1, 4
- **Severity:** medium
- **Description:** The answer key treats continuous official supervision as uniquely modern and judge supervision as merely case-by-case. The categories describe possible arrangements, not mutually exclusive historical facts; premodern rulers and judges could supervise revenues through offices and registers, and modern reforms varied.
- **Proposed fix:** Label the categories as the two ideal types of the lesson. Attribute actual practices to particular jurisdictions and periods; allow overlap rather than use an absolute historical classification.

### ESP511-R2-024

- **Location:** Module 11, 11.2, flat mark-up discussion, pp. 427–428
- **Category:** 1, 4 / boundary
- **Severity:** medium
- **Description:** The statement that a mark-up is charged on the full amount for the full year can mislead learners into thinking a single agreed sale price accrues interest throughout the year. It is a fixed price increment, not a periodically accruing charge. The direction “To compare two offers of any kind, convert both” also shifts from description into generic consumer decision guidance; IRR alone does not compare fees, rights, risk or differing payment dates.
- **Proposed fix:** Describe the historical/constructed cash-flow equivalence only: a fixed 1,800 increment on cost, compared with an amortizing loan with stipulated payment dates. Avoid directing readers how to select offers; specify exclusions and distinguish the legal contracts.

### ESP511-R2-025

- **Location:** Module 11, 11.3, classical form/purpose debate, pp. 435, 438
- **Category:** 3, 5
- **Severity:** high
- **Description:** The Shafi‘i position is reduced to judging form and leaving hidden intentions to God, then used as a modern defender’s argument. This risks confusing private intention with outward contractual conditions, coordinated devices and the difference between judicial validity and moral evaluation; the Hanafi perspective is absent from the lesson’s comparison. This is a specific doctrinal omission beyond the Round 1 general source issue.
- **Proposed fix:** Separate the classical schools’ judicial and ethical analyses, distinguish explicit stipulation and independent hidden motive, and cite an identified Shafi‘i work and Hanafi counterpart. Attribute the modern argument to a named author, not the school by implication.

### ESP511-R2-026

- **Location:** Module 11, 11.4, pairwise probability and overlap, pp. 447–448
- **Category:** 1, 4
- **Severity:** medium
- **Description:** A pairwise superiority probability of 50% is described as meaning no difference at all. Distinct distributions (e.g., equal center but very different spread) can give 50%, and ties mean 58% superiority does not automatically imply 42% strict inferiority. Capitalization is also not identical to safety.
- **Proposed fix:** Say 50% means no directional advantage on that particular pairwise metric, with explicit treatment of ties. Keep distribution overlap, capitalization and safety distinct; include sample distributions if learners are to inspect overlap.

### ESP511-R2-027

- **Location:** Module 12, 12.1, zakat reach and payment table, pp. 458–459
- **Category:** 1, 2, 4
- **Severity:** high
- **Description:** The printed average payments 574 and 392 use total post-cost distributions (51.7m/90,000 and 23.5m/60,000), including amounts allocated to other heads. The denominators are described as poor households. For a poor-household payment measure use 36.19m/90,000=402.11 and 19.975m/60,000=332.92 if all those funds go to exactly those households. Otherwise the average is unknown. The reach and adequacy interpretation conflates recipient populations.
- **Proposed fix:** Separate all-recipient and poor/needy recipient counts; report 402 and 333 only under explicit allocation assumptions. Correct table, surrounding commentary and any derivative answers. The aggregate amounts as shares of the assumed 120m gap are 30.16% and 16.65% (using unrounded Q).

### ESP511-R2-028

- **Location:** Module 12, 12.1, direct giving comparison, p. 459
- **Category:** 1, 4
- **Severity:** medium
- **Description:** The text says the comparison of all giving reverses the ranking of P and Q. Q’s observed agency plus reported direct giving is 25+45=70, or 56% of 125, whereas P’s agency collects 55 (44%). P’s direct giving is not supplied. The ranking of total giving cannot be inferred.
- **Proposed fix:** Say Q’s measured channels exceed P’s agency-only receipts; compare totals only after measuring P’s direct giving and avoiding double counting in both systems.

### ESP511-R2-029

- **Location:** Module 12, 12.1, interpretation of shortfall, pp. 458–460
- **Category:** 1, 4
- **Severity:** medium
- **Description:** Funds allocated to poor/needy as a percentage of the aggregate shortfall are presented as relief. Transfers can exceed some households’ gaps, fail to reach intended recipients, or replace other support; gross allocation is not poverty-gap reduction.
- **Proposed fix:** Label 30.2% and 16.6% as allocation-to-estimated-gap ratios, not measured relief. A poverty-gap change requires household-level pre/post resources, actual receipts and a consistent threshold.

### ESP511-R2-030

- **Location:** Module 12, 12.2, Findex definition and bases, pp. 466–469; 12.4 pre2 p. 487
- **Category:** 1, 2, 4
- **Severity:** high
- **Description:** The central ownership indicator includes mobile money, but the lesson says the reasons question is given to everyone without that combined account and uses its complement as the denominator. The 2021 questionnaire FIN11 asks why there is no financial-institution account; the World Bank microdata codebook fin11e explicitly excludes mobile money accounts from this account definition. The questionnaire routes by FIN1/FIN2 before the mobile-money section, and derived ownership also includes additional respondents not screened into all questions. Thus the composed multiplication is internally valid only for aligned bases, not automatically for real Findex total-account ownership.
- **Proposed fix:** Use matching financial-institution-only indicator and the official FIN11E eligible denominator, with the survey weight and missing-answer convention. Distinguish combined account ownership (account) from account_fin and account_mob. Revise c1 and cumulative retrieval to specify the actual denominator. Sources: World Bank, 2021 Global Findex Questionnaire, pp. 1 and 5, https://thedocs.worldbank.org/en/doc/62b680b8e92d0f3631cfe82728b00a39-0050062022/original/Findex-2021-Questionnaire.pdf ; Microdata Codebook, pp. 2 and 7, https://thedocs.worldbank.org/en/doc/7f53eaea4402fbc7b985f127446c9192-0430062022/original/GlobalFindex2021-MicrodataCodebook.pdf .

### ESP511-R2-031

- **Location:** Module 12, 12.2, uncertainty and rank, pp. 467–469, 471–473
- **Category:** 1, 4
- **Severity:** medium
- **Description:** The Wald confidence intervals use a nominal count of 60 and rounded 22%, which corresponds to 13.2 individuals. This is fine as an approximate weighted estimate, but it is not an exact unweighted binomial count. Also overlapping individual 95% intervals are not a test of the difference. The lesson correctly warns they do not prove equality but still uses overlap to conclude the data do not clearly distinguish E and H.
- **Proposed fix:** Mark the table explicitly approximate, show the actual unweighted counts/weights in a real example, and introduce a direct difference interval. For E vs H using the stated independent samples, difference 2 points, SE ≈2.08 points, 95% interval ≈−2.1 to 6.1 points. For small subgroups demonstrate Wilson or design-based intervals.

### ESP511-R2-032

- **Location:** Module 12, 12.3, event study, pp. 479–480, c3
- **Category:** 1, 4
- **Severity:** high
- **Description:** The magnitude 6.4/1.01=6.34 is correct, but the text treats it as evidence of an extremely unlikely chance event without a distribution or sampling model. It divides the mean of three selected event statistics by the SD of individual non-event statistics in a separate series; that is not a standard error or calibrated test of the event mean. Serial correlation and seasonality also matter.
- **Proposed fix:** Describe 6.3 as a standardized descriptive magnitude only. Use a clearly specified null, a placebo-event distribution for means of three events, and explicit simulation inputs/seed before making a probability statement. Revise c3 explanation.

### ESP511-R2-033

- **Location:** Module 12, 12.3–12.4, capstone rival requirement, pp. 479, 488–489, 494
- **Category:** 4
- **Severity:** medium
- **Description:** The specification requires two named scholarly explanations; the lessons allow two self-framed alternatives if no named pair exists, yet tell learners to meet a rubric requiring two named views. The same plan can therefore be accepted in teaching and penalized in assessment.
- **Proposed fix:** Align the brief, rubric and examples: either require two genuinely attributed scholarly views, or allow clearly labelled analyst hypotheses with sources for each mechanism. No change to programme approval or self-paced delivery is needed.

### ESP511-R2-034

- **Location:** Module 12, 12.4, rubric sorting, p. 488, c1
- **Category:** 1, 4
- **Severity:** medium
- **Description:** The example says the deed made the administrator answerable to the judge, who reviewed accounts each year. A deed requiring annual review is not proof the judge actually reviewed accounts. This contradicts the course’s source distinction.
- **Proposed fix:** Use “the deed required the judge to review the accounts annually”; add a separate document-based statement of actual review only if evidence exists.

### ESP511-R2-035

- **Location:** Module 12, 12.4, retrieval q3, p. 493
- **Category:** 3, 4
- **Severity:** medium
- **Description:** The question explicitly calls the formula “Greif’s repeated-game model” although 5.3 presents this wage equation as a simplified course calculation. The arithmetic 67 is correct. This is a direct attribution error in the cumulative assessment, rather than the general simulation-source gap identified in Round 1.
- **Proposed fix:** Say “the course’s simplified illustration of Greif’s enforcement mechanism.” Retain 67 and the explicit invented-data warning.

## Totals

35 new findings: 0 critical, 9 high, 24 medium, 2 low.

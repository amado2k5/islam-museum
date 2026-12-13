# SSP410 — Round 2 review findings

**Course:** Historical mathematics: reckoning, algebra, geometry and trigonometry from the sources  
**Source:** `SSP410-review.pdf`, build dated 2026-12-12; comparison against `SSP410-review-findings.md` (Round 1).  
**Scope:** Lessons 3.3–12.4 only; new findings, not a re-review of 1.1–3.2.  

## Coverage and limitations — read before using this report

- **Full extracted-text reading:** lessons 3.3 and 3.4, including the instructional prose, worked examples, exercises and answers, model responses, review cards and source lists. Full reading does not mean every historical citation was checked against its original edition.
- **Selective deeper review only:** lessons 4.1–4.4, 5.1–5.4, 6.1–6.4, 7.1–7.4, 8.1–8.4, 9.1–9.4, 10.1–10.4, 11.1–11.4 and 12.1–12.4 (36 lessons). The complete PDF was accessible and its text was extracted; numerical answers, source lists and selected teaching passages, model answers and cards were screened. Particularly close checks were made in 4.4, 6.3, 7.3, 8.2–8.4, 9.1–9.3, 10.1–10.4 and 11.1–11.3. This is **not** a completed line-by-line reading of those 36 lessons, nor an exhaustive recomputation of every numerical statement or every answer key.
- **Not completed:** independent verification of every historical attribution, edition, date and manuscript witness, full numerical recomputation throughout all 38 lessons, and exhaustive boundary clearance. The external references below are targeted verification leads, not a claim to have collated every primary source. Findings are tied to the PDF’s lesson and internal section labels so that they can be located in the lesson source files. The extracted English review PDF does not establish how the actual interactive controls or accessible rendering behave on the live site.
- **Deduplication:** compared the findings with the actual Round 1 Markdown file. Recurring general problems already reported there are not repeated as separate findings. A new concrete mathematical error at a different location is included when its correction requires an additional specific change.
- **No finding is not clearance:** lessons without a new item remain subject to the coverage limitations above.

## Categories

1. Factual and mathematical accuracy; 2. bibliographic/date/name/number verification; 3. attribution and priority; 4. adult self-paced pedagogy, clarity and accessibility; 5. Sunni scholarly framing and religious boundaries. The four requested severity levels are used. High denotes a substantively false result, misleading source basis or important mathematical misconception; medium denotes a specific correction that affects reliability or learning; low denotes a local precision/editorial defect.

## Findings summary

**30 new findings:** 0 critical, 5 high, 21 medium, 4 low.

### SSP410-R2-001

- **Location:** 3.3 — Before you start, pre2, explanation
- **Category:** 4
- **Severity:** low
- **Description:** The items are presented in the order types 5, 6, 4, but the explanation says the lesson treats the second and third. It treats types 5 and 6, the first and second items.
- **Proposed fix:** Replace with “This lesson treats types 5 and 6.”

### SSP410-R2-002

- **Location:** 3.3 — The three cases, table; 3.4 — Five problems of the divided ten, problem one
- **Category:** 2, 3
- **Severity:** medium
- **Description:** The table labels the examples as composed in the author’s manner, and lesson 3.4 calls all five problems composed. Yet the equation square + 21 = 10 roots is the actual example explicitly attributed to al-Khwarizmi in lesson 3.3; the divided-ten product problem is its equivalent. The distinction between source problem and newly composed example is blurred.
- **Proposed fix:** Identify the 21/10 example as a historical example or adapted restatement, giving the corresponding Rosen passage. Label each remaining problem individually as sourced, adapted or newly composed after checking the edition.

### SSP410-R2-003

- **Location:** 3.4 — c1, classification of divided-ten problems
- **Category:** 1, 4
- **Severity:** medium
- **Description:** The product-30 question is keyed to “No solution” although the prompt asks which equation type it reduces to. It is type 5: x² + 30 = 10x. Solvability is a separate property.
- **Proposed fix:** Classify it as type 5; ask a separate question about existence of positive real solutions. Keep the discriminant/maximum-product explanation.

### SSP410-R2-004

- **Location:** 3.4 — Inheritance discussion immediately before the two invented estates
- **Category:** 2, 5
- **Severity:** medium
- **Description:** The sweeping claim that in every problem of al-Khwarizmi’s book the shares are givens is not demonstrated by the cited material. It risks reducing the historical inheritance section, which includes legal subject matter, to purely stipulated algebra. This is separate from Round 1’s concern about the fictional estate exercises themselves.
- **Proposed fix:** Restrict the statement to the invented course problems. Describe the historical inheritance section as containing legal and computational material; if claiming a specific share is stipulated rather than legally derived, cite that exact passage. Retain the explicit non-ruling boundary.

### SSP410-R2-005

- **Location:** 4.2 — Introduction, comparison with module 3
- **Category:** 1, 4
- **Severity:** low
- **Description:** The claim that every root taken in module 3 came out whole is contradicted by intermediate square roots: e.g. √6.25 = 2.5 in lesson 3.3 and √20.25 = 4.5 in lesson 3.1.
- **Proposed fix:** Say the principal answers in the selected examples were generally whole numbers, whereas some intermediate roots were fractional; distinguish rational and irrational roots.

### SSP410-R2-006

- **Location:** 4.2 — Difference-of-roots rule and explanation
- **Category:** 1, 4
- **Severity:** medium
- **Description:** A strict assertion that the sum of the radicands exceeds twice the square root of their product omits equality: A+B−2√(AB)=(√A−√B)², which vanishes when A=B.
- **Proposed fix:** State A,B≥0 and A+B≥2√(AB). For √A−√B=√(A+B−2√(AB)), also require A≥B; otherwise use a negative sign or absolute value as appropriate. Include the equal-radicand example.

### SSP410-R2-007

- **Location:** 4.2 — Numerical comparison for √18+√8 / multiples of √2, where 3 × 1.4142136 is printed
- **Category:** 1, 4
- **Severity:** low
- **Description:** The displayed product 3 × 1.4142136 is 4.2426408, not 4.2426407. The latter is the rounded value of 3√2 obtained before rounding √2.
- **Proposed fix:** Use the exact radical until final rounding, or show the product of the displayed approximation and explain the last-digit difference.

### SSP410-R2-008

- **Location:** 4.4 — Four-kind bird problem, computer check
- **Category:** 1, 4
- **Severity:** medium
- **Description:** The supplied program prints only len(found), so it cannot establish the claim that the script lists the same individual rows as the hand enumeration. Recounting gives 22 positive solutions and 26 nonnegative solutions, but agreement in counts alone is not agreement of solution sets.
- **Proposed fix:** Print the tuples, with their column order labelled, or compare the set of tuples with the independently generated hand table. Preserve the positive/nonnegative distinction.

### SSP410-R2-009

- **Location:** 4.4 — Opening explanation, free unknown and finite search
- **Category:** 1, 4
- **Severity:** medium
- **Description:** Two equations in three unknowns do not automatically leave exactly one free parameter: this needs consistency and two independent linear constraints. Integrality alone does not make a solution set finite. The bird problem is finite because nonnegative counts have a fixed total.
- **Proposed fix:** State the rank and consistency assumptions and explicitly bound each bird count between 0 and the fixed total (or 1 and the corresponding maximum in the all-positive version).

### SSP410-R2-010

- **Location:** 4.4 — q5, explanation of change from three to four kinds
- **Category:** 1, 4
- **Severity:** medium
- **Description:** The statement that adding a kind “multiplies the count” suggests a general multiplicative rule. No such rule follows from the constraints. Requiring a fourth kind to appear at least once can even eliminate all solutions if its price exceeds the total budget.
- **Proposed fix:** Say the extra variable can increase the number of feasible solutions in this particular example, but the count must be recomputed from the constraints.

### SSP410-R2-011

- **Location:** 5.2 — Polynomial verbal description, “two mals less a thing and four dirhams”
- **Category:** 1, 4
- **Severity:** medium
- **Description:** The verbal expression can mean 2x²−x−4, whereas the accompanying table treats the constant as +4. This is particularly problematic in a course that teaches fidelity to rhetorical expressions.
- **Proposed fix:** Use “two mals and four dirhams, less a thing” for 2x²−x+4, and keep the table and exercises consistent.

### SSP410-R2-012

- **Location:** 6.1 — Reduction of equations by division by the root or square
- **Category:** 1, 4
- **Severity:** medium
- **Description:** Dividing by the square lowers each exponent by two, not one as stated in the explanation that covers division by both the root and the square.
- **Proposed fix:** Distinguish division by x (one degree) from division by x² (two degrees). Explicitly restrict to x>0 in the historical setting; in modern algebra note that dividing by x or x² discards the possible zero root.

### SSP410-R2-013

- **Location:** 6.1 — Opening appraisal of Khayyam
- **Category:** 2, 3
- **Severity:** medium
- **Description:** The assertion that Khayyam had done more than anyone before him is a comparative historical superlative without a defined criterion or a specific scholarly attribution.
- **Proposed fix:** Replace with a documented, bounded claim about his systematic classification and conic constructions; cite the relevant introduction or named historical study rather than ranking mathematicians.

### SSP410-R2-014

- **Location:** 6.3 — Worked example steps 7–8; q3 explanation
- **Category:** 1, 4
- **Severity:** high
- **Description:** For x=1.6988, x³+3x=9.999003342272, not 10.000 to three decimal places. Its residual is −0.000996657728. The reference root is approximately 1.6988854898, not exactly 1.69889. Moreover the interpolated root rounds to 1.6988 at four decimal places and the reference root to 1.6989: they are within 0.0001 but do not round to the same four-place value.
- **Proposed fix:** Use the residual as the check, distinguish exact equation/root from numerical reference, and replace “agree to four decimal places” with “differ by less than 0.0001.” Set an explicit absolute-error criterion in the answer key.

### SSP410-R2-015

- **Location:** 6.3 — Worked example step 9, crossing angle
- **Category:** 1, 4
- **Severity:** high
- **Description:** The parabola is y=x²/p, so its derivative is 2x/p, not x/p. At the intersection of x³+3x=10 with p=√3 and q=10/3, the parabola slope is about 1.9617; the circle slope is (q−2x)/(2y)≈−0.01933. The acute crossing angle is approximately 64.10°, not 45°.
- **Proposed fix:** Recompute slopes using the actual equations, then use tan θ=|(m₁−m₂)/(1+m₁m₂)| and the acute angle. State that this is modern analysis, with degrees and an explicitly chosen scale.

### SSP410-R2-016

- **Location:** 7.3 — Numerical illustration of convergence of the tilted line
- **Category:** 1, 4
- **Severity:** high
- **Description:** The quantity 10−t cos30° is a signed perpendicular coordinate, not an unsigned distance for all t. After the tilted line crosses the reference line it is negative. The distance is |10−t cos30°|; at t=30 it is about 15.98, greater than the initial 10. The claim of decreasing distance for every point on the acute side is therefore false without a domain restriction.
- **Proposed fix:** Restrict the decreasing-distance statement to the segment before the intersection, 0≤t≤10/cos30°, or use signed distances with an explicit convention. Note that the numerical example itself assumes Euclidean geometry.

### SSP410-R2-017

- **Location:** 7.4 — Wallis and Saccheri; chronology table and transmission account
- **Category:** 2, 3
- **Severity:** medium
- **Description:** The lesson repeatedly dates Wallis’s lecture to 1651, published 1693. A historical study identifies Wallis’s parallel-postulate lecture as 11 July 1663; the 1651 date needs reconciliation rather than being repeated as certain. The exact date of a distinct presentation or manuscript, if intended, is not established by the lesson.
- **Proposed fix:** Check the precise event against Wallis’s text and the cited Rosenfeld passage; distinguish lecture date, any earlier study, and publication. See https://link.springer.com/article/10.1007/s00407-015-0173-9 and https://www.maths.ox.ac.uk/system/files/attachments/John%20Wallis.pdf . Mark the date unresolved until reconciled.

### SSP410-R2-018

- **Location:** 8.2 — Fixed-opening compass/cord discussion
- **Category:** 1, 4
- **Severity:** medium
- **Description:** A fixed-opening device does not guarantee that a cord cannot slip or that actual construction errors disappear. Cord tension, stretch, sag and pivot placement remain sources of error; the worked comparison models only one kind of radius drift.
- **Proposed fix:** Distinguish ideal geometric constraints from physical measuring errors. State the assumptions of a taut, nonstretching cord and stable pivots, and invite repeated written measurements with a tolerance.

### SSP410-R2-019

- **Location:** 8.3 — Side of the combined square, irrationality discussion and related review wording
- **Category:** 1, 4
- **Severity:** medium
- **Description:** The absolute length a√3 is not necessarily irrational: for a=√3, it equals 3. It is the ratio of new to original side that is always √3 (for a>0), and this ratio is irrational.
- **Proposed fix:** Say that the ratio is irrational; if the original side a is a nonzero rational number in the chosen units, its new side is irrational too. Correct any card that asserts an unconditional irrational absolute length.

### SSP410-R2-020

- **Location:** 8.4 — Motivation/application to astronomical triangles formed by stars
- **Category:** 1, 4
- **Severity:** medium
- **Description:** A triangle of directions on the celestial sphere is spherical, not a plane Euclidean triangle. The lesson risks implying that its plane generalisation of Pythagoras directly determines angular separations of stars.
- **Proposed fix:** Use an explicitly planar example, or specify a tangent-plane projection/small-angle approximation and its limitations. Reserve exact spherical calculations for SSP510.

### SSP410-R2-021

- **Location:** 9.1 — Worked example steps 1–3, chord 100° and sine 40°
- **Category:** 1, 4
- **Severity:** medium
- **Description:** 91;55,31 is exactly 91.925277777…; its half is 45.962638888…, which rounds to 45.9626 at four decimal places, not 45.9627. The printed value results from prematurely rounding 91.9253. Also 38;34,2 equals 38.567222222…, which rounds to 38.5672, not 38.5673 (the latter is the rounded exact modern 60sin40°). The cited short table does not actually provide the 40° row.
- **Proposed fix:** Convert and halve with exact fractions, then round once. Distinguish rounded source-table values from modern trig values and supply the missing sine-table row or state explicitly that it was computed for this example. Propagate the convention through the check.

### SSP410-R2-022

- **Location:** 9.2 — Before you start, pre1; gnomon examples, altitude 30°
- **Category:** 1, 4
- **Severity:** medium
- **Description:** The marked equality 30²+51.96²=3600 is false: the left side is 3599.8416. Separately, the explanation that the hypotenuse doubles because “the half-chord of 30 degrees is half the radius” confuses an arc with its half-angle. A half-chord of 30° is R sin15°, not R/2.
- **Proposed fix:** Use approximate equality for rounded values. Explain that the sine of 30° is the half-chord of 60° and equals R/2, giving hypotenuse 24 for the specified vertical side of 12.

### SSP410-R2-023

- **Location:** 9.3 — River-width worked example, steps 5–6
- **Category:** 1, 4
- **Severity:** medium
- **Description:** The two height expressions PT sin P and QT sin Q agree algebraically because PT and QT were both derived from the same sine rule, so their agreement does not independently verify the result. In the cosine-rule check, 93.96²=8828.4816 (8828.5 rounded to one decimal), not 8828.4; 2×112.74×93.96×cos57°≈11538.7775 (11538.8), not 11538.7. The resulting value is approximately 10000.0117.
- **Proposed fix:** Describe the paired heights as an internal consistency check. Keep the genuinely different cosine-rule or coordinate check with full intermediate precision, report the residual, and round only at the end.

### SSP410-R2-024

- **Location:** 10.3 — Accuracy criterion for polygon bounds, ninth sexagesimal place
- **Category:** 1, 4
- **Severity:** medium
- **Description:** A bracket narrower than one unit of the last retained place does not, by itself, prove correct rounding to that place: the bracket could straddle a rounding midpoint.
- **Proposed fix:** Distinguish interval width from rounding certification. For the claimed place count, demonstrate that both rigorously computed endpoints round to the same retained digits; alternatively give an explicitly bounded absolute error. Keep separate from the hair-width historical explanation.

### SSP410-R2-025

- **Location:** 10.4 — Sources and reading of al-Kashi’s chord-and-sine computation
- **Category:** 2, 3
- **Severity:** high
- **Description:** The source description does not adequately distinguish al-Kashi’s original treatise on chord and sine, whose original text is not known to survive, from later accounts/recensions that transmit the computation. A modern reconstructed iteration should not be treated as direct reading of an extant original without identifying the witness.
- **Proposed fix:** Identify the actual textual witness or recension and edition used (including Qadi Zada al-Rumi or Ali Qushji where appropriate), distinguish attribution of the result from attribution of individual computational steps, and identify the modern reconstruction. See Fateme Savadi, https://doi.org/10.12658/Nazariyat.11.1.M0248en and J. P. Hogendijk, https://www.jphogendijk.nl/samarkand.html .

### SSP410-R2-026

- **Location:** 10.4 — Triple-angle identity example, displayed precision
- **Category:** 1, 4
- **Severity:** low
- **Description:** The decimal strings 0.017452406437283513 and 0.052335956242943833 each have 18 digits after the decimal point, yet the explanation describes sixteen places. The printed values should not be treated as exact equality.
- **Proposed fix:** Specify whether the intended measure is decimal places or significant figures, give the precision actually printed, and use ≈. If sixteen decimal places are intended, round each accordingly.

### SSP410-R2-027

- **Location:** 11.1 — Search of n=1 to 399, text and source description
- **Category:** 1, 4
- **Severity:** medium
- **Description:** The statement that all three candidate numbers are prime only for n=2,4,7 among n=1,…,399 contradicts the lesson’s own table: n=1 gives 2,5,17, all prime. It is excluded for a different reason.
- **Proposed fix:** Say “among admissible n=2,…,399” (subject to the documented primality check). Distinguish primality from eligibility for Thabit’s rule; if n=1 is included in the search, report it separately as excluded.

### SSP410-R2-028

- **Location:** 11.3 — q6 model answer, generalisation from the centre of a 3×3 magic square
- **Category:** 1, 4
- **Severity:** high
- **Description:** The proof that the centre of a normal 3×3 magic square is 5 is valid, but its extension to every larger odd-order magic square is false. Four lines through the centre cover only 4n−3 distinct cells, not n² for n>3. Counterexample, normal 5×5 square (rows separated by /): 17 24 15 8 1 / 23 5 16 14 7 / 4 6 22 20 13 / 11 18 9 2 25 / 10 12 3 21 19. It uses 1–25 once each; every row, column and both main diagonals sum to 65, but the centre is 22, not 13.
- **Proposed fix:** Delete the universal conclusion. Keep the correct 3×3 proof; for larger orders, restrict a centre-equals-mean claim to specified constructions or associative squares with a proof. Use the counterexample as an optional written challenge.

### SSP410-R2-029

- **Location:** 11.3 — q7 model answer, 3×3 square with top-left 2
- **Category:** 1, 4
- **Severity:** medium
- **Description:** The explanation says the only remaining pair summing to 13 is 7 and 6. But 4 and 9 also sum to 13 and are available. The transpose of the given solution, 2 9 4 / 7 5 3 / 6 1 8, is another valid normal magic square with 2 at top-left.
- **Proposed fix:** Say “choose 7 and 6, or use 9 and 4 to obtain the transposed solution.” Ensure self-assessment accepts both valid grids and any equivalent correctly justified answer.

### SSP410-R2-030

- **Location:** 12.2 — Source list [katz] and Going further, Fibonacci and Latin West
- **Category:** 2, 3
- **Severity:** medium
- **Description:** The reference to “chapters on the Latin West where the sourcebook treats Fibonacci” is misleading: Katz’s Mathematics of Egypt, Mesopotamia, China, India, and Islam: A Sourcebook is organized around those five traditions, not a separate Latin West chapter. A claim about Fibonacci needs a specific relevant passage rather than an apparently nonexistent chapter.
- **Proposed fix:** Cite the actual Islam-chapter passage if it supports the claim, with author and page, or cite Sigler’s Liber Abaci translation and the relevant comparative scholarship. Check the contents of the volume against the reference: https://press.princeton.edu/books/paperback/9780691114859/the-mathematics-of-egypt-mesopotamia-china-india-and-islam .

## Boundary audit — limited to the reviewed material

The additional historical-inheritance framing concern is recorded above. The reviewed material generally labels invented estate calculations as stipulated mathematical exercises and separates historical and modern procedures. In the inspected passages no additional definite instance of a museum-voice fatwa, new authoritative religious interpretation, unattributed hadith grading, typed Qur’an verse or English verse rendering, or professional qualification claim was identified. No new zakat or qibla ruling was established by this pass. Round 1’s religious-boundary findings remain in force and have not been repeated here. This is not a full-course clearance of those boundaries; the selective coverage and unverified passages stated at the top still apply. No change to the self-paced, asynchronous, text-based, non-accredited programme design or its existing approval process is proposed.

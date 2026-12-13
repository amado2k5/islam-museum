# BRG006 — Mathematical literacy for the labs
## Round 2: additional findings only

**Review basis:** `BRG006-review.pdf` (131 pages, built 12 December 2026) and `BRG006-review-findings.md` (98 Round 1 findings). Page references below are 1-based PDF pages. Review date: 12 December 2026.

## Coverage and limitations

- **Full searchable-text second pass:** course specification, pp. 2–11, and all twenty lessons: 1.1–1.4 (pp. 12–35), 2.1–2.4 (pp. 36–59), 3.1–3.4 (pp. 60–83), 4.1–4.4 (pp. 84–107), and 5.1–5.4 (pp. 108–131). I revisited the teaching text, source blocks, worked examples, tables, prompts, keyed responses, distractor feedback, models, rubrics, summaries and cards. No lesson was restricted to a selected excerpt in this textual pass.
- **Still selective:** independent checking of external source passages, visual inspection of rendered pages, and mathematical checking of every individual occurrence of a number. The Round 1 report contains checkpoints, not a per-expression inventory of what was recomputed, so the exact set of previously unchecked expressions cannot be reconstructed. I therefore rechecked across all lessons rather than claiming a precise division between previously checked and unchecked expressions. I cannot honestly certify exhaustive independent recalculation of every printed numerical statement. I also cannot certify the live site, generators, lab tools, separate assessments, linked downstream courses or every cited edition from this PDF.
- **Numerical method:** rechecked the worked results, exercise feedback and keys using integer and rational arithmetic, and ran a supplementary exact-rational scan on the extracted text. The scanner parsed 667 adjacent equality pairs and produced 98 unequal candidates; these include deliberately wrong options, repeating decimals, broken line wraps, omitted operands in prose, part-count shorthand, and previously reported errors. These are scanner counts, not new defect counts; the scanner does not reliably parse every verbal calculation, unit-bearing expression, ratio, table or line-spanning formula. Context was checked rather than treating its output as a verdict.
- **Deduplication:** all 98 Round 1 findings were consulted. No repetition of the previously reported percentage equations, incorrect 2/7 comparison, incorrect 265° feedback, decimal rounding equalities, fraction equivalence exceptions, general ratio definition, missing diagrams, excess-share framing, shadow assumptions or graph interpolation errors is intended. New locations are not automatically new defects. Where a new issue is related to an older one, the distinct problem is identified below.

**Categories:** 1 = mathematical/factual accuracy; 2 = citations, dates, names and numbers; 3 = attribution; 4 = adult numeracy pedagogy and accessibility; 5 = Sunni scholarly framing and religious boundaries. Severity uses the same low/medium/high/critical scale as Round 1. Local teaching or assessment improvements are not presented as incorrect arithmetic.

## New findings

### BRG006-R2-001 — LOW

- **Location:** Module 1, lesson 1.1, pp. 12, 17; pre1, summary and first review card
- **Category:** 2 — terminology/source accuracy
- **Description:** The cited OpenStax convention distinguishes counting numbers (1, 2, 3, …) from whole numbers (0 together with the counting numbers). The lesson calls 0, 1, 2, … the counting numbers. The whole-number list is correct, but the source terminology is not followed. Conventions for natural numbers vary, so this is a consistency issue rather than a claim that zero is universally excluded from natural numbers.
- **Proposed fix:** Use “Whole numbers are zero and the positive counting numbers: 0, 1, 2, …” consistently. Cite OpenStax §1.1 [S1].
- **Severity:** low

### BRG006-R2-002 — MEDIUM

- **Location:** Module 1, lesson 1.1, pp. 12–13; pre1 distractor feedback
- **Category:** 1 — mathematical/factual accuracy
- **Description:** The feedback for 2.5 identifies a part after the decimal point as the reason it is not a whole number. That phrasing encourages judging a number by the presence of a decimal point rather than its value. For example, 12.0 and 12.00 are both whole numbers.
- **Proposed fix:** Say “2.5 has a nonzero fractional part (one half); it is not a whole number.” Include 12.0 as a contrasting example. This is distinct from the Round 1 notation/localization concern.
- **Severity:** medium

### BRG006-R2-003 — MEDIUM

- **Location:** Module 1, lesson 1.1, pp. 13, 17; four operations, summary
- **Category:** 1 — mathematical/factual accuracy
- **Description:** The statement that each operation can be undone by another and provides a check for any answer overlooks multiplication by zero: 6 × 0 = 0 cannot be reversed by dividing 0 by 0. Also, operations on whole numbers do not always return whole numbers: 3 − 5 = −2 and 5 ÷ 2 = 2.5. The text already uses decimal quotients later but does not establish this distinction. Round 1 addressed zero as a factor, not these operation properties.
- **Proposed fix:** State the inverse relationship with the nonzero-divisor restriction, and give a brief example that subtraction and division can leave the whole-number domain. For a zero product check the original factors, not a division by zero.
- **Severity:** medium

### BRG006-R2-004 — LOW

- **Location:** Module 1, lesson 1.1, p. 16, Your turn q5
- **Category:** 4 — assessment design
- **Description:** The order exercise demands comparison with the estimate before the reverse-operation check, although both occur after calculation and either order is mathematically valid. The lesson itself says checks can be made in either of two ways. A learner may be marked wrong for a sound checking sequence if the interactive order has only the printed answer.
- **Proposed fix:** Combine the last two items into “check with the estimate and the inverse operation,” or accept both orders. The live grading implementation has not been tested.
- **Severity:** low

### BRG006-R2-005 — MEDIUM

- **Location:** Module 1, lesson 1.4, pp. 32–35; non-whole results and Your turn
- **Category:** 4 — adult numeracy pedagogy
- **Description:** The only dedicated treatment of non-integer answers is the demonstration of 100/3; the independent answer-production problems all use conveniently divisible amounts (96, 75, 40 and 7,200). q5 gives the non-integer result 337.5 in its feedback rather than requiring the learner to calculate it. A learner can finish without independently producing an exact non-integer fraction or a rounded decimal. This is a practice gap separate from Round 1’s monetary rounding rule.
- **Proposed fix:** Add a short independent exercise: one eighth of 50 m = 6.25 m exactly; one third of 10 m = 10/3 m, approximately 3.33 m to two decimals. Ask which is exact and which is rounded, and accept exact fractions where appropriate.
- **Severity:** medium

### BRG006-R2-006 — LOW

- **Location:** Module 2, lesson 2.1, p. 40, Common mistakes
- **Category:** 1 — mathematical/factual accuracy
- **Description:** The correction says the product of denominators “works but gives larger numbers.” It may give exactly the LCM: 3 × 4 = 12 = LCM(3,4), an example the lesson itself provides. The earlier teaching paragraph is already appropriately qualified.
- **Proposed fix:** Change the correction to “The product is a common multiple, but can be larger than the least common multiple.”
- **Severity:** low

### BRG006-R2-007 — MEDIUM

- **Location:** Module 2, lesson 2.1, pp. 38, 40; c2 and q4
- **Category:** 4 — assessment design
- **Description:** c2 asks the learner to rewrite each fraction in twenty-fourths but supplies every conversion in the item text. q4 likewise supplies the converted values, so ordering can be completed by sorting the already-present numerators. Correct recognition does not demonstrate independent denominator conversion. This is a specific objective–assessment mismatch, not simply the shortage of promised practice counts in Round 1.
- **Proposed fix:** First ask the learner to enter the equivalent numerator for each fraction; only then display the converted forms for sorting/classification. Retain the current questions as scaffolded practice, with an unscaffolded counterpart.
- **Severity:** medium

### BRG006-R2-008 — MEDIUM

- **Location:** Module 2, lessons 2.3–2.4, pp. 49–58; examples, q5/q6 and worked models
- **Category:** 1 — mathematical notation/factual accuracy
- **Description:** The lesson repeatedly writes a fraction equal to a bare part count (e.g., p. 57 “1/8 = 6; 1/6 = 8” and p. 52 “1/2 = 12, 1/3 = 8”). These literal equalities are false. The intended allocations over 48 or 24 parts are correct, and the context normally makes the intended meaning clear. But the notation blurs the distinction between a share of the whole and the count of a chosen subdivision. Round 1’s missing-fraction finding (042) and percentage equalities (051) do not address these false share/count equations.
- **Proposed fix:** Write “1/8 = 6/48 → 6 of 48 parts” and “1/6 = 8/48 → 8 of 48 parts.” Alternatively use a labelled table with separate fraction, denominator and part-count columns. Apply this to all examples, feedback and model answers; never equate a fraction directly to the integer count.
- **Severity:** medium

### BRG006-R2-009 — MEDIUM

- **Location:** Module 2, lesson 2.3, p. 50 c2, p. 52 q3/q5; lesson 2.4, p. 54 pre1
- **Category:** 4 — assessment design
- **Description:** Several prompts ask how many parts the whole must/should be cut into without expressly asking for the smallest valid number. In c2, shares 1/2 and 1/3 are valid over 6, 12 or 24; shares 1/4 and 1/6 are valid over 12 or 24. Lesson 2.4 pre1 offers 48 alongside 24 for 1/8 and 1/6 and even acknowledges that 48 works. This is an ambiguity in the question contract distinct from Round 1’s unreduced-denominator rule and incorrect remainder distractor.
- **Proposed fix:** Ask explicitly for the least positive number of equal parts, or accept all mathematically valid multiples when minimality is not required. Retain the correct least values in the key.
- **Severity:** medium

### BRG006-R2-010 — LOW

- **Location:** Module 3, lesson 3.1, p. 64, Your turn q4
- **Category:** 4 — assessment design
- **Description:** The question asks what 600:400 simplifies to, but both 6:4 and 3:2 are valid simplifications; only the latter is simplest. The distractor says “6:4 only,” which is unnecessarily tricky, because the operation of simplifying need not be completed in one step (as taught in 1.3).
- **Proposed fix:** Ask “What is 600:400 in simplest whole-number form?” Keep 3:2 as the unique correct answer and explain that 6:4 is a correct intermediate equivalent ratio.
- **Severity:** low

### BRG006-R2-011 — MEDIUM

- **Location:** Module 3, lesson 3.2, p. 69, q5 boiling-pots item
- **Category:** 1 — mathematical/factual accuracy
- **Description:** The boiling-pots scenario is classified as not fitting a proportion because the rate changes with the number of pots. The description provides no heating model, equal pot volumes, heat-transfer assumptions or relationship between total and per-pot power. Under an idealized fixed total power shared equally among identical pots, the time to heat each to a given temperature can be directly proportional to the number of pots. The keyed assertion therefore is not determined by the information given.
- **Proposed fix:** Use a clearly specified nonproportional example (e.g., a taxi fare with a fixed start charge) or ask whether the relationship can be determined from the available information. If retaining the pots, say that a proportional model requires additional physical assumptions.
- **Severity:** medium

### BRG006-R2-012 — MEDIUM

- **Location:** Module 3, lesson 3.4, pp. 79–82; conversion table and practice
- **Category:** 4 — adult numeracy pedagogy
- **Description:** The lesson introduces the metric prefixes through a table of equalities but never shows how to select and use a conversion factor when the desired pair is not adjacent in the table. Learners are told only “multiply for smaller units,” which does not determine what to multiply by. Round 1 addressed units on quantities and the sequencing of speed/area, not the missing multi-step conversion strategy.
- **Proposed fix:** Show a two-step example: 2.4 km = 2,400 m = 240,000 cm, then the reverse check. Introduce a written factor with units (1,000 m per km) and ask learners to select the factor rather than memorize a separate rule for every pair. OpenStax §7.5 provides a suitable model [S2].
- **Severity:** medium

### BRG006-R2-013 — MEDIUM

- **Location:** Module 4, lesson 4.1, p. 86, Read the source: What it does not show; lesson 4.3, pp. 96–101
- **Category:** 4 — sequencing and internal reference
- **Description:** The text promises that drawing the eight-pointed pattern without a protractor comes in 4.3. That later lesson constructs an equilateral triangle and a six-fold division/hexagram, not an eight-fold division or octagram. Both constructions are individually valid, but the promised follow-up is absent. This is a specific incorrect cross-reference, separate from the missing-diagram issue.
- **Proposed fix:** Either say “Lesson 4.3 demonstrates the related six-fold construction,” or actually include an eight-fold construction using perpendicular diameters and bisection of the 90° central angles, with the every-third-vertex joining sequence.
- **Severity:** medium

### BRG006-R2-014 — MEDIUM

- **Location:** Module 4, lesson 4.2, pp. 92–93; regular-polygon formula and worked example
- **Category:** 4 — adult numeracy pedagogy
- **Description:** The general formula for an interior angle is introduced immediately after a special equilateral-triangle argument for the hexagon. The missing step is why the two base angles of each of the other centre triangles together equal one polygon corner. The pentagon “check” (three corners sum to 324°, four to 432°) demonstrates a tiling consequence but does not independently verify the computed 108°.
- **Proposed fix:** Explain that each centre triangle is isosceles, its base angles sum to 180° − the centre angle, and each polygon corner combines two equal base angles. Verify the pentagon separately: five centre triangles have 900° in total, subtract 360° at the centre to get 540°, then 540°/5 = 108°. Keep the tiling argument as an application, not the verification.
- **Severity:** medium

### BRG006-R2-015 — MEDIUM

- **Location:** Module 4, lesson 4.3, p. 97, The parts of a circle
- **Category:** 3 — historical attribution
- **Description:** The modern definition of a circle as the locus of points a fixed distance from a centre is correct, but the inline [euclid] attribution implies that Euclid uses that definition. In Heath’s Book I definitions 15–17, the circle is the plane figure enclosed by a boundary; the boundary is equidistant from the centre. The cited Proposition 1 is a construction rather than a definition. The modern circle/disk distinction should not be silently read into the ancient source.
- **Proposed fix:** Label the locus definition as modern; note briefly that Euclid describes the enclosed plane figure. Cite Book I definitions 15–17 separately from Proposition 1 [S3]. No change to the radius/diameter arithmetic is needed.
- **Severity:** medium

### BRG006-R2-016 — LOW

- **Location:** Module 4, lesson 4.3, p. 97, construction 1, step 3
- **Category:** 4 — clarity and accessibility
- **Description:** The instruction to choose the “upper” intersection assumes AB is horizontal. If the learner draws AB vertically, the intersections lie to the left and right and there need not be an upper one. Either intersection works geometrically.
- **Proposed fix:** Say “Choose either intersection and name it C; for the example diagram choose the one above AB if AB is horizontal.” Refer to AB as a nonzero line segment.
- **Severity:** low

### BRG006-R2-017 — MEDIUM

- **Location:** Module 4, lesson 4.4, pp. 104–107, shadow examples and review cards
- **Category:** 4 — practical measurement literacy
- **Description:** The lesson recognizes fuzzy shadow tips and other real measurement errors, yet all independent shadow questions use exact-looking values with tidy results. It never shows how reporting precision should reflect the quality of a measured input. Round 1 addressed the assumptions needed for the similar-triangle model; this is the separate problem of measurement precision under that model.
- **Proposed fix:** Add one explicitly approximate, ideal-ground example: a 1.0 m stick, shadow about 1.3 m, and tower shadow about 17 m give 17/1.3 ≈ 13.08 m; report about 13 m, not a falsely precise exact height. Explain that the actual uncertainty depends on measurement accuracy.
- **Severity:** medium

### BRG006-R2-018 — MEDIUM

- **Location:** Module 5, lesson 5.1, pp. 109–113; Table 1 and percentage work
- **Category:** 4 — data interpretation and transfer
- **Description:** The table has unequal row totals (100, 150 and 200), but no example distinguishes the overall percentage from the unweighted mean of the row percentages. This is a foreseeable error when the learner reaches the averages lesson. For this table, overall parchment share is 75/450 = 1/6 ≈ 16.7%, whereas the unweighted average of 40%, 16⅔% and 5% is 20.555…%. Neither number is a faulty calculation; they answer different questions.
- **Proposed fix:** Add a short comparison after lesson 5.3 introduces the mean. Ask for the percentage of all 450 manuscripts, using the total counts; explain that averaging group percentages gives equal weight to each century rather than each manuscript. No formal weighted-mean lesson is necessary.
- **Severity:** medium

### BRG006-R2-019 — MEDIUM

- **Location:** Module 5, lesson 5.2, p. 117, Your turn q3
- **Category:** 4 — assessment design
- **Description:** The matching block uses two equivalent target types for two category datasets (“bar chart” and “bar chart for subjects”) and two equivalent targets for time series (“line graph” and “line graph over days”). Matching the logically equivalent chart type to either appropriate dataset should be valid; the printed key instead implies a unique pairing based on wording. This may test reading the qualifier rather than selecting the chart type.
- **Proposed fix:** Use a classify exercise with exactly two categories (bar chart and line graph), permitting multiple datasets per category. Retain the four datasets and explanatory feedback. Live matching behavior remains untested.
- **Severity:** medium

### BRG006-R2-020 — MEDIUM

- **Location:** Module 5, lesson 5.3, pp. 120–125; the mean, c1, q1/q3/q6
- **Category:** 4 — adult numeracy pedagogy
- **Description:** All displayed mean calculations and independently keyed mean tasks yield whole-number averages. The beginner is not shown that an average of whole-number counts can itself be fractional and need not be an observed value. This is particularly relevant to interpreting social-science tables. The underlying mean calculations are correct.
- **Proposed fix:** Include a worked example with an exact non-integer mean: counts 1, 2, 2 and 4 give 9/4 = 2.25 items per person, although nobody has 2.25 items. Add an independent fractional-mean question and teach keeping the appropriate units.
- **Severity:** medium

### BRG006-R2-021 — LOW

- **Location:** Module 5, lesson 5.4, pp. 126, 131; sources and Going further
- **Category:** 2 — citation scope
- **Description:** The OpenStax review reference is limited to chapters 1–6 even though this cumulative lesson and unit also cover measurement (chapter 7) and planar geometry (chapter 9). The provided reading range therefore does not support all of the stated cumulative review topics. This is not a repeat of Round 1’s incorrect geometry section-number finding.
- **Proposed fix:** Add the specific measurement and planar geometry review sections (§7.5 and §9.3, with relevant chapter review problems) and point to the course’s own construction and graph practice for topics not adequately covered by OpenStax.
- **Severity:** low

## Round 2 outcome

**21 additional findings:** 0 critical, 0 high, 15 medium, 6 low. No new major wrong principal numeric answer was confirmed beyond the errors already recorded in Round 1. The newly identified fraction/part-count equalities are misleading notation rather than wrong allocations. Round 1 findings remain in force and are not reissued here.

## Religious and programme boundary recheck

Category 5 was actively checked in the second pass; no distinct new category-5 finding was confirmed. The Round 1 religious-framing findings remain applicable.

- **Qur’an:** no typed Arabic verse text or English verse rendering identified. The references to 4:11, 4:12 and 4:176 and the numerical fractions are not verse quotations.
- **Hadith:** no independently assigned hadith grade or hadith-based ruling identified. References to hadith books in fictional data are category labels.
- **Inheritance and zakat:** the worked numbers are hypothetical and the shares or percentage are stipulated. No additional personal ruling, actual-heir entitlement calculation, or new authoritative legal interpretation was identified. Retain the previously requested Sunni source attribution and correction of nominal-share overflow language. The proposed fixes above concern arithmetic, not allocation law.
- **Qibla and calendars:** qibla is mentioned as a context for angles; no actual direction or calendar calculation appears in this unit. No new defect identified.
- **Other views and Sunni frame:** no new sectarian assertion, invented school attribution or unlabelled competing doctrine identified.
- **Programme boundaries:** no new claim of accreditation, degree, diploma, credit, ijaza, licence or professional qualification identified. Recommendations are consistent with independent, text-based, asynchronous learning and the founder’s existing release process.

## Selected external checks for Round 2

These checks establish specific terminology and locators, not a full verification of every historical claim or cited edition.

- **S1:** OpenStax, *Prealgebra 2e*, [§1.1 Introduction to Whole Numbers](https://openstax.org/books/prealgebra-2e/pages/1-1-introduction-to-whole-numbers), distinguishes counting and whole numbers.
- **S2:** OpenStax, *Prealgebra 2e*, [§7.5 Systems of Measurement](https://openstax.org/books/prealgebra-2e/pages/7-5-systems-of-measurement), demonstrates unit conversion factors and multiple conversions; [§9.3 angle and triangle properties](https://openstax.org/books/prealgebra-2e/pages/9-3-use-properties-of-angles-triangles-and-the-pythagorean-theorem) supports the cumulative geometry review. The latter locator was already verified in Round 1.
- **S3:** Euclid, *Elements*, Book I, definitions 15–17, [Heath edition transcription, Trinity College Dublin](https://www.maths.tcd.ie/~dwilkins/Euclid/Elements_Heath1908/bk01_BookI/EuclidElementsBk01Definitions_Heath1908.php). Distinguishes the enclosed figure and its boundary.
- Additional checks did not establish a new bibliographic defect in the 2003 Hinz translation (see [CiNii library catalogue](https://ci.nii.ac.jp/ncid/BA73259608?l=en)), Berggren second-edition chapter structure ([Springer contents](https://link.springer.com/book/10.1007/978-1-4939-3780-6)), or OpenStax §5.5 ([Averages and Probability](https://openstax.org/books/prealgebra-2e/pages/5-5-averages-and-probability)). These are not findings. Specific passages in the complete historical books were not independently verified.

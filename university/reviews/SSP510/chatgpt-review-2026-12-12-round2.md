# SSP510 — Course quality review, Round 2 (new findings only)

**Course:** Astronomy and instruments: tables, timekeeping, the qibla and the astrolabe.  
**Reviewed materials:** SSP510-review.pdf (357 pages); SSP510-review-findings.md (Round 1, SSP510-001–085).  
**Requested range:** lessons 3.3–12.4 (38 lessons).

## Actual coverage and limitations

- **Read in detail across the full supplied lesson text:** 3.3, 3.4, 4.1, 4.2, 4.3 and 4.4 (including teaching text, exercises, source blocks, model answers and review cards; using the extracted PDF and the earlier visible text). This does not mean that every historical citation in these six lessons was verified against its primary edition.
- **Still selectively reviewed:** 5.1–5.4, 6.1–6.4, 7.1–7.4, 8.1–8.4, 9.1–9.4, 10.1–10.4, 11.1–11.4, 12.1–12.4. I extracted every lesson boundary and examined targeted teaching and numerical blocks, worked examples and selected assessments; I did not finish a full line-by-line review of every block in these 32 lessons. No later lesson is certified complete or error-free.
- **Mathematical audit:** independent recomputation of selected tables, worked examples and answers, including the eccentric equation, solar mean motions, seasonal and equal hours, approximate and exact altitude-based time, bearings, rete radii, sundial shadows and the final review problem. I did not verify every number in all 38 lessons. Some correct checks are recorded separately below and are not counted as findings.
- **Sources:** I checked selected public scholarly and library records; I did not have or collate every cited book/manuscript in full. An unresolved claim is described as such; lack of a locator is not proof of falsity. The PDF’s extracted text, not the live interactive course, is the basis of this review. I did not inspect every page image or test the website’s feedback mechanisms.
- **Deduplication:** I read the complete Round 1 findings and excluded the previously recorded defects (including missing source locators generally, synthetic historical tables, sign convention for the solar equation, polar limits of noon and daylight, qibla approximate-method limitations, Tusi couple rotating-frame error, and the already recorded juristic attribution issues). Where a new finding touches the same lesson, its specific defect is different. Related occurrences are grouped under one ID.
- **Categories:** (1) factual grounding; (2) accuracy of citations, names, dates, values or formulas; (3) attribution; (4) adult self-study/pedagogy; (5) Sunni scholarly framing and religious boundaries. Severity uses the same four-level scale as Round 1.

## Religious and scope boundary check

In the passages examined, I found no new instance of typed Qur’an verse text or English verse rendering, independent hadith grading, a new authoritative Qur’an interpretation, or a claim of qualification to set prayer times or qiblas for others. A text-wide keyword sweep supplemented the selective reading, but does not establish exhaustive compliance. Previously flagged categorical sighting language, prayer-time instructions, twilight/afternoon attributions and mosque-orientation terminology remain Round 1 issues; they are not repeated here. The new waqf/funding framing issue is recorded below. Mathematical exercises remain non-operational; no rulings or calendar decisions are proposed. The report does not change the programme’s non-accredited, asynchronous, self-paced, text-based design or its existing approval process.

**New findings:** 37 — 0 critical, 4 high, 26 medium, 7 low.

## New issues

### SSP510-R2-001 — 3.3 — worked example, step 6 and concluding paragraph

- **Location:** 3.3 — worked example, step 6 and concluding paragraph
- **Category:** 1, 2, 4
- **Severity:** medium
- **Description:** The 0.401° difference between equations at the same anomaly is described as the maximum error in Ptolemy’s placement of the Sun. The comparison holds anomaly fixed even though the lesson gives different apogees (65;30 and 82;17). At a shared mean longitude the anomalies are not equal; errors from mean motion and epoch are also excluded.
- **Proposed fix:** Describe 0.401° as the isolated difference at M=90°, not an upper bound on the difference of predicted solar longitudes. Add a same-mean-longitude comparison using both apogees and state which parameters are held constant. The two equations at M=90° are 2.385944° and 1.984664°.

### SSP510-R2-002 — 3.3 — comparison table, reading the table

- **Location:** 3.3 — comparison table, reading the table
- **Category:** 2, 4
- **Severity:** medium
- **Description:** The modern column gives a solar eccentricity in parts of 60 without explaining that the eccentric-circle displacement is approximately twice the Keplerian orbital eccentricity, not the modern eccentricity multiplied by 60. The modern maximum equation and historical model parameter are different kinds of quantity.
- **Proposed fix:** Label this as an equivalent eccentric-circle displacement (approximately 2e_orbit × 60), not the orbital eccentricity. Give the epoch and a modern orbital model for the comparison; compare equations of centre rather than presenting the two eccentricities as identical definitions.

### SSP510-R2-003 — 3.4 — Three devices; retrograde motion; diagram task

- **Location:** 3.4 — Three devices; retrograde motion; diagram task
- **Category:** 1, 4
- **Severity:** medium
- **Description:** The example depicts only a coplanar longitude model but calls the retrograde paths loops. A coplanar model can reproduce reversal in longitude; loops on the sky also require latitude variation. The diagram also has unspecified deferent and epicycle radii and cannot show a determinate speed reversal.
- **Proposed fix:** Label the diagram a two-dimensional longitude model. For a demonstrable reversal give an illustrative set of radii and relative speeds, compare successive geocentric longitudes, and distinguish actual two-dimensional sky tracks from reversal in longitude.

### SSP510-R2-004 — 4.2 — thirty-year cycle and counting days algorithm

- **Location:** 4.2 — thirty-year cycle and counting days algorithm
- **Category:** 2, 4
- **Severity:** medium
- **Description:** No input validation is supplied for the arithmetical dates. The procedure silently accepts day 30 in a 29-day month, day 31, or Dhu al-Hijja 30 in a common year. Such inputs return a plausible count for a different date.
- **Proposed fix:** Before counting, require positive integer year, month 1–12, and day 1 through the month length under the selected leap-year scheme. Add a rejected-date exercise (e.g., 30 Safar) and an accepted leap-month example. This is distinct from Round 1’s one-based-index problem.

### SSP510-R2-005 — 4.3 — interpolation between table entries

- **Location:** 4.3 — interpolation between table entries
- **Category:** 2, 4
- **Severity:** medium
- **Description:** The interpolation exercise reports the direct equation and an interpolated value differing by about 0.009°, but the examples and the comparison table do not tell learners consistently whether to use the printed 30-degree table or the direct calculation to meet a three-decimal answer key. These are different permissible methods with different precision.
- **Proposed fix:** For each problem specify lookup/interpolation or exact formula; supply both expected values and separate tolerances. For M=90.984°, direct q≈1.98556°; linear interpolation using the printed 1.985 and 1.749 gives ≈1.97726°. The latter should not be marked wrong when interpolation was requested.

### SSP510-R2-006 — 4.4 — The Samarqand catalogue, Accuracy; q6 model

- **Location:** 4.4 — The Samarqand catalogue, Accuracy; q6 model
- **Category:** 2, 3
- **Severity:** high
- **Description:** The claim that positions are generally accurate to about a quarter of a degree is not a sound quantitative description of the measured distributions. Verbunt and van Gent report longitude and latitude Gaussian widths of approximately 22 and 18 arcminutes for Ulugh Beg, exceeding 15 arcminutes, with broader tails.
- **Proposed fix:** Replace the vague quarter-degree claim with the published statistics, their fitting range and caveats; distinguish typical coordinate errors from total positional error. Source: F. Verbunt and R. H. van Gent, A&A 544, A31 (2012), https://doi.org/10.1051/0004-6361/201219596 . This is a distinct error from Round 1’s count of re-observed stars.

### SSP510-R2-007 — 4.4 — The Samarqand catalogue; q6; 10.2 result

- **Location:** 4.4 — The Samarqand catalogue; q6; 10.2 result
- **Category:** 3, 2
- **Severity:** medium
- **Description:** The account explains inherited positions but omits a different and important attribution: the catalogue’s magnitudes were inherited from al-Sufi rather than newly measured at Samarqand. Students could read fresh observations as applying to both coordinates and brightness.
- **Proposed fix:** State that the new observing programme primarily concerns positions; report inherited magnitudes and identify the text used for them. Verbunt and van Gent (2012), https://arxiv.org/abs/1206.0628 ; University of Utrecht catalogue overview https://webspace.science.uu.nl/~gent0113/ulughbeg/ulughbeg_star_catalogue.htm .

### SSP510-R2-008 — 4.4 — Using precession; c3; q4 and worked example instructions

- **Location:** 4.4 — Using precession; c3; q4 and worked example instructions
- **Category:** 2, 4
- **Severity:** medium
- **Description:** The longitude update omits reduction modulo 360 and does not specify a direction for backward propagation. A star at 350° advanced by 18;34 would be recorded as 368;34, outside the course’s longitude convention.
- **Proposed fix:** For the stated historical constant-rate approximation, use λ_new=(λ_old+rΔt) mod 360°, with signed elapsed years; give a wraparound example yielding 8;34°. Keep Round 1’s separate modern-precession limitations.

### SSP510-R2-009 — 5.1 — The hour angle and the time since rising; 5.2 pre2

- **Location:** 5.1 — The hour angle and the time since rising; 5.2 pre2
- **Category:** 1, 2, 4
- **Severity:** high
- **Description:** Hour angle is defined as the arc of the day-circle between the Sun and meridian. On a small circle of declination the physical arc length on a unit sphere is cos δ times the longitude/hour-angle sweep in radians. The formula H used by 5.2 is an angle at the celestial pole, or arc of the equator, not that small-circle length.
- **Proposed fix:** Define H as the signed angle between the local meridian and the body’s hour circle (equatorial arc), and rising-to-transit time as an hour-angle difference; distinguish sweep from small-circle arc length. Correct pre2 and historical terminology descriptions accordingly.

### SSP510-R2-010 — 5.1 — Worked example, steps 2–3 and winter comparison

- **Location:** 5.1 — Worked example, steps 2–3 and winter comparison
- **Category:** 2, 4
- **Severity:** low
- **Description:** The displayed multiplication 3×1.162=3.487 is not true for those rounded inputs (3.486). The intended 3.487 comes from retaining the unrounded 13.946/12. Similar intermediate-rounding ambiguity occurs in the winter calculation.
- **Proposed fix:** Write 3×(13.946/12)=3.4865≈3.487 hours; in winter use 3×(10.054/12)=2.5135≈2.514 hours. Keep guard digits in all later calculations and label rounded values.

### SSP510-R2-011 — 5.2 — The approximate rule; c3 explanation; q4, q6 and review cards

- **Location:** 5.2 — The approximate rule; c3 explanation; q4, q6 and review cards
- **Category:** 1, 4
- **Severity:** high
- **Description:** The teaching paragraph correctly recognizes the terrestrial equator as an additional case in which the approximate relation is exact, but c3 and the model answer say exact only when declination is zero. At φ=0, sin h=cos δ cos H and sin h0=cos δ, so sin h/sin h0=cos H and H0=90°, irrespective of nonzero δ in the model. Sunrise and noon are also exact endpoints by construction where defined.
- **Proposed fix:** Make the general exact cases consistent: δ=0 or φ=0 (for ordinary rising/setting); for a nondegenerate day the sunrise/noon endpoints agree regardless of intermediate errors. Include a new test at φ=0, δ=20°, and distinguish all-altitude equality from endpoint equality.

### SSP510-R2-012 — 5.2 — Time since sunrise, c2

- **Location:** 5.2 — Time since sunrise, c2
- **Category:** 4
- **Severity:** medium
- **Description:** The sequence teaches a morning time since sunrise, but its prompt does not specify morning. Even after the general branch correction in Round 1, the assessment needs a separate afternoon time-since-sunrise result: the text supplies time until sunset instead.
- **Proposed fix:** State morning in the existing c2. Add a separate afternoon item with signed H: t_since=(H0+H)/15 for H≥0, and t_until=(H0−H)/15. With the summer h=40 example the morning result is 3.23360 h, afternoon since sunrise is 10.71282 h, and afternoon until sunset is 3.23360 h. Use these as mathematical model checks only.

### SSP510-R2-013 — 5.4 — Why tables differ, point 3; worked example

- **Location:** 5.4 — Why tables differ, point 3; worked example
- **Category:** 1, 4
- **Severity:** medium
- **Description:** The lesson states changing latitude or obliquity changes declination and every time derived from it. Latitude does not change geocentric solar declination at fixed ecliptic longitude and obliquity; the latter has no effect at equinox. The worked example also implicitly assumes both twilight thresholds are reached.
- **Proposed fix:** Separate inputs: latitude affects altitude/hour angle, while obliquity affects declination for a given solar longitude. Qualify the dawn-angle comparison with the existence of both morning altitude crossings. If no crossing exists, the calculation is undefined under that model; do not suggest a juristic substitute.

### SSP510-R2-014 — 6.1 — Three quantities; distance claim and c1

- **Location:** 6.1 — Three quantities; distance claim and c1
- **Category:** 1, 2, 4
- **Severity:** medium
- **Description:** The stated triangle gives an angular central separation, but the text calls this the distance without distinguishing angular distance from distance in miles or kilometres. A great circle also has two possible directions between nonantipodal points.
- **Proposed fix:** Specify that the calculated bearing is the initial direction along the shorter great-circle arc in the spherical model; compute central separation d by the spherical cosine rule and length R_E d in radians only if an Earth radius is supplied. This is a mathematical convention, not a religious instruction.

### SSP510-R2-015 — 6.3 — Restating the modern exact method; q6 and worked example

- **Location:** 6.3 — Restating the modern exact method; q6 and worked example
- **Category:** 1, 4
- **Severity:** high
- **Description:** Even with atan2, the formula does not determine a unique bearing at coincident points or antipodes: both arguments are zero. The general exact method is taught to a worldwide audience without explicitly excluding these cases.
- **Proposed fix:** Normalize the longitude difference and add explicit domain checks for coincident and antipodal points (and specify the meridian reference at geographic poles). Return undefined/nonunique mathematical bearing, not a number or a religious prescription. Round 1’s analogous approximate-method limitation is not sufficient for the exact formula.

### SSP510-R2-016 — 6.4 — Misaligned mosques, Bonine sentence

- **Location:** 6.4 — Misaligned mosques, Bonine sentence
- **Category:** 2, 3
- **Severity:** medium
- **Description:** The claim about street plans aligned with the qibla reduces Bonine’s analysis to a single influence. His study explicitly considers terrain and the possibility that pre-existing street orientations influence mosque orientation; correlation does not demonstrate the direction of causation.
- **Proposed fix:** Present the finding as case-specific, with topography and urban chronology as alternative or coexisting explanations. Cite Bonine, Muqarnas 7 (1990), pp. 50–72, https://doi.org/10.2307/1523121 ; identify particular cities and evidence before making a causal statement.

### SSP510-R2-017 — 7.2 — Reading a plate, abjad notation and glossary exercise

- **Location:** 7.2 — Reading a plate, abjad notation and glossary exercise
- **Category:** 4
- **Severity:** medium
- **Description:** The lesson asks learners to read engraved latitude but explains only that letters have numerical values, without giving even the identity of the letter for 30 or a key for separating degrees, minutes, and hours. This is a distinct missing prerequisite, even if an image is later supplied as Round 1 requests.
- **Proposed fix:** Provide a small abjad key (e.g. ل=30, ج=3, ك=20), state regional variants and that additive letter values alone do not tell which quantity is degrees or minutes; show a labelled transcription with field separators and a worked decode from an identified instrument.

### SSP510-R2-018 — 7.4 — Azimuth lines and a check; task to add cardinal directions

- **Location:** 7.4 — Azimuth lines and a check; task to add cardinal directions
- **Category:** 4
- **Severity:** medium
- **Description:** The projected prime vertical is one whole circle, but the azimuth directions are semicircles: east and west must be distinguished on the visible arcs. Likewise the meridian carries two directions. At zenith azimuth is undefined. No instruction assigns the two halves or identifies the singularity.
- **Proposed fix:** Label the horizon east and west intersections, trace each visible branch to the zenith, and separately label the north and south meridian branches; state that the shared zenith has no unique azimuth. A text coordinate checklist can accompany the construction.

### SSP510-R2-019 — 8.1 — The ecliptic ring and Placing a star pointer; rete terminology

- **Location:** 8.1 — The ecliptic ring and Placing a star pointer; rete terminology
- **Category:** 1, 4
- **Severity:** low
- **Description:** The section repeatedly calls the ecliptic’s image “on the plate” and locates sign divisions there, although the previous module defines the fixed latitude plate and the rete as separate components. The circles are constructed with the same coordinate system but only the rete carries the rotating ecliptic and star pointers.
- **Proposed fix:** Say “in the projected plane of the rete” or “on the rete”; reserve plate for the fixed horizon/altitude grid. Identify the separate pieces before learners cut their model.

### SSP510-R2-020 — 8.2 — Setting the Sun’s place, calendar-scale note

- **Location:** 8.2 — Setting the Sun’s place, calendar-scale note
- **Category:** 1, 4
- **Severity:** medium
- **Description:** The claim that a calendar scale is made for one era and slowly drifts against the solar year omits the distinction between calendar systems and intercalation. A fixed date-to-longitude scale is approximate; drift is not an inevitable property of every calendar scheme at the same rate.
- **Proposed fix:** Identify the calendar used on the example instrument (e.g. Julian solar calendar where attested), its assumed epoch and leap-day handling; explain that the date-to-longitude mapping is approximate and may require a shift. Do not treat a lunar Hijri date scale as an equivalent annual solar scale.

### SSP510-R2-021 — 8.2 — Time at night

- **Location:** 8.2 — Time at night
- **Category:** 1, 4
- **Severity:** medium
- **Description:** A measured star altitude is described as sufficient to set the rete and read the Sun’s place below the horizon. A star may have two altitude crossings (rising and descending); a circumpolar star may not cross a selected altitude. The Sun’s place must also be established for the date.
- **Proposed fix:** Give a night example with a named or synthetic star, fixed coordinates/epoch, known date and explicit east/west branch, then check using H_star and H_sun=H_star+α_star−α_sun normalized appropriately. State when no solution or a tangent solution occurs.

### SSP510-R2-022 — 8.3 — Digits and feet, conversion; worked example step 5

- **Location:** 8.3 — Digits and feet, conversion; worked example step 5
- **Category:** 2, 4
- **Severity:** medium
- **Description:** The phrase “8 digits = 4.67 feet” equates physical units, although the calculation converts readings on two normalized shadow scales for the same ratio. It also ignores the mentioned 6.5-foot alternative.
- **Proposed fix:** Write “8/12 of a gnomon corresponds to 4⅔ on a 7-part scale”; on a 6.5-part scale it is 4⅓. These are equivalent ratios, not universal physical length conversion factors. Label each historical instrument’s scale denominator.

### SSP510-R2-023 — 8.4 — Before you start, pre2 distractor; 7.3 obliquity dependency

- **Location:** 8.4 — Before you start, pre2 distractor; 7.3 obliquity dependency
- **Category:** 1, 4
- **Severity:** low
- **Description:** The distractor explanation says the ecliptic’s shape on the plate is fixed by the obliquity, implying that changing star positions are the only relevant epoch-dependent feature. The course itself computes changes in projected ring radius/offset from historical obliquities.
- **Proposed fix:** Explain that changes in obliquity can change the ring geometry, whereas the star positions are a separate, usually stronger dating clue. Avoid suggesting a fixed obliquity over centuries.

### SSP510-R2-024 — 9.1 — The instrument, grid description

- **Location:** 9.1 — The instrument, grid description
- **Category:** 1, 4
- **Severity:** medium
- **Description:** A quarter-circle is described as having a square grid of 60 by 60, which can be read as a complete 60×60 square drawn on the instrument. The actual sine/cosine region is the quarter-disc and grid lines are clipped at its arc.
- **Proposed fix:** Specify a coordinate lattice in a quarter-disc: x≥0, y≥0, x²+y²≤60²; show how to draw each horizontal/vertical line until it meets the arc. This provides an unambiguous text construction distinct from the Round 1 tolerance issue.

### SSP510-R2-025 — 9.2 — Noon shadows in digits; c2

- **Location:** 9.2 — Noon shadows in digits; c2
- **Category:** 2, 4
- **Severity:** low
- **Description:** The summer solstice shadow in digits is printed as 1.34 for a 12-part gnomon. Using the stated obliquity exactly, cot(83°35′)×12=1.34955036, which rounds to 1.35 at two decimals. The 1.34 value results from rounding the gnomon-length shadow first.
- **Proposed fix:** Retain full precision: summer 1.35, equinox 6.93, winter 16.27 digits. Correct c2; alternatively report one decimal consistently.

### SSP510-R2-026 — 9.2 — The shape of the shadow path, other days

- **Location:** 9.2 — The shape of the shadow path, other days
- **Category:** 1, 4
- **Severity:** medium
- **Description:** The text says the intersection is a hyperbola at latitudes where the Sun rises and sets each day, without stating the nondegenerate latitude/declination condition or the ideal fixed-declination assumption. At a limiting grazing sunrise/sunset the conic is parabolic; in continuous daylight an ellipse (circle at the pole) can result, and in continuous darkness there is no observed track.
- **Proposed fix:** For a horizontal plane and fixed declination, distinguish |φ|+|δ|<90° (ordinary hyperbola for δ≠0), equality (limiting parabola), and >90° (ellipse in the corresponding continuous-daylight geometry, no observed shadow for continuous darkness); retain the equinox straight-line case away from the geographic poles. Add that declination changes slowly over a real day.

### SSP510-R2-027 — 9.3 — The afternoon curve, drawing instructions

- **Location:** 9.3 — The afternoon curve, drawing instructions
- **Category:** 4
- **Severity:** medium
- **Description:** Three seasonal points are supplied and learners are told to join them smoothly. Infinitely many curves pass through three points, so this does not construct or validate the intended historical curve between those dates.
- **Proposed fix:** Give a reproducible parameterized curve: for λ in 0,30,…,330 compute δ, then h0, shadow ratio, h_asr, H and A using the labelled mathematical convention; convert each shadow to signed x/y and plot. Add a tolerance check at an intermediate longitude. Treat it solely as a historical construction using a stated juristic parameter.

### SSP510-R2-028 — 9.4 — The celestial globe, example and mounting

- **Location:** 9.4 — The celestial globe, example and mounting
- **Category:** 1, 4
- **Severity:** medium
- **Description:** The mounting description presents a meridian ring and horizon ring as features of celestial globes without distinguishing those that survive with their original mountings from unmounted spheres or later supports. The lesson’s object inspection therefore risks inferring missing components as observed facts.
- **Proposed fix:** Differentiate the sphere’s engraved geometry from its optional mounting; record separately present, missing, restored and inferred parts. For the dated example give the catalogue’s actual mounting description and avoid assuming a mount is original.

### SSP510-R2-029 — 10.4 — pre2, third distractor explanation

- **Location:** 10.4 — pre2, third distractor explanation
- **Category:** 1, 4
- **Severity:** low
- **Description:** “No observatory lasted so long” (three centuries) is an unrestricted claim unsupported by the lesson, which examines selected medieval and early modern programmes. Later institutions cannot be ruled out by this timeline.
- **Proposed fix:** Say “Istanbul did not last three centuries; the reported interval is 1577–1580.” If comparing durations, define the selected sample and what counts as continuous institutional activity.

### SSP510-R2-030 — 10.4 — Endowment and patronage, legal explanation

- **Location:** 10.4 — Endowment and patronage, legal explanation
- **Category:** 2, 5
- **Severity:** medium
- **Description:** The lesson attributes the general explanation to Sayili but embeds anonymous legal claims about which purposes were lawful, and declares colleges and hospitals clearly lawful. This is not an attributed survey of Sunni jurisprudence on waqf. It also treats royal patronage and endowment as mutually exclusive in the exercise when a ruler can establish a waqf.
- **Proposed fix:** Explicitly frame the lawfulness argument as Sayili’s historical thesis; give named Sunni juristic sources for any legal qualification or omit it. Explain that a ruler may fund an endowed institution; classify funding mechanisms rather than mutually exclusive kinds of patrons. No judgement about lawful purposes in the museum’s voice.

### SSP510-R2-031 — 10.4 — Why most were short-lived, cost and completed-task explanations

- **Location:** 10.4 — Why most were short-lived, cost and completed-task explanations
- **Category:** 1, 2, 3
- **Severity:** medium
- **Description:** The lesson says large instruments and staff “produced no income” and unnamed historians propose that observatories ceased when tables were completed. The former is an absolute economic claim; the latter lacks a named proponent despite the instructions to attribute each explanation.
- **Proposed fix:** Say maintaining the observatories incurred costs and identify evidence for revenue arrangements in each case. Name a source supporting the completed-task hypothesis, or explicitly designate it a possible hypothesis for learners to test rather than an established attributed historical view.

### SSP510-R2-032 — 11.1 — Before you start, pre1 and pre2; 10.1 pre1; 12.3 pre1

- **Location:** 11.1 — Before you start, pre1 and pre2; 10.1 pre1; 12.3 pre1
- **Category:** 4
- **Severity:** low
- **Description:** Recall references misdirect learners: 11.1 calls both the epicycle and eccentric circle material “module 2”, though they are introduced in 3.2 and 3.4; 10.1 points to 2.1 for the obliquity definition (1.1/1.3); 12.3 points to 7.2 for the radius formula (7.1/7.3).
- **Proposed fix:** Correct the cross-references to the actual teaching lessons, including stable lesson identifiers or links.

### SSP510-R2-033 — 11.2 — Straight motion from circles, speed analogy

- **Location:** 11.2 — Straight motion from circles, speed analogy
- **Category:** 1, 4
- **Severity:** low
- **Description:** The exact sinusoidal motion is compared with a pendulum without qualification. An ordinary gravitational pendulum is only approximately simple harmonic at small angular amplitudes; the Tusi couple’s Cartesian displacement is exactly sinusoidal in the mathematical construction.
- **Proposed fix:** Say “like the small-angle approximation of a pendulum” or use the projection of uniform circular motion as the analogy. Keep x=R cos θ and the velocity relationship explicit.

### SSP510-R2-034 — 11.4 — The case for transmission, c2; Case for independent discovery

- **Location:** 11.4 — The case for transmission, c2; Case for independent discovery
- **Category:** 1, 4
- **Severity:** medium
- **Description:** The classification treats the absence of a manuscript known to have been read by Copernicus as positive evidence for independence. It is a gap in the documented route and does not logically establish independent discovery. The question conflates circumstantial evidence, counterargument and missing evidence.
- **Proposed fix:** Use separate categories for positive evidence, alternative explanation and missing documentation. Ask whether each observation discriminates between hypotheses and explain the role of preservation and attribution practices. Do not settle the historical debate.

### SSP510-R2-035 — 12.2 — Twelve statements and c1, refraction

- **Location:** 12.2 — Twelve statements and c1, refraction
- **Category:** 1, 4
- **Severity:** medium
- **Description:** Refraction near the horizon is assigned to the modern account as though the phenomenon itself belonged only to modern science. Historical astronomers, including Ptolemy in the Optics, discussed astronomical refraction; the approximate modern magnitude/model is what should be labelled modern.
- **Proposed fix:** Distinguish the historical recognition of the phenomenon from a modern quantitative atmospheric model. Use the fully specified modern estimate with its observational assumptions as the classification item, rather than the generic phrase “refraction near the horizon.”

### SSP510-R2-036 — 12.2 — Close and far values, c2 and q6 rubric

- **Location:** 12.2 — Close and far values, c2 and q6 rubric
- **Category:** 4
- **Severity:** medium
- **Description:** The classification uses “close” and “far” for different dimensions (year duration, arcminutes, lunar distance ratio) with no criterion, tolerance or error scale. The examples are reasonable contrasts, but a learner cannot apply these labels reproducibly to new values.
- **Proposed fix:** Define a comparison metric for each quantity (absolute and relative error, uncertainty, intended application), then ask learners to explain closeness rather than apply an unqualified binary label. Keep the existing arithmetic of the year comparison conditional on its stated modern reference.

### SSP510-R2-037 — 12.4 — final review, q6 prompt/model

- **Location:** 12.4 — final review, q6 prompt/model
- **Category:** 4
- **Severity:** medium
- **Description:** The rubric requires authors and dates for four modules and citations, but the provided response gives no date for the Module 5 material and no actual citation locators; the learner cannot tell what meets the stated criterion. Unlike the course-wide missing locator defect, this is a specific mismatch between the scoring criterion and the model response.
- **Proposed fix:** Revise the rubric to specify whether each module needs a dated example; provide one for each, including a dated muwaqqit or table for Module 5, with the applicable cited record. Mark each rubric criterion against the model answer.

## Selected numerical cross-checks (not new issues)

These checks establish internal mathematical consistency under the course’s stated assumptions, not historical authenticity. Angles are degrees; trigonometric functions use degrees, and full sexagesimal inputs are retained where available.

| Lesson | Independent check |
|---|---|
| 3.3 | For e=(2;4,45)/60, q at M=30,60,90,120,150,180 is 0.963714, 1.689682, 1.984664, 1.749231, 1.023334, 0; the listed table is correct to three decimals. |
| 4.2 | 354+354+355+354+354+177+17=1965 days under the stated leap-year scheme. |
| 4.3 | Mean longitude at n=9224.5, 9408.5, 9131.5 days is 12.564441°, 193.923563°, 280.899233° respectively. |
| 5.2 | At 30° N, δ=23°35′, h=20,40,60°, exact morning times since ideal sunrise 1.660193, 3.233600, 4.776183 h; approximate 1.559792, 3.122740, 4.697747 h. Winter h=20° gives exact 1.898482 and approximate 1.964842 h. |
| 6.4 | Using the two supplied coordinate pairs, Damascus model azimuths 150.629210° and 164.584915°; difference 13.955705°. |
| 8.1 | For R=65.46 mm and supplied modern declinations: Aldebaran 48.8724, Regulus 53.0368, Sirius 88.0135, Vega 31.3772, Altair 56.0367 mm. Listed values agree. |
| 9.3 | For the stated one-length historical parameter and latitude 30°, model H/15 (hours after transit): 3.588373, 3.454000, 2.792899 for summer, equinox and winter. Corresponding azimuths west of south: 95.8660°, 68.5293°, 41.6701°. The printed rounded values agree. |
| 12.4 | For φ=30°, δ=+10°, h=40°, H0=95.842972°, H=49.316895°, morning since sunrise=3.101738 h, until transit=3.287793 h. The given answers agree to rounding. |

**Remaining audit work:** full line-by-line reading of the 32 selectively reviewed lessons, exact edition/folio checks of each historical passage and parameter, and complete independent recomputation of all assessment answers remain unfinished. This is a supplementary Round 2 report, not an exhaustive validation of SSP510.

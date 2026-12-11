# SCI301 — Second-round course review

**Course:** History of science and mathematics in Islamic civilization  
**Source:** SCI301-review.pdf, 358 pages; round one: SCI301-course-review.md (99 findings).

## New findings by severity

| Severity | Count |
|---|---:|
| Critical | 0 |
| High | 9 |
| Medium | 58 |
| Low | 4 |
| **Total** | **71** |

## Scope and method

This second pass targets lessons 5.1–12.4, PDF pp. 135–358. I reopened the exact PDF and compared the numbered first report. Findings below are additions: where related to a first-round issue, the new defect is specified, rather than simply repeating the earlier recommendation. I extracted all 32 lesson texts, inspected teaching sections, worked examples, selected exercises and model answers, recomputed selected values, and performed targeted external source checks. I visually confirmed the formula-rendering defect on PDF p. 354. External links are specific supporting references or leads for checking, not evidence that all historical editions and manuscripts were independently collated. Historical attributions that are not independently resolved are marked as verification items; they are not accusations of fabrication.

Severity: high = significant factual, mathematical, safety or central learning defect; medium = material localized defect or verification gap; low = minor correction. No critical finding identified. Page ranges are PDF pages, not edition pages. A range is supplied for each lesson; the description identifies the relevant section. The free autonomous text-based structure and the existing course approval workflow are treated as fixed.

## Findings

## Module 5

### SCI301-R2-001 — Length versus angle

- **Location:** Module 5, Lesson 5.1, PDF pp. 135–141
- **Severity:** medium
- **Description:** The radius-of-sixty section calls a sine a number of degrees and minutes in the same units as the radius. A chord or sine is a length, not an angular measure; sexagesimal digits are a notation, not necessarily angular units.
- **Proposed fix:** Use length units and sexagesimal fractional places; reserve degrees, arcminutes and arcseconds for arcs/angles. This is distinct from R1-026's multiplication error.

### SCI301-R2-002 — Table-size claim

- **Location:** Module 5, Lesson 5.1, PDF pp. 135–141
- **Severity:** medium
- **Description:** The statement that sine tables need half as many entries for the same purpose lacks a specified interval and range. A chord table spanning 0–180° at 0.5° maps onto a sine table spanning 0–90° at 0.25°, with the same number of entries.
- **Proposed fix:** Compare grids at equal angular resolution or state that direct sine tables avoid repeated halving; remove the unqualified half-size claim.

### SCI301-R2-003 — Overstated universality

- **Location:** Module 5, Lesson 5.1, PDF pp. 135–141
- **Severity:** low
- **Description:** The phrase every calculation of the Almagest uses chords includes chronology and other arithmetic that need no chord. The objective is about trigonometric calculations.
- **Proposed fix:** Restrict to Ptolemy's trigonometric procedures; add a concrete reference to Almagest I.10–11 and a worked chord entry.

### SCI301-R2-004 — Misrounded sine in worked example

- **Location:** Module 5, Lesson 5.2, PDF pp. 142–148
- **Severity:** medium
- **Description:** Using 23°35′, sin ε = 0.4000824565, so sin δ = 0.2000412283, δ = 11.53936996° and historical radius-60 sine = 12.0024737 = 12;0,8.905 (about 12;0,9). The stated 12;0,22 is produced by prematurely rounding to 0.2001. Even the displayed 0.4001 × 0.5 is exactly 0.20005, a tie, not a precise value of 0.2001.
- **Proposed fix:** Carry guard digits; use 12;0,9 and δ≈11°32′22″ or explicitly show how coarse intermediate rounding changes the final sine. Keep the correct arcminute answer.

### SCI301-R2-005 — Wall shadow formula conditions

- **Location:** Module 5, Lesson 5.2, PDF pp. 142–148
- **Severity:** medium
- **Description:** The reversed shadow is stated to be length times tan h for a horizontal gnomon fixed to a wall, without specifying the wall's orientation relative to the solar azimuth. A general horizontal stick does not cast that simple vertical shadow on an arbitrary wall.
- **Proposed fix:** Specify a vertical wall perpendicular to the horizontal projection of the solar ray, with the rod normal to the wall; distinguish a projected shadow from the general sundial geometry.

### SCI301-R2-006 — Flattened priority dispute

- **Location:** Module 5, Lesson 5.2, PDF pp. 142–148
- **Severity:** medium
- **Description:** The account of al-Biruni's Maqalid treats all three claimants to the spherical sine theorem as equivalent without mentioning the attribution to Abu Nasr for its general form reported by al-Tusi, or distinguishing the right-triangle rule of four quantities and the general theorem.
- **Proposed fix:** Discuss the different formulations and the weight al-Biruni gave Abu Nasr, while retaining uncertainty. See Aydin Sayili, https://isamveri.org/pdfdrg/D000841K/1974/1974_SAYILIA3.pdf (p. 184, targeted excerpt), and https://www.iranicaonline.org/articles/hamed-bal-kezralkojandi/ . Do not grade a disputed first as settled.

### SCI301-R2-007 — Wrong cross-reference

- **Location:** Module 5, Lesson 5.2, PDF pp. 142–148
- **Severity:** low
- **Description:** The text says Module 6 returns to timekeeping; the course's dedicated timekeeping lesson is 7.2.
- **Proposed fix:** Change the reference to 7.2.

### SCI301-R2-008 — Unqualified exactness

- **Location:** Module 5, Lesson 5.3, PDF pp. 149–155
- **Severity:** medium
- **Description:** The lesson treats a spherical solution as exact when the inputs are exact, without specifying that exactness is relative to a spherical Earth and great-circle definition. A real oblate Earth is not represented exactly by that model.
- **Proposed fix:** State the geometric assumptions and distinguish historical exact spherical methods from geodesics on an ellipsoid; no operational prayer direction is needed.

### SCI301-R2-009 — Signed difference error

- **Location:** Module 5, Lesson 5.4, PDF pp. 156–162
- **Severity:** medium
- **Description:** Worked example step 5 states A−B≈6 minutes for A=113;0 and B=113;6. The signed difference is −6′; only its magnitude is 6′.
- **Proposed fix:** Use −6′ or explicitly label absolute difference; define signed differences and wrap angular differences consistently.

### SCI301-R2-010 — Sensitivity of a nonlinear bearing

- **Location:** Module 5, Lesson 5.4, PDF pp. 156–162
- **Severity:** medium
- **Description:** The single longitude substitution is presented as isolating its contribution, while latitude and longitude effects interact. At other coordinates the sensitivity can differ sharply; q2 says longitude errors pass almost one to one into qibla without qualification.
- **Proposed fix:** Keep the reported illustrative computations (113.0968°, 109.6000°, 106.5198°), but test each latitude separately, test both orders of substitution or report an interaction remainder, and restrict the near-one-to-one statement to this example.

### SCI301-R2-011 — Longitude diagnostic absolute

- **Location:** Module 5, Lesson 5.4, PDF pp. 156–162
- **Severity:** medium
- **Description:** Cloze q5 says longitude needs an event seen at two places, while the lesson itself gives route-distance methods as an alternative.
- **Proposed fix:** Revise to 'one astronomical method compares the local times of a shared event'; allow the alternative described in teaching.

## Module 6

### SCI301-R2-012 — Precision mistaken for accuracy

- **Location:** Module 6, Lesson 6.1, PDF pp. 163–169
- **Severity:** medium
- **Description:** The section on errors treats the close spread of reported 56–57 miles as evidence that surveyors were careful. The text has already said the reports differ by source, place and group; repeated or rounded reports are not independent repeat measurements and cannot quantify precision.
- **Proposed fix:** Distinguish transmission variation from independently observed repeats and report only the spread of textual values until the individual measurements are established.

### SCI301-R2-013 — Misleading conversion comparison

- **Location:** Module 6, Lesson 6.1, PDF pp. 163–169
- **Severity:** medium
- **Description:** After acknowledging measurement uncertainties, the lesson says the unit, not the measurement, decides the comparison. Both the measured number of miles and the historical unit determine the result. The spread in reports is also relevant.
- **Proposed fix:** Replace the either/or statement with an uncertainty calculation combining angular, distance, unit and witness uncertainty. Retain the conversion scenarios.

### SCI301-R2-014 — Unsubstantiated observation-error bound

- **Location:** Module 6, Lesson 6.2, PDF pp. 170–176
- **Severity:** medium
- **Description:** The dip description says a small instrument tilt or haze changes the reading by a minute or more, and calls the choice of a plain a way to make the horizon sharp. No tilt, haze, visibility or sighting data are specified.
- **Proposed fix:** Distinguish an illustrative perturbation from an instrument-accuracy estimate, and distinguish a visible terrain horizon from the ideal tangent horizon; do not infer the actual observing conditions.

### SCI301-R2-015 — Worked approximation arithmetic

- **Location:** Module 6, Lesson 6.3, PDF pp. 177–183
- **Severity:** low
- **Description:** For h=500 cubits and dip 31′, the full formula yields 12,297,297 cubits, not 12,290,000 at the displayed precision. At 30′ the full value is 13,130,809. The approximate decrease is 6.35%, so the qualitative conclusion stands.
- **Proposed fix:** Use approximately 12.30 million and 13.13 million or report consistently rounded values, with −6.35% change.

### SCI301-R2-016 — Sensitivity sign

- **Location:** Module 6, Lesson 6.3, PDF pp. 177–183
- **Severity:** medium
- **Description:** The small-angle explanation says a relative angle error is doubled in the radius; it omits the opposite sign of the inverse-square relationship.
- **Proposed fix:** Give ΔR/R≈Δh/h−2Δα/α for small changes, and note that finite positive and negative angle errors give asymmetric results.

### SCI301-R2-017 — Unsupported comparative instrument conclusion

- **Location:** Module 6, Lesson 6.4, PDF pp. 184–190
- **Severity:** medium
- **Description:** The statement that 0.1′ in dip matters more than many cubits of height is not quantitative. At 34′, 0.1′ changes R by about 0.59%, equivalent to only about 3.8 cubits out of 652.055; ten cubits have a larger effect.
- **Proposed fix:** Give equivalent perturbations in the two inputs and compare plausible measurement uncertainty, not raw units. Do not conclude the angle was necessarily the dominant actual uncertainty without evidence.

### SCI301-R2-018 — Error-cancellation inference

- **Location:** Module 6, Lesson 6.4, PDF pp. 184–190
- **Severity:** medium
- **Description:** A near-modern converted radius is called evidence of care in both measurements and the text suggests refraction and excess observed dip cancel. Agreement of one derived quantity cannot establish both measurements independently; uncertainties in height, refraction, topography, arithmetic and unit can offset.
- **Proposed fix:** Show alternative combinations yielding the same radius; label care as a historical inference rather than proof of measurement accuracy. Distinct from R1-057/060 (unit conversion/refraction coefficient).

### SCI301-R2-019 — Unbalanced five-minute error example

- **Location:** Module 6, Lesson 6.4, PDF pp. 184–190
- **Severity:** medium
- **Description:** The text says a five-minute dip error would give an Earth a third too large or too small. At 34′, the corresponding 29′ and 39′ produce roughly +37.5% and −24.0%, respectively.
- **Proposed fix:** Report asymmetric values and explain nonlinear inverse-square sensitivity instead of implying symmetric one-third errors.

### SCI301-R2-020 — Wrong module reference

- **Location:** Module 6, Lesson 6.4, PDF pp. 184–190
- **Severity:** low
- **Description:** Part 4c says Modules 8 to 10 use models of optics, medicine and machines. Module 9 is historical medicine without a deterministic medical simulation in the supplied lessons; module 7 has the rolling-circle lab.
- **Proposed fix:** Identify 7, 8 and 10 as the simulation modules and 9 as text comparison; do not imply a medical simulation unless present.

## Module 7

### SCI301-R2-021 — Star catalogue observation overstatement

- **Location:** Module 7, Lesson 7.1, PDF pp. 191–197
- **Severity:** medium
- **Description:** The Samarqand description says the roughly thousand star positions were newly observed. The catalogue includes 27 southern stars not observable there and copied from an earlier catalogue with precession correction; descriptions and magnitudes were also inherited.
- **Proposed fix:** Say that many positions were newly determined, with explicit exceptions; cite R. H. van Gent, https://webspace.science.uu.nl/~gent0113/ulughbeg/ulughbeg_star_catalogue.htm . Update q7's model and timeline descriptions.

### SCI301-R2-022 — Missing epoch position in algorithm

- **Location:** Module 7, Lesson 7.1, PDF pp. 191–197
- **Severity:** medium
- **Description:** Worked steps count elapsed days and add mean motions but never add the mean solar longitude at the epoch (the radix). A motion increment alone is not the solar longitude.
- **Proposed fix:** Include L_mean = L_epoch + n×elapsed time modulo 360°, with consistent epoch and units; explain sign of the correction. This is an algorithmic omission beyond R1-061's missing concrete dataset.

### SCI301-R2-023 — Precision versus instrument size

- **Location:** Module 7, Lesson 7.1, PDF pp. 191–197
- **Severity:** medium
- **Description:** The claim precision grows with size ignores alignment, division accuracy, stability, calibration, sight width and atmospheric effects. The 40 m arc arithmetic (11.64 mm per arcminute) is correct but gives scale, not measurement accuracy.
- **Proposed fix:** Label the linear graduation spacing as resolution potential; distinguish repeatability and accuracy and name other limiting factors.

### SCI301-R2-024 — Solar observing safety

- **Location:** Module 7, Lesson 7.2, PDF pp. 198–204
- **Severity:** high
- **Description:** The numbered instruction tells the learner to sight the sun with the alidade. Although historical and framed as an outline, it gives no warning against looking directly through the sights at the sun.
- **Proposed fix:** Say explicitly never to look at the sun directly or through instrument sights; describe the historical indirect shadow-alignment procedure with a diagram or use the displayed simulated astrolabe only. No live solar observation is required.

### SCI301-R2-025 — Time definition

- **Location:** Module 7, Lesson 7.2, PDF pp. 198–204
- **Severity:** medium
- **Description:** The rule converts 45° to three hours before noon but does not name local apparent solar time, distinguish equal from seasonal hours, or distinguish clock time. Later 10.2 discusses variable daylight hours.
- **Proposed fix:** Specify hour angle, local apparent noon and equal hours; note that civil time and unequal seasonal hours are different conventions.

### SCI301-R2-026 — Sundial survival

- **Location:** Module 7, Lesson 7.2, PDF pp. 198–204
- **Severity:** medium
- **Description:** The text says the original sundial is preserved in a museum in Damascus, implying a complete object. The museum's own record, drawing on King and Dizer, says fragments of the original survive and a later copy sits on the minaret.
- **Proposed fix:** Write 'surviving fragments of the original have been recorded in a Damascus museum garden; a nineteenth-century copy was installed on the minaret'; cite King/Dizer directly, with date of reported location. Cross-check https://islam.museum/en/invention/shatir-polar-sundial/ as a pointer, not independent confirmation.

### SCI301-R2-027 — Incorrect statement of the Urdi lemma

- **Location:** Module 7, Lesson 7.3, PDF pp. 205–211
- **Severity:** high
- **Description:** The lemma is taught and repeated in q7 as two equal lines turning at the same speed from points on a base whose endpoints remain parallel to the base. Equal speeds alone do not ensure equal appropriate angles: two arms with different starting phases provide a counterexample. The historical lemma concerns equal segments constructed on the same side of a base at equal corresponding or interior angles.
- **Proposed fix:** State the geometrical hypotheses and give a diagram/proof, including the required angular relation. See ISMI biography, quoting Kitab al-Hay'a p. 220, https://ismi.mpiwg-berlin.mpg.de/biography/Urdi_BEA.htm . Correct exercise keys and model answer.

### SCI301-R2-028 — Historical physical assumption stated as fact

- **Location:** Module 7, Lesson 7.3, PDF pp. 205–211
- **Severity:** medium
- **Description:** Worked step 5 says a real sphere cannot turn non-uniformly about its own centre. Real rotating bodies can accelerate; uniform celestial motion was a modeling premise in this historical tradition, not a general physical impossibility.
- **Proposed fix:** Write that a sphere restricted to uniform rotation under the accepted historical premise cannot realize the equant kinematics. Use the premise consistently in q6 and the common mistakes.

### SCI301-R2-029 — Exact equivalence of planetary predictions asserted

- **Location:** Module 7, Lesson 7.3–7.4, PDF pp. 205–218
- **Severity:** high
- **Description:** 7.3 says an equivalent effect is obtained from radial variation and 7.4 Part 3c says the couple reproduces the equant exactly with the same predictions. The standalone two-circle theorem does not establish equality of full planetary longitude, distance and latitude predictions for all phases; historically alternatives can approximate or modify Ptolemy's predictions.
- **Proposed fix:** Provide a named planetary model and compare its predicted positions across a cycle, or say that the devices were used to reproduce or approximate the relevant inequalities while removing nonuniform rotations. Distinguish the exact geometrical couple from astronomical equivalence.

### SCI301-R2-030 — Unreproducible hypocycloid classification

- **Location:** Module 7, Lesson 7.4, PDF pp. 212–218
- **Severity:** medium
- **Description:** The two non-1:2 radius runs are described qualitatively without time interval or angle convention. Both are rational-ratio hypocycloids; with r/R=9/20 or 3/10, closed traces require respectively 9 or 3 revolutions of the centre, and have respectively 20 or 10 cusp passages at distinct points. A short run need not resemble the given descriptions.
- **Proposed fix:** Specify x=(R−r)cos t+r cos((R−r)t/r), y=(R−r)sin t−r sin((R−r)t/r), t range and phase. Use closure and cusp count or a reproducible trace criterion rather than vague shape labels.

### SCI301-R2-031 — Contradictory simulation settings

- **Location:** Module 7, Lesson 7.4, PDF pp. 212–218
- **Severity:** medium
- **Description:** Part 1 says the simulation has two settings (R and r); Part 3b requires changing the marked point's distance from the centre. No input name, range or default is given for this third parameter.
- **Proposed fix:** Document the additional point-offset parameter and phase, or provide a manual vector calculation if not implemented. The ellipse equations given for offset 0.5 are correct.

### SCI301-R2-032 — Specific bibliographic records missing

- **Location:** Module 7, Lesson 7.4, PDF pp. 212–218
- **Severity:** medium
- **Description:** The lesson uses the [kennedy] label for the 1956 catalogue as well as two distinct articles. The articles—not the catalogue—support the planetary comparisons.
- **Proposed fix:** Separate references: Victor Roberts, 'The Solar and Lunar Theory of Ibn ash-Shatir: A Pre-Copernican Copernican Model,' Isis 48(4), 1957, 428–432; E. S. Kennedy and Victor Roberts, 'The Planetary Theory of Ibn al-Shatir,' Isis 50(3), 1959, 227–235, DOI 10.1086/348774. University of Michigan bibliography: https://www.early-astronomy-um.org/islamic_ibn-al-shatir.php .

### SCI301-R2-033 — Manuscript route not sufficiently identifiable

- **Location:** Module 7, Lesson 7.4, PDF pp. 212–218
- **Severity:** medium
- **Description:** Part 5 mentions a Byzantine Greek manuscript in the Vatican with a figure and links to astronomy in Constantinople, but gives neither a shelfmark nor folio. It also generalizes from manuscript circulation to possible access in Italy.
- **Proposed fix:** Give the Vatican catalogue record, exact folio, date and scholarly source, and distinguish the manuscript's existence from evidence of its location in Copernicus's time and any contact with him. Keep the route inferred unless verified.

## Module 8

### SCI301-R2-034 — Incorrect perpendicular-ray wording

- **Location:** Module 8, Lesson 8.1, PDF pp. 219–225
- **Severity:** high
- **Description:** The problem-of-too-many-rays paragraph says from each point of the object exactly one ray reaches a given point of the eye perpendicularly. The intended correspondence is the unique normal ray from a given object point to its corresponding point on the curved corneal surface; arbitrary points on the cornea do not receive that object's ray normally.
- **Proposed fix:** Rewrite and diagram the one-to-one correspondence and the normal toward the centre; distinguish Ibn al-Haytham's historical account from modern refraction and retinal imaging. See Sabra, DSB entry, https://mathshistory.st-andrews.ac.uk/DSB/Al-Haytham.pdf (targeted excerpt, p. 4).

### SCI301-R2-035 — Wrong book chapter for candle passage

- **Location:** Module 8, Lesson 8.2, PDF pp. 226–232
- **Severity:** high
- **Description:** The lesson places the several-candle experiment in Book I chapter 3, and 12.1 and 12.3 repeat that locator. The course's own museum record, citing Sabra's Arabic edition, locates the several candles in Book I chapter 6 (distinct from the straight-line tests).
- **Proposed fix:** Collate Sabra's English translation and Arabic edition chapter/paragraph numbers; correct the candle experiment to Book I chapter 6 if numbering agrees, distinguishing the earlier straight-ray passage. Museum pointer: https://islam.museum/en/invention/camera-obscura/ .

### SCI301-R2-036 — Restatement confused with directly reported observation

- **Location:** Module 8, Lesson 8.2, PDF pp. 226–232
- **Severity:** medium
- **Description:** The text presents the left-to-right reversal as an explicit observation reported by Ibn al-Haytham. The cited passage, as summarized in the museum's own record, describes each spot as aligned with its lamp and the aperture; explicit left/right order is the geometric consequence. The distinction matters because this is a source-reading exercise.
- **Proposed fix:** Supply the actual passage locator and report its wording accurately; mark reversal as a deduction unless the translation explicitly states it. Distinct from R1-067 about superposition.

### SCI301-R2-037 — Brightness contradiction

- **Location:** Module 8, Lesson 8.3, PDF pp. 233–239
- **Severity:** medium
- **Description:** Run 3 states that a larger aperture makes each spot brighter in total, but Sources of error says the simulation has no brightness law. Total collected flux and intensity per unit area are distinct, and ray count is not calibrated photometry.
- **Proposed fix:** Describe increased geometric throughput as a physical prediction under specified assumptions, not a simulated photometric observation; distinguish flux from illuminance and specify whether the model renders intensity.

### SCI301-R2-038 — Overlap does not imply indistinguishability

- **Location:** Module 8, Lesson 8.3, PDF pp. 233–239
- **Severity:** medium
- **Description:** The 30 cm aperture example has 45 cm spot width and 25 cm centre separation, hence overlap, but the claim the lamps can no longer be told apart is not guaranteed. Superposed spots can retain boundaries or intensity structure.
- **Proposed fix:** State that spots overlap geometrically and may be harder to distinguish; make perceptual resolution dependent on brightness, profile and detection criterion.

### SCI301-R2-039 — Unqualified claim that extended-image work came later

- **Location:** Module 8, Lesson 8.3, PDF pp. 233–239
- **Severity:** high
- **Description:** The lesson says use of the dark chamber to form images of extended scenes developed later, without acknowledging Ibn al-Haytham's own treatise on the shape of the eclipse. That work examines images of an extended luminous disk through an aperture. The narrow candle experiment is not all his camera-obscura research.
- **Proposed fix:** Mention Maqala fi surat al-kusuf separately, without attributing invention of photography or a modern camera. British Library records IO Islamic 461, ff. 8v–34r, https://searcharchives.bl.uk/catalog/040-002899875 and Or 5831, ff. 283v–285v, https://searcharchives.bl.uk/catalog/040-003378694 . Carry the distinction into 11.4.

### SCI301-R2-040 — Inapplicable cited translation

- **Location:** Module 8, Lesson 8.4, PDF pp. 240–246
- **Severity:** high
- **Description:** The Book VII refraction paragraph cites [sabra89], whose bibliography explicitly identifies it as Books I–III. It cannot directly substantiate the details of the copper apparatus in Book VII.
- **Proposed fix:** Replace with a Book VII edition or translation (and page/paragraph), using a verified secondary discussion where necessary. Do not cite the first three books as if they contain the seventh.

### SCI301-R2-041 — Manuscript titles and witnesses

- **Location:** Module 8, Lesson 8.4, PDF pp. 240–246
- **Severity:** medium
- **Description:** Ibn Sahl's treatise is given a single title Kitab al-harraqat without distinguishing the witnesses, and the text is said to have been published with a study in 1990 and 1993. Rashed's 1990 study identifies Damascus al-Zahiriyya 4871, 3 folios, and Tehran Milli 867, 51 folios; the former has a different title and the latter's title is in a later hand.
- **Proposed fix:** Record the witnesses, distinct titles and the nature of the reconstruction. Distinguish the 1990 article from the 1993 full edition; verify title-page details. See Rashed, 'A Pioneer in Anaclastics,' Isis 81 (1990), https://files.backyardbrains.com/retired/files/Rashed_1990_Ibn_Sahl.pdf (targeted excerpt).

### SCI301-R2-042 — Scaled rainbow model ignores glass

- **Location:** Module 8, Lesson 8.4, PDF pp. 240–246
- **Severity:** medium
- **Description:** The explanation says a water-filled glass sphere and raindrop have the same kind of transparent body and that size does not change ray paths. The glass introduces additional interfaces, and similarity in geometric optics requires matched refractive indices and geometry; wave effects also depend on scale.
- **Proposed fix:** State which ray effects the model illustrates and which extra interfaces/dispersion it does not reproduce. Distinguish geometric scaling from an exact physical replica; check the author's actual argument rather than attributing the modern idealization to him.

## Module 9

### SCI301-R2-043 — Different historical humoral frameworks collapsed

- **Location:** Module 9, Lesson 9.1, PDF pp. 247–253
- **Severity:** medium
- **Description:** The lesson treats all three named physicians as thinking within a single fixed framework. The later lesson shows Ibn al-Nafis rejecting elements of inherited anatomy and physiology; Galenic and Avicennian medical frameworks are not identical.
- **Proposed fix:** Identify the four-humour scheme as a broad inherited tradition, not a uniform theory held in every detail. Link specific departures and attribute claims to authors. Avoid treating religious identity as a medical doctrine.

### SCI301-R2-044 — Incorrect comparative symptom attribution

- **Location:** Module 9, Lesson 9.2, PDF pp. 254–260
- **Severity:** high
- **Description:** The signs table labels marked redness of the eyes and face as more typical of measles. Greenhill Chapter III §1 lists redness of cheeks and eyes among the warning signs and explicitly contrasts back pain with anxiety/nausea, but does not make that redness a comparative measles sign there.
- **Proposed fix:** Move redness to non-discriminating warning signs as presented in this passage, or provide another exact source for the comparative attribution. Correct any matching/card/model affected. This is a specific newly checked error, not R1-072's general citation/flattening finding. Text: https://classicslaunch.org/works/al-razi-treatise-on-smallpox-and-measles/read/ ; open edition: https://wellcomecollection.org/works/rj84n6fb .

### SCI301-R2-045 — Translation lineage reduced

- **Location:** Module 9, Lesson 9.2, PDF pp. 254–260
- **Severity:** medium
- **Description:** The lesson refers to Latin and later Greek translations without distinguishing the version used in the Greek translation or naming dates. The surviving Greek version (printed 1548), Channing's 1766 Latin and Stack's 1748 English were among Greenhill's comparison witnesses.
- **Proposed fix:** Add a documented translation/printing chain distinguishing medieval and early-modern editions. Greenhill's introduction and University of Iowa catalogue https://heirs.lib.uiowa.edu/record.php?id=62 identify comparison editions; confirm dates in the edition used, since catalogues differ on 1847/1848.

### SCI301-R2-046 — Incomplete three-column comparison

- **Location:** Module 9, Lesson 9.3, PDF pp. 261–267
- **Severity:** medium
- **Description:** The Canon teaches seven conditions, but the comparison table contains only five, omitting testing contrary conditions and matching drug strength to disease strength. The practice asks learners to compare the conditions, and q6 can reward partial treatment.
- **Proposed fix:** Supply all seven rows; explain which comparisons are only loose analogies, including disease/drug intensity and the distinction between humoral contraries and controlled comparisons.

### SCI301-R2-047 — Overgeneralized modern drug testing pathway

- **Location:** Module 9, Lesson 9.3, PDF pp. 261–267
- **Severity:** medium
- **Description:** The human-not-animal row says clinical phases after animal studies, as if all modern investigations require the same sequence. It also makes Ibn Sina's concern appear equivalent to a regulatory development pathway.
- **Proposed fix:** Use 'testing in the target population, subject to ethical and regulatory requirements; nonclinical evidence varies with product and study.' Keep the historical claim separate from a modern analogy.

### SCI301-R2-048 — Historical claim about Harvey needs distinction

- **Location:** Module 9, Lesson 9.4, PDF pp. 268–274
- **Severity:** medium
- **Description:** The lesson says Harvey drew on pulmonary transit, immediately after identifying Ibn al-Nafis's description. A reader may infer Harvey directly drew on Ibn al-Nafis, which the later section says is not established.
- **Proposed fix:** State that pulmonary transit forms part of Harvey's circuit; distinguish conceptual inclusion from documented textual influence, and cite Harvey's named predecessors if discussing transmission.

### SCI301-R2-049 — Pulmonary nourishment claim requires source correction

- **Location:** Module 9, Lesson 9.4, PDF pp. 268–274
- **Severity:** medium
- **Description:** The account says Ibn al-Nafis argued the lungs' own nourishment comes by other vessels so large pulmonary flow must have another purpose. This may conflate his famous statement about nourishment of the heart by vessels in the heart's substance with his description of pulmonary vessels. The text does not identify the passage.
- **Proposed fix:** Collate the translated anatomy commentary before retaining; identify the organ and vessel concerned in each passage and separate lung nourishment from coronary nourishment. Treat as an attribution verification item, not a demonstrated falsehood until the relevant text is checked.

## Module 10

### SCI301-R2-050 — Automatic control defined too narrowly

- **Location:** Module 10, Lesson 10.1, PDF pp. 275–281
- **Severity:** medium
- **Description:** The lesson defines automatic control solely as measuring state and correcting it and contrasts fixed sequences as no feedback. Open-loop control is also automatic control; not every automatic device is feedback controlled.
- **Proposed fix:** Define automatic operation/control, open-loop sequence and closed-loop feedback separately. Identify the self-filling basin as feedback and do not deny automatic control to a timed sequencer merely because feedback is absent.

### SCI301-R2-051 — Priority claims about extent

- **Location:** Module 10, Lesson 10.1, PDF pp. 275–281
- **Severity:** medium
- **Description:** The statement that the brothers used feedback more widely and inventively than any earlier known author is attributed broadly to Hill and then treated as documented. It requires a defined comparison corpus and criteria for more extensively or inventively.
- **Proposed fix:** Give Hill's exact comparison and examples, or replace with a limited claim that many described devices employ feedback or on-off mechanisms. Distinguish surviving descriptions from actual manufacture.

### SCI301-R2-052 — Elephant clock conflation

- **Location:** Module 10, Lesson 10.2, PDF pp. 282–288
- **Severity:** medium
- **Description:** After describing the generic constant-head reservoir, the lesson says the elephant clock shows the core inside an elephant, then describes a perforated sinking bowl that resets. The latter is not the same regulated constant-head flow mechanism.
- **Proposed fix:** Present these as different timing mechanisms and explain the sinking bowl's cycle separately, with its category/device number in Hill. Do not infer the bowl uses the regulator just described.

### SCI301-R2-053 — Reconstruction claim not reproducibly sourced

- **Location:** Module 10, Lesson 10.2, PDF pp. 282–288
- **Severity:** medium
- **Description:** The text gives a full-size water-raising machine built for a 1976 Science Museum exhibition as proof of constructability without identifying which device, catalogue, model maker or modern changes.
- **Proposed fix:** Identify the reconstruction and its museum record, date, device number and changes; distinguish successful modern reconstruction with inferred missing dimensions from proof the original description alone sufficed.

### SCI301-R2-054 — Hydrostatic weighing approximation unstated

- **Location:** Module 10, Lesson 10.3, PDF pp. 289–295
- **Severity:** medium
- **Description:** The formula A/(A−W) treats weight in air as weight in vacuum and the difference as pure water buoyancy. For precision work air buoyancy, suspension wire, meniscus and temperature matter.
- **Proposed fix:** State the ideal assumptions (negligible air buoyancy, fully immersed sample, no vessel contact, no bubbles); distinguish approximate classroom ratio from a corrected measurement and note what the historical apparatus accounted for.

### SCI301-R2-055 — Reference table incomplete for brass

- **Location:** Module 10, Lesson 10.4, PDF pp. 296–302
- **Severity:** medium
- **Description:** Part 3 explicitly instructs comparison for brass but the modern comparison table lists no brass row. A single modern brass density would also be misleading because composition varies.
- **Proposed fix:** Provide a brass row with a documented composition-specific range, or mark historical brass as not directly comparable unless composition is known; explain how to handle missing comparable values rather than penalizing the learner.

### SCI301-R2-056 — Modern values treated as ratios without reference temperature

- **Location:** Module 10, Lesson 10.4, PDF pp. 296–302
- **Severity:** medium
- **Description:** The table uses nominal density values (e.g. 19.32, 13.53) as multiples of water without specifying temperature or water density; relative density is not identical to density in g/cm³ except under an agreed approximation.
- **Proposed fix:** Use the cited CRC edition/table, specify material purity, temperature, reference water temperature and whether values are density or ratios, then compute consistent relative densities. Preserve the correct sample arithmetic (58.135, 35.183, 127.746 gold units under the stated model).

### SCI301-R2-057 — Alloy volume additivity not justified

- **Location:** Module 10, Lesson 10.4, PDF pp. 296–302
- **Severity:** medium
- **Description:** The linear interpolation of losses assumes volumes of the two constituent metals add, and the model answer mentions only that the alloy contains gold and silver. Real alloy volumes can differ from the sum of pure component volumes; density may not be a linear mass-fraction mixing law.
- **Proposed fix:** State ideal volume additivity explicitly, derive the loss formula from additive volume and mass, and report that the model estimates composition rather than measuring it uniquely. Distinct from R1-086 (unknown other constituents).

## Module 11

### SCI301-R2-058 — Inconsistent application of five-part grading

- **Location:** Module 11, Lesson 11.1, PDF pp. 303–309
- **Severity:** medium
- **Description:** The lesson insists each of five parts receives its own grade, then the q6 model supplies only three overall conclusions (existence, attempted glide, first). It does not grade 'when' or the source assertion separately.
- **Proposed fix:** Supply a five-row model with separate claims and grades, including date range and existence of the later report, then a composite assessment. Do not penalize learners for following the incomplete model.

### SCI301-R2-059 — Irrelevant comparator for earlier priority

- **Location:** Module 11, Lesson 11.1, PDF pp. 303–309
- **Severity:** medium
- **Description:** The evidence against 'first to fly' includes Eilmer of Malmesbury, explicitly dated to the eleventh century, two centuries after Ibn Firnas. A later attempt is not evidence of an earlier attempt; it illustrates other traditions only.
- **Proposed fix:** Explain that the first claim is not established by the surviving evidence; Eilmer is a later comparison, not a chronological counterexample. Add securely earlier material only if attested and comparable.

### SCI301-R2-060 — Pantegni presented as a full equivalent

- **Location:** Module 11, Lesson 11.2, PDF pp. 310–316
- **Severity:** medium
- **Description:** The documented cases table pairs al-Majusi's Kamil al-sina'a with Constantine's Pantegni without qualification. The Latin work is a mediated and incomplete/adapted translation tradition rather than simply a complete one-to-one version.
- **Proposed fix:** Specify which parts of the Arabic work Constantine translated/adapted, distinguish later completion and Stephen of Antioch's translation, and cite a specialist account of this textual transmission before claiming equivalence.

### SCI301-R2-061 — Absolute etymology-to-teacher inference

- **Location:** Module 11, Lesson 11.2, PDF pp. 310–316
- **Severity:** medium
- **Description:** The lesson says a borrowed technical word is evidence that a text or a teacher passed something on. Borrowings can travel through oral trade, multilingual intermediaries, derivative texts or multiple languages; a word does not prove transmission of the full scientific method.
- **Proposed fix:** Say a word is evidence of lexical transmission; require independent evidence for transmission of a technique, text or teacher. Provide one documented chain as an example.

### SCI301-R2-062 — Unsupported universal contrast with Greek timekeeping

- **Location:** Module 11, Lesson 11.3, PDF pp. 317–323
- **Severity:** medium
- **Description:** The Sabra section says new forms such as the science of timekeeping had no Greek counterpart. Greek astronomy had sundials, hour determination and calendrical computation; the distinct Islamic institutional and ritual application is not the absence of all earlier analogous practices.
- **Proposed fix:** Distinguish astronomical timekeeping generally from the historically specific ilm al-miqat and mosque office; qualify and attribute Sabra's interpretation.

### SCI301-R2-063 — Unmeasured comparative historical conclusion

- **Location:** Module 11, Lesson 11.3, PDF pp. 317–323
- **Severity:** medium
- **Description:** The claim that the relative position of sciences in Islamic lands and Europe changed between the sixteenth and eighteenth centuries is graded documented without defining the indicator, geographical populations, evidence series or meaning of relative position.
- **Proposed fix:** Present it as a broad historiographic assessment attributed to named scholars; choose explicit evidence indicators (e.g. publication, institutions, mathematical practice) and regional comparisons, or leave the general claim open. This adds a distinct flaw to R1-090, which concerned falsifying decline from continued work.

### SCI301-R2-064 — Photographic camera chronology

- **Location:** Module 11, Lesson 11.4, PDF pp. 324–330
- **Severity:** medium
- **Description:** The camera rewrite says the photographic camera depends on chemistry and lenses of the nineteenth century. Lenses and lens-equipped camera obscuras predate the nineteenth century, and pinhole photography does not require a lens.
- **Proposed fix:** Distinguish optical image formation, lens-equipped camera obscura, and nineteenth-century fixation of photographs by light-sensitive processes. Do not imply invention of lenses in that century.

### SCI301-R2-065 — Inconsistent grading vocabulary

- **Location:** Module 11, Lesson 11.4, PDF pp. 324–330
- **Severity:** medium
- **Description:** The workshop repeatedly uses 'overstated' in place of the four grades, and review 12.4's clinical-trial worked example gives Grade: Overstated, though it is not one of the course's grade categories.
- **Proposed fix:** Use 'unsupported as stated' where evidence contradicts or does not support the broad claim, with 'overstated' as explanatory wording; keep probable/possible/documented available for appropriately narrowed claims.

## Module 12

### SCI301-R2-066 — Determinism treated as reproducibility

- **Location:** Module 12, Lesson 12.1, PDF pp. 331–337
- **Severity:** medium
- **Description:** The opening says a deterministic model allows anyone to repeat a run because inputs produce the same outputs. Determinism alone does not provide access to the model, numerical convention, starting state or a specified executable procedure.
- **Proposed fix:** Distinguish deterministic behavior from reproducibility and teach the necessary information and accessible fallback. This is conceptual, beyond the report-field omission already listed in R1-098.

### SCI301-R2-067 — Choice of reference tolerance

- **Location:** Module 12, Lesson 12.1, PDF pp. 331–337
- **Severity:** medium
- **Description:** The lesson says a result given to minutes should agree to the minute. A rounded value to the nearest minute implies a half-minute interval, while a truncated value implies a different interval. Displayed precision does not establish uncertainty.
- **Proposed fix:** Define rounding/truncation convention, expected interval and numerical tolerance separately; record where the historical convention is unknown and test both plausible readings.

### SCI301-R2-068 — Approximation rejected without a tolerance rule

- **Location:** Module 12, Lesson 12.2, PDF pp. 338–344
- **Severity:** medium
- **Description:** The lesson treats 2.9999 for an exact root 3 as a faulty computation, blaming decimal arithmetic. An iterative solver may legitimately approximate within a declared tolerance; exact reproduction of the historical arithmetic, however, should yield 3.
- **Proposed fix:** Specify exact arithmetic for the historical example or a documented tolerance and rounding rule for numerical solvers; distinguish method fidelity from numerical output agreement. Do not call decimals inherently inaccurate.

### SCI301-R2-069 — Limits model overstates radius error

- **Location:** Module 12, Lesson 12.3, PDF pp. 345–351
- **Severity:** medium
- **Description:** The example says ignoring refraction means the radius from a given dip is not the true radius. The discrepancy applies when the dip is an observed refracted angle and all else equal, not to a geometric dip from the ideal model, and cancellation can occur.
- **Proposed fix:** Write that using refracted observed dip with the straight-ray model can bias R, generally upward under normal refraction, and agreement does not establish accuracy. Distinguish true-geometric input from measured angle.

### SCI301-R2-070 — Broken displayed quadratic formula

- **Location:** Module 12, Lesson 12.4, PDF pp. 352–358
- **Severity:** high
- **Description:** PDF p. 354 visibly renders the plus sign before c as a new bullet; the formula reads as a fragment √((b/2)² followed by a bullet c) − b/2. The c2 source block has the correct plus sign, so this is a confirmed rendering defect.
- **Proposed fix:** Use inline or display math with explicit grouping x=√((b/2)²+c)−b/2, escaping list syntax and keeping the equation together. Test both site rendering and exported PDF; provide an accessible linear expression.

### SCI301-R2-071 — Ambiguous timeline ordering by event type

- **Location:** Module 12, Lesson 12.4, PDF pp. 352–358
- **Severity:** medium
- **Description:** The timeline mixes dates of books, foundation dates, and death dates, then asks learners to infer scientific activity patterns from that ordering. A death date does not date a scientific contribution, and Bukhara/Ghazna and Samarqand are supplied as mapping targets without clear assignments for the listed works.
- **Proposed fix:** Label date type in each row and use event-specific dates or activity ranges for comparison. Provide a mapping key and uncertainty intervals for multiple places. Distinct from R1-099's missing names and answer leakage.

## Coverage and boundaries

All eight later modules and all 32 lesson files were reopened or extracted and considered for this pass; I focused particularly on teaching text, numerical worked examples and historical claims. I did not achieve a fully line-by-line, equally deep reading of every exercise, model answer, review card or source citation in all 32 lessons. In particular, the full question banks and model answers in Modules 8–12 were reviewed selectively, and the later historical lessons were not fully collated with their original texts. No live simulations were executed; the numerical checks are independent calculations, not observations of deployed software. This remains an incremental audit, not a certification or exhaustive review.

No new explicit fatwa, independent hadith grading or authoritative interpretation of scripture was identified in the material inspected. The first-round issues on prayer-time school attribution, waqf and the portrayal of al-Ghazali remain applicable. The historical and scientific explanations must remain attributed and separate from rulings, contemporary practice and scriptural interpretation.

**Was any lesson still reviewed only thinly? Yes, in respect of full exercise/answer-key and primary-source collation.** All 32 were considered, but I cannot honestly claim the requested line-by-line depth for each. In particular, 8.2, 9.1, 9.3, 9.4, 10.1, 10.2, 11.1–11.4 and 12.1–12.3 need fuller citation and question-bank checking. The first and second reports together are substantial but not exhaustive.

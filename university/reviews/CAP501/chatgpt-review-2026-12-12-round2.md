# CAP501 — Round 2 course review findings

**Course:** Capstone I: question, proposal and pilot (Year 5)  
**Input:** CAP501-review.pdf (English, 12 December 2026, 483 physical PDF pages)  
**Comparison baseline:** CAP501-review-findings.md (Round 1, CAP501-001–067)  
**New findings:** 45 (0 critical, 13 high, 29 medium, 3 low).

## Coverage and limitations — read first

This is a deeper but **not exhaustive** second pass. I reopened the original PDF and the actual Round 1 Markdown file and compared the descriptions to avoid repeating previously identified defects. I read the extracted text of lessons **3.3, 3.4, 4.1, 4.2 and 8.2** in full across the available excerpts (including the previously available beginning of 3.3 and the newly retrieved ending), including source lists, teaching, worked cases, exercises, answers, summaries and cards. I did not visually inspect every page. I reviewed **4.3–4.4, 5.1–5.4, 6.1–6.4, 7.1–7.4, 8.1, 8.3–8.4, 9.1–9.4, 10.1–10.4, 11.1–11.4 and 12.1–12.4 selectively**, with priority to model responses, numerical examples, rights/ethics and pilot/readiness records. Some of these received more attention than others; they must not be described as line-by-line complete. Lessons 1.1–3.2 were not re-reviewed in full because Round 1 already covered them in detail. The full file was available; the limitation was review depth, not missing PDF pages.

I also used automated scans across the target lessons for model answer lengths, numerical and licence wording and selected boundary terms. The scan is a discovery aid, not proof of absence of defects or of scriptural text. External verification was selective, particularly Creative Commons licensing; I did not inspect all cited editions or check every attribution against original texts. The PDF contains source-form exercises; the actual website, marking engine and CAP502 were not tested. Physical PDF page numbers and exercise IDs are used as locators. Invented examples explicitly labelled as invented are not treated as fake scholarship, but their arithmetic, reasoning and internal consistency must be correct. Some issues are improvement requests or conditional risks, not established legal violations.

Categories: **1** factual/evidential/methodological accuracy; **2** citations/names/dates/numbers/traceability; **3** attribution; **4** adult self-paced learning, ethics, safeguarding and accessibility; **5** Sunni scholarly framing and programme boundaries. Severities: critical, high, medium, low, consistent with Round 1. Related occurrences of one defect are grouped; specific new discrepancies are distinct from Round 1's broader findings.

## Boundary checks (Round 2)

- **Credentials:** no new positive claim of degree, diploma, credit, examined thesis, ijaza or licence identified in the material examined. The existing non-credential wording stands.
- **Qur’an:** the previously reported quotation instructions (CAP501-038, -049, -051, -057, -060, -066) are not repeated here. No new confirmed typed Qur’anic verse or English verse rendering was identified in the inspected passages. This is not full clearance; Arabic-script fragments, embedded quotations, translations and all exercise fields in the selectively reviewed lessons remain to be checked in detail.
- **Hadith, fatwas and interpretation:** no new instance of a learner issuing an authoritative hadith grading, an actual fatwa or a new authoritative religious interpretation was confirmed. The new Risala classification issue concerns historical attribution, not a new religious ruling. Existing Round 1 findings remain open. Keep named attribution and the descriptive museum voice in every format and pilot.
- **Autonomous delivery:** no proposal for a supervisor, compulsory external reader, instructor, audio/video or a new approval/release gate. Proposed checks use the existing course’s written self-study and documentation mechanisms. Existing Round 1 concerns about reader dependencies are not refiled.

## New findings

### CAP501-R2-001

- **Location:** 3.3 (pp. 118–123), annotation procedure, q6–q7 and checkpoint
- **Category:** 1,4
- **Severity:** medium
- **Description:** The workshop requires a claim/evidence/use annotation for every item, including the three items the q7 model knows only from catalogue records. Checking bibliographic metadata is not the same as reading an argument; the model cannot support a claim/evidence annotation for unseen material.
- **Proposed fix:** Use separate metadata-verification and reading-status fields. For unseen items, record only verified metadata, intended use and the access barrier; mark claim and evidence unknown. Carry this distinction into 3.4.

### CAP501-R2-002

- **Location:** 3.3 (pp. 119, 122–123), export procedure and q7
- **Category:** 1,4
- **Severity:** medium
- **Description:** RIS and BibTeX exports are presented as a way for the whole library to survive loss of the reference manager. They may omit attachments, notes, collections, tags or custom fields; they are not a complete tested backup.
- **Proposed fix:** Retain interoperable exports for citations, but separately back up the local reference-manager database and permitted attachments, or a plain-text/CSV annotation table. Test a restore/import and record which fields survive.

### CAP501-R2-003

- **Location:** 3.4 (p. 125; pp. 129, 132), definition of final bibliography and q2/cards
- **Category:** 1,4
- **Severity:** low
- **Description:** The statement that a final bibliography lists only what is cited is a style convention, not a universal definition. A works-cited list has that restriction; some bibliographies include consulted works not cited in the text.
- **Proposed fix:** Specify the convention for this course and distinguish works cited from broader consulted bibliography. Apply it consistently in the assessment package.

### CAP501-R2-004

- **Location:** 3.4 (pp. 127–131), priority scoring and q7
- **Category:** 4
- **Severity:** medium
- **Description:** The additive 0–2 scoring treats closeness, authority, disagreement, access and cost as exchangeable. A source essential to answering the question can be displaced by cheaper peripheral sources; an item not yet accessible can score highly without a fallback. The middle score is not defined and ties are not handled.
- **Proposed fix:** Separate essential-source/access checks from optional reading priority; define 0, 1 and 2, tie-breaking and the rule for inaccessible essential items. Show one fully scored example.

### CAP501-R2-005

- **Location:** 3.4 (pp. 129, 131), worked step 7 and q7 model
- **Category:** 1,4
- **Severity:** medium
- **Description:** 18 hours plus a quarter is 22.5 hours, not 22. The q7 margin-inclusive amounts are 10 + 8 + 5 + 4 + 1 + 4 + 30 = 62, not the stated 64. Its unrounded base total is 49 hours, giving 61.25 hours with a 25% margin.
- **Proposed fix:** Use an explicit rounding policy (round up for planning). Recalculate the example and separately identify all ten items; do not group items 7–10 when the rubric requires individual reasons and estimates.

### CAP501-R2-006

- **Location:** 3.4 (pp. 128, 131), constructed bibliography and reading plan
- **Category:** 4
- **Severity:** high
- **Description:** The model allocates 65 hours to the first ten readings, with no clear allocation between CAP501 and CAP502. These readings are presented as preparation for module 4, while CAP501 must also complete the other modules and assessments in 80 hours. Row 5 is already read with zero remaining hours, while q7 allocates three more hours without explanation.
- **Proposed fix:** Show a small, fully reconciled CAP501 reading plan and separate later CAP502 reading. Give remaining rather than sunk hours, and justify deliberate rereads. Fit required preparation to the remaining learning budget.

### CAP501-R2-007

- **Location:** 3.4 (p. 129), q1 status of an abstract-only article
- **Category:** 4
- **Severity:** low
- **Description:** An abstract-only record is classified as not yet seen even though a portion of the publication has been inspected. This collapses distinct evidence-access states; the option also refers to contents or conclusion as though articles always have both.
- **Proposed fix:** Use metadata only, abstract only, skimmed full text, and relevant full text read, or add a separate abstract-only flag. Never treat an abstract as verification of evidence.

### CAP501-R2-008

- **Location:** 3.4 (p. 131), checkpoint requiring at least one opposing study
- **Category:** 4
- **Severity:** medium
- **Description:** A learner must tick that at least one study takes a different view. A genuinely small or consensual literature may contain no located opposing study. Making opposition mandatory can reward contrived disagreement or invented citations.
- **Proposed fix:** Require a documented search for contrary evidence and disagreement, not the existence of a dissenting study. Permit none found with search limits, and seek contrary evidence in the sources where applicable.

### CAP501-R2-009

- **Location:** 4.1 (pp. 133–135, 140–141), reading method and pre1
- **Category:** 1,4
- **Severity:** medium
- **Description:** The lesson first requires reading the relevant parts, but then describes one arbitrarily selected middle passage as the step that turns summary into judgment. One example may not test the full argument; the generalization that abstracts state no evidence is also false for structured or informative abstracts.
- **Proposed fix:** Mark the evidence supporting each specific claim, read the relevant argument and source passages rather than a fixed middle passage, and flag all unexamined claims as provisional. Explain that abstracts may report evidence but rarely suffice to evaluate it.

### CAP501-R2-010

- **Location:** 4.1 (pp. 135–139), matrix row A, grouping, abstracts and q3
- **Category:** 1,3,4
- **Severity:** high
- **Description:** A reports five steps in a fixed textual order; the model assigns it a position that the order was fixed in practice. C compares written manuals and calls the order an ideal; that comparison cannot alone establish what happened in classrooms. A and C need not disagree: a fixed written order can be an ideal. The exercise teaches a stronger position than the stated finding supports.
- **Proposed fix:** Distinguish textual prescription, later textual reception and actual practice in separate columns. Attribute only the position actually stated; label an inference about practice untested unless supported by suitable evidence. Rewrite the grouping and q3 accordingly.

### CAP501-R2-011

- **Location:** 4.1 (pp. 137–140), abstract F and worked gap statement
- **Category:** 1,4
- **Severity:** medium
- **Description:** The model asserts that A and D relied on a misreading corrected by F. D uses an edition from A’s period, not necessarily the identical edition or reading; F is said to identify a misreading, but its correction is not verified. The lesson changes a reported editorial claim into established fact.
- **Proposed fix:** Say F proposes a different reading; check whether A/D actually used the affected reading and whether the variant changes their conclusions. Record the edition and apparatus locator and keep the claim conditional.

### CAP501-R2-012

- **Location:** 4.1 (p. 139), q6 model matrix
- **Category:** 4
- **Severity:** medium
- **Description:** The third row (item 12) gives only the nature of the edition and finding. It omits the explicit question, sources field, method, limits and position or not-applicable markers, contrary to the seven-column exercise rubric.
- **Proposed fix:** Provide three complete rows including not stated/not applicable where appropriate, with edition-specific identifiers and author limits separated from learner notes.

### CAP501-R2-013

- **Location:** 4.2 (p. 145), attribution of methodological relationship
- **Category:** 1,3
- **Severity:** medium
- **Description:** The statement that Ibn Khaldun’s taxonomy is the premodern ancestor of Booth and colleagues’ advice implies a historical intellectual lineage. The lesson gives no evidence of transmission, influence or citation between the authors.
- **Proposed fix:** Say that the two approaches offer an analogous way to articulate contribution; do not claim ancestry or influence unless supported by documented evidence.

### CAP501-R2-014

- **Location:** 4.2 (pp. 144–148), five published works and q6
- **Category:** 2,4
- **Severity:** medium
- **Description:** The heading promises five published works, but the fifth is a hypothetical critical edition. The q6 model also asks for three named published works and gives an unnamed modern edition as its third. It does not demonstrate the requested skill.
- **Proposed fix:** Retitle as four real works and one constructed example, or provide a fifth verified publication with edition/editor details. Give three actual identifiable works in q6.

### CAP501-R2-015

- **Location:** 4.2 (pp. 144–145), Risala classification and c2
- **Category:** 1,3,5
- **Severity:** medium
- **Description:** The prose distinguishes earliest surviving systematic work from earlier discussions, yet c2 marks invention as the single answer and says it opened the discipline. Earliest surviving evidence does not establish the first historical treatment. A Sunni scholarly account can recognize al-Shafi‘i’s foundational role without erasing earlier legal reasoning.
- **Proposed fix:** Use foundational early systematic formulation as the description; label invention an illustrative classification and allow arrange/systematize with a reason. Cite a specific study and the relevant edition of the Risala. Do not imply earlier usul reasoning did not exist.

### CAP501-R2-016

- **Location:** 5.1 (p. 173), Edition B, What it does not show
- **Category:** 1,4
- **Severity:** medium
- **Description:** The text says a reprint with an unstated manuscript basis cannot be cited as evidence. A reprint can be primary evidence for its own printed wording, chapter arrangement or reception; the unknown editorial basis limits claims about an earlier text, not every evidential use.
- **Proposed fix:** Distinguish the research question from the source’s status. Record the unknown derivation, cite the actual reprint if its printed features matter and avoid treating it as independent evidence for the author’s original text.

### CAP501-R2-017

- **Location:** 5.1 (p. 175), q4 cloze
- **Category:** 4
- **Severity:** low
- **Description:** The response syntax {{claim|question}} gives two possible words, but the bank includes claim only. It is unclear whether the interface accepts the alternate token or renders the separator literally; this is a source-level assessment inconsistency, not a verified live UI bug.
- **Proposed fix:** Use one bank-compatible expected answer or explicitly implement and test accepted alternatives using the established exercise schema.

### CAP501-R2-018

- **Location:** 5.2 (p. 182), constructed catalogue description
- **Category:** 1,4
- **Severity:** medium
- **Description:** The model declares a 112-folio manuscript complete except the last folio, yet reports an ownership note on folio 112 verso and digital images of all folios. It does not distinguish the missing final textual leaf from the final surviving leaf. The provenance note also does not in itself establish a continuous chain of custody.
- **Proposed fix:** Say 112 surviving folios, ending defective; indicate whether the last original leaf is missing, and give the note on the last surviving leaf. Separate observed ownership evidence from inferred provenance and unrecorded intervals.

### CAP501-R2-019

- **Location:** 6.3 (p. 233), worked example step 8
- **Category:** 1,4
- **Severity:** medium
- **Description:** The transcription estimate uses 28 minutes per folio and scales to thirty folios, without clarifying whether the measured unit is one folio side or both recto and verso. A confusion between folio and page can double the planned work.
- **Proposed fix:** Define the unit explicitly, record recto/verso count and average lines per side, and compute from the actual number of sides to transcribe. Include the checking time for the same unit.

### CAP501-R2-020

- **Location:** 7.1 (pp. 251, 254), disconfirming result and q7 model
- **Category:** 1,4
- **Severity:** high
- **Description:** The region-Z underrepresentation hypothesis is said to fail only when its share is within five percentage points of region Y in every qualifying century. A reversal (Z exceeds Y by more than five points) would not satisfy that test even though it contradicts underrepresentation. Also specify whether the claim concerns every century or an aggregate.
- **Proposed fix:** Define a directional contrast, e.g. pY minus pZ, and state a meaningful threshold before analysis. A reversal must count against the directional hypothesis. Report per-century denominators and missingness, and distinguish mixed findings from evidence for an all-centuries claim.

### CAP501-R2-021

- **Location:** 7.1 (p. 251), small-count rule
- **Category:** 1,4
- **Severity:** medium
- **Description:** The example suppresses every percentage for a century with fewer than 20 entries. This is a possible presentation rule but not a statistical guarantee that shares above 20 are informative. Suppression could conceal the sparse periods or change the story.
- **Proposed fix:** Report raw counts and denominators for all periods, marking small-denominator estimates as unstable. State why the chosen reporting threshold is appropriate and do not generalize beyond the dictionary.

### CAP501-R2-022

- **Location:** 7.1 (p. 251), random draw and reproducibility
- **Category:** 1,4
- **Severity:** medium
- **Description:** The number 17 is recorded as though a seed alone fixes a spreadsheet random draw. Spreadsheet random functions may recalculate, may not expose seed control, and results depend on the algorithm, input order and tool version.
- **Proposed fix:** Persist the sampled row IDs, input version, sampling algorithm and code or formula; where possible record a controllable seed and generator. Check the selected IDs after rerunning.

### CAP501-R2-023

- **Location:** 8.2 (pp. 296–297, 301–303), permission table, q1 and q6
- **Category:** 1,4
- **Severity:** high
- **Description:** The lesson acknowledges jurisdiction and fair practice, but the marked answers tell learners they may quote briefly with citation from a protected edition or translation, without verifying that the applicable exception covers the particular use. Brevity and citation alone do not create a universal right to quote.
- **Proposed fix:** Make each correct answer conditional on the relevant local exception or licence, purpose and justified extent; otherwise use a lawful alternative or paraphrase with attribution. Distinguish a conservative programme practice from legal permission. See Berne Convention art. 10, https://www.wipo.int/treaties/en/ip/berne/.

### CAP501-R2-024

- **Location:** 8.2 (pp. 298, 303), licence table and review cards
- **Category:** 1,2,4
- **Severity:** medium
- **Description:** The description that ND elements forbid adaptations is too broad. The 4.0 NoDerivatives licences permit making adaptations privately but not sharing adapted material under that licence. CC BY-NC 4.0 is taught but is not listed among the exact CC source instruments at the head of the lesson.
- **Proposed fix:** Describe NoDerivatives as prohibiting sharing adapted material under the licence; link the relevant legal code and the CC BY-NC 4.0 deed. See https://creativecommons.org/licenses/by-nd/4.0/ and https://creativecommons.org/licenses/by-nc/4.0/.

### CAP501-R2-025

- **Location:** 8.2 (pp. 298–303), output licence example O1 and q7
- **Category:** 1,4
- **Severity:** high
- **Description:** The essay is assigned CC BY even though it contains third-party quotations used under an exception. That licence cannot authorize downstream reuse of the third-party protected passages. The table of differences is assigned CC0 solely because it contains facts and a table, without demonstrating the scope of rights that the learner can dedicate.
- **Proposed fix:** Add a third-party exclusion notice and identify excluded passages/source terms. Apply CC BY/CC0 only to rights actually controlled by the learner; keep any source-derived licence or database conditions. CC BY legal code: https://creativecommons.org/licenses/by/4.0/legalcode.en.

### CAP501-R2-026

- **Location:** 8.2 (pp. 299–302), rights model and worked example steps 3–6
- **Category:** 1,4
- **Severity:** high
- **Description:** The second viewer’s terms permit private study only and require written permission for any other use. The worked example assumes publication of a transcription made from those images is permitted merely because it omits the images. The actual text says other use, not only republication of images; the contractual scope is unresolved.
- **Proposed fix:** Separate public-domain status of the historical wording from terms of access and intended public output. Do not mark the publication cleared on this evidence alone; use a source with verified terms permitting the intended work, or limit the output to private study where permitted. Do not imply that every viewer restriction is legally enforceable everywhere.

### CAP501-R2-027

- **Location:** 8.3 (pp. 309–310), model README and worked example
- **Category:** 4
- **Severity:** medium
- **Description:** The README lists S2 images under inputs, then says those images are not in the folder. The worked transcription of twelve folios starts with thirty-six images but does not identify whether these represent folio sides, repeat exposures or unrelated material. Both make it unclear which files are actually present and used.
- **Proposed fix:** Use an inputs manifest with explicit local-versus-remote status, exact folio-side mapping, image identifiers and any permitted local files. Make the README match the manifest and clarify duplicates or alternative exposures.

### CAP501-R2-028

- **Location:** 9.1 (p. 328), model hours budget
- **Category:** 1,4
- **Severity:** medium
- **Description:** The stated cuts save 6 + 22 + 8 = 36 hours from a 94–108-hour initial estimate, leaving 58–72 hours, not the separately itemized 51-hour revised plan. The 7–21-hour unexplained difference is material to the claim that the budget fits.
- **Proposed fix:** Reconcile each initial and revised budget line, explaining every saving and showing low/high estimates after cuts. Do not present a lower total as the direct result of the listed cuts unless the arithmetic supports it.

### CAP501-R2-029

- **Location:** 9.1 (p. 331), q7 model
- **Category:** 4
- **Severity:** medium
- **Description:** The revised estimate of 58–70 hours straddles the 64-hour working budget, yet the model selects the low estimate and uses the high one as the reason for the margin. This is inconsistent with the instruction to keep a 16-hour reserve for unforeseen work, because the known plausible overrun already consumes six hours of it.
- **Proposed fix:** Show a base estimate and range, identify which uncertainty is absorbed by the reserve, and narrow the plan until the plausible high estimate fits the intended working allocation or explicitly account for reduced remaining contingency.

### CAP501-R2-030

- **Location:** 9.4 (pp. 358–359), worked example fallback step 6
- **Category:** 1,4
- **Severity:** high
- **Description:** If the corpus licence did not permit a study copy, the suggested fallback is to use the 5% already processed. That subset or its derived data may itself be subject to the same restrictions; a changed licence does not necessarily revoke a previously valid irrevocable grant.
- **Proposed fix:** Record the exact original licence/version and permitted retention, processing and release of raw and derived data. Use the subset only if those acts remain authorized; otherwise redesign around a lawful alternative. Distinguish withdrawal of hosting from licence termination/change.

### CAP501-R2-031

- **Location:** 10.3 (p. 387), worked example C2
- **Category:** 1,4
- **Severity:** medium
- **Description:** The place-name matching criterion uses 45 of 50 records matched correctly without defining what constitutes a correct record (multiple names, no names, spelling variants, ambiguous matches). Overall accuracy can obscure false positives and missed names.
- **Proposed fix:** Define the unit and expected outputs, include negative and ambiguous cases in a fixed reference set, and record false positives, false negatives and unresolved cases separately. Set fit-for-purpose acceptance criteria for the intended analysis.

### CAP501-R2-032

- **Location:** 10.4 (p. 395), protocol C2; 11.2 p. 419; 11.3 p. 430
- **Category:** 1,4
- **Severity:** medium
- **Description:** The supposedly fixed criterion is no more than 2 of 20 unclassified differences. When 23 differences occur, the example scales the allowance to 2.3, a denominator rule never stated before the pilot. It calls this not met by one without specifying rounding. The result fails either a 10% ceiling or a two-case ceiling, but the rule changes after seeing the count.
- **Proposed fix:** Specify either a fixed maximum of two, or an explicitly predeclared proportion of at most 10% with integer comparison (3/23 = 13.04%, fails). State the rule for zero differences and preserve the original criterion verbatim.

### CAP501-R2-033

- **Location:** 11.1 (p. 407), checkpoint 3
- **Category:** 4
- **Severity:** medium
- **Description:** The problem and decision logs must each have at least one entry, and an empty log is treated as evidence of shallow inspection. A genuinely uneventful pilot may involve no new decision or problem; the requirement incentivizes inventing entries.
- **Proposed fix:** Accept a dated explicit none observed/no unplanned decision entry, with the checked scope. Require accurate logging, not a minimum number of failures.

### CAP501-R2-034

- **Location:** 11.1 (p. 407), time log; 11.2 (p. 419), C1; 11.3 (pp. 426, 430)
- **Category:** 1,4
- **Severity:** high
- **Description:** The first session runs 09:00–10:42 (102 minutes), exceeding 90. Comparison is 50 elapsed minutes including a five-minute break, i.e. 45 active minutes; 6.2 minutes per line includes the break. The stated 68 minutes combines 45 active comparison minutes and 23 minutes of table writing. Later C1 calls all 68 minutes comparison, while the report also counts table writing separately. The reported 112-minute comparison and 1.6 ratio cannot be reconciled without the second-session raw log and a consistent activity definition.
- **Proposed fix:** Correct the model log (including the 10:02–10:07 gap), distinguish elapsed, active comparison, table writing and breaks, then recompute C1 and every downstream rate. Mark the overrun as a departure or reschedule. Preserve the same category definitions throughout.

### CAP501-R2-035

- **Location:** 11.2 (p. 420), classroom module worked example; 11.3 (pp. 426, 431), estimates
- **Category:** 4
- **Severity:** high
- **Description:** The course schedules two sessions of at most 90 minutes, but the classroom example records 130 + 95 = 225 minutes, marks the time criterion met, and does not log the session-duration breaches. The computational example has actuals of 150 + 25 + 35 + 30 = 240 minutes; the running primer report has 112 + 41 + 55 + 44 = 252 minutes before separate waiting or breaks. These are not executable in two 90-minute sessions.
- **Proposed fix:** Resize the worked pilots to fit 180 active minutes or explicitly demonstrate a failed time budget and recorded departures, followed by a smaller autonomous pilot. Track elapsed machine time separately from learner time and reconcile the lesson allocations.

### CAP501-R2-036

- **Location:** 11.2 (pp. 419–420), not-tested list and classroom worked example
- **Category:** 1,4
- **Severity:** medium
- **Description:** The primer says whether a second reader would classify as the learner did is not tested, despite recording a method reader’s agreement on four of five classes. The classroom example closes with criteria pending and a self-check that activity 3 fails alignment, but leaves the alignment criterion awaiting review without stating the contrary evidence.
- **Proposed fix:** Say that inter-reviewer agreement was tested only on five selected cases and remains unknown elsewhere. For classroom alignment record the specific failed self-check and any separate pending check; freeze the evidence, not an unsupported success verdict.

### CAP501-R2-037

- **Location:** 11.3 (p. 431), computational worked example steps 4–7
- **Category:** 1,4
- **Severity:** high
- **Description:** Step 4 calls the second run identical and treats this as evidence of reproducibility; steps 5 and 6 say the two tables differed by one row due to unstable ordering of ties. This is a direct contradiction in an example teaching honest diagnosis.
- **Proposed fix:** State that the rerun did not give an identical ordered table; determine whether the values and row set are identical apart from order, record both comparisons, fix deterministic tie-breaking, and retest before claiming success.

### CAP501-R2-038

- **Location:** 11.3 (p. 430), pilot report failure diagnosis
- **Category:** 1,4
- **Severity:** medium
- **Description:** The report says the plan did not estimate setup and closing although its own table gives a 20-minute estimate. It attributes 0.2 of the 1.6 comparison-time ratio to a six-minute viewer delay; six divided by the 70-minute comparison estimate is about 0.086, not 0.2.
- **Proposed fix:** Say setup/closing were underestimated, not omitted. Reconcile the time categories first, then express attributable delay in minutes and compute the ratio contribution only if the delay is actually included in the comparison total.

### CAP501-R2-039

- **Location:** 11.4 (p. 440), revised plan and risk register
- **Category:** 1,4
- **Severity:** medium
- **Description:** At eight minutes per line, 180 lines take 24 hours; adding the stated 30% margin gives 31.2 hours, which exceeds the 30-hour allowance if that allowance includes the margin. The example also lowers source-unreadability risk to low from one stain in fourteen lines and labels the revised list-classification risk low before the new rule is tested.
- **Proposed fix:** Show both base and buffered estimates (and setup/closing costs) against the same allowance. Retain uncertainty about unsampled folios and distinguish proposed mitigation from tested risk reduction.

### CAP501-R2-040

- **Location:** 12.2 (p. 460), worked example step 3–4
- **Category:** 1,4
- **Severity:** high
- **Description:** Two OCR name errors in eight entries, both caught by the current variant list, are insufficient to grade name recognition as probably good enough without a defined tolerance or representative check. The claim that poorer OCR necessarily makes later counts too low ignores false-positive matches and differing OCR error mechanisms.
- **Proposed fix:** State the observed small-sample result (2/8 errors, both caught); mark general OCR adequacy unestablished. Test false positives and false negatives in a documented sample of earlier and later entries and report uncertainty in the direction of bias.

### CAP501-R2-041

- **Location:** 12.3 (p. 471), q6 model for question/contribution criterion
- **Category:** 4
- **Severity:** medium
- **Description:** The model first acknowledges two failure conditions in part 2, then says it must add failure conditions to part 2 because part 1 has none. The rubric does not require duplicating failure conditions in part 1; the revision neither resolves the stated problem nor explains what existing conditions lack.
- **Proposed fix:** Check whether the two conditions already answer the criterion, improve them only if insufficient, and cross-reference part 2 from part 1 if necessary. Keep one canonical statement rather than redundant contradictory versions.

### CAP501-R2-042

- **Location:** 12.4 (pp. 479, 482), model readiness list
- **Category:** 1,4
- **Severity:** high
- **Description:** The readiness models list ready items 1–3 and 6–10 and not yet 11–12, but omit item 5 (ethics and rights) and do not explicitly mark item 4 ready/not yet. In q7, Q9 is thin because image-rights evidence is missing, yet no blocking item is declared without resolving whether that image is essential. A fallback is named for an unavailable manuscript, not for the missing rights evidence.
- **Proposed fix:** Mark all twelve items and distinguish missing evidence for an optional image from an essential uncleared use. Do not treat omission as readiness. Use the existing self-check, not an additional release gate, to document the lawful fallback or unresolved status.

### CAP501-R2-043

- **Location:** 12.4 (p. 479), Q8 model; compare 11.2 p. 419 and 11.3 p. 430
- **Category:** 1,4
- **Severity:** high
- **Description:** The same running primer pilot is reported as C1 met, C2 met, C3 not met, whereas the frozen criteria sheet and report say C1 not met, C2 not met, C3 met. The example also changes the time basis to 2h40 against 1h40 (while comparison was 112 against 70 minutes). The matching ratio of 1.6 hides changed quantities.
- **Proposed fix:** Copy the actual criterion verdicts from the corrected frozen pilot record and distinguish comparison time from whole-pilot time. Reconcile all figures before teaching the readiness check.

### CAP501-R2-044

- **Location:** 12.4 (pp. 475, 477–478), precondition on tools and c1
- **Category:** 4
- **Severity:** medium
- **Description:** The untried tool is classified as proof that the project is infeasible in c1, while item 8 calls it a risk that can be tried early in Capstone II. Unverified feasibility is not the same as demonstrated infeasibility.
- **Proposed fix:** Use not yet demonstrated for an untried nonessential tool; test a small representative input before depending on an essential one. If the tool fails and has no substitute, then mark infeasible.

### CAP501-R2-045

- **Location:** 3.3–12.4, response exercise models (listed below)
- **Category:** 4
- **Severity:** medium
- **Description:** A systematic text scan found numerous model answers below the configured min_words. Some are explicitly shortened examples, but many are simply labelled model, and learners cannot distinguish an illustration from a response expected to pass. For example 6.4 q7 is approximately 145/400 words; 11.3 q7 is approximately 147/800. This is not a claim about runtime validation.
- **Proposed fix:** Provide full compliant exemplars where the exercise expects complete answers, or label shortened extracts and align the minimum with the actual activity. Test counting rules for hyphenation, numerals and pasted tables; avoid penalizing concise complete answers solely on length. See appendix for the automatically flagged items.

## Appendix — automated short-model flags for the final finding

Approximate whitespace-delimited model word counts / configured minimum, from the PDF text; these are candidate discrepancies, not live marking tests. Some passages may be explicitly shortened and should be clearly identified as such. The script did not reliably parse every multiline model, so this is a lower-bound list, not an exhaustive inventory.

| Lesson | Exercise and observed/required counts |
|---|---|
| 3.3 | q6 113/200; q7 110/120 |
| 3.4 | q6 121/150; q7 115/150 |
| 4.3 | q6 127/150 |
| 4.4 | q7 147/150 |
| 5.1 | q7 116/120 |
| 5.3 | q7 167/200 |
| 5.4 | q7 150/250 |
| 6.1 | q7 106/120 |
| 6.3 | q7 145/150 |
| 6.4 | q7 145/400 |
| 7.4 | q7 167/300 |
| 8.1 | q7 134/200 |
| 8.2 | q7 158/200 |
| 8.3 | q6 74/80; q7 141/300 |
| 8.4 | q6 119/120 |
| 9.1 | q7 151/250 |
| 9.2 | q7 196/300 |
| 9.3 | q7 196/300 |
| 9.4 | q7 196/400 |
| 10.3 | q7 154/180 |
| 10.4 | q7 187/330 |
| 11.1 | q7 159/250 |
| 11.2 | q7 188/300 |
| 11.3 | q7 147/800 |
| 11.4 | q7 159/250 |
| 12.2 | q7 192/300 |
| 12.3 | q7 200/250 |
| 12.4 | q7 185/300 |

## Review status

These findings are additional to, not replacements for, Round 1. The most consequential new defects are the unsupported shift from written prescriptions to evidence of historical classroom practice, the directional test in 7.1, rights and licence assumptions in 8.2, the running pilot’s contradictory time records and verdicts, and the incomplete final readiness model. The remaining selectively read lessons require further line-by-line review before this report can be considered comprehensive. No finding count should be interpreted as academic clearance.

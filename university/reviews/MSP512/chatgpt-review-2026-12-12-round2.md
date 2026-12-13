# MSP512 — Round 2 review findings (new issues only)

**Course:** Preservation data and ethics: keeping manuscripts, their images and their rights  
**Reviewed source:** `MSP512-review.pdf` (357 pages); baseline `MSP512-review-findings.md` (98 findings). All page numbers refer to the original PDF, not printed page labels.

## Coverage and limitations — read before using this report

- **Fully read in this round, including teaching, exercises, model answers and cards:** lesson 8.2. I also inspected the full teaching and most assessment sections of 10.1 and 11.2, but cannot certify every line of those two because the displayed extraction was truncated.
- **Still selectively reviewed:** 3.3–3.4, 4.1–4.4, 5.1–5.4, 6.1–6.4, 7.1–7.4, 8.1, 8.3–8.4, 9.1–9.4, 10.1–10.4, 11.1–11.4 and 12.1–12.4. I reopened the source text and examined targeted teaching sections, worked examples, source lists, assessment keys and cards across the requested range, with particular attention to rights and treaties. This is not an exhaustive line-by-line review of all 38 lessons. Some lessons yielded no additional finding beyond Round 1. No claim of complete external verification is made.
- I compared the new findings with the actual Round 1 Markdown report. Where an issue shares a topic with an earlier finding, the new defect is separately identified. General citation gaps, omitted example datasets and other previously reported defects are not counted again.
- Selected official sources were consulted for CC terms, UNESCO 1970, UNIDROIT 1995, FAIR, RightsStatements.org, Library of Congress format guidance and the Ségou inventory. Other items are internal inconsistencies or pedagogical/technical corrections; links to standards are supplied where useful. I did not verify every work, date, scholar or edition independently, inspect actual course software, or test every exercise. Absence of an asset in the PDF does not establish absence from the live site.

**Categories:** 1 factual grounding; 2 citations, names, dates, laws, standards; 3 misattribution; 4 adult independent-learning and answer-key quality; 5 Sunni scholarly material; boundary = programme scope. Severity reflects potential educational impact, not a new approval or release requirement.

## Boundary checks

No additional explicit museum-issued fatwa, independently assigned hadith grading, or claim of professional qualification was identified in the examined portions. Additional concerns involve overstated legal conclusions or incomplete licence teaching, and the handling of embedded Qur'anic quotations and hadith attribution. I did not identify a new typed Qur'anic verse or English verse rendering in the inspected portions; this is not an exhaustive text clearance. The original Round 1 findings concerning waqf, Sunni school attribution, Tanzil, and the museum voice remain applicable and are not repeated. Proposed changes preserve the programme's autonomous, non-accredited, text-based model and existing founder approval process. No additional release gates are proposed.

## Findings summary

**48 new findings:** 0 critical, 15 high, 33 medium, 0 low. All findings below are new or separately actionable defects relative to the baseline; unchanged prior findings retain their Round 1 IDs.

### MSP512-R2-001 — MEDIUM

- **Location:** Module 3, lesson 3.3, pp. 93–98, data quality and summary statistics
- **Category:** 1, 4
- **Description:** A fixed-interval mean is taught without explaining how to deal with missing observations, duplicate timestamps, time-zone changes or uneven intervals. A gap is attributed to a failed battery although a gap alone cannot establish its cause.
- **Proposed fix:** Include a missing-data and time-stamp example; retain raw readings, flag missing values without zero filling, report coverage and the basis of the mean, and distinguish a suspected battery fault from a confirmed one.
- **Severity:** medium

### MSP512-R2-002 — MEDIUM

- **Location:** Module 3, lesson 3.3, pp. 93–97, c2, threshold lab and worked example
- **Category:** 4
- **Description:** The classification provides no low-humidity category despite teaching a threshold below 30%; high temperature is to be identified but no exercise threshold is defined. The high-humidity and rapid-change classes can overlap.
- **Proposed fix:** Allow multiple flags and a low-humidity category; define a separate synthetic heat threshold or explicitly omit heat scoring; add a boundary case exactly at 65% and exactly two days. This is distinct from R1's missing dataset and rolling-window defects.
- **Severity:** medium

### MSP512-R2-003 — MEDIUM

- **Location:** Module 3, lesson 3.3, pp. 94–98, q4 and review card on inspection
- **Category:** 1, 4
- **Description:** The answer says inspection shows damage, and the card says inspection does prove damage. Inspection can document visible deterioration but cannot establish the time or cause solely from its presence; invisible changes may require further investigation.
- **Proposed fix:** Distinguish environmental exposure, visible condition and evidence of causation; use an example with pre-existing mould staining and no baseline.
- **Severity:** medium

### MSP512-R2-004 — MEDIUM

- **Location:** Module 3, lesson 3.4, pp. 101–105, storage, summary and cards
- **Category:** 1, 4
- **Description:** The blanket rule that labels go on boxes, not books, is reasonable for a reader but not a universal collection-management rule; it omits unboxed manuscripts and controlled identification systems.
- **Proposed fix:** Frame it as the learner's no-marking policy. Document existing identifiers and approved enclosure labels without alteration; avoid suggesting that all historic book labels should be removed.
- **Severity:** medium

### MSP512-R2-005 — MEDIUM

- **Location:** Module 4, lesson 4.1, pp. 107–112, c1, q1 and image condition
- **Category:** 1, 4
- **Description:** A standard page image is keyed as recording text and marginal notes without the qualification that they may be outside the field of view, illegible or obscured. A photographed surface is evidence of the image, not assurance of complete legible content.
- **Proposed fix:** Add a case with a concealed gutter or faint marginal note and classify features as visible, partly visible or not assessable; distinguish capture coverage from legibility.
- **Severity:** medium

### MSP512-R2-006 — MEDIUM

- **Location:** Module 4, lesson 4.2, pp. 114–119, pixel formula and storage planning
- **Category:** 4
- **Description:** No rounding rule is given for fractional pixel dimensions when a measured centimetre length is converted to inches, although the objective is to compute pixels needed. Rounding down can miss a minimum target.
- **Proposed fix:** For a minimum requested sampling rate, round dimensions upward; label estimated capture size separately from actual sensor dimensions. Give a 17 cm example at 400 ppi: ceil(17/2.54 × 400) = 2,678 pixels. The main 300-image worked calculations themselves are correct.
- **Severity:** medium

### MSP512-R2-007 — MEDIUM

- **Location:** Module 4, lesson 4.3, pp. 122–126, master and derivative
- **Category:** 1, 4
- **Description:** The text and review card define a derivative as smaller. A derivative can retain full resolution or be larger (e.g. an uncompressed rendering from a compressed source). A generated access derivative may have unique annotations or processing that are not reproducible solely from the master.
- **Proposed fix:** Define by derivation and intended function rather than file size. Document transformation parameters; preserve any non-reproducible derivatives or their necessary dependencies.
- **Severity:** medium

### MSP512-R2-008 — MEDIUM

- **Location:** Module 4, lesson 4.4, pp. 127–133, course specification versus lesson
- **Category:** 4
- **Description:** The specification names both the EAP and Hill Museum & Manuscript Library as models of digitising in place, but 4.4 never teaches or compares HMML's model.
- **Proposed fix:** Add a short, explicitly sourced HMML example, including its distinct access and agreements, or remove HMML from the promised module content. Do not assume both programmes have identical terms.
- **Severity:** medium

### MSP512-R2-009 — MEDIUM

- **Location:** Module 5, lesson 5.1, pp. 135–140, examples and rights
- **Category:** 1, 4
- **Description:** The inventory example says “TIFF” in a slot described as file format and version. TIFF alone identifies a format family, not a version/profile or its compression and photometric characteristics.
- **Proposed fix:** Use an example such as TIFF 6.0 with actual detected characteristics, tool and date; keep file extension, format identification and validation distinct.
- **Severity:** medium

### MSP512-R2-010 — MEDIUM

- **Location:** Module 5, lesson 5.2, pp. 143–145, mapping, worked example
- **Category:** 1, 4
- **Description:** The example suggests recording associated places in Coverage without separating a place that the work is about from a place of production or custody. Dublin Core Coverage is not a universal place-of-origin field.
- **Proposed fix:** Explicitly differentiate topical spatial coverage from creation place and current holding location; use a documented local crosswalk or the full TEI description for production/custody. See https://www.dublincore.org/specifications/dublin-core/dcmi-terms/ .
- **Severity:** medium

### MSP512-R2-011 — MEDIUM

- **Location:** Module 5, lesson 5.3, pp. 148–154, c2 versus worked example
- **Category:** 4
- **Description:** The ordering key requires checksum before RAW-to-TIFF conversion and a new checksum after conversion, but the worked example records only the TIFF checksum after migration. It cannot show whether the original RAW file retained its fixity.
- **Proposed fix:** Record a baseline for RAW before conversion and a new baseline for TIFF, then document the relationship; align the order question and model. This is a distinct sequencing error, not R1's general missing-record issue.
- **Severity:** medium

### MSP512-R2-012 — HIGH

- **Location:** Module 5, lesson 5.3, pp. 149–154, migration example
- **Category:** 1, 4
- **Description:** “No loss of resolution or bit depth noted” is treated as successful RAW-to-TIFF migration, but RAW development can alter demosaicing, tonal values, clipping, colour, metadata and other significant properties even with the same pixel count.
- **Proposed fix:** Identify the operation as a rendering/normalisation when appropriate; preserve RAW where possible, record software settings, check significant properties and validate output. Do not claim losslessness from dimensions and nominal bit depth.
- **Severity:** high

### MSP512-R2-013 — MEDIUM

- **Location:** Module 5, lesson 5.3, pp. 149–154, authenticity and rights
- **Category:** 1, boundary
- **Description:** Recording a rights statement is said to show preservation steps were lawful. It establishes the recorded justification, not that the asserted permission is valid, sufficient or applicable.
- **Proposed fix:** Say it documents the repository's stated basis for the action and its scope. Avoid an authoritative legal conclusion based on the mere presence of a PREMIS rights entry.
- **Severity:** medium

### MSP512-R2-014 — MEDIUM

- **Location:** Module 5, lesson 5.4, pp. 155–161, worked example and cards
- **Category:** 1, 4
- **Description:** A canvas identifier is said to point to exactly one page. In IIIF a Canvas is an abstract spatial/temporal frame; it can represent an opening, a detail, a surface or other view, and several annotations can target it.
- **Proposed fix:** Teach Canvas identity versus physical folio and image-service identity; include a two-page opening with a region reference. See IIIF Presentation 3.0, Canvas: https://iiif.io/api/presentation/3.0/ .
- **Severity:** medium

### MSP512-R2-015 — MEDIUM

- **Location:** Module 6, lesson 6.1, pp. 162–168, SIP and DIP
- **Category:** 4
- **Description:** The introductory account of packages risks leaving learners with a one-submission/one-archive/one-download mental model. An archive may derive a DIP from parts of one or several AIPs, and access delivery need not reproduce the preserved package.
- **Proposed fix:** Give a restricted example where only selected files and public metadata are disseminated from two archived packages, distinguishing roles, mappings and access restrictions. Refer to the pinned OAIS model, not a physical file-format requirement.
- **Severity:** medium

### MSP512-R2-016 — HIGH

- **Location:** Module 6, lesson 6.2, pp. 170–175, c1 and matching-checksum card
- **Category:** 1, 4
- **Description:** A mismatch is keyed as proving that file contents changed since deposit. That conclusion assumes the same algorithm, correct baseline, exact file identity and a reliable calculation. An incorrect manifest association or damaged manifest may instead explain it.
- **Proposed fix:** Teach mismatch as failure to establish fixity against the trusted baseline; check algorithm, identifier/path and manifest provenance before diagnosing changed content. Add a wrong-algorithm or wrong-file exercise, and never silently regenerate the trusted baseline.
- **Severity:** high

### MSP512-R2-017 — HIGH

- **Location:** Module 6, lesson 6.3, pp. 176–182, copies, storage model
- **Category:** 1, 4
- **Description:** Geographic separation and regular checks alone do not protect copies that are all under the same credentials or synchronised deletion. The explanation that separation means one disaster cannot destroy all copies is categorical.
- **Proposed fix:** Add a scenario with shared cloud credentials or synchronised deletion, and teach independent administrative control, versioned/offline or immutable copies as appropriate, and a restore test. Distinguish backup from replica without claiming universal guarantees.
- **Severity:** high

### MSP512-R2-018 — MEDIUM

- **Location:** Module 6, lesson 6.3, pp. 177–182, formats, c2
- **Category:** 1, 2, 4
- **Description:** The lesson treats proprietary word-processor formats as generically inferior and conflates open specifications with unrestricted legal use. Format disclosure, adoption, patents, dependencies and functionality are separate sustainability factors.
- **Proposed fix:** Compare a documented OOXML file, a plain-text export losing layout and a TEI file missing its schema. The Library of Congress accepts DOCX/OOXML among documented alternatives for textual works: https://www.loc.gov/preservation/resources/rfs/text.html ; evaluation factors: https://www.loc.gov/preservation/digital/formats/ . Preserve source and significant properties.
- **Severity:** medium

### MSP512-R2-019 — MEDIUM

- **Location:** Module 6, lesson 6.3, pp. 178–182, emulation and migration
- **Category:** 1, 4
- **Description:** Emulation is said to show content as originally displayed. Emulated behaviour may differ because of missing fonts, peripherals, timing, dependencies or external services.
- **Proposed fix:** Present emulation as an attempt to reproduce significant behaviour; require evidence of compatibility and test outcomes, not guaranteed equivalence.
- **Severity:** medium

### MSP512-R2-020 — MEDIUM

- **Location:** Module 6, lesson 6.4, pp. 183–189, repository selection
- **Category:** 4
- **Description:** Repository questions omit what happens when files have to be corrected or restricted after deposit: versioning, takedown, access review and export/recovery. A learner may choose an irreversible public deposit without evaluating these options.
- **Proposed fix:** Include repository policy comparisons for revision, withdrawal/tombstones, restricted files, export and retention. Use an example with a public edition and nonpublic supporting records.
- **Severity:** medium

### MSP512-R2-021 — MEDIUM

- **Location:** Module 7, lesson 7.1, pp. 191–196, restricted FAIR access
- **Category:** 1, 4
- **Description:** The explanation says clear access conditions and findable metadata make restrictions compatible with FAIR, but the quiz can be read as making these two facts sufficient for FAIR overall.
- **Proposed fix:** State that these address only certain F/A requirements; interoperability, provenance and reuse criteria must still be assessed. Give a restricted dataset that meets A1.2 but fails I1 and R1.2. See https://www.go-fair.org/fair-principles/ .
- **Severity:** medium

### MSP512-R2-022 — HIGH

- **Location:** Module 7, lesson 7.3, pp. 204–210, worked A-group
- **Category:** 1, 2, 4
- **Description:** A1.2 is scored “met” solely because a download is open and no authorisation is needed. The principle concerns whether the protocol supports authentication and authorisation when required, not whether the example has no restrictions.
- **Proposed fix:** Score not applicable or met with protocol evidence under the declared assessment method; distinguish no authentication needed from protocol capability. See https://www.gofair.foundation/a1-2 .
- **Severity:** high

### MSP512-R2-023 — MEDIUM

- **Location:** Module 7, lesson 7.3, pp. 204–210, worked R-group
- **Category:** 1, 4
- **Description:** R1.3 is scored met merely because TEI is used. TEI encoding can be invalid, omit the relevant community profile, or use undocumented customisation; a named format does not prove conformance with domain standards.
- **Proposed fix:** Specify the community's relevant TEI profile, version, validation evidence and documentation, then score met/partial/unknown. This is separate from R1's I1/I2/I3 evidence gaps.
- **Severity:** medium

### MSP512-R2-024 — MEDIUM

- **Location:** Module 7, lesson 7.3, pp. 204–210, cheapest improvements, c3
- **Category:** 1, 4, boundary
- **Description:** Adding a licence is presented as cheap and sufficient to meet R1.1, without checking authority to license or multiple rights layers; lack of a licence may reflect unresolved rights rather than missing metadata.
- **Proposed fix:** Distinguish adding an already authorised licence URI from deciding what permissions can be granted. For unknown status, record limitations and do not invent a licence. Reassess data and metadata separately.
- **Severity:** medium

### MSP512-R2-025 — MEDIUM

- **Location:** Module 7, lesson 7.4, pp. 211–217, benefits of open access
- **Category:** 1, 4
- **Description:** The benefits list says educators can use open images freely and wide copying spreads preservation copies. Free online viewing does not imply redistribution rights; downloaded derivatives are not necessarily verified preservation copies.
- **Proposed fix:** Distinguish open viewing, openly licensed reuse and managed preservation replicas. Apply the distinction in the open-access benefit exercise.
- **Severity:** medium

### MSP512-R2-026 — HIGH

- **Location:** Module 8, lesson 8.2, pp. 225–231, BY, TASL, model and review cards
- **Category:** 2, 4, boundary
- **Description:** The attribution explanation omits that CC 4.0 section 3(a) obligations apply when sharing, and omits retention of supplied copyright/licence/warranty notices, previous change notices and removal of attribution information on request where practicable. TASL is a mnemonic, not an exhaustive legal checklist.
- **Proposed fix:** Provide a sharing-specific attribution template including the supplied notices and modification history; distinguish good practice from mandatory conditions and earlier licence versions. Source: https://creativecommons.org/licenses/by/4.0/legalcode.en section 3(a).
- **Severity:** high

### MSP512-R2-027 — HIGH

- **Location:** Module 8, lesson 8.2, pp. 226–231, ND, q3 and review card
- **Category:** 2, 4, boundary
- **Description:** The statement “but not adapt it” conflicts with 4.0 ND licences, which allow making/reproducing adapted material privately (NC limits where relevant), but not sharing it. Necessary technical modifications do not themselves create adapted material.
- **Proposed fix:** Teach private modification versus public sharing, and lawful technical format conversion. Give a local accessibility conversion example, checking exceptions and the exact version. Source: https://creativecommons.org/licenses/by-nc-nd/4.0/legalcode.en sections 2(a)(1), 2(a)(4).
- **Severity:** high

### MSP512-R2-028 — HIGH

- **Location:** Module 8, lesson 8.2, pp. 226–231, licence scope, q5, summary
- **Category:** 2, 4, boundary
- **Description:** No explanation is given of statutory exceptions/limitations, nor of CC 4.0's prohibition on additional legal restrictions or effective technological measures that restrict recipients' licensed rights. These are consequential for the proposed repository and edition.
- **Proposed fix:** Add two independent scenarios: permitted use under an applicable exception and distributing CC material under incompatible DRM/extra terms. Cite CC BY 4.0 section 2(a)(2), 2(a)(5)(B). https://creativecommons.org/licenses/by/4.0/legalcode.en . Avoid deciding any real learner's legal position.
- **Severity:** high

### MSP512-R2-029 — HIGH

- **Location:** Module 8, lesson 8.3, pp. 232–238, twelve statements and matching
- **Category:** 2, 4
- **Description:** InC-OW-EU is listed without explaining the formal EU orphan-work scheme; InC-RUU is matched to an unfindable owner with no explicit diligent-search evidence. Learners may equate inability to locate a name with orphan designation.
- **Proposed fix:** Distinguish ordinary unlocatable/unidentifiable rights holders from the formal Directive 2012/28/EU process, including the recorded search/database where relevant; never present the status as general reuse permission. https://rightsstatements.org/page/InC-OW-EU/1.0/ .
- **Severity:** high

### MSP512-R2-030 — MEDIUM

- **Location:** Module 8, lesson 8.3, pp. 233–238, InC example
- **Category:** 2, 4, boundary
- **Description:** The scenario “a modern work, protected, rights holder known, no reuse permitted” implies ordinary In Copyright status establishes a total prohibition. The rights statement describes status, and permitted exceptions or separately granted rights may still exist.
- **Proposed fix:** Use “no general reuse permission identified”; do not equate a status statement with a prohibition on all use. Explain how permitted-use statements communicate permissions without themselves acting as the underlying licence.
- **Severity:** medium

### MSP512-R2-031 — MEDIUM

- **Location:** Module 9, lesson 9.1, pp. 246–252, audit record and dated evidence
- **Category:** 4
- **Description:** Recording a URL and date may not preserve the exact terms later; portals can overwrite text without retaining a version.
- **Proposed fix:** Keep a permitted local snapshot or exact clause extract with date, URL, version and checksum where useful, plus a record of the item-level statement. Distinguish evidence retention from publishing the full terms or correspondence.
- **Severity:** medium

### MSP512-R2-032 — MEDIUM

- **Location:** Module 9, lesson 9.4, pp. 267–273, permission requests
- **Category:** 4, boundary
- **Description:** Permission is discussed without a concrete response-validation exercise distinguishing acknowledgement, conditional approval, refusal and no response. A received email is not automatically a grant.
- **Proposed fix:** Provide a fictional four-response dataset; require recording identity/authority, scope, conditions and expiry, and classifying silence or acknowledgement as no affirmative permission. Provide a pre-cleared alternate witness so the exercise is self-contained.
- **Severity:** medium

### MSP512-R2-033 — HIGH

- **Location:** Module 10, lesson 10.1, pp. 275–280, UNESCO scope, q1 distractor and model
- **Category:** 1, 2
- **Description:** The 1970 Convention is categorically called a peacetime instrument. Article 11 specifically treats coerced export and transfer arising directly or indirectly from occupation by a foreign power as illicit.
- **Proposed fix:** Replace the war/peace binary with distinct subject matter and possible overlap. Cite UNESCO 1970 art. 11, and contrast the Hague instruments without excluding armed-conflict-related trafficking. https://www.unesco.org/en/legal-affairs/convention-means-prohibiting-and-preventing-illicit-import-export-and-transfer-ownership-cultural .
- **Severity:** high

### MSP512-R2-034 — HIGH

- **Location:** Module 10, lesson 10.1, pp. 275–280; 10.3 introduction; 12.4 review
- **Category:** 2, 4
- **Description:** Non-retroactivity is taught without the explicit route in UNESCO 1970 Article 15 for special agreements concerning earlier removals. This leaves a misleading impression that the convention has nothing to say about colonial-era cases.
- **Proposed fix:** Add Article 15, distinguishing voluntary/special agreements from a treaty-imposed retroactive return obligation. Source: UNESCO official text, URL in preceding finding.
- **Severity:** high

### MSP512-R2-035 — HIGH

- **Location:** Module 10, lesson 10.1, pp. 274–280, definitions and instrument table
- **Category:** 2, 4
- **Description:** The course names manuscripts generically without explaining each convention's threshold/category. UNESCO 1970 art. 1 concerns property specifically designated by each state within listed categories; UNIDROIT art. 2 plus Annex requires importance and a listed category. Not every old manuscript automatically satisfies each legal definition.
- **Proposed fix:** Add a definitions column citing the Hague art. 1, UNESCO art. 1 and UNIDROIT art. 2/Annex (including rare manuscripts); use hypothetical examples with incomplete designation evidence. https://www.unidroit.org/instruments/cultural-property/1995-convention/ .
- **Severity:** high

### MSP512-R2-036 — HIGH

- **Location:** Module 10, lesson 10.1, pp. 276–280, UNIDROIT return
- **Category:** 2, 4, boundary
- **Description:** The illegal-export description omits the separate compensation test in Article 6 and the special case of an item temporarily exported on a permit but not returned under its terms (Article 5(2)). The stolen-object test cannot simply be copied onto illegal export.
- **Proposed fix:** Add two distinct branches for stolen and illegally exported property; cite Articles 5(2) and 6(1)–(2), with an illustrative expired exhibition permit and the evidence needed. Official UNIDROIT text above.
- **Severity:** high

### MSP512-R2-037 — MEDIUM

- **Location:** Module 10, lesson 10.1, pp. 276–280, UNIDROIT temporal scope
- **Category:** 2, 4
- **Description:** “After its entry into force for the states concerned” does not convey the different conditions in Article 10(1) and (2) or the Chapter III exclusions in Article 7.
- **Proposed fix:** Use the distinct treaty conditions for stolen and illegally exported objects and identify the living-creator/50-year exception and its limited Indigenous/tribal exception. State that older claims can have other legal bases; avoid deciding actual claims. Official UNIDROIT text, Articles 7 and 10.
- **Severity:** medium

### MSP512-R2-038 — MEDIUM

- **Location:** Module 10, lesson 10.3, pp. 288–294, [ghali], inventory
- **Category:** 2, 3
- **Description:** The inventory is cited as three equivalent authors. Its title page and BnF record credit Noureddine Ghali and Sidi Mohamed Mahibou, with the participation of Louis Brenner. The vague “several hundred manuscripts” also loses the published count and unit: the publisher describes 518 volumes of the Fonds arabe, books and archives.
- **Proposed fix:** Transcribe the title-page credit accurately (Brenner as contributor); state 518 inventoried volumes, not automatically 518 separate texts or codices. Sources: https://www.persee.fr/doc/dirht_0073-8212_1985_cat_36_1 ; https://catalogue.bnf.fr/ark%3A/12148/cb34835674b ; https://www.cnrseditions.fr/catalogue/histoire/inventaire-de-la-bibliotheque-umarienne-de-segou/ . Distinct from R1's 1890/1892 custody-date issue.
- **Severity:** medium

### MSP512-R2-039 — MEDIUM

- **Location:** Module 10, lesson 10.4, pp. 295–301, certainty and chronological statement
- **Category:** 1, 4
- **Description:** The lesson directs chronological ordering while allowing undated ownership notes. An undated note cannot automatically be placed between two dated events, and order of inscriptions is not necessarily order of transfers.
- **Proposed fix:** Use earliest/latest possible dates and explicit unknown or overlapping sequence; show a worked example where an undated note cannot be placed in a definite order. Keep the separate evidence-versus-certainty correction already recorded in R1-020.
- **Severity:** medium

### MSP512-R2-040 — HIGH

- **Location:** Module 11, lesson 11.1, pp. 302–308, redaction
- **Category:** 4
- **Description:** “Removes or masks” does not distinguish irreversible removal in a public derivative from a visually opaque overlay that can be removed or leaves searchable text, OCR, thumbnails or metadata.
- **Proposed fix:** Provide a synthetic redaction exercise using an expendable derivative; test text extraction, image layers, metadata and thumbnails. Keep the unredacted source secure where retention is permitted. Do not provide real private data.
- **Severity:** high

### MSP512-R2-041 — HIGH

- **Location:** Module 11, lesson 11.2, pp. 309–315, consent c3, q5 and model
- **Category:** 4, boundary
- **Description:** The q5 keys deem a curator letter covering photography/publication and a dated oral-consent note with email confirmation adequate without stating scope, authority, covered items, intended use, conditions or duration for the latter. The teaching text correctly requires these, but the keyed scenarios do not.
- **Proposed fix:** Mark both as potentially useful evidence but incomplete unless the missing fields are established. Provide a fictional complete record and partial examples; do not equate documentation alone with legally valid permission.
- **Severity:** high

### MSP512-R2-042 — MEDIUM

- **Location:** Module 11, lesson 11.2, pp. 309–315, sacred text beyond Qur'an and formulae
- **Category:** 5, boundary
- **Description:** The blanket instruction to transcribe prophetic traditions, prayers and formulae as written gives no operational handling for Qur'anic material embedded in them, and does not distinguish preserving a manuscript's attributed hadith text from making a claim about its authenticity.
- **Proposed fix:** State that embedded verses remain reference-only; preserve source attribution of non-Qur'anic material; where authenticity is discussed, report only a named scholar's grading with citation. Do not supply the museum's own judgement. This is a specific boundary collision rather than R1's general sacred-text coverage.
- **Severity:** medium

### MSP512-R2-043 — MEDIUM

- **Location:** Module 11, lesson 11.4, pp. 323–329, conventions and test
- **Category:** 4
- **Description:** A three-line pilot is advised and conventions may be adjusted, but no explicit reprocessing of already encoded lines when conventions change, or version link from the file to the convention revision, is taught.
- **Proposed fix:** Version the conventions and document which lines were encoded under each revision; re-check affected lines after a change. Include a short scenario where an abbreviation convention changes after the pilot.
- **Severity:** medium

### MSP512-R2-044 — MEDIUM

- **Location:** Module 12, lesson 12.1, pp. 330–336, validation and second check
- **Category:** 4
- **Description:** Schema validation is mentioned without teaching that valid XML cannot establish diplomatic accuracy, correct folio linkage or accurate uncertainty counts. Learners have no independent checkable validation distinction.
- **Proposed fix:** Add a valid-but-wrong sample and an invalid sample using non-Qur'anic invented text, with expected validation and semantic audit results. Require schema identity/version and a record of line-to-image checks.
- **Severity:** medium

### MSP512-R2-045 — HIGH

- **Location:** Module 12, lesson 12.2, pp. 337–343, technical metadata and payload
- **Category:** 4
- **Description:** TEI version/schema is to be named, but the payload inventory does not explicitly preserve the custom ODD/schema, transformation or critical external dependencies needed to validate/render the edition later. A version number alone is insufficient if the schema URL disappears.
- **Proposed fix:** Include the actual reusable schema/ODD and documented rendering dependencies where authorised, or durable identifiers and archived copies; test validation from the deposited package. LOC guidance: https://www.loc.gov/preservation/resources/rfs/format-pref-summary.html .
- **Severity:** high

### MSP512-R2-046 — MEDIUM

- **Location:** Module 12, lesson 12.2, pp. 337–343, bag-info and package
- **Category:** 4
- **Description:** The exercise includes the learner's name and potentially contact details in package metadata without separating public attribution from private contact data. In an open worldwide programme, a persistent deposit may reveal personal information unnecessarily.
- **Proposed fix:** Explain pseudonymous/public creator naming where the repository permits it and segregate administrative contact details. Use fictional contact information in the model.
- **Severity:** medium

### MSP512-R2-047 — MEDIUM

- **Location:** Module 12, lesson 12.3, pp. 344–350, rights statement worked example
- **Category:** 4
- **Description:** The uncertainty breakdown reports degrees only for the eight unclear readings, not for the one supplied reading, despite the degree-and-reason requirement. The total of 14 is arithmetically correct.
- **Proposed fix:** Report the degree for the supplied reading and explicitly distinguish categories for which certainty does not apply (e.g. an unsupplied gap). Use a cross-tab with counts and totals that can be reconciled.
- **Severity:** medium

### MSP512-R2-048 — MEDIUM

- **Location:** Module 12, lesson 12.4, pp. 351–357, cumulative retrieval
- **Category:** 4
- **Description:** The worked cumulative set is already answered and asks learners to mark one miss without providing an unseen cross-track case. It does not demonstrate the practical synthesis promised by the course's final blueprint.
- **Proposed fix:** Add one independent, fictional retrieval case requiring calculation, diagnosis of a checksum mismatch, a licence decision and a provenance gap, with separate answers and rubric feedback. Keep the existing review cards as recall, not evidence of integrated mastery.
- **Severity:** medium

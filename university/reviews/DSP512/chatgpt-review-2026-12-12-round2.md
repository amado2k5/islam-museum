# DSP512 — Round 2 review: new findings only

**Course:** Open educational software: building, releasing and evaluating a learning resource.  
**Sources:** DSP512-review.pdf (519 pages) and DSP512-review-findings.md (Round 1, 75 findings).

## Coverage and limitations (read first)

- **Fully read line by line in this round:** none of lessons 3.3–12.4 can honestly be certified as fully reviewed line by line, including all exercises, source citations, code and answer keys.
- **Selectively reviewed in this round:** lessons 3.3–12.4. I reopened the original material, indexed all lessons from the complete PDF extraction, compared the previous 75 findings and examined selected teaching passages, source lists, worked examples, commands, code and assessment keys. The examination was deeper in licensing, xAPI/LTI, WCAG, Arabic/sacred-text display, validation, release tooling and evaluation. Coverage is uneven: some lessons produced no new finding from the material checked. This is a supplementary targeted pass, not the requested exhaustive review.
- **Not completed:** independent verification of every source, exact edition, standard and reported result; execution of every code sample; audit of the live site or original repository; full assessment-key and review-card coverage. PDF line wrapping and bidirectional extraction are not treated as proof of source-code defects. I recalculated the SUS example and reproduced the seeded month split; these matched the printed examples and are not findings. I consulted official CC, OFL, WCAG, Zenodo and Open Badges documentation; other links below are correction references, not claims that every referenced section was retrieved and independently verified.
- **Deduplication:** the original Round 1 report was used as the exclusion list. Findings address distinct additional defects; related existing findings are cross-referenced where useful rather than restated. Severity is editorial, not a ruling or a legal opinion.

**New findings: 35** — 9 high, 23 medium, 3 low, 0 critical.

Categories: (1) factual grounding; (2) citation and technical accuracy; (3) attribution; (4) adult continuing education and practical correctness; (5) Sunni scholarly material and religious boundaries. Locations use the course's module.lesson numbering and section or exercise labels.

## Boundary checks

Within the reviewed excerpts, I found no definite new fatwa, independent hadith grade, authoritative Qur'an interpretation, typed Qur'an verse, English verse rendering, or claim of professional or scholarly qualification. The sacred-text and manuscript examples need the source-provenance and attribution corrections listed below. The calendar lesson explicitly does not decide which calendar Muslims should follow. Licensing explanations remain labelled orientation, but the specific inaccurate or overbroad terms identified below need correction even with that disclaimer. This is not a complete clearance of the remaining lessons. No new accreditation, instructor, live-class, audio/video learning or approval requirement is proposed; the course's autonomous design and founder's existing release process remain unchanged.

## New findings

### DSP512-R2-001 — 3.3 — Six CC licences; c1; summary

- **Category:** 2,4
- **Severity:** medium
- **Description:** Irrevocability is stated without explaining termination for a recipient who violates the licence. A learner may infer that permission persists despite noncompliance.
- **Proposed fix:** Distinguish withdrawal by licensor from termination for breach and the 4.0 reinstatement mechanism (cure within 30 days of discovery or express reinstatement). CC BY 4.0 §6: https://creativecommons.org/licenses/by/4.0/legalcode.en

### DSP512-R2-002 — 3.3 — Six CC licences; c1; BY is the simplest

- **Category:** 2,4
- **Severity:** medium
- **Description:** CC BY is described as imposing a single condition of credit, and an adapter is said to be able to use any licence without qualification. This obscures retention of supplied notices and previous modifications, identification of changes, and the prohibition on additional restrictions on the licensed material.
- **Proposed fix:** Distinguish the adapter's own contributions from the underlying CC BY material. Teach §2(a)(5) and §3(a), including notices and modification history. Update c1 and q6. https://creativecommons.org/licenses/by/4.0/legalcode.en

### DSP512-R2-003 — 3.3 — OFL discussion and Read the source

- **Category:** 2,3
- **Severity:** medium
- **Description:** The paraphrase of condition 5 limits the obligation to modified fonts; the official provision also covers unmodified fonts and individual parts. The statement that modified fonts therefore need another name omits cases where no Reserved Font Name is declared.
- **Proposed fix:** State that redistribution of original or modified font software is under OFL; renaming is required for a modified version using a declared RFN absent written permission. Note the primary font name scope. https://openfontlicense.org/open-font-license-official-text/ and https://openfontlicense.org/ofl-faq/

### DSP512-R2-004 — 3.4 — Checking that licences fit, SA rule

- **Category:** 2,4
- **Severity:** high
- **Description:** The lesson says an adapted image may use BY-SA or a licence it declares compatible. This suggests a project may designate compatibility itself.
- **Proposed fix:** Use a licence officially designated compatible by Creative Commons for the relevant licence version, not by the adapter. Cite BY-SA 4.0 §3(b) and the official compatible-licence list. https://creativecommons.org/licenses/by-sa/4.0/legalcode.en

### DSP512-R2-005 — 3.4 — Checking that licences fit, GPL row

- **Category:** 2,4
- **Severity:** medium
- **Description:** The row describes GPL code distributed with the project, then assumes this is a single combined work. Distribution together alone is not sufficient to establish that the whole must be GPL.
- **Proposed fix:** Specify that code is incorporated into a covered combined work rather than merely aggregated. Distinguish collection/distribution on the same medium from a derivative program; GPLv3 §5. https://www.gnu.org/licenses/gpl-3.0.html

### DSP512-R2-006 — 4.1 — Plain formats; metadata

- **Category:** 2,4
- **Severity:** low
- **Description:** UTF-8 is described as carrying every script without qualification, conflating its ability to encode Unicode scalar values with the completeness of Unicode's repertoire.
- **Proposed fix:** Say UTF-8 encodes Unicode scalar values and can represent encoded characters for Arabic and many other scripts; unsupported characters and shaping remain separate concerns. https://www.rfc-editor.org/rfc/rfc3629

### DSP512-R2-007 — 4.2 — LTI launch; c2

- **Category:** 2,4
- **Severity:** high
- **Description:** The answer key reduces verifying an LTI launch to signature verification. A valid signature alone does not establish an acceptable current launch: an expired or replayed token or token for another audience can also be signed.
- **Proposed fix:** Teach a conceptual LTI 1.3 verification checklist: trusted issuer/key, audience/client ID, nonce, expiry, deployment and message claims, and state validation in the OIDC flow. Do not suggest implementing authentication from scratch. https://www.1edtech.org/standards/lti

### DSP512-R2-008 — 4.3 — Actor privacy table, row No identity, only a session

- **Category:** 2,4
- **Severity:** medium
- **Description:** The table treats no identity as an xAPI actor option, but an Agent needs an inverse functional identifier. A session identifier can correlate records and is not equivalent to an unidentified actor.
- **Proposed fix:** Distinguish non-xAPI anonymous aggregate events from xAPI Agents with permitted identifiers; use wholly synthetic fixtures and avoid actual persistent session tracking. https://github.com/adlnet/xAPI-Spec/blob/master/xAPI-Data.md

### DSP512-R2-009 — 4.4 — Open Badges explanation and sketch

- **Category:** 2,3
- **Severity:** medium
- **Description:** Verification by hosting or signing is described without binding it to the Open Badges version. Open Badges 3.0 uses verifiable credentials and proof mechanisms, not simply the old hosted assertion model.
- **Proposed fix:** Separate legacy 2.x hosted/signed assertions from 3.0 signed verifiable credentials; explicitly label the sketch a nonconforming conceptual record and retain the no-credentials boundary. https://standards.1edtech.org/open-badges/specifications/standards/v3p0

### DSP512-R2-010 — 5.1 — Joined shapes; review material

- **Category:** 1,4
- **Severity:** medium
- **Description:** The sentence that a string will join correctly in any font supporting Arabic overpromises. Glyph coverage does not establish shaping quality or correct positioning, and not all Arabic letters have four joining forms.
- **Proposed fix:** Distinguish Arabic joining types, shaping engine and font tables; show right-joining and nonjoining letters and a regression test across supported fonts. https://www.unicode.org/reports/tr9/

### DSP512-R2-011 — 5.1, 5.3, 5.4 — source lists [dsp512-33] and [dsp512-34]

- **Category:** 2,3
- **Severity:** low
- **Description:** The titles Fonts, data, images and the Tanzil text and A rights inventory for a project do not match the PDF's actual titles Content, fonts and data and The rights inventory.
- **Proposed fix:** Generate cross-reference labels from the lesson manifest; retain correct IDs and replace stale titles. This is an internal citation defect, not a finding that the lessons are missing.

### DSP512-R2-012 — 5.4 — Integrity section, initial verification

- **Category:** 4,5
- **Severity:** high
- **Description:** The checksum manifest is stored alongside the sacred-text file, but a modified file and modified manifest can pass the same check. The exercise lacks a trusted baseline independent of the files under test.
- **Proposed fix:** Freeze the approved digest and provenance in a versioned trusted record, compare it explicitly and test simultaneous replacement of file and manifest. Keep the publisher source immutable; this is distinct from checking correct verse lookup (R1-041).

### DSP512-R2-013 — 6.1 — What version 2.2 added

- **Category:** 2,3
- **Severity:** medium
- **Description:** The rationale for removing 4.1.1 is summarized as browsers handling faulty markup uniformly. This misstates the rationale: assistive technology no longer needs direct parsing of the markup in the way the old criterion addressed, and malformed markup can still cause accessibility failures.
- **Proposed fix:** Use the W3C explanation of obsolete parsing criterion; retain HTML validity checks for engineering and actual accessibility failures under relevant criteria. https://www.w3.org/WAI/WCAG22/Understanding/parsing.html

### DSP512-R2-014 — 6.1 — Register, 3.1.2 Language of Parts

- **Category:** 2,4
- **Severity:** medium
- **Description:** The register says any passage in another language must be marked without listing the criterion's exceptions; this could produce spurious failures for proper names or words of indeterminate language.
- **Proposed fix:** State exceptions for names, technical terms, indeterminate language and words adopted into surrounding vernacular; distinguish optional beneficial markup from a required fix. https://www.w3.org/TR/WCAG22/#language-of-parts

### DSP512-R2-015 — 6.1 — Added criteria table, 2.5.7

- **Category:** 2,4
- **Severity:** medium
- **Description:** Dragging Movements is described categorically as anything done by dragging must have a single-pointer alternative. Essential dragging and unmodified user-agent functionality are excepted.
- **Proposed fix:** Include both exceptions and emphasize that a keyboard alternative alone does not necessarily satisfy the single-pointer requirement. https://www.w3.org/TR/WCAG22/#dragging-movements

### DSP512-R2-016 — 6.2 — Alternatives for manuscript images

- **Category:** 4,5
- **Severity:** high
- **Description:** The prescribed Qur'an transcription from Tanzil can be mistaken for a transcription of a specific historical manuscript; the witness may differ in spelling, marks, orthography, reading or damaged text. A cited modern hadith edition likewise is not necessarily a transcription of that witness.
- **Proposed fix:** Label the Tanzil display as a reference text rather than diplomatic transcription, and the edition text as a separate reference. Describe visible material features and differences only from documented scholarship, by reference, without typing verses or adjudicating readings.

### DSP512-R2-017 — 6.3 — Focus CSS and following paragraph

- **Category:** 2,4
- **Severity:** high
- **Description:** The two CSS rules :focus-visible and scroll-padding-top are said to serve Target Size (Minimum), but neither changes the hit area or spacing between targets.
- **Proposed fix:** Separate SC 2.4.7 and 2.4.11 focus remedies from SC 2.5.8. Provide explicit min-inline-size/min-block-size for controls and verify the spacing exception using the 24 CSS-pixel circle test; retain other exceptions. https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum

### DSP512-R2-018 — 6.3 — Contrast q2 matching task, input border

- **Category:** 2,4
- **Severity:** medium
- **Description:** The answer gives a minimum contrast for the border of an input field without conditioning it on whether the visual boundary is needed to identify the control. Non-text contrast is concerned with necessary visual information, not every border.
- **Proposed fix:** State that necessary identifying visual information and states need 3:1 against adjacent colours, subject to exceptions. Use an example with the border as the sole visible boundary. https://www.w3.org/TR/WCAG22/#non-text-contrast

### DSP512-R2-019 — 7.2 — SUS scorer

- **Category:** 4
- **Severity:** medium
- **Description:** The function uses assert for input validation, which disappears with Python -O, and its range test accepts fractional values despite the five response options.
- **Proposed fix:** Raise ValueError explicitly for noninteger or out-of-range responses and wrong lengths; add tests for missing answers, 0, 6 and 2.5. Distinguish missing responses from a real midpoint rating.

### DSP512-R2-020 — 7.3 — Request inventory and images

- **Category:** 1,4
- **Severity:** medium
- **Description:** The model describes six references in HTML as six actual network requests. CSS imports, srcset, JS requests and cached resources change the count; lazy loading also does not strictly wait until a person scrolls to an image.
- **Proposed fix:** Label the six as static HTML references. Capture actual cold/warm network traces, including redirects and nested requests. Describe lazy loading as browser-managed near-viewport fetching; use responsive image sources rather than a single size when appropriate.

### DSP512-R2-021 — 7.3 — Compression discussion and source list

- **Category:** 2,3
- **Severity:** low
- **Description:** Brotli is named with RFC 7932 but the attached citation [rfc1952] is the gzip specification, not Brotli.
- **Proposed fix:** Add a dedicated source for RFC 7932 and cite gzip separately. https://www.rfc-editor.org/rfc/rfc7932

### DSP512-R2-022 — 7.4 — Calendrical conversion lab

- **Category:** 4,5
- **Severity:** medium
- **Description:** The function hijri_to_jdn accepts month 13, day 31, year zero and other impossible dates, and the Gregorian conversion and 3,653-day comparison harness are not supplied. Its outputs can be mistaken for actual observed starts.
- **Proposed fix:** Validate input for the chosen civil calendar, state the leap-year rule and JDN integer/noon convention, supply the Gregorian conversion and reproducible comparison fixture, and retain the explicit no-observance-ruling boundary. Do not assert verification of the reported historical dates without the missing harness.

### DSP512-R2-023 — 8.4 — check_file and extra_rules

- **Category:** 4
- **Severity:** high
- **Description:** A schema error does not prevent extra_rules running on malformed objects. For example cards: null causes enumerate(None) to raise TypeError; an unhashable card id (a list) crashes the set membership check. YAML parsing errors are not caught either.
- **Proposed fix:** Catch YAML/encoding errors with file and location; gate semantic rules on the expected types or successful structural validation; test malformed YAML, null cards, non-list cards and list IDs. This is distinct from the permissive schema fields in R1-057.

### DSP512-R2-024 — 8.4 — validator input parsing

- **Category:** 4
- **Severity:** medium
- **Description:** yaml.safe_load silently accepts duplicate mapping keys (later key wins), so a lesson can appear to pass after a duplicate title, source or licence field was lost.
- **Proposed fix:** Use a loader configured to reject duplicate keys; add negative fixtures and report the offending line. Preserve safe loading and avoid arbitrary YAML object constructors.

### DSP512-R2-025 — 9.2 — parse(), tag_exists() and changelog checker

- **Category:** 2,4
- **Severity:** medium
- **Description:** The plain version regex accepts leading zeroes and non-ASCII decimal digits, which are not valid SemVer numeric components. A changelog date pattern also accepts impossible dates. git failures are not distinguished from absent tags.
- **Proposed fix:** Use a validated ASCII SemVer parser, validate dates as dates, check subprocess return code and run against the intended repository. Test 01.2.3, 1.٢.3, invalid dates and Git failure. https://semver.org/

### DSP512-R2-026 — 9.3, 11.4 — newest_version() and release-candidate CFF

- **Category:** 4
- **Severity:** high
- **Description:** The citation checker matches only headings of the form [digits.digits.digits], while module 11 requires a matching changelog and CFF for 1.0.0-rc.1. A valid release candidate cannot pass the advertised checker.
- **Proposed fix:** Parse complete SemVer including prerelease and build metadata; define selection of the intended release heading and compare exact version to the tag and CFF. Add a passing rc.1 fixture and a deliberately mismatched rc.2 fixture.

### DSP512-R2-027 — 9.3 — CFF example and license explanation

- **Category:** 2,4
- **Severity:** medium
- **Description:** The example declares type: software but assigns the lesson-text licence to the citation's software record; the prose acknowledges that the code has a separate licence. Automated metadata consumers may report the wrong licence for code.
- **Proposed fix:** Make the cited artifact's scope explicit; use the appropriate code licence for software-only metadata or the CFF multiple-licence representation for a mixed artifact, and preserve the component rights inventory. https://citation-file-format.github.io/

### DSP512-R2-028 — 9.4 — FAIR principles table and c1

- **Category:** 2,3
- **Severity:** medium
- **Description:** The Interoperable example treats a documented YAML schema and licence identifiers as sufficient evidence of FAIR4RS interoperability. These are useful steps but not necessarily evidence that another system can actually exchange data or that relevant qualified references are expressed.
- **Proposed fix:** Cite FAIR4RS I1/I2 and demonstrate an import/export with the published schema and references to dependencies or other objects; distinguish evidence of partial alignment from satisfaction of the principle. https://doi.org/10.1038/s41597-022-01710-x

### DSP512-R2-029 — 10.2 — Simulation, Usage counts and satisfaction

- **Category:** 1,4
- **Severity:** medium
- **Description:** The simulated before scores are Gaussian and post scores add an unbounded Gaussian gain, yet scores are labelled out of 100. The heavy/light split statistics are reported without the code that computes that split or specifies ties.
- **Proposed fix:** Use a bounded illustrative score model or call the values unbounded latent scores. Supply the exact grouping and summary code and state how ties at the median are treated. Distinguish simulation assumptions from real-world evidence.

### DSP512-R2-030 — 10.3 — sections.py and interpretation

- **Category:** 1,4
- **Severity:** medium
- **Description:** The simulation describes 91.2% of terms as finding a large effect, although the code only counts a raw gap above two points, without an inferential test. A raw threshold crossing is not evidence of a statistically supported effect.
- **Proposed fix:** Say 91.2% had an observed gap exceeding two points in the simulated run. Distinguish a point-estimate threshold from a declared test and avoid calling the frequency a false-positive rate.

### DSP512-R2-031 — 11.2 — card_html, Tanzil attribution

- **Category:** 2,4,5
- **Severity:** high
- **Description:** The rendered code outputs a plain text attribution to the Tanzil Project but no hyperlink and no full notice. The surrounding prose says both are shown beside the text, so the example does not implement the promised source handling.
- **Proposed fix:** Render an accessible explicit link to Tanzil and the required notice from the recorded publisher terms; test both in the built sacred-text component. This is a separate implementation defect from the licence naming issue in R1-027 and text-equality test in R1-067.

### DSP512-R2-032 — 11.2 — Month names in running project

- **Category:** 4,5
- **Severity:** medium
- **Description:** The model fixes transliterations Rabi' al-akhir/Jumada al-ula/Jumada al-akhira in the specification but the experiment in 12.2 uses Rabi' al-thani/Jumada al-awwal/Jumada al-thani. Valid alternate names become an uncontrolled change in a recognition test.
- **Proposed fix:** Record the source and accepted variants for each stable month ID, keep the stimulus and scoring key consistent across conditions, and accept documented equivalent answers unless the learning objective explicitly targets a named convention.

### DSP512-R2-033 — 12.2 — Repeat the plan with a different split

- **Category:** 4
- **Severity:** medium
- **Description:** Repeating the randomized comparison on the same twelve already studied names can introduce carryover from the first period. A new split does not restore baseline equivalence.
- **Proposed fix:** Use fresh matched item sets for independent repeats or explicitly define a counterbalanced design with prior exposure and carryover limitations. Keep the single-learner results descriptive unless the design supports more.

### DSP512-R2-034 — 12.2 — wider study analysis; q7 model

- **Category:** 4
- **Severity:** high
- **Description:** The planned analysis says all assigned included while allowing 20% dropout, but does not specify what is done for absent delayed outcomes. Assignment alone does not supply the missing test scores.
- **Proposed fix:** Define intention-to-treat estimand, missing-outcome handling, attrition reporting by condition and sensitivity analysis before the study. Do not equate excluding missing cases with inclusion of all assigned learners.

### DSP512-R2-035 — 12.4 — Depositing it, step 1

- **Category:** 2,4
- **Severity:** medium
- **Description:** The lesson categorically states a DOI cannot exist before deposit and the tagged citation file therefore cannot contain it. This ignores Zenodo's documented ability to reserve a DOI before publication (the automatic integration workflow may differ).
- **Proposed fix:** Teach both routes: reserve a DOI in a manual draft, include it in the exact release and publish that record; or use automatic deposit and add the issued identifier in subsequent metadata. Never invent a DOI or imply a reservation already resolves. https://help.zenodo.org/docs/deposit/describe-records/reserve-doi/

## Remaining scope

A full line-by-line review of 3.3–12.4 is still outstanding. In particular, every named research result and citation, all exercise keys and cards, and complete executable fixtures need systematic comparison with their authoritative sources. A lesson without a new entry must not be interpreted as having passed.

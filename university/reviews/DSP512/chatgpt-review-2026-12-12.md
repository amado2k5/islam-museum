# DSP512 — Course quality review (round 1)

**Course:** Open educational software: building, releasing and evaluating a learning resource.  
**Input:** DSP512-review.pdf, 519 PDF pages, course specification and 48 lessons.  
**Review status:** Substantial first-pass audit, not an exhaustive verification or approval.

## Coverage and limitations

I extracted text from all 519 pages and indexed all 48 lessons. I reviewed the course specification and lessons 1.1–3.2 in detail using the supplied text, including teaching, exercises, keys and cards; **3.3–12.4 received selective review** of teaching sections, examples, code, selected assessments and project instructions, not full line-by-line review. No lesson is certified as fully independently source-verified. The PDF is not a runnable repository; I did not execute every code sample, inspect the live course, test every interactive widget, independently validate all cited works or audit the final build. PDF extraction can reorder Arabic/bidi marks and wrap code; issues based on such uncertainty are marked accordingly. External verification in this pass was focused on the official Tanzil notice and CC BY-NC-ND legal code; other standards links identify authoritative correction targets, not a claim that every linked page was freshly inspected. Page numbers are PDF page numbers. Repeated instances of a systemic issue are consolidated rather than given duplicate IDs.

Categories: 1 factual grounding; 2 citation/technical accuracy; 3 attribution; 4 continuing-education/pedagogy; 5 Sunni scholarly material and religious boundaries. Severity: high = materially wrong or likely to cause significant failed practice, privacy or misleading claims; medium = substantive correction; low = limited precision issue; critical = immediate severe defect. Severity is editorial, not legal or religious judgment.

**Findings: 75** (26 high, 47 medium, 2 low, 0 critical).

## Boundary checks

- No definite instance of a new fatwa, independent hadith grade or authoritative Qur’anic interpretation was identified in the portions reviewed. Lesson 2.3 contains overbroad unattributed waqf assertions requiring correction. Lesson 5.4 explicitly requires named scholars for hadith gradings and referenced verified text.
- No definite typed Qur’anic verse or English verse rendering was identified in reviewed excerpts; lesson 5.4 uses invented non-scriptural Arabic fixtures and fictitious chapter numbers. This is not a full scan against the Qur’an or a guarantee that all 48 lessons satisfy the restriction.
- Legal discussions are generally labelled orientation, not legal advice, but categorical statements about rights, NC/ND and waqf need qualification as listed. No claim of professional qualification or accreditation was identified; specification pp. 19–21 and lesson 1.4 explicitly limit credentials and professional training.
- Optional adult usability participants are subjects of testing, not instructors or graders. Preserve the optional self-contained route. No new approval gate, human instructor, audio/video learning requirement or accreditation recommendation is made.

## Findings

### DSP512-001 — Specification, module 3 summary and 3.1 objectives

- **Category:** 1,2,4
- **Severity:** high
- **Description:** The summary says without a licence nobody may reuse a work; the lessons themselves acknowledge public domain, noncopyrightable facts and statutory exceptions. This makes a cautious project policy sound like universal law.
- **Proposed fix:** Say that a licence is one basis for reuse of protected expression; distinguish exceptions, public domain and permission. Make project policy explicit, not a legal ruling.

### DSP512-002 — Specification, pp. 19–20; 1.4; 10.4; 12.3

- **Category:** 4
- **Severity:** high
- **Description:** Publish all evaluation data/every data file conflicts with anonymous voluntary participation: small samples, timestamps and free-text notes can permit reidentification.
- **Proposed fix:** Publish safe aggregate or synthetic data and methods; withhold risky rows, identifiers and consent records, explaining exclusions. Allow private local data and a documented withdrawal cutoff.

### DSP512-003 — Specification, pp. 19–21; 1.4; 11.3

- **Category:** 4
- **Severity:** high
- **Description:** The rubric claims WCAG AA on automated and manual testing, but a partial checklist cannot establish conformance. Notebook/deck formats also have different evaluation scope.
- **Proposed fix:** Define the web content and all states covered, record every applicable A/AA criterion and conformance requirement, distinguish partial audit from conformance; for non-web material specify applicable guidance.

### DSP512-004 — Specification, pp. 3–21

- **Category:** 4
- **Severity:** medium
- **Description:** 48 × 65 minutes + 12 × 75 minutes + 600 + 180 minutes = 4,800 minutes exactly, but the project activities in modules 11–12 overlap the separate 600-minute authentic task. No explicit distinction between lesson time and extra project time.
- **Proposed fix:** Give a transparent allocation of the 80 hours showing which work belongs to the additional ten project hours, with optional extended tasks.

### DSP512-005 — Specification, glossary: Unicode; screen reader; lock file

- **Category:** 1,4
- **Severity:** medium
- **Description:** Unicode does not assign a code point to every character of every script; screen readers do not simply read the visible screen aloud; lock files do not necessarily pin the whole execution environment.
- **Proposed fix:** Use encoded characters and sequences, accessibility tree plus speech/Braille, and a resolved dependency graph for a particular ecosystem; separately record toolchain/platform.

### DSP512-006 — 1.1, Learn, Skinner; summary

- **Category:** 2,3
- **Severity:** medium
- **Description:** The 1954 argument is recast as immediate correctness feedback, omitting operant reinforcement, the distinction Skinner made central. Crowder is introduced without a direct citation.
- **Proposed fix:** Anchor the paraphrase in specific pages of Skinner 1954/1958; distinguish knowledge of results and reinforcement; cite a primary or historical source for Crowder.

### DSP512-007 — 1.1, worked example steps 2–5; q7

- **Category:** 4
- **Severity:** medium
- **Description:** The worked example introduces uptake and attitude although the taxonomy has four categories; it then asserts a particular small-step/feedback mechanism not supplied in the invented advertisement.
- **Proposed fix:** Extend the taxonomy to use and opinion or explicitly label them outside it. Supply a demonstration in the scenario before asserting the mechanism, otherwise report it as unverified.

### DSP512-008 — 1.2, Common mistakes; c2

- **Category:** 1,4
- **Severity:** medium
- **Description:** A tool beats no teaching in most trials is an unsupported generalization. The explanation dismisses newer phones as irrelevant, despite potential confounding by usability or wealth.
- **Proposed fix:** Remove the broad claim or cite a defined synthesis; say newer phones could confound the comparison, but differing instructional practice is the most direct alternative here.

### DSP512-009 — 1.3, c1; worked example; summary

- **Category:** 4
- **Severity:** medium
- **Description:** Satisfaction is classified as participation, and a delayed test without a baseline is said to measure a lasting change. A delayed score alone is performance at that time.
- **Proposed fix:** Add an Opinion category; distinguish delayed performance, change against baseline, transfer and causal effect. Update assessment explanations.

### DSP512-010 — 1.3, Learn, MOOC Pivot; q1

- **Category:** 2,3
- **Severity:** medium
- **Description:** The report is described as finding use shifted into degree and professional programmes, without separating measured HarvardX/MITx participation trends from the authors’ discussion of platform business models.
- **Proposed fix:** Give the specific dataset and years, and distinguish the empirical trends from the reported strategic pivot. Cite the relevant passage in Reich and Ruipérez-Valiente 2019.

### DSP512-011 — 1.4, claim ladder and c1

- **Category:** 1,4
- **Severity:** medium
- **Description:** The assertion each rung supports all lower rungs is not logically valid: a learning comparison does not establish WCAG conformance or a reproducible build.
- **Proposed fix:** Present an evidence taxonomy or ladder only for escalating learning claims; test engineering/accessibility separately.

### DSP512-012 — 1.4, worked example; q6

- **Category:** 4
- **Severity:** medium
- **Description:** The HifzHelper and QuranQuiz rewrites introduce scheduling, cited questions and rights inventory not established by the constructed input.
- **Proposed fix:** Provide those as scenario facts or use conditional statements. Do not model inventing evidence.

### DSP512-013 — 2.1, c2, rename condition

- **Category:** 4
- **Severity:** low
- **Description:** A single name-change term is classified as Meets the criteria, but it can establish only that this condition does not violate criterion 4.
- **Proposed fix:** Rename category to No failure established by this term; assess the whole licence separately.

### DSP512-014 — 2.2, q3 chronology

- **Category:** 2,4
- **Severity:** medium
- **Description:** The keyed order places the UNESCO forum (July 2002) before Budapest statement (February 2002).
- **Proposed fix:** Swap the first two entries and update explanation to include months.

### DSP512-015 — 2.2–2.4, UNESCO and NC discussion

- **Category:** 2,3
- **Severity:** medium
- **Description:** The lessons collapse Wiley’s 5Rs, the Open Definition and UNESCO’s definition into a single strict commercial-use test. UNESCO’s 2019 definition does not expressly state an unrestricted commercial-use requirement.
- **Proposed fix:** State the chosen strict 5R/Open Definition policy separately; distinguish disputed OER treatment of NC and quote the specific UNESCO definition rather than attributing the course policy to UNESCO.

### DSP512-016 — 2.3, sources and Read the source

- **Category:** 2,5
- **Severity:** high
- **Description:** No identified edition or page supports the specific Ibn Jama’a advice, and the reading guide and constructed example substitute for the actual primary passage. The course asks the learner for a precise Arabic citation it does not provide itself.
- **Proposed fix:** Supply a named accessible edition, chapter 4 on books, section/page locators and a faithful source excerpt or referenced paraphrase; distinguish each confirmed recommendation from course illustration. Verify the asserted first Hyderabad printing or omit it.

### DSP512-017 — 2.3, Endowing books; q2/q6/cards

- **Category:** 3,5
- **Severity:** high
- **Description:** The categorical definition of waqf as inalienable and removed from private ownership obscures school differences concerning ownership and conditions of substitution (istibdal). It is stated in the museum voice.
- **Proposed fix:** Describe the pattern of deeds documented by historians and attribute doctrinal formulations to named jurists/schools; label exceptions and avoid a universal legal verdict.

### DSP512-018 — 2.3, Attribution; c2/q4/cards

- **Category:** 1,5
- **Severity:** medium
- **Description:** The claim that scholarly attribution was enforced by reputation and not by a court is categorical, unsupported by a specific historical source. The contrast with modern law is then keyed as fact.
- **Proposed fix:** Describe reputation as one mechanism, cite documented instances and avoid claiming courts never mattered. Distinguish adab, transmission conventions and legal doctrine.

### DSP512-019 — 2.3, opening and comparison table

- **Category:** 1,4
- **Severity:** medium
- **Description:** Printing was not in use in Arabic-speaking lands is too broad (Arabic block-printed amulets predate this period); digital copies are also not literally costless to everyone.
- **Proposed fix:** Specify manuscript production predominated for scholarly books in this setting; distinguish negligible marginal copying cost from infrastructure and access costs.

### DSP512-020 — 2.4, worked example steps 3/6; c2

- **Category:** 2,4
- **Severity:** high
- **Description:** The CC BY-NC-ND example says copies cannot be redistributed and revise/remix are removed absolutely. Version 4.0 permits noncommercial sharing of unmodified copies and private adaptations; extra site wording conflicts with the named licence.
- **Proposed fix:** Specify version 4.0, distinguish unmodified noncommercial sharing from adapted sharing, flag conflicting site terms rather than presenting them as CC conditions. See https://creativecommons.org/licenses/by-nc-nd/4.0/legalcode §2(a).

### DSP512-021 — 2.4, source list; Open Source AI paragraph

- **Category:** 2
- **Severity:** medium
- **Description:** The 2024 separate AI definition is mentioned without its own source, and withholding training data is described without distinguishing data information from access to all training data.
- **Proposed fix:** Cite OSI Open Source AI Definition 1.0 directly and state its actual data-information requirement; avoid treating all unavailable raw data as a failure. https://opensource.org/ai/open-source-ai-definition

### DSP512-022 — 3.1, Berne read-source commentary

- **Category:** 2,3
- **Severity:** medium
- **Description:** Article 5(2) is generalized to protection from creation, although Berne art. 2(2) permits national fixation requirements and 5 concerns protection under the Convention.
- **Proposed fix:** Distinguish no formalities from eligibility/fixation and domestic rules; cite arts. 2(2), 5 and 6bis separately.

### DSP512-023 — 3.1, TASL, attribution and q7

- **Category:** 2,4
- **Severity:** medium
- **Description:** TASL is useful guidance, but CC BY 4.0 has additional supplied notices, modification history, reasonable manner and reinstatement terms; omission of attribution is presented as permanently ending permission.
- **Proposed fix:** Distinguish recommended TASL from §3 legal requirements, and note automatic reinstatement within 30 days of discovery when cured under §6(b). https://creativecommons.org/licenses/by/4.0/legalcode

### DSP512-024 — 3.2, opening and worked example

- **Category:** 4
- **Severity:** medium
- **Description:** The scenario has three pieces but lists MIT, Apache, GPL and an unlicensed sorting routine; the worked task calls the sorting routine MIT and then treats it as unlicensed.
- **Proposed fix:** Name four distinct files or remove the contradictory sorting routine reference; update inventory and model.

### DSP512-025 — 3.2, permissive/copyright and GPL sections; summary/cards

- **Category:** 2,4
- **Severity:** high
- **Description:** Permissive licence asks only notices is contradicted by Apache changed-file duties and BSD nonendorsement. GPL combined-work rule is generalized beyond derivative/covered works, and network delivery is described as never conveying anything (browser-delivered JS can be conveyed).
- **Proposed fix:** Separate MIT/BSD/Apache duties, covered combinations versus mere aggregates, server-only interaction versus copies delivered to clients. Cite GPLv3 §§0,5,6 and AGPLv3 §13.

### DSP512-026 — 3.2, Apache patent grant and model

- **Category:** 2
- **Severity:** medium
- **Description:** Apache patent grant summary omits patents necessarily infringed by the contribution alone or by combination with the work to which submitted, and retaliation wording is overbroad.
- **Proposed fix:** Use Apache 2.0 §3 scope, including cross-claims/counterclaims, and identify the patent licence for that work that terminates. https://www.apache.org/licenses/LICENSE-2.0

### DSP512-027 — 3.3, Tanzil terms; 3.4; 5.4

- **Category:** 2,3
- **Severity:** high
- **Description:** The text says Tanzil terms are not one of the Creative Commons licences. Tanzil’s published notice explicitly names Creative Commons Attribution 3.0 alongside its explicit verbatim-only condition.
- **Proposed fix:** Record both the named CC BY 3.0 and publisher’s stated no-change terms verbatim in the rights record; do not silently replace either or decide enforceability. Keep the stricter museum no-change rule. https://tanzil.net/docs/Text_License

### DSP512-028 — 3.3, Why open practice prefers BY and BY-SA; q2

- **Category:** 2,4
- **Severity:** high
- **Description:** ND is said to forbid translation, shortening or changing scripts outright, whereas 4.0 permits private adaptation and technical modifications needed to exercise rights. Opening claims NC blocks a school charging fees outright despite later acknowledging ambiguity.
- **Proposed fix:** Say sharing adaptations is not licensed under ND; differentiate necessary technical modifications. For NC use the primarily commercial advantage/compensation test, not a categorical rule about fees.

### DSP512-029 — 3.3, Data; c3 and summary

- **Category:** 2,4
- **Severity:** medium
- **Description:** CC0 is said to remove all doubt about every kind of right. A dedicator cannot waive rights they lack, and CC0 expressly excludes patent and trademark rights; privacy remains.
- **Proposed fix:** Describe CC0’s limited waiver/fallback and retained third-party rights; update the cloze and review. https://creativecommons.org/publicdomain/zero/1.0/legalcode

### DSP512-030 — 3.3, worked example Item A

- **Category:** 2,4
- **Severity:** medium
- **Description:** An NC-SA item is said to be unable to sit in a BY-SA resource at all; separate aggregation can preserve distinct licences even if it cannot be included in a fully open adaptation.
- **Proposed fix:** Distinguish collection from adaptation and the course’s all-open policy; leave out restricted material for this project without presenting aggregation as legally impossible.

### DSP512-031 — 3.4, rights inventory and model

- **Category:** 2,4
- **Severity:** medium
- **Description:** LicenseRef-Tanzil alone with a link is not a complete machine-readable SPDX/REUSE licence definition; SPDX expressions and REUSE require the corresponding custom licence text.
- **Proposed fix:** Keep exact source notice, licence information and relevant custom text in LICENSES/LicenseRef-Tanzil.txt if using REUSE; distinguish composite terms from a standard identifier. https://reuse.software/spec/

### DSP512-032 — 4.1, Plain formats compared

- **Category:** 1,4
- **Severity:** medium
- **Description:** All six formats are described as text openable in an ordinary editor, but EPUB is a ZIP container. A later recall in 4.4 implies PDFs only hold pictures.
- **Proposed fix:** Distinguish text formats from packaged EPUB; explain text PDFs and scanned PDFs separately; require round-trip semantic export, not merely opening a file.

### DSP512-033 — 4.1, metadata discussion

- **Category:** 2,4
- **Severity:** low
- **Description:** Dublin Core is described as readable by nearly every repository and catalogue, without evidence or an interoperability test.
- **Proposed fix:** Replace with widely supported vocabulary; give a complete example record, profile/version and sample import/validation.

### DSP512-034 — 4.2, SCORM/LTI and worked example

- **Category:** 4
- **Severity:** high
- **Description:** The task calls for producing and testing SCORM and Common Cartridge but provides only explicitly incomplete pseudocode/manifest and no self-contained package or platform. The public fallback cannot validate reporting.
- **Proposed fix:** Supply version-specific downloadable fixture and expected output, a local mock adapter and a clearly marked optional platform test. Do not claim SCORM conformance from the mock.

### DSP512-035 — 4.3, lab has_required_parts

- **Category:** 2,4
- **Severity:** high
- **Description:** Presence of actor/verb/object is not xAPI validity; the exercise provides only one statement generator call, not a fully checked set of five, and pins legacy 1.0.3 without contrasting IEEE xAPI 2.0.
- **Proposed fix:** Label it a minimal structural check; supply all five calls, validate object types, IRI, agent identifiers, result fields and timestamps against a named version; note legacy vs IEEE 9274.1.1-2023.

### DSP512-036 — 4.3–4.4, random account and local storage

- **Category:** 4
- **Severity:** high
- **Description:** A random account identifier is pseudonymous, not inherently anonymous, especially when repeated events and timestamps are linked. Local browser storage is not a guarantee that no data leaves the device.
- **Proposed fix:** Use synthetic xAPI records only, distinguish pseudonymity and anonymity, omit unnecessary identifiers/timestamps, avoid third-party scripts and inspect network requests. State clearing/export behaviour and shared-device risk.

### DSP512-037 — 5.1, Unicode and normalisation

- **Category:** 2,4
- **Severity:** medium
- **Description:** The Unicode definition overstates completeness; a global rule to normalize ordinary text on entry can destroy distinctions needed in manuscript/transcription data even if canonical equivalence is appropriate for comparison.
- **Proposed fix:** Preserve archival source bytes; use a documented normalization policy for derived comparison data. Distinguish code points, grapheme clusters, shaping and combining marks. https://unicode.org/reports/tr15/

### DSP512-038 — 5.2, parenthetical isolates and markup lab

- **Category:** 2,4
- **Severity:** medium
- **Description:** The recommendation to wrap every parenthetical containing Arabic in LRI/PDI ignores the intended base direction; forced LTR may be wrong for RTL content.
- **Proposed fix:** Use direction matching the isolate (RLI for known RTL, FSI for unknown), use bdi/dir in HTML, and give mixed punctuation and number test cases in both surrounding directions.

### DSP512-039 — 5.3, font test

- **Category:** 4
- **Severity:** medium
- **Description:** A specimen page can silently fall back to another font if the intended font is not installed or loaded, making a visual comparison untrustworthy. The lesson acknowledges loading but lacks a proof step.
- **Proposed fix:** Bundle exact permitted font files, check loaded face and fallback in browser tools, record version, test mark coverage and line height at zoom. Keep a fallback-font case.

### DSP512-040 — 5.4, build_index in sacred.py

- **Category:** 4
- **Severity:** high
- **Description:** The dict comprehension maps each simplified key to just one verse reference; multiple verses with equal simplified forms overwrite earlier references.
- **Proposed fix:** Use a mapping from key to list of references or a list of (key, reference) pairs; test duplicate keys and empty query, always retrieve original text by reference.

### DSP512-041 — 5.4, load/verse/check_integrity

- **Category:** 4
- **Severity:** high
- **Description:** load silently overwrites duplicate (sura, aya) keys and verse() does not invoke the integrity check. The parser only strips LF, so CRLF adds CR to displayed content. A SHA-256 match alone cannot prove correct reference mapping.
- **Proposed fix:** Enforce integrity before every build entry point; validate expected format, unique references, allowed verse ranges and completeness; explicitly parse declared line terminators without changing verse payload; test reference-to-rendered-text equality.

### DSP512-042 — 5.4, sample manifest and code in PDF

- **Category:** 4
- **Severity:** medium
- **Description:** The lesson expects an exact SHA-256 for a printed Arabic sample, but copying from a PDF can introduce bidi controls, reordered marks and altered newlines. The underlying fixture bytes are not provided in this PDF.
- **Proposed fix:** Supply actual UTF-8 fixture and manifest as downloadable files; show exact commands and expected output tied to those bytes. Do not infer a failing hash from PDF extraction alone.

### DSP512-043 — 6.1, WCAG 2.2 criteria table

- **Category:** 2,4
- **Severity:** medium
- **Description:** Consistent Help is summarized as same place on each page; SC 3.2.6 concerns same relative order of listed help mechanisms on pages in a set when repeated, unless user-initiated change.
- **Proposed fix:** Replace with precise scope, order and exception; update any matching questions. https://www.w3.org/TR/WCAG22/#consistent-help

### DSP512-044 — 6.2 and 6.4, links and landmarks

- **Category:** 2,4
- **Severity:** medium
- **Description:** The screen-reader protocol treats links out of context labelled read more as automatically failing 2.4.4; the AA/A distinction is important because link purpose may be determined from programmatic context under 2.4.4 (A).
- **Proposed fix:** Check link text together with programmatically determined context; distinguish the stricter link-only criterion 2.4.9 (AAA). https://www.w3.org/TR/WCAG22/#link-purpose-in-context

### DSP512-045 — 6.3, keyboard and status messages

- **Category:** 2,4
- **Severity:** medium
- **Description:** All functions work from keyboard omits the path-dependent input exception. role=alert is framed as what 4.1.3 requires, but assertive alerts are not appropriate for all status messages.
- **Proposed fix:** State the exception in 2.1.1 and use appropriate role=status/live region or alert depending on urgency; test dynamic updates without moving focus. https://www.w3.org/TR/WCAG22/

### DSP512-046 — 6.4, screen-reader protocol and Arabic

- **Category:** 4
- **Severity:** medium
- **Description:** One screen reader is reasonable for introductory practice, but cannot establish cross-platform accessibility. The statement only language tagging is a page fault overlooks DOM ordering, missing text, hidden labels and shaping-related accessibility issues.
- **Proposed fix:** Record exact browser/AT/version and scope; add tests of DOM text, reading order and accessible names, and state untested combinations. Do not require audio instructional material; assistive technology is the subject of the test.

### DSP512-047 — 7.1, heuristic detection probabilities

- **Category:** 1,4
- **Severity:** medium
- **Description:** The model 1−(1−L)^n assumes homogeneous, independent detection; inspectors often find overlapping issues for systematic reasons. The model is presented with false precision even though caveated.
- **Proposed fix:** Make independence and constant detection explicit; treat figures as illustrative rather than predicted coverage, report actual overlap and remaining unknowns.

### DSP512-048 — 7.2, SUS and think-aloud

- **Category:** 4
- **Severity:** medium
- **Description:** Five convenience participants do not justify a population confidence interval without sampling assumptions; the lesson treats the interval beyond 100 as evidence of strain but not the underlying nonrepresentative sampling.
- **Proposed fix:** Keep the mean, median, range and sample SD descriptive; if showing a t interval, label as an illustrative model under independent representative sampling, not a generalizable result.

### DSP512-049 — 7.3, service worker sketch, activate handler

- **Category:** 4
- **Severity:** high
- **Description:** The handler deletes every cache on the origin other than review-v1; on a shared origin it can delete caches belonging to unrelated resources.
- **Proposed fix:** Use a project-specific cache namespace and delete only matching obsolete caches. Include error handling and offline fallback, test first visit versus controlled reload.

### DSP512-050 — 7.3, worker precache and file weighing

- **Category:** 4
- **Severity:** medium
- **Description:** The precache list omits data, fonts and other linked resources; the size script is top-level only and gzip size is not necessarily transferred size.
- **Proposed fix:** Generate an explicit recursive asset manifest; separate local raw/compressed estimates from actual network transfers and verify each required offline asset.

### DSP512-051 — 7.4, Arabic plural rules and examples

- **Category:** 2,4
- **Severity:** medium
- **Description:** The lesson initially limits the function to whole numbers but says all fractional values are other; code returns few/many for fractional inputs such as 3.5. CLDR rules use numeric operands and discrete ranges.
- **Proposed fix:** Restrict function to nonnegative integers with validation, or use Intl.PluralRules with tested CLDR data. Do not claim a single other rule for all fractions; verify examples and use proper localized digits and grammar. https://unicode.org/cldr/charts/latest/supplemental/language_plural_rules.html

### DSP512-052 — 8.1, Git lab

- **Category:** 4
- **Severity:** medium
- **Description:** git init followed by git switch main assumes default branch main; Git installations can initialize master or a configured name. Identity setup is only described.
- **Proposed fix:** Use git init -b main (document supported Git version), give repo-local synthetic identity commands and file fixture. Explain staged versus committed changes.

### DSP512-053 — 8.2, clean build code

- **Category:** 4
- **Severity:** high
- **Description:** The generator never clears obsolete generated files, so a removed lesson remains in site/ on an incremental build but not a fresh build. It also writes paths from unvalidated lesson IDs.
- **Proposed fix:** Validate before build; generate into a fresh temporary output directory and replace on success; constrain IDs and detect duplicates; test deletion and empty inputs.

### DSP512-054 — 8.2, dependencies and lock file

- **Category:** 2,4
- **Severity:** medium
- **Description:** pip freeze exact versions do not pin distribution hashes, OS, Python or dependency artifacts; one pinned PyYAML package alone is not a reproducible environment.
- **Proposed fix:** Explain limits; record Python/OS/architecture, resolve transitive dependencies and optionally hash artifacts. Separate repeatable functional build from byte-identical build.

### DSP512-055 — 8.3, checks.py main, links, integrity

- **Category:** 4
- **Severity:** high
- **Description:** read_pages returning an empty list can yield zero accessibility/link problems; local links containing query strings or root-relative paths are misresolved, and fragment links are skipped. The sacred subprocess inherits working directory while sacred.py uses relative paths.
- **Proposed fix:** Fail on empty output and missing expected pages; parse URLs and resolve site-root paths and fragments; set cwd=ROOT or use anchored paths; test negatives.

### DSP512-056 — 8.3, search_key and unit test

- **Category:** 4
- **Severity:** medium
- **Description:** Removing all category Mn is described as removing every combining mark, but Mc and Me are other categories, and indiscriminate removal damages non-Arabic orthography. The claimed code-point escape representation is not shown clearly in the PDF.
- **Proposed fix:** Say exactly which marks are removed and only for derived search; add preservation tests, and provide original source file rather than rely on PDF bidi extraction.

### DSP512-057 — 8.4, schema and validator

- **Category:** 4
- **Severity:** high
- **Description:** The example schema permits empty source id/cite, arbitrary properties inside titles/cards, and duplicate IDs; the optional sacred reference accepts any digits, including impossible numbers. This undermines the stated content validation goals.
- **Proposed fix:** Use nested additionalProperties:false, nonempty strings, permitted Arabic field, explicit ID uniqueness/reference checks and separate real-vs-synthetic verse datasets. Validate each referenced source ID and each lookup.

### DSP512-058 — 9.1, documentation practice

- **Category:** 4
- **Severity:** medium
- **Description:** The course requires a novice to create runnable resources but documentation templates are not a substitute for a single complete starter repository; earlier practical examples are spread across modules with changing paths.
- **Proposed fix:** Supply one versioned starter tree and README with exact cross-platform commands, expected outputs and an offline fallback; map tutorials to the files they modify.

### DSP512-059 — 9.2, SemVer in learning resources

- **Category:** 2,4
- **Severity:** medium
- **Description:** Semantic Versioning applies to a declared public API; a version decision for content is ambiguous unless the compatibility contract is explicitly stated.
- **Proposed fix:** Define the public contract (stable IDs, schema, URLs and expected behavior) and which changes are breaking, feature or fix; distinguish editorial correction from software API change. https://semver.org/

### DSP512-060 — 9.3, check_citation.py

- **Category:** 4
- **Severity:** high
- **Description:** The checker can accept an empty authors list, invalid calendar date and missing required CFF fields; a regular expression alone does not establish date validity.
- **Proposed fix:** Use the CFF 1.2.0 schema/validator plus date and consistency checks; reject absent/empty authors, required message/title/version as appropriate. https://citation-file-format.github.io/

### DSP512-061 — 9.4, manifest generator

- **Category:** 4
- **Severity:** medium
- **Description:** The script excludes by basename and any SKIP path component; a legitimate nested file named like the output or a skip directory is omitted. A manifest also does not establish preservation or access.
- **Proposed fix:** Exclude explicit relative paths; define intended inventory, include hidden/source/licence files as appropriate, verify completeness and restore from archive.

### DSP512-062 — 10.1, Eghbal and bus factor

- **Category:** 1,4
- **Severity:** medium
- **Description:** The summary generalizes a qualitative account to most open projects. The 80% line-ownership proxy is not an actual bus factor, and commit/line counts omit operational knowledge.
- **Proposed fix:** Attribute bounded observations to Eghbal and label metric as a heuristic, not the bus factor itself; record dependencies, release access and backup/restore knowledge.

### DSP512-063 — 10.2, four kinds of evidence

- **Category:** 4
- **Severity:** medium
- **Description:** Evidence types are treated as disjoint; usage and satisfaction are folded into usability even though usage alone is not task effectiveness.
- **Proposed fix:** Distinguish observed task performance, satisfaction and reach; keep causal learning claims separate, while acknowledging evidence may inform multiple questions.

### DSP512-064 — 10.3, Hilton 2016; Read the source

- **Category:** 2,3
- **Severity:** medium
- **Description:** The course says it relies on the abstract and secondary summaries, but teaches specific methodological conclusions without locating the individual studies or exact review sections. The reading block is a constructed substitute.
- **Proposed fix:** Cite the review’s relevant pages and study tables, separate author conclusions from course interpretation, provide exact DOI and publicly available version where possible; distinguish non-significant differences from equivalence.

### DSP512-065 — 10.4, evaluation design and sample size

- **Category:** 4
- **Severity:** high
- **Description:** The one-group paired gain power calculation and a comparison-based causal study are different designs. A small pilot estimate of variability is unreliable, and support rules using a point estimate threshold plus interval excluding zero do not demonstrate a benefit at least that threshold.
- **Proposed fix:** Label the calculation as paired descriptive/planning only; specify target estimand and design, justify variability and attrition assumptions; for a minimum meaningful benefit require the lower bound to exceed that threshold or report evidence of any positive difference separately.

### DSP512-066 — 11.1, rights/specification

- **Category:** 4
- **Severity:** medium
- **Description:** The project’s requirement that all components are open conflicts with a marked verbatim-only Tanzil component. The model treats the inventory as sufficient even where third-party permissions are unresolved.
- **Proposed fix:** Make a precise component-level exception for the verified text, distinguish openness of own material from the entire bundle, and exclude unresolved items from claims of openness.

### DSP512-067 — 11.2, card_html and source checks

- **Category:** 4
- **Severity:** high
- **Description:** The implementation supports an optional ar field, but lesson 8.4’s schema does not explicitly define it. The earlier validator could accept arbitrary fields in cards. Tests that merely find escaped sacred text somewhere in HTML do not prove exact displayed content or correct reference.
- **Proposed fix:** Align schema and renderer; validate every card; parse rendered DOM, compare the specific sacred element against the correct reference, verify notice and absence of altered duplicate text.

### DSP512-068 — 11.3, audit scope

- **Category:** 2,4
- **Severity:** high
- **Description:** Testing each page type and a few states is a reasonable sample audit but does not establish that every full page and complete process conforms. The report’s claims and rubric must not overstate sample evidence.
- **Proposed fix:** Record scope, full applicable criteria and states; use partial-audit language unless evidence covers full conformance requirements. Check third-party widgets and all errors/feedback states.

### DSP512-069 — 11.4, clean rebuild commands and release tag

- **Category:** 4
- **Severity:** medium
- **Description:** git clone <the address of your repository> is a shell placeholder that cannot run literally; pushing a tag alone does not ensure an independent clean rebuild from the exact commit.
- **Proposed fix:** Use a concrete local fixture with a documented variable or URL; checkout exact tag, pin dependency source and compare outputs from that commit. Keep public publishing optional as stated.

### DSP512-070 — 12.1, constraint tests and volunteer results

- **Category:** 4
- **Severity:** medium
- **Description:** 320px width plus 200% text is a useful stress test but does not independently establish both WCAG 1.4.4 and 1.4.10; the constructed three-volunteer result cannot satisfy the pre-specified five-person criterion.
- **Proposed fix:** Report separately 200% resize and reflow equivalent to 320 CSS px (with allowed exceptions); preserve inconclusive result and avoid general usability claim. https://www.w3.org/TR/WCAG22/#reflow

### DSP512-071 — 12.2, randomisation test, c3 and propagated report

- **Category:** 1,2,4
- **Severity:** high
- **Description:** The six items are randomized once to each method, but the code independently reassigns outcomes within each of eight occasions using hypergeometric distributions. That is not the actual randomization design; p=0.5226 is not a valid randomization p-value for this experiment.
- **Proposed fix:** Retain item-by-occasion observations; enumerate the 924 fixed assignments of six of twelve items and recompute an item-level summary under each assignment, stating sharp-null and interference assumptions. If only aggregate counts are available, report descriptively; remove invalid p-value throughout.

### DSP512-072 — 12.2, confidence interval and interpretation

- **Category:** 1,4
- **Severity:** high
- **Description:** The independent-binomial interval treats repeated responses on the same six items as independent. Saying the true interval is if anything wider is not guaranteed; covariance could alter the result.
- **Proposed fix:** Do not present this interval as inferential evidence for this study. Show descriptive proportions and item-level variability, or an appropriate analysis matched to the assignment unit, with one-participant limitations.

### DSP512-073 — 12.3, claims validation code

- **Category:** 4
- **Severity:** high
- **Description:** os.path.exists accepts directories and arbitrary files and does not check that a file supports the claim, matches the release or is safe to publish. Non-measured status and an evidence path can also contradict one another.
- **Proposed fix:** Require valid statuses, nonempty unique claim IDs, regular paths within the release evidence directory, valid version/manifest hashes, and explicit unavailable evidence; keep semantic and privacy checks distinct from mechanical validation.

### DSP512-074 — 12.4, archive code and worked example

- **Category:** 4
- **Severity:** high
- **Description:** The supposedly complete archive contains site/ top-level entries and only CITATION.cff and CHANGELOG.md from rel/. It omits build source, data, requirements, tests, README, licences, report and evidence. It attempts open() on directories in site/. Thus it cannot rebuild as instructed.
- **Proposed fix:** Archive an explicit complete tracked release tree recursively, with normalized metadata and documented compressor; handle directories/symlinks safely, include all redistributable inputs and restore-test from the actual archive. Recalculate size/checksum and replace model values.

### DSP512-075 — 12.4, final commit and release

- **Category:** 4
- **Severity:** medium
- **Description:** Final metadata and evaluation documents differ from the tested candidate; even if core code is unchanged, the final archive and exact commit have not yet been shown to satisfy all checks.
- **Proposed fix:** Record changed files, retest impacted behavior and run all build/manifest checks against final tag, archive and restored copy. State which tests cover the final state.

## Remaining verification work

The outstanding scope is the line-by-line reading of lessons 3.3–12.4, citation-by-citation comparison with original texts and versioned standards, all answer keys and review cards, and executing original code fixtures with their actual dependencies. Absence of a finding is not evidence of correctness. The highest priorities from this first pass are the CC/Tanzil licence descriptions, the sacred-text lookup and validation, the statistical test in 12.2, the incomplete archive in 12.4, and privacy-safe evaluation reporting.

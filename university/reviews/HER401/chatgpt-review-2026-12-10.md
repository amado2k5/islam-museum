# HER401 — Manuscripts, codicology and digital preservation
## Course review findings — Round 1

**Reviewed edition:** HER401-review.pdf, built 2026-12-12; 466 PDF pages, course specification and 48 lessons in 12 modules.

**Coverage and limitations (read before using this report):** The complete PDF was accessible and its text was extracted. I closely inspected the specification and lessons 1.1–3.3, including their worked examples, questions, keys, feedback and cards available in the parsed text. Lessons 3.4–12.4 received a selective, cross-module audit, using the teaching sections, source blocks, worked examples and selected exercises, answers and cards; I did not read every line of those 37 lessons. All twelve modules are represented, but this is not a claim of exhaustive review. No lesson was wholly omitted from the targeted inspection. The original 466-page document was not individually visually checked page by page; Arabic bidirectional PDF extraction can alter glyph display, so final Arabic source files must be checked against the intended logical text. Live manuscript workspace, accessibility, links and any separate onsite materials were not tested. The PDF contains explicit synthetic examples; I have not treated their invented names as fraudulent historical assertions. External checks were targeted, not a verification of every edition, manuscript or scholarly assertion. Findings identified as attribution checks or source gaps are not proven false claims.

**Findings:** 92 total — 15 high, 64 medium, 13 low, 0 critical. Counts include confirmed internal inconsistencies, methodological problems, evidence gaps and improvements needed to satisfy stated outcomes; severity reflects impact on accuracy or learner practice, not certainty that a claim is false. No additional programme approval process is proposed.

**Categories:** (1) factual and historical grounding; (2) citations, names, dates, numbers, editions and rights; (3) attribution; (4) adult continuing education and technical method; (5) Sunni scholarly material and boundary compliance.

**Boundary screening:** The inspected material generally distinguishes historical audition certificates and ijazas from actual authorization; no instance of the course issuing an ijaza or independently grading a hadith was identified in the inspected sections. No clear fatwa or new authoritative doctrinal interpretation was identified. The waqf and collation discussions need more precise Sunni attribution. Qur'an codices are expressly excluded from transcription, but the typed basmala in the opening-formula context and embedded Qur'an passages in non-Qur'an books require explicit handling under the user's strict reference-only rule. This is not an exhaustive boundary clearance for all 466 pages. No allegation of sectarian bias is made without evidence.

**Priority:** Real manuscript practice and primary-source locators; inconsistent foliation; the reversed pastedown dating rule; actual transcription and point-count exercises; reliable rights metadata; the self-invalidating preservation package. The existing transparent evidence/uncertainty approach should be retained.

## Findings

### Course specification

#### HER401-001 — Real manuscript practice is promised, but the worked curriculum uses invented evidence

- **Location:** Course specification.
- **Category:** 4, 1.
- **Severity:** high.
- **Description:** The specification (pp. 5, 17, 21–23) promises a complete real IIIF manuscript, institution/shelfmark/terms in every lesson, real-image formative tasks and unseen-image assessment. The recurring Marj Qays collection and its notes, images, editions, URLs and licences are explicitly fictional; the PDF supplies textual descriptions rather than inspectable facsimiles. Fiction is not itself a factual error, but cannot demonstrate the practical outcomes or independently check the model answers.
- **Proposed fix:** Keep the simulations as scaffolding; supply an actual, rights-audited non-Qur'an manuscript with working catalogue, manifest, canvas IDs and selected images; add real practice sets and reference answers at the stated lesson locations, including a text-based alternative when the viewer fails. Do not describe fictional datasets as primary historical evidence.

#### HER401-002 — Required primary-source readings lack accessible passages

- **Location:** Course specification.
- **Category:** 2, 3, 4.
- **Severity:** high.
- **Description:** The specification promises Arabic reading with support from Ibn Badis, Ibn al-Salah, Qadi Iyad and Harun, but the lessons frequently give composed examples or paraphrases and send learners to library/purchase-only editions. The PDF cannot establish that the promised Arabic extracts are available onsite.
- **Proposed fix:** Give edition, volume/page or numbered chapter, a lawful stable link or supplied excerpt, glosses, and source-based self-check questions. Distinguish source reading from simulation; retain optional paid reading only as enrichment.

#### HER401-003 — Workload accounting needs explicit distinction between sessions and assessments

- **Location:** Course specification.
- **Category:** 4.
- **Severity:** low.
- **Description:** The 48 lessons comprise 46 × 70 + 2 × 80 = 3,380 minutes; module practice is 60 + 11 × 80 = 940 minutes; dossier 300 and final 180 add to 4,800 minutes (80 hours) only if the dossier and final are separate from the module sessions. The specification does not make overlap or independence explicit, especially for module 12.
- **Proposed fix:** State the workload arithmetic and whether the 300-minute dossier and 180-minute cumulative assessment are additional, estimated or included in workshops; remove double-counting if any. This is a clarification, not a confirmed arithmetic error.

#### HER401-004 — Unqualified prerequisite reference to concurrent/later content

- **Location:** Course specification.
- **Category:** 2, 3.
- **Severity:** medium.
- **Description:** ARB401, HAD401, MSP410, etc. are referenced in the specification and prechecks, although only ARB302 and RES401 are listed as prerequisites. Their sequencing and cited lesson numbers cannot be verified from this PDF.
- **Proposed fix:** Verify each reference against the actual curriculum dependency graph; add a short recap or optional reference rather than requiring an undeclared prerequisite. Do not change the founder's release process.

#### HER401-005 — Glossary conflates audition with its certificate

- **Location:** Course specification.
- **Category:** 1, 2.
- **Severity:** medium.
- **Description:** The glossary defines sama' as both audition and certificate. The act of hearing (sama') differs from the documentary record (qayd al-sama', tabaqat al-sama' in appropriate contexts).
- **Proposed fix:** Separate event, certificate and ijaza, and propagate the distinction to module 5 and cumulative review.

#### HER401-006 — Absolute checksum definition

- **Location:** Course specification.
- **Category:** 2, 4.
- **Severity:** medium.
- **Description:** Glossary p. 21 states that if a file changes the checksum changes. Distinct files can have identical finite hash values; cryptographic SHA-256 makes accidental collisions extraordinarily unlikely, not impossible.
- **Proposed fix:** Use 'a changed checksum establishes different bytes; matching SHA-256 values provide extremely strong practical evidence of fixity against a trusted baseline.'

#### HER401-007 — Unqualified priority claim for Harun's manual

- **Location:** Course specification.
- **Category:** 1, 2.
- **Severity:** medium.
- **Description:** Reading r6 calls Tahqiq al-nusus wa-nashruha the first modern Arabic manual of text editing. This is a historical priority claim without evidence or definition of modern manual.
- **Proposed fix:** Replace with 'an influential early modern Arabic manual' unless a documented bibliographical comparison supports priority; specify edition used and page range.

#### HER401-008 — Image accessibility and autonomous self-check missing from specification

- **Location:** Course specification.
- **Category:** 4.
- **Severity:** medium.
- **Description:** Visual recognition, damaged-letter reading, drag/match, JSON inspection and region selection are central; no equivalent accessible dataset or keyboard route is specified. Text descriptions alone assess interpretation of descriptions, not observation of letterforms.
- **Proposed fix:** Add zoomable accessible images, keyboard controls and text descriptions, machine-readable transcripts, explicit alternate text-based learning outcomes for those unable to inspect images, and unambiguous self-check rubrics. The live implementation was not tested.

### Module 1

#### HER401-009 — Contradictory page-turn direction

- **Location:** Lesson(s) 1.1.
- **Category:** 1, 4.
- **Severity:** medium.
- **Description:** Moving through a codex (pp. 26–27) correctly puts verso on right and following recto on left, but says to turn the leaf to the left; in a conventional right-bound Arabic codex one turns the leaf from left to right. A spread has a central gutter, not a spine on its right.
- **Proposed fix:** Distinguish closed-volume binding edge from open-spread gutter; illustrate f. 1r, then f. 1v right and f. 2r left with accurate arrows and alternative layouts.

#### HER401-010 — Offset anomaly has the wrong explanation

- **Location:** Lesson(s) 1.1.
- **Category:** 1, 4.
- **Severity:** high.
- **Description:** Worked example image 77 gives f. 38r where the nominal formula gives 37r. Skipped numeral or omitted image/leaf pair could explain this positive shift; an additional unnumbered leaf in the photographed sequence ordinarily shifts the folio number down, not up. Later modules use the unchanged offset.
- **Proposed fix:** Rebuild the fictional sequence consistently: distinguish skipped folio number, missing image pair and unnumbered inserted leaf; either label the anomaly as an independent exercise or specify a compensating anomaly before the later anchors.

#### HER401-011 — Image-count inference assumes one image per side

- **Location:** Lesson(s) 1.1.
- **Category:** 1, 4.
- **Severity:** medium.
- **Description:** Q7 model equates 206 leaf sides with 206 images, and treats eight as excess, even though scans may contain spreads, detail shots, duplicates and skipped sides. The figure is conditional, not an observation.
- **Proposed fix:** Say 206 sides; eight extra images only under the stated one-image-per-side, complete-capture assumption. Add a case with double-page scans and an unfoliated manuscript.

#### HER401-012 — Folio and canvas citation guidance too absolute

- **Location:** Lesson(s) 1.1.
- **Category:** 4.
- **Severity:** medium.
- **Description:** The lesson says only numbers written on leaves count as folio numbers and all viewers offer four controls. Unfoliated material is routinely cited by assigned foliation; viewers differ and canvas labels may be the best available reference.
- **Proposed fix:** Teach supplied foliation in brackets or local convention, distinguish canvas identifier from label and image index, and provide keyboard/share fallback.

#### HER401-013 — False discrepancy between extent and highest numeral

- **Location:** Lesson(s) 1.2.
- **Category:** 1, 4.
- **Severity:** medium.
- **Description:** The 103 leaves in the catalogue and a sequence ending at 101 followed by two unnumbered leaves are not necessarily different counts. The worked example and q6 treat them as disagreement even while acknowledging the total could agree.
- **Proposed fix:** Separate physical count from highest foliation numeral; classify as compatible on a condition until checked, consistently with later module 12.

#### HER401-014 — What images cannot show stated absolutely

- **Location:** Lesson(s) 1.2.
- **Category:** 1, 4.
- **Severity:** low.
- **Description:** The summary and cards say images do not show size, quire structure or true colour, although calibrated scales, gutter photography and colour targets may provide evidence. A camera may also record laid lines without transmitted light.
- **Proposed fix:** Specify ordinary flat images without scale/colour calibration or structural views; distinguish direct visible evidence from inference.

#### HER401-015 — Contradictory witness genealogy

- **Location:** Lesson(s) 1.3.
- **Category:** 1, 4.
- **Severity:** medium.
- **Description:** The composed source says Or. 0001 was copied directly from the author's fair copy, yet worked example step 2 says every surviving text is a copy of a copy. The course also conflates physical witnesses with independent lines in q6.
- **Proposed fix:** Draw an explicit stemma, say Or. 0001 is one remove, Or. 0000 two removes; ten dependent copies remain ten witnesses but do not provide ten independent routes to the exemplar. Qualify for contamination and later corrections.

#### HER401-016 — Apograph and fair-copy generalisations

- **Location:** Lesson(s) 1.3.
- **Category:** 1, 4.
- **Severity:** low.
- **Description:** The prose says every copy except the first is both an apograph and exemplar of the next, and fair copy is the form the author chose to release. Some copies derive from dictation, several exemplars or other processes and never serve as an exemplar; a fair copy may remain private.
- **Proposed fix:** Use relational definitions, not universal assertions; allow authorial fair copies that were not released and mixed transmission.

#### HER401-017 — Observation exercise uses incompatible image locator

- **Location:** Lesson(s) 1.4.
- **Category:** 4.
- **Severity:** medium.
- **Description:** Q6 names image 12 as f. 4r. In the standard sequence f. 4r is image 11, and image 12 is f. 4v. No exception has been established that early.
- **Proposed fix:** Correct to image 11/f. 4r or image 12/f. 4v and check all references throughout the corpus.

#### HER401-018 — Strict Qur'an-text boundary requires explicit handling of basmala

- **Location:** Lesson(s) 1.4; 4.1.
- **Category:** 4, 5.
- **Severity:** medium.
- **Description:** Both lessons type the full basmala in Arabic as a conventional book opening, not as Qur'an quotation. That distinction is valid as a documentary description, but the requested literal no-typed-Qur'an-text rule is stricter; the string also occurs at Qur'an 27:30 and is the opening of suras. This is a scope ambiguity rather than a claim that the basmala is always a quotation.
- **Proposed fix:** For a strict reference-only policy, replace typed formula with 'basmala (opening invocation; cf. Qur'an 27:30)' and keep examples descriptive. Do not reproduce verse text or translation in Qur'an examples. Apply the same decision consistently to future transcription exercises.

### Module 2

#### HER401-019 — Watermark evidence overstates terminus post quem

- **Location:** Lesson(s) 2.1.
- **Category:** 1, 2.
- **Severity:** medium.
- **Description:** A watermark type's earliest known occurrence in dated documents is not necessarily its first manufacture. Similar motifs recur, moulds differ, and the earliest surviving dated example cannot establish a strict lower bound for a sheet. Storage affects writing date, not whether the mould existed earlier.
- **Proposed fix:** Use probable date range from close mould/twin matching, dated comparanda and measurements; reserve strict TPQ for independently established invention/use dates. Revise q3/q6, summary and cards; identify e.g. Bernstein Memory of Paper as comparison aid, not proof.

#### HER401-020 — Leiden paper codex claim needs precise scope and catalogue locator

- **Location:** Lesson(s) 2.1.
- **Category:** 2.
- **Severity:** low.
- **Description:** Or. 298, Gharib al-hadith, dated 252/866, is a genuine example. 'Oldest dated' should specify dated Arabic paper codex with an explicit date, not earliest paper fragment or earliest paper document; secondary literature describes earlier fragmentary evidence.
- **Proposed fix:** Cite the Leiden catalogue under Cod.Or. 298, colophon f. 241v according to Voorhoeve's handlist and Witkam's published description, and clarify the definition; do not invent a manifest. See verification notes.

#### HER401-021 — Blanket contrast of Chinese and Islamic raw materials

- **Location:** Lesson(s) 2.1.
- **Category:** 1, 3.
- **Severity:** low.
- **Description:** The Bloom discussion says makers did not follow Chinese raw materials and used linen and hemp rags. Chinese papermaking also used hemp and recycled fibres; Islamic paper production varies by time and place.
- **Proposed fix:** Describe typical material choices and processing without an exclusive binary; give exact Bloom pages supporting the regional comparisons.

#### HER401-022 — Later foliation supposedly never cut

- **Location:** Lesson(s) 2.2.
- **Category:** 1, 4.
- **Severity:** high.
- **Description:** The comparison table, worked example step 3 and review cards say later numbering is never cut; books can be trimmed or rebound after any foliation, including modern numbering. An intact pencil numeral does not prove it postdates the last trimming.
- **Proposed fix:** Replace with 'cut mark predates that trimming; uncut mark alone does not establish relative date'. Distinguish quire numbering from foliation, and revise q3 and q7.

#### HER401-023 — Incorrect explanation of gaps in modern foliation

- **Location:** Lesson(s) 2.2.
- **Category:** 1, 4.
- **Severity:** medium.
- **Description:** The lesson and q7 claim a gap in modern numbering means loss or skipped numbers before the librarian began. A leaf may be lost after the librarian numbered the book; a skip happens during numbering; digitisation can omit it.
- **Proposed fix:** List alternative sequences and require checking neighbouring images, surviving folio numbers and other evidence before drawing a conclusion.

#### HER401-024 — Quire boundaries assumed beyond the evidence

- **Location:** Lesson(s) 2.2.
- **Category:** 1, 4.
- **Severity:** medium.
- **Description:** The worked example projects first four putative quinions to f. 60v and describes the break as at the end of quire 6, despite no quire signatures there and known offset anomalies. The catchword table does not establish physical collation.
- **Proposed fix:** Call f. 60v a predicted boundary only, and state that a missing whole quire is not supported without a physical or textual extent estimate. Teach a collation formula and distinguish observed gatherings from predicted ones.

#### HER401-025 — Ink labels and chemical behaviour too categorical

- **Location:** Lesson(s) 2.3.
- **Category:** 1, 2.
- **Severity:** medium.
- **Description:** Midad and hibr are treated as direct equivalents for carbon and iron-gall ink in q1 and cards; usage overlaps historically, mixed inks exist. Carbon inks may change visually through binder/substrate/deterioration, and iron-gall inks need not turn brown.
- **Proposed fix:** Qualify terms as usage in specific technical sources; retain colour/corrosion as diagnostic hypotheses, not chemical identification; use carbon/iron-gall/mixed as material categories.

#### HER401-026 — Composed recipe is not the specified primary reading

- **Location:** Lesson(s) 2.3.
- **Category:** 3, 4.
- **Severity:** medium.
- **Description:** The source clearly disclaims quotation from Levey, but the lesson's objective is to read an actual recipe from the attributed treatise. The exercise and keys all use the simulation and provide no section/page or source extract.
- **Proposed fix:** Use a precise Levey page and Arabic edition reference or lawful excerpt, with corresponding ingredient/step answers and ambiguity notes. Keep the composed recipe labelled as preparation.

#### HER401-027 — Ruling terminology and inference

- **Location:** Lesson(s) 2.3.
- **Category:** 1, 4.
- **Severity:** low.
- **Description:** The text calls board impressions dry-point ruling and implies changes of count require a different board or ruling hand; dry-point stylus ruling and cord-board impressions are distinguishable, and one board may be used differently.
- **Proposed fix:** Describe cord-impressed and stylus ruling separately, and include alternative layout choices and skipped lines. Avoid identifying ruling solely by line count.

#### HER401-028 — Pastedown date inference reversed

- **Location:** Lesson(s) 2.4.
- **Category:** 1, 4.
- **Severity:** high.
- **Description:** Q2 matches a pencil shelfmark to a modern mark 'so the pastedown is at least that late'. A mark on the pastedown establishes that the surface existed when the mark was made, not that it was made then or later.
- **Proposed fix:** Teach the terminus ante quem for the substrate (subject to transferred/reused material), separate date of inscription, and correct the answer key.

#### HER401-029 — Wear and modern annotation do not establish rebinding

- **Location:** Lesson(s) 2.4.
- **Category:** 1, 4.
- **Severity:** medium.
- **Description:** Worked sentence 3 infers likely repair or replacement because the joint is split and a pencil shelfmark is present. A split shows damage, and a recent annotation can be written on an original pastedown; neither establishes a repair.
- **Proposed fix:** Use only actual repair traces or documented structural discontinuities; the worm-channel discontinuity is consistent with later binding but admits alternatives.

#### HER401-030 — Envelope flap and Islamic binding generalised

- **Location:** Lesson(s) 2.4.
- **Category:** 1, 4.
- **Severity:** medium.
- **Description:** The prose and exercises present a case with flap folding over the outside upper board as the defining Islamic binding. Many Islamic bindings lack flaps, and envelope flaps can tuck under the upper cover; some other traditions use protective flaps. Construction varies and leather-covered boards need not be made solely of pasted paper.
- **Proposed fix:** Use Scheper's regional terminology and examples of flap inside/outside, missing or never present, and different constructions. Distinguish a common feature from a necessary or exclusive one.

#### HER401-031 — Binding date logic imprecise

- **Location:** Lesson(s) 2.4.
- **Category:** 1, 4.
- **Severity:** low.
- **Description:** Q6 treats the claimed nineteenth-century binding as mere decoration and says a not-after is available only if on the 'original' block. A dated actual binding event establishes the prior existence of the leaves demonstrably present then, even if it is a rebinding. An older reused cover does not.
- **Proposed fix:** Distinguish manufacture of the cover, actual date of attachment, and subsequent replacements. Revise rubric and model accordingly.

### Module 3

#### HER401-032 — Fragment C line count reversed

- **Location:** Lesson(s) 3.1.
- **Category:** 1, 4.
- **Severity:** medium.
- **Description:** The source explicitly gives B five lines and C eleven lines, but 'What it shows' and worked example step 4 describe C as having fewer lines.
- **Proposed fix:** Change both to 'more lines (11 versus 5)' and check script classification feedback.

#### HER401-033 — Early pointing and script history generalised

- **Location:** Lesson(s) 3.1.
- **Category:** 1, 2.
- **Severity:** medium.
- **Description:** The claim that early Arabic was simply a skeleton and 'extra marks that later made the text unambiguous' overstates the outcome; consonant marks are attested before Islam, and even marked Arabic may admit ambiguity. Early Qur'an script families and vertical/horizontal format overlap.
- **Proposed fix:** Distinguish pre-Islamic attested dots, selective early Qur'anic pointing and later regularisation; avoid treating all early book scripts as angular or all Hijazi as one narrow band. Add actual reference figures (Qur'an as image only).

#### HER401-034 — Radiocarbon explanation incomplete

- **Location:** Lesson(s) 3.1.
- **Category:** 1, 4.
- **Severity:** low.
- **Description:** The discussion cites radiocarbon as a dating method but does not say parchment testing dates animal material, not the time the ink was applied.
- **Proposed fix:** State calibrated interval, possible stock age and limits; separate dated colophon/endowment from material dating.

#### HER401-035 — Chester Beatty example lacks shelfmark

- **Location:** Lesson(s) 3.2.
- **Category:** 1, 2.
- **Severity:** medium.
- **Description:** The dated Ibn al-Bawwab Qur'an is a real example but not given a shelfmark or stable catalogue locator, despite the course's exact-citation objective. The claim 'only securely attributed surviving work' should specify codex rather than all works unless supporting scholarship is provided.
- **Proposed fix:** Supply holding institution catalogue identifier and direct record; the library-hosted monograph identifies it as K. 16, dated 391/1000–1001 and attributed to Ibn al-Bawwab. Verify the current identifier in the digital catalogue; use the older identifier as a cross-reference. Attribute the authentication conclusion.

#### HER401-036 — Naskh pointing and riqa' description

- **Location:** Lesson(s) 3.2.
- **Category:** 1, 4.
- **Severity:** medium.
- **Description:** The Six Pens table and cards overstate clear/even pointing as a defining feature of naskh; ordinary naskh can be sparsely dotted. Historical riqa' (الرقاع) is not the later Ottoman ruq'a (الرقعة) familiar as an everyday handwriting style.
- **Proposed fix:** Add the distinction with visual examples, specify historical documentary uses and treat pointing as a variable scribal feature. Fix recurring identification keys that rely on pointing alone.

#### HER401-037 — School and manner treated as equivalent

- **Location:** Lesson(s) 3.2.
- **Category:** 1, 4.
- **Severity:** low.
- **Description:** Q7 model says resemblance to Yaqut's manner cannot be checked from images. Stylistic resemblance can be tested by comparison with authenticated samples; direct instruction or affiliation requires independent evidence.
- **Proposed fix:** Distinguish resemblance, stylistic attribution and documented teacher lineage; use calibrated phrasing.

#### HER401-038 — Nasta'liq baseline and language inference overstated

- **Location:** Lesson(s) 3.3.
- **Category:** 1, 4.
- **Severity:** medium.
- **Description:** The lesson says each successive word is lower and claims the script likely means the work is not Arabic religious or literary writing. The downward slopes often occur within word groups and reset; Arabic works and religious texts were written in Persianate scripts.
- **Proposed fix:** Use within-group hanging baseline and variable composition, name Mir Ali Tabrizi fully, identify language from text rather than script, and add regional examples of Arabic use.

#### HER401-039 — Maghribi dot exceptions omitted

- **Location:** Lesson(s) 3.3.
- **Category:** 1, 4.
- **Severity:** low.
- **Description:** Fa' below and qaf above are useful conventions, but final and isolated letters may be unpointed under some western conventions. The quick test is not unique to all manuscripts in that family.
- **Proposed fix:** Add qualification for positional and regional variation, and require multiple letterform features in the key.

#### HER401-040 — Letterform lab omits position-specific distinctions

- **Location:** Lesson(s) 3.4.
- **Category:** 1, 4.
- **Severity:** medium.
- **Description:** The specification calls for each letter in all positions, while the lesson's table groups letters by outline; e.g. fa'/qaf and tooth-group members do not share all final/isolated forms. Non-joining ra' has no ordinary joining form, though a pen can touch the next letter.
- **Proposed fix:** Provide actual isolated/initial/medial/final glyph specimens for each applicable letter, with nonjoining positions marked N/A, a distinct not-observed category, and position-dependent groups. Do not equate accidental touching with joining.

### Module 4

#### HER401-041 — Incipit/explicit examples are paraphrases rather than identifying transcriptions

- **Location:** Lesson(s) 4.1.
- **Category:** 2, 4.
- **Severity:** medium.
- **Description:** The composed record and exercise report that the author says a friend requested a text and that it ends with a prayer, rather than an exact non-Qur'an incipit/explicit. Such paraphrases are not searchable identifiers.
- **Proposed fix:** Give exact non-Qur'anic source text with line/canvas and uncertainty marks, clearly separate translation and paraphrase, and note institutional incipit conventions (some include opening formulae). If a genuine Qur'an citation appears use reference only.

#### HER401-042 — Hadith abbreviation expansion needs attested context

- **Location:** Lesson(s) 4.2; 6.2; 6.3.
- **Category:** 1, 2, 4.
- **Severity:** medium.
- **Description:** The synthetic report in 6.2 case 4 and 6.3 specifies nun + alif (نا) and expands to haddathana; this may be used for حدثنا in historical practice, but also can represent other verbs depending on convention and context; the lesson treats it as a decided expansion with no comparative evidence. The preceding 3.3 gives different forms (ثنا and أنا).
- **Proposed fix:** Provide the relevant Ibn al-Salah type/chapter and Gacek entry with documented specimen; list multiple attested possibilities where relevant and mark the chosen expansion as provisional unless parallel usage establishes it. Retain written letters separately.

#### HER401-043 — Ibn al-Salah's collation rules flatten qualified scholarly disagreement

- **Location:** Lesson(s) 4.3.
- **Category:** 3, 5.
- **Severity:** medium.
- **Description:** The source summary says an uncollated copy is not to be relied on. Ibn al-Salah discusses circumstances and differing views on transmitting from a copy not compared with the original; a categorical prohibition is an over-compressed summary. The paraphrase also collapses tashih and tadbib without exact passages. The exact passage and translation were not independently inspected in this pass; this is a targeted attribution check rather than a verified misquotation.
- **Proposed fix:** Cite the specific type on writing/ ضبط and separate the preferred precaution, reported permissions with conditions, and disagreements in Qadi Iyad and Ibn al-Salah; use named attribution in all keys. Do not turn historical methodology into a museum ruling.

#### HER401-044 — Marginal-hand chronology overclaimed

- **Location:** Lesson(s) 4.4.
- **Category:** 1, 4.
- **Severity:** medium.
- **Description:** Different ink, smaller/slanting handwriting and similarities in lam-alif may suggest different writing episodes but do not establish that a note is by a later reader or the original scribe. Some keys classify notes by hand with stronger confidence than the fictional evidence warrants.
- **Proposed fix:** Record physical features, then attribution and chronological relation separately; use overlap, cropping, dated notes and repeated discriminating letterforms as evidence. Keep note 6 unresolved.

### Module 5

#### HER401-045 — Mixed precision in Hijri conversion

- **Location:** Lesson(s) 5.1.
- **Category:** 1, 2, 4.
- **Severity:** medium.
- **Description:** The conversion table for 652 and 757 agrees with an independently implemented standard civil tabular algorithm. But the year-only approximation formula is described as accurate within weeks without specifying the approximation and leap variant; calendar differences are not invariably one day, especially if a source contains a scribal error.
- **Proposed fix:** Name the civil/tabular epoch and intercalation rule or a stable concordance edition; retain original formula and observational uncertainty; do not promise a fixed error bound. The 28 Ramadan 652 example is 11 Nov 1254 Julian and Wednesday under the chosen algorithm.

#### HER401-046 — Unclear description of colophon sequence

- **Location:** Lesson(s) 5.1.
- **Category:** 4.
- **Severity:** low.
- **Description:** The lesson says Or. 0000 carries the completion formula, then a gap, then three short lines, while the established source in 1.4 says 11 lines of text, gap, then the three narrowing lines, first of which is the completion formula.
- **Proposed fix:** Align the narrative to the reference and preserve the unread rubbed line as distinct from the visible formula.

#### HER401-047 — Waqf definition needs Sunni legal attribution and scope

- **Location:** Lesson(s) 5.2.
- **Category:** 1, 5.
- **Severity:** medium.
- **Description:** The prose defines waqf as a gift that takes a thing out of private ownership for a lasting purpose. Sunni schools differ on legal ownership, duration and legal effects; the description risks presenting one doctrinal formulation as universal. The note's condition is not proof of legal validity.
- **Proposed fix:** Describe historically recorded endowment as dedication of property/benefit to specified purpose, attribute precise doctrinal formulations to named school/source, and separate documentary claims from validity. Keep the course non-ruling.

#### HER401-048 — Purchase and seal dating inference

- **Location:** Lesson(s) 5.2.
- **Category:** 1, 4.
- **Severity:** medium.
- **Description:** Worked example calls the purchase a floor for no other event than the purchase; the note is evidence for a copy's existence by the purchase date if original to that copy, while overlying stamp shows relative sequence, not date or lawful title. Calling the transaction 'lawful purchase' requires attribution to wording of note.
- **Proposed fix:** Use 'the note reports a purchase described as lawful'; distinguish event date, inscription date, evidence of presence, and rights/ownership claims.

#### HER401-049 — Audition/ijaza definitions omit oral permissions and category distinctions

- **Location:** Lesson(s) 5.3.
- **Category:** 1, 5.
- **Severity:** medium.
- **Description:** Ijaza is described as permission 'written by an authority', though the permission need not be written; the historical note records it. Samāʿ and reading to the shaykh (qira'a/'ard) are distinct reception modes in hadith methodology, though documentary uses of sama' can be broader.
- **Proposed fix:** Define the act versus surviving record and explicitly attribute hadith reception categories to Ibn al-Salah; state that this course gives no transmission permission. A certificate records claimed attendance, not independent authentication or comprehension.

#### HER401-050 — Timeline ceiling depends on unnumbered note leaf's association

- **Location:** Lesson(s) 5.4.
- **Category:** 1, 4.
- **Severity:** medium.
- **Description:** The timeline uses purchase/audition as an upper bound for Or. 0000. The conditions are acknowledged in places, but a note on a later inserted or transferred leaf may relate to another copy; the notes are on unnumbered leaves, and no structural evidence establishes association.
- **Proposed fix:** Carry the conditional in every timeline row and final model; distinguish document date, event date, attachment and identification of copy. Never assert a definite terminus ante quem without that linkage.

### Module 6

#### HER401-051 — Diplomatic transcription versus editorial supplement not fully separated

- **Location:** Lesson(s) 6.1.
- **Category:** 4.
- **Severity:** medium.
- **Description:** The course calls diplomatic text a faithful report yet later lets the transcriber insert conjectural and witness-supplied letters within the same layer. Marking helps but mixes visible and reconstructed data; there is no defined policy for separate raw representation.
- **Proposed fix:** Define a strictly observational base plus explicitly labelled restoration/interpretation layer, or say this is an annotated diplomatic transcription and preserve the raw gap alongside each supply.

#### HER401-052 — Scraping incorrectly classified as not deletion

- **Location:** Lesson(s) 6.2.
- **Category:** 1, 4.
- **Severity:** high.
- **Description:** Case 6 explicitly describes a word scraped away and says it is a loss made by hand 'and not a deletion'. An intentional erasure is a deletion even if illegible; TEI can nest gap within del and record erasure technique, agent and uncertainty.
- **Proposed fix:** Distinguish material loss from intentional erasure and unknown cause; encode unreadable erased text using del with nested gap if intentional erasure supported, otherwise gap plus damage note. Revise table, example and feedback; source TEI P5 ch. 12.

#### HER401-053 — Course signs misread as standard equivalents

- **Location:** Lesson(s) 6.2.
- **Category:** 1, 4.
- **Severity:** medium.
- **Description:** The six signs are a local adaptation; Leiden normally uses different signs for restorations, erasures and corrections depending on discipline, and half brackets have different meanings in other projects. A sign for gap merges illegible extant text with physically missing support.
- **Proposed fix:** Keep the explicit local legend everywhere, distinguish lost/illegible/erased with reason, extent and certainty; demonstrate TEI gap reason, supplied reason/source, unclear and del/add combination rather than imply one-to-one equivalence.

#### HER401-054 — Spelling and pointing categories need explicit separation

- **Location:** Lesson(s) 6.3.
- **Category:** 1, 4.
- **Severity:** low.
- **Description:** The source counts two absent hamza/madda forms (اداب and احمد) and one unpointed word, while الحكمه ends in an undotted ha-shaped form interpreted as ta marbuta. The counts are plausible under a convention treating the latter as spelling, but that convention is not explicit enough to reproduce the counts.
- **Proposed fix:** Separate missing hamza/madda from grapheme replacement, distinguish missing consonantal dots from ha'/ta marbuta spelling, and enumerate actual changes per token. Do not silently regularise the diplomatic layer.

#### HER401-055 — Normalization rules conceal ambiguous reading decisions

- **Location:** Lesson(s) 6.4.
- **Category:** 1, 4.
- **Severity:** high.
- **Description:** Line 7's first letter in ٮقطع is unpointed, but the first workshop treats the normalization as straightforward. Lesson 12.2 later explicitly acknowledges the reading is preferred rather than decided and changes the marking. This leaves earlier model and practice keys teaching a method the final dossier corrects.
- **Proposed fix:** Teach the preferred reading with uncertainty and alternatives from the outset; cross-reference the later exercise as a deliberate revision only if the early answer is labelled provisional. Keep grammatical inference separate from orthographic normalization.

#### HER401-056 — Difference count and hamza taxonomy not reproducible

- **Location:** Lesson(s) 6.4.
- **Category:** 1, 4.
- **Severity:** medium.
- **Description:** Q5 provides aggregate 22 changes split by categories without an exhaustive per-token table for all ten lines; categories overlap (e.g. madda is a grapheme/hamza convention; alif spelled out can involve several edits). A row-per-word count is not the same as character edits.
- **Proposed fix:** Supply a complete 10-line diplomatic-to-normalized diff with one token identifier per change and a clear multi-category counting rule; let learners recompute totals from the supplied data.

### Module 7

#### HER401-057 — Incorrect candidate count in worked example

- **Location:** Lesson(s) 7.1.
- **Category:** 1, 4.
- **Severity:** high.
- **Description:** For ٮحب the final ب is rendered as pointed ba and the source says the second word has unpointed teeth. The model treats the final position as having five possible tooth-group letters, although final ba/ta/tha, nun and ya have different outlines; it also opens the hooked bowl without explicitly saying whether that letter is unpointed. Its 75-string answer is not consistent with the stated observed marks or position-specific letterform table.
- **Proposed fix:** Rebuild candidate enumeration from visible position-specific skeleton and observed dots. If only the initial tooth is ambiguous and the other two letters are fixed, the initial set is five candidates before lexical checks; if the bowl is also ambiguous, enumerate its three candidates separately. Fix all corresponding questions and answers.

#### HER401-058 — Joined-group example drops a visible final letter

- **Location:** Lesson(s) 7.1.
- **Category:** 1, 4.
- **Severity:** high.
- **Description:** The method says that alif divides ٮٮات into ٮٮا and ٮ. The original final ت is a dotted letter, not the dotless tooth shown as the second group. An alif breaks the join, so the following ta is isolated in this group. The exercise must not remove visible points during decomposition.
- **Proposed fix:** Write the groups as ٮٮا and ت (isolated); enumerate only actually undotted shapes. Update the claimed 125 possibilities if based on the final letter being ambiguous, and explain the position-specific rules.

#### HER401-059 — Lexical and grammar filtering claimed exhaustive

- **Location:** Lesson(s) 7.1.
- **Category:** 1, 4.
- **Severity:** medium.
- **Description:** The worked example says third person after man excludes all other readings, and labels the second word decided by the first. Grammar and sense support the preferred conventional reading, but the list of lexical possibilities is not shown as an exhaustive dictionary search and scribal errors or alternative constructions are possible.
- **Proposed fix:** Give a transparent lexicon lookup, label chosen reading preferred when residual alternatives depend on context, and preserve uncertainty. Do not teach a false certainty from a synthetic skeleton.

#### HER401-060 — Letter-count rejection of the parallel witness is too strong

- **Location:** Lesson(s) 7.2.
- **Category:** 1, 4.
- **Severity:** medium.
- **Description:** Case 3 correctly subtracts 17 clear letters from the range 24–28, giving 7–11, and counts the parallel as 14 letters. But the model says it does not fit the space based on that count alone, without measuring physical widths, spaces, final shapes or possible narrower writing. A failed average-length test is not a physical impossibility.
- **Proposed fix:** Retain the gap and parallel reading separately, report the 14-letter reading as longer than the estimated range, and use measured widths of comparable letter sequences before excluding it. The decision not to supply is prudent.

#### HER401-061 — Damage causes inferred from visual appearance

- **Location:** Lesson(s) 7.2.
- **Category:** 1, 4.
- **Severity:** medium.
- **Description:** The case labels wormhole, ink corrosion and water damage as facts though ordinary images may support only a hypothesis. Matching holes on nearby leaves need not establish insects or original conjugacy.
- **Proposed fix:** Report observable geometry, edge, distribution, stains and likely cause separately. Include alternatives and flag inability to inspect material or imaging modalities.

#### HER401-062 — Tashif and tahrif treated as strict binary

- **Location:** Lesson(s) 7.3.
- **Category:** 1, 3.
- **Severity:** medium.
- **Description:** The textbook distinction based on dots versus letter shape is used as if stable across classical authors. The terms overlap and classifications depend on the scholar; tahrif can also be broader. The example النبات versus الثبات is plausible tashif but should not establish direction of copying from one reading alone.
- **Proposed fix:** Attribute specific definitions to Harun and classical sources with pages, note variant usage, and say the difference is compatible with a pointing error, without inferring genealogical direction.

#### HER401-063 — Damaged-letter exercise reveals the answer and overstates certainty

- **Location:** Lesson(s) 7.4.
- **Category:** 1, 4.
- **Severity:** high.
- **Description:** Line 6 of the source types the complete words يوثق and بعلمه even though the third letter of the former is described as lost and the third letter of the latter as ambiguous. This gives the learner the intended answers rather than the physical evidence. The second-pass model also decides lam from the absence of a kaf inner stroke although the relevant top is obscured.
- **Proposed fix:** Mask lost/uncertain letters in the exercise, retain original evidence and alternative candidates in the key, and compare same-position forms at similar image quality. Keep the reading preferred if the discriminating stroke is hidden.

### Module 8

#### HER401-064 — Catalogue contradictions should be diagnosed more precisely

- **Location:** Lesson(s) 8.1.
- **Category:** 1, 4.
- **Severity:** medium.
- **Description:** The fictional catalogue's 771 date and alleged autograph of an author's pupil are labelled contradictory unless Yusuf is the pupil; if author of 6th AH and pupil copies in 771, the chronology is highly implausible even if Yusuf is that pupil. A pupil's autograph is not the author's autograph.
- **Proposed fix:** Check chronological interval (end of 6th century to 771 is more than 170 lunar years), distinguish autograph of a work from handwriting of a transmitter, and label intentionally erroneous record accordingly.

#### HER401-065 — Composite-volume evidence overstates change of paper and identity

- **Location:** Lesson(s) 8.2.
- **Category:** 1, 4.
- **Severity:** medium.
- **Description:** The source establishes different paper in Part B, same hand in A and C, but not the paper of C or a direct textual continuation. 'What it shows' says breaks agree with changes of hand and paper, including B/C, without documenting C's paper. Same hand is insufficient to establish a single production unit.
- **Proposed fix:** Describe A/B and B/C separately, compare actual ending/incipit and collation, and record C's support as unknown. Retain unidentified parts rather than conjecture a title.

#### HER401-066 — Bibliographical exercise not a real lookup

- **Location:** Lesson(s) 8.2.
- **Category:** 2, 4.
- **Severity:** medium.
- **Description:** The specification promises searches of Kashf al-zunun, Brockelmann and Sezgin; the lesson provides an explicitly invented dictionary entry instead. These works are not complete incipit indexes, and title search may miss generic entries.
- **Proposed fix:** Supply real non-Qur'an example with volume/page, exact edition, digitized searchable reference and record of a negative result. Teach search by title variants, author and independent incipit comparison rather than treating each work as an incipit database.

#### HER401-067 — Authority-file practice lacks real authority identifiers

- **Location:** Lesson(s) 8.3.
- **Category:** 2, 4.
- **Severity:** medium.
- **Description:** The table explicitly is not from VIAF and lists standard dates without citations per row. Ibn Hajar, Ibn Rushd and al-Tabari are ambiguous names beyond just the two examples offered; dates and name forms need authority record IDs for the declared skill.
- **Proposed fix:** Provide VIAF/ISNI or holding-library authority records with access dates and verify each name against appropriate biographical source; teach Ibn Rushd grandfather versus grandson and ambiguous nisbas. Do not call course-local headings authorized external forms.

#### HER401-068 — Record audit conflates silence with contradiction

- **Location:** Lesson(s) 8.4.
- **Category:** 1, 4.
- **Severity:** medium.
- **Description:** The source shows new heading near f. 88 and different paper at f. 90; these are compatible with a new chapter, repair or composite volume and do not contradict 'one text'. Later module 12 marks 'differs' on this basis. More notes than a brief ownership field also indicate incompleteness, not necessarily contradiction.
- **Proposed fix:** Add 'unverified/compatible but incomplete' category; require text identification or clear boundary to contradict number of texts. Keep exact locations distinct.

### Module 9

#### HER401-069 — IIIF Image API limitations not fully taught

- **Location:** Lesson(s) 9.1.
- **Category:** 1, 4.
- **Severity:** medium.
- **Description:** The prose says every region must lie inside image in worked step 1 while earlier correctly says a partly out-of-bounds region is clipped. It also presents color, gray, bitonal and size forms as if available generally; supported capabilities depend on profile and info.json. 'default' is server-selected output, not necessarily source bytes.
- **Proposed fix:** Correct clipped-region wording; demonstrate level0/1/2 support checks, maxWidth/maxHeight/maxArea and source-resolution versus served-resolution distinction. Reference Image API 3.0 §§4–6.

#### HER401-070 — IIIF image rights described as necessarily elsewhere

- **Location:** Lesson(s) 9.1.
- **Category:** 1, 4.
- **Severity:** low.
- **Description:** Summary says Image API never says what may be done and terms are elsewhere. The Image API 3.0 information response can itself have rights metadata (§5.6).
- **Proposed fix:** Teach that protocol access is not permission; inspect info.json rights as one informative source and cross-check manifest, item and terms.

#### HER401-071 — Noncanonical rights URI in Presentation 3 teaching JSON

- **Location:** Lesson(s) 9.2; 10.3; 12.4.
- **Category:** 1, 2, 4.
- **Severity:** high.
- **Description:** The sample uses https://creativecommons.org/licenses/by/4.0/ as rights. IIIF Presentation 3 specifies machine-actionable rights URIs defined by CC/RightsStatements, with http forms for these namespaces, although https human-readable pages resolve. The course trains learners to transcribe a formally valid manifest.
- **Proposed fix:** Use http://creativecommons.org/licenses/by/4.0/ for canonical rights value, and distinguish literal observed nonconforming real values from the teaching fixture. Check all examples and keys.

#### HER401-072 — RequiredStatement and rights scope overgeneralised

- **Location:** Lesson(s) 9.2.
- **Category:** 1, 4.
- **Severity:** medium.
- **Description:** The lesson says a viewer hiding the requiredStatement violates the spec. Initial hiding is permitted if the method to reveal it is obvious. Rights can exist at multiple resources and can refer to manifest JSON or image content depending on scope; a manifest-level rights URI is not definitive evidence for every image/metadata layer.
- **Proposed fix:** Teach IIIF Presentation 3 requiredStatement rendering rule precisely; inspect canvas, annotation body/service and other rights where present; do not conflate provider with holder.

#### HER401-073 — Sample manifest cannot support stated 214-canvas exercise

- **Location:** Lesson(s) 9.2.
- **Category:** 1, 4.
- **Severity:** medium.
- **Description:** The sample JSON contains a single canvas p5, followed by prose that 213 others exist, so as written the JSON actually has one item. A learner cannot reproduce the count or paging, and the prose cannot be pasted into a parser.
- **Proposed fix:** Provide complete downloadable synthetic JSON with 214 ordered canvases (clearly a fixture) and a real manifest for practice; label the printed object excerpt explicitly. Validate JSON and API schema.

#### HER401-074 — Region reproducibility requires more than viewer coordinates

- **Location:** Lesson(s) 9.3.
- **Category:** 4.
- **Severity:** medium.
- **Description:** The lesson distinguishes canvas from image dimensions well but needs a complete executable example using actual canvas identifier + xywh fragment and a documented mapping for cropped/scaled/rotated or multiple painting images. A region and a manifest URL do not guarantee that the viewer will navigate to it.
- **Proposed fix:** Give a tested real canvas URI and selector; specify coordinate space, orientation, painting target and fallback if viewer lacks fragment navigation. Include access date and record snapshot where terms permit.

#### HER401-075 — Or. 0001 manifest status changes without explanation

- **Location:** Lesson(s) 9.4; 10.3.
- **Category:** 1, 4.
- **Severity:** medium.
- **Description:** 9.4's fictional comparison says no rights value and no requiredStatement for Or. 0001; 10.3 gives a NoC-NC rights value. Different snapshots or versions are possible, but the fixture must document them rather than present both as the same stable manifest.
- **Proposed fix:** Align the fixture or state when it changed, preserve both snapshots and ask learners to compare the audit date. Also use real two-copy comparison that resolves by passage, not shared folio number.

### Module 10

#### HER401-076 — Copyright statement conflates custody, ownership and copyright

- **Location:** Lesson(s) 10.1.
- **Category:** 1, 4.
- **Severity:** high.
- **Description:** The prose says 'the library owns the codex, as you own a chair', although custody may result from deposit, loan or disputed title. The public-domain statement 'every term in every country ran out' is too absolute, including special unpublished-publication rights, traditional cultural restrictions and local law.
- **Proposed fix:** Separate holding institution, claimed legal title, physical access, underlying work, modern additions/editions and image rights; qualify ordinary copyright expiry rather than universal permission. Keep educational scope, not legal advice.

#### HER401-077 — ND treatment misses explicit technical modification rule

- **Location:** Lesson(s) 10.2.
- **Category:** 1, 4.
- **Severity:** medium.
- **Description:** The lesson leaves resizing under ND as an open question alongside crops and annotations. CC 4.0 expressly permits technical modifications necessary to exercise licensed rights, and such modifications alone do not produce adapted material. Cropping or overlay can be different, depending on applicable law.
- **Proposed fix:** Teach legal code §2(a)(4); distinguish simple format conversion/technical resize, sharing an adapted crop, and independent collection/annotation. ND does not prohibit private creation of adaptations under 4.0, only sharing adapted material.

#### HER401-078 — RightsStatements categories overstate lack of permission

- **Location:** Lesson(s) 10.2.
- **Category:** 1, 4.
- **Severity:** medium.
- **Description:** The prose says a rights statement never gives permission. While not a standardized licence, InC-EDU and InC-NC explicitly communicate permitted categories of reuse; the stated scope and any other terms matter.
- **Proposed fix:** Teach exact statement language and distinguish informational status from communicated permission or restriction. The twelve labels and three groups in the lesson are otherwise consistent with RightsStatements.org.

#### HER401-079 — NoC-NC needs correct scope and basis

- **Location:** Lesson(s) 10.3.
- **Category:** 1, 4.
- **Severity:** high.
- **Description:** NoC-NC is a specific statement for public-domain works digitized through a public-private partnership whose terms restrict commercial reuse of the digital representation. It is not a general noncommercial licence or a synonym for CC BY-NC. The fictional partner page does not explicitly establish the public-private nature of the agreement.
- **Proposed fix:** Cite the official definition, record partnership and applicable term or unknown; distinguish contract from copyright licence. Do not assume it restricts metadata or the public-domain text.

#### HER401-080 — Learner's licence may not attach to a faithful transcription

- **Location:** Lesson(s) 10.4.
- **Category:** 1, 4.
- **Severity:** medium.
- **Description:** The dossier example labels transcription, rules, notes and catalogue record CC BY as reader's contributions. Mechanical diplomatic transcription of public-domain text or facts may attract no new copyright; a license cannot create one. Or. 0001's metadata terms are unstated in the prior audit, so blanket CC0 for the library catalogue data can mislead.
- **Proposed fix:** Limit grant to rights actually held; identify exact sources, data and status by item, and separately identify PD/factual material. Do not import Or. 0000 CC0 to other items without evidence; distinguish attribution practice from legal obligation.

### Module 11

#### HER401-081 — UTF-8 Arabic character size overgeneralised

- **Location:** Lesson(s) 11.1.
- **Category:** 1, 4.
- **Severity:** medium.
- **Description:** The worked phrase's 24-byte result is correct for its specified base Arabic block and ASCII spaces. But 'each Arabic letter takes two bytes' and 'a digit takes one' fail for Arabic-script letters in other Unicode blocks and Arabic-Indic numerals, presentation forms and other marks. Unicode codepoints are not always user-perceived characters.
- **Proposed fix:** Qualify as example using U+0600–U+06FF base letters and ASCII digits/spaces; provide codepoint/byte/grapheme examples and a reproducible test. Preserve original extracted bytes and record normalization.

#### HER401-082 — Open-format framing oversimplifies preservation

- **Location:** Lesson(s) 11.1.
- **Category:** 4.
- **Severity:** medium.
- **Description:** DOCX is an openly specified standardized format (OOXML), not necessarily a secret proprietary format; plain UTF-8 may lose layout, notes, revision history or other evidentiary structure. The lesson acknowledges loss but should not teach conversion as inherently preservation-complete.
- **Proposed fix:** Preserve original and validated derivative, document extraction/migration, retain markup or PDF/A/TEI where needed, test Arabic bidi and exact letters rather than relying on visual equality. Distinguish preservation master from local downloaded reference copy.

#### HER401-083 — README omits actual persistent identifiers in worked artifact

- **Location:** Lesson(s) 11.2.
- **Category:** 4.
- **Severity:** high.
- **Description:** The source field says 'Library's IIIF manifest, canvas 63' and date but gives no full manifest/canvas URI; the crop has no region or parent-image URI. A stranger cannot reconstruct it. The course elsewhere teaches full identifiers, and the specification requires them.
- **Proposed fix:** Provide complete synthetic identifiers explicitly marked fictional plus a real example, region, retrieval date, source/service and rights URI in README and metadata. Record normalization form and version linkage (normalised v01 derived from which diplomatic version).

#### HER401-084 — Fixity example leaves a file outside baseline

- **Location:** Lesson(s) 11.3.
- **Category:** 1, 4.
- **Severity:** medium.
- **Description:** The five-file manifest omits the crop JPEG explicitly present in the preceding 11.2 README, and calls copy A intact. If the intended folder includes the crop, that file is not checked; if the dataset is a subset, it is not labelled as such.
- **Proposed fix:** Include all payload files, or label the five files as a defined subset and state what remains unchecked. Verify expected paths as well as hashes and detect unexpected files.

#### HER401-085 — SHA-256 collision and trust limits

- **Location:** Lesson(s) 11.3.
- **Category:** 1, 4.
- **Severity:** medium.
- **Description:** The exercise says any differing bytes must produce a different checksum; equality is not a logical guarantee and a corrupted or replaced manifest undermines fixity. The text later uses 'for every practical purpose', but the absolute claims recur.
- **Proposed fix:** Correct the key and glossary; state collision possibility, compare with independently protected trusted baseline, distinguish fixity from authenticity and use versioned independent or immutable copies.

#### HER401-086 — Packaging workflow invalidates its own checksum

- **Location:** Lesson(s) 11.4; 12.3.
- **Category:** 1, 4.
- **Severity:** high.
- **Description:** The target BagIt layout includes data/admin/changes.txt, and worked step 7 generates manifests before step 9 appends a packaging/verification entry to the log. That alters a manifested file after verification. Lesson 12.3 repeats the procedure.
- **Proposed fix:** Freeze payload and in-bag log before hashing. Store post-verification event in an external administrative log, or create a new version and regenerate payload/tag manifests then reverify. Teach RFC 8493 bag completeness and validity with a real test.

#### HER401-087 — BagIt optional elements and validation

- **Location:** Lesson(s) 11.4.
- **Category:** 1, 4.
- **Severity:** medium.
- **Description:** The example chooses bag-info and tagmanifest, which is fine, but distinguish optional from mandatory. A tagmanifest must list every payload manifest and must not list payload files or tag manifests. Comparing hashes alone does not ensure bag completeness or conforming declaration.
- **Proposed fix:** Give exact RFC 8493 bagit.txt declaration, payload manifest lines, tag coverage and validation checklist; include a valid runnable small bag and intentionally invalid bag with answer key.

### Module 12

#### HER401-088 — Selection worksheet contradicts earlier foliation and hand evidence

- **Location:** Lesson(s) 12.1.
- **Category:** 1, 4.
- **Severity:** medium.
- **Description:** It says the simple offset was tested at ff. 1, 20, 30, 62, 101 and gives one clear hand, while 1.1 has a shift at image 77 and the 8.4 notes a different heading/possible separate unit. It says Or. 0002 has three hands, whereas 8.2 states A and C in the same hand and B different (two recorded main hands, plus a smaller ending possibly a third).
- **Proposed fix:** State which sampled pages/hand, distinguish main hands from additions, and reconcile the image sequence anomalies. Give separate mapping table rather than assume a global formula.

#### HER401-089 — Capstone rule needs treatment of embedded Qur'an quotations

- **Location:** Lesson(s) 12.2.
- **Category:** 4, 5.
- **Severity:** medium.
- **Description:** The specification excludes Qur'an codices; a non-Qur'an adab, tafsir, hadith or other manuscript can nevertheless include Qur'an passages. A whole-page diplomatic requirement could pressure learners to type verses or render them in English, contrary to the stated boundary.
- **Proposed fix:** Select non-Qur'an pages with no quoted verses, or mark any passage with reference and extent only, explicitly exempt from literal transcription rubric. Preserve image locator and never supply missing verses from memory.

#### HER401-090 — Grammar certainty in line 4 unsupported by bihi

- **Location:** Lesson(s) 12.2.
- **Category:** 1, 4.
- **Severity:** medium.
- **Description:** The running-text discussion says the pronoun bihi before the verb makes the subject third person. Bihi is a prepositional phrase, not the subject; third-person subject is inferred from the previous generic clause and syntax, not the suffix alone.
- **Proposed fix:** Rewrite the grammatical reason and record alternative readings if context rather than morphology determines person; preserve unpointed base. Apply the same standard as line 7.

#### HER401-091 — Metadata audit misclassifies compatible statements

- **Location:** Lesson(s) 12.3.
- **Category:** 1, 4.
- **Severity:** medium.
- **Description:** C2 matches one text plus new heading/different paper to 'differs' and ownership stamp plus four notes to 'differs'. Both may be compatible but incomplete. Its other row properly handles foliation conditional agreement.
- **Proposed fix:** Use not confirmed, compatible/incomplete, or conflicting evidence; make learner state exact proposition contradicted. Apply to final audit as well as 8.4.

#### HER401-092 — Cumulative review not equivalent to unseen-image assessment

- **Location:** Lesson(s) 12.4.
- **Category:** 4.
- **Severity:** medium.
- **Description:** Review item A describes damage and already identifies word and functions; B supplies note translation; C and D summarize manifest and rights; E is a textual listing. These are useful retrieval checks but do not test unseen handwriting, actual IIIF navigation, original-source interpretation or preservation operations promised in the specification.
- **Proposed fix:** Add a separate accessible unseen non-Qur'an image set, complete live or saved manifest, concrete rights evidence, and small real folder/checksum task with self-check answers. Keep simulation review as distinct preparation.

## Verification notes and source links

These checks support specific findings, not the whole course. The PDF is the source for all lesson locations and quotations. All external links below are sources or source locators, not claims that the course itself provided them.

- **BnF Arabe 5847:** [Biblissima catalogue aggregation of the BnF record](https://iiif.biblissima.fr/collections/manifest/066288908a1ffb1ed91ecd83b6c58dc06c42f31b) confirms the Maqamat manuscript and supplies the institutional catalogue, digitisation, manifest and terms links. Its mention in lesson 1.1 is correct. [INHA catalogue record](https://agorha.inha.fr/ark%3A/54721/c13b90e8-9656-4950-a20f-407a633a3e95) independently identifies the manuscript and 634 AH / 1236–1237. These are examples of the precise record trail missing from most practice cases; specific reuse permissions still need to be checked.
- **Leiden Or. 298:** The course's identification and 252/866 date are supported by the published literature, including [Witkam, Watermarks in Islamic manuscripts, discussion of Or. 298](https://www.yumpu.com/en/document/view/23543680/watermarks-islamic-manuscripts/29). The exact current holding-library catalogue record was not retrieved. The priority claim should be qualified by what counts as a dated codex rather than a fragment.
- **Ibn al-Bawwab:** [Chester Beatty-hosted monograph, The Unique Ibn al-Bawwab Manuscript](https://www.chesterbeatty.ie/assets/uploads/2018/11/The-Unique-IBN-AL-BAWWAB-MANUSCRIPT.pdf), identifies K. 16 and its date 391/1000–1001, and discusses authentication. The source search excerpts were consulted; the full monograph was not audited.
- **Hijri calculations:** Independent arithmetic with the standard civil tabular Islamic calendar (Julian epoch 16 July 622, alternating 30/29-day months and leap years per 30-year cycle) confirmed 1 Muharram 652 = 21 February 1254 Julian; 28 Ramadan 652 = Wednesday 11 November 1254 Julian; 757 runs 5 January–24 December 1356 Julian; Sha'ban 757 runs 30 July–27 August in the standard table (a 30-day observational alternative is 28 August). Rabi' II 742 = 14 September–12 October 1341 Julian; Rajab 811 = 20 November–19 December 1408 Julian. No errors were identified in these numerical anchors. This does not verify historical moon sightings or a fictional colophon.
- **IIIF:** [Presentation API 3.0](https://iiif.io/api/presentation/3.0/) (rights, requiredStatement, Canvas) and [Image API 3.0](https://iiif.io/api/image/3.0/) (region, size, quality, information response and profile) checked directly. The example host example.org is intentionally fictional and not a defect by itself.
- **TEI:** [P5, Representation of Primary Sources](https://tei-c.org/release/doc/tei-p5-doc/en/html/PH.html), especially the distinction between unclear, gap, deletion, addition, supply and damage. The course may use a local notation, but its mapping should preserve the evidence distinctions.
- **Creative Commons:** [FAQ](https://creativecommons.org/faq/), [CC BY-ND 4.0 legal code](https://creativecommons.org/licenses/by-nd/4.0/legalcode.en), section 2(a)(4), and [CC BY 4.0 deed](https://creativecommons.org/licenses/by/4.0/). Legal examples are educational, not jurisdiction-specific advice.
- **RightsStatements.org:** [Twelve rights statements](https://rightsstatements.org/page/1.0/), [NoC-NC](https://rightsstatements.org/page/NoC-NC/1.0/?language=en), and [No Copyright statements](https://rightsstatements.org/page/collection-nc/1.0/?language=en).
- **BagIt:** [RFC 8493](https://www.rfc-editor.org/rfc/rfc8493.html), sections 2 and 3, distinguishes complete and valid bags and specifies payload and tag manifests. The self-invalidating log is an internal contradiction in the supplied workflow, not an error in the RFC.

## Exact review-depth inventory

| Scope | PDF pages | Depth |
|---|---:|---|
| Specification | 1–24 | Close inspection |
| Module 1 (1.1–1.4) | 25–57 | Close inspection |
| Module 2 (2.1–2.4) | 58–93 | Close inspection |
| Module 3 (3.1–3.3) | 94–119 | Close inspection |
| Module 3 (3.4) | 120–128 | Selective |
| Module 4 (4.1–4.4) | 129–164 | Selective |
| Module 5 (5.1–5.4) | 165–200 | Selective |
| Module 6 (6.1–6.4) | 201–236 | Selective |
| Module 7 (7.1–7.4) | 237–272 | Selective |
| Module 8 (8.1–8.4) | 273–308 | Selective |
| Module 9 (9.1–9.4) | 309–347 | Selective |
| Module 10 (10.1–10.4) | 348–384 | Selective |
| Module 11 (11.1–11.4) | 385–425 | Selective |
| Module 12 (12.1–12.4) | 426–466 | Selective |

A complete extraction is not the same as a complete line-by-line review. A subsequent detailed pass should prioritize lessons 3.4–12.4, including all remaining answer feedback, model answers, cards and bibliography/Arabic source checks. No statement of completeness or independent source verification is made for those lessons.

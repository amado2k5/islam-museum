# HSP511 — Variant transmission analysis | Round 2 findings

**Input:** HSP511-review.pdf, English build 2026-12-12, 356 pages.  
**Baseline:** HSP511-review-findings.md, 68 findings (HSP511-001–068).  
**Scope:** lessons 3.3–12.4 (38 lessons, PDF pp. 91–356).  
**Review date:** 2026-12-12.

## Review coverage and limitations — read first

The original PDF and the full Round 1 Markdown file were reopened. I compared the earlier descriptions and fixes against the additional findings below. I examined the extracted text across the remaining modules, including selected teaching passages, source lists, activities, models and cards, and checked selected identifiable claims against online primary texts and bibliographic evidence. **This is a second targeted review, not an exhaustive line-by-line certification.**

- **Fully read in this pass, including teaching, activities, model answers and cards:** lessons 3.3, 3.4, 4.1, 4.2, 4.3 and 4.4 (pp. 91–132, available in full in the source text).
- **Still selectively reviewed:** 5.1–5.4 (pp. 133–160); 6.1–6.4 (161–188); 7.1–7.4 (189–216); 8.1–8.4 (217–244); 9.1–9.4 (245–272); 10.1–10.4 (273–300); 11.1–11.4 (301–328); 12.1–12.4 (329–356). All 32 lessons in this group remain below full line-by-line coverage; portions of their teaching and exercises were inspected, but not every line, name, citation, chain or answer independently verified.
- Every page was available as extracted text, but extraction is not equivalent to reading or verification. Printed book editions, manuscripts and live interactive tools were not comprehensively checked. The online transcriptions cited below support particular corrections, not blanket certification of the editions.
- No Round 1 issue is reissued merely because it recurs. Additional concrete errors, distinct consequences, and independently identifiable new omissions are reported. A source-verification gap is not a finding that a narration is false. PDF page numbers are one-based. Severity describes educational and source-integrity impact only.

Categories: **1** factual grounding; **2** references, dates, names, editions, citations; **3** misattribution; **4** adult continuing education; **5** Sunni scholarly accuracy and museum boundaries. Categories may overlap. The course's fixed autonomous, non-accredited, text-based model is retained.

## Additional boundary audit

- **Own gradings / narrator judgments:** New instances of categorical statements about a critic's evidence and inadequately qualified assessment exercises are identified below. The museum should report a named scholar's historical judgment, never determine a report's or narrator's standing itself.
- **Fatwas and legal rulings:** No additional explicit new fatwa confirmed in the passages examined. The issues already recorded in Round 1 remain excluded from this new register.
- **New authoritative interpretation:** Distinguish observed transmission patterns, possible historical explanations, named scholarly conclusions and genuinely unresolved questions. Several new findings address the scope of evidence rather than declaring an authentic version.
- **Qur'an:** A text search for explicit Qur'an/verse markers and the examined reading on Wathila did not reveal a new typed verse or English verse rendering. This was not an exhaustive verse-text comparison; no clearance is implied. Where source extracts include a verse, retain reference only.
- **Qualification as a muhaddith:** No new claim of such a qualification identified. The title of a cited classical book, al-Muhaddith al-fasil, is not a qualification claim.
- **Sunni scholarly frame:** The classical-first sequence remains appropriate. The report identifies particular losses of nuance and an inaccurate characterization of classical criticism; modern academic hypotheses remain attributed, not museum verdicts.

## New issue register

### HSP511-R2-001
- **Location:** Module 3, lesson 3.3, pp. 92–93, “The indications,” “Strong from one teacher, weak from another.”
- **Category:** 1, 5
- **Severity:** medium
- **Evidence status:** Methodological overstatement within the teaching text.
- **Description:** The five factors are expressed as presumptions, including that a member of the teacher's household or city is presumed to know the teacher's reports better. A family tie or shared town is a biographical fact, not evidence in itself of sustained study or superior preservation. The lesson itself recognizes that a critic must weigh evidence rather than apply a rule, but its wording and family-tie card can still imply an automatic epistemic advantage.
- **Proposed fix:** Label each as a possible contextual indication; distinguish verified study, access to written material and explicitly attested expertise from kinship or geography alone. Retain these as descriptions unless a named critic gives them weight. Update the family-tie card and the model's presumptions. This is distinct from the missing attributions already recorded in R1-026.

### HSP511-R2-002
- **Location:** Module 3, lesson 3.4, pp. 99–103, student table and worked example.
- **Category:** 1, 4
- **Severity:** high
- **Evidence status:** Confirmed schema limitation.
- **Description:** The worked example gives five rows, one per student, with a single Version field. A student can transmit the same report in multiple forms (a possibility explicitly taught in 4.1, p. 108). A one-row-per-student design cannot cleanly retain competing attestations, including disagreements among that student's own pupils, and can incorrectly force the student onto one side.
- **Proposed fix:** Use a many-to-many student/version table linked to individual route IDs and exact critic passage; allow a student to appear in several rows. Count unique students separately from attestations and mark conflicting sub-branches. This addresses the data-model defect rather than repeating the undocumented-case problem in R1-027.

### HSP511-R2-003
- **Location:** Module 3, lesson 3.4, p. 102, q2; p. 104 review material.
- **Category:** 1, 5
- **Severity:** medium
- **Evidence status:** Confirmed overgeneralization.
- **Description:** The cloze asserts that the version a critic prefers is “the preserved one.” A critic may prefer one route as less problematic, express a tentative preference, or reject all routes. A relative preference does not necessarily imply that the critic calls it mahfuz. The distinction is especially important when the actual wording is al-ashbah or asahh.
- **Proposed fix:** Ask what mahfuz means when a named critic actually uses that term. Preserve comparative and tentative formulas without normalizing every preference to mahfuz. Include an example of relative preference without a positive grading. This is a distinct answer-key error, not the general hierarchy of al-Daraqutni's terminology flagged in R1-050.

### HSP511-R2-004
- **Location:** Module 4, lesson 4.1, p. 109, worked example steps 1–4.
- **Category:** 1, 4, 5
- **Severity:** medium
- **Evidence status:** Confirmed missing condition.
- **Description:** The scenario specifies three students connecting and two transmitting mursal, but says nothing about the connectors' reliability. Step 2 nevertheless concludes that the connected route follows the first position, on the basis of a reliable narrator's addition. The precondition is absent from the exercise's supplied facts.
- **Proposed fix:** In this explicitly fictional case state that the connecting narrator is stipulated reliable, or make the correct response conditional: the first position favors the connected transmission if its narrator meets its conditions. Do not let a numerical majority substitute for the reliability condition. R1-028 covered the inconsistency in the rule's general formulation, not this missing scenario premise.

### HSP511-R2-005
- **Location:** Module 5, lesson 5.1, pp. 134–139, comparison of definitions and model.
- **Category:** 1, 5
- **Severity:** medium
- **Evidence status:** Confirmed logical defect.
- **Description:** The assertion that the definitions “narrow from al-Khalili to al-Hakim to al-Shafi'i” suggests nested categories. They are not simply nested: al-Hakim's condition of unsupported solitariness and al-Shafi'i's condition of contradiction describe different axes. A contradictory version is not automatically established to lack all corroboration, and a solitary noncontradictory report need not satisfy al-Shafi'i's definition.
- **Proposed fix:** Replace the narrowing sequence with a comparison matrix showing each definition's independent conditions. Use two hypothetical counterexamples and ask which conditions are met, without applying a grading to a real narration. Retain R1-032's separate caution about applying a whole-report definition to a phrase.

### HSP511-R2-006
- **Location:** Module 5, lesson 5.2, p. 141, “Ibn al-Salah's three chapters”; 12.4 pp. 351, 355.
- **Category:** 2
- **Severity:** medium
- **Evidence status:** Source-verified correction (S1).
- **Description:** The text calls shadhdh, munkar and additions of reliable transmitters “three consecutive kinds.” The actual sequence is type 13 (shadhdh), 14 (munkar), 15 (consideration, supporting routes and witnesses), 16 (additions). Type 15 is omitted between them, although it is foundational to this course.
- **Proposed fix:** Cite types 13, 14 and 16 explicitly and note that type 15 intervenes. In the final review, replace “three chapters on additions” with “types 13, 14 and 16 on anomalous reports, disapproved reports and additions respectively.” The third is the chapter specifically devoted to additions.

### HSP511-R2-007
- **Location:** Module 5, lesson 5.3, p. 148, Malik's min al-muslimin example; related model and cards.
- **Category:** 2, 3, 5
- **Severity:** high
- **Evidence status:** Source-verified clarification (S2–S4).
- **Description:** The lesson says al-Tirmidhi reports Malik alone among Nafi's students adding the phrase, then describes later objections as a possibility. In type 16 Ibn al-Salah's report is qualified by reference to reliable transmitters. Ibn Hajar's al-Nukat explicitly presents the objection as al-Nawawi's, identifying the routes of 'Umar b. Nafi' and al-Dahhak b. 'Uthman in the two Sahihs. Bukhari 1503 actually contains the 'Umar b. Nafi' route with the phrase. This is not merely a hypothetical possible corroboration. The qualification and identity of the objector matter when teaching the history of the claim.
- **Proposed fix:** Identify al-Tirmidhi's discussion in his concluding 'Ilal and reproduce the exact qualification; distinguish Ibn al-Salah's report of it from al-Nawawi's objection as recorded in al-Nukat (discussion 106 in S3). Supply Bukhari 1503 as a concrete counterexample to absolute uniqueness and verify the al-Dahhak route in Muslim in the selected edition. Do not imply that any of these facts automatically settles a legal ruling or grades the addition. R1-036 sought complete route references; this new issue concerns the precise qualification and named objection.

### HSP511-R2-008
- **Location:** Module 6, lesson 6.1, p. 163, fourth kind of chain insertion, Thabit b. Musa and Sharik.
- **Category:** 2, 3, 5
- **Severity:** high
- **Evidence status:** Source-supported attribution correction (S5–S6).
- **Description:** The anecdote is narrated as a factual event and attributed generically to Ibn al-Salah and others in a discussion of insertion. Ibn 'Adi transmits Ibn Numayr's explanation as a reconstruction of how the mistake may have happened, not a witnessed historical account established by the course. Al-'Iraqi's discussion explicitly distinguishes Ibn al-Salah's treatment of it as resembling fabrication through mistake from Ibn Hibban's treatment as insertion. The report is locatable in Ibn Majah 1333. The distinction between an attributed critical explanation and a confirmed event is lost.
- **Proposed fix:** Present the anecdote as the critics' explanation of the report, quoting Ibn Numayr through Ibn 'Adi, al-Kamil 2:304–305 (check the edition), and Ibn Hibban, al-Majruhin, entry of Thabit b. Musa. Refer to Ibn al-Salah's treatment of the fabricated report and al-'Iraqi's commentary rather than silently attributing this precise taxonomy to him. Supply Ibn Majah 1333 and its chain through Sharik, al-A'mash, Abu Sufyan and Jabir. Attribute every assessment; give no independent grade.

### HSP511-R2-009
- **Location:** Module 6, lesson 6.3, pp. 176–177, chain and text transposition/misreading examples.
- **Category:** 2, 3, 5
- **Severity:** high
- **Evidence status:** Source-verified named attributions for three examples (S7).
- **Description:** The chain example is reduced to the bare names Murajim/Muzahim; the mosque example says an unspecified narrator misread ihtajara as ihtajama; the Shawwal example does not name the critic or transmitter. Ibn al-Salah type 35 identifies the chain case as Shu'ba → al-'Awwam b. Murajim → Abu 'Uthman al-Nahdi → 'Uthman b. 'Affan, and attributes the name misreading to Yahya b. Ma'in. He identifies Ibn Lahi'a in the mosque case, from the writing of Musa b. 'Uqba, through Zayd b. Thabit, citing Muslim's Tamyiz. For the Shawwal wording he reports al-Daraqutni's account of Abu Bakr al-Suli dictating the report of Abu Ayyub. The course loses the individual attributions essential to its boundary.
- **Proposed fix:** Insert these exact named source relationships and the chapter locator, with the full Arabic pairs, and verify the remaining chain elements in the collections or quoted critical source. Distinguish Ibn al-Salah's source from the original critic and do not independently pronounce error. R1-040 dealt with letter shapes; this item supplies the separate missing critic/narrator attributions.

### HSP511-R2-010
- **Location:** Module 7, lessons 7.1–7.2, pp. 190–191, 197–198, conditions and early authorities.
- **Category:** 1, 4, 5
- **Severity:** medium
- **Evidence status:** Confirmed instructional inconsistency; historical details need source checking.
- **Description:** The conditions table correctly introduces the requirement of forgetting exact wording as something “some added,” but c2 asks the learner to put all five conditions in a fixed order as if they were one uniform list. Likewise a report that someone personally retained exact wording is not necessarily evidence that the person forbade all transmission by sense for others.
- **Proposed fix:** Use a comparison table with columns for scholar, minimum conditions, disputed restrictions, personal practice and stated prohibition or permission. Test which conditions are shared versus disputed; avoid testing an arbitrary sequence as doctrine. R1-044 addressed missing citations, not this activity's collapse of differing normative and descriptive statements.

### HSP511-R2-011
- **Location:** Module 8, lesson 8.1, p. 219, al-Hakim's list, kind 4.
- **Category:** 2, 3, 5
- **Severity:** high
- **Evidence status:** Source-supported discrepancy requiring comparison with the original examples (S8).
- **Description:** The summary attributed to al-Suyuti makes kind 4 bidirectional: a report preserved from a Companion transmitted as from a Successor “or the reverse.” Al-Suyuti's traditional summary specifies a report preserved from a Companion transmitted from a Successor, with an erroneous explicit expression suggesting its correctness. The reverse direction and the omitted clause change the example type. R1-047 identified kind 6 only.
- **Proposed fix:** Restore the direction and the distinctive erroneous explicit expression in al-Suyuti's summary; show al-Hakim's actual example separately, from type 27 of Ma'rifat 'ulum al-hadith. Do not extend the numbered list by analogy without marking it as an instructional comparison.

### HSP511-R2-012
- **Location:** Module 8, lesson 8.1, pp. 218–219, chronological survey of 'ilal literature.
- **Category:** 1, 2, 4
- **Severity:** medium
- **Evidence status:** Confirmed distinction in the draft's own heading and exercise.
- **Description:** The objective says to order the main works by date, but the activity orders authors by dates of death. For transmitted compilations such as Ahmad's 'Ilal wa-ma'rifat al-rijal and al-Tirmidhi's rearranged al-'Ilal al-kabir, the author's death is not the date of compilation or of the surviving arrangement. Ibn al-Jawzi's al-'Ilal al-mutanahiya is also a different kind of undertaking from the detailed early route-comparison works; the list does not distinguish its remit.
- **Proposed fix:** Label the timeline “author death dates,” explicitly distinguish original judgments, collection/transmission, later arrangement and modern edition; add a genre note about Ibn al-Jawzi's work. Where compilation dates are unknown, say so rather than infer from the death date. This adds a chronology/genre correction rather than duplicating missing case citations.

### HSP511-R2-013
- **Location:** Module 9, lesson 9.1, p. 246, c1, phrases signaling support and difference.
- **Category:** 1, 4
- **Severity:** medium
- **Evidence status:** Confirmed overclassification in answer key.
- **Description:** The exercise marks wa-rawahu X 'an Y as a supporting route solely because it is a further route. That formula alone does not establish agreement with the preceding transmission. The generic wa-qala is also listed as supporting and in a different formulation as differing. Learners need context to infer the relationship; even a supporting chain can have a wording difference.
- **Proposed fix:** Distinguish explicit support marker, explicit difference marker and neutral further-transmission marker. Include “cannot tell from formula alone” as an answer. Show an actual preceding text and compiler note. R1-051 concerned reconstructing words from cross-references, not the classification of these formulas.

### HSP511-R2-014
- **Location:** Module 9, lessons 9.3–9.4, pp. 260–268, Ibn Hajar's framing of the criticisms.
- **Category:** 1, 3, 5
- **Severity:** high
- **Evidence status:** Source-verified omission of a material qualification (S9).
- **Description:** The text stresses that most criticisms concern details and that even concessions often do not affect the main text, but does not teach Ibn Hajar's explicit opening distinction in Hady al-sari chapter 8: although most do not undermine the book's main purpose, the disputed cases are relevant to the claim of consensus in receiving all its contents as sound; those contested cases did not receive the same acceptance as the remainder. This is a distinct qualification about consensus and reception, not a claim about the numerical proportion of criticisms or their final merits.
- **Proposed fix:** Include the opening passage in the reading, explicitly attributing Ibn Hajar's distinction and Ibn al-Salah's exception for criticised cases. Separate three questions: individual route/wording criticism, the book's overall standing, and consensus reception. The museum should not use the qualification to grade any report. R1-053/054 cover counts and generalized claims about the weight of criticisms; the new finding is the omitted consensus distinction.

### HSP511-R2-015
- **Location:** Module 10, lesson 10.1, p. 274, definition of recension.
- **Category:** 1, 4
- **Severity:** medium
- **Evidence status:** Overgeneralization.
- **Description:** “Each student who heard or read the book ... produced a copy” treats participation in a transmission session as sufficient to establish a separate physical copy. A certificate of hearing, a transmission line, an exemplar and an individual manuscript witness are not interchangeable; several transmitters could use one exemplar and one transmitter might use multiple copies.
- **Proposed fix:** Define recension as a transmitted textual form or lineage, then distinguish transmission event, authorization, exemplar, witness and edition. Draw a small fictional example in which two hearers share one witness, so students do not count two independent manuscript witnesses from two names alone.

### HSP511-R2-016
- **Location:** Module 10, lesson 10.2, pp. 280–286, source and workshop on sigla.
- **Category:** 4
- **Severity:** medium
- **Evidence status:** Confirmed accessibility shortfall in the supplied lesson.
- **Description:** Beyond the absent worked facsimile already noted in R1-056, the task assumes learners can visually distinguish small marginal letters, their positions, and Arabic script variants. No equivalent linear text transcription of a page's marginal positions or method for recording uncertain placement is supplied. A learner unable to inspect the image cannot complete the same interpretation task reliably.
- **Proposed fix:** Supply a structured text alternative for each chosen facsimile: line number, main reading, marginal reading, printed siglum, expanded label, exact attachment point, and uncertainty. Let a learner use the facsimile or the equivalent text record; provide the same keyed answer for both. This concerns access to the evidence, independently of the missing facsimile itself.

### HSP511-R2-017
- **Location:** Module 11, lesson 11.3, pp. 316–317, “Where the inferences differ.”
- **Category:** 1, 5
- **Severity:** high
- **Evidence status:** Confirmed inconsistency with the course's own classical material.
- **Description:** The statement that classical critics took the pivot as a real teacher “who received the report from his named source” gives them a presumption of the very upper-link authenticity they examined. The earlier modules teach critics identifying missing links, misattributed teachers and concealed breaks. Naming a madar does not establish that the pivot actually received the report from the stated predecessor.
- **Proposed fix:** Say that classical critics identified a narrator around whom the extant transmission turns, then investigated whether the claimed links and version were preserved; they did not infer actual reception merely from convergence. Distinguish this from Schacht's and Juynboll's attributed origin/dating claims. R1-063 concerns conflation of the two analytical vocabularies; this correction is specifically the false presumption of reception attributed to the classical critics.

### HSP511-R2-018
- **Location:** Module 11, lesson 11.4, p. 326, worked example; q6 and related feedback.
- **Category:** 1, 4
- **Severity:** high
- **Evidence status:** Confirmed internal data/evidence problem.
- **Description:** The eight-route example says U1–U3 appear in all routes, counts three universal features, two branch-specific features and one scattered feature, and only at step 6 discloses that two routes are described merely as “similar to it.” Their exact wordings are therefore not known from the supplied record. In addition, a shared occurrence of U2/U3 and their reversed order in one branch must be distinguished as separate features; the count otherwise mixes unit presence, order and lexical substitution. The claim of universal textual features is not computable from the example without assumptions.
- **Proposed fix:** Provide an explicit eight-row feature matrix, mark both described-only routes and their known/unknown fields, and define feature IDs separately for presence, ordering and substitution. Report denominators per feature, not universal eight-route presence where unknown. Recompute branch-specific counts from those rows. Keep the resulting interpretation attributed to the method. R1-064 addressed sample-size thresholds, not this worked-example count/data inconsistency.

### HSP511-R2-019
- **Location:** Module 12, lesson 12.2, pp. 337–340, case requirements and outputs; lesson 12.3, drafting.
- **Category:** 4
- **Severity:** medium
- **Evidence status:** Confirmed specification-to-lesson discrepancy.
- **Description:** The capstone lab chooses a case of about ten routes with at least one entry in an 'ilal book. The authentic assignment requires at least twelve routes across six collections and at least three critics or later scholars. A learner following the lab and drafting lesson may create a polished case that does not meet the actual assignment's minimum scope. The lab never identifies a transition from its smaller practice case to the assessed corpus.
- **Proposed fix:** Clearly label the ten-route lab as a rehearsal; add a solo expansion step mapping its output to twelve routes, six collections and three named scholars, or provide a separate prechecked qualifying case. Include a self-check for these requirements before drafting the authentic report. R1-004/065 identified missing case menus and worked cases; this new issue is the incompatible stated minima.

### HSP511-R2-020
- **Location:** Module 12, lesson 12.4, pp. 351–352, 354, causes of differing assessments.
- **Category:** 1, 4, 5
- **Severity:** medium
- **Evidence status:** Confirmed inconsistency with the worked example's better practice.
- **Description:** The teaching says that variant analysis shows what each scholar had before him and why their assessments differed. But a scholar citing one route does not establish ignorance of another; known but unmentioned evidence, selective quotation, differing purposes and unrecorded reasons remain possible. The worked example on p. 354 correctly says the evidence does not settle whether a later scholar knew other routes. The earlier absolute explanation and classification feedback do not convey that limitation.
- **Proposed fix:** Distinguish demonstrably known routes, routes mentioned in a particular statement, routes demonstrably unavailable, and unknown knowledge. Add a scenario where one scholar cites only the raised form and the correct answer is “cause not established.” Require a named source for an inference about the scholar's reasons or explicitly label it a possibility. Preserve the uncertainty already present in the worked example.

### HSP511-R2-021
- **Location:** Modules 3–12; specifically 3.3 pp. 92–93 and the final term review 12.4 p. 351.
- **Category:** 4, 5
- **Severity:** high
- **Evidence status:** Confirmed omission against the requested subject scope; full-text term search.
- **Description:** The review brief explicitly includes ikhtilat (deterioration/confusion in transmission). The PDF contains a brief mention of age and weakened memory in lesson 3.3, but no occurrence of the technical term ikhtilat, no dedicated treatment, no distinction from idtirab, and no exercise distinguishing documented pre- and post-deterioration hearing. The five-year curriculum may treat the subject elsewhere, but this elective does not operationalize it in variant analysis.
- **Proposed fix:** Add a bounded subsection within module 3 distinguishing ikhtilat as a narrator-specific temporal condition from idtirab as an assessment of conflicting versions. Use a verified case from a classical source, e.g. Ibn al-Salah type 62, and cite a named critic for any date/period of deterioration and student-specific assessment. Teach unknown hearing dates as unresolved; add an indexed term, an exercise and a review card. If ikhtilat is intended to be excluded here because it is taught in a prerequisite, state that scope explicitly and provide a short cross-reference and application task. Do not independently judge a narrator or report.

## Source verification references for this pass

These are specific, accessible locators supporting the findings. Digital texts are not a claim to have inspected every named print edition. The original Arabic quotations should be checked against the edition selected for the final lesson.

- **S1:** Ibn al-Salah, Muqaddima, introduction/table of types, and type 15 intervening between 14 and 16; also type 62 for ikhtilat. [Arabic text and contents](https://ar.wikisource.org/wiki/مقدمة_ابن_صلاح).
- **S2:** Ibn al-Salah, Muqaddima, type 16, ziyadat al-thiqat. [Arabic transcription](https://ar.wikisource.org/wiki/مقدمة_ابن_الصلاح/النوع_السادس_عشر).
- **S3:** Ibn Hajar, al-Nukat 'ala Kitab Ibn al-Salah, discussion 106, al-Nawawi's objection to the example of Malik. [Arabic text](https://www.islamweb.net/ar/library/content/313/167/?idfrom=&idto=&start=).
- **S4:** Sahih al-Bukhari, Kitab al-zakat, no. 1503 in commonly used numbering, 'Umar b. Nafi' route. [Arabic chain and text](https://sunnah.com/bukhari:1503).
- **S5:** Ibn 'Adi, al-Kamil fi du'afa' al-rijal, entry 317 of Thabit b. Musa, 2:304–305 in the online edition. [Arabic text](https://sunna.alifta.gov.sa/BookToc/ViewServicePage?BookID=54&mainId=574901).
- **S6:** Ibn Majah 1333 and Ibn Hibban, al-Majruhin, entry of Thabit b. Musa; comparative source extracts with references. [Dorar source record](https://dorar.net/h/vEGlI0O0/osoul). Also al-'Iraqi, al-Taqyid wa-l-idah, commentary on Ibn al-Salah's discussion of the report resembling fabrication through mistake. [Arabic transcription](https://www.islamicbook.ws/hadeth/alum/altqiid-001.html).
- **S7:** Ibn al-Salah, Muqaddima, type 35 (musahhaf), examples of al-'Awwam b. Murajim, Ibn Lahi'a and Abu Bakr al-Suli. [Arabic text](https://ar.wikisource.org/wiki/مقدمة_ابن_الصلاح/النوع_الخامس_والثلاثون).
- **S8:** Al-Hakim, Ma'rifat 'ulum al-hadith, type 27, ten categories of 'ilal. [Arabic text](https://www.islamweb.net/ar/library/content/1078/234/النوع-السابع-والعشرين-معرفة-علل-الحديث). A secondary discussion reproducing al-Suyuti's summary, useful as a finding aid rather than independent authority: [comparison](https://majles.alukah.net/archive/index.php/t-63511.html). Verify al-Suyuti in a named edition of Tadrib al-rawi.
- **S9:** Ibn Hajar, Hady al-sari, chapter 8, opening discussion of the criticisms and reception. [Arabic text](https://api.bukhari-pedia.net/book/hady/825).

## Remaining coverage

This file adds 21 distinct findings; it does not replace Round 1. No new critical issue is assigned. The remaining 32 selectively reviewed lessons still require full line-by-line scrutiny for an exhaustive result, and a complete chain/date/edition verification requires identifiable source passages. The absence of a finding for a particular lesson or narration is not a statement that it is correct.

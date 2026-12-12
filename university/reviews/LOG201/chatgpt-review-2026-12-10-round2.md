# LOG201 — Round 2 review findings

## Count by severity

| Severity | New findings |
|---|---:|
| Critical | 0 |
| High | 9 |
| Medium | 22 |
| Low | 3 |
| **Total** | **34** |

## Summary and scope

Second-pass supplementary review of LOG201, Lessons 3.3–12.4 (PDF pages 116–471), against the first report's 93 findings. The new findings concentrate on additional defects in logical analysis, primary-source attribution, exercise wording, factual examples and assessment keys. Related but distinct corrections are retained where they require a separate change. Confirmed internal errors are distinguished from edition-dependent source comparisons and pedagogical qualifications. Severity: high = substantive error or misleading primary-source attribution; medium = consequential precision, verification or assessment defect; low = localized precision or presentation problem. No critical issue was established in this pass.

**Coverage limitation:** All 38 lessons were revisited using extracted text and targeted examination of teaching sections, source passages, worked examples and keyed/model answers. The review was not an exhaustive line-by-line re-reading of every sentence, distractor, exercise and citation across all 356 pages. No lesson is certified fully reviewed at the requested equal depth in this round. The absence of a new finding in a lesson is not clearance. Independent collation of every Arabic original and cited edition, and testing of the live website/labs, were not completed. The PDF is the reviewed artifact; online source comparisons are identified below. The first report remains applicable and is not superseded. The fixed self-paced, open, text-based and non-accredited model is not treated as a deficiency.

## New findings

### LOG201-R2-001 — Medium

**Location:** Module 3, Lesson 3.3, Learn — The three steps; review cards (PDF pp. 116–124).

**Description:** The substitution method is presented as requiring actual-world facts and the definition of counterexample requires plainly true premises. That is a useful classroom technique, but a possible interpretation with true premises and false conclusion also establishes invalidity; an actual historical or natural instance is unnecessary.

**Proposed fix:** Teach the distinction between a substitution example and a countermodel. Give a stipulated finite domain with invented objects and explicitly assigned extensions; test truth within that interpretation.

**Severity:** medium

### LOG201-R2-002 — Medium

**Location:** Module 3, Lesson 3.3, Learn — What a counterexample proves; c3 feedback (PDF pp. 116–124).

**Description:** “No number of failed searches proves validity” is overbroad. An unsuccessful informal search does not prove validity, but a complete exhaustive search over a sufficient set of cases does (e.g., every truth-table row).

**Proposed fix:** Qualify the assertion as an incomplete or heuristic search. Contrast it with exhaustive truth tables or complete categorical decision procedures, anticipating the lab.

**Severity:** medium

### LOG201-R2-003 — High

**Location:** Module 3, Lesson 3.3, Your turn — final model answer (PDF pp. 116–124).

**Description:** The model substitutes “Every even number is a whole number” and calls it true. Under the common school convention, whole numbers are nonnegative, whereas negative even integers exist; thus the supposed counterexample has an ambiguous or false premise.

**Proposed fix:** Use “Every even integer is an integer; seven is an integer; therefore seven is an even integer.” This keeps the exact form and unambiguous truth values.

**Severity:** high

### LOG201-R2-004 — High

**Location:** Module 3, Lesson 3.4, Learn — What counts against a probability claim (PDF pp. 125–133).

**Description:** The claim that one Tunis copy among forty Fez copies is exactly what “probably” allows for conflates a sample of manuscripts associated with Fez with the proportion of all manuscripts carrying the relevant paper that originated in Fez. Selection by origin cannot establish the inverse conditional probability of origin given paper.

**Proposed fix:** Specify a representative sample of paper-bearing copies, not just known Fez copies. Explain that P(Fez given paper) depends on base rates and how frequently this paper occurs elsewhere. Avoid numerical confidence from a selected sample.

**Severity:** high

### LOG201-R2-005 — High

**Location:** Module 3, Lesson 3.4, Read the source — Bukhari 7169 (PDF pp. 125–133).

**Description:** The displayed museum record stops at “a piece ...”, omitting the crucial completion “of Fire” (قطعة من النار). The lesson acknowledges the truncation, but a primary-text learning exercise still displays an incomplete warning.

**Proposed fix:** Repair or replace the museum passage record against Sahih al-Bukhari 7169, include the full ending in Arabic and translation, and retain the edition locator. Compare https://sunnah.com/bukhari:7169.

**Severity:** high

### LOG201-R2-006 — Medium

**Location:** Module 3, Lesson 3.4, Read the source — How it bears on this lesson (PDF pp. 125–133).

**Description:** The text claims the hadith openly says adjudication is an inductive step and that the judgment was rightly made. The report describes judgments on what is heard and the possibility of a wrongful allocation; it does not itself specify a modern inference category or establish that every such judgment is procedurally correct.

**Proposed fix:** Distinguish the reported limitation of adjudication from the course's interpretation. Factual assessment may be defeasible, while application of a procedural rule may be deductive. Label the analogy as the course's analysis, not the hadith's explicit logical doctrine.

**Severity:** medium

### LOG201-R2-007 — Medium

**Location:** Module 4, Lesson 4.1, Learn — Al-Farabi, the Second Teacher (PDF pp. 134–143).

**Description:** The claim that his title was earned chiefly in logic asserts a specific explanation of an honorific without identifying evidence for the causal attribution. His extensive logical contributions are well documented, but that alone does not establish why the title arose.

**Proposed fix:** Say he was traditionally called the Second Teacher after Aristotle, and that logic was central to his work. If retaining the causal explanation, cite a historian explicitly making that claim. Compare https://plato.stanford.edu/entries/al-farabi-logic/.

**Severity:** medium

### LOG201-R2-008 — Medium

**Location:** Module 4, Lesson 4.2, Read the source — Al-Akhdari, What it says (PDF pp. 144–152).

**Description:** The line ينبغي أن يعلما is rendered “ought to be known” but then classified specifically as “recommended.” The wording alone does not settle the juristic category of recommendation versus obligation; the distinction matters in a lesson surveying legal views.

**Proposed fix:** Retain “ought to be learned” as the translation and distinguish commentary interpretations of the legal degree. Do not assign a specific ruling absent a cited commentary. Compare the opening verses at https://khzanah.com/books/266/text/ar/1.

**Severity:** medium

### LOG201-R2-009 — Low

**Location:** Module 4, Lesson 4.3, Sources — Al-Katibi's death date (PDF pp. 153–161).

**Description:** 675/1276 is given as an exact single-year pair, whereas Tony Street's Oxford Handbook chapter dates al-Katibi's death to 1277. The Hijri year spans portions of both Gregorian years; the disagreement should not be concealed by a fixed conversion.

**Proposed fix:** Verify the actual death date against the chosen biographical source; use 675 AH/1276–77 CE if only the Hijri year is established, and apply consistently across lessons. Compare https://doi.org/10.1093/oxfordhb/9780199917389.013.16.

**Severity:** low

### LOG201-R2-010 — Medium

**Location:** Module 5, Lesson 5.1, Your turn — signification classification, book/author (PDF pp. 170–178).

**Description:** The key treats author as a necessary implication of “book” but its explanation silently changes the subject to “written work.” A blank notebook is a book in ordinary usage; the necessary relation depends on the stipulated lexical sense, not the object name alone.

**Proposed fix:** Specify “an authored written work” or use an unequivocally relational example. State which coined meaning is being analyzed before assigning a type of signification.

**Severity:** medium

### LOG201-R2-011 — Low

**Location:** Module 5, Lesson 5.1, Your turn — signification classification, crow/black (PDF pp. 170–178).

**Description:** The explanation asserts that crows are black as a matter of fact. Not all species of crow have uniformly black plumage (e.g., hooded crow), and the claim is unnecessary to the logical classification.

**Proposed fix:** Use “blackness is not entailed by the meaning of crow, even if many crows are predominantly black.” Keep the factual and semantic claims separate.

**Severity:** low

### LOG201-R2-012 — High

**Location:** Module 5, Lesson 5.4, Sources; Learn — The ranks; Read the source; Going further (PDF pp. 195–202).

**Description:** A purported extract of al-Abhari's Isaghuji describes the relative species and four ranks of species and genera. The commonly accessible Arabic base text and Calverley's translation do not contain this extended passage; the wording closely matches material in al-Kalanbawi's commentary. The source list and further reading attribute it to the base primer itself.

**Proposed fix:** Collate the intended edition. Cite the actual commentary, author and page or identify this as a course synthesis of later tradition. Remove the unsupported claim that Calverley's translation has a section on these ranks. Compare the Arabic base at https://ar.wikisource.org/wiki/متن_إيساغوجي and commentary at https://ar.wikisource.org/wiki/كلنبوي_على_إيساغوجي; see also the accessible Calverley transcription listed in the sources below.

**Severity:** high

### LOG201-R2-013 — Medium

**Location:** Module 6, Lesson 6.1, Learn — limits of essential definition; Your turn — horse classifications (PDF pp. 203–211).

**Description:** The lesson explicitly questions whether neighing really constitutes a horse's essence, but its exercises classify “neighing animal” unconditionally as a complete essential definition and “the neighing one” as an incomplete essential definition. Learners applying the earlier caveat have no acceptable alternative.

**Proposed fix:** Specify that the key follows the conventional traditional use of صاهل as a differentia; distinguish that pedagogical convention from a demonstrated real essence, and accept a justified property-based analysis when that is the stipulated interpretation.

**Severity:** medium

### LOG201-R2-014 — Medium

**Location:** Module 6, Lesson 6.2, Your turn — defective definitions, Muslim scholar/al-Azhar (PDF pp. 212–220).

**Description:** The key marks the definition as only too narrow. It excludes scholars trained elsewhere, but also includes people who studied at al-Azhar without becoming scholars or without being Muslim. The defect is both under- and over-inclusion.

**Proposed fix:** Allow both diagnoses, or replace the example with an explicitly narrower subclass, such as “a Muslim scholar is a Muslim scholar trained at al-Azhar.” Ask learners for one counterexample in each direction.

**Severity:** medium

### LOG201-R2-015 — Medium

**Location:** Module 6, Lesson 6.2, Your turn — defective definitions, even/odd (PDF pp. 212–220).

**Description:** “Even is what is not odd” is keyed as necessarily equally obscure. If odd integer has already been independently defined, the complement definition is informative and correct on the integer domain. Outside that domain the definition is too wide.

**Proposed fix:** Specify integers and whether odd has been independently defined. Distinguish a mutually circular pair from an explicit definition by the complement of an independently defined class.

**Severity:** medium

### LOG201-R2-016 — Medium

**Location:** Module 6, Lesson 6.4, Learn — restrictions of the sound report; Review cards (PDF pp. 230–238).

**Description:** The claim that anomaly and hidden defect can only be discovered by comparison of reports is too absolute. Chronology, impossibility of a meeting, manuscript evidence and transmitter biography can reveal defects, alongside comparison of routes and texts.

**Proposed fix:** Replace “only” with “often require”; give comparison as a central tool rather than the exclusive method. Keep the distinction between shudhudh and 'illa.

**Severity:** medium

### LOG201-R2-017 — Medium

**Location:** Module 7, Lesson 7.2, Your turn — classify propositions, syllogism example (PDF pp. 249–257).

**Description:** “Every syllogism has two premises” is a universal affirmative in form, but as a factual teaching example it conflicts with Lesson 9.1's own definition requiring at least two premises. The course should not inadvertently teach the false universal when testing quantity.

**Proposed fix:** Use “Every standard categorical syllogism in this course has exactly two premises.” Alternatively explicitly label the original as a false proposition whose logical form is still A.

**Severity:** medium

### LOG201-R2-018 — Medium

**Location:** Module 7, Lesson 7.3, Learn — examples of disjunction, tea or coffee (PDF pp. 258–266).

**Description:** The menu example mixes exclusive choice (permission to select at most one beverage) with the truth of propositions about what is included in a meal. Declining both beverages does not mean neither is included in the entitlement.

**Proposed fix:** Use propositions about actual selection under a stated rule, or distinguish “may choose one” from “exactly one is chosen.” Explain whether the rule requires a choice or merely prohibits taking both.

**Severity:** medium

### LOG201-R2-019 — Medium

**Location:** Module 7, Lesson 7.3, Learn — real disjunction, even/odd; subsequent exercises (PDF pp. 258–266).

**Description:** The example “the number is either even or odd” is exhaustive only for integers, not arbitrary numbers. The course invokes this as a real disjunction and uses it repeatedly in 10.3 and 12.4.

**Proposed fix:** Write “the integer is either even or odd” throughout and teach why the universe of discourse is essential for exhaustiveness.

**Severity:** medium

### LOG201-R2-020 — High

**Location:** Module 9, Lesson 9.1, Learn — two kinds of syllogism; Read the source; terminology (PDF pp. 313–323).

**Description:** The course presents “the world is changing ... originated” and the affirmation of sunrise as the primer's own examples. In the commonly available Arabic Isaghuji, the conjunctive example is body/composite/originated, and the exceptive example is denial of the consequent of the sunrise/day conditional. The course substitutes its examples in a passage attributed to the primer.

**Proposed fix:** Restore examples from a specified Arabic edition and distinguish the course's alternate instances from source examples. Check related references to the primer's example in 10.1. Compare https://ar.wikisource.org/wiki/متن_إيساغوجي, section on qiyas.

**Severity:** high

### LOG201-R2-021 — Medium

**Location:** Module 9, Lesson 9.3, Your turn — productive/sterile first figure, dated letters (PDF pp. 333–342).

**Description:** “Some letters are dated; every dated letter is catalogued” requires treating “dated” and “dated letter” as the same middle term or unpacking the conjunction with the minor term. The exercise is logically recoverable, but is not the clean three-term schema it asks the learner to identify. The nearby negative example uses the same inconsistent middle-term wording.

**Proposed fix:** Write “Some letters are dated objects; every dated object is catalogued” and preserve the identical predicate in every premise. Alternatively explain the normalization and its justification before asking for mood.

**Severity:** medium

### LOG201-R2-022 — High

**Location:** Module 10, Lesson 10.1, Your turn — final model, hadith chain (PDF pp. 354–364).

**Description:** The model asserts that if a chain is connected every narrator heard from the preceding one. Connectedness is not identical to oral audition: recognized forms of transmission may involve writing, reading to a teacher or authorized transmission, with the relevant hadith rules. The example can teach a wrong hadith definition while exercising modus ponens.

**Proposed fix:** Replace with an explicitly stipulated conditional about a chain documented as direct oral audition, or a precise hadith-course definition of connected transmission. Keep the inference test separate from the truth of the major premise.

**Severity:** high

### LOG201-R2-023 — Medium

**Location:** Module 10, Lesson 10.3, Read the source — three exceptive rules (PDF pp. 375–384).

**Description:** The summary attributed to al-Abhari gives explicit rules for all three disjunction types as though all are stated in the exceptive section. In the commonly accessible base text the explicit rule there concerns real disjunction; the other types are defined in the earlier proposition section and their inferential rules can be derived. Recensions may differ.

**Proposed fix:** Identify the exact edition if it contains all three rules; otherwise distinguish the base text's explicit rule from the course's derivations and cite a commentary for the expanded account. Compare https://ar.wikisource.org/wiki/متن_إيساغوجي.

**Severity:** medium

### LOG201-R2-024 — Medium

**Location:** Module 11, Lesson 11.1, Read the source — examples of the lower arts (PDF pp. 395–404).

**Description:** The passage is labeled a summary of the commonly printed Isaghuji and names al-Ansari generally, but the extended illustrations (night walker, flowing ruby, honey, painted horse) are not in the accessible base-text closing section in that form. Attribution to an unspecified mixture of primer and commentary prevents checking which source supplies each example.

**Proposed fix:** Separate al-Abhari's definitions from commentary illustrations and course-created examples. Locate each in the named commentary or label it an instructional example rather than giving the entire composite one primary citation. Compare the closing section at https://ar.wikisource.org/wiki/متن_إيساغوجي.

**Severity:** medium

### LOG201-R2-025 — High

**Location:** Module 11, Lesson 11.2, Learn — experiential premises; review card (PDF pp. 405–414).

**Description:** The claim that a hundred repeated observations “could not” occur by coincidence is not established. Repetition alone cannot exclude chance, confounding or selection effects. The passage moves from a historical epistemological doctrine to an unqualified empirical claim.

**Proposed fix:** Attribute the necessity argument to the classical theory of mujarrabat. Explain that modern empirical confidence requires design, controls, measurement and a probabilistic assessment, and that repetition alone does not confer deductive certainty.

**Severity:** high

### LOG201-R2-026 — Medium

**Location:** Module 11, Lesson 11.2, Learn — scammony example; review cards (PDF pp. 405–414).

**Description:** The historical example “scammony purges bile” is repeated as an unqualified item of certain knowledge, with a fictitious hundred doses treated as evidentially decisive. It uses historical humoral terminology and is not established modern clinical evidence.

**Proposed fix:** Mark it explicitly as a historical medical example of the logicians. Do not present it as a modern therapeutic fact; give a controlled, nonmedical observation example for present-day reasoning.

**Severity:** medium

### LOG201-R2-027 — High

**Location:** Module 11, Lesson 11.3, Why this matters; Learn; exercises and review — crocodile (PDF pp. 415–424).

**Description:** The lesson repeatedly treats the handbooks' claim that the crocodile does not move its lower jaw as a true zoological counterexample. This is a historical claim (compare Aristotle's Parts of Animals), not reliable modern anatomy: crocodilians possess articulated lower jaws, and their feeding movements involve the jaws and head. The purported refutation depends on an unverified empirical premise.

**Proposed fix:** Label the story as a traditional example and explicitly distinguish it from zoological evidence. Replace the actual proof exercise with a verified counterexample, such as a black swan to the proposition that all swans are white. Compare https://penelope.uchicago.edu/aristotle/parts4.html and https://pubmed.ncbi.nlm.nih.gov/29865591/ (comparative feeding mechanics; not a verification of every crocodile species).

**Severity:** high

### LOG201-R2-028 — High

**Location:** Module 11, Lesson 11.4, Read the source — How it is built; review card, hadith 33 (PDF pp. 425–434).

**Description:** The analysis says “The consequent is plainly unacceptable. So, denying the consequent” and infers that claims are not granted on their own. An undesirable consequence is not a false proposition. The reported conditional describes what would happen under a policy; disapproval does not license modus tollens.

**Proposed fix:** Preserve the hadith and its stated procedural rule. Explain the first clause as a reason against a policy: the predicted consequence is undesirable, supplying a normative reason to reject it. A deductive reconstruction needs an explicit defensible normative premise, not an assertion that the consequent is false. Correct the review card too.

**Severity:** high

### LOG201-R2-029 — Medium

**Location:** Module 12, Lesson 12.1, Learn — proving equivocation; matching exercise; Summary (PDF pp. 435–445).

**Description:** The lesson's general test says one sense makes one premise false and the other sense makes the other premise false. Equivocation is a shift of meaning needed by the inference; falsity under each uniform reading is not a necessary condition. Some premises may be true in both senses or their truth may be unknown.

**Proposed fix:** Treat define-and-substitute as a diagnostic heuristic. Identify separate semantic terms and demonstrate the missing inferential connection, regardless of whether particular uniform readings make premises false.

**Severity:** medium

### LOG201-R2-030 — Medium

**Location:** Module 12, Lesson 12.2, Your turn — witness reliability classification (PDF pp. 446–454).

**Description:** “The witness is reliable, for he would never lie to us” is assigned a fallacy of presumption. Honesty and reliability are related but not identical: reliable testimony also depends on perception, memory and competence. If honesty is independently established, it is relevant though insufficient evidence.

**Proposed fix:** Add context showing the reason for believing honesty is precisely assumed reliability if the intended fallacy is circularity. Otherwise accept a weak/non-conclusive but relevant argument and discuss other requirements of reliable testimony.

**Severity:** medium

### LOG201-R2-031 — Medium

**Location:** Module 12, Lesson 12.4, Your turn — q3 bank example (PDF pp. 463–471).

**Description:** The “bank” example also changes grammatical relation: “a river has a bank” is not “a river is a bank.” The key explains the ambiguity but ignores that the premises do not even have the categorical structure needed for a clean four-term syllogism exercise.

**Proposed fix:** Use “Every financial bank holds money; every river bank is a bank [river-edge sense]; therefore every river bank holds money,” with distinct senses labeled; or choose a cleaner three-sentence equivocation example using predication consistently.

**Severity:** medium

### LOG201-R2-032 — Low

**Location:** Module 12, Lesson 12.4, Your turn — q3 family coverage (PDF pp. 463–471).

**Description:** The feedback claims one example from each of four families, but the keyed items include both begging the question and false alternative (presumption) and the bank example conflates form and language. There is no independent pure-form example such as undistributed middle.

**Proposed fix:** Add an unambiguous formal fallacy and a separate equivocation, or revise the feedback to describe the actual examples and explicitly teach overlapping classifications.

**Severity:** low

### LOG201-R2-033 — Medium

**Location:** Module 12, Lesson 12.4, Your turn — q3 honesty example (PDF pp. 463–471).

**Description:** “He is honest, because he always tells the truth” is necessarily keyed as begging the question. Truthfulness is a characteristic of honesty; if “always tells the truth” is supported by independent observation, it is not necessarily question-begging. The prompt supplies no context establishing circularity.

**Proposed fix:** Specify that the premise is accepted solely because the person is assumed honest, or use “He is honest because he is an honest person.” Distinguish independent evidence for a trait from a restatement without evidence.

**Severity:** medium

### LOG201-R2-034 — Medium

**Location:** Module 12, Lesson 12.4, Your turn — q5 prompt and rubric (PDF pp. 463–471).

**Description:** Learners may choose any proposition but must provide its correct converse, categorize it by quality/quantity, and recast it as a conditional. An O categorical proposition has no valid simple converse; many noncategorical propositions cannot satisfy the rubric as written.

**Proposed fix:** Restrict the choice to an appropriate A categorical proposition with explicit existence assumptions, or provide branching rubrics accepting no valid converse with justification and suitable alternative exercises for each proposition type.

**Severity:** medium

## Source-comparison notes

- Arabic base text: https://ar.wikisource.org/wiki/متن_إيساغوجي — useful as a comparison witness, not a critical edition.
- Al-Kalanbawi commentary: https://ar.wikisource.org/wiki/كلنبوي_على_إيساغوجي — comparison of the relative species passage.
- E. E. Calverley, 1933, accessible transcription/preview: https://www.scribd.com/document/807270814/ebheri-ingilizce-1933 — not an independently collated facsimile; check the printed edition before changing edition-specific claims. Bibliographic listing: https://themantiqi.com/en/books/isaghuji/editions-translations/.
- Al-Katibi, Tony Street edition and translation: https://nyupress.org/9781479819546/the-rules-of-logic/.
- Other external sources are linked in the findings where used. No claim is made that all cited editions or every hadith record have been independently verified.

## Coverage ledger

All of the following lessons received targeted second-pass examination; counts refer only to new issues in this file. A zero means no new item was recorded, not that the lesson was comprehensively verified.

| Lesson | PDF pages | New items |
|---|---|---:|
| 3.3 | 116–124 | 3 |
| 3.4 | 125–133 | 3 |
| 4.1 | 134–143 | 1 |
| 4.2 | 144–152 | 1 |
| 4.3 | 153–161 | 1 |
| 4.4 | 162–169 | 0 |
| 5.1 | 170–178 | 2 |
| 5.2 | 179–186 | 0 |
| 5.3 | 187–194 | 0 |
| 5.4 | 195–202 | 1 |
| 6.1 | 203–211 | 1 |
| 6.2 | 212–220 | 2 |
| 6.3 | 221–229 | 0 |
| 6.4 | 230–238 | 1 |
| 7.1 | 239–248 | 0 |
| 7.2 | 249–257 | 1 |
| 7.3 | 258–266 | 2 |
| 7.4 | 267–275 | 0 |
| 8.1 | 276–284 | 0 |
| 8.2 | 285–293 | 0 |
| 8.3 | 294–302 | 0 |
| 8.4 | 303–312 | 0 |
| 9.1 | 313–323 | 1 |
| 9.2 | 324–332 | 0 |
| 9.3 | 333–342 | 1 |
| 9.4 | 343–353 | 0 |
| 10.1 | 354–364 | 1 |
| 10.2 | 365–374 | 0 |
| 10.3 | 375–384 | 1 |
| 10.4 | 385–394 | 0 |
| 11.1 | 395–404 | 1 |
| 11.2 | 405–414 | 2 |
| 11.3 | 415–424 | 1 |
| 11.4 | 425–434 | 1 |
| 12.1 | 435–445 | 1 |
| 12.2 | 446–454 | 1 |
| 12.3 | 455–462 | 0 |
| 12.4 | 463–471 | 4 |

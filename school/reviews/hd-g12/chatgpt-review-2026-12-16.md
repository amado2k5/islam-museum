# ChatGPT's review of Hadith 12 (hd-g12), 16 December 2026

An AI review, not a review by a person. ChatGPT was asked not to approve the course, and did not.

- Reviewer: ChatGPT (OpenAI), in the founder's own Chrome; the model shown was "6.2 Sol High".
- One chat in the founder's account, 16 December 2026 (its address is private and is not recorded here).
- Review copy: the whole course as one PDF of 329 pages (`school/tools/review-pdf.mjs`; never committed).
- It said it had covered "329 of 329 PDF pages" in the extracted text, reading repeated blocks once, and had
  inspected selected diagrams and layouts, not every rendered page.

Below is its answer as read from the page of the chat. Arabic script and honorific signs, if any, are replaced by a
marker.

---

hd-g12 — Independent draft course review

Severity

Confirmed findings

Critical

0

High

5

Medium

32

Low

10

Total

47

Separate unresolved doubts

4

Review coverage: 329 of 329 PDF pages covered in the extracted-text review. This included lessons, assessments, feedback, investigations, summaries, refreshers, the exhibition, podcast and source registers. Identical repeated text blocks were read once rather than reread at every occurrence. I visually inspected selected diagrams and layouts, not all 329 rendered pages individually.

I also independently checked the principal hadith references against published Arabic texts available online and retrieved the relevant grading records from the specified hadith-api commit df57907.

Prohibited organisation screening: I found no explicit mention or identifiable allusion to a terrorist organisation.

This is an AI pre-review, not scholarly authentication or approval of the course.

1. Confirmed high-severity findings
C-H01 — Confusion between grading a report and grading its particular chain

Severity: High

Locations:

Lesson 16, Who may weigh a chain — hd-g12.u4.l16, p. 133.

Lesson 18, What a chain can raise — hd-g12.u5.l18, pp. 159–163.

Lesson 19, Three things to keep apart — hd-g12.u5.l19, pp. 165–167.

Unit 5 checks and summary.

Podcast — hd-g12 podcast, pp. 312–313.

Problem: The course states:

"Trained scholars differ on this one chain."

Lesson 19 also sorts a scholar's weak grading into the category Chain, explaining that grading concerns the report's transmission.

The dataset records judgements against numbered reports. It does not generally establish whether each scholar is grading the specific displayed isnad, the report considered with other routes, or both.

Evidence: The dataset entry for al-Tirmidhi 2318 records Ahmad Shakir's label as Sahih Lighairihi, indicating authentication through other supporting evidence. That does not establish that he regards the individual mursal chain as sound.

See the pinned records for 2317 and 2318.

Proposed fix: Introduce four separate categories:

The text of the report.

The particular chain displayed.

The grading recorded for the report or chain.

The source from which that grading was obtained.

State explicitly that the scope of a grading is sometimes unknown until the scholar's own explanation is consulted. Apply this correction throughout the course.

C-H02 — Incorrectly broad definition of mursal

Severity: High

Locations:

Lesson 13, The name that is not there — hd-g12.u4.l13, pp. 118–121.

Unit 4 Check A, Question 1 — hd-g12.u4 check A, p. 141.

Unit 4 summary — hd-g12.u4 summary, p. 149.

Problem: The definition reads:

"A report that a person of a later generation gives from Prophet Muhammad [honorific] without naming who was between them."

The assessment's correct option is even broader:

"Given from Prophet Muhammad [honorific] with no name between."

This can describe a Companion reporting directly from the Prophet, which is not thereby a mursal report.

Evidence: Ibn al-Salah, Muqaddimah, ninth category, distinguishes the usual hadith-specialist meaning involving a Tabi'i from broader and disputed uses of the term.
[Arabic]
+1

Proposed fix:

In the commonly used definition among hadith specialists, a mursal report is one in which a Successor (Tabi'i) attributes something directly to the Prophet without naming the intermediary or intermediaries. Scholars have also used the term more broadly.

Rewrite the assessment option and specify that more than one intermediary may be unnamed.

C-H03 — Incomplete safeguarding instructions for threats, abuse and immediate danger

Severity: High

Locations:

Lesson 23, Correcting yourself aloud — hd-g12.u6.l23, p. 204.

Lesson 26, When to keep a report back — hd-g12.u7.l26, p. 236.

Lesson 27, A report used against someone — hd-g12.u7.l27, p. 242.

Problem: The safety instructions include:

"Tell a trusted adult or the emergency services."

and:

"Talk to a trusted adult or a qualified person. If anyone is in danger, seek help at once."

These do not consistently distinguish immediate danger from other concerns. They also do not explain what learners should do if the first adult dismisses the concern. A qualified religious adviser is not necessarily qualified to deal with abuse.

Proposed fix: Use one consistent safeguarding statement:

If you or someone else is being hurt, threatened or controlled, tell a trusted adult. If that person does not help, tell another. In immediate danger, contact local emergency services as soon as it is safe to do so. You do not need to investigate or prove the danger before asking for help.

Preserving messages should be suggested only when safe.

C-H04 — Assessment rewards an incomplete citation of a disputed report

Severity: High

Location: Unit 7 Check B, Question 3 — hd-g12.u7 check B, pp. 260–261.

Problem: The question asks which sentence cites al-Tirmidhi 2317 fairly. The marked correct answer is:

"Leave what is not your concern; al-Tirmidhi calls this report unusual."

It omits the disagreement over the report's grading, although Lesson 26 explicitly teaches that this disagreement should accompany the citation.

Proposed fix: Supply a correct option giving the report reference, the collector's remark and at least two differing named gradings as recorded in the dataset. State that any omitted gradings remain available in the source register.

C-H05 — Refresher accepts an unnamed grader as a named grader

Severity: High

Location: Quick refreshers, Card 4, What a grading is — hd-g12 refreshers, pp. 306–307.

Problem: The marked correct answer is:

"A named scholar calls this chain weak; I read that in a dataset."

The feedback says:

"Yes. It says who judged and where you read it."

It actually names neither the scholar nor the dataset. The answer contradicts the fundamental skill the course teaches.

Proposed fix: Use a specific scholar, report number and identifiable dataset record. For example, use Zubayr Ali Zai's recorded grading for al-Tirmidhi 2317, while observing the scope limitation in C-H01.

2. Confirmed medium-severity findings
Religious content, hadith terminology and source attribution
C-M01 — Published English translations are effectively reproduced

Severity: Medium
Location: Lesson 4 — hd-g12.u1.l4, p. 26; Lesson 5 — hd-g12.u2.l5, p. 45; source registers, pp. 317–319.

Problem: Several passages labelled "In our words" are identical or nearly identical to English translations in the dataset.

Examples include the descriptions of al-Tirmidhi 2515, al-Nasai 5016 and Ibn Majah 66. The differences are sometimes limited to punctuation or British spelling.

Evidence: The pinned al-Tirmidhi 2515, al-Nasai 5016 and Ibn Majah 66 records demonstrate the overlap.

Fix: Write genuine descriptions in indirect speech from the Arabic rather than lightly editing English translations. Audit all source cards and their repeated appearances.

C-M02 — Negation of faith needs an attributed explanation

Severity: Medium
Location: Lessons 1, 2, 5 and 25 — hd-g12.u1.l1, hd-g12.u1.l2, hd-g12.u2.l5, hd-g12.u7.l25; Unit 7 investigation; exhibition; podcast.

Problem: The repeated description says:

"None of you truly has faith until..."

The word "truly" introduces an interpretive qualification without explaining it. Later tasks explicitly discuss judging another person's faith.

Evidence: Al-Nawawi, commenting on Sahih Muslim 45, explains the negation in terms of incomplete faith, rather than absence of the foundation of faith. He also discusses the good a person wishes for another.
islamweb.net

Fix: Attribute this explanation to al-Nawawi and explicitly state that the report must not be used to declare someone outside Islam.

C-M03 — Nasihah reduced to sincere good will

Severity: Medium
Location: Lesson 12, One word, five recipients — hd-g12.u3.l12, pp. 97–101; subsequent units and podcast.

Problem: The preferred answer presents "sincere good will" as a rendering that works across all five recipients. The lesson then asks learners to invent examples of what this could mean towards Allah, His Book and His Messenger.

Good will alone does not adequately convey the underlying religious obligations and sincerity in these relationships.

Evidence: Al-Nawawi's commentary on Muslim 55, drawing on al-Khattabi, explains the term differently in relation to each recipient, including sincere belief, devotion, reverence and faithful adherence.
Justice Council

Fix: Give a short, attributed scholarly explanation of the five relationships. Retain the exercise of comparing meanings, but do not ask learners to construct theological meanings independently.

C-M04 — Abu Dawud 4944 presented as naming two distinct groups

Severity: Medium
Location: Lesson 11 — hd-g12.u3.l11, p. 94; Unit 3 investigation — hd-g12.u3 investigation, pp. 103–105.

Problem: The model describes:

"Two groups of leaders and people."

The Arabic repeats the expression using believers and Muslims. That establishes two formulations, but does not by itself establish two disjoint populations.

Evidence: Sunan Abi Dawud 4944.
sunnah.com

Fix: Say that the report gives both formulations, one referring to believers and the other to Muslims. Do not infer a distinction between the populations from the wording alone.

C-M05 — Insufficient differentiation between the two wordings of Muslim 45

Severity: Medium
Location: Lessons 2, 5, 6 and 7 — hd-g12.u1.l2, hd-g12.u2.l5, hd-g12.u2.l6, hd-g12.u2.l7.

Problem: Muslim 45 is treated as one wording containing the hesitation between brother and neighbour, even though two routes are taught.

Evidence: The first version places brother before neighbour. The second reverses that order, adds an oath and differs in its opening formulation.
sunnah.com
+1

Fix: Label the two versions distinctly, provide the corresponding numbering in the dataset, and describe the differences without attempting to resolve them.

C-M06 — Injustice softened into unspecified wrong conduct

Severity: Medium
Location: Lesson 15 — hd-g12.u4.l15, p. 128; Lesson 20 — hd-g12.u5.l20, p. 171; source register, pp. 317–318.

Problem: Al-Tirmidhi 2007 is repeatedly described as resolving to:

"Do good when people do good, and not to do wrong when they do wrong."

The Arabic specifically mentions wrongdoing in the sense of injustice or oppression, particularly not responding unjustly to others' misconduct.

Evidence: The Arabic wording of al-Tirmidhi 2007.
sunnah.com

Fix: Preserve the specific teaching against responding to others with injustice. Present any broader lesson about independent moral judgement separately.

C-M07 — Scope of al-Tirmidhi's unusual classification is lost

Severity: Medium
Location: Lesson 15 — hd-g12.u4.l15, p. 128; Unit 4 Check A, Question 2; Unit 4 summary.

Problem: The definition says:

"Known to al-Tirmidhi through only one route."

For 2317, al-Tirmidhi's statement is qualified: he knows the Abu Salamah–Abu Hurayrah transmission through that particular route. He subsequently discusses another form of the report.

Evidence: Al-Tirmidhi 2317–2318.
sunnah.com
+1

Fix: Distinguish the qualified remark for 2317 from the remark for 2007. Retain the Arabic technical term gharib alongside the explanation.

C-M08 — A technical grade is described as a documented scholarly reason

Severity: Medium
Location: Lesson 18 — hd-g12.u5.l18, p. 160.

Problem: The exercise states:

"The dataset records this reason for him."

The dataset records Ahmad Shakir's technical classification, Sahih Lighairihi. It does not reproduce his reasoning, supporting evidence or analytical argument.

Fix: Say that the dataset records a classification indicating reliance on supporting evidence. Explain that the supports themselves and Shakir's reasoning were not checked.

C-M09 — Recorded grading details are omitted from the source register

Severity: Medium
Location: Sources used in the course — source registers, pp. 316–319.

Problem: The register does not preserve some of Zubayr Ali Zai's dataset entries, including:

Report

Dataset entry omitted or incomplete

Al-Tirmidhi 2515

Sahih — Agreed Upon

Al-Nasai 5016

Agreed Upon qualification

Al-Nasai 4197

Sahih Muslim qualification

Ibn Majah 66

Sahih Bukhari

Abu Dawud 4944

Sahih Muslim (55)

Evidence: The corresponding records at commit df57907.

Fix: Either reproduce the complete list of metadata labels with their qualifications or expressly label each list as selective. Do not silently interpret cross-references as ordinary grading labels.

C-M10 — Insufficient context concerning the standing of the Sahih collections

Severity: Medium
Location: Lesson 8, Found is not graded — hd-g12.u2.l8, pp. 62–65.

Problem: The lesson says that the dataset lists no separate grading for al-Bukhari 13 and uses a library catalogue analogy to distinguish location from strength.

The distinction is useful, but the absence of a grading field should not obscure the scholarly significance of inclusion in Sahih al-Bukhari or Sahih Muslim within Sunni hadith scholarship.

Fix: Explain the recognized standing and compilation purposes of the two Sahih collections, while retaining the prohibition on learners independently grading reports.

Research methods and citation accuracy
C-M11 — Citation models do not identify the dataset precisely enough

Severity: Medium
Location: Lesson 3 — hd-g12.u1.l3, p. 21; Lesson 17 — hd-g12.u5.l17, pp. 153–156; Lesson 29 — hd-g12.u8.l29; refreshers and exhibition.

Problem: Examples repeatedly use:

"Read in an open hadith dataset..."

A date and generic description do not identify a dataset release, language edition or exact record.

Fix: Model a citation naming fawazahmed0/hadith-api, commit df57907, the language/collection edition and the report identifier. A direct link to the pinned record would make the example reproducible.

C-M12 — Model tracing logs do not permit reproduction

Severity: Medium
Location: Lesson 4 — hd-g12.u1.l4, p. 28; Unit 1 investigation — hd-g12.u1 investigation, p. 31; Unit 1 Check A, Question 4.

Problem: An accepted answer reads:

"3 May: searched one book by two words. Not found there."

The feedback incorrectly says the place and method are given. Neither the book nor either search word is identified.

Fix: Give the actual fictional book or database name, the actual search terms and the date. Do not treat placeholders as completed research records.

C-M13 — Source register does not substantiate the stated Arabic reading of Muslim 45

Severity: Medium
Location: Lesson 6 — hd-g12.u2.l6, p. 52; source register, p. 316.

Problem: The lesson says:

"The school read these names in Arabic in the open dataset."

The source register for Muslim 45 records an English reading by the AI writing Islamic Studies 11, without recording the Arabic reading undertaken for this course.

Fix: Add a course-specific source-register entry identifying both Arabic versions consulted, the exact dataset edition and their identifiers.

C-M14 — Exhibition models claim primary-source reading that the learner may not have performed

Severity: Medium
Location: Final exhibition — hd-g12 exhibition, p. 309.

Problem: The Clear model states:

"I read both in the open dataset on 16 December 2026..."

The course permits learners to work entirely from its descriptions. Copying the model could therefore result in the precise type of false read-on line the course teaches against.

Fix: Provide two separately labelled models: one for a learner who read only the school descriptions, and another for a learner who independently opened the dataset, using their actual reading date.

C-M15 — Overbroad treatment of quotation marks

Severity: Medium
Location: Lesson 9 — hd-g12.u3.l9, pp. 81–85; Lesson 21 — hd-g12.u6.l21; Lesson 30 — hd-g12.u8.l30.

Problem: The course repeatedly implies that quoting a summary is inherently dishonest.

It is permissible to quote the exact words of a secondary source if clearly attributed to that secondary source, rather than presented as the original report's wording.

Fix: Distinguish:

A quotation of the original text.

A quotation of somebody else's description.

The learner's own paraphrase.

Maintain the course's prohibition on reproducing modern hadith translations.

C-M16 — Dispute citation models omit parts of their own required structure

Severity: Medium
Location: Lesson 20 — hd-g12.u5.l20, pp. 171–175.

Problem: A five-part citation structure is taught, but the accepted response is:

"Tirmidhi 2007, from Hudhayfah: al-Albani calls it weak, Bashar Awwad Maruf fair (open dataset)."

It lacks the report's content and collector's remark.

Fix: Either ask learners to identify an acceptable abbreviated grading citation or make the correct answer satisfy all five parts taught by the lesson.

C-M17 — Models fail to include required references and stated limits

Severity: Medium
Locations:

Lesson 22 — hd-g12.u6.l22, pp. 198–201.

Unit 6 investigation — hd-g12.u6 investigation, pp. 214–216.

Lesson 31 — hd-g12.u8.l31, pp. 280–281.

Problem: Models presented as complete omit details required by the same lessons. The short-post models sometimes omit a stated limit. The Unit 6 investigation's model omits the place read. The worked outline for the three-minute talk omits the limit of checking.

Fix: Make every worked model satisfy its accompanying checklist.

Safeguarding and learner suitability
C-M18 — Stranger-contact instructions are insufficiently consistent

Severity: Medium
Location: Lesson 22 — hd-g12.u6.l22, p. 198; Lesson 24 — hd-g12.u6.l24, p. 210.

Problem: Lesson 22 advises:

"Do not reply alone."

Lesson 24 more clearly advises against moving to private messages or meeting strangers.

Fix: Harmonize the guidance. Learners should not arrange meetings with online strangers or enter private conversations with them as part of the course. They may disengage, block or report unwanted contact and seek help from a trusted adult.

C-M19 — Consultation and recitation guidance needs a safe route

Severity: Medium
Locations: Course page — hd-g12; Lessons 16, 20, 21–24, 25, 27, 28, 31 and 32; podcast.

Problem: Recurring instructions include:

"Ask someone who recites well..."

and:

"Ask a qualified person."

The school does not consistently explain how a seventeen-year-old should identify a trustworthy person or avoid unsafe private contact.

Fix: Specify a known, trusted teacher or scholar, preferably through an established educational institution or with help from a trusted adult. No task requires contacting an unknown individual.

Teaching, assessment and exhibition
C-M20 — Unqualified permission to take lessons in any order

Severity: Medium
Location: Course page — hd-g12, p. 3; unit landing pages.

Problem: The invitation to take lessons in any order overlooks major dependencies. Unit 5 assumes familiarity with chains and terms taught in Unit 4. Unit 8 requires competencies developed throughout the preceding units.

Fix: Keep all lessons unlocked, but recommend the intended learning sequence and identify prerequisites for Units 4, 5 and 8.

C-M21 — Assessment difficulty is frequently below Grade 12

Severity: Medium
Location: Recurring pattern throughout Units 1–8 and both check forms.

Problem: Many questions offer one obviously responsible answer and alternatives involving blatant dishonesty, invention or insults. For example, Unit 5 Check B contrasts reporting named gradings with averaging or swapping them.

The learner can repeatedly succeed without demonstrating actual source-handling ability.

Fix: Introduce realistic, plausible distractors involving incomplete citations, ambiguous grading scope, genuinely different wordings and secondary-source limitations. Use unfamiliar material for the second assessment form.

C-M22 — Several permitted exhibition choices cannot fulfil the exhibition requirements

Severity: Medium
Location: Final exhibition — hd-g12 exhibition, p. 308.

Problem: Learners must:

"Trace it in at least two collections..."

They may choose al-Tirmidhi 2317, 2007 or 1987. Yet the course supplies no second collection for the latter two, and its companion example for 2317 is al-Tirmidhi 2318, which is in the same collection.

The learner is also instructed to use only reports available in the course.

Fix: Provide a verified second collection for every permitted choice, or restrict the source cards to those for which the requirement is achievable.

C-M23 — No complete model of the final Grade 12 dossier

Severity: Medium
Location: Final exhibition — hd-g12 exhibition, pp. 308–310.

Problem: The exhibition requires a reference table, chain sketch, comparison, gradings, essay of 700–1,000 words, talk and revision. The Clear and Strong models are short paragraphs, not complete dossiers.

The rubric also does not adequately assess the required essay's argument and structure.

Fix: Provide one complete worked dossier, with a properly documented reference table, an appropriately sized essay, a talk outline and a sample revision. Add essay-specific rubric criteria.

C-M24 — A disputed report is introduced as established

Severity: Medium
Location: Lesson 26, When to keep a report back — hd-g12.u7.l26, p. 234.

Problem: The opening question says:

"The report is real."

The example concerns the teaching of al-Tirmidhi 2317, whose grading is explicitly disputed later in the lesson.

Although a recorded report certainly exists, the phrasing may be understood as confirmation of its authenticity.

Fix:

The saying is recorded in al-Tirmidhi 2317, and scholars have graded it differently. Does finding the report give Zara a good reason to repeat it in this situation?

C-M25 — The wording of al-Tirmidhi 2318 is materially changed

Severity: Medium
Location: Lesson 19 — hd-g12.u5.l19, pp. 167–168.

Problem: The accepted answer reads:

"Its advice is to leave what is not yours..."

This changes a teaching about matters that do not concern a person into one that may be understood as referring to ownership.

Evidence: The Arabic expression in al-Tirmidhi 2318 is ma la ya'nihi.
sunnah.com

Fix: Describe restraint regarding matters that do not properly concern a person. Do not use ownership as the defining distinction.

C-M26 — Backbiting and legitimate safeguarding disclosures need clearer differentiation

Severity: Medium
Location: Lesson 27 — hd-g12.u7.l27, p. 241.

Problem: Backbiting is described as speaking ill of somebody behind their back. This is too broad and does not distinguish the technical meaning of backbiting from false accusations or justified disclosures.

Evidence: Sahih Muslim 2589 distinguishes saying something true that the person would dislike from falsely attributing something to them.

Fix: Add the hadith-based definition and make clear that reporting abuse, threats or harm to someone who can protect a person is not something the course is asking learners to conceal. Attribute the scholarly explanation rather than issuing a ruling in the school's own voice.

C-M27 — Actual independent tracing is insufficiently practised

Severity: Medium
Location: Across Units 1–8, especially Lessons 4, 5, 28 and 29 and the exhibition.

Problem: Most tracing tasks involve supplied descriptions or invented search results. The learner can complete the course without independently locating and checking an actual report.

This is a meaningful gap for a course titled Tracing a report and passing it on.

Fix: Provide a small set of directly accessible, pre-vetted source records and a guided exercise requiring actual comparison against them. Provide an equivalent offline activity for learners without internet access.

C-M28 — Correction model remains too vague to correct the error

Severity: Medium
Location: Lesson 23 — hd-g12.u6.l23, pp. 204–205.

Problem: One model states:

"The number I can confirm is the one on the page I opened."

It does not state the corrected number.

Fix: Supply an invented but fully specified example with the original incorrect number, the correct number, the source opened and the date.

C-M29 — Incorrect feedback concerning a date

Severity: Medium
Location: Unit 3 investigation — hd-g12.u3 investigation, p. 104.

Problem: The rejected answer begins:

"Read online on 3 March..."

The feedback says it names no publisher, edition or date.

It does contain a date, although the year is absent.

Fix: Say that it gives a day and month but does not identify the site or resource, and should include the year.

C-M30 — Refresher's paraphrase adds information absent from the source

Severity: Medium
Location: Quick refreshers, Card 2 — hd-g12 refreshers, p. 305.

Problem: The invented quotation is:

"Bring a bottle."

The model paraphrase says that visitors should carry water.

A bottle need not contain water.

Fix: Change the source sentence to specify a bottle of water, or change the paraphrase so that it refers only to bringing a bottle.

C-M31 — Technical grading terminology insufficiently developed

Severity: Medium
Location: Lesson 15 — hd-g12.u4.l15, pp. 127–131; Quick refresher 4.

Problem: The lessons rely predominantly on English labels such as fair, sound and unusual. The technical meanings and the compound expression hasan sahih receive insufficient explanation.

For a Grade 12 course on scholarly grading differences, students need to recognize the actual terminology used by the scholars.

Fix: Introduce sahih, hasan, da'if, gharib, hasan sahih and sahih li-ghayrihi, with brief attributed explanations. Do not ask learners to apply the classifications themselves.

C-M32 — Academic reporting and devotional reliance need a clearer boundary

Severity: Medium
Locations: Lesson 20 — hd-g12.u5.l20, p. 172; Lesson 26 — hd-g12.u7.l26, pp. 235–238.

Problem: Learners are told they may cite a disputed report with the dispute attached, and examples sometimes move directly from that into acting on or sharing its teaching.

Accurately reporting that a disputed narration exists is not the same question as relying on it for religious guidance.

Fix: Explicitly distinguish academic documentation, conveying an independently established teaching and reliance on a disputed report. State that the last question involves scholarly considerations beyond this course.

3. Confirmed low-severity findings

ID

Location

Problem and proposed fix

C-L01

Contents, pp. 1–2

Contents numbering loses leading digits in several entries. Correct the numbering or use an unnumbered contents list.

C-L02

PDF pp. 86, 239, 251, 272, 278

Several pages contain only a footer or sources and a footer. Improve print pagination.

C-L03

Lesson 1, hd-g12.u1.l1, p. 9

"Which book" is used where the course technically means collection. Use consistent terminology.

C-L04

Lesson 1, hd-g12.u1.l1, p. 14

The offline reference-card exercise omits the book/section component, although identifying all four components is the stated objective. Include Book 2.

C-L05

Lesson 22, hd-g12.u6.l22, p. 200

Feedback says the learner does not pretend "the two are all", although the option names Allah and unspecified others. Change to "does not pretend the list is complete."

C-L06

Unit 8 Check B, hd-g12.u8 check B, p. 300

"Before noon" becomes "in the morning." This is a less exact paraphrase than the exercise should model. Retain the time boundary.

C-L07

Lesson 23, hd-g12.u6.l23, p. 204

Verify is defined as checking that something is true. Better: checking whether it is true; checking may produce uncertainty.

C-L08

Final exhibition, hd-g12 exhibition, p. 308

The individual estimated times add up to 95 minutes, not 90. Adjust the estimate and provide more realistic writing time for the essay.

C-L09

Course page, hd-g12, p. 5

The exhibition link reads "Final exhibition: three things I can explain." This conflicts with the actual dossier title. Rename the link.

C-L10

Unit 2, hd-g12.u2, p. 43

The route diagram's box "two narrators" is less useful than naming the two parallel narrators already supplied in Lesson 6. Show both names and make the branching relationship explicit.

4. Separate unresolved doubts

These are not included in the confirmed-findings counts.

ID

Location

Doubt and proposed verification

D01

Units 4–5; source register pp. 317–318

Potentially high: The recorded modern grading labels agree with the pinned dataset, but whether that dataset faithfully transmits each scholar's actual judgement and its scope remains unverified. Consult the scholars' editions and notes directly.

D02

Lesson 15, hd-g12.u4.l15, p. 128

Potentially medium: Al-Tirmidhi 1987 should receive a scholarly check concerning its grading, its transmission and how the teaching about good deeds removing bad deeds should be explained without implying that repentance or restoring other people's rights is unnecessary.

D03

Lesson 32, hd-g12.u8.l32, p. 286; podcast p. 314

Potentially low: The statement about HAD101 reading al-Nawawi's collection in full should be compared with the actual university course syllabus. I did not independently establish that curriculum detail.

D04

Source register, pp. 315 and 319

Potentially medium: The course reports character-by-character verification of the Arabic Qur'an passages and comparison with the 1930 Pickthall edition. I did not repeat those full byte-level and edition-level checks. No specific incorrect verse reference was established in this review.

5. Independent verification of the dataset gradings

I retrieved the actual grading metadata at commit df57907 for all six principal al-Tirmidhi examples.

Report

Finding against the pinned dataset

1926

Listed grades match.

1987

Listed grades match.

2007

Listed grades match, including Zubayr Ali Zai's chain-specific qualification.

2317

All four listed grades match.

2318

All four listed grades match, including Ahmad Shakir's qualified classification.

2515

Listed grades match, but Zubayr Ali Zai's additional entry is omitted.

This establishes correspondence with the dataset's metadata, not that the dataset's attributions are independently authenticated against the scholars' books.

6. Priority before human review

The most important revisions are:

Distinguish report grading from grading a particular chain throughout.

Correct the definition and assessment of mursal.

Standardize safeguarding instructions.

Correct the assessment keys and misleading feedback.

Make the final dossier achievable for every source-card choice.

Supply reproducible source citations and realistic examples of actual tracing.

Replace near-verbatim translated passages with genuine descriptions.

Add attributed scholarly explanations of nasihah and the negation of complete faith.

The general educational principle of tracing evidence, attributing judgements and avoiding overclaims is worthwhile. However, the course must apply that principle consistently to its own teaching, models and assessments.

The course is not approved. The outstanding findings and doubts require correction or documented resolution, followed by independent review by a qualified Sunni hadith scholar and an educator familiar with the Grade 12 age group.

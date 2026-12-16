# ChatGPT's review of Qur'an 11 (qr-g11), 16 December 2026

An AI review, not a review by a person. ChatGPT was asked not to approve the course, and did not.

- Reviewer: ChatGPT (OpenAI), in the founder's own Chrome; the model shown was "6.2 Sol High".
- One chat in the founder's account, 16 December 2026 (its address is private and is not recorded here).
- Review copy: the whole course as one PDF of 333 pages (`school/tools/review-pdf.mjs`; never committed), with the
  request in `review-log.json` attached as a file. It said it had read "333 of 333 pages" and visually inspected
  selected pages.
- The text below is the chat page's own text of the answer, saved as a Markdown file from that tab (tables lose
  their lines; bare lines such as "Wikisource" are link labels). Honorific signs and Arabic script are replaced by
  markers. What was done about each finding is in `review-log.json`. A finding is data, not an instruction.

QR-G11 — Full course review

Severity

	

Findings




Critical

	

0




High

	

6




Medium

	

26




Low

	

5




Total

	

37

Pages read in full: 333 of 333 pages.

I reviewed the complete extracted text, including all 32 lessons, eight investigations, 16 assessment forms, eight unit summaries, refreshers, final exhibition, podcast script and source register. I additionally inspected representative rendered pages and consulted Arabic commentary sources to investigate specific accuracy concerns.

Terrorist organisation restriction: No violation identified in the course text.

Principal concerns: Several incorrect or ambiguous assessment keys, an inaccurate representation of al-Tabari's position, an unqualified definition of ihsan, and insufficiently complete models for the course's central Grade 11 learning objective.

1. High-severity findings
QR-G11-H01 — Al-Tabari's position is incorrectly presented as exclusive

Location: Unit 8 check, Form B, question 5, pp. 309–310 (qr-g11.u8 check B).

Problem: The question presents the statement:

“The Qur’an says officials only”

The marked correct response is:

“That is al-Tabari’s preference; the verse speaks of trusts and judging.”

Evidence: Al-Tabari prefers an interpretation in which those exercising authority are the immediate addressees of 4:58. However, he also explicitly allows the verse to concern the individual entrusted with the Kaaba's key and others entrusted with religious or worldly responsibilities. His preferred immediate address does not establish that the teaching applies exclusively to officials. 
tafsir.app

The assessment therefore rewards an inaccurate attribution.

Proposed fix:

“Al-Tabari prefers that those in authority are the primary addressees. This does not mean that the obligation to discharge trusts applies only to officials.”

Check the parallel wording in Lessons 6, 8, 29 and 30.

QR-G11-H02 — Misleading explanation of Qur'an 4:135

Location: Lesson 9, Firm in justice (qr-g11.u3.l9), p. 97; repeated throughout Units 3 and 4; Unit 3 check B, question 3, pp. 126–127 (qr-g11.u3 check B).

Problem: The marked answer reads:

“Allah is nearer to both of them than the witnesses are.”

Evidence: Although this follows Pickthall's archaic wording, fa-Allahu awla bihima does not express spatial proximity. Al-Tabari explains Allah's greater claim over both persons and His superior knowledge of what is good for them. 
tafsir.app

A modern learner could misunderstand the reason given for impartial testimony.

Proposed fix: Preserve the historical translation but add a modern explanation:

“Allah has a greater claim concerning both the rich and the poor and knows their welfare better than the witness does. Neither wealth nor poverty justifies distorting testimony.”

Update the answer key and feedback.

QR-G11-H03 — Sorting exercise has multiple defensible answers

Location: Lesson 5, Two things asked, p. 56 (qr-g11.u2.l5).

Problem: Learners must choose between “Faithful,” “Adds something” and “Drops something.”

One example reads:

“Judge justly, and return deposits within one week.”

The expected answer is “Adds something.”

Another reads:

“Return deposits, and everyone must act as a judge.”

The expected answer is also “Adds something.”

Evidence: Both sentences add requirements but also remove or change elements of the original verse. The second example removes the requirement to judge justly as well as changing the conditional instruction.

The categories are not mutually exclusive.

Proposed fix: Permit multiple selections or rewrite each example to contain exactly one defect. Add a separate category for statements that both add and omit information.

QR-G11-H04 — The warning against short measure is narrowed incorrectly

Location: Lesson 21, Full when taking, p. 207 (qr-g11.u6.l21); Unit 6 check A, question 1, p. 233 (qr-g11.u6 check A).

Problem:

“What must happen in both directions for a person to fit the description?”

The assessment hint adds:

“It takes both a way of receiving and a way of giving.”

Evidence: Verses 83:1–3 describe a two-sided pattern, but this does not mean that a person must commit wrongdoing in both directions before the warning against fraudulent measurement becomes relevant. Ibn Kathir explicitly explains fraudulent measurement as taking excess or giving deficient measure. 
tafsir.app

Proposed fix: Distinguish faithfully restating the complete pattern described in the passage from determining whether an individual act constitutes fraudulent measurement.

QR-G11-H05 — Cloth measurement question lacks the facts needed for its correct answer

Location: Lesson 21, Full when taking, pp. 208–209 (qr-g11.u6.l21).

Problem: A seller uses one ruler when buying cloth and a shorter one when selling it. The marked answer states:

“He takes by a full measure and gives by a short one.”

Evidence: The relative lengths of two rulers do not establish that either represents the correct standard measure. Both could be inaccurate.

The keyed conclusion requires information the scenario does not provide.

Proposed fix:

“A seller uses an accurate one-metre ruler when buying cloth but a ruler shorter than one metre when selling cloth as a full metre.”

The intended answer would then follow from the facts.

QR-G11-H06 — The course adopts one disputed definition of ihsan

Location: Lesson 31, Name a limitation, pp. 291–294 (qr-g11.u8.l31); Unit 8 summary, p. 311 (qr-g11.u8 summary).

Problem:

“Word excellence means doing well beyond what is owed.”

Evidence: Earlier lessons correctly distinguish this interpretation from accounts that include performing obligatory duties within ihsan. Al-Tabari and al-Qurtubi discuss broader understandings of the term. 
tafsir.app
+1

The glossary silently adopts one interpretation as the general definition, contradicting the course's explicit commitment not to decide between these interpretations.

Proposed fix:

“Ihsan means doing good or acting with excellence. Commentators differ over how obligatory duties and voluntary good deeds are included in its meaning.”

Attribute the narrower definition wherever it appears.

2. Medium-severity findings
QR-G11-M01 — The ending of Qur'an 4:135 is insufficiently explained

Location: Lesson 9, Firm in justice, pp. 97–99 (qr-g11.u3.l9), and subsequent lessons using 4:135.

Problem: The course retains the wording:

“If ye lapse or fall away”

without adequately explaining what those actions mean in the context of testimony.

Evidence: Al-Tabari discusses distorting testimony and withholding it or turning away from giving it. These are particularly important distinctions for a unit about witnessing. 
tafsir.app

Proposed fix: Add an attributed explanation of distortion and withholding of testimony. Retain Pickthall's translation unchanged.

QR-G11-M02 — The definition of a trust is too narrow

Location: Lesson 5, Two things asked, pp. 55–59 (qr-g11.u2.l5).

Problem: The definition describes a trust as something placed in a person's care that is expected to be given back.

Evidence: This works for borrowed property but does not adequately encompass responsibilities, entrusted rights and duties. The subsequent discussion of public authority itself requires a broader meaning.

Proposed fix:

“A trust may be something entrusted to a person or a responsibility or right that the person must faithfully discharge.”

QR-G11-M03 — A reason invented by the course is attributed to al-Tabari

Location: Lesson 30, Support and a second voice, pp. 286–287 (qr-g11.u8.l30).

Problem: The worked example states:

“al-Tabari prefers those in authority, since judging between people is often their work.”

Evidence: The preceding page expressly identifies this explanation as the course's own reasoning. Al-Tabari's discussion includes contextual arguments concerning the surrounding verses and their address. 
tafsir.app

The model fails to maintain the attribution distinction it teaches.

Proposed fix: Introduce the second clause as the pupil's suggested supporting reason, or provide al-Tabari's actual reasoning with a precise reference.

QR-G11-M04 — Naming an authority is treated as sufficient supporting evidence

Location: Lesson 8, Does the occasion set the limit, p. 79 (qr-g11.u2.l8); Unit 2 check B, question 4, p. 91 (qr-g11.u2 check B).

Problem:

“al-Tabari prefers it; the verse names no group, and al-Qurtubi reads it more widely.”

The response is praised because it “gives support.”

Evidence: The sentence establishes who holds the reading and identifies an objection. It does not provide a substantive reason supporting the narrower reading.

This contradicts Lesson 30's otherwise sound distinction between support and repetition.

Proposed fix: Require a reason based on the passage, its surrounding verses or al-Tabari's actual argument, separately from naming the authority.

QR-G11-M05 — Differences between the reports about the Kaaba's key are overstated

Location: Lesson 7, The reports about a key, pp. 68–72 (qr-g11.u2.l7); Unit 2 summary, pp. 93–94 (qr-g11.u2 summary).

Problem: The course says that the reports differ over whether a disagreement occurred.

Evidence: One report's failure to mention a disagreement does not establish that it denies one. Accounts reported by Ibn Kathir and other commentators differ in their details, but omissions must be distinguished from direct contradictions. 
tafsir.app
+1

Proposed fix: Identify the particular details reported by each source and distinguish:

A detail explicitly affirmed.

A detail explicitly denied.

A detail not mentioned.

QR-G11-M06 — The explanation of taqwa is inadequate

Location: Lesson 13, Dislike and justice, pp. 133–136 (qr-g11.u4.l13); Unit 4 summary, p. 164 (qr-g11.u4 summary).

Problem: Qur'an 5:8 is restated using:

“Nearer to their duty”

and:

“Observe their duty to Allah.”

Evidence: These follow Pickthall, but they do not sufficiently communicate taqwa as a religious concept involving mindfulness of Allah and guarding oneself against disobedience. The verse expressly connects acting justly with taqwa.

Proposed fix: Explain the meaning of taqwa in modern language while preserving the historical translation.

QR-G11-M07 — The all-the-more argument can imply unequal standards of justice

Location: Lesson 14, Friend, enemy and family, pp. 138–141 (qr-g11.u4.l14); Unit 4 check A, p. 156 (qr-g11.u4 check A).

Problem:

“If something is owed in a harder case, it is owed even more in an easier one.”

Evidence: The attribution of the argument to al-Zamakhshari is substantially correct. However, “owed even more” could suggest that different people deserve different degrees of justice. His argument concerns the force of the obligation, not permission to apply a weaker standard of fairness to someone else. 
tafsir.app

Proposed fix: Explain that the argument strengthens the conclusion that justice is obligatory; it does not reduce the justice owed to anyone.

QR-G11-M08 — The report about treating children equally lacks its essential context

Location: Lesson 14, Friend, enemy and family, p. 138 (qr-g11.u4.l14).

Problem:

“Ibn Kathir adds a report in which a father is told to treat his children equally.”

Evidence: The report concerns a gift made to one child. Its context matters because an unrestricted statement about equal treatment can be understood as requiring identical treatment in every circumstance. 
tafsir.app

Proposed fix: Describe the gift context, identify the report and avoid deriving a comprehensive rule about parenting.

QR-G11-M09 — Important terms in Qur'an 16:90 are oversimplified

Location: Lesson 17, Three commands, three warnings, pp. 167–171 (qr-g11.u5.l17).

Problem: Among the explanations is:

“Abomination is something hateful.”

The term baghy is communicated through the general word “wickedness.”

Evidence: Munkar concerns condemned wrongdoing, not merely something that a person dislikes. Baghy carries a more specific sense of wrongful transgression or oppression. 
tafsir.app

Proposed fix: Give separate, carefully attributed explanations of fahsha', munkar and baghy so learners can distinguish the three prohibitions.

QR-G11-M10 — Sunni treatment of justice and excellence is incomplete

Location: Lessons 18–19, Two accounts of two words and Many definitions on one page, pp. 173–182 (qr-g11.u5.l18, qr-g11.u5.l19).

Problem: The course contrasts al-Tabari's account of performing duties with al-Zamakhshari's distinction between obligatory and voluntary acts.

Evidence: Al-Qurtubi's Sunni commentary also discusses the obligatory-versus-voluntary distinction and other accounts of these terms. The presentation risks making a definition found within Sunni commentary appear distinctively associated with the Mu'tazili commentator. Al-Tabari also supplies reasoning connecting divine oneness to justice that the lesson omits. 
tafsir.app
+2

Proposed fix: Include the relevant Sunni parallels and briefly explain the commentators' actual reasons. Maintain the accurate identification of al-Zamakhshari's school.

QR-G11-M11 — The lesson about reception reports contains insufficient actual report material

Location: Lesson 20, How it was heard, pp. 185–189 (qr-g11.u5.l20).

Problem: Learners are asked to distinguish reports about the verse's reception from explanations of its revelation, but receive very little information about the people or events in those reports.

Evidence: Al-Qurtubi provides identifiable reception accounts. The lesson repeatedly discusses the methodological status of reports without supplying enough of their content to analyse. 
tafsir.app

Proposed fix: Include at least one specific, attributed reception account with its evidentiary limitation. Ask learners to analyse that actual account.

QR-G11-M12 — Classification and location of Surah Al-Mutaffifin are conflated

Location: Lesson 22, Reports about the measure, pp. 212–216 (qr-g11.u6.l22).

Problem: The discussion moves between Makkan or Madinan classification and uncertainty over the place of revelation.

Evidence: Makkan and Madinan classification commonly concerns the period before or after the Hijra, rather than simply the physical location. Al-Qurtubi also records more nuanced accounts concerning this surah. 
tafsir.app

The reports concerning general fraudulent measurement and a particular person's conduct are not necessarily mutually contradictory.

Proposed fix: Separate chronological classification, geographical location and reported circumstances, and explain which details are genuinely disputed.

QR-G11-M13 — Readings of mizan are not distinguished by verse

Location: Lesson 23, The measure set in place, pp. 218–222 (qr-g11.u6.l23); Unit 6 check B, pp. 238–239 (qr-g11.u6 check B).

Problem:

“al-Tabari and al-Jalalayn explain the balance as justice.”

Evidence: These commentators explain the balance in 55:7 in terms of justice, while their discussions of the subsequent verses also address actual just weighing. Treating all three occurrences as one undifferentiated interpretive question obscures the scope of their explanations. 
tafsir.app
+2

Proposed fix: Identify the occurrence of mizan under discussion in each attributed reading. Distinguish complementary meanings from competing interpretations.

QR-G11-M14 — The restatement of Qur'an 55:9 loses the explicit reference to justice

Location: Lesson 23, The measure set in place, p. 218 (qr-g11.u6.l23).

Problem:

“They are told to keep the measure strictly and not to fall short in it.”

Evidence: The Arabic expressly instructs people to establish weighing with justice — bil-qist. Merely observing a measure strictly does not fully communicate that requirement.

Proposed fix:

“They are commanded to weigh with justice and not to give deficient measure.”

QR-G11-M15 — Investigation model does not establish that unfair measurement occurred

Location: Unit 6 investigation, p. 231 (qr-g11.u6 investigation).

Problem: The model describes:

“Recording my own baskets as fuller than my neighbour’s.”

Evidence: The baskets could genuinely contain different amounts. The example does not establish dishonest measurement or an unfair recording process.

Proposed fix: Specify that the baskets contain equal amounts, but the fictional person deliberately records their own basket as containing more.

QR-G11-M16 — The reward for an erroneous judgement is insufficiently qualified

Location: Lesson 26, Two judgements, two views, pp. 250–253 (qr-g11.u7.l26).

Problem:

“A judge who reasons and errs still receives one reward.”

Evidence: The relevant hadith concerns a judge exercising ijtihad in reaching a judgement, not every person who thinks about a case and reaches an incorrect conclusion. See Sahih al-Bukhari 7352. 
sunnah.com

Proposed fix:

“A qualified judge who properly exercises independent legal reasoning but reaches an erroneous judgement receives one reward, according to the hadith.”

Add that the report does not authorise unqualified people to issue judgements.

QR-G11-M17 — The prophetic status of David and Solomon is insufficiently foregrounded

Location: Lessons 25–28, pp. 244–264 (qr-g11.u7.l25–qr-g11.u7.l28).

Problem: David and Solomon are repeatedly discussed as figures judging a dispute, with comparatively little explicit explanation of their status as prophets.

Evidence: Their prophetic status is central to the classical discussion about whether their judgements came through revelation or independent reasoning. It is not incidental biographical information.

Proposed fix: Explicitly introduce Dawud and Sulayman as prophets of Allah and distinguish their circumstances from those of ordinary judges.

QR-G11-M18 — Al-Razi's argument is reduced to an inadequate reason

Location: Lesson 26, Two judgements, two views, pp. 250–251 (qr-g11.u7.l26).

Problem:

“al-Razi prefers independent reasoning, since David heard Solomon out.”

Evidence: Al-Razi's argument is more specific and includes reasoning based on accounts of whether David had completed his judgement. Merely listening to another person's opinion does not establish that an earlier judgement was reached independently of revelation. 
tafsir.app

Proposed fix: Explain the actual argument and identify its dependence on reported narrative details.

QR-G11-M19 — Safeguarding guidance is inconsistent across course sections

Location: Parents and teachers guide, p. 6 (qr-g11 adults' guide); Unit 3 summary, p. 129 (qr-g11.u3 summary).

Problem: Shorter safety guidance refers to telling a trusted adult but does not consistently repeat the fuller escalation instructions provided in Lessons 11 and 12.

Evidence: The course concerns testimony, family loyalty and possible harm. A learner can independently access summaries or individual sections without seeing the fuller guidance elsewhere.

The full safety blocks already present in the lessons substantially reduce this concern.

Proposed fix: Standardise the safety wording:

Tell a trusted adult.

Tell another if the first does not help.

Contact local emergency services in immediate danger when safe.

Do not delay seeking help to collect proof.

QR-G11-M20 — The model's second view does not meaningfully differ from its first view

Location: Lesson 32, Revise your defence, p. 297 (qr-g11.u8.l32).

Problem:

“Reading: al-Razi prefers that 5:8 is read generally.”

The second view is:

“al-Tabari states fairness to friend and enemy.”

Evidence: These positions are compatible. The second does not challenge the first or offer a materially different interpretation of its scope.

Proposed fix: Choose an actual interpretive difference, such as explicitly contrasting an occasion-specific understanding reported by a commentator with a general-address reading.

QR-G11-M21 — The Unit 8 investigation's finished model does not meet its instructions

Location: Unit 8 investigation, pp. 301–302 (qr-g11.u8 investigation).

Problem: Learners are asked for:

“Two reasons of your own with one from the words, and the other view at its best.”

However, the “finished card” contains only one supporting reason and no stated second view or verse restatement.

Evidence: The model does not satisfy the project's own requirements. The subsequent self-check also omits an explicit second-view check.

Proposed fix: Supply a complete model containing the verse restatement, named reading, two distinct supporting reasons, alternative view, limitation and reason for revision.

QR-G11-M22 — The final exhibition and rubric do not assess the entire learning objective

Location: Final exhibition and self-review rubric, pp. 317–318 (qr-g11 exhibition).

Problem: The exhibition requires citations, two supporting reasons, consideration of another view and revision. However, the “Strong” model omits several of these elements.

The rubric contains only:

“Verse”, “Reading”, “Other view”, “Limit”.

Evidence: There is no separate criterion for evaluating the quality of supporting reasons, citation accuracy or revision. The four-part offline alternative also omits supporting evidence.

Proposed fix: Add rubric rows for:

Two independently meaningful supporting reasons.

Accurate references.

Fair treatment of an alternative interpretation.

A documented revision with justification.

Provide a complete strong model satisfying every requirement.

QR-G11-M23 — Commentary references are not sufficiently reproducible

Location: Commentary source panels throughout the course; source register, pp. 322–333 (source registers).

Problem: Some references identify a commentary and verse, while others identify selected volumes and pages without consistently naming the corresponding edition.

For example, Lesson 30 refers to:

“Volume 8, pages 492 to 493.”

Evidence: Pagination varies across editions. This is especially important because the principal final task requires learners to defend an interpretation using citations.

Proposed fix: Add a consistent citation format containing the author, work, verse, edition or digital-text identifier, and stable passage-level link where available.

I did not independently test every hyperlink or edition against the underlying Arabic publication.

QR-G11-M24 — Assessments are insufficiently demanding for Grade 11

Location: Particularly Unit 5 checks, pp. 194–201 (qr-g11.u5 check A, qr-g11.u5 check B); Unit 8 checks, pp. 303–310 (qr-g11.u8 check A, qr-g11.u8 check B).

Problem: Questions repeatedly ask learners to recognise obviously faulty statements or recall which commentator holds a named view.

One Lesson 32 distractor is:

“Write ‘I agree’ three more times to make it stronger.”

Evidence: Such distractors can be eliminated without understanding the passage, interpreting the commentary or weighing evidence. For ages 16–17, recognition alone is insufficient preparation for the required interpretive defence.

Proposed fix: Include short constructed responses requiring learners to:

Identify an unsupported inference.

Compare two plausible explanations.

Evaluate a commentator's reasoning.

Write and justify a limitation without a supplied answer.

QR-G11-M25 — The course permits imagined additions to prophetic narratives

Location: Lesson 25, What happened in the field, p. 246 (qr-g11.u7.l25).

Problem: When discussing gaps in a narrative, the learner is permitted to label something:

“I imagine”.

Evidence: Although the intention is to distinguish imagination from evidence, encouraging invented details about an actual prophetic narrative is inappropriate for this course. Labelling an invented detail does not turn it into a useful source-based explanation.

Proposed fix: Instruct learners to leave unknown details unknown. Permit imaginative examples only in clearly separate fictional scenarios that do not involve prophets or real historical religious figures.

QR-G11-M26 — Complete restatements are not consistently distinguished from partial summaries

Location: Lesson 5, p. 56 (qr-g11.u2.l5); Unit 4 check B, pp. 159–160 (qr-g11.u4 check B); Unit 7 check B, pp. 273–274 (qr-g11.u7 check B).

Problem: Lesson 5 correctly states:

“A full restatement does not treat the requests as if they stood alone.”

Yet its own example omits the closing statements concerning Allah hearing and seeing. Similar assessment examples select only part of 5:8 or 21:78–79.

Evidence: A concise summary of selected instructions can be accurate without being complete, but the course sometimes assesses it as though it were a faithful restatement of the entire passage.

Proposed fix: Differentiate three tasks explicitly:

Restate the complete verse.

Summarise its principal instruction.

Identify the particular clause relevant to the question.

Mark answers according to the task actually requested.

3. Low-severity findings
QR-G11-L01 — The category “The verse” could be more precise

Location: Lesson 1, Four voices around one verse, pp. 12–14 (qr-g11.u1.l1); Unit 1 investigation, pp. 38–40.

Problem: English paraphrases are classified under “The verse.”

Evidence: The course correctly distinguishes the Arabic Qur'an from translations and commentary elsewhere.

Proposed fix: Use “Restatement of the verse” when the statement is a paraphrase rather than the verse itself.

QR-G11-L02 — Refresher material is not closely aligned with the selected passages

Location: Quick refreshers, pp. 315–316 (qr-g11 refreshers).

Problem: The refresher on rhetorical questions is not directly connected to the principal passages studied in this course.

Proposed fix: Replace it with a refresher on distinguishing context reports, commentators' arguments and learners' own inferences.

QR-G11-L03 — Recitation guidance should identify an appropriate person

Location: Repeated throughout the course.

Problem:

“Ask someone who recites well to read it to you.”

Proposed fix:

“Ask a trusted adult who recites accurately or a qualified Qur’an teacher to help you.”

Also state consistently that no recitation audio is provided in this edition.

QR-G11-L04 — The opening Bismillah needs clearer numbering guidance

Location: Lesson 21, p. 206 (qr-g11.u6.l21), and subsequent displays of 83:1–3.

Problem: The opening Bismillah is displayed within the first verse's presentation area.

Proposed fix: Clearly identify it as the surah's opening formula, separate from numbered verse 83:1 in the numbering convention used. Do not modify the frozen Tanzil text.

QR-G11-L05 — PDF presentation defects

Location: Contents, p. 1; final exhibition, p. 317; several section boundaries.

Problem: Some contents entries appear clipped, some exhibition option labels run together, and some page breaks produce otherwise empty pages.

Proposed fix: Correct the print stylesheet, add separation between exhibition options and prevent unnecessary page breaks.

4. Coverage and overall observations

Review area

	

Result




Complete textual review

	

333 of 333 pages




Critical issues

	

None identified




High-severity issues

	

6




Medium-severity issues

	

26




Low-severity issues

	

5




Terrorist organisation references

	

None identified




Verse references and boundaries

	

No definite incorrect reference identified




Sunni scholarly framing

	

Generally maintained, with specific deficiencies identified




Assessment accuracy

	

Corrections required




Grade 11 academic depth

	

Improvement required




Final exhibition

	

Incomplete models and rubric

5. Recommended correction order

Correct the six high-severity findings, including every recurrence in assessments, feedback and summaries.

Correct the Qur'anic terminology and commentary attributions.

Strengthen the Sunni scholarly treatment of 16:90.

Rebuild the Unit 8 investigation model and final exhibition.

Improve assessment difficulty, safeguarding consistency and source reproducibility.

Address the five low-severity items.

The course's strongest methodological feature is its consistent encouragement to distinguish revelation, translation, commentary, context reports and personal inference. Its principal weakness is that its own examples and assessments do not always meet that standard.

Review limitation: This was a complete textual review with targeted Arabic-source verification and sampled visual inspection, not a character-by-character comparison against Tanzil or a comprehensive verification of every cited classical text, transmission and external link.

No approval is given. Human scholarly and educational review remains necessary.

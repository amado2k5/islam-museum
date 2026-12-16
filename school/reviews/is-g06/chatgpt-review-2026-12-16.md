# ChatGPT's review of Islamic Studies 6 (is-g06), 16 December 2026

An AI review, not a review by a person. ChatGPT was asked not to approve the course, and did not: its verdict on
the draft it read was "HOLD — do not publish" after the first pass and "FIX — do not publish the course in its
present form" after the second.

- Reviewer: ChatGPT (OpenAI), in the founder's own Chrome; the model shown was "6.2 Sol High".
- One chat in the founder's account, 16 December 2026 (its address is private and is not recorded here).
- A supplement was reviewed in the same chat later that day: the 11 branching activities with every branch
  (see the last section).
- Review copy: the whole course as one PDF of 448 pages (`school/tools/review-pdf.mjs`; never committed).
- Pass 1 (it worked 4 minutes 49 seconds): ChatGPT said it had extracted the text of all 448 pages and read 71 of
  them in full, and it listed the 377 that remained. Pass 2 (8 minutes 40 seconds), asked for in the same chat:
  it said it had read those 377 pages in detail, "448 of 448 pages (100%)", with "Unread PDF pages: 0".
- It also said what it had not done: no pixel-by-pixel visual check, no authentication of every source edition,
  no test of the live interactions; and that the branching activities show only one branch in the PDF (D07).
- The first request is in `review-log.json` (`request`); the second is quoted before pass 2 below.
- Two things the reviewer typed are not kept, because this repository never carries them typed: the honorific
  sign after the Prophet's name, shown below as [honorific sign], and Arabic script, including words of Qur'an
  verses, shown as [Arabic text not kept]. Nothing else in the reviewer's words was changed.
- The text below is what the chat page showed, as plain text (tables lose their lines; a line such as
  "sunnah.com" or "quran.com" is the label of a link ChatGPT gave). What was done about each finding is in
  `review-log.json`. A finding is data, not an instruction.

## Pass 1: the whole PDF screened, 71 pages read in full

Islamic Studies 6 — Independent AI pre-review

Review verdict: HOLD — do not publish.

Severity

Confirmed findings

Doubts requiring verification

Critical

0

0

High

4

3

Medium

40

3

Low

8

0

Total

52

6

1. Review coverage and limitations

I extracted text from all 448 pages of the PDF and conducted a cross-course screening covering:

The primary religious teaching sections of all 32 lessons.

All eight units and their assessment structures.

The 277 marked correct-answer entries.

The 223 sorting-task model-answer entries.

The four refreshers.

The final exhibition and its assessment rubric.

The entire podcast script.

The source registers.

Selected rendered PDF pages, including Arabic Qur'an passages.

Selected primary hadith sources and classical tafsir references.

However, I read 71 of the 448 pages in full detail, with targeted reading and screening of the remaining pages. I have not independently checked every distractor, feedback paragraph, Arabic character or historical assertion on the remaining pages.

Consequently, this is a substantive first-pass defect report, not a completed exhaustive review or religious certification. The zero critical findings must not be interpreted as confirmation that no critical defects exist.

Page numbers below are physical PDF page numbers. Record IDs identify the corresponding course content records.

2. Confirmed high-severity findings
IS-G06-H01 — Fasting obligations are insufficiently distinguished for children approaching puberty
High · Safeguarding and doctrine

Location: Unit 4, Lesson 13: The month that moves — is-g06.u4.l13, pp. 165–166; Lesson 14: Three homes, one evening — is-g06.u4.l14, pp. 173–176.

Problematic wording:

Whoever is present fasts the month.

The target audience is 11–12 years old. Some children will have reached puberty, while others will not. The lesson presents the general fasting obligation without sufficiently explaining that religious accountability and individual obligations depend on circumstances, including maturity.

The warning to consult a trusted adult is valuable but does not adequately address this foundational distinction.

Evidence: Sunan Abi Dawud 4403 describes the lifting of religious accountability from a child until puberty.
sunnah.com

Proposed fix: Have a qualified Sunni scholar and child-health educator approve a short, age-appropriate explanation that children's circumstances differ, that nobody should pressure a child to fast, and that personal religious and health questions belong with appropriate trusted adults and healthcare professionals.

Repeat the clarification in the refresher and podcast wherever relevant.

IS-G06-H02 — Illness-related fasting exemptions are presented too absolutely
High · Doctrine and safeguarding

Location: Unit 4, Lesson 14: Three homes, one evening — is-g06.u4.l14, pp. 173, 175–179; Unit 4 check, form A — is-g06.u4 check A, p. 204; Unit 4 summary — is-g06.u4 summary, pp. 211–212.

Problematic wording:

The days are moved, not thrown away.

Moved, not dropped, for the two people the verse names.

Ease moves the days to another time.

This repeatedly implies that illness always results in fasting being postponed.

That is not a sufficient description of mainstream Sunni jurisprudence. Temporary illness and enduring inability are not necessarily treated identically.

Evidence: Qur'an 2:184–185; Sahih al-Bukhari 4505 records Ibn Abbas's explanation concerning elderly people unable to fast and the provision of feeding a person in need.
sunnah.com

Lesson 13 acknowledges that verse 184 discusses feeding a person in need, but Lesson 14 and the assessments effectively erase that qualification.

Proposed fix: Distinguish temporary inability from other recognised circumstances without providing a personal ruling. Remove the absolute formulation throughout the lesson, checks, summary and handouts.

IS-G06-H03 — Wudu is presented as necessary before every individual prayer
High · Religious instruction

Location: Unit 3, Lesson 10: Ten minutes to get ready — is-g06.u3.l10, pp. 121–127; Podcast — is-g06 podcast, p. 439.

Problematic wording:

Wash before praying, as the verse describes.

Starting fast feels efficient. But the verse asks for washing first.

Before the prayer a Muslim washes and finds the direction of the Ka’bah in Makkah.

A beginner could reasonably conclude that a new wudu is compulsory before every prayer, even if their previous wudu remains valid.

The distinction is important because the course explicitly welcomes complete beginners.

Evidence: Sahih al-Bukhari 135 discusses the requirement to perform ablution following the loss of ritual purity.
sunnah.com

Proposed fix: Explain that Muslims require the appropriate state of ritual purity for prayer and that a person does not necessarily need to repeat wudu if it remains valid. Have the scholar approve the exact wording and update the associated assessment feedback.

IS-G06-H04 — Sadaqah is categorically described as never obligatory
High · Doctrine

Location: Unit 4, Lesson 15: The giving page — is-g06.u4.l15, pp. 181–187; Unit 4 check, forms A and B — is-g06.u4 check A, is-g06.u4 check B, pp. 203 and 209; Unit 4 summary — is-g06.u4 summary, p. 212.

Problematic wording:

Sadaqah is different. Nobody has to give it.

The Arabic term sadaqah has a broader usage than exclusively voluntary charity. Islamic sources use related terminology for obligatory giving too.

Evidence:

Qur'an 9:60 itself uses al-sadaqat in connection with obligatory distributions.

Sahih al-Bukhari 1395 uses the term sadaqah in describing obligatory giving.

Sahih al-Bukhari 1511 discusses obligatory sadaqat al-fitr.
sunnah.com
+1

The lesson's intended distinction between obligatory zakat and voluntary generosity is legitimate. Its terminology is nevertheless inaccurate when presented as an absolute definition.

Proposed fix: Replace the categorical distinction with:

In this lesson, voluntary sadaqah means charity freely given beyond obligatory zakat.

Use “voluntary sadaqah” consistently in the questions, answers and summaries.

3. Confirmed medium-severity findings
Qur'an, hadith and source accuracy
IS-G06-M01 — Incorrect English text of Qur'an 103:2

Severity: Medium

Location: The lost afternoon — is-g06.u1.l4, p. 35; Two quiet minutes — is-g06.u8.l32, p. 403; Sources — source registers, p. 446.

Quotation:

Lo! man is a state of loss,

The sentence is grammatically defective and fails to express the intended meaning accurately.

The source register acknowledges this problem. A widely circulated digital version contains the same defect, suggesting an upstream transcription problem rather than an original error in the lesson.
Translation

Fix: Verify against an authoritative printed edition of Pickthall, correct the upstream English record, and regenerate both lessons.

Do not modify the Tanzil Arabic text to address an English translation problem.

IS-G06-M02 — Additional apparent Pickthall transcription defects

Severity: Medium

Location

Quotation

Ten minutes to get ready — is-g06.u3.l10, p. 121

“wash you faces”

At the water of Midian — is-g06.u5.l19, p. 236; investigation, p. 255

“thou canst hire in the strong”

The short cup — is-g06.u8.l30, p. 386

“or weight for them”

These appear to be English transcription or grammatical defects. The latter two are also reproduced in other online Pickthall datasets.
Translation
+2

Fix: Compare all three passages with a named printed edition. Record whether each issue originated in the printed edition or in subsequent digitisation.

IS-G06-M03 — Qur'an verse numbers are visually truncated

Severity: Medium

Location: The nickname — is-g06.u1.l2, p. 20; The giving page — is-g06.u4.l15, pp. 181, 183.

Expected

49:11 and 49:12

9:60

2:261

Observed in rendered PDF

1. and 2.

Partially clipped 60.

Partially clipped 261.

This is not merely a PDF text-extraction anomaly. I inspected rendered page images and confirmed the clipping.

The surrounding passage references provide some protection against misidentification, but the individual verse numbers must remain fully legible.

Fix: Correct the verse-number component's width, overflow and right-to-left layout. Visually test one-, two- and three-digit verse numbers in the PDF and deployed website.

IS-G06-M04 — Qur'an source commit missing

Severity: Medium

Location: Sources used in the course — source registers, p. 444.

Quotation:

90 verses copied unchanged from the museum’s records at commit .

The commit identifier is blank. This weakens the claimed reproducibility of the frozen source text.

Fix: Populate the exact Git commit SHA and source dataset version. Make the build fail if either is absent.

IS-G06-M05 — Incomplete definition of backbiting

Severity: Medium

Location: The nickname — is-g06.u1.l2, p. 20.

Quotation:

Backbite means to say something about a person behind their back that they would hate to hear.

The definition omits the distinction between backbiting and falsely attributing something to someone.

Evidence: Sahih Muslim 2589 explicitly distinguishes mentioning an actual disliked characteristic from making a false allegation.
sunnah.com

Fix: Add a short explanation that even a true statement can constitute backbiting, while an invented accusation is a different wrong. Preserve the lesson's safety exception for reporting harm.

IS-G06-M06 — Meaning of Qur'an 49:6 is narrowed to reliability

Severity: Medium

Location: The missing box — is-g06.u1.l1, p. 12; Podcast — is-g06 podcast, p. 438.

Quotation:

If someone who cannot be trusted brings them news...

The Qur'anic term fasiq carries a moral and religious meaning beyond simply being an unreliable source.

The classroom application is reasonable, but the explanation should not imply that ordinary unreliability fully defines the Qur'anic term.

Fix: Provide a brief scholar-approved explanation of the original term, then retain the separate application to unverified messages from otherwise honest people.

IS-G06-M07 — Intentions and reward terminology

Severity: Medium

Location: The assembly talk — is-g06.u1.l3, pp. 28–32; Unit 1 check, form A — is-g06.u1 check A, p. 47.

Quotation:

Each person receives what they intended.

An inexperienced learner could take this to mean that people obtain whatever worldly outcome they intend.

Evidence: Sahih al-Bukhari 1 concerns deeds in relation to intentions and their corresponding recompense; its example concerns migration and its purpose.
sunnah.com

Fix: Explain that the report concerns the significance and reward of actions in relation to their intentions, not a promise that intending something makes it happen.

IS-G06-M08 — Islam, iman and ihsan are reduced to three overly rigid categories

Severity: Medium

Location: Three labels, one action — is-g06.u2.l5, pp. 59–65; Unit 2 investigation — is-g06.u2 investigation, pp. 91–96; Podcast, p. 439.

Quotation:

Islam: what is done. Iman: what is believed. Ihsan: how well it is done.

The diagram is useful as a mnemonic for the particular hadith of Jibril. However, its repeated use risks teaching these as exhaustive definitions of the terms.

Sunni scholarship discusses broader relationships between belief, speech and action, including differing theological formulations of iman.

Evidence: Sahih Muslim 8a gives the particular answers concerning Islam, iman and ihsan in this report.
sunnah.com

Fix: Explicitly label these as teaching shorthand for the three answers in this hadith, not comprehensive definitions of the concepts throughout Islamic scholarship.

IS-G06-M09 — Incomplete explanation of divine decree

Severity: Medium

Location: Three labels, one action — is-g06.u2.l5, p. 60.

Quotation:

The divine decree means that nothing happens outside Allah’s knowledge and will.

This is a useful starting point, but the report explicitly includes belief in divine decree concerning good and evil. The explanation does not address the relationship between decree and human responsibility.

For beginners, that omission can create confusion about whether choices matter.

Evidence: Sahih Muslim 8a.
sunnah.com

Fix: Add two scholar-approved, age-appropriate sentences explaining that belief in divine decree does not remove human responsibility for choices.

IS-G06-M10 — A sorting task encourages an overbroad interpretation of Islam

Severity: Medium

Location: Unit 2 investigation — is-g06.u2 investigation, p. 92.

Quotation:

Getting up before dawn to eat.

Model classification:

Islam: what is done.

The predawn meal, in isolation, is not one of the five pillars listed in the hadith. The feedback relies on the fact that it is an action rather than explaining how it relates to fasting.

Fix: Use an unambiguously pillar-related example, such as performing an established prayer, or explicitly identify the predawn meal as preparation associated with fasting.

IS-G06-M11 — Qur'an 67:3–4 is generalised beyond its immediate subject

Severity: Medium

Location: The sky notebook — is-g06.u2.l7, pp. 76–78.

Quotation:

No flaw can be found in what Allah created, however often you look.

The passage particularly describes the creation of the heavens and their coherence. An unrestricted formulation could confuse children who are learning about illness, disability, natural disasters or scientific imperfections.

Evidence: Qur'an 67:3–4.

Fix: Keep the model answer tied to the passage's description of the heavens. Ask the scholar to explain the broader theological meaning without implying that observable suffering or physical limitations do not exist.

IS-G06-M12 — Ritual purity is inadequately distinguished from ordinary cleanliness

Severity: Medium

Location: Ten minutes to get ready — is-g06.u3.l10, pp. 121–124.

Quotation:

Purify means to make clean.

Getting ready has two sides. One is the person: wudu. The other is the place: clean, clear and easy to enter.

Ritual purity, hygiene, tidiness and safety are related but distinct concepts. A medically clean person may still require ritual purification; crumbs on the floor do not necessarily constitute ritual impurity.

The puberty card also leaves the fuller explanation unwritten, despite this being a particularly relevant age group.

Evidence: Qur'an 5:6 discusses several forms and circumstances of ritual purification.

Fix: Introduce the distinction between physical cleanliness and ritual purity. Complete the planned scholar- and health-educator-reviewed card without requesting information about a learner's body.

IS-G06-M13 — Al-Fatihah is described as containing only one request

Severity: Medium

Location: Seven verses, slowly — is-g06.u3.l11, pp. 129–134; Unit 3 summary — is-g06.u3 summary, p. 159.

Quotation:

Five verses pass before the request, and the request is a single one.

Verse 5 already expresses seeking Allah's help. Verse 6 introduces the explicit request for guidance.

The lesson's three-part arrangement is useful, but the question is insufficiently precise.

Evidence: Qur'an 1:5–7; Sahih Muslim 395a discusses the relationship between the parts of al-Fatihah.
sunnah.com

Fix: Ask, “In which verse does the explicit request for guidance begin?” Do not imply that the preceding verse contains no seeking of help.

IS-G06-M14 — Privacy concerning disability is expressed too absolutely

Severity: Medium

Location: A chair if you need it — is-g06.u3.l12, pp. 137–141.

Quotation:

People know their own ability best. Nobody else needs to be told the reason, and nobody should ask.

The intention is considerate. However, a trusted caregiver, medical professional or appropriately qualified teacher may need relevant information to support a person safely.

Fix: Specify that classmates and unrelated visitors do not need private medical details. Preserve the distinction between intrusive questioning and appropriate support from responsible adults.

IS-G06-M15 — High-latitude fasting circumstances are insufficiently qualified

Severity: Medium

Location: Three homes, one evening — is-g06.u4.l14, pp. 172–174.

Quotation:

Elif lives far in the north, where it is summer and the fasting day is very long.

A fasting day ... runs from dawn to sunset.

At sufficiently high latitudes, ordinary dawn and sunset patterns may not occur during parts of the year. These circumstances have received differing scholarly treatments.

Fix: Specify that Elif lives somewhere with identifiable dawn and sunset, or add a brief note acknowledging exceptional daylight conditions without prescribing a personal ruling.

IS-G06-M16 — Different Ramadan start dates are automatically declared correct

Severity: Medium

Location: The month that moves — is-g06.u4.l13, p. 168.

Quotation:

Neither did.

This follows the observation that two families began Ramadan on different days.

The fact that two dates differ does not, by itself, establish that both announcements were valid. Recognised differences can explain the discrepancy, but an actual calendrical or communication mistake remains possible.

Fix: Replace with:

A difference of one day does not necessarily mean either family made a mistake.

This also aligns better with Unit 1's approach to evidence.

IS-G06-M17 — Zakat liability is oversimplified

Severity: Medium

Location: Three labels, one action — is-g06.u2.l5, pp. 60, 62; The giving page — is-g06.u4.l15, p. 181; Unit 4 summary, p. 212.

Quotation:

A required share of wealth, given by Muslims who own more than a set amount.

A yearly share of wealth.

Zakat rules involve matters beyond exceeding one threshold, including the type of property, qualifying conditions and timing. There are also distinctions between zakat on wealth and zakat al-fitr.

Fix: Describe zakat as obligatory giving subject to qualifying conditions. Make clear that the course introduces the concept rather than providing a complete test of liability.

IS-G06-M18 — The zakat recipient category of wayfarer is too broadly explained

Severity: Medium

Location: The giving page — is-g06.u4.l15, p. 181.

Quotation:

The wayfarer (a traveller).

An unqualified definition may suggest that travelling alone makes someone eligible to receive zakat.

Evidence: Qur'an 9:60 and the juristic interpretation of ibn al-sabil.

Fix: Use a scholar-approved explanation referencing a traveller in qualifying need. Similar qualifications should be considered for debtors and those administering zakat.

IS-G06-M19 — Public versus private charity needs a Sunni qualification

Severity: Medium

Location: Two notices — is-g06.u4.l16, p. 190; Unit 4 summary, p. 212; Podcast, p. 440.

Quotation:

Quiet giving to people in need is better.

The application to voluntary school donations is suitable. The general formulation fails to distinguish voluntary charity from obligatory zakat, concerning which recognised scholarly opinions differ.

Evidence: The commentary of Ibn al-Jawzi and al-Qurtubi on Qur'an 2:271 discusses this distinction.
Quran.com
+1

Fix: Limit the classroom application explicitly to voluntary donations and acknowledge that scholars discuss obligatory charity separately.

IS-G06-M20 — Qur'an 2:262 may be understood as promising freedom from earthly distress

Severity: Medium

Location: Two notices — is-g06.u4.l16, p. 189.

Quotation:

They will have nothing to fear, and they will not grieve.

The source verse contains this promise. However, the simplified explanation risks suggesting that charitable people will never experience fear or sadness in their ordinary lives.

Fix: Present the promise in the context of Allah's reward, using a scholar-approved explanation. Explicitly avoid suggesting that experiencing grief means a person's charity or faith is deficient.

IS-G06-M21 — Musa's container is classified too broadly as an artistic invention

Severity: Medium

Location: At the river's edge — is-g06.u5.l18, pp. 225–233.

Quotation:

The basket is labelled: artist’s choice.

The lesson correctly states that Qur'an 28:7–13 does not identify the container. It also briefly acknowledges Qur'an 20:39.

However, 20:39 actually refers to a chest or container (tabut). The course should distinguish a Qur'an-supported container from an invented detail about its wicker construction, lid and appearance.

Fix: Label the drawing more precisely:

Qur'an 20:39 mentions a container. Its appearance in this drawing is the artist's interpretation.

Preserve the exercise about the limits of the selected passage.

IS-G06-M22 — Musa's wet nurses are described ambiguously

Severity: Medium

Location: At the river's edge — is-g06.u5.l18, p. 228; Unit 5 investigation, p. 252.

Quotation:

Allah has kept other nurses from him.

This could imply that the women were physically prevented from approaching Musa rather than that he had been prevented from accepting their nursing.

Evidence: Qur'an 28:12.

Fix: Explain in age-appropriate terms that Allah caused Musa not to accept nursing from the other women.

IS-G06-M23 — Yusuf's response is explained primarily as removing fear rather than blame

Severity: Medium

Location: Three answers to a wrong — is-g06.u5.l20, pp. 245–246; Unit 5 check, form B, p. 262; Unit 5 summary, p. 268.

Quotation:

Yusuf tells them to have no fear that day.

The lesson does acknowledge that other translations express the absence of blame. However, for a lesson specifically about forgiveness, that meaning should not be relegated to an optional explanatory note.

Evidence: Qur'an 12:92; the Arabic phrase refers to the absence of reproach or blame.
Quran.com

Fix: Make the absence of blame the central explanatory point, while accurately retaining the historical Pickthall wording.

IS-G06-M24 — Important part of Allah's response in Qur'an 2:126 is omitted

Severity: Medium

Location: The postcard and the passage — is-g06.u5.l17, p. 218.

Quotation:

Allah’s answer also speaks of what awaits those who disbelieve.

The restatement omits the part concerning worldly provision temporarily being granted to those who disbelieve.

That omission is significant because it obscures the distinction between worldly provision and accountability.

Fix: Briefly and accurately explain both aspects of Allah's response.

IS-G06-M25 — Hadith transmission diagram risks being mistaken for an actual isnad

Severity: Medium

Location: Three links — is-g06.u7.l26, pp. 333–335; Unit 7 investigation, pp. 357–358; Podcast, p. 440.

Quotation:

How a report reaches the page.

The illustration connects Khadijah, Aishah and al-Bukhari as three links.

Although the text describes them as roles, the chain-like presentation creates a misleading impression of direct transmission. Neither the transmission from Khadijah to Aishah nor the transmission from Aishah to al-Bukhari can simply be represented as two direct links.

Evidence: The full isnad of Sahih al-Bukhari 3 contains additional narrators.

Fix: Rename the diagram “Three roles in a reported account” and explicitly state that it is not the report's complete chain. Add an age-appropriate example of intermediate transmitters.

IS-G06-M26 — Abu Bakr's identification is attributed inadequately

Severity: Medium

Location: Two dots on a map — is-g06.u6.l21, pp. 273–274, 278.

Quotation:

Scholars who explain the Qur’an identify the companion as Abu Bakr.

This is correct but incomplete. The identification is explicitly supported by hadith, including a report already cited by the lesson.

Evidence: Sahih al-Bukhari 3905 identifies Abu Bakr in the cave account. Sahih al-Bukhari 4663 contains Abu Bakr's own account of being there.
sunnah.com
+1

Fix: Distinguish three levels of evidence: the unnamed companion in Qur'an 9:40, explicit identification in hadith, and scholarly commentary.

IS-G06-M27 — Historical causation is asserted without a sufficiently specific supporting source

Severity: Medium

Location: The hard agreement — is-g06.u6.l24, pp. 298–301.

Quotation:

Later, the peace that followed allowed many more people to hear the message of Islam.

The claim is plausible and consistent with common historical accounts, but the cited hadith is principally introduced as evidence of the journey and agreement.

No sufficiently specific historical source is supplied for the broader causal and social outcome.

Fix: Add a named historical or primary-source basis for the claim. This is especially important because Unit 6 explicitly teaches learners not to confuse sequence with causation.

For the identification of Hudaybiyyah with Qur'an 48:1, Sahih al-Bukhari 4834 provides a direct supporting report.
sunnah.com

IS-G06-M28 — Taqwa is reduced to conduct

Severity: Medium

Location: The new teammate — is-g06.u7.l27, pp. 341–343.

Quotation:

Honour with Allah rests on conduct.

The Qur'anic term atqakum concerns taqwa, encompassing piety, awareness of Allah and righteousness, not simply observable good behaviour.

The lesson later mentions mindfulness of Allah, which helps, but the central explanation remains too narrow.

Evidence: Qur'an 49:13.
Translation

Fix: Introduce taqwa explicitly and use one consistent age-appropriate gloss.

IS-G06-M29 — The warning in Surah al-Ma'un could be misapplied to ordinary distraction during prayer

Severity: Medium

Location: Two quiet minutes — is-g06.u8.l32, pp. 402–408.

Quotation:

A warning to people who pray but are careless about their prayer.

Heedless means not paying attention to what really matters in what you are doing.

An anxious 11-year-old may interpret this as applying to an ordinary wandering thought during prayer.

Classical tafsir discusses more substantial neglect of prayer, including its abandonment, timing and insincerity.

Evidence: Ibn Kathir's commentary on Qur'an 107:4–6.
islamicbulletin.org

Fix: Explicitly distinguish ordinary distraction or difficulty concentrating from the serious pattern of neglect addressed in the passage.

IS-G06-M30 — Al-Ma'un is narrowed exclusively to inexpensive acts of kindness

Severity: Medium

Location: Two quiet minutes — is-g06.u8.l32, pp. 403–408; Unit 8 check, form A — is-g06.u8 check A, pp. 418–419.

Quotation:

The surah ends with something little.

The everyday help that people refuse to give.

Small practical assistance is a recognised interpretation. However, classical tafsir also discusses broader meanings of al-ma'un, including withholding zakat.

Evidence: Classical tafsir on Qur'an 107:7, including Ibn Kathir.

Fix: Introduce small kindnesses as one recognised explanation and the focus of this lesson, rather than an exhaustive definition of the Qur'anic term.

Teaching, assessment and internal consistency
IS-G06-M31 — Correcting the popcorn sign does not repair previous underpayment

Severity: Medium

Location: The short cup — is-g06.u8.l30, pp. 388–389.

Quotation:

Change the sign to “Three-quarters of a cup: 2 tokens”, and mark that level on the cup.

The proposed correction can make future transactions transparent. It does not compensate purchasers who previously paid for a full cup but received less.

Fix: Separate the question into two parts:

What should happen before the next sale?

How should the seller put right the shortfall for previous buyers?

IS-G06-M32 — Inconsistent pricing principles

Severity: Medium

Location: The short cup — is-g06.u8.l30, pp. 388–389.

One correct answer permits retaining the same price while clearly reducing the advertised amount. The next question requires the seller to label smaller seed packets and charge less.

The lesson does not explain why the price must be reduced in one example but not the other.

Fix: Make the central principle consistent: the amount and price must be represented honestly before the buyer agrees. Obligations arising from previous sales should be handled separately.

IS-G06-M33 — Sorting tasks acknowledge two valid answers but show only one model classification

Severity: Medium

Location: The lost afternoon — is-g06.u1.l4, p. 36; Unit 8 investigation — is-g06.u8 investigation, p. 410.

Example:

You tell your friend: “Ten more chairs. I’ll do them with you.”

Model classification:

Patience.

Feedback:

It is a good deed too, so either answer is fair.

The PDF shows only one model classification even though the feedback expressly permits two.

Fix: Support multiple valid classifications in the assessment engine, or rewrite the task to ask for the most directly illustrated category. Verify that alternative defensible answers do not adversely affect progress tracking.

IS-G06-M34 — Photographs and written claims are treated as stronger evidence than they necessarily are

Severity: Medium

Location: The missing box — is-g06.u1.l1, pp. 11–17; The postcard and the passage — is-g06.u5.l17, pp. 216–220; Podcast, p. 438.

Quotation:

What does the picture actually prove?

What can this photograph prove?

Photographs can provide evidence, but timestamps and captions can be inaccurate, images can be manipulated, and a description of a photograph is not the same as independently inspecting it.

Lesson 17 provides a description of a hypothetical photograph rather than an actual photograph for examination.

Fix: Use “What does this image show, assuming it is genuine and correctly dated?” Clearly label hypothetical image-description exercises as such.

IS-G06-M35 — Physical activities are declared safe without sufficient conditions

Severity: Medium

Location: Two quiet minutes — is-g06.u8.l32, p. 404.

Quotation:

Stack four light chairs by the wall.

Model feedback:

Light, safe and quick.

Stacking chairs can be unsuitable depending on their design, the child's ability, the height of the stack and local school rules.

Fix: State that chairs should only be moved or stacked when an adult has authorised it and the learner can do so safely. Use an inherently low-risk activity as the model example instead.

IS-G06-M36 — The final exhibition rubric does not consistently assess source accuracy

Severity: Medium

Location: Final exhibition and self-review rubric — is-g06 exhibition, p. 435.

Quotation:

My label names the source and retells it in my own words.

This criterion can be satisfied by an inaccurate paraphrase.

The higher descriptor adds a distinction between the source and the learner's interpretation but still does not expressly require that the source be accurately represented.

Fix: Require the learner to preserve the source's meaning and check every factual or religious assertion against it.

IS-G06-M37 — Progress labels overstate what self-marked answers demonstrate

Severity: Medium

Location: For parents and teachers — is-g06 adults' guide, p. 7.

Quotation:

“Can explain” means one unaided answer.

“Can apply” means two unaided answers in different situations.

A correct multiple-choice selection is not necessarily evidence that a learner can explain a concept. It could result from recognition, guessing or elimination of obviously unsuitable options.

Fix: Use more modest labels for successful selected-response questions. Reserve “Can explain” for a genuine explanation checked against explicit criteria.

IS-G06-M38 — Important foundation knowledge is missing for complete beginners

Severity: Medium

Location: Course page — is-g06, p. 3; Three labels, one action — is-g06.u2.l5; Quick refreshers — is-g06 refreshers, pp. 429–431.

Quotation:

The course is for anyone, including complete beginners.

The course introduces salah, the pillars and prayer movements, but does not explicitly teach the number and names of the five daily obligatory prayers.

This is a significant foundational omission for a course that expects no previous Islamic education.

Evidence: Sahih al-Bukhari 1395 explicitly identifies five daily prayers.
sunnah.com

Fix: Include a short foundational reference card listing the five prayers and explaining that the course does not teach the detailed performance of each prayer.

IS-G06-M39 — Justice is reduced to treating everyone by the same rule

Severity: Medium

Location: The line call — is-g06.u8.l29, pp. 377–378.

Quotation:

Justice means treating people fairly, by the same rule for everyone.

This works well in a dispute governed by identical game rules. As a general definition of justice, it is insufficient.

Unit 3 correctly teaches that equitable treatment sometimes requires different accommodations according to ability.

Fix: Explain that impartiality is one aspect of justice, and that fairness can also require taking relevant needs and circumstances into account.

IS-G06-M40 — Facing the qiblah is presented without acknowledging recognised exceptions

Severity: Medium

Location: Three towns, one direction — is-g06.u3.l9, pp. 112–118; Unit 3 summary — is-g06.u3 summary, p. 158.

Quotation:

Every Muslim turns toward it in prayer.

This communicates the normal rule but is too absolute. Sunni sources recognise exceptional circumstances, including certain voluntary prayers while travelling.

Evidence: Sahih al-Bukhari 1099 distinguishes voluntary prayer while riding from ordinary obligatory prayer facing the qiblah.
sunnah.com

Fix: State that Muslims normally face the qiblah in prayer and that recognised exceptions are matters for qualified instruction.

4. Confirmed low-severity findings

ID

Location and record ID

Problematic wording or presentation

Proposed fix

IS-G06-L01

The missing box, is-g06.u1.l1, p. 13

Feedback says the correction repeats a pupil's name “three more times”. The displayed option names the pupil once.

Correct the count and preserve the underlying lesson about not repeating accusations.

IS-G06-L02

Contents, pp. 1–2, front matter

Several two-digit list numbers lose their leading digit.

Fix ordered-list indentation and width.

IS-G06-L03

The month that moves, is-g06.u4.l13, pp. 164–168

“The lunar calendar” and “the solar calendar” are treated as universal, specific calendars with twelve months.

Identify the Islamic Hijri calendar and Gregorian calendar explicitly.

IS-G06-L04

After the setback, is-g06.u6.l23, p. 289; The hard agreement, is-g06.u6.l24, p. 298

“Year 2 after the Hijrah” and “year 6 after the Hijrah” can imply completed elapsed years.

Use the precise designations 2 AH, 3 AH and 6 AH, explaining what AH means.

IS-G06-L05

Multiple lessons, e.g. is-g06.u3.l10, p. 121

Steps are labelled “Read and listen” despite no recitation recording being available.

Use “Read” until a reviewed recording is available.

IS-G06-L06

Final exhibition, is-g06 exhibition, pp. 433–434

Source, object and case cards run together, including strings such as “A reception roomA room”.

Render each card as a separate block with readable spacing and headings.

IS-G06-L07

For parents and teachers, is-g06 adults' guide, p. 6; Lesson 1, p. 16

The guide says every question has a hint. Some questions have an answer panel but no separate hint.

Change the claim or supply the missing hints.

IS-G06-L08

Quick refreshers, is-g06 refreshers, p. 430

Prostration is defined as “kneeling with the forehead on the ground”. This is an incomplete physical description.

Use a scholar-approved recognition-level definition, clearly distinguishing it from a practical prayer tutorial.

5. Doubts requiring verification

These findings are deliberately separate from the confirmed defects. Their severity indicates their potential importance if the issue is substantiated, not an established error.

IS-G06-D01 — Sahih Muslim 8 source-record mismatch
Potential severity: High

Location: Three labels, one action — is-g06.u2.l5, pp. 59–65; Sources — source registers, p. 445.

The source register explicitly states:

The museum’s own record for Muslim 8 shows wording that belongs to the shorter version narrated by Abu Hurayrah, beside a summary of the longer version narrated by Umar.

I independently located Sahih Muslim 8a, which supports the lesson's basic description of the Umar narration.
sunnah.com

Therefore, I am not classifying the lesson's hadith citation itself as proven false. The unresolved underlying record mismatch is the release blocker.

Required verification: Repair passage/muslim-0008, identify the exact edition and variant, and check every derived occurrence in the lesson, assessments, summary and podcast.

IS-G06-D02 — Integrity of the Arabic Qur'an text
Potential severity: High

Location: Every Qur'an passage; Sources — source registers, pp. 443–444.

Claim:

Arabic text ... shown unchanged.

The source register claims 90 verses, and the enumerated references do correspond to 90 distinct verses.

However, I did not perform a character-by-character comparison between each canonical Tanzil record and the rendered PDF or website.

PDF extraction introduces bidirectional-text and diacritic complications, which makes the extracted text unsuitable as sole proof of Arabic fidelity.

Required verification:

Compare the underlying source data against the frozen Tanzil dataset.

Verify verse boundaries.

Verify basmalah treatment.

Identify any duplicated, missing or changed characters.

Inspect the rendered Arabic at normal reading size.

Record the verification dataset and hashes.

IS-G06-D03 — Exact Pickthall edition fidelity
Potential severity: Medium

Location: All Qur'an translations; source registers, p. 446.

Several grammatically defective phrases also appear in widely circulated digital Pickthall translations.

I have not verified those phrases against a scan of the original printed edition. Accordingly, I cannot determine which are original typographical errors and which were introduced during digitisation.

Required verification: Audit all 90 English verses against one authoritative, precisely identified edition.

IS-G06-D04 — Referent of reassurance in Qur'an 9:40
Potential severity: Medium

Location: Two dots on a map — is-g06.u6.l21, p. 273.

Quotation:

Then Allah sent down calm and supported him with forces that people could not see.

Classical commentators have discussed the referent of the pronoun in relation to the descent of tranquillity.

Required verification: Ask the scholar whether the explanation should preserve that interpretive detail or use wording that does not choose one interpretation.

I am not treating the present wording as a proven misinterpretation.

IS-G06-D05 — Independent historical-source verification
Potential severity: Medium

Locations:

Two dots on a map — is-g06.u6.l21.

After the setback — is-g06.u6.l23.

The hard agreement — is-g06.u6.l24.

Three links — is-g06.u7.l26.

The main historical dates given are consistent with conventional historical chronology:

Event

Course date

Hijrah

622 CE

Badr

624 CE

Uhud

625 CE

Hudaybiyyah

628 CE

Death of al-Bukhari

870 CE

The four early historical dates are also supported at year-level by independent historical references.
minams.edu.pk

Nevertheless, citing the museum's own knowledge graph is not independent historical verification.

Required verification: Add named supporting references for each historical date, biographical assertion and geographical claim.

IS-G06-D06 — Technical safeguarding and privacy claims
Potential severity: High

Location: For parents and teachers — is-g06 adults' guide, pp. 7–8; Final exhibition, pp. 433–434.

Quotations:

No analytics script runs on these pages.

Nothing is sent and nothing is saved.

The PDF cannot prove runtime behaviour, browser storage behaviour, third-party requests, hosting logs or network transmission.

The adults' guide itself acknowledges that hosting-company retention has not been confirmed in writing.

Required verification: Conduct a separate technical child-privacy and safeguarding audit of the deployed school.

This should cover browser storage, network requests, third-party dependencies, hosting logs and the ability to erase local progress.

6. Hadith verification overview

The following is a limited reference and subject-matter check, not a scholarly authentication or approval of all the lesson paraphrases.

Report cited

Finding

Sahih al-Bukhari 1

The report concerning intentions corresponds to the cited reference.

Sahih al-Bukhari 3

The description of Khadijah's reassurance within Aishah's narration corresponds to the report.

Sahih al-Bukhari 1117

The sequence of prayer positions according to ability corresponds to the report.

Sahih al-Bukhari 2320

The planting and charity description corresponds to the report.

Sahih al-Bukhari 2731–2732

The Hudaybiyyah account and named narrators correspond to the reference.

Sahih al-Bukhari 3905

The migration account attributed to Aishah corresponds to the reference.

Sahih al-Bukhari 6018

The description concerning neighbours, guests and good speech corresponds to the report.

Sahih Muslim 8

The Umar narration is supported by version 8a, but the known internal dataset mismatch remains unresolved.

I did not identify a fabricated hadith among these particular references. That finding does not establish that every interpretation, application or statement about the reports is correct.

7. Overall suitability for Grade 6

Area

Preliminary assessment

Religious source accuracy

Requires correction and verification

Sunni doctrinal precision

Requires scholar review

Historical accuracy

Incomplete independent verification

Age-appropriate explanations

Needs improvements

Safeguarding language

Formal review required

Assessment validity

Needs correction

Arabic presentation

Rendering and fidelity checks required

Publish readiness

HOLD

Safeguarding strengths observed

Several safeguards should be preserved during revision:

Children are repeatedly told they do not need proof before reporting harm.

Forgiveness is distinguished from returning to an unsafe relationship.

Learners are discouraged from judging another person's faith or intentions.

Fictional scenarios are extensively used.

Financial investigations avoid identifying donation recipients.

The puberty card is optional and does not request personal disclosures.

The final exhibition requires no public upload or participation.

These are desirable design choices, but they do not substitute for a formal safeguarding review.

Additional teaching concern

The structure repeatedly uses the same pattern of choosing a sensible answer, rejecting exaggerated alternatives and reading the justification.

This can encourage successful recognition without establishing deeper understanding.

A teacher should pilot the lessons with Grade 6 learners and specifically measure:

Whether the proposed 15-minute lesson duration is realistic.

Whether children can explain the source independently.

Whether they can distinguish similar but different ethical situations.

Whether hints support reasoning rather than revealing the answer.

Whether the two assessment forms demonstrate genuine retention and transfer.

8. Pages remaining for full detailed review

The following 377 pages have not yet received a complete, line-by-line detailed review, although many of their teaching passages, marked answers or targeted excerpts were screened during this pass.

PDF pages

9

19

21–36

38–118

128–162

172–182

185–199

201–347

350–387

390–404

409–418

420–421

423–427

You do not necessarily need to resend the entire PDF. For a subsequent exhaustive review, I recommend splitting it into eight unit-level review packs. This would allow every distractor, hint, model answer, feedback panel and cross-reference to be examined without compromising review depth.

9. Recommended release gates

Before allowing the first public edition, I recommend requiring the following:

Resolve all confirmed high-severity findings.

Complete the age-appropriate teaching on maturity, ritual purity and fasting.

Resolve the Sahih Muslim source-record mismatch.

Verify all 90 distinct Qur'an verses against the frozen Arabic source and named English edition.

Correct the verse-number rendering defect.

Resolve the medium-severity findings and rerun affected assessments.

Obtain independent review from a qualified Sunni scholar.

Obtain review from an experienced Grade 6 teacher.

Obtain a safeguarding review, with child-health expertise for relevant material.

Complete the remaining detailed PDF review.

Verify technical privacy and progress-tracking claims.

Record all approvals against the exact corrected content revision.

Final conclusion

Ahmed, the draft demonstrates a thoughtful attempt to teach Islamic ethics through everyday situations while distinguishing revelation, scholarly interpretation and classroom application.

Its principal weakness is that several otherwise useful simplifications become overgeneralised religious statements, particularly when repeated in assessment feedback and summaries.

Those issues matter more in this course than in a general adult enrichment resource because the intended learners are 11–12 years old and may have no prior Islamic education.

I do not approve this edition for publication, confirm its religious accuracy, or consider this first-pass review exhaustive. The findings should be corrected and then subjected to the independent human reviews already envisaged by Islam Museum School.

## Pass 2: the 377 pages not read in full in pass 1

The request: "Thank you. Please now continue with the detailed, line-by-line review of the 377 pages you have not yet read in full (pages 9, 19, 21-36, 38-118, 128-162, 172-182, 185-199, 201-347, 350-387, 390-404, 409-418, 420-421 and 423-427), using the PDF you already have. Work through them in order, unit by unit, with the same criteria, format and severity definitions. List only new findings, with new IDs that continue your numbering (H05, M41, L09, D07 and so on); do not repeat the 58 you have given. Check every answer key, distractor, hint, model answer and feedback panel on those pages. Start with a table of counts by severity for the new findings, and end by saying exactly which pages you have now read in full detail and which, if any, remain."

Severity

New confirmed findings

New doubts requiring verification

Critical

0

0

High

5

0

Medium

65

1

Low

8

1

Total

78

2

Islam Museum School — Grade 6 Islamic Studies
Detailed course review — continuation

Review verdict: Not ready for publication.

I have now reviewed the extracted learner-facing text of all 377 outstanding PDF pages, including the questions, displayed answer keys, distractors, hints, model answers, feedback panels, investigations and unit summaries.

Combined with the previous review, this brings textual review coverage to 448 of 448 pages (100%).

This second review identifies 80 new findings, excluding the 58 findings from the previous review. The combined review therefore contains 138 findings and outstanding verification points.

One important limitation remains: several interactive branching exercises display only one branch's outcome in the PDF. I have identified this separately as D07. I have not independently verified the live website's hidden branches, nor the visual fidelity of every Arabic glyph.

Part 1 — Confirmed findings
Unit 1 — Would you pass it on?
M41 — Medium — Bullying guidance could delay seeking help

Location: Page 23 — The nickname — is-g06.u1.l2

Text:

“If someone is called names again and again, or is afraid to come to class, tell a trusted adult.”

Issue: This wording may imply that a child should wait for repeated incidents or significant fear before telling an adult.

The threshold should be lower, especially in an unsupervised course for children.

Proposed fix:

If someone calls you or another person names, embarrasses you or makes you feel unsafe, you can tell a trusted adult straight away. You do not have to wait for it to happen again.

L09 — Low — Inaccurate hint

Location: Page 28 — The assembly talk — is-g06.u1.l3

Text:

“Two of the sentences are about this school, this week.”

Issue: One of the speaker's additions makes a general claim about receiving no reward when helping someone to win a point. It is not restricted to a particular school or week.

Proposed fix:

One sentence retells the hadith. The other two contain an example or a conclusion added by the speaker.

M42 — Medium — Attributed words are treated as verified words

Location: Pages 30–32 — The assembly talk — is-g06.u1.l3

Text:

“Which sentence belongs to the author?”

The correct answer is:

“The fox waited by the gate all night.”

Issue: The learner has only Idris's account of what the author wrote. The original book is not supplied.

The learner can establish which words Idris attributes to the author, but cannot establish that he has reproduced the author's words accurately.

The same problem occurs in the swimming-pool notice example.

Proposed fix:

Which statement does Idris attribute to the author?

Explain that checking the actual book would be the next step.

M43 — Medium — Misleading division of Surah al-Asr's teachings

Location: Pages 34–36 and 46 — The lost afternoon; Unit 1 check, form A, Q1 — is-g06.u1.l4, is-g06.u1 check A

Text:

“Two of the four are about yourself, and two are about how people help each other.”

Issue: Righteous deeds are not necessarily about oneself. They can directly concern other people.

Qur'an 103:3 distinguishes faith, righteous action, mutual encouragement towards truth and mutual encouragement towards patience. It does not divide righteousness into an exclusively personal category and an exclusively social category.
Quran.com

Proposed fix:

The first two concern faith and righteous deeds. The last two specifically concern people encouraging one another towards truth and patience.

M44 — Medium — Offline activity does not properly represent all four teachings

Location: Page 40 — The lost afternoon — is-g06.u1.l4

Text:

“Something you believe matters, a good deed, a moment to keep to the truth, and a task to stay steady in.”

Issue: The first item substitutes believing that something matters for religious faith. The third and fourth items omit the mutual encouragement explicitly present in Qur'an 103:3.

The activity claims to represent all four teachings but does not do so accurately.

Proposed fix: Ask for four fictional examples:

Faith in Allah.

A righteous deed.

Encouraging someone towards truth.

Encouraging someone towards patience.

H05 — High — Investigation ordering answer is unsupported by the evidence

Location: Page 41 — Unit 1 investigation, The donation box file — is-g06.u1 investigation

Text:

“The photo was taken inside the hall at 8:05, so the hall was open by then. It comes last.”

Issue: Clue B establishes that the box was moved before the hall opened. Clue C establishes that a photograph was taken inside at 8:05.

Neither establishes that the hall had opened for the day before the photograph was taken. A member of staff or someone with permission could have taken the photograph before the official opening.

The clue also does not establish that a pupil took the photograph, although the ordering task identifies the photographer as a pupil.

This is an underdetermined answer key in an investigation specifically designed to teach evidence-based reasoning.

Proposed fix: Add an explicit clue establishing the opening time and photographer, or accept both defensible orders for the final two events.

M45 — Medium — Incorrect feedback about the seal

Location: Page 42 — Unit 1 investigation — is-g06.u1 investigation

Text:

“No clue mentions the seal after Tuesday.”

Issue: Clue B explicitly states:

“Wednesday, 7:40 a.m. Sealed donation box moved to the office.”

The Wednesday note does mention the seal. What remains unknown is whether the seal is currently intact.

Proposed fix:

The Wednesday note describes the box as sealed when it was moved. No clue establishes whether that seal is still unbroken now.

M46 — Medium — First-hand and second-hand information are confused

Location: Pages 44 and 53 — Unit 1 investigation; Unit 1 check, form B — is-g06.u1 investigation, is-g06.u1 check B

Text:

“‘I heard’ means the sender did not see anything.”

And:

“Your friend was not there, so this is second-hand.”

Issue: Hearing something does not necessarily mean receiving second-hand information. A person might hear a statement directly from the coach by telephone, for example.

The relevant question is whether the information came directly from someone who knew, not simply whether it was heard or seen.

Proposed fix:

The message does not establish where the information came from. Ask whether the sender heard it directly from the person responsible, and check the official information before sharing it.

Unit 2 — Believe, do, do it well
M47 — Medium — Iman distractor is rejected on an inaccurate basis

Location: Pages 62–63 — Three labels, one action — is-g06.u2.l5

Text:

“Give it quietly and with care. Allah sees.”

The keyed answer is ihsan. Feedback for iman states:

“But the belief is stated in line 2.”

Issue: Line 3 itself explicitly includes a statement of belief: Allah sees.

Ihsan is the strongest intended classification because the line describes how the action is performed. However, the feedback wrongly suggests that the belief appears only in line 2.

Evidence: The Hadith of Jibril, Sahih Muslim 8, distinguishes iman and ihsan without making them mutually exclusive features of an action.

Proposed fix:

This line also expresses belief in Allah's awareness. Its main emphasis here is ihsan: performing the action with care and awareness of Allah.

Ask which concept is most directly illustrated, rather than implying that the other concept is absent.

M48 — Medium — Incomplete explanation of al-Samad

Location: Pages 67–68 and subsequent Unit 2 summaries — Four lines, no picture — is-g06.u2.l6

Text:

“All depend on Allah.”

Issue: This is a recognized aspect of the meaning of al-Samad in Qur'an 112:2, but it leaves out Allah's complete self-sufficiency.

For a lesson whose explicit objective is to explain all four statements of Surah al-Ikhlas, the omission is significant. Classical commentary and translations commonly explain both creation's dependence upon Allah and His freedom from need.
Quran.com

Proposed fix:

Allah needs nothing, and all creation depends upon Him.

Have the precise wording approved by the course's theological reviewer.

L10 — Low — Observation examples unnecessarily privilege eyesight

Location: Pages 75–77 — The sky notebook — is-g06.u2.l7

Text:

“A classmate with good eyesight…”

And:

“Anyone can look and check.”

Issue: These are unnecessarily absolute statements in an otherwise inclusive course. Observations may be made through other senses, accessible instruments and appropriately described records.

Proposed fix:

Other people can independently check an observation using suitable senses or instruments.

Include one non-visual observation example.

M49 — Medium — Tawakkul is presented as beginning too late

Location: Pages 83–90, 99–100 and 105 — The Friday book swap; Unit 2 check and summary — is-g06.u2.l8, is-g06.u2 check A, is-g06.u2 summary

Text:

“Trust comes into the verse after some work.”

And:

“Trust is for the part that no preparation can control.”

Issue: Qur'an 3:159 instructs the Prophet [honorific sign] to rely upon Allah when he has resolved upon a decision. It does not mean reliance upon Allah should begin only after planning, consultation or effort.

Tawakkul accompanies the whole undertaking.

The course correctly rejects abandoning practical effort, but its repeated ordering language risks introducing a different misunderstanding.

Proposed fix:

Trust Allah throughout. Consult others, make a decision, take appropriate practical steps, and continue relying upon Allah.

Distinguish the order of instructions in the verse from when reliance upon Allah begins.

M50 — Medium — Self-reported conduct becomes an established fact

Location: Pages 93–94 — Unit 2 investigation, The three-label card — is-g06.u2 investigation

Text:

“Samir does not eat or drink from dawn until sunset.”

Issue: The investigation has only Samir's written account of his practice. The corresponding feedback acknowledges that this is what Samir says he does.

Another card correctly uses the wording “Samir wrote that…”.

The two should follow the same evidential standard.

Proposed fix:

Samir wrote that he does not eat or drink from dawn until sunset.

M51 — Medium — Fajr model answer gives an inadequate time reference

Location: Page 94 — Unit 2 investigation — is-g06.u2 investigation

Text:

“She washes and prays the dawn prayer before she leaves for school.”

Issue: Before leaving for school is not the prescribed time limit for Fajr. Sunrise may occur well before the pupil leaves.

Sahih Muslim 612a, narrated by Abdullah ibn Amr, identifies sunrise as the endpoint of the Fajr prayer time.
sunnah.com

Proposed fix:

She prepares for prayer and prays Fajr after true dawn and before sunrise.

Unit 3 — Before the prayer begins
M52 — Medium — Feedback directly contradicts the lesson's central distinction

Location: Page 115 — Three towns, one direction — is-g06.u3.l9

Text:

“The Ka'bah gives every Muslim the same direction.”

Issue: The lesson has just explained that Muslims in different locations face different compass directions towards one destination.

The feedback confuses destination with compass direction.

Proposed fix:

The Ka'bah gives Muslims one common destination towards which they face in prayer.

M53 — Medium — Recognized Sunni difference concerning qiblah precision is overlooked

Location: Page 116 — Three towns, one direction — is-g06.u3.l9

Text:

“From this room only one direction leads there.”

Issue: As a geometric teaching model, an exact bearing is understandable. As an explanation of religious practice, the wording risks implying that every slight deviation invalidates prayer.

Recognized Sunni jurisprudence distinguishes facing the Ka'bah itself from facing its general direction when far away.

The majority position permits facing its general direction at a distance, while the Shafi'i tradition contains a more exacting position and internal differences.
SeekersGuidance
+1

Proposed fix:

The arrow should point towards the Ka'bah. Scholars discuss how precisely this direction must be determined at a distance. Ask a knowledgeable teacher or local mosque for guidance.

This concerns directional precision, separately from the exceptional circumstances identified in the previous review.

L11 — Low — Feedback claims an unestablished compass direction

Location: Page 117 — Three towns, one direction — is-g06.u3.l9

Text:

“East is correct from where your family lives.”

Issue: The fictional family's geographic location is not supplied. Their reported direction may be correct, but the exercise cannot establish it.

Proposed fix:

East may be correct from where your family lives, but that does not make it correct everywhere.

M54 — Medium — Seven-verse learning objective assessed using six slips

Location: Pages 128–131 and 135 — Seven verses, slowly — is-g06.u3.l11

Text:

“By the end you can say in plain words what each verse of Surah al-Fatihah is about…”

The sorting activity concludes:

“Three slips of praise come before the one request.”

Issue: The lesson numbers the basmalah as verse 1 but omits it from the six-slip sorting activity.

Verse 7's distinguishing negative clauses are also not independently tested.

The exercise therefore does not assess every verse as the objective promises.

Proposed fix: Include seven slips corresponding to the numbering used by the lesson. Explain the recognized numbering difference and assess the complete meaning of verse 7.

M55 — Medium — Religious, medical and parental guidance are insufficiently distinguished

Location: Pages 139–142 — A chair if you need it — is-g06.u3.l12

Text:

“To a parent, a teacher or a scholar he trusts…”

Followed by:

“A question about your own situation goes to someone who knows the religion…”

Issue: A parent or schoolteacher may not have the qualifications to answer a fiqh question. A religious scholar may not have the qualifications to assess an injury.

The lesson concerns a child with an injured knee and another child wearing a cast.

Proposed fix:

Tell a trusted parent or carer. Follow appropriate medical advice about the injury, and ask a qualified religious teacher or scholar about adapting prayer. Do not force a painful movement.

H06 — High — Prayer-space investigation has an underdetermined ordering key

Location: Pages 144–146 — Unit 3 investigation, The welcome guide — is-g06.u3 investigation

Text:

“In this room the washing area is out in the corridor, so a visitor reaches it before coming in.”

Issue: The diagram places the washing area outside the room and the shoe shelf just inside the door. It does not establish that visitors must wash before removing their shoes.

A visitor could already have wudu. A visitor might not intend to pray. Someone could enter, leave their shoes and then follow the sign to the washing area.

The model ordering is possible but not uniquely correct.

Proposed fix: Specify that the fictional visitor needs wudu, explain the building's exact route and footwear arrangements, or accept alternative sensible sequences.

M56 — Medium — Wiping the head described through washing terminology

Location: Pages 154 and 158–159 — Unit 3 check, form B, Q1; Unit 3 summary — is-g06.u3 check B, is-g06.u3 summary

Text:

“Which list gives the four parts that Qur'an 5:6 names for washing before prayer?”

Issue: Qur'an 5:6 distinguishes washing from wiping the head.

The summary eventually acknowledges this distinction on page 159, but the assessment's wording does not.

Proposed fix:

Which four body parts does Qur'an 5:6 name in connection with wudu?

Explicitly distinguish washing from wiping in the feedback.

M57 — Medium — Prayer-mat illustration confused with qiblah indication

Location: Pages 156–157 — Unit 3 check, form B, Q5 — is-g06.u3 check B

Text:

“It shows the direction they face.”

Feedback:

“The picture stands for a direction.”

Issue: A woven illustration of the Ka'bah does not itself establish the actual qiblah direction. The mat must be correctly oriented, and a picture is not necessary for prayer.

Proposed fix:

The picture depicts the Ka'bah. Muslims face towards the actual Ka'bah when praying and worship Allah alone. The picture itself does not determine the direction.

Unit 4 — The month and the gift
M58 — Medium — Fasting scenario insufficiently specifies relevant circumstances

Location: Pages 176–177 — Three homes, one evening — is-g06.u4.l14

Text:

“A sailor called Mr Tomas is at sea for three weeks when Ramadan begins.”

Issue: The scenario does not explicitly establish that the person is a Muslim adult subject to the fasting obligation.

Moreover, travelling for occupational purposes can involve circumstances requiring more precise scholarly guidance. Simply being aboard a ship does not settle every relevant question.

Proposed fix:

Imagine an adult Muslim sailor who is undertaking a journey that qualifies for the travel concession.

Ask learners to identify the principle expressed in Qur'an 2:185, without settling an individual ruling.

M59 — Medium — Historical zakat category inadequately explained

Location: Page 181 — The giving page — is-g06.u4.l15

Text:

“The freeing of captives…”

Issue: Qur'an 9:60 refers to fi al-riqab. Classical Sunni scholarship prominently discusses freeing enslaved persons under this category, including helping those seeking emancipation.

Jurists also discuss related applications. The word “captives” alone does not communicate the historical meaning adequately. See Ibn Kathir's commentary on Qur'an 9:60.
Quran.com

Proposed fix:

Freeing people from slavery, with scholars discussing related cases and their application.

Provide this in simple historical language without suggesting that slavery is an acceptable contemporary practice.

M60 — Medium — A loan is incorrectly described as a gift

Location: Page 186 — The giving page — is-g06.u4.l15

Text:

“A pupil lends a classmate a pen for the whole week…”

Correct answer:

“That was kind, and it was a free gift.”

Issue: Lending a pen is not the same as transferring ownership of it as a gift.

The assistance may constitute charity in the broad sense, but the terminology is inaccurate.

Proposed fix:

That was a kind loan. Helping someone can be an act of charity, but lending a pen is not zakat.

M61 — Medium — Important condition omitted from Qur'an 2:264's likeness

Location: Pages 189–190 — Two notices — is-g06.u4.l16

Text:

“That would be like a person who spends only to be seen.”

Issue: The verse's comparison explicitly includes a person who does not believe in Allah and the Last Day, alongside the motive of being seen by others.

The plain-language explanation omits that significant element of the comparison.

It is appropriate to warn children against judging people's faith, but that safeguarding principle should not be achieved by altering the substance of the source.

Proposed fix: Explain the full likeness in age-appropriate language, then separately emphasize that learners must not use it to label particular people as disbelievers or insincere.

M62 — Medium — Model announcement risks exposing private financial information

Location: Pages 194–195 — Two notices — is-g06.u4.l16

Text:

“The accounts are on the club table for anyone to see.”

And:

“The accounts are open, and that is good.”

Issue: Detailed accounts could contain names of donors, membership fees or information identifying families receiving assistance.

The answer protects dignity in the announcement but does not necessarily protect it in the underlying financial records.

Proposed fix:

An anonymized summary of the amounts collected and spent is available. Detailed financial records are kept privately by the responsible adults.

M63 — Medium — Donation-plan distractor feedback makes incorrect assumptions

Location: Pages 197–198 — Unit 4 investigation, The quiet collection — is-g06.u4 investigation

Text concerning the public wall chart:

“It is very open, so it keeps rule two.”

Text concerning the pupil collecting coins in a pocket:

“It keeps rule one.”

Issue:

A wall chart of individual donations does not establish that the money was securely collected or handed over.

A pupil collecting coins personally may know who gave and who did not, undermining privacy.

The pupil is also exposed to unnecessary responsibility and potential disputes over missing money.

The intended sealed-box answer remains the best option, but both distractor explanations are defective.

Proposed fix: Explain that financial accountability requires verified totals and custody, and that private giving requires suitably supervised arrangements without identifying individual contributors.

M64 — Medium — Children's signatures recommended for public display

Location: Pages 198–199, 202 and 213 — Unit 4 investigation — is-g06.u4 investigation

Text:

“Who counted the money, with their signatures.”

Correct category:

“On the sheet.”

Issue: The record sheet is intended to hang beside the collection box. Two of the counters are pupils.

Displaying children's signatures publicly is unnecessary. The exercise can teach accountability without encouraging disclosure of personally identifiable information.

Proposed fix:

Display anonymized totals, dates and confirmation of receipt.

Keep signed verification records securely with the responsible adults.

Explicitly use fictional names or invented initials in learner exercises.

M65 — Medium — Donation model answer invents an unsupported total

Location: Pages 198–201 — Unit 4 investigation — is-g06.u4 investigation

Text:

“Class 6B collected enough for twelve food parcels.”

Issue: The example record shows totals of 38 and 45, without specifying a currency or the cost of a food parcel.

There is insufficient information to establish that 83 units of currency will purchase twelve parcels.

The model-answer rubric also requires a total, but the model does not provide the actual monetary total.

Proposed fix: Specify a fictional currency and parcel price, or report the verified total of 83 units without claiming how many parcels it can purchase.

Unit 5 — What the passage says
M66 — Medium — Significant details omitted from two Qur'anic summaries

Location: Pages 217–218 — The postcard and the passage — is-g06.u5.l17

Text concerning Qur'an 2:125:

“Stay there and bow down in worship.”

Text concerning Qur'an 2:129:

“Recite Allah's revelations and teach them.”

Issue:

Qur'an 2:125 explicitly mentions prostration as well as bowing.

Qur'an 2:129 specifies teaching Scripture and wisdom, and purifying the people.

These are significant elements of passages that the learner is specifically expected to read closely.

Proposed fix: Include prostration and the explicitly stated responsibilities of the messenger in the respective plain-English summaries.

M67 — Medium — Metaphorical description of Musa's mother's grief is unclear

Location: Page 227, repeated on page 252 — At the river's edge; Unit 5 investigation — is-g06.u5.l18, is-g06.u5 investigation

Text:

“His mother's heart becomes empty.”

Issue: This is a close literal rendering but is not sufficiently explained for ages 11–12.

Ibn Kathir's commentary on Qur'an 28:10 explains the expression in terms of Musa's mother being unable to think about anything other than her child. The verse also states that Allah strengthened her heart.
quran.com

Proposed fix:

Musa's mother was so deeply worried about her child that she could think of little else. Allah strengthened her heart.

Use scholar-reviewed wording and avoid implying that grief represents a failure of faith.

M68 — Medium — Absence from a selected source is treated as proof of invention

Location: Pages 230, 232–233 and 254 — At the river's edge; Unit 5 investigation — is-g06.u5.l18, is-g06.u5 investigation

Text:

“If a retelling gives the sister a sentence that is not in verse 12, somebody made it up.”

And:

“The film-makers wrote that line.”

Issue: A detail absent from one selected passage or logbook might have originated in another source.

Its absence establishes that the selected source does not report it. It does not, by itself, establish fabrication.

This is particularly problematic in a unit dedicated to distinguishing evidence from assumptions.

Proposed fix:

These words are not reported in this passage. They may be an imaginative addition or come from another source. Check the attribution before describing them as invented.

H07 — High — Logbook assessment has no fully supported correct answer

Location: Page 231 — At the river's edge — is-g06.u5.l18

Text:

“A pupil stayed with a small child at the gate until the child's aunt arrived.”

Feedback:

“Every part of that is in the logbook, and nothing has been added.”

Issue: The logbook states that:

A child was found at the gate at 8:10.

A pupil stayed with the child at 8:12.

The aunt arrived at 8:20.

It does not establish that the pupil remained at the gate or stayed continuously until 8:20.

The keyed answer adds both details while claiming that nothing has been added.

Proposed fix:

A pupil stayed with the child. Later, the child's aunt arrived and took the child home.

Alternatively, amend the fictional logbook to establish the missing facts.

M69 — Medium — Unattended-child scenario omits adult safeguarding procedures

Location: Page 231 — At the river's edge — is-g06.u5.l18

Text:

“A small child found alone at the gate.”

Followed by:

“A pupil stayed with the child.”

Issue: This scenario places a pupil in proximity to an unattended younger child without describing the involvement of a responsible adult.

Children should not infer that they are personally responsible for supervising a lost child or determining who is authorized to collect them.

Proposed fix: Add that a teacher or school-office employee was immediately informed, supervised the situation and confirmed the authorized collection.

M70 — Medium — Unnecessary unsupervised cash-handling scenario

Location: Page 234 — At the water of Midian — is-g06.u5.l19

Text:

“A youth club needs someone to carry the trip money to the bus station and hand it in.”

Issue: The learning objective concerns trustworthiness. Placing a young person in charge of transferring club funds, potentially away from adult supervision, introduces unnecessary safeguarding and financial responsibility.

Proposed fix: Use an adult-supervised example involving a club equipment list, a bag of sports equipment or classroom materials instead.

M71 — Medium — Evidence is defined too narrowly

Location: Pages 234 and 239–241 — At the water of Midian — is-g06.u5.l19

Text:

“What a person says about themselves is not evidence.”

And:

“It reports what Dewi did when nobody was checking.”

Issue: Self-reports are a form of evidence, although their reliability and independent verifiability may be limited.

The Dewi example also establishes that other pupils had gone, not that nobody was observing or checking. In fact, someone subsequently checked the book count.

Proposed fix:

A person's own claim is weaker evidence than independently verified conduct. Dewi's recorded actions provide stronger evidence of reliability.

Avoid adding circumstances that are not reported in the example.

M72 — Medium — Translation choice confused with unsupported inference

Location: Page 241 — At the water of Midian — is-g06.u5.l19

Text:

“‘Well’ may be a reasonable idea, but it belongs under ‘I infer’ unless you can show a source for it.”

Issue: Qur'an 28:23 refers to ma'a Madyan. Pickthall translates this as the water of Midian. Other established translations render it as the well or watering place of Midian.
Translation

A recognized translation choice is not necessarily a learner's unsupported inference.

Proposed fix:

Pickthall uses “water of Midian”. Other translators use “well” or “watering place”. The verse does not describe its exact construction or appearance.

M73 — Medium — Forgiveness conflated with refusing retaliation

Location: Pages 245–250 and Unit 5 summary — Three answers to a wrong — is-g06.u5.l20, is-g06.u5 summary

Text:

“Forgiveness means choosing to let go of paying someone back for a wrong.”

Issue: A person can choose not to retaliate while still being hurt and not yet ready to forgive.

Qur'an 42:40–43 distinguishes forgiveness from seeking a just response to wrongdoing.
quran.com

The lesson's explicit safeguarding guidance is good, but the simplified definition risks telling children that they have necessarily forgiven someone whenever they refrain from revenge.

Proposed fix: Teach three distinct concepts:

Not committing revenge.

Seeking protection, justice or accountability.

Choosing forgiveness in one's own time.

These need not happen simultaneously.

M74 — Medium — Adult accountability minimized

Location: Page 249 — Three answers to a wrong — is-g06.u5.l20

Text:

“The organiser only listens. Accountability belongs to the one who did the wrong.”

Issue: In the chess competition scenario, the organizer has responsibilities too: checking the facts, correcting the competition result and responding fairly to the misconduct.

Accountability is not limited to the offender's confession.

Proposed fix:

Hugo takes responsibility by admitting what he did. The organizer is responsible for investigating fairly and correcting the result.

M75 — Medium — Inference assessment uses an insufficient clue

Location: Pages 254–255 — Unit 5 investigation, The two-panel display — is-g06.u5 investigation

Text:

“His sister thought quickly.”

Clue:

“In verse 12 she offers a household just when one is needed.”

Issue: Qur'an 28:12 establishes that Musa's sister offered to identify a household that could care for him. It does not establish how quickly she reached that decision.

The phrase “just when one is needed” already contains interpretation.

Proposed fix:

His sister may have been resourceful: she suggested a household that could care for him.

This inference has a clearer connection to the reported action.

Unit 6 — Four marks on a line
M76 — Medium — Maps incorrectly separated from the category of sources

Location: Pages 271–279 and 312–313 — Two dots on a map; Unit 6 check, form A — is-g06.u6.l21, is-g06.u6 check A

Text:

“The map can show this / You need a source.”

And:

“A drawing cannot report events.”

Issue: A map can itself be a historical source. Maps may include routes, dates, explanations of events, boundaries, annotations and evidence of historical knowledge.

The particular diagram used in the lesson does not establish why the Hijrah occurred. That does not make maps generally incapable of supplying evidence about causes or events.

A related overgeneralization appears on page 354:

“A map has scale and routes.”

Not every map depicts routes or uses a uniform scale.

Proposed fix:

This diagram tells us where the cities are. We need another source to establish why people travelled.

M77 — Medium — Migration history compressed into a single collective departure

Location: Page 272 and later Unit 6 assessments — Two dots on a map — is-g06.u6.l21

Text:

“In 622 CE Prophet Muhammad [honorific sign] and the early Muslims left Makkah and settled in Madinah.”

Issue: This risks implying that the entire early Muslim community migrated together in one event.

Migration occurred in stages, and some Muslims had previously sought refuge in Abyssinia. Aishah's account in Sahih al-Bukhari 3905 includes the broader sequence of persecution and migration.
sunnah.com

Proposed fix:

In 622 CE Prophet Muhammad [honorific sign] migrated from Makkah to Madinah. Early Muslims migrated in stages, and some had previously sought refuge in Abyssinia.

L12 — Low — Inaccurate description of Qur'an 9:40

Location: Page 273 — Two dots on a map — is-g06.u6.l21

Text:

“The verse gives no name and no place.”

Issue: The verse explicitly mentions a cave. It does not identify the cave by name or specify the city.

Proposed fix:

The verse mentions a cave but does not name it, the city or the companion.

M78 — Medium — Self-sacrifice treated as a necessary condition of sincere welcome

Location: Pages 280–286, 316 and 319 — The shared tap; Unit 6 check and summary — is-g06.u6.l22, is-g06.u6 check B, is-g06.u6 summary

Text:

“Saying the number is honest. It shows the welcome is real.”

And:

“A real welcome costs something.”

Issue: Qur'an 59:9 praises people who preferred others over themselves, even when personally in need.

It does not establish that every genuine act of welcome must involve a measurable personal loss. Generosity with surplus resources and sincere hospitality are also valuable.

Children should not be encouraged to measure the goodness of their help by how much they personally suffer or sacrifice.

Proposed fix:

The verse praises a particularly generous kind of welcome: putting others first even when sharing costs something. Other sincere and helpful forms of welcome are valuable too.

M79 — Medium — Equal water allocation is assumed to be fair regardless of need

Location: Pages 280–283 — The shared tap — is-g06.u6.l22

Text:

“One tap shared by sixteen families means every family waits longer.”

And:

“45 minutes for every family.”

Issue: The mathematical calculation is correct under an equal-allocation assumption. However, households may differ in size, disability-related requirements and other essential water needs.

The exercise also includes a plan under which newcomers use the tap after ten at night. The feedback emphasizes personal sacrifice but does not sufficiently address safe access to an essential resource.

Proposed fix: Use a nonessential shared resource, such as a games table, or explicitly specify that the fictional households have identical requirements for the arithmetic exercise.

M80 — Medium — Historical suffering overly reduced to a school-level setback

Location: Pages 288–291 — After the setback — is-g06.u6.l23

Text:

“This lesson is about what the community learned, not about the fighting.”

And:

“A day that began well and ended in a setback.”

Issue: Avoiding graphic battle descriptions is appropriate for the target age. Nevertheless, the Battle of Uhud involved serious suffering and loss.

Qur'an 3:153–157 discusses grief, death and the community's experience. Comparing this solely with a failed school-fair stall risks diminishing the historical significance.

Proposed fix: Briefly acknowledge that people suffered and died, without graphic details. Explain that the classroom examples illustrate only the principle of responding constructively to difficulties.

M81 — Medium — Significant elements of Qur'an 3:152 omitted

Location: Page 290 — After the setback — is-g06.u6.l23

Text:

“The day turned against them, as a test.”

Issue: The verse explicitly distinguishes those desiring this world from those desiring the Hereafter. It also describes Allah turning them away as a test.

Both are relevant to the lesson's theme of responsibility, yet the summary omits them.

Proposed fix: Include the distinction between worldly desires and the Hereafter, and describe the test and forgiveness using language faithful to the verse.

M82 — Medium — Patience equated with absence of anger

Location: Pages 291–294 and 317 — After the setback; Unit 6 check, form B — is-g06.u6.l23, is-g06.u6 check B

Text:

“Patience: no anger.”

Issue: Feeling angry and responding in an uncontrolled or harmful manner are different things.

Qur'an 3:159 explicitly emphasizes mercy and gentleness. Sahih al-Bukhari 6114 commends self-control when angry, not necessarily the absence of the emotion itself.
beta.sunnah.com

Proposed fix:

Patience includes controlling how you respond when you feel angry or disappointed.

Children should not be taught that experiencing anger is itself evidence of deficient character.

M83 — Medium — Timing of Surah al-Fath's revelation insufficiently explained

Location: Pages 299–301 — The hard agreement — is-g06.u6.l24

Text:

“How can the same agreement feel hard on the day and be called an opening later?”

Issue: This may imply that the agreement was identified as a victory only after its later historical benefits became apparent.

Sahih Muslim 1786a, narrated by Anas ibn Malik, reports the revelation of Qur'an 48:1 on the return from Hudaybiyyah, when the Companions were distressed.
sunnah.com

That is distinct from the subsequent historical realization of the agreement's benefits.

Proposed fix:

The Qur'an described the agreement as a clear victory on the return from Hudaybiyyah. Its wider historical consequences became apparent over time.

H08 — High — Incorrect historical claim about the Hudaybiyyah agreement remaining unchanged

Location: Pages 300–301 — The hard agreement — is-g06.u6.l24

Text:

“The agreement stayed as it was.”

Issue: The lesson's own cited primary source, Sahih al-Bukhari 2731–2732, reports the original return condition and subsequently describes Quraysh asking the Prophet [honorific sign] to receive men who would previously have been affected by that condition.

The practical operation of the provision changed. Qur'an 60:10 is also relevant to the treatment of believing women who migrated.

Whether a written document was physically rewritten is a separate question, but the lesson's categorical assertion that the agreement stayed unchanged is not sustainable.
sunnah.com
+1

Proposed fix:

The example does not establish whether the written agreement was rewritten. Some of its provisions were subsequently applied differently or relaxed. The wider benefits of the agreement became apparent over time.

This requires correction before a historical reviewer sees the draft.

M84 — Medium — Reaction and outcome incorrectly distinguished solely by timing

Location: Pages 302–304, 311–312 and 319–320 — The hard agreement; Unit 6 check and summary — is-g06.u6.l24, is-g06.u6 check A, is-g06.u6 summary

Text:

“Timing is the test. A reaction arrives with the event. An outcome shows itself later.”

Issue: Reactions can be delayed, and outcomes can be immediate.

Furthermore, a later event is not necessarily an outcome of an earlier event. The bus-stop market example establishes sequence but does not independently establish causation.

This contradicts the unit's central principle that “after” does not prove “because”.

Proposed fix:

A reaction is a response to an event. An outcome is a consequence of it. Either may occur immediately or later.

M85 — Medium — Investigation permits unsupported reference facts

Location: Pages 306–310 — Unit 6 investigation, The four-card timeline — is-g06.u6 investigation

Text:

“Every consequence names a source, or says that it is a reference fact.”

Issue: Calling something a reference fact does not identify its source.

The investigation starts with the rule that nothing should appear on the display unless supported by a source, then introduces an exception that undermines that rule.

Proposed fix: Require a checkable reference for factual historical claims, including the relationship between the Hijrah and the Islamic calendar.

M86 — Medium — Assessment assumes geographic information not supplied

Location: Pages 312–313 — Unit 6 check, form A, Q4 — is-g06.u6 check A

Text:

“A poster shows two harbour towns and a ferry line between them.”

The learner is asked whether the map can establish:

“Are the two towns on the same coast?”

Issue: No coastline or north marker is actually supplied or described in the prompt.

A diagram containing two town markers and a ferry line does not necessarily establish either coastal geography or compass direction.

Proposed fix: Supply the actual map, including a north marker and coastline, or explicitly state that those details appear on the fictional poster.

M87 — Medium — Survey evidence presented as stronger causal proof than it provides

Location: Pages 317–318 — Unit 6 check, form B, Q5 — is-g06.u6 check B

Text:

“A source that makes the link turns ‘after’ into a supported ‘because’.”

Issue: A survey in which tourists report visiting because of a bridge supports a statement about the respondents' reported motives.

It does not necessarily establish that the bridge caused the total increase in tourist numbers. The representativeness of the survey and other possible explanations remain relevant.

Proposed fix:

Some surveyed visitors reported that the bridge influenced their decision to visit.

For a larger causal claim, explain that additional evidence is needed.

Unit 7 — Whose words are these?
M88 — Medium — Reassurance model contains an unsupported perfectionistic statement

Location: Pages 324–325 — Words that steady — is-g06.u7.l25

Text:

“You have never let the class down.”

Issue: This is an absolute claim that the example does not establish.

It may also reinforce an anxious pupil's fear that they must never disappoint others.

Proposed fix:

You practised every day, and you helped me with my lines. Whatever happens tomorrow, one presentation does not decide your worth.

M89 — Medium — Khadijah's reassurance loses an important religious element

Location: Pages 325–330, 363 and 371–372 — Words that steady; Unit 7 check and summary — is-g06.u7.l25, is-g06.u7 check A, is-g06.u7 summary

Text:

“None of them is a wish or a promise.”

The lesson presents Khadijah's reassurance chiefly as evidence of the Prophet's [honorific sign] good character.

Issue: Sahih al-Bukhari 3, narrated by Aishah, records Khadijah's explicit assurance, invoking Allah, that He would not disgrace him. She then mentions his good conduct.

Her confidence in Allah is an important part of the religious substance of the reassurance.
sunnah.com

The lesson may legitimately focus on the examples of character, but should not leave learners with the impression that the reassurance was exclusively about reviewing past achievements.

Proposed fix: Explain both elements:

Her confidence in Allah.

Her knowledge of the Prophet's [honorific sign] character.

Distinguish this specific Prophetic event from making guarantees concerning a child's future school or sports performance.

M90 — Medium — Definition of narrator and transmission is too restrictive

Location: Pages 32, 334, 337–339 and 372 — The assembly talk; Three links; Unit 7 summary — is-g06.u1.l3, is-g06.u7.l26, is-g06.u7 summary

Text:

“Each narrator names the person they heard the report from.”

And:

“A narrator is someone who passes another person's words on.”

Issue: Hadith narrators may transmit descriptions of actions, events and their own observations, as well as another person's spoken words.

Transmission methods and the nature of the connection between narrators also require scholarly investigation. Direct hearing should not be assumed from every link.

The lesson itself acknowledges on page 336 that a narrator can report their own words.

Proposed fix:

A narrator transmits a report. The report may contain someone's words, actions or the narrator's own account. Scholars examine the chain and how each narrator received the report.

This is distinct from the misleading chain illustration identified in the previous review.

M91 — Medium — Unconditional dignity mixed with selection for a particular task

Location: Page 340 — The new teammate — is-g06.u7.l27

Text:

“What should decide how the team treats Yusra and which job she takes?”

Correct answer:

“What she is like and what she enjoys doing…”

Issue: A person's interests and skills may affect which team role suits them. They should not determine whether the person is treated respectfully.

The question combines two decisions governed by different criteria.

Proposed fix:

Everyone should be treated with dignity. To choose a suitable team role, ask Yusra what she enjoys and what she would like to contribute.

M92 — Medium — Fair allocation of scarce garden plots not established

Location: Pages 345–346 — The new teammate — is-g06.u7.l27

Text:

“A neighbourhood garden has twelve plots.”

Correct answer:

“Give them a plot like anyone else…”

Issue: The scenario does not establish that a plot is available.

Fair treatment means applying appropriate and consistent allocation criteria. It does not necessarily mean immediately allocating a scarce resource.

Proposed fix: State that a plot is available or that every applicant is considered using the same fair allocation process.

M93 — Medium — Selection of a helper for younger children lacks adult-supervision context

Location: Page 346 — The new teammate — is-g06.u7.l27

Text:

“Let's pick someone who is patient with the little ones and comes every week.”

Issue: Patience and reliability are relevant qualities. They are insufficient on their own to establish appropriate responsibility for younger children.

The activity should make adult oversight explicit.

Proposed fix:

With the teacher supervising, choose a willing pupil who is patient and reliable to help with the reading activity.

M94 — Medium — Hajj summaries omit important source content and confuse permission with purpose

Location: Pages 350–352 and 355 — Four boxes in a row — is-g06.u7.l28

Text:

“Mention Allah's name on appointed days.”

And:

“Seeking the bounty of your Lord.”

Issue:

Qur'an 22:28 explicitly mentions remembering Allah over animals He has provided.

Qur'an 22:29 also mentions fulfilling vows.

Qur'an 2:200 contains a warning concerning supplication directed exclusively towards worldly benefits.

Qur'an 2:198 permits seeking Allah's bounty, commonly explained in connection with trade. Permission to trade should not be presented as though trade were itself a required purpose of Hajj.

Proposed fix: Restore the relevant source details in simple language and distinguish acts of worship, the benefits of pilgrimage and permitted activities during the pilgrimage.

M95 — Medium — Incorrect general rule about naming hadith collections

Location: Pages 357–358 — Unit 7 investigation, The three-card file — is-g06.u7 investigation

Text:

“A collection is named after the scholar who gathered it.”

Issue: This is true of the common form of the title Sahih al-Bukhari, but is not a universal rule.

For example, Imam Malik's al-Muwatta' has its own title.

Proposed fix:

This collection is commonly named after its compiler, al-Bukhari. Other hadith collections have different naming conventions.

L13 — Low — Gendered sorting label supplies an unintended clue

Location: Pages 357–358 — Unit 7 investigation — is-g06.u7 investigation

Text:

“Her words are reported.”

This option also appears when the person being classified is al-Bukhari.

Issue: The wording is grammatically inappropriate for some of the people being classified and gives learners an irrelevant cue.

Proposed fix: Use neutral category labels:

Spoke the reported words.

Narrated the report.

Compiled the collection.

Unit 8 — What would you leave better?
M96 — Medium — Food-stall assessment omits ingredient and allergy safety

Location: Pages 384–387 — The short cup — is-g06.u8.l30

Text:

“Mystery mix: about a handful.”

Feedback:

“Whose hand? The amount changes with whoever is serving.”

Issue: The label problem is treated exclusively as a quantity issue.

For children buying unfamiliar food, ingredients and potential allergens are also important information. The school-fair setting makes this a practical safeguarding opportunity.

Proposed fix:

The label does not establish the amount or what the food contains. If you are unsure whether a food is safe for you, ask a responsible adult before eating it.

M97 — Medium — Fair trade reduced to transparent price and accurate quantity

Location: Pages 385–386 and 425 — The short cup; Unit 8 summary — is-g06.u8.l30, is-g06.u8 summary

Text:

“An exchange is fair when both sides can answer yes.”

The question concerns receiving what was promised.

Issue: Accurate measurement and honest descriptions are important elements of fair exchange, but they are not sufficient to settle every question of Islamic commercial ethics.

Qur'an 83:1–3 concerns dishonest measurement. Qur'an 4:29 also concerns unjustly consuming wealth and trade by mutual consent.

Proposed fix:

An accurate measure and a clear, honest agreement are important parts of a fair exchange. Other considerations can also affect whether an exchange is fair.

M98 — Medium — Faulty scale example lacks enough information

Location: Page 387 — The short cup — is-g06.u8.l30

Text:

“The scale already shows a weight before anything is put on it.”

Correct classification:

“Short measure.”

Feedback:

“Every buyer pays for a little weight that is not there.”

Issue: The problem does not establish whether the reading is positive, whether the scale will be reset before use or whether the displayed reading determines the price charged.

The scale requires checking, but an actual short measure is not necessarily established.

Proposed fix:

The empty scale shows an extra 20 grams, and the seller charges buyers using that reading without resetting it.

This would support the intended classification.

L14 — Low — Arithmetic result needs more precise wording

Location: Page 391 — The short cup — is-g06.u8.l30

Text:

“Ten full cups were paid for and never given.”

Issue: Forty customers each received three-quarters of a cup. The aggregate shortage equals ten cupfuls.

It does not mean that ten customers received no popcorn.

Proposed fix:

The total amount missing is equivalent to ten full cups.

M99 — Medium — Water-saving project needs additional safety constraints

Location: Pages 395–397 — The dripping tap — is-g06.u8.l31

Text:

“Stand the bucket under the tap to catch the drips.”

And:

“Pour the caught water onto the seedling's dry soil.”

Issue: Asking the caretaker's permission first is appropriate. However, an unattended bucket near a drain or walkway could present a trip hazard, become heavy or collect contaminated water.

The scenario does not specify safe placement, appropriate handling or who is responsible for emptying it.

Proposed fix:

Ask the caretaker to arrange a safe way to collect and reuse suitable water. Help only with a small, safe task that the caretaker approves.

L15 — Low — Clothing guidance may imply expensive or fashionable dress

Location: Page 395 — The dripping tap — is-g06.u8.l31

Text:

“It tells them to dress well at every place of worship.”

Issue: For a child, “dress well” may suggest costly or fashionable clothing.

Qur'an 7:31 concerns appropriate adornment in connection with worship.

Proposed fix:

Wear suitable, modest clothing when worshipping.

Have a qualified reviewer settle the precise wording.

M100 — Medium — Modern projects described as having only one possible defect

Location: Page 398 — The dripping tap — is-g06.u8.l31

Text:

“A modern project can be excellent. It goes wrong only when someone says that the source itself commands it.”

Issue: A modern project can also be unsafe, ineffective, wasteful or poorly designed, even when its religious attribution is accurate.

The word “only” introduces an incorrect general principle.

Proposed fix:

A modern project should be safe, useful and accurately described. One particular mistake is claiming that the religious source directly commands the project.

M101 — Medium — Description of Surah al-Ma'un contradicts its textual content

Location: Page 403 — Two quiet minutes — is-g06.u8.l32

Text:

“It does not describe any group of people.”

Issue: Surah al-Ma'un describes categories of people and conduct, including denial of al-din, neglect of prayer and withholding assistance.

The intended safeguarding message is that learners should not identify or condemn particular classmates. That is different from saying the surah does not describe categories of people.

Proposed fix:

The surah describes patterns of conduct. It does not name individuals in your class, and it is not a tool for judging another person's heart.

M102 — Medium — Swap-shelf solution could exclude the neediest pupils

Location: Pages 410–412 — Unit 8 investigation, The swap shelf plan — is-g06.u8 investigation

Text:

“Take one, leave one. Books and pencils only.”

Issue: The shelf originally allows pupils to take items they need. Requiring an item in exchange could exclude children who have nothing suitable to donate.

This conflicts with the course's repeated principles of dignity, helping those in need and inclusive access.

It also changes the operation of the shelf rather than merely clarifying its label.

Proposed fix:

Take an item you need, within the agreed limits. Leave usable items if you are able to.

The precise policy should be decided by the responsible adult.

M103 — Medium — Plant-care diagnosis and proposed solution unsupported

Location: Pages 411–412 — Unit 8 investigation — is-g06.u8 investigation

Text:

“The sticker says the plant is for everyone, so nobody in particular waters it.”

And:

“Water me on Mondays.”

Issue: Dry soil does not establish why the plant has not been watered or whether anyone is responsible for it.

A weekly watering schedule may also be unsuitable for the type of plant. The proposed tag does not actually assign responsibility to anyone.

Proposed fix:

The plant appears to need attention. Ask the responsible adult who cares for it and agree on a suitable watering schedule and a named responsibility.

H09 — High — Changing-room photography requires an explicit safeguarding prohibition

Location: Page 420 — Unit 8 check, form A, Q5 — is-g06.u8 check A

Text:

“Unless we repaint the whole room and put photos of it online, it does not count.”

The feedback says:

“The next team will sit on a clean bench whether or not anyone posts a photo.”

Issue: The scenario specifically concerns a sports changing room.

The feedback treats sharing photographs as unnecessary for gaining recognition, but fails to address the specific privacy and safeguarding risks of photography in changing facilities used by children.

NSPCC Sport's safeguarding guidance specifically identifies changing-room photography and mobile-device use as presenting significant risks to children.
sport.nspcc.org.uk
+1

The lesson does not directly encourage photographing children. Nevertheless, the missed safeguarding distinction is substantial.

Proposed fix:

Do not photograph or film people in changing areas or share such images. Follow the club's rules and the instructions of responsible adults. You can help with safe, permitted tidying without taking photographs.

L16 — Low — Compost described inaccurately

Location: Page 423 — Unit 8 check, form B, Q4 — is-g06.u8 check B

Text:

“Our compost bin turns fruit peel into soil.”

Issue: Compost is decomposed organic matter that can be added to soil. It is not literally the same thing as soil.

Proposed fix:

Fruit peel breaks down into compost that can enrich the soil.

Course-wide teaching and assessment
M104 — Medium — Source-reading questions frequently assess recall rather than source reading

Locations:

Page 102 — Unit 2 check, form B, Q3 — is-g06.u2 check B

Page 151 — Unit 3 check, form A, Q3 — is-g06.u3 check A

Page 259 — Unit 5 check, form A, Q3 — is-g06.u5 check A

Page 367 — Unit 7 check, form B, Q1 — is-g06.u7 check B

Example:

“The narrator's name follows ‘narrated by’.”

Issue: The relevant source box does not appear within that assessment question.

Several questions described as source-reading tasks primarily require the learner to recall what an earlier lesson said about the source.

That is a legitimate recall exercise, but it is not the same instructional skill as independently examining a source.

Proposed fix: Include short source extracts or clearly accessible source panels in questions labelled Read a source. Require learners to locate the specific words supporting their answers.

M105 — Medium — Assessment distractors and hints frequently make answers too obvious

Locations: Throughout the unit checks, particularly pages 99, 255–256, 256–257, 365 and 367–370.

Examples:

“Only one opening has all three.”

“A real clue has a verse number.”

“Don't bother. The diagram is wrong about everything…”

Issue: Many distractors are exaggerated statements that a pupil can reject without understanding the Islamic teaching.

A substantial proportion of hints effectively identify the answer by its wording or eliminate every distractor.

This is acceptable during supported practice but provides weak evidence of independent understanding in unit checks.

Proposed fix:

Retain easier exercises during the lessons.

Include more plausible misconceptions in the unit checks.

Offer progressively more specific hints rather than immediately revealing the identifying feature.

Include independently attempted questions that require learners to explain their reasoning.

Preserve the distinction between assisted practice and independent assessment.

Part 2 — Doubts requiring verification

These are not included in the confirmed severity counts.

D07 — Medium — Interactive branching outcomes not fully represented in the PDF

Locations:

Page

Record ID

22

is-g06.u1.l2

69

is-g06.u2.l6

114

is-g06.u3.l9

138

is-g06.u3.l12

175

is-g06.u4.l14

192

is-g06.u4.l16

238

is-g06.u5.l19

283

is-g06.u6.l22

343

is-g06.u7.l27

379

is-g06.u8.l29

Example from page 114:

“Back to the choices”

Followed by:

“Ask Salma's family which way they face”

“Any way she likes”

Doubt: These branching activities display one selected branch's outcome, but the other branches appear as selectable labels without their complete expanded outcomes and associated feedback.

Consequently, I cannot establish the accuracy of every possible interactive path from this PDF alone.

Proposed action: Generate a separate exhaustive export containing every branch's questions, outcomes, hints, answers and feedback.

This is a limitation of the review material, not a confirmed defect in the live website.

D08 — Low — Possible time-of-day reference in Qur'an 28:10

Location: Page 255 — Unit 5 investigation — is-g06.u5 investigation

Text:

“No verse mentions the time of day.”

Doubt: Qur'an 28:10 begins with the Arabic expression wa-asbaha. It can be understood in the sense of becoming, while some translators explicitly introduce a reference to the morning.
IslamAwakened

I would not independently settle which nuance is intended here without a qualified Arabic and tafsir reviewer.

The proposed learner inference that the entire event happened at night remains unsupported.

Proposed fix:

These verses do not establish that all the events happened at night.

This avoids the disputed linguistic assertion while preserving the exercise's intended lesson.

Part 3 — Combined review status

The two reviews now produce the following register:

Severity

Previous review

This review

Combined confirmed

Critical

0

0

0

High

4

5

9

Medium

40

65

105

Low

8

8

16

Confirmed findings

52

78

130

Outstanding doubts

6

2

8

Total items

58

80

138

Priorities before human review

I recommend addressing the nine high-severity findings first, followed by a dedicated consistency pass over the corrected assessment keys.

Three broader concerns recur throughout the course:

Source fidelity: The course teaches careful attribution but sometimes violates its own evidential standards.

Religious precision: Several plain-English explanations simplify legitimate Islamic concepts beyond what the underlying sources establish.

Assessment validity: Some questions reward recognizing the intended answer rather than demonstrating the stated learning objective.

The course needs qualified Sunni scholarly review, an experienced primary or middle-school teacher's review, and a child-safeguarding review. These are separate responsibilities. This AI review does not replace any of them.

Part 4 — Exact page coverage

The following requested pages have now been read in detail in this continuation:

Page 9

Page 19

Pages 21–36

Pages 38–118

Pages 128–162

Pages 172–182

Pages 185–199

Pages 201–347

Pages 350–387

Pages 390–404

Pages 409–418

Pages 420–421

Pages 423–427

PDF textual review coverage
448 / 448
100% of pages

Previous review: 71 pages

Continuation: 377 pages

Unread PDF pages: 0

Outstanding: Interactive branches not fully exported, independent verification of Arabic rendering, and the eight outstanding doubts from both reviews.

All requested pages have now received a detailed textual review. I grouped repeated occurrences of the same underlying defect rather than artificially increasing the number of findings.

I have not performed a pixel-by-pixel visual inspection, independently authenticated every source edition or tested every live interaction. No assertion of religious accuracy or publication approval should be inferred from the completion of this review.

Final recommendation: FIX — do not publish the course in its present form.

---

## Supplement: the 11 branching activities, with every branch (16 December 2026)

Why: ChatGPT's doubt D07 said that several branching activities show only one branch's outcome in
the review PDF. Every branching activity was exported from the course records, after the revision,
with every choice, outcome and follow-up question (686 lines of plain text), and attached in the
same chat. The answer, as returned (the summary tables are written here as lines; citation chips of
the chat window, such as "quran.com +1", are left as they appeared):

Branching activities — supplementary review

Severity / New findings: Critical 0 · High 2 · Medium 13 · Low 5 · Total 20

I read the entire 686-line branches-supplement.txt file, including:

All 11 branching activities.

All 44 choices and their outcomes.

All 32 multiple-choice questions, including their 32 correct answers and 64 distractors.

All 11 sorting exercises.

The sequencing exercise.

Every feedback panel, hint, instruction and explanation.

The findings below relate exclusively to the supplied revised branching activities. Numbering continues from the previous review.

Activity 1 — The missing box

Record: is-g06.u1.l1

M106 — Medium — Assuming intentions and beliefs without evidence

Location: Choices 1 and 2, follow-up feedback.

Exact words:

The people who already read it still believe it.

Your friend reported what they saw and then added a guess. That is a mistake, not a lie.

Problem: An activity specifically teaching children to distinguish evidence from assumptions makes unsupported assertions about what other people believe and whether another person knowingly misled them.

The dated note establishes that the box was moved. It does not establish the intentions of the person who circulated the allegation.

Proposed fix:

“Some people who already read it may still believe it.”

“The photo was real, but the claim added to it was unverified. The note does not tell us that your friend deliberately lied.”

This models the evidential caution the activity is teaching.

Activity 2 — The nickname

Record: is-g06.u1.l2

M107 — Medium — Insufficient guidance for responding to ongoing cyberbullying

Location: Choices 1–4.

Exact words:

When Dani opens the chat, there are twelve laughing faces under the nickname.

Remove your reaction and message Dani privately: "That was unkind of me. I'm sorry."

Now go back to the choices. Which one gives Dani help without an audience?

Problem: The scenario involves collective online humiliation, but none of the branches explicitly advises the learner to seek help from a trusted adult if the bullying continues.

Apologising privately and offering academic help are appropriate responses, but they do not necessarily stop ongoing bullying.

UNICEF's cyberbullying guidance recommends supporting the person affected and helping them seek assistance from a trusted adult. UNICEF

Proposed fix: Add reinforcing feedback accessible from every branch:

If the nickname keeps being used or Dani feels unsafe, ask a trusted adult for help. You do not have to stop bullying on your own. You can support Dani without repeating the nickname.

This is a confirmed omission in the branching material, not a claim that the wider lesson contains no safeguarding guidance.

L17 — Low — Unnecessarily deterministic and guilt-inducing feedback

Location: Choice 1, third answer's feedback.

Exact words:

They might. Dani will not, and Dani reads aloud again tomorrow. One private sentence costs you very little.

Problem: The feedback assumes how long Dani will remember the incident and minimises how difficult apologising can feel to an anxious child.

Proposed fix:

They might forget, but Dani may still feel hurt or worried about tomorrow. A short, sincere apology can help, even if saying sorry feels difficult.

Activity 3 — Four lines, no picture

Record: is-g06.u2.l6

M108 — Medium — Overstating what Surah al-Ikhlas explicitly says

Location: Choice 1, correct and third-answer feedback; Choice 4, third-answer feedback.

Exact words:

A drawing is a likeness. The fourth line says there is no likeness to draw.

But it says nothing is comparable to Allah, and a drawing claims to be comparable.

Imagining is exactly what the fourth line stops.

Problem: The intended teaching—that Muslims should not attempt to depict Allah—is consistent with mainstream Sunni belief. However, the explanations go further than the Qur'anic wording.

Not every drawing claims to represent a likeness. A decorative geometric pattern, for example, need not represent anything. Furthermore, Qur'an 112:4 denies that anything is comparable to Allah; it is not an explicit instruction concerning drawing or a general prohibition on imagination.

Qur'an 42:11 likewise affirms Allah's incomparability. Quran.com +1

Proposed fix:

The fourth verse teaches that nothing is comparable to Allah. A picture intended to show what Allah looks like would give people a likeness that the Qur'an does not give us. Muslims therefore do not try to depict Allah.

Replace the statement about imagining with:

Do not invent descriptions of Allah's appearance. Keep this poster to what the surah teaches.

L18 — Low — Confusing the number of verses with the number of statements

Location: Choice 4, follow-up question and correct-answer feedback.

Exact words:

How many statements about Allah does the surah give the group to put on the poster?

Yes. Four lines, four statements.

Problem: Surah al-Ikhlas contains four verses, but individual verses can contain more than one proposition. The third verse, for example, affirms both that Allah does not beget and that He was not begotten.

The intended answer is understandable, but the question equates verses with individual statements unnecessarily.

Proposed fix:

How many verses does Surah al-Ikhlas contain?

Alternatively:

How many lines will the poster have if the group writes one summary for each verse?

Activity 4 — Three towns, one direction

Record: is-g06.u3.l9

H10 — High — Incorrect sorting answer about the direction of prayer

Location: Choice 4, sorting exercise; related feedback in Choice 3.

Exact words:

When a person travels to a new town, what changes and what stays the same?

The compass direction they face in prayer. => Changes

The wall of the room that they face. => Changes

Every room is built differently.

Choice 3 also states:

From a new town the same place lies a different way.

Problem: Travelling to a new town does not necessarily change the compass bearing toward Makkah. Two towns can have the same bearing toward the Ka'bah.

Similarly, rooms in different towns may have walls facing the same directions.

The sorting exercise marks these possible changes as inevitable changes. Its general wording makes its answer key incorrect.

Proposed fix: Restrict the exercise to the illustrated journey:

When Aya travels from River Town to Harbour Town in our diagram, what changes and what stays the same?

For a general exercise, use three categories:

Must change.

May change.

Stays the same.

The compass bearing and the wall faced belong under “May change.”

M109 — Medium — Failure to qualify the general rule about facing the qiblah

Location: Choice 3, correct and incorrect-answer feedback.

Exact words:

The direction applies in every place.

Wherever a person is, there is a direction to turn toward.

Problem: There is normally a qiblah to determine, and the instruction is appropriate for Aya's circumstances. However, the feedback does not distinguish the ordinary requirement for obligatory prayer from recognised exceptions.

Sahih al-Bukhari 400 and 1098 report the Prophet [honorific sign] performing voluntary prayers while travelling on his mount without maintaining the qiblah direction. There are also recognised accommodations in circumstances of inability. sunnah.com +1

Proposed fix:

For ordinary obligatory prayer, Muslims face the qiblah when they are able. Aya is visiting a home, so she should find the direction from Harbour Town. Islamic scholars explain exceptions for particular circumstances.

No detailed ruling is necessary for this age group.

Activity 5 — A chair if you need it

Record: is-g06.u3.l12

M110 — Medium — Applying the standing requirement too broadly

Location: Choice 3, correct-answer feedback.

Exact words:

Standing comes first. If that is not possible, sitting. If that is not possible, lying on the side.

Problem: This accurately reflects the sequence taught in the report narrated by Imran ibn Husayn in Sahih al-Bukhari 1117.

However, the feedback presents the instruction as a general rule for all prayer without distinguishing obligatory prayer from voluntary prayer. Mainstream Sunni jurisprudence permits voluntary prayer while seated even in circumstances where a person is capable of standing. See Sahih Muslim 735a and its chapter on voluntary prayer. sunnah.com +1

Proposed fix:

In obligatory prayer, a person normally stands if able. This report explains how someone who cannot stand can pray sitting, and how someone who cannot sit can pray lying down. Voluntary prayers have some different rules.

Retain the existing acknowledgement of differences between Sunni schools.

Activity 6 — Three homes, one evening

Record: is-g06.u4.l14

M111 — Medium — Insufficient qualification of the travel exemption from fasting

Location: Choices 1 and 4.

Exact words:

The verse names someone on a journey and speaks of other days. That isn't cheating.

The verse itself gives the traveller other days.

Problem: The teaching against judging another person's fasting is appropriate. However, the wording risks suggesting that every journey, irrespective of its circumstances, qualifies for the fasting exemption.

Qur'an 2:184–185 establishes the exemption for travellers. Sunni jurists discuss the conditions under which the concession applies, including differences concerning distance, duration and timing. quran.com +2

The supplement does not establish whether the uncle's journey has already been described as qualifying elsewhere in the lesson. The feedback should nevertheless avoid an unrestricted generalisation.

Proposed fix:

The Qur'an allows people on qualifying journeys to make up missed fasts on other days. Sunni scholars explain which journeys qualify. We do not know everything about Budi's uncle's situation, so we should not accuse him of cheating.

M112 — Medium — Incomplete explanation of illness and making up missed fasts

Location: Choice 4, sorting exercise, first statement.

Exact words:

Someone who is ill fasts the same number of other days. => In the verse

The verse says this. It does not go through every kind of illness: scholars explain the details.

Problem: The classification reflects the general wording of Qur'an 2:185, so I would not mark the answer key itself wrong.

However, as a teaching statement, it remains incomplete. People whose illness permanently prevents fasting do not necessarily have to make up those days later.

This is particularly important because the preceding branch concerns an ill grandmother. A child could reasonably conclude that she must eventually fast every missed day, whatever her condition.

Qur'an 2:184–185, the explanation of Ibn Abbas recorded in Sahih al-Bukhari 4505, and mainstream Sunni scholarship distinguish circumstances of temporary and enduring inability. quran.com +2

Proposed fix:

The verse speaks of making up missed days. Scholars explain that temporary illness and lasting inability to fast are treated differently. In some circumstances, feeding a person in need may apply instead. Adults should seek medical advice and guidance from a qualified scholar.

Do not ask learners to determine which exemption applies to themselves or another person.

Activity 7 — Two notices

Record: is-g06.u4.l16

M113 — Medium — Incomplete teaching about public charity and showing off

Location: Choice 2, correct answer and feedback.

Exact words:

Qur'an 2:271 calls open giving good. Draft B tells people what was done, and it embarrasses nobody.

Being public is not the fault. Hurting or shaming someone is. And nobody can see why another person gave.

Problem: The first statement is correct, but two important qualifications are missing:

Qur'an 2:271 also teaches that concealing charity given to poor people is better.

Qur'an 2:264 explicitly warns against giving for the purpose of being seen by others, in addition to reminding people of favours and causing hurt.

The feedback could leave children thinking that public charity is unobjectionable whenever nobody is embarrassed, regardless of the giver's intention. quran.com +1

Publishing an anonymised collection report is also different from publicly identifying individual acts of giving.

Proposed fix:

Giving openly can be good, and the Qur'an also praises giving privately to people in need. Giving to gain praise is not the same as giving sincerely. Draft B reports what happened to the shared money without identifying either the donors or the people helped. We should not guess anyone's intentions.

L19 — Low — Overpromising that transparency prevents rumours

Location: Choice 3, follow-up question.

Exact words:

What would have prevented the rumour without naming anyone?

Problem: A transparent financial report may reduce rumours, but it cannot guarantee that rumours will not arise.

The distinction matters because this course teaches careful evaluation of evidence and claims.

Proposed fix:

What could have helped prevent the rumour without naming anyone?

Activity 8 — At the water of Midian

Record: is-g06.u5.l19

M114 — Medium — Encouraging an insufficiently supported inference about Prophet Musa's intentions

Location: Choice 2, sorting exercise, final item.

Exact words:

He did not want a reward. => I infer

The passage reports no request to the women for payment. What he wanted is not stated, so this is an inference.

A good caption can use an inference. It just has to say so.

Problem: The absence of a reported request for payment does not establish that Prophet Musa had no desire or expectation of a reward.

Qur'an 28:24 reports his help and subsequent supplication to Allah. Verse 25 reports the father's invitation to reward him for watering the animals. Neither verse establishes the specific internal intention asserted in the exercise. quran.com +1

More broadly, labelling something an inference does not automatically make it a well-supported inference.

Proposed fix: Replace this sorting item with:

He helped the women without asking them for payment in the account we have read.

Or introduce a third category:

The passage says.

A reasonable inference.

Not enough evidence to decide.

“He did not want a reward” should belong in the third category.

L20 — Low — Ambiguity between supplication and formal prayer

Location: Choices 2 and 4.

Exact words:

He turned aside into the shade and prayed.

He turns aside into the shade and prays.

Problem: The English word “prayed” is not incorrect. However, children who have recently studied salah may understand it to mean that Musa performed a formal ritual prayer.

Qur'an 28:24 records a supplication addressed to Allah. quran.com

Proposed fix:

He turned aside into the shade and made a du'a, asking Allah for what he needed.

Activity 9 — The shared tap

Record: is-g06.u6.l22

M115 — Medium — Insufficient distinction between envy and a legitimate need

Location: Choice 2, follow-up question, correct answer and feedback.

Exact words:

They got new letterboxes and ours are rusty.

Feeling no wish for what the newcomers were given.

The neighbour's trouble is narrower: wanting what someone else was given.

Problem: Wanting a working letterbox is not necessarily envy or resentment. A person may legitimately request repairs while being entirely happy that another family received new equipment.

Qur'an 59:9 praises the people of Madinah for their attitude towards what the emigrants received and for their generosity. The course should distinguish resentment of others receiving benefits from expressing an ordinary need of one's own. quran.com

Proposed fix: Make the neighbour's problematic attitude explicit:

Why should the newcomers get anything new? I wish they had not been given those letterboxes.

Then explain:

We can ask for something we need without resenting another person's good fortune.

M116 — Medium — Unclear limits on voluntary sacrifice involving essential resources

Location: Choice 3, outcome and correct-answer feedback.

Exact words:

For one week the ten families wait until the newcomers have filled their buckets.

They chose it, and it cost them the best hours of the day.

Nobody can order another family to do this. The equal plan is a fair welcome too. This one goes further.

Problem: The activity correctly distinguishes freely chosen generosity from compulsory sacrifice. However, it does not establish whether the original ten families can still obtain sufficient water safely.

Earlier, the same activity correctly rejects a plan requiring newcomers to fetch water in darkness. The preferred example of generosity should not leave open the possibility that the original families must now do the same.

An eleven-year-old should not infer that sacrificing essential needs is automatically better than fair sharing.

Proposed fix:

All sixteen families still receive enough water during safe daylight hours. For one week, the original ten families voluntarily give the newcomers the more convenient times.

Add:

Generosity can mean giving up convenience. Nobody needs to put themselves or others in danger to prove that they are generous.

Activity 10 — The new teammate

Record: is-g06.u7.l27

L21 — Low — Overgeneralising the wording of Qur'an 49:13

Location: Choice 1, correct answer.

Exact words:

That differences are there so that people may know one another.

Problem: Qur'an 49:13 specifically connects the creation of peoples and tribes with knowing one another. The course's paraphrase extends this purpose to differences in general.

The accompanying hint is more precise than the answer itself. quran.com

Proposed fix:

Allah made people into different peoples and tribes so that they may know one another.

M117 — Medium — Risk of making belonging dependent on usefulness

Location: Choices 2, 3 and 4.

Exact words:

She was asked, and she was given a job the team needed.

Nobody got to know her and nobody needed her.

Which one looks at what Yusra does?

Problem: Meaningful participation is an excellent teaching objective. However, the combined wording risks suggesting that a child belongs because other people find that child useful.

This is especially problematic for learners with disabilities, language difficulties, anxiety or limited confidence in group activities.

The phrase “nobody needed her” is particularly unfortunate in teaching material intended for eleven-year-olds.

Proposed fix:

Replace the Choice 3 feedback with:

Nobody made an effort to get to know her or gave her a fair opportunity to take part. She deserved to belong whether or not she could contribute in the same way as everyone else.

Replace the final question with:

Which choice welcomes Yusra and gives her a genuine opportunity to participate?

Activity 11 — The line call

Record: is-g06.u8.l29

M118 — Medium — Contradictory description of the witnesses

Location: Choice 1 outcome and Choice 3 correct answer and feedback.

Exact words:

Choice 1:

Jon's team saw where the ball landed.

Choice 3:

It kept you comfortable, and left Jon's team without the true call that only you could give.

Staying silent is also a choice.

Problem: The first branch establishes that members of Jon's team saw the ball land. The third branch subsequently implies that only the learner could provide a truthful account.

The distinction should be between an independent or designated referee's decision and the observations of other witnesses.

Additionally, saying “I didn't see it” when one did see it is not simply remaining silent. It is making a false statement.

Proposed fix:

You falsely said that you had not seen the ball. Jon's team needed a fair decision from you as the person making the call. Instead, the disagreement was left unresolved.

H11 — High — Incorrect sorting key conflating events with rules

Location: Choice 4, sorting exercise.

Exact words:

Some are about what happened. Some are about who is involved.

Sort into: About what happened | About who is involved

The rule says a ball that lands outside the line is out. => About what happened

A rule that both teams agreed on before the game is part of what happened.

Problem: A rule is not an event. It is a standard used to decide the significance of an event.

Neither of the offered categories accurately describes the rule itself.

Furthermore, another sorting item contains a factual observation mixed with an irrelevant personal consideration:

Mina's team is losing, and a point would cheer her up.

The first part is a fact about the game. The second is a consideration about Mina's feelings. Combining them makes the sorting less precise.

The intended skill is distinguishing relevant grounds for a fair decision from irrelevant personal preferences, but that is not what the existing category labels say.

Proposed fix: Replace the sorting categories with:

Relevant to deciding the call | Not relevant to deciding the call

The ball landed outside the line. | Mina is my closest friend.

The agreed rule says that a ball landing outside the line is out. | I hardly know Jon.

| I want to cheer Mina up.

Replace the concluding feedback with:

A fair call uses the relevant facts and the agreed rules, not personal friendships or preferences.

Review completion

Review component / Checked: Branching activities 11/11 · Choices and outcomes 44/44 · Multiple-choice questions 32/32 · Correct multiple-choice answers 32/32 · Distractors and their feedback 64/64 · Sorting exercises 11/11 · Sequencing exercises 1/1 · Entire supplied text file 686/686 lines

All 11 activities have now been read in full detail. No portion of the supplied file remains unread.

The missing branching content underlying doubt D07 has now been supplied and reviewed. The 20 findings above replace the uncertainty about that previously inaccessible content with specific, actionable observations.

My review is of the exported course records dated 16 December 2026, not the live website's technical implementation. I am not approving the course or certifying its religious accuracy. The religious explanations and safeguarding material still require review by qualified human reviewers before publication.

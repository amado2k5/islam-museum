# ChatGPT's review of Arabic 6 (ar-g06), 16 December 2026

An AI review, not a review by a person. ChatGPT was asked not to approve the course, and did not.

- Reviewer: ChatGPT (OpenAI), in the founder's own Chrome; the model shown was "6.2 Sol High".
- One chat in the founder's account, 16 December 2026 (its address is private and is not recorded here).
- Review copy: the whole course as one PDF of 357 pages (`school/tools/review-pdf.mjs`; never committed).
- Two passes: pages 1 to 120, then, asked for the rest, pages 121 to 357. It said: "357 of 357 pages read in full".
- The request is in `review-log.json` (`request`).
- Below are both answers as the page gave them (tables flattened to lines). Honorific signs and Arabic script are
  replaced by a marker.

---
## First pass (pages 1 to 120)

Severity

Confirmed findings

Critical

0

High

2

Medium

20

Low

6

Total

28

Additional doubts requiring verification

3

Arabic Grade 6 — ar-g06 review

Review scope: PDF pages 1–120, covering the course introduction, adults' guide, Units 1–3, Lessons 1–12, investigations, summaries and both assessment forms for each of those units.

I reviewed these pages sequentially, including the hints, model answers and feedback, and examined the Arabic on the rendered pages rather than relying on the potentially scrambled PDF extraction.

This is a partial review. The findings below do not cover the remaining 237 pages. Repeated instances of the same underlying defect are grouped under one ID.

1. Confirmed high-severity findings
C-H01 — High: Incorrect explanation of a verb ending

Location: Page 73, ar-g06.u2 check A, Question 5.

Words at fault: “An a at the end makes the past.”

Evidence: Changing [Arabic script removed] (yadkhulu) to [Arabic script removed] (yadkhula) does not make it a past-tense verb. The latter is a valid subjunctive form, for example in [Arabic script removed] , meaning that he will not enter. The past form is [Arabic script removed] . The feedback teaches a substantially incorrect grammatical rule, although the marked correct answer is itself correct.
institutes.abu.edu.ng

Proposed fix: “Changing only the final vowel does not make the verb past tense. To say ‘I enter’, change the beginning to [Arabic script removed] : [Arabic script removed] .”

C-H02 — High: Incorrect restriction of future meaning to verbs beginning with sa-

Locations:

Pages 75–76, ar-g06.u2 check B.

Pages 101–104, ar-g06.u3.l12.

Pages 108–109, ar-g06.u3 investigation.

Page 116, ar-g06.u3 check B.

Words at fault:

“Every verb about later should begin with sa-.”

“This is they enter, now. It has no sa-.”

“Without sa-, this would be about now.”

Evidence: The Arabic imperfect can express future time without [Arabic script removed] or [Arabic script removed] when the context establishes futurity. For example, [Arabic script removed] can correctly mean “We will enter the museum tomorrow.”
Elon.io

Assessment defect: On page 109, the question occurs within an activity about tomorrow. Both [Arabic script removed] and, in an appropriate future context, [Arabic script removed] can express “they will enter.” Rejecting the latter on the grounds that it necessarily means now is incorrect.

Proposed fix: Teach [Arabic script removed] as one way to make future meaning explicit. Change the question to “Which form uses the future marker sa- to say ‘they will enter’?” Amend the feedback throughout.

2. Confirmed medium-severity findings
C-M01 — Medium: Overgeneralisation of past and present verb formation

Locations: Pages 46–48, ar-g06.u2.l5; page 68, ar-g06.u2 investigation; pages 79–80, ar-g06.u2 summary.

Words at fault: “The past form ends in a”; “The present form begins with ya and ends in u”; “A past verb … has no letter at the front.”

Evidence: These descriptions are appropriate for the selected regular third-person masculine singular examples, not general rules for Arabic verbs. Other imperfect forms have different vowels and endings. A past verb lacks an imperfect personal prefix; it does not lack an initial letter.

Proposed fix: Explicitly limit the explanation to the regular verb forms being studied. Replace “has no letter at the front” with “does not have the present-tense personal prefix.”

C-M02 — Medium: Transliteration systematically conceals long vowels

Locations: Pages 15–19, ar-g06.u1.l2; pages 26–34, ar-g06.u1.l4 and investigation; subsequent lessons and summaries through page 120.

Words at fault: babun, shubbakun, kabirun, maktubun, kitabun, taktubina, taktubuna.

Evidence: The course explicitly teaches vowel length as significant but its transliteration systematically removes that distinction.

Arabic

Existing transliteration

Suggested transliteration

[Arabic script removed] babun

bābun

[Arabic script removed] shubbakun

shubbākun

[Arabic script removed] kabirun

kabīrun

[Arabic script removed] maktubun

maktūbun

[Arabic script removed] kitabun

kitābun

[Arabic script removed] taktubina

taktubīna

[Arabic script removed] taktubuna

taktubūna

- Proposed fix: Use ā, ī and ū consistently, or the accessible alternatives aa, ii and uu. This is especially important because the course has no recordings.

C-M03 — Medium: Transliteration merges distinct Arabic consonants

Locations: Page 22, ar-g06.u1.l3; pages 27–33, ar-g06.u1.l4 and investigation; pages 37–38, ar-g06.u1 check A; pages 53–54, ar-g06.u2.l6; subsequent examples.

Words at fault: “Arabic has heavier kinds of s, d, t and z, which we write the same way.”

Evidence: Arabic distinguishes [Arabic script removed] from [Arabic script removed] , [Arabic script removed] from [Arabic script removed] , [Arabic script removed] from [Arabic script removed] , [Arabic script removed] from [Arabic script removed] , and [Arabic script removed] from [Arabic script removed] . The transliteration also fails to distinguish [Arabic script removed] from [Arabic script removed] .

Examples:

Arabic

Existing

Suggested

[Arabic script removed] nazara

naẓara

[Arabic script removed] suratun

ṣūratun

[Arabic script removed] tawilatun

ṭāwilatun

[Arabic script removed] misbahun

miṣbāḥun

[Arabic script removed] qa'atun

qāʿatun

[Arabic script removed] aqra'u

ʾaqraʾu

[Arabic script removed] mathafun

matḥafun

The final example is particularly problematic because th elsewhere represents [Arabic script removed] , whereas [Arabic script removed] contains the two separate consonants [Arabic script removed] and [Arabic script removed] .

- Proposed fix: Introduce a consistent child-friendly transliteration key. Show the actual Arabic letters in the sun-letter list rather than relying exclusively on ambiguous Latin equivalents.

C-M04 — Medium: Case endings are used extensively without adequate explanation

Locations: Page 11, ar-g06.u1.l1; pages 22–24, ar-g06.u1.l3; pages 27–34, ar-g06.u1.l4 and investigation; pages 53–54 and 68–70, Unit 2.

Words at fault: “You do not need to learn the ending now,” followed by unexplained changes between -un, -u, -a and -i.

Evidence: The course expects learners to produce and read fully inflected phrases but does not give them enough information to understand why the same word changes ending.

[Arabic script removed] — [Arabic script removed] — [Arabic script removed] — [Arabic script removed] - Proposed fix: Add a short explanation of tanwīn, definiteness, direct objects, endings after prepositions and pronunciation at a pause. A full technical treatment of iʿrāb is unnecessary at this age, but learners need enough explanation to understand the supplied forms.

C-M05 — Medium: Pronunciation of the definite article in connected speech

Locations: Pages 22–24, ar-g06.u1.l3; pages 35–36, ar-g06.u1 check A; pages 53–54, ar-g06.u2.l6; page 83, ar-g06.u3.l9.

Words at fault: “The a of al- stays.”

Evidence: This applies when the article begins an utterance. In connected speech, its initial vowel is normally elided when preceded by a vowel. Word-by-word transliteration is acceptable as a teaching aid, but it is not an exact representation of connected pronunciation.
arabicwithoutwalls.ucdavis.edu

Proposed fix: Explain that the initial vowel is heard when starting with the word, but may disappear when joining it to the preceding word. Clearly distinguish word-by-word reading from connected speech.

C-M06 — Medium: Demonstrative rules omit the singular limitation

Locations: Pages 27–30, ar-g06.u1.l4; page 39, ar-g06.u1 check B; pages 43–44, ar-g06.u1 summary.

Words at fault: “Masculine means the word group that takes hadha for this”; “Feminine means the word group that takes hadhihi for this.”

Evidence: [Arabic script removed] and [Arabic script removed] are not general definitions of masculine and feminine nouns. Arabic has additional demonstrative forms, including dual forms, and nonhuman plurals normally take feminine singular agreement.

Proposed fix: State that these are the two forms being learned for identifying one nearby object. A complete demonstrative paradigm need not be taught.

C-M07 — Medium: The association between verb prefixes and persons is insufficiently qualified

Locations: Page 45, ar-g06.u2; pages 52, 58 and 63, Lessons 6–8; pages 79–80, ar-g06.u2 summary.

Words at fault: “The front tells who is acting”; “ta- means the prefix for you, spoken to one person.”

Evidence: [Arabic script removed] can mean either “you write” to one male or “she writes.” The course eventually acknowledges this, but its earlier rule and glossary imply a unique association between prefix and person. Different verb forms can also have different prefix vowels.

Proposed fix: Use “The beginning and ending give clues about who is acting; sometimes the surrounding words tell us which meaning is intended.” Qualify the prefix vowels as those of the verbs taught here.

C-M08 — Medium: Plural verb teaching omits the Arabic dual

Locations: Page 81, ar-g06.u3; pages 82–87, ar-g06.u3.l9; pages 88–93, ar-g06.u3.l10; page 111, ar-g06.u3 check A; pages 119–120, summary.

Words at fault: “To a group … ta- and -una”; “The ending tells you one or many.”

Evidence: Arabic distinguishes two people from a plural group. Two people addressed together take forms such as [Arabic script removed] . The taught masculine and mixed-group plural forms are for three or more.

Proposed fix: State “three or more boys or men, or a mixed group of three or more.” Briefly mention the dual without requiring learners to memorise it.

The existing exclusion of all-female groups is appropriate and should remain.

C-M09 — Medium: Unclear instructions for constructing verb endings

Locations: Pages 57–59, ar-g06.u2.l7; pages 82–85, ar-g06.u3.l9.

Words at fault: “Adds ina at the end”; “the ending -una is added”; “Only the start and the end change.”

Evidence: Literally adding -īna to taktubu produces an incorrect form. The final -u is replaced by -īna. Likewise, taktubūna replaces the singular ending rather than appending to the whole singular word. When changing second-person singular to second-person plural, the prefix remains the same.

Proposed fix: Demonstrate the changes explicitly:

taktub-u → taktub-īna

taktub-u → taktub-ūna

C-M10 — Medium: Insufficient Arabic-script prerequisites

Locations: Pages 3 and 6, ar-g06 and adults' guide; pages 8–14, ar-g06.u1 and ar-g06.u1.l1.

Words at fault: “It helps to know the Arabic alphabet”; “You can start here. No other course needed.”

Evidence: Learners without prior alphabet knowledge are expected to identify connected Arabic letters, consonants and vowel marks. The reviewed introductory material does not teach the alphabet and its connected shapes adequately.

Proposed fix: State that basic recognition of Arabic letters is a prerequisite, or provide an introductory alphabet and letter-joining activity.

C-M11 — Medium: Unrestricted learning order conflicts with lesson dependencies

Locations: Page 3, ar-g06; pages 8, 45 and 81, unit introductions.

Words at fault: “Take them in any order.”

Evidence: The first three units build progressively. Unit 3 assumes the singular verb forms from Unit 2, which in turn assumes knowledge of script and vowel marks from Unit 1.

Proposed fix: Keep every lesson accessible, but recommend the numbered order for beginners. Allow experienced learners to skip material they already know.

C-M12 — Medium: Reading assessments can be completed without reading Arabic

Locations: Pages 29–34, Unit 1 Lesson 4 and investigation; pages 39–44, check B and summary; pages 60–70, Unit 2 lessons and investigation; pages 71–80, checks and summary.

Words at fault: Instructions to write or identify forms entirely in Latin letters, including the six museum labels.

Evidence: A learner can demonstrate grammatical recognition through transliteration while being unable to recognise the corresponding Arabic words. This does not adequately assess the stated Arabic-reading objective.

Proposed fix: Retain transliteration as scaffolding, but include some Arabic-only recognition questions with optional transliteration hints. Require at least a small amount of Arabic-script reading in each relevant investigation.

C-M13 — Medium: Formatting gives away a correct answer

Location: Page 54, ar-g06.u2.l6, Step 4.

Words at fault: The correct answer [Arabic script removed] is displayed in Arabic with transliteration, whereas the competing answers are displayed only in Latin letters.

Evidence: A learner can identify the correct answer from its unique formatting without understanding person prefixes.

Proposed fix: Present all options using the same combination of Arabic script and transliteration.

C-M14 — Medium: Pronunciation objectives cannot be independently verified

Locations: Pages 15–19, ar-g06.u1.l2; pages 21–25, ar-g06.u1.l3; pages 53–56, ar-g06.u2.l6; pages 82–99, Unit 3.

Words at fault: “Ask what you hear”; “Listen to the very first sound”; instructions to read aloud and check the resulting sound.

Evidence: There is no audio model, and the transliteration omits important phonetic distinctions. A child can repeatedly pronounce a word incorrectly without knowing it. The adults' guide acknowledges this limitation, but the learner-facing objectives do not consistently distinguish knowledge of a pronunciation rule from successful pronunciation.

Proposed fix: Separate independent written recognition from adult-verified pronunciation. Ideally, provide reviewed recordings in a future edition.

C-M15 — Medium: Insufficient child-facing safeguarding around fluent speakers

Locations: Page 3, ar-g06; pages 25, 30, 32, 56, 61, 67, 83, 87, 93 and 99, lesson activities; Qur'anic source blocks on pages 36, 40, 72, 76, 112 and 116.

Words at fault: “Ask a teacher or a fluent speaker”; “Ask someone who recites well.”

Evidence: These are open-ended instructions addressed to children aged 11–12. The adults' guide correctly prohibits sending children to guide strangers, but children themselves also need clear boundaries when seeking language or recitation assistance.

Proposed fix: “Ask a parent, carer, teacher or another trusted adult approved by your parent or carer. Do not contact strangers online or send them recordings or personal information.”

C-M16 — Medium: Inconsistent diary investigation requirements

Locations: Pages 68–70, ar-g06.u2 investigation.

Words at fault: “At the end, you may add a line about someone else,” followed by a mandatory requirement for one additional line.

Evidence: It is unclear whether the finished diary must contain five or six lines. The rubric also says every line begins with a-, although a grammatically valid line could begin with the optional pronoun [Arabic script removed] .

Proposed fix: Require five first-person sentences and one third-person sentence consistently. Say “The verb in each first-person sentence begins with a-,” rather than requiring the whole sentence to begin with that prefix.

C-M17 — Medium: Assessment introduces an untaught past-tense ending

Location: Page 102, ar-g06.u3.l12, Step 3.

Words at fault: [Arabic script removed] (katabtu), classified as past.

Evidence: The Arabic form and answer are correct. However, the previous lessons primarily teach the third-person masculine singular past and do not adequately introduce the first-person past ending -tu before testing it.

Proposed fix: Introduce [Arabic script removed] , meaning “I wrote,” before the sorting exercise, or replace it with a previously taught past form.

C-M18 — Medium: Some questions labelled as source reading do not assess reading the source

Locations: Page 72, ar-g06.u2 check A; page 76, ar-g06.u2 check B; page 112, ar-g06.u3 check A; page 116, ar-g06.u3 check B.

Words at fault: “Read a source.”

Evidence: The correct answers can be selected solely from the English prompt and the ordinary grammar rule. Learners do not need to identify or read an Arabic word from the displayed Qur'anic verse.

Proposed fix: Either rename the question “Apply a grammar rule using a word mentioned in the verse,” or ask learners to locate an actual target word in the verse before applying the rule.

C-M19 — Medium: Weak-verb construction activity omits essential vowel information

Location: Page 99, ar-g06.u3.l11, offline activity.

Words at fault: “Write w, q and f on three small squares … take the w square away and put a square marked ‘a’ in front. Read the new word … aqifu.”

Evidence: The supplied cards produce a-q-f, not the complete vocalised form aqifu. They do not explain where the short i and final u come from.

Proposed fix: Include separate vowel cards or label the remaining stem qif. Explicitly construct [Arabic script removed] + [Arabic script removed] and [Arabic script removed] + [Arabic script removed] .

C-M20 — Medium: Qur'anic and modern standard orthography need clearer differentiation

Locations: Pages 36 and 72, Qur'an 96:4; pages 76 and 112, Qur'an 2:2; page 116, Qur'an 96:4; respective unit check records.

Words at fault: Presentation of unchanged Uthmani Qur'anic text alongside lessons teaching ordinary modern Arabic spelling, without adequate explanation of the visual differences.

Evidence: The Qur'anic text contains orthographic features that a beginner may not have encountered in conventional MSA writing, including additional signs and historical spelling conventions.

Proposed fix: Preserve the Qur'anic text unchanged. Add a short explanation and show the target vocabulary separately in ordinary MSA orthography, clearly labelled as a vocabulary form rather than part of the quotation.

3. Confirmed low-severity findings

ID

Location and record

Problem, evidence and proposed fix

C-L01

Page 1, PDF contents

The leading digits of several numbered contents entries are visibly clipped. Increase the list's left margin. This appears to be a review-PDF formatting defect.

C-L02

Page 7, ar-g06 adults' guide

“A command to a girl ends in i.” Specify the singular feminine imperative forms taught in the course and use long ī, not short i.

C-L03

Pages 3 and 6, course and adults' guide

The stated 12 hours 45 minutes correctly totals the eight units, one check per unit and exhibition, but excludes the four refreshers and optional second check forms. State explicitly what is included.

C-L04

Pages 15–19 and 43–44, ar-g06.u1.l2 and summary

“Say the letter twice” could encourage children to pronounce two separated consonants. Explain that shaddah represents a doubled consonant without an inserted vowel. The existing syllable examples are otherwise helpful.

C-L05

Pages 3 and 6, course and adults' guide

“Every Arabic word” has transliteration and meaning is literally too broad, particularly for the complete Qur'anic quotations. Change this to “Every target vocabulary word.”

C-L06

Page 57, ar-g06.u2.l7; page 79, summary

The objective “say what you see a boy or a girl doing” suggests speaking about another person, whereas the lesson teaches addressing that person. Change it to “Speak to one boy or one girl about what they are doing.”

4. Doubts requiring verification

These are not included in the confirmed finding counts.

C-D01 — Potential medium: The modern meaning of [Arabic script removed] Location: Page 16, ar-g06.u1.l2.

Words: “An office or school.”

Reason for doubt: The sense “school” exists in Arabic dictionaries, including editions of Hans Wehr, but is associated with older or traditional usage. In a contemporary MSA course, “desk” or “office” is a more useful initial gloss.
Wiktionary, the free dictionary
Hans Wehr Dictionary Free

Recommendation: Have a modern Arabic specialist verify the register distinction. Prefer “desk or office,” with traditional school explicitly labelled if retained.

C-D02 — Potential high: Sorting question may require multiple correct selections

Location: Page 32, ar-g06.u1 investigation, Step 2.

Word: [Arabic script removed] .

Reason for doubt: The word contains both a doubled consonant and a long vowel. The displayed answer correctly acknowledges that both categories fit. I cannot establish from the PDF whether the live question accepts both selections or requires a single selection.

Recommendation: Verify the actual assessment implementation. Use a multiple-selection question if necessary.

C-D03 — Potential medium: Alternative nominal sentence order

Location: Page 29, ar-g06.u1.l4, Step 4.

Words: “madrasatun hadhihi” and “shubbakun hadha.”

Reason for doubt: Although the taught demonstrative-first construction is the natural choice for these museum labels, Arabic nominal sentences can permit a fronted predicate in appropriate contexts. I would not categorically describe every reversed construction as ungrammatical.

Recommendation: Ask explicitly which answer follows the taught museum-label pattern, rather than which can possibly convey the intended meaning.

5. Priority corrections before further review

I recommend addressing these systematic issues across the entire manuscript, not merely on the pages identified:

Correct the inaccurate tense explanations and ambiguous future-tense assessment.

Standardise transliteration, including long vowels and distinct Arabic consonants.

Explain the difference between singular, dual and plural forms.

Introduce elementary case-ending guidance.

Improve the Arabic-script reading assessments.

Strengthen child-facing safeguarding instructions.

Obtain a review by a qualified MSA teacher or Arabic linguist, particularly given the reliance on references published in 1899 and 1911.

The course is not approved or certified. No conclusion is offered about the accuracy of Units 4–8, the final exhibition, podcast, refreshers or other material on the unread pages.

Pages unread: 121–357 inclusive (237 pages).

120 of 357 pages read in full

## Second pass (pages 121 to 357)

AR-G06 — Course review, continuation

I have completed the review of pages 121–357, including the rendered Arabic, lessons, investigations, both assessment forms, refreshers, final exhibition, podcast script, source register and vocabulary register.

The findings below are new. Numbering continues from the review of pages 1–120. Repeated manifestations of previously reported problems are not counted as separate findings.

1. Confirmed high-severity findings
C-H03 — The transliteration of carpet contradicts the grammatical gender rule

Location: pp. 243–258, ar-g06.u7.l25, ar-g06.u7.l27; pp. 349, 356, ar-g06.vocabulary.

Words at fault: “Listen for -atun at the end”; “Does bisatun end in -atun?”

Evidence: [Arabic script removed] (bisāṭun, carpet) is masculine. However, the school's simplified transliteration, bisatun, literally ends in the sequence atun.

The course simultaneously teaches that this ending indicates feminine gender and correctly classifies the carpet as masculine. The learner following the taught method can therefore reach the wrong answer.

The Arabic sentence [Arabic script removed] is correct. The explanation and assessment method are defective.

Proposed fix: Distinguish [Arabic script removed] (ṭ) from [Arabic script removed] (t) in transliteration. Teach learners to identify [Arabic script removed] (tāʾ marbūṭa) rather than search for the Latin letters atun. Revise the exercises, hints and feedback accordingly.

C-H04 — Incorrect generalisation of the plural welcome

Location: pp. 282–286, ar-g06.u8.l29; p. 314, ar-g06.u8 check B; p. 319, ar-g06.u8 summary; p. 356, ar-g06.vocabulary.

Words at fault: “bikum is the form for a group.”

Evidence: In Standard Arabic:

Audience

Correct welcome

One male

[Arabic script removed] One female

[Arabic script removed] Two people

[Arabic script removed] Masculine or mixed plural

[Arabic script removed] Feminine plural

[Arabic script removed] The lesson presents the masculine plural as the universal group form. Standard Arabic distinguishes these suffixes.
mspace.lib.umanitoba.ca
+1

Proposed fix: Teach [Arabic script removed] specifically as the masculine or mixed plural form. State that separate dual and feminine plural forms exist. Specify the composition of the group in assessment questions. Alternatively, teach the neutral welcome [Arabic script removed] without an attached pronoun.

This qualification does not invalidate the conventional greeting [Arabic script removed] when addressed to one person.

C-H05 — The final exhibition models do not demonstrate a complete Arabic tour

Location: pp. 324–325, ar-g06 exhibition.

Words at fault:

“nanzuru at the book.”

“idhhab to al-babu.”

“sa-nadkhulu the museum.”

“hayya bina to the next room.”

Evidence: Both the Clear and Strong models mix isolated Arabic words with English sentences. They do not demonstrate the Arabic sentences necessary to complete the task.

The worked example also uses nominative [Arabic script removed] (al-bābu) where the intended Arabic direction would require the genitive [Arabic script removed] (al-bābi) after [Arabic script removed] .

The Strong model lacks a complete closing, two named objects and three explicitly named places, despite the exhibition requirements.

Proposed fix: Replace the models with complete, independently checked Arabic tours, accompanied by accurate transliterations, meanings and matching floor plans. Every Strong model must satisfy every mandatory exhibition requirement.

C-H06 — The vocabulary register gives an incorrect rule for the accusative

Location: p. 351, ar-g06.vocabulary, particularly u2-adkhulu-al-mathaf, u2-nadkhulu-al-mathaf, u2-arsumu-al-bab, u2-aqrau-al-kitab, u2-naqrau-al-kitab, u2-yaqrau-al-kitab; related teaching on p. 294, ar-g06.u8.l31.

Words at fault: “verb first, the noun after it takes fatha.”

Evidence: A noun does not become accusative simply because it follows a verb.

For example:

[Arabic script removed] — The boy entered. The following noun is the nominative subject.

[Arabic script removed] — The boy read the book. The subject is nominative and the direct object is accusative.

Arabic verbal sentences regularly place nominative subjects after verbs.
mcoed.edu.ng

The actual example sentences in the register are correctly formed, but their stated derivation rule is substantially wrong.

Proposed fix: Explain that the named noun is the direct object in these particular sentences and therefore takes the accusative case. For these singular definite nouns, that is marked by fatḥa.

2. Confirmed medium-severity findings
C-M21 — Root identification is presented as an unreliable universal procedure

Location: pp. 123–126, ar-g06.u4.l13; p. 137, ar-g06.u4.l15; p. 147, ar-g06.u4 investigation; pp. 155–156, ar-g06.u4 check B; pp. 165–166, ar-g06.u5.l17.

Words at fault: “What stays in all of them is the root”; “All three letters must be there, in order.”

Evidence: Root letters need not all remain visibly present in every derived form. The course itself previously teaches [Arabic script removed] and [Arabic script removed] , where the root letter [Arabic script removed] is absent from the present form.

Shared visible letters may also include affixes rather than root letters.

Proposed fix: Restrict the procedure to the regular examples selected for the exercise. Explain that some root letters disappear or change their written form and that a dictionary may be needed to establish a root.

C-M22 — Case endings are incorrectly incorporated into derivational patterns

Location: pp. 161–163, ar-g06.u5, ar-g06.u5.l17; p. 169, ar-g06.u5.l18; p. 175, ar-g06.u5.l19; p. 352, ar-g06.vocabulary.

Words at fault: fa'ilun, maf'alun, maf'ilun, maf'alatun as fixed moulds.

Evidence: The basic patterns are [Arabic script removed] , [Arabic script removed] , [Arabic script removed] and [Arabic script removed] . The final -un is an indefinite nominative case ending, not an inseparable part of the word-formation pattern.

Proposed fix: Show the derivational pattern separately from the case ending. Explain that the examples use the indefinite nominative form.

C-M23 — The Arabic letter [Arabic script removed] is described as a mark

Location: p. 163, ar-g06.u5.l17; p. 352, ar-g06.vocabulary, u5-mould-doer.

Words at fault: “Here f, the mark ' and l only hold the three places.”

Evidence: [Arabic script removed] is a consonant, not a punctuation or vowel mark. Arabic grammarians conventionally use [Arabic script removed] as the three root-letter placeholders.
content.fimsschools.com

Proposed fix: Name the three letters in Arabic and English: fāʾ, ʿayn and lām. Explain that the transliteration symbol represents the consonant [Arabic script removed] .

C-M24 — The active participle rule is insufficiently qualified

Location: pp. 163–164, ar-g06.u5.l17.

Words at fault: “It is used with the simplest verbs”; “Longer verbs make their doer words in another way.”

Evidence: Arabic derived verb forms cannot reliably be classified by word length. The pattern [Arabic script removed] is the regular active-participle pattern of Form I, subject to adjustments for particular root types.

The examples are also exclusively masculine singular.

Proposed fix: Say that the lesson studies regular masculine singular active participles from basic three-root-letter verbs. Mention that feminine and irregular forms exist but are outside the exercise.

C-M25 — Absence of a feminine ending is treated as proof of masculine gender

Location: pp. 175–178, ar-g06.u5.l19; p. 182, ar-g06.u5.l20; p. 197, ar-g06.u5 check B; pp. 267–268, ar-g06.u7 investigation.

Words at fault: Explanations claiming that a noun takes hadha because it does not end in -atun.

Evidence: Feminine nouns need not contain [Arabic script removed] . The course already teaches [Arabic script removed] , which is feminine without that ending.

The specific masculine nouns selected in these exercises are correctly classified, but the route used to justify the classifications is unreliable.

Proposed fix: Give each vocabulary noun its grammatical gender. Describe tāʾ marbūṭa as a useful clue, not a definitive test.

C-M26 — Unit 5 investigation does not fully model its required output

Location: pp. 186–190, ar-g06.u5 investigation.

Words at fault: The requirement for five signs and two doer-word cards.

Evidence: The investigation demonstrates an individual participle but does not adequately guide the learner through making both required cards. The floor-plan model also leaves some of the allocation of signs implicit.

Proposed fix: Provide an example containing five clearly placed signs and two completed doer-word cards, each showing its word, root, pattern and meaning.

C-M27 — Genitive endings are incorrectly reduced to -i

Location: p. 203, ar-g06.u6.l21; p. 210, ar-g06.u6.l22; p. 216, ar-g06.u6.l23; pp. 228–229, ar-g06.u6 investigation; pp. 239–240, ar-g06.u6 summary; pp. 353–355, ar-g06.vocabulary.

Words at fault: “After amama and khalfa, the noun ends in i”; “The noun after ila ends in i.”

Evidence: These words and constructions require the genitive, but genitive marking is not invariably a final kasra.

The course itself displays [Arabic script removed] in Qur’an 67:5, where the genitive noun ends in fatḥa because it is diptotic. Duals and other noun classes also have different markings.
mgliberman.net

Proposed fix: Say that the following noun is genitive, and that the particular definite singular nouns studied in these exercises end in -i.

C-M28 — The construction with [Arabic script removed] is too narrowly described

Location: pp. 209–213, ar-g06.u6.l22; pp. 231–232, ar-g06.u6 check A; pp. 239–240, ar-g06.u6 summary.

Words at fault: “Between needs two things, joined by wa.”

Evidence: [Arabic script removed] can also precede a plural or dual expression without two separately named nouns joined by [Arabic script removed] .

For example, [Arabic script removed] means “among the people.”

The taught door-and-window construction is correct; the universal rule is not.

Proposed fix: Say that when the two reference objects are individually named in this exercise, they are joined by [Arabic script removed] .

C-M29 — The imperative pronunciation guidance omits connected speech

Location: p. 216, ar-g06.u6.l23; p. 222, ar-g06.u6.l24; p. 289, ar-g06.u8.l30; p. 301, ar-g06.u8.l32; p. 357, ar-g06.vocabulary.

Words at fault: “Each command starts with a short helping vowel”; thumma idhhab and thumma udkhul as speaking guides.

Evidence: The initial vowel of these imperatives is associated with hamzat al-waṣl. It is pronounced when beginning the utterance but normally omitted in connected speech after a preceding vowel.
imamhamzatcoed.edu.ng
+1

For example, [Arabic script removed] is read in connected speech approximately as thumma dhhab.

Proposed fix: Teach the distinction between an isolated command and a connected utterance. Explain the transliteration convention and provide a checked speaking example.

C-M30 — A dirham is treated as the general word for a coin

Location: pp. 241, 243, 246–247, ar-g06.u7, ar-g06.u7.l25; pp. 266, 278, ar-g06.u7 investigation, ar-g06.u7 summary.

Words at fault: “A drawing of a small round coin. Which label fits?”; dirhamun — coin.

Evidence: [Arabic script removed] names a dirham, a particular monetary unit or type of coin. An unidentified round coin is not necessarily a dirham.

The vocabulary table sometimes gives the more accurate meaning, but the exercises do not consistently preserve it.

Proposed fix: Specify that the drawing represents a dirham. If a generic coin is intended, introduce [Arabic script removed] after checking it against a modern reference.

C-M31 — The Unit 7 investigation changes its chosen objects

Location: pp. 266–268, ar-g06.u7 investigation.

Words at fault:

Step 1: map, coin, lamp.

Step 2: map, coin, picture.

Step 3: map, coin, lamp.

Evidence: The location-sentence model silently replaces the lamp with a picture. A learner copying the model cannot produce three internally consistent cards.

Proposed fix: Use the same map, dirham and lamp throughout all three steps.

C-M32 — The first-person plural is given an unnecessarily narrow meaning

Location: p. 294, ar-g06.u8.l31.

Words at fault: “That sound shows that you and your visitor do it together.”

Evidence: The first-person plural indicates “we.” It does not grammatically establish that the listener is included, nor does it specify precisely two participants.

The explanation of na- also needs restricting to the verb forms studied, rather than all possible present-tense patterns.

Proposed fix: “In our museum example, ‘we’ means the guide and visitor. In other situations it can refer to other groups that include the speaker.”

C-M33 — The Unit 8 route model is partly in English

Location: p. 307, ar-g06.u8 investigation.

Words at fault: “Room: go to the hall, then thumma idhhabi yaminan.”

Evidence: The student is asked to write Arabic routes, but the model supplies only part of the route in Arabic transliteration. It also duplicates “then” in English and Arabic.

Proposed fix: Provide the complete model:

[Arabic script removed] .

[Arabic script removed] .

Supply the checked transliteration and English meaning separately.

C-M34 — The exhibition rubric demands skills that have not been taught

Location: p. 325, ar-g06 exhibition.

Words at fault: “I also changed one verb to speak to a girl or a group.”

Evidence: Lesson 23 explicitly excludes group imperative forms. The final rubric nevertheless expects the learner to change a verb for a group.

Additionally, the rubric concentrates on the first letter of verbs, even though the distinction between masculine and feminine singular commands is chiefly shown by their endings.

Proposed fix: Assess the masculine and feminine singular commands that were taught. Assess both beginnings and endings where appropriate. Include completion of the six required tour components in the rubric.

C-M35 — The refresher gives an incomplete Arabic example

Location: p. 323, ar-g06 refreshers.

Words at fault: “al-babu khalfa the table is a door behind it.”

Evidence: The example is a confused mixture of Arabic and English and does not provide a complete sentence that the learner can reproduce.

Proposed fix:

[Arabic script removed] .

Al-bābu khalfa aṭ-ṭāwilati.

“The door is behind the table.”

C-M36 — Contemporary vocabulary verification remains incomplete

Location: p. 349, ar-g06.vocabulary, murshid; related source statements on pp. 244 and 334.

Words at fault: The museum-guide meaning of [Arabic script removed] , which the register explicitly states was not read in a reference.

Evidence: The word is acceptable for a guide. The problem is not the word itself, but the incomplete verification of its intended contemporary meaning.

The course relies heavily on publications from 1899 and 1911, while claiming to teach Modern Standard Arabic. Correct derivation from historical grammar rules does not independently establish modern lexical usage.

Proposed fix: Add a reputable contemporary Arabic dictionary to the source register and verify the modern meanings and usage of the complete vocabulary list.

C-M37 — The Qur’anic vocabulary strand needs clearer age-appropriate English support

Location: pp. 261–264, ar-g06.u7.l28; pp. 275, 315, relevant unit checks.

Words at fault: “The world's heaven”; “doom of flame”; “Who teacheth by the pen.”

Evidence: These belong to the historical translation selected by the course. I do not identify them as misquotations.

However, their archaic language creates an unnecessary comprehension barrier for children aged 11–12. The assessments sometimes test recognition of the translation's vocabulary rather than understanding.

Proposed fix: Retain the attributed Pickthall translation and add a separately labelled, scholar-checked explanation in contemporary English, such as explaining the expression concerning the nearest heaven.

C-M38 — The object-label requirements are inconsistent

Location: pp. 242–244, ar-g06.u7.l25; pp. 266–269, ar-g06.u7 investigation; p. 279, ar-g06.u7 summary.

Words at fault: The lesson requires Arabic, Latin letters and English meanings; the investigation instructs learners to write only in Latin letters.

Evidence: The main practical task does not practise the complete label format explicitly taught by the lesson.

This also weakens assessment of Arabic-script recognition and copying.

Proposed fix: Require learners to copy the checked Arabic word onto each label, with its transliteration and English meaning. Offer Latin-only completion as a clearly labelled accessibility alternative.

3. Confirmed low-severity findings

ID

Location and record

Words at fault, evidence and proposed fix

C-L07

pp. 123, 126 — ar-g06.u4.l13

Refers to the ending of kataba as an added letter. The final -a is a short vowel, not an additional written consonant. Distinguish letters from vowel marks.

C-L08

p. 245 — ar-g06.u7.l25

Feedback says misbahun names “the light itself.” [Arabic script removed] names a lamp, not light itself. Replace this with “the object that gives light.”

C-L09

pp. 255–258 — ar-g06.u7.l27

Kabirun and kabiratun appear in questions but are omitted from the lesson's table of adjective pairs. Although available in earlier material, add them to the immediate reference table.

C-L10

p. 324 — ar-g06 exhibition

Several exhibition card titles, source names and instructions run together without spaces, for example “table.Say.” Separate the cards and their instructions visually.

C-L11

p. 350 — ar-g06.vocabulary, u1-hadha-bab and parallel entries

Describes the indefinite predicate as ending in damma. The displayed examples actually end in ḍammatān, representing -un. Use “indefinite nominative ending” or “double damma.”

C-L12

p. 320 — ar-g06 refreshers; p. 327 — ar-g06 podcast

Describes the small marks above and below letters as vowels. Not all such marks represent vowels: sukūn and shadda have different functions. Specify the three short-vowel marks.

C-L13

p. 236 — ar-g06.u6 check B

The hypothetical example sends a child with a gift towards a neighbour's door. It is not an instruction to carry out a real visit, so I do not classify it as a serious safeguarding failure. Add that real visits or deliveries by children require a parent or carer's permission.

4. Doubts requiring specialist verification

These are not confirmed errors and are excluded from the confirmed severity totals.

C-D04 — Contemporary frequency of [Arabic script removed] meaning a letter

Location: pp. 129–133, ar-g06.u4.l14; pp. 157–158, ar-g06.u4 check B; p. 347, ar-g06.vocabulary.

Concern: The course gives maktūb as “written; a letter.”

Both senses are supported by modern Arabic dictionaries, including Hans Wehr and the Dictionary of Contemporary Arabic.
kutub.nur.nu
+1

I therefore do not regard the translation as incorrect. My remaining doubt concerns whether the noun meaning is the most appropriate first-choice contemporary vocabulary for this age group.

Proposed fix: Ask a contemporary MSA teacher whether to retain it as an additional meaning while introducing [Arabic script removed] as the ordinary word for a letter or message.

C-D05 — Potential ambiguity in the tour-completeness question

Location: p. 312, ar-g06.u8 check A, Question 4.

Words at fault: “A tour has a welcome, three places, two directions, two actions and a close. Which part is missing?”

Concern: The intended answer is “Two objects.” That is clearly missing. However, the lesson's own checklist requires both a greeting and a welcome, and the question explicitly mentions only a welcome.

A learner could reasonably question whether the greeting is missing too. A welcome can function as a greeting, so I have not classified the key as definitively wrong.

Proposed fix: State explicitly that the tour has “a greeting and a welcome.”

C-D06 — The cited source form of [Arabic script removed] may not match the register

Location: p. 342, ar-g06.vocabulary, al-bab; p. 354, u6-go-door.

Words at fault: The citation to Thatcher, p. 85, described as “the word after 'go to'” for nominative al-bābu.

Concern: The actual word after [Arabic script removed] in a direction would be [Arabic script removed] , not [Arabic script removed] .

The nominative register entry is itself correct as a vocabulary form. I have not independently inspected the cited printed page to establish whether the note inaccurately describes the source or simply omits the derivation from genitive to nominative.

Proposed fix: Check Thatcher's printed example and explicitly document the change of case.

5. Main publication blockers

The most important new corrections are:

Replace the final exhibition models with complete, correct Arabic tours.

Eliminate the misleading -atun gender-identification technique.

Correct the explanation of case assignment.

Qualify the group welcome forms.

Distinguish root letters, derivational patterns and grammatical endings.

Obtain contemporary MSA and pronunciation review from a qualified Arabic teacher.

The remaining rendered Arabic examples are generally more reliable than some of the explanatory rules surrounding them. That distinction matters: correct example sentences do not make an incorrect general grammatical rule acceptable.

Review limitation: I read the pages sequentially, using the rendered Arabic lines rather than their scrambled extracted text to judge Arabic spelling and vowel marks. I did not independently reconstruct every historical dictionary citation from its original printed page, test the live website, or assess nonexistent audio.

This remains an AI-assisted draft review, not a human specialist review. I do not approve the course or certify its accuracy.

Unread pages: none.

6. Cumulative findings for the complete course

Severity

Pages 1–120

New: pages 121–357

Total

Critical

0

0

0

High

2

4

6

Medium

20

18

38

Low

6

7

13

Confirmed findings

28

29

57

Separate doubts

3

3

6

Total review items

31

32

63

357 of 357 pages read in full

## Follow-up (revised copy, 364 pages)

ar-g06 — Revised course review

Severity

Remaining or new findings

Critical

0

High

1

Medium

14

Total

15

The revised 364-page course addresses many of the earlier substantive problems. However, some corrections have not been applied consistently across the lessons, assessments, podcast and vocabulary register.

I have excluded deferred low-severity findings.

1. Remaining high-severity finding
C-H06 — Incorrect grammatical rule survives in the vocabulary register

Pages: 356–357; related wording on pp. 298, 363–364.

Six vocabulary-register entries still contain the original incorrect rule:

Verb first, the noun after it takes fatḥa.

The corrected explanation has been appended immediately afterwards, leaving contradictory statements in the same entries.

The affected entries include:

u2-adkhulu-al-mathaf

u2-nadkhulu-al-mathaf

u2-arsumu-al-bab

u2-aqrau-al-kitab

u2-naqrau-al-kitab

u2-yaqrau-al-kitab

The supplementary explanation that the doer “ends in u” is also too broad.

Proposed wording:

In these sentences, the noun is the direct object. These singular nouns therefore end in -a. A noun following a verb can instead be its subject; an ordinary singular definite subject ends in -u.

Delete the original incorrect statement entirely, rather than retaining it alongside its correction.

2. Remaining medium-severity findings

ID

Revised pages

Finding and proposed fix

C-H04

286–290, 318, 322–323, 362

Reduced to medium. The welcome marḥaban bikum is described as suitable for “three or more boys, or a mixed group.” A mixed group could contain two people. The question on p. 318 retains this ambiguity. Change throughout to “three or more boys or men, or a mixed group of three or more people.”

C-M01

298

“Present verb means a doing word for what is happening now” is too narrow, and “A sentence with sa- is a plan” confuses grammatical future with intention. Replace with: “A present verb can describe what is happening now or what happens regularly. It can also refer to the future in some contexts. Sa- points to the future; in this lesson we use it to talk about plans.”

C-M04 / C-M27

27, 43, 231

The new case-ending explanation remains overgeneralized. “U when the word is the thing talked about” does not adequately explain the nominative predicate, including hādhā bābun. The endings -un, -an and -in are not universal markers of indefiniteness. On p. 231, the genitive is equated with an -i ending. Limit these rules explicitly to the ordinary singular nouns studied in the course.

C-M05 / C-M29

22, 224, 231, 292, 310

The explanations of the initial helping vowel should distinguish continuous speech from beginning after a pause. Replace “After another word, the helping vowel ... is joined to it and not said” with: “When you say these words together without a pause, leave out the initial helping vowel of the command. If you begin the command after a pause, pronounce that vowel.” Apply the same distinction to the article.

C-M07

58, 63, 332

The lessons now explain that taktubu can mean either “you write” or “she writes,” but their glossary definitions remain individually too restrictive. More importantly, the podcast agrees with the learner's conclusion that the beginning alone identifies the person. Replace with: “The beginning and ending give clues, but tanẓuru can mean either ‘you look’ to a boy or ‘she looks’. The surrounding words tell you which.”

C-M08

83–84, 89–90, 120, 348–352

The qualification concerning dual and feminine plural forms has been added, but several vocabulary tables still gloss masculine plural forms as “you (to three or more)” without qualification. Worked examples say simply “A group, so ... antum” and “A group ... so use hum.” Specify male or mixed groups of at least three consistently in definitions, scenarios, tables and feedback.

C-M11

3, 8, 45, 82, 122, 162, 203, 244, 283

Beginners are correctly instructed to follow the numbered lessons, but the course and unit navigation still says “Take them in any order.” Replace with: “If you are new to Arabic, follow the numbered lessons. If you are revising, you may skip ahead. Nothing is locked.”

C-M15

36, 40, 73, 77, 113, 117, 143, 153, 157, 194, 198, 264–265, 274, 278, 315, 319

The main safeguarding guidance has improved, but Qur'anic source cards still instruct children to “Ask someone who recites well to read it to you.” Apply the revised safeguarding wording to these cards too: “Ask a parent, carer, teacher or another adult approved by your parent or carer who recites well.”

C-M18

113–114, Unit 3 check A, question 3

The question classified as “Read a source” explicitly directs learners to the English translation. It can be answered without reading any Arabic. Either classify it as applying a pronoun to the English meaning, or provide a supported Arabic identification task before asking learners to select the pronoun. Specify that the people concerned are a male or mixed group of at least three.

C-M19

100, Lesson 11

The revised paper-square activity is still incomplete. Writing only w, q and f represents the root, not the past verb waqafa. The instruction later requires a na square that was never made. Give learners three consonant squares and three a squares to construct waqafa, additional i and u squares for aqifu, and a separate na square for naqifu.

C-M36

353, vocabulary entry shubbak

The register reports that Wiktionary labels the window sense dialectal, while the course teaches it as Modern Standard Arabic. This inconsistency needs resolving using a stronger modern reference. The word [Arabic script removed] (shubbākun) itself is not an error: modern Arabic references, including Hans Wehr and Ryding, recognize the window sense. Cite these rather than leaving the contradictory source note.

C-M37

77, 113–114, 143, 153, 194

Pickthall's “whereof,” “unto” and “those who ward off (evil)” remain unexplained. This particularly matters on p. 113, where understanding the English is necessary to answer the question. Preserve Pickthall's text but provide short modern-English glosses immediately below it.

Suggested fuller replacement for the case-ending explanation (C-M04/C-M27)

In the ordinary singular nouns we study here, -un, -an and -in are common indefinite endings. With al-, these become -u, -a and -i. The ending depends on the noun's job in the sentence. For example, a noun naming what something is can end in -un; a direct object can end in -a; and a noun after fī or ilā can end in -i. Other kinds of nouns have different endings. When you stop at the end of a word, its case ending is often not pronounced.

3. New medium-severity findings
AR-G06-R2-M01 — The round tāʾ and its case ending are still conflated

Pages: 27, 176, 247, 364.

The revised text correctly replaces the earlier -atun gender test with recognition of tāʾ marbūṭa. However, it now sometimes labels the letter itself as -atun.

The distinction matters:

[Arabic script removed] is the letter tāʾ marbūṭa.

[Arabic script removed] is that letter carrying nominative tanwīn.

-atun represents the preceding vowel, the pronounced t and the case ending.

Page 176 actually explains this distinction correctly in one paragraph, but subsequently returns to the misleading notation.

Proposed wording:

Many feminine words end in the round tāʾ, written [Arabic script removed] . In a word such as [Arabic script removed] (maktabatun), the ending -atun includes the vowel before the letter, its t sound and the grammatical ending -un. The letter itself is a clue to grammatical gender.

Correct the vocabulary-register entry ta-marbuta on p. 364 accordingly.

AR-G06-R2-M02 — Final exhibition's worked example does not match its description

Pages: 328–329, final exhibition.

The worked example is described as:

A tour of one room that names two objects and gives a direction.

It names only one distinct object, a book, referred to more than once.

The two subsequent full tour models do contain multiple objects, so the issue is confined to the worked example.

Proposed fix: Add a second object, for example:

[Arabic script removed] hādhā miṣbāḥun — This is a lamp.

Alternatively, describe the worked example as naming one object.

AR-G06-R2-M03 — The completed tours do not reach the exit

Pages: 283, 304, 328–329.

Unit 8 explicitly describes its goal as completing a tour from the entrance to the exit. The new exhibition models start at the entrance and end in either a room or the library, without directing the visitor towards the exit.

The six-part checklist does not require the exit, creating a discrepancy between the stated learning outcome and the model.

Proposed fix: Add a final direction appropriate to the floor plan, such as:

[Arabic script removed] — idhhab ilā al-makhraji — Go to the exit, addressed to a boy.

[Arabic script removed] — idhhabī ilā al-makhraji — Go to the exit, addressed to a girl.

Alternatively, change the stated learning outcome so that a tour through three places, ending politely in the last room, satisfies it.

4. Doubts and limitations

These are not included in the findings count.

C-M12: I recognize the deliberate decision to retain transliteration beside every Arabic word. The instruction to cover it and attempt the Arabic first is helpful. Nevertheless, the assessments cannot independently establish Arabic-script reading ability when the transliteration remains visible.

C-M14: The limitations of a course without recordings are now much more clearly disclosed. Some instructions still say “listen,” such as the hint on p. 299. Changing these to “look for” would make the instructions more precise.

Transliteration: The omission of word-initial hamza in forms such as adkhulu is a permissible transliteration convention. It would be helpful to explain that convention in the transliteration key.

Verification: Checking modern dictionary senses is useful, but does not establish the correctness of conjugated forms, grammatical constructions, complete sentences or pronunciation.

5. Review coverage

I compared the records across pages 1–364 of the revised PDF against the previous version, concentrating on the original high and medium findings and rewritten material.

I read the changed passages throughout the lessons, investigations, assessments, exhibition, podcast and source documentation, including the vocabulary register on pp. 347–364. I also inspected rendered Arabic, including the revised vocabulary register and exhibition models.

This was a targeted revision review, not a second exhaustive reading of every unchanged page in full. I have not independently verified every cited dictionary entry or conjugated form, and I cannot claim that the revised course is free of other Arabic errors.

The remaining 15 findings should be addressed. This review does not approve the course or certify its Arabic accuracy. A qualified Modern Standard Arabic specialist and a teacher experienced with learners aged 11–12 should review it before publication.

## Second follow-up (366 pages)

I checked all 15 listed findings against the revised 366-page PDF. Four remain partially open, and I found one new medium-severity issue. No high-severity finding remains among the items checked.

ID

Severity

Page

Remaining problem and fix

C-M04/27

Medium

27

A noun after fī or ilā does not invariably end in -i. Explain that the ordinary singular nouns studied here take -i with the definite article and -in when indefinite.

C-M08

Medium

85, 89, 91, 121

Some definitions and worked examples still use “a group” or “three or more” without specifying male or mixed groups of at least three. Apply the corrected qualification consistently.

C-M15

Medium

37, 41, 74 and other Qur'anic source cards

“Another adult your family knows” is weaker than “another adult your parent or carer approves.” Use the latter consistently.

C-M36

Medium

355

The source discrepancy concerning shubbākun remains unresolved. Adding nāfidhatun is appropriate, but Hans Wehr also records shubbāk as meaning window in modern written Arabic. Cite that reference.
giftsofknowledge.net

R3-M01 (new)

Medium

16

The newly inserted sentence introducing nāfidhatun interrupts the explanation of the doubled b in shubbākun, making the following explanation confusing. Move it after the syllable demonstration and give the syllables as shub-bā-kun.

Remaining: 0 critical, 0 high, 5 medium.

This was a targeted review of the corrections, not a full rereading of all 366 pages. I do not approve the course or certify its accuracy.

## After the second follow-up

The five remaining points were fixed: the endings after fi and ila, the wording for male or mixed groups, the adult a child asks, the source note on shubbak (Hans Wehr was not opened by this school, and the note says so) and the order of the sentence on nafidha. ChatGPT was not asked to look again.

# QUR102 — Expert content review (first pass)

## Summary and severity counts

**Total: 74 issues.**

| Severity | Count |
|---|---:|
| critical | 0 |
| high | 18 |
| medium | 52 |
| low | 4 |

The draft has a useful emphasis on separating scripture, translation, commentary and inference, and on reporting Sunni and other positions without issuing rulings. The most consequential problems are erroneous or insufficiently qualified report attributions, paraphrases that conceal source details, internal inconsistencies in the teaching method, and assessment models that do not follow their own standards. One particularly clear factual correction is the Asma' bint Yazid narration in lesson 8.2 (2:163, not 2:255).

### Scope and limitations

Reviewed the course specification and extracted the entire 343-page PDF; all 48 lesson boundaries were identified. I examined the teaching text and selected exercises, keys and model answers across all twelve modules, with more sustained reading of Modules 1–4 and focused checks in Modules 5–12. I also ran a course-wide mechanical check on model-answer lengths. **This is not an exhaustive line-by-line verification of all 48 lessons.** Modules 5–12 in particular still require a continuous detailed pass over every paragraph, source, exercise, answer and review card. Modules 1–4 received closer attention but are not independently source-certified in full either. The underlying website, its live interactive grading, actual Tanzil display, and every Arabic edition were not independently tested. Selected external references are provided where checked; other named locators are proposed verification targets, not a claim that I opened or authenticated each one. The report distinguishes source-check requirements from established errors in the individual descriptions. The fixed autonomous, free, asynchronous design and non-accredited status are not treated as defects.

Severity: critical = fundamental, exceptionally serious misinformation; high = substantive source, religious, or access error with significant learning impact; medium = material accuracy, clarity or assessment defect; low = limited precision or editorial issue. Repeated manifestations are grouped under the same ID when they share the same correction.

### Coverage and issue distribution

| Section | PDF pages (1-based) | Findings | Review depth |
|---|---:|---:|---|
| Course specification | 3–21 | 6 | Detailed structural review |
| Module 1 | 22–49 | 7 | Closer reading; selected source checks |
| Module 2 | 50–76 | 7 | Closer reading; selected source checks |
| Module 3 | 77–103 | 7 | Closer reading; selected source checks |
| Module 4 | 104–129 | 5 | Closer reading; selected source checks |
| Module 5 | 130–156 | 7 | Targeted reading; further detailed review needed |
| Module 6 | 157–182 | 7 | Targeted reading; further detailed review needed |
| Module 7 | 183–208 | 5 | Targeted reading; further detailed review needed |
| Module 8 | 209–234 | 7 | Targeted reading; further detailed review needed |
| Module 9 | 235–261 | 4 | Targeted reading; further detailed review needed |
| Module 10 | 262–287 | 4 | Targeted reading; further detailed review needed |
| Module 11 | 288–315 | 4 | Targeted reading; further detailed review needed |
| Module 12 | 316–343 | 4 | Targeted reading; further detailed review needed |

## Findings

## Course specification and cross-course issues

### QUR102-001

**Severity:** high

**Location:** Course specification / cross-course — pp. 15–17, r2 and lessons 4.1, 4.4 onward

**Description:** The bibliography says lessons supply their own translations, whereas lesson 4.1 says the course reads Hamza's English translation. Numerous glosses are actually summaries, not translations or quotations.

**Proposed fix:** Specify three separate provenance labels: Hamza quotation, museum translation of identified Arabic edition, and museum paraphrase. Apply to every excerpt and assignment. Supply edition and verse locator.

### QUR102-002

**Severity:** high

**Location:** Course specification / cross-course — pp. 15–17, readings and assessment

**Description:** Required comparison and reading tasks depend on library or purchase resources, especially al-Baydawi and Rahman's book. The PDF does not contain all the promised translated extracts, and no direct links are supplied for many required passages. This makes autonomous completion dependent on access not demonstrated in the course text.

**Proposed fix:** Provide the necessary open, attributed extracts or stable direct links and text-only equivalent exercises; keep paid works optional. Verify on-site access separately rather than assuming absence from the PDF proves absence from the site.

### QUR102-003

**Severity:** medium

**Location:** Course specification / cross-course — pp. 19–20, authentic assessment rubric

**Description:** The dossier requires thematic links, but the rubric has no explicit criterion for their relevance, completeness, source or context. The final blueprint allocates O7 a weight without describing a corresponding task in its three parts.

**Proposed fix:** Add a thematic-link rubric with source, relevance, context and limits; explicitly map the final task to O7 and include a sample item.

### QUR102-004

**Severity:** medium

**Location:** Course specification / cross-course — pp. 18–19, glossary

**Description:** The definition of tabi'i as someone who learned from Companions is narrower than the standard encounter-with-a-Companion definition, with belief and death as Muslim conditions. A mujmal is not simply anything brief; it is wording whose intended meaning requires clarification.

**Proposed fix:** Use the definitions in named hadith/usul manuals; distinguish ijmal from concision. Update dependent glossary cards.

### QUR102-005

**Severity:** medium

**Location:** Course specification / cross-course — All modules, Your turn / model answers

**Description:** 36 extracted model answers appear shorter than their own min_words threshold by whitespace-token count. Some shortfalls are trivial or reflect PDF line wrapping, but several are substantial. Examples: 1.1 q6: 107/110; 1.2 q7: 109/110; 1.3 q7: 114/130; 2.1 q6: 117/120; 2.4 q7: 122/130; 3.1 q7: 104/110; 3.2 q6: 110/120; 3.2 q7: 84/90; 3.3 q7: 115/120; 3.4 q6: 94/100; 3.4 q7: 114/120; 4.1 q6: 99/100; 4.3 q6: 118/120; 4.4 q7: 99/100; 5.2 q6: 117/120; 5.3 q7: 90/100; 6.3 q6: 99/110; 6.4 q6: 113/120; 6.4 q7: 88/90; 7.3 q6: 116/120; 7.3 q7: 99/100; 8.2 q7: 109/110; 8.4 q6: 122/130; 9.1 q7: 88/100; 9.3 q6: 116/120; 9.4 q6: 131/140; 9.4 q7: 105/120; 10.1 q6: 115/120; 10.3 q6: 106/120; 10.3 q7: 92/100; 11.2 q7: 109/110; 11.3 q6: 145/150; 11.3 q7: 97/100; 11.4 q7: 104/110; 12.2 q6: 124/140; 12.4 q6: 139/140.

**Proposed fix:** Align the minimum with the intended task, expand genuinely short model answers, and test the count using the actual site algorithm against the original Markdown source rather than PDF extraction.

### QUR102-006

**Severity:** high

**Location:** Course specification / cross-course — All modules, lesson source blocks and Read the source

**Description:** Numerous Read the source blocks are labeled close paraphrases and point only to an entire introduction or broad chapter; the course expects learners to check precise claims but often offers neither edition pages nor an Arabic excerpt. This is especially material for the quoted primary-source summaries in 2.2, 3.1–3.4, 6.4, 9.3, 10.1 and 11.2.

**Proposed fix:** For each attributed paraphrase add an edition, volume/page or numbered section, stable source link where available, and the exact passage or a short attributed translation. Record what was actually consulted. Do not describe these as verified verbatim extracts.

## Module 1

### QUR102-007

**Severity:** medium

**Location:** Module 1, Lesson 1.1 (PDF pp. 22–28) — Learn, Three senses of ta'wil; How this course uses the two words

**Description:** The rule reduces source usage to explanation or later technical interpretation after explicitly teaching a third sense (actual outcome/reality). The phrase 'latest' in Common mistakes implies an overly neat chronology.

**Proposed fix:** Retain all three senses when defining the course convention; distinguish historical predominance from exclusive usage. Supply the exact Tadmuriyya passage.

### QUR102-008

**Severity:** high

**Location:** Module 1, Lesson 1.2 (PDF pp. 29–35) — Learn, The four aspects; Why Ibn 'Abbas; q7

**Description:** The famous fourfold report is invoked as evidence of what the earliest generation thought, although its transmission requires qualification. The Companion-level report must be distinguished from the related weak prophetic-level version through al-Kalbi which al-Tabari himself questions. The lesson warns about grading elsewhere but does not establish this report's strength.

**Proposed fix:** Describe it as a report attributed to Ibn 'Abbas; give the exact Companion-level chain and a named assessment, separately from the prophetic-level route. Do not transfer a weakness in one chain automatically to another. Compare al-Tabari's introduction and https://www.islam.museum/en/work/jami-al-bayan/ (secondary summary, not independent verification).

### QUR102-009

**Severity:** medium

**Location:** Module 1, Lesson 1.2 (PDF pp. 29–35) — Learn, What the fourth aspect implies

**Description:** The claim that only realities or times are withheld and not the sense of the sentence generalizes one approach to the ambiguous verses. Sunni treatments of tafwid and ta'wil are not all identical.

**Proposed fix:** Attribute that distinction to the scholars making it; distinguish knowledge of lexical meaning, intended meaning and modality, with alternative Sunni formulations labelled.

### QUR102-010

**Severity:** medium

**Location:** Module 1, Lesson 1.3 (PDF pp. 36–42) — Read the source, p. 39

**Description:** The direction of explanation is reversed in 'That the first explains the second.' The report explains 6:82 using 31:13, not the reverse.

**Proposed fix:** Change to 'that the second explains the first'; align with the correct direction elsewhere.

### QUR102-011

**Severity:** medium

**Location:** Module 1, Lesson 1.3 (PDF pp. 36–42) — Your turn q3

**Description:** The question asks to match each Successor to his teacher but includes Malik ibn Anas. Malik's classification as a Successor is not established by his study with Zayd ibn Aslam, himself a Successor.

**Proposed fix:** Say 'scholar/student' rather than 'Successor', or replace Malik with an unambiguous Successor; distinguish the later generation in the Madinan transmission line.

### QUR102-012

**Severity:** medium

**Location:** Module 1, Lesson 1.4 (PDF pp. 43–49) — Learn, The displayed page; c1; rule

**Description:** Counts of verses and word occurrences are observations about the text rather than the Qur'an's own words; the exercise calls them the text's voice, while the rule identifies text as Arabic wording. Mixed-source sentences are also possible despite the claim each has one voice.

**Proposed fix:** Distinguish direct textual wording from verifiable textual observations; label by clause, as lesson 12.3 eventually does.

### QUR102-013

**Severity:** medium

**Location:** Module 1, Lesson 1.4 (PDF pp. 43–49) — Worked example, p. 46

**Description:** The correction to 'one night of worship equals 83 years' leaves the substantive mistake uncorrected: 97:3 says better than, not equivalent to, and 1,000 months is 83 years 4 months under a twelve-month convention.

**Proposed fix:** State the inequality accurately, label any conversion as arithmetic (lunar months if interpreting the Islamic calendar), and distinguish the commentators' understanding of worship from the verse's wording.

## Module 2

### QUR102-014

**Severity:** low

**Location:** Module 2, Lesson 2.1 (PDF pp. 50–56) — Learn, Explanation within one passage

**Description:** The citation to Ibn Kathir covers 1:7, 2:37 and 5:1 in the source list but the paragraph also attributes glosses on 86:1–3 and 101:1–5 to him without a locator.

**Proposed fix:** Extend source list to these passages or cite the verses alone for their observable structure.

### QUR102-015

**Severity:** medium

**Location:** Module 2, Lesson 2.2 (PDF pp. 57–63) — Learn, Book of commentary; q6

**Description:** The binary of chained reports held to al-Bukhari's conditions versus unchained heading glosses is incomplete: suspended reports and Companion/Successor statements have different statuses; not all are the compiler's fully connected prophetic reports.

**Proposed fix:** Introduce musnad, mu'allaq, mawquf and heading material with an example each, and explain the distinct evidentiary status without independently grading.

### QUR102-016

**Severity:** high

**Location:** Module 2, Lesson 2.2 (PDF pp. 57–63) — Learn, Why the Companions' statements carry weight; q2, q7

**Description:** The attribution to Ibn al-Salah blends the specific explicit occasion rule with the wider rule about non-opinion matters. The latter requires qualifications, notably possible transmission from People of the Book. A Companion did not personally witness every revelation.

**Proposed fix:** Separate Ibn al-Salah's discussion of asbab from later elaborations of marfu' hukman (e.g. Ibn Hajar, Nuzhat al-nazar); add conditions and revise the categorical model answer.

### QUR102-017

**Severity:** medium

**Location:** Module 2, Lesson 2.2 (PDF pp. 57–63) — Worked example

**Description:** The rare word in sura 101 is never actually named and the final citation is left with ellipses, although this is the worked example intended to teach a verifiable citation.

**Proposed fix:** Use an actual heading gloss, identify the word and precise Fath al-Bari discussion, and provide the completed citation and status.

### QUR102-018

**Severity:** medium

**Location:** Module 2, Lesson 2.3 (PDF pp. 64–69) — Learn, Why poetry; Summary, q6

**Description:** The text calls pre-Islamic poetry the surest witness, but later lesson 11.2 acknowledges disputes over authenticity. The Nafi' questions are qualified in prose yet the summary asserts Ibn 'Abbas called poetry the register without qualification.

**Proposed fix:** Treat poetry as important evidence whose transmission and applicability must be checked; preserve 'attributed to' in cards and answers; cross-reference 11.2.

### QUR102-019

**Severity:** medium

**Location:** Module 2, Lesson 2.3 (PDF pp. 64–69) — Learn, A gloss that rests on grammar; q2, q7

**Description:** The lesson calls the two parses of 3:7 'readings' alongside actual qira'at and asks for the holders and al-Tabari's preference without naming them in the explanation.

**Proposed fix:** Identify waqf/ibtida' and syntactic coordination as the issue rather than automatically a canonical variant; provide attributed early examples and al-Tabari's actual preference with verse locator.

### QUR102-020

**Severity:** high

**Location:** Module 2, Lesson 2.4 (PDF pp. 70–76) — Learn, The hadith that warns against opinion; c1, q4–q6, cards

**Description:** Two Ibn 'Abbas wordings are merged into one report and the authorial grading is vague. Tirmidhi 2950 is hasan sahih in the displayed edition; 2951 is hasan; Jundub 2952 is gharib with narrator criticism. The site labels all three weak under Darussalam, which is not itself proof of the claimed al-Albani grading.

**Proposed fix:** Give separate entries 2950, 2951, 2952 and Abu Dawud 3652; quote each author's exact grade and independently locate al-Albani's entry before attributing it. Update every answer. Source: https://sunnah.com/tirmidhi/47 .

## Module 3

### QUR102-021

**Severity:** medium

**Location:** Module 3, Lesson 3.1 (PDF pp. 77–83) — Learn, Recognising an extract; Worked example; q4

**Description:** The exercise asks for the source of a constructed extract with ellipses and no verse. It rewards stylistic guessing and implies 'every early view' appears in al-Tabari, although his selection is not exhaustive.

**Proposed fix:** Label the synthetic text explicitly as an imitation, or use a real identified extract with verse/edition and reveal the source after answering; replace absolute terms with tendencies.

### QUR102-022

**Severity:** medium

**Location:** Module 3, Lesson 3.2 (PDF pp. 84–90) — Learn, al-Razi and Mafatih al-ghayb

**Description:** The dismissive saying 'everything except commentary' is attributed only to unnamed critics; the saying is frequently transmitted with differing attribution. The work's completion/authorship history also merits qualification when describing it as solely al-Razi's.

**Proposed fix:** Name the specific source reporting the criticism, label its contested attribution, and note the scholarly question of completion by later authors without claiming a settled division.

### QUR102-023

**Severity:** medium

**Location:** Module 3, Lesson 3.2 (PDF pp. 84–90) — Learn, Reading them without Arabic

**Description:** The absolute English availability statement is time-sensitive and lacks a survey of editions. It also fails to give students a usable reference for the al-Baydawi extract later required.

**Proposed fix:** Limit claim to the editions checked, identify available partial translations and exact open extracts, avoid asserting no complete translation unless verified.

### QUR102-024

**Severity:** medium

**Location:** Module 3, Lesson 3.3 (PDF pp. 91–97) — Learn, Sufi commentary; q2, q7 and cards

**Description:** The teaching lists multiple conditions for allusive readings but the model answer and review card reduce acceptance to noncontradiction; this makes a necessary condition look sufficient. 'Imami Shi'i' is presented as a mutually exclusive genre alongside law/allusion although it is a tradition.

**Proposed fix:** Keep all conditions and named scholars in the assessment; distinguish tradition from method, allowing legal or allusive work in multiple traditions.

### QUR102-025

**Severity:** low

**Location:** Module 3, Lesson 3.3 (PDF pp. 91–97) — Learn, The genre; More on the map

**Description:** The assertion that jurists of each school had written legal-verse works before al-Qurtubi is not supported by the two examples; the claim that Sunni scholars printed al-Tabrisi as a model is likewise broad.

**Proposed fix:** Give concrete witnesses with editions and names or qualify both claims. Do not treat publication as doctrinal agreement.

### QUR102-026

**Severity:** medium

**Location:** Module 3, Lesson 3.4 (PDF pp. 98–103) — Learn, Three modern commentaries; q6 and worked example

**Description:** Al-Manar reaches 12:53, not simply 'the middle'; the attribution does not separate 'Abduh's lessons (through 4:125/126 according to edition conventions) from Rida's continuation. The claim al-Sa'di draws chiefly on Ibn Kathir's tradition is unsupported by an exact source.

**Proposed fix:** Specify the last verse and verify the 'Abduh boundary in a named edition; describe al-Sa'di's sources with evidence or say not explicitly named. Include the Sunni theological profile where supported, as required by the five-line template.

### QUR102-027

**Severity:** medium

**Location:** Module 3, Lesson 3.4 (PDF pp. 98–103) — Learn, What is new in modern commentary

**Description:** Non-Arabic original commentary is presented as a modern novelty, overlooking earlier Persian and Turkish exegesis. It is the expansion in languages and readership that is distinctive.

**Proposed fix:** Say that modern print and education expanded vernacular commentary, not that it originated then; cite an earlier example (e.g. Persian Kashf al-asrar of Maybudi).

## Module 4

### QUR102-028

**Severity:** low

**Location:** Module 4, Lesson 4.1 (PDF pp. 104–109) — Learn, Who wrote which part; Common mistakes

**Description:** The halves are often called first/second, but the opening sura belongs to al-Mahalli and the halves are not exactly equal. Calling him not a co-author is misleading: the work is jointly attributed, although not a simultaneous collaboration.

**Proposed fix:** Use 'successive co-authors'; state the precise sura divisions consistently and distinguish composition from later printed order.

### QUR102-029

**Severity:** medium

**Location:** Module 4, Lesson 4.2 (PDF pp. 110–116) — Learn, Grammar and readings; q3

**Description:** The presence of 'and in a reading' is treated as proof of a well-known accepted variant. A commentator's citation is not, by itself, a classification as canonical; this conflicts with the later goal of tracing sources.

**Proposed fix:** Say that the introduction emphasizes well-known readings, but identify each actual reader/transmission where possible, and do not infer canonical status solely from the formula.

### QUR102-030

**Severity:** medium

**Location:** Module 4, Lesson 4.3 (PDF pp. 117–123) — Learn, Reading aloud in two voices; Worked example, q7

**Description:** The listening test ('if the two readings feel like the same sentence') is subjective and requires spoken reading even though the target is textual boundary identification. Matching words alone also fails when translations differ or a gloss repeats a word from the verse.

**Proposed fix:** Use text annotation with verse-span IDs, bracketed gloss and reconstruction of the uninterrupted verse rendering from the same edition; provide an answer key and accept a fully silent route.

### QUR102-031

**Severity:** medium

**Location:** Module 4, Lesson 4.4 (PDF pp. 124–129) — Learn, glosses verse by verse; Worked example, q7

**Description:** The objective says all seven verses and every gloss, but the paraphrase starts at verse 2 and omits the implicit imperative at the sura's opening, the proper-name explanation and other details. The worked comparison never gives actual words for din in both translations.

**Proposed fix:** Provide a complete annotated sample, distinguishing the basmala numbering convention; quote the actual rendering of din with translators and explain differences. Hamza's opening text: https://literature.icanbeamuslim.co.za/books/quran/Tafseer_Al_Jalalain_Eng.pdf#page=31 .

### QUR102-032

**Severity:** high

**Location:** Module 4, Lesson 4.4 (PDF pp. 124–129) — Learn, verse 7; q6 and cards

**Description:** The identification of two communities is correctly attributed in broad terms but its report is not numbered or graded, and the course claims the Jalalayn names its report basis although that identification is given without the hadith citation in the gloss. General applicability is attributed to unspecified 'some'.

**Proposed fix:** Give Tirmidhi 2954 with its narrator and named grading; explicitly distinguish the gloss from an independently traced supporting report. Name a Sunni exegete on broader moral application and avoid imputing the description to every present-day individual.

## Module 5

### QUR102-033

**Severity:** medium

**Location:** Module 5, Lesson 5.1 (PDF pp. 130–135) — Learn, The six kinds; Fifteen sample glosses; c2

**Description:** Referent resolution appears under both grammar and who/what, but single-label keys penalize an alternative valid classification. The sample glosses do not consistently separate function from underlying evidence.

**Proposed fix:** Define a primary function and optional secondary labels; use multi-select or accept justified alternatives; distinguish referent vs syntactic attachment. Attach exact verse references to all 15 samples.

### QUR102-034

**Severity:** high

**Location:** Module 5, Lesson 5.2 (PDF pp. 136–142) — Learn, Sura 113; Where the names come from

**Description:** The named daughters of Labid are mentioned in the Jalalayn, but the lesson implies reports establish their role without giving a chain or grading. The authentic sorcery report does not by itself establish these details or the occasion of the two suras.

**Proposed fix:** Separate the sound report about Labid (Bukhari 5763/Muslim 2189, check exact edition) from the daughters and revelation connection; retain as a labelled commentary report with unverified support until traced. See https://www.greattafsirs.com/Tafsir_Library.aspx?AyahNo=3&FromMainTafsir=1&LanguageID=2&MadhabNo=1&SoraNo=113&TafsirNo=74 and https://visualdhikr.org/en/tafsir/jalalayn_en/113 .

### QUR102-035

**Severity:** medium

**Location:** Module 5, Lesson 5.2 (PDF pp. 136–142) — Learn, Sura 109

**Description:** The note 'before the command to fight' is treated as an abrogation question without identifying whether the commentator explicitly declares 109:6 abrogated or merely notes chronology. The verse's wider implications are left ambiguous.

**Proposed fix:** Report the actual chronological gloss, distinguish it from a claim of naskh, and identify any commentator who does claim abrogation or rejects it. Do not infer a legal ruling.

### QUR102-036

**Severity:** medium

**Location:** Module 5, Lesson 5.3 (PDF pp. 143–149) — Learn, Sura 102; alternatives

**Description:** The two reported senses of visiting graves and the expanded list of favours need a verse-by-verse source check; the course does not show the underlying gloss and treats every listed alternative as the Jalalayn's own.

**Proposed fix:** Verify each against the identified edition (102:2, 102:8); separate explanations from fuller commentaries, and quote the source or remove untraceable additions. This is a verification request, not a finding that the alternatives are necessarily wrong.

### QUR102-037

**Severity:** low

**Location:** Module 5, Lesson 5.3 (PDF pp. 143–149) — Learn, Sura 105

**Description:** Abraha’s name is identified as an addition, but the lesson provides no independent historical source and no distinction between traditional identification and external historical evidence. This is a sourcing improvement rather than a claim the named identification is false.

**Proposed fix:** Label Abraha as the commentator's identification and distinguish Qur'anic wording, traditional reports and independent historical evidence; avoid claims about an exact year without sources.

### QUR102-038

**Severity:** high

**Location:** Module 5, Lesson 5.4 (PDF pp. 150–156) — Learn, Sura 93; downstream 6.2, 9.4, 12.2–12.3

**Description:** The woman's taunt and the interruption of revelation are conflated. Bukhari 4950 specifically describes illness and absence from night prayer for two or three nights; other versions discuss delayed Gabriel. The exact wording and duration are lost across later model answers.

**Proposed fix:** Distinguish versions and their narrators/locators; cite Bukhari 4950 for illness/night prayer and separately cite the version about Gabriel, rather than combining them into one narration. https://sunnah.com/bukhari:4950 .

### QUR102-039

**Severity:** medium

**Location:** Module 5, Lesson 5.4 (PDF pp. 150–156) — Learn, Sura 96; source task

**Description:** The wording says the first five verses were revealed according to 'A'isha's Bukhari report. Bukhari 3's narration quotes the initial passage to the extent in that version; the precise first-five claim should be distinguished from the broader traditional identification and source text.

**Proposed fix:** Cite the exact versions (Bukhari 3 and 4953; check their quoted endpoints), and attribute the identification of 96:1–5 explicitly to the relevant commentary/tradition.

## Module 6

### QUR102-040

**Severity:** medium

**Location:** Module 6, Lesson 6.1 (PDF pp. 157–163) — Learn, Occasion, place and period

**Description:** Makkan/Madinan is treated as place and period as a separate fact, although the standard temporal classification is before/after Hijra regardless of geographical location.

**Proposed fix:** Define the dominant temporal criterion and alternative geographic/addressee schemes; use an example revealed outside the two cities to show the difference.

### QUR102-041

**Severity:** medium

**Location:** Module 6, Lesson 6.1 (PDF pp. 157–163) — Learn, A complaint 58:1

**Description:** The Bukhari citation for 'A'isha's hearing account is not located; the specific corner-of-room wording needs its own reference, rather than treating the Sahih's heading statement and a fully chained narration as interchangeable.

**Proposed fix:** Cite Bukhari's Kitab al-tawhid heading as such if used, and the connected report in Ibn Majah 188 or al-Nasa'i (verify the exact wording); identify the separate source for Khawla and Aws.

### QUR102-042

**Severity:** medium

**Location:** Module 6, Lesson 6.2 (PDF pp. 164–169) — Learn, Three entries; q6; spec module 6 primary_source

**Description:** The course specification promises the opening of sura 80, but the three worked entries replace it with 2:158. The chain-reading task also provides summaries rather than an actual chain for each entry.

**Proposed fix:** Either restore a sourced 80:1–10 entry in addition to the three, or amend the specification; supply one full actual chain and a model identification of narrator and source.

### QUR102-043

**Severity:** medium

**Location:** Module 6, Lesson 6.2 (PDF pp. 164–169) — Learn, How the book is arranged; cards

**Description:** The card claims each entry carries al-Wahidi's full chains. Entries can also cite authorities without complete chains; the lesson's own use of an Anas report does not demonstrate his chain.

**Proposed fix:** Say 'many entries' and show an entry with chain and another abbreviated attribution; teach students not to infer continuity from inclusion.

### QUR102-044

**Severity:** high

**Location:** Module 6, Lesson 6.3 (PDF pp. 170–175) — Learn, Tha'laba report; Worked example

**Description:** The weak-story warning is good, but the summary of Ibn Hajar's objection risks identifying the alleged offender with the Badri Companion even though the identification is disputed. The precise critical wording/locator is not given.

**Proposed fix:** Separate the disputed identities; cite Ibn Hajar's al-Isaba entry and the relevant takhrij passage, attribute the chain criticism precisely, and avoid stating that the Badri man is the subject of the story.

### QUR102-045

**Severity:** medium

**Location:** Module 6, Lesson 6.3 (PDF pp. 170–175) — Learn, Combining reports; q7

**Description:** The harmonization of Hilal and 'Uwaymir is presented as the solution rather than one scholarly reconciliation, and the chronological priority is asserted without an exact reference.

**Proposed fix:** Cite Bukhari's separate reports, Ibn Hajar/Fath al-Bari and al-Nawawi's actual proposed reconciliation; distinguish harmonization from established event chronology.

### QUR102-046

**Severity:** medium

**Location:** Module 6, Lesson 6.4 (PDF pp. 176–182) — Learn, The maxim; Two further points

**Description:** The claim that the occasion cannot be set aside by any specification is an absolute technical statement, not explained in relation to scope, exceptions or the scholarly disagreement. 'Minority' holders are not named although the lesson says al-Suyuti records them.

**Proposed fix:** Attribute the maxim and the principle of inclusion to precise legal-theory passages; identify one verified minority authority and distinguish specification from other ways a ruling may change. No museum ruling.

## Module 7

### QUR102-047

**Severity:** medium

**Location:** Module 7, Lesson 7.1 (PDF pp. 183–189) — Learn, A summary in ten sentences

**Description:** The summary is called a model from Pickthall but 'sound boat' in 18:79 is explanatory rather than in the standard verse wording; the text itself says every boat. The narrative also says the boy's parents would get a better child rather than explaining the expressed fear of their oppression by rebellion and disbelief.

**Proposed fix:** Mark 'sound' as a commentary-supported qualification (or omit it from the text-only summary), and add the motive in 18:80 with cautious wording distinguishing the servant's explanation from author inference.

### QUR102-048

**Severity:** high

**Location:** Module 7, Lesson 7.2 (PDF pp. 190–196) — Learn, Persons; Classifying the glosses

**Description:** The lesson says there is almost no variant reading, yet the Jalalayn on 18:81 explicitly discusses alternative forms of yubaddilahuma/yubdilahuma and ruhman/ruhuman. It also omits the long Bukhari report embedded in the gloss on 18:65, contradicting the implication it gives only short narrative additions.

**Proposed fix:** Inventory the actual reading notes and embedded report, including 18:81; verify against the Arabic and Hamza edition and revise count and classification. Sources: https://www.greattafsirs.com/Tafsir_Library.aspx?AyahNo=65&FromMainTafsir=1&LanguageID=2&MadhabNo=1&SoraNo=18&TafsirNo=74 ; https://www.altafsir.com/Books/Al_Jalalain_Eng.pdf#page=341 .

### QUR102-049

**Severity:** medium

**Location:** Module 7, Lesson 7.2 (PDF pp. 190–196) — Learn, Persons and grammar; q6

**Description:** The claim that most scholars hold Khidr's sainthood is correctly traceable to the Jalalayn's wording, but should not be read as a consensus of Sunni commentators today. The alternative translation 'authority' for wilaya needs explanation; Ibn Kathir argues prophethood.

**Proposed fix:** Attribute the majority assertion explicitly to al-Mahalli, name wilaya and the competing Sunni position with a locator to Ibn Kathir 18:65/82; explain that the lesson reports a disagreement, not an authoritative census.

### QUR102-050

**Severity:** medium

**Location:** Module 7, Lesson 7.3 (PDF pp. 197–202) — Learn, matching details and three classes

**Description:** The classification by whether a detail occurs in the selected Bukhari report can conflate absence from that version with absence of any sound report. Details may be in Muslim's variants or other routes.

**Proposed fix:** Use a version-specific matrix with precise report numbers and wording (Bukhari 122/3401/4725–4727 and Muslim 2380 variants as applicable); distinguish 'not found in consulted reports' from a negative universal claim.

### QUR102-051

**Severity:** medium

**Location:** Module 7, Lesson 7.4 (PDF pp. 203–208) — Learn, Annotating a page; exact notes

**Description:** Origin marks mix the provenance of the particular gloss with independent attestation: a parallel sound hadith does not prove the Jalalayn borrowed that wording from it. 'Nothing stated' is not the same as no evidence.

**Proposed fix:** Use separate columns for explicitly cited source, parallel attestation and strength/uncertainty; retain the distinction in model answers.

## Module 8

### QUR102-052

**Severity:** high

**Location:** Module 8, Lesson 8.1 (PDF pp. 209–215) — Learn, The glosses; why verse singled out

**Description:** The report about coins in a shield is reproduced as part of a theology gloss without identifying its report source or grade. The glosses also assert the Jalalayn mentions none of the merit reports, despite the need to distinguish its cosmological report from devotional merit.

**Proposed fix:** Trace the report independently and label the exact status; explicitly distinguish the cosmological analogy from devotional merit. Verify order and wording of the three Kursi glosses in the cited edition: https://www.greattafsirs.com/Tafsir_Library.aspx?AyahNo=255&LanguageID=2&MadhabNo=1&SoraNo=2&TafsirNo=74 .

### QUR102-053

**Severity:** medium

**Location:** Module 8, Lesson 8.1 (PDF pp. 209–215) — Learn, The word Kursi in translation

**Description:** Leaving the Arabic term in English is said to make no choice at all, although transliteration is itself a translation strategy and does not resolve meaning; 'Throne' may obscure distinction from 'Arsh.

**Proposed fix:** Say it leaves the referent uninterpreted in the English main text; name actual translators and add the distinction between lexical translation and theological explanation.

### QUR102-054

**Severity:** high

**Location:** Module 8, Lesson 8.2 (PDF pp. 216–222) — Learn, The reports on merit; c1, q exercises, cards

**Description:** Asma' bint Yazid's greatest-name hadith is incorrectly described as naming 2:255 and the opening of sura 3. Tirmidhi 3478 names 2:163 and the opening of 3; the shared wording with 2:255 does not make it the cited verse.

**Proposed fix:** Correct the reference to 2:163 and 3:1–2, give Tirmidhi 3478 and Abu Dawud 1496, label the relevance to 2:255 as indirect or replace with a direct report. Tirmidhi grades it hasan sahih in the displayed Arabic. https://sunnah.com/tirmidhi:3478 .

### QUR102-055

**Severity:** high

**Location:** Module 8, Lesson 8.2 (PDF pp. 216–222) — Learn, Reports on merit; source list

**Description:** The Abu Umama report is attributed simply to al-Nasa'i, risking confusion with al-Mujtaba; the lesson gives no individual named grading. The Bukhari 2311 Abu Hurayra report is described as without a full chain but the specific suspended opening and other connected routes are not distinguished.

**Proposed fix:** Identify al-Nasa'i's al-Sunan al-kubra / 'Amal al-yawm wa-l-layla and exact edition number; report named grading disagreements if relevant. Explain the Bukhari opening attribution to 'Uthman ibn al-Haytham and avoid treating it like an ordinary unnamed report. https://sunnah.com/bukhari:2311 .

### QUR102-056

**Severity:** medium

**Location:** Module 8, Lesson 8.2 (PDF pp. 216–222) — Learn, How Ibn Kathir's page is built; assignments

**Description:** The source is an abridgement yet the objective asks for Ibn Kathir's remarks on chains, which an abridgement can omit. Muslim's Ubayy version does not contain all the additional wording of Ahmad's report.

**Proposed fix:** Provide a parallel full-text excerpt and separate the exact Muslim 810 report from Ahmad's extended wording; require a named grade only when the full source gives it. See https://previous.quran.com/2%3A255/tafsirs/en-tafisr-ibn-kathir?locale=en .

### QUR102-057

**Severity:** high

**Location:** Module 8, Lesson 8.3 (PDF pp. 223–228) — Learn, 2:184 and Why the gloss on ransom is long

**Description:** The paraphrase gives an approximate day's food instead of the precise measure that should be quoted and verified from the Jalalayn; the qualification about pregnant/nursing women compresses distinct juristic situations and overlooks the elderly/chronically unable discussion. The lesson risks teaching an inaccurately universal Shafi'i ruling.

**Proposed fix:** Quote/paraphrase accurately the specified mudd measure and the groups in the chosen edition, identify what is an attributed view, and distinguish abrogation of a general option from continuing fidya for those unable. Source to verify: https://www.greattafsirs.com/Tafsir_Library.aspx?AyahNo=184&LanguageID=2&MadhabNo=1&SoraNo=2&TafsirNo=74 . Compare Bukhari 4505 and 4507 with edition locators.

### QUR102-058

**Severity:** medium

**Location:** Module 8, Lesson 8.4 (PDF pp. 229–234) — Learn, The authors' schools; Other Sunni views

**Description:** The contrast between Ash'ari and 'Hanbalis' collapses legal and theological categories and leaves out Maturidi formulations; not all Hanbali scholars articulate attributes identically. The traveller example is not uniquely Shafi'i (other schools also relate travel exemptions to qualifying journeys).

**Proposed fix:** Compare named Ash'ari, Maturidi and Athari/Hanbali authors' actual explanations of the specific verses, not whole-school stereotypes; distinguish shared travel principle from differing thresholds/conditions.

## Module 9

### QUR102-059

**Severity:** medium

**Location:** Module 9, Lesson 9.1 (PDF pp. 235–241) — Learn, The four circles; spec module 9

**Description:** The specification lists sentence, passage, sura and whole Qur'an plus period/occasion, but the lesson replaces the fourth textual circle with historical period. It teaches that textual circle boundaries are directly observable, though passage division and thematic structure can be interpretive.

**Proposed fix:** Use four textual circles plus historical metadata, or consistently amend the specification. Mark a proposed passage boundary as a reader's or commentator's inference rather than textual fact.

### QUR102-060

**Severity:** high

**Location:** Module 9, Lesson 9.2 (PDF pp. 242–247) — Learn, Case two 2:190–193; What commentators add

**Description:** The translation of fitna as persecution is used as the sole meaning in the course's own summary; classical Sunni commentators also explain it here as shirk, with significant legal implications. Later mention of abrogation does not remedy the unlabelled lexical choice.

**Proposed fix:** Name the translator whose rendering is used; give al-Tabari/Ibn Kathir/Jalalayn's actual glosses, distinguishing text, translation, exegetical and legal disagreement. Keep the passage's contextual limits visible without presenting a museum ruling.

### QUR102-061

**Severity:** medium

**Location:** Module 9, Lesson 9.3 (PDF pp. 248–254) — Learn, Munasaba; modern study

**Description:** The chapter uses a broad claim about the 'largest' work and modern structural scholars without specific pages; al-Shawkani's criticism is not tied to a verse or quotation. Cuypers, Robinson and Farrin are grouped without specifying their distinct approaches or academic/non-confessional frames.

**Proposed fix:** Supply exact source passages (al-Shawkani on the relevant verse, al-Zarkashi's chapter and al-Biqa'i preface), label academic methods and their differences; avoid unsupported superlatives.

### QUR102-062

**Severity:** medium

**Location:** Module 9, Lesson 9.4 (PDF pp. 255–261) — Worked example; model context sheet

**Description:** The model claims commentators read 93:6–11 as either reminder to the Prophet alone or pattern for every reader without naming any; the stated method requires attribution. 'No separate occasion' is stronger than the evidence actually presented.

**Proposed fix:** Give specific commentators and their statements or mark the pattern as reader inference; say 'no separate occasion found in [named sources]' rather than a categorical absence.

## Module 10

### QUR102-063

**Severity:** medium

**Location:** Module 10, Lesson 10.1 (PDF pp. 262–267) — Learn, A modern name; Old roots

**Description:** The dates '1979–80' for al-Sadr's thematic lectures need precise support; the course's description of classical genres as never having a general thematic method is a broad negative. Tahlili and tajzi'i are terminology used in different methodological schemes.

**Proposed fix:** Cite al-Sadr's actual lecture edition/date (and label the Twelver framework), explain terminological differences by author, and qualify the historical generalization as modern codification rather than absolute nonexistence.

### QUR102-064

**Severity:** medium

**Location:** Module 10, Lesson 10.2 (PDF pp. 268–274) — Learn, root collection; theme without the word

**Description:** The claim that an R verse is certainly about patience conflates root membership with sense, and English search results from another root are called 'wrong' even though they can be thematically relevant. 'About a hundred' does not differentiate tokens from unique verses.

**Proposed fix:** Report tool counts with version and unit (QAC lists 103 root occurrences, not necessarily 103 verses); deduplicate verse IDs, label contextual senses, and distinguish search precision for a root from thematic relevance. https://corpus.quran.com/qurandictionary.jsp?q=Sbr (locator to check).

### QUR102-065

**Severity:** medium

**Location:** Module 10, Lesson 10.3 (PDF pp. 275–280) — Learn, Ordering by period; one-line context note

**Description:** The model context line for 73:10 uses a Makkan label without its named source or exception check, and 'the split is telling' overstates a small selected sample. The promised four-circle note lacks sentence boundaries and occasion status.

**Proposed fix:** Use a declared sample, record the period source and disputed exceptions, and add sentence and occasion fields or explicitly call the note abbreviated.

### QUR102-066

**Severity:** medium

**Location:** Module 10, Lesson 10.4 (PDF pp. 281–287) — Worked example, model note audit

**Description:** The worked example declares all checks passed while admitting the period basis is missing. Students are not shown the retrieval output or a complete inclusion/exclusion log, so they cannot reproduce the sample.

**Proposed fix:** Make the period source mandatory in the model; include a small reproducible table of root search hits, selected verses, exclusions and references; explicitly distinguish sample from comprehensive thematic coverage.

## Module 11

### QUR102-067

**Severity:** high

**Location:** Module 11, Lesson 11.1 (PDF pp. 288–294) — Learn, Collecting; worked example; q1 and cards

**Description:** The early-appeal vs later-law contrast is scored as categorical despite 6:152 and 17:34 containing property protections before the later procedural rules. The worked example omits those two cases even though later prose acknowledges them. Sura 107's period is disputed, as lesson 12.2 notes.

**Proposed fix:** Build the two Makkan property verses into the central table and key; state an observed tendency toward elaborated legal procedure, not a binary. Mark sura 107's period uncertainty and source.

### QUR102-068

**Severity:** medium

**Location:** Module 11, Lesson 11.2 (PDF pp. 295–301) — Learn, One criticism of each

**Description:** The objections to Izutsu are largely reviewer/course inferences from poetry-authenticity debates and Sunni source hierarchy, not a specific published criticism of Izutsu. Rahman's critics are anonymous and his controversy summarized without precise attribution.

**Proposed fix:** Separate historical criticisms of the poetry corpus from criticisms of Izutsu himself; cite a named review or label the lesson's methodological reservation explicitly. Name the critics of Rahman and cite the specific passage under dispute and his response; maintain the Sunni frame without caricature.

### QUR102-069

**Severity:** medium

**Location:** Module 11, Lesson 11.3 (PDF pp. 302–308) — Learn, What you can support; A case quru'

**Description:** Agreement between two translations is treated as sufficient for what a verse states; they may share an interpretive tradition or source. 'Divorced women' without qualification obscures the scope exceptions to 2:228 (e.g. 33:49, 65:4).

**Proposed fix:** Treat translation agreement as a preliminary check, not proof; report the verse with its context and identify the exceptions as cross-references for legal study, without a museum ruling.

### QUR102-070

**Severity:** medium

**Location:** Module 11, Lesson 11.4 (PDF pp. 309–315) — Learn, A model note

**Description:** The note says eight passages, but its references do not yield eight unambiguously: seven groups if 4:2–10 is one passage, ten if 4:2, 4:3, 4:6 and 4:10 are separate. The source methodology does not state how contiguous ranges count as passages. 'Every statement referenced' is overconfident: hadith and Rahman lack exact locators.

**Proposed fix:** Define the eight units explicitly (group 4:2–10 as one if intended and show the full list), specify report numbers and Rahman chapter/page, state selected vs complete corpus; check actual word count against the instruction.

## Module 12

### QUR102-071

**Severity:** medium

**Location:** Module 12, Lesson 12.1 (PDF pp. 316–322) — Learn, Step 1; Worked example

**Description:** The table promises a row per verse but combines 2:4–5, leaving their distinct glosses underrepresented. Al-Baydawi's two grammatical interpretations are called readings, which risks confusion with qira'at.

**Proposed fix:** Give five rows, identify the Arabic syntactic alternatives as interpretations rather than variant recitations unless a variant is actually cited; supply exact translated snippets and their provenance.

### QUR102-072

**Severity:** medium

**Location:** Module 12, Lesson 12.2 (PDF pp. 323–329) — Learn, The list of passages; q1, model dossier

**Description:** The rule says five to ten verses while the course's model passage is 93:1–11 (eleven). The examples also call the glosses 'quoted' but present them only in substance.

**Proposed fix:** Permit five to eleven explicitly or choose a consistent shorter model; supply the actual quoted, attributed glosses separate from paraphrase and align the assessment key.

### QUR102-073

**Severity:** high

**Location:** Module 12, Lesson 12.3 (PDF pp. 330–336) — Learn, Checking references and attributions

**Description:** The rule allows a reference that cannot be checked to be softened to 'reported in some commentaries.' This is not an acceptable substitute for a source and directly contradicts the course's attribution standard.

**Proposed fix:** Remove or mark 'unverified—not used as evidence'; never convert a failed citation into a vague collective attribution. Teach how to record unsuccessful checks and require a source before an assertion counts.

### QUR102-074

**Severity:** medium

**Location:** Module 12, Lesson 12.4 (PDF pp. 337–343) — Worked example, final style; assessment review

**Description:** The 'unseen' assessment example reuses 1:7, taught in depth in 4.4, so it tests recall instead of transfer. The model does not give the actual hadith source or the source for its Makkan classification.

**Proposed fix:** Call it a familiar rehearsal; provide an actually unseen but comparable passage with supplied extracts, complete context sheet, exact narration citation and a worked answer.

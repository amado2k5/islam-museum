# FIQ202 — Round 2 review findings

**Source:** FIQ202-review.pdf, English export dated 11 December 2026. Compared against FIQ202-review-findings.md (116 Round 1 items).

**Scope and limitations:** Additional targeted review of Lessons 3.3–12.4, not a certified line-by-line audit of every section. All 38 remaining lessons were extracted and indexed; substantive attention was uneven. The coverage note below states the precise limitations. Findings distinguish errors, ambiguity, and verification flags. No claim that every original source or live interactive assessment was independently checked.

## New findings

### FIQ202-R2-001 — Bada’i misclassified by the lesson’s own commentary definition
**Location:** Module 3, Lesson 3.3 / Three kinds of book; library table; c1
**Severity:** medium
**Description:** The table calls al-Kasani’s Bada’i a commentary on Tuhfat al-fuqaha, but the preceding definition requires sentence-by-sentence exposition. Bada’i reorganizes material rather than following the Tuhfa’s wording and order as a conventional sharh.
**Proposed fix:** Distinguish the traditional characterization from the book’s independent systematic structure. See Sohail Hanif, “al-Kasani,” Encyclopaedia of Islam THREE (https://sohailhanif.co.uk/wp-content/uploads/2020/11/EI3-al-Kasani.pdf); do not make the genres mutually exclusive.

### FIQ202-R2-002 — Unmeasured Hidaya teaching superlative
**Location:** Module 3, Lesson 3.3 / library table; al-Hidaya paragraph
**Severity:** medium
**Description:** The assertion that it became the most taught Hanafi book for centuries across Central Asia, India and Ottoman lands is not supported by a comparative curriculum survey. The most famous commentary claim similarly lacks a criterion.
**Proposed fix:** Describe it as a widely taught and influential work; cite dated curricula or reception studies for each geographical claim.

### FIQ202-R2-003 — Compilation versus actual judicial use
**Location:** Module 3, Lesson 3.3 / The library; al-Fatawa al-Hindiyya
**Severity:** medium
**Description:** The claim that the Hindiyya served as a reference work for the courts of the Mughal empire does not establish how uniformly judges used it, or whether it had binding statutory status.
**Proposed fix:** Distinguish compilation at imperial patronage, juristic reference and actual court practice; cite evidence of use in a particular context, without treating the compilation as a code.

### FIQ202-R2-004 — Hidaya parallel text and pronoun heuristic
**Location:** Module 3, Lesson 3.4 / Step 1; Step 3 signals table
**Severity:** medium
**Description:** The directions to find the same sentence and read the commentary, and the claim that li-qawlihi signals a verse or report, are too mechanical: the base text may differ, and the pronoun may refer to a jurist or another antecedent.
**Proposed fix:** Require checking the exact wording and grammatical antecedent, distinguish nonparallel passages, and add a source-based ambiguous example to the signal exercise.

### FIQ202-R2-005 — Takhrij scope overstated
**Location:** Module 3, Lesson 3.4 / Step 3, Nasb al-raya
**Severity:** low
**Description:** The claim that al-Zayla’i takes every report of the Hidaya is an absolute assertion not established by the source note. Takhrij may also include related evidence and variants, and does not guarantee identification of every cited wording.
**Proposed fix:** Describe Nasb al-raya as a major tracing and critical study of the Hidaya’s hadith evidence; distinguish exact matches, parallels and untraced reports.

### FIQ202-R2-006 — Disconnected report categories collapsed
**Location:** Module 4, Lesson 4.1 / The Muwatta’, kinds of material
**Severity:** medium
**Description:** The text puts Malik’s balaghat and a Successor’s direct Prophetic attribution together and says Malik accepted such reports from trusted Madinans. A balagh often does not identify the intermediary, and the legal treatment of disconnected reports is not simply a geography/trust rule.
**Proposed fix:** Distinguish balagh, mursal and other disconnections; attribute acceptance conditions to specific Maliki usul authorities; avoid treating inclusion as a hadith grading.

### FIQ202-R2-007 — Reported testimony treated as institutional procedure
**Location:** Module 4, Lesson 4.1 / The man and his city, permission to teach
**Severity:** low
**Description:** After a reported saying about seventy scholars the lesson concludes authority in Madina was granted by the learned. The anecdote does not prove a formal licensing or collective accreditation mechanism.
**Proposed fix:** Present it as a biographical report about Malik’s caution and standing; distinguish informal recognition from a defined institutional procedure.

### FIQ202-R2-008 — Later doctrinal examples not necessarily Malik’s own reasoning
**Location:** Module 4, Lesson 4.1 / public interest and blocking means; Summary
**Severity:** medium
**Description:** The examples of Qur’an collection and craftsmen’s liability are introduced as illustrations from al-Shatibi, and credit sales as al-Qarafi’s; the heading risks making these direct evidence for Malik’s personal use of the later technical doctrines.
**Proposed fix:** Label examples as later Maliki theorists’ analyses; if attributing a specific ruling or rationale to Malik himself, cite an early transmission separately.

### FIQ202-R2-009 — False division of the founding texts
**Location:** Module 4, Lesson 4.2 / Summary, “Muwatta gives the founder’s evidence; Mudawwana gives his answers”
**Severity:** medium
**Description:** The Muwatta contains Malik’s own positions and legal reasoning; the Mudawwana contains not only his answers but other jurists’ answers and legal argument. The summary’s binary undermines the lesson’s otherwise more nuanced material.
**Proposed fix:** Describe different emphases, not exclusive functions; show one example of each text giving a position and evidence or reasoning.

### FIQ202-R2-010 — Worked model does not meet its own minimum
**Location:** Module 4, Lesson 4.3 / q5 extended response
**Severity:** low
**Description:** The q5 model is about 150 whitespace-delimited words against min_words: 160. A learner following the model can fail the length constraint.
**Proposed fix:** Remove hard minimum or make the model meet it; prioritize a checklist of historical content over length.

### FIQ202-R2-011 — Absence of rupture inferred from letters
**Location:** Module 4, Lesson 4.4 / Summary and Read the source, reception of correspondence
**Severity:** medium
**Description:** The summary asserts there was no break between Malik and al-Layth. Courteous surviving correspondence cannot establish all subsequent personal relations or the absence of an unrecorded rupture.
**Proposed fix:** State that the transmitted letters display courtesy and do not report a rupture; avoid making a comprehensive biographical claim without independent evidence.

### FIQ202-R2-012 — Continuous study until Malik’s death overstates chronology
**Location:** Module 5, Lesson 5.1 / biography and timeline; Summary
**Severity:** medium
**Description:** The summary says al-Shafi’i studied with Malik until 179/795, without distinguishing the duration of his association from residence and other travel. Biographical narratives vary and should not be read as evidence of uninterrupted study.
**Proposed fix:** Use approximate stages and attribute the chronology to the particular biographical account; avoid inferring continuous residence.

### FIQ202-R2-013 — Third category never tested
**Location:** Module 5, Lesson 5.2 / c2, three relations of Sunna and Qur’an
**Severity:** medium
**Description:** The prompt asks which of the three relations each example represents but offers only “Repeats” and “Explains”; no example of the third relation is assessed.
**Proposed fix:** Add a third response category and an attributed example from the Risala, distinguishing independent legislation from specification; allow ambiguity when the author reports several explanations.

### FIQ202-R2-014 — Exact wording made an absolute transmission condition
**Location:** Module 5, Lesson 5.2 / report of a single transmitter, conditions
**Severity:** medium
**Description:** The summary requires the transmitter to transmit exactly as heard, but al-Shafi’i discusses understanding what alters meaning, verbatim narration where knowledge is inadequate and the risk of transmission by meaning. The course compresses these into a categorical rule.
**Proposed fix:** Check the full passage of the Risala in the cited Lowry or Khadduri translation and distinguish the conditions on a narrator’s understanding, wording, memory and written preservation; explain the particular formulation rather than a blanket later rule.

### FIQ202-R2-015 — Example turned into a universal rule about practice
**Location:** Module 5, Lesson 5.2 / c3, Umar and the fingers
**Severity:** medium
**Description:** The correct option concludes practice cannot outweigh a sound report, whereas the example shows a particular decision being revised and al-Shafi’i’s argument from it. It is not independent proof about every kind of Maliki practice.
**Proposed fix:** Ask what inference al-Shafi’i draws, and separately state that the example does not settle Maliki arguments about transmitted communal practice.

### FIQ202-R2-016 — Ghazali’s three books described as three direct abridgements
**Location:** Module 5, Lesson 5.3 / two routes, Bringing them together
**Severity:** medium
**Description:** The text says al-Ghazali abridged Juwayni’s Nihaya three times into Basit, Wasit and Wajiz. These works form a related sequence of exposition and progressive abridgement, not three necessarily independent condensations of the Nihaya.
**Proposed fix:** Describe the relation of al-Basit to the Nihaya and the shorter works to al-Ghazali’s own larger presentations; cite a bibliographical source for the sequence.

### FIQ202-R2-017 — Intermediate base text unnamed
**Location:** Module 5, Lesson 5.4 / library table and Fath al-wahhab
**Severity:** low
**Description:** Fath al-wahhab is described as a commentary on the author’s own abridgement of the Minhaj, but the table omits the actual title Manhaj al-tullab. This is a missed distinction in a course on base text and commentary.
**Proposed fix:** Name Manhaj al-tullab and give the relationship explicitly, distinguishing it from Nawawi’s Minhaj al-talibin.

### FIQ202-R2-018 — Authorial additions and voices overclaimed
**Location:** Module 5, Lesson 5.4 / The Minhaj, What it is
**Severity:** medium
**Description:** The claim that Nawawi’s marking allows readers always to tell the two voices apart is stronger than the preface warrants; he also abridges, reorganizes and changes wording. A passage without an explicit addition marker is not a verbatim quotation from Rafi’i.
**Proposed fix:** Teach the function and limits of qultu/wallahu a‘lam markers; require checking al-Muharrar for an assertion about Rafi’i’s own wording.

### FIQ202-R2-019 — Two founders’ treatment of Companion disagreement assimilated
**Location:** Module 6, Lesson 6.1 / The five principles, principle 3; comparison table
**Severity:** medium
**Description:** The comparison says Abu Hanifa’s step 3 is the same in form, but the cited attributed statement describes choosing among Companions, while Ibn al-Qayyim explicitly describes Ahmad selecting by closeness to Qur’an and Sunna or withholding a decision.
**Proposed fix:** Retain the common feature of not leaving the reported Companion views; distinguish the particular selection and suspension criteria and the retrospective sources.

### FIQ202-R2-020 — Withheld answer not a negative ruling
**Location:** Module 6, Lesson 6.2 / Summary; Riwaya and wajh
**Severity:** medium
**Description:** The summary puts cautious phrasing among sources of multiple riwayas. A refusal to answer or tawaqquf is not itself a substantive affirmative or negative ruling; later inference from such wording is not equivalent to direct transmission.
**Proposed fix:** Identify the precise answer type in each example and label later inference separately; do not count withholding as a substantive riwaya without a named Hanbali source.

### FIQ202-R2-021 — Two distinct Buhuti commentaries not named equally
**Location:** Module 6, Lesson 6.3 / late authorities table; al-Buhuti paragraph
**Severity:** low
**Description:** The paragraph names Kashshaf al-qina’ but refers only to “a commentary on the Muntaha”. That asymmetry makes the second authoritative route hard to retrieve.
**Proposed fix:** Name Sharh Muntaha al-iradat (Daqa’iq uli al-nuha) and distinguish it from Kashshaf al-qina’ and al-Rawd al-murbi’.

### FIQ202-R2-022 — Tabari called a contemporary of the founders
**Location:** Module 7, Lesson 7.1 / Five jurists, key idea
**Severity:** medium
**Description:** The key idea calls all five contemporaries of the four founders, then puts al-Tabari in the generation of their grandstudents. Born in 224 AH, Tabari could not have been contemporary with Abu Hanifa, Malik or al-Shafi‘i; overlap with Ahmad’s last years is not the same scholarly generation.
**Proposed fix:** Say these jurists span the period of the founders and subsequent formation of schools. Use an overlapping lifespan chart rather than a collective contemporaneity claim.

### FIQ202-R2-023 — Written output of extinct schools dismissed
**Location:** Module 7, Lesson 7.1 / What a school needed, Books
**Severity:** medium
**Description:** “Of the five, only al-Tabari wrote law books on any scale” is unsupported and conflicts with the preceding mention of al-Thawri’s two Jami‘ works. Lost or fragmentary books do not establish how much an author wrote.
**Proposed fix:** Distinguish recorded titles, surviving texts and surviving quotations; qualify claims about scale and include al-Awza‘i’s transmitted legal writings where supported.

### FIQ202-R2-024 — Comparative works do not record every known view
**Location:** Module 7, Lesson 7.2 / q3; review card on why four schools cite Zahiris
**Severity:** medium
**Description:** The correct answer and review card say a book of disagreement records every known view. No comparative work is exhaustive and a jurist may omit an opinion or entire tradition.
**Proposed fix:** Say comparative works preserve selected positions and evidence; note scope, omission and source limitations. This is distinct from Round 1’s findings on Ibn Rushd’s chapter structure and the Zahiri method.

### FIQ202-R2-025 — Personal fatwa represented as institutional determination
**Location:** Module 7, Lesson 7.3 / Read the source, Shaltut; What it establishes
**Severity:** high
**Description:** The text says a leading Sunni institution stated that the Ja‘fari school meets the test, but immediately says it is one scholar’s statement in office. The source note does not establish adoption as an institutional decision of al-Azhar.
**Proposed fix:** Attribute to Mahmud Shaltut individually in his capacity as Shaykh al-Azhar, distinguish personal fatwa from institutional decision, give a traceable contemporaneous publication or qualify the transmission. Compare the circulated text at https://www.icit-digital.org/articles/shaykh-mahmud-shaltut-s-fatwa-about-shia-madhab-1959 (a reproduction, not independent authentication).

### FIQ202-R2-026 — Scope of circulated statement narrowed to worship
**Location:** Module 7, Lesson 7.3 / Read the source and Summary, Shaltut
**Severity:** medium
**Description:** The course paraphrase ends with worship and repeatedly calls the claim about worship only. The commonly reproduced longer statement extends the discussion to transactions. That omission matters to a course about legal schools generally.
**Proposed fix:** Verify the full Arabic document and, if using the longer version, report both worship and transactions as Shaltut’s attributed opinion; otherwise mark the excerpt as partial. Do not reproduce it as advice. See the reproduction cited in the preceding item.

### FIQ202-R2-027 — Shawkani’s later independent methodology insufficiently distinguished
**Location:** Module 7, Lesson 7.3 / Zaydi paragraph, Scholars who crossed lines; q4
**Severity:** medium
**Description:** Calling al-Shawkani a Zaydi-trained scholar is appropriate; the teaching does not explain that he subsequently criticized adherence to established schools and developed his own independent hadith-based approach. Learners may take Nayl al-awtar as an authoritative Hadawi manual.
**Proposed fix:** Distinguish upbringing and study from subsequent anti-taqlid legal method; cite Haykel’s account and cross-reference 11.2. Do not use his choices as evidence of standard Zaydi doctrine.

### FIQ202-R2-028 — Jami‘ title risks suggesting a shared grading
**Location:** Module 7, Lesson 7.3 / Ibadi book list; source notes
**Severity:** medium
**Description:** The title al-Jami‘ al-sahih is reported without clarifying that sahih is part of the traditional title and its canonical standing is within the Ibadi tradition. A novice may infer that Sunni hadith critics grade all included reports sahih.
**Proposed fix:** Keep the title, identify its status in Ibadi scholarship, and distinguish title, community reception and report-specific assessments by named critics. No course-owned grade.

### FIQ202-R2-029 — Lack of a surviving book equated with lack of teachable material
**Location:** Module 7, Lesson 7.4 / c1, al-Thawri’s Jami‘
**Severity:** medium
**Description:** The feedback says a school without a surviving book has nothing to teach from. Oral transmission, fragments, quotations, responsa, and earlier circulation can all sustain instruction. Survival in our archives is not the same as availability then.
**Proposed fix:** Replace with a contingent statement about difficulty maintaining a stable curricular corpus; compare early Hanbali responsa and preserved reports from al-Thawri.

### FIQ202-R2-030 — Named taxonomy’s descriptive judgments made operative
**Location:** Module 8, Lesson 8.2 / rank table, rank 4; Key idea
**Severity:** medium
**Description:** The key idea says a rank-5 preference can settle the school’s relied-upon view and a rank-7 sentence settles nothing. Ibn Kamal’s contested classification describes jurists’ competence, not a sufficient test of the authority of every later transmission or individual preference.
**Proposed fix:** Distinguish the author’s classification from the historical reception of particular books and decisions. A reliable transmission can be evidence even if the transmitter does not independently prefer a view.

### FIQ202-R2-031 — Tanbih indirectly inferred yet treated as Ahmad’s direct holding
**Location:** Module 8, Lesson 8.3 / Hanbali terms, c3 feedback
**Severity:** high
**Description:** The table properly defines tanbih as a view taken from an indication in Ahmad’s words, then c3 classes it “From Ahmad” and says all views in that class may be cited as “Ahmad held.” An indication and an explicit statement are not equivalent.
**Proposed fix:** Add a category for inferences from Ahmad’s wording; cite the exact wording and identify the jurist who understood the indication. Reserve direct “Ahmad explicitly said” for actual transmitted statements.

### FIQ202-R2-032 — Shafi‘i technical category obscured in translation
**Location:** Module 8, Lesson 8.3 / Read the source, Minhaj preface, translation of qawl mukharraj
**Severity:** medium
**Description:** The Arabic phrase qawl mukharraj is translated as “a view drawn out by derivation”. This loses the distinction between qawl attributed to al-Shafi‘i by takhrij and a wajh of the later jurists, which the lesson itself teaches.
**Proposed fix:** Translate as “a derived (extrapolated) qawl” with a short technical explanation from a Shafi‘i commentary. Distinguish a transmitted qawl from a qawl inferred by analogical extension; do not claim the founder stated it.

### FIQ202-R2-033 — Maliki witness rule ignores mass reporting
**Location:** Module 8, Lesson 8.4 / worked example, Ramadan sighting; summary and review cards
**Severity:** medium
**Description:** The Maliki column is compressed to two witnesses. Maliki texts also discuss widespread/collective reporting and conditions of witnesses, including the difference between publicly establishing the month and private obligation. This differs from R1’s interregional-sighting finding.
**Proposed fix:** Specify the narrow public evidentiary case being compared, distinguish testimony from widespread report and personal sighting, and verify conditions in Khalil and the cited commentary.

### FIQ202-R2-034 — Paraphrase marked as translation
**Location:** Module 9, Lesson 9.2 / Read the source, metadata
**Severity:** medium
**Description:** The block explicitly says the course is not certain of the exact printed wording and marks paraphrase: true, but also labels it “Course translation.” A learner cannot determine which parts are translated and which reconstructed.
**Proposed fix:** Remove the translation label from a paraphrase or provide a checked translation of the identifiable Arabic passage. The original specification discrepancy was already reported in R1; this item is the conflicting metadata.

### FIQ202-R2-035 — Hanafi legal qualification of testimony omitted
**Location:** Module 9, Lesson 9.2 / Cause 2, testimony after false accusation
**Severity:** medium
**Description:** The statement that Abu Hanifa does not accept testimony after repentance compresses a detailed rule concerning the person subjected to the prescribed punishment for false accusation and the relevant procedural stage. It may be read as any accusation permanently excluding testimony.
**Proposed fix:** Narrow the case to the convicted/punished false accuser as described in the consulted Hanafi text, distinguish moral repentance from evidentiary capacity, and attribute the comparison to Ibn Rushd and the schools’ own chapters on testimony.

### FIQ202-R2-036 — Forgotten evidence confused with nonacceptance
**Location:** Module 9, Lesson 9.3 / comparison of lists, “reasons 1 to 5”
**Severity:** medium
**Description:** The synthesis says reasons 1–5 are all about whether a jurist had and accepted a report. A report known or accepted earlier but forgotten at the time of a decision is a different epistemic circumstance.
**Proposed fix:** Keep forgetting distinct from nonreceipt and rejection, and align the three overarching categories with the exact enumeration in Raf‘ al-malam rather than collapsing them into a binary.

### FIQ202-R2-037 — Hanafi response to Umar report asserted without specific citation
**Location:** Module 10, Lesson 10.3 / Reports each side cites, orphan wealth
**Severity:** medium
**Description:** The lesson says Hanafis do not take the disconnected Companion report as decisive against their characterization of zakat, but does not identify a Hanafi author actually answering this report in those terms. The Muwatta chain status alone cannot demonstrate the Hanafi rationale.
**Proposed fix:** Cite the relevant Hanafi zakat commentary and distinguish its treatment of this report from the course’s own inferred explanation. Retain the attributed balagh status as transmission information, not a grading.

### FIQ202-R2-038 — Foundation and inaugural meeting should be distinguished
**Location:** Module 11, Lesson 11.4 / Councils of jurists; timeline; summary
**Severity:** low
**Description:** The Academy date 1401/1981 is correct for the OIC founding resolution, but the timeline treats this as the academy’s emergence without explaining that its first session was 19 November 1984.
**Proposed fix:** Label 1981 as establishment by resolution, and distinguish the founding process and first organizational session. Official source: https://iifa-aifi.org/en/history-of-the-academy.

### FIQ202-R2-039 — Model answer below minimum length
**Location:** Module 12, Lesson 12.3 / q5 extended response
**Severity:** low
**Description:** The q5 model is about 198 whitespace-delimited words against min_words: 220. The assessment implicitly asks for more than its example demonstrates.
**Proposed fix:** Set a flexible length or expand the model with meaningful source attribution and a limitation, not filler.

## Severity counts

| Severity | Count |
|---|---:|
| Critical | 0 |
| High | 2 |
| Medium | 30 |
| Low | 7 |
| **Total** | **39** |

## Coverage note

The complete 447-page PDF and the original findings file were available. All 38 lessons in the requested scope (3.3–12.4) were programmatically extracted and indexed; headings, selected teaching passages and assessment excerpts were inspected. This does **not** establish complete sequential human-equivalent review. The table distinguishes the material actually assessed from extraction. No lesson is certified fully reviewed across every teaching paragraph, source note, worked example, exercise, feedback, model answer and review card.

| Lessons | Review depth |
|---|---|
| 3.3, 3.4 | Substantial selected teaching sections, table, source-lookup procedure and assessment excerpts; not all closing exercises and cards. |
| 4.1–4.4 | Selected teaching and summary, with targeted checks of source treatment and one model-length issue; not full exercise/citation audit. |
| 5.1–5.4 | Selected teaching, summaries and exercises; substantial focus on 5.2–5.4, but not complete line-by-line. |
| 6.1–6.3 | Selected teaching, technical terminology, book lists and summaries. |
| 6.4 | Thin: summary and structural indexing only. |
| 7.1–7.4 | Selected substantive review, especially 7.3 teaching, source note and worked example; not every exercise or card. |
| 8.1 | Thin: summary and indexing only. |
| 8.2–8.4 | Substantial targeted review of ranking tables, primary passage/translation, terminology, selected feedback, crescent comparison and summaries. |
| 9.1 | Thin: indexing only in Round 2; Round 1 finding remains applicable. |
| 9.2–9.4 | Selected primary-source classification and comparison passages; 9.4 thin, headings and selected source material only. |
| 10.1–10.2 | Thin: selected legal teaching headings and source snippets; earlier findings remain applicable. |
| 10.3 | Substantial selected teaching on zakat; crescent discussion and exercises not exhaustively checked. |
| 10.4 | Thin: teaching excerpts only. |
| 11.1–11.3 | Thin: summaries and selected headings/excerpts; no complete assessment review. |
| 11.4 | Substantial selected teaching and institutional date verification; not all exercises or cards. |
| 12.1–12.2 | Thin: selected summaries and teaching passages. |
| 12.3 | Selected summary and model-length check; not full content review. |
| 12.4 | Thin: summary and indexing. |

Lessons 1.1–3.2 and the specification were outside this round except for cross-reference and deduplication. The online source records, all underlying editions and live interactive behavior were not systematically checked. External checks are identified only where used; other proposed fixes rely on internal evidence or established technical distinctions and should be checked against the cited work before textual replacement. No absence of a critical finding establishes absence of critical defects.

## Systemic recommendations

- Distinguish direct transmission, later extrapolation, inference from silence, retrospective historical explanation and later school reception in every record.
- Treat all technical rank terms as source- and context-dependent; assessment feedback should not turn a heuristic into an authority claim.
- Ensure question categories and rubrics actually test every stated distinction; run automated checks that model answers satisfy their own constraints, with no arbitrary word-count penalty.
- Preserve the Sunni main frame while distinguishing each living tradition’s self-description, historical development, internal diversity and source authority. Keep named scholars’ legal statements distinct from institutional decisions and the museum’s descriptive voice.
- Carry out a further sequential assessment and citation pass for the thinly reviewed lessons listed above and complete the unfinished sections of the selectively reviewed lessons. Do not treat this report as comprehensive release certification.

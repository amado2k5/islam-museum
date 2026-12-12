# BRG003 — Digital literacy and weighing sources
## Round 2 — additional findings only

**Review date:** 12 December 2026  
**Materials:** `BRG003-review.pdf` (107 pages, build 2026-12-12) and `BRG003-review-findings.md` (95 Round 1 findings).

### Coverage and limitations

I re-read the full available extracted text of the course specification (pp. 1–9) and all 16 lessons, including teaching paragraphs, worked examples, cited-source blocks, exercise options and explanations, rubrics, model answers, summaries and review cards. Round 1 itself reported full text coverage rather than identifying skipped lessons; Round 2 is therefore a second close text pass across the entire unit, not a claim to have recovered omitted pages.

| Module | Lessons read in full from the available text | PDF pages |
|---|---|---|
| 1 | 1.1, 1.2, 1.3, 1.4 | 10–33 |
| 2 | 2.1, 2.2, 2.3, 2.4 | 34–58 |
| 3 | 3.1, 3.2, 3.3, 3.4 | 59–82 |
| 4 | 4.1, 4.2, 4.3, 4.4 | 83–107 |

**Lessons reviewed only selectively for text:** none. **External verification:** selective, not a line-by-line verification of every cited book or live service. I used the supplied rendered tables where available, rather than independently visually inspecting each page. I did not test the deployed interactive renderer, search rankings in every country, live account changes, other bridge units, or the site’s Qur’an implementation. In particular, the source-order assessment finding is conditional on how the renderer displays the options. Findings about missing coverage are pedagogical observations, not assertions that a website feature is absent.

I compared against the descriptions and proposed fixes of all 95 Round 1 findings; repeated occurrences of an existing problem are excluded, except where a distinct new defect is explained. Categories and severity conventions are unchanged. No numerical target was imposed. The identified issues are not an assurance that no other issues exist.

### Boundary recheck

- **Hadith grading:** No new instance of a learner being required to authoritatively grade a hadith. The distinction between locating a report and recording a named scholarly assessment needs reinforcement (see new findings); the unnamed assessment identified in Round 1 remains a Round 1 issue.
- **Fatwas or personal rulings:** No new museum-issued fatwa or personal religious ruling identified. No change to the non-ruling scope is proposed.
- **New authoritative interpretation:** None identified. The proposed additions are descriptions of established scholarly methods, not new interpretations or grading tasks.
- **Typed Qur’an text and English renderings:** None identified. The Arabic and English readings in 3.3 are attributed sayings of scholars, not Qur’an. Verse references only remain the rule; actual deployed display was not tested.
- **Sunni framing / other views:** No new sectarian polemic or unlabeled non-Sunni doctrinal position identified. Two new findings concern precise presentation of Sunni source criticism and the limits of reference checking; Round 1’s Fatimid context issue remains separate.
- **Programme boundaries:** No new accreditation, credit, degree, diploma, ijaza or licence claims identified. All fixes preserve free, autonomous, asynchronous, text-based study and the existing founder-controlled approval and release process.

### Findings summary

**37 additional findings:** 0 critical, 4 high, 25 medium, 8 low.

| Category | Count |
|---|---:|
| 1 — Factual accuracy | 8 |
| 2 — Citations / names / dates / numbers / URLs | 1 |
| 3 — Misattribution | 1 |
| 4 — Adult beginner education / safety / accessibility | 25 |
| 5 — Sunni scholarship / boundaries | 2 |

Severity: critical = immediate severe harm or fundamental boundary breach; high = consequential safety, factual, scholarly or assessment failure; medium = material correction; low = localized precision or clarity issue.

## New findings

## Specification

### BRG003-R2-001

- **Location:** Specification, pp. 8–9; all 16 lessons, choice blocks
- **Category:** 4 — Adult beginner education / safety / accessibility
- **Severity:** high
- **Description:** All 67 single-choice exercise blocks in the extracted lesson source place the correct option first. If the renderer preserves author order, a learner can answer all 67 by position alone. Round 1 did not audit answer-position distribution. The PDF does not establish whether the deployed renderer shuffles options.
- **Proposed fix:** Ensure answer order is shuffled with stable option IDs and correct feedback, or vary the authored order. Test the self-assessment in both keyboard and touch modes; verify feedback remains associated with the selected answer.

### BRG003-R2-002

- **Location:** Specification, p. 8, authentic assessment, Honesty about tools rubric; 4.3 q6
- **Category:** 4 — Adult beginner education / safety / accessibility
- **Severity:** medium
- **Description:** The highest rubric level requires reporting where tools were wrong, although a diligent check can find no error. The rubric also does not clearly accommodate a learner who does not use AI or an encyclopedia. This rewards finding faults rather than honest reporting.
- **Proposed fix:** Credit accurate disclosure of tools used or not used, appropriate checks and truthful outcomes, including no discrepancy found or evidence unavailable. Do not require a fabricated error to reach the highest level.

### BRG003-R2-003

- **Location:** Specification, pp. 7–8, glossary: misattribution
- **Category:** 1 — Factual accuracy
- **Severity:** low
- **Description:** Misattribution is defined only as crediting words to someone who did not say them. A quotation can also be misattributed to the wrong work, speaker within a work, translator, or textual version even when the author is correctly named.
- **Proposed fix:** Define it as assigning words, ideas or a work to an incorrect person or source. Include a one-line example of quoting an author who is actually reporting someone else’s words.

## Module 1

### BRG003-R2-004

- **Location:** Module 1, 1.1, pp. 11–15, folder depth and filename guidance
- **Category:** 4 — Adult beginner education / safety / accessibility
- **Severity:** low
- **Description:** The advice never to go deeper than three levels and to avoid final because there is always a newer version treats preferences as rules. Multiple revisions made on the same date also have identical suggested names. The lesson lacks a method to distinguish a submitted/frozen copy from an editable draft.
- **Proposed fix:** Present folder depth as a starting convention, not an absolute. Add a same-day example using v01/v02 or draft/submitted with dates; keep the original extension and do not overwrite a distinct version.

### BRG003-R2-005

- **Location:** Module 1, 1.1, pp. 13–14, Worked example and q6 rubric/model
- **Category:** 4 — Adult beginner education / safety / accessibility
- **Severity:** medium
- **Description:** The worked example specifies one file then says to repeat for two unspecified files and expects all three to appear under BRG002. The response rubric requires course code in new names but the model includes an administrative file without a course code. These are distinct task/key inconsistencies, not the Round 1 filename-extension defect.
- **Proposed fix:** Provide three explicit dummy files with contents and dates; make all three belong to BRG002 or search for each appropriate code. Exempt administrative files from course-code criteria, or use five course-file examples in the model.

### BRG003-R2-006

- **Location:** Module 1, 1.2, pp. 17–20, Two copies in two places, c1 and q4
- **Category:** 1 — Factual accuracy
- **Severity:** high
- **Description:** The stated rule is that one accident must not destroy both copies; c1 nevertheless labels an external drive kept at the same home as a real backup with no qualification. Later q4 correctly recognizes fire or flood at home as a shared risk. Separate devices are not the same as separate disaster locations.
- **Proposed fix:** Differentiate device-failure protection from site-disaster protection. Describe a same-home offline copy as useful but limited; where feasible add an off-site copy, ideally under the 3-2-1 pattern. Keep the simple minimum attainable and explicitly state its residual risks.

### BRG003-R2-007

- **Location:** Module 1, 1.2, pp. 17–18, 20–21; 1.3 pre1
- **Category:** 4 — Adult beginner education / safety / accessibility
- **Severity:** medium
- **Description:** The repeated phrase online store can mean an online shop in ordinary English, including to second-language learners. It is never named clearly as cloud storage in this beginner unit. This is particularly confusing alongside the later sponsored-shopping lesson.
- **Proposed fix:** Use online file storage (cloud storage) throughout and define it once: a service that saves files on remote computers accessed through an account. Distinguish it from an online shop, and from sync versus backup (the latter already covered in Round 1).

### BRG003-R2-008

- **Location:** Module 1, 1.2, p. 19, worked example step 5 and q1
- **Category:** 4 — Adult beginner education / safety / accessibility
- **Severity:** medium
- **Description:** The worked example says to remove the drive safely but the ordered practice omits ejecting it, while the beginner is never told what safe removal means. Disconnecting while writes are pending can damage the copy.
- **Proposed fix:** Add an explicit wait-for-copy and eject/unmount step where supported, with a text example of the operating system’s Eject/Safely remove command. Include it in q1 and its key. Do not unplug while writing.

### BRG003-R2-009

- **Location:** Module 1, 1.3, pp. 23–24, Password managers; c2 and cards
- **Category:** 1 — Factual accuracy
- **Severity:** medium
- **Description:** All password managers are said to be locked behind one memorable passphrase. Some integrated managers use device authentication, a PIN or biometrics; the course’s own phone example may not match that model. Learners may incorrectly conclude their device manager is not a password manager.
- **Proposed fix:** Describe a protected vault unlocked using the manager’s supported authentication, such as a master password or device authentication. Explain that a reputable manager may only autofill on the matching site; failure to autofill is a reason to recheck, not to bypass. NCSC: https://www.ncsc.gov.uk/collection/top-tips-for-staying-secure-online/password-managers

### BRG003-R2-010

- **Location:** Module 1, 1.3, pp. 22–27, email priority, q2 and review cards
- **Category:** 1 — Factual accuracy
- **Severity:** medium
- **Description:** Email is treated as the universal most important account because it can reset almost everything. For some learners the primary identity account, password vault, or phone provider controls access to email itself, and recovery arrangements differ.
- **Proposed fix:** Say email is often a high-priority account because many resets depend on it; also protect whichever identity/recovery accounts and password manager control other access. Ask learners to identify dependencies using a fictional account map, without disclosing real accounts.

### BRG003-R2-011

- **Location:** Module 1, 1.4, pp. 28–33, Making the screen suit your eyes, workshop checklist
- **Category:** 4 — Adult beginner education / safety / accessibility
- **Severity:** medium
- **Description:** Accessibility is restricted largely to sight and visual preferences. A beginner who cannot use a mouse or touchscreen precisely has no guidance on keyboard navigation, focus, screen-reader-compatible text, or alternatives to pointer-dependent controls. This is distinct from Round 1’s WCAG contrast and reader-mode issues.
- **Proposed fix:** Add a short text-based accessibility check: move with Tab/Shift+Tab where supported, activate with Enter/Space, use device accessibility settings and accessible text alternatives; record if a control is inaccessible. No claim about live compliance without testing. WCAG 2.2 §§2.1.1, 2.4.7: https://www.w3.org/TR/WCAG22/

### BRG003-R2-012

- **Location:** Module 1, 1.4, pp. 29–31, three things to set up and offline worked example
- **Category:** 4 — Adult beginner education / safety / accessibility
- **Severity:** medium
- **Description:** The saved-pages document is introduced as backed up with everything else, but the workshop creates it after the previous lesson’s backup and never explicitly updates the backup. A learner following the sequence can finish with the new documents and PDFs unprotected.
- **Proposed fix:** End the checklist with saving the documents, updating the backup (or confirming the backup includes the new files), and opening a copy. Link explicitly to the already-taught backup routine.

## Module 2

### BRG003-R2-013

- **Location:** Module 2, 2.1, pp. 34–39, ads, worked example and practice
- **Category:** 4 — Adult beginner education / safety / accessibility
- **Severity:** high
- **Description:** The advice to skip sponsored results is confined to relevance for information seeking. It does not explain that a search advertisement or fake organic result can impersonate a known login, support service or download page. This is a distinct safety gap from the Round 1 explanation of ad auctions and suspicious-message links.
- **Proposed fix:** Add a safe example of searching for a login or software download and seeing an impersonating result; use a known bookmark, app or verified official address rather than a result for a sensitive sign-in or installation. Do not ask learners to visit a suspicious site.

### BRG003-R2-014

- **Location:** Module 2, 2.1, pp. 36–38, Read the source and q5
- **Category:** 4 — Adult beginner education / safety / accessibility
- **Severity:** low
- **Description:** The story says Maryam noted the source behind the answer box for later checking, but q5’s distractor explanation says she checked where it came from. Noting an attribution on the result is not opening and examining its source; the key subtly teaches those actions as equivalent.
- **Proposed fix:** Use “she noted the named page and planned to inspect it later.” Add a separate choice distinguishing seeing a source label from checking the supporting passage.

### BRG003-R2-015

- **Location:** Module 2, 2.2, pp. 40–45, keywords, c1, q1 and date-based searches
- **Category:** 4 — Adult beginner education / safety / accessibility
- **Severity:** medium
- **Description:** The keyword exercise introduces a proposed answer (al-Mansur) into a question about founding Baghdad, and the date-based identity examples assume the date is known. No lesson demonstrates a neutral query alongside a query framed around an assumed answer. A beginner can inadvertently search only for confirmation.
- **Proposed fix:** Teach one neutral search first (Baghdad founding date founder), then a hypothesis-specific search and a query seeking alternative accounts. Use verified dates to disambiguate, not an unverified date as proof. Accept evidence that contradicts the expected answer. See the original SIFT emphasis on better coverage: https://hapgood.us/2019/06/19/sift-the-four-moves/

### BRG003-R2-016

- **Location:** Module 2, 2.2, pp. 40–45, pre2, spellings table and cards
- **Category:** 1 — Factual accuracy
- **Severity:** low
- **Description:** The pre2 feedback says transliteration keeps the sound and changes the letters. Transliteration primarily represents a source script using another script; a strict romanization may preserve distinctions that do not correspond to ordinary English pronunciation. A pronunciation transcription is not necessarily a transliteration.
- **Proposed fix:** Say it represents writing in another script; pronunciation is related but not guaranteed. Explain that Avicenna and Averroes are historical name forms, not letter-by-letter transliterations. See Library of Congress ALA-LC romanization tables: https://www.loc.gov/catdir/cpso/roman.html

### BRG003-R2-017

- **Location:** Module 2, 2.2, pp. 42–45, Arabic-script searching and q5
- **Category:** 4 — Adult beginner education / safety / accessibility
- **Severity:** medium
- **Description:** The exercise compares English and Arabic results but omits the distinction between browser interface language, search-result language and the language of the underlying page. Search results and pages may themselves be machine translated; a learner may mistake translated snippets for an original source.
- **Proposed fix:** Show how to identify original language, optionally use a result-language filter, and label a machine translation as a reading aid rather than the original wording. Google’s multilingual search guidance: https://developers.google.com/search/blog/2023/09/multilingual-searches ; translated results: https://developers.google.com/search/docs/appearance/translated-results

### BRG003-R2-018

- **Location:** Module 2, 2.3, p. 46, pre2 explanation about title colour
- **Category:** 1 — Factual accuracy
- **Severity:** low
- **Description:** The distractor says the colour of a result title shows only whether it has been visited. Link appearance depends on browser, search engine, theme, accessibility settings and styling; colour is not a reliable indicator of visit status.
- **Proposed fix:** Explain that title colour may indicate visited status in some interfaces, but cannot establish ownership or reliability. Avoid reliance on colour alone.

### BRG003-R2-019

- **Location:** Module 2, 2.3, pp. 47–49, domain-ending table
- **Category:** 1 — Factual accuracy
- **Severity:** medium
- **Description:** The table calls .ac.uk and .edu.eg university endings and describes them simply as universities in those countries. At least .ac.uk also covers eligible research/education bodies and projects, not only universities. This is a specific registry-category error beyond the Round 1 warning that domain endings cannot prove ownership.
- **Proposed fix:** Use educational/research namespaces subject to local registry eligibility. Check each registry independently before using .edu.eg as an example. Jisc administers .ac.uk: https://www.jisc.ac.uk/domain-registry ; Cambridge registry guidance: https://www.dns.cam.ac.uk/domains/acuk.html

### BRG003-R2-020

- **Location:** Module 2, 2.4, pp. 54–57, catalogue and open-collection searches
- **Category:** 4 — Adult beginner education / safety / accessibility
- **Severity:** medium
- **Description:** The lesson gives sample search terms but does not explain how to choose between title, author, subject and all-fields search, or recover when a catalogue has no matches (e.g., alternate editions/author authority forms). A beginner can follow the steps and wrongly conclude that a work is absent. This concerns search strategy, not the already reported inaccurate-record problem.
- **Proposed fix:** Add a small text mock catalogue with author/title selectors, one no-match query and a broadened alternative. Model looking for another catalogue, removing one term, alternate name forms and reporting “not found in this catalogue.”

### BRG003-R2-021

- **Location:** Module 2, 2.4, pp. 55–57, q3, q4, review cards
- **Category:** 4 — Adult beginner education / safety / accessibility
- **Severity:** medium
- **Description:** The copyright cloze tests recall of fifty years as if this were the useful decision rule for a global learner; it does not test the learner’s ability to interpret a rights statement or distinguish a public-domain text from a licensed digital copy. Round 1 addressed the legal overgeneralization, not this assessment-design gap.
- **Proposed fix:** After correcting the legal text, replace the cloze with an applied fictional rights-label comparison (public domain, CC BY, read-only, unknown rights), identifying what can be established and what remains uncertain. Include a simple answer key without giving personal legal advice.

## Module 3

### BRG003-R2-022

- **Location:** Module 3, 3.1, pp. 60–64, How to read laterally, c2, q1 and cards
- **Category:** 3 — Misattribution
- **Severity:** medium
- **Description:** The cited framework is reduced to a rigid sequence that investigates a site and then returns to it. Caulfield’s own 2019 account explicitly allows switching to better coverage without investigating an irrelevant original page, and stopping/reassessing when a search becomes a rabbit hole. The current lesson names the four moves but omits these material aspects of the attributed method.
- **Proposed fix:** Represent the moves as flexible, including stop/reassess and seek better coverage directly when appropriate; do not attribute the course’s mandatory order to SIFT. Cite Mike Caulfield’s original explanation (19 June 2019): https://hapgood.us/2019/06/19/sift-the-four-moves/

### BRG003-R2-023

- **Location:** Module 3, 3.1–3.2, pp. 60–70, source evaluation; 4.1, pp. 85–88, widely shared quotations
- **Category:** 4 — Adult beginner education / safety / accessibility
- **Severity:** medium
- **Description:** The unit teaches checking sources but gives no concrete habit for recognizing one’s own emotional reaction to a claim (including a claim that confirms a cherished view) before sharing or searching. This leaves out a specific element of Caulfield’s earlier four-moves-and-a-habit framework, particularly relevant to emotionally resonant religious quotations.
- **Proposed fix:** Add a short self-check: if a claim makes me angry, delighted or vindicated, stop before sharing; formulate a neutral search and look for stronger or contrary evidence. Keep it nonsectarian and do not make judgments about a learner’s faith. The 2017 framework is summarized at https://libguides.tulane.edu/c.php?g=1011952&p=7620183 and the 2019 author explanation at https://hapgood.us/2019/06/19/sift-the-four-moves/.

### BRG003-R2-024

- **Location:** Module 3, 3.2, pp. 67–69, tracing claims and q6 rubric
- **Category:** 4 — Adult beginner education / safety / accessibility
- **Severity:** medium
- **Description:** The q6 rubric requires naming how a claim changed. A properly transmitted quotation may not change at all, or the trail may stop before the original is found. A learner who reports either honestly fails the literal criterion.
- **Proposed fix:** Change criterion to “states whether wording/context changed, remained consistent, or could not be determined; gives evidence.” Supply an unchanged-claim example and an unresolved example, alongside the existing distorted-claim case.

### BRG003-R2-025

- **Location:** Module 3, 3.3, pp. 74–76, q3 and date review card
- **Category:** 4 — Adult beginner education / safety / accessibility
- **Severity:** low
- **Description:** The only cloze and one of eight review cards emphasize memorizing the two scholars’ death years, although the objectives concern accurate attribution and comparison of verification practices. The dates are useful reference metadata but recall of them is not necessary to demonstrate the stated digital-literacy skill.
- **Proposed fix:** Replace the scored date cloze with a source-type distinction (scholar’s reported saying versus prophetic report), or ask learners to locate the sayings using the provided reference. Retain death dates as optional reference information.

### BRG003-R2-026

- **Location:** Module 3, 3.3, pp. 72–75, why the chain mattered and analogy
- **Category:** 5 — Sunni scholarship / boundaries
- **Severity:** medium
- **Description:** The lesson asks whether transmitters were known, trustworthy and accurate but does not distinguish these last two concepts for beginners. A narrator’s integrity and reliability of retention/transmission are not identical, and the online analogy risks equating moral character with factual accuracy. Round 1 addressed omission of wider criticism, not this distinction.
- **Proposed fix:** Add a descriptive sentence attributed to a Sunni hadith-method source: classical critics distinguished integrity (ʿadāla) and precision (ḍabṭ), in addition to examining transmission and other criteria. A person can be honest yet mistaken. Do not ask learners to evaluate individual narrators or assign a grade; use a nonreligious example of honest error for practice.

### BRG003-R2-027

- **Location:** Module 3, 3.4, pp. 79–81, Step five, Worked example and q4
- **Category:** 4 — Adult beginner education / safety / accessibility
- **Severity:** medium
- **Description:** The worked example calls Page C an “unqualified enthusiast,” whereas the source description says only that no qualifications are given. Lack of disclosed credentials does not prove lack of qualifications. The exercise models a negative inference about a person from missing information.
- **Proposed fix:** Use “personal page; qualifications not established; no evidence for this claim.” Rank support for the specific claim, not the presumed qualifications of the writer.

### BRG003-R2-028

- **Location:** Module 3, 3.4, pp. 79–82, Step five and Read the source
- **Category:** 4 — Adult beginner education / safety / accessibility
- **Severity:** low
- **Description:** The stated remaining question includes exactly when the mosque was first used for prayer, but Page A explicitly gives the first Friday prayer as 361/972. The distinction between first prayer of any kind and first documented Friday prayer is not explained.
- **Proposed fix:** List the first Friday prayer as a claim Page A makes, while distinguishing it from construction completion and the first prayer of any kind. Ask which details are reported versus independently verified. The fictional source issue itself is already in Round 1.

## Module 4

### BRG003-R2-029

- **Location:** Module 4, 4.1, pp. 84–88, checking a hadith reference, q4 and review cards
- **Category:** 5 — Sunni scholarship / boundaries
- **Severity:** high
- **Description:** The matching activity says found in al-Bukhari at the named place means the reference is checked and confirmed, without requiring the exact wording or distinguishing bibliographic verification from transmission grading. Beginners could transfer this logic to arbitrary collections and mistake finding an attributed text for a scholar’s authenticity judgment. The prior findings concern numbering, missing names and status categories; this is a separate conceptual distinction.
- **Proposed fix:** Use separate fields: text/reference match, attribution in the source, and any explicitly attributed scholarly assessment. Finding a report in a collection or failing to find it in one collection is not an independent grade. For this bridge, stop at reference checking unless a named critic and exact source are provided.

### BRG003-R2-030

- **Location:** Module 4, 4.1, p. 84, proper reference for Qur’an and for poetry
- **Category:** 2 — Citations / names / dates / numbers / URLs
- **Severity:** medium
- **Description:** The lesson gives sura/verse numbers and poet/collection as sufficient reference examples, without telling learners how to record a translation or edition if the claim concerns particular wording. Translation-dependent quotations may differ even when the canonical locator is correct.
- **Proposed fix:** For the Qur’an keep verse references only and identify the textual source/reading or translation metadata when discussing a source’s wording, without reproducing verse text or English renderings in the course. For poetry add poem identifier/line or edition and translator where applicable.

### BRG003-R2-031

- **Location:** Module 4, 4.2, pp. 90–94, Wikipedia practice, q6 and cards
- **Category:** 4 — Adult beginner education / safety / accessibility
- **Severity:** medium
- **Description:** The lesson does not address the existence of separate language editions with different articles, references, and editorial histories. For Islamic subjects, a learner may assume an Arabic and English entry are translations of the same text or independent corroboration.
- **Proposed fix:** Add a text example comparing the reference lists of two language editions; record language and revision, and check whether they rely on the same source. Do not infer independence from language alone.

### BRG003-R2-032

- **Location:** Module 4, 4.3, pp. 95–101, checking rule and q6 model
- **Category:** 4 — Adult beginner education / safety / accessibility
- **Severity:** medium
- **Description:** The checklist lists names, dates, numbers, quotations, references, titles and places, but does not explicitly require checking relational or interpretive claims (who influenced whom, what a scholar argued, causal claims or alleged consensus). A model can contain correct names and dates yet make a false relationship claim.
- **Proposed fix:** Add claims about relationships, causal explanations, interpretations and consensus to the marking step; use a sample with correct names/dates but an unsupported attribution of a view. Require attributed views rather than AI synthesis presented as authority.

### BRG003-R2-033

- **Location:** Module 4, 4.3, pp. 99–100, q6 al-Idrisi model
- **Category:** 4 — Adult beginner education / safety / accessibility
- **Severity:** medium
- **Description:** The model’s inventory includes birth about 1100 and death about 1165, but its confirmation list explicitly checks the birthplace, not the birth year. It then introduces the claim that the silver map is in Palermo in the error paragraph although that claim was absent from the initial inventory. This violates its own mark-every-detail procedure independently of the Round 1 missing-source problem.
- **Proposed fix:** Include the Palermo claim in the initial inventory and an explicit status for the birth date. A concrete source for checking is S. Maqbul Ahmad, “Cartography of al-Sharif al-Idrisi,” in The History of Cartography, vol. 2, book 1, chapter 7; verify the relevant passages and distinguish uncertainty from contradiction.

### BRG003-R2-034

- **Location:** Module 4, 4.3, p. 95, Why this matters; specification p. 9 draft status
- **Category:** 4 — Adult beginner education / safety / accessibility
- **Severity:** medium
- **Description:** The text says the programme’s own AI-drafted lessons are then checked against sources. This describes a desired workflow but, in a PDF explicitly marked draft, may imply every factual claim has already been verified. The review itself documents source-checking gaps.
- **Proposed fix:** Describe the workflow and draft status accurately: the material is AI-drafted from listed sources and subject to source review; citations should be checked rather than assumed correct. Do not imply that this draft or every released claim has undergone a particular verification step unless documented. Preserve the existing release process.

### BRG003-R2-035

- **Location:** Module 4, 4.4, p. 102, pre1 feedback
- **Category:** 1 — Factual accuracy
- **Severity:** medium
- **Description:** The claim that browser history is not backed up is too broad. Chrome, for example, can synchronize browsing history across devices when enabled. Sync is not necessarily backup and can create privacy risks.
- **Proposed fix:** Say history may be local or synced, can be cleared and is not a dependable research record. Cite the actual setting guidance: https://support.google.com/chrome/answer/13948160 . Distinguish it from a deliberately maintained source log.

### BRG003-R2-036

- **Location:** Module 4, 4.4, pp. 103–105, keeping the log going, q1
- **Category:** 4 — Adult beginner education / safety / accessibility
- **Severity:** low
- **Description:** The unit states a log is only useful if made contemporaneously, and q1 tests a prescribed order of fields. A reconstructed, accurately labelled entry can still be useful; field order is a convention rather than a learning outcome.
- **Proposed fix:** Prefer contemporaneous entries, but allow reconstructed entries marked with actual access-date uncertainty. Replace the ordering question with a missing-field check in a realistic log entry.

### BRG003-R2-037

- **Location:** Module 4, 4.4, pp. 104–107, privacy and q6
- **Category:** 4 — Adult beginner education / safety / accessibility
- **Severity:** medium
- **Description:** Privacy advice focuses on profile visibility and location, but it does not explicitly address what a research search query itself reveals (e.g., copying an entire private message or typing a full name with sensitive details). This risk exists before opening any result and is distinct from the prior AI-prompt and saved-URL privacy findings.
- **Proposed fix:** Use a neutral example of transforming a private query into generic keywords; never include account IDs, passwords or identifying details unnecessarily. Explain that ordinary search services may retain queries depending on their settings and policies. Practise with fictional text only.

**End of Round 2 review.**

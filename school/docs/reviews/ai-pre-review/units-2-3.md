# AI pre-review report: Units 2 and 3

This is the report of an AI reviewer (Claude Fable 5.2, 16 December 2026), saved as it was written. It is **not** a
scholar's, teacher's or safeguarding review. The reviewer read the draft against a fixed checklist, fixed what was
clear-cut and listed the rest. Some wording quoted below was changed again afterwards: see
`../ai-pre-review.md` for what was adopted, and the lesson files for the current text.

---

**AI pre-review of Units 2 and 3 (not a scholar's review).** `SCHOOL_PARTIAL=1 node tools/check.mjs` ends with no errors and 0 warnings. Steps add to 15 minutes in all eight lessons, both investigations to 20, and core reading stays at 289–399 words. The four SVGs needed no edits: no people, a viewBox, and no forbidden attributes. Paths below are under `school/content/courses/is-g06/` unless shown in full.

## 1. Changes made

**lessons/l05.yaml**
- `terms.islam` · "the outward practices" was commentary inside the definition · now "in this report, five things: the testimony of faith, prayer, zakat, fasting in Ramadan, and the pilgrimage for those who are able".
- `terms.iman` · not marked as the report's answer · now begins "in this report, belief in…".
- `terms.ihsan`, clue `q3`, recall `r1` · "knowing that He sees you" departed from the well-known wording · now "to worship Allah as though you see Him, for though you do not see Him, He sees you".
- `read` source teach · "asked about three things" (the well-known report has further questions) · now "asked Prophet Muhammad about islam, iman and ihsan".
- `read` text · "narrow meaning: the outward practices" stated as fact, and a capital-letter rule the labels break · now "names the five practices in the first answer"; the done/believed/how-well summary is marked "in this lesson's own short words".

**lessons/l06.yaml**
- `read` source teach, example move 2, recall `r1` · "tells Prophet Muhammad to say" (the verse names no addressee) and "Allah depends on no one" (not in the displayed English) · now "begins with the command Say… All depend on Allah."
- `transfer` correct option · 201 characters against 46 and 39, and it added "A mountain is something Allah made" · now only the surah's words; distractors lengthened.
- `transfer` hint and unsure · both pointed at the answer · now "Check each answer against the fourth line" and a thinking prompt.
- `transfer.reason` option `rude` · a joke distractor · now "Mountains are too ordinary. Something grander would be better."
- `poster/unsure/count` unsure · "count the sentences" gave the wrong number · now asks how many statements are listed.
- `read` text, `predict` feedback, `poster` prompt · idioms ("closes the door on", "beats", "catch the eye") · plain wording.
- `transfer.retry` · distractors lengthened.

**lessons/l07.yaml**
- inspect `faint`, sort item `c5` · "forty" faint stars, but the drawing has 26 · now "twenty".
- `transfer` option `merge` · lengthened.

**lessons/l08.yaml**
- `read` text · "The verse does not ask anyone to choose between a plan and trust" generalised the address · now "Consulting and trust are not a choice here. Prophet Muhammad is told to do both."
- `read` applies · "about Prophet Muhammad leading his community" · now "speaks to Prophet Muhammad about the people he led at one particular time".
- `transfer` option `agree` feedback · "tells Prophet Muhammad to consult and decide" (the verse does not command deciding) · now "to consult and then, once he has decided, to trust Allah".
- `predict` · "Neither, quite" and "who turns up" · now "Neither has fully understood" and "who comes".
- `transfer`, `transfer.retry` · distractors lengthened.

**lessons/l09.yaml**
- `read` applies · "a single direction for everyone" contradicted the lesson · now "one place for everyone to turn toward", plus "Never use it to find a real direction."
- `read` text · "Stand to the west of the Ka'bah and you face east" read as real advice · now "In the diagram, the town to the west…".
- `visit/east` outcome · "runs past the Ka'bah and misses it" · now "does not lead to the Ka'bah".
- `transfer`, `transfer.retry` · distractors lengthened.

**lessons/l10.yaml**
- `read` text · "hurdle" · now "more than a task to finish".
- `transfer.retry` option `food` · lengthened.
- The three cards and the placeholder are untouched.

**lessons/l11.yaml**
- `predict` hint · inverted sentence · now "The surah is short, but it has more than one part."
- `read` text, explore answer · "themself" · reworded.
- `themes` hint · "whom we worship" · now "who is worshipped".
- `transfer`, `transfer.retry` · distractors lengthened.

**lessons/l12.yaml**
- `review.note` · "asked Prophet Muhammad" went beyond the register line unmarked · note added marking it as the well-known wording for a scholar's check.
- `predict` correct option · "The visitor will pray sitting down" decided her case · now "may pray sitting down, if she needs to".
- `transfer.reason` option `never` · a joke distractor · now "Because the classmates have not read the report."
- `chair/offer` outcome · "shuffle up" · now "move along to make room".
- `transfer` · options rebalanced.

**units/u2.yaml**
- `summary_points[0]`, `ca.1` feedback · brought into line with the lesson 5 wording.
- `ca.2` option `like` · "wide and high" marked a word used of Allah as wrong · now "like the sky, only wider".
- `cb.4` item `p3` · dropped "He depends on no one".
- `ca.5` hint · gave the answer · now "Does trusting Allah take away the group's own part?"
- investigation `n3`/`k3` · idioms ("keep my temper", "watch my tongue") · plain wording.
- investigation `k4` feedback · used "how" for a thing done · reworded.
- `score`, `ca.3`, `ca.5`, `cb.2`, `cb.3`, `cb.5` · distractors lengthened or correct option trimmed.

**units/u3.yaml**
- `ca.3` hint · eliminated both distractors · now asks whether the verse's last sentence is about a room or people; weak distractor replaced.
- `cb.1` option `hands` · "Only the hands" was not a list of four · now a list with wrong limits (wrists, knees); unsure, hint and rationale updated.
- `ca.1`, `ca.5`, `cb.2`, `cb.5` hints · restated the answer · softened.
- investigation `caption` hint · referred to questions the learner may not have seen · reworded.
- `cb.4` hint · "whom we worship" · now "who is worshipped".
- `caption`, its retry, `ca.1`, `ca.2`, `ca.3`, `cb.5` · options rebalanced.

**school/assets/register.d/u3.yaml**
- `u3-three-towns.text_equivalent` · credited "The towns are made up" to the note in the drawing · split into two lines; the second says the diagram cannot find a real direction.

## 2. Decisions for humans, most serious first

1. **l07 `read` applies, verse 67:5 (scholar, teacher).** The whole verse is shown ("missiles for the devils", "doom of flame"), and the lesson says only that it "says more besides". A child may read "missiles" as modern weapons, take stars to be thrown objects, or be frightened. Not changed. Suggested: "It also speaks of the devils and of a punishment prepared for them. *Missiles* is an old word for things that are thrown. Scholars explain this verse with care: ask a teacher." This adds 14 words to a lesson at 394 of 400. The alternative is to cite 67:1–4 only.
2. **l10 `read` source, verse 5:6 in full (scholar, safeguarding lead).** A child may ask:
   - what "unclean" means, and whether they are unclean;
   - what "the closet" is;
   - what "contact with women" means, whether touching a mother or sister matters, and why the verse seems to address men (schools differ here);
   - what rubbing with "clean, high ground" is, and why "(wash)" is in brackets.

   The teach note prepares only for illness, travel and no water, and only by deferral. Suggested addition: "Some words in this old translation are unfamiliar. *The closet* is an old word for the toilet. Other parts are about situations that a parent, carer or teacher explains as you grow up."
3. **l06 `transfer` (scholar).** "Is Allah bigger than a mountain?" is answered "I can't measure Him against a mountain." A child who says "Allahu akbar" in prayer may hear a denial that Allah is greater. Possible wording: "Muslims say Allah is greater than everything. That is not about size." Also decide whether printed "Allah is like…" sentences, even as rejected examples, and the branch "Draw something huge and bright to stand for Allah" are acceptable.
4. **l10 `cards` (safeguarding lead, health educator).** The private card meets the brief: nothing personal asked, no anatomical or legal detail, no assumed sex, a trusted-adult route. Two points:
   - "nobody should ask you about them in front of others" may imply private questioning is fine. Suggested: "nobody should make you talk about them".
   - The safety block covers uncomfortable questions but not touch, and has no "you will not be in trouble".
5. **l05 (scholar, edition question).** The lesson follows the longer version narrated by Umar. To confirm against a printed edition:
   - as I understand the well-known wording, the narrator is the one told who the questioner was;
   - the decree's "good and bad" is omitted;
   - "what is done / what is believed" is commentary, now marked as the lesson's own. Decide whether to mark it "scholars explain", and whether to note that Sunni teaching also ties iman to words and deeds.
6. **l10 `sequence`, example, recall `r1` (scholar).** "Wash the feet" is presented as the verse's wording, where the English brackets "(wash)". That fits the stated Sunni frame but is not said. Nothing tests one Sunni school's detail. A child taught a fuller wudu (hands, mouth, nose first) may think theirs is wrong. Suggested in `why`: "The way you were taught may have more steps than these four."
7. **l11 (scholar, teacher).** Numbering follows the snapshot, with the basmalah as verse 1; recall `r2` depends on it. Suggested note: "Printed copies do not all number these verses in the same way." The teacher needs a prepared, non-disparaging answer to "who are those who earn anger?"; the lesson rightly names no group. Gists add "All"/"all" in verse 2.
8. **l07 framing (scholar).** The strict split ("No telescope shows it") may understate the Qur'an's teaching that creation is a sign of its Maker. "All rule belongs to Allah" also replaces "in Whose hand is the Sovereignty".
9. **l12 (scholar, teacher).** As I understand the well-known wording, the narrator himself was the one who was ill. Every example of needing support is an older person or an injury. Details of praying on a chair are left untouched, which seems right.
10. **u3 investigation `caption` retry (teacher).** It tests privacy and chairs, not the direction-versus-worship idea of the main task. The l08 retry likewise tests a different mistake from its main task.
11. **l10 `repair` (teacher).** Dana, a girl, watches a male visitor wash. Consider making the visitor a woman.
12. **l08 (scholar).** The lesson now says "at one particular time" but does not name the event.
13. **Guided hints (writer).** Several still point at the answer: l05 `fix`, l06 `mend`, l09 `accurate`, l12 `route`.
14. **Check parity (teacher).** A and B are comparable. Unit 3's B is slightly harder: it has a three-way sort and an order, where A is all single choice.

## 3. Statements not in a cited source and not listed in `docs/facts-to-verify.md`

- **Snapshot:** the English of 5:6 reads "wash you faces" (expected "your").
- **l05 and u2:**
  - "the Qur'an… is one of Allah's books";
  - more of the Qur'an is read in Ramadan;
  - "meet Him on the Last Day";
  - my wordings "five practices" and "though you do not see Him".
- **l06:**
  - "something He created" and "what Allah created";
  - the explore answer's split into two lines that state and two that rule out.
- **l07:**
  - "the reader is told" (Pickthall addresses "(Muhammad)");
  - "death and life" (Pickthall: "life and death");
  - "careful looking, with eyes or with instruments, fits the passage".
- **l08:**
  - "the people he led at one particular time" (mine);
  - "gentleness comes first" because consulting needs people willing to stay.
- **l09 and u3:**
  - the description of the rest of 2:144;
  - "local people, or the local mosque, have worked it out for exactly that spot";
  - a Ka'bah picture on a prayer mat "stands for a direction".
- **l10:**
  - "Islam teaches particular kinds of cleanliness that are connected with growing up";
  - "scholars differ… because they take them seriously";
  - the gloss of "school of law";
  - the clean-space etiquette list.
- **l11:**
  - "two names of mercy";
  - "people do ask Allah for many things at other times";
  - "the Qur'an does contain instructions".
- **l12:**
  - "it answers one man's question and is not medical advice";
  - "most people will stand, because most are able to".

## 4. Counts

Correct option strictly the longest, out of 74 choice questions:

| Group | Before | After |
|---|---|---|
| Check items (16) | 11 | 5 |
| Independent tasks (28) | 25 | 22 |
| Guided tasks (22) | 17 | 17 |
| Predictions (8) | 7 | 7 |
| **All (74)** | **60** (63 with ties) | **51** (54 with ties) |

Guided tasks and predictions were not rebalanced. The worst remaining gaps are l11 `wishlist`, l08 `rain`, l07 `dana`, l10 `differ` and u2 `praise`, where the correct option is more than twice the length of the others.

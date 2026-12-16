# AI pre-review report: Units 6 and 7

This is the report of an AI reviewer (Claude Fable 5.2, 16 December 2026), saved as it was written. It is **not** a
scholar's, teacher's or safeguarding review. The reviewer read the draft against a fixed checklist, fixed what was
clear-cut and listed the rest. Some wording quoted below was changed again afterwards: see
`../ai-pre-review.md` for what was adopted, and the lesson files for the current text.

---

**AI pre-review of Units 6 and 7. I am not a scholar; this is to help the human scholar and teacher, not replace them.** Checker after edits: no errors, 0 warnings. Step minutes add to 15 in all eight lessons. SVGs unchanged; all four have a viewBox and no `id=`, `style`, `<script>`, `<image>` or `href`, and show no people. Files are under `school/`.

## 1. Changes made

**`content/courses/is-g06/lessons/l21.yaml`**
- `open` story · the sister's line stated the answer to the prediction · now "Is that an answer to your question?"; `predict/where` feedback says "was right to ask".
- `read` text · unsourced distance "several days' journey by camel" · now "Madinah lies to the north of Makkah."
- `read` source `q:9:40` · teach said the verse names Prophet Muhammad; only the companion was marked as commentary · teach opens "Scholars explain that this verse is about Prophet Muhammad"; applies says "The verse gives no name and no place" and marks Makkah and Abu Bakr as commentary.
- `tools` q3 · "same part of the world?" cannot be answered from a diagram with no region drawn · now "Which city does the dotted line start from?" with matching feedback.
- `transfer` story · the card gave a time ("in the year of the great flood") but was keyed as the reason · now "because the great flood damaged her home"; feedback matched.
- `transfer.reason` · "the name of the person" / "one named person" though no name is on the card · now "the person who reported it" / "who told it".
- `scale/wrong-way`, `transfer/line`, `reason/picture` · much shorter than the right option · lengthened.

**`lessons/l22.yaml`**
- `predict` hint · ruled out two of three options · now "Think about the queue at the tap once the new families have moved in."
- example setup · "tap runs for twelve hours a day" clashed with the plan "after ten at night" · now "shared during twelve hours of daylight".
- `missing`, `mailbox`, `closest` hints · each named the answer ("cost", "second of the three", "third of the three") · replaced with nudges.
- `mailbox` prompt · "mailboxes" · "letterboxes".
- `costs` c4 and `reason/words` feedback · idioms "opens the door", "changes hands" · plain wording.
- `missing/rules`, `reason/words`, `reason/teacher` · lengthened.

**`lessons/l23.yaml`**
- `read` text · "fought two battles" read as only two · "fought battles. Two of them are named Badr and Uhud…"
- 3:152 gist · "lost heart" · "lost courage".
- example setup · a verse addressed to Prophet Muhammad was given as "steps for a leader" · "Verse 159 speaks to Prophet Muhammad. Read it as four steps that any leader can learn from…"
- `ideas` s2, s3; `still-ask` prompt; recall r2 · "the leader" stood in for Prophet Muhammad when restating the verse · he is named; s2 feedback no longer implies his feelings.
- `still-ask/keep` feedback and hint · "the people who made the mistake" / "who slipped" said more than the verse's "them" · "The community that went through the setback…"; hint is now a question.
- `transfer` and retry options · right option about twice as long; idiom "let the rota slip" · right option trimmed, distractors lengthened.
- `predict/blame`, `still-ask/crowd` · lengthened.

**`lessons/l24.yaml`**
- `read` text · unsourced account stated as plain fact; "terms" unexplained · "…as historians tell it"; "its terms (what each side had to do)".
- `both` hint · "One of the answers is about waiting" gave the answer · replaced; feedback "came into view" · "could be seen only later".
- `transfer` story · the option "People said the bus company had won" was not in the story · added to the story; "grown up around" · "started around".
- `both/wrong-people` · lengthened.

**`lessons/l25.yaml`**
- `repair` text · "Khadijah did neither" (never promised) goes beyond the `about` line · "The report says Khadijah reminded Prophet Muhammad of his own good character. That is an answer with evidence."
- `pointed` hint · "It did not promise anything" · removed.
- sequence note · the count of four read as the report's own · "in our own words and grouped into four points".
- four feedback idioms ("wave away", "brushing it aside", "nothing to stand on", "holds up when a worry pushes") · plain wording.
- `transfer` and retry distractors · lengthened.

**`lessons/l26.yaml`**
- `predict` hint · gave the answer · "Three people did three different jobs. Which job is speaking?"
- retry `host` feedback · "third-hand" (idiom, and wrong) · "through Sara's letter".
- `fix/book` · lengthened.

**`lessons/l27.yaml`**
- 49:13 teach; `ignored/origin` option and feedback · "from a male and a female… share one beginning" differs from the displayed English · "created them male and female"; feedback "That part is in the verse, and it matters."
- applies · "The verse says Allah knows this" · "The verse ends by saying that Allah knows."
- `real` hint · gave the answer · replaced.
- `name-only/fault` feedback · "open the door" · "invite her in".

**`lessons/l28.yaml`**
- 22:27-29 teach · "rites" unexplained · "their rites, the acts of the pilgrimage,".
- 22:27-29 applies and `boxes/makkah` clue · "The ancient House is the Ka'bah" unmarked · "Scholars explain that…".
- 2:198-200 teach · "pour on" · "When the crowd moves on from Arafat".
- applies, text, `purposes` after · "remember Allah at each place", "benefit reaches others" said more than the passages · "keep remembering Allah"; "On the way they remember Allah, and people benefit"; "benefit for people".
- `transfer` story · keyed answer had a poster answer "Why does the festival use three places?", which contradicts lesson 21 · question is now "Is the festival all in one place?"; "At a school open day" cut to stay within the word limit.
- retry `two` · "allowed… two bigger purposes" (ruling word, ranking not in the passages) and three times the length · reworded to "no sin… also name…"; retry and `reason` distractors lengthened.

**`units/u6.yaml`**
- `summary_points[3]` · unsourced history as fact · "Historians say that…".
- `match` m1 · "settled in Madinah" attributed to the verse · "in the city", with "Scholars explain that the city is Madinah" in feedback.
- `match` m2 · "thankful for the victory" added to 3:123 · reworded.
- `label` model · four sentences where three were asked · merged.
- `ca.2` rationale · "in a child's own example" · "in an everyday classroom example".
- `ca.3` unsure and hint · both gave the answer · replaced; `list` lengthened.
- `ca.5` · right option twice as long · trimmed, reasoning moved to feedback; distractors lengthened.
- `cb.1` · distractors 26 to 28 characters against 89; unsure gave the answer · fuller mix-ups (Uhud; the year-6 journey); new unsure.
- `cb.5` · right option echoed the hint's word "link" · "A visitor survey in which tourists say they came because of the bridge."; `big` lengthened.

**`units/u7.yaml`**
- `summary_points[3]` · "People do not rank each other" reads as a false fact · "Allah knows who that is. The verse does not ask people to rank each other."
- `fourth-card/trim` · longest by far · shortened; `bin` lengthened.
- `ca.1` · right option longest; hint gave the answer; feedback and unsure went beyond the `about` line · option "His own good character, shown in how he treated other people."; new feedback, unsure, hint.
- `ca.2`, `cb.3`, `cb.5` hints; `cb.2` unsure · each gave the answer · replaced.
- `ca.4`, `cb.4` distractors · lengthened.

**`assets/register.d/u6.yaml`** · `alt_before` (four marks) lacked the drawing's heading and key line; `text_equivalent` (two cities) lacked where the dotted line starts and its arrowhead · added.

**`assets/register.d/u7.yaml`** · headings missing from both `alt_before` and from three-links `text_equivalent` · added. Two `needs_human` questions added (items 2 and 7 below).

## 2. Decisions for a human scholar or teacher, most serious first

1. **L25 `read` sequence, `pointed` sort; u7 `summary_points[0]`, `ca.1`.** The four things Khadijah pointed to, the count of four, and "she did not point to wealth, power or a promise" all go beyond the `about` line for `bukhari-3`. From general knowledge, not a checked edition: the widely printed wording lists five phrases, and she first swears that Allah will never disgrace him, then gives her reasons. The "evidence, not a promise" contrast may misdescribe the report. Suggested: a scholar expands the `about` line from a named edition, and the lesson says she was certain Allah would not abandon him and gave her reasons.

2. **L26 `journey` order, the "chain" gloss, and `u7-three-links.svg`.** Link 1 (Khadijah) is joined to link 2 (Aishah) under "The report passes from link to link". This teaches that Aishah heard Khadijah. As far as I know she was not present at the beginning of revelation. Suggested: add "Aishah was not there. She passed on what she had learned", and relabel the arrow "Three roles, in order of time".

3. **L24 `read` text and `only`; u6 `summary_points[3]`.** "Some found its terms hard" and "the peace allowed many more people to hear" have no registered source. The lesson then teaches "say because only as far as a source makes the link" on that uncited link. I marked it "as historians tell it"; it needs a named source or removal.

4. **L27 49:13.** The Arabic reads "from a male and a female"; Pickthall's displayed English reads "male and female". I aligned the lesson to the displayed English and removed "share one beginning". You may prefer to restore it with a marked note: "Many translators write 'from a male and a female' here."

5. **L27 `predict` and compare row 3.** A "real place in a team" rests on "what she does and can do", set beside "honour with Allah". This makes belonging depend on ability, and likens taqwa to usefulness. Suggested prompt: "What should decide which job Yusra gets?", stating that everyone gets a place.

6. **L23.**
   - The 3:152 gist narrows the verse's "ye" to "some people" (commentary, unmarked) and leaves out "Allah made good His promise".
   - "Responsibility" and "patience" are the course's labels, not the passage's words.
   - The Companions at Uhud are paralleled with pupils who left a cash box to look at raffle prizes. A scholar should judge whether that is fitting.

7. **L28 and `u7-hajj-route.svg`.**
   - The row Makkah, Mina, Arafat, Muzdalifah with joining lines matches the order of the first days, so it implies an order of rites that the lesson says it does not teach. Suggested: remove the joining lines, or caption "The order of the boxes is not the order of the days."
   - "Hajj is a gathering that moves" is the writer's own answer to the lesson question.
   - The 22:28 teach leaves out the animals that the displayed English mentions.
   - The retry tests purposes of gathering, not the diagram skill the main task tests.

8. **L21.** "Scholars explain that this verse is about Prophet Muhammad" may be too weak, since the surrounding verses (not in the snapshot) make it plain. The verse gives the reason for him, yet the story question asks why the community left.

9. **u6 Checks A and B are not equally hard.** B.1 is a definition where A.4 tests the map-or-source skill for o21. B.3 tests verse versus commentary where A.2 tests reaction versus outcome for o24. Unit 7's two checks are comparable.

10. **"Read more" blocks in L21, L23, L24, L26.** They tell learners "A historian will confirm… before the lesson is released", which must be reworded at release. The dates' provenance appears only there.

11. **Low priority.**
    - L26 calls Khadijah "the wife" and Aishah "a wife".
    - Many third options are a formulaic over-correction ("Nothing ever causes anything else") that is easy to rule out.
    - L23 `repair` is given one minute.
    - L21 and L28 core reading is 399 words, one below the warning line.

## 3. Statements not word for word in a source and not in `docs/facts-to-verify.md`

- **L22:** the verse "praises" (it describes, and calls those saved from greed successful); "giving that cost them something"; "they chose it freely. Nobody can order another family to do this."
- **L23:**
  - 3:123: "weak" for Pickthall's "contemptible"; "mindful of Allah" for "observe your duty".
  - 3:152 gist: "The day began well", "some people".
  - 3:152-159: "The passage does not name anyone who made the mistake."
  - 3:159: "responsibility" as a label; the verse read as steps for any leader; "Trust is rebuilt by keeping people in the conversation."
- **L24:** "clear victory" for "signal victory"; "instead" (the visit did not happen then); "The agreement stayed as it was"; my marker "as historians tell it".
- **L25:** "again and again"; "None of them is a wish or a promise"; "All four… are about how he treated other people"; the grouping into four.
- **L26:** "Sometimes a narrator does report their own words"; that Aishah's narrating follows directly on Khadijah's words.
- **L27:** "does not give people the job of ranking each other"; "What it rejects is ranking them by that"; "Conduct is how a person lives and treats others".
- **L28:** "a call to all people"; "Hajj is a gathering that moves"; "keep remembering Allah"; asking forgiveness as "part of turning to Allah"; my gloss "rites, the acts of the pilgrimage".
- **u6:** "The community that made the agreement was the one that had migrated."
- **u7:** "A collection is named after the scholar who gathered it."
- **Now stale in `facts-to-verify.md`** (read-only, not edited): L21 "several days' journey by camel"; L27 "created from a male and a female".

## 4. Counts

- As drafted: the right option was strictly the longest in **56 of 70** choice questions.
- After edits: **37 of 70**, plus 1 tie.
- Still clearly longest (1.5 times or more):
  - L22 `predict`, `limit`, `transfer`
  - L24 `predict`, `only` (2.6 times)
  - L27 `predict`, `ignored`, `real`, `rank`, retry
  - L28 `predict`, `borrow`
  - L26 `transfer` (one-word names)
  - u6 `visitor` (2.5 times), `last-card` and its retry

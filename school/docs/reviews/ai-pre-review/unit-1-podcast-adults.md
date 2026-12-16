# AI pre-review report: Unit 1, the podcast script, the adults' page and the fixed pages

This is the report of an AI reviewer (Claude Fable 5.2, 16 December 2026), saved as it was written. It is **not** a
scholar's, teacher's or safeguarding review. The reviewer read the draft against a fixed checklist, fixed what was
clear-cut and listed the rest. Some wording quoted below was changed again afterwards: see
`../ai-pre-review.md` for what was adopted, and the lesson files for the current text.

---

All paths are under `school/`. This is an AI pre-review, not a scholar's or teacher's review. The checker ends with no errors and no warnings. `content/pages.yaml` and the SVG are untouched; no ids, slugs, `sources` lists or chapter start times changed. I did not run the tests; the Lesson 1 strings and option ids that the e2e journey test uses are unchanged.

## 1. Changes made

**`content/courses/is-g06/lessons/l01.yaml`**
- open/`clues` `mark` · said the cloth around the pale patch "has faded less" (backwards: a covered patch fades less) · "A pale rectangle on the cloth shows where something stood for a long time."
- read/source 49:6 `teach` · generalised the verse to every report, dropping its condition (Pickthall "an evil-liver") · "If someone who cannot be trusted brings them news, they are to check it before they act on it."
- read/source 49:6 `applies` · "serious news" is not in the English shown · "Nobody in our case is like the person in the verse. …"
- read · `evidence` and `guess` had no gloss block; "rumour" used throughout, never explained · two gloss blocks added; text ends "A guess that is passed from person to person is called a rumour."
- case/`tell` correct option · told the child to "Send a private message to the organiser" · "Tell the organiser quietly: …"
- case/`retract` · hint "Look for the message with no name in it" gave the answer; no adult route for the named pupil · new hint; correct feedback adds "If the name is still being passed on, tell a trusted adult."
- case/`tell` · hint "goes to one responsible person" gave the answer; idiom "put on the spot" · new hint and unsure.
- case/`note` correct feedback · "The explanation was wrong" over-claims · "The table was empty for a different reason."
- case/`sawguess` · "pale mark where the box stood" put an inference under "I saw"; no hint · "There is a pale mark on the tablecloth."; hint added.
- repair/`why-correct` hint · restated the correct option · "Read the correction one sentence at a time. What is each sentence for?"
- transfer · "A picture is going round", "sent everyone into a panic", "costs a minute" · plain wording.
- explore · "says that Prophet Muhammad taught: …", no number or narrator, attribution not in the `about` line · "A report in Sahih al-Bukhari (number 6018), narrated by Abu Hurayrah, says that whoever believes…"
- paper · "sort the sentences" named none · the four sentences are listed.
- eight option sets · correct option was the longest · distractors lengthened with their reasoning, two correct options trimmed.

**`content/courses/is-g06/lessons/l02.yaml`**
- read/source 49:11-12 `applies` · "They are about the way it is done" claimed more than the verses · "Asking how to put it right kindly is this lesson's own step."
- read/source Bukhari 6018 `teach` · "This report gives a simple test" · "We can take a simple test from this report…"
- read · the "three tests" were never taught and were named three different ways in feedback, though recall 1 asks for them · new text block (true, kind, to the right person); feedback, unsure and hints aligned to it.
- hints for `predict`, `undo`, `which-message`, `only-true` · each pointed at the answer · reworded as nudges.
- repair/safety · idiom "telling tales" · "Telling is not disloyal or unkind."
- idioms "catches lots of people", "dreading", "making a new scene" · plain wording.
- case/`helphurt` · no hint · hint added.
- `only-true` correct option · reworded to "…and who hears them, matter too."
- six option sets rebalanced as above.

**`content/courses/is-g06/lessons/l03.yaml`**
- open story and sort `i5` · "house point" (a British school custom) · "a point for your team" / "a team point".
- `predict` · the correct option was the only one without a "because"; feedback called sentence 2 an "example" while the sort files it as a conclusion · options are now "Only the first." / "All three of them." / "Only the second."; feedback consistent.
- read/source Bukhari 1 `applies` · "The report is about a person's own intention, which that person knows" goes beyond the `about` line · "We take the report as a reminder to look at our own intentions."
- repair text · "The report is a mirror…" · "Use the report as a mirror for yourself, not as a window into other people."
- `more` · ambiguous "in its own words" · "in the course's own words".
- transfer hint · "Look for 'the author writes'" gave the answer · new hint.
- paper · three colours asked for, but the talk has no example sentence · the tidying-a-room sentence is added as a fourth.
- `covers` and transfer `reason` option sets rebalanced.

**`content/courses/is-g06/lessons/l04.yaml`**
- listen 103:1 gist · "an oath by time, the part of the day when the light is going" merged two readings; Pickthall has "By the declining day" · "…an oath by the late part of the day, when the light is going. Many scholars explain the Arabic word as time itself." Explore opening changed to match.
- read text · "It asks what the time was used for" (the surah asks nothing) · "A question we can take from it is this: …"
- sort `i1` · "a promise counts" had no faith cue · "a promise matters to Allah".
- example "Truth" move · showed her own honesty, not encouraging another · a classmate wants to hide the pot; she says "Let's tell the teacher."
- transfer story · "a rumour goes round", unexplained · "a rumour, a story that nobody has checked, starts to spread".
- transfer `reason` `none` feedback · "The surah is about ordinary time" · "The four things in the surah can be done in ordinary time."
- `what-patience` unsure · gave the answer · a thinking prompt.
- sort `i5` feedback · no reason · reason added.
- three option sets rebalanced.

**`content/courses/is-g06/units/u1.yaml`**
- investigation steps · minutes added to 17, not 20 · report step is 10.
- `timeline` · placing "hall opens" before the photo needed an unstated assumption · Clue C reads "taken inside the hall"; `why` states the inference.
- `next` hint · "It names a number" pointed at the only option with a number · "It tells you who knows the seal."
- teachback model · "Nobody has yet checked…" is not shown by any clue · "No clue says whether the seal is still unbroken."
- `second-hand` correct feedback · no adult route for the named pupil · added.
- `shown` · no hint · added.
- `ca.1` · joke distractors; unsure and hint gave the answer · plausible near-miss lists; new unsure and hint.
- `ca.3`, `cb.1`, `cb.2` hints · gave the answer · reworded.
- `ca.5` · "put on the spot"; "your cousin does not know where the claim came from" is not in the prompt · reworded; adult route added.
- `cb.3` · prompt stated the answer; "Arriving late" was not believable · prompt no longer restates the verse; distractor is "Leaving a classmate out of a game." (id `late` kept).
- `cb.4` · the poster was never shown, so the sort could not be checked · prompt quotes the poster.
- `ca.4`, `cb.5` and other option sets rebalanced.

**`content/courses/is-g06/podcast.yaml`**
- c1 · the Sunni framing was never stated · one sentence added.
- c2 · plain-words line for 49:6 dropped the verse's condition and sat next to "my friend" · condition restored, plus "Your friend is not like that person… Check first."
- c2 · "In it Prophet Muhammad teaches that…"; "both of them are allowed" reads as a ruling · "It says that whoever believes… So you have two choices."
- c3 · the classmate's accusation of a pupil went unanswered · "Nobody has shown that anything was taken, so no name belongs in this story."
- c3 · "why he carried the box" (nobody said he did) · "why he helps with the collection".
- c3 · "Islam is what a Muslim does" (unqualified) and "Ihsan is doing both as well as you can" · "Set side by side like this, islam means…; Ihsan means doing it with care, remembering that Allah sees you."
- c3 · 3:159 restated as a general instruction · says it speaks to Prophet Muhammad about leading his community and that the course borrows the order.
- c4 · "Kaaba"; "makes room for the person beside them" stated as practice · "Ka'bah"; described as the course's question about someone who needs support.
- c4 · "Families and countries can start the month…"; "hurting their feelings"; learner's "And the third is giving." · "Communities can begin the month a day apart."; "by hurting them"; "Is the third one giving?"
- c5 · "Musa arrives at a well, far from home… at the back" contradicts Lesson 19 (water, not well) and adds detail; bare "Musa" · retold from 28:23-26 with "Prophet Musa"; learner's detail is now "he watered the flock… and then turned aside into the shade".
- c5 · 59:9 identified with the hosts as fact; "Someone told someone." · "Scholars explain that these people are those hosts."; "Much of it reaches us in reports."
- c6 · "a note on the door" contradicts Lesson 1; "Nobody has counted it yet" contradicts Clue A; "The course ends with a verse…" (4:135 is in Lesson 29) · all three aligned; 4:135 restated with the lesson's limit.
- c7 · "ask the person whose turn it was" · "ask the teacher who keeps it".

**`content/courses/is-g06/adults.yaml`** (false as written, not product claims)
- `lesson` · "Every lesson has the same five steps" (lessons 10 and 13 have six) · "follows the same pattern, usually in five steps"; label now "I am not sure yet".
- `care` · offered "a fuller version" that Lesson 10 says is unwritten · says so.
- `care` · "every unit repeats" the safety exception (units 2 and 6 never state it) · "the course repeats in several units".

**`assets/register.yaml`**
- `alt_before`, `text_equivalent` · never gave the bubble's words; said "school hall" · words added; "a hall".
- `alt_after` · said the note is under the photo (the bubble is); the print pack gets only this text · corrected, with the note's words.
- `used_in` · unit page omitted · added.

## 2. Decisions for a human scholar or teacher

1. **Attribution of reports.** `sources/hadith.yaml` says attribution is unverified, so I removed "Prophet Muhammad taught/teaches" for Bukhari 6018 in Lesson 1 and the podcast. Lesson 3's explore still says Umar "passed on what he heard Prophet Muhammad say". Confirm, then restore or remove consistently.
2. **49:6.** "Evil-liver" is glossed as "someone who cannot be trusted"; the lesson then applies one idea to an honest friend. The gloss and the limit need approval.
3. **Surah al-Asr.** "Many scholars explain the Arabic word as time itself" is my marking of the writer's unmarked "oath by time". Patience is taught only as "staying steady in doing what is right", with "waiting and putting up with anything" as the misconception. Check that this does not exclude patience in hardship.
4. **islam, iman, ihsan in the podcast.** My rewording follows Lesson 5; the Muslim 8 open question still stands.
5. **49:11-12 as displayed.** Learners see "lewdness" and "eat the flesh of his dead brother". The note says only "a strong picture". Decide whether a plain-words note is needed.
6. **Podcast doctrine.** Left unchanged: "Getting ready is part of the act" (washing is usually described as a condition of prayer), "Before the prayer a Muslim washes", and zakat as "a duty with rules" beside sadaqah as "a free gift".
7. **Safeguarding.** The investigation's best answer has the child ask the organiser to check a seal after a suspected loss. A fictional pupil, "Sam", is named as accused. I replaced private messaging to an adult with speaking quietly.
8. **Lesson 3.** "You get no reward at all" is treated only as "not in the report"; a scholar may want a line on whether it is true. "Our team lost because…" is filed as conclusion only; a child may fairly say example.
9. **Checks.** `cb.3` is still easier than `ca.3`. The investigation retry keeps the same case and the same answer ("Nowhere").
10. **Smaller points.** "Oath" is unexplained in Lesson 4. The SVG uses about a dozen colours outside the authoring palette. It has no people or faces and matches Lesson 1, the investigation and the podcast. The podcast grew from 1,553 to 1,720 words (143 a minute); chapter starts are within about 15 seconds.

## 3. Product claims to verify against the code

Likely wrong as built:
- `content/pages.yaml` help: "Every question has a hint. Every question also has **Show me the answer**, which gives the answer and the reason." Sort tasks show a hint only if one was written (11 elsewhere have none) and have no "Show me the answer".
- `content/pages.yaml` help: "You can always choose **I am not sure yet**. It leads to a simpler start." Only choice questions have it.
- `adults.yaml`: "Every question gives feedback on every option, including "I am not sure yet"." and "Hints and answers are always available, and nothing is locked." Same cause.
- `content/pages.yaml` help: "Unless you choose otherwise, nothing is saved at all." `rememberUi` stores the menu language without "Remember on this browser"; Privacy does not list it.
- `content/pages.yaml` help: "Recitations and the podcast will be added when they have been recorded by people and checked." `podcast.yaml` allows a disclosed synthetic voice.
- `adults.yaml`: "The Privacy page explains exactly what that means and what the school has switched off." Privacy says host retention is unconfirmed and lists nothing switched off.
- `adults.yaml`: "It never holds what the learner typed or chose." The record holds per-goal states derived from answers.
- `adults.yaml`: ""Can apply" means two unaided answers in different situations." The code also requires one to be an application.

Absolute, or beyond what a static site can guarantee:
- `content/pages.yaml` privacy: "The school keeps nothing about you. This page says exactly what does and does not happen."
- privacy: "Nothing. There are no accounts, no sign-in, no cookies, no adverts, no analytics and no tracking. The pages load nothing from other companies. No form on this site sends what you type or choose to anyone."
- privacy: "It holds no name, no answers, nothing you typed and no time more exact than a day. It never leaves your device."
- privacy: "To send a page to you, the network that hosts this site has to see the internet address of your device for that moment, as happens with every website. The school's own software keeps no record of visits."
- privacy: "The school does not tell those sites who you are or which page you came from."
- help: "Your answers are never saved and never sent anywhere." · "**Clear this browser** removes everything the school stored here." · "It stays inside this browser." · "Each file is checked before it is kept." · "Your browser's own zoom works too, up to four times bigger." · "It never reads the Arabic of the Qur'an, because a machine voice is not a recitation."
- about: "Every lesson, answer, printable sheet and source is free for everyone. There is no sign-up, no payment, no advert and no tracking. Nothing is locked behind another lesson. The same pages go to everyone."
- `adults.yaml`: "The school keeps no accounts and receives no answers." · "There is no sign-up and no advertising, and no analytics script runs on these pages." · "The school has no chat, no comments, no public gallery, no upload and no microphone use." · "It never asks for a name, an age, a school or a location."
- `podcast.yaml` c1: "There are no marks, and nobody is listening to you."

Review, approval and corrections:
- `adults.yaml`: "Every page carries its review status." · "Until a named teacher and a named scholar have approved a lesson, the page says "Draft" and the edition cannot be published as a release." · "Approvals are recorded against the exact text that was reviewed, so any later change reopens the review." · "It has not yet been reviewed by a safeguarding lead, a health educator or a scholar, and it will not be released until it has." · "The Sources page lists every one and says how it was checked." · "The answers page gives every answer with its reason." · "Where Muslims follow different recognised practices, a lesson says that they differ and does not test one of them as the only correct form." · "Pictures show places and objects, never prophets or their families."
- `content/pages.yaml` about: "Until a qualified teacher and a scholar have checked a lesson, the page says **Draft**. The public school will open only with lessons that named people have reviewed." · "The course teaches from within mainstream Sunni Islam, as Islam Museum does, and says so."
- `content/pages.yaml` errata: "When something in a lesson is wrong, it is fixed and listed here." · "An adult can report it on the Islam Museum project page." (no route given) · "A correction to a source or a translation is checked against every lesson that uses it before the fix is published."

## 4. Statements not word for word in a cited source, and not yet in `docs/facts-to-verify.md`

- **Lesson 1:** "someone who cannot be trusted" for "evil-liver"; the definitions of evidence, guess, verify and rumour.
- **Lesson 2:** the gloss of backbite; "It uses a strong picture…"; "They do not say you must stay silent…"; the test drawn from Bukhari 6018 ("If it is not, silence is better"); "Sometimes what is good is to speak"; the three tests; the gloss of dignity.
- **Lesson 3:** "This is the first report in the collection"; "The report was first told in Arabic"; "It gives nobody a way to see inside someone else"; "Nobody can see another person's intention"; that Umar heard it from Prophet Muhammad.
- **Lesson 4:** "one of the shortest surahs… three verses"; "Many scholars explain the Arabic word as time itself"; "patience" for "endurance" and "encourage" for "exhort"; the definition of patience and "That is not what the surah asks"; "The last two need other people"; what the surah "does not say"; "a promise matters to Allah"; "Time is the one thing nobody can get back."
- **Unit 1 checks:** "Insulting nicknames are named in the verse itself"; "this verse does not name" leaving a classmate out; "The first sentence is a fair summary of the report."
- **Podcast** (the file has no podcast section at all):
  - "nearly a hundred years old"; "the first one in Sahih al-Bukhari"; "Another person's intention is hidden from you".
  - The three definitions of islam, iman and ihsan.
  - The restatements of 49:6, 3:159, 2:183-185, 2:271, 2:264, 28:23-26, 59:9 and 4:135.
  - "Before the prayer a Muslim washes and finds the direction of the Ka'bah in Makkah"; "Getting ready is part of the act".
  - The fasting sentence; "Communities can begin the month a day apart"; the zakat and sadaqah definitions.
  - The migration sentence and "Scholars explain that these people are those hosts".
  - The Aishah, Khadijah and al-Bukhari sentence.
  - Every pronunciation entry.

## 5. Counts

I counted 39 choice option sets in `l01` to `l04` and `u1.yaml` (main questions, reasons, retries, case follow-ups and check items).
- **Before:** the correct option was the single longest in 31 of 39, and at least 1.5 times the next longest in 12.
- **After:** 7 of 39 (single shortest in 11, in between or tied in 21); none is 1.5 times the next longest.

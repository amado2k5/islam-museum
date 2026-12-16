# AI pre-review report: Unit 8, the refresher cards and the exhibition

This is the report of an AI reviewer (Claude Fable 5.2, 16 December 2026), saved as it was written. It is **not** a
scholar's, teacher's or safeguarding review. The reviewer read the draft against a fixed checklist, fixed what was
clear-cut and listed the rest. Some wording quoted below was changed again afterwards: see
`../ai-pre-review.md` for what was adopted, and the lesson files for the current text.

---

**AI pre-review of Unit 8, the refresher cards and the exhibition. This is not a scholar's review.** `SCHOOL_PARTIAL=1 node tools/check.mjs` ends with no errors and 0 warnings. Step minutes add to 15 in lessons 29 to 32 and to 20 in the investigation. Lesson 32 restates lessons 1 and 4 accurately. The register entry and both SVGs pass check F and are unchanged.

## 1. Changes made

**l29.yaml**
- `open/predict` option `unseen` feedback · idioms "cross with you", "who pays for your silence" · now "angry with you", "who loses when you stay silent".
- `choose/case/not-seen/silence` option `kind` feedback · said "Mina kept a point she had not earned", but the branch outcome says nobody could settle it · now "The point was never settled… Jon's team went without a point it had earned".
- same block, option `cost` feedback · idiom "it landed on the team" · now "the team that was in the right lost a point because of it".
- `choose/case/say-out/reply` option `sorry` feedback · idiom "less use to Mina" · now "less help to Mina".
- `transfer` option `correct` feedback · "the mistake to own up to" · now "the mistake you have to admit".
- `paper` · "into the right halves" (correct or right-hand?) · now "into the half where it belongs".
- `mend`, `reply`, `silence`, `transfer` · correct option was the only detailed one · distractors lengthened with believable detail; feedback still fits.

**l30.yaml**
- `repair/fix` option `resign` · "Cup filled to the line" clashed with the picture, where the dotted line marks full at the rim · now "Three-quarters of a cup: 2 tokens", and mark that level on the cup.
- `repair` text · "one whole cup that somebody paid for" (four buyers each paid for a quarter) · now "one whole cup of popcorn that those buyers paid for".
- `explore` · sent a child to pour rice or beans at home without asking · now begins "Ask at home first."
- `read/example` setup · idiom "by eye" · now "without measuring".
- `predict` option `dear` feedback · "written up" · now "written on the sign".
- `transfer.reason` option `cost` feedback · "Cheap or dear" · now "Cheap or expensive".
- `predict`, `pattern`, `transfer`, `transfer.reason` · length gave the answer away · correct trimmed in `predict`, distractors lengthened elsewhere.

**l31.yaml**
- `read/source h:bukhari-2320` teach · dropped "a Muslim plants a tree or sows a crop", so it claimed more than the `about` line · now restates the `about` line in full.
- `repair/origin` item `o3`, `transfer` option `careful`, option `must` feedback, `recall r2` · same shortening · now "When a Muslim plants and a bird, a person or an animal eats from it, that counts as charity".
- `repair/origin` item `o4` · "rota" unexplained · now "A rota (a list of turns)".
- `transfer.retry` prompt · "Which is the careful version?" did not fit two of the three options · now "Which response is the most careful?".
- `predict`, `transfer`, `transfer.retry` · length · distractors lengthened.

**l32.yaml**
- `transfer` story · the correct option and the model answer rely on "the organiser's note", which the story never mentioned · story now says "The organiser's note showed that the box had been moved to the office before the photo was taken."
- `repair/seen` option `never` feedback · answered the question but never said why it was not the best choice · now says it is a fair but general question for a teacher, and points back to the question about your own action.
- `read/source q:103:1-3` applies · "two words from it: good deeds", but the English shown says "good works" · now "one idea from it: good deeds".
- `repair` text · "What it says is being held back is something small" was hard to follow · now "It warns people who hold back something small."
- `recall r1` · "praying without paying attention" · now "praying but paying no attention to the prayer", matching the lesson's own gist.
- `transfer`, `transfer.reason`, `transfer.retry` · idioms "land on someone", "on the strength of a guess" · now "soon points at someone", "because of a guess".
- `transfer.retry` option `maybe` feedback · no adult route for the glass · now adds "Telling an adult about the glass keeps people safe without a name."
- `predict`, `transfer`, `transfer.reason`, `transfer.retry` · correct option far the longest · correct trimmed, distractors lengthened; `loyal` feedback now also acknowledges leaving names out.

**u8.yaml**
- `summary_points[2]`, `investigation/reason` sequence item for Bukhari 2320, `checks.b.4` item `n3` · same hadith shortening · now "When a Muslim plants…".
- `investigation/reason` sequence item for 4:135, `checks.b.1` option `self` feedback · "those closest to you" is wider than the verse · now "your parents or your relatives".
- `checks.b.5` option `neither` feedback · said "The shed has not changed" although Bea painted a wall · now "Ali changed nothing in the shed".
- `checks.b.5` hint · pointed at Ali · now "No changes are allowed this term. What does each pupil's work show about that?".
- `checks.a.3` prompt · "pray without paying attention" · now "pray but pay no attention to their prayer".
- `investigation/look/problems` item `p3` feedback · "Fair treatment uses the same rule for all" contradicted the fix · now "A shelf is fair when the people it is meant for can use it."
- `investigation/reason/justify` option `waste` feedback · now also says 7:31 speaks about eating and drinking.
- `investigation/choose/permission` option `friends` feedback · "A show of hands" · now "A vote among pupils".
- `checks.b.4` item `n4` feedback · "rotas" · now "taking turns to water".
- `checks.a.5` option `small` · "stray kit" · now "clothes".
- `permission`, `justify`, `paper-plan` and its retry, `ca.2`, `ca.4`, `ca.5`, `cb.1`, `cb.2`, `cb.3`, `cb.5` · length · distractors lengthened or correct trimmed.

**bridges.yaml**
- `pillars` option `beliefs` feedback · "These are things Muslims believe in" for a list of five, where lesson 5 teaches six · now "These are some of the things…".
- `pillars` options · tested option carried "for those who are able" · now names only (the phrase stays on the card); `character` now says "fasting in Ramadan".
- `prayer` example · "in order: standing, bowing, prostrating, sitting" stated an order the card does not teach · "in order" removed; a 34-word sentence split.
- `prayer` idea · "schools of law" unexplained · now "(traditions of scholars who explain the details of practice)".
- `reference` example · "a reference is always shown together with the passage" is untrue of checks and summaries · now "each lesson shows the passage itself beside its reference".
- `sources` options · length · correct trimmed, distractors lengthened.

**exhibition.yaml**
- `models[clear]` · named no principle and did not say what the writer would do, both of which the rubric requires for "clear" · both added; comment rewritten to match.
- `models[strong]` · never said who benefits or who could be hurt, which the rubric requires for "strong" · rewritten (595 characters) to show all four strong lines; comment rewritten.
- `steps[0]` · no trusted-adult route in an open task · added "If a case reminds you of something real that worries you, tell a trusted adult. You do not need proof."
- `cards.sources src-newcomers` prompt · "welcomed" where the verse says "love" · now "loved".
- `cards.cases case-cast` · "a leg in plaster" · now "a broken leg".

## 2. Decisions for a human scholar or teacher

1. **l32 `read/listen maun`, gist for 107:1-3.** "(Many translators write \"the Judgement\" here.)" is an unsourced claim and a typed alternative rendering. Without it, "the person who denies the religion… pushes the orphan away" could be read by a child as describing people of other faiths. Suggested addition to the block's `note`: "The surah describes behaviour. It is not a description of any group of people."
2. **l32 gist for 107:4-5 and gloss `heedless`; u8 `ca.3`; l32 `recall r1`.** "Pay no attention to their prayer" reads Pickthall's "heedless of their prayer" as inattention. Whether the verse means that, or neglecting or delaying the prayer, is a scholar's call. A neutral wording: "who are careless about their prayer".
3. **l31 and u8, Sahih al-Bukhari 2320.** I restored "a Muslim plants a tree or sows a crop" from the `about` line. Please confirm against a printed edition and confirm this is the wording wanted for a mixed audience. "Notice the list. It is not only people." is commentary.
4. **l32 `read` text: "Would I still do this if nobody ever knew?"** For an eleven-year-old this could cause worry or stop visible good deeds. Suggested addition: "If you are not sure of your answer, do the kind act anyway."
5. **bridges `pillars`.** Three points to confirm:
   - "Five main acts of worship" counts the testimony as an act of worship.
   - The printed testimony wording is "no god but Allah and that Prophet Muhammad is His messenger", and the build will insert the honorific in the middle of it.
   - The `beliefs` distractor still lists five of the six beliefs in lesson 5.
6. **bridges `sources`.** Two points:
   - "The Qur'an is the word of Allah, revealed to Prophet Muhammad" is in the course's own voice; if framing is to be stated, "Muslims believe that…".
   - The closing question offers only Qur'an, hadith or "the speaker's own addition", which leaves out scholars. Suggested: "…from a hadith, from what scholars have explained, or the speaker's own idea?"
7. **bridges `prayer`.** "Prostrating (kneeling with the forehead on the ground)" is a simplification; confirm.
8. **l31 `transfer.retry` option `remove` feedback.** "Linking is allowed, and often wise" reads like a ruling. Suggested: "People often link a teaching to a modern idea, and that can help."
9. **l30 `repair/pattern`.** The fictional seller does both halves of the pattern in "Woe unto the defrauders", and the learner is asked to match them to the verses. The lesson elsewhere says not to judge the seller. Also the course's own claim: a clear high price "is not the problem".
10. **u8 `investigation/reason/justify`.** Qur'an 4:135, a verse about testimony, is the model reason for moving picture books. It is marked as the pupil's own step.
11. **Hints.** They follow lesson 1's style and point at a feature of the right option. Closest to giveaways: l29 `mend`, u8 `cb.1` ("The list starts with you"), `cb.3`, `ca.1`.
12. **Checks A and B.** Same goals and kinds, but outcome 31's "source or project" skill is tested only in B (a five-line sort), and outcome 29's application only in A.
13. **Pictures.** In the stall drawing the gap is about a fifth of the cup by height (about 23% by area) against "about a quarter" in the text. The "full" label sits close to the right post. The phone-width check is still pending.

## 3. Statements not word for word in a cited source and not in `docs/facts-to-verify.md`

- **l29:**
  - "It warns against following your own wishes and so turning away from what is true" ("from truth" is Pickthall's bracket).
  - "The verse is about being a truthful witness."
  - The glosses of justice, witness and bias.
  - "A witness is needed most when speaking is awkward."
  - u8 `cb.1`: the verse names "the people you would most want to protect", and that is "where fairness is hardest to keep".
- **l30:**
  - "The seller can see everything… The buyer usually cannot check."
  - A clear, agreed price is not the problem.
  - Asking for a full cup is fine on its own, and the warning is about the two together.
  - "The verses speak about measuring and weighing, not about the price."
  - A scale that shows weight when empty counts as a short measure.
  - The glosses of exchange, measure and short measure.
- **l31:**
  - "This verse speaks to all people, the Children of Adam."
  - "It is not only people."
  - "Both are easy to overlook: each looks small."
  - "A modern project… goes wrong only when someone says that the source itself commands it."
  - "Linking is allowed, and often wise."
  - "The report describes a good deed and how it counts."
  - u8 `ca.1`: the verse "sets one limit" and "does not ask people to go without".
  - The glosses of waste and original teaching.
- **l32:**
  - The gists' paraphrases (denies, pushes away, does not encourage, pay no attention, hold back).
  - The glosses of small kindness and heedless.
  - "It ends with little things."
  - The self-question drawn from 107:6.
  - "Some good deeds cannot be hidden."
  - "The surah does not say that a deed must be large or noticed."
  - "people", "good deeds", "encourage" and "patience" for Pickthall's "man", "good works", "exhort" and "endurance".
- **u8:**
  - "Fair treatment is owed to everyone by the same rule."
  - "An exchange is fair when the buyer gets what was promised" (lesson 30 defines it differently).
  - "A small, safe, quiet act counts" (as what is not said).
  - "A plan can show understanding…".
- **bridges:**
  - "Every surah also has a name."
  - "Like the pillars that hold up a building."
  - The made-up family's year.
  - "Words are said in each one."
  - "A collection name, a number and a narrator are the signs of a hadith."
- **exhibition:**
  - "This verse praises people who…" (59:9).
  - "This report links belief to three everyday behaviours."
  - Every "principle" named in the place cautions, for example "paying attention in prayer" and "sincere giving".
  - "A fine room does not make anyone kind."

## 4. Counts

There are 40 choice questions in these files, counting main, reason, retry, case follow-up, check and bridge questions. As drafted, the correct option was the longest in 33 of 40 (one of those a tie). After the edits it is the single longest in 13 of 40, tied in 2 more, and in no question is it 25% or more longer than the next option.

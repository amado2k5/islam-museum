# ChatGPT's review of Islamic Studies 1 (is-g01), 16 December 2026

An AI review, not a review by a person. ChatGPT was asked not to approve the course, and did not: its verdict was
"NOT APPROVED — major revision required".

- Reviewer: ChatGPT (OpenAI), in the founder's own Chrome; the model shown was "6.2 Sol High".
- One chat in the founder's account, 16 December 2026 (its address is private and is not recorded here).
- Review copy: the whole course as one PDF of 334 pages (`school/tools/review-pdf.mjs`; never committed).
- It worked 13 minutes 36 seconds and said it had read "334 of 334 pages" in full.
- It said it had not tested the live website, the Listen button, lesson timings or children's responses, nor checked
  the Arabic character by character against the frozen text.
- The request it was given is in `review-log.json` (`request`). The findings below are its own report file.
- Two things the reviewer typed are not kept, because this repository never carries them typed: the honorific sign
  after the Prophet's name, shown below as [honorific sign], and Arabic script, shown as [Arabic text not kept].
  Nothing else in the reviewer's words was changed.

# IS-G01 — strict pre-human-review defect register
**Islamic Studies 1: Thank you, Allah | Grade 1 | Draft edition 2026.12-draft.1**

| Severity | Count |
|---|---:|
| Critical | 0 |
| High | 39 |
| Medium | 103 |
| Low | 2 |
| **Total** | **144** |

**334 of 334 pages read in full for course-content review.** All 32 lessons, eight investigations, 16 check forms, eight summaries, four refreshers, final exhibition, podcast, source and picture registers were included. I used PDF text extraction (consolidating exact repeated boilerplate, repeated source quotations and image-prompt wording), inspected all 49 distinct embedded raster illustrations and all seven coded picture types, and checked raster image/option associations at their printed locations. This was not a 334-page full-size layout inspection, a child trial, an audio/listen test, a byte-by-byte Tanzil comparison, or an audit of unrelated Grade 6–12 works in the shared source register. No learner-content pages remain unread. The PDF is the evidence, not the live site; no claim is made that the live interface is accessible or that the published contents are identical.

**Verdict: DO NOT APPROVE.** Major revision is required before a qualified Sunni scholar, primary teacher, accessibility reviewer and supervised child pilot see a release candidate. This is an AI pre-review, not a religious ruling or human sign-off. Findings group repeated instances of the same defect so counts refer to distinct repair tickets, not raw occurrences. Critical = immediate severe harm or fundamentally dangerous release defect; high = substantive source/doctrine, child safety, validity, or fundamental access failure; medium = consequential comprehension, fact, pedagogy, or picture issue; low = peripheral print/provenance defect only. No risk to a child is classified low simply because it concerns age or a picture. No critical ticket was assigned because the draft does not instruct a child to fast or touch dangerous items as an explicit duty; the dangerous ambiguity around child fasting and sleeping-animal touching is nonetheless high and release-blocking.

## Reference audit and boundaries
| Source as printed | Result |
|---|---|
| Qur’an 2:172 (Al-Baqara) | Valid; good provision and gratitude in worship. Food application apt; day/night use weak. [Quran.com](https://quran.com/2/172); [Arabic Corpus](https://corpus.quran.com/translation.jsp?chapter=2&verse=172). |
| Qur’an 16:114 (An-Nahl) | Valid; lawful/good provision and gratitude to Allah. Lesson applications should not omit the lawful aspect or attribute human helping directly to the verse. [Arabic Corpus](https://corpus.quran.com/translation.jsp?chapter=16&verse=114). |
| Qur’an 31:14 (Luqman) | Valid; gratitude to Allah and parents, mother’s burdens named. The PDF has parents; do not replace that with carers when reporting source itself. [Quran.com](https://quran.com/31/14). |
| Qur’an 2:83 (Al-Baqara) | Valid; covenant with Children of Israel, goodness to specified people and good speech, prayer and zakat. Legitimate ethical application but identify context; unrelated gardening, story-retelling and chores are applications, not literal ayah meaning. [Arabic Corpus](https://corpus.quran.com/translation.jsp?chapter=2&verse=83). |
| Sahih al-Bukhari 8 (Ibn Umar) | Valid continuous reference, Book 2, hadith 1. Names testimony, prayer, zakat, Hajj then Ramadan fasting. Restatement lists them faithfully; lesson 10 loses the exclusive-worship part of testimony, lessons 19–20 test an alternate sequence as one source-prescribed order, lesson 14 and Unit 8 checks attribute unrelated content to it. [Bukhari 8](https://sunnah.com/bukhari:8). |

**No wrong verse numbers or nonexistent hadith numbers were identified.** The serious failures concern attribution, meaning, application, truncation of doctrine and assessment. Pickthall wording appears consistent with the passages checked; a human reciter must still verify Arabic glyphs, punctuation, and the frozen edition. The online Arabic Corpus has a transcription typo in one Pickthall version of 31:14 (“partners”); the PDF correctly reads parents. Do not introduce that error.

Additional primary evidence used to evaluate proposed fixes: [Q 2:187](https://quran.com/2/187) dawn-to-nightfall fasting; [Q 2:185](https://quran.com/2/185) Ramadan and exceptions (scholar to check age-appropriate teaching); [Abu Dawud 4403](https://sunnah.com/abudawud:4403) prepubertal accountability; [Q 9:60](https://quran.com/9/60) eligibility for zakat; [Q 3:97](https://quran.com/3/97) ability and pilgrimage; [Muslim 16a](https://sunnah.com/muslim:16a) fasting before Hajj in another authentic narration; [Bukhari 335](https://sunnah.com/bukhari:335) earth as place of prayer; [Q 31:15](https://quran.com/31/15) gratitude does not mean unlimited obedience; [Q 10:67](https://quran.com/10/67) and [Q 25:47](https://quran.com/25/47) day/night; [Abu Dawud 4811](https://sunnah.com/abudawud:4811) thanking people; [Tirmidhi 1956](https://sunnah.com/tirmidhi:1956) kindness as charity. Suggested additional sources are proposals for a qualified scholar to confirm and contextualize; do not add adult passages verbatim to child audio, or raw legal details.

## Findings (ordered by physical PDF page)
Locations use the actual grey-line headings and record IDs; continuation pages inherit the last heading. Additional page references in each ticket mark repeats or related records. Page numbers count PDF pages from cover = 1.

### IS-G01-R1-001 — MEDIUM — Review copy / contents (cover)
**Location:** PDF p. 1; record `No grey-line record ID`; Contents items 10–19.
**Words / visual at fault:** “0. Unit 1 check, form B” through “9. Unit 3 summary”
**Evidence / effect:** Leading digit clipped/missing in contents lines; item 10 becomes 0. Review-copy only navigational defect.
**Proposed fix:** Fix list rendering and regenerate; confirm no pagination truncation.

### IS-G01-R1-002 — HIGH — Course page: Islamic Studies 1: Thank you, Allah
**Location:** PDF p. 3; record `is-g01`; Before you start / take them in any order.
**Words / visual at fault:** “You can start here. No other course needed”; “Take them in any order.”
**Evidence / effect:** Allah, Qur’an, Prophet and report are prerequisites but introduced only in refreshers at pp283–286; lessons 12, 19–20 and 29–32 build sequentially. A novice cannot infer the water story or earlier symbols if skipping.
**Proposed fix:** Make a mandatory optional-to-repeat welcome card introducing Allah as the One Creator worthy of worship, Qur’an as Allah’s revealed words and Muhammad [honorific sign] as His messenger; recommend numbered order, especially Units 3–5 and 8.

### IS-G01-R1-003 — MEDIUM — Course page: Islamic Studies 1: Thank you, Allah
**Location:** PDF p. 3; record `is-g01`; Course introduction and glossary throughout.
**Words / visual at fault:** “Start the first case”; “investigation”; “unit check”; “record”; “self-review rubric”; “exhibition”
**Evidence / effect:** Adult-facing labels presented in learner flow are abstract; novice Grade 1 child may not understand where to go. No Grade 0.
**Proposed fix:** Use child-facing “Start lesson 1”, “Try it together”, “Show what you know”, “My picture show”; put adult academic terms outside child audio.

### IS-G01-R1-004 — HIGH — For parents and teachers
**Location:** PDF p. 6; record `is-g01 adults' guide`; Sound and listening / all lessons.
**Words / visual at fault:** “Listen reads English only”; “A recitation has not been recorded”
**Evidence / effect:** The primary access path for emergent readers cannot model recitation or Arabic terms; lesson 10 asks listening to the testimony, while no verified recording exists. A child alone cannot complete it. The PDF cannot establish if Listen covers answer options/hints or screen-reader focus.
**Proposed fix:** Require a grown-up for these lessons until reviewed audio exists; provide individual tested spoken prompts, choices, feedback and approved pronunciation/recitation; make recitation adult-only, not a scored prerequisite.

### IS-G01-R1-005 — MEDIUM — For parents and teachers
**Location:** PDF p. 6; record `is-g01 adults' guide`; Care and adult guide.
**Words / visual at fault:** “get help from a trusted person straight away”
**Evidence / effect:** Good starting safeguard but no concrete child-language safety distinction or instructions for disclosure, no guidance not to pressure child to thank unsafe adults; recurring lessons encourage contact/gifts.
**Proposed fix:** Adult guidance: never compel gratitude, touch, disclosure, giving, fasting or obedience; child can say no, stop, seek another safe adult. Follow local safeguarding policy for disclosures. No personal family/money/food disclosures.

### IS-G01-R1-006 — MEDIUM — Unit 1: Thank you for food
**Location:** PDF p. 8; record `is-g01.u1`; Unit overview (all 8 units).
**Words / visual at fault:** “About 39 minutes: four lessons, an investigation and a check”; “Unit check 5 min · a second set of questions”
**Evidence / effect:** 39 = 24+10+5, excludes second optional form, summary/refreshers, adult preparation. User says two forms per unit; unclear if one or both expected.
**Proposed fix:** State that second form is optional alternative/retry, summary separate; if both mandatory revise estimated total. No timed checks.

### IS-G01-R1-007 — HIGH — Unit 1, Lesson 1: Food is a gift
**Location:** PDF p. 9; record `is-g01.u1.l1`; Course template, all 32 lessons and 16 checks.
**Words / visual at fault:** “6 min · 4 steps”; 4 MCQs plus story, source, worked example, activity, self-check and 2 recall questions; checks “5 min”
**Evidence / effect:** 32×4 =128 lesson MCQs and 16×5=80 check MCQs, plus optional practice, repeated audio, transitions and drawing. Six minutes is unvalidated and reading all aloud with wait time can exceed it; 5 min for a source and five three-option questions is optimistic. PDF page count is not lesson duration because all panels are expanded.
**Proposed fix:** Pilot with 6–7-year-olds, measure time including wait/retry, make one scenario plus one transfer task core, source/extra examples optional; split if needed; advertise tested range, no rush.

### IS-G01-R1-008 — MEDIUM — Unit 1, Lesson 1: Food is a gift
**Location:** PDF p. 9; record `is-g01.u1.l1`; Home/Story headings, all units.
**Words / visual at fault:** “Watch how Lina thanks”; “Look”; “Thank”; “Watch how we order”
**Evidence / effect:** PDF shows textual micro-sequences without corresponding illustrated movement/state in many lessons; “watch” implies an animation not established in PDF. For a child who cannot read independently, action labels and abstract pictures do not substitute for demonstration.
**Proposed fix:** Rename “Listen and try” or provide two/three distinct stills or verified animation plus spoken explanation; ensure text equivalent includes action, not just prop.

### IS-G01-R1-009 — HIGH — Unit 1, Lesson 1: Food is a gift
**Location:** PDF p. 9; record `is-g01.u1.l1`; What can Lina say? / p11–12 “Thank Allah” image / p13 activity.
**Words / visual at fault:** “Thank you”; “Thank Allah”; “thank you, Allah”
**Evidence / effect:** Initial question does not specify whom to thank; family/helper and Allah are both defensible. Milk/rice illustrate food not gratitude; child may not know Allah or Muslim expression. “Thank Allah” vs generic thanks distinction not taught until later.
**Proposed fix:** Use early built-in introduction; model “Alhamdulillah” (all praise belongs to Allah) with simple meaning, optionally “thank You, Allah”; thank helpers too; not a mandatory formula. Ask “Who do Muslims believe gives us these good things?” or accept both.

### IS-G01-R1-010 — HIGH — Unit 1, Lesson 1: Food is a gift
**Location:** PDF p. 10; record `is-g01.u1.l1`; Step 2 and all source panels; checks A/B Q3.
**Words / visual at fault:** “O ye who believe … wherewith … render … worship”; p44 “enjoined … beareth … weaning … journeying”; p180 “covenant … kindred … orphans … poor-due … ye slid back … be averse”; hadith “testimony of faith … pilgrimage”
**Evidence / effect:** Even read aloud these archaic/technical forms exceed typical six-year-old comprehension; repeating whole verses 19 times and lengthy report does not scaffold their meaning. 2:83's historical reproach can confuse a child about who has done wrong. Full source vs application is not consistently distinguished.
**Proposed fix:** Keep entire unaltered Arabic/Pickthall in a clearly adult-only expandable source; child hears one accurate plain-English sentence and one concrete example. Explain Allah, worship, prophet, messenger and pillar with checked examples. Do not score recall of archaic wording.

### IS-G01-R1-011 — MEDIUM — Unit 1, Lesson 1: Food is a gift
**Location:** PDF p. 10; record `is-g01.u1.l1`; Hint/uncertainty pattern in 32 lessons and 16 checks.
**Words / visual at fault:** “Which one can you eat?” p11; “Which one has wheels?” p54; “Use one hand” p80; “Who has nothing?” p118; “Ask or guess?” p128; “Which city?” p168; “Soft or hard?” p230; “Between water and drinking” p266
**Evidence / effect:** Some cues effectively identify the key with absurd distractors, while others are tautological or meaningless (“What did we hear?”, “Who packs?”, “Is it safe?”). Help after a mistake is good; it should not be a measure of independent mastery.
**Proposed fix:** Use independent first attempt, a meaningful cue one level below solution, then an explanation and fresh scenario. Track practice vs independent at adult level only; allow no response.

### IS-G01-R1-012 — HIGH — Unit 1, Lesson 1: Food is a gift
**Location:** PDF p. 10; record `is-g01.u1.l1`; Food is a gift, “Who gives us food?” / restatement.
**Words / visual at fault:** “Allah gives good food. Eat it, and give thanks to Him.”
**Evidence / effect:** Q2:172 addresses believers, tells them to consume good provision and thank Allah in the context of worship; imperative “Eat it” sounds like child must eat everything or a personal ruling (dietary restrictions, allergies, hunger/food insecurity); no distinction of gratitude from eating.
**Proposed fix:** “Muslims believe Allah provides good things to eat. We can thank Allah for food. A grown-up helps us choose food that is safe for us.” Separate source meaning and application.

### IS-G01-R1-013 — MEDIUM — Unit 1, Lesson 1: Food is a gift
**Location:** PDF p. 10; record `is-g01.u1.l1`; Definition / p13 recall / p40 summary / refresher p283.
**Words / visual at fault:** “thankful means glad and saying thank you”
**Evidence / effect:** Gratitude is recognition/appreciation, not an obligatory happy feeling or spoken response. A child can be tired, sad or non-speaking and thankful.
**Proposed fix:** “Thankful means noticing something good and appreciating it. We can think, say or show thanks.” Avoid judging emotion/speech.

### IS-G01-R1-014 — HIGH — Unit 1, Lesson 1: Food is a gift
**Location:** PDF p. 11; record `is-g01.u1.l1`; All MCQs, “Try” and both check forms.
**Words / visual at fault:** “A shoe / An apple / A stone”; “A bus is not a pillar”; “Toys cannot tell”
**Evidence / effect:** Most distractors are absurd categories rather than plausible child errors; successful taps demonstrate object recognition or exclusion, not gratitude or understanding. The same target repeated immediately and check forms reuse lesson clues. E.g. U3 A Q3 fruits/toys/things in Islam, U4 A Q3 games/songs/main things, U8 A Q3 loud/hide/good.
**Proposed fix:** Use two credible actions or a picture-based scenario requiring child to explain reason; e.g. thank Allah, thank helper, or both (ask explicitly for both); oral retell and adult observation. Remove arbitrary absurd negatives; assess independent transfer without hints.

### IS-G01-R1-015 — MEDIUM — Unit 1, Lesson 1: Food is a gift
**Location:** PDF p. 11; record `is-g01.u1.l1`; Which one is food?; p12 rice example.
**Words / visual at fault:** “A shoe” (pair of shoes); “Kick the bowl” (spilled mug); “Throw it away” (spilled mug)
**Evidence / effect:** First asset is two shoes; identical spill image represents two distinct actions and is wrong type of vessel; pictures can mislead or imply accidents are wrongdoing.
**Proposed fix:** Use matching singular item and actions or remove action pictures; describe accidental spill separately without shame.

### IS-G01-R1-016 — HIGH — Unit 1, Lesson 1: Food is a gift
**Location:** PDF p. 12; record `is-g01.u1.l1`; Picture-option convention across units and checks.
**Words / visual at fault:** Pictures beside action, emotion or religious concept answers (e.g. milk and rice both “Thank Allah”; closed door repeatedly “Say nothing”, “Hide”, “Go away”, “No, never”)
**Evidence / effect:** Images cannot portray these different answers; a prereader can learn repeated door/empty plate = wrong, positive object = right, or mistake an object for an action. The correct choice frequently repeats the hero image (sunset, bus, mat, bag). This is not a valid picture-tapping assessment.
**Proposed fix:** Use actual event-state panels with explicit spoken choices; if no image can communicate the answer use audio-only choice buttons or adult verbal response. Remove repeated correctness-correlated icon assignments; have children interpret every option without labels before release.

### IS-G01-R1-017 — MEDIUM — Unit 1, Lesson 1: Food is a gift
**Location:** PDF p. 12; record `is-g01.u1.l1`; Lesson-template feedback and check forms.
**Words / visual at fault:** “Yes.”; “The words say messenger”; “It asks goodness”; “Try again”; “A thank-you is better.”
**Evidence / effect:** Many feedback lines simply repeat key or moralize rather than correct the misconception. Particularly U3–U8 correct feedback frequently only “Yes.”; no feedback explains why zakat differs from gifts or why prayer differs from a mat.
**Proposed fix:** Each key: one short reason; distractor: acknowledge understandable interpretation, model better action; avoid rote repeated try-again. Keep explicit “I’m not sure” and one retry without judgement.

### IS-G01-R1-018 — MEDIUM — Unit 1, Lesson 1: Food is a gift
**Location:** PDF p. 13; record `is-g01.u1.l1`; Step 4 / I did… / without a screen across course.
**Words / visual at fault:** “I pointed… I said…”; “Check your own work”; “Draw … Colour …”
**Evidence / effect:** Self-ticks require adult mediation and can imply performance even when the task is inaccessible (visual, motor, speech, disability, no supplies). Repeated drawing means actual lesson time is longer.
**Proposed fix:** Adult checks child-selected indicator; accept pointing, AAC, gesture, selecting prepared card, acting or dictating; no requirement to draw, speak or write. Specify optional drawing.

### IS-G01-R1-019 — MEDIUM — Unit 1, Lesson 2: Water is a gift
**Location:** PDF p. 15; record `is-g01.u1.l2`; Water is a gift, Step 2 / source.
**Words / visual at fault:** “Water is a gift”; Q16:114 “Eat the good things Allah gives you. Give thanks for them.”
**Evidence / effect:** Verse concerns lawful and good food/provision and gratitude, not specifically washing or water; simplification omits lawful aspect (halal). Core application is reasonable if labelled; it is not the verse's direct topic.
**Proposed fix:** “Allah tells believers to eat good food that is allowed and to thank Him. We can also thank Allah for water.” Consider Q21:30 or 16:10–11 as adult source for water.

### IS-G01-R1-020 — MEDIUM — Unit 1, Lesson 2: Water is a gift
**Location:** PDF p. 16; record `is-g01.u1.l2`; Which one can water help? / feedback.
**Words / visual at fault:** “A book … Water would spoil a book”; “Plants drink water”
**Evidence / effect:** Water can help clean a water-resistant book, and plant 'drinking' is metaphorical. Clear plant is intended but question overbroad.
**Proposed fix:** “Which living thing needs water to grow?” Plant roots take in water; use plant versus nonliving object.

### IS-G01-R1-021 — MEDIUM — Unit 1, Lesson 2: Water is a gift
**Location:** PDF p. 17; record `is-g01.u1.l2`; Hana has muddy hands / cat / p18 activity.
**Words / visual at fault:** “Water washes hands”; sand “would not clean them”; “A sock” with shoes; “Pour a little water on a plant”
**Evidence / effect:** Water and soap are preferable for handwashing; sand picture includes bucket; cat image includes animal rather than water alone; random watering can overwater.
**Proposed fix:** Say “Water and soap help wash muddy hands”; choose matched image, water only if soil needs it with grown-up. Leave ritual washing for Grade 2.

### IS-G01-R1-022 — MEDIUM — Unit 1, Lesson 2: Water is a gift
**Location:** PDF p. 18; record `is-g01.u1.l2`; Learning goal and self-check.
**Words / visual at fault:** Goal “name two things water does”; self-check “I named one thing water does”; recall “Name one thing”
**Evidence / effect:** Actual task watering plant does not demonstrate two examples.
**Proposed fix:** Ask child to point to drinking and growing/washing pictures and tell two things (or accept one as supported beginning); align goal/check.

### IS-G01-R1-023 — HIGH — Unit 1, Lesson 3: Day and night
**Location:** PDF p. 20; record `is-g01.u1.l3`; Day and night, story; p22 MCQ feedback; p40 summary.
**Words / visual at fault:** “At night we see the moon”; “Night is dark”; “Light means day”
**Evidence / effect:** Moon is often visible during day and not every night; lights can shine at night; dawn/twilight and some high-latitude seasons complicate absolute claim.
**Proposed fix:** “The Sun makes daytime bright. At night the sky is usually dark; sometimes we see the Moon in daytime too. Stars are easiest to see at night.” Ask about clearly labelled sky, not generic light.

### IS-G01-R1-024 — MEDIUM — Unit 1, Lesson 3: Day and night
**Location:** PDF p. 20; record `is-g01.u1.l3`; Day and night source.
**Words / visual at fault:** Q2:172 “Allah gives good things. We eat them and give thanks.”
**Evidence / effect:** Food verse does not address day/night. Juxtaposition makes child think day/night are things to eat.
**Proposed fix:** Use Q10:67 or 25:47 with a scholar-reviewed one-sentence child meaning about day/night, then gratitude application.

### IS-G01-R1-025 — MEDIUM — Unit 1, Lesson 3: Day and night
**Location:** PDF p. 21; record `is-g01.u1.l3`; Which one do we see at night? / p22 night example.
**Words / visual at fault:** “A bowl” with plate, “A school bus”; “Day” vs “Night”
**Evidence / effect:** A child can see bowl/bus at night; question not restricted to sky. Day picture and next question's day option repeat window/sun. Night itself is represented by crescent, potentially moon-only.
**Proposed fix:** Ask “Which of these is an object you may see in the night sky?” or contrast two skies and ask time shown; use labelled object illustrations.

### IS-G01-R1-026 — MEDIUM — Unit 1, Lesson 4: Say thank you
**Location:** PDF p. 25; record `is-g01.u1.l4`; Say thank you story.
**Words / visual at fault:** “Say it softly … Then smile.”; p27 “Frown and go”
**Evidence / effect:** Gratitude should not require a smile or soft volume; sensory, speech, mood and disability differences. A child may politely decline blanket or help.
**Proposed fix:** “Say, sign, point or think your thanks if you would like.” Model a polite no as legitimate; do not score facial expression.

### IS-G01-R1-027 — MEDIUM — Unit 1, Lesson 4: Say thank you
**Location:** PDF p. 25; record `is-g01.u1.l4`; Say thank you, source panel.
**Words / visual at fault:** “Allah asks people to give thanks for His gifts.” Q16:114
**Evidence / effect:** Reasonable broad application, but the actual verse specifically tells believers to eat lawful/good provision and thank Allah in worship. It does not address helping Gran or setting spoons directly.
**Proposed fix:** Child meaning: “Allah tells us to thank Him for good food He allows us to eat.” Then “We can also show thanks by helping a safe helper.” Cite thanking-people report separately.

### IS-G01-R1-028 — MEDIUM — Unit 1, Lesson 4: Say thank you
**Location:** PDF p. 26; record `is-g01.u1.l4`; Which is a thank-you act? / p27 examples.
**Words / visual at fault:** “Clear your cup”; “Tear it” (cracked mug), “Kick the shoe” (ball)
**Evidence / effect:** “Clear your cup” idiom may mean empty cup, wipe cup, or remove it. Cup picture only shows mug; torn blanket pictured as broken cup and shoe kick as ball.
**Proposed fix:** “Put your empty unbreakable cup on the tray, if a grown-up says it is safe.” Use before/after states, not unrelated objects.

### IS-G01-R1-029 — MEDIUM — Unit 1, Lesson 4: Say thank you
**Location:** PDF p. 28; record `is-g01.u1.l4`; My work / paper.
**Words / visual at fault:** “Then help with one small job”; “Make a thank-you card”
**Evidence / effect:** Assumes reachable caring adult and ability to choose a safe task or make card; adult should guide explicitly.
**Proposed fix:** Invite imagined trusted helper or safe real one; choose supervised small job or point to a ready-made card.

### IS-G01-R1-030 — MEDIUM — Unit 1 investigation
**Location:** PDF p. 29; record `is-g01.u1 investigation`; Unit 1 investigation.
**Words / visual at fault:** “Draw them in a row on paper”; “Tell a grown-up what you made”
**Evidence / effect:** Three drawings plus walk may take longer than ten minutes; some households lack supplies or food security; activity can be performed orally.
**Proposed fix:** Choose one or two things anywhere safe (including story pictures); adult draws or child points; invite a reason not count.

### IS-G01-R1-031 — MEDIUM — Unit 1 check, form A
**Location:** PDF p. 30; record `is-g01.u1 check A`; Unit 1 check A Q1 and p33 Q5.
**Words / visual at fault:** “Only new toys / Food and water / Nothing”; “It is a small cup of water. What can we do? … Still say thank you.”
**Evidence / effect:** Only new toys is an implausible absolute, while food/water are examples not exhaustive. “Say nothing” may be a child expressing thanks inwardly or through actions.
**Proposed fix:** Ask “Name or point to two gifts you can thank Allah for.” Accept varied answers and internal/nonverbal thanks.

### IS-G01-R1-032 — HIGH — Unit 1 check, form A
**Location:** PDF p. 31; record `is-g01.u1 check A`; Unit 1 check A Q2.
**Words / visual at fault:** “What does water do?” / “Makes noise” marked wrong; “Helps plants grow” marked correct
**Evidence / effect:** Running water, waves and rain really can make noise. A valid observation is penalized.
**Proposed fix:** Ask “How does water help plants?” include dry soil vs growing plant; accept any correct use when open question.

### IS-G01-R1-033 — MEDIUM — Unit 1 check, form A
**Location:** PDF p. 34; record `is-g01.u1 check A`; Check A feedback and p39 check B.
**Words / visual at fault:** “Is it too small to be glad?” / “Is light a gift?”
**Evidence / effect:** Leading yes/no and rhetorical cues measure agreement, not reasoning; child could lack water or have distress in bright light.
**Proposed fix:** Ask “How might water help someone thirsty?” or “What helps this plant grow?” No demanded feeling.

### IS-G01-R1-034 — MEDIUM — Unit 1 check, form B
**Location:** PDF p. 35; record `is-g01.u1 check B`; Unit 1 check B Q1 image.
**Words / visual at fault:** “A brush” pictured as socks; “Dates” 4 brown fruits
**Evidence / effect:** The option’s picture contradicts label; dates may look like nuts, unfamiliar without model. Child pointing at brush cannot find it.
**Proposed fix:** Use actual brush image and introduce dates as fruit by name, perhaps beside real food.

### IS-G01-R1-035 — MEDIUM — Unit 1 check, form B
**Location:** PDF p. 37; record `is-g01.u1 check B`; Unit 1 check B Q4.
**Words / visual at fault:** “A neighbour gives Rami bread. What can he do?”
**Evidence / effect:** Some children are taught not to accept food from an adult without caregiver approval; food might contain allergens. “Step on it”/“Grab and run” are silly.
**Proposed fix:** “A trusted grown-up says the bread is safe to take. How can Rami thank the neighbour?” Include a polite refusal as valid.

### IS-G01-R1-036 — MEDIUM — Unit 1 check, form B
**Location:** PDF p. 38; record `is-g01.u1 check B`; Unit 1 check B Q5.
**Words / visual at fault:** “Sunshine on a plant. What can we do?” “Ignore it” / “Block it” / “Be thankful”
**Evidence / effect:** Shade can protect some plants and ignoring sunshine is not an inherently wrong action; goal is gratitude, not a gardening rule.
**Proposed fix:** “What could we thank Allah for when we see a plant growing?” Child names sun/water.

### IS-G01-R1-037 — MEDIUM — Unit 2: People who help us
**Location:** PDF p. 42; record `is-g01.u2`; Unit 2 overview.
**Words / visual at fault:** “Many hands help our days.”
**Evidence / effect:** Figurative/unnatural phrase; object mug does not show people or acts.
**Proposed fix:** “People help us every day. We can notice what they do and thank them.” Use a two-object before/after laundry/meal icon.

### IS-G01-R1-038 — MEDIUM — Unit 2, Lesson 5: Helpers at home
**Location:** PDF p. 44; record `is-g01.u2.l1`; Helpers at home, story.
**Words / visual at fault:** “Who washed them? Think of a kind grown-up”; “Muslims thank Allah and thank helpers” using Q31:14
**Evidence / effect:** Verse specifically thanks parents, including mother’s burdens; does not itself name all helpers. Child might wash own socks, use laundry service, or have absent/deceased/unsafe parents.
**Proposed fix:** Keep exact parent meaning; separately apply to safe helpers (hadith on thanking people, e.g. Abu Dawud 4811, after verification). Say “Someone may have washed them. Think of a safe helper or a story helper.” Never force disclosure.

### IS-G01-R1-039 — MEDIUM — Unit 2, Lesson 5: Helpers at home
**Location:** PDF p. 45; record `is-g01.u2.l1`; Which one shows help? / p69 check B Q1.
**Words / visual at fault:** “A stone did not help anyone”; “A broken cup … does not show help”; “A clean shirt … Someone washed it”; “A broken toy” (cracked cup)
**Evidence / effect:** Stones can help (e.g. build), broken objects may be repaired, shirt may be new or cleaned by child. Static objects don't show who helped.
**Proposed fix:** Give before/after examples (“Noor’s grown-up washed her muddy shirt” vs unrelated scene). Show broken toy if used. Ask who did what.

### IS-G01-R1-040 — MEDIUM — Unit 2, Lesson 5: Helpers at home
**Location:** PDF p. 46; record `is-g01.u2.l1`; Rami full jug / Maya bed.
**Words / visual at fault:** “Someone filled it”; “Someone made it for her”; “Too bad” / “I am cross” marked wrong
**Evidence / effect:** An ordinary object does not establish helper or emotional response; a child may be cross for another reason and still thankful.
**Proposed fix:** Make story specify person who did task; ask what kind words they could say, not judge feelings.

### IS-G01-R1-041 — MEDIUM — Unit 2, Lesson 6: Thank a grown-up
**Location:** PDF p. 49; record `is-g01.u2.l2`; Thank a grown-up vocabulary and p52.
**Words / visual at fault:** “Name one care”; “I named a care”; “Draw a care”
**Evidence / effect:** Unidiomatic abstract noun as countable object; “care takes time” reasonable but needs concrete action.
**Proposed fix:** “Name one way someone looks after you, e.g. cooks soup.” “Draw one helpful thing.” 

### IS-G01-R1-042 — MEDIUM — Unit 2, Lesson 6: Thank a grown-up
**Location:** PDF p. 50; record `is-g01.u2.l2`; Which shows care?.
**Words / visual at fault:** “A torn page” shown as intact closed book; “An empty box” shown as packed suitcase; “A warm coat for cold”
**Evidence / effect:** Literal visual labels mismatch, empty box could be used kindly and torn page could be repaired. “A warm coat for cold” unnatural.
**Proposed fix:** Use a child-ready coat on cold day described in prompt, clear matching visual contrasts; “a warm coat on a cold day.”

### IS-G01-R1-043 — MEDIUM — Unit 2, Lesson 7: More helpers
**Location:** PDF p. 54; record `is-g01.u2.l3`; More helpers: Q31:14 application; p58–59 Help back.
**Words / visual at fault:** “Allah asks us to thank Him and our carers”; “Allah asks us to be thankful to those who care.”
**Evidence / effect:** These replace parents named in the verse with a broader class. Inclusion is desirable but misattributes the generalization to scripture.
**Proposed fix:** “This verse teaches gratitude to Allah and parents. We can also thank other people who help.” Add verified source for thanking people, not a fabricated verse meaning.

### IS-G01-R1-044 — MEDIUM — Unit 2, Lesson 7: More helpers
**Location:** PDF p. 54; record `is-g01.u2.l3`; Neighbour definition / p57 / U2 B Q2 p70.
**Words / visual at fault:** “Word neighbour means someone who lives near you”
**Evidence / effect:** No neighbour appears in lesson story (driver, teacher, baker); closed door may mean anyone, not neighbour.
**Proposed fix:** Include a concrete next-door/nearby helper situation; no address or personal details. Use “person who lives near us.”

### IS-G01-R1-045 — MEDIUM — Unit 2, Lesson 7: More helpers
**Location:** PDF p. 55; record `is-g01.u2.l3`; Who helped? / rain example.
**Words / visual at fault:** “A cloud” (rain + sprout) and “A baker” (loaf); p56 “Hide the field”
**Evidence / effect:** Farmers, millers, drivers and rain may also have helped bread exist; prompt intends who baked it. Pictures only show products; “Hide the field” nonsensical.
**Proposed fix:** “Who made the dough into bread?” Name baker, then acknowledge other helpers; ask one reason to thank Allah for rain.

### IS-G01-R1-046 — HIGH — Unit 2, Lesson 8: Help back
**Location:** PDF p. 58; record `is-g01.u2.l4`; Help back, Step 1.
**Words / visual at fault:** “Lina sees a cup left on the floor”; “Put it on the table … That is a safe help.”
**Evidence / effect:** Mug illustration on saucer, not floor; ceramic may be heavy, hot, cracked, dirty; table picture is already set with multiple dishes; child can reasonably tell adult.
**Proposed fix:** “An empty plastic cup is on the floor. Ask a grown-up, then put it on a low tray if safe.” Show before/after. Accept telling adult.

### IS-G01-R1-047 — MEDIUM — Unit 2, Lesson 8: Help back
**Location:** PDF p. 61; record `is-g01.u2.l4`; Gran sets table / p62 definition.
**Words / visual at fault:** “What did Lina carry?”; “Carry the spoons”; “Put them on the shelf” (closed book image)
**Evidence / effect:** Lina folded a towel, did not carry spoons in worked example. Shelf may be high; share introduced without sharing story.
**Proposed fix:** Use hint “Which light, safe item could Sami carry?” Low shelf with grown-up; move “share” definition to lesson 27 or use it in story.

### IS-G01-R1-048 — MEDIUM — Unit 2 investigation
**Location:** PDF p. 63; record `is-g01.u2 investigation`; Unit 2 investigation.
**Words / visual at fault:** “Say thank you for each one. Tell a grown-up what you made. I made it.”
**Evidence / effect:** No drawing or object-making instruction; checklist impossible as written.
**Proposed fix:** Change output to three spoken/pointed examples and say how someone helped; drawing optional. 

### IS-G01-R1-049 — MEDIUM — Unit 2 check, form A
**Location:** PDF p. 64; record `is-g01.u2 check A`; Unit 2 check A Q1–2.
**Words / visual at fault:** “The helper and Allah” answer lacks picture for the combined concept; “Looking after someone” soup
**Evidence / effect:** For prereader an unlabeled correct option may be invisible relative to decorative door/toys; never use physical image of Allah. Soup represents food, not general caregiving.
**Proposed fix:** Read spoken options clearly; label “Who do Muslims thank, and who made the food ready?” offer oral answer; no picture of Allah needed.

### IS-G01-R1-050 — MEDIUM — Unit 2 check, form A
**Location:** PDF p. 67; record `is-g01.u2 check A`; Unit 2 check A Q5.
**Words / visual at fault:** “A grown-up who is not your parent helps. What now?” / “Wait for your dad”
**Evidence / effect:** Assumes dad/parent access; encourages immediate gratitude/contact with any adult regardless of safety. Adult guide more inclusive.
**Proposed fix:** “A safe helper approved by your grown-up helps you. How could you thank them?” A child can tell trusted adult or say thank you later.

### IS-G01-R1-051 — MEDIUM — Unit 2 check, form B
**Location:** PDF p. 72; record `is-g01.u2 check B`; Unit 2 check B Q5.
**Words / visual at fault:** “A friend of the family lends you a book. What now?”
**Evidence / effect:** Lending requires return, not merely gratitude, and friend of family is not inherently safe.
**Proposed fix:** Model “Thank you; I’ll return it with my grown-up.” 

### IS-G01-R1-052 — MEDIUM — Unit 3, Lesson 9: Five pillars
**Location:** PDF p. 77; record `is-g01.u3.l1`; Five posts picture / count distractors p78,80, p98, p171–173.
**Words / visual at fault:** Two cups=Two, four dates=Three, empty plate=Ten/Nine, apple=One
**Evidence / effect:** Some numerical options show wrong quantity (p79 “Three” has four dates); other options lack countable objects or show none, violating picture answering. Hand-count assumes five digits.
**Proposed fix:** Use same style of dots for each option, exact counts 2/3/5 or count posts verbally; count with a pointer if hands differ. 

### IS-G01-R1-053 — HIGH — Unit 3, Lesson 9: Five pillars
**Location:** PDF p. 78; record `is-g01.u3.l1`; Five pillars, Step 2; p76 overview and p81 recall.
**Words / visual at fault:** “five main acts. One is saying. One is praying. Three more come soon.”
**Evidence / effect:** Counting supports age; obscure 'one is saying' and 'acts' without explaining that first is testimony to belief/faith, not any speech. Here learners can't understand pillar metaphor before hearing all five.
**Proposed fix:** Name shahada, salah, zakat, Ramadan fasting, Hajj once in plain English and a simple icon each; “These five are important parts of Islam. Like posts helping hold up a roof.” No imposed personal performance.

### IS-G01-R1-054 — HIGH — Unit 3, Lesson 10: The words we say
**Location:** PDF p. 83; record `is-g01.u3.l2`; The words we say / Step 2 / p92–109 / p155–177.
**Words / visual at fault:** “They say there is one Allah”; “the first pillar is belief said”; “Islam rests on saying this belief”
**Evidence / effect:** Bukhari 8 testimony explicitly affirms exclusive worship of Allah, and Muhammad [honorific sign] is Allah’s messenger; mere numerical oneness and verbal saying alone omit essential worship and sincerity. “Belief said” is not a normal phrase; name shahada never taught.
**Proposed fix:** “The shahada is our testimony of faith: only Allah deserves worship, and Muhammad [honorific sign] is Allah’s messenger. Muslims believe this in their hearts and say it.” Grown-up models complete accurate meaning with approved audio, no coercive recitation/test. 

### IS-G01-R1-055 — MEDIUM — Unit 3, Lesson 10: The words we say
**Location:** PDF p. 83; record `is-g01.u3.l2`; What are words for? / p84 how shared / p99 A Q2.
**Words / visual at fault:** “Saying aloud”; “words … spoken and heard”
**Evidence / effect:** Words can also be signed, written or read; deaf/non-speaking children can communicate belief. Eating/wearing/throwing distractors trivial.
**Proposed fix:** Use “How does this grown-up tell us the two parts of the shahada?” accept spoken, signed, AAC and supported communication. 

### IS-G01-R1-056 — HIGH — Unit 3, Lesson 10: The words we say
**Location:** PDF p. 84; record `is-g01.u3.l2`; Keep / p86 / Unit 3 A Q5 pp101–102, B Q5 pp106–107 / summary p108 / guide p6.
**Words / visual at fault:** “We say them aloud, not draw them”; “Should we draw the words? … No, we say them”; “The words are drawn as writing.”
**Evidence / effect:** False dichotomy implies writing the shahada is impermissible or not possible. Shahada is written in Islamic calligraphy and educational texts; no need to turn asset policy into ruling. Question also confuses drawing with writing.
**Proposed fix:** “Our picture card stands for words we can hear. We are not practising Arabic writing today.” Remove check item; ask what the testimony means instead. 

### IS-G01-R1-057 — HIGH — Unit 3, Lesson 10: The words we say
**Location:** PDF p. 84; record `is-g01.u3.l2`; The words we say, Who do Muslims say is one? / refresher p283.
**Words / visual at fault:** “The sun / Allah / A toy”; “Who do Muslims say is one?”
**Evidence / effect:** Ambiguous grammatical wording and treats tawhid as numerical object-counting; sun/toy can each be one. References to Allah alongside objects must not imply Allah is an object in a count.
**Proposed fix:** “Muslims worship Allah alone. Who alone deserves worship?” Explain in gentle simple language. Use spoken options without visual depiction of Allah; do not turn it into arithmetic.

### IS-G01-R1-058 — MEDIUM — Unit 3, Lesson 10: The words we say
**Location:** PDF p. 85; record `is-g01.u3.l2`; Who is Prophet Muhammad?.
**Words / visual at fault:** “Allah’s messenger” vs “A bus driver”/“A baker”
**Evidence / effect:** Correct answer but prophet/messenger never explained, and symbols for professions show bus or bread, not people.
**Proposed fix:** Explain simply: Allah sent prophets to teach people about Him and how to live well; Muhammad [honorific sign] is Allah's messenger. Add one non-trick recall, without depicting prophets. 

### IS-G01-R1-059 — MEDIUM — Unit 3, Lesson 10: The words we say
**Location:** PDF p. 86; record `is-g01.u3.l2`; Lesson 10 end goal and recall.
**Words / visual at fault:** “I listened. I know they are said aloud”; Q “How are the words shared?”
**Evidence / effect:** The two essential meanings are not checked together; learner may know how talking works but not who Allah and His messenger are.
**Proposed fix:** Adult offers a choice to say/point to simple concepts or repeat the meaning, not certification of faith or performance.

### IS-G01-R1-060 — MEDIUM — Unit 3, Lesson 11: The prayer mat
**Location:** PDF p. 88; record `is-g01.u3.l3`; Word pray / p91 / Unit 3 B Q2.
**Words / visual at fault:** “pray means to worship Allah with words and movements”; “Worship of Allah”
**Evidence / effect:** This defines salah more than prayer generally; duʿa is also commonly called prayer and worship is unexplained. Children may confuse dua with ordered ritual.
**Proposed fix:** “Salah is a special prayer to worship Allah, with words and movements. Muslims also speak to Allah in dua.” Introduce “worship” as showing devotion to Allah, defer how/when to Grade 2.

### IS-G01-R1-061 — HIGH — Unit 3, Lesson 11: The prayer mat
**Location:** PDF p. 89; record `is-g01.u3.l3`; Prayer mat Step 3 and practice/p91 / p94, p104–106, p160–164.
**Words / visual at fault:** “The mat with a border”; “The towel is for drying”; “A clean place is enough”; “What is under your knees?”
**Evidence / effect:** Lesson explicitly allows towel and prayer without mat; plain mat need not have border, towel can be used in clean permissible place, and not all worship is salah. “A clean place is enough” falsely implies all prayer conditions satisfied (qiblah, purity etc. not taught yet); question is ruling in school's own voice. The knees cue excludes other postures/disability.
**Proposed fix:** Ask “Which picture shows the mat we used in this story?” Teach “A prayer mat is one way to have a clean place; Muslims can pray without it. Your grown-up can show you how in a later course.” For B Q4 replace with “Do all Muslims use a mat?” and no validity ruling.

### IS-G01-R1-062 — MEDIUM — Unit 3, Lesson 11: The prayer mat
**Location:** PDF p. 91; record `is-g01.u3.l3`; My work / p96 / Unit 3 investigation p97 and handout p109.
**Words / visual at fault:** “Roll a towel neatly”; “I pointed to a mat”; “Draw an open mouth and a listening ear” p86; “Draw a mouth saying words” p97; “number them one and two”
**Evidence / effect:** Rolling does not assess prayer understanding; mouth/ear depictions conflict with school conservative illustration approach (families vary); numbering/writing not necessary; drawing may be difficult for motor-impaired child.
**Proposed fix:** Point to a real mat and state what it is used for; use supplied speech bubble + mat cards, pointing or spoken numbering. No body parts required.

### IS-G01-R1-063 — MEDIUM — Unit 3, Lesson 12: Two pictures
**Location:** PDF p. 95; record `is-g01.u3.l4`; Which card comes first? / p96 objective.
**Words / visual at fault:** “Saying belief … It is first”; “Prayer is second”
**Evidence / effect:** Conventional ordering of first two is reasonable but lesson measures icon/order rather than meaning. Could imply performance must always occur in order.
**Proposed fix:** “In our list which card comes first?” Ask child to name the belief and prayer in words or demonstrate matching.

### IS-G01-R1-064 — MEDIUM — Unit 3 check, form A
**Location:** PDF p. 98; record `is-g01.u3 check A`; Unit 3 check A Q3 and B Q1 p103.
**Words / visual at fault:** “The report names five main what?” “Things in Islam”; “A pillar is what?” strong post
**Evidence / effect:** Assessment of vague word 'things' and literal post not understanding the religious concept; five objects repeated often.
**Proposed fix:** Ask child to name one or point to two specific pillar reminders. Keep counting as introduction, not final outcome.

### IS-G01-R1-065 — MEDIUM — Unit 4: Giving and fasting
**Location:** PDF p. 110; record `is-g01.u4`; Unit 4 and Grade 2 boundary.
**Words / visual at fault:** “We meet giving for others and fasting”; lessons 15–16 entire scope
**Evidence / effect:** Fasting definition/grown-up decision consumes two lessons but leaves religious month meaning, child exemption and positive participation untaught. Grade 1 should introduce the idea; Grade 2 explores belief/trust, cleanliness/prayer, Ramadan, not duplicate incomplete rules.
**Proposed fix:** Teach one brief accurate encounter (Ramadan, dawn to sunset, children not obliged, family kindness) and leave calendar, rulings and observance to Grade 2. Keep a simple preview that the next grade teaches more.

### IS-G01-R1-066 — HIGH — Unit 4, Lesson 13: Giving for others
**Location:** PDF p. 111; record `is-g01.u4.l1`; What can coins help with? / p112 source paraphrase.
**Words / visual at fault:** “Food for someone” correct; “A louder drum” wrong; “Giving to those in need is a main thing.”
**Evidence / effect:** Coins can buy a drum or be saved; prompt asks ability not generous purpose. Hadith lists zakat, not generic giving. Drum may be objectionable to some Sunni families but the problem is logic, not blanket instrument ban.
**Proposed fix:** “Which use of these coins helps someone who needs food?” Use food/other plausible purchase. Source: “Zakat is one of the five pillars.” 

### IS-G01-R1-067 — HIGH — Unit 4, Lesson 13: Giving for others
**Location:** PDF p. 112; record `is-g01.u4.l1`; Giving for others, story/definition; p115 / p142–143, p156, p161–164, p174.
**Words / visual at fault:** “Muslims give to help people in need. This giving is called zakat”; “zakat means giving a set share to those in need”; “Some people give food … clothes … coins”
**Evidence / effect:** Conflates obligatory zakat (specified assets/conditions and eligible recipients) with voluntary sadaqah/gifts. Q9:60 names eligible categories; Bukhari 8 names zakat, not any sharing. Clothes/food/snack gifts are not automatically zakat; juristic differences about child wealth and in-kind payment need adult note, not oversimplified claim.
**Proposed fix:** “Zakat is a special required kind of giving for Muslims when its rules apply. People can also give extra gifts or help; that is charity (sadaqah). Our sharing story is not a lesson on paying zakat.” Keep zakat name and adult note on differing rules; do not teach amounts.

### IS-G01-R1-068 — HIGH — Unit 4, Lesson 13: Giving for others
**Location:** PDF p. 113; record `is-g01.u4.l1`; Which picture shows giving? / Rami dates; p114 / U4 check A Q4 pp134–135; p260 snack sharing.
**Words / visual at fault:** “Bread for a neighbour” (loaf); “A broken jar” (cracked cup); “Rami has two dates … Give one” (plate of four dates); “A friend has no lunch … Share some food”
**Evidence / effect:** Bread image cannot show giving and plate count contradicts two/one. Sharing food is kind but some schools prohibit food sharing due to allergies, dietary rules or safety; child may need own food, should not feel obliged.
**Proposed fix:** Use two dates, then two separate plates with one each, with permission; “Tell a grown-up so they can help safely; share if allowed.” Accept keeping needed own food, offering help.

### IS-G01-R1-069 — MEDIUM — Unit 4, Lesson 14: Why people give
**Location:** PDF p. 116; record `is-g01.u4.l2`; Why share the apples? / p118 need, images.
**Words / visual at fault:** “Someone has none” accompanied by an apple; “Who needs help?” picture of empty plate, label “Sami with no apple”; “A full basket has enough”
**Evidence / effect:** Wrong image for no apple (shows apple); empty plate doesn't prove poverty or hunger. Basket/ spoon aren't people. “Need means not having something you must have” circular/abstract.
**Proposed fix:** A story states someone is hungry and has no snack, a grown-up offers food; illustrate full and empty plate in same scene (no people needed). Define “Need means something important for us, like food or water.”

### IS-G01-R1-070 — HIGH — Unit 4, Lesson 14: Why people give
**Location:** PDF p. 117; record `is-g01.u4.l2`; Why people give, source panel.
**Words / visual at fault:** “The Qur’an asks people to speak and act kindly” followed by Bukhari 8; “The meaning asks people to do good and speak kindly.”
**Evidence / effect:** Bukhari 8 does not instruct good speech; a purported Qur’an meaning displayed under unrelated hadith. Q2:83 contains good speech and care for specific people. Real source mismatch.
**Proposed fix:** Use Q2:83 explicitly with child meaning and context, or a verified charity hadith for this lesson, with appropriate citation. Change pp120 and 292 source register too.

### IS-G01-R1-071 — MEDIUM — Unit 4, Lesson 14: Why people give
**Location:** PDF p. 119; record `is-g01.u4.l2`; Why does Maya share her soup? / p120.
**Words / visual at fault:** “Giving is open help”; “Sharing is real help” vs “It is a game”
**Evidence / effect:** Giving can be private or playful; secrecy is not always bad when charity done discreetly (distinct from unsafe secrecy). Soup could be hot; sharing food without adult okay is not safe.
**Proposed fix:** “To help a hungry friend, with adult permission”; avoid saying giving must be public. 

### IS-G01-R1-072 — MEDIUM — Unit 4, Lesson 15: What is fasting
**Location:** PDF p. 121; record `is-g01.u4.l3`; What is on the plate? / p123, p132.
**Words / visual at fault:** “Dates and water” (water in glass beside plate); “Sami sees dates and water at sunset. What is this? Breaking a fast”
**Evidence / effect:** Question's answer not literally on plate; dates and water at sunset may be ordinary snack; feedback admits “It can be that” while key uniquely says breaking fast.
**Proposed fix:** Ask “What is on the table by the sunset window?” then “Sami's family has finished fasting; what are they doing?” 

### IS-G01-R1-073 — HIGH — Unit 4, Lesson 15: What is fasting
**Location:** PDF p. 122; record `is-g01.u4.l3`; What is fasting; p125 definition/recall; U4 B Q2/3 pp138–139; p143 summary.
**Words / visual at fault:** “In one month, many grown-ups fast. At sunset they eat again”; “fast means not eating or drinking for part of the day.”
**Evidence / effect:** Ramadan fasting runs from true dawn to sunset (Q2:187); 'part of the day' may mean skipping lunch or arbitrary time; it never identifies Ramadan by name in story. Sunset meal is not fasting itself. Definition needs safe, accurate first exposure.
**Proposed fix:** “Ramadan is a special month. Muslims who fast do not eat or drink from dawn until sunset. At sunset they break their fast. Children your age do not have to fast.” Keep suhur, detailed law, moon calendar to Grade 2.

### IS-G01-R1-074 — MEDIUM — Unit 4, Lesson 15: What is fasting
**Location:** PDF p. 124; record `is-g01.u4.l3`; Who fasts / picture feedback.
**Words / visual at fault:** “Many grown-ups” shown as dates; “Every baby” shown as bed; no one shown as empty plate
**Evidence / effect:** Images cannot denote age or who fasts; baby can see bed as appealing. The story should differentiate meal from people.
**Proposed fix:** Audio-supported response, child/adult discussion with safe explicitly stated fact; dates are meal symbol only.

### IS-G01-R1-075 — MEDIUM — Unit 4, Lesson 16: Who fasts
**Location:** PDF p. 126; record `is-g01.u4.l4`; Who fasts, night sky / p129.
**Words / visual at fault:** Moon and stars showing “A child and a grown-up talk about Ramadan”; “Families do what? … Different things” shown as two identical cups
**Evidence / effect:** Sky is not a talk; two cups identical contradict “different”; broad “families differ” may imply religious obligation is arbitrary.
**Proposed fix:** Show two different safe family celebration activities (story cards or audio); explicitly distinguish common teaching from differing customs.

### IS-G01-R1-076 — HIGH — Unit 4, Lesson 16: Who fasts
**Location:** PDF p. 127; record `is-g01.u4.l4`; Who fasts, Step 2 / adult guide p6 / Unit 4 overview p110 / p135, p140, p142.
**Words / visual at fault:** “Fasting is for people who are able”; “Your family chooses what is right”; “Skip all food” feedback “A child asks first”; “A small child wants to fast all day … Ask a grown-up”
**Evidence / effect:** Fails to state prepubertal children are not religiously obliged; ability alone not criterion, adults with illness/travel etc. may be excused. Family discretion phrasing can imply adult can require fasting as doctrine. Full-day withholding food/drink in a six-year-old is a safety concern.
**Proposed fix:** “Children your age do not have to fast. Eat and drink when you need to. Ramadan is a time to learn and join safe family activities; if you wonder, ask a trusted adult.” Adult note: obligation begins at religious maturity with conditions/exemptions; seek qualified advice. No child fasting exercise. Correct every check/summary.

### IS-G01-R1-077 — MEDIUM — Unit 4 investigation
**Location:** PDF p. 131; record `is-g01.u4 investigation`; Unit 4 investigation/summary.
**Words / visual at fault:** “Draw coins or gifts inside” jar; “Say who it can help”
**Evidence / effect:** Coins reinforce zakat conflation and actual monetary gifts; jar doesn't show recipient or voluntary help. Child may disclose family's poverty/charity.
**Proposed fix:** Make a pretend kindness jar with picture tokens (help, food with adult, words). Do not ask about money; label not zakat calculation.

### IS-G01-R1-078 — HIGH — Unit 4 check, form B
**Location:** PDF p. 140; record `is-g01.u4 check B`; Unit 4 check B Q5.
**Words / visual at fault:** “Which family way is right for all? … Families differ”
**Evidence / effect:** Not grammatically answering question; false dilemma on Ramadan: practice can differ while core obligations are shared, children exempt. 'Nobody knows' and 'Only one way' both vague.
**Proposed fix:** “Must a child your age fast in Ramadan?” “No. We can learn and celebrate with our family.” Or “Do all families have the same foods at sunset?” No.

### IS-G01-R1-079 — MEDIUM — Unit 5: A journey and all five
**Location:** PDF p. 144; record `is-g01.u5`; Unit 5 and grade progression.
**Words / visual at fault:** “A journey and all five”; p145 “A journey needs a packed bag”
**Evidence / effect:** Too much generic packing/counting vs basic religious identity; no named Kaʿbah or meaning of salah and shahada until corrected. Learner may finish with five props but no concepts.
**Proposed fix:** Use two Hajj lessons for naming Makkah/Kaʿbah and why special worship; review meaning of all five in simple contexts, not rites or maps. 

### IS-G01-R1-080 — MEDIUM — Unit 5, Lesson 17: A packed bag
**Location:** PDF p. 145; record `is-g01.u5.l1`; A packed bag opener / p147–148 / p166.
**Words / visual at fault:** “What is in the bag?” yet closed bag; “A toy bear” pictured as ball; “A puddle” spill; “What do travellers pack?” pond/tree/bag
**Evidence / effect:** Closed suitcase cannot show contents; distractors unrelated to Hajj; bag icon could mean travel to any destination. “Toy does not travel to Hajj” may be false if pilgrim brings toy.
**Proposed fix:** Use packed items open bag, choose suitable items (shirt, water bottle) with reason; then connect to special journey, not ordinary packing.

### IS-G01-R1-081 — HIGH — Unit 5, Lesson 17: A packed bag
**Location:** PDF p. 146; record `is-g01.u5.l1`; A packed bag, story / p149 definition, p176 summary.
**Words / visual at fault:** “Hajj means the journey to Makkah for those able”; “a journey needs a packed bag”
**Evidence / effect:** Hajj is pilgrimage with specified worship rites at a particular time, not every trip to Makkah; not all travel needs bag; adult and able once in lifetime (Q3:97); “able” vague. Missing Kaʿbah as central point.
**Proposed fix:** “Hajj is a special time of worship and journey to Makkah. Muslims who meet the conditions are required to do it once in life; grown-ups learn the details. A child can learn about it.” Name Kaʿbah, no rites/timing complexity.

### IS-G01-R1-082 — MEDIUM — Unit 5, Lesson 17: A packed bag
**Location:** PDF p. 148; record `is-g01.u5.l1`; Gran cannot travel yet; p169 A Q5.
**Words / visual at fault:** “Is that all right? … Yes, it depends”; “Rami is not able to travel now. Is that all right?”
**Evidence / effect:** Unnecessary personal ruling; able/adult distinctions unclear; Rami is a child. Legitimate answer but vague phrasing, bed icon implies illness or sleeping.
**Proposed fix:** “Do all Muslims go for Hajj every year?” “No; it is a special journey for those who meet the conditions.” No inference about specific Gran/Rami circumstances.

### IS-G01-R1-083 — HIGH — Unit 5, Lesson 18: The place
**Location:** PDF p. 150; record `is-g01.u5.l2`; The place, Step 1 / hints p151 / read card p152 / p153.
**Words / visual at fault:** “Which city is it?”; “The card says Makkah”; “Read the card with a grown-up.”
**Evidence / effect:** Actual SVG has no writing, label, or distinguishable city name. Black square with gold band between toy houses implies ordinary house or physically inaccurate layout; source register says no depiction of real named building but this visually references Kaʿbah. No taught recognition yet; child cannot read absent words.
**Proposed fix:** Adult names Makkah before question. Use clearly stylised Kaʿbah symbol labelled orally “The Kaʿbah in Makkah; a symbol, not a map or picture of the whole city.” Respect register policy or replace with non-representational journey icon. Ask child to recall city, not read card. 

### IS-G01-R1-084 — MEDIUM — Unit 5, Lesson 18: The place
**Location:** PDF p. 151; record `is-g01.u5.l2`; Story and source p152–153; U5 A Q3 pp167–168.
**Words / visual at fault:** “A report names Hajj, the journey to Makkah”; “Where is Hajj, the report’s journey?”
**Evidence / effect:** Displayed report only says pilgrimage, not Makkah. Some English translations parenthetically explain Makkah; Arabic Bukhari 8 says al-hajj. Hajj includes places outside Makkah city proper (e.g. Arafat).
**Proposed fix:** Attribute Makkah and pilgrimage to separate source Q3:97 or reliable Hajj reference; ask “Which pillar involves the special journey?” not what city report literally names. 

### IS-G01-R1-085 — MEDIUM — Unit 5, Lesson 18: The place
**Location:** PDF p. 152; record `is-g01.u5.l2`; What is near the city on the card?.
**Words / visual at fault:** “A boat” pictured with tap; “A bus stop” with bus; hills
**Evidence / effect:** Targets graphic recognition not Islamic geography; actual stylized hills on both sides not scale or actual scene. Option images contradict labels.
**Proposed fix:** Use same illustration, point to hills and explain “This is a simple symbol”; remove distractors and city-identification inference, no map assessment.

### IS-G01-R1-086 — MEDIUM — Unit 5, Lesson 19: Count to five
**Location:** PDF p. 155; record `is-g01.u5.l3`; Count to five: number choice p156 “Three”.
**Words / visual at fault:** “Four” (4 dates), “Three” (one apple), “Five” (five cards)
**Evidence / effect:** Wrong visual count for three, visible key copies target hero card while distractors use objects. Counts math not religious concepts.
**Proposed fix:** Same style of count dots or five identical cards; teach sequence orally; assess name-picture link after teaching.

### IS-G01-R1-087 — HIGH — Unit 5, Lesson 19: Count to five
**Location:** PDF p. 156; record `is-g01.u5.l3`; Count to five story and Try pp157–159 / U5 A Q4 p168–169 / summary p177.
**Words / visual at fault:** “Then fasting. Last is Hajj”; “Fasting is fourth”; “Hajj is last”; cited Bukhari 8 displayed in order pilgrimage, then fasting.
**Evidence / effect:** Two authenticated variants exist (Muslim 16a explicitly places fasting before Hajj; Bukhari 8 Hajj before fasting). Course conventional order is not wrong, but treating it as uniquely source-prescribed is wrong and contradicts displayed hadith.
**Proposed fix:** Use “In our picture list we put fasting before Hajj; authentic reports list these two in both orders.” Cite Muslim 16a along with Bukhari 8; remove marks on unique ordinal positions other than local list. Assess five names/meaning.

### IS-G01-R1-088 — MEDIUM — Unit 5, Lesson 19: Count to five
**Location:** PDF p. 159; record `is-g01.u5.l3`; My work / without screen / p165 investigation.
**Words / visual at fault:** “Number five boxes, one to five”; “Draw five cards … Walk your finger along and name each”
**Evidence / effect:** Requires numerals/writing and five separate drawings, planning/materials; 10 minutes may not suffice. Objective order five with help, self check only count/name last.
**Proposed fix:** Preprint five simple cards or use on-screen movable/tappable icons with audio; optional finger path; assess five recognition with support, no writing. 

### IS-G01-R1-089 — HIGH — Unit 5, Lesson 20: Match the five
**Location:** PDF p. 161; record `is-g01.u5.l4`; Match the five story, questions and p164 recap.
**Words / visual at fault:** “The words mean belief. The mat means prayer. The jar means giving. Dates mean fasting. The bag means Hajj.”
**Evidence / effect:** Icon stands as substitute for religious concept; child may believe dates=fasting, mat=prayer, all generosity=zakat, bag=Hajj. Missing shahada/salah/zakat names in learner-facing assessment; dates indicate breaking fast, not abstaining.
**Proposed fix:** Label icons reminders of concepts, add oral descriptions: testimony, salah, special required giving, Ramadan dawn-to-sunset fasting, special pilgrimage. Use same icon/description consistently. Ask child to name an act not prop.

### IS-G01-R1-090 — MEDIUM — Unit 5, Lesson 20: Match the five
**Location:** PDF p. 164; record `is-g01.u5.l4`; Match the five / paper task.
**Words / visual at fault:** “Pair two pictures with their names”; goal “match five pictures to five names”; “Draw lines from picture to name.”
**Evidence / effect:** Self-work only checks two; drawing to written names assumes reading and fine motor. Five-card match not actually tested by PDF.
**Proposed fix:** Adult says name, child points, repeats for up to five in manageable chunks; provide spoken names with picture cards, not written matching.

### IS-G01-R1-091 — MEDIUM — Unit 5 check, form B
**Location:** PDF p. 172; record `is-g01.u5 check B`; Unit 5 check B Q2/4/5.
**Words / visual at fault:** “The mat means what?”; “Which card goes with fasting?”; “Which card shows giving to a hungry neighbour?”
**Evidence / effect:** Dominantly prop-recognition; p162 two similar sunset images in different questions; not meaning. Hungry-neighbour giving not necessarily zakat.
**Proposed fix:** Ask “What is salah?” then “What happens when a Ramadan fast ends?” then “Which special giving is a pillar?” Distinguish charity.

### IS-G01-R1-092 — MEDIUM — Unit 6: Kind hands at home
**Location:** PDF p. 178; record `is-g01.u6`; Unit 6 objective and context.
**Words / visual at fault:** “Kind hands at home” four domestic tasks; most source text repeated from Q2:83
**Evidence / effect:** Course repeats cleaning/table/plant tasks already learned U1 and U2. Does not directly teach Islamic manners with normal phrases, intention, or varied situations; can feel like chore checklist.
**Proposed fix:** Keep hands-on work but replace repeated hypothetical MCQs with choice of one safe helpful action, link gratitude to Allah and caring for people. Add age-appropriate simple Bismillah/Alhamdulillah usage as optional with adult, not detailed cleanliness/prayer rules.

### IS-G01-R1-093 — MEDIUM — Unit 6, Lesson 21: Little hands
**Location:** PDF p. 180; record `is-g01.u6.l1`; Little hands source; pp185,190,195,214–215,220,225,230,250,255,266 and U6/7 Q3.
**Words / visual at fault:** Repeated Q2:83 “The meaning asks people to be good to others” / “Being good to others includes…”
**Evidence / effect:** Q2:83 recounts a covenant with Children of Israel, addresses specified relatives, orphans, needy, good speech, prayer and zakat. Applying general ethic is appropriate, but omitting context over 10 lessons or claiming directly about plants, tidying, retelling distorts source.
**Proposed fix:** Adult source note “Allah tells us about a promise made by the Children of Israel, including care for others and good words. Muslims learn from this too.” Child application distinct; use targeted verified sources for specific subjects (see findings).

### IS-G01-R1-094 — HIGH — Unit 6, Lesson 21: Little hands
**Location:** PDF p. 180; record `is-g01.u6.l1`; Little hands spill / p181–183 / p202–204 U6 check A.
**Words / visual at fault:** “She wipes a spill”; “A spill is on the table”; “Do one safe job and tell a grown-up”
**Evidence / effect:** Unknown spill may be hot, glass, cleaning product; ask before start in story good but example and check endorse cleaning any spill without saying what or asking. Cup picture may be cracked or hot.
**Proposed fix:** “Some cool water spilled. Tell a grown-up; if safe, wipe with a cloth.” For hot or broken objects tell adult, do not touch. 

### IS-G01-R1-095 — MEDIUM — Unit 6, Lesson 21: Little hands
**Location:** PDF p. 181; record `is-g01.u6.l1`; Which is a safe job? / p182 / p200.
**Words / visual at fault:** “Light a fire” with table lamp; “Climb high” with shelf; “Cut with a knife” and “Carry a hot pot” both soup picture; “Climb up”
**Evidence / effect:** Lamp is not fire; soup doesn't show knife; climbing can be safe on supervised play equipment, “climb up” overly broad; no danger instruction needed but misleading visuals.
**Proposed fix:** Use clear, neutral context (climb on furniture unsupervised vs fold cloth) and verbal safety distinctions; no scary illustrations. Avoid equating fire with lamp.

### IS-G01-R1-096 — MEDIUM — Unit 6, Lesson 22: At the table
**Location:** PDF p. 184; record `is-g01.u6.l2`; At the table opener / p185 story / p187–188 recall; p210 summary.
**Words / visual at fault:** “Spoons and bowls wait in a pile” with table already set; “What helps first?” “Bowls first is good”; “Cups come after what?”
**Evidence / effect:** No universal order of setting place; lesson invented sequence, presented as right. Picture is final state, no pile.
**Proposed fix:** “Let's follow Sami's way today. First he sets out bowls … Which step did Sami do first?” Use three before/after drawings or real props. No religious rule, accept other safe table-setting orders.

### IS-G01-R1-097 — MEDIUM — Unit 6, Lesson 22: At the table
**Location:** PDF p. 188; record `is-g01.u6.l2`; My work / definition.
**Words / visual at fault:** “Put out one spoon for each person”; “table means where food is set to share”; “I said the steps”
**Evidence / effect:** Not all families use tables or spoons; task checks one action vs whole sequence. Table can have many purposes.
**Proposed fix:** “Some families eat at a table, on a mat or in other ways. Put safe spoons/napkins where needed or point to a pretend place.” Define table simply. Optional sequence.

### IS-G01-R1-098 — MEDIUM — Unit 6, Lesson 23: Tidy toys
**Location:** PDF p. 189; record `is-g01.u6.l3`; Tidy toys / p191–193 / U6 B Q4 p207–208.
**Words / visual at fault:** “A toy truck sits by the door” picture truck on rug; “Where do blocks go?” shown blocks, not box; “Put it by the door” good; “Toys are on the stairs … Move them”
**Evidence / effect:** Images don't show actual trip hazard/clear path or storage. Putting shoes by door may still block way. Children should not reach down on stairs or carry large loads without adult supervision.
**Proposed fix:** Illustrate clear path versus clutter with a low storage basket; tell adult before moving anything on stairs; use “put shoes where they won't block anyone.”

### IS-G01-R1-099 — MEDIUM — Unit 6, Lesson 23: Tidy toys
**Location:** PDF p. 192; record `is-g01.u6.l3`; A ball on path / shoe example feedback.
**Words / visual at fault:** “Hide it … Keep it where found” contradicts removal; “Kick it high … It could break things” shown cracked cup
**Evidence / effect:** Feedback literally encourages leaving shoe in path, contradict lesson; kicking could harm people; image not ball action.
**Proposed fix:** “Put it in a safe place off the path; ask where it belongs.” Use actual before/after path and clarify kicking indoors can hurt.

### IS-G01-R1-100 — MEDIUM — Unit 6, Lesson 24: Care for a plant
**Location:** PDF p. 194; record `is-g01.u6.l4`; Adult prep / p198.
**Words / visual at fault:** “A cup with a bean is enough”; “Water a plant with a grown-up.”
**Evidence / effect:** Dry bean in empty cup will not germinate; project has no materials/soil instructions; watering not desirable every time lesson is taken.
**Proposed fix:** Use existing plant, or adult prepares bean on damp cotton/soil, no eating, check rather than always water. Optional picture card.

### IS-G01-R1-101 — MEDIUM — Unit 6, Lesson 24: Care for a plant
**Location:** PDF p. 195; record `is-g01.u6.l4`; Care for a plant, source / p196–198; p206.
**Words / visual at fault:** “Being good to others includes gentle care” under Q2:83; “Water and light” shown sun only; “A little is enough”; dry leaf “A bit of water”
**Evidence / effect:** Q2:83 is about people, not directly plant care. Plants need suitable water, light and other conditions; dry leaf may reflect overwatering/disease. Image only shows light, not both.
**Proposed fix:** Label plant care as application of gratitude/stewardship; use specific plant source if desired (Bukhari 2320 planting benefits, scholar check); show water+sun, check soil with adult, different plants need different amounts.

### IS-G01-R1-102 — MEDIUM — Unit 6 investigation
**Location:** PDF p. 199; record `is-g01.u6 investigation`; Unit 6 investigation.
**Words / visual at fault:** “Set a table with real or paper things”; “Draw it when done.”
**Evidence / effect:** Real cups/bowls may be fragile/heavy; setting and drawing may exceed time. Good playful activity but needs safe materials.
**Proposed fix:** Adult sets out unbreakable light props, let child arrange two place settings or point. Drawing optional.

### IS-G01-R1-103 — MEDIUM — Unit 6 check, form B
**Location:** PDF p. 208; record `is-g01.u6 check B`; U6 B Q5.
**Words / visual at fault:** “A friend cannot carry things. What can you do? … Carry one for them”
**Evidence / effect:** Need consent, safe weight, and avoid assumption that disabled friend automatically needs assistance.
**Proposed fix:** “Ask if they would like help. Carry a light safe item if they say yes, otherwise ask an adult.” 

### IS-G01-R1-104 — MEDIUM — Unit 7: Kind words
**Location:** PDF p. 212; record `is-g01.u7`; Unit 7 scope / p246 handout.
**Words / visual at fault:** “Kind words help a home”; summary repeats simple thank-you from U1/2
**Evidence / effect:** Potentially enjoyable but no greeting of peace or simple Muslim manners language. Child may not know 'As-salamu alaykum' or how to answer it, if appropriate in Sunni context.
**Proposed fix:** Introduce greeting with friendly plain-English meaning and optional approved pronunciation; no mandatory formula test; preserve apology/turn-taking and teach boundaries.

### IS-G01-R1-105 — HIGH — Unit 7, Lesson 25: A kind word
**Location:** PDF p. 213; record `is-g01.u7.l1`; Which word is kind? / p216–217 / U7 A Q1 p236.
**Words / visual at fault:** “Go away” is not kind; “Leave me” bad; “I am busy now” feedback “Say hello first”; “Not that one” feedback “Say thanks first”
**Evidence / effect:** A child may need to refuse unsafe approach, touch, food, or conversation. Defining these responses as wrong discourages boundaries; “I am busy now” is polite/defensible. 
**Proposed fix:** Use context e.g. safe friend offers drawing; allow polite “No thank you”, “I need space”, “I'll talk later”. For hurtful vs safe speech distinguish “Go away” to a dangerous person can be appropriate.

### IS-G01-R1-106 — MEDIUM — Unit 7, Lesson 25: A kind word
**Location:** PDF p. 213; record `is-g01.u7.l1`; Picture shows heart not drawing / p215.
**Words / visual at fault:** “A friend shows you a picture”; heart card; “Ugly” cracked mug; “It is nice” toy blocks and truck
**Evidence / effect:** Images show neither friend nor specific picture/quality; prop or broken object isn't utterance; “kind word” really phrase.
**Proposed fix:** Use two audio phrases paired with neutral speech bubbles (not cue correct by emotion/visual); real picture if asking response; “kind words.” 

### IS-G01-R1-107 — HIGH — Unit 7, Lesson 25: A kind word
**Location:** PDF p. 214; record `is-g01.u7.l1`; A kind word, story/definition / p215–217, p236, p246.
**Words / visual at fault:** “Kind words … make hearts glad”; “Everyone likes to hear them”; “words that make someone glad”; “It is nice … Kind and true”; “I made someone glad.”
**Evidence / effect:** Kindness isn't measured by making others happy, obligatory compliment or compliance; truthful boundaries or urgent safety warning can be kind even if displeasing. Child might dislike drawing or be overwhelmed; can say “I see you worked hard.” “It is nice” not necessarily true.
**Proposed fix:** “Kind words show care and respect. They can be honest and gentle, even when saying no.” Model “I like your colors” if true or “Thanks for showing me.” Check what child says, not others' feelings.

### IS-G01-R1-108 — LOW — Unit 7, Lesson 25: A kind word
**Location:** PDF p. 218; record `is-g01.u7.l1`; PDF pagination (also p269).
**Words / visual at fault:** “See the source list” and draft notice alone on page
**Evidence / effect:** Almost entirely blank overflow pages; not a live site defect but review/print artefact increases page count and loses context/heading. Preface says grey line above each page but continuation pages lack line.
**Proposed fix:** Keep footer attached to section, repeat heading/record ID on continuation pages; fix TOC clipping, check print pagination.

### IS-G01-R1-109 — MEDIUM — Unit 7, Lesson 26: When we bump
**Location:** PDF p. 219; record `is-g01.u7.l2`; Tower of blocks / p221 / p223.
**Words / visual at fault:** Picture of truck and a few upright blocks; no falling/rebuilding; “A game piece drops … Pick it up and help” (toy truck); “a sorry helps” even if no harm
**Evidence / effect:** Does not show tower or sequence; if just dropped own piece, apology unnecessary. Child cannot visually infer event.
**Proposed fix:** Show three stills: tower, fallen pieces, rebuilt (no people). Ask “Your friend's tower fell when you bumped it—what can you do?” 

### IS-G01-R1-110 — HIGH — Unit 7, Lesson 26: When we bump
**Location:** PDF p. 220; record `is-g01.u7.l2`; When we bump, story / p221–223.
**Words / visual at fault:** “A mistake can be mended”; “Sorry, I will wipe”; “Stay and help”; “Are bumps bad people?” / “Cry at the friend” → “A calm word helps.”
**Evidence / effect:** Bumps can cause injury; first see if person safe, ask adult if needed. Crying is natural; response implies emotion wrong. “Are bumps bad people?” is nonsense (bump not person), possibly shames by conflating mistake and self.
**Proposed fix:** “Accidents happen. Check if everyone is okay; tell an adult if someone is hurt. Say sorry if you bumped their things; offer to help if safe. It's okay to feel upset.” “Does an accident make you a bad person? No.”

### IS-G01-R1-111 — MEDIUM — Unit 7, Lesson 26: When we bump
**Location:** PDF p. 223; record `is-g01.u7.l2`; Sorry definition / p242 U7 B Q2.
**Words / visual at fault:** “a word for when we did harm”; “We did a harm.”
**Evidence / effect:** ‘Harm’ is abstract and unidiomatic; sorry can express sympathy too. No requirement to say sorry for events not caused by child.
**Proposed fix:** “We can say sorry when we accidentally hurt someone or damage their things.” “You accidentally knock a friend’s blocks over; what can you say?”

### IS-G01-R1-112 — HIGH — Unit 7, Lesson 27: Taking turns
**Location:** PDF p. 225; record `is-g01.u7.l3`; Taking turns story / p226–228 / p241, p244–245.
**Words / visual at fault:** “What is fair? Taking turns”; “Mine only … Share the truck”; “Give the toy to a friend”; “Draw two hands-free toys and a clock.”
**Evidence / effect:** Shared toy vs private property not stated; consent and ownership matter; child can choose not to lend personal item or keep a comfort object. Equal turn-taking is one way, not always required. “Hands-free toys” nonsensical and clock skill unneeded.
**Proposed fix:** “Both children agree to play with the shared ball. One goes, then the other. Ask before taking someone's own toy.” Accept a shared game, turn-taking, or other fair agreement; two simple cards instead of clock.

### IS-G01-R1-113 — MEDIUM — Unit 7, Lesson 27: Taking turns
**Location:** PDF p. 226; record `is-g01.u7.l3`; One truck / p227.
**Words / visual at fault:** “I go, then you” (blocks/truck); “Draw on Maya” (paint); “Snatch it” (cracked cup); “Give the toy to a friend” (ball)
**Evidence / effect:** No visual shows turn-taking; drawing on person is a bizarre distractor and absolute “Never on people” ignores consensual safe face paint.
**Proposed fix:** Use alternating ball positions in two frames and verbal options. Choose plausible “ask and wait,” “ask for another crayon” or “take without asking”; avoid implying painting on other people generally.

### IS-G01-R1-114 — HIGH — Unit 7, Lesson 28: Gentle ways
**Location:** PDF p. 229; record `is-g01.u7.l4`; Gentle ways, opener and p230 story; p237 hint.
**Words / visual at fault:** “A kitten sleeps on a mat. How do we touch it? … Softly”; “Noor strokes the cat softly.”
**Evidence / effect:** Do not teach touching sleeping animal as default; cat image on floor near water, not mat. Even gentle touch may startle and provoke scratch/bite; child should ask adult and let animal approach.
**Proposed fix:** “The kitten is asleep, so let it rest. If an adult says it is safe and the cat is awake and wants contact, use gentle touch.” Ask whether to leave sleeping kitten alone.

### IS-G01-R1-115 — MEDIUM — Unit 7, Lesson 28: Gentle ways
**Location:** PDF p. 230; record `is-g01.u7.l4`; Gentle definition / p231–233.
**Words / visual at fault:** “Feel your soft cheek. Gentle hands feel like that”; “Is it delicate?”; “Sort gentle and rough with things”
**Evidence / effect:** Cheek analogy unclear: gentle is a way of acting, not softness of skin; delicate unfamiliar; goal says sort, only selects options. Door image closed doesn't show softness, bed image represents quiet.
**Proposed fix:** “Gentle means moving carefully, not pushing hard. Try placing a toy quietly.” Say “Can it break easily?” Use a two-object safe demonstration; no skin touching required.

### IS-G01-R1-116 — MEDIUM — Unit 7 investigation
**Location:** PDF p. 234; record `is-g01.u7 investigation`; Unit 7 investigation and p247 handout.
**Words / visual at fault:** “Draw a face on a paper bag”; “Make a puppet from a sock”; p233 draw sleeping cat
**Evidence / effect:** Families differ on drawing animate beings; not mandatory, but school no-person approach varies with prompts and some families object to animal/face drawings. Bag puppet and sock handout inconsistent.
**Proposed fix:** Offer face-free hand puppet made of plain sock/card or two speech bubbles; let children draw objects or act with adult. State optional family choice, not a universal prohibition.

### IS-G01-R1-117 — MEDIUM — Unit 8: A giving story
**Location:** PDF p. 248; record `is-g01.u8`; Unit 8 overview / p270 investigation.
**Words / visual at fault:** “A gift box” as giving story image
**Evidence / effect:** A wrapped present primes material gift, but plot about water and non-material time/kindness. Should not cue toys/money; story pictures absent from investigation.
**Proposed fix:** Replace hero with bottle, two cups and heart sequence (or before/after full/empty cups), explain symbols before retell.

### IS-G01-R1-118 — MEDIUM — Unit 8, Lesson 29: The water
**Location:** PDF p. 249; record `is-g01.u8.l1`; Unit 8 giving story start.
**Words / visual at fault:** “Lina has a big bottle of water”; p250 “Sami has none”
**Evidence / effect:** Story is fictional, correctly labelled at unit level, but if a child starts on Lesson 29 direct URL no fiction flag, named characters could be mistaken for a religious/historical story because source adjacent.
**Proposed fix:** Add “Here is a made-up story about Lina and Sami” at start of each relevant story unit; sources separate.

### IS-G01-R1-119 — MEDIUM — Unit 8, Lesson 29: The water
**Location:** PDF p. 250; record `is-g01.u8.l1`; The water story / worked example p250–251.
**Words / visual at fault:** “Look at the three pictures. Point to each one”; “Three pictures tell it”; worked example only First and Next text
**Evidence / effect:** No visible three-card strip in Lesson 29's PDF opener; only bottle and answer illustrations, and two narrative steps. Goal “order three story pictures” not actually delivered as an ordering task.
**Proposed fix:** Show all three distinct event cards before questioning (bottle, cup poured/offered, cup emptied + thanks); let child tap in order, model full three steps.

### IS-G01-R1-120 — HIGH — Unit 8, Lesson 29: The water
**Location:** PDF p. 252; record `is-g01.u8.l1`; What cup? / sharing story and p254–258 / exhibition p287–288.
**Words / visual at fault:** “A cup of water”; “I share my cup with a thirsty friend.”
**Evidence / effect:** Sharing one drinking cup may spread illness; distinguish sharing water from sharing used cup. Child also may have limited own water. 
**Proposed fix:** “Offer water in a clean separate cup, with grown-up help, or tell a grown-up that the friend needs water.” 

### IS-G01-R1-121 — MEDIUM — Unit 8, Lesson 30: Sami is glad
**Location:** PDF p. 254; record `is-g01.u8.l2`; Why is he glad? / p256.
**Words / visual at fault:** “Sami has a cool cup”; “Why is he glad?” picture glass; “What was Sami before? Full / Asleep / Thirsty” correct shown sun
**Evidence / effect:** A cup cannot show gladness or temperature; sun cannot show thirsty person (may be hot but not thirsty). If child skipped lesson 29 no story context.
**Proposed fix:** Replay two-sentence story and narrate feelings; show empty cup versus filled cup, oral “thirsty” explanation. “Why did he need water?” 

### IS-G01-R1-122 — MEDIUM — Unit 8, Lesson 30: Sami is glad
**Location:** PDF p. 255; record `is-g01.u8.l2`; Story / p258.
**Words / visual at fault:** “Sharing made a friend happy”; “Say: well done, Lina”; “Draw a glad sun”
**Evidence / effect:** Sharing can help without happiness; “glad sun” anthropomorphism possibly asks drawing face (avoid if family objects); emotional learning needs explain why not forced praise.
**Proposed fix:** “Water helped Sami feel less thirsty. How might he feel?” Draw a plain sun and cups, or choose object pictures; no forced emotion.

### IS-G01-R1-123 — MEDIUM — Unit 8, Lesson 31: My own gift
**Location:** PDF p. 259; record `is-g01.u8.l3`; Which can be a gift? / p261–262.
**Words / visual at fault:** “A turn or help” shown as toys; “A loud bang” drum; “A broken thing” not a gift; “Your time”; “A helpful hand” mug
**Evidence / effect:** A damaged item could be repaired and given; “time” abstract, helpful hand not mug; gift box may contradict answer. Pictures are mostly object proxies.
**Proposed fix:** Model action: wait/play together, help carry light item with permission, say kind words. “Spending time with someone means sitting or playing with them.” Gift need not cost money.

### IS-G01-R1-124 — MEDIUM — Unit 8, Lesson 31: My own gift
**Location:** PDF p. 260; record `is-g01.u8.l3`; My own gift / source; p263 / pp277–278 check B.
**Words / visual at fault:** “Muslims also give to the poor”; “Giving to those in need is a main thing” under Bukhari 8; “The report names giving to whom?”
**Evidence / effect:** Hadith lists zakat, does not specify recipients; voluntary aid examples not identical to zakat. Q9:60 enumerates recipient classes, not just poor; avoid requiring child to identify poor people.
**Proposed fix:** Use verified hadith on kind acts as charity (Tirmidhi 1956, scholar verify); retain zakat only for distinct pillar. For B Q3 ask “Which special kind of giving does the report name?” zakat, or change source and target. 

### IS-G01-R1-125 — MEDIUM — Unit 8, Lesson 31: My own gift
**Location:** PDF p. 262; record `is-g01.u8.l3`; Gran is tired / p279–280 check B Q5.
**Words / visual at fault:** “A messy room” with spilled cup; “A call and a smile”
**Evidence / effect:** Messy room not shown; call/smile may not be seen by phone, child can't independently call; some grandparents unavailable/deceased. 
**Proposed fix:** Ask “A trusted grown-up is resting. What might help, if they want?” Offer quiet, safe help, adult-assisted call/message or kind thought. Use safe fictional character.

### IS-G01-R1-126 — MEDIUM — Unit 8, Lesson 32: Tell it
**Location:** PDF p. 264; record `is-g01.u8.l4`; Tell it, three story cards / p265–268.
**Words / visual at fault:** Bottle, two identical cups, heart; “Sami drinks” pictured glass; “Sami is glad” also same water glass; “Say each picture out loud”; “Start at the end … Stories start first.”
**Evidence / effect:** Abstract heart can mean love, not specifically glad; two cups don't show giving/pouring or who receives; same water image conflates outcomes. Storytelling can begin in middle; exercise is sequencing this story, not universal rule.
**Proposed fix:** Provide distinct states: bottle + empty cup; water poured into separate cup; empty cup after drinking + heart (explain); label orally. “For our story, tell what happened first, next, last”; accept gesture/AAC.

### IS-G01-R1-127 — HIGH — Unit 8, Lesson 32: Tell it
**Location:** PDF p. 266; record `is-g01.u8.l4`; Tell it, source lesson.
**Words / visual at fault:** “Good acts can be told so others learn them” as meaning of Q2:83
**Evidence / effect:** Verse does not specifically encourage recounting good deeds; could imply publicizing acts is always virtuous, contrary to discretion/sincerity. Meaning invented at source level.
**Proposed fix:** “The verse teaches speaking kindly. Our story helps us practise remembering how Lina helped.” Separate story pedagogy from revelation; no need to talk about actual charity.

### IS-G01-R1-128 — MEDIUM — Unit 8 investigation
**Location:** PDF p. 270; record `is-g01.u8 investigation`; Unit 8 investigation and summary p282.
**Words / visual at fault:** “Draw what happened first, next, last”; “Draw three pictures of Lina and a gift”
**Evidence / effect:** Drawing named fictional person may be against some family custom; plot's actual cup is teachable using objects, not actual portraits. Gift box stimulus unrelated; three-frame drawing more time than ten minutes.
**Proposed fix:** Provide three pre-made object cards, child arranges or tells; drawing optional, no person required.

### IS-G01-R1-129 — HIGH — Unit 8 check, form A
**Location:** PDF p. 272; record `is-g01.u8 check A`; Unit 8 check A Q3.
**Words / visual at fault:** Bukhari 8 displayed; “The meaning asks what?” correct “Good to people”; feedback “It asks goodness.”
**Evidence / effect:** Incorrect keyed source assessment. Report lists five pillars; does not say 'good to people' as the main meaning. None of three answers directly reflects report.
**Proposed fix:** Replace shown source with Q2:83 and precise question about kind words, or ask which pillar named in report; match both answer forms and feedback.

### IS-G01-R1-130 — HIGH — Unit 8 check, form B
**Location:** PDF p. 277; record `is-g01.u8 check B`; Unit 8 check B Q3.
**Words / visual at fault:** “The report names giving to whom?” correct “Those in need”
**Evidence / effect:** No correct answer from displayed Bukhari 8; the recipients aren't named in Arabic or displayed paraphrase. Q9:60 lists eight categories (not just generic need).
**Proposed fix:** Change to “Which kind of required giving is named?” zakat, or use age-appropriate charity source with accurately phrased question.

### IS-G01-R1-131 — MEDIUM — Unit 8 summary
**Location:** PDF p. 282; record `is-g01.u8 summary`; Unit 8 summary and all summary flashbacks.
**Words / visual at fault:** “Name a free gift. A turn or a smile.”; eight recall questions and handout
**Evidence / effect:** Summary reads as additional lesson, repeats answers and words but doesn't show a novel example or choice; “free gift” may imply no cost or recipient obligation.
**Proposed fix:** Give one choice of oral recall, one new scenario and optional picture strip, then stop. “Something kind you can do without buying anything.” 

### IS-G01-R1-132 — MEDIUM — Quick refreshers
**Location:** PDF p. 283; record `is-g01 refreshers`; Refreshers 1, 3, 4.
**Words / visual at fault:** “the One who made everything”; “the holy book of Muslims”; “A report tells what Prophet Muhammad [honorific sign] said or did”; “A friend hears a word and tells it to you”
**Evidence / effect:** Good foundations but optional late; report can also relate tacit approval/description; “holy” and “report” abstract. Passing casual word not proof of trustworthy hadith.
**Proposed fix:** Move welcome to before Lesson 1; “Qur’an is Allah's words revealed to Prophet Muhammad [honorific sign]”; “A hadith is a carefully passed-down report about the Prophet, often what he said or did. Scholars check reports.” No technical grading until later.

### IS-G01-R1-133 — MEDIUM — Quick refreshers
**Location:** PDF p. 284; record `is-g01 refreshers`; Qur’an refresher question.
**Words / visual at fault:** “Sit on it / Throw it / With care”
**Evidence / effect:** Right obvious; wrong options invite disrespect imagery/idea, source example generic closed book with no way to distinguish.
**Proposed fix:** Model clean safe place with adult; ask what you could do if a book of Qur’an is on floor (tell adult/help safely) and explain respect. No sacred writing drawn by child.

### IS-G01-R1-134 — HIGH — Final exhibition and self-review rubric
**Location:** PDF p. 287; record `is-g01 exhibition`; Final exhibition: How it works / choices / rubric.
**Words / visual at fault:** “Choose three cards … thanks card … place card … story card”; “A source”; “A place or an object”; “A new case”; “linking question”; “Two model labels”
**Evidence / effect:** Project is adult museum-style abstraction and many alternatives collapsed into one text string, no accessible picture choices shown. Child asked to connect primary source, object and transfer plus retell and invent in 20 min, no meaningful support for nonreaders.
**Proposed fix:** Replace with three picture stations: something to thank Allah for, a safe help, a giving story. Adult reads source note separately; child points and says/signs one sentence each; three short turns over sessions. No writing or source memorization. 

### IS-G01-R1-135 — MEDIUM — Final exhibition and self-review rubric
**Location:** PDF p. 287; record `is-g01 exhibition`; Exhibition worked example / source card.
**Words / visual at fault:** “A thank you and a shared cup both show care”; “My friend is thirsty. I share my cup.”; “Who do we thank for gifts?” under Q16:114
**Evidence / effect:** Gratitude to Allah and caring for people are linked but not the same relationship; cup hygiene issue. Source card conflates correct direct object with broad gifts. 
**Proposed fix:** “I thank Allah for water. I ask an adult for a clean cup so my friend can drink too.” Explain gratitude to Allah vs helper, and separate source's specific meaning.

### IS-G01-R1-136 — HIGH — Final exhibition and self-review rubric
**Location:** PDF p. 288; record `is-g01 exhibition`; Exhibition rubric.
**Words / visual at fault:** “Needs another look … I named nothing … I gave no act … I did not tell … I rushed”; “Choose one thing to improve, then revise it.”
**Evidence / effect:** Deficit-focused self-evaluation for six-year-old; speech, anxiety, attention, motor disability or tiredness misread as lack of care. “Revise”, “labels”, levels abstract. “Strong” model adds that small gift counts but not why it matters.
**Proposed fix:** Adult observes “We tried / I can do with help / I can show someone”; celebrate one strength, invitation to try again another day; no negative self-labels. Strong response explains concrete benefit (friend less thirsty).

### IS-G01-R1-137 — MEDIUM — Podcast: draft script (no recording exists)
**Location:** PDF p. 289; record `is-g01 podcast`; Podcast script all sections.
**Words / visual at fault:** “Stop and guess” then child voice immediately answers; “Stop and think” then line continues; no recording; “Go deeper” lesson links
**Evidence / effect:** Needs pauses and child option to respond, no verified timing or audio. “Who might be thirsty near you?” vague invitation to approach people. 
**Proposed fix:** Add 5–8 second explicit pauses or grown-up pause prompt; use fictional friend / safe family context. Test recording lengths and pronounce Allah / Muhammad where relevant.

### IS-G01-R1-138 — MEDIUM — Podcast: draft script (no recording exists)
**Location:** PDF p. 290; record `is-g01 podcast`; Podcast, plant exchange.
**Words / visual at fault:** “A plant cannot hear. We thank Allah for it.”
**Evidence / effect:** Plants lack ears and auditory perception like humans but can respond to vibration; child asking thanks is imaginative, not wrong; source doesn't discuss plant hearing.
**Proposed fix:** “Plants don't understand words the way people do. We can care for the plant and thank Allah for it.” 

### IS-G01-R1-139 — MEDIUM — Podcast: draft script (no recording exists)
**Location:** PDF p. 291; record `is-g01 podcast`; Podcast final section.
**Words / visual at fault:** “What if my hands are busy? Then your words can help”; “I will share my time”
**Evidence / effect:** Age-appropriate message but abstract “share my time” without concrete example; no explicit alternatives for nonspeaking child.
**Proposed fix:** “I can sit with a friend, wait my turn, or give a thumbs-up if I like.” No compulsion.

### IS-G01-R1-140 — MEDIUM — Sources used in the course
**Location:** PDF p. 292; record `source registers`; Source register and p293–311.
**Words / visual at fault:** “Every source these courses use”; list includes numerous sources for grades 6–12 unrelated to IS-G01
**Evidence / effect:** Course-specific audit obscured by ~19 pages unrelated references; list tracks lesson references but not check/exhibition/podcast; Q2:83 missing lesson14 even though lesson calls it Qur’an while displaying hadith. Source register AI-only checking acknowledged; no printed edition verified.
**Proposed fix:** Generate per-course manifest of exact ayahs/hadith and every occurrence including checks, paraphrase and source/application distinction. Keep global register link adult-only. Scholar verify four verses and one hadith plus any revised sources.

### IS-G01-R1-141 — LOW — Sources used in the course
**Location:** PDF p. 312; record `source registers`; Sources/Picture register.
**Words / visual at fault:** “No person and no writing..”; repeated pending-review notices
**Evidence / effect:** Double period and duplicated text in provenance. Not harmful to child, adult register quality.
**Proposed fix:** Normalize punctuation and provenance template while retaining pending flags.

### IS-G01-R1-142 — MEDIUM — Sources used in the course
**Location:** PDF p. 316; record `source registers`; Picture register / actual options p147, p239, p243.
**Words / visual at fault:** Suitcase represents “Yes, it depends”/“Say sorry”; two cups “People”; day images used to indicate nonvisual concepts
**Evidence / effect:** Even if artwork itself meets brief, metaphorical answer images fail semantic test without reading. The page register only checks asset subject, not correct pairing/function.
**Proposed fix:** Require per-occurrence human QA: can a child identify the action without seeing option text? If no, prefer neutral audio choices. Reject decorative images used as semantic options.

### IS-G01-R1-143 — MEDIUM — Pictures made with an AI image tool
**Location:** PDF p. 318; record `picture register`; Picture register standard / p6 adult guide.
**Words / visual at fault:** “must not show … a real named place or building”; no person; 49 assets
**Evidence / effect:** Actual reusable raster assets show no person/writing; code drawing at p150 depicts a recognisable Kaʿbah-like building, though schematic. Family expectations about animal image and drums may differ; no blanket Sunni ruling. As policy exception only if approved.
**Proposed fix:** Clarify permitted schematic symbol of Kaʿbah vs real place/building policy. Keep animal/drum alternatives if families prefer. Add explicit caregiver option to skip animate art or draw object.

### IS-G01-R1-144 — MEDIUM — Pictures made with an AI image tool
**Location:** PDF p. 318; record `picture register`; Picture register prompt vs resulting assets.
**Words / visual at fault:** “No … border, frame” in prompts; prayer-mat image geometric border (explicit subject); window/door naturally framed; “no people and no writing”
**Evidence / effect:** Prompt restriction ambiguous about decorative external border versus real object's border; geometric mat border is intentional, not violation. Some assets' actual use not registered, especially distractors and SVGs.
**Proposed fix:** Register each asset usage, labels, semantics and icon replacements; distinguish natural object details from external decorative frame; add human visual review for all 49 plus 7 coded graphics.

## Lesson-by-lesson teacher judgment
All 32 lessons need revision under the course-wide tickets even when a lesson-specific issue is modest. Concrete props and imaginative play are strongest. For each lesson the table below identifies enjoyment and likely difficulty/give-up point. No child has trialled the material; these are predictions, not measured developmental outcomes.

| Lesson (record) | What a child may enjoy | Where they may give up / teaching change |
|---|---|---|
| 1. Food is a gift (`is-g01.u1.l1`) | Real fruit or bread, choosing a favourite and noticing a gift. | Child meeting Allah for first time has no introduction; source language, gratitude=glad, four similar taps. Shorten to one thanking action; offer allergy-safe nonfood prop. |
| 2. Water is a gift (`is-g01.u1.l2`) | Hold cup, see water, supervise watering a plant. | Water/handwashing examples are concrete; source long, two-vs-one objective, unclear pictured actions. Two real uses are enough; model checking soil. |
| 3. Day and night (`is-g01.u1.l3`) | Window, sun and moon sketches, real noticing. | Night/day absolutes and irrelevant food verse. Show two skies (moon can appear in both); one spoken choice. |
| 4. Say thank you (`is-g01.u1.l4`) | Role-play receiving a gift and helping safely. | Abstract 'thank-you act', forced smile, repeat thank-you options; teach thanks with words or actions (not demand). |
| 5. Helpers at home (`is-g01.u2.l1`) | Socks and familiar household objects. | Pictures do not prove help; assumes caring home. Fictional or chosen safe helper; no forced family details. |
| 6. Thank a grown-up (`is-g01.u2.l2`) | Soup and a warm coat, one thank-you sentence. | “Name one care” and nonsensical distractors; choose own safe imagined or actual helper and reason. |
| 7. More helpers (`is-g01.u2.l3`) | Bus, loaf, book; name people behind objects. | Bread comes from several workers; rain example sidetracks; neighbour word absent in story. Introduce neighbour within scenario. |
| 8. Help back (`is-g01.u2.l4`) | Fold towel or put away safe item, practical success. | Ceramic mug and shelf safety, sharing definition absent, repetitive. Let adult offer two suitable jobs. |
| 9. Five pillars (`is-g01.u3.l1`) | Count posts together, real cards or dots. | Literal posts dominate; no full five-name introduction. Read simple meaning and count with cards, not compulsory hand shape. |
| 10. The words we say (`is-g01.u3.l2`) | Listen to adult and simple two-part message. | Abstract testimony and spoken/written false dichotomy; key theological meaning incomplete. Adult models without testing recitation, offer AAC. |
| 11. The prayer mat (`is-g01.u3.l3`) | Feel mat/towel and roll one up, tactile familiarity. | Mat becomes prayer itself; clean-place validity claim, towel contradiction. Name salah and why mat optional, leave procedure to G2. |
| 12. Two pictures (`is-g01.u3.l4`) | Match two cards, oral game. | Speech bubble abstract, belief said unnatural, number/draw not needed. No marking of writing or ordering as religious duty. |
| 13. Giving for others (`is-g01.u4.l1`) | Pretend coins, giving story using separate plates. | Zakat/sadaqah conflation; four dates pictured when story says two; no forced gifts or money disclosure. |
| 14. Why people give (`is-g01.u4.l2`) | Apples and blanket can show empathy. | Source mismatch, empty plate means person in need erroneously, abstract need. Story states need; ask why/how help safely. |
| 15. What is fasting (`is-g01.u4.l3`) | Window sunset and dates identified. | Fast start and Ramadan unclear; picture snack≠fasting, lack explicit exemption. Brief definition only; leave detailed practice to G2. |
| 16. Who fasts (`is-g01.u4.l4`) | Safe asking trusted adult, imaginary question. | Family decides language unsafe; moon image doesn't show talk. State children not obliged, no participation pressure, model safe activity. |
| 17. A packed bag (`is-g01.u5.l1`) | Pretend packing game, clothes and water bottle. | Packing isn't Hajj; cartoon suitcase not pilgrimage. Introduce special journey for worship and adult conditions, no ritual lesson. |
| 18. The place (`is-g01.u5.l2`) | Simple symbol and hills, say a new place name. | No Makkah text in image; Kaʿbah misrepresented as unnamed house. Adult names place before question; no map or reading skill. |
| 19. Count to five (`is-g01.u5.l3`) | Count and move pre-made cards. | Sole ordering contradicted source variant; child may remember positions but not concepts. Teach labels and meaning; oral sequencing only as game. |
| 20. Match the five (`is-g01.u5.l4`) | Point to large cards when adult reads meanings. | Five abstract associations with objects; 2/5 check mismatch, name matching needs reading. Use spoken descriptions and teach key names. |
| 21. Little hands (`is-g01.u6.l1`) | Safe mini-job with cloth or towel. | Danger distractors and unspecified spill. Adult selects cool water spill, no unsafe props, praise trying. |
| 22. At the table (`is-g01.u6.l2`) | Set two places with unbreakable objects. | Invented fixed table order, already-set hero picture, different family eating customs. Make sequence explicitly Sami's way. |
| 23. Tidy toys (`is-g01.u6.l3`) | Clear toy path game. | Static toys don't depict trip hazard; shoe placement and stairs dangerous. Use supervised accessible path, one real clear action. |
| 24. Care for a plant (`is-g01.u6.l4`) | Water, light, feel dry soil with adult. | Plant advice simplistic and source about people. Let child check soil and point to light/water, no forced actual watering. |
| 25. A kind word (`is-g01.u7.l1`) | Tell a friend a genuine compliment, role play. | Makes people glad definition and discourages polite refusal. Teach kindness plus truthful safe boundaries. |
| 26. When we bump (`is-g01.u7.l2`) | Blocks fall/rebuild or toy role-play, repair. | Unclear 'harm' and nonsense 'bumps bad people'; crying treated as bad. Validate feelings, check injuries and adult help. |
| 27. Taking turns (`is-g01.u7.l3`) | Timer or short turn-taking ball game. | Sharing private toys assumed, speech-only action images. Make agreed shared object explicit; respect no. |
| 28. Gentle ways (`is-g01.u7.l4`) | Quietly put toy down or soft fabric. | Sleeping cat touching unsafe; image not mat; 'delicate' unfamiliar. Let asleep animal rest, gentle objects demonstration. |
| 29. The water (`is-g01.u8.l1`) | Pour clean water into separate cup, simple story. | No actual three pictures supplied in lesson, no visible delivery; repeated absurd choices. Provide 3 cards and act/retell. |
| 30. Sami is glad (`is-g01.u8.l2`) | Talk about how a thirsty friend might feel. | Prop cannot show happiness, child must know L29. Replay story, ask cause, allow varied feelings. |
| 31. My own gift (`is-g01.u8.l3`) | Choose a small safe kind action or spending time. | Again conflates giving with pillar; gift box cues material object; 'time' abstract. Use charity distinction and concrete action. |
| 32. Tell it (`is-g01.u8.l4`) | Order cards and tell story in own way; strong age-level activity. | Heart/two cups ambiguous, identical water image for drink/glad; prior story required, no clear third action. Show distinctive sequence, accept pointing/AAC. |

## Visual audit: all 49 distinct AI raster illustrations and seven coded illustrations
The artwork itself is generally calm, recognisable, consistent, and appropriate in size/colour at review resolution. I saw no human figures, recognisable real people, prophets, angels, explicit frightening content, writing, logos, flags, maps or watermarks in the 49 raster assets. The cat is an animate subject; a drum may be sensitive for some families. This is a family preference/legitimate scholarly difference to accommodate, not a school-issued prohibition. The apparent Kaʿbah symbol is an exception requiring policy confirmation. The important visual failure is *semantic placement*: dozens of images are decorative proxies that cannot express their option. A child listening to the question and tapping pictures should not need to decode text or infer that a cracked cup means blame or a closed door means no. The table gives every distinct raster asset an explicit assessment; the page-use inventory below gives actual option pairings to support remediation.

| Asset (is-g01 prefix) | What is shown | Reading / task-use note |
|---|---|---|
| `is-g01-table-food` | Food on low table | Clear food and water; generic thanks icon does not convey whom to thank. |
| `is-g01-empty-plate` | Empty plate | Clear plate, not bowl; inappropriate proxy for no person, never, refusal, silence or no food. |
| `is-g01-closed-door` | Closed wooden door and doormat | Clear object; misleading repeated proxy for hiding, refusal, silence, no, leaving, guessing and other unrelated actions. |
| `is-g01-shoes` | Pair of teal shoes | Clear pair; not a singular shoe or sock; kick action not depicted. |
| `is-g01-apple` | Red apple | Clear food; contradicts 'someone has none' p117; cannot show thank-you or 'only if red' as argument. |
| `is-g01-stone` | Grey round stone | Clear rock; no inherent implication of unhelpfulness. |
| `is-g01-milk` | Glass of white milk | Clear milk; image cannot show thanking Allah. |
| `is-g01-spill` | Tipped mug and puddle | Depicts a spill, not blanket/pear/food thrown, kicked bowl, forgetting or tearing. |
| `is-g01-rice` | Bowl of rice with spoon | Clear meal; not the act of thanking, or definitive 'lunch'. |
| `is-g01-spoon` | Wooden spoon on teal cloth | Clear spoon, not hiding it or carrying it. |
| `is-g01-sun` | Sun over hills | Clear sun/day, not water+light, thirst, gratitude or necessarily noon. |
| `is-g01-coat` | Warm coat on hook | Clear clothing; contradicts 'to make them cold'; not proof of care. |
| `is-g01-ball` | Red/yellow ball | Clear toy; not toy bear, running, school games in general, kicking a shoe or snatching. |
| `is-g01-water-glass` | Water glass | Clear water, not the act of drinking or gratitude, not image of a glad person. |
| `is-g01-book` | Plain closed book | Clear book, not a torn page or school building; no writing; not guarantee of being Qur’an. |
| `is-g01-plant` | Potted green plant | Clear plant; not a whole garden/farm/tree, watering action or evidence of a neighbour's help. |
| `is-g01-pillow` | Pillow | Clear object; not softness of conduct, 'same thing always', jumping, blocking light or sitting on book. |
| `is-g01-paint` | Three paint pots and brush | Clear paint; brush exists here but not p35's brush option; does not depict lending a crayon. |
| `is-g01-tap` | Tap with running water | Clear washing/water; not pond or boat; water flowing can make noise. |
| `is-g01-sand` | Sand and bucket | Clear sand; not mud or 'none ever'; bucket may be understood as water-play prop. |
| `is-g01-cat-bowl` | Sleeping cat with bowl | Clear natural animal; no person. Sleep is depicted, so avoid teaching touch; optional face-free/animal-free alternative for concerned families. |
| `is-g01-drum` | Toy drum and sticks | Clear instrument; not generic loudness, shout or laughter. Some families avoid depictions/uses of instruments; optional alternative; no universal ruling. |
| `is-g01-window-morning` | Curtained sunrise window | Clear dawn scene (not proof of entire daytime); does not show placing a plant. |
| `is-g01-bus` | Bus with empty windows | Clear bus; not bus driver, bus stop, all toys, or car. |
| `is-g01-soup` | Bowl of steaming soup and spoon | Clear soup, hot hazard. Not soup pot/stove/knife, 'kitchen', caring act or sharing itself. |
| `is-g01-broken-cup` | Cup with crack and chip | Clear damaged cup; not broken jar/toy, torn page/blanket, frown, fault, grabbing/saying ugly/rough actions. |
| `is-g01-cup` | Teal mug on saucer | Clear mug, not cup on floor, helpful hand, gratitude or person. |
| `is-g01-blanket` | Folded yellow blanket | Clear textile; can be confused with towel, not gratitude; identify aloud. |
| `is-g01-gift` | Ribbon gift box | Clear physical gift; not 'only kings' or proof of nonmaterial giving; reinforces misleading material gift association. |
| `is-g01-lamp` | Lit table lamp | Clear lamp; not lighting a fire. |
| `is-g01-socks` | Folded teal socks | Clear socks but not brush p35; pair rather than singular sock. |
| `is-g01-dates` | Plate with four dates | Exact four, clear food if introduced; p79 Three and p113 Give one conflict with count; no writing. |
| `is-g01-bread` | Round bread on board | Clear loaf, not baker, act of giving or person in need. |
| `is-g01-shirt` | Folded shirt | Clear shirt; cannot establish washed/cared for. |
| `is-g01-water-bottle` | Clear water bottle with yellow cap | Clear bottle; not named person Lina unless story explains association. |
| `is-g01-bed` | Made bed | Clear bed; not baby, age, person unable to travel, or bedtime itself. |
| `is-g01-suitcase` | Travel bag by open doorway | Clear packed-looking bag, not empty box or apology, Hajj is not every journey. |
| `is-g01-lunchbox` | Open lunchbox with food | Clear lunchbox; not gratitude/act of packing or caregiver. |
| `is-g01-rain-cloud` | Cloud raining on sprout | Clear weather and plant; not cloud alone or action of thanking. |
| `is-g01-table` | Set table with two bowls/spoons/cups | Clear final state; contradicts pile at p184, no table setting sequence; can be family-specific. |
| `is-g01-prayer-mat` | Geometrically bordered mat | Clear decorative mat, possibly rug; not sole way to pray; no figures/writing. |
| `is-g01-two cups` | Two mugs | Exact two, cannot depict different family practices, humans, giving or sequence without context. |
| `is-g01-towel` | Folded teal towel | Clear textile, could be prayer surface with conditions; not folding action. |
| `is-g01-shelf` | Shelf with books and plant | Clearly shelf, not floor, climbing, putting away or clean-place validity. |
| `is-g01-coin-jar` | Glass jar of plain gold coins | Clear unmarked money; not every giving action nor obligatory zakat; no amount taught. |
| `is-g01-basket` | Basket of apples | Clear stocked food; cannot show sharing, someone with no apple, or act of carrying; avoid assumptions about poverty. |
| `is-g01-sunset-dates` | Window, sunset, dates, glass of water | Clear objects and time (orange horizon could be sunrise if unlabelled); water beside plate, not on it; breaking fast is story-dependent. |
| `is-g01-toys` | Blocks and toy truck on rug | Clear toys, not tower collapse, stairs, box, path hazard, turning or passing toy; distinct story states required. |
| `is-g01-cloth` | Folded cloth with drops | Clear cloth; not wiping motion or apology; not all spills are safe to clean. |

| Coded illustration | Pages / record | Visual conclusion |
|---|---|---|
| Five posts | p77, is-g01.u3.l1 | Five visible posts, no writing; sound counting stimulus; explain metaphor, do not make architecture the concept. |
| Words said aloud | pp82,92,212,234, is-g01.u3.l2/u3.l4/u7/u7 investigation | Blank speech bubble, no lettering. Elicits speech only if explained; could also be thought/question, not specifically testimony. |
| Thank-you card | p213, is-g01.u7.l1 | Heart symbol, no writing; cannot show specific utterance or the friend’s picture. |
| Night sky | pp21,126, is-g01.u1.l3/u4.l4 | Crescent and stars, calm, no words. Moon and stars are reminders, not definitive proof of time or Ramadan; not every night shows crescent. |
| Makkah place card | pp150–153, is-g01.u5.l2 | Black square and gold line between hills and houses. No text. Recognisable Kaʿbah motif, but silhouette is not identified as Kaʿbah and not a map or real city layout. |
| Five picture cards | pp155,160, is-g01.u5.l3/u5.l4 | Speech bubble, bordered mat, coin jar, dates/cup, suitcase; all five visible. Abstract symbolic associations require oral teaching; avoid equating with practice. |
| Three story cards | p264, is-g01.u8.l4 | Bottle, two cups, heart, one/two/three dots. Only represents 3 stages if explained; symbol and cups don’t show giving or drinking. Use distinct before/after states. |

### Appendix: printed raster image-use crosswalk
Extracted from placement geometry in the learner pages and reviewed against the asset contact sheets; it is a traceability inventory, not a list of extra counted findings. Each line identifies the physical page and record. Left side is asset shorthand (matching table); right side is nearby visible caption/option. Coded graphics require the separate seven-row audit above. A visually appropriate subject can be a poor answer image. The visual-mapping ticket applies to every semantically misleading association here, including distractors. This also exposes the repeated door/cup/plate correctness cues.

- p. 8 — `is-g01.u1`: food=Food on a table,Picture made with an AI tool. It is not a photograph.
- p. 9 — `is-g01.u1.l1`: food=Food on a table,Picture made with an AI tool. It is not a photograph.; plate=Nothing at all
- p. 10 — `is-g01.u1.l1`: door=Go away
- p. 11 — `is-g01.u1.l1`: shoes=A shoe; apple=[Correct answer] An apple; stone=A stone; milk=[Correct answer] Thank Allah
- p. 12 — `is-g01.u1.l1`: spill=Throw it away; rice=[Correct answer] Thank Allah; spoon=Hide the spoon; spill=Kick the bowl
- p. 14 — `is-g01.u1.l2`: sun=The sun,Picture made with an AI tool. It is not a photograph.; coat=A coat; ball=A ball
- p. 15 — `is-g01.u1.l2`: water=[Correct answer] Water
- p. 16 — `is-g01.u1.l2`: book=A book; plant=[Correct answer] A plant; pillow=A pillow; paint=Paint
- p. 17 — `is-g01.u1.l2`: tap=[Correct answer] Water; sand=Sand; cat=[Correct answer] Water in a bowl; drum=A toy drum; shoes=A sock
- p. 19 — `is-g01.u1.l3`: window=A morning window,Picture made with an AI tool. It is not a photograph.; sun=[Correct answer] The sun; spoon=A spoon
- p. 20 — `is-g01.u1.l3`: shoes=A shoe
- p. 21 — `is-g01.u1.l3`: plate=A bowl; bus=A school bus; food=Dinner
- p. 22 — `is-g01.u1.l3`: window=[Correct answer] Day; sun=Day; rice=Lunch
- p. 24 — `is-g01.u1.l4`: soup=A bowl of soup,Picture made with an AI tool. It is not a photograph.; spill=Pull the bowl
- p. 25 — `is-g01.u1.l4`: door=Turn away
- p. 26 — `is-g01.u1.l4`: cracked cup=Break a cup; mug=[Correct answer] Clear your cup; door=Hide a cup; blanket=[Correct answer] Say thank you
- p. 27 — `is-g01.u1.l4`: door=Frown and go; cracked cup=Tear it; door=Walk away; ball=Kick the shoe; shoes=[Correct answer] Say thank you
- p. 29 — `is-g01.u1 investigation`: food=Food on a table,Picture made with an AI tool. It is not a photograph.
- p. 30 — `is-g01.u1 check A`: ball=Only new toys; food=[Correct answer] Food and water; plate=Nothing
- p. 31 — `is-g01.u1 check A`: drum=Makes noise; book=Makes books dry; plant=[Correct answer] Helps plants grow
- p. 32 — `is-g01.u1 check A`: ball=Toys; shoes=Shoes; apple=[Correct answer] Say thank you
- p. 33 — `is-g01.u1 check A`: door=Hide from Gran; spill=Throw the pear; water=[Correct answer] Still say thank you; gift=Wait for a big gift; door=Say nothing
- p. 35 — `is-g01.u1 check B`: lamp=A lamp; socks=A brush; dates=[Correct answer] Dates
- p. 36 — `is-g01.u1 check B`: tap=[Correct answer] To get clean; sand=To get muddy; drum=To make noise
- p. 37 — `is-g01.u1 check B`: drum=Loud drums; shoes=Old shoes; food=[Correct answer] Good food; spill=Step on it
- p. 38 — `is-g01.u1 check B`: bread=[Correct answer] Say thank you; door=Grab and run; door=Ignore it; sun=[Correct answer] Be thankful; pillow=Block it
- p. 42 — `is-g01.u2`: mug=A mug,Picture made with an AI tool. It is not a photograph.
- p. 43 — `is-g01.u2.l1`: socks=Socks,Picture made with an AI tool. It is not a photograph.; plate=Go away; door=Not mine
- p. 45 — `is-g01.u2.l1`: stone=A stone; cracked cup=A broken cup; shirt=[Correct answer] A clean shirt; bottle=[Correct answer] Thank you
- p. 46 — `is-g01.u2.l1`: spill=Too bad; door=Nothing; bed=[Correct answer] Thank you; pillow=Jump on it; door=I am cross
- p. 48 — `is-g01.u2.l2`: soup=A bowl of soup,Picture made with an AI tool. It is not a photograph.; ball=Soup is a toy
- p. 50 — `is-g01.u2.l2`: book=A torn page; coat=[Correct answer] A warm coat for cold; suitcase=An empty box; door=Not now
- p. 51 — `is-g01.u2.l2`: lunchbox=[Correct answer] Thank you; door=Go home; plant=[Correct answer] Thank you; spill=I forgot
- p. 53 — `is-g01.u2.l3`: bus=A bus,Picture made with an AI tool. It is not a photograph.; blanket=A blanket; bus=[Correct answer] A bus
- p. 54 — `is-g01.u2.l3`: spoon=A spoon
- p. 55 — `is-g01.u2.l3`: shoes=A shoe; book=[Correct answer] A book; pillow=A pillow; bread=[Correct answer] A baker
- p. 56 — `is-g01.u2.l3`: rain=A cloud; ball=A ball; door=Hide the field; rain=[Correct answer] Thank Allah; drum=Shout at it
- p. 58 — `is-g01.u2.l4`: mug=A mug,Picture made with an AI tool. It is not a photograph.; table=[Correct answer] Put it on the table; cracked cup=Throw it
- p. 59 — `is-g01.u2.l4`: door=Step over it
- p. 60 — `is-g01.u2.l4`: plant=[Correct answer] Water a plant; door=Climb high; soup=Use the stove; plate=Hide the plates
- p. 61 — `is-g01.u2.l4`: soup=Run with the pot; spoon=[Correct answer] Carry the spoons; ball=Kick them; book=[Correct answer] Put them on the shelf; cracked cup=Tear a page
- p. 63 — `is-g01.u2 investigation`: mug=A mug,Picture made with an AI tool. It is not a photograph.
- p. 64 — `is-g01.u2 check A`: door=Nobody; ball=Only toys
- p. 65 — `is-g01.u2 check A`: drum=Being loud; ball=Running fast; soup=[Correct answer] Looking after someone
- p. 66 — `is-g01.u2 check A`: book=Only a book; sun=Only the sun; door=Hide it
- p. 67 — `is-g01.u2 check A`: spill=Drop it; bread=[Correct answer] Say thank you; door=Do not thank them; mug=[Correct answer] Say thank you
- p. 69 — `is-g01.u2 check B`: stone=A rock; shirt=[Correct answer] Clean clothes; cracked cup=A broken toy
- p. 70 — `is-g01.u2 check B`: bus=A bus; apple=A kind of fruit; door=[Correct answer] Someone who lives near
- p. 71 — `is-g01.u2 check B`: ball=Toys; drum=Noise; plant=[Correct answer] Water them
- p. 72 — `is-g01.u2 check B`: lamp=Light a fire; cracked cup=Pull them out; door=Keep it secretly; book=[Correct answer] Say thank you; cracked cup=Tear a page
- p. 76 — `is-g01.u3`: mat=A prayer mat,Picture made with an AI tool. It is not a photograph.
- p. 77 — `is-g01.u3.l1`: two cups=Two
- p. 78 — `is-g01.u3.l1`: plate=Ten
- p. 79 — `is-g01.u3.l1`: ball=A ball; rain=A cloud; dates=Three
- p. 80 — `is-g01.u3.l1`: apple=One; plate=Nine
- p. 82 — `is-g01.u3.l2`: apple=Eating
- p. 83 — `is-g01.u3.l2`: shoes=Wearing
- p. 84 — `is-g01.u3.l2`: bread=They are eaten; ball=They are thrown; sun=The sun
- p. 85 — `is-g01.u3.l2`: ball=A toy; bus=A bus driver; bread=A baker
- p. 87 — `is-g01.u3.l3`: mat=A prayer mat,Picture made with an AI tool. It is not a photograph.; sand=In the mud; mat=[Correct answer] On a clean floor
- p. 88 — `is-g01.u3.l3`: tap=In the pond
- p. 89 — `is-g01.u3.l3`: towel=The towel; plate=The plate; mat=[Correct answer] The mat with a border; soup=Soup; ball=A ball game
- p. 90 — `is-g01.u3.l3`: mat=[Correct answer] Prayer; sand=In the sand; shelf=[Correct answer] Somewhere clean; soup=Under the soup
- p. 93 — `is-g01.u3.l4`: mat=The mat; apple=The apple
- p. 94 — `is-g01.u3.l4`: soup=The soup; mat=[Correct answer] The mat; bus=The bus; spoon=The spoon
- p. 95 — `is-g01.u3.l4`: pillow=The pillow; bus=The bus; mat=The mat
- p. 97 — `is-g01.u3 investigation`: mat=A prayer mat,Picture made with an AI tool. It is not a photograph.
- p. 98 — `is-g01.u3 check A`: plate=Ten; two cups=Two
- p. 99 — `is-g01.u3 check A`: bread=Food; shoes=Shoes; apple=Fruits
- p. 100 — `is-g01.u3 check A`: ball=Toys; mat=[Correct answer] The mat; plate=The plate
- p. 101 — `is-g01.u3 check A`: door=Yes, on a wall; ball=Yes, on a toy
- p. 103 — `is-g01.u3 check B`: pillow=A soft pillow; ball=A round ball
- p. 104 — `is-g01.u3 check B`: mat=[Correct answer] Worship of Allah; soup=Cooking soup; bus=Riding a bus; mat=[Correct answer] Prayer
- p. 105 — `is-g01.u3 check B`: bed=Sleeping; ball=Running; apple=Only if red; door=No, never
- p. 106 — `is-g01.u3 check B`: towel=[Correct answer] Yes, a clean place; ball=No, belief is a ball; bread=No, belief is food
- p. 110 — `is-g01.u4`: coins=A jar of coins,Picture made with an AI tool. It is not a photograph.
- p. 111 — `is-g01.u4.l1`: coins=A jar of coins,Picture made with an AI tool. It is not a photograph.; bread=[Correct answer] Food for someone; drum=A louder drum
- p. 112 — `is-g01.u4.l1`: door=Hiding away
- p. 113 — `is-g01.u4.l1`: cracked cup=A broken jar; door=Bread hidden away; bread=[Correct answer] Bread for a neighbour; dates=[Correct answer] Give one; door=Hide them
- p. 114 — `is-g01.u4.l1`: plate=Eat both; soup=[Correct answer] Share some food; door=Close the door; drum=Ring a drum
- p. 116 — `is-g01.u4.l2`: basket=A basket of apples,Picture made with an AI tool. It is not a photograph.; drum=To make noise; door=To lose them
- p. 117 — `is-g01.u4.l2`: apple=[Correct answer] Someone has none
- p. 118 — `is-g01.u4.l2`: basket=A full basket; plate=[Correct answer] Sami with no apple; spoon=A shiny spoon; coat=To make them cold; blanket=[Correct answer] To keep someone warm
- p. 119 — `is-g01.u4.l2`: door=To hide it; drum=She likes noise; ball=It is a game; soup=[Correct answer] A friend is hungry
- p. 121 — `is-g01.u4.l3`: sunset=sunset outside.,Dates and water at sunset,Picture made with an AI tool. It is not a photograph.; shoes=A shoe; book=A book
- p. 122 — `is-g01.u4.l3`: sunset=[Correct answer] Dates and water
- p. 123 — `is-g01.u4.l3`: plate=Never; sunset=[Correct answer] At sunset; sunset=[Correct answer] Breaking a fast; bus=A school bus
- p. 124 — `is-g01.u4.l3`: plant=A garden; plate=No one; dates=[Correct answer] Many grown-ups; bed=Every baby
- p. 126 — `is-g01.u4.l4`: ball=A ball
- p. 127 — `is-g01.u4.l4`: spoon=A spoon
- p. 128 — `is-g01.u4.l4`: door=Guess; plate=Skip all food; door=Nothing
- p. 129 — `is-g01.u4.l4`: pillow=The same thing always; two cups=[Correct answer] Different things; ball=Hopping; door=Hiding
- p. 131 — `is-g01.u4 investigation`: coins=A jar of coins,Picture made with an AI tool. It is not a photograph.
- p. 132 — `is-g01.u4 check A`: shoes=A shoe; ball=A ball; sunset=[Correct answer] Dates and water
- p. 133 — `is-g01.u4 check A`: spill=Makes a mess; door=Hides food; bread=[Correct answer] Helps someone in need; ball=Games
- p. 134 — `is-g01.u4 check A`: drum=Songs; door=Run off; basket=[Correct answer] Share some food
- p. 135 — `is-g01.u4 check A`: plate=Eat it all; plate=Stop all food; door=Tell no one
- p. 137 — `is-g01.u4 check B`: sand=Sand only; coins=[Correct answer] Coins or gifts; stone=Stones only
- p. 138 — `is-g01.u4 check B`: sun=At noon; plate=Never; sunset=[Correct answer] At sunset; sunset=[Correct answer] Fasting
- p. 139 — `is-g01.u4 check B`: paint=Painting; ball=Running; coat=[Correct answer] To help with cold; door=To lose it
- p. 140 — `is-g01.u4 check B`: drum=To make noise; two cups=[Correct answer] Families differ; plate=Nobody knows; door=Only one way
- p. 144 — `is-g01.u5`: suitcase=A packed bag,Picture made with an AI tool. It is not a photograph.
- p. 145 — `is-g01.u5.l1`: suitcase=A packed bag,Picture made with an AI tool. It is not a photograph.; soup=A soup pot; bed=A nap
- p. 146 — `is-g01.u5.l1`: suitcase=[Correct answer] A journey
- p. 147 — `is-g01.u5.l1`: shirt=[Correct answer] Clothes; spill=A puddle; stone=A big rock; suitcase=[Correct answer] Those who are able; bed=Every baby now
- p. 148 — `is-g01.u5.l1`: ball=A toy bear; ball=She must run; bed=[Correct answer] Yes, it depends; door=No, never
- p. 150 — `is-g01.u5.l2`: book=A school
- p. 151 — `is-g01.u5.l2`: plant=A farm
- p. 152 — `is-g01.u5.l2`: tap=A boat; bus=A bus stop
- p. 153 — `is-g01.u5.l2`: soup=In the kitchen; ball=In a toy box; bed=The bed card; soup=The soup card
- p. 155 — `is-g01.u5.l3`: dates=Four
- p. 156 — `is-g01.u5.l3`: apple=Three
- p. 157 — `is-g01.u5.l3`: suitcase=Hajj; sunset=Fasting; mat=Prayer
- p. 158 — `is-g01.u5.l3`: coins=Giving; suitcase=[Correct answer] Hajj; suitcase=Hajj; coins=[Correct answer] Giving
- p. 160 — `is-g01.u5.l4`: mat=[Correct answer] The mat
- p. 161 — `is-g01.u5.l4`: suitcase=The bag; coins=The jar
- p. 162 — `is-g01.u5.l4`: mat=The mat; coins=[Correct answer] The jar; sunset=The dates; sunset=[Correct answer] Dates and water
- p. 163 — `is-g01.u5.l4`: suitcase=The bag; mat=The mat; coins=The jar; suitcase=[Correct answer] The packed bag
- p. 165 — `is-g01.u5 investigation`: suitcase=A packed bag,Picture made with an AI tool. It is not a photograph.
- p. 166 — `is-g01.u5 check A`: tap=A pond; plant=A tree; suitcase=[Correct answer] A bag
- p. 167 — `is-g01.u5 check A`: ball=Only toys; suitcase=[Correct answer] Those who are able; bed=Every baby now; ball=A toy box
- p. 168 — `is-g01.u5 check A`: soup=A kitchen; sunset=Fasting; suitcase=Hajj
- p. 169 — `is-g01.u5 check A`: ball=He must walk far; bed=[Correct answer] Yes; door=No, never
- p. 171 — `is-g01.u5 check B`: two cups=Two; plate=Nine
- p. 172 — `is-g01.u5 check B`: suitcase=Hajj; mat=[Correct answer] Prayer; coins=Giving
- p. 173 — `is-g01.u5 check B`: apple=One; plate=Ten; sunset=[Correct answer] Dates and water; pillow=The pillow; bus=The bus
- p. 174 — `is-g01.u5 check B`: suitcase=The bag; coins=[Correct answer] The jar
- p. 178 — `is-g01.u6`: table=A table set for two,Picture made with an AI tool. It is not a photograph.
- p. 179 — `is-g01.u6.l1`: toys=Blocks and a toy truck,Picture made with an AI tool. It is not a photograph.; door=Hide them; cracked cup=Step on them
- p. 180 — `is-g01.u6.l1`: toys=[Correct answer] Put toys away
- p. 181 — `is-g01.u6.l1`: shoes=A shoe; cloth=[Correct answer] A cloth; ball=A ball; lamp=Light a fire
- p. 182 — `is-g01.u6.l1`: shelf=Climb high; towel=[Correct answer] Fold a towel; soup=Cut with a knife; plant=[Correct answer] Water a plant; soup=Carry a hot pot
- p. 184 — `is-g01.u6.l2`: table=A table set for two,Picture made with an AI tool. It is not a photograph.; door=Hide bowls; table=[Correct answer] Put bowls out
- p. 185 — `is-g01.u6.l2`: cracked cup=Throw spoons
- p. 186 — `is-g01.u6.l2`: shoes=A shoe; book=A book; spoon=[Correct answer] A spoon; table=[Correct answer] Sit and share
- p. 187 — `is-g01.u6.l2`: ball=Run outside; bed=Sleep; bed=Sleep; ball=Play; spoon=[Correct answer] Spoons
- p. 189 — `is-g01.u6.l3`: toys=Blocks and a toy truck,Picture made with an AI tool. It is not a photograph.; drum=To make noise; door=To lose it
- p. 190 — `is-g01.u6.l3`: toys=[Correct answer] So no one trips
- p. 191 — `is-g01.u6.l3`: toys=[Correct answer] In the box; door=On the stairs; soup=In the soup; ball=[Correct answer] Pick it up
- p. 192 — `is-g01.u6.l3`: cracked cup=Kick it high; door=Leave it; door=Hide it; cracked cup=Throw it; shoes=[Correct answer] Put it by the door
- p. 194 — `is-g01.u6.l4`: plant=A potted plant,Picture made with an AI tool. It is not a photograph.; socks=A sock; drum=A drum
- p. 195 — `is-g01.u6.l4`: sun=[Correct answer] Water and light
- p. 196 — `is-g01.u6.l4`: spill=A flood; sand=None ever; water=[Correct answer] A little; window=[Correct answer] By the window
- p. 197 — `is-g01.u6.l4`: door=In a dark box; soup=In the soup; drum=Shouting; cracked cup=Pulling it; water=[Correct answer] A bit of water
- p. 199 — `is-g01.u6 investigation`: table=A table set for two,Picture made with an AI tool. It is not a photograph.
- p. 200 — `is-g01.u6 check A`: soup=Use a stove; towel=[Correct answer] Fold a towel; shelf=Climb up
- p. 201 — `is-g01.u6 check A`: shelf=[Correct answer] Neat and clear; toys=Full of toys; spill=Full of water
- p. 202 — `is-g01.u6 check A`: drum=Loud; bed=Sleepy; shoes=A shoe
- p. 203 — `is-g01.u6 check A`: ball=A ball; cloth=[Correct answer] A cloth; door=No, never; spoon=[Correct answer] Yes, a small job; soup=Yes, the stove
- p. 205 — `is-g01.u6 check B`: ball=A ball; spoon=[Correct answer] A spoon; socks=A sock
- p. 206 — `is-g01.u6 check B`: drum=Noise; coat=A coat; sun=[Correct answer] Water and light
- p. 207 — `is-g01.u6 check B`: stone=Stones; ball=Toys; ball=Add more
- p. 208 — `is-g01.u6 check B`: door=Leave them; toys=[Correct answer] Move them; drum=Laugh; basket=[Correct answer] Carry one for them; door=Walk away
- p. 213 — `is-g01.u7.l1`: cracked cup=Ugly
- p. 214 — `is-g01.u7.l1`: door=Go away
- p. 215 — `is-g01.u7.l1`: cracked cup=Knock it over; toys=[Correct answer] It is nice; door=It is bad
- p. 216 — `is-g01.u7.l1`: plate=Nothing; dates=[Correct answer] Thank you; door=Not that one; door=Leave me
- p. 219 — `is-g01.u7.l2`: toys=Blocks and a toy truck,Picture made with an AI tool. It is not a photograph.; cracked cup=Your fault
- p. 220 — `is-g01.u7.l2`: door=Not me
- p. 221 — `is-g01.u7.l2`: cloth=[Correct answer] Sorry, I will wipe; cat=Blame the cat; door=Hide the cup; cracked cup=Tear it more
- p. 222 — `is-g01.u7.l2`: book=[Correct answer] Say sorry and fix it; door=Run away; door=Say nothing; toys=[Correct answer] Pick it up and help; drum=Cry at the friend
- p. 224 — `is-g01.u7.l3`: ball=A ball,Picture made with an AI tool. It is not a photograph.; door=Hide it
- p. 225 — `is-g01.u7.l3`: cracked cup=Grab it
- p. 226 — `is-g01.u7.l3`: door=Mine only; toys=[Correct answer] I go, then you; cracked cup=Break it
- p. 227 — `is-g01.u7.l3`: paint=Draw on Maya; cracked cup=Snatch it; door=Hide the toy; ball=[Correct answer] Give the toy to a friend
- p. 229 — `is-g01.u7.l4`: cat=A cat and a bowl,Picture made with an AI tool. It is not a photograph.; door=By the tail; pillow=[Correct answer] Softly
- p. 230 — `is-g01.u7.l4`: cracked cup=Hard
- p. 231 — `is-g01.u7.l4`: cracked cup=With a kick; drum=With a bang; door=[Correct answer] Softly; cracked cup=Toss it
- p. 232 — `is-g01.u7.l4`: pillow=Sit on it; book=[Correct answer] With care; door=Pull their sleeve; drum=Shout
- p. 236 — `is-g01.u7 check A`: cracked cup=Bad; door=Go away
- p. 237 — `is-g01.u7 check A`: pillow=[Correct answer] Soft and careful; drum=Very loud; ball=Very fast
- p. 238 — `is-g01.u7 check A`: drum=Loud words; door=No words; cracked cup=Blame them
- p. 239 — `is-g01.u7 check A`: suitcase=[Correct answer] Say sorry; door=Run; gift=Only at a party
- p. 241 — `is-g01.u7 check B`: door=Hide it; cracked cup=Grab it
- p. 242 — `is-g01.u7 check B`: rain=It rains; bread=We eat
- p. 243 — `is-g01.u7 check B`: stone=Only stones; ball=Only toys; two cups=[Correct answer] People; ball=Jumping
- p. 244 — `is-g01.u7 check B`: drum=Stomping; bed=[Correct answer] Softly; book=[Correct answer] Take turns; cracked cup=Pull it; door=Hide it
- p. 248 — `is-g01.u8`: gift=A gift box,Picture made with an AI tool. It is not a photograph.
- p. 249 — `is-g01.u8.l1`: bottle=A water bottle,Picture made with an AI tool. It is not a photograph.; stone=A rock; drum=A shout
- p. 250 — `is-g01.u8.l1`: water=[Correct answer] Some water
- p. 251 — `is-g01.u8.l1`: bottle=[Correct answer] Lina had water; water=Sami drank; bed=They slept; drum=A drum
- p. 252 — `is-g01.u8.l1`: shoes=A shoe; water=[Correct answer] A cup of water; bed=Going to bed; two cups=[Correct answer] Giving it to Sami; plant=Planting
- p. 254 — `is-g01.u8.l2`: water=A glass of water,Picture made with an AI tool. It is not a photograph.; water=[Correct answer] He got water; bed=It is bedtime
- p. 255 — `is-g01.u8.l2`: ball=He lost a toy
- p. 256 — `is-g01.u8.l2`: table=Full; bed=Asleep; sun=[Correct answer] Thirsty; spill=To lose water
- p. 257 — `is-g01.u8.l2`: drum=To make noise; two cups=[Correct answer] To help Sami; drum=You shout; basket=[Correct answer] You share with them; door=You hide food
- p. 259 — `is-g01.u8.l3`: gift=A gift box,Picture made with an AI tool. It is not a photograph.; toys=[Correct answer] A turn or help; drum=A loud bang
- p. 260 — `is-g01.u8.l3`: cracked cup=A broken cup
- p. 261 — `is-g01.u8.l3`: basket=[Correct answer] Helping to carry; coins=Buying a house; plate=Nothing at all; cracked cup=A frown
- p. 262 — `is-g01.u8.l3`: door=A push; drum=A loud drum; mug=[Correct answer] A helpful hand; spill=A messy room
- p. 264 — `is-g01.u8.l4`: water=Sami drinks
- p. 265 — `is-g01.u8.l4`: bottle=[Correct answer] Lina has water
- p. 266 — `is-g01.u8.l4`: bed=Sami sleeps; door=Lina hides; two cups=[Correct answer] Lina gives a cup
- p. 267 — `is-g01.u8.l4`: bus=A bus comes; water=[Correct answer] Sami is glad; bottle=Lina has water; door=Leave parts out; bottle=[Correct answer] Start with Lina’s water
- p. 268 — `is-g01.u8.l4`: water=Start at the end
- p. 270 — `is-g01.u8 investigation`: gift=A gift box,Picture made with an AI tool. It is not a photograph.
- p. 271 — `is-g01.u8 check A`: drum=A drum; bottle=[Correct answer] Water; bus=A bus
- p. 272 — `is-g01.u8 check A`: bed=Sleepy; door=Lost; drum=Be loud
- p. 273 — `is-g01.u8 check A`: door=Hide things; two cups=[Correct answer] Good to people; door=Hide yours; drum=Laugh; paint=[Correct answer] Lend one
- p. 274 — `is-g01.u8 check A`: door=No, never; basket=[Correct answer] Yes, help or time; bus=Only a car
- p. 276 — `is-g01.u8 check B`: bottle=Lina; bus=A bus; water=[Correct answer] Sami
- p. 277 — `is-g01.u8 check B`: gift=[Correct answer] Something good given; drum=A loud noise; cracked cup=A broken thing; gift=Only kings
- p. 278 — `is-g01.u8 check B`: door=No one; bread=[Correct answer] Those in need; water=[Correct answer] Sami is glad; bottle=Lina has water
- p. 279 — `is-g01.u8 check B`: two cups=Lina fills a cup; stone=A rock; door=Nothing

## Course progression and release conditions
**Beginning from nothing:** integrate refreshers 1, 3, and 4 before Lesson 1, not as optional review of prior knowledge. Keep the child path uncluttered. Explain One Creator worthy of worship, Allah, the Prophet, Qur’an, gratitude, and what Muslims means in concrete accessible language. Teach one or two accurate everyday phrases with meanings; never test pronunciation without reviewed audio and no obligation to recite. Speak as a Sunni school without issuing personal rulings.

**Grade 2 boundary:** introduce the names and meanings of the five pillars now; no fine-grained belief debates, ritual details, prayer postures/ablution or fasting law drills. Do not omit indispensable basics (testimony, prayer not mat, special zakat vs ordinary charity, dawn-to-sunset Ramadan fast with child exemption, Hajj as special worship). Grade 2 should build belief/trust, cleanliness and prayer, and Ramadan on these sound foundations, not undo errors. The strongest spine is gratitude to Allah and gratitude to people expressed through everyday kindness. Do not replace it with a generic chores/counting course.

**Strengths worth retaining:** familiar objects, calm palette, approachable fictional names, five-post metaphor with clear limits, window observations, real-life safe helping, role-play with blocks and taking turns, story retell, options for adult support and “not sure yet”, no timers, no saved answer marks, no actual required typing and no need for maps or dates. The ideal six-minute lesson is one short story, one source meaning, one concrete response and one optional real activity. Avoid repeated negative absurd options and too many exercises.

**Release gates:** (1) fix all high findings including source errors, theology, safety and picture-valid assessment; retest cross-linked summaries and both A/B forms. (2) Scholar confirms source and the wording of every child meaning and distinctions, including both authentic pillar orders, and approved Arabic/English pronunciation. (3) Primary teacher checks child-language, safety, inclusion, timing, oral vs independent reading expectations and grade progression; explicit safeguarding/consent policy. (4) Adult-supervised, consented child pilot with varied reading, language, speech and abilities; observe whether children understand without written labels or answer leakage, what they can explain, how long they take, and distress/fatigue. No recording or collecting personal information without consent. (5) Human visual reviewer checks each unique image AND every task placement; confirm audio, keyboard/screen reader, tapping, alternate responses, correct/incorrect/unsure feedback and printable output on real website. (6) Repeat strict independent review of corrected draft; do not publish merely because AI review completed.

**Final decision: NOT APPROVED.** The changes above should be treated as a corrective backlog; none are asserted to have been implemented.


## Supplement: confirmation after the revision

ChatGPT was told what changed and answered: "Confirmed in principle. The seven changes substantially improve religious
accuracy and child safety. The replacement hadith references are valid and relevant." It raised one point:

- IS-G01-R2-001 (medium): "Zakat: 'Grown-ups who have enough give it' risks implying that children's wealth is universally
  exempt. Sunni schools differ on this. Replace with 'Zakat is a special kind of giving with rules. Grown-ups take care of
  it.' Add the scholarly distinction to the adult note."

It verified al-Bukhari 6018, 2989, 6021 and 1395, saw no other new source, doctrinal or safety error, and said: "Verdict:
Not approved. This is a targeted assessment of your change summary, not a review of the revised course PDF."

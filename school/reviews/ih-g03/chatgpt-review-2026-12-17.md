# ChatGPT's review of Islamic History 3 (ih-g03), 17 December 2026

An AI review, not a review by a person. ChatGPT was asked not to approve the course, and did not.

- Reviewer: ChatGPT (OpenAI), in the founder's own Chrome; the model shown was "6.2 Sol High".
- One chat in the founder's account (its address is private and is not recorded here).
- Review copy: the whole course as one PDF of 318 pages (`school/tools/review-pdf.mjs`; never committed). It said "318 of 318 pages read in full (100%)".
- The text below is its report as downloaded from that chat as a Markdown file. The honorific sign and Arabic script it typed are shown as markers; nothing else was changed.

---

# IH-G03 — ChatGPT full draft review
**Islamic History 3: Living together in Madinah** | Islam Museum School | 17 December 2026  
**Draft review only — NOT approved.**  
Input: `ih-g03-review-2026-12-17.pdf`, edition 2026.12-ai.1, built 2026-12-17.

## Scope and method

**318 of 318 PDF pages read in full (100%).** This includes the cover and contents (1–2), course and adult guide (3–7), eight unit introductions, all 32 lessons, eight investigations, 16 check forms, every displayed correct and incorrect option, feedback, hint and model answer, summaries (8–271), refreshers (272–275), exhibition (276–277), full podcast script (278–281), school-wide source register as included in this PDF (282–311), and all picture-register prompts and metadata (312–318). All 21 distinct raster illustrations were inspected visually from the embedded images, and all 44 appearances of the SVG-style diagrams were rendered and inspected. Selected full-page renders were checked for the Arabic, print presentation and exhibition layout. I read the entire extractable text in page batches; I did **not** render and inspect every text-only page pixel by pixel. I did not test the live site, actual interaction, grading code, privacy implementation, audio (none exists) or reading with real children. Review is confined to IH-G03, not the other courses mentioned in the shared source register.

I compared the five cited Bukhari reports against the numbered reports online, 59:9 against the Pickthall text, and checked accessible museum records for the Hijrah, brotherhood, mosque, community and agreement. These are public records, not independent confirmation of their underlying printed editions. I also consulted scholarly work on the Medina document. See numbered source links at the end. No claim of scholarly authentication, exact Tanzil-byte equivalence, or measured reading time is made.

**Severity:** Critical = immediate serious danger or fundamental misrepresentation; High = material wrong history/source/answer, safeguarding risk, or central learning goal compromised; Medium = meaningful accuracy, age, illustration, assessment, accessibility or instructional problem; Low = editorial or minor usability. Repeated manifestations of the same root cause are grouped with the exact record IDs and pages so they can be repaired consistently. Age, fear/shame and pictures are treated at least medium when there is a substantive defect.

**Findings: 67 total — 0 critical, 18 high, 45 medium, 4 low.**

## Findings — high priority

### IH-G03-001 — High | The central timeline imposes order that the course admits is not established
**Records:** `ih-g03.u8.l30` (246–249), `ih-g03.u8.l31` (251–254), `ih-g03.u8.l32` (256–259), `ih-g03.u8 investigation` (260–261), `ih-g03.u8 check A` (263–265), `ih-g03 exhibition` (276–277), `ih-g03.u8 summary` (270–271), `ih-g03 podcast` (281).  
**Words:** “Put the mosque next, since it was built soon after”; “Put a question mark between the last two”; the lesson model orders “The journey to Madinah / The mosque is built / Brothers are paired / The agreement”; “Other orders can work too.”  
**Evidence:** Arrival before building is supported. The same course explicitly says that Bukhari 446 provides no order between mosque and agreement; its supplied wording does not establish mosque-before-pairing either. A question mark only between the final pair leaves the first of those other three as certain. “Soon after” does not prove second in a set. The investigation's offline format, exhibition and rubric contradict the stated lesson on uncertainty.  
**Fix:** Teach a partial order visually: journey/arrival → a group of three cards in a non-ordered box (mosque, pairing, agreement). Label “These happened after arrival; our sources here do not put all three in order.” If stronger specific evidence warrants an additional relation, cite it and delimit it. Assess only the proven relations; do not prescribe mosque as second.

### IH-G03-002 — High | Central assessment allows multiple orders without a defined scoring rule
**Records:** `ih-g03.u8.l32` p257; `ih-g03.u8 check A` Q5 pp264–265; `ih-g03.u8 investigation` p261; `ih-g03 exhibition` p277.  
**Words:** “Put the journey first. Then place the other three”; “Other orders can work too”; model one linear arrangement; rubric Strong “I also mark the pair I am not sure about.”  
**Evidence:** With only arrival first, there are six mathematically possible arrangements of the other three; in check A there are two arrangements after arrival. The PDF shows just one model each and does not show whether the underlying widget accepts alternatives. Mandatory question mark is not in the L32 ordering task itself; model doesn't demonstrate question mark.  
**Fix:** Replace with drag-to-two-groups (first / later, exact order not established), or explicitly accept all supported permutations in code and make uncertainty a separate criterion. Show examples of different valid arrangements. Test all accepted and rejected permutations and assistive input. Do not claim a live scoring bug from this PDF alone.

### IH-G03-003 — High | Hijri dating asserted without teaching what the label means
**Records:** `ih-g03.u8.l29` p241, `ih-g03.u8.l32` p256, `ih-g03 exhibition` p276, `ih-g03 podcast` p281, `ih-g03.u1.l3` p21.  
**Words:** “Year 1 after the Hijrah”; “Muslims count their calendar years from it.”  
**Evidence:** The migration is an event *during* 1 AH (622 CE), not after the migration is complete. The calendar epoch precedes the actual migration [S6, S12]. Further, the precise dating of every treaty clause is disputed [S10, S11]. The course provides no plain 622 CE anchor or explanation of AH, despite requiring an exact label. L29's pictured strip itself lacks the label asserted in the text.  
**Fix:** Introduce “In 622 CE, in year 1 of the Hijri calendar (1 AH), the Prophet and other Muslims moved to Madinah.” Label the journey “Hijrah — 622 CE / 1 AH”; label the wider grouping “Early Madinah, after the Hijrah”, unless reliable evidence establishes a specific year for each event. Use “year 1 of the Hijri calendar,” not an elapsed year. Show the actual label in the diagram.

### IH-G03-004 — High | Palm-tree ownership confused with the rejected request
**Records:** `ih-g03.u2` p42; `ih-g03.u2.l5` pp44–47; `ih-g03.u2.l6` pp49–51; `ih-g03.u2.l7` pp53–56; `ih-g03.u2 investigation` pp62–63; `ih-g03.u2 summary` pp72–73; `ih-g03 adults' guide` p7; `ih-g03.u8.l32` pp256–258; `ih-g03 refreshers` pp272–273; `ih-g03 exhibition` p277; `ih-g03 podcast` p279; `source registers` p283.  
**Words:** “Helpers gave trees”; “The Helpers shared their trees”; “One group gives the trees”; “One group gave trees and the other gave care.”  
**Evidence:** In Bukhari 2325 [S1], the Ansar requested division of palms; the Prophet declined. The alternative proposed and accepted was care of the trees and distribution of fruit. The account does not say ownership was given or split. L6 actually teaches the refusal, but elsewhere diagrams, answers and model answers teach the rejected arrangement.  
**Fix:** Everywhere distinguish owning the trees, permitting/arranging care, and sharing the harvest: “Helpers offered their trees for the plan; newcomers agreed to tend them; both would share the fruit.” Better SVG: “Ansar: trees to tend / Muhajirun: care / Both: fruit.” Include refusal/new plan in source paraphrase and distinguish proposed arrangement from evidence of actual distribution. Update all affected answers, pictures, feedback and adults' table.

### IH-G03-005 — High | Absolute claim about immigrants' property and lack of trees
**Records:** `ih-g03.u2` p42, `ih-g03.u2.l6` p49, `ih-g03.u3.l10` pp81,83, `ih-g03.u3 check B` Q1 p101, `ih-g03.u3 summary` p106.  
**Words:** “The newcomers had none”; “They came with no houses and little property”; “When the newcomers came, they had no houses or property”; “They came with no houses”; “They had left their city with no house.”  
**Evidence:** The museum's brotherhood page uses sweeping language in its young visitors passage [S7]; 2325 says nothing about the property of every emigrant. Many left homes and livelihoods in Makkah; L3 and L18 appropriately say “many” or “some.” The check answer can be read as saying they had never owned a house.  
**Fix:** “Many newcomers had left their homes and belongings behind. Some had no home of their own in Madinah and needed help getting started.” For palms, “Some Ansar owned palm trees; the report tells how they offered help to newcomers.” Test what the report actually says, not a universal property claim.

### IH-G03-006 — High | Ethnicity and faith set up as opposites; helper identity overbroad
**Records:** `ih-g03.u1` p8, `ih-g03.u1.l2` pp16–19, `ih-g03.u1 check A` Q2, `ih-g03.u1 summary` pp40–41, `ih-g03 refreshers` p272, `ih-g03 podcast` p278.  
**Words:** “There were Arab families. There were Jewish families too”; “Many of the Arab families became Muslims. They helped ... They are called the Ansar”; “Some people already lived in Madinah. They are called the Ansar”; diagram “The Ansar / Jewish families / The Muhajirun.”  
**Evidence:** Arab is an ethnolinguistic/cultural description, Jewish a religious/community description; not mutually exclusive. Ansar refers to the Muslims of Madinah who supported the Prophet and emigrants (especially Aws and Khazraj), not all residents or generic helpers [S8]. U1 explicitly says Jewish families lived there; podcast implies all pre-existing residents were Ansar. The verse's “faith before them” is relative to arrival, not conversion before all Muhajirun.  
**Fix:** “Families and clans lived in Madinah before the Hijrah. Among them were Muslims, Jewish communities, and other neighbours. The Muslims of Madinah who supported the newcomers are called the Ansar.” Use “some groups” on the diagram; do not suggest exclusive ethnicity/religion categories. In all glosses add “Muslim helpers of Madinah.” Explain when “before” refers to living in the city, not who first became Muslim.

### IH-G03-007 — High | Constitution of Madinah treated as one simple, universal two-party promise
**Records:** `ih-g03.u7` p206, `ih-g03.u7.l25` p208, `ih-g03.u7.l26` pp213–216, `ih-g03.u7.l27` pp218–219, `ih-g03.u7.l28` p223; `ih-g03.u7 check B` Q1 p233; `ih-g03.u7 summary` pp237–238; `ih-g03 refreshers` p274; `ih-g03 podcast` p280; `ih-g03 adults' guide` p7.  
**Words:** “The two groups”; “Muslims and Jewish neighbours ... made promises”; “They would live together and help each other”; “Who was in the town’s agreement?”  
**Evidence:** Museum record itself notes different versions/sequence and that it summarises Ibn Hisham [S9]. Academic work identifies multiple participating clans/groups, disputed identities of participating Jewish groups, possible multiple agreements and disputed dating [S10–S11]. The aim of respectful coexistence is worth retaining, but a binary, town-wide, simple friendship promise is not the document's historical character.  
**Fix:** Name “the agreement often called the Constitution (or Charter) of Madinah.” “After the Hijrah, reports tell of agreements between the Muslims and groups of other neighbours, including Jewish groups. They set out rules for shared life and helping protect the community. The groups could keep their own religions. Historians are not sure about the exact dates and all the participating groups.” Keep detailed clauses in adult notes; no conflict narratives needed. Change all questions to “Which groups are mentioned in our source?” and use “among” rather than “the two groups.”

### IH-G03-008 — High | Selective treaty dispute clause materially loses its limits and religious reference
**Records:** `ih-g03.u7.l27` p218 (twice), `ih-g03 podcast` p280, `ih-g03.u7.l25` p208.  
**Words:** “If they disagreed, they would take it to Prophet Muhammad”; “They would take their disagreements to Prophet Muhammad”; “The lesson says no more than this.”  
**Evidence:** Museum source includes referral to God and the Prophet; preserved clauses concern disputes among parties and matters threatening community peace, not every ordinary disagreement [S9–S11]. The course turns a legal/community provision into children sharing a ball and omits Allah in the key historical restatement.  
**Fix:** “For serious disputes, the document says to refer matters to Allah and Prophet Muhammad [honorific sign].” The school may separately say that in a made-up game children can ask a trusted grown-up for fair help. Label as analogy, not wording of treaty. Cite clause/edition in teacher note; avoid implying modern legal instructions.

### IH-G03-009 — High | Safeguarding: promise lessons do not allow a child to break unsafe or secret promises
**Records:** `ih-g03.u7`, `ih-g03.u7.l25` pp208–211, `ih-g03.u7.l27` pp218–221, `ih-g03.u7.l28` pp223–226, `ih-g03.u7 investigation` pp227–228, both unit 7 check forms, `ih-g03 refreshers` pp274–275, `ih-g03 podcast` p280, `ih-g03 adults' guide` p7.  
**Words:** “A promise that both sides keep”; “A promise is worth more when it is kept”; “What matters is how they are solved”; “We will talk when we disagree.”  
**Evidence:** The general adult-only warning does not protect a child reading alone. A child must never feel obliged to keep a promise to hide abuse, enter a house, meet an adult, give something away or negotiate with someone hurting them. The pedagogical definition also conflates making an agreement with fulfilling it (L25's fish example is an agreement before the fish are fed).  
**Fix:** Define “An agreement is something people decide on together; they should try to keep a safe and fair agreement.” Add child-facing line to L25/27/28 and refresher: “You can say no or change a promise that is unsafe. Never keep a promise to hide harm or a secret that worries you. Tell a trusted grown-up. You do not have to settle bullying or danger yourself.” Include a safe-choice question and podcast line; distinguish peaceful ordinary disagreement from danger.

### IH-G03-010 — High | Door metaphor and examples can train unsafe welcome behavior
**Records:** `ih-g03.u1.l4` pp25–29, `ih-g03.u1 investigation` pp30–31, `ih-g03.u1 check B` Q2 p37 and Q5 pp38–39, `ih-g03.u1 summary` p41, `ih-g03.u5.l20` pp157–159, `ih-g03.u7.l26` pp213–216.  
**Words:** “Open the door”; “Draw two doors open to travellers”; “A welcome lets people in”; “Think of an open door”; “Turning away without a word” = not a welcome; “A neighbour drops some books ... Help pick them up.”  
**Evidence:** L4 does have a good boundary for unknown adults, and L20 correctly models greeting with a trusted grown-up, but the repeated literal home-door task and assessed feedback override it. The modern questions do not consistently specify a known person or safe supervised place. An eight-year-old may infer letting an unknown visitor inside is required kindness.  
**Fix:** Rename “A kind welcome.” Draw classroom seats, two speech cards or a supervised school reception, not open house doors. “You can be kind from a safe distance. Never open the door to a stranger; ask your grown-up. You can say no or step away.” In other scenarios specify known classmates/teacher present; optional help and permission. Align assessment feedback.

### IH-G03-011 — High | Allergy rule contradicted by later positive food-sharing examples
**Records:** `ih-g03.u2.l8` pp57–61 (good teaching), `ih-g03.u6.l21` pp175–177, `ih-g03.u6 check B` Q5 pp202–203, `ih-g03.u5.l20` p157, `ih-g03 podcast` p279.  
**Words:** “A girl gives a friend some dates for free” = “Yes ... sharing”; “Sami gives half his snack to Ben for free”; “Giving a fig for free ... Sharing”; diagram “Share food.”  
**Evidence:** Classification as sharing is factually correct, but the unqualified correct examples follow an explicit rule to ask a grown-up first. This can undo that learning and create allergy/choking or school-policy risk.  
**Fix:** “With a grown-up’s permission, Sami shares ...” / “A grown-up offers a fig with permission.” In diagram use “Share safely (ask first for food).” Repeat the food-specific rule aloud in podcast. Respect the recipient's consent; no child is obliged to share lunch.

### IH-G03-012 — High | Charity/help can be framed as conditional on repayment and self-reliance
**Records:** `ih-g03.u2.l7` p53, `ih-g03.u2 investigation` p63, `ih-g03.u2 summary` p72, `ih-g03.u3.l11` pp86–89, `ih-g03.u3.l12` pp91–94, `ih-g03.u6.l23` pp185–187, `ih-g03.u6 check A` Q5 pp198–199, `ih-g03.u6 summary` p204, `ih-g03 adults' guide` p7, `ih-g03 podcast` p279–280.  
**Words:** “It was not one side giving and one side only taking”; “Thinking sharing means one side gives and one takes”; “Good help lets a person try”; “Did a newcomer only take what he was offered?”; “That is kind and brave.”  
**Evidence:** A specific cooperative livelihood arrangement and one person's choice do not make unconditional aid inferior. Children who receive food, housing, help with a disability, or adult assistance may hear that they must earn care, or are less brave if they accept. 59:9 praises generosity even in need; Bukhari 2049 describes a choice, not a rule for accepting gifts.  
**Fix:** “People can share in different ways. Sometimes each has a job; sometimes one person needs help and has nothing to give back. Both are okay. Accepting safe help, including extra help when needed, is good.” Acknowledge the Ansar’s generous offer positively. Use conditional “if the person wants and can try” for learning tasks; no requirement of reciprocity in relief. Never present hunger/homelessness as failure.

### IH-G03-013 — High | Bukhari 2049 misrepresents the recorded blessing as ordinary thanks / invents motive
**Records:** `ih-g03.u3.l11` pp86–89, `ih-g03.u3.l12` p91, `ih-g03.u3 check A/B` Q3, `ih-g03.u3 summary`, `ih-g03.u6.l21` p175, `ih-g03.u6.l23` pp185–188, `ih-g03.u6 check A` Q3/Q5, `ih-g03.u6 summary`, `ih-g03 podcast` p279, `source registers` p283.  
**Words:** “He thanked his friend”; “He asked to learn”; “He wanted to find his way”; “Then he could learn there”; “He did not take the half.”  
**Evidence:** Bukhari 2049 [S2] explicitly says Abd al-Rahman prayed for Allah's blessing on Sa'd's family and property and requested directions to the market. “Thanked” is a plausible gloss, not the actual nature of his response; “wanted to learn” is an inferred motive, not stated. The report then describes him gaining food through trade, which is omitted in the lesson that asks how he started work. The marriage-related offer may appropriately be omitted for age but then use “among other offers” / “this part of a report.”  
**Fix:** “Sa'd offered half his wealth. Abd al-Rahman asked Allah to bless Sa'd and his family and belongings. Then he asked where the market was. He traded there and brought back food.” Make names and relationship part of L11 and L23, not optional trivia. “This is one way to thank someone and ask for help getting started” as the modern inference. Revise order and answer keys accordingly.

### IH-G03-014 — High | History loses real people/collective events in a generic moral story
**Records:** `ih-g03.u3.l9` pp76–79; `ih-g03.u3.l10` p81; `ih-g03.u3.l11` pp86–89; `ih-g03.u6.l23` pp185–188; `ih-g03 podcast` p279.  
**Words:** “Each pair was called brothers”; “So each was made a brother to one of the helpers”; “About ninety men took part”; “One newcomer ... a kind friend.”  
**Evidence:** The particular pairing is grounded in Bukhari 2049; the 90 and house details appear in the museum’s secondary-source summary [S7]. The institutional bond was not merely school reading partners; there were mutual support arrangements (and historical duties not necessary to teach here). The wording makes universal one-to-one pairing of all migrants seem settled. No check tests the two actual names.  
**Fix:** “The Prophet [honorific sign] made bonds of brotherhood between many newcomers and helpers, so they would support each other. One report names Abd al-Rahman ibn Awf and Sa'd ibn al-Rabi'.” Mark the 90 and location as reported in a particular historical account (with source) or omit. Explain brotherhood was not literal kinship. Do not teach inheritance rules in Grade 3.

### IH-G03-015 — High | Quba is earlier than the Prophet's Mosque, so “first mosque” is misleading
**Records:** `ih-g03.u4` pp107–138 (particularly L14 pp113–117, L16 pp122–126, check A Q1/Q5), `ih-g03 adults' guide` p7, `ih-g03 exhibition` p276.  
**Words:** “the first mosque”; “What was the first mosque made from?”; “Drawings of the first mosque”; “The drawing is not a photograph of the first mosque.”  
**Evidence:** The course already teaches Quba as a stop before entry into Madinah. Bukhari 3906 [S5] records the establishment of the Quba mosque before the Prophet's Mosque in Madinah proper. Bukhari 446 [S3] is about the latter, and “in the lifetime” does not date every feature to the initial building moment.  
**Fix:** Consistently say “the Prophet’s Mosque in Madinah (as it was in the Prophet’s lifetime).” A short callback: “At Quba the Muslims had a mosque too. Here we are learning about the mosque built after the Prophet entered Madinah.” Avoid any claim of the first-ever mosque. Align all checks and captions.

### IH-G03-016 — High | Missing precise source identifiers for historical claims
**Records:** `ih-g03.u1.l1–l3`, `ih-g03.u3.l9–l11`, `ih-g03.u4.l13–l15`, `ih-g03.u5.l17–l18`, `ih-g03.u7.l25–l28`, `ih-g03.u8.l29–l32`, `ih-g03 exhibition`, `source registers` p285.  
**Words:** “Islam Museum knowledge graph”; “From the museum records”; “The records do not order the other two.”  
**Evidence:** No event ID, exact source/section, version or passage accompanies the generic knowledge-graph reference. The large school-wide register actually specifies record IDs for other courses but not IH-G03. The public museum records [S6–S9] support much of the broad wording but have source-level qualifications and disagreements not conveyed. A child cannot check their card against a source, and a reviewer cannot reliably reconstruct the frozen record.  
**Fix:** For each factual history line store specific record slug, frozen snapshot/commit, underlying cited source and page/hadith number, and which words are supported. At minimum link age-appropriate source cards directly; record primary sources in adult notes. Flag claims with unresolved source differences as uncertain or remove. Use Bukhari 3906/428 for the mosque, 3925 for welcome, 2049 for named pairing, and 2325 for palms. Do not present later museum summaries as contemporaneous evidence.

### IH-G03-017 — High | Self-sacrifice verse lacks clear child boundaries
**Records:** `ih-g03.u1.l4` p26, `ih-g03.u2.l8` p58, `ih-g03.u5.l20` pp156–160, `ih-g03.u1 check A/B` Q3, `ih-g03.u5 check B` Q3, `ih-g03.u7 check B` Q3, `ih-g03 podcast` p279.  
**Words:** “They put them first, even when they had little”; “They put the newcomers before themselves”; “Put them before themselves” [Correct answer].  
**Evidence:** 59:9 genuinely praises the Ansar’s generosity [S13]. In a moral choice lesson for eight-year-olds this can be misunderstood as surrendering meals, needed items, a seat, privacy, physical safety or boundaries to prove kindness. The food-specific safety line alone does not cover this.  
**Fix:** Keep the verse faithfully, separate historical praise from present-day practice: “This praises generous people. A child can share willingly when safe, but may keep what they need. Ask a grown-up if unsure. You can say no.” Add to adult guide and source-question feedback; never imply a religious obligation to go without essentials.

### IH-G03-018 — High | Work and reward framing risks implying children should support themselves
**Records:** `ih-g03.u6.l22` pp180–183, `ih-g03.u6.l24` pp190–191, `ih-g03.u6 check B` Q3, `ih-g03 podcast` p280.  
**Words:** “A child can learn this too ... small job”; “Work with hands → Earn → Eat”; “Lee waters a neighbour’s plants and gets a small coin”; “Rana paints a fence with care and is paid”; “Own work” in fair-market diagram.  
**Evidence:** Bukhari 2072 [S4] praises earned food and Prophet Dawud’s example; it does not make children's access to food conditional or paid manual labour obligatory/always preferable to assistance. The arrows literally connect working to eating. Child examples suggest paid work at a neighbour's property and fence painting without adult/chemical safety. A fair seller need not personally make the goods.  
**Fix:** “This report praises honest work by adults. Children deserve food and care whether or not they can work. You may choose small safe tasks with a trusted grown-up.” Model tidying own crayons/table, not outside paid work. Use adult fictional worker for earnings. Separate fairness from earning and omit “own work” as a fair-market requirement.

## Further findings — accuracy, sources, teaching, safety and checks

### IH-G03-019 — Medium | Hijrah route presented as if two people alone and Quba immediately next
**Records:** `ih-g03.u1.l1` pp10–12, `ih-g03.u8.l29` pp241–242.  
**Words:** “The two travellers stopped at Quba”; “Which place comes just after Makkah on this road?”; “What happened just after they left the cave?”  
**Evidence:** The museum journey record names a guide and another companion as accompanying the Prophet [honorific sign] and Abu Bakr [S6]. There were intermediate stops. The SVG is a selection of milestones, not a complete itinerary. Quba is the next *card*, not necessarily the next thing that happened.  
**Fix:** “The Prophet [honorific sign] and Abu Bakr travelled with help from others. Here are three places we will remember.” Ask “Which place is shown next on our strip?” In L29 “Later they reached Quba, then entered Madinah.” Add “not every stop is shown.”

### IH-G03-020 — Medium | History of migration reduced to ordinary relocation
**Records:** `ih-g03.u1.l1` p10; `ih-g03.u1.l3` p21; `ih-g03.u1 summary`; `ih-g03 podcast` p278.  
**Words:** “The road was long”; “Moving means going from one home place to another”; “They went in small groups.”  
**Evidence:** The museum’s Hijrah record describes migration for protection following loss of security in Makkah [S6]; Qur'an 59:9 concerns people seeking refuge. L3's analogy of moving street and club is safe, but without one non-frightening explanatory line the historical and religious reason for the migration disappears. The joy claim in L1 is supportable by Bukhari 3925 [S14], not by the displayed verse alone.  
**Fix:** “Many Muslims needed a safe place to live and practise Islam. They found help in Madinah.” Attribute welcome joy to the report rather than invent a universal feeling. Keep violence/threat details out. Recall Grade 2's last event with a picture and optional answer before introducing new terms.

### IH-G03-021 — Medium | Verse gloss conflates the Ansar's earlier settlement with conversion before emigrants
**Records:** `ih-g03.u1.l1` p10; `ih-g03.u1.l2` p16; `ih-g03.u1 check B` Q3 pp37–38.  
**Words:** “people in a city who had faith first”; “They had faith before the others came”; “People who had faith before the others came.”  
**Evidence:** 59:9 refers to people established in the abode and faith before the newcomers arrived [S13]. Some early Meccan converts believed long before the Madinan community. The simplified phrasing is liable to mean the Ansar embraced Islam before the Muhajirun themselves.  
**Fix:** “The verse praises the believers who were already settled in Madinah when the newcomers arrived.” Use a question about who was already living there and how they treated the immigrants, not which people acquired faith first. Preserve exact verse and translation.

### IH-G03-022 — Medium | Qur’an 59:9 is repeated as an unsupported historical source question in Units 7 and 8
**Records:** `ih-g03.u7 check A` Q3 pp230–231, `ih-g03.u7 check B` Q3 pp234–235; `ih-g03.u8 check B` Q3 pp267–268.  
**Words:** “Five questions about the whole unit”; “Which idea is in this verse?”; “Which card could this verse help explain? Helping newcomers.”  
**Evidence:** Neither U7 nor U8 teaches 59:9 directly in its lesson text. In U8 the four cards are journey, mosque, pairing and agreement — there is no card titled “Helping newcomers.” U7’s central historical evidence is the Madinah agreement, not 59:9, which does not document the treaty. Prior-learning retrieval is fine if identified; these questions do not assess the unit's cited documentary evidence.  
**Fix:** In U7 use a brief cited treaty-clause paraphrase and ask what is known. In U8 clarify “Which idea from earlier lessons?” or ask how the source helps explain the pairing without proving sequence. Label cumulative recall and include a plain meaning. Do not suggest verse dates the treaty.

### IH-G03-023 — Medium | English source text inaccessible to independent Grade 3 readers
**Records:** `ih-g03.u1.l1` p10, L2 p16, L3 p21, L4 p26; `ih-g03.u2.l8` p58; `ih-g03.u5.l20` p156; `ih-g03.u1 check A/B` Q3 pp33,37; `ih-g03.u5 check B` p168; `ih-g03.u7 check A/B` pp230,234; `ih-g03.u8 check B` p267.  
**Words:** “flee unto them for refuge”; “in their breasts no need for that which hath been given them”; “the fugitives”; “avarice”; “Read the English words.”  
**Evidence:** The published Pickthall wording matches the retrieved verse [S13]; this is not a translation error. It is a long, archaic sentence with advanced terms. Later explanation (or no explanation in the checks) is too late for a child reading independently. “Refuge” defined only at L20; “avarice” never glossed.  
**Fix:** Present a clearly labelled child-level meaning *before* the intact verse/translation: “Allah praises the believers of Madinah. They loved the newcomers. They did not envy what the newcomers received. They shared generously even when they had little. Allah praises those protected from greed.” Gloss “refuge,” “envy,” “greed” and clarify paraphrase is not Qur’an text. Offer adult read-aloud; checks use the plain meaning plus reference, not archaic decoding.

### IH-G03-024 — Medium | Mosque land purchase: source difference and sensitive orphan wording
**Records:** `ih-g03.u4.l13` p109; `ih-g03.u4.l14` p114; `ih-g03.u4.l15` p119.  
**Words:** “The land was bought for it first”; “He bought the plot from two children. They had no father”; “The record adds ... three doors.”  
**Evidence:** The museum's account [S15] does state purchase and details. Bukhari 3906 describes two orphan boys, their guardian, request for price and offer to give it; 428 describes Banu al-Najjar’s response. The retrieved English versions do not themselves establish a completed payment. Distinguish reports/secondary summary and details, rather than absolute. The abrupt “They had no father” is emotionally unnecessary for 8–9-year-olds and omits adult care.  
**Fix:** “The land belonged to two boys who were cared for by a guardian. The Prophet [honorific sign] arranged to use the land for the mosque. One historical account says he paid for it.” If purchase retained, give its exact source and variant in adult notes. Retain floor and door details only with date/record citation. No child should be asked about parents' loss.

### IH-G03-025 — Medium | Prayer and mosque definitions collapse ritual worship into speaking
**Records:** `ih-g03.u4.l13` pp109,112; `ih-g03.u4 summary` p137, `ih-g03.u5.l17` p141.  
**Words:** “To pray is to speak to and worship Allah”; “A mosque is a place where Muslims pray together”; “Many Muslims like to pray together.”  
**Evidence:** In a Sunni history lesson, salah (ritual prayer) is worship with recitation and prescribed actions; supplication is also prayer in English. A mosque is a place for Muslims to worship Allah, not exclusively congregational attendance or ordinary conversation. “Like” is not the reason for a prescribed act; no need to teach rulings in this course.  
**Fix:** “Muslims worship Allah in salah (prayer). Muslims also make du'a (ask Allah for help). A mosque is a place for prayer and worship; people can pray there together.” Keep ritual detail for Islamic Studies, no participation requirement.

### IH-G03-026 — Medium | Unsourced historical motives vs classroom analogies
**Records:** `ih-g03.u4.l13` pp109–112; `ih-g03.u4.l15` pp119–120; `ih-g03.u5.l17` p141.  
**Words:** “Why did the Muslims build the mosque? ... To have a place to pray and learn together”; “Groups that once quarrelled could come together there”; “one person can fetch. Another can stack. Another can check.”  
**Evidence:** Bukhari 3906 and 428 support building and collective work [S5]; 446 describes materials. Uses of a mosque are not necessarily a documented list of original intentions. “Groups that once quarrelled” needs a specific record, and distribution of tasks is a modern teaching example, not an attested construction sequence.  
**Fix:** “Why was a mosque useful in Madinah?” distinguish reported uses from inferred benefits. Label examples “Our imagined team today.” Cite actual source for the Prophet carrying bricks and for shelter/learning. Remove unsupported quarrel claim unless sourced and age-framed.

### IH-G03-027 — Medium | Shelter at the Prophet's Mosque vague and modern analogy needs bounds
**Records:** `ih-g03.u5.l18` pp145–149; `ih-g03.u5 check B` Q1 pp167–168; `ih-g03 podcast` p280.  
**Words:** “At the mosque”; “The mosque gave them shelter”; “A shelter ... needs to keep a person safe”; “Rain starts on the way ... A porch with a roof.”  
**Evidence:** The mosque's museum record explicitly mentions the Suffa [S15]; without naming/explaining a sheltered area, child may assume anyone should sleep in any mosque or at a stranger’s porch. The PDF's historic attribution is otherwise appropriately cautious (“some”).  
**Fix:** “Some people who had no home stayed in a sheltered area associated with the Prophet’s Mosque, called the Suffa.” Check “What does the historical record say some newcomers received?” For rain, “a covered area at school with your grown-up,” not unsupervised private porch. Explain if you need a place to stay, ask your trusted adult; the child is not responsible for arranging housing.

### IH-G03-028 — Medium | Ash'ari example generalised beyond source and misleading location/timing
**Records:** `ih-g03.u5.l19` pp150–154; `ih-g03.u5.l20` pp156–157; `ih-g03.u5 check A` Q3 pp164–165; `ih-g03.u5 summary`; `source registers` p282.  
**Words:** “Each family added what it had. Then each got back an equal part. Nobody had to keep food hidden. The cloth made it easy to see.”  
**Evidence:** Bukhari 2486 [S16] describes the Ash'ari people pooling remaining food and dividing it equally using one measure when supplies ran short on expeditions or in Madinah. It does not specify per-family allocation, individual motives, hiding, visibility, location at the mosque, or a specific year. Unit 5's mosque framing may imply this occurred there. The praise/closeness gloss is reasonable but should be marked interpretation.  
**Fix:** “A report describes how the Ash'ari people helped each other when food was scarce among their families in Madinah. They put their remaining food on one cloth and used a bowl to give equal shares. The Prophet [honorific sign] praised them.” Name the tribe/group in child-friendly words and state location/date of this act is not specified; no need to include battles or explain expedition beyond adult note.

### IH-G03-029 — Medium | Equal-share model answer includes defensible wrong option and confuses fair with equal
**Records:** `ih-g03.u5 check B` Q2 pp167–168; `ih-g03.u5.l19` pp151–154; `ih-g03.u2.l7` p53.  
**Words:** “What does equal mean? ... Nothing for anyone”; feedback “Equal is about how shares compare.”  
**Evidence:** Zero for every person is mathematically equal, even if empty shares are not useful; the wrong distractor could be defended by a child who understands equality. Fair does not always mean everyone must receive the same quantity; the palm report does not specify shares.  
**Fix:** Ask definition with answer choices “The same amount for each / a different amount for each / the biggest gets most”; or use explicit nonzero items. “Equal in this story means everyone got the same measured amount. Fair can sometimes mean different amounts for different needs.” Draw/token-model four-by-two rather than require arithmetic unaided.

### IH-G03-030 — Medium | Agreements definition factually inaccurate beyond safeguarding
**Records:** `ih-g03.u7.l25` pp208–211, `ih-g03.u7 check A` Q1 p229, `ih-g03.u7 check B` Q4 p235, `ih-g03.u7 summary`, `ih-g03 refreshers` p274.  
**Words:** “A promise both sides keep”; “Sara will feed the fish on Monday ... They both say yes”; “Both of them know it. It is not hidden.”  
**Evidence:** An agreement exists once parties consent; it can later be kept, changed, or broken. Fish example never shows actual feeding, but the answer is correctly agreement. A secret can be shared by two people, so two knowing something does not establish “not a secret.”  
**Fix:** “An agreement is something people decide on together. Keeping it helps people trust one another.” For secret distractor use feedback “This story is about deciding who does a job, not hiding something.” Apply to all definition questions and diagram.

### IH-G03-031 — Medium | Distinguishing source absence from historical impossibility
**Records:** `ih-g03.u4.l16` pp123–125; `ih-g03.u8.l31` pp250–254; `ih-g03.u8 check B` Q5 p269.  
**Words:** “We do not know the number”; “Nobody wrote it down. ... Then we say we are not sure”; “Nothing tells us the order”; “If the records do not say, we say we are not sure.”  
**Evidence:** 446 gives no number, but another reliable source might; incomplete available records are not proof nobody knows. A memory or other evidence can show order even if no date was written. Museum record even provides some size details [S15], so “cannot show true size or shape” is true of this particular drawing, not all evidence-based reconstructions.  
**Fix:** “This report does not tell us the number. We have not found that information in the sources used here.” In fictional scenario say no one remembers and there is no evidence. Explain sources can disagree, and a source may be incomplete or unreliable. Keep uncertainty distinct from total ignorance.

### IH-G03-032 — Medium | Date of history/event scope not made concrete; Ash'ari and verse may be mistaken for first-year events
**Records:** `ih-g03` pp3–5; `ih-g03.u1.l3` p21; `ih-g03.u5` p139, L19–20; `ih-g03.u8.l32` p256; `ih-g03 podcast` p281.  
**Words:** “Eight units about one town long ago”; “Living together in Madinah”; “Year 1 after the Hijrah.”  
**Evidence:** Chronological labels are introduced only late and not explained. 59:9 and 2486 are thematic evidence of Madinan generosity, not timestamps for first-year practices. The source text of 2486 does not date the practice.  
**Fix:** Open with 622 CE/1 AH; supply a small “Madinah during the Prophet’s lifetime” header and identify when an example is from later Madinan life or undated. Keep the event strip to specific early events; do not imply every thematic example occurred in 1 AH.

### IH-G03-033 — Medium | Grade progression: open-entry claim conflicts with vocabulary and recall prerequisites
**Records:** `ih-g03` p3, all unit introductions, `ih-g03.u1.l1` p9, `ih-g03.u1.l2` p15, `ih-g03.u2.l5` p44, `ih-g03.u3.l9` p76, `ih-g03.u8.l29` p241.  
**Words:** “Start with any lesson”; “No other course needed”; “Think back ... They left one city”; “Remember, the Helpers are the Ansar.”  
**Evidence:** Grade 2 end (as described in brief) is a good starting point, but the first question presumes a learner remembers which city; Quba is essential then shown late. Later lessons use untranslated terms or sources learned earlier. Scope stays before the first caliphs, consultation and new towns — no Grade 4 substantive encroachment detected; “meeting” and community agreements are appropriate here.  
**Fix:** Recommend sequence for first-time learners; provide mini refresher links/inline glossary for open entry. Start with a two-card Grade 2 recap of migration/arrival and name the next question: “What happened after they arrived?” Add end bridge: “The next course will learn what happened after the Prophet’s lifetime,” without teaching it now.

### IH-G03-034 — Medium | Repeated newcomer metaphors weaken historical place/time and identity
**Records:** `ih-g03.u1.l3` pp22–23; `ih-g03.u1 check A` Q4 p34; `ih-g03.u3.l11` p85; `ih-g03.u6.l23` pp184–188.  
**Words:** “Which person is like one of the Muhajirun?” “Lina moved to a new town. Who is she like?”; “Mei ... stall that needs a helper.”  
**Evidence:** Moving home is a useful conceptual analogy, not membership in an Islamic historical community. The fair-stall helper analogy changes a trader to a child helper. A child may label a contemporary immigrant “Muhajirun” or feel pressured to work.  
**Fix:** “Which made-up example is like the *act of moving* in the story?” Then state “These children are not the historical Muhajirun.” For market analogy use adult independently buying/selling or a pretend classroom shop with teacher.

### IH-G03-035 — Medium | L2 and L5 categorisation distractors have false absolute explanations
**Records:** `ih-g03.u1.l2` pp15–18, `ih-g03.u2.l5` pp45–46.  
**Words:** “Some people were there before any travellers came”; “Ask if you can hold it or if you do it”; “A tree stays where it grows.”  
**Evidence:** L2 intended contrast is before *the Meccan migrants*, not before any travellers in history. Trees cannot ordinarily be held; sharing watering duties is also possible; sorted “thing to share” mixes ownership with access/fruit. Trees may be transplanted; trivial distractor does not measure report understanding.  
**Fix:** Specify “before these travellers arrived”; “Which is a tree or fruit? Which is a care job?” Use plausible non-palm fruits and sources rather than magic/tree-walking.

### IH-G03-036 — Medium | L10 cause-and-effect order incorrectly treated as chronological
**Record:** `ih-g03.u3.l10` pp81–82.  
**Words:** “1 A need → 2 A neighbour knows → 3 Work together”; “First there is a need. Then someone who can help.”  
**Evidence:** The neighbour already knew the town before the newcomer arrived; there is no necessary temporal order between need and knowledge. This is a reasoning diagram, not an established event sequence.  
**Fix:** Use two input cards “newcomer needs help + neighbour knows town” → “work together.” Ask which fact makes the neighbour helpful; do not mark the two inputs' relative order.

### IH-G03-037 — Medium | Safety: independent jobs involving tools, water, baking and animals
**Records:** `ih-g03.u2.l7` pp55–56 (“They bake rolls”), `ih-g03.u3.l10` pp80–84 (“where to find water” with open well picture), `ih-g03.u3.l12` p94, `ih-g03.u3 investigation` pp95–96, `ih-g03.u4.l14` p113, `ih-g03.u4 investigation` pp127–128 and `ih-g03.u7.l25` p209; `ih-g03.u7 check A` Q5 pp232, `ih-g03.u8.l30` p249.  
**Words:** “A hoe digs soil. I show how to hold it, then my friend digs”; “Show how to hold the rope”; “Sara will feed the fish”; “Neighbours promise to feed each other’s cat”; “Cut two paper cards.”  
**Evidence:** Most tasks are drawings or pretend, not explicit instructions to perform dangerous acts; avoid implied self-directed hoe/rope use, approaching open wells and animals, handling hot ovens, mud hygiene, scissors. Unit 4 summary actually gives grown-up scissors help but earlier practical instruction does not.  
**Fix:** State “pretend/draw only” and “ask a grown-up to help with tools, water, animals, food and scissors.” Use blunt classroom tools and paper counters; adult supervises actual cooking or animal care. No need to portray scary accidents.

### IH-G03-038 — Medium | Help and friendliness choices moralise safe refusal, quietness or preferences
**Records:** `ih-g03.u1.l4` pp25,27–28; `ih-g03.u2.l7` pp54–55; `ih-g03.u2.l8` pp57,60; `ih-g03.u5.l20` pp157–159; `ih-g03.u5 check A` Q4 p165; `ih-g03.u7.l26` p215.  
**Words:** “Turning away without a word”; “Kai plays alone with the ball” = unfair; “Keeping a game to yourself” = leaves others out; “Tell him the game is full”; “Never say hello ... That would not help you live together.”  
**Evidence:** In ordinary fictional settings positive welcoming answers fit, but refusing to share, not greeting, wanting quiet, or a game being full are not inherently unkind. Some children need space or use non-speaking communication; shyness/disability shouldn't be marked as bad conduct.  
**Fix:** Specify that a player wants to join, there is space, and the helper wants/can help. “They could say hello, wave, ask the teacher or give space. It is okay to say no kindly.” Frame as one useful example, not a moral judgment; remove shaming feedback. Use consent and alternatives.

### IH-G03-039 — Medium | Too literal kinship language and personal inference
**Records:** `ih-g03.u3` p74; `ih-g03.u3.l9` p76; `ih-g03.u5.l20` pp155–160; `ih-g03.u5 summary`; `ih-g03 podcast` p278–279.  
**Words:** “Each pair was called brothers”; “The word brother shows a close tie”; “Like one family”; “Think of a time people were kind.”  
**Evidence:** The institutional bond was not genetic/household kinship. Children in bereaved, separated or unsafe families may not associate closeness with “family”; no learner needs to describe personal experiences to show historical understanding.  
**Fix:** Explain figurative language: “They were not born into the same family; they promised to look out for each other.” “A caring community” rather than a family ideal. “Imagine a made-up example” instead of recalling personal experiences. Keep the thoughtful not-literal explanation of 2486.

### IH-G03-040 — Medium | “Read a source” is usually reading a paraphrase with the answer embedded
**Records:** All 16 check forms Q3, especially `ih-g03.u2 check A/B` pp65,69, `ih-g03.u3 check A/B` pp98,102, `ih-g03.u4 check A/B` pp130,134, `ih-g03.u5 check A` p164, `ih-g03.u6 check A/B` pp197,201, `ih-g03.u8 check A` p263.  
**Words:** “Read a source”; repeated “In our words: ...”; “What did the newcomer ask to be shown?” directly after same phrase in box.  
**Evidence:** The PDF labels the hadiths as restatements, which is good, but checking copy-recognition doesn't teach provenance or interpreting evidence. Some questions ask literally what is named; older Grade 3 can make one simple inference if scaffolded. L16/U8 check A are good exceptions (what is *not* known).  
**Fix:** Rename “Read a source in our school's words” and separate retrieval from evidence. Ask one question comparing claims with the report (“Which claim can this report support? Which does it leave unanswered?”). Include exact reference and plain words. Do not require original Arabic comprehension.

### IH-G03-041 — Medium | Hints frequently simply disclose answer or exact location
**Records & examples:** `ih-g03.u1.l1` pp11–12 “Look at the card with the number two”; `ih-g03.u1.l3` p23 “Look for someone who went somewhere new”; `ih-g03.u2.l6` p50 “Find card number two”; `ih-g03.u3.l9` p77 “Which group already lived there?”; `ih-g03.u4.l14` p114 “Think about the palms of Madinah”; `ih-g03.u5.l18` p147 “The middle card tells the need”; `ih-g03.u6.l21` p177 “Look for the word free”; `ih-g03.u6.l22` p181 “Look for work done with the person’s own hands”; `ih-g03.u6.l23` p186 “Start with him being new. The thank you answers the offer”; `ih-g03.u7.l26` p214 “There are two cards for a reason”; `ih-g03.u8.l29` p243 “Last means furthest to the right”; `ih-g03.u8.l31` p252 “There is no arrow between the cards.” Every check has analogous direct cue (e.g. U2 A Q2 “Look for everyone”; U4 A Q1 “It was made from mud”; U7 B Q5 “It is about relying on someone”).  
**Evidence:** Some hints intentionally teach one step (appropriate); many identify the correct option verbatim/position. This is not hidden leakage since panels open by request in intended site, and the course correctly counts hinted answers as practice. But as a check form these hints cannot show independent mastery.  
**Fix:** First hint cues reasoning rather than answer: “What does the report tell us, and which words show it?” Then optional worked solution. Preserve “I am not sure” and accessible answers; test independent example after the hint. Distinguish practice completion from understanding, never grade or rank children.

### IH-G03-042 — Medium | Implausible distractors throughout both lesson and check tasks
**Records:** all 32 lessons, both forms of every unit, refresher cards.  
**Evidence (representative exact examples by lesson):**

| Record | Words at fault (illustrative, with corresponding page) |
|---|---|
| `ih-g03.u1.l1` | “It has the shortest name” (12) |
| `ih-g03.u1.l2` | “Tala said it loudly” (18) |
| `ih-g03.u1.l3` | “Someone painting a wall” / “Someone baking bread” (20) |
| `ih-g03.u1.l4` | “Watch from over there all day” / “It uses the most words” (27–28) |
| `ih-g03.u2.l5` | “Trees made of glass”, “It can walk to their homes” (43,46) |
| `ih-g03.u2.l6` | “The trees were cut down”, “The dates were all eaten” (50) |
| `ih-g03.u2.l7` | “The bigger child chooses” (55) |
| `ih-g03.u2.l8` | “Give Jin an unknown sweet”, “Jin must never ask again” (60) |
| `ih-g03.u3.l9` | “A date palm” (77) |
| `ih-g03.u3.l10` | “A closed door”, “They are very tall” (82–83) |
| `ih-g03.u3.l11` | “Sleep by the stall” (85), “I never want to talk” (87) |
| `ih-g03.u3.l12` | “Laugh at the bag” (92) |
| `ih-g03.u4.l13` | “A very big boat”, “It makes every other place vanish” (108,111) |
| `ih-g03.u4.l14` | “Ice and snow” (115) |
| `ih-g03.u4.l15` | “One child hides the blocks” (118) |
| `ih-g03.u4.l16` | “Drawings are always wrong” (125) |
| `ih-g03.u5.l17` | “Nobody ever went inside it” (140) |
| `ih-g03.u5.l18` | “Up in a tall tree”, “They owned too many houses” (145,147) |
| `ih-g03.u5.l19` | “So it can be thrown away”, “One child gets all eight” (150,152) |
| `ih-g03.u5.l20` | “It helps someone win a prize” (159) |
| `ih-g03.u6.l21` | “Sleep all day” (174) |
| `ih-g03.u6.l22` | “Nobody should ever work” (179) |
| `ih-g03.u6.l23` | “Nothing at all, ever” (184) |
| `ih-g03.u6.l24` | “Nothing at all” (189) |
| `ih-g03.u7.l25` | “So they can colour it”, “Only if Lina draws it” (207,210) |
| `ih-g03.u7.l26` | “Nobody had any faith” (212) |
| `ih-g03.u7.l27` | “Rip the poster” / “Leave the book in the rain” (219,220) |
| `ih-g03.u7.l28` | “It makes rain stop”, “It turns plants into trees”, “The things can fly there” (224–226) |
| `ih-g03.u8.l29` | “Flowers are pretty” (243) |
| `ih-g03.u8.l30` | “Sleep on a far road”, “Seeds are small” (245,248) |
| `ih-g03.u8.l31` | “Order never matters” (253) |
| `ih-g03.u8.l32` | “Palm trees are tall” (258) |

**Checks inventory (same defect):** `ih-g03.u1 check A` Q1 “Madinah, then Madinah,” Q4 “A date palm”; B Q1 “Trees in the oasis,” Q2 “A long road”; `ih-g03.u2 check A` Q1 “Snow,” Q3 “A child from today”; B Q3 “A boat”; `ih-g03.u3 check A` Q1 “Two date palms,” Q2 “A wall with no door”; B Q2 “A palm leaf,” Q3 “One empty box”; `ih-g03.u4 check A` Q2 “A pile of bricks,” Q4 “A closed, locked box”; B Q1 “Only store boats,” Q2 “A small cup”; `ih-g03.u5 check A` Q2 “A kind of game,” Q5 “Nothing was ever done there”; B Q1 “Only birds,” Q4 “Cooking”; `ih-g03.u6 check A` Q1 “A place to swim”; B Q3 “A long sleep”; `ih-g03.u7 check A` Q1 “A toy for two,” Q5 “It turns the cat into a dog”; B Q3 “Sent them away,” Q5 “Grass / Rain”; `ih-g03.u8 check A` Q1 “In any order”; B Q1 “A kind of palm,” Q2 “When we feel sleepy.” Refresher 1 “Only the people at a market”; refresher 3 “Neither one happened”; refresher 4 “Someone hopes it will be sunny.” Several wrong options illustrate authentic misconceptions and need not all be replaced; the systemic issue is the predominance of obvious absurd answers and overlong correct choices.

**Evidence:** Children can guess by elimination without understanding, and repeated absurd options become condescending and dull. Some introduce unnecessary harmful actions (hide, rip, laugh) or value judgments.  
**Fix:** For each activity retain at most one clearly incorrect accessible option for early practice; checks use two plausible, taught misconceptions or evidence-based alternatives. Equal length/style. Example L5 “date palms / olive trees / wheat” if asking which *report names*, not which might grow. In U8 ask “Which card is definitely after arrival?” and “Which order does this report not establish?” Provide feedback explaining the particular misconception. Do not make ambiguous real-life moral alternatives pretend-wrong.

### IH-G03-043 — Medium | Input/question title often asks unsupported interpretation of illustration
**Records:** `ih-g03.u1.l2` p15, `ih-g03.u1.l3` p20, `ih-g03.u4.l13` p108, `ih-g03.u5.l19` p150, `ih-g03.u6.l23` p184.  
**Words:** “What do these bags make you think of?”; “Someone going to a new place” marked correct; “Why might people put food together?”; “What might a newcomer ask for?”  
**Evidence:** Bags can be storage, a picnic or travel; food can be for sale, cooking or a shared meal. A newcomer could ask many reasonable questions. A picture alone cannot prove the historical answer. The “good guess” feedback in later lessons is a strength but assessment should not imply only one valid prediction.  
**Fix:** Label first step ungraded observation/prediction; accept any plausible interpretation or ask “In our story, which ...?” Add “the picture does not tell us for sure” where relevant.

### IH-G03-044 — Medium | Wrong assumption in toy-sale and fair-market examples
**Records:** `ih-g03.u6.l24` pp189–193; `ih-g03.u6 check A` Q4 p198; `ih-g03.u6 check B` Q4 p202.  
**Words:** “Full bag she paid for”; “Fill it, or say and ask less”; “Change the sign or add a pear”; “Say it is brand new ... That is not true.”  
**Evidence:** A full bag isn't necessarily an agreed weight; a lower quantity/price requires the buyer to agree, not unilateral substitution. An item may be brand new and have a loose wheel; the problem is concealing the defect, and a loose wheel can be hazardous to young siblings.  
**Fix:** “The amount she and the seller agreed on.” “Tell the buyer it is half full; let them choose whether to buy it at the agreed lower price, or fill it.” “Tell buyer and fix/withdraw an unsafe toy.” Change wrong option to “Say there is nothing wrong with the wheel.” Use pretend shop (no real transactions).

### IH-G03-045 — Medium | Source restatements sometimes over-claim religious lessons
**Records:** `ih-g03.u6.l22` p180, `ih-g03.u6.l24` p190, `ih-g03.u5.l19` p151.  
**Words:** “Honest work ... It tricks nobody”; “That is why people can trust it”; “This means closeness and approval, not family.”  
**Evidence:** Bukhari 2072 specifically commends one's earnings/manual labour, not a comprehensive fair-trade code. L24 marks its stall rules as “our own,” which is good; L22 blurs commentary and report. The closeness gloss of 2486 is a reasonable interpretation, not the hadith's exact wording.  
**Fix:** Separate “What the report says” and “What we can practise.” If teaching honest description as Islamic evidence, use an appropriate verified source e.g. Bukhari 2079 (honesty/disclosure in a sale), not just 2072; otherwise keep it clearly as classroom application. Retain 2486 praise and distinguish school explanation without implying literal family.

### IH-G03-046 — Medium | Grade-level words introduced after use or defined circularly
**Records and words:**
- `ih-g03.u1.l1` p10 “Hijrah” not defined in glossary there; “Abu Bakr” no introduction; `ih-g03.u1.l2` p16 “oasis” after its first use; “Yathrib,” “springs” not explained; `ih-g03.u1.l3` p21 “calendar years,” “water skin.”
- `ih-g03.u2.l5` p44 “report” defined as “an account of what someone said or did” (account unfamiliar); L6 p49 “divide” (split), “both sides”; L7 p53 “A fair plan is good and right for all in it” circular/vague.
- `ih-g03.u3.l9` p76 “A bond is a strong tie”; “wealth,” “consolation/comfort,” Anas ibn Malik, “brotherhood”; L10 p81 “property,” “support is help that holds a person up” literal confusing; L11 p86 “wealth,” Abd al-Rahman ibn Awf and Sad ibn al-Rabi with no name/syllable help.
- `ih-g03.u4.l13` p109 “companions,” “plot,” “shelter”; L14 p114 “pillar,” “mud brick,” “mould”; L15 p119 “ruins ... level,” “fetch”; L16 p123 “true size or shape,” “proof.”
- `ih-g03.u5.l17` p141 “assembly is people who gather” (abstract); L18 p146 “shelter”; L19 p151 “Ashari,” “expedition,” “measured,” “run short”; L20 pp156–157 “refuge,” “closeness and approval,” and L20's definition of neighbour (“lives or sits near you”) differs from L10 (“lives near you”).
- `ih-g03.u6.l21` p175 “trade,” “seller gives it and gets something back,” “scale ... measure”; L22 p180 “earn,” “honest,” “weaving”; L24 p190 “goods,” “agreed,” “own work.”
- `ih-g03.u7.l25` p208 “side,” “each side gives its word”; L26 p213 “faith ... believes and follows”; L27 p218 “settle,” “disagreement”; L28 p223 “rely on” defined via abstract trust.
- `ih-g03.u8.l29` p241 “event strip,” “Year 1 after the Hijrah”; L31 p251 “source,” “brotherhood bond,” “historian”; L32 p256 “cooperation,” “label”; exhibition pp276–277 “source, place, case,” “revise,” “rubric.”
**Evidence:** Most core sentences are short; the vocabulary, long Proper Names, honorific symbol and compound instructions, not merely sentence length, are likely the barrier for independent readers. The child often meets the difficult concept before the definition. “Support holds a person up” can be read physically; “source is where we find out what happened” omits that sources can be incorrect.  
**Fix:** At first use give one everyday gloss, visual, syllable guide or optional adult reading (“oasis: water and plants in a dry place”; “property: things people own”; “support: help”; “source: something we use to learn about the past”; “companions: people who knew and followed the Prophet”). Define names and Arabic terms before asking them; use consistent glossary. Move adult-only terms/citation details behind “more for adults” while keeping exact sources accessible. Explain the honorific in English. Test comprehension with Grade 3 children including ESL.

### IH-G03-047 — Medium | Adult guide promises pronunciation support the podcast does not have
**Records:** `ih-g03 adults' guide` p6, `ih-g03 podcast` pp278–281.  
**Words:** “Say names slowly. The podcast page has a guide to saying them.”  
**Evidence:** Entire podcast page has no pronunciation guide (no recordings exist either). Names Muhajirun, Ansar, Quba, Yathrib, Abd al-Rahman, Sa'd, Abu Hurayrah, Ash'ari, al-Miqdam, Dawud are unfamiliar; the only direction is to say slowly.  
**Fix:** Add a verified written adult pronunciation guide for learner terms/names (not pretend audio), and child-facing respectful short glosses. Or correct guide to say no such guide yet. Seek Arabic specialist support before publication.

### IH-G03-048 — Medium | Reading/workload estimate needs realistic scaffolding
**Records:** `ih-g03` pp3–5, `ih-g03 adults' guide` p6, unit introductions and all 32 lesson records, especially `ih-g03.u1.l1–l4` pp9–29, `ih-g03.u2.l8` pp57–61, `ih-g03.u5.l20` pp155–160; `ih-g03 exhibition` pp276–277.  
**Words:** “9 min · 4 steps”; “Each lesson takes about 10 minutes”; “A comfortable pace is one unit a week”; “A child of this age can try the short passages alone.”  
**Evidence:** The adult guide accurately qualifies durations as design not measurement; don't call them measured. Each ordinary lesson nonetheless asks an initial question, historical text (often multiple paragraphs + source + glossary), a diagram/sort, more transfer and why questions, recall and handwriting/drawing. Many source panels duplicate long archaic text. Unit totals count only one of two checks and omit refreshers/exhibition/podcast; U1 36+15+8=59, both checks =67. With all feedback printed these are 4–6 pages per lesson but that is not the number of screen pages or required reading. No child pilot.  
**Fix:** Specify “estimated, try one step at a time; adults help if words are hard”; 2–3 short teaching sentences then a meaningful interaction. Treat without-screen and second form as optional, display time explicitly. Pilot actual independent completion (8–9 years, varied fluency), including hints, pauses, sorting, writing and sensory/access needs; revise estimate with data. Split exhibition over two or three sittings.

### IH-G03-049 — Medium | Investigations ask for products without complete model or age-appropriate scaffold
**Records:** `ih-g03.u1 investigation` pp30–31 (“two open doors ... two labels”), `ih-g03.u2 investigation` pp62–63 (“Make a plan ... both sides give”), `ih-g03.u3 investigation` p96 (“two tools and two tasks” but model “A hoe digs soil. I show how to hold it, then my friend digs”), `ih-g03.u4 investigation` p128 (“My wall ... I labelled the palm trunk and leaves”), `ih-g03.u5 investigation` pp161–162 (“map ... mosque, homes, a garden and a market” but model “My mosque ... My market”), `ih-g03.u6 investigation` p195 (“three fair rules ... explain one” but model merely lists), `ih-g03.u7 investigation` p228 (“write three promises”), `ih-g03.u8 investigation` p261 (“mark a pair I am not sure about” absent from model).  
**Evidence:** U3 model supplies only one tool/job; U5 model tells about two places but does not demonstrate all four features; U6 model lacks explanation demanded by rubric; U8 model doesn't mark uncertainty. Grade 3 learner needs a full example but not identical to their answer, especially for spatial map/model and three-line agreement. U1 L4 and U1 summary door/label task is inconsistent (label bags versus second door). U2 p63 “Draw a basket ... two groups” model lacks plan diagram.  
**Fix:** Give partially filled templates and one whole worked product, not only text. Show four clearly labeled places as an imagined layout, two labeled tools/jobs and why, full nonfood sharing plan, explain one rule, three sentence stems (“We agree to ...”) with safe boundaries, and journey-first/later-group uncertainty. Add optional speaking, pointing, drawing instead of writing; simple pencil only. Keep models distinct from check questions.

### IH-G03-050 — Medium | Exhibition confusing title, dense formatting and incomplete source-to-card bridge
**Record:** `ih-g03 exhibition` pp276–277; `ih-g03` p4.  
**Words:** “The page says ‘three things’”; “Pick your first three things ... one source, one place and one case”; “Check each card against its source”; “Clear ... The journey is first”; “Strong ... One group gave trees”; rendered text “knowledge graphWhere did the travellers go?”  
**Evidence:** The exhibition asks three loosely linked selections before a separate four-card strip; available source choices omit pairing/agreement as directly named references, so children cannot check each card. Worked example uses palm report and paint case, neither one of the required four historical events. PDF's selection rows visually run together (verified p276 render), likely confusing even if site layout differs. Rubric's Clear label omits uncertainty despite task requirement and Honesty overlaps Order.  
**Fix:** Make one coherent exhibition: choose four event cards, attach a small age-readable cited evidence card to each, group unknown order, label details, add one cooperation sentence supported by a named event. Keep optional modern analogy after main task. Show worked example with all labels incl. uncertainty. Provide spaced choice rows/boxes in print and screen, sample sketch/no person, single criterion per rubric item. Give “Use a grown-up's help if you choose.” Rename course link “My event strip of Madinah.”

### IH-G03-051 — Medium | No model support for multiple simultaneous valid diagram categories
**Records:** `ih-g03.u5.l17` p142, `ih-g03.u5 investigation` p161, `ih-g03.u6.l21` pp176–177, `ih-g03.u6 check B` Q5 pp202–203.  
**Words:** “Sort each moment into one use” / “Someone explains something new to listeners”; “People gather to talk about the town”; “Giving cloth for coins”; “Giving a fig for free.”  
**Evidence:** Prayer, learning, meeting often occur together. A trade involves both buyer/seller; wording may be actor-ambiguous (“giving cloth for coins” identifies seller more clearly than “what is this?”). Giving a whole fig is a gift, not necessarily sharing of one's portion. `ih-g03.u5.l17` describes uses as “three different uses” not necessarily exclusive.  
**Fix:** Ask “What is their main purpose in this example?” Make actor explicit (“the person who receives coins is selling”). Teach sharing includes giving part or offering use; use clear part-sharing examples. Under safety constraints in 011, use pencils/pretend tokens.

### IH-G03-052 — Medium | Course-wide check feedback sometimes states conjecture as certainty
**Records:** `ih-g03.u1.l4` p25 “Mina still does not know”; `ih-g03.u3.l9` p77 “They do not look out for each other”; `ih-g03.u5.l18` p148 “A flag does not cover a person”; `ih-g03.u6.l24` p193 “The seller would be left with nothing”; `ih-g03.u7.l28` pp222–225 “The plants are looked after”; `ih-g03.u7 check A` Q4 p231 “That ends the problem.”  
**Evidence:** Fictional stories may include imagined emotions; no historical character inner speech was found invented as dialogue. But feedback assumes outcomes or motives not guaranteed by scenario. A person can wait, keep a friend, cover oneself with fabric, leave without buying, or fail to keep a promise. Talking does not automatically resolve a conflict.  
**Fix:** Use “may,” “can,” “in this story,” and explicit facts. E.g., “Listening can help solve a disagreement; if still stuck ask a trusted adult.” “After agreeing and taking an item, pay the agreed price.” Avoid unjustified absolute outcomes.

### IH-G03-053 — Medium | Unit 5 podcast omission and delivery timing
**Record:** `ih-g03 podcast` pp278–281.  
**Words:** “Two voices walk through the course in about seven minutes”; “People worked together to share food and build.”  
**Evidence:** No re-telling or citation of Bukhari 2486, despite major U5 food-sharing story referenced by final line; podcast jumps from mosque to work/treaty. Source list omits this report. Name pronunciations, explicit safe sharing and keeping safe promises are omitted. Script timing is an estimate; pauses for Grade 3 answers and drawing not budgeted as audio.  
**Fix:** Add one short Ash'ari story, reference 2486, and explicit boundaries for food, promises, receiving help and strangers. Correct historical paraphrases/date per earlier findings. Use real pauses and optional stop instruction for drawing. Offer “read aloud” script and no assertion of audio until recorded.

### IH-G03-054 — Medium | Picture-register review standard / source-list usability
**Records:** `source registers` pp282–311; `picture register` pp312–318.  
**Words:** “Every source these courses use”; “AI review by ChatGPT and Gemini, then release”; “Made-up, drawn people of today may be part of a present-day scene”; some assets marked “Pending: a teacher ...”.  
**Evidence:** Review brief for this course is stricter than generic school image register (no person). 21 images in IH-G03 satisfy visual ban at the inspected resolution, but generic permission could permit a later replacement that violates IH-G03. 30-page shared sources include many unrelated grades; IH-G03's particular records are not identifiable and some check/podcast uses not included (59:9 unit checks, 446 check A/B, etc.). “then release” could confuse with not published, though likely release of assets only.  
**Fix:** Generate course-specific subset with each image asset ID, all its uses, exact claim source, and “not approved; human review pending.” Keep school-wide register accessible separately. Add course-specific “no person anywhere in generated raster art” validation. Include all occurrences/source references for audit.

### IH-G03-055 — Medium | PDF layout/accessibility defects visible in this review copy
**Records:** cover contents p1–2 (no grey record ID); `ih-g03 exhibition` p276; `ih-g03.u1.l1` p14; `ih-g03` pp3–5.  
**Words:** TOC shows “0. Unit 1 check, form B”, “1. Unit 1 summary” (10/11 clipped); “A sandy roadA road that travellers follow”; p14 only draft footer.  
**Evidence:** Rendered p1 confirms leading digits cropped in list for two-digit entries. P276 text runs together. P14 is an otherwise empty overflow page. Similar course page list formatting should be verified live. These are review PDF issues; site could be different.  
**Fix:** Set ordered-list padding and page-break headings/options, style exhibition choices as distinct blocks, keep footer with previous content, provide accessible navigation. Verify print/readability at actual site and PDF sizes. Do not count PDF answer exposure as live defect: this review deliberately opens panels.

## Visual-specific findings

All 21 unique images visually inspected; no visible people, prophets, angels, Companions, text-like marks, logos, flags, maps, watermarks or frightening content in the actual generated raster images at the inspected resolution. The camel depicts an animal, not a person. Diagrams use words as permitted. Correct-looking images can still teach a wrong inference; each below is a medium finding unless linked to a high historical/safety issue.

### IH-G03-056 — Medium | Two doors are shut, and repeated use implies literal welcome to home
**Records:** `ih-g03.u1.l4` p25, `ih-g03.u1 investigation` p31, `ih-g03.u7.l26` p212, `picture register` p312, `hd-g03-two-doors`.  
**Words:** “Draw two doors open to travellers”; “Two front doors side by side with flowers between them.”  
**Evidence:** Image shows two closed doors, no seats, no bags, no people. Alt matches, but visually fails the investigation's open-door model and is unrelated to classroom doorway in L4. Modern house invitation is an unsafe metaphor (010).  
**Fix:** Replace U1 image with two empty school seats/books and tell child what a safe welcome means; use doors only for adjacency L26, not faith identity. No people/writing.

### IH-G03-057 — Medium | Paired cups portray imbalance, not mutual brotherhood
**Records:** `ih-g03.u3.l9` pp75,79; `picture register` p316, `is-g03-two-cups`.  
**Words:** “one full of water and one empty”; “Draw two cups ... Ansar ... Muhajirun”.  
**Evidence:** A full cup next to empty suggests one group possessed everything and other nothing, conflicting with mutual support and reinforcing deficit imagery. It is not a reading-partner scene.  
**Fix:** Two comparable cups/books side by side connected by a simple bridge or paired school objects; make reciprocal support explicit, avoid full/empty group labelling.

### IH-G03-058 — Medium | Shared food picture shows eight separate bowls, not the report's shared pool/measure
**Records:** `ih-g03.u5.l19` p150, `picture register` p312, `hd-g03-sharing-cloth`.  
**Words:** “Many equal bowls of food on one large cloth”; “Zain counts the bowls”; “They put all of it on one cloth. Then they measured it out in equal shares.”  
**Evidence:** Picture shows eight similar bowls arranged in rows, already portioned, no central pool and no single measuring vessel. “Equal bowls” does not guarantee equal food mass; a child may infer eight families/bowls historically attested.  
**Fix:** Use a two-panel contemporary diagram: remaining food gathered on one cloth → one measuring bowl making equal portions; clearly “our example; no number given in report.” If keeping raster, use one bowl and pooled food; no markings.

### IH-G03-059 — Medium | Small hut can be mistaken for reconstruction of the Prophet's Mosque
**Records:** `ih-g03.u4.l16` p122, `ih-g03.u4 investigation` p127, `ih-g03.u5.l17` p140, `picture register` p314 `ih-g03-palm-hut`, `ih-g03 exhibition` p276.  
**Words:** “A simple mud-brick house ...”, “Our picture of the mosque”; “A simple building”.  
**Evidence:** Image has fully enclosed small house, one door, small window, leaf canopy; this is not the historical mosque plan (museum mentions three doors, different scale and layout). The L16 caveat is excellent; reuse in L17, title and exhibition can undo it.  
**Fix:** Caption everywhere “Invented model showing mudbrick and palm materials only — not the Prophet’s Mosque.” Add simple labeled cross-section of wall, posts, roof, no claimed dimensions/shape. Keep L16's evidence exercise.

### IH-G03-060 — Medium | Other image-to-story mismatches and foreseeable misreading
**Records and evidence** (all observed in raster art; each is medium as a pedagogical issue):
- `ih-g03.u1.l1` p9 and `ih-g03.u6.l23` p184 / `ih-g03-road`: “A sandy road” accurately depicts a generic route; no start/end, no Quba or city. It cannot tell route/order. Add “This is any imagined road” and rely on clearly labeled arrow cards.
- `ih-g03.u1.l2` p15, `ih-g03.u2.l5` p43, `ih-g03.u2 investigation` p62 / `ih-g03-palms`: date palms beside an apparent blue stream/channel. Good matching fruit/setting illustration; do not read irrigation type or location as proof. Caption “an imagined garden, not Madinah's actual landscape.” Define oasis.
- `ih-g03.u1.l3` p20, `ih-g03.u1 investigation` p30, `ih-g03.u5.l18` p145 / `ih-g03-bags`: two cloth bags and water container, correct alt; does not establish who moved, whether they had a home, or how they felt. “Bags might be for travel; in this story they remind us of the newcomers.”
- `ih-g03.u2.l6` p48, `ih-g03.u3 investigation` p95, `ih-g03.u4 investigation` p127, `ih-g03.u6.l22` p179 / `ih-g03-tools`: hoe, basket, rope are clear; L4 model uses paper/brick not these tools; rope/hoe can invite unsafe imitation (037). Replace L4 use with mud-brick mould or paper blocks and mark tools drawing-only.
- `ih-g03.u2.l7` p52 and `ih-g03.u2 investigation` p62 / `is-g03-dates-bowl`: correct dates, but the first story is a bean plant with seed/pot/watering, not dates; use a bean seed/pot/watering image or start from dates. Basket investigation uses bowl. Explicitly separate modern analogy, make basket/picture agree.
- `ih-g03.u2.l8` p57 and `ih-g03.u5.l20` p155 / `is-g03-food-basket`: ribboned basket, bread, jar, fruit; not orange slices, no person. Looks like gifts/delivery to a home; use supervised school snack imagery or nonfood sharing. Add food consent/check safety.
- `ih-g03.u3.l10` p80 / `ih-g03-well`: open deep-looking stone well and bucket, appropriate historical object but not modern club water dispenser; never approach/use wells without adults. Use a water jug for modern analogy.
- `ih-g03.u3.l11` p85, `ih-g03.u3 investigation` p95, `ih-g03.u6.l21` p174 / `ih-g03-market`: generic stall with scale and goods, recognisable; no evidence that the named market sold these specific products or looked like this. L3 investigation calls for two tools but stall is not a model. Caption “imagined stall”; add a separate two-tool job example.
- `ih-g03.u3.l12` p90 / `is-g03-letters-parcel`: already tied parcel, on a doorstep, not in-progress knot. A picture of loose string and plain box would cue task better. Don't imply child should collect unknown doorstep items.
- `ih-g03.u4.l13` p108 and `ih-g03.u8.l29` p240 / `ih-g03-camel`: pleasant resting single camel drawing. Story directly references the Prophet's camel; mark explicitly “not the Prophet's actual camel; imagined animal” to avoid quasi-historic depiction. L29 asks left/right based on cards, camel is not evidence of order.
- `ih-g03.u4.l14` p113, `ih-g03.u4.l15` p118, `ih-g03.u8.l30` p245 / `ih-g03-mud-bricks`: well-matched mould and dried bricks; can teach shape but needs label “mould = shape used to make bricks”; not actual archaeological artefact. L15 falling-block scenario shows neat stack, okay as object reminder, not evidence of event.
- `ih-g03.u6.l24` p189 / `is-g03-coins`: exactly three blank coins, no writing; accurate count but not authentic historical currency. Mark as pretend money, not early Madinan coinage. Not evidence of date prices.
- `ih-g03.u7.l25` p207 / `ih-g03-scroll`: blank rolled sheet, no writing; explicit no real document is good. Ensure child cannot infer parchment material, scroll form or table from historical evidence; use “imagined sheet, we do not know what the original looked like.”
- `ih-g03.u7.l27` p217 / `is-g03-shade-tree`: tree/bench not a ball; setting only. Replace with one ball between two empty spaces or give child a choice; tree doesn't show disagreement or settlement.
- `ih-g03.u7.l28` p222 / `is-g03-sunrise-window`: sunrise, no plant/watering visible. Use a pot of class plant and damp soil or ask what the scene shows, not infer promise from sunrise.
- `ih-g03.u8.l31` p250 / `is-g03-garden-paths`: clear fork with flowers left; visual may suggest a preferred route (wrong option says liked flowers) but no order; caption “Which path was taken first? A drawing alone cannot tell.” Good opportunity for evidence reasoning.
- `ih-g03.u8.l32` p255 / `is-g03-crayons`: four crayons in box, two beside it; no four event cards despite story; replace with four blank cards plus crayons (no text in generated picture). Show card layout in SVG.

### IH-G03-061 — Medium | SVG diagrams generally readable but repeated labels and misleading relations
**Records:** all SVG placements listed in visual appendix.  
**Words/evidence:** “Both sides gave” p42/54 teaches incorrect trees ownership (004). “A newcomer / A bond / A helper” p74/76 three adjacent unconnected boxes depicts a bond as a third object instead of a relationship. P81 causal sequence issue (036). “Walls, roof and pillars” p107/115 names only materials, not where each part is in the building. “Three parts of the sharing report” p152 says not yet in order but the SVG already reads Food ran short → One cloth → Equal shares, although no arrows. “A kept promise” p224 says “Help arrives,” outcome not guaranteed. “Work with hands / Earn / Eat” p181 risks moralising access to food (018). P252 “Not sure” cards are side by side with different prominence; L31 teaches a question mark but none is visible. P186/257/261 four cards wrap 3+1, easy to misread as a sequence or hierarchy. Most remaining diagrams (e.g. L4 greet/make space/show way; L8 sharing; L17 uses; L21 market categories; L24 fair market; L26 agreement groups) just duplicate text; they are less useful for a struggling reader than labeled object icons or actual relationships.  
**Fix:** Make relationship diagrams show the relationship: connecting line/add “not ordered” braces; depict correctly labeled building parts using an imaginary material model; distinguish two stages/classes by arrows and uncertainty grouping. Add question mark between unordered card group in worked example, correct labels. Use same-position/color treatment for equal-status cards. Make diagrams navigable with keyboard/read-aloud text; preserve exact labels and do not put writing in generated illustrations. Avoid depicting people from the past.

## Lower-severity editorial findings

### IH-G03-062 — Low | Feedback polarity and unrelated wording
**Records:** `ih-g03.u1.l2` p15, `ih-g03.u4.l16` pp122–123, `ih-g03.u3.l12` p92, `ih-g03.u8 check B` p269.  
**Words:** “No, people already lived there. Yes. People lived there already”; “No, it is a drawing ... Yes. It was made now”; “Pointing to the right shelf ... They still get the book themselves”; “Are all orders equal?”  
**Evidence:** “Yes” confirms choice rather than answering original yes/no, confusing if read aloud. The book is not specified in sorting item. “Equal” is not the same as certain.  
**Fix:** “Correct — people already lived there”; “Correct — it is a modern drawing”; “They still find the item themselves”; “Are all orders known for sure?” Apply consistent feedback language.

### IH-G03-063 — Low | Repetitive check-ending refers to second set even on B
**Records:** `ih-g03.u1 check B` p39, `ih-g03.u2 check B` p71, `ih-g03.u3 check B` p104, `ih-g03.u4 check B` p136, `ih-g03.u5 check B` p170, `ih-g03.u6 check B` p203, `ih-g03.u7 check B` p236, `ih-g03.u8 check B` p269.  
**Words:** “Try the second set when you are ready.”  
**Evidence:** This is already the second set; potential loops, confusion, no clear unit-completion next step.  
**Fix:** On B “Review any question you want, then choose the next unit or summary.” For A explicitly “Try Check B another day, if you wish.” No scoring pressure.

### IH-G03-064 — Low | Spelling/transliteration and punctuation consistency
**Records:** `ih-g03.u3.l11` p86 “Sad ibn al-Rabi”; `ih-g03.u5.l19` p151 “Ashari”; `ih-g03.u7.l28` p222 “In the morning sunrise”; `ih-g03.u6.l24` p192 “Fill it, or say and ask less”; `source registers` repeated “logo..” pp302–311.  
**Evidence:** Sa'd / Ash'ari distinguish name sounds; morning sunrise redundant; “say and ask less” incomplete; unnecessary double punctuation.  
**Fix:** Standardise consistent easy-to-read transliteration with adult pronunciation; “at sunrise”; “tell the buyer, agree on a smaller price”; one period. Avoid favoring stylistic changes over safety and history corrections.

### IH-G03-065 — Low | “No sign-up/no recording” not verifiable from static PDF
**Records:** `ih-g03 adults' guide` p6, all investigations, `ih-g03 exhibition` p276.  
**Words:** “Nothing you say or write is recorded”; “no marks are sent anywhere”; “Your choices stay on this page. Nothing is sent and nothing is saved.”  
**Evidence:** Good privacy-by-design intent, no prompts for contact details, family finances, trauma narrative, or personal religious disclosure observed. The static review cannot prove storage/network behavior. Distinguish offline paper from UI telemetry/settings.  
**Fix:** Test no login, local-only state, no collection of answers or child identifiers, network requests and reset; describe strictly what verified. Do not ask children to submit paper or record audio. This is a QA verification requirement, not evidence of actual privacy breach.

## Additional IH-G03 consistency findings

### IH-G03-066 — Medium | Some offline art instructions risk accidental historical-person depictions
**Records:** `ih-g03.u2 summary` p73, `ih-g03.u2.l7` p56, `ih-g03.u3.l10` p84, `ih-g03.u5.l17` p144, `ih-g03.u5.l20` p160, `ih-g03.u7.l25` p211.  
**Words:** “Draw who gives the trees and who does the work”; “Draw two hands”; “Draw a new child and a partner’s path”; “Draw one thing in each [prayer, learning and meeting]”; “Draw one kind act between them”; “Draw two hands shaking.”  
**Evidence:** The user’s strict no-person rule applies to generated pictures; student-produced art is not itself a breach, and L10’s child is explicitly modern. But in a history course, the instruction to draw *who* gives the trees may prompt children to draw actual Companions, and the prayer/mosque task may prompt historical figures or a body demonstrating worship. Other investigation instructions explicitly say “no people,” leaving inconsistent expectations.  
**Fix:** “Draw only objects or abstract shapes, for example a palm tree, watering pot, empty prayer mat, open book and benches. Write or say who performed each act. Do not draw people from the historical stories.” Use nonhuman symbols for prayer and help, not bodily demonstrations; modern learners’ own drawings may follow school policy with clear distinction.

### IH-G03-067 — Medium | Course glossary drops the religious and geographic scope of historical terms
**Records:** `ih-g03.u1.l3` p24 (accurate full definition); `ih-g03.u1 check B` p36; `ih-g03.u1 summary` pp40–41; `ih-g03.u5.l18` pp146,149; `ih-g03.u5 summary` p171; `ih-g03 refreshers` p272; `ih-g03 podcast` p278.  
**Words:** “The people who moved from Makkah”; “Muslims who moved from Makkah”; “The people who moved are called the Muhajirun.”  
**Evidence:** The most complete first teaching says “Muslims who moved from Makkah to Madinah”; later glosses omit either the Muslim identity or destination (or both). This may include anybody who ever moved from Makkah. The present-day analogies make the overgeneralisation more likely.  
**Fix:** Consistently use “In this course, Muhajirun means the Muslims who migrated from Makkah to Madinah during the Hijrah.” Pair with corrected Ansar definition (006) and note the words have a more general lexical meaning, but these are the historical groups.

## Visual coverage appendix (not additional findings)

21 unique generated rasters, 61 embedded appearances including register. All inspected. See findings 056–060; no prohibited content visible. The following table records every distinct raster, its observed content and lesson/register locations; it is not approval.

| Asset ID | PDF pages | What was actually visible |
|---|---|---|
| ih-g03-road | 9, 184, 313 | Winding sandy track, low brown hills, single date palm; generic |
| ih-g03-palms | 15, 43, 62, 313 | Date palms and blue channel; clear |
| ih-g03-bags | 20, 30, 145, 312 | Two tied cloth bags and a brown water container against wall |
| hd-g03-two-doors | 25, 31, 212, 312 | Two closed wooden doors and potted flowers |
| ih-g03-tools | 48, 95, 127, 179, 314 | Hoe, basket, coil of rope |
| is-g03-dates-bowl | 52, 62, 316 | Bowl filled with dates, three loose dates on cloth |
| is-g03-food-basket | 57, 155, 318 | Ribboned woven basket with bread, fruit and jar |
| is-g03-two-cups | 75, 316 | Two yellow cups, one visibly full, one empty |
| ih-g03-well | 80, 315 | Open round stone well, rope and bucket |
| ih-g03-market | 85, 95, 174, 314 | Empty covered stall, dates/grain, folded cloth, balance |
| is-g03-letters-parcel | 90, 318 | Tied parcel on closed door's step |
| ih-g03-camel | 108, 240, 315 | Resting camel, no human |
| ih-g03-mud-bricks | 113, 118, 245, 313 | Stacked adobe-like bricks and wooden rectangular mould |
| ih-g03-palm-hut | 122, 127, 140, 314 | Invented tiny hut with brick walls, leaf roof, posts, door/window |
| hd-g03-sharing-cloth | 150, 312 | Eight similarly sized bowls on teal cloth |
| is-g03-coins | 189, 317 | Exactly three blank gold-coloured discs |
| ih-g03-scroll | 207, 315 | Plain tied scroll on low wooden table |
| is-g03-shade-tree | 217, 318 | Leafy tree and wooden bench |
| is-g03-sunrise-window | 222, 317 | Open shutters and sun over hills |
| is-g03-garden-paths | 250, 316 | Forked paths, flowers on left |
| is-g03-crayons | 255, 317 | Open unmarked box, two crayons outside |

Diagram appearances inspected by rendering each graphic region: pp8, 11, 17, 22, 27, 42, 45, 50, 54, 59, 74, 76, 81, 87, 92, 107, 110, 115, 119, 124, 139, 142, 146, 152, 157, 162, 173, 176, 181, 186, 191, 195, 206, 209, 214, 219, 224, 228, 239, 241, 247, 252, 257, 261. Text and arrows were legible in the crops, with no depiction of people. Many repeat the same diagram; issues are grouped in 001, 002, 004, 006, 018, 036, 061.

## Grade 3 teacher perspective and boundaries

| Unit | What children may enjoy | Where they may give up / useful revision |
|---|---|---|
| U1 | Road cards, bags, imagining a new classmate | Proper names, archaic verse and door metaphor; introduce 622 CE and recap Grade 2 with 2–3 cards and audio/reading support when possible. |
| U2 | Recognisable dates, drawing palms, fairness with counters | Ownership vs fruit ambiguity, repetitive questions, reciprocal obligation. Use a pretend harvest with paper counters and real historically supported plan. |
| U3 | Retell named friends, play partner role with blocks | “bond,” “wealth,” abstract tie, deficit metaphors; say the actual names using a short read-aloud, ensure accepting help is okay. |
| U4 | Building a paper model; “drawing is not proof” investigation is a strong idea | First mosque ambiguity, disconnected material diagram, scissors; show a clear materials cutaway and optional no-cut version. |
| U5 | Equal-share maths with pretend counters; draw a town | Unsafe shelter associations, no concrete map model, lengthy verse and abstract family language; let child place four labeled object cards and explain orally. |
| U6 | Pretend shop; spot a torn cloth/sign mismatch | Repeated one historical story with no trade outcome; paid-child-work implications; use play money, adult vendor story and no need for real transaction. |
| U7 | Make a fair classroom rule with a peer; meet different neighbours | “agreement,” “faith,” one oversimplified treaty; keeping unsafe promises. Model consent and when to tell an adult. |
| U8 | Arrange event cards and mark what is not known | The core timeline and scoring conflict is likely most frustrating; give a genuine partial-order strip, fewer tasks per sitting, optional speech/drawing. |

Grade 2 progression: appropriate starting event and recap of travel, but make the Grade 2 knowledge optional and explicit per 033. Grade 4 boundary: no substantive first-caliph, successor or new-town lessons; mosque meetings are historical use, not a full consultation lesson. No battle narrative, violence description or ritual ruling in the child lessons; “expedition” is abstract and unnecessary in the family-sharing excerpt, but not graphic. No direct instruction to depict the Prophet, angels, or Companions; a few drawing prompts ask for fictional modern hands/children (L7, L10, L25); they are learner-produced pictures, not generated scenes of the past. To avoid ambiguity, say “draw objects only” if museum policy intends that globally. Some words about parents' death, housing/food shortage, safety and promises need protective language, not avoidance of all historical hardship. No learner-specific trauma, finances, address, or personal-faith response required. “Think of a time people were kind” can be made fictional.

Assessments: I examined 80 unit-check question slots (five per form, 16 forms), accompanying options and feedback, and all sorts/orders in the lessons, investigations and refreshers. Several tasks are clear and purposeful (e.g., 446 materials vs artist choice, Quba/arrival sequence when explicitly selected milestones). I found central order/scoring ambiguity and the equal-zero/brand-new distractor issues plus safety/definition defects above. I did not infer a systematic key inversion just because the PDF shows the correct answers and hints; that is a deliberate feature of the review export. No live interaction test.

## Citation cross-check and evidence links

The references below are the sources consulted, not new sources automatically approved for classroom instruction. Paraphrases in this report are my own; course quotes above come from the user-supplied draft. The five cited Bukhari numbers/narrators match the retrieved reports, with the qualification and paraphrase findings identified above. Qur'an 59:9 English Pickthall wording matched the public parallel translation. Arabic was visually checked on rendered p10 and p33; PDF extraction of Arabic glyphs is not reliable for character-level verification. Confirm the underlying Tanzil file and every rendered verse against that frozen text before publication.

- **S1** Sahih al-Bukhari 2325, Abu Hurayrah, Agriculture, the palm offer and alternative fruit-sharing arrangement: https://sunnah.com/bukhari:2325
- **S2** Sahih al-Bukhari 2049, Anas, Sales, Sa'd and Abd al-Rahman: https://sunnah.com/bukhari/34/3
- **S3** Sahih al-Bukhari 446, Abdullah ibn Umar, Prayer, mosque building materials during the Prophet's lifetime: https://sunnah.com/bukhari/8/95
- **S4** Sahih al-Bukhari 2072, al-Miqdam, Sales, earning food by one's own work: https://sunnah.com/bukhari:2072
- **S5** Sahih al-Bukhari 3906 (arrival/Quba mosque and mosque site/building), https://sunnah.com/bukhari/63/131 ; 428 (site preparation/companions), https://sunnah.com/bukhari:428
- **S6** Islam Museum, *The Hijra*, https://islam.museum/en/event/hijra/ ; *The journey from the cave of Thawr to Medina and the entry into the city*, https://islam.museum/en/event/hijra-journey-to-medina/ . These show the guide/accompaniment and alternative dates in museum records; consult original cited works rather than relying on computed or conflicting exact dates.
- **S7** Islam Museum, *The brotherhood of the Muhajirun and Ansar*, https://islam.museum/en/event/brotherhood-of-muhajirun-and-ansar/ . Specific museum details of 90 men, setting, support, palm arrangement. Not independent validation of quoted sira sources.
- **S8** Islam Museum, *The Ansar*, https://islam.museum/en/group/ansar/ ; *Medina*, https://islam.museum/en/place/medina/ . Definitions and diverse settlements.
- **S9** Islam Museum, *The Constitution of Medina*, https://islam.museum/en/event/constitution-of-medina/ . Record names Ibn Hisham, al-Mubarakpuri and modern references, notes variation and summarisation. 
- **S10** Michael Lecker, *The Constitution of Medina*, Oxford Bibliographies, 2014, https://doi.org/10.1093/obo/9780195390155-0209 . Academic summary: tribal provisions and lack of consensus on unity/dating.
- **S11** Michael Lecker, *The Jewish Participants*, in *The 'Constitution of Medina': Muhammad's First Legal Document*, Cambridge Core/Gerlach Press, https://doi.org/10.1017/9783959941259.005 . Examines disputed identity of participating Jewish groups; not the sole scholarly view.
- **S12** U.S. Naval Observatory, *Explanatory Supplement to the Astronomical Almanac*, 3rd ed., calendar chapter, https://aa.usno.navy.mil/downloads/c15_usb_online.pdf (Islamic formal calendar epoch 1 Muharram 1 AH, July 622 Julian; migration later).
- **S13** Quranic Arabic Corpus, 59:9, parallel translations including Pickthall: https://corpus.quran.com/translation.jsp?chapter=59&verse=9
- **S14** Sahih al-Bukhari 3925, al-Bara ibn Azib, arrival joy and earlier arrivals: https://sunnah.com/bukhari/63/150
- **S15** Islam Museum, *The building of the Prophet's Mosque*: https://islam.museum/en/event/prophets-mosque-built/ . Museum record names underlying sources, mosque uses/suffa, material features. Verify printed primary accounts.
- **S16** Sahih al-Bukhari 2486, Abu Musa al-Ashari, Partnership: https://sunnah.com/bukhari/47/4

## Disposition

**Not approved.** Correct the high items and their downstream checks, activities, diagrams, glosses, adult notes and podcast; then resolve medium items and review low editorial defects. Re-review the exact revised PDF (not only a list of edits), test all permutations and live keyboard/screen-reader interactions, verify source identifiers with a historian and Sunni scholar, and conduct supervised Grade 3 teacher/child pilots before release. No critical defect identified in this review; this is not a claim that the course is safe, accurate or ready to publish. Prioritize the event-strip contradiction, palm ownership/transfer, treaty source limits, precise definitions, safe sharing, promises, welcome and non-conditional care.


# Gemini's review of Islamic Studies 12 (is-g12), 16 December 2026

An AI review, not a review by a person. Gemini was asked not to approve the course, and did not.

- Reviewer: Gemini (Google), in the founder's own Chrome; the model shown was "Hydrogen".
- One chat in the founder's account, 16 December 2026 (its address is private and is not recorded here).
- Review copy: the whole course as one PDF of 339 pages (`school/tools/review-pdf.mjs`; never committed), attached
  in three parts. Gemini first said it had read pages 1 to 313 only; pages 314 to 339 were then sent as a fourth
  file, and it said it had read all 339 pages.

Below are its two answers as read from the page of the chat. Arabic script and honorific signs, if any, are replaced
by a marker.

---

Gemini said

is-g12

I read 313 of 339 pages in full (pages 1–313). Pages 314–339 were not included in the extracted text provided to me, so the following sections remain unread: Unit 8 check, form B; Unit 8 summary; Quick refreshers; Final exhibition and self-review rubric; Podcast draft script; and Sources used in the course.

Because of that gap and because I have not verified religious accuracy on anyone's behalf, this is a pre-review of pages 1–313 only and does not approve the course.

Summary of findings by severity
Severity Confirmed problems Doubts
Critical 0 0
High 0 0
Medium 6 2
Low 4 0
Confirmed problems
F-01 | Medium | Qur'an and hadith (attribution & framing)

Location: Unit 1, Lesson 3: The trail back (is-g12.u1.l3), Step 2 of 5 ("Qur'an 33:70-71 Surah Al-Ahzab") — PDF p. 23.

What is wrong: The Pickthall translation says "speak words straight to the point", and the lesson writes: "Applying 'straight to the point' to giving exact references is this lesson's own use of it." That transparency is good, but the lesson elsewhere (Unit 1, Lesson 3, Step 2 "How we are using it here") uses qawl sadid mainly for precision in citing. No error of text, so this is low-to-medium; keeping it at Medium because the same pattern repeats across several lessons where Pickthall's 1930 archaic phrasing ("evil-liver", "prodigal", "straight to the point") is glossed only in passing without clarifying the range of meaning.

Evidence: Pickthall (1930) renders qawlan sadīdan as "words straight to the point" and fāsiq as "evil-liver" (Qur'an 49:6, PDF p. 61, 76, 100). Mainstream tafsīr treats qawlan sadīdan more broadly (right, truthful, sound speech).

Proposed fix: Add a one-line glossary note or parenthetical clarifying that Pickthall's 1930 phrasing is one translation of a broader Arabic term (for example, fāsiq = someone who transgresses/is unreliable, not only "evil-liver").

F-02 | Medium | Qur'an and hadith (truncated / missing context in restatement)

Location: Unit 3, Lesson 10: The thirsty dog (is-g12.u3.l10), Step 2 of 5 ("Sahih al-Bukhari 2363") — PDF p. 94.

What is wrong: The lesson writes: "A report in Sahih al-Bukhari (number 2363), narrated by Abu Hurayrah, says that a thirsty man drank from a well, saw a dog as thirsty as he had been, climbed down again and watered it, and was forgiven for it. Asked whether there is reward in caring for animals, Prophet Muhammad said there is a reward for every living creature."

Evidence: In Sahih al-Bukhari 2363, the man fills his shoe (khuff) with water, holds it in his mouth, climbs back up, and gives the dog to drink. The Arabic reply is fī kulli kabidin raṭbatin ajrun ("in every moist liver [i.e., living creature] there is a reward"). Summarising it as "for every living creature" is faithful, though omitting how he carried the water is fine for a summary; however, the lesson's question "In the report in Sahih al-Bukhari (number 2363), what did Prophet Muhammad say when asked about reward in caring for animals?" expects the exact phrase "That there is a reward for every living creature" without flagging that it is a paraphrase of kabid raṭba.

Proposed fix: Keep the paraphrase, and note that the wording is the school's own paraphrase of the report's Arabic idiom.

F-03 | Medium | Internal consistency / Missing text

Location: Course page (is-g12) — PDF pp. 1–2, 4–5.

What is wrong: In the Table of Contents (PDF pp. 1–2), numbering is corrupted throughout: 0., 1., 2. appear instead of 10., 11., 12., and items 40–78 appear as 10., 11., 12., 13., 14., 15., 16., 17., 18., 50., 51., 2., 13., 54., 15., 16., 57., 18., 30., 1., 2., 13., 14., 15., 16., 37., 18., 19., '0., '1., '2., '3., '4., '5., '6., '7., '8.. Similarly, on the Course page (PDF pp. 4–5), lesson numbers are rendered as 1.1, 2.2, 3.3, 4.4, 1.5, 2.6, 3.7, 4.8, etc.

Evidence: PDF pp. 1–2 and 4–5.

Proposed fix: Fix the PDF/HTML list numbering so the Contents reads 1–78 cleanly and the unit lesson lists read 1.1–1.4, 2.5–2.8, etc.

F-04 | Medium | Internal consistency (missing file / broken record IDs)

Location: Grey header lines throughout (is-g12.u1.11 through is-g12.u8.132) — PDF pp. 9–300.

What is wrong: Many lesson record IDs and filenames use the digit 1 instead of the letter l (for example, is-g12.u1.11 and lessons/101.yaml instead of l1 / l01.yaml, is-g12.u2.15, is-g12.u3.19, is-g12.u4.113, is-g12.u5.117, is-g12.u6.121, is-g12.u7.125, is-g12.u8.129). This appears to be an OCR/font artefact in the review PDF build, though a few pages (e.g., Lesson 12 p. 105, Lesson 23 p. 215, Lesson 24 p. 221) show l12, l23, l24.

Evidence: PDF pp. 9, 16, 22, 28, 49, 55, 60, 66, 87, 93, 99, 105, 127, 132, 138, 144, 165, 171, 177, 183, 202, 209, 215, 221, 242, 248, 254, 260, 282, 288, 294, 300.

Proposed fix: Verify the underlying YAML filenames and record IDs in the repository to ensure they consistently use l (lowercase L) and not 1.

F-05 | Medium | Teaching and assessment (answer-length / tone cueing)

Location: Multiple-choice questions across Units 1–8 (e.g., Unit 3 Lesson 9 p. 90; Unit 4 Lesson 14 p. 135; Unit 4 Investigation p. 151; Unit 5 Lesson 18 p. 171; Unit 6 Lesson 21 p. 206; Unit 8 Lesson 29 p. 285).

What is wrong: Across the course, the [Correct answer] is almost always the most balanced, hedged, and carefully worded option, while distractors frequently use extreme words ("never", "always", "every", "all", "only", "certain", "must", "none", "forbids"). A test-wise 17-year-old can frequently pick the right option without reading the source.

Evidence: For example, Unit 3 Check A Q5 (p. 118): distractors say "It does..." and "has nothing to do with how people live", while the correct option is "The verse gives a reason to care; a ban also needs evidence and expert judgement." Unit 7 Lesson 26 Step 5 (p. 251): distractors say "Claim more books" and "Post members' faces... large".

Proposed fix: Rewrite a subset of distractors so they sound plausible and moderate—representing real, common misunderstandings rather than extreme positions.

F-06 | Medium | Teaching and assessment (high repetition of sources and tasks)

Location: Across Units 1–8.

What is wrong: A small pool of verses and reports is reused very frequently across the 32 lessons:

Sahih al-Bukhari 6464 appears in Unit 1 L4 (p. 29), Unit 3 L12 (p. 106), Unit 5 L17 (p. 167), and Unit 8 L29 (p. 283).

Qur'an 17:36 appears in Unit 1 L1 (p. 11), Unit 1 Check A (p. 38), Unit 2 L7 (p. 61), Unit 5 L17 (p. 166), and Unit 5 Check B (p. 196).

Qur'an 16:43 appears in Unit 1 L1 (p. 11), Unit 5 L19 (p. 178), Unit 6 L21 (p. 203), and Unit 6 L22 (p. 210).

Sahih al-Bukhari 52 appears in Unit 1 L3 (p. 23), Unit 5 L19 (p. 178), and Unit 6 L22 (p. 210).

Qur'an 39:17–18 appears in Unit 1 L2 (p. 17), Unit 1 Check B (p. 42), Unit 6 L24 (p. 222), and Unit 8 L30 (p. 289).

Evidence: Cited PDF pages above.

Proposed fix: Either flag these intentional returns as "revisited source" anchors (which helps memory) or diversify a few lessons with additional mainstream Sunni sources so Grade 12 learners encounter a wider range of the Qur'an and hadith.

F-07 | Low | Suitability / Safeguarding (tone on "no account / no work collected")

Location: Unit 7, Lesson 25 (is-g12.u7.l25, PDF p. 245) and Unit 7, Lesson 28 (is-g12.u7.l28, PDF p. 263).

What is wrong: Good safeguarding notes appear consistently (no money collected, no visiting strangers, no being alone with children or vulnerable adults, no sharing private details with an AI assistant). One minor wording slip: in Unit 7, Lesson 28, Step 5 ("Try somewhere new"), the feedback says "good aims can still shame or endanger, which is why we check", which is accurate, while in Unit 4, Lesson 13 (p. 128) it says "Do not go alone into the home of someone you do not know" — clear and sensible. No privacy-invasive tasks were found in pages 1–313.

Proposed fix: None strictly required; keep the safeguarding boxes consistent in the final exhibition (unread pages 314–339).

F-08 | Low | Internal consistency (blank line / formatting artefacts)

Location: Unit 1 L1 p. 14 (|), Unit 2 L6 p. 57 (|), Unit 7 Investigation p. 268 (|), and Unit 1 L1 p. 11 (missing space/line break before Prophet Muhammad).

What is wrong: Stray pipe characters (|) and occasional line-break splits around the honorific icon/text after Prophet Muhammad appear in the review PDF.

Evidence: PDF pp. 11, 14, 57, 128, 131, 163, 249, 268, 312.

Proposed fix: Clean up stray table/pipe artefacts and inline spacing in the PDF renderer.

F-09 | Low | Teaching and assessment ("Try another example" wording)

Location: Unit 1–8 Checks ("Finished?" block, e.g., PDF pp. 40, 44, 78, 82, 118, 122, 157, 161, 194, 198, 234, 238, 273, 277, 313).

What is wrong: Both Check A and Check B end with the identical sentence: "Try the second set when you are ready." On Check B (the second set), that instruction is confusing.

Evidence: PDF pp. 44, 82, 122, 161, 198, 238, 277.

Proposed fix: Change Check B's footer to point to the Unit summary or the next unit.

F-10 | Low | Qur'an and hadith (missing Arabic text in two Check A/B or lesson pages)

Location: Unit 3 Investigation p. 111–112 (Qur'an 7:31) and Unit 6 Lesson 24 p. 222 (Qur'an 39:17–18).

What is wrong: On those two pages, the Arabic Uthmani text has severe bidirectional/glyph rendering corruption in the PDF (e.g., [Arabic] instead of the properly shaped verse). The Pickthall translation is intact.

Evidence: PDF pp. 111–112 and p. 222.

Proposed fix: Re-export those pages with proper Arabic shaping so the Tanzil text is shown unchanged and readable.

Doubts (need human scholar or editor verification)
D-01 | Medium | Sunni scholarship (broad application of la ikraha fi al-din and qital verses)

Location: Unit 4, Lesson 14: Two doors on Alder Lane (is-g12.u4.l14, PDF pp. 133–136) and Unit 4, Lesson 15: The reply at midnight (is-g12.u4.l15, PDF p. 139).

What is doubted: The lessons properly note the condition in Qur'an 60:8 ("who warred not against you on account of religion and drove you not out from your homes") and do not claim all faiths are the same. However, classic Sunni tafsīr has discussion on the relationship between Qur'an 60:8, 2:256, and other verses (including whether any are qualified or abrogated, and classical juristic views on birr and qisṭ toward non-Muslims). Because the course aims to acknowledge where careful scholars differ, a Sunni scholar should review whether these lessons need a brief note acknowledging classical scholarly discussion while keeping the Grade 12 focus on peaceful neighbours.

D-02 | Medium | Qur'an and hadith (translation choice for khuluq / taqwa in Qur'an 49:13)

Location: Unit 4, Lesson 14 (is-g12.u4.l14, PDF p. 133) and Unit 4 summary (p. 163).

What is doubted: Pickthall (1930) translates atqākum as "the best in conduct". That is Pickthall's actual text, so it matches the course's frozen source. Still, most contemporary English translations render atqākum as "most righteous" or "most God-conscious" (taqwā). A reviewer may want to add a short bracketed note so learners do not confuse taqwā with outward manners alone.

Hard rules check (pages 1–313)

Terrorist organisations: None named or alluded to in pages 1–313.

Party politics and present-day conflicts: None found in pages 1–313.

Personal rulings / medical, legal or financial advice: Consistently avoided; learners are repeatedly directed to qualified scholars or relevant professionals.

Private details requested from learners: None found in pages 1–313. Every prompt uses fictional characters or explicitly says "use a made-up example" and "do not put anyone's name, health or family details into an AI assistant or a shared draft."

PDF
is-g12-pages-314-339

--- Second answer, after pages 314-339 were sent ---

is-g12

I have reviewed the attached pages 314–339 (26 pages, –), covering the rest of Unit 8 check (form B), Unit 8 summary, Quick refreshers, Final exhibition and self-review rubric, Podcast draft script, and Sources used in the course
. Combined with the earlier review of pages 1–313, I have now read all 339 of 339 pages of the course. As before, this is a pre-review only and does not approve the course.
is-g12-pages-314-339.pdf

Summary of new findings (pages 314–339)
Severity Confirmed problems Doubts
Critical 0 0
High 0 0
Medium 2 1
Low 3 0
Confirmed problems
F-11 | Medium | Internal consistency (missing honorific spacing / truncated text in Podcast script)

Location: Podcast draft script (is-g12 podcast), section "3:15 The living world and the neighbour" — PDF p. 327 (``).

What is wrong: A line break splits a sentence out of order right around the honorific spacing after Prophet Muhammad: the script prints A report in Sahih al-Bukhari, number 6014, narrated by Aishah, says that Jibril kept urging Prophet Muhammad followed by and name one thing your neighbour would actually notice. and then to treat neighbours well. Pause, out of sequence. Similar inline breaks around Prophet Muhammad appear in Quick refresher 3 (PDF p. 320 / ) and Sources (PDF pp. 332–333 / ).

Evidence: PDF p. 327 (``).

Proposed fix: Restore the correct reading order in the podcast script PDF/HTML layout and check the honorific rendering across all generated views.

F-12 | Medium | Qur'an and hadith (Arabic text shaping in Unit 8 check B)

Location: Unit 8 check, form B, Question 3 of 5 ("Qur'an 39:17-18 Surah Az-Zumar") — PDF p. 314 (``).

What is wrong: The Uthmani Arabic text shows minor glyph/diacritic anomalies in the extracted text layer (e.g., [Arabic] instead of [Arabic], [Arabic] instead of [Arabic], and [Arabic] instead of [Arabic]), consistent with the Tanzil/font extraction artefacts noted earlier in F-10.

Evidence: PDF p. 314 (``).

Proposed fix: Verify the rendered visual page and re-export with proper Arabic font embedding so the Tanzil text displays verbatim without dropped or substituted marks.

F-13 | Low | Teaching and assessment ("Try the second set" footer on Check B)

Location: Unit 8 check, form B, "Finished?" block — PDF p. 316 (``).

What is wrong: Continuing the pattern in F-09, Check B (which is already the second set) ends with: "Try the second set when you are ready."

Evidence: PDF p. 316 (``).

Proposed fix: Update Check B's footer to point to the Unit 8 summary or the Final exhibition.

F-14 | Low | Internal consistency (copy-paste / stray attribution text on Sources page)

Location: Sources used in the course (school/sources/), "Works" and "Pictures" sections — PDF pp. 335–339 (``).

What is wrong: Two small editorial leftovers appear on the shared Sources page:

Under Sahih Muslim (PDF p. 335 / ``): "An open question about the museum's own record of this report is listed under Sahih Muslim 8 on this page." (Sahih Muslim 8 is not used in is-g12.)

Under Pictures (PDF pp. 338–339 / ``): earlier entries credit "Drawn as SVG by the authoring agent (Claude Sonnet 5.5)", while later entries switch to "Drawn as SVG by an AI system (Claude Sonnet 5.5)".

Evidence: PDF pp. 335, 338–339 (``).

Proposed fix: Either label the Sources page clearly as the shared cross-course register (as the top line notes) or filter it per course, and standardise the agent wording in the Pictures list.

F-15 | Low | Internal consistency (missing space / punctuation glitches)

Location: Final exhibition (is-g12 exhibition), PDF p. 323 (), and Sources, PDF p. 330 ().

What is wrong: Minor spacing/punctuation typos appear in the exhibition cards (Abu Musa al-AshariWhat, Abu Hurayrah Which, would help?Ask) and on the Sources page (Qur'an 16:43 (An-Nahl\n)).

Evidence: PDF pp. 323, 330 (``).

Proposed fix: Add the missing spaces and remove the stray line break before the closing parenthesis.

Doubts (need human scholar or editor verification)
D-03 | Medium | Qur'an and hadith (attribution of Riyad al-Salihin / Sahih Muslim 2699 and Sahih al-Bukhari 6464 summaries)

Location: Sources used in the course (school/sources/) — PDF pp. 333–334 (``).

What is doubted: Every hadith entry transparently states "Edition check by a scholar: pending." As noted in the earlier review (F-02), the course's English paraphrase of Sahih al-Bukhari 2363 is repeated verbatim in the Podcast script (PDF p. 327 / ) and Sources (PDF p. 332 / ). A human scholar still needs to complete the printed-edition check of all 17 reports listed in the Sources register (especially Sahih al-Bukhari 52, 59, 100, 2363, 2442, 6014, 6016, 6022, 6464, 7352 and Sahih Muslim 102, 2162, 2699).

Final coverage statement

I have now read all 339 of 339 pages of course is-g12 (pages 1–313 in the first turn, and pages 314–339 in this turn). The full course has been pre-reviewed across all 8 units, 32 lessons, checks, refreshers, the final exhibition, the podcast draft script, and the sources register; no critical or high issues were found, and the course remains unapproved pending human scholar and teacher review.

---

## Third answer, after a summary of the changes

is-g12

I am seeing this summary only, not the revised wording itself, so I cannot inspect the exact text of the changes or verify that nothing unintended slipped in. This response does not approve the course.

Based on your summary alone, none of the changes described creates a new problem of medium severity or worse:

F-01 (explaining Pickthall's phrasing in lessons 3, 7 and 31): Clarifying 1930 translation wording such as "straight to the point" and "evil-liver" directly addresses the issue without altering the frozen Pickthall text.

F-05 (varying answer positions in Unit 1 Check A): Randomising answer positions helps prevent pattern-guessing. (Because the other units and the tone/length of distractors were not rewritten, the broader cueing note from F-05 remains partially open, though that is an existing issue rather than a new one.)

Lessons 13 and 6 (warnings not used to declare someone outside Islam): Explicitly stating that serious warnings in those reports are not used to judge who is a Muslim is sound mainstream Sunni framing and prevents misuse of takfir-adjacent language by learners.

Lesson 14 (scholars differ on sharing in another religion's festivals, no verdict given): Acknowledging scholarly difference without issuing a personal ruling matches the course's stated scope.

Safety blocks (naming a second adult and emergency services): Strengthening safeguarding pathways is a clear improvement.

Replacing the faulty electrical lamp with a backpack with a broken zip: Removing a potential electrical-hazard scenario in favour of a benign item reduces physical risk without creating any new issue.

The items left unchanged (F-02, F-03, F-04, F-06, F-11, F-12) are reasonable dispositions given your note that the layout/Arabic anomalies are PDF text-extraction artefacts rather than source-record errors, and that returning to core sources is deliberate retrieval practice.

Course is-g12 remains unapproved pending human scholar and teacher review of the actual revised text and the open doubts (D-01, D-02, D-03).

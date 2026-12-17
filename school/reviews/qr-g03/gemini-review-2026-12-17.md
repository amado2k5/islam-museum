# Gemini's review of Qur'an 3 (qr-g03), 17 December 2026

An AI review, not a review by a person. Gemini was asked not to approve the course, and did not: its verdict was
"DO NOT APPROVE".

- Reviewer: Gemini (Google), in the founder's own Chrome; the model shown was "Hydrogen".
- One chat in the founder's account (its address is private and is not recorded here).
- Review copy: the course as one PDF of 336 pages, sent in three parts (`school/tools/review-pdf.mjs`; never
  committed). Gemini said it had read 336 of 336.
- The text below is its answer as it stood on the page, copied by the AI that maintains the course. Arabic script
  it quoted is shown as [Arabic text not kept].

---

Gemini said

Review Verdict: DO NOT APPROVE.

Pages read: 336 of 336 (Part 1: pages 1–112; Part 2: pages 113–224; Part 3: pages 225–336).

This course has a clear pedagogical heart and a gentle, non-judgmental tone suitable for 8–9-year-olds. However, it cannot be approved in its current state because it contains corrupted/garbled Arabic glyphs and LaTeX math leaks in the rendered PDF, imprecise or misleading vowel/long-vowel claims, missing audio/recitation infrastructure, structural scope issues (teaching al-Fatihah and sukun/shaddah-bearing words without acknowledging them), heavy repetition in assessments, and unreviewed AI-generated assets.

Below are all findings in full.

QR-G03-GEM-001

Severity: critical

Record ID: qr-g03.u2.15, qr-g03.u2.16, qr-g03.u2.17, qr-g03.u2.18, qr-g03.u3.19, qr-g03.u3.110, qr-g03.u3.111, qr-g03.u3.112, qr-g03 refreshers (and multiple check forms)

Words at fault: Arabic text and transliteration snippets rendered with corrupted symbols, reversed/detached letters, or raw LaTeX tokens (e.g., $Z^{(bi).$, $\zeta(bu)$, $\tilde{L}$, $\cong^{*}(buu)$, $\underline{S}(ya)$, [Arabic text not kept], [Arabic text not kept], [Arabic text not kept], [Arabic text not kept], [Arabic text not kept], [Arabic text not kept], [Arabic text not kept], [Arabic text not kept]).

Evidence: Throughout Units 2, 3, 6, 7, and the Quick Refreshers, the Arabic text and vowel demonstrations are severely broken in the PDF rendering:

Page 47 (qr-g03.u2.15): [Arabic text not kept] (spurious ha at the end).

Page 52 (qr-g03.u2.16): $Z^{(bi).$ instead of [Arabic text not kept] (bi).

Page 58 (qr-g03.u2.17): $\zeta(bu)$ instead of [Arabic text not kept] (bu), and [Arabic text not kept] instead of [Arabic text not kept].

Page 63 (qr-g03.u2.18): [Arabic text not kept] (spurious [Arabic text not kept]).

Page 82 (qr-g03.u3.19): $\tilde{L}$ and missing/broken alif.

Page 87 (qr-g03.u3.110): $\cong^{*}(buu)$ and $\zeta(bu)$.

Page 92 (qr-g03.u3.111): $\underline{S}(ya)$.

Pages 105, 109, 214, 218, 224 (check-a, check-b, qr-g03.u7.l25): reversed/disconnected Arabic glyphs with broken Uthmani marks.

Pages 189, 195, 206 (qr-g03.u6.121, 122, 124): [Arabic text not kept] (instead of [Arabic text not kept]), [Arabic text not kept] (instead of [Arabic text not kept]).

Proposed fix: Rebuild the PDF/web font-shaping pipeline using proper RTL shaping (HarfBuzz/Amiri Quran/Noto Naskh Arabic) with zero LaTeX fallback. Manually verify every single verse, isolated letter ([Arabic text not kept], [Arabic text not kept], [Arabic text not kept], [Arabic text not kept], [Arabic text not kept], [Arabic text not kept]), and transliteration against the frozen Tanzil Uthmani text before publication.
   
qr-g03-gemini-part1.pdf
+ 1

QR-G03-GEM-002

Severity: high

Record ID: qr-g03.u3.19 (Lesson 9: Alif holds it)

Words at fault: "When alif follows a fatha, we hear a long aa... In both [shani'aka and salatihim], an alif follows a fatha."

Evidence: In the Tanzil Uthmani text shown for 107:5 ([Arabic text not kept] / [Arabic text not kept]), the long aa in salatihim is written in Uthmani script with a dagger alif (small alif above [Arabic text not kept] or [Arabic text not kept]), not a regular tall straight alif letter ([Arabic text not kept]). A Grade 3 child looking at the Uthmani text will not find the tall straight alif the lesson just taught them to hunt for.

Proposed fix: Either choose a word from 107–108 with an unambiguous full-height alif after fatha (e.g., [Arabic text not kept] in 108:1, or [Arabic text not kept] in 107:3), or add a one-line teacher note explaining that in the Uthmani Qur'an script a tiny floating alif can do the same job as a tall alif.
   
qr-g03-gemini-part1.pdf

QR-G03-GEM-003

Severity: high

Record ID: qr-g03.u2.15, qr-g03.u2.16, qr-g03.u2.17, qr-g03.u2.18

Words at fault: "Mark A, word 3: The word al-kawthar. It has fathas above letters." / "Mark A, word 2: The word li-rabbika. Look under its first letter on the right." / "Mark A, word 3: A short word. A damma sits on its first letter."

Evidence:

In 108:1, [Arabic text not kept] contains a sukun ([Arabic text not kept]) on the lam and on the waw, both of which are Grade 4 topics not yet taught. Pointing children to [Arabic text not kept] without acknowledging the extra unknown circles above letters (sukun) will confuse Grade 3 readers who just learned that a "small round sign above" is a damma.

In 108:2, [Arabic text not kept] contains a shaddah ([Arabic text not kept]) on the ba, which is also a Grade 4 topic.

In 108:3, [Arabic text not kept] (word 3) and [Arabic text not kept] (word 4) are fine for damma, though [Arabic text not kept] also contains two sukuns.

Proposed fix: Explicitly reassure the learner (in a brief one-line note) that they may see other tiny marks they haven't learned yet (like a tiny hollow circle or a small w shape) and that those are for a later grade—they only need to hunt for the slanted lines and the curl.
   
qr-g03-gemini-part1.pdf

QR-G03-GEM-004

Severity: high

Record ID: qr-g03.u3.110 (Lesson 10: Waw holds it)

Words at fault: "Sahun ends with a long oo. Al-ma'un has one in the middle."

Evidence: In 107:5, [Arabic text not kept] (sahun) does not end with a long oo; it ends with the letter nun ([Arabic text not kept]). The long oo ([Arabic text not kept]) is the second-to-last letter, followed by [Arabic text not kept]. Similarly, [Arabic text not kept] (al-ma'un) has the long oo near the end ([Arabic text not kept]), before [Arabic text not kept].

Proposed fix: Change the text to say: "In sahun, the long oo comes before the last letter (nun). In al-ma'un, it is near the end too."
   
qr-g03-gemini-part1.pdf

QR-G03-GEM-005

Severity: high

Record ID: qr-g03.u6.122, qr-g03.u6 check A, qr-g03.u6 check B, qr-g03.u6 summary, qr-g03 podcast

Words at fault: "An orphan is a child whose parent has died."

Evidence: In mainstream Sunni Islamic terminology (fiqh and tafsir), a yatim (orphan) specifically refers to a child whose father has died before reaching puberty (or a child who has lost their father, as opposed to latim/munqati'). While defining it broadly as "a child whose parent has died" is warm and understandable for modern 8-year-olds, a mainstream Sunni teacher may note the distinction if not clarified.

Proposed fix: Keep the gentle, child-friendly phrasing, and add a brief parent/teacher note in the "For the adult with you" box: "In classical Arabic and Islamic learning, yatim specifically means a child whose father has died before growing up; we use 'a parent' here so children understand the care every bereaved child deserves."
   
qr-g03-gemini-part2.pdf
+ 1

QR-G03-GEM-006

Severity: medium

Record ID: qr-g03.u1.11 through qr-g03.u8.132 (course-wide)

Words at fault: "A recitation has not been recorded for this page yet. Ask a parent, a teacher or another adult your parent or carer approves, who recites well, to read it to you."

Evidence: This disclaimer is repeated on almost every single page—over 40 times across 336 pages. Because Grade 3 is heavily focused on short vowel signs and long vowels (Units 2–3), teaching phonetic marks with zero audio places a massive burden on parents who may not recite fluently.

Proposed fix: Keep the disclaimer clear on the course home page, adults' guide, and the top of Unit 1–3, and condense it to a short one-line icon/note on individual lesson pages so it does not overwhelm young readers.
   
qr-g03-gemini-part1.pdf

QR-G03-GEM-007

Severity: medium

Record ID: qr-g03.u7.l25 (Lesson 25: A plain warning)

Words at fault: [Arabic text not kept] — "Ah, woe unto worshippers"

Evidence: The lesson handles 107:4–6 very carefully and avoids fear or shaming ("We do not point at anyone. Only Allah knows what is in a heart"). However, the archaic 1930 Pickthall wording "Ah, woe unto worshippers" is intimidating and opaque to an 8-year-old without an immediate gloss of what "woe" means.

Proposed fix: Add a one-sentence plain-English explanation right below the Pickthall line: "The old word 'woe' is a serious warning: it means this is something to avoid."
   
qr-g03-gemini-part2.pdf
+ 1

QR-G03-GEM-008

Severity: medium

Record ID: qr-g03.u1.14 (Lesson 4: The opening line)

Words at fault: "The Arabic begins with the line that opens the surah: 'In the name of Allah, the Beneficent, the Merciful.' The English meaning below does not repeat it."

Evidence: This note appears correctly on 108:1 and 107:1 (where the Bismillah is prepended in Tanzil's Uthmani file), and is properly omitted on 1:1 (where the Bismillah is verse 1). However, on qr-g03.u4.116 (page 134), the text says: "Look at the third word after the opening line. It is al-kawthar." That is accurate, whereas qr-g03.vocabulary (page 329) lists al-kawthar as "word 3" of 108:1. Counting consistently is helpful, but Grade 3 children who count from the right edge of 108:1 will see 4 words of the Bismillah first unless they visually separate it onto its own line.

Proposed fix: Always render the Bismillah on its own distinct header line above verse 1 of 108 and 107 (with a thin divider), so children counting "word 1, word 2, word 3" start at [Arabic text not kept].
   
qr-g03-gemini-part1.pdf
+ 2

QR-G03-GEM-009

Severity: medium

Record ID: qr-g03.u1 through qr-g03.u8 (multiple-choice questions & hints)

Words at fault: Giveaway hints and trivially weak distractors (e.g., "Only when she is older than her teacher", "To hide a book", "Count the stars", "A garden story", "Run very fast", "Sleeping longer", "Winning a race").

Evidence: Many multiple-choice questions contain two absurd distractors and one obviously right option, making the unit checks feel too easy even for an 8-year-old and reducing genuine thinking/recall.

Proposed fix: Replace absurd distractors with plausible misconceptions that children actually hold (several of which are already listed in the "Likely mistakes" table on page 9!).
   
qr-g03-gemini-part1.pdf
+ 2

QR-G03-GEM-010

Severity: medium

Record ID: qr-g03.u1 through qr-g03.u8 (AI-generated images)

Words at fault: 17 AI-generated pictures listed on pages 321–336 (is-g03-prayer-mat, is-g03-book-stand, etc.).

Evidence: The pictures contain no people and no writing, which strictly satisfies the image policy. However, because no human has reviewed them yet, and several images are reused multiple times across unrelated lessons (e.g., is-g03-big-book appears in Units 1, 3, and 6; is-g03-crayons appears in Units 2, 6, and 8), a Grade 3 learner may find the visual variety flat and disengage.

Proposed fix: Have a human teacher review all 17 pictures before publication, and consider commissioning or generating a few more subject-specific illustrations (e.g., a ruler/notebook lending scene, a bird/water scene for thankfulness) to reduce repetition.
   
qr-g03-gemini-part3.pdf

QR-G03-GEM-011

Severity: low

Record ID: qr-g03.u4 check A (page 143)

Words at fault: "Zed says ys abundance only means lots of money."

Evidence: Typo: stray ys before abundance.

Proposed fix: Remove ys so it reads: "Zed says abundance only means lots of money."
   
qr-g03-gemini-part2.pdf

QR-G03-GEM-012

Severity: low

Record ID: qr-g03.u5.119 (page 165) & qr-g03.u8.129 (page 260)

Words at fault: "Lo! it is thy insulter (and not thou) who is without posterity."

Evidence: The 1930 Pickthall translation uses the word "posterity", which is well above a Grade 3 reading level. The lesson correctly paraphrases it as "the one cut off" and "their words would not last", which is great, though it never briefly defines "posterity".

Proposed fix: Add a quick one-line gloss in Lesson 19: "In this old English, 'without posterity' means having no one to carry on their name."
   
qr-g03-gemini-part2.pdf
+ 1

Grade 3 Teacher's Assessment Summary

Reading level: Mostly appropriate for ages 8–9, with short sentences and clear vocabulary boxes. The main reading-level friction comes from the 1930 Pickthall English (Lo!, thee, thou, thy, unto, belieth, repelleth, urgeth, posterity, woe), which is handled well through paraphrases but occasionally needs a quicker inline gloss.

Lesson length & pacing: 9–10 minutes per lesson (4 steps) is realistic for Grade 3 attention spans. The "Without a screen" activities at the end of each lesson are practical and engaging.

Scope check (Grade 2 → Grade 4): Starts well from Grade 2 concepts (right-to-left tracking, listening, al-Fatihah opening). Stops properly before Grade 4 topics (sukun, shaddah, al-Fil, Quraysh), except that the Arabic words chosen as examples in Unit 2 contain visible sukun and shaddah marks without telling children to skip them (see QR-G03-GEM-003).

Enjoyment & drop-off risk: Units 1, 4, 5, 6, 7, and 8 are warm, relatable, and concrete. Drop-off risk is highest in Units 2 and 3, where children are asked to hunt for tiny vowel marks in broken/garbled Arabic glyphs with no audio player. Fixing the Arabic font rendering and adding brief parent-facing recitation guidance are essential before any child tries this course.

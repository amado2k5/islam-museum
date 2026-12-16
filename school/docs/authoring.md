# Writing a unit: the authors' guide

This is the working guide for anyone, human or AI, who writes lessons for the Grade 6 course. The
checker (`tools/check.mjs`) enforces the mechanical rules. The judgement rules here are yours.

Two finished records show the pattern. Read both before you write:

- `content/courses/is-g06/lessons/l01.yaml` — a complete lesson.
- `content/courses/is-g06/units/u1.yaml` — a complete unit record (investigation, two checks, summary, handout).

The exact fields and length limits are in `src/lib/schema.mjs`. An unknown field is an error.

## 1. What a learner is like

An eleven-year-old, anywhere in the world, possibly new to the subject, possibly reading English
as a second language, possibly on a small phone, possibly alone. So:

- One question and one outcome per lesson. Short sentences. Concrete words first.
- At most three new terms per lesson. Define each once, in plain words, with a `gloss` block.
- 250 to 400 words of core reading (the checker counts story, text, source notes, examples and
  safety notes). Extra detail goes behind a `more` block.
- A learner may open any lesson first. Never write "as you learned last time". If an earlier idea
  is needed, restate it in one sentence.
- Never ask for anything personal: no names, families, health, home life, beliefs or feelings to
  type or share. Reflection happens privately, in the head or on paper.

## 2. Ids, numbers and file names

| Record | Id | File |
| --- | --- | --- |
| Unit N | `is-g06.uN` | `units/uN.yaml` |
| Lesson K (1 to 32, course-wide) in unit N | `is-g06.uN.lK` | `lessons/lKK.yaml` (two digits) |
| Lesson outcome | `is-g06.uN.oK` | inside the lesson |
| Recall prompts | `is-g06.uN.lK.r1`, `.r2` | inside the lesson |
| Investigation | `is-g06.uN.inv` | inside the unit |
| Check forms | `is-g06.uN.ca`, `is-g06.uN.cb`; items `.1` to `.5` | inside the unit |

Unit 2 holds lessons 5 to 8, unit 3 holds 9 to 12, and so on. `number` in a lesson is K.
A lesson `slug` is lower-case words with hyphens, unique in the course, and becomes the address
`/en/grades/6/islamic-studies/<slug>/`. It cannot be a name the course's own pages use (`explore`, `practice`,
`parents-and-teachers`, `answers`, `print`, `podcast`, `refreshers`, `exhibition`, `sources`, `offline`, `unit-N`).
In another course the ids carry that course's id in place of `is-g06`. A unit `slug` is always `unit-N`.

`title` is short and concrete, like a case file ("The missing box"). `question` is the lesson's
question from the syllabus (plan section 6), word for word, ending in a question mark.

Every record carries:

```yaml
updated: "2026-12-16"
review: { status: draft, authored_by: "AI draft (Claude Fable 5.2), 16 December 2026", human_review: none }
```

Never change `status` or `human_review`. Only a named human reviewer does that.

## 3. The shape of a lesson

Three to seven steps whose `minutes` add up to 15. The rhythm that works:

1. **Open** — a short fictional case and a *prediction* (`evidence: predict`) before any teaching.
2. **Read** — the source (`source` or `listen` block), each new term (`gloss`), a short
   explanation, and a **worked example** (`example` block: required).
3. **Try** — a *guided* task (`evidence: guided`): a `case` with branches, a `sort`, an `order`
   or a `choice`. Every branch and every option leads somewhere useful.
4. **Repair** — meet the likely mistake and fix it. A `safety` block when the topic touches harm.
5. **Somewhere new** — the *independent* task (`evidence: independent`): a `choice` in a fresh
   setting, with a `reason` follow-up where it fits and a `retry` that changes the example
   (required). This is the only task that counts as evidence of learning.

Each lesson also has exactly two `recall` prompts (question and model answer), a `paper` version
that needs no screen, and optionally one to three `explore` extensions.

### Questions and feedback

- Every option has its own `feedback` that explains *why*, in a calm voice. Never "Wrong". A
  wrong option earns a reason and an invitation to look again.
- `unsure` is what a learner sees after choosing "I am not sure yet" (the page adds that option
  itself: do not write one). Make it a thinking prompt, not the answer.
- `hint` is one nudge. It must not give the answer away.
- Write the best option wherever is natural. The build puts options, sorting items and ordering
  items into a fixed, mixed order, so position never gives an answer away. Use
  `keep_order: true` only when the options have a natural order.
- Wrong options must be plausible mistakes a real child makes, not jokes.
- One correct option, unless several responsible answers succeed (`multiple_ok: true`).
- Where recognised Muslim practice differs, do not test one form as the only right one.

## 4. Text rules (the checker enforces these)

- Plain text only. `*word*` is emphasis, `**word**` is strong, a blank line starts a paragraph,
  a line beginning `>` is a quotation. No markup, no web addresses.
- **No Arabic script, ever.** Qur'an text reaches the page only from the frozen snapshot through
  a `source` or `listen` block. Write Arabic words in simple Latin letters without special
  marks: Qur'an, surah, ayah, salah, wudu, zakat, sadaqah, Ka'bah, Makkah, Madinah, Hijrah,
  Ansar, Hajj, Jibril, Ibrahim, Isma'il, Musa, Yusuf, Khadijah, Aishah.
- **No typed honorifics.** Write exactly "Prophet Muhammad" and the page adds the honorific.
  Never write "the Prophet" on its own: name the prophet ("Prophet Musa", "Prophet Ibrahim").
- YAML: put any value that contains a colon followed by a space, a `#`, or quotation marks
  inside double quotes, and escape inner quotes as `\"`. An unquoted value keeps backslashes.

## 5. Sources: say only what the source says

- **Qur'an.** Cite only passages listed in `sources/quran.refs.yaml`. A `source` block shows
  the Arabic and Pickthall's 1930 English by itself. Read the English in
  `sources/quran.snapshot.json` before you write. Pickthall's English is old-fashioned, so
  `teach` restates the passage in plain words: "This verse tells…". Keep to what the passage
  says. `applies` says how the lesson uses it and where that use stops.
  Never put your own wording of a verse inside quotation marks.
- **Hadith.** Cite only reports in `sources/hadith.yaml`, as `h:<id>`. Write "A report in Sahih
  al-Bukhari (number N), narrated by X, says that…" and then the `about` line in your own words.
  No quotation marks around reported speech: no translation is reproduced.
- **History.** State only what a cited passage or report says, plus plain facts a general
  reference gives (a city's name, the order of two events). No invented dialogue, feelings,
  weather, distances or geography. Every date or historical fact that is not in a cited source
  goes into your hand-back list for a human to check.
- A lesson lists every source it shows under `sources`. Do not add new sources yourself. If the
  lesson needs one, say so in your hand-back.

## 6. Care and safeguards

- The course teaches from within mainstream Sunni Islam and says so. It explains ideas. It gives
  no personal rulings: for a question about your own situation, "ask a teacher or scholar you
  trust" (or a parent or trusted adult for anything about safety, health or home).
- Never judge what is in someone's heart, and never invite the learner to.
- No pictures or descriptions of the appearance of any prophet, angel or Companion. Fictional
  modern children are "a pupil", "your friend" or a short everyday name.
- No violence in detail, no battle play, no modern political groups or conflicts.
- Anything about a child being hurt, unsafe or frightened gets a `safety` block: tell a trusted
  adult straight away; you do not need proof.
- No real brands, apps, celebrities, countries' school systems or exam boards.
- A lesson never decides a real child's religious duty (for example whether *you* must fast).
  It explains the principle with fictional people and points to a trusted adult.

## 7. The unit record

- `question`, `intro`, the four lesson ids, the `likely_error` and its `repair` (from plan
  section 6), three to five `summary_points`, a `key_visual`, a printable `handout`.
- **Investigation** (20 minutes, two to five steps): ends in something made on paper, with a
  three-to-five-line `self_check` and a `paper` note. A learner who has done only lessons 1 and
  2 of the unit must be able to do the first fifteen minutes.
- **Checks A and B**: five items each. Kinds: one `recall`, one `meaning`, one `source`, two
  `apply`. Goals: each of the unit's four outcome ids once, and `transfer` once (a new setting
  aimed at the unit's likely error). B covers the same ground as A with different examples.
  Every item has a `rationale` (what it shows and which lesson taught it). Items are `choice`,
  `sort` or `order` blocks with full feedback.

## 8. Pictures

One file per unit: `assets/register.d/uN.yaml` (same fields as `assets/register.yaml`), with the
drawings in `assets/art/`. Each unit needs its key visual and may add one more diagram.
A picture id is used once across the whole register, for every course.

- SVG only, with a `viewBox`. No `id`, no `style` attribute, no `<style>`, no script, no
  `<image>`, no outside link. Short Latin labels in `<text>` are fine.
- Colours: ink `#1b2430`, paper `#fdfaf3`, teal `#0b6b63` and `#2f8a80`, gold `#b8862b` and
  `#e9b949`, sand `#cdbd9d`, line `#d9d2c0`. Shapes must still read in black and white.
- Objects, places and diagrams only. No people or animals.
- A diagram that could be mistaken for a real map or a ruling says so in its `caption`
  ("A teaching diagram. Not to scale.").
- `alt_before` describes the picture. `text_equivalent` lists the same clues as sentences, so a
  learner who cannot see the picture can still do the task. `misconception` names the wrong
  idea the picture could give.

## 9. Before you hand back

Run `SCHOOL_PARTIAL=1 node tools/check.mjs` from `school/` and clear every error that names one
of your files. Then list, for the reviewer:

1. the files you wrote;
2. every fact, date or claim that is not word for word in a cited source;
3. anything in the syllabus you could not do with the sources available, and what you did instead.

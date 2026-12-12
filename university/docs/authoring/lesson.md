# Writing a lesson

A lesson is one Markdown file, `curriculum/courses/<CODE>/lessons/<MM>-<LL>.en.md` (module and lesson number, two
digits each, for example `03-02.en.md`). It is the whole of what the learner studies for that sitting. There is no
teacher, no textbook to buy and nowhere else to go: if the learner needs it to meet the objectives, it is on the page.

Read the model first: `curriculum/courses/ISL101/lessons/01-01.en.md`. Check your work with
`node tools/check-lesson.mjs <CODE>` (all lessons of a course) or `node tools/check-lesson.mjs <CODE> 03-02`.
A lesson counts as **drafted** when the checker prints `ok`: its structure and the rules a program can see are met. That is all `ok` means. The checker cannot tell whether a statement is true, a source is quoted fairly or an exercise teaches what it should, so a drafted lesson is not a finished one. A drafted lesson reaches the release build by one of two paths. It is **approved** when qualified human reviewers have approved that exact text in the approval registry (`docs/authoring/review.md`). Or, since the founder's decision of 10 December 2026 (decision 11), its whole course is **released after AI review**: ChatGPT reviews the course's English text, the authorised AI named in the course record checks every finding against the sources, fixes or rejects it with a reason and signs the course off, and the course is released with no human approval required (`review.status: released`, `human_review: none`; procedure in `docs/authoring/ai-review.md`). An AI release is not an approval in the registry, and the lesson must still say that no scholar has reviewed it. Never weaken the checker, and never describe a drafted lesson as ready, finished or reviewed.

## Who you are writing for

One adult, alone, with no one to ask. They are intelligent and willing and they do not know this subject yet. Write
the way the best teacher you ever had spoke: plain words, one idea at a time, an example for every idea, a reason
for every rule. Address the learner as "you". Do not summarise a topic; teach it. A paragraph that says a thing
exists without teaching it ("scholars developed many classifications") must be replaced by the thing itself.

## The frontmatter

```yaml
---
course: ISL101
module: 1
lesson: 1
title: "What the word islam means and how it is used"   # exactly the English title in course.yaml
minutes: 70                                             # exactly the minutes in course.yaml
sources:
  - { id: lane, kind: reference, cite: "Edward William Lane (d. 1876), An Arabic-English Lexicon, entry s-l-m" }
  - { id: hodgson, kind: secondary, cite: "Marshall G. S. Hodgson, The Venture of Islam, vol. 1, introduction" }
review: { status: draft, authored_by: "AI draft (Claude), 2026-12-09" }
---
```

`sources` lists the works this lesson actually rests on: at least two, real, and cited as fully as you are certain
of. Prefer works from the course's own reading list. Cite a source in the text by its id in square brackets,
like `[lane]`; the page turns it into a link to the source list.

## The sections, in this order

Every lesson has these second-level headings, spelled exactly so, in this order:

1. `## Why this matters`  A concrete question, scene or problem, 80 to 200 words. No preamble.
2. `## Before you start`  What the learner must already know, and one to three quick retrieval exercises on it
   (from earlier lessons of this course, or of a prerequisite course). In the first lesson of a course with no
   prerequisite, ask what the learner already believes about the topic, and return to it at the end.
3. `## Learn`  The teaching. Three to six third-level sections (`###`), each a step toward the objectives, each
   with at least one example. Put a short check exercise inside the teaching wherever a learner could have drifted.
   Use tables for comparisons, and the visual blocks below where a picture teaches better than a paragraph.
4. `## Read the source`  A primary text, given in full on the page in a `passage` block, then read with the learner:
   what it says, how it is built, what it does and does not establish. Required when the lesson's kind is `lesson`
   or `reading` and the course has primary texts; otherwise write `## Read the source` with a documented example
   or a real dataset, object or case instead.
5. `## Worked example`  One task of the kind the objectives name, done step by step with the reasoning shown.
6. `## Your turn`  At least four exercises, easier to harder, the last one asking the learner to produce something.
7. `## Common mistakes`  Two to four mistakes learners really make here, each with its correction.
8. `## Summary`  Five to eight bullet points: the whole lesson, rebuilt from memory cues.
9. `## Review cards`  One `cards` block with six to twelve question-and-answer cards for spaced review.
10. `## Going further`  Optional. Two to four works from the course reading list with a line on what each adds.
    Nothing here is required to meet the objectives.

## Length

The prose (everything outside the fenced blocks) must be at least twenty words for each minute of the lesson: a
70 minute lesson has at least 1,400 words and usually 1,800 to 2,600. Exercises, passages and cards come on top.
Do not pad: length comes from examples, explanations and worked cases, never from repetition.

## Blocks

Blocks are fenced code blocks whose language is the block name and whose content is YAML. Quote every string
that contains a colon, a quote mark or a hash.

### exercise

Every exercise has `id` (unique in the lesson, like `q1`), `type`, `prompt` and `explain` (feedback shown after
the learner answers: say why the right answer is right; this is teaching, not a verdict). Eight types:

````markdown
```exercise
id: q1
type: choice
prompt: "Which of these names a discipline and not a book?"
options:
  - { text: "Usul al-fiqh", correct: true }
  - { text: "The Muwatta", why: "The Muwatta is a book, compiled by Malik." }
  - { text: "The Risala", why: "The Risala is a book, by al-Shafi'i, about usul al-fiqh." }
explain: "Usul al-fiqh is the discipline that studies how rulings are derived. The other two are works."
```
````

- `choice`: three to six `options`; mark the right ones `correct: true`; give each wrong one a `why`. Add
  `multiple: true` when more than one is correct.
- `match`: `pairs`, a list of `{ left, right }` (three to eight pairs).
- `order`: `items`, written in the correct order (three to eight); the page shuffles them.
- `cloze`: `text` with gaps in double braces, `"The chain is the {{isnad}} and the wording is the {{matn}}."`.
  Alternatives are separated by a bar: `{{isnad|sanad}}`. Give `bank` (a list of words, including wrong ones) to
  let the learner choose; leave it out to make them type.
- `numeric`: `answer` (a number, or an exact fraction as a string like `"1/6"`), optional `tolerance` and `unit`,
  and `steps`, the worked solution as a list of strings.
- `classify`: `categories` (two to five) and `items`, each `{ text, category, why }`.
- `label`: `labels` and `segments`, each `{ text, label }`: the learner labels each part of a text in order (the
  chain and the text of a report, the parts of an Arabic sentence, the premises and conclusion of an argument).
  Add `dir: rtl` when the segments are Arabic.
- `respond`: a written answer the learner checks against a list. `min_words`, `rubric` (three to six things a
  good answer does) and `model` (a model answer of 60 to 200 words). No `explain` needed.

Use at least three different types in a lesson. Ask for understanding, not for the recall of a sentence: a good
wrong option is a real misconception. Never ask anything the lesson has not taught.

### passage

A primary text shown on the page. Three kinds:

````markdown
```passage
quran: "2:255"
```

```passage
quran: "96:1-5"
note: "The first verses revealed, according to the report of 'A'isha in al-Bukhari."
```

```passage
cite: "al-Nawawi (d. 676/1277), The Forty, no. 1; al-Bukhari no. 1, Muslim no. 1907"
ar: "إنما الأعمال بالنيات"
en: "Actions are only by intentions."
translation: "Course translation"
```
````

- **The Qur'an is never typed.** Give only the reference. The site inserts the Arabic from a frozen copy of the
  Tanzil text and the Pickthall translation (1930, public domain), and labels both. To quote a verse inside a
  sentence write `[[quran:2:255]]`; do not type its Arabic or copy a modern translation.
- For any other text give `cite`, and `en` (and `ar` when you are certain of the Arabic wording; classical texts
  are in the public domain). `translation` says whose English it is: `"Course translation"` when it is your own
  plain rendering, or the name of a translator whose work is in the public domain. Never reproduce a modern
  copyrighted translation; translate plainly yourself. If you are not certain of the exact Arabic wording of a
  text, leave `ar` out and give a careful paraphrase with `paraphrase: true`.
- A hadith is always cited with its collection, and where you report a grading you name the scholar who gave it.
- **Verified wording.** The museum's graph holds the Arabic text of many hadith and other classical passages.
  Find one with `node tools/passage.mjs find <words>` (Arabic or English words; try `find arbaun` for the Forty of
  al-Nawawi) and quote it by adding `museum: "passage/arbaun-01"` to the block: the site then inserts the Arabic
  from the record, and you give only `cite`, `en` and `translation`. Prefer the records of the hadith collections
  (`arbaun-`, `bukhari-api-`, `muslim-api-`, `abudawud-api-`, `tirmidhi-api-`, `nasai-api-`, `ibnmajah-api-`,
  `muwatta-`); records whose label says "scan volume" are machine-read pages with errors and must not be quoted.
  `node tools/passage.mjs quran 2:255` prints the Pickthall translation the site will show, so that you can
  discuss its wording accurately.

### cards

````markdown
```cards
- q: "What is the isnad of a report?"
  a: "The chain of people who passed it on, from the compiler back to the source."
```
````

### timeline, chain, compare

Pictures made from data. Use them where they teach.

````markdown
```timeline
title: "The compilers of the six books"
items:
  - { year: 256, ce: 870, label: "al-Bukhari dies" }
  - { year: 261, ce: 875, label: "Muslim dies" }
```

```chain
title: "The chain of the first report in al-Bukhari"
links: ["al-Bukhari", "al-Humaydi", "Sufyan", "Yahya ibn Sa'id", "Muhammad ibn Ibrahim", "'Alqama", "'Umar", "the Prophet"]
```

```compare
title: "Two senses of the word sunna"
columns: ["Jurists", "Hadith scholars"]
rows:
  - { label: "Meaning", cells: ["A recommended act", "Everything reported from the Prophet"] }
```
````

### Callouts

A blockquote that begins with a bold label is drawn as a callout: `> **Key idea.** ...`, `> **Careful.** ...`,
`> **Definition.** ...`, `> **Example.** ...`, `> **In Arabic.** ...`.

## Rules that are not negotiable

1. **Real sources, real facts.** State nothing you are not sure of. Give dates as `d. 505/1111`. Where scholars
   disagree, say who says what; where the evidence is thin, say so. Never invent a quotation, a report, a
   reference number, a statistic or a web address. No links to other websites in the body.
2. **Never type the Qur'an**, in Arabic or in a modern translation. Use `passage` blocks and `[[quran:S:A]]`.
3. **No honorifics** after any name. The site adds them.
4. **Describe and attribute; never rule.** No lesson issues a fatwa, grades a hadith on its own authority, ranks
   the schools of law or the Sunni theological traditions, or judges anyone's faith. Law lessons use plainly
   fictional people and cases. Other religions and other Muslim traditions are described in terms their own
   adherents would accept.
5. **Nothing from or sympathetic to violent extremist organisations.**
6. **Plain writing.** Short sentences. No em dashes. No marketing words. Transliterate Arabic terms simply
   (`hadith`, `'ilm`, `fiqh`), give the Arabic script beside a term the first time it appears, and explain every
   term before you use it.
7. **Honest status.** The frontmatter says `draft` until the course is released; the release script, not the author, sets the `review` block. Do not claim review, authority or certainty you do not have.

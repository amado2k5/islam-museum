# Brief for an agent writing one module of lessons

Used by the Year 2 authoring session (10 December 2026) to hand one module (four lessons) to a helper agent. The prompt
names the course code `<CODE>`, the module number `<M>` and the prerequisite course; everything else is here.

Do not commit, push, translate, build or touch any file other than the four lesson files. Never run or wait for the
test suite, a build or CI (founder, 10 December 2026): the only check you run is the lesson checker below, which takes
seconds.

Working folder: the `university/` folder of the worktree named in the prompt; run every command from there.

## Files

`curriculum/courses/<CODE>/lessons/<MM>-01.en.md` to `<MM>-04.en.md` (module number two digits). Everything about
them is in `curriculum/courses/<CODE>/course.yaml`: read the whole file (description, outcomes, readings, terms,
scope notes, assessment) and module `<M>`'s title, summary, practice, primary source and each lesson's title, kind,
minutes and objectives. Title and minutes in each frontmatter must match course.yaml exactly.

## Read first

1. `docs/authoring/lesson.md`, the whole lesson spec (frontmatter, the ten sections in order, the blocks the checker
   allows, rules per lesson kind).
2. The lessons already written in this course (at least the previous module in full; skim the Summary sections of the
   rest). For module 1 of a course, two or three lessons of the prerequisite course instead. Match shape, voice, source
   ids and citation style. Prose roughly 2,000–2,700 words as the checker counts it. "Before you start" draws on earlier
   lessons; do not reteach them; leave later modules' topics to them; never contradict a figure or position an earlier
   lesson of the course gives.
3. `../AGENTS.md` prose rules: no honorifics typed (no ﷺ, صلى الله عليه وسلم, عليه السلام, رضي الله عنه, رحمه الله);
   never type Qur'an text (cite by sura:verse; no ﴿ ﴾); wrap every parenthetical containing Arabic script as ⁦(…)⁩
   with the real U+2066/U+2069 characters; describe, never prescribe; Sunni frame first, other views labelled before
   they are stated; no rulings for real persons; fictional people only in cases; nothing about the blocked
   organisations listed there.

## Sources and accuracy

Cite the course's own readings where you can, and works you are certain exist, as fully as you are sure of. Hadith
passages: prefer reports the museum already holds (`node tools/passage.mjs`, or grep `../data/passage/`) and give a
collection and number only when sure. Never invent a number, page, date or quotation; mark a paraphrase as paraphrase.
State a scholar's or school's position only when confident; otherwise attribute cautiously to a reference work or
leave it out.

Frontmatter review line: `review: { status: draft, authored_by: "AI draft (Claude), <today>" }`

## Checking

Write one lesson at a time; after each run `node tools/check-lesson.mjs <CODE> <MM>-0N` and fix until it prints `ok`.
At the end run `node tools/check-lesson.mjs <CODE>`.

## Report

Briefly: the checker's last lines, prose word counts, and anything hedged or left out because you were unsure.

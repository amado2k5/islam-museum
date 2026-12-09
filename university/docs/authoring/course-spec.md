# Writing a course specification

A course specification is one file, `curriculum/courses/<CODE>/course.yaml`. It is the syllabus the visitor reads
before starting, the outline the lesson authors write from, and the data the explorer draws. Read
`curriculum/courses/ISL101/course.yaml` first: it is the model, and it passes the checker.

Check your work with `node tools/check-course.mjs <CODE>` (run from the `university/` folder). A file is finished
when the checker prints `ok`. Fix every error it reports; never weaken the checker.

## What a course is

Eighty hours of real study for one adult learner working alone, with no teacher to ask. Twelve modules is the
target (ten to fourteen allowed), each about six hours: three to six lessons of 30 to 180 minutes, plus a practice
set. Add the authentic assignment and the final assessment and the minutes must come to exactly 4,800 (80 hours): the checker allows no slack, because every total on the site is summed from these figures.
The checker adds them up.

A course is not a survey. Each module must teach something a learner can then do, and each lesson's objectives
must be things you could test: "Parse a nominal sentence of three words", not "Understand nominal sentences".

## The fields

Follow the model for the exact shape. In brief:

- `id`, `kind` (`core`, `capstone`, `elective` or `bridge`), `year`, `semester`, `hours`, `requires`, `concurrent`.
  For a core course these must equal `curriculum/programme.yaml`; the checker compares them. An elective also has
  `track` (the id in `curriculum/tracks.yaml`) and `elective_index` (1 to 4), sits in semester 8, 9, 9 or 10
  (year 4, 5, 5, 5), and lists its own `requires`: the core courses it really needs, and the earlier electives of
  its track where it builds on them. Name real course codes, never the slots SP401 to SP503.
- `title` and `short`, in English and Arabic. `domain` is one id from `curriculum/domains.yaml`; `domains` may add
  others.
- `description.en` (90 to 230 words): what the learner will meet and do, in order. `why.en`: what this course
  builds toward, naming the later courses or the specialization it serves.
- `outcomes`: six to ten, ids `<CODE>.O1` and up, each with a `level` (`remember`, `understand`, `apply`,
  `analyze`, `evaluate`, `create`) and a measurable sentence. At least three levels, at least one of the top three.
  The first outcome should carry the principal outcome given for the course in `docs/authoring/course-table.md`.
- `modules`: each with `n`, a title in English and Arabic, `summary.en` (30 to 130 words), the `outcomes` it serves,
  `practice.en` (what the practice set makes the learner do) with `practice_minutes`, and its `lessons`. Where the
  module has one, `primary_source.en` names the text read and what the learner does with it. Every course needs at
  least one, unless the course truly has no primary text (then give `primary_source_not_applicable: <reason>`).
- `lessons`: `n`, `kind` (`lesson`, `reading`, `workshop`, `lab`, `seminar`, `review`, `project`), `minutes`,
  a title in English and Arabic, and two to four `objectives`.
- `readings`: eight to twenty-two. `kind` is `primary`, `secondary` or `reference`. `access` says how a learner gets
  it: `onsite` (the lessons reproduce what is needed), `public-domain`, `open` (openly licensed), `library`,
  `purchase`. At least two primary texts.
- `terms`: fifteen to forty key terms with a short English gloss, and the Arabic where the term is Arabic.
- `assessment`: `formative`, the `authentic` assignment (title, `minutes`, a brief of at least sixty words, a rubric
  of at least three criteria with exactly four level descriptors each, weakest first), and the `final` assessment
  (`minutes`, description, and a `blueprint` that gives every outcome a `weight`, summing to 100, and a `demand`).
  The authentic assignment should be the one named for the course in the course table, made concrete.
- `labs`: ids of the interactive labs the course uses, from this list, or `[]`:
  `source-comparison`, `evidence-inspector`, `quran-word-explorer`, `tafsir-comparison`, `hadith-chain-explorer`,
  `narrator-identity`, `fiqh-comparison`, `argument-map`, `inheritance-calculator`, `arabic-script`,
  `arabic-parsing`, `translation-workshop`, `rhetoric-annotation`, `timeline-atlas`, `intellectual-lineage`,
  `geometric-design`, `science-lab`, `artifact-inspection`, `manuscript-workspace`, `research-graph`,
  `logic-lab`, `historical-economics`, `ethical-case-studio`, `teaching-studio`, `review-studio`.
- `scope_notes.en`: the boundaries. Say plainly what the course does not do (see below).
- `review`: always `status: draft`, with `authored_by` and `needs: [subject, pedagogy]`.

## Rules that are not negotiable

1. **Real sources only.** Cite only works you are certain exist, with the author, the title and, for a classical
   author, the death date in the form `(d. 505/1111)`. For modern books give publisher and year only when you are
   sure of them; otherwise leave them out. Never invent a title, an author, a page, an edition or a web address.
   Leave `url` out unless you are certain of the exact address. A shorter honest list beats a longer doubtful one.
2. **Never type the Qur'an.** No verse of the Qur'an in Arabic appears in any file you write. Refer to verses by
   number ("Qur'an 2:255"); the site shows the text from a frozen copy.
3. **No honorifics.** Do not type salutations or their symbols after any name; the site adds them where it should.
4. **Describe, attribute, do not rule.** This programme is Sunni in its centre and fair to everyone else. Present
   the four Sunni schools of law and the Athari, Ash'ari and Maturidi traditions in their own words and never rank
   them. Label other Muslim traditions accurately. No course issues a fatwa, grades a hadith on its own authority,
   certifies recitation, counsels, gives financial or medical advice, or grades anyone's faith or piety. Law courses
   use plainly fictional cases. Say so in `scope_notes`.
5. **No violent extremist material.** Nothing by, from or sympathetic to a listed terrorist organisation or its
   media, in any field.
6. **Plain writing.** Short sentences. Direct instruction. No marketing words, no em dashes, no filler. Write
   dates as `505/1111` (Hijri/Common Era) or `d. 505/1111`. In Arabic strings do not use parentheses.
7. **Honest status.** Every specification is a draft written by an AI and not yet reviewed by a qualified scholar.
   Do not claim otherwise anywhere.

## Sequencing, so the courses fit together

- Arabic is the spine. ARB101 to ARB401 take a learner from the alphabet to independent reading of classical
  prose. A course in year 3 or later may assume the Arabic of the courses it requires and should read primary
  texts in Arabic with support; a year 1 course cannot.
- Teach the concrete before the theory about it: rulings before legal theory, reports before the terminology of
  reports, texts before the classification of texts.
- Logic (LOG201) comes before theology II, legal theory and rhetoric, which use its vocabulary.
- The classical primers are the natural backbone of many courses (for example the Ajurrumiyya in Arabic, the
  Forty of al-Nawawi and the Bayquniyya in hadith, the Waraqat in legal theory, a short creed text in theology,
  a primer of each school in fiqh). Use them as readings where they fit; they are in the public domain.
- Do not repeat another course's modules. Where two courses touch (for example QUR201 and HAD201 on abrogation),
  say in the module summary which side this course takes.

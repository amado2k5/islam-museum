# Translating lessons and course texts through Microsoft Word

Founder's instruction, 10 December 2026: the lessons and course texts are translated into Arabic, Urdu, French, Spanish, Turkish and Indonesian by building Word documents and using Word's own Translate Document (Microsoft Translator), in the way the museum's prose was translated (`docs/engineering/63-translation-by-document-files.md`). No model runs for the translation itself, and no tokens are spent on it: a script builds the files, Word translates them (on the Mac, unattended; on Windows, an agent drives Word by computer use), and the script imports the result with checks.

What this produces is **machine translation, checked by script against its English source, not read by a person.** Every translated file says so (`read_by_human: false`), keeps `review.status: draft`, and its page shows a notice that the English lesson is the reference.

One tool does it: `tools/translate-word.mjs`. Two tools were first written in parallel on 10 December 2026, one on each machine (`translate-word.mjs` on the Mac, `translate-docx.mjs` on Windows); they were made one the same day. The history is at the end of this page.

## Where it stands (10 December 2026)

`node tools/translate-word.mjs status` gives the live figures. On the day the tools were made one:

- Arabic: 592 of the written lessons and the long texts of all 102 course outlines, made on the Mac.
- Urdu, French, Spanish, Turkish, Indonesian: HAD101 (48 lessons each), made on Windows.
- `check`: 832 lesson translations; 433 pass every check; 399 Arabic files made before these checks existed fail them and are listed in `tools/translation-baseline.tsv` (below); none is stale.

## The file a translation lives in

A lesson's translation is `curriculum/courses/<COURSE>/lessons/<id>.<lang>.md`, beside `<id>.en.md`. `tools/lib/curriculum.mjs` reads it into `l.tr[lang]` and the lesson page renders it in place of the English for that language, with `lang` and `dir` set on the article. It is the English file with the readable text translated and nothing else changed:

- the frontmatter is the English one, byte for byte, plus one block:
  ```yaml
  translation:
    lang: ur
    from: en
    source: "curriculum/courses/HAD101/lessons/01-01.en.md"
    source_sha256: <the SHA-256 of the English it was made from>
    engine: "Microsoft Word for Windows, Translate Document (Microsoft Translator)"
    run: "oie-ur-001"          # the Word file it came from, when known
    date: "2026-12-10"
    read_by_human: false
  ```
- the `##` section headings and the callout labels (`> **Key idea.**`) stay in English: they are keys, and the page shows the headings in the reader's language and styles the callouts by them;
- in the fenced blocks, only readable fields are translated (card faces, passage `en`, timeline labels, exercise prompts, options, explanations, model answers, categories and their items). Ids, types, answers, numbers, dates, `quran:` and `museum:` references, citations, source ids and every Arabic string stay as they are;
- Qur'an text is never translated or typed: passages are `quran: "s:v"` references and the site shows the Tanzil text. Inline `[[quran:S:A]]` links and `[source]` citations are never sent and come back untouched;
- for Arabic, a passage that has its own Arabic (`ar:` or a `museum:` passage) keeps the English `en` unchanged, so a hadith is never back-translated into Arabic words that would pass for the report's own wording.

A course's long texts (description, why, outcomes, module summaries, objectives, reading notes, glossary, assessment and rubric) go to `curriculum/courses/<CODE>/i18n/<lang>.yaml`, keyed as `specTexts()` names them; `applySpecTr()` in `tools/lib/curriculum.mjs` lays them over the course for that language. A language already written in `course.yaml` itself is never overwritten.

## The round

1. **Build.** `node tools/translate-word.mjs build --lang ur [--n 1] [--codes HAD101]` takes, in course order, every written lesson that has no translation in that language yet (and every course whose long texts lack it), leaving out lessons changed and not yet committed, and writes `oie-ur-001-en.docx` and its map `oie-ur-001.json` to `$OIE_WORD_DIR` (default `~/Documents/oie-word`), up to `--chars` (250,000) characters. `--only lessons|specs` narrows it; `--stale` also takes lessons whose English changed since their translation; `--known` takes those listed in the baseline; `--retry` takes records that failed before; `--released` keeps only the courses released after the AI review (`review.status: released` in `course.yaml`; a course is released only whole), so lessons still in review, whose English will change, are not translated yet.

   Each stretch of text (a paragraph or list item, a table cell, a card face, an exercise prompt or option) is one Word paragraph, with bold and italic as Word formatting. A cloze is sent both whole, with its gaps underlined so Word sees the sentence, and cut at its gaps, with the answers and the bank. Each record opens with a marker paragraph `#### n ####` and the file ends with `#### 0 ####`. For Arabic, the course's glossary terms and the books the courses name are put in Arabic in the text sent (Word garbles transliterations into Arabic: *fard* came back «فارد»).
2. **Translate in Word** (below), saving Word's copy as `oie-ur-001-ur.docx` beside it.
3. **Import.** `node tools/translate-word.mjs import --lang ur --map <work>/oie-ur-001.json --docx <work>/oie-ur-001-ur.docx` splits the file at the markers (Arabic-Indic digits included), checks each record has as many paragraphs as were sent and that its English has not changed, and rebuilds each lesson from the English with the same walk that built the file. Then it cleans the result, applies the fixed Arabic corrections, adds the `translation` block and runs every check below. A stretch in which Word produced a run of Qur'anic words or a forbidden term is put back in English and the import says so. A record that fails is not written; the reason is printed and appended to `failed-<lang>.txt` in the work folder, and the command exits 2.
4. **Check.** `node tools/translate-word.mjs check [--codes HAD101] [--lang ur]` checks every translation on disk; `npm test` runs it too (`test/translation.test.ts`), with a round trip of every translated lesson's English through a Word file and back.

## The checks

A lesson's translation is written, and passes `check`, only if:

- the frontmatter, less the `translation` block, equals the English, and the block says `from: en`, `read_by_human: false` and names its source, hash, engine and date;
- the section headings and the body's skeleton are the same. The skeleton is every heading, list, table, callout, block and citation, with the text replaced by a mark;
- each block keeps its kind, ids, answers, correct marks, category membership, dates and references;
- a cloze has as many gaps as the English, and its bank lost nothing and gained no duplicates;
- the exercise rules of the lesson checker hold, less the minimum word counts, which are measured in English words;
- no more than 15% of the longer English sentences come back untranslated, and an Arabic or Urdu file is in Arabic script;
- there is no honorific, no ﴿ ﴾ and no run of five words that matches the Qur'an (`typedQuran`);
- the museum's forbidden terms are absent, and the blocked-organisation scan of the museum (`scripts/research/blocked_scan.ts`) finds nothing.

A translation whose English has changed since it was made (the hash no longer matches) is **stale**: `check` and `status` report it, and `build --stale` translates it again. It does not fail the tests, so that a writer editing an English lesson is never blocked by the translations that follow it.

**The baseline.** The Arabic made on the Mac before these checks existed stays published (the golden-set rule), but 399 of its 592 files fail them. In 396 the structure differs, mostly a translated callout label (which loses its styling) or a comma moved against a citation. 18 have an exercise that came back broken: two bank entries alike, two sides of a match alike, or an item moved to another category. They are listed with their first problem in `tools/translation-baseline.tsv`; `check --verbose` lists them all. `check` fails on any problem not on the list. The list only shrinks: `build --lang ar --known` sends them through again, and a line is removed once its new file passes.

## In Word on the Mac: unattended

`sh tools/word-auto.sh <lang> [first n]`, run from `university/`, loops build, open in Word, Tools > Translate > Translate Document, save Word's copy, import, until nothing is left. Choose From: English and To: the language once by hand in Word's Translator panel first; it keeps them. Word must stay in front. To stop: `touch ~/Documents/oie-word/STOP`. Nothing is committed by the script.

Options for `build` go in `BUILD_FLAGS` and apply to every file of the run, not only the first. To translate the released courses again where their English has changed since (the ChatGPT review rounds of 10 to 12 December revised the English of every lesson already translated), and to add the released lessons not yet translated:

```
BUILD_FLAGS="--stale --released" sh tools/word-auto.sh ar
```

Then `node tools/translate-word.mjs check --lang ar` lists what still fails. The course texts in `i18n/<lang>.yaml` are built only where a key is missing: an edit to a course's English texts does not send them through again.

## In Word on Windows: by computer use

Measured with Word for Microsoft 365 on Windows 11.

1. Open the English file (`Ctrl+O`, Browse, type the full path, Enter).
2. Review, Translate, Translate Document. The Translator pane opens on the right. With "Always translate to this language" ticked, opening it on a new document translates at once into the last language used; that copy is good, save it under that language.
3. Choose the target in the pane's "To" box and press Translate. Word opens the translation in a new window after 20 to 30 seconds.
4. In the new window, `F12`, select the name, type the full path, check the name field before Enter (it once received stale clipboard text), Enter, then `Ctrl+W`.
5. Back in the English window, dismiss "Translation complete" (click OK, then press Space) and repeat from step 3. Close the English with `Ctrl+W`: if Word asks to save it, something was typed into it, so answer Don't Save and find out what.

The pane is a web view and is fussy. Single clicks are often ignored: a double click works on the "To" box, on a language in its list and on the Translate button. Typing a language name to filter the list worked for the first files and later stopped reaching the pane at all; scrolling the open list with the mouse wheel (about seven languages per scroll) and double-clicking the language always works. Check the "To" box with a zoom before pressing Translate, because a press with the wrong language still makes a whole file.

## What comes back from Word

- **Underlines are lost**, almost all of them in Arabic and a few in other languages, so a cloze's gaps cannot be found in the whole sentence; the import then uses the cut form and says so in a note.
- **Honorifics are added.** Urdu adds «صلی اللہ علیہ وسلم» after almost every mention of the Prophet, sometimes with doubled spaces or direction marks inside; Arabic and the other languages add theirs less often. They are removed (whitespace-tolerant, repeated until nothing changes): honorifics are never typed (decision 5, item 6).
- **Quotations can come back as Qur'an.** The testimony "that there is no god but God" in a hadith wording comes back in Arabic as «أنه لا إله إلا الله», five words that are also in 47:19. The import keeps that stretch in English rather than type words that match the Qur'an; whether the testimony formula should be an allowed exception of `typedQuran` is a decision for the founder.
- Leading spaces, doubled spaces, a space before punctuation, em dashes and empty parentheses are cleaned; Arabic-script parentheticals are wrapped as `⁦(…)⁩`. In Arabic, "school" comes back as «مدرسة» where a madhhab is meant and "course" as «الدورة»; fixed corrections put «مذهب» and «المقرر» (`polish` applies them to files already imported).
- Names in transliteration are translated badly, mostly into Arabic (al-Suyuti comes back «السيوتي», *Taqrib* as «تكبير»; "report" is sometimes «تقرير» rather than «حديث»). The glossary catches some; the checks cannot see the rest. It is the main reason these files need a reader before they are anything more than drafts.

## Arabic with a local model (12 December 2026)

Founder's instruction, 12 December 2026: the Arabic of the lessons is translated again with Gemma 4 26B (`gemma4:26b`) in Ollama on the founder's computer, the model stored on the microSD (`OLLAMA_MODELS=/Volumes/exmicroSD/ollama-models`). On HAD101 lesson 2.3, ChatGPT scored this model's Arabic 7.6/10 and Word's 3/10. Word stays the engine for the other languages.

`tools/translate-local.mjs` walks each lesson with the same `transform()` as Word, so only stretches of prose reach the model, in batches of about 3,000 characters as a JSON object of numbered strings, with the course and lesson title and the course glossary (whole-word matches only). Bold, italic and cloze gaps travel as `**`, `*` and `{{ }}`. What comes back goes through `finishLesson()` in `translate-word.mjs`, the same code as the Word import: the fixed Arabic corrections, honorifics removed, Arabic parentheses isolated, the translation frontmatter (`engine: "Gemma 4 26B (gemma4:26b) through Ollama, on the founder's computer"`), `checkTranslation()` with no baseline, and the blocked-organisation scan. A stretch that does not come back right is sent again alone, twice; a lesson that still fails keeps the translation it had and is listed in `~/Documents/oie-local/failed-local-ar.txt`.

    node tools/translate-local.mjs --existing --resume --hosts http://127.0.0.1:11435 --workers 2

The prompt names the slips seen in the first tests: «مراتب الدين» for the dimensions of the religion, never «الدين» for law, case after prepositions («عن أبي داود», «بالشهادتين»), "report" as «حديث» never «تقرير», transliterations in Arabic script, measures kept as they are (a mudd is never a صاع), nothing shortened.

**Speed** (six HAD101 lessons, M4 Max, 128 GB; the French Word run going at the same time kept its pace of about one file a minute):

| Set-up | Time | Lessons an hour |
|---|---|---|
| One server, one request at a time | 485 s | 44 |
| One server, `OLLAMA_NUM_PARALLEL=2`, two workers | 284 s | 76 |
| One server, `OLLAMA_NUM_PARALLEL=3`, three workers | 332 s | 65 |
| Two servers on two ports, one copy each (15.9 GB each) | 363 s | 60 |

Two copies of the model fit without swapping, but they share one GPU and were slower than one copy answering two requests.

**Quality, checked by a second pass with Claude on three lessons:** the share of stretches that stood as the model wrote them was 76% (HAD101 2.3), 81% (FIQ201 3.2) and 90% (SCI301 3.2, after the glossary fix; 63% before it, when a substring match sent `mal = المال` and the model wrote «كعب» and «مال» for square and root). What the second pass corrected: terms rendered differently from one batch to the next, Latin transliterations left in, and some errors of fact a check cannot see (a mudd given as a صاع in an exercise, "make-up" as «مساحيق التجميل», the ransom called «الكفارة»). Above the founder's 75% threshold, the other lessons are not given the second pass.

**A trap.** `check` reports a lesson listed in `translation-baseline.tsv` as a known problem whatever is now wrong with it; a hand edit of such a lesson must be checked with `checkTranslation()` directly.

## Decisions

- **English is the source for every language**, Turkish and Indonesian included. The museum translates Turkish and Indonesian from Arabic (`docs/language.md`) because its prose is written in Arabic first; the university's lessons are written in English, and a pivot through a machine Arabic would add a second machine step.
- **Translated from draft English.** Decision 5, item 8, says lesson translation should start from reviewed English; the founder asked for it now. Every translation records the hash of its English, so a reviewed English text can be translated again in one round and the stale ones found by `check`.
- **Not in the release target's claims.** The files are drafts like the English: nothing here says a person has read them.

## Measurements

On Windows, HAD101 (48 lessons) took four Word files of 12 lessons (about 160,000 characters each) and 24 Word runs: about two hours of driving Word, most of it Save As and choosing the language, and about 12 minutes of machine time. Word translates a 160,000-character file in 20 to 30 seconds. Re-importing one of those Word files (Urdu, 12 lessons) through the unified tool gave the same lessons byte for byte, and re-importing the Arabic one that had been held passed all 12.

## History: two tools made one

On 10 December 2026 two sessions answered the same instruction at once. On the Mac, `translate-word.mjs` translated the Arabic of every lesson and course text, with `word-auto.sh` driving Word unattended. It cut every line around what must survive, sent only the pieces, and recorded `translation: { lang, from, engine, date, read_by_human }`. On Windows, `translate-docx.mjs` translated HAD101 into the five other languages. It sent whole sentences with formatting as Word runs, rebuilt each lesson from its English, checked it strictly and recorded the English hash.

The same day they were made one: `translate-word.mjs` kept its name, its commands (so `word-auto.sh` runs unchanged) and the Mac tool's course texts, Arabic glossary and corrections, blocked-organisation scan, queue, failed list, `status` and `polish`. It took the Windows tool's walk, Word-file code (no `zip` or `unzip` needed, so it runs on both systems), checks and hash. Every existing file was moved to the one frontmatter block above; the Mac files' hash is that of the English in the commit that added them (d452ec4), which is the English they were made from. `translate-docx.mjs` was removed.

# Translating lessons through Microsoft Word

Founder's instruction, 10 December 2026: lessons are translated into Arabic, Urdu, French, Spanish, Turkish and Indonesian by building Word documents, opening them in Microsoft Word on the Windows 11 machine, and using Word's own Translate Document, in the way the museum's prose was translated (`docs/engineering/63-translation-by-document-files.md`). No model runs for the translation itself, and no tokens are spent on it: an agent builds the files, drives Word and imports the results with checks.

What this produces is **machine translation, checked by script against its English source, not read by a person.** Every translated file says so in its frontmatter (`machine: true`, `human_read: false`), keeps `review.status: draft`, and its page shows a notice that the English lesson is the reference.

The pilot was HAD101 (48 lessons), done on 10 December 2026: 286 of the 288 lesson files were written and passed every check; two Arabic files were held (see "Held lessons"). The same day another session landed the Arabic of every written lesson through Word for Mac with its own tool, `tools/translate-word.mjs` (see "Two tools"); its Arabic is the one kept for HAD101, so this pilot adds Urdu, French, Spanish, Turkish and Indonesian (240 files).

## The file a translation lives in

A translation is `curriculum/courses/<COURSE>/lessons/<id>.<lang>.md`, beside `<id>.en.md`. `tools/lib/curriculum.mjs` reads it into `l.tr[lang]` and the lesson page renders it in place of the English for that language, with `lang` and `dir` set on the article. It is the English file with the readable text translated and nothing else changed:

- the frontmatter is the English one, byte for byte, plus a `translation` block: `lang`, `from: en`, `source` (the English file), `source_sha256` (of the English it was made from), `machine: true`, `generated_by`, `model`, `run`, `date`, `human_read: false`;
- the `##` section headings stay in English: they are keys, and the page shows them in the reader's language from `src/i18n/`;
- in the fenced blocks, only readable fields are translated (card faces, passage `en`, timeline labels, exercise prompts, options, explanations, model answers, categories and their items). Ids, types, answers, numbers, dates, `quran:` and `museum:` references, citations, source ids and every Arabic string stay as they are;
- Qur'an text is never translated or typed: passages are `quran: "s:v"` references and the site shows the Tanzil text. Inline `[[quran:S:A]]` links and `[source]` citations are protected and come back untouched;
- for Arabic, a passage that has its own Arabic (`ar:` or a `museum:` passage) keeps the English `en` unchanged, so a hadith is never back-translated into Arabic words that would pass for the report's own wording.

## The round

1. **Export.** `node tools/translate-docx.mjs export HAD101 --per 12` writes `HAD101-b<n>.docx` and `HAD101-b<n>.json` (the map the importer needs) under `../local-mt-work/university-word/` (ignored by git). Each translatable stretch is one Word paragraph. Bold and italic travel as Word formatting, not as asterisks; cloze gaps travel as underlined words inside the whole sentence so the translator sees the sentence; each lesson starts with a marker paragraph `#### n ####` and the file ends with `#### 0 ####`. Twelve lessons make a file of about 2,250 paragraphs and 160,000 characters, which Word translates in about 25 seconds.
2. **Translate in Word** (below), saving each language as `HAD101-b<n>-<lang>.docx` beside the English.
3. **Import.** `node tools/translate-docx.mjs import <map.json> <translated.docx> <lang>` splits the file at the markers (Arabic-Indic digits included), checks each lesson has as many paragraphs as it was given, rebuilds the lesson from the English with the same walk that exported it (the English is read again and its hash checked against the map), cleans the result, adds the `translation` block and runs every check. A lesson that fails is written to `failed/` beside the Word file and not to the course; the command exits 2.
4. **Check.** `node tools/translate-docx.mjs check [COURSE] [lang]` checks every translation on disk. `npm test` runs the same checks (`test/translation.test.ts`), plus a round trip of every translated lesson's English through a Word file and back.

## In Word, step by step

Measured with Word for Microsoft 365 on Windows 11, driven by computer use.

1. Open the English file (`Ctrl+O`, Browse, type the full path, Enter).
2. Review, Translate, Translate Document. The Translator pane opens on the right. With "Always translate to this language" ticked, opening it on a new document translates at once into the last language used; that copy is good, save it under that language.
3. Choose the target in the pane's "To" box and press Translate. Word opens the translation in a new window after 20 to 30 seconds.
4. In the new window, `F12`, select the name, type the full path `...\HAD101-b<n>-<lang>.docx`, check the name field before Enter (the field once received stale clipboard text), Enter, then `Ctrl+W`.
5. Back in the English window, dismiss "Translation complete" and repeat from step 3. Close the English with `Ctrl+W`: if Word asks to save it, something was typed into it, so answer Don't Save and find out what.

The pane is a web view and is fussy. Single clicks are often ignored: a double click works on the "To" box, on a language in its list and on the Translate button. Typing a language name to filter the list worked for the first files and later stopped reaching the pane at all; scrolling the open list with the mouse wheel (about seven languages per scroll) and double-clicking the language always works. Check the "To" box with a zoom before pressing Translate, because a press with the wrong language still makes a whole file.

## What comes back from Word, and what the importer does about it

- **Underlines are lost**, almost all of them in Arabic and a few in other languages, so the gaps of a cloze cannot be found in the whole sentence. The export also sends each cloze in a cut form (the text between gaps, and the answers and bank, as separate paragraphs); when the underlines do not match, the importer uses the cut form and says so in a note.
- **Honorifics are added.** Urdu adds «صلی اللہ علیہ وسلم» after almost every mention of the Prophet, sometimes with doubled spaces or direction marks inside; Arabic and the other languages add theirs less often. They are removed (whitespace-tolerant, repeated until nothing changes): honorifics are never typed (decision 5, item 6).
- Leading spaces, doubled spaces, a space before punctuation, em dashes and empty parentheses are cleaned; Arabic-script parentheticals are wrapped as `⁦(…)⁩`.
- Names in transliteration are translated badly, mostly into Arabic (al-Suyuti comes back «السيوتي», *Taqrib* as «تكبير»; "report" is sometimes «تقرير» rather than «حديث»). The checks cannot see this. It is the main reason these files need a reader before they are anything more than drafts.

## The checks on import

A translation is written only if: the frontmatter, less the `translation` block, equals the English; the section headings and the body's skeleton (every heading, list, table, callout, block and citation, with the text replaced by a mark) are the same; each block keeps its kind, ids, answers, correct marks, category membership, dates and references; a cloze has as many gaps as the English and its bank lost nothing and gained no duplicates; the exercise rules of the lesson checker hold, less the minimum word counts, which are measured in English words; no more than 15% of the longer English sentences come back untranslated; an Arabic or Urdu file is in Arabic script; there is no honorific, no ﴿ ﴾ and no run of five words that matches the Qur'an (`typedQuran`); and the museum's forbidden terms are absent. A translation whose English has changed since (the hash no longer matches) is reported as stale and should be translated again.

## Two tools

`tools/translate-word.mjs` (Word for Mac, the Arabic of all lessons and the course texts) and `tools/translate-docx.mjs` (Word for Windows, this page) were written in parallel on 10 December 2026 for the same instruction. They share the approach (one Word paragraph per piece of text, markers between records, the English as the only source, checks on import) and differ in detail: `translate-word.mjs` cuts every line around what must survive and sends only the pieces, and records `translation: { lang, from, engine, date, read_by_human: false }`; `translate-docx.mjs` sends whole sentences with formatting as Word runs, rebuilds the file from the English, and records the English hash so a stale translation can be found. Each checks only its own files (`check` and `test/translation.test.ts` skip files without `source_sha256`). They should become one tool before the next language is done at scale; until then, do not translate the same lesson into the same language with both.

## Held lessons

Two Arabic files of this pilot were held by the Qur'an check: HAD101 04-04 and 11-04. Both quote hadith wordings with the testimony "that there is no god but God and that Muhammad is the Messenger of God". In Arabic this is «أنه لا إله إلا الله», which is also five words of 47:19, so the check reads it as typed Qur'an text. It is not, but the check was not loosened for it. Whether the testimony formula should be an allowed exception of `typedQuran` is a decision for the founder; The question remains for any tool that runs this check on Arabic; the Arabic now kept for HAD101 came from the other tool.

## Decisions taken for the pilot

- **English is the source for every language**, Turkish and Indonesian included. The museum translates Turkish and Indonesian from Arabic (`docs/language.md`) because its prose is written in Arabic first; the university's lessons are written in English and English is their only original, so a pivot through a machine Arabic would add a second machine step.
- **Translated from draft English.** Decision 5, item 8, says lesson translation should start from reviewed English. The founder asked for the pilot now. Every translation records the hash of the English it was made from, so a reviewed English text can be translated again in one round and the stale ones found by `check`.
- **Not in the release target's claims.** The files are drafts like the English: nothing here says a person has read them.

## Scaling up

One course of 48 lessons is four Word files and 24 Word runs, about two hours of driving Word with the imports and checks, most of it the Save As and language-choosing steps. The machine time is about 12 minutes. Larger files should work (the museum's rounds sent 2 MB files to Google Translate); 160,000 characters per file was chosen so a failed run costs little. A course should be translated after its English has stopped changing.

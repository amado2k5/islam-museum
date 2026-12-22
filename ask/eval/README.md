# How well it answers

`questions.mjs` holds 66 questions used while the ranking was being built (DEV) and 60 written the same day and kept
apart (HELD). An answer counts as right when the words shown contain what a right answer must say. A few of each set
have no answer in the three sites: there the right response is to say so.

| 21 December 2026 | right in the first answer | right in the first three | declined when there is no answer |
|---|---|---|---|
| HELD, first and only run before the ranking was fixed | 46 of 55 (84%) | 54 of 55 (98%) | 4 of 5 |

The questions are ordinary ones, written by the AI agent that built the engine. They are few, and harder or stranger
questions will do worse. `npm --prefix ask run eval -- -v` repeats the DEV run and lists the misses; `-- --held` the other.

## Questions written and graded by another AI

On 21 December 2026 Google's Gemini wrote two lists of 50 questions, from very simple to very complicated, without
seeing the museum. The first (`gemini-50.txt`) showed that the engine gave up too easily, and was used to repair it.
The second (`gemini-50-fresh.txt`) was asked once, before anything was changed for it, and Gemini graded what came back.
These are its grades, counted from its own lines (the totals it printed did not match them):

| Questions | Right | Partly | Missed | Wrong | Rightly declined |
|---|---|---|---|---|---|
| 1-10, very simple | 5 | 3 | 2 | 0 | 0 |
| 11-20, simple | 1 | 6 | 2 | 0 | 1 |
| 21-30, medium | 0 | 6 | 3 | 0 | 1 |
| 31-40, described, not named | 2 | 5 | 2 | 1 | 0 |
| 41-50, very complicated | 0 | 8 | 0 | 0 | 2 |
| **All 50** | **8** | **28** | **9** | **1** | **4** |

"Partly" is what an engine that shows passages and joins nothing together mostly gets on a question that asks how four
things are connected. Afterwards the wrong answer (a "when" inside a sentence was read as asking for a date) and four of
the misses were repaired, so neither list is a clean test any more: a new one is needed for the next honest figure.

`node ask/tools/try.mjs <file>` asks every question of a file and prints what a visitor would see.

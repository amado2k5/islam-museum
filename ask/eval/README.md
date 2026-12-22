# How well it answers

`questions.mjs` holds 66 questions used while the ranking was being built (DEV) and 60 written the same day and kept
apart (HELD). An answer counts as right when the words shown contain what a right answer must say. A few of each set
have no answer in the three sites: there the right response is to say so.

| 21 December 2026 | right in the first answer | right in the first three | declined when there is no answer |
|---|---|---|---|
| HELD, first and only run before the ranking was fixed | 46 of 55 (84%) | 54 of 55 (98%) | 4 of 5 |

The questions are ordinary ones, written by the AI agent that built the engine. They are few, and harder or stranger
questions will do worse. `npm --prefix ask run eval -- -v` repeats the DEV run and lists the misses; `-- --held` the other.

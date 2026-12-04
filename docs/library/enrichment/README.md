# Enrichment register

The register of everything in the graph that still needs work: records missing an identifier or a fact, prose that is missing or partial, wanted records not yet created, and the open questions the lanes have logged. Founder instruction, 14 November 2026: "we also need a register of all the pending records, all the records that are missing wikidata id or anything else you or other agents still wants to enrich, and all the proses that are partial or empty. and their status, so that at any time any agent can directly and easily find those and work on them." The counterpart for books, audio, websites and datasets is `docs/library/harvest-register.yaml`.

Nothing here is a second source of truth. The gaps are **derived from `data/` and `content/`** every time the script runs; the committed files are a snapshot of that derivation plus the one hand-kept file, `claims.yaml`.

## Find work

```
npm run enrichment-queue -- --gap wikidata --class person --limit 50      # next 50 open items, highest priority first
npm run enrichment-queue -- --gap prose.missing.en --class event --limit 25
npm run enrichment-queue -- --gap prose --limit 40                         # a gap prefix matches every gap under it
npm run enrichment-queue -- --gap id.viaf --all                            # --all also shows items someone has claimed
npm run enrichment-queue                                                  # regenerate queue/, status.yaml and the counts below
```

Without filters the script rewrites the shards; with `--gap`, `--class` or `--limit` it only prints (add `--write` to also rewrite). The script reads about 45,500 YAML records and 80,000 prose files: about 25 seconds of CPU, but the first measured run took 136 seconds wall-clock on the microSD with other agents reading it; on the internal disk expect well under a minute.

Or open a shard directly, no script needed: `docs/library/enrichment/queue/<gap>.<class>.txt`. One item per line, tab-separated: `score`, `slug`, `label (English | Arabic)`, `facts` (kind, existing Wikidata id, `in=` inbound links, `rel=` outgoing relations, `src=` sources, and gap-specific facts such as `chars=` and `sections=`). Highest score first. A shard over about 1.4 MB is split into `.part1.txt`, `.part2.txt`.

## Gaps

| Gap | Meaning | Classes |
|---|---|---|
| `wikidata` | no `external_ids.wikidata` | person, place, building, group, polity, work, object, event, concept, award, language, period, invention |
| `id.viaf`, `id.openiti` | no VIAF or OpenITI id | person (only persons who authored a work), work (kind book) |
| `id.biblissima` | no Biblissima id | work (kind book) |
| `id.geonames`, `id.pleiades`, `id.idai` | no GeoNames, Pleiades or iDAI.gazetteer id | place |
| `prose.missing.<ar\|en\|ur>` | no `content/<lang>/<class>/<slug>.md` | every prose class except passage, source, media, dataset |
| `prose.partial.<lang>` | file exists but is **partial** (below) | same |
| `review.draft.<lang>` | prose with `status.review: draft`. **Not a gap to fill: a review queue for a human reader.** No agent promotes it | same |
| `sources.none` | the record cites no source | all classes except source, media, passage |
| `sources.weak` | exactly one source and it is a Wikipedia or Wikidata record | same |
| `fact.born`, `fact.died` | person without `born` or `died` | person |
| `fact.coordinates` | place without `coordinates` | place |
| `fact.date` | event without `date` | event |
| `fact.author`, `fact.composed` | work without an author (no `authors`, no `written_by`, no inbound `authored`) or without `composed` or `date` | work |
| `stub` | an id wanted in `data/_stubs.yaml` or `data/_stubs.d/*` that has no record yet: **create this record** | any |
| `ledger.gemini` | a `GEMINI:` line in `docs/delegation/**`: a question outside research must settle. **Blocked (needs Gemini); agents skip them** | ledger |
| `ledger.flagged` | a lane-ledger line that flags an unlinked match, identity mismatch or unmatched item | ledger |
| `ledger.open` | a bullet under a resume, next, open or held heading in the lane ledgers; items under "Not decided" are marked HELD FOR THE FOUNDER and skipped | ledger |

Thresholds and why:

- **Partial prose** is body text (frontmatter, headings and `{cite:}` tokens removed, links reduced to their label) of **fewer than 500 characters**, or **fewer than two `##` sections and fewer than 1,500 characters**. The gold example `event/expedition-of-al-sawiq` and the median entity are far above both; a single short paragraph, a lone summary or a stub that only repeats the data summary falls under them. The numbers are in `scripts/enrichment-queue.ts` (`PARTIAL`) and `status.yaml`; change them there and document the change here.
- **Weak source** is a deliberate narrow test: one source, and it is a Wikipedia or Wikidata record. One source is enough to publish (`docs/agents/publication-standard.md`), so this is a strengthening queue, not a defect list.
- **Identifiers not queued:** `archnet` and `unesco` (a building either has an entry or the site has none, and the graph cannot tell which; the harvest finds them), and the Qur'an `passage` class. `nomisma` and `lccn` are not registered identifier keys in `schema/external-id-patterns.yaml` yet; they join the table when the schema registers them.
- **Persons without `died`** include the living and recently deceased; check the era before adding a date.

## Priority score

`score = 3 * inbound + min(outgoing relations, 20) + min(sources, 5) + 2 if an Arabic prose file exists`, where `inbound` counts relations from other records (and work `authors`) that point at the record. Records the rest of the graph already leans on come first, then the better-connected and better-sourced. Wanted stubs score `3 * inbound` alone. Scores are relative within a shard.

## Claim, work, finish

1. Pick items from a shard or from the script. Skip `blocked` ones (they are listed in `claims.yaml`).
2. **Claim in your first commit**: append one entry to `claims.yaml`.
3. Do the work through the normal gates (`docs/agents/workflow.md`).
4. When the PR merges, set your entry's `state: done` and `prs: [number]` (a one-line commit, or in the same PR before merge when you know the number).

```yaml
- id: c-20261114-claude-wikidata-person-01   # unique
  gap: wikidata                              # a gap name or a prefix (prose, prose.missing, id)
  class: person                              # or "*" for every class
  slugs: [al-hakim-bi-amr-illah, mehmed-v-uthmani]   # a list, or:  range: "aa..al"  (slugs, inclusive, alphabetical); omit both to claim the whole shard
  agent: lane-or-agent-name
  state: claimed                             # open | claimed | in_progress | done | blocked | wontfix
  date: 2026-11-14
  prs: [6940]
  reason: ""                                 # required for blocked ("needs founder", "needs Gemini", "needs a source not on the drive") and wontfix
```

Every gap item is **open** unless a live claim covers it. `claimed`, `in_progress`, `blocked` and `wontfix` hide the item from the default query; `done` does not hide it, because the gap itself disappears from the next run once the fix is merged (an item that is done and still listed was not actually fixed). `npm run check:enrichment-register` (under 5 seconds, part of `npm run validate`) fails on duplicate ids, unknown states, malformed ranges, a `blocked` or `wontfix` entry without a reason, and **two live claims on the same items**. Never edit or delete another agent's entry; append.

Held for the founder (agents skip them): the items in `docs/delegation/lane-ledgers/README.md` under "Not decided", recorded in `claims.yaml` as `blocked` with reason "needs founder". Questions that need outside research are logged in lane progress files as `GEMINI:` lines; they are `blocked, needs Gemini` until the orchestrator hands back a verified answer, which you still verify against a primary source.

## Goal and daily check

Founder goal (14 November 2026): every entity in the prose classes has full prose in Arabic, English and Urdu. The share of full prose is tracked in [prose-completion.md](prose-completion.md), which is regenerated with `npx tsx scripts/prose-completion.ts --write`. Regenerate it at least once a day on `main` and keep the history row for each day; the latest figures are in that file, not here.

## Counts (snapshot; regenerate with `npm run enrichment-queue`)

<!-- COUNTS:START -->
| Gap | Total open | Claimed or closed | By class (open) |
|---|---|---|---|
| `fact.author` | 3091 | 0 | work 3091 |
| `fact.born` | 5867 | 0 | person 5867 |
| `fact.composed` | 4452 | 0 | work 4452 |
| `fact.coordinates` | 66 | 0 | place 66 |
| `fact.date` | 464 | 0 | event 464 |
| `fact.died` | 2863 | 0 | person 2863 |
| `id.biblissima` | 2031 | 0 | work 2031 |
| `id.geonames` | 3297 | 0 | place 3297 |
| `id.idai` | 3779 | 0 | place 3779 |
| `id.openiti` | 2470 | 0 | work 2031, person 439 |
| `id.pleiades` | 3893 | 0 | place 3893 |
| `id.viaf` | 2355 | 0 | work 2031, person 324 |
| `ledger.flagged` | 465 | 0 | ledger 465 |
| `ledger.gemini` | 0 | 865 |  |
| `ledger.open` | 186 | 13 | ledger 186 |
| `prose.missing.ar` | 14634 | 0 | building 5281, work 2632, event 2393, person 2265, place 1727, concept 157, group 97, polity 62, listing 13, object 3, question 3, exhibit 1 |
| `prose.missing.en` | 14641 | 0 | building 5281, work 2635, event 2393, person 2265, place 1727, concept 161, group 97, polity 62, listing 13, object 3, question 3, exhibit 1 |
| `prose.missing.es` | 15498 | 0 | building 5281, work 3271, event 2400, person 2314, place 1727, concept 310, group 113, polity 62, listing 13, object 3, question 3, exhibit 1 |
| `prose.missing.fr` | 14723 | 0 | building 5281, work 2686, event 2394, person 2292, place 1727, concept 164, group 97, polity 62, listing 13, object 3, question 3, exhibit 1 |
| `prose.missing.id` | 14693 | 0 | building 5281, work 2636, event 2395, person 2314, place 1727, concept 161, group 97, polity 62, listing 13, object 3, question 3, exhibit 1 |
| `prose.missing.tr` | 14700 | 0 | building 5281, work 2638, event 2400, person 2314, place 1727, concept 161, group 97, polity 62, listing 13, object 3, question 3, exhibit 1 |
| `prose.missing.ur` | 14704 | 0 | building 5281, work 2639, event 2401, person 2314, place 1727, concept 163, group 97, polity 62, listing 13, object 3, question 3, exhibit 1 |
| `prose.partial.ar` | 9278 | 0 | person 3596, concept 1579, event 1434, work 903, screen 309, exhibit 307, place 298, course 290, question 183, group 147, listing 87, building 61, object 21, polity 20, journey 14, language 13, award 9, practice 6, period 1 |
| `prose.partial.en` | 6443 | 0 | person 2536, concept 1039, event 946, work 490, exhibit 304, course 286, screen 268, question 176, place 153, group 93, listing 83, building 17, language 13, object 13, journey 11, award 7, polity 6, practice 2 |
| `prose.partial.es` | 7497 | 0 | person 2952, concept 993, event 940, place 714, object 338, work 326, exhibit 303, course 286, screen 247, question 174, group 93, listing 83, language 13, journey 11, building 10, award 7, polity 5, practice 2 |
| `prose.partial.fr` | 6646 | 0 | person 2572, concept 930, event 923, work 445, place 391, exhibit 299, course 286, screen 246, question 174, object 160, group 90, listing 81, language 13, building 11, journey 11, award 6, polity 6, practice 2 |
| `prose.partial.id` | 7019 | 0 | person 2641, concept 992, event 974, work 558, place 473, exhibit 301, course 286, screen 242, question 175, object 151, group 91, listing 82, building 13, language 13, journey 11, award 7, polity 7, practice 2 |
| `prose.partial.tr` | 8069 | 0 | person 2935, concept 1175, event 1074, work 812, place 574, exhibit 304, course 286, screen 247, object 239, question 177, group 102, listing 84, building 19, journey 13, language 13, award 7, polity 5, practice 3 |
| `prose.partial.ur` | 8244 | 0 | person 2994, concept 1199, event 1098, work 796, place 592, exhibit 307, course 290, object 264, screen 261, question 177, group 111, listing 84, building 26, journey 14, language 13, award 7, polity 7, practice 3, period 1 |
| `review.draft.ar` | 1793 | 0 | place 786, object 483, job 181, person 171, building 132, concept 17, invention 14, work 5, event 4 |
| `review.draft.en` | 1804 | 0 | place 786, object 483, job 181, person 170, building 132, concept 33, invention 14, work 5 |
| `review.draft.es` | 907 | 0 | place 213, job 181, person 172, object 156, building 132, concept 34, invention 14, work 5 |
| `review.draft.fr` | 1356 | 0 | place 530, object 334, job 181, building 132, person 130, concept 30, invention 14, work 5 |
| `review.draft.id` | 1326 | 0 | place 460, object 344, job 181, person 169, building 132, concept 17, invention 14, work 5, event 4 |
| `review.draft.tr` | 1174 | 0 | place 394, object 258, job 181, person 169, building 132, concept 17, invention 14, work 5, event 4 |
| `review.draft.ur` | 1143 | 0 | place 375, object 234, job 181, person 169, building 132, concept 32, invention 14, work 6 |
| `sources.none` | 19 | 0 | place 16, event 3 |
| `sources.weak` | 189 | 0 | person 152, practice 12, work 9, event 6, award 5, concept 2, building 1, group 1, listing 1 |
| `stub` | 1873 | 0 | person 1474, concept 90, group 89, place 85, work 78, language 20, practice 20, source 7, listing 4, event 3, building 2, object 1 |
| `wikidata` | 20990 | 0 | person 6037, concept 5179, work 3562, event 3215, place 1583, object 489, group 399, building 254, invention 200, polity 52, period 13, award 7 |
<!-- COUNTS:END -->

`status.yaml` holds the same counts by class with the date and the run time.

# Proposal: a `quote` class for people's important spoken and written words

Status: **approved by the founder on 7 December 2026 in chat by approval of the written megaplan** (“Quotes for every person”). This file records the proposal in the repository as `docs/ai-change-gates.md` requires.

Risk rating: **`submission-impacting`**. The change adds a 27th entity class, changes record and class counts, extends the public static API and graph vocabulary, and therefore affects claims quoted in `docs/outreach/unesco-nomination-dossier.md` A.5 and `docs/outreach/dpga-evidence-map.md`. Those files and `docs/coverage.md` are updated in the same work before the change is pushed.

## 1. What is proposed

Add `quote` as a first-class entity class for notable words spoken or written by a person: remarks, sermons, letters, poems, book passages, interviews, testaments and reported sayings. A quote record carries:

- the original short wording and translations;
- one or more attributions, with standing (`established`, `traditional`, `disputed`, `misattributed`, `unknown`), confidence, rank, note and sources;
- delivery circumstances: mode, date (the existing EDTF/Hijri date object), place, event, audience, occasion and background;
- attestations (source, work, optional passage, locator, form, short excerpt and notes);
- wording variants, significance, sources, status and provenance.

The class does **not** replace `passage`. Passages remain the transmitted text inside works; quote records describe the museum-level saying and its circumstances and link to a passage whenever one exists.

The site gains:

1. a quote page for every quote record, showing wording, translation, attribution confidence, when/Hijri year, where, to whom, occasion/context, attestations, variants, significance and sources;
2. a “Quotes” section on person pages, linking to up to 10–20 verified quotes where they exist;
3. quote labels and interface strings in all seven languages;
4. static API output for `quote` records and documentation updates.

The pilot is 20 people / about 200 quotes. Once the pilot is validated, coverage scales to the top 500 people by the transparent roster score, then proceeds in tiers across the 14,153 person records. People with fewer than 10 verifiable quotes publish only what is verified; no quote count is padded.

## 2. Files in scope

Implementation may touch:

- `schema/quote.schema.json`, generated through `scripts/gen-schema.ts`;
- `schema/predicates.yaml` for derived quote attribution/audience predicates;
- `scripts/lib.ts`, `scripts/gen-schema.ts`, `scripts/build-graph.ts`, `scripts/validate.ts` or focused check scripts, `scripts/wings.ts`, `scripts/export-api.ts` and related tests;
- `scripts/graph/projection.ts`, `scripts/graph/projection.test.ts` and graph vocabulary/class-count tests;
- `site/src/layouts/EntityLayout.astro`, a quote-section component, `site/src/lib/entity.ts`, `site/src/lib/graph.ts` only if explicit segment mapping is required, and `i18n/{ar,en,ur,fr,es,tr,id}.yaml`;
- `site/public/openapi/v1.json`, `docs/data/README.md`, `docs/coverage.md`, `docs/outreach/unesco-nomination-dossier.md`, `docs/outreach/dpga-evidence-map.md` and related public data documentation;
- pilot content under `data/quote/`, `content/<lang>/quote/` and any new source records needed for citations;
- lane/progress artifacts if the founder assigns the content work to a `quotes` lane.

Drive-by refactors and unrelated fixes stay out of scope.

## 3. Editorial and research rules

- Verbatim quotations remain at most **40 words**, with a precise page, locator or timestamp. Longer letters, poems and book excerpts are represented by a short excerpt/incipit plus links to the work or passage.
- Qur'an text is never typed; quote records reference frozen `passage/quran-*` records where needed.
- Honorifics are never typed.
- Terrorist-organisation content and propaganda remain hard-blocked.
- Disputed and misattributed quotes may be included only when the uncertainty is visible and sourced.
- Browser research is strictly sequential in the Mac browser: one search at a time, Google first, then Gemini in the browser only if Google is insufficient, then ChatGPT in the browser as the next fallback. No parallel research, no bulk collection, no search APIs and no threaded harvesting. Gemini/ChatGPT answers are leads, never evidence.
- Every fact is verified against a citable source before entering data.

## 4. Graph and capacity note

`build-graph.ts` derives quote attribution/audience edges from structured quote fields rather than duplicating them in `relations`. Quote dates join entity spans and the Neo4j projection. `quote` is added deliberately to graph class priority and the projection version is bumped. Because broad coverage can eventually add tens of thousands of nodes and edges, the pilot measures Neo4j capacity before any tiered scale-up; if the projection approaches the tier warning threshold, the founder decides whether to upgrade the tier, lower quote priority or omit quotes from the service projection while keeping the static site/API complete.

## 5. Verification before push

- `npm run validate` reports 0 errors.
- `npm test` passes.
- `npm run build` passes.
- `npm run coverage` is regenerated in the same commit as entity/edge changes.
- Graph compile/projection and static API output are checked.
- At least one quote page and one person page are manually inspected in Arabic and English.
- Every quote has a defined source, provenance, correct attribution state and a quotation within the 40-word limit.
- Outreach claims and evidence-map files are updated before/with the submission-impacting merge.

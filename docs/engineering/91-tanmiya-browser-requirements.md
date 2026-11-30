# Human Development Browser: requirements (tanmiya lane)

The browser lists neuro-linguistic programming and the human-development movement in the Arab and Muslim world — the method, its founders and trainers, the critics and fatwa bodies, the non-Muslim roots, the books and the institutions — built from the dossier `arab_muslim_nlp_dossier.md` (82 profiles). Everything below is required for acceptance; each item must be true in the same build.

1. **Membership** — tag-driven only: a record is a member exactly when it carries the `tanmiya-browser` tag; its section comes from its `tanmiya-<section>` tag (`method`, `founders`, `trainers`, `critics`, `roots`, `works`, `institutions`, else `curated`). No class or role rule admits a record.
2. **Sections** — every member stands in exactly one of: method, founders, trainers, critics, roots, works, institutions, curated.
3. **No duplication, no side table** — members are ordinary graph records reachable from their own pages; the browser never copies data out of the graph.
4. **Page** — `/[lang]/tanmiya/` exists in all seven languages, readable without JavaScript, indexed by Pagefind through `data-pagefind-body`, paginated by `site/src/lib/paged.ts`.
5. **Signature view** — the landing carries `sig/TanmiyaRoute.astro`, the west-to-east route of the method whose nodes are the shelf's own sections; it renders on the landing only and degrades to the section chips without it.
6. **Filter** — the page carries the progressive-enhancement filter (`shelf-filter.ts`) and the whole-list index row (`browser-registry.ts`) so the filter box searches every page of the list.
7. **Explore menu** — the browser stands in exactly one `EXPLORE_GROUPS` group in `site/src/lib/nav.ts` and the build's group check passes.
8. **i18n** — `i18n/{ar,en,ur,fr,es,tr,id}.yaml` each carry the `tanmiya` block (title, lede, method_note, route_title, route_note, a title+desc per section) and the `explore.pages.tanmiya` entry (title, desc, menu).
9. **API** — `/api/v1/tanmiya.json` is emitted by `scripts/export-api.ts` as feature `tanmiya-browser` with a computed `section` per item and the record's edges; it is listed in `site/public/openapi/v1.json` and `llms.txt`.
10. **Docs** — register rows in `docs/site/browsers.md`, the lane row in `docs/agents/lanes.md`, this plan in `docs/plan/`, the ledger in `docs/delegation/lane-ledgers/` and a CANARY entry in the same commit.
11. **Content rules** — every landed record cites at least one source, carries a provenance block, and is `status.review: draft` until a human reads it; critics' summaries describe positions without verdicts.
12. **Voice** — record names and summaries render as written; nothing here states a judgement in the museum's voice.

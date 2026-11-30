# 97. Human Development Browser — متصفح التنمية البشرية

**متصفح التنمية البشرية** — a browser over the one graph listing the records of neuro-linguistic programming (NLP) and the human-development movement in the Arab and Muslim world: the method's founders and licensed trainers across the region, the scholars and fatwa bodies who examined it, the non-Muslim co-creators and therapeutic roots it grew from, the books it produced and the institutions that carry it — each record cited to its sources. Built from the research dossier `arab_muslim_nlp_dossier.md` (82 profiles: 64 Arab/Muslim practitioners, 7 scholar-critics and fatwa bodies, 11 non-Muslim founders and therapeutic roots). Acceptance spec: `docs/engineering/91-tanmiya-browser-requirements.md`. Lane: `tanmiya`.

## Architecture (the shelves pattern)

- `scripts/shelves.ts` — the shared spec registry `SHELVES`: `tanmiya` carries the tag, the section ids, `pick(n)` and `sectionOf(n)`; membership is **tag-driven only** — every record the lane lands carries `tanmiya-browser` plus one `tanmiya-<section>` tag, so nothing joins by rule.
- `site/src/lib/shelves.ts` — `shelfItems(slug)`: the same array the page, the whole-list filter index (`site/src/lib/browser-registry.ts`) and the API export (`scripts/export-api.ts`) draw from.
- `site/src/components/sig/ShelfPage.astro` — the shared page, extended with an optional `viz` slot rendered on the landing only.
- `site/src/components/sig/TanmiyaRoute.astro` — this browser's signature view: the road NLP travelled, west to east — roots, method, founders, trainers, institutions, critics — drawn as one SVG flow whose nodes are the shelf's own sections sized by the records the build holds.
- `site/src/pages/[lang]/tanmiya/[...page].astro` — the thin route; strings in `i18n/<lang>.yaml`, all seven languages; Explore menu entry under the people group in `site/src/lib/nav.ts`.
- `/api/v1/tanmiya.json` — feature export `tanmiya-browser` with the computed `section` per item, documented in `site/public/openapi/v1.json` and `llms.txt`.

## Sections

- `method` — the method itself: the NLP concept and the human-development frame it travels under
- `founders` — the first Arab and Muslim practitioners (dossier tier 1, profiles 1–21)
- `trainers` — the certified and franchise practitioners (profiles 22–64)
- `critics` — the scholars and fatwa bodies who examined and ruled on the method
- `roots` — the non-Muslim co-creators and therapeutic forebears
- `works` — the books the movement produced
- `institutions` — the academies, franchise networks, fatwa portals and channels
- `curated` — tagged records outside the named sections

## Content pipeline

Records arrive as packets on the harvest root (`packets/drafting/tanmiya-*`, lane `tanmiya`), drafted by subagents from the dossier profiles, verified against `npm run check:packet`, and landed by the lander; the ledger is `docs/delegation/lane-ledgers/tanmiya-devin.md`.

## What's next

Prose (`content/<lang>/`) for the landed records once the draft tier is human-read; deeper coverage of the franchise networks and the fatwa corpus; a region view if the trainer set grows.

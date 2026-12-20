# 05 · Testing

_Gates are defined in `docs/ai-change-gates.md` §5 and
`docs/agents/workflow.md` §4. This document catalogues what exists and when
to run it._

## 1. Test layers

```mermaid
flowchart LR
    A[Author change] --> B[validate.ts<br/>total, every file]
    B --> C[vitest<br/>unit + pipeline + site tests]
    C --> D[npm run build<br/>site changes]
    D --> E[check-static.ts<br/>no-runtime audit]
    E --> F[CI on PR<br/>validate.yml]
    F --> G[Human review<br/>draft stays draft]
```

## 2. Automated checks

| Layer | Command | What it proves |
|---|---|---|
| Schema + rule validation | `npm run validate` | Every YAML/MD conforms; links resolve; licences whitelisted; no honorifics; no typed Qur'an text; Qur'an passages byte-identical to frozen Tanzil; alt text present |
| Unit tests | `npm test` (vitest, `scripts/*.test.ts`) | hijri converter against known anchors (`hijri/anchors.test.ts`, `dates.test.ts`), git-dates, graph endpoint, pipeline, wings, kids, cards (stories/lists/explainers validators), seo, site-deps, tour, **edu** (`edu.test.ts`: bands/stamps data, routes, i18n parity) |
| Build integrity | `npm run build` tail: `check-site` + `check-weight` | site integrity, plus per-route HTML/JS page-weight budgets on education routes (breach fails; fix = remove weight, never raise the budget) |
| Harvest self-tests | `scripts/harvest/wikidata/test_filter.py` | two-pass dump filter correctness before running on the 96 GiB dump |
| Audio harvest (`scripts/harvest/audio/`) | no automated test yet; smoke tests in the method doc: one 44-minute episode per engine, `meta.json` checked by hand, `agree.py` as a diagnostic on two engine outputs (`docs/agents/audio-video-harvest.md` §4, §3.2) | unit tests for the manifest reader, the window agreement and the timestamp format are still to write |
| Static-site audit | `npm run check:static` | No forms/cookies/third-party calls sneaking into the published shell — the privacy posture is executable |
| Site checks | `tsx scripts/check-site.ts`, `check-static.ts` | Internal integrity of built output |
| Full build | `npm run build` | 0 validation errors; graph, derive, API and Astro all complete — ~12,900+ pages at last status snapshot (now larger) |
| PR CI | `.github/workflows/validate.yml` | validate + tests + build on every pull request |
| Accessibility scan | `npm run axe` on the built sample (PR CI) | axe-core finds no violation on seven routes in each of the seven languages |
| Browser regressions | `node tools/site-audit/browser-regressions.mjs --base <built HTTPS preview> --out <empty folder>` (PR CI, Chromium) | 98 cases on the built pages: the homepage in seven languages and three appearances, keyboard and focus, fragments, Back, the Journey, print, timeline contrast, the end of the scrolling intro (`tools/site-audit/README.md`). `--browser firefox` and `--browser webkit` run the same cases locally; run them after a change to homepage scrolling, focus or history |
| Deploy hygiene | `r2-secrets-check.yml`, `r2-sync-test.yml`, `r2-sync-parallel-test.yml`, `r2-html-test.yml`, `r2-seed.yml` | R2 deploy path is testable without touching production |
| Worker tests | `workers/*/test` | r2-sync manifest diff logic |

## 3. Performance regression

`lighthouserc.json` runs Lighthouse CI in the pull-request workflow on six built pages, three runs each: the Arabic,
English and Urdu homepages, the Arabic page of Ibn Sina, and the English and Urdu accessibility pages. The budget is
performance 90 and accessibility 100, taken from the best of the three runs. The step runs only when the browser
regressions before it pass. An earlier fix reserved space for the date line and preloads Arabic fonts to keep the
layout-shift and first-paint budgets green. Budgets cover the static site only: islands are lazy and measured
separately.

The browser that Lighthouse CI drives reports `navigator.webdriver`, so the homepage's scrolling intro does not play
in the measurement (`museum-intro.md`): the homepage scores are those of the homepage itself.

### State on 19 December 2026: the homepages are under the performance budget

From the merge of the redesigned homepage on 18 December until 19 December the browser-regression step failed on
every pull request, so the Lighthouse step did not run and the homepage's score was not seen. It was measured on
19 December on a sample build of `main` with the same configuration (Lighthouse CI 0.15.1, Lighthouse 12.6.1), on a
developer machine that was also doing other work; the inner pages show how far such a measurement sits from CI.

| Page | CI before the redesign (run 50236238295, 18 December) | Local, redesigned homepage (19 December) |
|---|---|---|
| `/ar/` | 59, 88, 90 | 85, 84, 84 |
| `/en/` | 94, 96, 96 | 86, 89, 87 |
| `/ur/` | 88, 90, 90 | 84, 86, 85 |
| `/ar/person/ibn-sina/` | 93, 93, 93 | 92, 91, 91 |
| `/en/accessibility/` | 99, 99, 99 | 98, 99, 97 |
| `/ur/accessibility/` | 98, 98, 98 | 98, 96, 96 |

Accessibility is 100 on all six. On the homepages the first paint moved from about 1.9 s to 2.25–2.4 s and the largest
paint from 2.3–3.7 s to 3.4–4.2 s; blocking time and layout shift stayed at about zero. The Arabic and Urdu homepages
were already at the edge before the redesign.

What the first load is made of, measured by leaving one part out of the measurement at a time (best of three runs;
nothing in this table was changed in the site):

| Left out of the first load | `/ar/` | `/en/` |
|---|---|---|
| nothing | 85 | 89 |
| the Journey's room data (`/{lang}/wander/rooms/*.json`, 11–15 KB on the wire), requested while the page loads | 86 | 89 |
| the entrance picture (`/media/architecture-art/*`, 34–75 KB) | 87 | 91 |
| both of these and the deploy stamp | 87 | 91 |
| the on-this-day index (165 KB) and the explorer search index (79 KB) that the document carries inline, 64 KB less on the wire | 89 | 92 |
| all of these | 90 | 94 |

No single one of these brings the Arabic homepage back to 90, and all of them together only just reach it. The two
indexes are older than the redesign, and the picture is set in the shared stylesheet, so bringing the homepages back
under the budget is a change of its own that needs an approved proposal. Until it lands, the Lighthouse step fails on
the homepages for every pull request. Do not raise the budget, remove a homepage from `lighthouserc.json`, or hide
the page from the measurement.

### Fix, 19 December 2026

The two indexes left the document: they are `/{lang}/home-data/today.json` and `explorer.json`, fetched after `load`
or on first use of the search box (`site/src/lib/home-data.ts`), and the journey's first room is asked for after `load`.
The featured-card pool stays in the page, because the cards must be swapped before a returning reader's scroll
position is restored. Measured by serving the live homepage through a local proxy with the same parts removed
(Lighthouse 12.6.0, mobile, three runs): English 86, 88, 95 before and 91, 95, 97 after the two indexes; Arabic 85,
87, 87 before and 90, 90, 94 after the indexes and the room fetch. That is an estimate of the change, not a CI run:
the Lighthouse step of the pull request is the measure, and the Arabic homepage has little margin.

The first CI run with these changes still missed (Arabic 87, Urdu 89). The faded background picture, 39 to 85 KB,
was the next cost on phones, so on the homepage it now waits for `load`. Same local method, three runs: Arabic 95,
89, 89 before and 92, 92, 92 after; Urdu 89, 89, 89 before and 92, 92, 92 after. Removing the Arabic heading font
preload was also tried and made the score worse.

## 4. Content review gates (human, by design)

Automated tests can never mark content good — that is intentional:

- All agent-produced content enters `status.review: draft` with a
  `provenance` block. **No agent may mark anything `reviewed`/`verified`.**
  Sole exception: illustrations passing the full automated gate suite of
  `docs/agents/lanes/illustrations.md` §3 may be `approved_by: "pipeline"`
  with the gate-report hash recorded.
- Every dated fact requires two sources or an explicit flag — enforced as
  data, reviewed as judgement.
- Perspectives blocks, story_roles and "no verdict" tension cards are
  structural requirements checked in review, not by lint.
- Bibliographic details of real cited books still get a human pass (called
  out in `docs/status.md`).

## 5. Per-change checklist

| Change | Run before push |
|---|---|
| `data/`, `content/`, stubs, edges | `npm run validate && npm test && npm run coverage` (coverage in same commit) |
| `site/`, dates, i18n, schema | all of the above **and** `npm run build` |
| `workers/`, workflows | validate + test; R2 workflows on the matching test workflow; tell the founder a Worker changed (deploy is manual) |
| anything | `git fetch origin` + three-way merge first; explicit paths; trailers |

Never: lower a rule, skip a test, widen a timeout, or add a crash guard to
hide bad data (change gates §5). A `main` already broken by someone else is
fixed in its own small commit that says so.

## 6. Coverage as a test artefact

`docs/coverage.md` (regenerated, never hand-edited) and
`api/v1/meta/coverage.json` are the public quality dashboard: entities per
class, language coverage, sourced percentage, review status. Reviewers use
it to spot lanes drifting on sourcing or translation completeness.

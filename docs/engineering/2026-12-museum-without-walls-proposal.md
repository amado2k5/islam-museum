# Museum Without Walls: presentation scope and preservation contract

Owner authorization: the 18 December 2026 implementation request and the supplied
`CLAUDE-IMPLEMENTATION.md`, with subsequent requirements for a compact landing,
fresh discoveries on each visit, three appearances, iterative browser review,
isolated working directories, engineering documentation and a draft pull request.
This document records that authorized scope; it does not authorize deployment.

Risk classification: **non-impacting** to filed submission claims. The changes
preserve record/class counts, published languages, content licences, ownership,
privacy, static hosting and data-extraction contracts. Browser preferences and
explicit capture/share controls remain local or visitor-initiated. No outreach
claim or reserved submission document is changed.

Baseline: `69d33bc86573ffef76df541dda456f62140f4c71`, fetched from `origin/main`
before changes. Work is isolated on `codex/museum-without-walls-redesign`.

## Product behavior

The museum entrance presents a genuine search form and ten direct doors: the
nine established wings and **All explorers and browsers**, linking to the existing
`#explore` directory. This records the owner's subsequent explicit choice of the
tenth destination. The official logo remains in the header. A small data-backed
chronology and discovery desk occupy the following native scrolling scene, with
visitor-initiated changes and normal links to full records and explorers. Daily
calendar logic remains intact. Nothing rotates on a timer while a visitor reads;
Back retains the visited selection.

The entrance's useful content and onward cue target the first viewport at
1280×720, 1366×768 and larger ordinary desktop sizes in all seven languages.
The owner's later direction expressly allows scrolling through successive
sections; the full document therefore extends below the first screen. Small or
short screens, zoom, large text and long labels retain natural vertical reflow.
No overflow lock, fixed text height, essential-label ellipsis or forced autoplay.

All original homepage modules are server-rendered in the continuous native
`#museum-directory` sequence. Clickable continuation cues and ordinary scrolling
reach the same sections. The full footer remains after `main`, with its native
contentinfo landmark. Existing fragments, search, all nine wings, all 100 Explore
destinations, additional homepage links, translations and accessibility controls
remain available. The owner explicitly enabled the School header button beside
Open Islamic Education; independent application release contracts remain intact.

The later art direction permits a fresh palette, wider compositions, complete
calligraphic words at edges, and use-case-specific motion. The former palette and
closed-directory layout in the supplied reference are not binding. Maps, cameras,
fullscreen stages, source text and reading controls retain stable interaction
surfaces. Motion and decorative detail remain optional enhancements.

## Presentation architecture

- `museum-theme.css` remains the semantic palette and official font authority.
- `museum-ui.css` is the scoped shared presentation layer; it does not resize
  map/canvas/SVG interactive stages or replace their behavior.
- `MuseumArrival.astro` and `MuseumWingDoors.astro` own the first-screen entrance.
  `VisitDiscovery.astro` retains the existing selection client; `MuseumScene.astro`
  owns native continuation cues. None becomes an application router or data source.
- `Landing.astro` assembles existing components and bounded graph-derived pools.
- `BaseLayout.astro` retains metadata, alternate links, structured data, font
  loading, native navigation and the cached shell script.
- `EntityLayout.astro` retains record-specific fields, prose, citations,
  relationships, reading controls and source attribution.
- `i18n/<lang>.yaml` holds translated interface copy. No record/prose changes are
  part of this redesign.

White is `data-theme="light"` plus `data-surface="white"`, preserving binary
theme compatibility. New preferences are local and optional. Reduced motion takes
precedence over effects. Optional connection/memory/core hints reduce decoration
only; unsupported APIs fall back to the same functional interface. They do not
measure processor speed, profile visitors or change which content is available.
Television mode is explicit; a large display alone never enables it.

## Non-negotiable boundaries

Do not change the knowledge graph, data schemas, entity IDs, canonical URLs,
redirects, privacy/security/caching policy, approved imagery, game mechanics,
course progression or release eligibility. Preserve manual deployment approval
and existing workflow triggers and checks.
Do not introduce a framework migration or new production dependency.

The preservation review found that replacing an asset manifest could strand
cached/open pages, including during rollback. The two museum asset deployment
workflows therefore gain a narrowly scoped retention/compatibility guard:
checksum-verified immutable asset generations and fourteen reviewed stable resources,
with conditional persistence before Worker publication. This is an implementation
decision required by the no-regression objective, not authorization to deploy.
The exact boundary and local evidence are documented in
`tools/deploy/retained-astro-README.md`; caching, redirects, Worker code, release
eligibility and manual approval stay intact.

On 18 December 2026 the owner explicitly authorized changing previously set
limits, quotas and sizes to fit the redesign. Layout and asset/performance budget
values may therefore change with recorded measurements and justification. Keep
functional, accessibility and discoverability checks active, and report their
actual results. Browser-enforced storage quotas remain outside the site's control.

School and university have independent builds, themes, accessibility contracts and
releases. Their improvements are secondary to the museum. Games and DIVE are
explicitly excluded from redesign by the owner's later instruction: only museum
pages and navigation leading to those applications change. Shopify
theme source is absent from this repository; preserve its localized links and
report that boundary explicitly rather than claiming an external theme changed.

## Evidence and release

Inventory all emitted paths, metadata, links, anchors, forms, controls, native
disclosures, assets, sitemaps and redirects from the immutable baseline build.
Compare the full candidate tree with the same scanner and frozen data. Separate
intentional presentation moves from removals and baseline defects from new ones.
Require no lost routes, destinations, content or newly orphaned pages.

Run existing validation, unit, build, static, page-weight, accessibility and
performance gates. Browser checks cover every template family, all languages,
light/dark/white, Chromium/Firefox/WebKit, no-JS, keyboard, mobile/touch, desktop,
ultrawide, TV, short landscape and accessible reflow. Screenshots must come from
real browser renders. Sampling never substitutes for the full static comparison.

Publish a draft PR with exact provenance, actual logs/screenshots, a complete
change report and rollback instructions. Missing evidence is NOT VERIFIED and
blocks release. Fetch the latest main again and reconcile concurrent changes
before finishing. No merge or deployment is authorized.

The implementation and extension map is [museum-interface.md](museum-interface.md).

# Objects and Artifacts Browser: requirements (shelves wave)

The browser lists the museum's collection by material family — manuscripts and folios, ceramics, tile and glass, metalwork, textiles and carpets, relics, arms and instruments, coins. Everything below is required for acceptance; each item must be true in
the same build.

1. **Membership** — class `object`, section = material family from kind. A record tagged `collection-browser` is a member even when the rule does
   not match it; a `<slug>-<section>` tag names its section.
2. **Sections** — every member stands in exactly one of: manuscripts, ceramics, metalwork, textiles, relics, arms, coins, other, curated.
3. **No duplication, no side table** — members are ordinary graph records reachable from their
   own pages; the browser never copies data out of the graph.
4. **Page** — `/[lang]/collection/` exists in all seven languages, readable without JavaScript,
   indexed by Pagefind through `data-pagefind-body`, paginated by `site/src/lib/paged.ts`.
5. **Filter** — the page carries the progressive-enhancement filter (`shelf-filter.ts`) and the
   whole-list index row (`browser-registry.ts`) so the filter box searches every page of the list.
6. **Explore menu** — the browser stands in exactly one `EXPLORE_GROUPS` group in
   `site/src/lib/nav.ts` and the build's group check passes.
7. **i18n** — `i18n/{ar,en,ur,fr,es,tr,id}.yaml` each carry the `collection` block (title, lede,
   method_note, a title per section) and the `explore.pages.collection` entry (title, desc, menu).
8. **API** — `/api/v1/collection.json` is emitted by `scripts/export-api.ts` as feature
   `collection-browser` with a computed `section` per item and the record's edges; it is listed in
   `site/public/openapi/v1.json` and `llms.txt`.
9. **Docs** — register row in `docs/site/browsers.md`, a lane in `docs/agents/lanes.md`,
   this plan in `docs/plan/` and a CANARY entry in the same commit.
10. **Voice** — record names and summaries render as written; nothing here states a judgement in
    the museum's voice.

## Gallery and catalogue in one browser

The homepage passes its Explore list through `landingCollection` in
`site/src/lib/collection-gallery.ts`. Move the existing collection card immediately after
Hadith in every language. Keep its existing title, icon and menu membership. Its link opens
`/[lang]/collection/gallery/`. The shared navigation, paginated sections, API and previously
bookmarked record URLs remain stable. The collection landing page uses the shelf's
`viz` slot to link back into the gallery.

The gallery route reads `shelfItems("collection")` at build time. Its Catalogue view searches
the entire shelf by localized or Arabic name, institution, accession and section. Selecting
**With close-ups** restricts the results to the 30 annotated objects. **Inspect** loads a
photograph, while **Record** opens the existing graph page. The search, filters, page and
scroll position survive a trip into the gallery and back within the same document.
`?object=saat-fil-met` opens the Elephant Clock directly. `?view=catalogue` opens the index.
Only saved object identifiers go into local storage. Blocked storage falls back to memory.

### Source and framing

- Use the existing graph object, its Met accession and its CC0 media record. The build checks
  the official record URL, depiction, license and primary photo. The 31 views are linked to
  The Met's image host. No photo files are committed to this repository.
- `site/src/components/objects/inspection.json` holds display labels, photographic credits,
  frame measurements and the 69 observations. Each Met record is linked by its numeric
  object ID in `ref`. Check the official record and its Open Access flag before adding a view.
  The lamp uses DT477, the dish DP132500 and the reverse of the astrolabe DP170387.
  Those three are alternate photographs, so do not substitute the graph thumbnail.
- Measure each entire, uncropped photograph at a reference height of 900 units. Use that
  coordinate system for the bounds, optional silhouette and marker positions. Check the
  detail against the original before writing its note. Recheck every marker when a source
  changes. The original remains available from **Object record**.
- The graph supplies localized titles, summaries, sections and record links. UI strings live
  in `labels.json` for all seven languages. The close-reading notes, short photo captions,
  source descriptions and measurements are in English. English-language elements are
  marked separately where they appear alongside localized record content.

### Interaction and checks

The viewer uses the browser's image decoder, CSS transforms and SVG clipping. It requires
no GPU API or runtime data service. A missing clip path leaves the complete photograph
visible. A failed original leaves the preview in place. If neither loads, the visitor
can follow the source record. Without JavaScript the page links to the section browser
and the original photographs. Animations respect reduced motion.

Run `npm test -- scripts/collection-gallery.test.ts` to check the landing order, label sets,
source records, CC0 media, distinct objects, view keys and marker bounds. Then check the
built pages in English and an RTL language at desktop and phone widths.

1. Confirm one collection card follows Hadith and the full shelf still works without scripts.
2. Search by accession or Arabic title, filter by section, open a close-up and return.
   Verify that the selected result regains focus. Check an empty result and the clear button.
3. Try both sides of the astrolabe, a manuscript and a ceramic. Compare the original pixels
   setting to the source, pan with arrows and drag, navigate between details with Shift and
   the horizontal arrows, then reset with 0. Test Escape, focus return and reduced motion.
4. Save an object, reload, remove it, and check the storage-disabled path. Verify all links
   in the record dialog and confirm zoom controls still have accessible names after resizing.

# Museum Without Walls: interface engineering

This guide is the extension map for the December 2026 redesign. The museum is a
static, source-backed application. Its changing entrance samples existing records;
it does not generate historical facts or call a model in a visitor's browser.
The owner's scope and preservation requirements are recorded in
[the implementation contract](2026-12-museum-without-walls-proposal.md).

## Where a change belongs

| Concern | Source | Contract |
|---|---|---|
| Main navigation, language alternates, metadata and preferences before paint | `site/src/layouts/BaseLayout.astro` | Preserve canonical/hreflang/JSON-LD and every menu destination; retain separate programme release switches. |
| Complete footer and institutional/resource links | `site/src/components/SiteFooter.astro` | Inner pages render it directly; the homepage uses BaseLayout’s after-main slot. Keep its unique `museum-footer` ID and full destination list. |
| Homepage assembly and original museum modules | `site/src/components/Landing.astro` | Original sections and anchors stay server-rendered in the native `#museum-directory` sequence, with no disclosure gate. |
| Scrolling intro shown before the homepage | `MuseumIntro.astro`, `site/src/lib/museum-intro.ts`, `museum-intro-head.js`, `site/src/data/museum-intro.json`, `site/src/data/intro/`, `site/public/shell/intro/` | Mounted from `Landing.astro`'s head slot only. It never changes the homepage markup or reading order. See [museum-intro.md](museum-intro.md). |
| First-screen welcome, search and ten doors | `MuseumArrival.astro`, `ViewpointArcade.astro`, `museum-arrival.css`, `museum-sequence.css` | Reuse the nine `VIEWPOINTS` visitor paths and tenth Browse door, including their existing labels, artwork, hunt and saved-choice controls. |
| Native home scenes and continuation cues | `MuseumScene.astro`, `museum-sequence.css` | Ordinary vertical document flow; optional CSS view-timeline depth. No wheel interception, forced snapping, hidden scenes or essential text clipping. |
| Measured home chapter depth | `site/src/lib/museum-scene-depth.ts`, `site/src/scripts/museum-scene-depth.ts`, `museum-scene-depth.css` | Explicit scene allowlist and actual body/header/trail measurements; no transformed camera, map or calendar ancestors. |
| Visit discovery and compact chronology | `VisitDiscovery.astro`, `museum-arrival.ts` | Visitor-initiated changes and native record links; preserve selection and history, without an automatic carousel. |
| Small real explorer on arrival | `ArrivalExplorer.astro` | Project only selected sourced moments from `lib/explorer.ts`; dates use the existing formatter and retain uncertainty. The list is selected moments, not a complete or proportional chronology. |
| Continuing home rooms and local visit state | `MuseumJourney.astro`, `site/src/scripts/museum-journey.ts`, `museum-journey.css` | Append ordinary sections after the original modules; preserve prior cards, focus, footer access, print and Back. |
| Continuing-room eligibility and data | `site/src/lib/museum-journey.ts`, `site/src/pages/[lang]/wander/rooms/[bucket].json.ts` | Static projections of existing records with complete sourced excerpts; no new graph facts, rewritten historical prose or runtime service. |
| Continuing-room interface words | `site/src/data/museum-journey.json` | Keep the same control/status keys in all seven languages; actual record names and summaries remain in their content owners. |
| Record content, sources, reading levels and related records | `site/src/layouts/EntityLayout.astro` and its existing child components | Keep all record fields, citations, bibliography, reading controls and onward links. |
| Semantic colors and typography | `site/src/styles/museum-theme.css` | Text uses semantic text tokens. Decorative gold is not a text color on light surfaces. |
| Fluid inner-page composition and readable context | `site/src/styles/museum-layout.css`, `EntityLayout.astro` | Fill the available page width while preserving the existing prose measure, DOM order, IDs and native controls. Keep original diagram/camera geometry. |
| Shared museum presentation | `site/src/styles/museum-ui.css` | Scope to the museum shell. Do not globally resize interactive SVGs, canvases or camera stages. |
| Visit artwork and frame details | `MuseumAtmosphere.astro`, `MuseumArtCredit.astro`, `museum-atmosphere.css` | Allowlisted architecture grounds, complete ornamental words, visible illustration credits and one stable setting per visit. Never apply decorative filters to the official logo. |
| Inner-page decorative motion policy | `site/src/lib/museum-inner-motion.ts`, `museum-inner-motion.css`, `BaseLayout.astro` | Explicit route-family registry and stage exclusions; only the credited decorative ground moves. Unknown families remain static. |
| Read-only browser chapter markers | `site/src/components/sig/ShelfPage.astro`, `museum-browser-chapters.css` | Only the decorative rule grows; cards, filters, pagination, text and source order stay still. |
| Complete art record and provenance room | `site/src/pages/[lang]/art/[slug].astro`, `museum-art-detail.css`, `site/src/data/architecture-art.json` | Whole artwork with its existing title, credit, disclosure and related links; sticky inspection only where space permits. |
| Appearance, motion, text size, television and menu behavior | `A11yPrefs.astro`, `site/src/shell/shell.js` | Preserve existing preference keys, keyboard operation and root language redirect behavior. |
| Fullscreen, share, copy, print and local screenshot tools | `PageTools.astro`, `page-tools.css`, `site/src/shell/page-tools.js` | Capability detection and explicit visitor actions; never request capture permission on page load. |
| School/University shared page utilities | `shared/page-tools/`, `tools/build-museum-shell.mjs`, each app's existing shell/client/style and seven dictionaries | Generate runtime/style/labels from museum owners; bundle locally with each app. Preserve privacy, offline manifests and existing print/export/Explorer actions. |
| Standalone collection inspection | `pages/[lang]/collection/gallery.astro`, `components/objects/` | Camera coordinates, controls, keyboard behavior and history remain authoritative. Existing seven-language chrome belongs in `objects/labels.json`; sourced inspection text and coordinates stay in `objects/inspection.json`. |
| Shared museum UI words | `i18n/{ar,en,ur,fr,es,tr,id}.yaml` | Add the same keys in every language. The `museum` block owns new shared interface labels. |
| School appearance and settings | `school/src/styles/site.css`, `school/src/client/ui.js`, `school/src/client/panels.js`, `school/i18n/` | Keep the head's initial appearance consistent with Settings; retain none/session/local memory choices. |
| University appearance and reading | `university/src/styles/app.css`, `university/src/client/main.ts`, `university/tools/lib/pages.mjs`, `university/src/i18n/` | Preserve Sepia alongside System, Light, Dark and White; native controls, print and prepaint must agree. |
| University learner recovery | `university/src/client/store.ts` | Keep v1 records, import/export and existing storage names compatible; transaction completion, not request success, commits a save. |
| Cached-page and rollback asset compatibility | `tools/deploy/retain-astro.py`, `compatibility-bridge.json`, the two museum asset deployment workflows | Preserve immutable asset generations and the explicitly reviewed stable resources before publication. Keep manual approval and existing eligibility/security gates. |
| Historical facts and prose | `data/<class>/<slug>.yaml`, `content/<lang>/<class>/<slug>.md` | Continue the existing editorial, source, translation and publication contracts. Do not move prose into component markup or decorative assets. |

Component paths without a directory above are under `site/src/components/`;
stylesheet paths are under `site/src/styles/` and client scripts are under
`site/src/scripts/`. Keep helpers with their existing domain rather than
duplicating dates, geography, search or graph logic in the entrance.

Change interface wording in its owning seven-language dictionary, not in a
historical summary to make a card fit. The entrance reuses `viewpoints` and `hunt`
in the main YAML dictionaries; Journey controls use their separate JSON copy
owner. Record titles, translations, summaries, educational facts, sources and
graph relationships continue through the existing data/content editorial rules.
A presentation projection may select an existing complete sentence, but must not
invent a connective historical claim between independently selected records.

## Composition and reading order

The first screen offers a genuine GET search and the existing visitor-path arcade:
nine `VIEWPOINTS` doors followed by **Browse everything**, linking to
`/{lang}/browse/`. The arcade is mounted once in `MuseumArrival` with its
`entrance` variant. `#viewpoints`, `#vps-t`, translated names and descriptions,
`Door` artwork, hunt link, last-choice status and Reset remain intact. The nine
museum wings and complete explorer directory remain in the later native scenes
and navigation; no graph class or destination is replaced.
The official logo remains small in the header. The central space belongs to useful
content, rather than a branding panel.

The owner's later scrolling requirement replaces the closed whole-museum gate.
At 1280×720, 1366×768 and larger ordinary desktop sizes, the entrance's search,
ten complete labels/descriptions, visible door artwork and onward cue should fit
the first viewport. The entrance uses ten columns above 1100 CSS pixels, five at
1100 and below, and single-row cards at 680 and below. Short desktop heights
scale door artwork first; no essential text is hidden or truncated. Larger text,
TV mode and compact viewports may extend the scene naturally.
**The full document is intentionally taller than the viewport.** Do not reuse the
old assertion that the complete document has no vertical scrollbar. Scrolling
continues into the chronology/discovery scene, then existing pathways, learning,
calendar, wings, explorers and other original modules. Each onward cue is a native
fragment link; scrolling, PageDown, touch and browser history need no animation
script. All scenes exist without JavaScript. No wheel interception or mandatory
scroll snapping is used.

`MuseumScene` permits chapter depth only for the explicit allowlist in
`museum-scene-depth.ts` and after its actual content fits below the header.
Supporting browsers use local view timelines when effects, motion, contrast and
TV preferences allow. Text stays fully opaque; a focused scene stays still.
The script measures geometry after fonts and layout changes; it does not animate
scrolling. Inner map, graph and inspection engines must not be wrapped in an
animated home scene. Large text, short screens, mobile, text spacing
and expanded panels grow naturally. DOM order remains keyboard and reading order.
Keep full labels and usable targets rather than ellipsis or tiny type. Reduce
decoration, spacing and unused gaps first. The header remains above the fixed
record exploration bar, including during native zoom and compact-menu use.

The discovery candidate list belongs to `Landing.astro`. Its small per-language
pool admits a complete opening sentence from the existing summary, or an existing
localized `education.did_you_know` fact, after the normal citation/link cleanup.
The 160-code-point admission bound selects suitable existing copy; it never
truncates a sentence or changes the record. Keep at least eight discoveries and
people, places and objects represented in every language; the build rejects an
insufficient pool. Longer records remain in the original homepage modules,
wings, search and full record pages. Do not write replacement historical prose
inside the component or choose an English excerpt simply because the local one
is longer. Titles and excerpts retain their own language and direction metadata.
Keep the entire bounded candidate list in `site/src/lib/sample.ts`'s `PINNED`
records too, along with every direct event destination in `ArrivalExplorer.astro`.
Browser checks follow the actual random discovery and moment links; a link-check
placeholder is not a record page. `scripts/sample.test.ts` checks this sampling
contract, while full builds continue to emit every record independently of it.

The timeline preview and discovery desk are independent invitations. Do not
invent a historical relationship to make a random pairing look connected.
"Read the story" opens the record; "Open the timeline" opens the selected prepared
subject. Derived dates keep the existing formatter's dagger and a native
disclosure with the existing translated calculation note. Internal arrows follow
the page's direction; a search submit button needs no destination arrow.

Record breadcrumbs end with the current record while retaining every linked
ancestor. The translated class remains visible beside the dates. A secondary
name stays aligned with the page and isolates its own language using `bdi`.
Associated places are a labeled list: predicate order is not a travel chronology,
so do not connect them with directional arrows. Preserve all places and their
existing order, links and source content.

`#museum-directory` is a normal `div` within `main`, holding the original
homepage modules in ordered scenes. Existing `#tour`, `#wings`, `#explore` and
other historical anchors remain on their original content. The homepage has no
`<footer>` landmark: `Landing.astro` renders `SiteFooter` with `home` inside the
collapsible `#museum-journey-resources` disclosure, as
`<nav id="museum-footer">`. Inner pages render it as `<footer>` from
BaseLayout. Do not duplicate its ID. `checkIslamGuide` in
`scripts/check-site.ts` looks for that homepage `nav`.

Home wrappers also fill the screen with the same bounded logical gutters;
the old 1100/1240/1440px wrapper caps must not reappear on ultrawide rooms.
On large, tall displays the entrance type and door ornaments scale with available
space; short desktop views retain their compact fit rules.

Short modules share a scene when a separate viewport would add empty travel.
The calendar contains the coverage summary; World and Future share a two-column
room that stacks on smaller screens. Keep `museum-coverage` and `museum-future`
on the corresponding nested content. The art strip uses four, two or one columns
and retains all four images, alternatives and original gallery destinations.
The discovery wayfinding row uses actual links to `#explore`, `#footer-about`
and `#footer-resources`; its former inert navigation-like sentence is removed.
The entrance reuses the existing `viewpoints` and `hunt` dictionary entries in
all seven languages. Its tenth door uses `viewpoints.all_name` and `all_line`;
`museum.explorers_door_note` is retained for compatibility with earlier markup.

The shell's ancestor-disclosure and print compatibility still support cached
older markup, but new homepage scenes do not rely on them. Native links, search
and the server-rendered first discovery work without script. Enhanced discovery
and subject controls appear after their handlers install. CSS that styles the
entrance shortcut links must target direct children: a broad descendant `a`
rule would reveal all four atmosphere-credit alternatives at once.

Collection entry patterns were rechecked against the [V&A collection](https://www.vam.ac.uk/collections),
[Met collection](https://www.metmuseum.org/art/collection) and
[Rijksmuseum collection](https://www.rijksmuseum.nl/en/collection) on 18 December
2026. These provide useful precedents for direct search, thematic browsing,
curated discoveries and stories beside collection records. They are references
for information architecture, not copied templates, artwork or evidence that our
own accessibility and performance checks pass.

## Continuing discovery after the original rooms

`MuseumJourney` follows the complete authored `#museum-directory` sequence and
precedes the after-main footer. Its first room is server-rendered. Additional
rooms are ordinary named sections with native record and explorer links; they do
not clone original scene IDs, replace the nine wings or change the 104-card
explorer directory. The full contract and owners are in
[Continuing homepage discovery](museum-journey.md).

The client requests one of 512 deterministic localized JSON buckets under
`/{lang}/wander/rooms/{bucket}.json`. These are UI projections of the existing
graph, with the same reference-apparatus and individual-verse exclusions as
Wander. A record without a suitable complete preview remains available through
its ordinary page and indexes. Labels and excerpts carry their actual language
separately; fallback text must not be relabeled as a translation. Keep opening
sentences and educational facts complete, with no generated historical prose.

Automatic continuation requires deliberate page-scrolling intent near the tail.
It must not hijack a wheel, touch gesture, arrow key, nested scrollport or camera.
Keep the native continuation control available, preserve every earlier room,
and cancel a pending automatic insertion when the visitor pauses, navigates to
the footer, prints or changes to an incompatible preference. Keyboard and
low-resource/reduced modes must remain usable through explicit continuation.
New content must not steal focus after the visitor has moved elsewhere. Loading
and restoration should not flood a polite live region with automatic updates.

The visit's seed, room count and departure anchor belong to the namespaced
`museumJourney` history field. Merge other owners' state, preserve native URL
fragments and never add history entries merely for an append. A new visit or
reload can choose a fresh path; Back must restore the existing visit, including
when it had only the initial room. Cold reconstruction must yield and stop before
its restoration scroll can override fresh keyboard, wheel or touch input.
BFCache already retains the document: do not duplicate its loaded rooms.
Storage denial must not remove the current room, controls or native links.

The fetch cache and recent-destination list are bounded; accumulated room DOM is
not. `content-visibility` may avoid offscreen rendering but does not make an
arbitrarily long session constant-memory. Preserve earlier cards for Find,
focus, references and scrollback. Any responsiveness guard should pause only
automatic additions, keep manual continuation, and use actual local work rather
than CPU benchmarks, browser-specific heap profiling or tracking telemetry.
Do not describe a timing signal as measured memory pressure.

Print pauses further insertion and prints the rooms already opened, preserving
their words, native destinations and order. It must not fetch new rooms to fill
the print layout. The original Dive, University and School promotional banners
retain their established print exclusions; that exact otherwise-empty learning
scene may collapse, while other authored sections remain printable. Printing
does not delete their DOM text or links. Check the actual Print control, native
PDF lifecycle, print CSS and screen restoration separately.

The graph-wide Journey pool is deliberately larger than an HTML SAMPLE build.
Do not pin the whole graph or silently choose easier cards to conceal missing
sample pages. Record any missing selected destination as a failed sample flow,
then verify it against the actual full emitted corpus. Development full-route
proof, projection/unit checks and final compiled navigation are different
evidence scopes. The current integration still requires a successful frozen
build and its native browser checks; this guide does not assert that they ran.

## Appearance, adaptation and continuity

Light and dark retain the existing `theme` preference. White is represented by
`data-theme="light" data-surface="white"`, with `a11y:surface=white` in optional
local storage. Do not introduce a third incompatible `data-theme` value.
`--fg`, `--muted`, `--link`, `--focus`, `--card` and `--bg` describe meaning;
random decorative palettes must not override them. The owner's later requirement
is true low-light dark mode: reading panels, cards, menus and controls must also
be dark, with matching readable text. Do not retain bright paper panels inside a
dark shell. Print remains a separate white-paper presentation. Preserve original
art assets rather than applying a blanket inversion to the page.
Appearance changes must update foreground and surface colors together. Avoid
background-color fades on appearance-bound cards: an immediate text change with
a fading old surface briefly makes both Light and Dark unreadable. Border and
visitor-triggered motion may remain when reduced motion allows it.

Appearance and accessibility choices restore on reload, BFCache and storage
events. Blocked storage must still allow changes for the current document.
Keep preference changes synchronized across the prepaint reader in
`BaseLayout.astro`, the shared `site/src/shell/shell.js`, and the standalone
gallery's head reader in `pages/[lang]/collection/gallery.astro`. The gallery
does not use BaseLayout or the whole shared shell. School and University keep
their own readers and storage choices; do not impose the museum's binary theme
attribute on their existing explicit White or Sepia values.
System reduced motion and explicit reduced motion take precedence over full
effects. Optional `saveData`, effective connection type, memory and core-count
hints can reduce decoration; missing hints preserve the same functionality.
These hints are not a CPU-speed measurement or a visitor profile. Never hide
records, search, languages or navigation because of a device hint.
Subscribe to media-query changes with `addEventListener` when available and
`addListener` on older implementations. One unavailable enhancement must not
abort the rest of the shared shell. Keep a solid banner background beneath
optional color-mixed gradients so older CSS engines retain readable text.
The header's Font toggle selects reading typeface, not text size; size and line
spacing belong to Accessibility. Keep the button's pressed state synchronized.
The collection inspection viewer also defers original-resolution photography on
data-saving or 2G connections until a visitor zooms, selects a detail, or requests
the original size. Previews and source links remain available. Do not interpret
reduced motion alone as a request for lower image quality.

Television mode is explicit. Its larger controls and stronger focus should work
with a keyboard or remote; directional navigation is limited to marked regions
and must not steal keys from inputs, editors, media or explorer interaction.

Discovery, subject and artwork choices use optional per-tab session storage and
validated fields in the existing `history.state` object. Merge those fields;
do not overwrite another component's state. Do not add a URL parameter or history
entry solely for visual variety. New arrivals vary the choices; Back restores
the visited composition. Nothing rotates while someone reads, types or hovers.
URL-only history writers must pass `history.state` through unchanged. A graph or
timeline writer that owns a selection field merges that field with the existing
object. This includes the homepage Hijri widget, maps, graph views, workbench,
Tour3D and prepared time-browser subjects.

Native fragment links create new browser history entries, including scene
continuations on the homepage and citations on inner pages. `BaseLayout.astro`'s
prepaint owns `museumAtmosphere`: it saves the current root attribute initially
and on `hashchange`, so a citation entry survives a later fresh-home visit even
without back/forward caching. The homepage-only `museum-sequence.ts` fills
missing `museumArrivalSubject` and `museumDiscovery` fields from the visible DOM
initially and on `hashchange`. Existing saved fields win during initialization;
a delayed module must not replace restored state with server-rendered defaults.
`ArrivalExplorer.astro` and `museum-arrival.ts` remain the selection and restore
owners. These snapshots merge unrelated object fields, leave primitive and
array state untouched, catch unavailable-history failures and never intercept
links, add entries, change a fragment, or perform scrolling.

`landing-random.ts` owns `museumFeatured`: the featured entry shown in each wing,
as wing key and destination. It shows those entries again when a Back or Forward
rebuilds the page, draws afresh on a new visit or a refresh, and fills the field
on `hashchange` like the others. Before 19 December 2026 the entries were drawn
again on every load. A title of another length then moved everything below the
wings by one to four lines of text, so a reader who came Back to a rebuilt page
was 15 to 97 px from the place they had left. Anything else the homepage draws
at random above content a reader can reach needs the same treatment.

An arrival at a homepage fragment is never animated. `museum-sequence.css` keeps
`scroll-behavior: auto` on the homepage root until `museum-sequence.ts` sets
`data-museum-settled`, two animation frames after the load event; without
JavaScript the mark is never set. Safari's engine (WebKit, which every browser
on iOS uses) abandons an animated jump when late fonts or pictures change the
layout under it. Measured on 19 December 2026 with fonts and pictures held back
by 700 ms: `/ar/#tour`, `/ar/#wings` and `/ur/#tour` left the reader at the top
of the page in 16 of 18 arrivals, while `/en/#wings` arrived every time; without
JavaScript the same addresses failed with no delay at all. Chromium and Firefox
arrived in every case. Smooth scrolling for links followed after the load is
unchanged, and the intro sets its own scrolling on the root while it plays.
Inner pages keep the site-wide `html { scroll-behavior: smooth }` of
`global.css`: changing that rule rewrites every page, so it belongs in a batched
shell change. The `fragment-late-*` cases of `tools/site-audit/` hold this; run
them in WebKit after changing homepage scrolling.

The paired World/Future room resets the owning teaser margins with enough
specificity to override Astro's scoped component rules. Equal percentage heights
apply only to side-by-side columns above 760px; stacked cards use natural heights.
Check the continuation link by pointer and keyboard at both narrow and short
viewports when changing this room. A visually plausible card can otherwise
extend over the following link without creating horizontal overflow.

## Art, corners and materials

The four setting IDs are `arcade`, `vault`, `court` and `screen`. Their anonymous
architectural lines are original interface ornament, not reconstructions of
named monuments. The masks are cached assets at `site/public/brand/museum-*.svg`,
so path data is not repeated in every page. The existing eight-point lattice connects frame edges without
implying graph relationships. Content stays legible on its own surface.

The image allowlist is intentionally small:

| Setting | Existing asset under `site/public/media/architecture-art/` | Attribution |
|---|---|---|
| Arcade | `arch-great-mosque-cordoba-prayer-hall.webp` | Modern AI illustration; use the existing illustration badge and its art detail link. |
| Vault | `ottoman-hammam-dome.webp` | Modern AI illustration of a hammam dome; use the existing illustration badge and `/[lang]/art/ottoman-hammam-dome/`. |
| Court | `alhambra-generalife-garden.webp` | Modern AI illustration of the Generalife garden; use the existing illustration badge and `/[lang]/art/alhambra-generalife-garden/`. |
| Screen | `mashrabiya-screen.webp` | Modern AI illustration of a wooden screen; use the existing illustration badge and `/[lang]/art/mashrabiya-screen/`. |

Metadata and localized names remain in `site/src/data/architecture-art.json`;
credit links go to the existing localized art pages with an internal arrow that
follows the reading direction. These are illustrations, not documentary photographs
or CC0 collection photography. Keep the badge correct if an asset changes.
Do not randomly sample the
whole art catalogue as background decoration: its photographs and illustrations
have different provenance. The four inspected, non-lettered architectural views
may use `cover` across the viewport: their image boundary must not become an inset
paper rectangle. The single raster remains behind opaque controls and reading
cards; decorative SVG linework is quieter beside it. No extra artwork card or
image request is needed. Keep each scene stable for the existing history entry.

Calligraphic collection works are not part of this full-viewport background
allowlist. Keep any calligraphic work used elsewhere whole, upright and unmirrored;
never apply `cover` to it. The earlier Met assets remain available through their
unchanged art records and collection routes. Do not reintroduce their rectangular
mounts as wallpaper to obtain decorative writing.
Do not invent a transcription, detach letters or imply that unidentified writing
is a particular verse. The museum's Arabic name may use the existing approved
wording and typeface, with joined letters, `lang="ar"`, `dir="rtl"` and no tracking.

The ornamental `museum-ink-knowledge.svg` and `museum-ink-trace.svg` contain the
complete Arabic words علم and أثر, shaped from the repository's existing Amiri
font and converted to upright outlines. `museum-ink-thread.svg` is original,
non-lettered penwork. They are interface ornament, not historical calligraphic
artefacts, a Quran verse or a reconstruction. Keep the complete words intact,
unmirrored and outside opaque reading surfaces. The bundled font licence belongs
beside these assets. Compact, low-effects and reduced-motion views omit them.

The Islam introduction uses the already published 1908 photograph of the
Prophet's Mosque in Medina (`media/prophets-mosque-1908-mirat-al-haramayn`) with its
existing localized label, attribution and record links. Keep it complete and
uncropped. The previous Met mihrab remains a separate related-collection link;
its credit must never be presented as the Medina photograph's source. The visible
Sunni framing reuses the existing translated foundation goal and links to
`foundation/#goal-h`; it does not replace or edit historical prose.

Artwork and ornament are pointer-inert and hidden from assistive technology;
credit links remain ordinary readable links. Reduced effects, high contrast,
forced colors and print omit ornament. Check the network as well as appearance:
an invisible image must not consume bandwidth in the low-data path. A failed
optional image leaves a complete usable museum.

The art-detail layout keeps the complete image and its existing provenance
together. Its native full-size link remains available; wide/tall screens may
keep the figure beside longer context, while narrow screens and print return
to normal flow. Do not turn an art record into cropped wallpaper, mirror Arabic
lettering, imply an illustration is documentary photography, or detach its
credit from the work it describes. Interface ornament and a historical artwork
have different provenance and must remain distinguishable.

Homepage depth belongs to a scene-local timeline, not total document-scroll
percentage: adding Journey rooms would otherwise move the background backwards
at a fixed viewport. The shared architecture ground stays fixed while the
allowlisted chapter's non-lettered foreground supplies depth. Inner reading
pages use the separate explicit motion registry, and `ShelfPage` chapter rules
animate decorative paint only. No shared rule may transform a canvas, graph,
map, fixed/sticky tool or its ancestor. Reduced motion/effects, high contrast,
forced colors, TV, print, no script and unsupported APIs retain ordinary content.
See [Native museum motion](museum-motion.md) for exact ownership and exemptions.

Inner-page banners use an opaque lapis ground. Keep ornament outside the readable
wrapper, remove the cropped duplicate logo, and retain the complete official logo
in the header/About. Natural padding and a 76ch maximum lede width reduce excess
height without hiding, clamping or rewriting a word. Larger text and narrow screens
remain free to grow. The ten visitor-path doors have no connector that implies a route
or chronology. Dark opacity must also apply to System under an operating-system dark
preference; explicit Light and White must override it.

## Browser tools and explorer boundaries

Page tools share the actual current URL, retaining meaningful query/hash state.
Clipboard failure offers a selectable URL. Fullscreen and native sharing are
shown only where supported. Print invokes the browser's print/PDF flow. Screenshot
capture uses the browser's own chooser after a visitor click, saves a PNG locally,
and stops every media track on success, failure or cancellation. It does not
upload a screenshot. Label simulated capture tests separately from real browser
permission or clipboard tests.

School and University consume the same authored PageTools behavior through the
generated `shared/page-tools/runtime.js`, `style.css` and `labels.json`. Their
existing bundles include these locally; no runtime request crosses to the museum.
`shared/page-tools/render.mjs` adapts the markup and `check.mjs` rejects missing,
empty or stale labels in every supported language during either production build.
Only the explicitly partial School unit-fixture adapter may declare a smaller
language set; missing production dictionaries never imply a smaller contract.
Regenerate all three outputs with `node tools/build-museum-shell.mjs` and retain
the generated-parity gate. Keep exact shared-path triggers and sparse inputs in
both apps' check/build workflows; do not widen them to unrelated products.

School changes interface language in place. Refresh its toolbar text and status
data attributes, then dispatch `page-tools:labels` on the same menu; never replace
the menu, duplicate handlers or interrupt a capture to translate its controls.
Its sole new input is an unnamed, readonly current-URL copy fallback, inside the
toolbar. Retain the privacy assertions against writable, named, duplicated or
misplaced inputs. Utilities never read learner state or change the memory choice.
University keeps its existing Explorer fullscreen target and native Focus/export
controls; failed fullscreen attempts expose a localized polite status within the
Explorer. The root language dispatcher and bare 404 remain minimal entry shells.

After a shared edit, rebuild and verify both education release artifacts and their
offline manifests, as well as the museum. Record the app tree, shared inputs,
canonical owners and dictionary hashes; an app-only tree hash no longer fully
identifies its interface. Repeat native language changes during fullscreen,
keyboard exit, blocked-storage, offline, print and explicitly labeled simulated
capture cases. A prior app build cannot validate later shared source changes.

Map, timeline, graph, collection, text and learning explorers keep their own
interaction models. Use their existing sources, controls, alternate list views,
deep links and full-screen behavior. Shared styling does not authorize changing
camera axes, date semantics, graph predicates, history or saved progress. A visitor
must be able to go from an explorer to a record, a related record and a citation,
then return with meaningful state intact.

School and University are secondary redesign surfaces with independent release
contracts. Preserve University sepia and the School's opt-in memory/quiet/low-data
settings. Games and DIVE are outside this redesign: change only their museum
entry pages and links. A main-site pass proves nothing about an independent host.
The external Shopify source is absent; preserving its links is not a theme change.
The small embeddable widgets retain their no-script, no-storage contract. They
use `prefers-color-scheme`, without reading the museum's saved preferences.
An embedding element can influence that media query in supporting browsers;
see [MDN's embedded-element guidance](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/%40media/prefers-color-scheme).
Do not assume identical iframe inheritance in every engine. Their printable
output uses white paper. Do not add tracking, storage or a shared application
shell to these widgets merely to synchronize a preference.

School appearance is an optional field in `school.v1.set`. Updating settings in
memory mode `none` updates only the current page's state; it does not opt a child
into storage. Clearing School memory returns appearance to the device setting.
The three origins keep their own appearance preferences: each application starts
from its own saved preference or the device setting, with coordinated palettes
and an accessible local appearance control, and returning to the museum restores
the museum's own choice.

One thing crosses, in one direction, by the founder's request of 19 December
2026: the museum's appearance goes with the museum's links to School and
University, so that neither opens dark beside a light museum, or light beside a
dark one. Until that day the rule was full independence, and a visitor with the
museum in Light on a device set to dark found School and University dark.

- **How it travels.** `site/src/shell/shell.js` adds
  `#theme=system|light|dark|white` to a link to either host as it is followed,
  and takes it off again at once, so the page's markup and a copied link stay
  plain. A fragment is never sent to a server. Nothing else may be added: no
  query parameter, no cookie, no language, no learner state, and nothing on any
  link that leaves School or University. School's plain-link and no-referrer
  contract (School requirement R4.5) is otherwise as it was.
- **When it is taken.** Only when the destination would otherwise open in the
  opposite of the museum: dark for light, or light for dark. A destination that
  already agrees keeps its own choice, so School's White and University's Sepia
  outlast a visit from a light museum. The museum's White is always taken. The
  first-paint scripts apply the rule and take the fragment out of the address
  (`school/src/client/ui.js`; the inline script in
  `university/tools/lib/pages.mjs`, with `university/src/client/appearance.ts`).
- **Where it is kept.** University saves it as `prefs.theme`, as it saves a
  choice made in its own selector. School saves it in `school.v1.set` only where
  the learner has already chosen a memory. With no memory chosen, School stores
  nothing (its decision D8) and the appearance lasts for the visit instead: a
  School link that is followed hands it to the next page in the tab's name,
  which that page empties before it paints (a link opened in a new tab carries
  the same fragment), and each page notes it on its own entry in the tab's
  history (`history.state.look`), which brings it back on a reload or on Back.
  The reader's own choice in School's Settings, or "Clear this browser", ends it.
- **Never leave a name on the tab.** Chrome hands a tab's name to the next site
  opened in that tab (Firefox and Safari clear it; measured 19 December 2026),
  so a name kept for the whole visit would tell that site where the reader had
  been. School sets it only while one of its own links is followed, and empties
  it on the next page, on any click the page answers itself and on the reader's
  next touch or key press (School decision D47).
- **A reader who opens School or University on its own** is not touched. With no
  such fragment and no such tab name the old paths run unchanged; both sites'
  tests hold that for every saved choice on a light and on a dark device
  (`school/test/e2e/appearance.spec.mjs`, `university/test/appearance.test.ts`).
- **The museum's side is one block** in the shell, held by
  `scripts/museum-shell.test.ts`: the two hosts and their test-copy hosts only,
  `https` only, never a link that already has a fragment, and nothing but the
  fragment. `scripts/school-front.test.ts` and `scripts/university-front.test.ts`
  still hold that the links in the page's markup are plain.
University uses its existing `prefs.theme` and `oie-prefs` cache. Its new optional
`oie-pending` recovery journal is written before repainting a nonquiet save and
when leaving with dirty quiet edits. A valid complete pending v1 record takes
priority over an older IndexedDB record; a small recovery marker may instead
refer to the existing `oie-state` fallback when quota permits only one full copy.
The head reads the same valid recovery preferences before paint. Clear a journal
only after its corresponding transaction completes, without erasing a newer
revision or another tab's different journal. Keep transaction-failure, immediate
reload, reset, import and unavailable-storage tests when changing this code.
University navigation uses a font-relative compact breakpoint, and its homepage
cards use wrapping/auto-fit tracks with font-relative minimums. Check actual
larger browser default fonts as well as viewport resizing; a fixed pixel grid can
fit at 16px and fail at 32px without the visitor changing the screen.
Its lesson and course strips reveal the complete focused link by moving only the
horizontal strip. Keep native Tab order and link behavior; `scrollIntoView` on a
sticky child can interfere with the document's own scrolling. The programme
heatmap uses a restrained, capped color mix so even a value above the nominal
scale retains readable numerals in Light, Dark, White and Sepia. Preserve the
actual hours and table relationships when changing its palette.

## Checks and future maintenance

The repository's existing validation, unit, build, static, accessibility, weight,
performance, Worker and release gates remain authoritative. New preservation
evidence supplements them. Record exact commands, commit, runtime, viewport,
appearance and result; a started or skipped check is never a pass.

Compare all emitted routes, sitemaps, redirects, canonicals, alternates, links,
fragments, forms, controls and asset contracts before and after a shared change.
Track intentional moves explicitly. Existing broken links or contrast failures
are separate from new regressions. Include multi-hop navigation, all seven
languages, all three appearances, Chromium/Firefox/WebKit, no script, keyboard,
320px reflow, large text, forced colors, storage denial and constrained-network
checks. Capture actual production-build browser screenshots and paired
performance measurements; development-toolbar screenshots are iteration evidence.

Astro intentionally inlines CSS. A shared style, layout or footer change can
rewrite every page. Keep `tools/deploy/shell-paths.list` and the i18n readers in
`tools/deploy/shell-impact.mjs` current when extracting shared components. Plain
files under `site/public/shell/` retain their separate cached-file contract.
The readable sources for `shell.js` and `page-tools.js` are now in `site/src/shell/`.
Run `node tools/build-museum-shell.mjs` after editing them; the existing unit suite
checks that served files match their source. The compiler is reused from the
repository's existing `tsx` toolchain; no browser dependency was added.

The redesign requests `/shell/shell.js?v=museum-2`. This is a fixed markup-contract
key that bypasses the pre-redesign browser cache; it is not a release version,
date or content hash and must not change with ordinary script edits. The served
file remains `site/public/shell/shell.js`, with the existing `/shell/*` cache
policy. Its generated code supports both layouts: `body.museum-shell` uses the
1100px compact breakpoint; older cached HTML retains its 720px breakpoint. Both
also use compact navigation at viewport heights of 500px or less.
Compact navigation stays a single column aligned to its start. The shell also
sets those two flex properties for cached older CSS, restoring its previous
inline values on desktop. Focus correction scrolls only the compact menu when
a keyboard target is clipped; it must not scroll the surrounding document.
Keep both paths while old HTML can still be served from caches.
Escape is handled only by an open child disclosure: the first press closes
Accessibility, Language or page tools and restores focus to its summary; the
next press closes the enclosing compact menu and restores focus to Menu. A
closed disclosure must not cancel that parent key event.

Compact navigation closes when keyboard focus leaves its owning menu, keeping
the newly reached control in place and visible. Exclude the Menu button itself
from that dismissal so pointer clicks still toggle exactly once. Test forward
and reverse native tabbing as well as Escape; Firefox can expose the actual
scrollport as an intermediate keyboard stop. Hidden controls inside closed
disclosures must not count as visible tab-sequence endpoints.
Header Wings/Explore, Accessibility and Language disclosures also close when
focus leaves their own panel, without restoring or redirecting that focus.
Do not attach this guard to unrelated content disclosures or native selects.

Release verification must cover a warmed unversioned-script cache followed by
new markup, and old markup loading the new script. Query-bearing script URLs
still count all shell bytes in `check-weight`; preserve its suffix fixtures and
budget failures. The deployment workflow already publishes assets before R2
HTML. Before an approved rollback, prepare and verify the asset/HTML pairing for
both cached markup generations. Retain compatible shell and other assets still
referenced by cached redesign HTML until those documents have expired or been
purged; replacing only the shell with its pre-redesign copy recreates the hidden
tools failure. Record the exact rollback build and cache treatment in the release
report. No deployment or cache purge is implied by these instructions.

The museum's full and shared asset workflows also retain complete immutable
`/_astro/` generations in the existing environment bucket, using a checksum
manifest, conditional write and read-back before a Worker changes. They share
one environment lock. A narrow fourteen-file stable-resource bridge comes from the
workflow revision, including when an older built artifact is selected for
rollback. Unknown bytes or insufficient capacity stop publication; no generation
is silently dropped. The bootstrap is verified against the observed deployed
production/UAT builds and frozen baseline, not an assumption that `main` is live.
See [the retention and rollback contract](../../tools/deploy/retained-astro-README.md)
for exact paths, hashes, limits, provenance and local-only verification commands.
Changing a bridged source requires reviewing its compatibility manifest in the
same change. Existing CI checks pin those bytes. This adds preservation checks;
it does not authorize a deployment, change cache policies or weaken eligibility.

Family-specific CSS lives in `site/src/styles/family-*.css`. Render it through
`InlineStyles.astro` with a `?raw` import at the actual component boundary.
An ordinary CSS import can be hoisted into every entity page even when its
component is absent. Preserve graph popup styles on SurahMap, the TodayCards
styles on all its consumers, and each family's responsive rules after its base
rules. Keep general buttons, bands and layout utilities shared. Moving styles
must preserve declarations and be followed by compiled-size and browser checks.
Use the `rewrites-all-pages` review label where required. The owner authorized
adjusting existing limits and budgets for this redesign on 18 December 2026.
Record each changed value and its measured usability, accessibility and payload
impact. Keep the checks running and preserve functional coverage; a budget change
is not evidence of faster loading. Deployment remains a separate approval.

Six HTML-plus-shell allowances change under the owner's explicit redesign-budget
authorization. All 86 route checks, every JavaScript limit and Lighthouse threshold
remain active. These are uncompressed HTML plus referenced shared shell scripts,
not network transfer or page-load timing measurements.

| Route | Original ceiling | Redesign ceiling |
|---|---:|---:|
| `/ar/learn/teachers/quiz/g11-chw3m-rise-of-islam/` | 150 KiB | 166 KiB |
| `/ar/modern/` | 170 KiB | 178 KiB |
| `/ar/modern/figures/` | 700 KiB | 716 KiB |
| `/ar/shabab/journey/` | 170 KiB | 187 KiB |
| `/ar/learn/daily/` | 150 KiB | 162 KiB |
| `/ar/shabab/daily/` | 150 KiB | 162 KiB |

The completed 508aa5c sample build measured 155.8, 165.0, 707.0, 176.3, 152.3
and 152.3 KiB respectively, with all 86 checks passing. Its ceilings were 158,
170, 708, 179, 154 and 154 KiB. The following fluid-layout, framing, ornament,
motion and short-window rules add 7,786 bytes under the existing CSS minifier;
the PageTools clamp adds 143 generated bytes. Eight additional KiB per near-limit
route covers that source-delta model and the small new frame/fragment attributes,
while preserving the earlier spare capacity. The other 80 allowances are unchanged.

This model is not a final compiled result. The final build must run the complete
weight gate, and the report records baseline and final bytes separately. Do not
claim faster loading from a larger allowance. Future growth requires measured
review. Family-specific style extraction and shell minification reduce payload;
content and functional coverage remain intact.

On 27 December 2026 the founder raised `/ar/modern/figures/` from 716 to 720 KiB, after build run
52119605011 measured it at 716.6 KiB. The same day the founder raised four more limits by 4 KiB each, because
the menu and footer links to the museums of religions add about 0.8 KiB to every page: the classroom quiz
(166 to 170), `/ar/learn/daily/` and `/ar/shabab/daily/` (162 to 166) and `/ar/shabab/journey/` (187 to 191).

When styling descendants created by a client script, Astro's scope marker exists
only on server-rendered nodes. Anchor the selector to a scoped static ancestor
and use `:global(...)` only for its dynamic descendants (for example,
`.mosque :global(.placed-chip)`). Verify the actual generated element after an
interaction, including focus, reduced motion and print, rather than checking
only the initial markup. See MosqueBuilder, JournalBook, TellItBack and Sprouts
Garden for these boundaries.

Rollback selects the reviewed older HTML/data build while retaining the cumulative
immutable assets and the compatible stable-resource bridge. A source revert of
the interface must retain that release infrastructure and be rebuilt and checked;
blindly reverting every asset can break redesigned pages still open in browsers.
Appearance/storage readers must tolerate older or absent keys. Publishing or
deploying the result remains a separate authorized action; a draft pull request
does not deploy the museum.

## Maintaining contrast in controls and illustrated cards

Pair each solid button surface with its own foreground. Education doors use
`--edu-on-accent`: a pale gold action needs dark ink, while the green and teal
actions retain white lettering. Do not apply one dark-theme foreground to every
accent. Explicit Light and White must still override an operating-system Dark
preference. The header theme shortcut listens for system color-scheme changes so
its accessible action name continues to describe the result of clicking it.

Pagefind loads its own generated stylesheet asynchronously. Its search input and
placeholder overrides use stable application classes with sufficient specificity;
do not depend on stylesheet arrival order or generated Svelte class names. Test
the actual placeholder opacity as well as its color, the input boundary, native
query/clear behavior, and the restored empty-state hint.

Time-browser cards place at least 80% theme ground over their existing cover
images. The CTA's explicit opaque foreground must win over the generic span
opacity. Recheck text against arbitrary bright and dark image content when changing
these stops; a passing screenshot of one photograph does not establish contrast
for every cover. The search field has an opaque semantic surface and a visible
border. Cover URLs, titles, dates, result links and search data remain authoritative.

## Reflow and graph reading

The shared inner-page wrapper uses the available width with a fluid 16–48px
logical gutter. Browser card grids gain columns as space permits. Entity reading
panels use their existing primary record, connections, related records and sources
as adjacent regions at wide sizes; no content is copied, removed or reordered in
the DOM. Keep `entity-primary`, `entity-context`, `entity-related-context` and
`entity-citation` at their existing semantic boundaries. The brief reading depth
and print return to ordinary one-column flow. Ordinary prose retains the existing
`--measure`; wide page surfaces must not create unbounded lines of running text.
The new stylesheet is a shared shell input: include it in compiled weight,
all-pages impact and browser regression checks.

Do not replace purposeful chart, dialog or task measures with a global full-width
rule. The Hijri wheel uses its existing caption and month/year links beside its
unchanged diagram on wide screens; its viewBox, 700px stage cap, month order,
readout, arrow keys and native destinations remain authoritative. Narrow screens
and print retain the existing source order and flow.

A depiction grid must shrink inside its actual nested panel, and full image
credits may wrap without changing their text or destinations. At widths up to
720px and heights up to 480px, the inner-page exploration toolbar stays available
in normal document flow. A fixed bottom bar can cover reading controls in a
320×203px viewport produced by native 400% browser zoom. Do not hide its actions
or clip the page to make a reflow check pass. Test actual browser zoom separately
from viewport emulation, wait for native smooth scrolling to settle, and verify
that keyboard and pointer targets are visible and unobscured.

Bound a card grid's minimum track by its available width, for example
`minmax(min(100%, 320px), 1fr)`. A fixed 320px track cannot fit inside a 320px
viewport after page padding. Apply this at the owning template; do not hide
document overflow or clip scholarly text. Literal URLs and source identifiers
may wrap with `overflow-wrap: anywhere` while their exact text and destinations
remain unchanged. Real two-dimensional tables retain their headers and cells,
with a named keyboard-accessible scrolling region where needed. Visually hidden
table alternatives must retain their accessible contents without contributing
their intrinsic width to the document.

The constellation graph positions labels independently of its unchanged nodes
and edges. Placement accounts for loaded fonts and viewport changes. Focus or
hover reveals a selected node's full name and relevant relationships; the card's
native disclosure lists complete subject–predicate–object triples with the real
links. Preserve logical source/target order and the direction-aware separator in
Arabic and Urdu. Escape returns focus to the originating node. Tiny scaled SVG
labels on a phone are not an independent readable view: retain the CSS-sized
detail card and complete connections list as reading alternatives. Do not infer
that collision-free labels are necessarily large enough to read.

Keyboard focus in a horizontally scrolling widget must reveal the actual
control through its owning scrollports, sticky header and explicitly marked
readout. Observe input modality without intercepting keys: pointer activation
and dragging must retain their original behavior. Cancel a stale keyboard focus
scroll only inside a genuinely overflowing widget. Oversized arcs cannot fit
entirely; reveal their visible intersection without alternating impossible edges.
Keep this separate from compact-menu focus and from camera-based diagrams.

SurahMap reveals keyboard-selected sections through its own existing viewBox,
reserving the toolbar and playbar while preserving node/path coordinates and
the initial/reset camera. Every readout opening owns its current return target;
Close and Escape restore that section, and Next preserves its button focus.
The automatic Journey continues when watched, but pauses when a visitor focuses
or directly uses the readout. Its interval must never replace a focused control.
Test real elapsed playback, mixed pointer/keyboard use and enlarged text as well
as static focus rectangles.

School's native radio controls require a visible focus ring after arrow-key
selection as well as after Tab. An existing named figure does not justify hiding
every drawing's accessibility tree. When an inline SVG root lacks a name, reuse
the approved figure alternative at the rendering boundary; preserve existing SVG
names, internal text, source artwork and review hashes. Check the affected built
lessons and the unchanged complete accessibility suite.

Spacing beside decorative arrows belongs in logical CSS margins or layout gaps;
leading whitespace inside an inline-block is unreliable. Repeat the landing fit
matrix after changing those margins, since a small added width can wrap a long
translation.

## Collection reference review

The subsequent [motion and flow research](museum-experience-research.md) records
the owner-supplied parallax examples, additional museum precedents, the selected
patterns by task, and the limits of the actual observations.


The collection landing pages of [the Rijksmuseum](https://www.rijksmuseum.nl/en/collection),
[The Met](https://www.metmuseum.org/art/collection), and
[the Louvre](https://collections.louvre.fr/en/) were inspected on 18 December 2026
for their published navigation and content structure. The Rijksmuseum combines
subject discovery, stories and an explorer; The Met places collection search
alongside highlights, subject entrances and department browsing; the Louvre
provides collection search, object categories, themed albums and a map. These
are observations of those pages, not a comparative usability or performance study.

The corresponding museum choices are a clear search entry, useful sourced
material immediately on arrival, multiple named ways to explore, and complete
navigation behind the compact entrance. Reuse the museum's actual records,
artwork and identifiers. The viewport-fitting entrance is this project's own
requirement; those external references do not establish that every collection
should fit without scrolling. Preserve ordinary document reading and navigation
when content expands or accessibility preferences require more space.

## Entrance shortcuts (18 December 2026 follow-up)

The opening scene wayfinding row in `Landing.astro` offers Learn, Play, Shop and Volunteer. Shop reuses `shopForLang` and `nav.shop`; Volunteer uses `museum.volunteer` in all seven dictionaries and the existing localized `/volunteer/` route. Keep these native links in the wrapping shortcut row, beside the existing art credit.

## Scrolling intros before the homepage (18 December 2026)

A visitor who arrives at a homepage first scrolls through one of the illustrated intros, then lands on the entrance. The intro is an overlay driven by the browser's own scrolling: it reserves scroll length above the page, covers the window with a fixed stage, and removes both when it ends, so the homepage's markup, anchors and reading order are untouched. Readers without scripts, with reduced motion, high contrast, the television view or reduced effects, and readers who come from another page of the museum, get the homepage directly. The row of small links under the entrance's search field carries the "Replay the intro" link (`.intro-replay`), hidden wherever the intro would not play. Keep it out of the entrance's bottom shortcut row: that row and the onward cue must share one line at 1280 px so that the entrance fits one screen, and its column gap is 1.3rem for that reason.

When it plays, the rules for the art (no people, no lettering, no named events), the two-file format of a scene and the checks are in [museum-intro.md](museum-intro.md). Add a scene there, never in a shared layout or style sheet.

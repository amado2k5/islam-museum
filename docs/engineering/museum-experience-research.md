# Museum experience research — 18 December 2026

This records design decisions, not a certification of reference websites. No
reference artwork, code or editorial prose is imported. The museum continues to
use its own records, approved assets, native routes and existing applications.

## The supplied parallax references

The complete [Creative Bloq roundup](https://www.creativebloq.com/web-design/parallax-scrolling-1131762)
was read. The founder then supplied fourteen JW Player recordings. All fourteen
were inspected visually with sparse whole-clip frames and denser windows around
the relevant transitions. The table records choices, not live-site certification:

| Reference | Museum decision |
|---|---|
| [PORSCHEvolution](https://cdn.jwplayer.com/previews/autJPOZj), 14–18 s | Aligned imagery is replaced by a vertical boundary; a fixed decade index provides orientation. Keep chronology navigation stable; do not animate the existing timeline camera. |
| [Hadaka Co](https://cdn.jwplayer.com/previews/MdQ42EfJ), 0–6 s | Layers recede at different rates. Borrow bounded depth; decline neon palette changes and overlapping essential words. |
| [Browser History 2020](https://cdn.jwplayer.com/previews/xtq6x1wZ), 10–16 s | The camera pushes through a painted opening while chrome stays fixed. Apply architectural depth to decorative frames, with readable scene content independent. |
| [Web Design Art History](https://cdn.jwplayer.com/previews/0uAjwtL5), 54–64 s | Alternating images and short text connect along a fine central line. Use coherent chapter markers and existing art/context pairs. |
| [Qode](https://cdn.jwplayer.com/previews/Njq6xcNW), 0–8 s | Horizontal travel resolves into a rotated-label catalogue. Take destination identity; reject compulsory sideways navigation and rotated multilingual labels. |
| [Canals](https://cdn.jwplayer.com/previews/p81MmNPQ), 82–89 s | Archival paintings move laterally beside chronology labels. Useful for a contained chronological rail, not the museum's global scroll axis. |
| [The Goonies](https://cdn.jwplayer.com/previews/hS1s3VoY), 0–5.5 s | Foreground expands faster than scenery, followed by a near-black interval. Take threshold depth; reject blackout and fading essential text. |
| [Louie Sellers](https://cdn.jwplayer.com/previews/HiGdulIC), 2.5–5.5 s | An object separates into side ornaments around normal vertical content. Adapt framing continuity without splitting lettering or the official emblem. |
| [Delassus](https://cdn.jwplayer.com/previews/dpXOU3Dd), 17–24 s | Product scenes move laterally around stable category controls. Preserve explicit selection in existing showcases; no automatic category cycling. |
| [Dogstudio](https://cdn.jwplayer.com/previews/cJmQvYIn), 9–12.5 s | A persistent sculpture rotates and grows across text. Take visual continuity; reject occlusion and a site-wide 3D payload. |
| [Tomato Can Blues](https://cdn.jwplayer.com/previews/rOGaLJgW), 14–18.5 s | Illustrated panels punctuate a steady reading column. Keep prose and citations still; figures provide visual pauses. |
| [Snow Fall](https://cdn.jwplayer.com/previews/RX3WFQbo), 8–13 s | A labeled landscape joins ordinary reading and photographs, with replay. Motion must explain a subject; retain explicit controls and a static equivalent. |
| [Firewatch](https://cdn.jwplayer.com/previews/cIJaoAdW), 4–8 s | Foreground travels differently from distant scenery, with a quiet center. This is the principal entrance/background-depth reference. |
| [Orken](https://cdn.jwplayer.com/previews/F5j0GVKA), 4–8.5 s | A horizontal teaser rail moves over a changing background. Keep such motion inside an existing gallery region; avoid large clipped text and video behind reading. |

Firewatch was also opened and scrolled in Chrome. PORSCHEvolution's live site
returned Cloudflare 522, but its supplied recording was inspected successfully.
Video inspection was visual only; audio tracks were not assessed. Recordings
cannot establish the original code, input handling, accessibility or performance.
Reference images, videos, prose and code are not museum assets and are not shipped.

## Additional collection precedents

[The V&A's design account](https://www.vam.ac.uk/blog/digital/reimagining-the-vas-explore-the-collections-designing-a-more-inspiring-way-in)
distinguishes purposeful searching from exploratory browsing. Our entrance keeps
one collection search and ten named doors, while the following scene offers an
optional discovery. A visitor with a precise task can go directly to it.

[Q42's Oculi Mundi engineering account](https://engineering.q42.nl/oculi-mundi/)
explains its choice of HTML/CSS, orientation cues and research presentation.
The lesson here is to preserve understandable controls, record URLs and ordinary
research access while adding spatial atmosphere. We do not add a second app,
WebGL framework or duplicate research-mode data layer.

[The Rijksmuseum's collection overview](https://www.rijksmuseum.nl/en/about-collection-online)
combines search, thematic access and visitor collections. Our existing My Tour,
source links, record relationships and browsers serve those purposes and remain
reachable. This research does not authorize a new account, tracking system or
AI search service. The Met and Louvre collection entry structures were also
reviewed earlier; their search and theme routes inform the same clear wayfinding.

## Chosen patterns by visitor task

| Task | Implemented presentation | Non-negotiable behavior |
|---|---|---|
| First arrival | The existing nine visitor-path doors and tenth “I want it all” Browse arch, with compact welcome and one search | Full original labels, artwork and routes; first-view fit on ordinary desktop, natural reflow on small or enlarged screens. |
| Returning visit | Existing sourced discovery with Previous/Another; stable visit artwork | No automatically replacing focused content; Back restores navigation state. |
| Browsing the homepage | Native vertical rooms; measured, fitting scenes recede and return to full size, with a separate architectural foreground | No added empty scroll distance, text fading or wheel capture. Oversized scenes remain still; every section exists in HTML. |
| Finding a specialist browser | Complete 104-card directory in paced groups | Direct links from menus and Discovery; all nine wings also remain below the entrance. |
| Using filters and indexes | Wide, opaque framed surface; decorative ground depth and a directional section rule in class-driven shelves | Text, filters, results, pagination, control positions and URLs stay stable. The rule is never an interaction gate. |
| Inspecting architecture and art | Complete artwork beside existing context, credits and related records on wide screens; natural stacked order on small screens | No artwork crop, text overlay or manipulated calligraphy. Full-size image remains a native link. |
| Reading a record | Readable prose with existing context beside it on wide screens | DOM reading order, all sources, reading levels and citations are preserved. |
| Using a map, camera or inspector | Existing dedicated interactive stage | No scene transform or background motion is added where it competes with intentional pan/zoom. |
| Low-power, reduced-motion, high-contrast or TV use | Static, quieter presentation using existing preferences and optional device hints | Same content, actions and navigation; feature detection has a complete fallback. |

The entrance is intentionally not a logo display. Calligraphic ornament uses
complete outlined Arabic words and the bundled font licence; it is decorative,
not a manufactured historical object or a replacement for scholarly content.

## Implementation ownership and effect combinations

- `MuseumScene.astro`, `museum-scene-depth.ts` and `museum-scene-depth.css`
  combine a bounded content scale with a separate ornamental foreground.
  Eligibility uses actual content/viewport measurements after fonts and resize;
  device identity is not a layout test. Native CSS timelines own scroll progress.
- `museum-inner-motion.ts` remains the explicit route policy for inner tools.
  It exempts maps, graph cameras, prepared timeline stages, full-screen inspection
  and independent applications. Their own purposeful interactions remain intact.
- `ShelfPage.astro` and `museum-browser-chapters.css` connect ordinary catalog
  sections with a fine rule that grows in reading direction. The existing
  background may move independently; the section and its controls do not.
- `art/[slug].astro` and `museum-art-detail.css` own the art inspection room.
  This combines full-width composition with a readable side context; generous
  screens may keep the complete picture beside longer context while scrolling.
  Short screens, print and narrow reflow retain ordinary document flow.

Do not apply every reference effect everywhere. Horizontal rails, explanatory
camera sequences and object rotation stay within existing modules designed for
those jobs. The redesign does not add an unrelated slider, 3D engine, fabricated
historical illustration, automatic tour or new content dataset just to reproduce
a recording. Inner reading surfaces retain their established semantic order.

## What the review changed

An early scene-per-module version left excessive empty travel around short
summaries. Calendar and coverage now share a room; World and Future share another.
The gallery uses available width. A misleading inert navigation sentence became
real links, and the tenth door received context-appropriate copy in all seven
languages. Card titles align at their top. These decisions followed screenshots
and geometry observations, not an assumption that more motion means better design.

Native CSS feature support was checked against [MDN animation timelines](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/animation-timeline)
and [animation ranges](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/animation-range).
The implementation declares its timeline after the animation shorthand and uses
feature detection. [WebKit's motion guidance](https://webkit.org/blog/7551/responsive-design-for-motion/)
supports a reduced-motion alternative. See [the exact motion policy](museum-motion.md)
and [the component ownership map](museum-interface.md) before extending it.

Reference research is separate from museum acceptance. Final evidence must name
the actual source revision, compiled artifact, browser, viewport and preferences.
Development screenshots and CSS-overlay experiments must remain labelled as such;
they do not establish final production speed, accessibility or complete coverage.

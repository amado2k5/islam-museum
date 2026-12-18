# Museum experience research — 18 December 2026

This records design decisions, not a certification of reference websites. No
reference artwork, code or editorial prose is imported. The museum continues to
use its own records, approved assets, native routes and existing applications.

## The supplied parallax references

The complete [Creative Bloq roundup](https://www.creativebloq.com/web-design/parallax-scrolling-1131762)
was read. These are our selection decisions for its fourteen references, not
claims that every linked site was tested:

| Reference | Museum decision |
|---|---|
| PORSCHEvolution | Chronological pacing for guided stories. |
| Hadaka Co | Avoid visual competition with controls. |
| Browser history 2020 | Individual human stories as entrances. |
| Web design art history | Distinct chapters with contextual links. |
| Qode Interactive Catalogue | Named destinations with visual identity. |
| Canals | Editorial composition; preserve vertical navigation. |
| The Story of The Goonies | An inviting threshold into stories. |
| Louie Sellers | Small, purposeful interaction details. |
| Delassus Group | Clear thematic product-like groupings. |
| Dogstudio | Avoid obscured text and dominant spectacle. |
| Tomato Can Blues | Illustration supports sourced narrative. |
| Snow Fall | Media has a narrative role. |
| Firewatch | Continuous entrance into quiet reading. |
| Orken | Reserve expressive art for suitable contexts. |

Firewatch was actually opened and scrolled in Chrome: the layered opening joins
an opaque reading ground below. PORSCHEvolution returned a Cloudflare 522 on the
attempted visit; it was not usable for a live review. The remaining examples
were reviewed through the article, not audited across devices or assistive tools.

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
| First arrival | Ten door cards with a compact welcome and one search | All destinations fit ordinary desktop first view; full descriptions reflow on small or enlarged screens. |
| Returning visit | Existing sourced discovery with Previous/Another; stable visit artwork | No automatically replacing focused content; Back restores navigation state. |
| Browsing the homepage | Native vertical rooms, gentle depth where supported, continuous architectural ground | Every section exists in HTML; wheel, touch, keyboard, anchors and history remain native. |
| Finding a specialist browser | Complete 104-card directory in paced groups | The tenth door jumps directly to it; no destination is removed to shorten the page. |
| Using filters and indexes | Wide, opaque framed surface; decorative background drift on eligible families | Text, filters, pagination, control positions and URLs stay stable. |
| Reading a record | Readable prose with existing context beside it on wide screens | DOM reading order, all sources, reading levels and citations are preserved. |
| Using a map, camera or inspector | Existing dedicated interactive stage | No scene transform or background motion is added where it competes with intentional pan/zoom. |
| Low-power, reduced-motion, high-contrast or TV use | Static, quieter presentation using existing preferences and optional device hints | Same content, actions and navigation; feature detection has a complete fallback. |

The entrance is intentionally not a logo display. Calligraphic ornament uses
complete outlined Arabic words and the bundled font licence; it is decorative,
not a manufactured historical object or a replacement for scholarly content.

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

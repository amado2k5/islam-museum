# Native museum motion

The entrance uses `MuseumScene.astro` and `museum-sequence.css` for ordinary document sections. Inner browser motion is separate: `lib/museum-inner-motion.ts` is the explicit build-time policy, `BaseLayout.astro` writes `data-inner-motion="ground"` on eligible museum pages, and `styles/museum-inner-motion.css` moves only the already credited `.museum-atmosphere-art` layer.

Do not wrap an interactive engine in the entrance's animated `.museum-scene-body`. A transform can change the containing block of fixed descendants and the coordinates of hit testing. The inner policy does not transform a reading frame, text, button, SVG, canvas, map, sticky toolbar or their ancestors. It adds no client listener, scroll lock, wheel interception, new image, history entry, storage key or network request.

## Homepage chapter depth

`museum-scene-depth.css` owns the homepage's stronger transition. The explicit
`SCENE_DEPTH_IDS` list admits only entrance, discovery, today, world and art.
The time browser, tour, calendar and explorer engines remain outside this
transform, even when they fit. `museum-scene-depth.ts` measures actual body,
wayfinding and header dimensions after fonts load and on ResizeObserver events.
It adds eligibility only above 1100 CSS pixels wide and at least 650 high, when
the complete body and trail fit the space below the header. Larger text, zoom
or a taller translated title can therefore return a chapter to static layout.

Native named view timelines move content from scale .86 to 1 and back to .86.
The complete first entrance remains at scale 1. Content never grows above its
normal size, changes opacity or gains a clipping mask. The existing non-lettered
architectural mask moves independently from .9 to 1.3 inside a pointer-inert,
aria-hidden decorative container; only that paint is clipped. No sticky stage,
additional scroll length, wheel handler or timing polyfill is introduced.

Any focus inside a chapter returns its content to an untransformed state and
removes its moving foreground. Reduced motion/effects, high contrast, TV,
forced colors, print, no script and unsupported view timelines retain the
ordinary static content. The existing resource policy still owns the fixed
background artwork. Test native wheel, cue links, Tab and Back with the actual
integrated build; a CSS-support check alone is not proof of working animation.

The standalone geometry tests cover the measured entrance/discovery boundaries,
overflow, short screens and invalid measurements. Browser acceptance must also
check changed fonts, all seven languages, opaque text, focus, first-screen fit
and exact unchanged links/IDs, including the static fallbacks in other engines.
Rollback removes the depth import/script/decorative markup from MuseumScene;
ordinary sections, controls, cues and destinations remain independently usable.

## Route ownership

`EXPLORER_MOTION` explicitly accounts for every key in `nav.ts`'s `ExplorePage` union. A family prefix includes its subject, section and pagination routes; matching uses slash boundaries, not an unbounded string prefix. More-specific stage exceptions win. Unknown families default to static. A new Explore entry must receive a deliberate policy; do not derive motion from a device name or a generic `.wrap` selector.

Most catalogue, source-text and data-browser families use `ground`. Their existing opaque reading frame remains still. The following complete families stay static:

| Family | Reason |
|---|---|
| Time wing (`time`) | Horizontal chronology and direct exploration |
| Journeys (`journeys`) | Geographic map |
| Graph and workbench (`graph`) | Camera, graph controls and focused node readouts |
| Place wing (`place`) | Full geographic map |
| Children (`sighar`) | Independent layout and task pacing |

More-specific exceptions preserve the catalogue while keeping its active tool still:

| Route without language prefix | Scope |
|---|---|
| `collection/gallery` | Entire inspection viewer subtree; it also has a standalone layout |
| `time-browser/s` | Prepared-subject stage, event rail and map |
| `surah/*` | Individual thematic map; `/surah/` catalogue remains eligible |
| `battles` | Exact root campaign map; kind/era reading catalogues remain eligible |
| `world`, `3 d`, `tour`, `time-machine`, `screen`, `games` | The explicitly listed stage or independent viewing family |

The source also lists additional museum reading/catalogue families, including Browse, architecture/art records, questions, references, learning pages and non-map wings. That list is authoritative. Deep entity routes not listed there remain static; add an owning-layout policy only after reviewing that layout. Do not enable motion merely because a page is long.

## Preferences and fallback

Motion requires the existing JavaScript-enabled shell marker, native CSS scroll-timeline support, a viewport wider than 760 px, no system reduced-motion preference, and no explicit reduced motion/effects, high contrast or TV mode. The no-script version is a normal static page. Unsupported browsers also retain the same static art and all content. No polyfill is necessary.

The photo drifts from 1 rem below its resting position to 1 rem above it across the complete native document scroll. A 1.5 rem vertical inset prevents exposed image edges. Only the allowlisted non-lettered architectural illustrations may use this cropped background treatment. Complete calligraphic words or collection works must not be added to the moving cover layer. Existing `museum-atmosphere.css` still owns themes, attribution and image suppression; do not duplicate those decisions here.

Reduced effects, high contrast, system reduced motion, forced colors and print must preserve zero optional architecture downloads where the existing atmosphere policy suppresses them. Check actual requests from first load. An invisible image is not evidence that it was not fetched. Keep text and surface colors paired immediately on appearance changes.

## Verification and rollback

Check all seven family-prefix mappings, specific stage exceptions and an unknown-family negative. Then use the built preview with its actual CSP: native scrolling, anchors and Back; Light/Dark/White; no script; explicit and system reduced motion; reduced effects; high contrast; forced colors; TV; a narrow viewport; one real map and one prepared-subject stage. Confirm only the decorative layer changes transform, content/IDs/links and document dimensions stay unchanged, and no extra history or image request appears.

A prototype CSS/attribute overlay is useful evidence but is not final compiled acceptance. Repeat the relevant cases against the exact integrated build. To roll back this enhancement, remove the BaseLayout import/attribute and the new motion stylesheet/policy; the ordinary static artwork and every browser feature remain independently implemented.

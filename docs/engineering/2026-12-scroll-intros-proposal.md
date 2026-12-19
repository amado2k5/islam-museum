# Scrolling intros for the homepage: proposal, plan and what was built

> **Status, 18 December 2026: built.** The plan below was written first, for ten intros. The founder then asked
> for more, and for several changes, in the same conversation. Section 0 records what was built and where it
> departs from the plan; where the two disagree, section 0 and [museum-intro.md](museum-intro.md) are right.

## 0. What was built, and what changed on the way

- **Thirty intros, not ten.** The first ten are those of section 3, with `descent` replaced by `sands` (an
  hourglass whose grain falls past fifteen century marks). The founder then asked for scenes from history: a walk
  across a field of battle (`field`), a mosque that rises level by level (`mosque`) and a caravan (`caravan`), and
  after that "as many as make good scenes, up to thirty". The other seventeen are `library`, `observatory`,
  `compass`, `lamp`, `voyage`, `pilgrim`, `flight`, `qanat`, `city`, `eras`, `market`, `sundial`, `noria`, `loom`,
  `potter`, `book` and `hospital`. Each of those keeps its words beside it in `site/src/data/intro/<id>.json`.
- **No people in any scene.** The battle scene shows the camp, the standards, horses without riders, arms on their
  stands and the field afterwards; it names no battle. The same rule holds for the library, the hospital, the
  market and the rest: places, buildings, animals and objects only, and no invented lettering.
- **Every arrival plays one, not one per session.** A new tab or window, a typed address, a link from elsewhere and
  a refresh each play the next intro. The browser keeps one note (`museum:intro`: the last one shown and the ones
  still to come), so the same intro never plays twice running. Coming home from another page of the museum, or
  stepping Back or Forward, still does not play one.
- **A hold at the end.** A fast scroll used to carry the reader past the entrance. Now the homepage stays at its
  top while the leftover scrolling runs out and moves only after a pause. This is layout (the page is stuck to the
  top of the window for a stretch of scroll), not wheel interception.
- **A scroll prompt.** "Scroll to continue" shows at the start and whenever the reader pauses, and scrolls on by
  most of a screen when pressed. Scenes that travel sideways mark both edges with the direction of travel.
- **Language.** Captions are the page's own, in all seven languages. At the bare address the intro waits for the
  site's own language rule (the language chosen in the header, else the browser's) and plays on the page the
  visitor lands on.
- **Two more references studied** at the founder's request, and a wider search (section 2).
- **Known limit.** The pull-request Lighthouse check loads `/ar/`, `/en/` and `/ur/` in a browser that looks like an
  ordinary visitor, so it measures the first frame of whichever intro it draws. If that check objects, the fix is
  to make that frame cheaper, not to hide the intro from the check.


Requested by the founder in chat on 18 December 2026: a visitor who arrives at
islam.museum first sees a promo-like scrolling cover (vertical, horizontal, or
moving inward and outward) that shows what to expect in the museum; ten
different covers, a different one on each visit; scrolling to the end, or
"Skip intro" at the top or the bottom, leads to the ordinary homepage. The art
is drawn for the museum, in colours taken from its themes, and the motion ideas
come from the thirteen reference videos below and from other well-regarded
scrolling sites.

Risk label (`docs/ai-change-gates.md` section 3): **non-impacting**. Nothing is
added to the graph, the API, the licences or the hosting. One local-storage key
is added and the privacy page's list of what stays on the device is extended in
the same change. No network call, cookie, analytics or third-party file.

## 1. What the thirteen videos do

Each video was reviewed frame by frame (24 to 36 frames each) for this proposal;
the notes are this agent's own reading, not a copy of the earlier review.

| Video | Site | What the scroll does | Used in |
|---|---|---|---|
| xtq6x1wZ | Browser History 2020 | The camera pushes into a painted scene until cloud covers the frame, and the next scene comes out of the haze. Large outlined titles sit on the art. It loops back to its opening sky. | Gates, Descent |
| MdQ42EfJ | Hadaka Co | Saturated layers; a splash shape grows until it wipes the screen to a new colour world; then type flies in depth. | Tiles, Words |
| autJPOZj | PORSCHEvolution | One subject stays pinned in the same place while a horizontal edge wipes each decade over the last; a side index marks the decade. | Nine rooms |
| 0uAjwtL5 | Web Design Art History | Chapters, each with its own motif (marching giant type, a tile grid that assembles, a gallery strip, shapes that float), and a corner counter "4/19". | Nine rooms, Words, Tiles |
| Njq6xcNW | Qode | Horizontal track with headlines turned 90 degrees, cards at another speed, a "Skip the intro" link at the top, and an index at the end. | Road, Words, skip control |
| p81MmNPQ | Canals | Horizontal editorial strip: giant display type crossing panels, flat colour blocks, year medallions, old prints. | Road |
| hS1s3VoY | The Goonies | A view framed by dark foliage enlarges until the viewer is through it; objects float at different depths over a dark ground. | Gates, Words |
| HiGdulIC | Recap After Use | A line-drawn pen uncaps as the page scrolls, stays pinned at the sides, and recaps at the end; everything is outline drawing. | Manuscript |
| dpXOU3Dd | Delassus | A timed intro with a "Skip" button and a countdown; each product is a full colour field with paper-cut objects and big type. | Nine rooms, skip control |
| cJmQvYIn | Dogstudio | One sculptural object stays in the centre, turning and changing light, while text passes over it. | Astrolabe |
| rOGaLJgW | Tomato Can Blues | Illustrated panels whose inner layers slide against each other, with small caption tags. | Manuscript |
| RX3WFQbo | Snow Fall | Full-width interludes between text: terrain fly-overs, a route drawn onto a map, labels that appear in place. | Descent, Garden |
| cIJaoAdW | Firewatch | Six or seven flat silhouette layers, each a step darker, moving at different speeds; the foreground rises and becomes the ground of the page. | Dusk, the hand-over to the homepage |

## 2. Other examples consulted

From the Creative Bloq list the videos come from, Webflow's parallax examples,
Shorthand's and Maglr's scrollytelling lists, and Awwwards' scrolling pages
(read on 18 December 2026): Okalpha (a shape that zooms in and out over giant
type), Jordan Gilroy (the page splits open), Cerámica Colibrí (a sticky side
timeline), the NBC News feature that zooms out from a street map to a
bird's-eye view (Webby, best individual editorial feature), "If the Moon Were
Only 1 Pixel" (true-scale horizontal scroll; Webby 2014), the SCMP horizontal
sections, and the Wright's Ferry Mansion history page (horizontal collage
timeline). The techniques that recur in the praised examples: layers at several
speeds; scale tied to scroll; a horizontal section driven by vertical scroll; a
pinned element; a counter or index tied to scroll; an opening that splits; a
background that changes colour state. The same articles warn about vestibular
discomfort, too many moving elements, and animating anything other than
transform and opacity. None of them shows a skip control; two of the reference
videos do, and this proposal has one at the top and one at the bottom.

Studied later at the founder's request (opened and scrolled on 18 December 2026):

- **Ballast Memorial** (ballastmemorial.org): one material, a brick, carries the whole story; numbered chapters
  ("01 / Point of departure"); the opening says "Scroll to descend"; and the payoff is a view from above in which
  the grid of bricks resolves into a picture. Taken: one motif per scene, a prompt that names the direction, and a
  last beat that shows the whole (`garden`, `tiles`, `compass`).
- **VI Caribbean Cultural Center** (viccc365.org): an ordinary page with one tall pinned section ("Broken Chains")
  in which an object changes as the reader scrolls. Taken: the pinned subject that is transformed by scroll
  (`mosque`, `potter`, `loom`), inside a page that otherwise scrolls normally.
- **A wider set** found by search: The Boat (SBS; a dark storm that ends on a white page: dark to light as
  arrival), Every Last Drop (one subject pinned while rooms pass, and a mid-way "keep scrolling" prompt), Atlantis
  at Lost World's Fairs and The Deep Sea (a vertical descent with a fixed counter), A Bear's-Eye View of
  Yellowstone (National Geographic; "scroll to continue", numbered stops, and an ending that offers a replay), If
  the Moon Were Only 1 Pixel (a sideways journey with built-in jumps), and Hobo Lobo of Hamelin (sideways panels
  with a colour change per chapter). Taken: the counter (`sands`, `mosque`, `rooms`), the day-to-night colour arc
  (`caravan`, `field`, `voyage`, `sundial`), the replay link, and the caution that a scroll story must stay short:
  every intro here is five or six screens, with Skip always in reach.

## 3. The first ten intros (as planned)

All ten use the same shell and differ in axis, art and pacing. Captions reuse
existing translated interface strings (the landing title, the nine wing names
and blurbs, the six pillars) plus one short title per intro.

| # | Id | Axis | What the visitor sees |
|---|---|---|---|
| 1 | `gates` | Inward | A succession of arches (horseshoe, pointed, multifoil, ogee) grows past the viewer, each framing the next court, with lamps; the last doorway fills with light. |
| 2 | `dusk` | Vertical layers | A skyline of domes and minarets in seven silhouette layers; the sky goes from sunset to night, windows light, stars appear; the foreground arcade rises into the page. |
| 3 | `road` | Horizontal | One long panorama crossed sideways: dunes, an oasis, a walled city, a river bridge, a harbour with dhows; a caravan keeps pace in the foreground; giant outlined wing names drift at another speed. |
| 4 | `manuscript` | Vertical, drawn line | A reed pen stays pinned and rules a gold line down a page; frames open along it and an object draws itself in each (dome, astrolabe, lamp, book, ship); marginal rosettes grow. |
| 5 | `astrolabe` | Outward, turning | Starts inside the engraved centre of an astrolabe; the rings turn at different rates as the view pulls back until the whole instrument hangs in a night sky above a small observatory skyline. |
| 6 | `tiles` | Outward, pattern | One eight-pointed star becomes a rosette, then a field of star-and-cross tiles; the field changes palette three times; the tiles turn away one by one to show the page. |
| 7 | `rooms` | Wipes, pinned frame | One arch stays in place; nine colour rooms wipe across inside it, one per wing, each with its emblem, name and blurb; a side index and a counter follow. |
| 8 | `descent` (built as `sands`: see section 0) | Downward, then inward | From stars and a crescent down past clouds and birds, a minaret balcony, a dome, lit lattice windows and a courtyard to the great door, which opens. |
| 9 | `words` | Sideways type | Rows of giant wing names march in opposite directions while paper-cut objects (lamp, book, ewer, key, coin, tile, pen) float between them at different depths; the ground changes colour by wing. |
| 10 | `garden` | Outward, from above | Seen from above: a star-shaped basin, then four water channels, planted quarters, walls and towers, then the garden as one block of a city by a river. |

Art rules kept (`docs/engineering/museum-interface.md`, "Art, corners and
materials"): everything is original vector ornament generated in code; no
human or animal figure stands for a prophet or a Companion (there are no human
figures at all); no lettering is invented, no Arabic is drawn as shapes, and no
Qur'an text appears; buildings are anonymous types, not named monuments; the
official logo is not redrawn or filtered. Captions are real text.

## 4. How it works

- **Progressive enhancement.** The homepage HTML is unchanged for a reader
  without JavaScript, for print, and for search engines' static reading. A
  small inline script in the homepage `<head>` (the `head` slot of
  `Landing.astro`, so only the seven homepages change) decides before first
  paint whether to show an intro and which one.
- **When it shows.** (Changed: see section 0. It now plays on every arrival
  and refresh.) As planned: on a fresh arrival at `/<lang>/` at the top of the page,
  once per browser session. Not after Back or reload, not when the address has
  a fragment, not when the visitor came from another page of the museum, not
  with reduced motion or Minimal effects, high contrast, forced colours or
  Television view, and not under browser automation. `?intro=<id or number>`
  forces one for review, `?intro=0` turns it off for that load, and a "Replay
  the intro" link sits beside the entrance shortcuts.
- **A different one each visit.** A shuffled bag of the ten ids is kept in
  `localStorage` (built as the single key `museum:intro`); each visit takes the next, and a new bag
  never starts with the intro just seen. With storage blocked the pick is
  random.
- **Native scrolling only.** No wheel or touch interception and no scroll
  snapping. `body::before` becomes a spacer several screens tall and a fixed
  stage covers the viewport; scroll position over the spacer is the timeline.
  Touch, wheel, keyboard and scrollbar all work as they do on any page.
- **Hand-over.** At the end of the spacer the homepage is already in place
  under the stage. The stage plays a short reveal (dissolve, iris, split,
  rise, zoom or mosaic, by intro) and is removed; the spacer is taken out and
  the scroll position adjusted in the same frame, so anchors, Back restoration
  and the continuing journey see the page exactly as before.
- **Skip.** A "Skip intro" control at the top and one at the bottom, and the
  Escape key. If keyboard focus moves to anything under the stage, the intro
  ends at once so no focused control is ever covered.
- **Weight.** Nothing is added to the shared layout or the inlined stylesheet.
  The engine, the art kit and the ten scenes are plain files under
  `site/public/shell/intro/`, fetched only when an intro will play, and only
  the chosen scene is fetched.
- **Motion.** Only `transform` and `opacity` on a small number of layers,
  driven from one `requestAnimationFrame` loop that sleeps when the scroll
  position is still.

## 5. Files

| File | Change |
|---|---|
| `site/src/components/MuseumIntro.astro` | New. The head decision script, the first-paint cover styles and the localized data block. Mounted from `Landing.astro`. |
| `site/src/components/Landing.astro` | Mount the component in the `head` slot. |
| `site/src/components/MuseumArrival.astro` | The replay link, under the entrance's search field. |
| `scripts/check-site.ts`, `site/src/styles/family-landing.css`, `site/src/styles/museum-sequence.css` | Repairs found while checking: the homepage-footer build check, the contrast of the featured cards, and the entrance's fit in French and Turkish. See `museum-intro.md`. |
| `site/src/data/museum-intro.json` | New. Interface words for the intro in all seven languages. |
| `site/public/shell/intro/core.js`, `intro.css`, `<id>.js` × 30 | New. Engine and art kit, styles, and one scene per intro. |
| `site/src/lib/museum-intro.ts`, `museum-intro-head.js` | New. The words for each language, the first-paint rules, and the script that picks an intro before first paint. |
| `site/src/data/intro/<id>.json` × 17 | New. The captions of each later scene, in seven languages. |
| `i18n/*.yaml` (`privacy.device_body`) | Name the intro rotation among what stays on the device. |
| `scripts/museum-intro.test.ts` | New. Every scene has its script and seven-language captions, the picker lists every scene and never repeats one, no network call, one storage key, the words stay in step with the homepage. |
| `docs/engineering/museum-intro.md`, `museum-interface.md` | Ownership, contracts, how to add or retire an intro, how to review them. |
| `canary.d/2026-12-18-museum-scroll-intros.md` | Release note. |

## 6. Checks

`npm run validate`, `npm test`, and a build of the homepage; then in a real
browser, for each of the ten intros: desktop and phone widths, English and
Arabic (right to left), scroll to the end and both skip controls, Escape,
keyboard focus, reload and Back, reduced motion, and the console. What was run
and what was not is recorded in `docs/engineering/museum-intro.md`.

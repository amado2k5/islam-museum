# The homepage scrolling intros

A visitor who arrives at the museum's homepage first scrolls through a short illustrated intro, then lands on the
homepage itself. There are many intros and each arrival plays a different one. This page says how that works and how
to add a scene. The founder asked for it on 18 December 2026; the plan and the references studied are in
[2026-12-scroll-intros-proposal.md](2026-12-scroll-intros-proposal.md).

## What a visitor gets

- **When it plays.** On every arrival at a homepage (`/`, `/<lang>/`): a new tab or window, a typed address, a
  bookmark, a link from another site, and a refresh. It does not play when the reader comes home from another page of
  the museum, steps Back or Forward, follows a link to a part of the homepage (`#...`), or has asked for less motion,
  more contrast, the television view or reduced effects. Crawlers and automated browsers get the homepage itself.
- **Which one.** The browser keeps the order (`localStorage`, key `museum:intro`: the last one shown and the ones
  still to come). The list is shuffled, played through once, then shuffled again, and a new list never starts with the
  scene that ended the last one. So two arrivals in a row never show the same intro. Nothing is sent anywhere.
- **Language.** The words are the homepage's own, in the language of the page: each of the seven homepages carries
  its own captions. At the bare address `/` the site already sends a visitor on to the language they chose in the
  header, or else the browser's (see `docs/language.md`); the intro waits for that and plays on the page they land on.
- **Leaving it.** Scroll to the end, or press **Skip intro** (top and bottom), or Escape, or move keyboard focus past
  it. A **Scroll to continue** prompt shows at the start and whenever the reader pauses; pressing it scrolls on by
  most of a screen. Scenes that travel sideways also mark both edges with the direction of travel.
- **Arriving.** When the intro ends the homepage is already in place under it, at its entrance. It rests there while
  the intro fades and for about a third of a second more, so the entrance is seen and the speed a reader carried out
  of the intro is spent; then it moves with the reader's next scroll. A reader who pauses, or turns back, is left at
  the entrance. This is done with layout (the page is stuck to the top of the window for a stretch of scroll), not by
  catching the wheel.
- **Replay.** A "Replay the intro" link sits with the two small links under the entrance's search field
  (`.arrival-invitations` in `MuseumArrival.astro`) and plays the next one. It is deliberately not in the entrance's
  bottom row of shortcuts: that row and the onward cue share one line of a 1280 px window, and in four of the seven
  languages there is no room left on it (see "What else changed" below).
- **Without scripts** nothing changes: the homepage is the homepage.

## How it is built

| Piece | File | Note |
| --- | --- | --- |
| First-paint script, inlined on the homepage only | `site/src/lib/museum-intro-head.js` | Decides before first paint, reserves the scroll length, loads the stage. |
| Words and first-paint CSS | `site/src/lib/museum-intro.ts`, `site/src/data/museum-intro.json`, `site/src/data/intro/<id>.json` | Pure functions; all seven languages. |
| Component | `site/src/components/MuseumIntro.astro` | Mounted in `Landing.astro`'s head slot. No shared layout is touched. |
| Stage, drawing kit, controls | `site/public/shell/intro/core.js`, `intro.css` | Plain files, fetched only when an intro plays. |
| One file per scene | `site/public/shell/intro/<id>.js` | Only the chosen scene is fetched. |

The page reserves `pages × 100vh` of scroll at the top (`body::before`) and the stage is a fixed layer over it. Scroll
position is the only input: `p = scrollY / reserved length`, smoothed a little, runs from 0 to 1. Scrolling is the
browser's own; nothing is intercepted or snapped. At `p = 1` the stage fades out over the homepage (900 ms), and
the homepage is then let go (next section). If a file fails to load or a scene throws, the reserved length is
removed and the homepage shows as usual.

### Letting the homepage go

When the intro ends, the homepage is stuck to the top of the window for a resting stretch of scroll (`html::after`,
600vh), so leftover scrolling moves nothing. `core.js` lets it go in one of two ways (`settle`, `release`,
`collapse`):

- **The reader is still** (no scroll event for about a fifth of a second, and not before 700 ms after the intro
  ended), or pressed Skip. `collapse` removes the reserved length and corrects the scroll position in the same step,
  so nothing moves on screen.
- **The reader is still scrolling** when the hold ends (`HOLD_MS`, 350 ms after the fade, about 1.25 s after the
  intro ended), or turns back, or reaches the end of the resting stretch. `release` does not touch the scroll
  position. It sets the room above the homepage to exactly what the reader has scrolled (`--intro-kept`, under
  `html[data-intro-kept]`) and un-sticks the page, so the page moves with the reader's next scroll. If they turn
  back, the room shrinks with them and the entrance stays at the top. `collapse` follows once the reader has been
  still for 300 ms (`QUIET_MS`).

Why two ways, and three faults that were live until this was written (19 December 2026):

- Until then the page was let go only on a pause or at the end of the stretch. A reader who kept scrolling, waiting
  for the page to move, never paused, and so scrolled six screens (eight to ten seconds) at the entrance.
- A scroll position set while a wheel or a swipe is still running is not kept by every browser. Firefox animates
  wheel scrolling on another thread and carried on to the old position, so a reader who turned back at the entrance,
  or reached the end of the stretch, was thrown thousands of pixels down the homepage. That is why the position is
  set only while the reader is still. Deferring the move to a timer was tried first and still failed now and then.
- Chromium answers `scrollTo(0, 0)` from the style it last computed, so the instant move glided: the homepage
  appeared about five screens down and ran back to its top. `jumpTo` now reads the `scroll-behavior` override back
  before it moves.

Between `release` and `collapse` the homepage's own top is at `scrollY = --intro-kept`, not at 0. Homepage code that
needs the reader's place reads element positions, as it does today; code that must read `scrollY` should wait for
the `resize` event that `collapse` sends. The rule for the room is injected by `core.js` itself, not written in the
page's first-paint CSS, so the fix is one plain file and works with any copy of the homepage a browser still holds.

Deploy cost: the homepage HTML changes (eight files); everything else is new plain files. No shared layout, style
sheet or shell string changes, so no site-wide rewrite.

## Rules for the art

- Drawn by us, in code (SVG built from the kit). No photographs, no third-party art, no fonts or files from elsewhere.
- **No people.** No figures, faces, hands or silhouettes of persons, and so no depiction of any prophet or Companion.
  Places, buildings, animals, objects, landscape and sky carry the story.
- **No lettering.** No calligraphy, no invented script, no text inside the drawing except numerals and city names set
  by the browser from real strings. No Qur'an text anywhere.
- **No claims.** A scene shows a kind of thing (a caravan, a library, a field of battle), not a named event, person
  or date, unless the words come from the museum's own sourced text.
- Captions are real text, in all seven languages, written plainly. No honorifics typed by hand. In Arabic and Urdu,
  wrap any parenthesis as U+2066 `(` ... `)` U+2069.

## Adding a scene

A scene is two files and nothing else. Do not edit the shared files to add one.

1. `site/src/data/intro/<id>.json` (`<id>` is lowercase letters only):

   ```json
   {
     "pages": 6,
     "caps": {
       "en": [["@wings.place.title", "First title.", "Optional body."], ["", "A middle line.", ""], ["", "$come_in", ""]],
       "ar": [], "ur": [], "fr": [], "es": [], "tr": [], "id": []
     }
   }
   ```

   Each line is `[small line, title, body]`. A string is plain text, or `@path` for one of the page's own UI strings
   in `i18n/<lang>.yaml` (for example `@wings.objects.title`, `@explore.pages.journeys.title`), or `$key` for a shared
   line in `site/src/data/museum-intro.json` (`$come_in` is "Come in."). Every language has the same number of lines.
   `pages` is the scroll length in screens (5 if left out; 6 for a long journey).

2. `site/public/shell/intro/<id>.js`, which registers the scene:

   ```js
   (function () {
     var MI = window.MuseumIntro; if (!MI) return;
     var K = MI.kit;
     MI.register("<id>", {
       cue: "side",                       // only for scenes that travel sideways
       caps: [{ i: 0, from: 0, to: 0.09, at: "top", cls: "mi-scrim" }, { i: 2, from: 0.94, to: 1, at: "mid" }],
       build: function (S) {
         var sky = S.layer({ html: K.stars(S.W, 600, 80, 7) });
         return { update: function (p) { S.bg("#0a2533"); sky.t(0, -p * 80, 1, 1); S.veil(K.seg(p, 0.93, 0.99), S.pageBg); } };
       }
     });
   })();
   ```

### The stage, in short

- Units: the stage is 1000 units high; `S.W` is its width in the same units (about 1780 on a wide screen, about 460
  on a phone). `S.portrait` is true on tall screens, `S.rtl` on Arabic and Urdu, `S.pageBg` and `S.pageDark` are the
  homepage's own background.
- `S.layer({ w, h, html, flat })` makes a layer holding one SVG (`w`, `h` default to the stage). `L.t(x, y, scale,
  opacity, rotate)` moves it; `L.zoom(scale, cx, cy, ox, oy, opacity)` scales it so that its point `(cx, cy)` sits at
  the stage point `(ox, oy)`. `L.q(sel)` / `L.qa(sel)` find elements inside it. A layer at opacity 0 is hidden.
  Ordinary layers are moved by the compositor: draw them at the largest size they are shown at and scale down. Give
  `flat: true` to a layer that zooms far in, so it is redrawn sharp.
- `S.bg(css)` sets the backdrop, `S.veil(opacity, colour)` the wash that ends a scene (end on `S.pageBg`),
  `S.tone("dark" | "light")` the colour of the controls and captions (light tone means dark ink: use it over a bright
  picture), `S.count("3 / 9")` the small counter, `S.num(n)` a number in the page's locale, `S.box(cls, html)` a plain
  HTML box for text the browser must shape.
- `caps` is a list, or a function of `S`, of `{ i, from, to, at: "top" | "mid" | "low", side, cls }`; `i` is the line
  in the scene's JSON. Classes: `mi-small` (smaller title), `mi-scrim` (soft band behind the words), `mi-strong`
  (opaque band, for busy art), `mi-side` (beside the art on wide screens).
- `update(p)` runs on every frame while the reader scrolls. Keep it to moving layers and a few attribute writes;
  write an attribute only when its value changed. Build all markup once, in `build`.
- The kit `K` (see the top of `core.js`): maths (`seg`, `io`, `out`, `inn`, `lerp`, `clamp`, `rng`), colour (`C`,
  `mix`, `ramp`), markup (`P`, `R`, `Ci`, `Ln`, `G`, `St`, `at`) and shapes (`star`, `khatim`, `arch`, `dome`,
  `crescent`, `finial`, `minaret`, `palm`, `cypress`, `ridge`, `stars`, `cloud`, `lamp`, `dhow`, `astrolabe`,
  `emblem`, `city`, `camel`, `horse`, `tent`, `banner`). A shape only one scene needs lives in that scene's file.
- Ids inside a scene's SVG (gradients, clip paths) start with `mi-<id>-`.
- A scene that travels sideways mirrors itself for right-to-left pages: `if (S.rtl) S.el.style.transform = "scaleX(-1)"`.

### What makes a good scene

One idea, one motif, one direction of travel. A setup in the first screen, two to four beats, a turn in the last
quarter, and one still moment before "Come in." The picture changes on every scroll step: light, distance, or what has
been built. Keep words few: a title a child can read in one glance.

Good models to read first: `sands.js` (falling), `caravan.js` (sideways, the land wraps round), `mosque.js` (built in
stages), `field.js` (walking forward), `garden.js` (pulling back).

## Checks

- `scripts/museum-intro.test.ts`: every scene has its script and its words in seven languages, the same number of
  lines in each, every `@path` and `$key` resolves, no network call or storage beyond the one key, the first-paint
  script lists every scene, the lede fragments still match the homepage lede.
- `tools/site-audit/browser-regressions.mjs`: three cases (`intro-arrival-keeps-scrolling`, `-pauses`,
  `-turns-back`) drive the end of an intro on the built page with wheel events. They check that the homepage moves
  within three seconds for a reader who keeps scrolling, that a reader who pauses or turns back is left at the
  entrance, and that letting the page go moves it by no more than the wheel did. Run them in Firefox and WebKit too
  before changing `settle`, `release`, `collapse` or `jumpTo`: each engine failed in its own way.
- By hand or with a browser script: play each scene at a desktop and a phone size, in English and Arabic; scroll to
  the end and check the homepage is at its top; both Skip buttons and Escape; a refresh shows a different scene.
- `?intro=<id>` on a homepage address plays that scene (for checking); `?intro=0` turns the intro off for that load.

## What else changed with the intros (19 December 2026)

Running the repository's own checks on the finished build turned up defects outside the intro. Each was fixed where
it lives, in the same pull request, because the checks could not pass otherwise.

One more was found and is not in this change: the build check that the homepage links to the "Curious about Islam"
door from its footer did not recognise the redesigned homepage's footer (`<nav id="museum-footer">`), so the build
job of every pull request stopped there and its later steps (the accessibility scan, the browser regressions,
Lighthouse) did not run on the redesigned homepage. It was repaired on `main` on 19 December 2026 by a separate
change (`fix(check-site): find the homepage footer links in the resource directory`), and this branch uses that
repair. The three defects below came to light only once the job could run past that step.

| Where | What was wrong | What changed |
|---|---|---|
| `site/src/styles/family-landing.css` | On the "featured" card in each wing of the homepage, the summary (`.feat-s`) used the muted ink on a card tinted with the wing's colour: 4.2 to 4.5 to 1 in the light theme, under the 4.5 to 1 that small text needs. `npm run axe` reported it as five serious violations (English, French, Spanish, Turkish, Indonesian). | `.wing .feat .feat-s` mixes the muted ink toward the foreground (`color-mix(in srgb, var(--muted) 65%, var(--fg))`): 5.6 to 1 or better on every wing tint, and still quieter than the card's title. Checked in seven languages, light and dark. |
| `site/src/styles/museum-sequence.css` | In French and Turkish the entrance's shortcut row and the onward cue beside it needed 13 to 20 px more than a 1280 px window gives. The cue dropped to a second line and the entrance was 2 px taller than one screen, which the browser regression `first_scene_search_ten_doors_and_onward_cue_fit_standard_desktop` reports. | The row's column gap is 1.3rem (it was 1.8rem). The entrance is 608 px tall in all seven languages at 1280 by 720. |
| `MuseumArrival.astro`, `Landing.astro` | The replay link was first added to that same shortcut row. It fitted in Arabic, English and Urdu, and pushed the cue onto a second line in Spanish and Indonesian (and would have in French and Turkish). | The link moved under the search field, where a third small link fits on one line at 1280 px in every language. Below about 1024 px that row wraps to two lines. |

Both style sheets are imported by `Landing.astro` only, so these edits change the seven homepages and nothing else.
The pull request still carries the shell-impact label, because the label is decided by path and every file under
`site/src/styles` counts.

### What was run, and what it showed

On the branch, against a sample build served with the production headers:

- `npm run validate`, `npm test` (99 files, 34,544 tests), `SAMPLE_BUILD=1 npm run build` with `check:site`,
  `check:weight` and the books check, `npm run check:static`: all pass.
- `scripts/museum-intro.test.ts`: 98 tests.
- Every scene played at a desktop and a phone size: captions complete and inside the window, 16.7 ms median frame,
  no blur filters, no console or content-policy errors, no accessibility violations inside the stage (axe, 30 scenes,
  English at desktop size and Arabic at phone size).
- Arrival: no intro without scripts, with reduced motion, forced colours, the television view, an automated browser,
  a crawler's user agent, a very short window, `?intro=0`, a link to an anchor, or on arriving from inside the museum;
  14 arrivals in a row never repeated a scene; a fast scroll past the end left the homepage at its top.
- `npm run axe`: five serious violations before the contrast fix above, none on the homepages after it.
- `tools/site-audit/browser-regressions.mjs`: 88 cases, 15 failed before the fixes above. Twelve were the entrance
  fit (French, Spanish, Turkish, Indonesian in three themes), now fixed. Three are listed below.

### Known failures that this change did not cause and did not fix

These three were open when the intros were merged. What became of them (19 December 2026):

- `timeline-contrast-en-light` and `timeline-contrast-ar-light` (`every_cover_text_style_has_a_conservative_contrast_bound`):
  on `/time-browser/` the lowest conservative contrast of text over a cover card was 4.44 to 1, against 4.5 to 1.
  Fixed: the veil over a cover is 84% at its thinnest point instead of 80%, and the lowest contrast is 4.89 to 1.
- `native-print-full-sequence`: the check expected three promotions inside `#museum-learning` (`dvf`, `unf`, `scf`),
  hidden in print, while the Dive banner had moved to `#museum-world`. Fixed in the check, which now names the one
  place of each promotion and fails when one is missing, extra or moved (`tools/site-audit/README.md`).
- Lighthouse was measured. The browser that Lighthouse CI drives reports `navigator.webdriver`, so by the rule
  above no intro plays there: the budget measures the homepage itself, not an intro's first frame. The homepage is
  under the performance budget for reasons of its own; the figures and what they are made of are in
  `05-testing.md` section 3.

## Promotional videos

Thirty-four short vertical videos (30 seconds, 1080 by 1920) were recorded from the built site for the museum's
social channels: one per intro, each followed by a scroll through the homepage, with Arabic captions in a different
dialect per video; and four about the school and the university, in English and in formal Arabic.

- The videos are not part of the repository or the site. They are recorded with a headless browser driven by a
  virtual clock, in the light theme, and encoded with ffmpeg.
- Video is hosted on YouTube. The museum links to it and stores no video files on its servers, so no video file,
  poster frame or player script is added to `site/` for them.

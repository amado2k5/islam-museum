# Festivities and themes: how the museum dresses for an occasion

_Opened 30 November 2026 on the founder's instruction (chat, 30 November 2026): a front-page theme for the International Day of Solidarity with the Palestinian People, built so that Ramadan, the two Eids, the Mawlid, Ashura and other occasions can follow, be shown for a few days and be switched off again._

## 1. What a visitor sees

While a festivity's theme is on:

- **The front page** (`/<lang>/`) wears the theme everywhere: a patterned frame round the four edges of the window, a band under the header, the hero and section dividers, and a patterned ring round every card (pathways, wings, explorers).
- **A thin banner** is docked at the very top of the window (fixed, one line, 46 px) with the occasion's name and a link, "Click here to learn what it is and how we mark it", to the festivity's page; below 1200 px it shortens to the occasion's short name and "Learn more". Its room is reserved by the page's own CSS from the first paint (`html:has(.fest-bar)`), so it moves nothing when it appears; the header sticks below it.
- **A full-page note** opens once per visit: the occasion, whether it is tomorrow, today or just past (worked out from the visitor's own date), what the museum is doing for it, and two buttons at the top and two at the bottom: *Return to the museum* (closes the note) and *Learn more* (the festivity's page). If nothing is touched for one minute (no pointer movement, key, scroll or touch inside the note) it closes by itself. Escape and a click on the dark surround close it too. It is a native `<dialog>` opened with `showModal()`, so focus stays inside it and returns to the page when it closes.
- **The festivity's page** (`/<lang>/festivities/<slug>/`) is always dressed in its theme, with *Return to the museum* and *All festivities and themes* at the top and the bottom, and the note on coming theme pages (Ramadan, Eid al-Fitr, Eid al-Adha, the Prophet's Mawlid, Ashura and others) at the end.
- **The Festivities and Themes Browser** (`/<lang>/festivities/`) lists the theme showing now, the coming ones and the earlier ones (grouped by the visitor's own date, so a theme moves to *Earlier themes* by itself when its window closes), each with its page and a *See it on the front page* link (`/<lang>/?festivity=<slug>`) that dresses the front page in that theme on purpose, past themes included. Its card is the last one in the landing page's list of explorers.
- **When the window closes** the theme is not deleted: the front page simply looks as usual again for everyone, and the theme stays one click away in the browser (its themed page and the front-page preview). Founder's instruction, 30 November 2026: "removed does not mean delete".

Without JavaScript the front page keeps its usual look (no banner, no note, no frame), because only the browser knows the visitor's date; the festivity's page is themed by its stylesheet and needs no script.

## 2. How it is built

**The pattern (design tokens, a theme manifest and a schedule).** The default theme is the museum's own look
(`site/src/styles/global.css`), shown all year. An occasion theme never restyles the site itself: it only sets design
tokens (CSS custom properties: colours, woven tiles, bands, stitches, an emblem), and one shared layer maps those tokens
onto the site. An occasion is data: its dates, its theme's name and its texts. So the three kinds of change each touch
their own files and nothing else:

| You want | You add or edit | Code to change |
|---|---|---|
| A new occasion with a theme that exists (the Palestine day again in 2027, a second occasion in the kuffiyeh) | one file, `site/src/data/festivities/<slug>.json` (copy an existing one) | none |
| A new look (Ramadan lanterns, an Eid crescent, a Mawlid rose …) | `site/public/shell/festivity/<theme>.css` (tokens only, about 30 lines, light and dark) and, if wanted, `site/src/data/festivity-art/<theme>.svg` (its drawing) | none |
| A change to how every theme dresses the site (the frame, the card rings, the banner, the note) | once, in the shared layer | `base.css`, `FestStyles.astro` |

| Piece | File |
|---|---|
| An occasion: dates, status, theme, every text in seven languages, the lists on its page | `site/src/data/festivities/<slug>.json` |
| A theme: its tokens (no selectors of its own; `scripts/festivities.test.ts` enforces it) | `site/public/shell/festivity/<theme>.css` |
| A theme's drawing (optional; `currentColor` is the theme's ink, `__UID__` its pattern id) | `site/src/data/festivity-art/<theme>.svg` |
| The shared theme layer: frame, header band, hero, section bands, card rings, buttons; the token list | `site/public/shell/festivity/base.css` |
| The shared look of the banner, the note, the buttons and the festivity cards | `site/src/components/FestStyles.astro` |
| The browser's own strings and the occasions announced as coming | `site/src/data/festivities.json` |
| Loader and checks (seven languages, dates, theme file, record, Arabic parentheses, hard block), the API rows, the art and CSS readers | `scripts/festivities.ts` |
| The front-page layer: the pre-paint switch, the inlined layer and tokens, banner, note, config | `site/src/components/FestivityFront.astro` (rendered at the top of `Landing.astro`) |
| The drawing, for any theme | `site/src/components/FestArt.astro` |
| The switch after load: frame, note, idle timer, past themes opened on purpose, the browser's regrouping | `site/public/shell/festivity.js` (plain file) |
| Pages | `site/src/pages/[lang]/festivities/index.astro`, `[slug].astro` |
| Open data | `/api/v1/festivities.json` (`scripts/export-api.ts`) |

The loader is also the festivity files' content check: `scripts/validate.ts` and `scripts/check-extremism.ts` do not reach a folder below `site/src/data/`, so `scripts/festivities.ts` applies the same two rules to these files itself (Arabic-script parentheses isolated, no blocked organisation named), and the build fails on either; `scripts/festivities.test.ts` covers it.

A festivity also has a record in the graph when the occasion is a thing the museum describes: the Palestine day is `event/international-day-of-solidarity-with-the-palestinian-people` (kind `declaration`, `recurs: annual`, `editions`), with its sources and prose in seven languages. The festivity page links to it and lists the museum records it names (`related`); the build fails if one of those ids is not in the graph.

### Why it costs almost nothing to deploy

Nothing is added to a layout or to a file listed in `tools/deploy/shell-paths.list`. The theme lives in plain files under `site/public/shell/`, the banner and the note are in the seven front pages only, and the festivity's pages are new pages. Switching a theme on or off rewrites the seven front pages, the browser's seven pages and `api/v1/festivities.json`, nothing else.

### How a theme turns itself on and off

Two switches, so the build never reads the clock (`docs/site/README.md`: the build is a function of the commit):

1. **`status`** in the festivity file, read by the build. `live` or `scheduled`: the front page carries the banner, the note and the config for this festivity. `archived`: it carries none of them; the festivity stays in the browser under *Earlier themes* and its page keeps its theme.
2. **`window`** (`start`, `end`, inclusive, `YYYY-MM-DD`), read in the visitor's browser against the visitor's local date. A few inline lines at the top of the front page (`FestivityFront.astro`, `PREPAINT`) decide before the first paint: inside the window they set `html.fest-on` and `data-fest-slug`, which show the banner and reserve its room; outside it nothing is set and the banner stays hidden, so the page never jumps either way. `festivity.js` then loads the skin, draws the frame and opens the note. So a theme put on the front page with a deploy before its window opens appears by itself on the first day and disappears by itself after the last, with no second deploy; `status: archived` at a later deploy only takes the dormant banner and note out of the HTML.

To end a theme early: set `window.end` to an earlier date (or `status` to `archived`) and deploy. To keep the front page plain for one visit: `/<lang>/?festivity=off`. To open any theme on the front page on purpose, past ones included: `/<lang>/?festivity=<slug>` (the browser's *See it on the front page*); the front page carries a one-line entry for every festivity, archived ones too, and the note opens only for a live or scheduled one.

The note is remembered for the visit only (`sessionStorage`, key `fest:seen:<slug>`); there is no cookie, no account and no request other than the theme's stylesheet. `scripts/check-static.ts` passes as before.

## 3. Adding the next theme (Ramadan, Eid, Mawlid, Ashura …)

1. **Write the record first** where the occasion is something the museum describes and the graph does not hold it yet (Ramadan, the Eids, the Mawlid and Ashura already have records: `concept/ramadan-month`, `practice/eid-al-fitr`, `practice/eid-al-adha`, `practice/mawlid-al-nabi`, `practice/ashura`). Contested occasions keep the museum's rules: Sunni frame first and labelled, a `perspectives` block where scholars differ (the Mawlid is one), no rulings in the museum's voice.
2. **Copy `site/src/data/festivities/palestine-solidarity-day.json`** to `<slug>.json` and fill it: `theme` (an existing skin or a new one), `record`, `day`, `window`, `status`, `text.<lang>` for all seven languages with the same keys (the loader fails on a missing one), and the lists the page should show. Lists that do not fit the occasion can be left empty (`[]`): the page leaves an empty section out, and out of its "On this page" list.
3. **A new look** is one token file, `site/public/shell/festivity/<theme>.css`, scoped to `html[data-festivity="<theme>"]` and `[data-fest-theme="<theme>"]` (and a dark-mode block), setting the tokens listed at the top of `base.css`; any token left out falls back to the museum's own look. Copy `kuffiyeh.css`. Its drawing, if any, is `site/src/data/festivity-art/<theme>.svg` (copy `kuffiyeh.svg`). The theme's name in the occasion file is the file name. Nothing else changes.
4. **Hijri occasions** move each year: set `day` and `window` from the Umm al-Qura conversion (`scripts/hijri/convert.ts`) and say in the record that the civil date is derived; the moon-sighting date may differ by a day, so give the window a day either side.
5. Add a canary entry, run `npm run validate`, `npm test` and a sample build, and look at the front page at 390 px and at desktop width, in light and dark.

## 4. The Palestine Solidarity Day theme (30 November 2026)

- **What it marks.** The UN's International Day of Solidarity with the Palestinian People, 29 November (resolution 32/40 B of 2 December 1977, first held 1978). The founder's request named it "National Day of Solidarity with the Palestinian People" and said it was tomorrow; the UN's own name and date are used, and the note's first line adapts to the visitor's date (before, the eve, the day, after). In 2026 the day fell on Sunday 29 November; UN Headquarters held the special meeting on 23 November and UN Geneva its commemoration on 30 November.
- **Window.** 27 November to 6 December 2026, `status: live`: on the founder's instruction of 30 November 2026 ("automatically set that new theme to be removed in 7 days from today"), the theme switches itself off on **7 December 2026** (visitor's local date) and the front page looks as usual again, with no deploy; the theme stays in the Festivities and Themes Browser under *Earlier themes*, openable on purpose. Setting `status: archived` at a later deploy is tidy-up only.
- **Theme `kuffiyeh`.** The fishnet, the olive leaves and the bold lines of the Hebron kuffiyeh, tatreez cross-stitch (UNESCO Representative List, 2021) and the four colours of the Palestinian flag, drawn as small SVG tiles in `kuffiyeh.css`; a line drawing of the Dome of the Rock between two olive branches (`FestArt.astro`). No figures, no maps, no slogans.
- **Content rules applied.** Every fact on the page is tied to one of nine source records read on 30 November 2026; positions are attributed to the UN, the OIC and the speakers, never stated in the museum's voice; headlines are listed as published in their own language; the hard block on terrorist organisations holds (one Arabic news result that quoted a blocked organisation was left out, and no blocked name appears anywhere). The museum's wording is "marks the day" (`يحيي`), the closest neutral rendering of the request's "celebrating".
- **Translations.** Arabic and English written together; Urdu, French, Spanish, Turkish and Indonesian are machine translation by Claude (Sonnet), not yet read by a person (recorded in the files' `provenance`).

## 5. Art prompts (for ChatGPT image generation)

The theme ships with no image files: every pattern is drawn in CSS and SVG, so it works today. If the founder wants painted art, these are the briefs. Deliver PNG with transparency where stated, or SVG where the tool allows; images go to R2 like all media (hosting split, `AGENTS.md`), not to `site/public/`.

**Shared brief (paste first in every request).** "You are drawing decorative art for islam.museum, a calm, scholarly digital museum of Islam. The theme is the Palestinian kuffiyeh as woven in Hebron: black on off-white cotton (#1b1b1b on #f6f3ec), with its three traditional patterns: (1) the fishnet, a diagonal lattice of diamonds with a small knot where the lines cross; (2) the olive leaves, a running stem with alternating pointed leaves, used as bands along the edges; (3) the bold lines, one heavy stripe with two fine stripes beside it. Accent colours only from the Palestinian flag: green #007a3d, red #ce1126, black, white. Secondary accent: muted gold #c9a227. Flat, crisp, woven-textile look with a slight thread texture; no gradients except a gentle cloth grain; no people, no faces, no hands, no animals, no maps, no flags waving, no text or letters, no weapons, no slogans, no political symbols beyond the kuffiyeh patterns and the flag colours. Respectful, quiet, museum quality."

1. **Seamless tiles (4 images, 512×512, tileable on all sides).** (a) the fishnet lattice, black on off-white; (b) the same in off-white on near-black #15191b for dark mode; (c) a horizontal olive-leaf band, 2048×128, tileable left-right; (d) a vertical olive-leaf band, 128×2048, tileable top-bottom.
2. **Window frame corners (4 images, 256×256, transparent).** The point where two olive bands meet at a corner, finished with a small square of red and green tatreez cross-stitch, for top-left, top-right, bottom-left, bottom-right.
3. **Card border (1 image, 9-slice, 300×300, transparent centre).** A rounded-rectangle frame 18 px wide of fishnet weave with a fine black outer line and a fine green inner line; corners 24 px radius; the centre fully transparent.
4. **Top banner background (1 image, 2400×80).** Near-black #141414 cloth with a faint off-white fishnet; a 6 px band of the bold lines along the bottom edge; no text.
5. **Full-page note background (2 images: 2560×1440 desktop and 1170×2532 phone).** Near-black cloth with a faint fishnet weave; olive-leaf bands framing the edges; the centre left calm and plain (a card will sit on it); a very soft vignette.
6. **Hero illustration (1 image, 1600×700, transparent background).** The Dome of the Rock in clean line art (black outline, gold dome #c9a227, simple octagonal base with arched windows), standing on a woven band of fishnet, between two olive branches with green leaves and a few dark olives; small red and green tatreez crosses in the two top corners. Architectural, accurate in proportion, no people, no sky scene.
7. **Buttons (2 states × 2 kinds, 480×112, transparent).** A pill-shaped button in black with a thin red underline stitch ("solid"), and the same in outline with a green underline stitch ("ghost"), each in normal and hover state; no text (the site writes the label).
8. **Section divider (1 image, 2400×48, transparent).** A centred olive branch with a tatreez cross at each end, fading to nothing at the sides.
9. **Social card (1 image, 1200×630).** The hero illustration centred on off-white cloth with a fishnet border; no text (the title is added by the site).
10. **Browser card thumbnail (1 image, 600×600).** A folded kuffiyeh seen from above showing all three patterns, with a small gold dome line drawing in the centre; no text.

Before any painted art is used: check it against `docs/agents/lanes/illustrations.md` (no figurative depiction of people, accurate architecture), record the prompt and the tool in its media record, and keep the CSS tiles as the fallback.

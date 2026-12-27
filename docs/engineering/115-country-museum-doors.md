# 115 · The doors to the country museums

The country museums are sister museums, each a site of its own at `https://<slug>.islam.museum/`, kept, built and
deployed in a repository of its own (`amado2k5/<slug>-museum`). islam.museum only links to them. The founder asked for it
on 27 December 2026: "just like egypt was added as a banner on islam museum landing page and in the top banner and in
navigation menus", with the switches on. The museum of Egypt came first and keeps its own files (`site/src/lib/egypt.ts`,
`EgyptFront.astro`); nothing here changes them.

## What a visitor sees

- **A banner for each museum** on the landing page, right below Egypt's, in the order of the list. Each is one plain link
  that needs no script. It carries the same words as Egypt's banner: free, in English only, made by AI models.
- **A group in the header's "Explore" menu**, "Country museums", with a link to each. It stands first in the menu. The
  links are not in the open row for want of room: measured on 27 December 2026 at 1280 pixels, even one more menu of its
  own made the French and the Indonesian header one row taller (158 pixels in place of 112), and the browser check of the
  home page (`tools/site-audit/browser-regressions.mjs`) needs the first screen to fit 1280 by 720. They are not in the
  "More" menu either: it stands at the end of the row, and at 1280 pixels it opens past the edge of the window in every
  language but Arabic. In the compact header (up to 1100 pixels) "Explore" stands behind the menu button.
- **A link to each in the footer**, right after Egypt's.

## Where it is

| What | File |
|---|---|
| The museums, their order and their switches | `site/src/lib/sisters.ts` |
| The banners and their drawings | `site/src/components/SistersFront.astro` |
| Their style, with a ground for each museum | `site/src/components/sisters-front.css` |
| The texts | `sisters_front` and `nav.sisters` in the seven `i18n/<lang>.yaml` |
| The places | one line each in `Landing.astro`, `BaseLayout.astro` and `SiteFooter.astro` |
| The test | `scripts/sisters-front.test.ts` |

## Decisions

- **The drawings are neither maps, flags nor emblems.** Each takes up the idea that its museum is built on: levels
  in the ground (Turkey), a line carried from one tablet to the next (Iraq), courses of two stones (Syria), islands and the sea
  (Indonesia), a text and its margin (Pakistan), terraces (Yemen), two rivers that meet (Sudan), shared water (Algeria).
  They hold no writing and nothing that has a true direction, so the right-to-left languages mirror them.
- **Each line says how full the museum is.** On the day it opened each museum held between 59 and 120 records, with one to
  four periods. So the line on each banner ends by saying that the museum is new and that most of it is not there yet. Take
  that sentence out, in all seven languages, when it stops being true of a museum.
- **The names in the header and the footer are the titles of the banners**, so a name is written once per language. The
  check for changes of the page shell therefore labels every edit of `sisters_front` as `rewrites-all-pages`, although
  an edit of a line under a title changes the landing pages only.

## How to add a museum

1. Add one line to `SISTERS` in `site/src/lib/sisters.ts`: `{ slug: "<slug>", live: true },`. The slug is the first part of
   its address, in lower-case letters and hyphens. The form of the line matters: the test reads it.
2. Add `<slug>:` with a `title` and a `lede` to `sisters_front` in all seven `i18n/<lang>.yaml`. No digits.
3. If it is to have its own look, add a drawing to `SCENES` in `SistersFront.astro` and a line `.sis-<slug>` with its three
   colours to `sisters-front.css`. Without them it gets a plain star on a green ground.
4. Add a release note under `canary.d/` and run `npx vitest run scripts/sisters-front.test.ts`. The test counts nothing.

The banners share one text that says "in English only", and the group in the menu is called "Country museums". A museum that is in
another language, or that is not about a country, needs an answer to that first.

## How to close a door

Set `live` to `false` on its line. Its banner and its links go with the next deploy. With every switch off no page holds
anything of the banners, the group in the menu or the footer links.

# Design and accessibility rules

These rules govern the museum's ivory, ink, gold and lapis identity, readable Arabic typography and WCAG 2.2 AA target. Read the [Museum Without Walls interface guide](../engineering/museum-interface.md) for composition, ownership, appearance and regression contracts. When adding UI, use semantic tokens and the appropriate component or family stylesheet.

## Colour tokens (`site/src/styles/museum-theme.css`)

| Token | Use for |
|---|---|
| `--gold` | **Decorative only**: borders, accent bars and selection details. |
| `--gold-text` | Gold-colored text, with its separate light and dark values. |
| `--muted` | Secondary text; it still needs readable contrast on its actual surface. |
| `--fg`, `--bg`, `--panel`, `--card` | Body text, page, inset panels and reading/control surfaces. |
| `--link`, `--focus` | Links and focus rings. |

The stylesheet is the authority for exact values. Check Light, Dark, White and System Dark independently: White uses `data-theme="light" data-surface="white"`; dark surfaces and controls must remain subdued. Foreground and background appearance changes happen together, without a color fade that briefly loses contrast.

Rule: **never put `--gold` on text.** Check any new text colour against its background. The target is 4.5:1 for body and small text, and 3:1 for large text and UI borders. Compute the ratio; do not judge by eye.

## Type

- Arabic is the default and primary script (`html[lang="ar"]`). Body is Noto Naskh Arabic; headings and `.display` use Amiri.
- **Letter-spacing and uppercase are for Latin text only.** Arabic letters must join, and tracking breaks the joins. `html[lang="ar"] .eyebrow` resets tracking to 0, and `.kicker` resets it under `lang="ar"` as well. Do not add `letter-spacing` to any element that can contain Arabic.
- Do not set `letter-spacing` inline in templates. Put it in the owning stylesheet and scope it to scripts that support tracking; see the family-style boundary in the interface guide.

## Headings and cards

Card titles are real headings, styled by `.card .card-title`. The look matches the old bold `<b>`; only the markup changed.

Choose the level by where the card sits in the outline:

| Page context | Card title element |
|---|---|
| Directly under the page `h1` (wing, exhibits, questions, screen, themes index) | `h2.card-title` |
| Under a section `h2` (homepage wings and entrances) | `h3.card-title` |
| Under a group heading `h3` (themes wing, grouped by class) | `h4.card-title` |

Rules:
- The outline never skips a level. Verify with a heading map in the browser console: `[...document.querySelectorAll('h1,h2,h3,h4')].map(h => h.tagName + ': ' + h.textContent.trim())`. The homepage must read h1 → h2 → h3; `/ar/time/` must read h1 → h2.
- Do not use `<b>` or a styled `<span>` as a title, and do not put a bare title inside `<a>` without a heading element.

## Header, navigation and the phone menu

- Above 1100px, with more than 500px of viewport height, the museum navigation uses a wrapping row beneath the header tools.
- At 1100px and below, or at 500px height and below, enhanced navigation collapses behind the native `<button id="menu-btn">`. It sets `aria-expanded`. Escape closes it and returns focus to the button; opening moves focus into the navigation. Menu height uses the space actually available, including native zoom.
- Appearance, language, programme links and page tools move into compact navigation. The homepage keeps one visible search form; inner pages keep the search shortcut.
- The collapse needs JavaScript, so it is gated on `html.js`. The class is added by the first inline script in `BaseLayout.astro`. Without JS the nav is simply visible.
- The decorative `·` separator inside the nav is `aria-hidden` and is hidden in the phone menu.
- The sticky bar wraps as labels and viewports change, so in-page jumps must not assume one height. `site/src/shell/shell.js` measures the header and secondary sticky bars and sets `scroll-padding-top` to their bottom plus a 1rem gap. It exposes `--topbar-h` and `--subnav-h` for those bars. Without JavaScript, the museum header stays in normal flow so it cannot obscure native fragment headings. Keep the header above fixed record toolbars when compact menus open.

If you add a nav item, add it to `WINGS` or the explicit list in `BaseLayout.astro`. Keep the list short, or the phone menu gets long.

## Disclosure (`<details>`)

Shared disclosures use the existing `+`/`−` styling; the whole-museum entrance uses its established vertical chevron. Reuse the owning component's marker and native `<details>` behavior. A `<summary>` must not contain another interactive control or link; keep credit links and other actions in its revealed content.

## Phone width (390px is the reference)

- Grids use `auto-fit, minmax(…)` and drop to one column at 720px (`.grid-cards`).
- Panels that sit side by side on desktop (the entity "at a glance" block, the "في الزمان / في المكان" panel) stack through `auto-fit`. Do not set fixed column counts.
- Acceptance check: on `/`, `/ar/time/`, `/ar/event/hijra/` and `/ar/search/` at 390px, `document.documentElement.scrollWidth` must equal `clientWidth`. An iframe of width 390 on a page is a quick way to measure several URLs.

## Dark mode

Tokens switch in `:root[data-theme="dark"]` and under `prefers-color-scheme` when no theme is stored. When you add a colour, add its dark value to both dark blocks.

The theme toggle's accessible name names its action. The shared shell synchronizes it on load and after changes; the prepaint reader in `BaseLayout.astro` must agree with those preference keys. The standalone gallery and independent education applications have their own readers, documented in the interface guide.

## Visual anchors

Cards are text-first. Do not add decorative images to every card. A future motif should be abstract, built from the existing geometric pattern, and should not mean generating thousands of images.

## The accessibility statement

The public statement is `/[lang]/accessibility/` (`site/src/pages/[lang]/accessibility/index.astro`, texts in `i18n/*.yaml` under `accessibility:`, linked from the footer fine line on every page). It follows the European Commission's model accessibility statement: conformance status (WCAG 2.2 AA target, partially conformant, self-assessed until a third-party audit runs), the standards and laws we follow (CRPD, Marrakesh Treaty, ADA and Section 508, ACA and CAN/ASC-EN 301 549, AODA, EAA and EN 301 549, UK Equality Act), a per-visitor-group description, known limitations, the feedback route (`discover@islam.museum` and the `accessibility.yml` issue template, five-working-day reply), alternative formats, enforcement routes and how the statement was prepared.

Rules for contributors:

- **Keep the statement true.** A feature listed on it must exist; a limitation removed from the page must be removed from the statement in the same commit. Change the `updated` date with any content change.
- **No overlay.** Never add a third-party accessibility toolbar, overlay or widget: it breaks the no-script/no-network rule and does not make the site conformant.
- **Every `<audio>` and `<video>`** must have a `<track kind="captions">` and/or a visible linked transcript on the page; a media alternative for text (like the kids' story narrations) must say so in its `<figcaption>` and be linked to the player with `aria-describedby`. Audio never autoplays.
- **Media alt text is per language.** Templates use `alt[lang] ?? alt.ar`; never render `alt.ar` on `/en/` or `/ur/` pages. The art gallery's English and Urdu alt text is filled in `site/src/data/architecture-art.json`.
- **Braille and sign language.** The site does not render braille; screen readers relay text to braille displays — keep `lang` correct on every page and every foreign-language run. Sign-language videos, braille-ready (BRF) and EPUB downloads, and an easy-read level are in the accessibility megaplan, not yet built.
- **Claims:** schema.org `accessibilityFeature`/`accessibilityHazard`/`accessMode`/`accessibilitySummary` metadata is the approved plan (megaplan A6); add it to `BaseLayout.astro` JSON-LD only after the listed features exist.

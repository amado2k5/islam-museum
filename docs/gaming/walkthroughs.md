# Walkthrough films: where each one is linked

Standing instruction from the founder, 29 November 2026, for every agent from every vendor.

Whenever a game's walkthrough film is posted on the museum's YouTube channel (`@islam_museum`) and its address is known, link it in **all** of the places below, in the same pull request:

1. **In the game itself:** `gaming/packages/platform/src/walkthrough.ts`, the `WALKTHROUGHS` table. Put the film under the game's id, as `en` or `ar` by the film's own language.
   - Every game that uses it then shows the link in its header: the daily games through `packages/daily/src/ui.ts` (`shell`), and Hudhud in its bar.
   - A game that does not show it yet gets the link the same way: call `walkthroughLink("<game-id>", lang)` where its header or menu is built. Granada shows it in its menu (30 November 2026); The Golden Age and Atlas do not yet, because they have no film.
2. **On the website's games page:** `site/src/pages/[lang]/games/index.astro`, the `WALKTHROUGHS` copy. It must stay identical to the games' table; `scripts/games-page.test.ts` fails if the two differ.
3. **The release note:** a line in `CANARY.md` naming the game and the film's language.

## Which film is linked

There is one link per game, by the language the game or the page is in:

- **Arabic:** the Arabic film. If there is none, the English film.
- **English, and every other language** (Urdu, French, Spanish, Turkish and Indonesian): the English film. If there is none, the Arabic film.

The link names the film's language when it differs from the page's, for example "(in English)". In Arabic and Urdu that parenthesis is isolated as `⁦(…)⁩`.

## Checks

These are the checks to run:
- `npx vitest run gaming/packages/platform/test/walkthrough.gtest.ts --config gaming/vitest.config.ts` (or `npm --prefix gaming test`);
- `npx vitest run scripts/games-page.test.ts`;
- the five game checks;
- `npm run build` for the website page.

Nothing is deployed by an agent: both the games and the website go live at the founder's own deploy.

## Films so far (29 November 2026)

| Game | English | Arabic |
|---|---|---|
| Hudhud | `_-NxBchrjfA` (30 November 2026; was `IlKEojtJHnQ`) | `Yi7-P6x9CXI` (30 November 2026; was `x96seYo6TAQ`) |
| Granada | `xb5dkDu7470` (3 December 2026, the short film; was `22BQfNurrSk`, the first) | — |
| The Golden Age | `AQ_BdvEnzvU` (3 December 2026) | — |
| The Thread of Time | `mz6xCBB_Fqs` | — |
| The Lantern | `_UtvhuDqDDs` | — |
| Five Questions | `H5s2vZn5NHM` | — |
| The Lamp of the Ages | `Miy1b6d7x-M` | — |
| Kalima | `P754rAuxT5M` | — |
| Granada | `22BQfNurrSk` (30 November 2026) | recorded, not posted yet |
| The Golden Age, Atlas | not made yet | not made yet |

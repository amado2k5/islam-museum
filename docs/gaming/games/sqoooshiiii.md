# sQoooshiiii: state of the game

_27 December 2026. Release status: **prototype, not listed**: it has its address, `https://games.islam.museum/sqoooshiiii/`, once released, and nothing on the museum links to it. The founder will say when it goes on the games page. Code: `gaming/games/sqoooshiiii/`._

A calm touch game with sound. A fruit is seen from above; pushing it cracks it open, its pieces spill out, and each one splashes when pressed; then the next fruit comes. Pomegranate, apple, orange, pear, watermelon. No score, no text to read, no museum record and no history.

- **Unlisted:** `"listed": false` in `gaming/games/registry.json`. The build gives it a page; the museum's games page, the games host's sitemap and the menus leave it out (`scripts/games-page.test.ts`), and its own page says `noindex`. To list it: remove that field, then add its card, names and sitemap line as for the other games.
- **Pictures:** made by the founder with ChatGPT, 27 December 2026. They are media (`gaming/art/manifest.json`, `sqoooshiiii/pictures` and `sqoooshiiii/title-font`), uploaded by `games-media.yml`, kind `models`. Until they are there the game draws every fruit in code.
- **Screens:** phone, tablet and desktop, by touch, pen, mouse or the space bar. Full screen is asked for when the first push is let go and is never forced back; iPhone does not offer it to a page.
- **Sound and vibration:** every sound is made in code. Vibration works where the browser has it (Android); Apple's browsers have none.
- **Languages:** ar, en, ur, fr, es, tr, id. Drafted by an AI agent, not yet read by native speakers.
- **Tests:** `gaming/games/sqoooshiiii/test/sqoooshiiii.gtest.ts`.
- **Known gaps:** played by the founder on an iPhone and a Mac from a preview page; not yet on an Android phone or an iPad. A press on a piece needs a pointer or the space bar; a screen reader hears the page's label and the hints, not each piece.

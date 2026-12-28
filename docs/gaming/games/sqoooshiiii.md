# sQoooshiiii: state of the game

_28 December 2026. Release status: **prototype**, listed on the museum's games page at the founder's word of 27 December 2026. Address: `https://games.islam.museum/sqoooshiiii/`. Code: `gaming/games/sqoooshiiii/`._

A calm touch game with sound. An item is seen from above; it is opened by touch, its pieces spill out, and each one answers when pressed; then the next item comes. Five fruits (pomegranate, apple, orange, pear, watermelon) open with a push. Ten more, added at the founder's word of 28 December 2026, each open in their own way: rub the honeycomb, tap the egg, pull the jelly, press the chocolate until it snaps, knock on the geode, press the bubble wrap and swipe it, cut the butter, hit the candy once, squeeze the soap, hold to blow up the balloon until it bursts. The space bar does all of it too. No score, no text to read, no museum record and no history.

- **Listed:** its card, names and descriptions are on the games page (`site/src/pages/[lang]/games/`, `i18n/*.yaml`) and it is in the games host's sitemap. The card says Prototype until the founder approves a release. Its picture there is the Home Screen picture (`sqoooshiiii/icon-180.png`); it has no painted emblem and no title font under `fonts/`.
- **Pictures:** made with ChatGPT, 27 December 2026: the fruits by the founder, the ten other items by an AI agent at the founder's word. They are media (`gaming/art/manifest.json`, `sqoooshiiii/pictures` and `sqoooshiiii/title-font`), uploaded by `games-media.yml`, kind `models`. Until they are there the game draws every item in code.
- **Screens:** phone, tablet and desktop, by touch, pen, mouse or the space bar. Full screen is asked for when the first push is let go and is never forced back; iPhone does not offer it to a page.
- **Sound and vibration:** every sound is made in code. Vibration works where the browser has it (Android); Apple's browsers have none.
- **Languages:** ar, en, ur, fr, es, tr, id. Drafted by an AI agent, not yet read by native speakers.
- **Tests:** `gaming/games/sqoooshiiii/test/sqoooshiiii.gtest.ts`.
- **Known gaps:** the five fruits were played by the founder on an iPhone and a Mac from a preview page; not yet on an Android phone or an iPad. The ten other items were played through in tests without a browser. A press on a piece needs a pointer or the space bar; a screen reader hears the page's label and the hints, not each piece.

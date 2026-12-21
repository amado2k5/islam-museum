# Islam-o-polee: project state

The living record of the board game. Update it at the end of every working session. Design and decisions in full:
`docs/engineering/111-board-game-islam-o-polee.md`.

**Last updated:** 21 December 2026.

## Founder's decisions (19 December 2026, in chat)

1. Made to order and sold by The Game Crafter (TGC), account `islam_museum`. The museum does nothing by hand: no
   stock, no shipping, no returns.
2. Price is TGC's cost plus a margin that nets about 6 US dollars. Not for profit.
3. English only, everything.
4. Sunni frame; for men, women, boys and girls; women and men from Islamic history in the play; modest; no human
   figure drawn.
5. Makkah, Madinah and al-Aqsa are honoured, never bought or built on.
6. The box carries the museum's name and mark. Quality at least equal to the best-known family board games.
7. QR codes on the box, the board and the rulebook, for the game's page, the film and the rules.
8. Unique and better than what exists.
9. At the end: a realistic film of one family playing, with ElevenLabs voices, for YouTube, Facebook and Instagram;
   then a redirect from shop.islam.museum once the game can be bought.
10. The full edition stays; no cheaper edition is made.
11. The product and its listing are presented at least as well as comparable games on sale (he pointed to
    Osratouna's Deen Challenge).
12. The game is called **Islam-o-polee** (he chose it after being told of the trademark and printer-policy risks; it was
    "Caravan of Empires" until then), with a logo of its own. The film he wants may be in a 3D cartoon style, with four
    players.
13. The three QR addresses are permanent (the rule is in `AGENTS.md`). The museum carries the game under Games, with a
    banner, the film, the rulebook, The Game Crafter's page and a preorder marked "coming soon".
14. The game's page says each purchase supports the museum and its foundation. `GOVERNANCE.md` says no legal entity
    exists yet; this was told to him, and the claims ledger holds it as open.
15. No human playtest is required before going on; the listing must not claim one happened.

## Stop and ask the founder before

Signing in or any password or code; identity, tax, banking or payout details; spending any money (show the exact
total first); the final Publish button; merging or deploying to islam.museum; sending or posting anything public.

## Done

| Step | State |
| --- | --- |
| Rules v0.5.0 and all card text | Done: 72 Chronicle, 36 Quests, 24 Luminaries, 34 Charters, 12 Relief, 6 Pacts, 12 Curator, 6 Houses, 6 Eras, 8 reference and mode cards |
| Data check | `python3 boardgame/sim/check_data.py` passes |
| Balance | 10,000 games per table size recorded in `sim/results/balance-v0.5.0.json` |
| Artwork and print files | 308 PNGs: 216 card fronts, 15 backs, board, box lid and base, 54 chit faces, 20 rulebook pages. `build/proof.py`: 0 problems |
| Rulebook | 20 pages for print, the same as a PDF, and a 34-page easy-read PDF |
| Facts | 184 cards carry a fact (the other 32 are rule cards). All 184 now rest on a museum record: 108 were reworded to what the record says, 4 were given a new subject, 26 stood as written (`docs/fact-audit.yaml`, `docs/fact-sources.yaml`) |
| Listing pictures | `build/listing.py`: seven 800 × 600 pictures, the shop backdrop, the logo, the advertisement tile, the designer picture and a stand-alone logo sheet. All are renders of the print files and say so; none is a photograph |
| Film | `build/film.py`: 49 seconds, AI-generated cartoon family and voices, ending "Preordering will be available soon". Upload copies in `proof/video/` |
| Posted (19 December, on the founder's approval of the exact text) | YouTube `https://youtu.be/VKDW07E_8UA` (marked AI, not made for kids) and Instagram reel `https://www.instagram.com/islam_museum/reel/DhJ6ZjBBoDU/` (AI label on). **Facebook is not posted:** Meta asked to verify the account, which is the founder's to do |
| Museum pages | Banner on Games; `/islam-o-polee/`, `/video/`, `/rules/` in seven languages (the game and rulebook in English); six redirects, tested on Cloudflare's file layer run locally. Not deployed |
| TGC terms | Read: all sales final, cancel only before production, damage in the post replaced, buyers pay their own customs |
| Competitor scan | In the engineering document, section 2 |

## At The Game Crafter (state on 19 December 2026, evening)

Game id `5A6C4C50-FC02-11F1-8214-803EFB2C9385`, account `islam_museum`, name **Islam-o-polee**, path
`/games/islam-o-polee`. Private: not published.

- **Renamed, uploaded and proofed** under the new name: the card backs, board, box top and bottom and the rulebook
  pages; shop logo, advertisement, backdrop, description, seven pictures and the rulebook PDF.
- **Cost** US$108.10 a copy (100 copies 72.56). **Price** US$116.99, about US$6.22 a copy to the designer account.
- **Proof copy bought** by the founder (19 December, order 566890): US$206.31 delivered (copy 108.10, shipping 45.55,
  duties and taxes 43.74, handling and insurance 8.92). Estimated ship date 10 February 2027. Backers will pay
  shipping and duties on top of the price too.
- **Community Verified Test bought and running** since 19 December, 22:42: 6,000 of the 11,970 crafter points (5,970
  left, not enough for a second test). Pass mark 108 of 120; TGC says feedback takes a few days. The purchase took a
  few minutes to register before the test could be bought.
- **Preorder (Crowd Sale):** not possible yet. Done: proofed art, description, short description, cool factors,
  backdrop, logo (transparent, with the name), advertisement, pictures, price margin. Done since: the designer contact email
  (`discover@islam.museum`, the founder's choice; the address receives only). Missing: **a passed community test** (running). The application then takes the film link, an ad image, the sale's discount and payout, and dates;
  staff approve it by hand, so apply at least a week ahead; one sale per game, at most a month.
  (TGC help, "Crowd Sale Creator FAQ", read 19 December 2026.)
- **Crowd sale ad:** `build/listing.py salead` draws it, 525 x 700 (TGC's template; the help text's 216 x 150 is the
  shop ad's), copy in `proof/`. Not uploaded: the form is locked until the copy is bought.
- **Not bought:** UV coating, TGC's paid Sanity Test (US$40), an Art Test, any promotion.

## Shop and walkthrough (19 December 2026, late)

- **shop.islam.museum** lists the game as "Coming Soon" (added by the founder's Muse assistant):
  `/products/islam-o-polee-the-islam-museum-board-game-coming-soon`. C$168.99 (US$116.99 at the Bank of Canada rate of
  18 December; a fixed figure, to recheck when the buy button is pointed at TGC), quantity 0, type "Board game", in the Gifts and
  Kids collections (the founder's choice; there is no Games collection). The prompt is `docs/shop-listing-prompt.md` (the first request; the price, description, last line and collections were corrected
  afterwards, as above).
- **How-to-play film:** `build/walkthrough.py` (14 narrated scenes, 2:55; narration from ElevenLabs, voice Cee Well,
  Eleven v4, in `proof/video/walk-narration.mp3`, checked word for word with their speech-to-text). Linked from the
  game's pages and banner (`howto` in `site/src/data/board-game.json`). Published on
  19 December to the museum's YouTube channel only: `https://youtu.be/iFRWUjGAjfc` (marked AI, not made for kids).
  The founder's instruction: nothing to Facebook or Instagram, which also drops the Facebook post of the short film.

## Gemini's review (19 December 2026, Gemini in the founder's Chrome, "Auto" mode)

Sent: a brief, the rulebook, pictures of the parts and the text of every card (`proof/review/`, not in git). Its view:
do not order a print yet. Checked against the files:

- **Right, and fixed here:** the Dawn rule about "stricken cities and harbours" read two ways (now "a stricken city or
  a stricken harbour"); the rulebook's list of Chronicle events was not in date order in several places, though it says
  it is (the builder now sorts it); one shop picture listed card kinds that added to less than 216.
- **Right, open for the founder:** Luminary l21 (Ahmad ibn Majid) repeats the House of the Compass's power word for
  word; l14 is stronger than the House of the Star's die power; no person has played the game; the facts rest on
  records partly drafted by AI and not read by a person; the name "Islam-o-polee" is in its view the sharpest
  reputational risk (it prefers the old name or another).
- **Wrong:** institution Legacy figures do match the data; the box list in the rulebook does add to 216; l09 already
  says four Quests instead of three; the tie for last place is stated (pages 9 and 12); the "misspelt" record names
  are real museum record ids; the booklet costs US$4.50 in all, so it cannot save US$4 to 7.
- **Not borne out:** clipped or garbled text in the print files (the fit check finds none and every card was read in
  TGC's proofer; it judged reduced copies).
- **Market (its estimates, unverified; it gave no links):** comparable Islamic games US$15 to 45, heavier strategy
  games US$50 to 80, so US$116.99 is two to three times the field; it guesses 25 to 75 copies in a first year as
  things stand, 150 to 400 at US$79 to 89 after fixes, 600 or more with a factory run of 1,000 at US$49 to 59. Its
  savings ideas (a smaller board or box, fewer punch-outs and cards) are not priced against TGC's catalogue, and the
  founder decided earlier to keep the full edition. A factory run would need stock and shipping, which he ruled out
  for the museum.

## Open, in order

1. **Founder:** deploy (the printed addresses must be live before a copy ships).
2. **Then:** when the community test passes, fill in the Crowd Sale with a US$6
   payout and show it to him before it is submitted; put The Game Crafter and preorder links in
   `site/src/data/board-game.json`.
3. **The proof copy, when it arrives:** check the box fit, the text on the cards' safe line, the white titles on the
   amber band of the Sahel charters, the 8-point token labels and the colours; scan the three QR codes; photograph it
   and replace the rendered pictures.
4. shop.islam.museum redirect, after the game is published.
5. Still open from Gemini's review: Luminary l21 repeats the Compass House's power; l14 is stronger than the Star
   House's die power.

## 3D digital edition (planning, 20 and 21 December 2026; nothing built)

The founder asked for Islam-o-polee as a 3D game everywhere Monopoly is sold. The plan is
`docs/engineering/112-islam-o-polee-3d-digital-game-plan.md`; **its section 12 says where the work stopped and how to
resume.** Nothing is built, bought, signed in to or published.

- **Decided in chat:** free game; Unity 6 with C#; 2 to 6 seats against computer Houses, several controllers on one
  console, online play; the founder hosts nothing but the design must allow it. **Publisher (21 December 2026): the
  founder, under personal accounts**, no company or not-for-profit for now. That covers itch.io, Steam, Nintendo, Apple,
  Google Play, Amazon, the Microsoft Store, Epic and Windows and Mac downloads. **PlayStation and Xbox are parked**:
  their forms ask for a registered company (plan section 5.2). No store account was opened by this work.
- **Repository:** `amado2k5/islam-museum-islam-o-polee` (private, README only), working copy
  `/Volumes/exmicroSD/islam-museum-workspaces/islam-museum-islam-o-polee`. This folder stays the single source of the
  rules data, the rulebook and the simulator.
- **Decided, 21 December 2026:** launch without PlayStation and Xbox.
- **Decided, 21 December 2026:** publish **only where it costs nothing**: web, Windows, Mac and Linux on itch.io, the Microsoft
  Store, Amazon (Fire) and Samsung Galaxy Store. Steam, Epic, Apple, Google Play and Nintendo are out (plan section 5.0,
  which overrides the platform list above).
- **Open:** who pays the fees, the honorific, repository
  visibility, the Unity US$200,000 threshold, a support link.
- **Simulator correction, 21 December 2026:** the C# port's conformance work found six places where the Python
  simulator had drifted from the printed rulebook (the Dawn leader, passed charters, the era I one-city limit, Truce
  as a choice, owner rebuilds as a choice and the solo Curator's ability to win). The printed rulebook stayed the
  authority; `sim/islam_o_polee_sim.py` was corrected and `sim/results/balance-v0.5.0.json` was regenerated from
  10,000 games per configuration.
- **Next:** the board-geometry exporter and rules-pack builder here, simulator traces, then the C# rules kernel.
  Since 21 December 2026 the build work is assigned to Devin and ChatGPT (`coordination/PROTOCOL.md` and issues in the game repository); do not start it twice.

## Known limits

- Sprint is less even between Houses (index 0.76 to 1.25 at four players) than the standard game (0.89 to 1.15).
- With six players there is spare money late in the game.
- The box fit is an estimate from the parts' sizes (the contents come to well under the box's 3 inches inside), not
  a physical test.
- Wooden pawns are plain colours; red, green and purple may be hard to tell apart for some players.
- In a two-player Grand Caliphate a player can need more than 14 markers: borrow an unused House's.
- Card backs carry no museum mark; the box, board and rulebook do.
- Two facts follow the museum's record where much scholarship differs or the claim dates quickly: c512 (coffee
  "from the late 1300s") and q29 (Indonesia's Muslim population).
- The museum's own records disagree with one another on four dates, and they still need reconciling in the museum:
  the founding of the Qarawiyyin (the building record says 857, the person and place records about 859; card c307
  says "around 859"), the start of the Great Mosque of Córdoba (the card says "in the 780s"), the opening of the
  Mustansiriyya (1227 or 1233; the card gives no year) and the month Ibn Jubayr set out (the card gives only 1183).

## How to rebuild

```bash
python3 boardgame/sim/check_data.py
python3 boardgame/build/cards.py && python3 boardgame/build/board.py && python3 boardgame/build/parts.py
python3 boardgame/build/manual.py && python3 boardgame/build/proof.py
python3 boardgame/build/listing.py
```

Needs Python 3 with Pillow, PyYAML, PyMuPDF and segno, Google Chrome, and the site's `node_modules` for the fonts.
Output goes to `$ISLAM_O_POLEE_BUILD` (default `/Volumes/exmicroSD/islam-museum-boardgame-build`).

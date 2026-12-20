# Islam-o-polee: project state

The living record of the board game. Update it at the end of every working session. Design and decisions in full:
`docs/engineering/111-board-game-islam-o-polee.md`.

**Last updated:** 19 December 2026.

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
| TGC terms | Read: all sales final, cancel only before production, damage in the post replaced, buyers pay their own customs |
| Competitor scan | In the engineering document, section 2 |

## At The Game Crafter (state on 19 December 2026)

The game is entered in the `islam_museum` account, game id `5A6C4C50-FC02-11F1-8214-803EFB2C9385`. It is private: not
published, nothing bought, nothing paid.

**The rename to Islam-o-polee is only partly there.** Uploaded and proofed: the 15 new card backs. Uploaded and **not yet
proofed**: the new board, box top and bottom and rulebook pages 1, 3, 19 and 20. **Not uploaded:** rulebook pages 9, 17
and 18 (fixed after the Gemini review), the new shop pictures and rulebook PDF, and the new name: TGC still calls the
game "Caravan of Empires", with its old address and description. The founder asked for Gemini's feedback before any
further upload or any video; upload again when he has decided what changes.

- **Components entered:** Large Quad-Fold Board; Large Stout Box, printed top and bottom; fifteen Poker Decks
  (216 cards); a 20-page Jumbo Booklet; four punch-out sets (288 pieces); six wooden Halma pawns; two 16 mm dice.
- **Proofing (the first upload):** every image was looked at in TGC's proofer and approved.
  Three wording slips were caught there and corrected before approval (c112 "Stricken marker", c308 "Khurasan",
  c406 "Transoxiana").
- **Cost, as TGC shows it:** US$108.10 a copy (board 14.73, box 28.00, cards 35.88, punch-outs 21.76, booklet 4.50,
  pawns and dice 2.34, TGC's handling 0.89). In bulk: 87.31 from 10 copies, 72.56 from 100, 58.80 from 500,
  50.11 from 1,000. Weight 58.06 oz. TGC shows no warning for the game.
- **Price:** automatic pricing with a margin of 8.57 gives **US$116.99**; TGC shows US$6.22 to the designer for each
  copy. The price follows TGC's cost if that changes.
- **Sell tab, filled as a draft:** 2 to 6 players, 60 to 90 minutes, ages 14+; short description, three selling
  points, description, backdrop, logo, advertisement tile, seven pictures, category Board Games, nine tags; the
  rulebook PDF as a free download. The designer profile reads "Ahmed Abdel Aal — islam.museum" with the museum's mark.
  The Contact and Financial tabs of the profile are untouched.
- **Shop address** (shown inside the account): `https://www.thegamecrafter.com/games/caravan-of-empires`. It opens
  for the signed-in owner; the game's shop preferences are set to no viewing and no sales while it is unpublished.
- **Cart:** one copy is in the cart at US$108.10, estimated ship date 9 February 2027. Checkout asks for a shipping
  address and the account has none saved, so shipping, taxes and the total have **not** been read.
- **Not bought:** UV coating, TGC's paid Sanity Test (US$40), an Art Test, any promotion.
- **TGC's rule for publishing** (its help pages, read 19 December 2026): the designer buys one copy first, then waits
  10 days from the order before the game can be published.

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

1. **Founder's decisions after the review:** the name; the two Luminaries; the price and whether to revisit the full
   edition; human playtests before the proof copy.
2. **Then TGC:** upload the three rulebook pages, proof board, box and rulebook, rename the game and refresh the shop
   page, pictures and rulebook download.
3. **Founder, at TGC:** add the shipping address at checkout to see shipping, taxes and the total for the proof copy;
   approve or decline that total; payout, tax and banking details are his alone.
4. **Founder's answers:** the three QR addresses printed on the box, board and rulebook (`islam.museum/islam-o-polee`,
   `/islam-o-polee/video`, `/islam-o-polee/rules`); English only against the site's seven-language rule for the game's page;
   whether to merge the pull request.
5. **The proof copy, when it arrives:** check the box fit, the text that sits on the cards' safe line, the white
   titles on the amber band of the Sahel charters, the 8-point token labels and the colours; photograph it and
   replace the rendered listing pictures.
6. **Site:** the game's page and the three redirects, on a branch; no merge without the founder.
7. **Film** (a 3D cartoon of four players was asked for; hold until the founder has seen the review). ElevenLabs:
   Pro plan, about 375,750 credits left on 19 December, plan cancels 13 January 2027, video generation included
   (4 seconds at 1080p about 4,800 to 5,700 credits). Show the cost before generating. The people on screen are
   fourteen or older (TGC's age rule).
8. shop.islam.museum redirect, after the game is published.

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

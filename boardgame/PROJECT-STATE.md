# Caravan of Empires: project state

The living record of the board game. Update it at the end of every working session. Design and decisions in full:
`docs/engineering/111-board-game-caravan-of-empires.md`.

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

## Stop and ask the founder before

Signing in or any password or code; identity, tax, banking or payout details; spending any money (show the exact
total first); the final Publish button; merging or deploying to islam.museum; sending or posting anything public.

## Done

| Step | State |
| --- | --- |
| Rules v0.5.0 and all card text | Done: 72 Chronicle, 36 Quests, 24 Luminaries, 34 Charters, 12 Relief, 6 Pacts, 12 Curator, 6 Houses, 6 Eras, 8 reference and mode cards |
| Data check | `python3 boardgame/sim/check_data.py` passes |
| Balance | 10,000 games per table size recorded in `sim/results/balance-v0.5.0.json` |
| TGC catalogue and prices | Read from TGC's public API on 19 December 2026 |
| Artwork and print files | 308 PNGs: 216 card fronts, 15 backs, board, box lid and base, 54 chit faces, 20 rulebook pages. `build/proof.py`: 0 problems |
| Rulebook | 20 pages for print, the same as a PDF for the site, and a 35-page easy-read PDF |
| Fact audit | 184 facts compared with the museum's records; corrections applied (`docs/fact-audit.yaml`) |
| TGC terms | Read: all sales final, cancel only before production, damage in the post replaced, buyers pay their own customs |
| Competitor scan | In the engineering document, section 2 |

## Open, in order

1. **Founder's answers:** the three QR addresses (`islam.museum/caravan`, `/caravan/video`, `/caravan/rules`); the
   price level (about US$117 as designed); English only against the site's seven-language rule for the game's page.
2. **Sources for 131 facts** that say more than a museum record does: tie each to a named source or reword it.
3. **Human playtest.** None yet. The minutes and the balance are from simulation.
4. **TGC:** create the game in the account, upload the 308 files, run Proof All, read the exact cost and the shipping
   to Oakville, Ontario. Then stop for the founder's approval of the proof order's total.
5. **Site:** the game's page and the three redirects, on a branch; no merge without the founder.
6. **Film and launch pack**, after the proof copy arrives. ElevenLabs and any video service need the founder's
   sign-in and his approval of the cost. The people on screen are fourteen or older (TGC's age rule).
7. shop.islam.museum redirect, after the game is published.

## Known limits

- Sprint is less even between Houses (index 0.76 to 1.25 at four players) than the standard game (0.89 to 1.15).
- With six players there is spare money late in the game.
- The punch-out cost (about US$21.76) is an estimate until TGC's cost panel shows it.
- Wooden pawns are plain colours; red, green and purple may be hard to tell apart for some players.
- In a two-player Grand Caliphate a player can need more than 14 markers: borrow an unused House's.
- Card backs carry no museum mark; the box, board and rulebook do.

## How to rebuild

```bash
python3 boardgame/sim/check_data.py
python3 boardgame/build/cards.py && python3 boardgame/build/board.py && python3 boardgame/build/parts.py
python3 boardgame/build/manual.py && python3 boardgame/build/proof.py
```

Needs Python 3 with Pillow, PyYAML, PyMuPDF and segno, Google Chrome, and the site's `node_modules` for the fonts.
Output goes to `$CARAVAN_BUILD` (default `/Volumes/exmicroSD/islam-museum-boardgame-build`).

# 111. The board game: Caravan of Empires

State on 19 December 2026. Founder's instruction of the same day, in chat: design and prepare a printed board game for
the museum, made to order by The Game Crafter (TGC), in English only, priced to net the museum about 6 US dollars a
copy. Nothing in this document is live: no game has been created in the TGC account, nothing has been bought, and no
site page exists yet. The living state of the work is `boardgame/PROJECT-STATE.md`.

## 1. What it is

**Caravan of Empires. Fourteen Centuries: the Islam Museum Board Game.** 2 to 6 players, 60 to 90 minutes, ages 14 and
up (TGC may not market a game to children under 14). Each player leads one of six Houses along the roads between
Córdoba, Timbuktu, Cairo, Baghdad, Samarkand and Delhi, charters cities, builds institutions in them, hosts
Luminaries (scholars, builders, physicians, poets and patrons, twelve women and twelve men), completes Quests, and
answers a Chronicle of real events through six eras. The greatest Legacy wins. Nobody is eliminated, nobody goes
bankrupt, and there is no interest and no loan from the bank.

Everything is in `boardgame/`:

| Path | What it holds |
| --- | --- |
| `data/*.yaml` | The whole game as data: `core` (route, cities, regions, Houses, eras, economy, clock), `chronicle` (72), `quests` (36), `luminaries` (24), `charters` (34 facts), `misc` (Relief, Pacts, Curator, reference and mode cards) |
| `rules/rulebook.html` | The single text of the rules |
| `sim/caravan_sim.py`, `sim/check_data.py` | The simulator and the data checker; `sim/results/balance-v0.5.0.json` is the recorded 10,000-game run |
| `build/*.py` | The artwork and print-file builders (`art`, `cards`, `board`, `parts`, `manual`, `proof`) |
| `docs/` | The art bible and rights log, the listing copy, the fact audit, the economy table |
| `print-manifest.csv` | Every print file with its size and SHA-256 |

The print files themselves (308 PNGs, 58 MB), the two rulebook PDFs and the contact sheets are not in git (the
repository takes no PDFs or page images). `python3 boardgame/build/<name>.py` rebuilds them into the folder named by
`CARAVAN_BUILD` (default `/Volumes/exmicroSD/islam-museum-boardgame-build`).

## 2. How it differs from what exists

Looked up on 19 December 2026 (Google results for Canada and the TGC shop search; prices as listed that day).

| Game | What it is | Listed price |
| --- | --- | --- |
| 5Pillars (Zileej) | Trivia on the five pillars, question cards | CA$35 to CA$45 |
| The Sultan Game (Learning Roots) | Two-player card duel, 35 rulers | CA$15 to CA$21 |
| Aqsana Quest | Trivia board game on the history of al-Aqsa | CA$65 |
| Qur'an and hadith challenge games, prophet card games | Quiz and memory games | CA$9 to CA$50 |
| Mecca to Medina (2005) | Trade-route card game, about 30 minutes; 5.8 from 13 ratings on BoardGameGeek | out of print |
| Hobby games set in the region (Marrakech, Resafa, Al Rashid) | Strategy games that use the setting and teach nothing | CA$46 to CA$86 |
| TGC shop: Ramadan Mubarak, Souk Arabi, Journey on the Silk Road, Desert Caravan | Small card and board games | US$23 to US$55 |

No game found joins the two halves: the Islamic-themed games are quizzes, and the strategy games carry no history.
Caravan of Empires is a strategy game in which every card is a fact with a museum record behind it, spans the whole
fourteen centuries, gives women and men equal place, and has no quiz and no elimination. It is also not a
property-trading game on a square track: the road is a spine and two loops inside an astrolabe, hosts are paid mostly
by the bank and not by the guest, and the clock is a deck of events (§3).

## 3. Rules in brief (v0.5.0)

- **Road.** 46 spaces: a spine (Makkah, Madinah, the Pilgrim Road, Jerusalem, Damascus, the Crossroads) and a West and
  an East road of 20 spaces each, both ending at Makkah. Makkah, Madinah and Jerusalem are honoured cities: never
  chartered, never built on, never struck.
- **Turn.** Turn a Chronicle card; roll two dice and move by either die or both (doubles move twice); act where you
  stop; build one institution in each of your cities.
- **Cities.** 27 cities in 10 regions and 4 harbours, opening era by era. Five institutions (Market, Caravanserai,
  Library and Madrasa, Hospital and Observatory, Grand Complex) cost 2, 3, 4, 5, 6 dinars and are worth 1, 2, 4, 6, 9
  Legacy in all.
- **Hospitality.** A guest gives the host 1 dinar (2 with the region's Seal); the bank adds 1 for each institution.
  A guest who cannot pay is forgiven.
- **Clock.** Six eras, each a fixed number of rounds. At each Dawn the Relief Fund goes to the player in last place,
  everyone is paid, and the player in last place leads the next era.
- **Hard times.** War, plague and famine cards strike cities; a Truce token spares one; rebuilding another player's
  city earns a Relief card.
- **End.** Legacy from institutions, charters, Quests, Seals (3 or 5), Luminaries, the nine wings of the museum
  (1, 3, 6, 10) and 1 per 5 dinars.
- **Ways to play.** Two players, Sprint, Grand Caliphate, Team Houses, Classroom, and Solo against a Curator deck at
  three levels.

## 4. Balance: 10,000 simulated games per table size

`python3 boardgame/sim/caravan_sim.py` (seeded, 152 s). Bots follow fixed policies; trading, Pacts and team play are
not modelled, and no person has played the game yet. The minutes are a model (seconds per action), not a measurement.

| Players | Seat win rates | House win index (1.00 is even) | Leader after Era III wins | Blowouts | Minutes (median) |
| --- | --- | --- | --- | --- | --- |
| 2 | 49.1, 50.9 % | 0.93 to 1.10 | 66 % | 13 % | 56 |
| 3 | 32.1, 33.8, 34.1 % | 0.96 to 1.04 | 52 % | 6 % | 66 |
| 4 | 23.5 to 26.0 % | 0.89 to 1.12 | 46 % | 6 % | 63 |
| 5 | 18.2 to 21.5 % | 0.98 to 1.05 | 47 % | 5 % | 78 |
| 6 | 15.8 to 17.6 % | 0.91 to 1.15 | 48 % | 4 % | 91 |

- Two-House duels (2,000 games a pair): every House wins between 47.0 % and 54.2 %.
- Eliminations: 0 in every table. A player came up short of a payment in 5.5 % to 15 % of games and was forgiven.
- Solo: the player wins 95 % at Apprentice, 58 % at Curator, 26 % at Grand Curator.
- Sprint: 33 to 56 minutes. Grand Caliphate: 80 to 121 minutes.
- **Known weak points.** In Sprint with four players the Houses are less even (index 0.76 to 1.25) and with six the
  seats are slightly uneven (13.9 % to 19 %). With six players there is spare money at the end. Mixed-skill tables
  favour players who expand early (index 1.35 against 0.83 for a cautious player).

## 5. Components and cost

Catalogue and prices read from TGC's public API on 19 December 2026. The punch-out price is an estimate from TGC's
published sheet prices (a sheet plus a charge for each inch cut); TGC's cost panel gives the exact figure once the
game is entered.

| Component | TGC product | Size in pixels (300 DPI) | Quantity | Cost (US$) |
| --- | --- | --- | --- | --- |
| Board | Large Quad-Fold Board | 6075 × 6075, face only | 1 | 14.73 |
| Box | Large Stout Box, printed top and bottom | 5925 × 5925 each | 1 | 28.00 |
| Cards | Poker Deck, 216 cards on 12 sheets | 825 × 1125 | 216 | 35.88 |
| Rulebook | Jumbo Booklet, 20 pages | 2475 × 3075 | 1 | 4.45 |
| Punch-outs | Medium Circle 150, Medium Square 30, Large Circle 24, Small Square 84 (18 slugs, 2 sheets) | 300, 300, 375, 225 square | 288 | about 21.76 |
| Pawns | Halma pawn, wood, six colours | stock | 6 | 1.36 |
| Dice | D6, 16 mm, white | stock | 2 | 1.18 |
| Handling | TGC's fee for each copy | | | 0.89 |
| **Total** | | | | **about 108.25** |

Templates: `https://s3.amazonaws.com/www.thegamecrafter.com/templates/<product>.png`. All files are RGB PNGs at the
template's exact size with artwork to the edge; text stays inside the safe zone; card backs are patterns that
survive a small drift in cutting. `boardgame/build/proof.py` checks every file and writes the manifest.

**Price (founder's rule).** TGC keeps 30 % of the margin, so a net of about 6 dollars needs a margin of about 8.57.
With the estimate above the retail price is **US$116.99** (net 6.12). It is fixed when TGC's cost panel shows the
real total. The largest costs are the cards (35.88) and the box (28.00).

**What TGC does.** It prints each copy to order, ships it, takes the payment and answers customers. Its terms, read
on 19 December 2026: all sales are final; an order can be cancelled only before it enters production; every order
carries shipping insurance that replaces a copy damaged in the post; buyers abroad pay their own VAT and customs.
The museum handles nothing and holds no stock.

## 6. Artwork

Drawn by code as SVG and HTML and rendered by headless Chrome at 3 device pixels per CSS pixel (100 CSS pixels to
the inch gives exactly 300 DPI). Palette from the museum's brand (teal, gold, sand) with lapis, turquoise, emerald,
burgundy and brick; Source Serif 4 and Inter (both SIL Open Font Licence). 44 emblems of objects and buildings.
**No human figure is drawn anywhere, and no sacred text is printed on any piece.** Every region has a colour and a
shape, every House a colour and an emblem, so nothing depends on colour alone. The museum's own mark is on the box
lid, sides and base, on the board and on the rulebook's covers. Details: `boardgame/docs/art-bible.md`.

QR codes on the box base, the board face and the rulebook point to three fixed addresses that do not exist yet and
need the founder's word: `islam.museum/caravan`, `islam.museum/caravan/video`, `islam.museum/caravan/rules`.

## 7. Facts

Each card carries one fact of 25 words or fewer. On 19 December 2026 all 184 were compared with the museum's records
(`boardgame/docs/fact-audit.yaml`): 46 are stated in full by a record, 91 are partly stated, 40 rest on no record,
and 7 contradicted a record. The 7 were corrected, 8 flat claims were given their attribution, one Pact card (the
Baqt) was replaced, and ten cards were pointed at better records. The 131 facts that go beyond a museum record have
not yet been tied to a page of a named source; that pass is owed before the first copy is ordered.

## 8. What is not done

No human playtest. No TGC game entry, upload or proof. No exact TGC cost or shipping quote. No site page and no
redirects. No film. The 131 facts above still need their sources. The English-only instruction for the game's page
on the site conflicts with the seven-language rule of `AGENTS.md` and needs the founder's ruling before that page is
written.

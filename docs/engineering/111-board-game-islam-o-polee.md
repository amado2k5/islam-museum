# 111. The board game: Islam-o-polee

State on 19 December 2026. Founder's instruction of the same day, in chat: design and prepare a printed board game for
the museum, made to order by The Game Crafter (TGC), in English only, priced to net the museum about 6 US dollars a
copy. Nothing in this document is on sale: the game is entered in the TGC account as a private draft, with every
image proofed and the shop page filled in, but nothing has been bought, nothing is published, and no site page exists
yet (§8). The living state of the work is `boardgame/PROJECT-STATE.md`.

## 1. What it is

**Islam-o-polee. Fourteen Centuries: the Islam Museum Board Game.** 2 to 6 players, 60 to 90 minutes, ages 14 and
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
| `sim/islam_o_polee_sim.py`, `sim/check_data.py` | The simulator and the data checker; `sim/results/balance-v0.5.0.json` is the recorded 10,000-game run |
| `build/*.py` | The artwork and print-file builders (`art`, `cards`, `board`, `parts`, `manual`, `proof`) and `listing`, which draws the shop page's pictures from the print files |
| `docs/` | The art bible and rights log, the listing copy, the fact audit and the fact-source log, the economy table |
| `print-manifest.csv` | Every print file with its size and SHA-256 |

The print files themselves (308 PNGs, 58 MB), the two rulebook PDFs and the contact sheets are not in git (the
repository takes no PDFs or page images). `python3 boardgame/build/<name>.py` rebuilds them into the folder named by
`ISLAM_O_POLEE_BUILD` (default `/Volumes/exmicroSD/islam-museum-boardgame-build`).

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
Islam-o-polee is a strategy game in which 184 of the 216 cards carry a fact with a museum record behind it
(the other 32 are rule cards), spans the whole fourteen centuries, gives women and men equal place, and has no quiz
and no elimination. It is also not a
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

`python3 boardgame/sim/islam_o_polee_sim.py` (seeded, 152 s). Bots follow fixed policies; trading, Pacts and team play are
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

As TGC's cost panel shows them for the game entered in the account, read on 19 December 2026.

| Component | TGC product | Size in pixels (300 DPI) | Quantity | Cost (US$) |
| --- | --- | --- | --- | --- |
| Board | Large Quad-Fold Board | 6075 × 6075, face only | 1 | 14.73 |
| Box | Large Stout Box, printed top and bottom | 5925 × 5925 each | 1 | 28.00 |
| Cards | Fifteen Poker Decks, 216 cards, priced together as 12 sheets | 825 × 1125 | 216 | 35.88 |
| Rulebook | Jumbo Booklet, 20 pages | 2475 × 3075 | 1 | 4.50 |
| Punch-outs | Medium Circle 150, Medium Square 30, Large Circle 24, Small Square 84 | 300, 300, 375, 225 square | 288 | 21.76 |
| Pawns and dice | Halma pawn, wood, six colours; D6, 16 mm, pearl white | stock | 6 and 2 | 2.34 |
| Handling | TGC's fee for each copy | | | 0.89 |
| **Total** | | | | **108.10** |

In bulk TGC shows 87.31 a copy from 10 copies, 72.56 from 100, 58.80 from 500 and 50.11 from 1,000. The copy weighs
58.06 oz and goes in the Large Stout Box (11 × 11 × 3.23 inches outside, 10.75 × 10.75 × 3 inside). That the contents
fit is an estimate from the parts' sizes, not a physical test; TGC shows no warning for the game. UV coating, a paid
extra, is left off.

The cards are fifteen decks because each kind has its own back: Chronicle I to VI, Quests, Luminaries, Charters,
Houses, Eras, Pacts, the Relief Fund, the Curator and the reference cards.

Templates: `https://s3.amazonaws.com/www.thegamecrafter.com/templates/<product>.png`. All files are RGB PNGs at the
template's exact size with artwork to the edge; text stays inside the safe zone; card backs are patterns that
survive a small drift in cutting. `boardgame/build/proof.py` checks every file and writes the manifest.

**Price (founder's rule).** TGC keeps 30 % of the margin, so a net of about 6 dollars needs a margin of about 8.57.
TGC's automatic pricing rounds the price up to **US$116.99** and shows US$6.22 to the designer for each copy. The
price follows TGC's cost if that changes. The largest costs are the cards (35.88) and the box (28.00).

**What TGC does.** It prints each copy to order, ships it, takes the payment and answers customers. Its terms, read
on 19 December 2026: all sales are final; an order can be cancelled only before it enters production; every order
carries shipping insurance that replaces a copy damaged in the post; buyers abroad pay their own VAT and customs.
The museum handles nothing and holds no stock.

## 6. Artwork

Drawn by code as SVG and HTML and rendered by headless Chrome at 3 device pixels per CSS pixel (100 CSS pixels to
the inch gives exactly 300 DPI). Palette from the museum's brand (teal, gold, sand) with lapis, turquoise, emerald,
burgundy and brick; Source Serif 4 and Inter (both SIL Open Font Licence). 44 emblems of objects and buildings.
**No face is drawn anywhere (the only figure is the faceless traveller in the logo), and no sacred text is printed on
any piece.** Every region has a colour and a
shape, every House a colour and an emblem, so nothing depends on colour alone. The museum's own mark is on the box
lid, sides and base, on the board and on the rulebook's covers. Details: `boardgame/docs/art-bible.md`.

QR codes on the box base, the board face and the rulebook point to the three permanent addresses of section 11.

## 7. Facts

184 of the 216 cards carry one fact of 25 words or fewer; the other 32 are rule cards (Houses, Eras, Pacts, the
Curator and the reference cards). On 19 December 2026 all 184 were compared with the museum's records
(`boardgame/docs/fact-audit.yaml`): 46 were stated in full by a record, 91 partly, 40 rested on no record, and 7
contradicted a record. The 7 were corrected, 8 flat claims were given their attribution, one Pact card (the Baqt) was
replaced, and ten cards were pointed at better records.

A second pass the same day went through the 138 facts that were not stated in full
(`boardgame/docs/fact-sources.yaml`): 108 were reworded to say only what a museum record says, 4 were given a new
subject that a record does support, and 26 stood as written. Every fact card now names the museum record it rests on
(`museum:` in the data), and `sim/check_data.py` fails if one does not. Many of the museum's records
are AI-drafted from cited sources and have not been read by a person, so a card is as sound as its record: the card
says what the record says and no more.

Two cards follow the museum's record where the reader may meet another figure: coffee in Yemen "from the late 1300s"
(c512; much scholarship says the fifteenth century) and Indonesia as the country with the largest Muslim population
(q29; a claim that dates). The pass also found four dates on which the museum's own records disagree (the Qarawiyyin,
857 or about 859; the start of the Great Mosque of Córdoba; the Mustansiriyya, 1227 or 1233; the month Ibn Jubayr set
out). The cards avoid the disputed figure except c307, which says "around 859"; the records still need reconciling.

## 8. At The Game Crafter

State on 19 December 2026. The game is entered in the `islam_museum` account as "Caravan of Empires" (game id
`5A6C4C50-FC02-11F1-8214-803EFB2C9385`) and is private. The game was entered under its old name; the rename is only partly
uploaded (the state file says exactly what is in the draft and what is not). On the same day Gemini reviewed the rules,
cards, pictures, price and market at the founder's request; its findings, what was checked and what is still open are
in `boardgame/PROJECT-STATE.md`.

- **Uploaded and proofed.** All 308 print files are uploaded. Every image was looked at in TGC's proofer against its
  template and approved; TGC's record marks the game as proofed. Three wording slips were caught during proofing and
  corrected in the data, the print files and the upload before approval: "Crisis marker" for "Stricken marker"
  (c112), "Khorasan" beside "Khurasan" (c308) and "Transoxania" beside "Transoxiana" (c406).
- **Shop page, as a draft.** 2 to 6 players, 60 to 90 minutes, ages 14+; the description of
  `boardgame/docs/listing.md`; a backdrop, a logo, an advertisement tile and seven pictures drawn from the print
  files by `build/listing.py`, each labelled as a render because no printed copy exists to photograph; category
  Board Games and nine tags; the rulebook PDF as a free download. The designer profile reads
  "Ahmed Abdel Aal — islam.museum" and carries the museum's mark.
- **Not done at TGC.** Nothing is bought and nothing is published. One copy sits in the cart at US$108.10 with an
  estimated ship date of 9 February 2027. Checkout asks for a shipping address and the account has none, so
  shipping, taxes and the order's total are not known. TGC's paid Sanity Test and its Art Test were not bought.
- **TGC's rule** (its help pages): a designer buys one copy before publishing and waits 10 days from that order.

## 9. The name and the logo

The game is called **Islam-o-polee**, by the founder's decision of 19 December 2026. It was "Caravan of Empires", then
"Islamopoly" for a few hours, then this spelling.

He was told the risks first. Gemini, asked the same day in his Chrome, answered **no** to each of "carries no risk",
"is acceptable" and "would work": it says a phonetic respelling does not escape the rights Hasbro claims in Monopoly,
that families and schools would find it awkward, and it found no standard meaning for "polee" in the languages asked.
To a reader of Arabic "polee" can look like «بولي», a word about urine. A United States trademark application for
ISLAMOPOLY (serial 78353466, filed 2004) is recorded as abandoned; no other use was found by search, and no register
was searched by a lawyer. The Game Crafter prints "-opoly" games only if they copy none of Monopoly's logo and name,
corner squares, colour bars, Chance and Community Chest symbols or the look of its board and pieces. This is not
legal advice.

The game keeps its own look: a road with a spine and two loops inside an astrolabe, no corner squares, no Chance or
Community Chest, lettering in the museum's serif. Its board does carry a coloured band on each city space to show the
region; if the printer objected, those bands are the likeliest reason.

**The logo** (`build/art.py`, `wordmark` and `traveller`): the name in serif capitals, gold on teal, with the middle
"o" drawn as a little traveller, mid-stride with a staff, a satchel and a wave; the hyphens are the road's dashes and
the other "O" is an eight-point star. The traveller has no face and borrows nothing from Monopoly's man. The museum's
own mark stays on the box, the board and the rulebook.

He also asked how the game differs from Osratouna's Deen Challenge. That is a French party quiz for ages 7 and up:
2 to 6 players, about 25 minutes, question and challenge cards, tokens, a sand timer and a spinner, first to 10
tokens, at about 21 euros. It has no board, map or route. Islam-o-polee is a strategy game on a 20-inch board
for ages 14 and up. Its packshot, contents picture and cover badges set the standard the listing pictures and the
box lid were made to meet.

## 10. What is not done

No human playtest. No proof copy bought yet, so no printed copy has been seen: the box fit, the colours, the text that
sits on the cards' safe line and the 8-point token labels are unchecked on paper. No shipping quote. Not published, no
crowd sale yet (it needs the purchased copy, a contact email on the designer profile, the community test and a link to
the film). The museum's pages for the game are written but not deployed (section 11). A 49-second film is cut
(`build/film.py`: AI-generated cartoon family and voices, the board, cards and pieces from the print files, ending
"Preordering will be available soon"); posted on 19 December to YouTube (`https://youtu.be/VKDW07E_8UA`) and Instagram; Facebook waits on the founder's
account check. The pages and the game are English only by the founder's
instruction of 19 December 2026; the site's menus and labels for them are in all seven languages.

## 11. Printed addresses (permanent)

Fixed by the founder on 19 December 2026. The rule is in `AGENTS.md` ("Printed addresses never change").

| Printed as a QR code | Leads to today | Printed on |
| --- | --- | --- |
| `islam.museum/islam-o-polee` | `/en/islam-o-polee/` | board face, box base, rulebook |
| `islam.museum/islam-o-polee/video` | `/en/islam-o-polee/video/` | box base, rulebook |
| `islam.museum/islam-o-polee/rules` | `/en/islam-o-polee/rules/` | box base, rulebook |

- The mapping is six lines at the end of `site/public/_redirects` (each address with and without the closing slash),
  status 302. The pages are `site/src/pages/[lang]/islam-o-polee/`.
- `scripts/board-game-addresses.test.ts` fails if a printed address in `boardgame/build/art.py` changes, a redirect
  line goes missing, or a target page no longer exists.
- To move a page: add the new page, change only the targets of the six lines, keep the old page until the new one is
  live, and check the three QR codes again.
- **The addresses work only after a deploy.** They must be live and checked on the public site before the first copy
  ships.
- The rules page's words are written by `boardgame/build/manual.py`; run it after a change to the rulebook. The film,
  The Game Crafter's shop page and the preorder link are set in `site/src/data/board-game.json`.


# 112. Islam-o-polee as a 3D digital game: analysis and plan

Written 20 December 2026 at the founder's instruction of the same day ("make islam-o-polee a 3d game playable on playstation,
xbox everywhere ... analyze existing islam-o-polee board game and plan how to make this a 3d playable game just like how
monopoly is. use unreal engine or unity or whatever is best option. we should also plan to have that game added to apple play
store, google store ... anywhere monopoly game is, we should be too").

The founder added, in chat on 20 December 2026: the game should let a person play against the computer at a table of 2, 3, 4, 5
or 6; let family play together on one console, each on their own controller where the console allows; and allow online play
("I will not be hosting anything, but we want to design it to allow that"); it will be **a free game**; and it is to be published
to "itch.io, steam, playstation, xbox, apple play, google android play, fire tv and amazon play, mac play, windows play,
anywhere ... even nintendo". The plan below follows those instructions.

**This is a plan.** Nothing is built, bought, signed in to or published. The only thing created is a private
repository holding a README (section 8). The printed game is documented in [111](111-board-game-islam-o-polee.md) and
`boardgame/PROJECT-STATE.md`; this document does not change either.

**How to read the facts.** *Verified* means read on the page named in section 11 on 20 December 2026, in the founder's Mac
Chrome. *Unverified* means it could not be checked (a partner login, an NDA, a page that did not load) and must be read
at the time of use. *Estimate* means my own judgement, not a source. Fees, thresholds and review times move: re-read each
one on the day you act on it.

## 0. The plan in one page

| Question | Answer |
| --- | --- |
| What it is | A 3D digital edition of the printed game, **free to play**, for **2 to 6 seats**. Each seat is a person on this device, a person online, or a computer House, in any mix (section 4.1). |
| Where it is published | **Only where publishing costs the founder nothing** (founder, 21 December 2026): a web build, Windows, Mac and Linux downloads on itch.io, the Microsoft Store, Amazon (Fire TV and Fire tablets) and Samsung Galaxy Store (section 5.0). |
| Engine | **Unity 6 (LTS) with C#, approved by the founder on 20 December 2026.** Unreal is the wrong size for a turn-based board game. Godot is the best open-source fit but its console path is announced, not shipped (section 3). |
| How the game is built | A **rules kernel** in plain C# with no engine code, fed by the museum's `boardgame/data/*.yaml`, proved equal to the Python simulator by replaying recorded games (section 2.3). The 3D table, interface and stores sit on top of it. |
| Family on one console | Each person gets a seat and, where the console has the controllers, their own; seats can also share a controller, which suits a turn-based game. Controller limits found: PS5 four, Switch 2 up to eight wireless, Xbox eight (section 2.6). |
| Online, with nothing hosted by the founder | The kernel is a **headless host** that runs on one player's device, with the platforms' own networking and relay services carrying the traffic. Designed in Phase 1, built last, and a separate decision (section 2.6). |
| What to build first | The kernel and its conformance tests, then a **vertical slice: Windows, Mac and a web build on itch.io**, playable by 2 to 4 people on one machine or against computer Houses, with the real board geometry and the Sprint mode (section 6). |
| Price | **Free, and no fee to publish it.** No ads, no purchases, no tracking, no accounts (sections 4.7 and 5.0). |
| Repository | `amado2k5/islam-museum-islam-o-polee`, **created private on 20 December 2026** with a README only; working copy on the microSD. Rules data stays in the museum repository (section 8). |
| Who publishes | **The founder, as a person, with personal store accounts** (decided 21 December 2026; no company or not-for-profit for now). That reaches every store on the list **except PlayStation and Xbox**, whose forms ask for a registered company (section 5.2). |
| Second risk | The name "Islam-o-polee" next to Hasbro's Monopoly on every store (section 4.8). |
| Time and money, **estimates** | Slice in 6 to 9 weeks; desktop and web release in 4 to 5 months. **Store and engine fees: US$0** (section 5.0); legal advice, test devices and agent spend are not priced. |

### Decisions I need from the founder

1. ~~Approve the engine~~ **Decided, 20 December 2026: Unity 6 with C#** (founder, in chat). The Godot spike of section 3.4 is not needed unless Unity's terms change.
2. ~~Who is the publisher~~ **Decided, 21 December 2026: the founder, under personal accounts** (founder, in chat). PlayStation and Xbox are parked (section 5.2).
3. **Online costs.** There are no store or engine fees (section 5.0). A free game that becomes popular could still run up online-service costs: approve a rule that online play switches itself off, and offline play stays, if a service's free allowance is exceeded (section 2.6).
   online-service costs. Approve a rule that online play switches itself off, and offline play stays, if a service's free allowance is exceeded (section 2.6).
4. Whether the digital game shows the honorific after "the Prophet" as the museum's pages do (section 4.5).
5. Whether the new repository stays private until the slice exists, or opens at once like the museum's code (section 8).
6. ~~PlayStation and Xbox~~ **Decided, 21 December 2026: launch without them** (founder, in chat). Nothing is applied for, and the registrations given to Muse should stop (section 5.2).
7. Whether the museum or its founder has received **more than US$200,000 in funding or revenue**: if so Unity Pro is required from the first day, not only for consoles (section 3.2).
8. Whether the game carries any "support the museum" link. Default proposed: **none in the game**, only the "Read more" links to museum records; each store's rules about links and donations differ and are unverified.

## 1. What was asked and what binds the game

The founder's decisions for the printed game bind the digital one (`boardgame/PROJECT-STATE.md`, `AGENTS.md`): English only; Sunni
frame; for men, women, boys and girls; modest; **no face is ever drawn** (the only figure is the faceless traveller in the logo,
so pawns stay abstract); Makkah, Madinah and al-Aqsa are honoured, never bought or built on; not for profit (income supports
free education and keeps islam.museum free); name and logo Islam-o-polee; art from the print files; **no AI at runtime**;
AI-made art and voices disclosed; no AI-generated portraits; media only under `schema/enums/licenses.yaml`; the Qur'an text is
never typed.

The founder's instructions of 20 December 2026 for the digital game add: **free to play**; **2 to 6 seats against the computer, on one
console with several controllers, or online**; **nothing hosted by the founder, but built so that hosting is possible**; and publication to the
stores listed in section 5, Nintendo included.

Consequences for software:

- "No AI at runtime" means the computer-controlled Houses are **fixed heuristic rules** (the simulator's bots), not a model. Call
  them "computer Houses" in every store text, never "AI". The Steam content survey separates AI used to make content from AI
  that runs while the game runs (section 4.6); the game has only the first kind.
- The printed rules are final (v0.5.0, 216 cards uploaded to The Game Crafter). **The digital game implements the printed
  rulebook.** Convenience (automatic arithmetic, undo before a move is committed, hints) is welcome; a change to a rule
  needs the founder and also changes the print, so it is not made in the game.
- The museum's seven-language rule does not apply to the game (English only, founder, 19 December 2026). Build the text as
  string tables anyway: it costs almost nothing now and avoids a rewrite if the decision changes. The museum's own pages for the
  game keep their seven-language menus.

## 2. The game as software

### 2.1 Inventory (counted from `boardgame/data/*.yaml` on 20 December 2026)

| Thing | Count | Where |
| --- | --- | --- |
| Players, modes | 2 to 6; standard, Sprint, Grand Caliphate, Team Houses, Classroom, solo against the Curator (three levels) | rulebook |
| Houses, Eras | 6, 6 | `core.yaml` |
| Board spaces | 46: spine 6, West Road 20, East Road 20. By kind: 27 cities, 5 oases, 4 hazards, 4 harbours, 3 honoured, 3 courts | `core.yaml` route |
| Cities, regions, harbours | 27, 10, 4 | `core.yaml` |
| Cards | 216: 72 Chronicle, 36 Quests, 24 Luminaries, 34 Charters (27 cities, 4 harbours, 3 honoured), 12 Relief, 6 Pacts, 12 Curator, 6 House, 6 Era, 6 reference, 2 mode | `PROJECT-STATE.md` |
| Other pieces | 75 institution chits, 89 dinars (45, 30, 14), 84 House markers, 10 Seals, 12 Truce, 10 Stricken, 6 "+100 / +200" chits, Caravan Leader, Era marker, 6 pawns, 2 dice | rulebook |
| Chronicle effect vocabulary | 72 cards use **22 kinds of effect in 106 uses** (`per` 15, `gain` 12, `found` 10, `owner_legacy` 8, `strike`, `relief_call`, `quest` 7 each, and fifteen rarer kinds) | `chronicle.yaml` `ops` |
| Quest conditions | 36 quests, **13 kinds of condition** (`visit` 14 uses, `tier` 7, `journey`, `in_regions`, `luminaries`, `relief` 2 each, and seven single uses) | `quests.yaml` `need` |
| Luminary powers | 24 cards, **23 distinct power keys** | `luminaries.yaml` `power` |
| House powers | 6 Houses, each a short list of numeric "knobs" | `core.yaml` `houses` |
| Economy and clock tables | one `economy` block; clock by mode and player count (rounds per era) | `core.yaml` |

Every fact card names the museum record it rests on (`museum:`), so a card can link to `islam.museum/en/<record id>`.

### 2.2 What the rules engine must model

**State.** Era, round, turn, active seat and phase; per player: House, dinars, Legacy, pawn position, cities (id to tier),
harbours, Quest hand (hidden), scored Quests, hosted Luminaries, Truce tokens, Relief cards, Seals (derived), House
flags; board: owners, stricken markers; decks: the Chronicle as a stack by era (with "quiet" turns past twelve cards), Quest
deck, Luminary deck with three face up, Relief cards left, Curator deck; the Relief Fund; the Pact in play; "guests give nothing
until your next turn" style timers.

**Turn flow** (`rulebook.html`, "Your turn"): Chronicle card, travel (roll two dice; move one die, the other, or both; doubles
are a Fair Wind with two stops; fork at the Crossroads; Makkah pays 3 on passing or stopping), arrive (eleven kinds of stop in the rulebook;
an open city has three outcomes: chartered, declined and offered to the others in turn order, or not yet open), build (one institution
per city per turn, 1 less where the pawn stands), any-time actions (score Quest, rebuild, give Relief, offer Pact, trade). Then
Dawn at the end of every era in five ordered steps, then the final count (Seals, Luminaries, nine wings, dinars, ties).

**Cards are data plus a small interpreter.** The 22 effect kinds, 13 condition kinds and 23 power keys are the whole
vocabulary of the game; the simulator already implements them in one function each (`Game.chronicle`, `quest_met`,
`has(p, power)`). The kernel keeps them as data and implements each kind once. No card has code of its own, so a new
card is a data change.

**Randomness** (all through one generator in the simulator, `self.rng`): shuffle of the Quest deck, Luminary deck, each era's
Chronicle selection, the Curator deck; the two dice; the hazard die; the House of the Compass re-roll; deal of Houses and seats.
The simulator's `novice` bots also use random numbers to make mistakes. The kernel takes randomness through an interface so
that tests can replace it (section 2.3).

**Hidden information.** Quest hands (up to 3, face down) and the order of the decks. Everything else is public: the Chronicle
card on the table, three face-up Luminaries, scored Quests, Pacts, trades. Consequences: couch play on a shared screen needs a
way to keep a hand private (section 2.6); computer Houses must be written to play without reading anyone's hand (to check in the port; the
simulator's bots were written for balance, not for this); online play (later) needs the server, or a commit-and-reveal
scheme, to hold the hands.

**Player-to-player parts the simulator never played.** Its own header says it does not model trading, Pacts and table talk (and
sailing between harbours, although the code has `maybe_sail`: reconcile the header or the code). These parts exist only in the
printed rulebook. They need a written specification and hand-made test cases, not an oracle (section 2.3).

### 2.3 What carries over from the simulator

`boardgame/sim/islam_o_polee_sim.py` is 1,313 lines of Python that plays the game from the same YAML as the print builders.

| Part | Carries over as | How |
| --- | --- | --- |
| `data/*.yaml` | The single source of truth for numbers, cards and facts | Compiled to one versioned JSON "rules pack" with a content hash |
| `Rules`, `Game` (state, `chronicle`, `quest_met`, `arrive`, `take_turn`, `dawn`, `final`) | The specification of the kernel; each function is ported, not translated line by line | C# port under conformance tests |
| Bot policies (`choose_move`, `space_value`, `wants_charter`, `try_build`, `try_host`, `give_relief`, `maybe_sail`, `curator_turn`) | **The computer Houses** | Ported; six personalities already exist as weights: balanced, builder, expander, quester, cautious, novice (`STYLES`) |
| Balance harness (`run_table`, duels, solo, sprint, grand) | **A regression gate**: the C# kernel replays the 10,000-game tables and must stay within tolerance of `sim/results/balance-v0.5.0.json` | Run in CI |
| `check_data.py` | Pack validation | Kept, run before every pack build |
| Rulebook examples | Two worked examples (Layla's turn; Baghdad's final count) become unit tests | Written by hand |

**Conformance, so the port is proved and not trusted.** Instrument the Python simulator once (a flag, not a rewrite) to write one
line of JSON per game: the seed, the configuration, every random draw in order (kind and value), every decision a bot made as
a command, and after each turn a hash of the canonical state. The C# test replays the commands, takes its random draws from
the recorded list instead of its own generator, and fails at the first turn whose hash differs. Because the draws are injected,
the two languages need not share a random number algorithm. Run it over every table size and mode (about 200 seeds each, so
about 3,000 games), plus one hand-written fixture for each of the 22 effects, 13 conditions, 23 powers and 6 House knobs, with a
coverage check that fails if a kind is never exercised. A second, statistical test (win rates, minutes, Legacy sources) guards
the bots' behaviour, not their exact moves.

If the port and the simulator disagree, the printed rulebook decides, and the simulator is corrected in `boardgame/sim/` in
the museum repository, with a note in `PROJECT-STATE.md`. The simulator is a reference implementation, not an authority over
the print.

### 2.4 Save and resume

A game is **a seed, a configuration and a log of commands**; the state is the replay. Save the log plus a snapshot every few
turns, each with the rules-pack hash, a schema version and a checksum. Reuse the design of the museum's save vault
(`docs/gaming/save-service.md`: two snapshots, each written over the older, checksum, a damaged one set aside and never deleted,
a newer build's save never written over) behind a small `ISaveStore` that each platform implements (files and cloud saves on PC and
consoles, the platform's own on phones). A game takes 60 to 90 minutes (Sprint 35 to 55): resume must be the normal case, not an
error path. The save contains no personal data, so export and import of a file is allowed on PC.

### 2.5 From print files and board geometry to 3D

The printed art is drawn by code from the same data, so the 3D game can read the same geometry rather than trace pictures.

| Printed part | 3D object | Source of truth | Note |
| --- | --- | --- | --- |
| Board, 20.25 in, 2,025 CSS px (6,075 px at 300 dpi) | A thick round table: gold limb (radius 908 to 962), ring road (646 to 900), disc (640), spine tiles 236 x 300 | `build/board.py` constants `S, LIMB_*, RING_*, DISC, AJ, U` | The 40 ring spaces (20 on each road) take 8.3 degrees each (`U = (180-14)/20`); the two junction wedges are 14 degrees wide; the 6 spine spaces are upright tiles. **Export a `board-geometry.json`** (space id, kind, centre angle and radius, pawn slots, chit spot at r = 693, patron-marker spot at r = 764, label) from `board.py`, so print and 3D never drift |
| Board face art | Base colour of the tabletop, 4,096 px, with a 2,048 px mobile version | `proof/` print PNG, rebuilt by `board.py` | The 6,075 px file is too large for phones; compress per platform |
| 216 card faces (825 x 1,125 px) | **Not the PNGs.** Rebuild each face at run time from the rules pack: title, fact, emblem (44 emblems drawn by code), colours | `build/cards.py` layout | 216 cards at full size would be about 800 MB uncompressed; live text also gives screen-reader access, large text and no translation debt. Keep the PNGs for the shop, the gallery and marketing |
| Six wooden Halma pawns | Six abstract wooden pawns with a **shape and emblem tag as well as a colour** | `art-bible.md`: red, green and purple are hard to tell apart | Never a face or a figure |
| Two white dice | Two dice whose result is **drawn first by the kernel**, then animated to land on it | kernel | No physics in the rules; the animation is only theatre |
| 75 institution chits, 89 dinars, 84 House markers, Seals, Truce, Stricken, Relief | Small pieces that appear, flip (Market to Caravanserai side) and move | `build/parts.py` | Chits flip like the printed double-sided chits |
| Legacy track, 0 to 99 | Markers sliding on the limb, "+100" chits | `board.py` | |
| Rulebook, 20 pages | The in-game rules reader, from `rulebook.html` | `boardgame/rules/rulebook.html` | One text for print, web and game |

Models are made the way `docs/gaming/adr/G-0012-art-from-source-in-blender.md` already decided: **Blender scripts in the
repository, textures painted by arithmetic, outputs as glTF, binaries out of git, a manifest with checksums.** That keeps the art
reproducible by agents and keeps it free of licences other than our own. Blender 5.3.0 was installed with Homebrew for the games' art
pipeline on 25 November 2026 (that record); check that it is still there.

**Camera.** Default: a three-quarter table view that follows the active pawn and eases to the whole board; an overview; a flat
"plan view" (also the accessibility and small-phone view, as `gaming/` already offers for The Golden Age); a short framed shot
for the Chronicle card. Touch: pinch to zoom, two fingers to turn. Controller: right stick pans, bumpers step through cities.
Nothing requires the 3D view to read the game.

### 2.6 Seats, couch play and online play (designed, not hosted)

**Seats.** A table has 2 to 6 seats. A seat is *local* (a person on this device), *remote* (a person on another device) or *computer*
(one of the six personalities of the ported bots). The kernel knows nothing about who sits where: it accepts a command from the seat that owns
the turn and emits events, and the same holds for the solo game against the Curator. Examples the design must allow: one person against five
computer Houses; four family members on one TV plus two computer Houses; two people online plus four computers; a table that starts with five
local people and loses one to a phone call (a computer House takes the seat).

**Several controllers on one console.** Controllers are bound to seats by the input layer, not by the rules. A turn-based game needs only the
active seat's controller, so any number of local people can play with fewer controllers, passing one on at the turn (a "pass the controller"
prompt). Limits found on 20 December 2026: **PlayStation 5, four controllers** (PlayStation support pages, via search); **Nintendo Switch 2, up to eight
wireless controllers "in most cases"**, each Joy-Con 2 counting as one and a Pro Controller as one (Nintendo support pages, via search); **Xbox,
eight** (secondary sources only; the official page was not found). A six-seat table on one PS5 therefore shares at least two controllers. Phones and
tablets: one device passed around, or each person on their own device online.

**A shared screen cannot hide a Quest hand.** The printed game hides it in a player's hand. Options, in order of work: (a) a "pass to Layla"
screen and a press-and-hold to look at the hand, the honour system of a real table (the slice); (b) hands shown only as a count of cards, with
the face seen privately on a phone (a companion screen on the local network; **platform rules unverified**; later); (c) online seats receive
their own hand only on their own device (section below).

**Online play, with nothing hosted by the founder.** The design that makes this possible costs nothing now and is what every other choice
rests on.

1. **The kernel is a headless, deterministic state machine driven by a command log** (section 2.4). Only commands and events travel, a few
   hundred bytes per move, so a turn-based game needs no game server of its own.
2. **A host seat holds the authoritative kernel** on one player's device. Other seats send commands and receive events; each remote seat is
   sent only what it may see, including only its own Quest hand. The host's device knows everything: acceptable among family and friends,
   and said so in the game. A later commit-and-reveal scheme could remove that trust; it is not planned.
3. **The same kernel builds as a plain console program** (the "host build"), so anyone, not the founder, could run a table on any machine
   without the museum running anything.
4. **The transport is an interface** with one implementation per platform, chosen at Phase 6 after the console rules under NDA are read:
   - Steam: Steam Networking Sockets and Steam Datagram Relay, available to Steam partners (the Steamworks pages say so; **its cost was
     not confirmed**); Valve's open-source GameNetworkingSockets exists for others.
   - Xbox: PlayFab managed services, which the Xbox developer page lists under "Free: Access included services when publishing on XBOX".
   - Unity Gaming Services (cross-platform): on its pricing page of 20 December 2026, **Relay** is free for the first 50 average monthly
     concurrent users with 3 GiB of bandwidth per user up to 150 GiB a month and **US$0.16 per additional average concurrent user**; Lobby
     and Matchmaker are "free, subject to fair use", and Unity "may limit, suspend or discontinue access where usage is abnormal".
   - PlayStation Network, Nintendo Switch Online services, Apple Game Center, Google Play Games, Amazon: **not researched; unverified.**
5. **Cost control for a free game.** Whichever relay is used, usage is capped in the game's own settings; when the allowance is reached
   online play turns itself off with a clear message and local and computer play go on. No test ever touches a public service; the network
   layer is tested over a loopback connection on the developer's machine.
6. **No free-text chat, no voice and no usernames of the game's own.** Players use the platform's party chat and friends lists. The game
   offers a few fixed phrases at most. This keeps a 14-plus family game out of moderation and keeps the museum from holding any personal data.
7. **Dropped players.** A computer House takes a missing seat, and the person may return; the command log makes this a replay.
8. **Cross-platform play** between consoles follows each console maker's rules (unverified). The first online release is same-platform
   unless a rule allows more.
9. **Subscriptions.** The console makers' pages say most free-to-play games need no PlayStation Plus, no Game Pass Core and no Nintendo
   Switch Online membership for online play (PlayStation, Xbox and Nintendo support pages, via search; Nintendo's exemption is per game and
   shown in the eShop). **Whether a free game with no purchases counts as "free-to-play" for these rules is each platform's decision and is
   unverified:** ask during onboarding, because it decides whether a family needs a subscription to play online.

**Asynchronous play** (a move a day) would suit a 60 to 90 minute game, but notifications need a sender (a platform service or a server): not
planned. **Phases:** seats and the host build are in the kernel from Phase 1; couch play with several controllers in Phases 2 and 3; online in
Phase 6, a separate founder decision (section 6).

## 3. Engine recommendation

### 3.1 The comparison

| | **Unity 6** | **Unreal Engine 5** | **Godot 4** |
| --- | --- | --- | --- |
| Code | C# | C++ and Blueprints | GDScript or C# |
| Licence for a small team | **Personal: free**, for businesses under US$200K in funding or revenue. **Pro: US$210 a month, from US$2,310 a year**, required over US$200K | Free; **5% royalty on lifetime gross revenue above US$1M per product**; sales on the Epic Games Store royalty-free | Free and open source (MIT: known, not re-read today) |
| Consoles | **Pro includes "Build and publish for game consoles"; Personal does not.** Unity's console page says "Unity Pro (required)" and tells you to register with Nintendo, Sony and Microsoft first | All platforms in the free licence; each console still needs its platform's licence | **Not in the open-source engine.** W4 Games sold console middleware for Switch, Xbox Series and PS5; on 4 December 2026 W4 **donated it to the Godot Foundation**, which will give it free to developers licensed by the console makers "sometime in 2027"; PS5 and Xbox first, Switch "actively working" |
| iOS, Android, Windows, Mac, Linux, web | All, web included (web runtime named in the Unity 6 page) | All but web | All; **C# projects cannot export to the web** in Godot 4 (docs); Android and iOS C# supported |
| Turn-based board game fit | Good: UI Toolkit, 3D, mature mobile | Heavy: very large builds and slow iteration for a game of this size (known, not measured) | Good: light, fast editor |
| AI agents writing the code | **Unity CLI "connects your coding agent to your Unity 6 project ... open the project, run commands in the Editor, and check its own work"**; MCP access in Personal; huge C# corpus | C++ and binary assets are the hardest for agents and for reviewing diffs (known) | Text scenes and small scripts suit agents well (known); experimental in places |
| Accessibility | Accessibility module on by default: native screen readers on **TalkBack (Android), VoiceOver (iOS and macOS), Narrator (Windows)**; hierarchy built by hand; automatic UI Toolkit hierarchies experimental | Limited built-in support (known, not re-read) | AccessKit screen reader support, **experimental** |
| Localisation | String tables, packages | String tables | `tr()` and translation files |
| Version today | **Unity 6.7 LTS** available; 6.3 LTS supported to December 2027 | UE 5 (version not read) | **4.8** (download button) |

### 3.2 Recommendation: Unity 6 with C# (approved by the founder, 20 December 2026)

1. **The console path exists today and its price is known.** The two other engines cost less on paper but Godot's console route
   is announced for 2027 and Unreal's is the heaviest. A US$2,310 yearly licence is small beside the rest of the console work.
2. **Phones are the largest audience of digital Monopoly** (the App Store listing in section 4.8) and Unity's mobile pipeline is
   the most proven; Unity states 72% of the top 1,000 mobile games use it (its own page, June 2026).
3. **Agents can drive it** (Unity CLI and MCP), and C# is a language all current agents write well. Unity's text-serialised
   scenes and prefabs are reviewable (known; confirm in the slice).
4. **Accessibility is documented, including screen readers on four platforms.**
5. **Reversibility.** The kernel is plain C# targeting .NET Standard 2.1 with no Unity types, tested with `dotnet test`. If Unity
   becomes unsuitable the kernel moves to Godot (.NET) or to a server unchanged; only the table and the interface are redone.

**When Unity Pro is needed.** Not for the slice (Personal, free). Required for console builds, and for any business "with over
$200K in funding or annual revenue" (Unity's pricing page). Whether a grant or prize the museum has received counts as
"funding" is for the founder to judge against Unity's terms; I did not read the terms.

### 3.3 Why not Unreal, and why not a web wrapper

- **Unreal.** Its strengths (cinematic rendering, very large worlds) are not this game's needs, and it is the heaviest engine
  for agents to drive and for a small team to build and review (known, not measured here). Its terms are generous (free,
  5% above US$1M), so it is a fallback only if Unity's terms turn against the project.
- **The museum's own web stack (Three.js with WebGPU, `gaming/`).** It cannot reach PlayStation, Xbox or Switch, which is the
  point of the founder's request. It stays the home of the museum's browser games; the 3D Islam-o-polee is a separate product
  (section 8). Its **ideas** are reused: pure-function rules, one seeded generator, a save vault, procedural assets, the plan view.
  Its code is not.

### 3.4 What would change the recommendation

- Unity's terms or prices change for the worse before the slice ships (re-read the pricing page at each phase gate).
- The founder prefers open source and accepts a later console date: run a **four-week Godot spike** (kernel is already
  engine-neutral, so the spike costs only the table and a 2-player flow) and compare on the same checklist. Choose Godot only if
  its console release has happened by then and a licensed developer can show a PS5 or Xbox build.
- Console platform holders refuse Unity Personal-grade builds or require something unforeseen: confirm during the console
  onboarding (Nintendo, since section 5.2 parks PlayStation and Xbox).

### 3.5 Build and CI pipeline

| Job | Where | Notes |
| --- | --- | --- |
| Kernel tests and conformance | GitHub Actions in the new repo, `dotnet test` | Fast, no Unity licence needed |
| Rules pack build | Museum repo script, then a pull request to the game repo | Section 8 |
| Windows and Mac builds | Unity batch mode on the founder's Mac, and on a Windows machine for Windows and Xbox | The founder already has a Windows laptop for translation work; Xbox development tools need Visual Studio on Windows (Xbox docs) |
| iOS | Mac with Xcode (Apple's toolchain) | Unverified here: confirm the Xcode version at that phase |
| Android | Any machine | |
| Unity Cloud builds | Optional: the plans list 200 Windows and 100 Mac minutes a month, further minutes at US$0.02 to 0.20 a minute | Verified on the pricing page |
| Web | A build zipped for itch.io | itch.io: an `index.html` zip, 500 MB extracted at most by default |
| **Releases** | Uploaded to stores **by the founder only** | No agent deploys or publishes (`AGENTS.md`); itch.io, store consoles and R2 all count |

Games are tested locally only (`AGENTS.md`). The new game's own tests follow the same spirit: no test runs against a public store
listing or `games.islam.museum`.

## 4. Product plan

### 4.1 Seats and modes

**Every game is 2 to 6 seats, in any mix of local people, online people and computer Houses** (section 2.6). The player chooses the number of
seats, the House of each and whether each seat is a person or a computer House of a chosen personality. Presets: "Me against the computer"
(1 person, 1 to 5 computer Houses, at difficulty Easy, Normal or Hard); "Family table" (2 to 6 people on this device); "Online with family
and friends" (Phase 6).

| Mode | Seats | Phase | Notes |
| --- | --- | --- | --- |
| Sprint | 2 to 6, any mix | Slice | First game; 35 to 55 minutes |
| Standard and Grand Caliphate | 2 to 6 | 3 | Full game, 60 to 120 minutes |
| Against computer Houses | 1 person + 1 to 5 computers, up to 6 seats | Slice | Six personalities (balanced, builder, expander, quester, cautious, novice); difficulty by the simulator's noise and reserve weights, Easy = `novice`. **No computer cheats**: it never reads a hand or a deck |
| Solo against the Curator | 1 | 3 | Three levels; the simulator measured the player winning 95%, 58% and 26% |
| Team Houses | 4 or 6 | 3 | Partners may be a person and a computer |
| Classroom | table | 3 | The retell-the-fact rule needs people, so this is a teacher-led view: big fact card, no scoring by the game |
| Pacts and trading between players | all | 3 | Needs a written specification (2.2), a clear offer-and-accept interface, and computer Houses that take part (the simulator's bots never did) |
| Online | 2 to 6 | 6 | Section 2.6 |

### 4.2 Interface and controller design

One layout for three inputs (mouse, touch, controller) from a **focus graph**: every actionable thing (a space, a card, a
button) is a node, and the controller moves between neighbours. Rules of the interface:

- The game always says **what you may do now and why you may not do the rest** ("You cannot build: era III has not dawned").
- The three-way move (one die, the other, both) is a row of three previewed destinations on the board.
- The **Chronicle card** is shown large for as long as the player wants, with its fact and a "Read more" that opens the museum
  record (a QR code on consoles, which have no general browser).
- Undo until a die is rolled or a card is revealed; never after a random event.
- A turn log in plain words, and a rules reader.
- Computer Houses move at a speed the player sets; skip is always available.
- **A television is the default screen on consoles and Fire TV**: text large enough to read from a sofa, the focus always visible, nothing
  that needs a pointer. The Fire TV remote has a D-pad and few buttons; Amazon's guidance is a simple interface navigable with the D-pad,
  needing no motion or rapid input (Amazon developer pages, via search).
- **Seat bar**: every seat, person or computer, is always visible with its House emblem, colour and shape, dinars and Legacy; the active seat is
  marked by more than colour; the "pass the controller" prompt names the person.

### 4.3 Audio

The museum's six-track suite "Voices of the Museum" is the music of every game (`docs/gaming/adr/G-0007-music-and-audio.md`).
It is **fully AI-generated around the founder's oud**, so it is disclosed as such; confirm the stores' disclosure forms at
submission. Sound effects: generated by code or from CC0 sources listed in the whitelist. No voice-over in the slice; the how-to-play
film's narration (ElevenLabs) can be reused only if the service's terms allow commercial use in a game (**unverified**).

### 4.4 Accessibility (WCAG 2.2 AA is the museum's bar; stores add their own)

- Never colour alone: every House has a colour, a shape and an emblem; the pawns carry all three. A colour-blind palette option.
- Text size setting, high-contrast option, no text smaller than a stated minimum on a phone, live text on cards.
- Screen readers through Unity's accessibility module (TalkBack, VoiceOver, Narrator): the board announces "Baghdad, Iraq,
  chartered by the House of the Pen, Library and Madrasa".
- Controller-only and keyboard-only play; touch targets of platform minimum size; remappable input on PC.
- No timers by default; an optional turn clock only in online play.
- Reduced motion (shorter dice and camera moves), captions for any speech, a "plan view" with no 3D.
- Test with the real screen readers on real devices, as Unity's documentation advises.

### 4.5 Content, tone and what the stores may object to

- **Facts.** 184 cards carry a fact tied to a museum record, many drafted by AI and not read by a person (`PROJECT-STATE.md`).
  Apple's guideline 1.1.5 refuses "inflammatory religious commentary or inaccurate or misleading quotations of religious texts".
  The game quotes no religious text; the facts are short and cited. Keep the in-game note that a fact is as sound as its museum
  record, and keep the four known date disagreements (`PROJECT-STATE.md`, "Known limits") out of the digital text until the
  museum's records agree.
- **Hard times.** War, plague and famine cards are abstract losses (a stricken marker), no violence is shown. Answer each store's
  questionnaire truthfully; the result may be higher than the "ages 14 and up" printed on the box, which is The Game Crafter's
  rule about marketing to under-14s, not a store rating.
- **Honorific.** The printed game prints none. The museum's pages add the honorific after "the Prophet" when it means Muhammad
  (rule in `AGENTS.md`). **Decision needed:** match the print (none) or the pages (render it). English-only text and a font
  that carries the glyph make either possible.
- **Sacred text, faces, emblems of states or parties:** never, as in print.
- **Hard block on terrorist-organisation content** applies to every string, picture and store text; the Chronicle was written
  under it, and any new text goes through the same check.
- Religion policy on the console stores (Sony, Microsoft, Nintendo content rules) sits **behind partner logins and NDAs:
  unverified**. Plan a review of those rules during onboarding and a content-rule check before the first submission.

### 4.6 Privacy and disclosure

- **No tracking, no accounts of the game's own, no ads, no analytics, and no network call unless the person starts online play.** Crash reports only if the player
  opts in, and none in the first release. A 14-plus audience keeps the game out of children's categories (Apple's Kids
  Category, guideline 1.3; Google's equivalent family programme, not re-read); choose the age and target-audience answers deliberately at submission.
- Each store asks for a privacy declaration (Apple's privacy label, Google's data-safety form) and a privacy-policy page:
  **a page on islam.museum**, whose wording is a change to the museum's privacy posture and is therefore labelled
  `submission-impacting` and waits for the founder (`docs/gaming/README.md`).
- **AI disclosure.** Steam's Content Survey asks about *pre-generated* AI content that ships in the game, which here means the
  music, the AI-assisted art code and any voices, and about *live-generated* AI, which here is none. Disclose truthfully. The
  other stores' wording is **unverified**.
- **Ratings.** IARC (free) is how Epic, Google Play, Microsoft and Nintendo obtain ratings (IARC storefront list, 20 December
  2026); Nintendo's FAQ says a digital-only title can use IARC "for no fee". Apple uses its own questionnaire, with bands 4+, 9+,
  13+, 16+, 18+, and a descriptor for "Simulated Gambling" (betting without real money): the dice and dinars are not betting, so
  answer "none". PlayStation Store Japan began accepting IARC in 2022 for download-only games; **PlayStation's rating route
  elsewhere is unverified.**

### 4.7 Price: free

The founder decided on 20 December 2026 that **it will be a free game.** Consequences:

- **Free everywhere, everything unlocked.** No demo, no unlock, no purchases, no ads, no timers, no loot boxes, no season passes, no premium
  currency. (Steam does not accept advertising-based business models in any case.) The game is complete on the first day.
- **The stores' fees still apply and none is recouped.** Steam's US$100 per product is recoverable only after the product has US$1,000 of adjusted
  gross revenue, which a free game never has. Apple's US$99 a year and Google's US$25 are due whatever the price. Unity Pro is needed
  for consoles whatever the price (section 3.2). Section 7.1 totals them.
- **What a free game spares.** Apple says a free app needs no Paid Apps Agreement, and banking and tax information are asked for when
  receiving payments (Apple help pages, via search). Google's pages did not settle whether a free-only developer can skip the payments profile
  (**unverified**). **Steam's onboarding page lists bank, tax and identity paperwork for every product and does not exempt free ones.** The
  consoles' agreements are unread.
- **The market it enters.** On 20 December 2026: MONOPOLY: The Board Game (Marmalade Game Studio, licensed by Hasbro) on the App Store at
  **US$4.99** with in-app purchases, age 4+, 4.7 from 186K ratings, about 1 GB, English and nine more languages, ranked #1 in Board; NEW
  MONOPOLY (formerly MONOPOLY 2024, Ubisoft) on the Epic Games Store, Windows, at **CA$39.99** (CA$15.99 also shown on the page; which is which was not established).
  Islam-o-polee costs the player nothing, so it needs a clear page and a first minute that justify the download.
- **Sustaining it.** The income the printed game earns for the museum is separate (US$6 or so a copy at The Game Crafter). Whether the digital game
  carries a link to support the museum is a founder decision (section 0, item 8); the default is none in the game and a "Read more" to the
  museum's records, with the museum's own pages carrying any appeal.
- **Free-to-play status on consoles** decides whether players need a subscription to play online (section 2.6, item 9).

### 4.8 Name, trademark and the Monopoly question

- **Match the market, never copy.** What players expect from "like Monopoly": dice, a pawn walking a board, owning places,
  building on them, guests paying hosts, a winner. The game has all of that **in its own way** (a spine and two roads inside an
  astrolabe, hospitality paid mostly by the bank, no corner squares, no Chance or Community Chest, no bankruptcy). The 3D game keeps
  its own look; it does not borrow Monopoly's board, colours of property bands, tokens, cards or logo.
- **Never write "Monopoly" in a store title, subtitle, keyword, tag, description or screenshot.** Apple's guideline 2.3.7 forbids
  packing metadata with "trademarked terms, popular app names"; app names are limited to 30 characters ("Islam-o-polee" is 13).
  Say "a family strategy game of trade, learning and history" instead.
- **Who sells digital Monopoly.** Ubisoft publishes the console and PC game under licence from Hasbro (store pages list PC,
  PlayStation, Xbox and Nintendo Switch; the Epic listing is Windows); Marmalade Game Studio makes the mobile app, which Hasbro and
  Marmalade announced for iOS and Android (that last point is from a news summary, not a store page). A separate free-to-play
  MONOPOLY GO! is also on the App Store, rated 9+ (search result; publisher not checked). So the stores where digital Monopoly
  is sold are the App Store, Google Play (**unverified here**), the Epic Games Store, the PlayStation Store, the Microsoft/Xbox
  store and the Nintendo eShop (Ubisoft pages, search summaries; not each store re-read).
- **Existing Islamic digital games** found on 20 December 2026: quiz and learning apps such as Elm Quest, DeenOD and "Salah &
  prayer Muslim Games"; none is a strategy board game. A search for "Islamopoly" and "Islam-o-polee" found no game of that
  name. This is a web search, **not a trademark search**.
- **Risk.** Gemini, asked on 19 December 2026, advised against the name; the founder chose it knowing the risk
  (`111` section 9). The Game Crafter's rule is recorded there. Stores also act on complaints from rights holders.
  **Before the first store submission, obtain a trademark clearance search and a short opinion from a lawyer** (cost
  unverified; get a quote). Plan a fallback title, never printed on the box: "Fourteen Centuries: The Islam Museum Board Game",
  with the logo and "Islam-o-polee" kept where a store allows. The three printed QR addresses never change whatever the store
  title is.
- Check each store for name clashes only after the account exists: Apple shows name availability inside App Store Connect
  (unverified; needs sign-in).

## 5. Platform plan

The founder's list: **itch.io, Steam, PlayStation, Xbox, Nintendo, Apple (iPhone, iPad, Mac App Store), Google Play, Amazon (Fire TV and
Fire tablets), Mac and Windows direct downloads, and anywhere else.** The game is free, so only fees, identity and rules matter, not commissions.

### 5.0 Scope: only platforms that cost nothing (decided 21 December 2026)

The founder: "make the game for any platform that allows the game to be free and will not require us to pay a fee". **This section governs; the tables below it, and every
mention elsewhere of the other stores, are kept for reference only.**

| In | What players get | Cost, and how it was checked |
| --- | --- | --- |
| Web build on itch.io (and `games.islam.museum` if the founder deploys it) | Plays in the browser on computers, and on iPhone, iPad and Android: Unity lists iOS Safari 15+ and Android Chrome (via search). Speed and controls on phones untested | Free |
| Windows, Mac and Linux downloads on itch.io | A normal install. **Unsigned**: Mac notarization needs Apple's paid programme, so Mac users see a security warning; expect one on Windows too (not verified) | Free |
| Microsoft Store (Windows) | Individual account | No registration fee (official page) |
| Amazon Appstore | Fire TV and Fire tablets, with controller or remote | Free account and submission (Amazon pages, via search) |
| Samsung Galaxy Store | Samsung Android phones and tablets | "No sign-up nor annual fee" (Samsung FAQ, via search; whether an individual may list, and review rules, not checked) |

| Out | Why |
| --- | --- |
| Steam, Epic Games Store | US$100 per game |
| Apple App Store (iPhone, iPad, Mac) | US$99 a year |
| Google Play | US$25 once |
| Nintendo | Registration is free, but a Switch build needs Unity Pro, US$2,310 a year |
| PlayStation, Xbox | Decided out; partners share revenue or charge |

- **Android download outside a store:** free today. Google's verification is enforced since 30 September 2026 only in participating stores in Brazil, Indonesia, Singapore and
  Thailand, and goes global in 2027; then an unverified app needs the user's one-time "advanced flow", or the developer pays US$25 (the free limited account stops at 50 devices)
  (Android developer verification FAQ, read 21 December). Offer it for now; do not build on it.
- **Not yet checked, add if free:** Huawei AppGallery, Game Jolt, Flathub, Snap Store, GOG.
- **Engine:** Unity Personal stays, free under US$200,000 in funding or revenue. No console build is planned, so Unity Pro is not needed.

| Platform | Programme and requirements | Fees | Review and waits | Founder must |
| --- | --- | --- | --- | --- |
| **itch.io** | Account exists (logged in as `amado2k5`). HTML5 zip with `index.html`, extracted content at most 500 MB; Windows, Mac and Linux downloads | Free to publish; a free game earns nothing, so a payout and tax interview should not be needed unless he adds a price or donations (inferred: the page ties the tax interview to payouts) | None stated | Press Publish |
| **Windows direct download** | A zip or installer on itch.io or the museum's page. Code signing so that Windows does not warn: **unverified** (certificate cost, service, process not researched) | Unverified | None | Identity for any signing service |
| **Mac direct download** | Apple's documentation: software outside the Mac App Store needs a **Developer ID signature and notarization**, which need a paid Apple Developer Program membership (via search) | The same US$99 a year as the App Store | Notarization runs in minutes to hours (not read) | The same Apple enrolment |
| **Steam** (Windows, Mac, Linux, Steam Deck) | Steamworks; onboarding with legal name, bank and tax paperwork; an individual may onboard as a sole proprietorship; bank account name must match; no advertising-based apps; Content Survey includes AI disclosure | **US$100 per product**, not recouped for a free game | **21 days** from paying the fee to release; a public "coming soon" page **at least two weeks**; Valve review **1 to 5 days**; bank, tax and identity paperwork 15 to 30 days; tax verification up to 30 days | Identity, bank, tax, payment, the two agreements, Publish. Start the paperwork early |
| **Epic Games Store** | Self-service, "open to all developers and publishers"; IARC ratings in the Epic Developer Portal; works with Unity | **US$100 per product** submission fee (onboarding page, read 21 December 2026) | Not stated on the page | Account, agreements, publish |
| **Microsoft Store (Windows, Xbox PC)** | Partner Center, **Individual or Company** account; a change from Individual to Company is **not supported**: a new account is needed | **No registration fee** for either type (new onboarding) | Not read | Identity verification; choose the type with care |
| **Google Play** | Play Console; developer identity verification; a payments profile is linked at account creation (Google's pages); **a personal account created after 13 November 2023 must run a closed test with at least 12 testers opted in continuously for 14 days** before production, and verify an Android device; an organisation account has no such requirement (the page names only personal accounts) | **US$25 once** | Not read for review; the test takes 14+ days | Identity, payment, terms; recruit 12 testers if personal |
| **Android outside Play** | Android developer verification **starts 30 September 2026** for participating stores in Brazil, Indonesia, Singapore and Thailand; global in 2027 | Per Google's FAQ (not read) | | Register via Android Developer Console if distributing the APK elsewhere |
| **Apple App Store (iPhone, iPad, Mac)** | Apple Developer Program; **Individual** (legal name shown as seller) or **Organization** (legal entity, D-U-N-S number, public website, legal authority; no DBAs). A free app needs no Paid Apps Agreement; age rating by Apple's own questionnaire | **US$99 a year**; fee waiver for a nonprofit organisation that meets requirements | App Review: "at least 50% ... in less than 24 hours and 90% in less than 48 hours" | Apple Account with 2FA, identity, payment, terms, Submit |
| **Amazon Appstore (Fire TV, Fire tablets)** | Free developer account; an APK or Android App Bundle (a Unity Android build); a physical-device test is expected; for **Fire OS 16** devices `targetSdkVersion` must be 36; Fire TV apps must be navigable with the D-pad. Amazon ended the Appstore for non-Amazon Android phones on 20 August 2025 and kept it for Fire TV and Fire tablets (February 2025 notice; later state not re-confirmed) | Registration free (Amazon pages, via search) | Not read | Developer account, terms, submit; he needs a Fire TV or Fire tablet to test |
| **Xbox (ID@Xbox)** | **Not open to a personal account, as far as the public pages show** (section 5.2). Onboarding asks for a "legally registered business name with suffix" and verification asks for business registration evidence; the up-front concept approval step was removed on 2 December 2026, the identity and legal checks were not | Xbox docs (via a search summary, 20 December): no fee to apply, certify, publish or update | Account verification, then certification | Nothing now: **parked** |
| **PlayStation (Partners)** | **Not open to a personal account**: the registration form's first question is "Where is your company or institution registered?" (read 21 December 2026) | **Unverified** (partner area) | **Unverified** | Nothing now: **parked** |
| **Nintendo (Switch and Switch 2)** | Developer Portal; **individuals may register**; minors may not; no company or business address needed; Switch access needs a separate application; Nintendo age rating (IARC free for digital-only); publishing agreement; Nintendo review | Registering and tools free; **development hardware cost is inside the portal (unverified)** | Not stated publicly | Register, apply for Switch access, agreements |
| **Other stores ("anywhere")** | Samsung Galaxy Store, Huawei AppGallery, GOG, Linux downloads, a web build on `games.islam.museum`: **not researched** | Unverified | | Decide after the main list |

### 5.2 The publisher: the founder, under personal accounts (decided 21 December 2026)

The founder will not incorporate, or set up a not-for-profit, for now, and asked to go ahead as a person if the stores allow it.
**Most do. PlayStation and Xbox do not.** Read on 21 December 2026 from each store's own pages unless marked.

| Store | As a person | Cost | What the public sees, and what to know first |
| --- | --- | --- | --- |
| itch.io | Yes (the account exists) | Free | A chosen account name |
| Steam | **Yes**: give the company form "Sole Proprietorship" and the legal first and last name as the company name | US$100 per product | Bank account in the same name, identity and tax paperwork (up to 30 days), 21-day wait, two weeks of "coming soon". Public fields not checked |
| Microsoft Store (Windows) | **Yes**, "Individual" account | Free | The account type can never be changed to Company. Public fields not checked |
| Epic Games Store | **Yes**, with a "Personal" tax profile (that option via search) | US$100 per product | You create a Dev Portal "organisation" that you own; trader and tax checks take up to two weeks |
| Apple (iPhone, iPad, Mac, and notarized Mac downloads) | **Yes**, "Individual" | US$99 a year, no waiver | **Legal name shown as the seller.** In the EU, a hobbyist with no intention of commercialising may declare "not a trader" and then gives no contact details |
| Google Play | **Yes**, personal account | US$25 once | **Legal name, country and developer email are shown**; the full address too if the app earns money. Closed test with 12 testers for 14 days first |
| Amazon Appstore (Fire) | **Yes**, "sole proprietorship developer" | Free (via search) | Government photo ID. Public fields not checked |
| Nintendo | **Yes**: "for anyone interested"; no business address needed | Registration free; hardware cost is inside the portal; **Unity Pro, US$2,310 a year** | Switch access is a separate application; its approval time is not published |
| Xbox | **No**, as far as the public pages show | | Onboarding asks for a legally registered business name; one developer reported on 12 December 2026 the error "Partner Center account must be an organization" (a user's post, unanswered when read) |
| PlayStation | **No** | | The form asks where "your company or institution" is registered. Secondary sites mention sole traders in Europe; unverified, and a sole proprietorship is itself a business registration |

**What follows.**

1. **Publish as a person on every store above that says yes.** Open each account only when there is a build for it: annual and per-product fees
   start on the day of payment, and the longest known waits (Steam, Google's test) fit inside the build. itch.io is the only store the slice needs.
2. **PlayStation and Xbox are parked, not refused.** Nothing is applied for, and the registrations given to Muse should stop, since neither form can be
   completed truthfully without a company. Two ways back, neither researched: a **publishing partner** that already holds the console accounts and
   publishes under a written licence, or registering a business later. Whether the web build plays in the Xbox's own browser is **untested**.
3. **Keep money out of the game.** No purchases, ads or donation link: income can turn an account into a "trader" account and put an address on the store page.
4. **The rights stay with the founder.** A store contract makes the publisher warrant that it owns or may use everything in the game (name, logo, artwork,
   rulebook text, code, music).
5. **The founder does the account steps:** sign-in, identity documents, tax, bank, payment, agreements and the publish button. An agent prepares the forms' text.

**Can a store account be moved later?**

| Store | Moving from an individual to an organisation |
| --- | --- |
| Apple | **App transfer between accounts is documented**: the app needs a released version and must not be in review; both accounts must have accepted the agreements; the recipient accepts within 60 days (Apple help pages, via search). The seller name changes |
| Google Play | **Apps can be transferred to another developer account**; the new account pays its own US$25; support reviews within two business days; test groups do not move (Play Console Help, via search) |
| Steam | **Valve's transfer tool** exists, with "an individual forms a corporation" as its own example; both sides approve, then Valve, usually in 2 to 7 business days; the recipient needs a complete, verified partner account (Steamworks documentation, translated pages via search) |
| Microsoft Store | **Account type cannot be changed** (official Learn page); a new Company account is needed, and **no self-service app transfer is documented** (community answers, via search) |
| Xbox | No individual route; the entity must exist first |
| Nintendo, PlayStation, Amazon | Unverified |

**Not taken: incorporating.** Kept in case it is revisited. What it costs and takes (official pages, 20 December; amounts in Canadian dollars):

| Step | Fee and time | Source |
| --- | --- | --- |
| Federal not-for-profit corporation (Canada Not-for-profit Corporations Act), online | **CA$200, 1 day**; CA$100 more for express (4 business hours); annual return CA$12 online (the 2020 notice; re-check) | Corporations Canada, "Services, fees and processing times" |
| Ontario not-for-profit corporation (Not-for-Profit Corporations Act, 2010), online | **CA$155, 5 business days** | ontario.ca, "Cost and time required to register ... not-for-profit" |
| D-U-N-S number (Apple and Google ask for it from an organisation; Xbox says it speeds verification) | Free; standard processing up to 30 business days; a paid fast option exists (Dun & Bradstreet Canada, via search) | |
| Directors | Federal: at least one in general, **at least three for a corporation that solicits money from the public, two of them not officers or employees**; Ontario: at least three (via search; read the statutes) | |
| Name | A NUANS name search report is needed for a federal filing (via search); cost unverified. `GOVERNANCE.md`: no entity name may be used before the entity exists | |
| Lawyer, accountant, bank account | **Unverified**: get quotes. Steam wants a bank account in the signing name even for a free game | |

If it is revisited, a lawyer decides the form (federal or Ontario), and the founder licenses or assigns the game's rights to the new entity in writing.

#### Console publishing partners (read 21 December 2026; nobody was contacted)

A partner holds the console accounts, submits the build and is normally the name on the store (inference from how publishing works; confirm in the agreement).

| Company | What its own page says | Terms shown | How to approach |
| --- | --- | --- | --- |
| Axyos Games (`axyosgames.com/porting-publishing-terms/`) | Ports and publishes indie games on PlayStation, Xbox and Switch; Unity and Unreal; looks for games with "clear commercial potential" | **60% base share to the developer, no upfront cost and no recoup; console rights only, the developer keeps the IP**; 3 to 6 months from handover | Submission form. The terms page describes its release experience on PC, VR and mobile and calls consoles its "primary focus"; its console record was not checked |
| Ratalaika Games (`ratalaikagames.com/contact.php`) | Ports and publishes on all consoles | None shown | Email with a build |
| eastasiasoft (`eastasiasoft.com/publish/`) | Publisher since 2007, over 200 titles; porting, submissions, localisation; strong in Asia and Japan | "Fair & competitive", no figure | Pitch form, which asks whether funding is needed |
| Sometimes You (`sometimesyou.com/consoles/porting.html`) | Has ported and published games to PlayStation 4 and 5, Xbox and Switch | None shown | Not stated on the page |
| indie.io (`indie.io/publishing`) | All three consoles, porting through Redhaven | "We earn when your game earns", no recoup; applying is free | Form |
| QUByte Interactive (`qubyteinteractive.com`) | Porting, and a publishing branch for consoles | None shown | Contact form |

No publisher of Islamic-culture or religious games for these consoles was found in one search (not proof that none exists).

**The catch.** Every offer with terms is a **revenue share, and a free game has no revenue to share**. A partner would have to be paid a fee (no price found anywhere) or
the console edition would have to be sold, which breaks "free", puts money in the founder's name and reopens point 3 above. Whether any of them would take a free game
is **unknown until one is asked**. A partner also needs a licence over the name and artwork for the consoles, a content review of a religious-culture game, and a finished
build to judge.

**Decided, 21 December 2026: launch without PlayStation and Xbox** (founder, in chat). Keep Nintendo, which takes a person. No enquiry is planned; if the founder reopens this once the PC build has been played, send one short, free
enquiry to two or three of these (the founder sends it), asking only: would you publish a free game, at what fee, and what rights do you need? Do not design the game
around consoles in the meantime beyond what controller play already requires.

**The browser is not a substitute yet.** Unity's manual lists desktop and mobile browsers as supported for web builds, and names no console browser (via search). Whether the web
build plays with a controller in the Xbox's browser is **untested**; it can only be settled on a console.

Also read: the Microsoft Store shows the chosen **publisher display name** to customers (Microsoft's onboarding page, via search), and places hobby developers, whose
publishing is not part of a trade or profession, in the Individual account.

### 5.3 Order of applying

1. **With the slice:** the itch.io page (web, Windows, Mac), private until the founder publishes.
2. **Full game:** the same page, with Linux added.
3. **Then:** Microsoft Store.
4. **Then:** Amazon (Fire tablets first, then Fire TV, which needs the remote layout) and Samsung Galaxy Store.
5. Re-check that each is still free on the day; drop any that starts charging.

## 6. Phases, the first slice and what to build first

Estimates are mine. "Agent time" means a lead agent with sub-agents on cheaper models for mechanical parts (founder's delegation
rules). Calendar time includes founder reviews.

| Phase | What | Exit gate | Calendar (estimate) |
| --- | --- | --- | --- |
| **0. Groundwork** | Decisions of section 0; the repository set up with Git LFS and CI; `board-geometry.json` exported from `board.py`; rules-pack builder; the simulator instrumented to write traces; Unity import and build times measured on the microSD | Founder approves engine and publisher plan | 1 to 2 weeks |
| **1. Rules kernel** | C# library: state, commands and events, **seats (local, remote, computer)**, 22 effects, 13 conditions, 23 powers, six Houses, three clocks, Curator; computer Houses ported; **headless host build**; conformance suite and the 10,000-game balance gate | Conformance passes for every table size and mode; coverage check green; balance within tolerance; a host build plays a six-seat game of computers from the command line | 2 to 3 weeks |
| **2. Vertical slice** | Unity project; 3D table from the geometry file; pawns, dice, chits, cards drawn from data; camera; mouse, touch and controller focus; **2 to 6 seats on one machine with up to four controllers bound to seats, shared controllers, privacy screen**; computer Houses; **Sprint mode, all six Houses, all 72 Chronicle cards, Quests and Luminaries**; no Pacts or trading, no teams, Classroom or solo; save and resume; museum music; Windows, Mac and web builds on a private itch.io page | Ten computer-only games finish without a rule error in the build; a human game of Sprint finishes on each of the three builds; four people play one table on one machine; the founder plays it; frame time and memory measured on the lowest target device | 3 to 5 weeks |
| **3. Full PC game** | All modes; Pacts and trading; tutorial built from the 14 scenes of the how-to-play film; rules reader; options; accessibility pass; Steam page; signed and notarized downloads | A person who has never seen the game finishes the tutorial; accessibility checks pass | 4 to 6 weeks |
| **4. Phones, tablets and Fire TV** | Touch layout for the web build; Android and Fire OS builds; Fire TV remote layout; store art and text; privacy forms | Real-device play in a phone browser on both families, on an Android tablet and on a Fire TV | 4 to 6 weeks |
| **5. Consoles** | **Not planned** (section 5.0: each costs money or is out) | | |
| **6. Online** | Transport per platform behind the host seat; invitations through the platform's friends; no chat; cost caps; subscription rules | Separate founder decision, a privacy review, and the console makers' online rules read | 4 to 8 weeks after the platforms' rules are known (estimate) |

**What to build first, in order.** (1) The `board-geometry.json` exporter and the rules-pack builder in the museum repository.
(2) The instrumented simulator and the C# kernel with the conformance suite, **with seats from the first line**. (3) A blank Unity project that loads the pack and
draws the 46 spaces from the geometry. (4) A pawn that walks the ring with a dice roll and a Chronicle card. (5) Charter, build
and hospitality. (6) The Dawn. (7) Computer Houses. (8) Several seats on one machine. The rest of the slice follows. Nothing visual is built before the kernel's
conformance suite passes, because a beautiful table over a wrong rule is the expensive mistake.

**Not in the slice, on purpose:** Pacts and trading, teams, Classroom, solo Curator, Grand Caliphate, online, voice-over, store
accounts other than itch.io, any spend.

## 7. Cost, timeline and risks

### 7.1 Money

**Nothing is paid to publish or to build** (section 5.0): itch.io, Microsoft Store, Amazon, Samsung Galaxy Store and Unity Personal are free.

| Item | Amount | When |
| --- | --- | --- |
| Store and engine fees | **US$0** | |
| Online services (Phase 6) | Unity Relay: free for the first 50 average concurrent users, then US$0.16 per additional; switch online off before paying | Phase 6 |

Not priced, because I could not verify them: a Switch dev kit; code signing for Windows; the trademark clearance and legal advice;
 Apple, Android and Fire test devices; online-service use beyond the free allowance; agent and compute spend (track it
per phase from the first day and report it to the founder at each gate); any paid assets (none planned: art, music and models are the museum's own).

### 7.2 Calendar (estimate, counted from the founder's go)

Slice 6 to 9 weeks. PC release about 4 to 5 months. Phones 5 to 6 months. Consoles 7 to 12 months, driven by platform approvals
rather than work. Each estimate assumes the founder answers decisions within a few days and plays the builds.

### 7.3 Risks

| Risk | Why it matters | Mitigation |
| --- | --- | --- |
| **No company** (the founder publishes as a person) | PlayStation and Xbox are out of reach; the founder's legal name is public on Apple and Google; a free game has no organisation behind it | Publish everywhere else; no money in the game; revisit partners or a business later (5.2) |
| **Name** | Hasbro's rights; store complaints | Clearance and a fallback title before the first submission (4.8) |
| **Rules drift between print and digital** | Two versions of "the game" | One data source; conformance suite; printed rules win |
| **No person has played the game yet** (`PROJECT-STATE.md`) | The digital slice is the first time many people could | Playtest the slice with real people before any store; do not claim a playtest that did not happen |
| **Facts partly AI-drafted and unread by a person** | Store policies on religious accuracy; museum's truth rule | Cite the museum record on every card; the in-game note; keep the four disputed dates out |
| **Console content rules unknown** | Behind NDAs | Read them during onboarding, before building the port |
| **Unity prices or terms change** | Console cost | Re-read at every gate; kernel stays engine-neutral |
| **Game length on a phone** | 60 to 90 minutes | Sprint first, save and resume as the normal case |
| **Heavy art on phones** | Memory | Live-text cards, compressed textures, plan view |
| **Agents write all the code** | Subtle rule errors | Conformance suite, balance gate, human playtest, independent review of each phase |
| **A free game has no income to pay for its own costs** | Fees, Unity Pro, legal advice and any online overage fall on the museum or the founder | Decision 3 of section 0; the online kill switch; track costs per phase |
| **Online play with strangers or children** | Safety, moderation, platform rules | No chat or voice of the game's own; platform friends only at launch; the console online rules read before Phase 6 |
| **Shared-screen privacy** | Quest hands cannot be hidden on one TV | Pass-the-controller screen and press-and-hold in the slice; phone companion later |
| **Founder time** | Sign-ins, identity, tax, bank, payments, publish are his alone | Batch them; give him scripts and exact steps (as for DIVE) |

## 8. Repository placement

**Created on 20 December 2026 at the founder's instruction: `amado2k5/islam-museum-islam-o-polee`, private, with a README only (commit
`409927e`).** The task first said to propose and not create; the founder then asked for it in chat.

**Where it lives on disk.** The founder's rule is that new workspaces go on the microSD, and he repeated it for this game ("use
microsd", 20 December 2026). The working copy is `/Volumes/exmicroSD/islam-museum-workspaces/islam-museum-islam-o-polee`
(cloned that day; the temporary copy made to create the repository was deleted). The Unity project's `Library` cache, the
Blender outputs and every build are written there too, never to the main drive. This planning document sits in the museum
repository's worktree on the main drive, which holds text only. Not yet measured: Unity's import and build times on the
microSD. Measure them in Phase 0; if they are too slow, move only the `Library` cache and keep the rest.

| Stays in the museum repository (`islam-museum`) | Goes in the game repository |
| --- | --- |
| `boardgame/data/*.yaml`, `rules/rulebook.html`, `sim/`, `build/`, print files' builders, this plan, canary notes, the museum's pages for the game (`/islam-o-polee/`, `/video/`, `/rules/`) | Unity project, C# kernel, tests, Blender scripts and manifests, store text, build scripts |
| Anything the museum's validator and canary rules cover | Large binaries under Git LFS or out of git |

Proposed layout of the new repository:

```
kernel/          plain C# (netstandard2.1): rules, seats, computer Houses, tests, conformance runner
host/            the same kernel as a headless console program: a table anyone can run; the museum runs none
pack/            the compiled rules pack and museum-pin.json (museum commit, content hash)
unity/           the Unity project (Assets, Packages, ProjectSettings)
art/             Blender scripts and manifest.json (no outputs in git)
store/           listing text, privacy text, rating answers, checklists per store
tools/           build and release scripts that **prepare** a build; none uploads
docs/            decisions (ADR), run logs, the plan's phase gates
```

**Keeping the two in step.**

1. The museum is the single source of truth for rules data. A script in the museum repository builds `rules-pack.json` and
   `board-geometry.json`, runs `check_data.py`, and writes the museum commit and content hash.
2. The game repository stores a pin (`museum-pin.json`); a pull request updates it; CI fails if the pack's hash does not match
   its content or if the conformance traces were made with another pack version.
3. Rules data is **never edited in the game repository**. A rules or card change is a proposal in the museum repository (it also
   changes the print, `AGENTS.md`), merged there, then flows down.
4. Each phase gate and each store submission is recorded in both repositories' state notes (`boardgame/PROJECT-STATE.md` here).
5. LFS limits (GitHub docs, 20 December 2026): per-file maximum 2 GB on Free and Pro; included quota 10 GiB of storage and 10 GiB
   of monthly bandwidth on Free and Pro, 250 GiB on Team. A Unity project with textures and models can pass 10 GiB: keep
   generated outputs out of git (as `docs/gaming/adr/G-0012` does) and budget for more LFS or a paid plan if needed (price
   unverified).
6. **Builds are not committed.** They go to release assets of the game repository for the founder to download and upload to
   stores. Hosting a web build on `games.islam.museum` would follow the games' release process in R2 and is the founder's deploy.
7. The museum's page `/islam-o-polee/` gets store links later through `site/src/data/board-game.json` (it already holds
   `howto`, `film`, `shop`, `preorder`), after each listing is live. The three printed addresses never change.

## 9. Questions to put to the founder in chat

The eight decisions of section 0, plus: which phone, tablet, Fire TV or Fire tablet and controllers can he lend for tests? Does he want an itch.io
page title and cover for the slice (the page stays a draft until he publishes it)?

## 10. Not verified, to do at the time

- What Steam, Epic, Microsoft, Amazon and Nintendo show publicly for a personal account.
- Whether Xbox or PlayStation has any route for a person that its public pages do not show (neither company was asked), and whether the web build plays in the Xbox's browser.
- PlayStation Partners: fees, entry rules, rating route, review times, content rules (partner area).
- Xbox and Nintendo content and religious-content rules; certification times; Nintendo development-hardware cost.
- Steam and Microsoft Store commission rates; Google Play fee tiers beyond the page text; the standard Apple rate above US$1M.
- Whether Google Play carries Marmalade's MONOPOLY; Marmalade's other platforms.
- Which Epic and Steam price was a sale; the Epic price of New MONOPOLY (two figures shown).
- The Unity terms behind "funding" in the US$200K threshold; Unity's console module access steps.
- ElevenLabs terms for commercial game use of the film's narration.
- Whether Valve lets a developer change the legal entity of an app later.
- Trademark status of Islam-o-polee, Islamopoly and look-alikes in any register (no register was searched).
- Whether a free game with no purchases counts as "free-to-play" on PlayStation, Xbox and Nintendo for the online-subscription rules.
- Console controller limits from the makers' own pages (Xbox) and each console's online-safety and cross-play rules; PlayStation Network,
  Nintendo, Apple Game Center, Google Play Games and Amazon online services; the cost of Steam Datagram Relay.
- Whether a free-only Google Play developer can skip the payments profile; code signing for Windows downloads; Amazon's fee and review terms.
- Samsung Galaxy Store, Huawei AppGallery, GOG and any other store beyond the founder's list.
- Whether a Canadian not-for-profit corporation qualifies for Apple's fee waiver; whether Steam charges the receiving account a new fee on a transfer;
  the directors rules in the federal and Ontario statutes themselves.

## 11. Sources read on 20 December 2026

Unity: `unity.com/pricing`, `unity.com/solutions/console`, `unity.com/releases/unity-6`; Unity Accessibility module pages (via
search results of docs.unity.com and docs.unity3d.com). Unreal: `unrealengine.com/en-US/license`. Godot:
`godotengine.org/consoles/`, `godotengine.org/article/godot-foundation-receives-donation-of-console-porting-technology-from-w4-games`
(4 December 2026), the C# basics page of the stable documentation, the AccessibilityServer class page (via search).
Xbox: `docs.xbox.com/home/onboarding`, `docs.xbox.com/home/setup-install/retail-console-dev-kits` (modified 7 December 2026),
`developer.microsoft.com/games/partner`. PlayStation: `partners.playstation.net`. Nintendo: `developer.nintendo.com`, `/faq`,
`/the-process`. Steam: `partner.steamgames.com/steamdirect`, `/doc/gettingstarted/onboarding`, `/doc/gettingstarted/contentsurvey`.
Epic: `store.epicgames.com/en-US/distribution`, `/en-US/p/monopoly`. itch.io: `/docs/creators/payments`, `/docs/creators/html5`.
Apple: `developer.apple.com/programs/enroll/`, `/distribute/app-review/`, `/app-store/small-business-program/`,
`/app-store/review/guidelines/`, App Store Connect age-rating definitions; the App Store page of MONOPOLY: The Board Game.
Google: Play Console Help pages 6112435, 14151465, 112622; `developer.android.com/developer-verification`. Microsoft:
`learn.microsoft.com/windows/apps/publish/partner-center/open-a-developer-account`. IARC: `globalratings.com/storefronts/`.
GitHub: Git LFS and billing pages of docs.github.com. Amazon: Amazon's developer blog of February 2025 and the Appstore
submission pages (via search). Unity Gaming Services: `unity.com/products/gaming-services/pricing`. Controllers and subscriptions: PlayStation,
Nintendo and Xbox support pages (via search). Apple agreements and macOS notarization pages (via search).
Search summaries only (not page reads) are marked in the text.

Museum files read: `boardgame/PROJECT-STATE.md`, `docs/engineering/111`, `boardgame/rules/rulebook.html`, `boardgame/data/*.yaml`,
`boardgame/sim/islam_o_polee_sim.py`, `boardgame/build/board.py` and `parts.py`, `boardgame/docs/art-bible.md`, `docs/gaming/`
(README, release-and-deploy, save-service, threat-model, ADR G-0005, G-0007, G-0012), `GOVERNANCE.md`, `AGENTS.md`,
`docs/ai-change-gates.md`.

Publisher decision (section 5.2). Pages read: Corporations Canada "Services, fees and processing times" and "Upcoming changes to not-for-profit
corporation services"; ontario.ca "Cost and time required to register, change or search for a business name, corporation or not-for-profit";
Apple Developer Program fee waiver and App transfer criteria. Search summaries only: Google Play "Transfer apps to a different developer account";
Steamworks "Transferring Applications"; Microsoft Q&A threads on moving apps between accounts; Dun & Bradstreet Canada's D-U-N-S pages;
Corporations Canada's glossary and by-law builder on directors.

Publisher as a person, read 21 December 2026: `docs.xbox.com/home/onboarding` (modified 18 December) and `/publishing/game-publishing/overview`;
`news.xbox.com/en-us/2026/12/02/making-easier-build-and-ship-games-xbox/`; a Microsoft Q&A user post on error 1003 (`learn.microsoft.com/en-us/answers/questions/6100997`);
`register.playstation.net`; `developer.nintendo.com/faq`; `partner.steamgames.com/doc/gettingstarted/onboarding`; Play Console Help 13628312; Apple's App Store
Connect help on EU trader requirements; `developer.amazon.com/docs/app-submission/identity-verification`; `dev.epicgames.com/docs/epic-games-store/get-started/get-started-steps/onboarding`.

## 12. Where we stopped on 20 December 2026, and how to resume

The founder stopped the work on 20 December, to resume later, and settled the publisher on 21 December. **Nothing is built, bought, signed in to or published; no store, engine or company account was
created by this work; nothing was done on the PlayStation or Xbox registrations.**

### Choices made (the founder, in chat, 20 and 21 December 2026)

| Choice | Decision |
| --- | --- |
| The game | A 3D digital edition of the printed Islam-o-polee |
| Price | **Free** |
| Engine | **Unity 6 with C#** (approved) |
| Where | Only platforms with no fee: web, Windows, Mac and Linux on itch.io, Microsoft Store, Amazon (Fire), Samsung Galaxy Store (section 5.0) |
| Publisher | The founder, under personal accounts; no company or not-for-profit for now |
| Players | 2 to 6 seats against computer Houses, several controllers on one console, and online |
| Hosting | The founder hosts nothing; the design must still allow hosting |
| Repository | `amado2k5/islam-museum-islam-o-polee`, private, working copy on the microSD |

### Still open (with the recommendation where there is one)

1. ~~PlayStation and Xbox~~ Decided, 21 December 2026: launch without them.
2. Online-service overage, if online play is ever built.
3. Whether the game shows the honorific after "the Prophet".
4. Whether the game repository becomes public.
5. Whether the museum or founder has more than US$200,000 in funding or revenue (Unity Pro threshold).
6. Whether the game carries a support link (recommended: none, section 5.2).

### What to do first on resuming

Since 21 December 2026 the build work is assigned to Devin and ChatGPT (`coordination/PROTOCOL.md` and issues in the game repository); do not start it twice.

1. Read this section and section 0, then `boardgame/PROJECT-STATE.md`.
2. Nothing waits on the publisher or on the two consoles.
3. If more than a few weeks have passed, re-read the fees, thresholds, review times, console rules and Godot's console status (sections 3 and 5).
4. Start Phase 0 (section 6): the `board-geometry.json` exporter and the rules-pack builder in `boardgame/`; instrument the simulator to write traces;
   then the C# kernel in the game repository. None of this needs money or a sign-in.
5. **The founder's own steps come before the Unity table:** a Unity account and its licence terms (sign-in and acceptance are his), then installing
   Unity; measure import and build times on the microSD.


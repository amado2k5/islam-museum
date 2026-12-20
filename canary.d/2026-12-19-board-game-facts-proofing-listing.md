### Changed
- The facts on the cards of the board game Caravan of Empires now say only what a museum record says: 108 were
  reworded, 4 were given a new subject, and every fact card names the record it rests on. 184 of the 216 cards carry
  a fact; the other 32 are rule cards.
- The game is entered at The Game Crafter as a private draft: every image was proofed there and the shop page is
  filled in, at a cost of US$108.10 and a price of US$116.99. Nothing is bought, nothing is published and nothing on
  the site changes.

### Added
- The pictures for the game's shop page are drawn from its print files by a new builder
  (`boardgame/build/listing.py`) and are labelled as renders, because no printed copy exists yet.

### Fixed
- Three wording slips found while proofing the cards are corrected: one card named a "Crisis marker" the rules call
  "Stricken", and two spellings (Khurasan, Transoxiana) now match the rest of the game.
- The box lid of the game shows its players, minutes and ages as badges, and the punch-out pieces are checked against
  their safe zone before a print file is written.

### Tests
- The game's data checker now fails if a fact card names no museum record, and it passes; the proof script finds no
  problem in the 308 print files.

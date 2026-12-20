# Islam-o-polee: art bible and rights log

State on 19 December 2026. Every picture in the game is drawn by code in `boardgame/build/` and can be rebuilt.

## The look

An astrolabe and an old map: gold instrument rings on deep teal, parchment faces, and jewel colours for the ten
regions. Patterns are star-and-cross girih. Buildings appear as silhouettes of domes, arches and minarets.

**Never drawn or printed, on any piece:** a human face or figure; any depiction of a prophet or a Companion; a verse
of the Qur'an or any sacred text; an honorific; the emblem of any state, movement or party. Luminaries are shown by an
emblem of their work (a pen, an astrolabe, an arch), never by a portrait. Women and men appear in equal number, by
name and deed.

## Colours

| Use | Name | Hex |
| --- | --- | --- |
| Museum brand | teal, gold, sand | `#113F4E`, `#C5A059`, `#E6D5B8` |
| Paper and ink | parchment, ink | `#F6EEDB`, `#231C14` |
| Regions | burgundy, lapis, emerald, brick, amber, turquoise, violet, rose, sky, saffron | in `build/art.py`, `C` |

Body text is ink on parchment or white on a deep colour. Contrast has been judged by eye on the proofs and has not
been measured.

## Colour is never the only sign

| Region | Colour | Shape |
| --- | --- | --- |
| Sham | burgundy | circle |
| Anatolia | lapis | pointed arch |
| Ifriqiya and the Maghrib | emerald | square |
| Al-Andalus | brick | horseshoe arch |
| The Sahel | amber | triangle |
| Egypt | turquoise | diamond |
| Iraq | violet | ring |
| Persia | rose | hexagon |
| Khurasan and Transoxiana | sky | eight-point star |
| Hind | saffron | multifoil arch |

| House | Marker colour and emblem | Wooden pawn |
| --- | --- | --- |
| Merchants of Timbuktu | amber, scales | yellow |
| Scholars of Baghdad | blue, pen | blue |
| Navigators of Aden | cream, dhow | white |
| Builders of Córdoba | brick, arch | red |
| Astronomers of Samarkand | violet, astrolabe | purple |
| Physicians of Cairo | green, lamp | green |

The wooden pawns are plain stock colours; red, green and purple can be hard to tell apart for some players, so each
player's emblem marker sits in front of them and on their cities. Dinars differ by size and shape (round 1, square 5,
large 10). Each kind of chit has its own outline or emblem.

## Type

| Face | Use | Licence | Source |
| --- | --- | --- | --- |
| Source Serif 4 | titles, facts, rulebook body | SIL Open Font Licence 1.1 | `@fontsource/source-serif-4` 5.3.1 |
| Inter | labels, rules text, tables | SIL Open Font Licence 1.1 | `@fontsource/inter` 5.3.0 |

Both licences allow commercial use and embedding in print. Nothing on a card is under 9 pt; the rulebook is 11 pt or
larger; the easy-read rulebook is 13.5 pt in one column with wide spacing and no italics.

## The game's logo

Drawn by code in `build/art.py` (`wordmark`, `traveller`).

- ISLAM-o-POLEE in Source Serif 4 Bold capitals, gold on teal. The middle "o" is a little traveller: the ring of the
  letter is the body (coral), with a faceless head, an emerald headwrap, a walking staff, a satchel and a wave. The
  hyphens are two dashes of road. The second "O" is a shallow eight-point star round a clear centre.
- **Where:** box lid, sides and base, board corner, rulebook cover, card backs, shop logo.
- **Rules:** dark backgrounds (the pale limbs vanish on light ones); never a face, a red banner, a top hat, a
  moustache, a cane, corner squares or any other part of Monopoly's look; no sacred text; the museum's own mark stays
  separate and keeps its own shape.

## Print rules the builders follow

Exact template size at 300 DPI, RGB PNG, artwork to the edge, text inside the safe zone, no thin frame near a cut,
card backs that survive a small drift, nothing on the board's fold or cut line, chit text inside the cut. The proof
script refuses a file that breaks a rule it can measure.

## Rights log

| Element | Origin | Licence or right |
| --- | --- | --- |
| Game design, rules, card text | Written for the museum, 2026 | Text CC BY-SA 4.0; name and trade dress © islam.museum |
| Emblems, patterns, board, box, cards | Drawn by code in this repository (AI-assisted) | Museum's own; code MIT |
| Museum mark | `site/public/brand/logo-mark.svg` | Museum's own |
| World map on the board | Natural Earth 1:110m land, through `site/src/data/basemap-world.json` | Public domain |
| Typefaces | Source Serif 4, Inter | SIL OFL 1.1 |
| QR codes | Generated with `segno` (BSD licence); the QR format is free to use | none needed |
| Photographs, third-party art, stock images | none used | |

Disclosure printed on the box and in the rulebook: "Artwork created with AI assistance under the designer's
direction." No AI image generator was used: the artwork is vector drawing written as code.

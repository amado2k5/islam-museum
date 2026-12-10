# DIVE: the reference board for Package B, the living reef (9 December 2026)

The fourth and fifth outside reviews ask for a real reference board before the reef stretch is reworked. This board is what the stretch from the arrival to the groove (`slice-arrival` to `slice-groove` in `tools/shot.ts`, about 40 m of the passage, z 466 to 424) is judged against. It lists photographs only by link: none is copied into the repository or the media pack, and none is shown in DIVE. Each was looked at in the browser on 9 December 2026 and its licence read from Wikimedia Commons' own record that day.

Rosette Reef is an imagined composite (the founder's decision on labelling it is pending, `review-5-2026-12-09-chatgpt.md` section 5). Its corals are scans of Caribbean and Indo-Pacific specimens, so the references are mostly from the Caribbean (Florida Keys, the Bahamas), where most of the scanned species live, and they set what a reef of this kind looks like, not a claim that the reef is any real place.

## The references

| # | What it shows | Photograph | Licence, author | What DIVE takes from it |
|---|---|---|---|---|
| R1 | Spurs and grooves from the air, Sombrero Key, Florida | [Sombrero Key Reef fig15.jpg](https://commons.wikimedia.org/wiki/File:Sombrero_Key_Reef_fig15.jpg) | Public domain (US Geological Survey; B. H. Lidz, C. D. Reich, E. A. Shinn) | Spurs are irregular, branched and broken, and the grooves between them vary in width; no two walls run parallel. (Geometry: not changed in this pass; recorded as owed.) |
| R2 | A healthy staghorn thicket, *Acropora cervicornis* | [Healthy Staghorn.jpg](https://commons.wikimedia.org/wiki/File:Healthy_Staghorn.jpg) | CC BY 2.5, Joeschmitty (English Wikipedia) | Living tissue is golden tan to ochre, only the last centimetre of each branch pale; the colour varies along a branch; the inner and lower branches are darker and furred with turf; sand and rubble lie between the colonies. No staghorn is blue or violet. |
| R3 | A grooved brain coral, *Diploria labyrinthiformis*, on a wreck | [Diploria Benwood 03 20230714.jpg](https://commons.wikimedia.org/wiki/File:Diploria_Benwood_03_20230714.jpg) | CC0, Jstuby | Yellow-green to olive tissue with darker valleys; the colony sits in rubble and speckled sediment, and its edge meets the ground with debris against it. |
| R4 | A patch reef, French Bay, San Salvador, Bahamas | [Patch reef in French Bay (San Salvador Island, Bahamas) 1 (15897790627).jpg](https://commons.wikimedia.org/wiki/File:Patch_reef_in_French_Bay_(San_Salvador_Island,_Bahamas)_1_(15897790627).jpg) | CC BY 2.0, James St. John | The rock is almost wholly covered: olive and brown turf, golden-brown leafy algae, mauve and pink crusts. Bare grey limestone shows only in small patches. Small corals are set into this cover rather than standing on bare rock. |
| R5 | Coralline algae under a coral's overhang, Red Sea | [Coralline algae on undersides of coral (6158473679).jpg](https://commons.wikimedia.org/wiki/File:Coralline_algae_on_undersides_of_coral_(6158473679).jpg) | CC BY 2.0, Derek Keats | Pink to violet coralline crust is strongest on shaded undersides and lower faces; the living coral above is a deep chocolate brown. |
| R6 | Finger coral, *Porites porites*, French Bay | [Porites porites French Bay.jpg](https://commons.wikimedia.org/wiki/File:Porites_porites_French_Bay.jpg) | Public domain, Jstuby | Pale cream-tan fingers among green algae and sand. |
| R7 | Turtle grass, *Thalassia testudinum*, Grahams Harbour, San Salvador | [Seagrass Grahams Harbour.jpg](https://commons.wikimedia.org/wiki/File:Seagrass_Grahams_Harbour.jpg) | Public domain, Jstuby | Seagrass grows as a thin, uneven meadow with pale sand showing through, not in strips; blades lean in one direction and vary in length. |

Still to find: a photograph of wave ripples on reef sand with its licence. The ripple form used meanwhile (sharp crests, rounded troughs, crests across the groove, a hand's breadth to a pace apart) is the builder's, not yet checked against a reference.

## What this pass changes, against the board

- **Coral colour (R2, R3, R5, R6):** the blue and violet whole-colony tones are removed from the species that do not have them; every colony's colour now varies within itself, darker in its lower and inner parts.
- **Dead and attached bases (R2, R3, R4):** the lowest part of every scanned colony is the dead skeleton where it meets the rock, furred with olive turf and, on its shaded side, crusted with pink coralline, so a colony grows out of the reef rather than standing on it as a specimen.
- **Rock cover (R4, R5):** the reef rock carries more turf and leafy algae on its upward faces and more coralline crust on its shaded ones; bare limestone is the exception.
- **Sand (R2, R3, R7):** ripples with sharp crests and rounded troughs, debris gathered in the troughs, and shell and rubble speckled through the sand near the rock.

Not changed in this pass, and owed: the geometry of the grooves and walls (R1), seagrass as a meadow (R7), and polyps seen at arm's length.

## The first pass, as made and as seen (9 December 2026, late)

Code: `src/view/reef/corals.ts` (`scanMaterial`: tissue in patches, darker low down, a dead foot from the rock line up with turf and patches of coralline; wet tissue a little glossier, the foot matt; the staghorn's and *Acropora pagoensis*'s blue and violet tones replaced), `src/view/surfaces.ts` (`reefGrowth`: turf, golden-brown leafy algae and coralline cover more of the rock, upright walls included, with small bare patches), `src/view/floor.ts` (ripples about 0.72 m and 0.12 m apart, 7 cm and 1 cm high, with sharp crests that bend, fork and fade, darker flecked troughs, the relief faded by 30 m; a wider, ragged skirt of rubble at the rock's foot). No new species, asset, sector or landmark, and nothing new to fetch.

Evidence: `docs/gaming/evidence/dive/package-b-1/`, the same poses before (High) and after (Low, High, Extreme), 1600 by 900 on this Mac's GPU, saved as WebP for the repository; the lossless PNGs are kept for the next review pack. The three distances: the scene (`slice-arrival`), metres (`slice-groove`), arm's length (`near-sand`, pose −2.6, −9.6, 426, yaw 10, pitch −40).

What the builder sees, against the board (one person's reading, not an independent judgement):

- The staghorn is golden tan, as in R2, where it was violet-blue. Colonies vary within themselves and their feet join the rock.
- The groove's walls read as rock under turf and coralline, as in R4, where they read as bare grey stone.
- The sand has ripples that bend and fade, and darker troughs; the rubble skirt reaches further from the rock.
- Not better yet: the walls still meet the sand in a fairly clean line, and the groove is still a corridor of nearly parallel walls (R1, geometry); a large lavender sheet near the groove's floor (it was there before this change, most likely a sponge's colour) reads as unnatural; polyps at arm's length and seagrass as a meadow are not done; the ripple form is not yet checked against a photograph.

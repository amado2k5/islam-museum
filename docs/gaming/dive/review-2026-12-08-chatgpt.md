# DIVE: the outside review of 8 December 2026, and what is done about it

The founder took DIVE's pictures to ChatGPT and brought back its report the same evening. This is the record of that review: what it saw, what it found, how each finding reads against the code, and the order of work that follows from it. It is written by the agent that built DIVE (Claude Code, model `claude-fable-5-2`), so the right-hand columns below are the builder's reading, not the reviewer's.

**The reviewer's decision: not approved.** The slice is not accepted as flagship art, and no widening to other parts of the sea is authorised until it is. Six findings are marked as blockers and seven as major. Nothing in this record softens that.

## 1. What was reviewed

- The archive `dive-screenshots-2026-12-08.zip`, made at 20:54 on 8 December 2026: 38 stills from the running page (two of them pairs on the highest tier), six stills of the first version, thirteen short moving pictures, and a note of how each was taken.
- The reviewer read the moving pictures as sampled frames, not as playback, and says so. It did not have the running page, sound, frame rates, the divers, the cards, or any other machine.
- **The archive predates the rework of the same evening** (grown corals, capitals, cornice: commit `87ff82afa84`, `visual-comparison-2026-12-08.md` section 10). Pictures 09 to 11 and 18 to 22 show those subjects as they were before it. The reviewer has not seen the rework, so nothing here claims that the rework answers its findings.
- The report is a PDF of 63 pages with a list of the findings as JSON. Both are the founder's files and are not in git (the PDF is 23 MB); the findings are restated below in this record's own words.

## 2. The thirteen findings

| | Severity | What the reviewer found | How it reads against the code | What is done |
|---|---|---|---|---|
| D01 | blocker | The reef's channels are trenches cut in a mesh: long straight sloping walls, flat tops, a narrow floor. | True, and the cause is exact. A groove is one line of `reefRelief` in `data/terrain.ts`: the absolute value of a sine round the summit, put through one smooth step. Every groove has the same V, the same width and the same straight rim. The ground is a field of heights and cannot overhang; the scanned rocks stand on the spur tops, and none lines a groove's wall. | **Task 1, begun.** Section 5. |
| D02 | blocker | Some colonies are convincing (the scans), others are balloons, grapes, folded paper and wire. The gap between scanned and made-by-rule is seen at once. | True of the pictures. The kinds it names are the ones made by rule; five of them (table coral, sea fan, sea whips, plate coral, soft coral) were rebuilt after the archive was made. Whether they now pass is not known. The scans are skeletons with a painted skin, not living tissue, and that part of the finding is untouched. | Task 2. The rebuilt kinds go to the next review as they are; a kind that still fails is replaced by a scan of its species or taken out, not refined again. |
| D03 | blocker | Fish and turtle are illustrated toys: clean outlines, simple fins, painted eyes, even shading; the turtle is a thin shell with flat paddles. | True. Every animal is a shape built by rule from a side outline and a cross-section, with a pattern painted in the shader. None has a modelled head, gill cover, fin rays or a body with thickness where the reviewer looked. | Task 5. Each animal is rebuilt from the anatomy of its species, starting with the turtle and the surgeonfish, and is judged alone in the test room (section 4) before it goes back into the sea. No species is added. |
| D04 | blocker | The court is recognisably Nasrid in outline and not in craft: the cornice is rows of round hollows, the capitals are soft, the plaster is one repeated pattern. | True of the pictures. Capitals and cornice were rebuilt after the archive (a carved capital, folded cells with drops). The plaster is still one repeated figure. All of it is still DIVE's own drawing "in the Nasrid manner", copied from no documented piece, which is the heart of the finding. | Task 4. One capital, one arch bay, one plaster panel and one muqarnas run are rebuilt from documented Nasrid pieces, with the source of each named. The court's card already says it is DIVE's own making and stands for no building; that wording stays. |
| D05 | blocker | The astrolabe is clean extruded brass with a generic grid, simple pointers and no engraving. | True. It is built by rule and its plate is a drawing of the idea of an astrolabe, not a projection for a latitude. | Task 6. One documented instrument is reconstructed. Section 6 says which one is proposed and why it is not the one the reviewer names. |
| D06 | blocker | The arrival is a facade in the middle, empty sand in front of it and plain blue above: a stage set, not a discovery. | True. The diver is set down on open sand facing the court, on purpose, so that the first sight was the landmark. The reviewer's point is that a thing seen whole at once is not discovered. | Task 3, after tasks 1 and 2, since the approach is to be through reef that passes. |
| D07 | major | Rock photographs promise cracks and pebbles the shape does not have; flat faces, stretched texture, a blue seam in the far span. | True. The floor's rock is one photograph laid on a field of heights a metre apart; on a steep face that is flat triangles under a picture of rubble. The seam in the span is a real gap and is not yet found. | With task 1: the walls of the reef get real relief at the scale the photograph promises. The seam is looked for and closed. |
| D08 | major | The court is too clean and does not belong to the reef: perfect tiles, bare floor, little silt or growth; coral and rubble look set down together. | True. Silt and crust are in the marble's shader, thin and even; the tiles are a flat pattern with no pieces, joints or losses. | Task 8, after task 4 (the pieces are aged once they are right). |
| D09 | major | Sea-grass is broad flat strips with blunt ends; sand lacks relief, variety and debris. | True. One blade shape, bent in flat segments. The sand has ripples in its shading only. | After the blockers. The species is named first (the reviewer notes it is not), then the blade is modelled for it. |
| D10 | major | The waves' light is too strong and too broad, and stretches into stripes on steep faces. | True, and the stripes have a known cause: the light pattern is laid on from above, by position on the ground plane, so a wall drags it downward. | Task 9. The stripes on walls are fixed with task 1, since new walls would show them at once. |
| D11 | major | The underside of the surface has large bright blots like a texture; some light shafts are banded. | True of the pictures. The reviewer also calls the view up to the sun one of the strongest in the set. | Task 9. |
| D12 | major | Surfaces all scatter light alike; the lamp is a broad wash; brass and glazed tile do not shine as themselves; some fish look lit apart from their surroundings. | True. The animals have their own simple lighting, which is why they look lit apart. No test of the materials side by side under one light has ever been made. | Task 7, in the test room (section 4). |
| D13 | major | The animals move, but natural motion is not shown: bodies keep one shape, schools are one model many times. | Fair, and the reviewer gives it middling confidence because it saw frames only. A school does hold one pose and one heading. | With task 5, and a recording of real length for the next review. |

No finding is disputed. Where the pictures were older than the code, that is said, and the newer state is still unjudged.

## 3. What the reviewer says to keep, and to stop

**Keep:** the slice before the world; scans beside shapes built by rule; the reef's spurs, grooves and passage as places to swim (their shape is to change, their being there is not); the several coral forms and the named animal species; the court's one tradition, with no mixing of dynasties; the tile pattern as a start; the astrolabe built in layers; the moving light of the waves; the seen surface; the thinner fog; the test at three distances; the same view on two tiers; pictures from the running page only. **It says not to start again.**

**Stop:** adding landmarks, parts of the sea or species before these pass; making simple shapes by rule where a model from a reference would do far better; letting a photograph stand in for shape; calling ornament made by rule historical craft; using brighter light, fog or lamp to cover weak shapes; showing the highest tier as proof of quality; treating passing tests as art accepted; judging only from chosen still viewpoints; widening the world.

Each of these is taken as a rule of this work from 8 December 2026. One consequence is plain: several things DIVE makes by rule today (the animals, the astrolabe, the court's ornament) are to be replaced by work from references, not refined further.

## 4. A change of method: every asset is judged alone first

The reviewer asks for a test room. Until now a coral, a fish or a capital was judged only after it had been put into the sea, where the water, the fog and the waves' light flatter it.

From now on each asset is shown alone in four conditions before it is placed, and the four pictures are kept as its evidence:

| Condition | What it shows |
|---|---|
| Plain studio light, no water | faults of shape and material with nothing to hide them |
| Shallow water light | colour, the waves' light, how the material answers |
| The diver's lamp alone | surface detail and shine |
| Very close | craft, anatomy, fine shape |

This is to be a mode of the page itself (the same code and materials as the sea, so nothing is judged that the visitor will not see) and a set of the picture tool. It is built with the first asset that needs it, the green turtle (task 5), and the materials test of D12 is its second use. It is not built yet.

## 5. The order of work

The reviewer's ten tasks, in its order, which is the order of expected gain. Where each stands on 8 December 2026:

1. **The reef's ground rebuilt.** Begun. The grooves get a plan and a section of their own (winding, widening and pinching, a floor of sand, walls in ledges), and the walls and rims of the reef become a true three-dimensional surface near the diver, so that a ledge can overhang and a wall can be undercut. A field of heights cannot do that, and more noise on it is what the reviewer rules out.
2. **A coral library that holds at arm's length.** Not begun. The rebuilt kinds wait for the reviewer; living tissue on the scans is owed.
3. **The arrival recomposed.** Not begun.
4. **Nasrid pieces from documents.** Not begun (the rework of 8 December is not from documents).
5. **The animals replaced.** Not begun.
6. **One documented astrolabe.** Not begun; a proposal is in section 6.
7. **Light and material tested and corrected.** Not begun.
8. **The court made part of the reef.** Not begun.
9. **The optics refined** (stripes of light on walls, banded shafts, blots on the surface). Not begun, except what task 1 needs.
10. **An acceptance test by an outside reviewer.** Section 7.

This list replaces section 9 of `visual-comparison-2026-12-08.md` as the order of work. What that section listed is all inside it.

## 6. The astrolabe: a proposal that differs from the reviewer's

The reviewer proposes an Andalusi instrument and prefers the one by Muhammad ibn al-Saffar (Cordoba, 1026 to 1027) in National Museums Scotland. Its reasons are good ones: the instrument is well described by its museum.

This record proposes another, for three reasons that the reviewer could not know:

- **The museum's graph already holds an astrolabe:** `object/astrolabe-umar-ibn-yusuf`. DIVE shows the museum's records, and its great instrument should be one of them, with that record's own sources on its card.
- **Photographs.** A reconstruction needs close photographs of the front, the back, the plates and the rete. Photographs of the Edinburgh instrument are that museum's and may be studied but not used. Whether the holder of the museum's own astrolabe publishes its photographs under an open licence is to be verified from the holder's own page before a single picture is used; if it does not, both instruments stand alike and the choice is the founder's.
- **Writing.** An astrolabe is covered in engraved words and numbers. DIVE's rule so far is that it cuts no writing on anything, so that nothing is invented. A reconstruction may carry only what a published reading of that instrument gives, letter for letter, and where no reading is published the place is left as divisions without letters and the card says so. No star name or number is to be made up to look right.

The instrument's place under the sea beside a Nasrid court is DIVE's own arrangement and is said on its card, whichever instrument it is. **The choice of instrument is the founder's to overrule;** work on it is sixth in the order, so there is time.

## 7. What the next review needs, and what can be given

The reviewer asks for one uncut recording of five minutes with sound (surface, descent, reef, passage, court, astrolabe, free swimming), and a report of the renderer: graphics card, canvas size, tier settings, frame times, memory, which assets are scans and which are made by rule, texture sizes and levels of detail.

- The recording can be made from the running page by the picture tool's own browser. It has not been made. It is not worth making until task 1 at least is done, since it would show what has already been rejected.
- Frame times on a quiet machine are still owed (`visual-comparison-2026-12-08.md` section 6); every evening of this work the machine was busy with other sessions.
- A list of every asset with its source (scan or rule, species, licence, texture sizes, triangle counts by level) can be written from `gaming/art/dive/manifest.json` and the code, and is owed with the next evidence set.
- What cannot be given from here: another machine, a phone, a headset.

## 8. What this means for the open pull request

The pull request for DIVE (https://github.com/amado2k5/islam-museum/pull/10028) was opened at the founder's word before this review arrived. It says that DIVE is a prototype whose look is not accepted; the review confirms that and does not change what the pull request claims. Work on the findings continues on the same branch. Whether to merge before the slice passes is the founder's decision, as before; DIVE stays unreleased either way, and the banner on the landing page stays off.

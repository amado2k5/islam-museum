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
| D01 | blocker | The reef's channels are trenches cut in a mesh: long straight sloping walls, flat tops, a narrow floor. | True, and the cause is exact. A groove is one line of `reefRelief` in `data/terrain.ts`: the absolute value of a sine round the summit, put through one smooth step. Every groove has the same V, the same width and the same straight rim. The ground is a field of heights and cannot overhang; the scanned rocks stand on the spur tops, and none lines a groove's wall. | **Task 1: the ground, the walls and the rims are rebuilt; not yet judged from outside.** Section 5. |
| D02 | blocker | Some colonies are convincing (the scans), others are balloons, grapes, folded paper and wire. The gap between scanned and made-by-rule is seen at once. | True of the pictures. The kinds it names are the ones made by rule; five of them (table coral, sea fan, sea whips, plate coral, soft coral) were rebuilt after the archive was made. Whether they now pass is not known. The scans are skeletons with a painted skin, not living tissue, and that part of the finding is untouched. | Task 2. The rebuilt kinds go to the next review as they are; a kind that still fails is replaced by a scan of its species or taken out, not refined again. |
| D03 | blocker | Fish and turtle are illustrated toys: clean outlines, simple fins, painted eyes, even shading; the turtle is a thin shell with flat paddles. | True. Every animal is a shape built by rule from a side outline and a cross-section, with a pattern painted in the shader. None has a modelled head, gill cover, fin rays or a body with thickness where the reviewer looked. | Task 5. Each animal is rebuilt from the anatomy of its species, starting with the turtle and the surgeonfish, and is judged alone in the test room (section 4) before it goes back into the sea. No species is added. |
| D04 | blocker | The court is recognisably Nasrid in outline and not in craft: the cornice is rows of round hollows, the capitals are soft, the plaster is one repeated pattern. | True of the pictures. Capitals and cornice were rebuilt after the archive (a carved capital, folded cells with drops). The plaster is still one repeated figure. All of it is still DIVE's own drawing "in the Nasrid manner", copied from no documented piece, which is the heart of the finding. | Task 4. One capital, one arch bay, one plaster panel and one muqarnas run are rebuilt from documented Nasrid pieces, with the source of each named. The court's card already says it is DIVE's own making and stands for no building; that wording stays. Done in its first form on 9 December 2026 from two books of Owen Jones's drawings (section 5d); not yet seen by an outside reviewer. |
| D05 | blocker | The astrolabe is clean extruded brass with a generic grid, simple pointers and no engraving. | True. It is built by rule and its plate is a drawing of the idea of an astrolabe, not a projection for a latitude. | Task 6. One documented instrument is reconstructed. Section 6 says which one is proposed and why it is not the one the reviewer names. |
| D06 | blocker | The arrival is a facade in the middle, empty sand in front of it and plain blue above: a stage set, not a discovery. | True. The diver is set down on open sand facing the court, on purpose, so that the first sight was the landmark. The reviewer's point is that a thing seen whole at once is not discovered. | Task 3, after tasks 1 and 2, since the approach is to be through reef that passes. Done in its first form on 9 December 2026 (section 5c). |
| D07 | major | Rock photographs promise cracks and pebbles the shape does not have; flat faces, stretched texture, a blue seam in the far span. | True. The floor's rock is one photograph laid on a field of heights a metre apart; on a steep face that is flat triangles under a picture of rubble. The seam in the span was a real gap, found on 8 December: at either end of a span its outer and inner sides meet in a lip where every place is two points, and the two were pushed apart when the rock was broken into lumps. | With task 1: the walls and rims of the reef are now a solid with lumps, shelves and hollows of their own (section 5), so the photograph lies on a shape; at arm's length the photograph itself is still soft, which is task 7. The lip is welded and a test holds it shut. |
| D08 | major | The court is too clean and does not belong to the reef: perfect tiles, bare floor, little silt or growth; coral and rubble look set down together. | True. Silt and crust are in the marble's shader, thin and even; the tiles are a flat pattern with no pieces, joints or losses. | Task 8, after task 4 (the pieces are aged once they are right). |
| D09 | major | Sea-grass is broad flat strips with blunt ends; sand lacks relief, variety and debris. | True. One blade shape, bent in flat segments. The sand has ripples in its shading only. | After the blockers. The species is named first (the reviewer notes it is not), then the blade is modelled for it. |
| D10 | major | The waves' light is too strong and too broad, and stretches into stripes on steep faces. | True. *(Corrected 8 December: this row first said the pattern is laid on from straight above. It is not: `view/sea.ts` carries it down the sun's refracted ray, which is right. The stripes come from the shape: a flat steep face lying nearly along that ray draws the pattern out into long streaks, and a face with relief of its own breaks them.)* | Task 9 for the strength and breadth. On the walls the cause is removed with task 1: they are no longer flat faces. |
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

This is a mode of the page itself (the same code and materials as the sea, so nothing is judged that the visitor will not see) and a tool that photographs it. It was built on the night of 8 December 2026 for the coral library (task 2), which needed it first:

- `?room=1` opens the room in place of the sea (`gaming/games/dive/src/room.ts`): level sand five metres down. The stage, the materials and the code that sets a colony on its footing are the sea's own.
- Three colonies of one kind stand in it: the greatest of the kind, a middling one and the least, each in another colour and shape of the kind.
- The stage has three lights (`Stage.light`). The sea as it is. A studio: nothing is absorbed or scattered, the waves gather no light, the surface and the far water are hidden behind an even grey, the sun is white, and the eye is held where it would be in air. Night: the sun and the sky are put out, so the eye opens and the lamp comes on by the same rule as in the deep.
- `gaming/games/dive/tools/room.ts` photographs every kind in six pictures: the four above, and two the room adds, very close in plain light, and from above in the shallows (which is how a diver sees most of what grows on a reef).

What the room does not do yet: it shows the coral library only. The animals (task 5), the court's pieces and the materials test of D12 (task 7) are to stand in it before they are judged, and do not yet. Its studio has one sun and an even fill, with no second light to rake a surface.

## 5. The order of work

The reviewer's ten tasks, in its order, which is the order of expected gain. Where each stands on 9 December 2026:

1. **The reef's ground rebuilt.** Done in its first form on 8 December 2026, and not yet seen by an outside reviewer; what was made, what the pictures show and what is still wrong are in section 5a.
2. **A coral library that holds at arm's length.** Begun on the night of 8 December 2026: every kind was photographed alone in the test room, five of the eight kinds grown by rule were taken out, and the faults of the rest are listed. Not yet seen by an outside reviewer; what was done and what is still wrong are in section 5b.
3. **The arrival recomposed.** Done in its first form on 9 December 2026: the court was moved to the reef's own opening, a visit begins among the corals at the mouth of the groove, and the court is found beyond the gap. Not yet seen by an outside reviewer; what was done and what is still wrong are in section 5c.
4. **Nasrid pieces from documents.** Done in its first form on 9 December 2026: the capital, the arcade's bays and arches, the carved and the pierced plaster and the muqarnas were rebuilt from Owen Jones's drawings of the Alhambra, each first judged alone in the test room. Not yet seen by an outside reviewer; the documents, what was taken from each, what is still DIVE's own and what is still wrong are in section 5d.
5. **The animals replaced.** Not begun.
6. **One documented astrolabe.** Not begun; a proposal is in section 6.
7. **Light and material tested and corrected.** Not begun.
8. **The court made part of the reef.** Not begun.
9. **The optics refined** (stripes of light on walls, banded shafts, blots on the surface). Not begun, except what task 1 needs.
10. **An acceptance test by an outside reviewer.** Section 7.

This list replaces section 9 of `visual-comparison-2026-12-08.md` as the order of work. What that section listed is all inside it.

### 5a. Task 1 as it stands: the fore-reef's ground, walls and rims

**What was wrong, exactly.** A groove was the absolute value of a sine round the summit put through one smooth step: 75 grooves of one width, one V and one straight rim, on a ground that is a height at each point and so cannot overhang. The reviewer's "trench cut in a mesh" is a fair description of that line of code.

**What was made.**

- *The plan* (`data/terrain.ts`, `spurAt`). The spurs are lobes of unequal size, each grown from a seed of its own and four times as long down the slope as across it, and the grooves are what is left between them. So grooves fork, join, end blind against a spur and open into bays, and no two are alike. Measured along the reef at 470 m from the summit: 25 grooves in the stretch tested, 19 m apart on average with a spread of 5.4 m, from 3 m to 27 m wide.
- *The section* (`grooveAt`). A groove has a floor of sand whose width changes along it (none at all where it pinches), a depth of its own (about 3.5 to 7 m), walls of a width of their own with ledges at heights that belong to the spur, a scalloped rim, and a back of the spur that rises and dips instead of lying flat.
- *The walls and rims as a solid* (`view/reef/crust.ts`, new). Where the reef's rock is steep, the rock is built as a body over the ground: lumps at three sizes, and shelves that jut as far as 0.8 m and overhang the wall beneath them, in stretches of a few metres that climb and dip along the wall. Its surface is found among cubes a quarter of a metre across within 22 m of the diver and half a metre across to 76 m. It swells out of the reef toward a rim and its edge wanders, so that it does not end in a kerb, and a shelf juts by a different amount every half metre, so that its edge is not a ruled line. The painted ground is sunk a metre beneath it (`view/floor.ts`), but a point of that ground goes down only where the rock stands at every point round it: lowered one point too far, it left a moat beside the sand of a narrow groove, which showed as a pale plank with a striped skirt in the passage. It is drawn with the reef's own stone and growth, the same as the spans of the passage.
- *What stands on a wall stands on that rock.* Corals take their footing from its surface, not from the ground under it; on a sheer face a colony grows out and up toward the light and none is larger than 0.8 m (the first pictures had plates lying flat against the wall like lids). A diver is stopped by its top (swimming in under a shelf is not possible yet).
- *The passage* moved to a groove of the new plan (near x 0.4, z 444) and is found on the ground as before. The gap the reviewer saw in its far span is closed (D07).
- *A map of the ground* (`tools/relief.ts`): the fore-reef from above as a shaded relief with sand and rock told apart, and sections across it, so the plan is judged as a plan before anything is drawn in the sea.

**What the pictures show** (`docs/gaming/evidence/dive/geology/`, with the run's own report, and pairs 14 to 17; all from the running page, high tier, 1600 by 900, no errors reported; retaken on 9 December 2026 after five coral kinds were taken out of the reef and five scans re-stood, section 5b, and again after the court was moved, section 5c; 18.6 to 25.6 million triangles a view, of which the new rock is 0.56 to 0.80 million: more than in the run before, because the court and its hoard now stand within reach of these viewpoints and two of the thirteen viewpoints are new ones). In the pairs the left picture is the ground as it was and the right as it is; the passage moved with its groove, so pairs 15 and 16 show the same kind of place and not the same spot. In the same run a diver was swum 20 m through the passage at the height of the eye: at no step was the mask inside a span, a rock or a coral, and the new rock never lifted the diver, which it does to anything that meets its top (`passage-swim` in the report). From across a groove and from above, the grooves no longer read as a row of trenches: they wind, the floor is a ribbon of sand of changing width, and the walls are rough rock with colonies on them. From inside a groove at two to three metres, a wall has lumps, hollows and overhung shelves with shadow under them. The rim is knobbed rock, not a crease in a sheet.

**What is still wrong, by this record's own eye.**

- At arm's length the photograph on the new rock is soft, and under a shelf it is drawn out in places. The shape is now real down to a quarter of a metre; pebbles and cracks are smaller than that and are still only a picture. This is the material work of task 7 and it is not done.
- The backs of the spurs are still a height at each point. They rise and dip more than they did and carry the scanned rocks and colonies they carried before, and the reviewer's "relatively flat upper surfaces" is answered only in part.
- Where the finer and the coarser rock meet (22 m from the diver) the two surfaces are not stitched. No gap was seen in the pictures; none is ruled out.
- The rock is made on the page's main thread, one square at a time: the slowest square took 53 to 60 ms in this run, on a machine under other load (5.2). The pause this gives a swimming diver has not been measured, and neither has the frame rate.
- A colony that grew on a scanned rock and now lies inside the new rock is hidden, not moved.
- A rim is better than it was and not yet right: where a shelf follows a straight rim for some metres it still reads as a ridge laid along the edge. And from across a groove a wall can show one dark band of shadow under its shelves for its whole length.
- The edge of the sand against the foot of a wall is still too clean a line from above.
- What grows on the walls is the same library as before, and the walls show its faults closer: a tube sponge that reads as a made thing, a plate whose underside is a drawn-out picture. That is task 2.
- The drop of the reef below the fore-reef has the same new rock (it is steep) and was not photographed in this round.
- No one outside has seen any of it. It is this record's own judgement until task 10.

### 5b. Task 2 as it stands: every coral kind judged alone

Made and judged on the night of 8 December 2026 by the session that builds DIVE. No outside reviewer has seen it.

**What was done.** All 34 kinds the reef grew (26 scans and 8 shapes grown by rule) were photographed alone in the test room (section 4), at 1600 by 900 on the high tier, and judged by eye in plain light at arm's length and nearer. The pictures of the 29 kinds that remain, six a kind on one sheet each, are in `docs/gaming/evidence/dive/room/` with the run's report (174 pictures, no page error, 1.0 to 1.5 million triangles a picture). Those of the five taken out are in `room/taken-out/`, as they stood when they were judged.

**What the room found at once.** The table coral had never stood on its stalk. Its shape hangs below its own middle, and it was set a third of its size into its footing: in the room the greatest table lay wholly under the sand. In the sea it can only have shown where the ground fell away beside it. Nobody had seen this while it stood among other things.

**The verdicts on what was grown by rule.**

| Kind | Verdict | What the pictures show |
|---|---|---|
| Dome and brain (`massive`) | Taken out | A melted mound with a marbled pattern painted on it, and no valleys with depth. The reef has scans of the real thing (*Diploria*, *Meandrina*, *Goniastrea*, *Favia*, *Porites*, *Astreopora*). |
| Table (`table`) | Taken out | Set upright it is a parasol: a sheet-thin plate on a thin stalk. From above it is a shaggy mat of like bristles, and by the lamp a rim of spikes. The pack has no scan of a table *Acropora*; one is owed. |
| Plate (`plate`) | Taken out | Cut paper: sheet-thin leaves with a bright line for an edge and a striped picture beneath. The reef has scans of leafy and plating species (*Agaricia*, *Pachyseris*, *Montipora*, *Echinopora*, *Pavona*). |
| Soft coral (`soft`) | Taken out | Bunches of berries on a trunk with flat faces. The pack has no scan of one. |
| Tube sponge (`tubes`) | Taken out | A moulded bundle with pores printed in even dots. The pack has no scan of one. |
| Sea fan (`fan`) | Kept, with faults | It reads as a gorgonian in all six pictures. Its branch ends close into small triangles, one low sprig hangs to the sand, and it branches as a tree more than as a net. |
| Sea whips (`whips`) | Kept | It reads as what it is in all six pictures. |
| Barrel sponge (`barrel`) | Kept, with faults | It reads as a barrel sponge from three metres. At arm's length its skin is smooth clay with pin holes, and the greatest of its kind shows no mouth from a diver's eye height. |

The code that made the five is deleted, not switched off (about 500 lines of shapes and materials). This goes a step beyond the D02 row above, which says the rebuilt kinds go to the next review as they are: three of the five (table, plate, soft coral) were rebuilt kinds. They were taken out because they fail by the builder's own eye, and what is known to fail should not stand in the sea. Their pictures go to the next review as they were, and the reviewer may overrule.

**The scans.** As shapes all 26 hold at arm's length and nearer in plain light: they are real colonies. What the room shows wrong with them:

- **Five stood as specimens, not as they grew; corrected on 9 December 2026.** In the first run *Acropora tutuilensis* (a piece of a plate) stood on its broken end, *Porites evermanni* leaned with its cut base showing, *Favia matthaii* was a wedge on its point, *Fungia crassa* (a mushroom coral, which lies free on the bottom) lay tilted, and *Madracis auretenra* was upside down. Which way is up is set for each scan in the media pack (`gaming/art/dive/sources.json`). A first correction by eye from the pack's six axis views was wrong for the *Porites* (the room showed its cut face still uppermost), so the rest were measured from the scans themselves (`gaming/art/dive/stand.py`, new): the flattest large face of a scan is its cut or broken base, and it was found 60 degrees off the ground on the *Porites* and 48 on the *Favia*, and facing upward on the *Acropora* (121 degrees off); the mushroom coral, which has no base, was 38 degrees off level. The five were rebuilt in the pack and photographed again: the *Porites* is a lobed mound on its base, the *Favia* a low dome, the *Acropora* a plate lying with its branchlets up, the mushroom coral lies level and the pencil coral stands on its stem. Their sizes were set again so that each is about as broad as before. The other 21 scans were not measured; none of them leans to the eye in the room's pictures.
- *Agaricia lamarcki* is a broken leaf lying on the sand and *Acropora pagoensis* a single upright branch: true to the specimens, poor as colonies.
- *Tubipora musica* reads as a dark boulder with a few holes.
- **The skin is paint.** Each is its scanned skeleton under one wash of colour, with no polyps and no tissue. Owed, as before.

**What the lamp's picture shows of the light** (for task 7, not acted on): at arm's length the lamp bleaches a pale or vivid colony to white, because its strength is set for the dark several metres off.

**The sea without the five.** The reef was photographed again from the viewpoints of section 5a after the five kinds were taken out and the five scans re-stood, and those pictures and pairs 14 to 17 were replaced with the new ones, so the evidence shows the reef as it now is. It still reads as a reef of many kinds, and the made things are gone from the walls. The crest is barer than a living crest: the tables were its largest colonies, nothing has been planted in their stead, and more of the rock's pavement shows between the scans.

**Still owed on task 2.** A table *Acropora* from a licence-verified source (and *Heliopora coerulea*, owed from before); living tissue on the scans; the fan's branch ends and the barrel's skin; and a reef that still reads where the pack is missing, which today would have fans, whips, barrels and bare rock.

### 5c. Task 3 as it stands: the arrival

**What the reviewer asked (D06).** That a visit begin among coral and that the court be found beyond a natural opening in the reef, with uneven ground, life in the foreground, pieces of building partly hidden, and one lit point to draw the eye.

**What a survey of the way showed.** The reef already had its natural opening: a groove through the crest with an arch of rock over it, built for task 1. But the court stood on the open reef flat a hundred metres behind that arch, and the water lets a diver see about fifty. Nobody could have found the court through the opening; a visitor was set down on sand in front of it. The ground was levelled for 30 m round the court's middle and eased for 54, which is the empty sand of the reviewer's picture. And the page's own heading at the start was 180 degrees, which from that place faces the crest, with the court behind the visitor: the pictures called "arrival" were taken with a heading the picture tool gave (352). That is how the code read; the old opening was not photographed before it was changed.

**What was done on 9 December 2026.**

- **The court was moved to the reef's opening.** It stands at 7.9, 377.9 (it stood at 0, 340), with its floor at 9.85 m: 23 m from the place where the groove opens onto the flat, and 11 m east of the groove's line, so that it is not met square on. Its place is one line of `gaming/games/dive/data/signatures.json`.
- **The court levels only its own ground.** 13 m from its middle, eased to 27 (`COURT_LEVEL`, `COURT_EASED` in `src/data/terrain.ts`). The court's corners are 10.6 m from its middle. It now stands on a rise: its ground is 0.8 m above the sand of the gap.
- **A visit begins at the mouth of the groove**, on the fore-reef, in open water between two spurs with coral on both hands, facing in (`src/arrival.ts`: 10.5, −10.6, 466, heading 329). The page and the picture tool read the same numbers, and `shot.ts --opening` photographs the page as it opened, before any viewpoint is set: the first picture of the evidence is that one.
- **The way.** The arch is 24 m from the start. Beyond it the groove runs 40 m between spurs three to four and a half metres high. The court's arcade shows faintly in the blue from the middle of the groove, and stands whole beyond the gap at its end. A head of reef was set west of the way, between the gap and the court: from the gap it hides the court's western end.
- **What is left of a paved walk** runs from the foot of the court's steps about 15 m down toward the gap: slabs in runs with sand between, fewer the farther out, a kerb stone here and there, and one column fallen beside it, half in the sand. Small corals settle on them. These are DIVE's own invention, as the court is; they are made of the court's own block and marble, and are not from documents (task 4).
- **The lit point** is the hoard, which was already there: its gold is the brightest thing before the court. Nothing was added for it.
- **A fault the new views showed:** a barrel sponge hung under the arch with its dark mouth toward the diver, a black disc in the second picture of the way. A barrel sponge now grows only from ground that faces up (it took any footing).

**What moved with the court.** The compiler keeps the gardens of records off a landmark's ground, so moving the landmark moved them: 43 of the ocean's 285 clusters stand elsewhere (41 on the reef, 2 in the city sector). The garden that stood at the groove's mouth (metalwork) is no longer there. No record was added or lost. The old site at 0, 340 is the reef's own ground again.

**What the pictures show** (`docs/gaming/evidence/dive/arrival/`, nine pictures in the order a diver meets them, and `pairs/pair-18-arrival.webp`): the page opens on coral-covered rock on both hands with blue water in the gap between; then the arch with light beyond it; the groove's floor of sand between its walls, with the arcade faint in the blue ahead; the arcade standing beyond the gap, over the head of reef; the slabs leading to it; the court with the hoard and the fallen column before it. The court is no longer the first thing shown, and it is no longer seen across empty sand.

**What is still wrong.**

- No animal is in the foreground of any of the nine pictures. The reviewer asked for it; the animals are task 5 and were not touched.
- The upper half of the pictures after the gap is still water and light and nothing else.
- Between the gap and the head of reef there are about five metres of bare sand.
- From the gap the court's eastern bays and the hoard are in plain sight: the court is partly hidden, not gradually revealed.
- The first picture is crowded: coral on both hands and no clear sight of the sand that leads in. A visitor is given no other sign of where to go.
- The walk's slabs are plain dressed blocks, and the fallen column is a copy of the standing ones.
- The barrel sponge's correction moved every barrel on the reef; the test room's picture of it is unchanged.
- The court's close pictures in `high/` and `ultra/` and the earlier pairs were taken at the old place. The court's own pieces are as they were; what stands behind them is not.
- No frame rate was measured, and no outside reviewer has seen any of this.

**Tests.** Seven new ones (`test/arrival.gtest.ts`): the start is on the fore-reef over a groove's sand between two spurs; it faces the arch, with the court more than 80 m off; the page begins where `arrival.ts` says; the groove has a floor a diver can follow from the arch to the gap; the court is 15 to 32 m from the gap on level ground of its own; the head of reef stands in the line of sight to the western column and clear of the walk; the walk runs from the steps down toward the gap. One older test was restated, because what it pinned was the thing changed: it said the court's ground was level 22 m from its middle; it now says level to the corners and the reef's own ground at 28 m.

### 5d. Task 4 as it stands: the court's pieces from documents

**What the reviewer asked (D04).** A kit of Nasrid pieces made from documents, beginning with one capital modelled accurately, one whole arch bay, one carved plaster panel and one muqarnas that is truly in three dimensions; fine detail may be carried by the surface, but real shape wherever it changes an outline or a shadow.

**The documents.** Two books of measured drawings, both long out of copyright, read as scans on the Internet Archive in the founder's browser. Nothing of them is in this repository: no picture, and no text beyond the few words quoted in the code's comments. They are drawings of the Alhambra made in the 1830s and of a copy built from them in 1854, not the building itself, and every measure below was read off an engraving on a screen, to two places.

- Owen Jones, *The Alhambra Court in the Crystal Palace* (London, 1854; Internet Archive `alhambracourtinc00jone`): p. 61, "Diaper over the entrance to the Court of the Lions"; pp. 61 to 62, the seven pieces of a muqarnas, with a plan and an elevation of them combined; p. 63, how the arcade of the Court of the Lions is built; pp. 69 to 71, its capitals, four drawn in elevation, and "Pierced Work of the Arches"; p. 72, an elevation of its side arcade.
- Jules Goury and Owen Jones, *Plans, Elevations, Sections, and Details of the Alhambra* (London, 1842 to 1845; Internet Archive `Planselevations1Gour`): the text to plate X (the Hall of the Bark), which gives the three figures in plan that every muqarnas prism stands on, and draws the pieces singly.

Their translations of the Alhambra's inscriptions were not used. DIVE cuts no writing on anything, so the bands of writing that run through the real plaster are absent here on purpose.

**What was built on 9 December 2026, and from what.**

- **The muqarnas** (`src/view/court/muqarnas.ts`). Jones: a muqarnas is prisms of plaster set upright and joined by their sides; each stands on a right-angled triangle, a rectangle or a triangle of 45 degrees, all with one short side; the lower end of each is cut by one and the same curve, so that any piece fits any other. The two cornices are now built so: every prism is a solid on one of those three figures, cut below by one curve, some to a stem and some to a hollow between two feet, with a round-headed recess in each face that looks out. Three rows on the far wall (a module of 14 cm, 0.83 m tall, standing 0.34 m out), two over the arcade (12 cm). What is DIVE's own: which pieces stand in each row. The rows are those of Jones's plan of a pendentive, carried along a wall; he draws no straight cornice. The rule that decides which pieces are stems and which hollows is DIVE's reading of his elevation.
- **The capital** (`capital.ts`). Measured on the second of Jones's four capitals, in diameters of the shaft: a ring 0.11 tall; a drum 0.97 tall, hardly wider than the shaft, with a flat ribbon bent round it in tall loops; a square block 0.85 tall and 1.45 wide that grows out of the drum with no ring between; a round moulding; a hollow moulding opening to 1.8; two and a half diameters in all. The capital is 0.49 m tall on a shaft of 19.6 cm (it was 0.58 m, with a block two diameters wide and a ring under it). On each face of the block are the parts his drawing shows: a pointed arch of lobes with a hatched cone in it, a scroll at each lower corner, a rosette in each upper corner. What is DIVE's own: the drawing of each leaf (his figures are small), and that every capital is the same one. Jones says they differ in their foliage.
- **The arch bay** (`court.ts`, `arcadeOver`). From his elevation of the side arcade, in heights of a column to the top of its capital: a side bay 0.63 from column to column, the arch's opening 0.40 and the pier 0.24; the middle bay 1.3; the arches springing 0.21 above the capitals; the whole 2.14 tall. With a column of 2.61 m the side bays are 1.65 m (they were 2.5 m) and the arcade is 5.6 m tall (it was 5.95). Seven columns stand where five did, and there are six bays; the bay at the east end is still down. The side arches are as he describes them: upright for a quarter of their width, then struck from two centres, so little pointed that they are only just not round; they rise 0.82 of their opening. Over each capital is a pier, and the pierced plaster stands in the spandrels between piers, set back in the wall's thickness, as he says it does. What is DIVE's own: the hollow bracket that carries a pier out over the opening, the plain band round each arch, the middle arch's exact line (he says only that it is struck from two centres), and the plain frieze.
- **The plaster** (`patterns.ts`). Two patterns replace the one figure that was repeated everywhere. On the far wall's panel and the arcade's piers, the diaper of his p. 61: pointed medallions in rows, a plain band round each ending in curls, the ground of one row cut deep and of the next cut in fine lines, and in each a flower, a hatched cone in a scalloped frame, two flowers, a bud in a cup and two scrolls. Over the arches, the pierced work of his p. 71: a net of a band of two lines in pointed, lobed meshes, and in each lozenge a hatched cone in a pointed frame, two ribbed half-leaves, a small lozenge, a four-leaved flower and two leaves at the foot, the ground cut through. Each part is drawn by DIVE after his plate; none is traced.

**Judged alone first.** The test room now shows four pieces of the court as it shows the corals: a column with its capital, one bay of the arcade whole, a length of wall with the carved panel, and a run of the cornice on a stub of wall (`room=court:capital` and so on). Each is built by the same code as in the court. The sixth picture, which for a coral is taken from above, is taken aslant for these, from where a diver sees masonry.

**Two faults the room showed, and their correction.** The first drawing of the diaper's bud (a leaf over a cup on a stem with two feet) read at arm's length as a small standing figure. It was redrawn as a bud in a crescent cup over two parted leaves, with no stem. The pierced work's two half-leaves met under the stem and read as one crescent; each now rises beside the stem with a notch in its back.

**What the pictures show** (`docs/gaming/evidence/dive/room/court-*.webp`, `court/`, and `pairs/pair-19` to `pair-23`, each pair the same viewpoint before and after): the cornice was folded facets with drops and is now tiers of cells with depth, a hollow under each and a recess in each face; the capital has its two parts, the looped drum and the square block, and holds at half a metre; the arcade is close-set slender columns under narrow stilted arches, with light through the spandrels; the wall's panel is a diaper and no longer the net that was also over the arches.

**What is still wrong.**

- Every piece is new and clean. Nothing here is broken, stained or grown over more than it was; that is task 8.
- The plaster's relief is carried by the surface alone: at a hand's breadth it is a flat face with shaded edges. The pierced work is cut through a slab with no thickness to its cut edges.
- The capital's carving is in two planes with soft edges and nothing undercut; its corner scrolls do not stand out from the block; all nine capitals are one. Jones records gold, blue and red on the capitals; none is shown.
- The muqarnas is a straight cornice only: no pendentive, no vault, no arch lined with it. Its feet end in points and its faces are plain.
- The paired columns that flank the middle arch in Jones's elevation are not built, and the tiles he says stand on the diagonal behind the pierced work are not built: the screen is one slab.
- The far wall's doorway and windows still have the lobed arch of DIVE's own drawing. The dado, the paving, the basin, the steps and the side walls are as they were.
- The two fallen columns are copies of the standing ones.
- The court has more to draw: 1.22 million triangles where it had 0.97 million, and one more texture of 2048 pixels. No frame rate was measured.
- The pictures in `high/` and `ultra/` and pairs 11 and 12 show the capitals and the cornice that these replace.
- No outside reviewer has seen any of this, and nobody has compared it with the building.

**Tests.** Eleven new ones. In `test/court.gtest.ts`: every prism stands on one of Jones's three figures with one module to its short side; each row is filled by its pieces with none over another, and joins the next along one line; every piece is cut by one curve, upright at its foot; the capital has his parts in his proportions; the columns are spaced as his side arcade is; a side arch is taller than a round one and only just pointed. In `test/room.gtest.ts`: the room names the four pieces, and for a piece the camera takes in the whole, comes square to its detail at an arm's length and a hand's, and looks at it aslant from below. One older test was restated, because what it pinned moved: the arrival's test named the end columns by their old places; it now reads them from the court's own list.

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

## 8. What this means for the pull request

The pull request for DIVE (https://github.com/amado2k5/islam-museum/pull/10028) was opened at the founder's word before this review arrived. It says that DIVE is a prototype whose look is not accepted; the review confirms that and does not change what the pull request claims. Work on the findings continues on the same branch. Whether to merge before the slice passes is the founder's decision, as before; DIVE stays unreleased either way, and the banner on the landing page stays off.

*Added 9 December 2026:* the pull request was merged from the founder's account on 9 December 2026 at 07:01 UTC, with tasks 1 to 3 in it. The merge is not an approval of the slice: the reviewer's decision above stands, DIVE is still a prototype that search engines are told not to index, and the banner is still off. Tasks 4 onward come to `main` in further pull requests from the same branch.

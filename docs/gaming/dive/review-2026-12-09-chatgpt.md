# DIVE: the second outside review, 9 December 2026, and what is done about it

The founder took the second review package to ChatGPT and brought its report back the same day. This is the record of that review: what it had before it, its verdict on each of the first review's thirteen findings, its nine new findings, its answers to the builder's questions, and the order of work that follows. It is written by the agent that builds DIVE (Claude Code, model `claude-fable-5-2`), so the columns headed "against the code" and "what is done" are the builder's reading, not the reviewer's.

**The reviewer's decision: not approved to widen. The work stays on the Rosette Reef slice.** None of the thirteen first findings is closed at the bar the reviewer holds (convincing underwater photography at scene distance, at a few metres and at arm's length). Two new blockers are added, both engineering: frame pacing while the reef is made, and the cost of what is drawn with no measured range of machines. Nothing in this record softens that.

The report is the founder's file (a Markdown document of 170 lines, `DIVE-second-independent-review-2026-12-09-adaptive-extreme-graphics.md`) and is not in git; it is restated here in this record's own words.

## 1. What was reviewed, and what was not

- The package made for it on 9 December 2026 (`review-2-brief-2026-12-09.md`): the stills of the slice as it stood at sea commit `10c5fc5020d`, the test-room pictures, the before-and-after pairs, the pictures of the card of controls, the five-minute recording (960 by 524, 30 frames a second) and the records beside them (`renderer-2026-12-09.md`, `assets-2026-12-09.md`, the first review's record).
- The reviewer says what it did not do: it did not run the page; it read the recording as sheets of frames five seconds apart and did not watch it at speed or hear its sound; it did not reproduce any measurement, test, build or licence check; it does not claim to have looked at every picture at full size. So its judgements of motion are provisional, and the performance numbers it quotes are the builder's own, repeated.
- It gives no score. Acceptance is by eye for the art and by evidence for the engineering.

## 2. The first review's thirteen findings, as the second reviewer now reads them

| | Verdict | What the reviewer still sees | What follows |
|---|---|---|---|
| D01 reef as trenches | answered in part; still a blocker | Real rock masses and the arch give enclosure, but the passage's walls are nearly parallel, its floor a smooth corridor of sand, the walls meet the sand in a clean line, and the rims repeat one lumpy form. | Package B: one stretch of reef made right at all three distances. |
| D02 coral forms | answered in part; still a blocker | The scans help greatly. They are tinted evenly, stand alone as specimens, have pale dry tips, and the brain coral repeats: skeletons set on rock, not living tissue. | Package B. |
| D03 animals | answered in part; still a blocker | Better turtle neck and fins, better fish outlines and ray. The shell is angular painted plates, the stripes are printed, the eyes are buttons, the fins thick, the manta smooth and black. Six fish were never rebuilt. | Package C: the green turtle, one surgeonfish and one schooling fish first. |
| D04 Nasrid craft | answered in part; still a blocker | Documented patterns and real geometry are a step. Capitals repeat exactly, the plaster is flat, scalloped edges and arch joints look extruded, the cornice reads as rows of recesses, the far wall as a decorated panel. | Package D: one bay made right in the test room before it is repeated. |
| D05 astrolabe | answered in part; still a blocker | A named instrument has replaced generic rings. Empty registers, drawn-looking lines, smooth edges, an artificial mottle and pointers and stars without a document make it visibly unfinished. | Package D, and the reviewer's answer in section 4. |
| D06 stage-set arrival | answered in part; still a blocker | Arriving among coral is far better. The court still shows as a flat facade in the middle, across a wide empty apron, for too long; the paved path, the hoard and the plain blue above it read as staging. | Package E, after the reef's assets are right. |
| D07 picture and shape disagree | answered in part; major | Cracks, pits and grain still read as painted or blurred. | Package B. |
| D08 court not of the reef | answered in part; major | Missing stars are flat cut-outs; the paving and the fountain are bare; crust and rubble do not join the masonry. | Package D (and new finding E05). |
| D09 grass and sand | **not answered** | Short repeated strips of grass; smooth sand; no ripple or rubble where rock meets sand. | Package B. |
| D10 the waves' light | answered in part; major | Less strong, but broad white smears still flatten the paving and the fountain. | Package E, and section 4. |
| D11 surface and shafts | answered in part; major | The window and the direction of light are better. Far off, the surface is still irregular white patches, and the shafts are straight bands in even blue. | Package E. |
| D12 material and lamp | answered in part; major | Metal and glaze are more themselves; stone, wet skin and tile are still stylised. Lamp shadows, the eye's adaptation and local reflections are unproven, and a daytime film cannot show the lamp. | Package E. |
| D13 motion | **not answered** as a test of motion | Strips of frames and counts of changed pixels show that things change, not how an animal moves. The large animals are not in the route's evidence. | Package C: uncut clips of each reworked animal, judged at speed. |

## 3. The new findings

| | Severity | What the reviewer found | Against the code | What is done |
|---|---|---|---|---|
| E01 | blocker | Making reef while swimming stalls the picture: 13 frames of a tenth of a second or more in five minutes on a very strong machine, 12 of them as the reef's count changed. Measure the processor, the graphics chip, uploads, disposal, shader compiling and generation apart; move generation off the frame; set budgets; prove no gaps or popping. Proposed gate on a named desktop: no hitch of 100 ms or more from making reef, 99 frames in 100 under 33.3 ms, 95 in 100 under 25 ms on the balanced setting. | True, and the builder's own record said so (`renderer-2026-12-09.md`, "The hitches"). `Reef.update` makes every rock and coral square that has come within reach in one frame each time the diver has gone five metres; the crust makes one square a frame, whole; and a coral square asks for the crust under it, which is then made on the spot. | Package A, begun at once: section 7. |
| E02 | blocker | What is drawn is dear (19.4 million triangles at `high`, 13.8 million at `balanced`), and only one machine has run it. Profile triangles by what they are; build levels of detail with hysteresis, culling, compressed textures, budgets for what is held; test a range of machines; fall back gracefully without WebGPU. Do not present touch-only phones as supported. | True. The numbers are the builder's. No machine but an M4 Max has run DIVE. | Package A. |
| E02a | the founder's requirement, carried by the review | Do not build to the weakest machine. Keep one world and one pipeline, with named settings from a flagship **Extreme** down to an economy setting and an honest fallback, and an **Auto** that picks and then adapts to the machine by what it measures, with hysteresis, without flicker, and never against a visitor's own choice without saying why. Extreme must look better, not only run. Low must not download Extreme's files. | The page has four fixed settings chosen by the address (`?q=`), no Auto, no way to change one from the page, and nothing that adapts. | Package A: section 7. |
| E03 | major | The coral scans are museum skeletons of species from different oceans (Caribbean *Acropora cervicornis* and *Diploria labyrinthiformis* beside Indo-Pacific kinds), set beside Red Sea fish. Say whether the reef is an imagined composite or one real region, and build a reference table by habitat and depth. Add no species until the present ones are right. | True as far as `assets-2026-12-09.md` records where each scan's specimen came from. DIVE's ocean is imagined (its sectors are the museum's subjects, not a coast), but nothing on the page says so of the reef's life. | Owed: a line on the page and in the records that the reef is an imagined composite, and the reference table. Not begun. |
| E04 | major | A metre-wide astrolabe on a plinth, a Nasrid-style court, a Yemeni instrument and an invented hoard could be read as an underwater find. Label the setting as imagined, the instrument as a reconstruction and enlarged, and the court as "in the manner of", on the card's first lines; verify the original's size; offer a life-size view; take the hoard out of the judged route or mark it plainly as fiction. | The astrolabe's card already says it is DIVE's reconstruction, enlarged to a metre, modelled on the Met's instrument; that sentence is in the card's body, not its first line. The court's card and the hoard carry no such line. | Owed, with package D. Whether the hoard stays is the founder's to say (he asked for it). |
| E05 | major | Edges are straight and sharp, modules repeat, fragments lie alone, coral sits on top of the basin and the wall. Age by cause (flow, silt, edges, exposure), not by removing tiles at random. | True of the pictures named. | Package D. |
| E06 | major | The card of controls is a sound beginning on a desktop. A narrow screen gives most of itself to the card, and a touch-only visitor cannot swim. Asks for: a kept preference, a timeout that can be changed or turned off and that waits while the keyboard is in the card, key remapping, real touch movement with up and down, a still or guided alternative, and tests with first-time visitors, screen readers and native speakers. | True. There are no touch controls at all. | Package F. |
| E07 | major | Movement, sound and comfort have been judged by no person. The four modest divers are owed. | True, and said in every record so far. | Package F; a person's judgement is the founder's or a tester's to give. |
| E08 | major | Publication and rights: nothing is live and must not be called so; each media item's source and licence is to be checked one by one; every picture is to be bound to its code commit, media manifest, setting, seed and route; missing media must fall back honestly. No agent deploys. | The asset record exists and is the builder's own, not a legal audit. Pictures name their commit; they do not yet name the media manifest's hash or the setting in one place. | Package F. No deploy, upload or change of status is made by an agent. |

## 4. The reviewer's answers to the builder's questions

- **The astrolabe.** The reviewer chooses the third of the three ways put to it: the Met's own photographs of the instrument as the evidence its surface is made from, squared up, with the light in them taken out and the geometry of rete and plates kept real; published and verified inscriptions where the photographs do not serve. Nothing invented. The way it is now (empty registers) is not acceptable as finished. It is to stay the same instrument, labelled as a Yemeni instrument in an imagined Nasrid setting. **New media needs the founder's word first** (section 8).
- **The waves' light on steep faces.** Turning it down there is a fair stop-gap and not physics. The right answer reads the light from the refracted ray, the face's own direction, depth and what stands in the way.
- **Tile loss.** Still reads as a pattern: star-shaped holes with no depth, no broken edge and no rubble beneath. Losses should follow cracks, weak mortar, corners and the silt line, with real fragments.
- **Reef heads against the walls.** Still read as set beside them. Join them with crust, silt and small growth from where they touch.
- **Motion.** The frames show few animals along the route. Counts of changed pixels are not to be offered as a measure of animation.
- **The card of controls.** Enough to begin on a desktop; ten seconds is acceptable only if the card is easily kept or brought back.

## 5. What the reviewer says to keep

The unscored, self-directed visit and DIVE's own identity; the route through reef mouth, arch, groove and opening to one court and one instrument; the scanned sources, the museum's records, the documented Nasrid forms, the one named astrolabe and the rule against invented writing; the test room, the three distances, matched before-and-after cameras, fixed seeds, the frame-time reports and the candid list of defects; the card of controls and seven languages; the separate build and deploy, no media in git, and deploys by the founder alone.

## 6. The order of work the review sets

The reviewer orders the work in six packages, and this record follows that order. Nothing outside the Rosette Reef slice is touched until the slice is approved.

| Package | What it is | Where it stands on 9 December 2026 |
|---|---|---|
| A | Frame pacing while the reef is made (E01); the graphics levels, Auto and a flagship Extreme (E02a); the first profile of what is drawn (E02); reference boards for the reef, the animals and the court | E01 and E02a are built and measured on one machine (section 7), and were put to the reviewer again the same day (`review-3-brief-2026-12-09.md`). The profile exists; its largest item is not yet acted on. The reference boards are not made. |
| B | One stretch of living reef made right at scene distance, at a few metres and at arm's length: wall and floor that are not a corridor, the join of rock and sand, living tissue on the scans, grass and sand (D01, D02, D07, D09, E03) | not begun |
| C | The hero animals: the green turtle, one surgeonfish and one schooling fish first, each shown in uncut clips judged at speed (D03, D13) | not begun |
| D | The court and its instrument: one bay made right in the test room before it is repeated, damage by cause, the astrolabe from the Met's photographs (D04, D05, D08, E04, E05) | not begun; the astrolabe waits on the founder's word about new media (section 8) |
| E | Water, optics, materials and the arrival (D06, D10, D11, D12) | not begun |
| F | Controls, accessibility, touch, movement and sound judged by people, the four modest divers, rights and provenance (E06, E07, E08) | not begun |

The reviewer also says what the next package it is given must hold: matched pictures and clips at each graphics level, frame times by device, traces of Auto adapting, the benchmark route repeated exactly, a walk-through operated by a person, and an index of every finding with where it stands. Section 7 says which of those now exist.

## 7. Package A as it stands on 9 December 2026

Package A is engineering, and it changes no art: the reef, the corals, the animals, the court and the water are what the reviewer saw. It was built and measured on one machine on that day, and the brief for a third review was written the same day (`review-3-brief-2026-12-09.md`). None of it is called closed here; that is the reviewer's to say.

### 7a. Frame pacing while the reef is made (E01)

**What was wrong.** `renderer-2026-12-09.md` ("The hitches") had it: as the diver swam, every square of rock and coral that had come within reach was made whole inside one frame, the reef's own rock (the crust) was cut a square to a frame, and a square of coral asked for the crust under it, which was then cut on the spot. The seabed's squares were shaped on the frame too.

**What is built.**

- The crust's squares are cut by Web Workers, as many as the machine has threads to spare and three at the most, and the seabed's squares by a worker of their own (`src/view/reef/crust.worker.ts`, `src/view/floor.worker.ts`; the arithmetic they share with the page is in `crust-field.ts`, `floor-field.ts` and `noise.ts`). A browser that cannot start a worker makes them on the page, as before.
- A square of coral is grown a slice at a time, for at most three milliseconds of any frame, and waits for the crust under it instead of having it cut on the spot. Rock is set down one square at a time.
- What the diver will need is planned fourteen metres before it comes within reach, nearest first, so the making is done while it is still out of sight.
- What the reef needs of the graphics chip (its shapes, pictures and the programs that shade them) is made ready before the first frame, so the first sight of a new kind of coral does not stop the picture.
- The page keeps an account of its frames (`src/view/pace.ts`): how long each took, how long each kind of work took in it, and every frame of 50 ms or more with what the page was doing. The recorder writes it into its report, and the page shows it to the builder with `?diag`.
- Tests hold that rock, seabed and coral made off the frame are the same as made on it, and that none of the seabed or the crust is made on the page's thread while the diver swims (`test/pace.gtest.ts`).

**What was measured.** The five-minute review route (the same written route as the recording of the second review), swum by the written pilot at High with nothing governed, in a window of 1600 by 1024 CSS pixels at one device pixel each, on the one machine (section 7d), before the work and after it; the route at Balanced; and a stress route written to be worse than any visitor (towed along and across the reef at 6.5 m a second, turned about, and set down three times in a place never seen).

| Run | The machine's load before; after | Frames | Frames a second | Median, ms | 95th | 99th | Worst | Over 33 ms | Over 50 ms | Over 100 ms |
|---|---|---|---|---|---|---|---|---|---|---|
| Review route at High, before the work | 8.9, 15.4, 21.7; 8.4, 10.9, 17.7 | 20,975 | 69.9 | 16.6 | 17.4 | 24.9 | 383.3 | 88 | 40 | 12 |
| Review route at High, after | 7.7, 10.4, 11.4; 10.0, 8.5, 10.0 | 20,334 | 67.8 | 16.6 | 18.7 | 25.1 | 34.3 | 4 | 0 | 0 |
| Review route at High, after, swum a second time | 9.4, 7.3, 7.6; 4.4, 5.3, 6.6 | 21,915 | 73.0 | 16.6 | 17.0 | 22.2 | 30.0 | 0 | 0 | 0 |
| Review route at Balanced, after | 7.2, 7.9, 9.5; 6.6, 6.3, 8.2 | 23,650 | 78.8 | 15.8 | 16.9 | 17.6 | 41.6 | 1 | 0 | 0 |
| Stress route at High, after (175 seconds) | 14.5, 9.8, 10.5; 6.4, 7.8, 9.5 | 11,240 | 64.2 | 16.6 | 25.0 | 25.1 | 34.3 | 5 | 0 | 0 |

The reports are `docs/gaming/evidence/dive/levels/pacing/<run>/recording.json`. The film was off for these runs: recording a film costs frames.

What the page's own account says of the making, along the review route at High:

| Work on the page's thread | Before: frames it was in; each, ms; worst | After: frames it was in; each, ms; worst |
|---|---|---|
| The reef's rock cut (the crust) | 72; 33.1; 56.3 | none: made by the workers |
| The crust cut on the spot for a square of coral | 9; 43.8; 103.2 | none: the coral waits for it |
| Coral grown | 13; 117.2; 257.9 | 383; 3.1; 3.9 |
| Rock set down | 18; 1.8; 4.1 | 31; 2.1; 5.6 |
| The finenesses dealt again as the diver moves | 197; 4.9; 11.0 | 214; 4.9; 10.5 |

- Before, the 47 frames of 50 ms or more that the account wrote down were put to the crust being cut (35), coral being grown (10) and the draw (2). After, there was none to write down, on the review route or the stress route.
- **The one piece of making that is still done whole in a frame is the dealing of finenesses**: each time the diver has gone a metre and a half every colony within reach is given its shape again, and every rock each two and a half metres, in about 5 ms and up to 11 ms (12 ms on the stress route). It fits in a frame on this machine. It is the next thing to take off the frame, and on a slower processor it would be the first hitch.
- **After a diver is set down in a place never seen** (the stress route does it; no visitor can), the reef there is not whole at once: it is made over the frames that follow, and how many seconds that took was not measured. The reef counts the times it planned and found a square already within reach that was not yet whole (`atEnd.reef.late`): once in 33 plannings on the review route, both times it was swum, and on the stress route four times in 146 for coral and three for rock, the worst each time being the square the diver stood in. Those are the counts that the start and the stress route's three jumps would give. That none came as the diver swam is the builder's reading of the counts; each planning was not looked at.
- **The draw itself takes about 11 to 12 ms of the page's thread in every frame, at High and at Balanced alike** (11.9 and 11.0 ms; 11.4 before the work), and the animals another 2 ms at High. That is why this machine, whose screen shows 120 frames a second, draws the route at between 60 and 80: a frame cannot be finished inside one tick of the screen. Whether those 11 ms are the renderer's own work on the page's thread or the page waiting for the graphics chip was not found out, and it matters: it decides what would make DIVE faster. It is owed (section 7f).

**Read against the gates the builder set itself** (no frame of 100 ms or more that comes of making the reef; the 99th percentile under 33.3 ms; at Balanced the 95th under 25 ms): all three are met on this machine. Along the review route no frame was over 50 ms at High or at Balanced, the 99th percentile was 25.1 ms at High and 17.6 ms at Balanced, and the 95th at Balanced was 16.9 ms. That is one machine, a fast one.

**The route repeated.** The route is written down (`tools/route.ts`) and swum by a written pilot that presses the page's own keys, so it can be swum again. It was swum twice at High on 9 December 2026, half an hour apart. The pilot passed all 64 of its marks in both; at no mark did the two runs differ by more than 0.32 s or 0.03 m, and at the fifth minute they ended 3 cm apart. The page drew 18,455,805 triangles at the end of the one and 18,456,295 at the end of the other. The frames were not the same, because the machine was not: the second run, on a quieter machine, had 73.0 frames a second against 67.8, a 99th percentile of 22.2 ms against 25.1, and no frame over 33 ms against four. So the route repeats to a third of a second, and the frame times repeat as far as the machine's other work lets them. "Exactly" is not claimed: the pilot steers by where the page says the diver is, and a frame that comes a little later moves the diver a little differently.

### 7b. The graphics levels, Auto and Extreme (E02a)

`graphics-levels.md` is the record of this and is not repeated here. In short:

- **Five levels, one sea**: Extreme, Ultra, High, Balanced, Low. The tables hold measures of drawing only. The ground, the seeds, where every rock and colony stands, what stops a diver, the records and the route are the same at every level, and the evidence tool checks it in the running page: 272 rocks and 20,926 colonies stand within 40 m of one place at every level, and the sum over where each stands and its size is the same at all five (`791b9a0f`).
- **Extreme is new** and is more than Ultra in what is drawn (finer shapes kept 1.6 times as far, reef to 95 m, the sun's shadows and the waves' light at four times the texels, 64 steps in the shafts, the court's stone and tile at four times the texels). **Low is changed**: it drew no reef, and now draws the same reef from lighter files.
- **Auto** is the default. It starts a device by rule and by what the device did on earlier visits, then keeps the picture smooth by measured frame time with three levers that need nothing built again, on a ladder of eight rungs, slowly and without swinging. It never changes the level itself during a sitting: it says so on the page, with a button, and the visitor decides.
- **A level chosen by hand stands exactly.** Nothing of it is governed. The one case in which something other than the visitor's choice is drawn is safe recovery, after two starts that never reached a picture; the page says so and offers the way back.
- **A card of settings** in seven languages, worked by keyboard or pointer; settings kept on the device only.
- **Nothing is sent anywhere.** No telemetry was added. The page does not read the graphics chip's name and builds no identifier.

**What was measured** is in `graphics-levels.md` section 6: each level's start, what it fetches, what it draws, its frames standing before the court, and two traces of Auto.

### 7c. The profile of what is drawn (E02)

The evidence tool counts what stands in the sea by what it is (`levels.json`, `inTheSeaBeforeTheCourt`). Standing before the court, High holds 15.4 million triangles ready to be drawn, and 9.5 million of them, 62%, are coral at its coarsest shape, far off: by the count, some tens of thousands of colonies of about 180 triangles each, a few pixels apiece. It is the same share at Ultra and at Extreme (19.3 of 30.8 million) and nearly half at Balanced and Low. After it come the court (1.2 million), rock at its second and third shapes (1.1 million each), nearer coral, the seabed and the crust; the animals, the hoard, the sea's surface and the specks are small beside these. **Far coral is the largest single weight in the sea at every level.** The table is in `graphics-levels.md`, section 6c.

**Acted on:** Low no longer fetches the finest shapes or the large photographs of the ground and the rock (27.8 MB of photographs and scans against 77.3 MB at High). **Not acted on:** the far coral, which needs a fifth, coarser shape in the media pack; the coral's photographs, which exist at 2,048 pixels only. Both are a change to the pack and wait on the founder's upload (`graphics-levels.md`, section 8).

### 7d. What all of it was measured on

One machine: a MacBook Pro with an Apple M4 Max (16 threads, 128 GB) and a screen that shows 120 frames a second. Chrome, WebGPU over Metal. It was never quiet: other sessions' work ran on it throughout, and each report carries the machine's load averages at its start and end. The page was served by the development server, so the seconds to the first picture are not a release's. **No other machine, no other browser and no hand-held device has run any of this.**

### 7e. What the reviewer asked the next package to hold, and what exists

| Asked for | Exists? |
|---|---|
| Matched pictures at each graphics level | Yes: five views at each of the five levels from the same place at the same moment of the page's clock, at one device pixel to a CSS pixel and at two (`docs/gaming/evidence/dive/levels/`, and whole in the pack). |
| Clips at each graphics level | Yes: 36 seconds, uncut, of the same written route at each level (in the pack; films are not kept in git). They show the look in motion and are not frame-time evidence. |
| Frame times by device | One device only. |
| Traces of Auto adapting | Two, second by second, of ninety seconds each (`levels.json`, `auto`). On the one machine. |
| The benchmark route repeated exactly | The review route was swum twice at High by the written pilot; section 7a says how nearly the two runs agree. |
| A walk-through operated by a person | No. |
| An index of every finding with where it stands | In the brief (`review-3-brief-2026-12-09.md`). |

### 7f. What is wrong or unproven in Package A, by the builder's own account

1. **One machine, and a fast one.** Every number is a MacBook Pro with an M4 Max, in Chrome, with other work running on it. Nothing is known of a Windows or Linux machine, a graphics chip built into a processor, an older laptop, a tablet or a phone. What Auto does there is what its rules say and what its tests check against a made-up screen. This is the largest hole in Package A and the builder cannot fill it.
2. **Extreme does not hold sixty frames a second on that machine.** It stands at 40.7 frames a second before the court in a window of 1920 by 1080 at one device pixel, and at 34.6 on a screen of two device pixels. Whether a flagship level that the machine it was built on cannot hold is a flagship, or only a heavier Ultra, is for the reviewer to say. Nearly two thirds of the triangles it adds to Ultra are far coral that is a few pixels a colony.
3. **Extreme's step up is modest in a still.** It has finer shapes farther, more reef, sharper shadows and sharper light from the waves. It has no ambient occlusion, no finer photographs and no better water, light or material than Ultra, because none of those was worked. The side-by-side sheets show how much is seen; the builder's own reading is that the difference from Ultra is plain in the reach of the reef and in the shadows' edges and small elsewhere.
4. **The largest weight in the sea is not acted on.** Coral at its coarsest shape is 62% of the triangles standing at Extreme, Ultra and High and nearly half at Balanced and Low. It needs a fifth shape in the media pack, which goes with the founder's upload.
5. **Where the time goes was not found out.** The page's account shows the draw taking 11 to 12 ms of the page's thread in every frame, at High and at Balanced alike. Whether that is the renderer's own work or the page waiting on the graphics chip is not known. From level to level the frames follow the count of triangles; at one device pixel they did not follow the count of pixels (half the pixels took as long); at two device pixels they did (Ultra fell from about 70 frames a second to 45). No timing was read from the graphics chip itself.
6. **Auto's signal is rounded by the screen.** A page sees only whole ticks: on this screen a frame is 8.3, 16.7, 25 or 33 ms and nothing between. So Auto cannot tell a sea that is just too heavy from one far too heavy, and can only find out whether a rung may be given back by trying it.
7. **On this machine Auto's levers did little.** From Extreme, and at High when asked for the 120 frames this screen shows, it went down its whole ladder and the frames changed by less than a millisecond; the ladder was then given back, as its rule says. What a visitor saw meanwhile was a picture made coarser by steps for about twenty seconds, held coarse for twenty more, and then put back: three quarters of a minute of a changing picture, for nothing. A start at the right level is the better answer, and that rests on the rule of where a device starts, which has met one device.
8. **Auto starts a machine it knows nothing about at High**, whatever the machine. On a weak machine that is a slow first minute before the page says a lower level is needed; the rule reads only the count of processor threads, the browser's rounded memory figure and whether the pointer is a finger, on purpose (no fingerprinting), and that is little to go by.
9. **Low is lighter to fetch, not yet light to draw.** It still draws 9.3 million triangles in the court's view, and 13.7 MB of coral photographs at 2,048 pixels that it should not need. Its coral at arm's length is a thousand-triangle lump. It has never been on a phone, where the page also has no touch controls (E06), so "Low for a hand-held device" is a rule and not an experience.
10. **The start is long**: 11.5 seconds at Low to 24.5 at Extreme on this machine from its own disk, with the development server. Nothing was done about it and it was not profiled. A release's start over a network was not measured.
11. **The dealing of finenesses is still done whole in one frame** (about 5 ms, up to 12), every metre and a half the diver swims. It fits on this machine. On a slower processor it is the next hitch.
12. **A diver set down in a place never seen** (only the tools do this) finds the reef there made over the following frames, and how long that takes was not measured.
13. **Without WebGPU**: seen only as Chrome with WebGPU set aside, on this machine. There the picture at Low matched the picture through WebGPU, from two places. No browser that truly lacks WebGPU has opened DIVE and no frame times were taken through WebGL 2.
14. **The card of settings** was worked by a script and photographed in English and Arabic. Nobody was watched using it; it was not tried with a screen reader; it has no touch layout.
15. **Diagnostics are on the builder's machine only and nothing is sent anywhere**, as the review asked. It also means there will be no knowledge of how DIVE runs for visitors unless the founder approves some way of learning it.
16. **The reference boards** for the reef, the animals and the court, which the reviewer put in Package A, are not made.
17. **The clips at each level are films**, and recording a film costs frames (the recorder's own report beside each clip shows it). They show the look of a level in motion; they do not show its smoothness.

### 7g. After the pack: where the draw's time went (later on 9 December 2026)

The pack and sections 7a to 7f are of the code as Package A was merged. Later the same day the builder took the page's thread apart with Chrome's profiler (`tools/profile.ts`) and found the 11 to 12 ms of "draw" in every frame: the page was sending the whole reef's placing to the graphics chip on every render, because the buffers that hold it carried a mark that the renderer takes to mean "send again every time". They change only when the diver has moved. The mark was taken off; the picture is the same to the pixel in twelve of fifteen pictures compared and in the other three between 10 and 31 pixels of about two million differ, by ten parts in 255 at most. `graphics-levels.md`, section 9, has all of it with the measurements; the reports are in `docs/gaming/evidence/dive/levels/after-buffers/`. In short, on the one machine, which was busier than for 7a:

- The page's work in a frame at High fell from 16.3 ms to 6.4 ms, and its thread, which was never idle, is now idle six tenths of the time.
- The review route at High: 81.9 frames a second (67.8 and 73.0 before), the median frame 9.1 ms (16.6 before). At Balanced: 112.5 (78.8 before). The stress route at High: 83.6 (64.2 before). No frame of 50 ms or more in any of them.
- Standing before the court, Low now draws every tick of the screen (120 a second) and Balanced 106; High, Ultra and Extreme did not clearly gain, most likely because there the graphics chip is the limit (suspected, not shown: corrected after the fourth outside review).

It changes these items of 7f:

- **Item 5** (where the time goes): answered for the page's thread. The graphics chip's own time is still not read.
- **Item 7** (Auto's levers did little): no longer so on this machine. Traced again, Auto from Extreme went down six rungs and held sixty frames a second for the rest of the ninety seconds; at High asked for the screen's 120 it reached about 8.4 ms a frame. Before, it had gone down the whole ladder for nothing.
- **Item 2** (Extreme does not hold sixty): still true of Extreme drawn whole (47 frames a second standing before the court). Under Auto it now holds sixty by drawing six tenths of the pixels each way. Whether that is better to look at than Ultra drawn whole has not been judged.
- **Item 4** (the far coral): an earlier wording said it was now shown that the count of triangles holds the three upper levels. The fourth outside review rejected that, rightly: it is suspected, and section 10 of `graphics-levels.md` is the first controlled trial.
- **Item 9** (Low): it draws every tick of this screen now. The rest of the item stands.
- **Item 11** (the dealing of finenesses in one frame): stands, and is now a larger share of what is left.

A note of this was put into the pack after it was made (`ADDENDUM-after-the-pack.md`).

## 8. For the founder

Nothing was deployed, uploaded, downloaded or bought for this work by an agent. The founder released DIVE to its own address himself and, on 9 December 2026, asked that the landing page's banner show with the website's next build and deploy: it was switched on that day in a pull request of its own (`DIVE_IS_LIVE = true`; `release-and-deploy.md` section 6 has what DIVE's address answered on that day, and that its media pack was not there). These are his to say:

1. **The astrolabe's surface from the Met's own photographs.** The reviewer chose this way of the three put to it. It means fetching the Metropolitan Museum's photographs of the instrument and putting pieces made from them into DIVE's media pack, which is new media: not begun without his word.
2. **Whether the hoard stays in the judged route.** The reviewer reads it as staging and asks that it be taken out of the judged route or marked provisional (E04). It was his own addition, so it is not moved without him.
3. **What the reef is said to be.** The scans are of species from more than one ocean (E03). The builder's proposal is to call the reef what it is, an imagined reef composed from museum scans, on the page itself, and to keep a table of each species' real range beside the asset record; the other way is to rebuild it as one real region, which means replacing scans. Until he says, nothing on the page claims a region.
4. **Machines and people.** The levels and Auto have run on one machine. A range of devices (a Windows machine with a dedicated graphics card, a laptop with integrated graphics, an older machine, a tablet and a phone) and people to judge movement, sound, comfort and the controls are needed before the review's hardware and human findings (E02, E06, E07) can be closed. The builder cannot supply either.
5. **Every deploy and the media upload**, as before (`release-and-deploy.md` section 4). On 9 December 2026 DIVE's production address answered and its media pack did not, so until "Upload DIVE's media" has run for production a visitor who follows the banner finds the sea, its light and the court on bare sand, and no reef.


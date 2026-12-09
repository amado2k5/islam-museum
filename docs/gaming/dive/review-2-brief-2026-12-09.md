# DIVE: the brief of the second outside review (9 December 2026)

Task 10 of the order of work in `review-2026-12-08-chatgpt.md`: an acceptance test by an outside reviewer. This file is what the reviewer is given and asked. It is not the review, and it approves nothing. DIVE was **not approved** on 8 December 2026 and stays so until an outside reviewer says otherwise; the session that built it does not review its own work in the reviewer's place.

## 1. How the review is run

- The founder takes the pack to the reviewer (the first review was ChatGPT's, and he carried it). The prompt in section 3 is given as it is written, with the pack's files.
- The answer is recorded as the first was: a new file beside `review-2026-12-08-chatgpt.md` with each finding, the builder's reading of it, and the order of work that follows. The reviewer's own files are not committed.
- Until then the builder's own list of what is still wrong stands (the last column of the table in section 3, and sections 5a to 5i of the record), and work goes on from it.

## 2. The pack

The pack is pictures and a film, and media are not kept in git. It was made on the build machine on 9 December 2026 and lies in the founder's Downloads folder as `dive-second-review-2026-12-09/`, with two archives of it beside it. The recording is of the page as it is at commit `5a27dd7b843`, which has the card of controls the founder asked for that day; the still pictures of `as-it-stands/` were taken earlier the same day at commit `10c5fc5020d`, and the commits between the two change nothing in the sea (they add the recorder, this brief and the card). A first recording, made before the card, was replaced by this one. What it holds:

| Folder | What | Where it comes from |
|---|---|---|
| `00-READ-THIS-FIRST.md` | the prompt of section 3 | this file |
| `recording/` | the five-minute recording in two sizes (349 MB and 79 MB), a frame of it every five seconds on three sheets, and the tool's report | `gaming/games/dive/tools/record.ts`; the report and the sheets are also in `docs/gaming/evidence/dive/recording/` |
| `as-it-stands/` | 63 pictures of the slice today, 1600 by 900, with the tool's report | `gaming/games/dive/tools/shot.ts`; the report is also `docs/gaming/evidence/dive/recording/as-it-stands.json`. The pictures themselves are not in git |
| `before-and-after/` | the 62 pairs | `docs/gaming/evidence/dive/pairs/` |
| `evidence/` | arrival, geology, animals, court, room, motion, controls | `docs/gaming/evidence/dive/` |
| `documents/` | the record of the first review, the asset list, the renderer's report, the README | `docs/gaming/dive/` |

The recording as swum, by the tool's own clock:

| From | To | Part of the route | Frames a second | Worst frame, ms |
|---|---|---|---|---|
| 0:00 | 0:09 | at the surface | 56.3 | 58.3 |
| 0:09 | 0:20 | under the surface | 64.7 | 58.4 |
| 0:20 | 0:39 | the descent | 56.3 | 58.5 |
| 0:39 | 0:58 | the reef, to the arch | 54.2 | 366.6 |
| 0:58 | 1:43 | the passage | 56.3 | 351 |
| 1:43 | 2:06 | the gap: the court first seen | 47.3 | 291.7 |
| 2:06 | 2:19 | before the court | 46.3 | 66.8 |
| 2:19 | 2:33 | under the arcade | 52.1 | 124.7 |
| 2:33 | 2:54 | in the court | 49 | 150.1 |
| 2:54 | 3:09 | the tiled wall at arm's length | 54.7 | 66.7 |
| 3:09 | 3:45 | the astrolabe | 54.6 | 59.2 |
| 3:45 | 4:25 | free swimming | 47.8 | 133.3 |
| 4:25 | 4:39 | the court from above | 50.1 | 208.7 |
| 4:39 | 5:00 | up to the light | 70.3 | 66.6 |

## 3. The prompt

**To the reviewer.**

You are asked for an outside, critical review of DIVE, of the kind the art director of a studio known for realistic underwater worlds would give. An earlier state was reviewed on 8 December 2026 and was not approved: six blockers (D01 to D06) and seven major findings (D07 to D13), restated in the table below, so that you need nothing from that review to do this one. This is the second review. It asks one question: **may the slice now be widened to the rest of the ocean, or not yet?**

**What DIVE is.** A world under the sea that runs in a web browser (WebGPU), part of islam.museum, a free museum of Islam's history and culture on the web. A visitor swims through a reef and comes on things made after the museum's records. It is an immersive experience and not a game: there is no score and no task. It is a prototype and is not public. One part of it is under review, the vertical slice: a visitor arrives at the mouth of a groove on a fore-reef, swims under an arch of reef rock and along the groove, comes out on the reef flat, and finds a ruined court in the Nasrid manner with one instrument in it, an astrolabe. Everything outside that slice is out of scope.

**The bar.** The founder's: a sea that could be taken for a photograph, judged at three distances (across the scene, a few metres, arm's length). In his words: "If something only looks acceptable from far away, it is not finished." Judge what you are shown and nothing else. Give no numerical scores. Where you cannot judge something from this material, say so: nothing is approved by not being mentioned.

**What you are given.**

- `recording/`: one uncut recording of five minutes with sound, 1600 by 874, of the route surface, descent, reef, passage, court, astrolabe, free swimming (`dive-five-minutes.mp4`; `dive-five-minutes-960.mp4` is the same film at 960 by 524, for where a file's size is limited). `frames-1.jpg` to `frames-3.jpg` show one frame of it every five seconds with its time, for a reader who cannot play a film. `recording.json` is the tool's own report: the machine, the route as swum, the frame times.
- `as-it-stands/`: 63 still pictures of the slice as it is today, 1600 by 900, every one taken from the running page on 9 December 2026 with the sea's code as it is at commit `10c5fc5020d`, with the writing over the sea switched off; that was before the card of controls was added, and nothing in the sea has changed since. `report.json` gives each picture's place and what the page was drawing. The pictures named `coral-…` and `animal-…` were taken by a tool that goes and stands beside the nearest one of a kind, and some of them frame their subject badly; `evidence/room/` shows each kind alone.
- `before-and-after/`: 62 pairs, each a picture from before a piece of work beside one from after it, from the same place. A pair shows the state on the day that work was done; later work may have changed the same view again, and `as-it-stands/` is the present.
- `evidence/`: the pictures the work was judged by as it went: the arrival, the reef's rock, the animals in the sea, the court, the test room (every coral kind, every animal and the court's pieces each alone under a plain light), strips of frames in motion, and `evidence/controls/`: the card of controls as a visitor first sees it, in English, Arabic, Urdu and French and on a narrow screen, with the report of the 44 checks it was put through in the running page.
- `documents/`: the builder's record of the first review and of each task since (`review-2026-12-08-chatgpt.md`), the list of every asset with its source and licence (`assets-2026-12-09.md`), the renderer's report (`renderer-2026-12-09.md`) and the project's own description (`README.md`).

**What was done since 8 December, and what the builder already knows is wrong.** Every task is in a first form. The last column is the builder's own list; do not take it as complete, and say where you disagree, in either direction.

| Finding of 8 December | What was done | Where to look | The builder's own "still wrong" |
|---|---|---|---|
| **D01** (blocker). The reef's channels are trenches cut in a mesh | The fore-reef's walls and rims were rebuilt as a body of rock with lumps, shelves and hollows | `before-and-after/pair-14` to `pair-17`; `evidence/geology/`; `as-it-stands/slice-groove`, `slice-channel`, `slice-forereef`; recording 0:39 to 1:43 | The photograph on the rock is soft at arm's length. The backs of the spurs are still one height at each point. A straight rim still reads as a ridge laid along an edge. The sand meets the foot of a wall in too clean a line |
| **D02** (blocker). Some colonies convince (the scans); those made by rule are balloons, grapes, folded paper and wire | Every kind was photographed alone; five of the eight kinds grown by rule were taken out; five scans that stood like museum specimens were stood as they grew | `before-and-after/pair-08` to `pair-10`; `evidence/room/` (one picture a kind); `as-it-stands/coral-*` | A scan's skin is one wash of colour with no living tissue. The reef has no table coral. A sea fan's branches end in triangles. The barrel sponge's skin is clay at arm's length. Single specimens repeat in clusters |
| **D03** (blocker). Fish and turtle are illustrated toys | The turtle, the surgeonfish and the manta were rebuilt from the animal's anatomy; every fish's fins got their rays in relief | `before-and-after/pair-24` to `pair-32`; `evidence/animals/`; `evidence/room/animal-*`; `as-it-stands/animal-*` | Six of the seven fish were not rebuilt. None of the three rebuilt animals holds at the nearest distance. A school is one model in one pose. No animal was compared with a specimen |
| **D04** (blocker). The court is Nasrid in outline and not in craft | The capital, the arcade, the carved and the pierced plaster and the muqarnas were rebuilt from Owen Jones's measured drawings of the Alhambra | `before-and-after/pair-19` to `pair-23`; `evidence/court/01` to `07`; `evidence/room/court-*`; `as-it-stands/court-*`, `slice-capital`, `slice-cornice`; recording 2:06 to 2:54 | The plaster's relief is in the surface only. All the capitals are one. The muqarnas is a straight cornice and nothing else. The far wall's doorway and windows are still DIVE's own drawing |
| **D05** (blocker). The astrolabe is clean extruded brass with a generic grid | It is now a reconstruction, enlarged to a metre, of the Metropolitan Museum of Art's astrolabe of ʿUmar ibn Yusuf (91.1.535a–h), laid out from the Met's measures and photographs | `before-and-after/pair-33` to `pair-36`, `pair-53`, `pair-54`; `evidence/court/08` to `12`; `evidence/room/court-astrolabe`, `court-astrolabe-open`; `as-it-stands/astrolabe-*`; recording 3:09 to 3:45 | Nothing is written on it, so its registers are rows of empty boxes. Its tarnish reads as stains at a hand's breadth. The pointers' shapes and thirteen of its nineteen stars are DIVE's own |
| **D06** (blocker). The arrival is a facade in the middle with empty sand before it: a stage set | A visit now begins among corals at the mouth of a groove; the court was moved to where the groove opens and is found beyond a head of reef | `before-and-after/pair-18`; `evidence/arrival/`; `as-it-stands/slice-arrival`, `slice-arch`, `slice-found`, `slice-gap`, `slice-way`, `slice-front`; recording 0:20 to 2:06 | No animal is in the foreground. The upper half of the view is plain water. About five metres of bare sand lie between the gap and the head of reef. The court is partly hidden, not gradually revealed |
| **D07** (major). Rock photographs promise cracks and pebbles the shape does not have | The rock is now a shape of its own (D01), with a grain of its own at arm's length | `before-and-after/pair-07`; `evidence/geology/groove-wall-close`; recording, the stop at the wall in the passage | Still soft at arm's length |
| **D08** (major). The court is too clean and does not belong to the reef | Reef rock stands against the outside of its walls; the tile has lost pieces; silt and crust lie on what is left; the walls' backs are grown over; sand and fallen pieces lie at the walls' feet | `before-and-after/pair-45` to `pair-55`; `evidence/court/13`, `14`; `as-it-stands/court-dado-arm`, `court-dado-close`, `court-floor`, `court-flank`, `court-broken-end`; recording 2:33 to 3:09 | The middle of the paving is bare. A gap in the tile is flat, with no depth and no fallen tile below it. Growth on a wall is paint with no relief. Rock meets wall in a hard line |
| **D09** (major). Sea grass is broad flat strips; sand lacks relief and debris | Not worked | `as-it-stands/slice-meadow` | As found |
| **D10** (major). The waves' light is too strong and too broad, and stretches into stripes on steep faces | It is softer and fades faster with depth, and is weakened on faces that lie along the sun's ray | `before-and-after/pair-60` to `pair-62`; `as-it-stands/slice-court`, `court-aslant`; the floor throughout the recording | It is as broad as it was. The rule for steep faces is a choice that goes against the geometry |
| **D11** (major). The underside of the surface has bright blots like a texture; some shafts are banded | The smallest ripples now soften the window's edge and the cloud seen through it; a shaft stands where the longer waves gather the light | `before-and-after/pair-56` to `pair-59`; `as-it-stands/just-under-up`, `snell-window`, `slice-up-sun`; recording 0:09 to 0:20 and 4:39 to 5:00 | The blots are softer and not gone. A shaft is still an even straight beam |
| **D12** (major). Surfaces all scatter light alike; the lamp is a broad wash | The lamp was rebuilt; metal and glaze mirror what is about them under water; silver skin is a mirror | `before-and-after/pair-37` to `pair-44`; `evidence/room/court-materials`, `court-metals` | The lamp casts no shadow. The eye closes at once and not over time. A mirror shows the sea and not the court beside it. The lamp is off by day in the shallows, so the recording does not show it |
| **D13** (major). The animals move, but natural motion is not shown | Not worked, except the turtle's stroke. The recording is the first evidence in real time | recording 3:45 to 4:25 and wherever an animal passes; `evidence/motion/` | Expected: not answered |

**New since the first review, at the founder's word: the page tells a visitor its controls.** As the sea first shows, a card opens under the bar at the top: which keys swim forward and back, to either side, float up and dive down, that Shift held swims faster, and that the mouse held and dragged looks around. It stays ten seconds and closes by itself (it waits while a pointer is moved over it). A "?" button stays in the bar: it opens the card again for as long as the reader wants it, and the card carries the way back to the museum. `evidence/controls/controls-first-en.jpg` is the page as a visitor first sees it and `controls-gone-en.jpg` the same page after the card has closed. In the recording the card is open from 0 s to 9.02 s, while the diver waits at the surface: the script opened it with the page's own key (H) as it began and closed it as the diver went under, in place of its opening by itself, because how long the capture takes to begin is not the same twice. It is written in seven languages by an AI agent and no person has read them; on a touch screen it says that a finger looks around and that swimming needs a keyboard, which is true of the page today.

**What to give back.**

1. For each of D01 to D13: answered, answered in part, not answered, or worse, with the file's name or the time in the recording where you see it, and a sentence or two.
2. New findings, numbered E01 onward, each with its severity (blocker, major or minor), where you see it, what is wrong, and what would answer it.
3. The three things that today most make it look made by a computer.
4. What should be kept as it is.
5. The verdict: approved to widen, or not approved; and if not, the order of work you would set.
6. What you could not judge from this material, and what you would need in order to judge it.

**Questions the builder cannot settle alone.**

- The astrolabe carries no writing, by a rule that nothing on it may be invented. Three ways forward are set out in the record (section 6). Which would you take?
- On steep flat faces the waves' light is weakened by a rule that goes against the geometry (the record, section 5i). In motion, does that read as wrong?
- The court's tile has lost pieces by rule, with numbers chosen by eye (section 5h). Does the loss read as age, or as a pattern?
- Do the heads of reef against the court's walls read as grown there, or as set down?
- In the recording, does anything move in a way that gives the world away?
- The card of controls is new. Does it tell a first-time visitor enough, and does it stand in the way of the first sight of the sea?

**About the recording, so that it is not read for more than it holds.** It is the page itself, in its own time, on one machine (the report names it), at the `high` setting. The films begin with the route's first frame and run its five minutes without a cut (the 0.78 s that the recorder ran before the route began are left off, so that a time in a film is a time in the table of `recording.json`). It begins at the surface because the tool opened the page there; a visitor begins at the mouth of the groove, where the recording arrives at 0:39. A script swam the route by pressing the page's own keys in short taps and turning the view as a held mouse does; no hand held either, so the turns are smoother and the stops more exact than a person's. What is written over the sea (the bar at the top, the card of controls in the first seconds, the cards that open near four things in the court) is the page's own. The sound is made by the page as it plays; nobody has judged it by ear. Through the five minutes the page drew 53.9 frames a second, with 137 of its 16,168 frames taking longer than 50 ms and the worst 366.6 ms, while the same machine was also capturing and encoding the recording and doing other work. 12 of the 13 frames of a tenth of a second or more came as the page was making new reef about the diver (`documents/renderer-2026-12-09.md` lists each).

In the free swimming the script turned the eye to the nearest animal within 26 metres ahead of it, and found only chromis, or nothing. No turtle and no manta is in any of the sixty frames of the sheets, and the film was not searched further for one: take it that the recording shows small fish only, and that `as-it-stands/animal-…` and `evidence/motion/` are all there is of the larger animals.

**What could not be given.** A second machine, a phone, a headset, a quiet machine, and a recording steered by a person.

## 4. What this brief does not claim

- That any finding is answered. "What was done" says what was changed; whether it answers the finding is the reviewer's to say.
- That the recording shows what a visitor's own hands would. A script swam it, as the prompt says.
- That the frame times are the page's on a quiet machine, or on any other machine.
- That the sound is good. It was measured to be there and was not judged by ear.
- That a person has read the card of controls in any of its seven languages, or tried it with a screen reader. It was checked by a script in the running page.

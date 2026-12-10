# DIVE: the brief of the third outside review (9 December 2026)

The founder asked, on 9 December 2026, for a third package to take to the outside reviewer once Package A of the second review's order of work was committed and merged: "to evaluate the work and to give you its feedback and what is remaining and what needs to be fixed and what needs to be done next." This file is what the reviewer is given and asked. It is not the review, and it approves nothing. DIVE was **not approved** on 8 December 2026 and again on 9 December 2026, and stays so until an outside reviewer says otherwise.

## 1. How the review is run

- The founder takes the pack to the reviewer (the first two reviews were ChatGPT's, and he carried them). The prompt in section 3 is given as it is written, with the pack's files.
- The answer is recorded as the others were: a new file beside `review-2026-12-09-chatgpt.md`, with each finding, the builder's reading of it and the order of work that follows. The reviewer's own files are not committed.

## 2. The pack

Pictures and films are media and are not kept in git. The pack was made on the build machine on 9 December 2026 and lies in the founder's Downloads folder as `dive-third-review-2026-12-09/`, with one archive of it beside it. Everything in it was taken from the running page on this one machine, from the working tree that became the pull request carrying Package A; the pack's own read-me names that commit and the hash of the media manifest (`gaming/art/dive/manifest.json`). Two small changes were made after the route reports, the pictures at two device pixels and the report from before the work were taken, and neither touches what those show: the governor's proof at the foot of its ladder (the levels, Auto and the card were measured again after it, and that is the report given), and the sentence shown when DIVE cannot start.

**After the pack was made**, on the same day, the builder found where most of a frame's time on the page's thread was going and put it right (`graphics-levels.md`, section 9). The pack's pictures, clips and reports are of the code before that; the pictures are unchanged by it, the frame times are not. A note saying so, with the new figures, was added to the pack as `ADDENDUM-after-the-pack.md`, and the prompt of section 3 is as it was given.

| Folder | What | Where it comes from |
|---|---|---|
| `00-READ-THIS-FIRST.md` | the prompt of section 3 | this file |
| `levels/` | five matched pictures at each of the five graphics levels (1920 by 1080, one device pixel to a CSS pixel), the same pieces of them side by side, the same again from a window drawn at two device pixels to a CSS pixel, and the tool's two reports | `gaming/games/dive/tools/levels.ts`; the side-by-side sheets and the reports are also in `docs/gaming/evidence/dive/levels/` |
| `clips/` | one uncut clip of 36 seconds at each level along the same piece of the route (the passage, to the first sight of the court), recorded at 1600 by 874 and given at 1280 wide, with the recorder's report beside each | `gaming/games/dive/tools/record.ts` with a written route |
| `auto/` | the two traces of Auto, second by second, with pictures of the page as it adapted | `levels.json` (`auto`) |
| `settings/` | the card of graphics settings in English and Arabic, a change waiting to be applied, the page after "Apply and rebuild", safe recovery | the same tool |
| `pacing/` | the frame-time reports of the five-minute review route at High and at Balanced, the route at High swum a second time, the stress route, and the report from before the work | `record.ts --no-film`; also in `docs/gaming/evidence/dive/levels/pacing/` |
| `loading/` | the loading mark in English, Arabic and Urdu (the last with reduced motion, at a phone's width), and what a visitor sees when DIVE cannot start, in English, Arabic and Turkish | photographed from the page |
| `banner/` | the landing page of the museum with the "Dive in" banner switched on, rendered on this machine | the website's development server |
| `without-webgpu/` | DIVE drawn through WebGL 2 beside WebGPU, at High and at Low, from two places | the picture tool with `backend=webgl2` |
| `documents/` | `graphics-levels.md`, the record of the second review with section 7, the README, the release record, the renderer's report of the second review | `docs/gaming/dive/` |

## 3. The prompt

**To the reviewer.**

You reviewed DIVE on 9 December 2026 and did not approve widening it. You ordered the work in six packages, A to F, and said what the next package you were given must hold. **This is Package A and nothing else**: frame pacing while the reef is made (your E01), the graphics levels with Auto and a flagship Extreme (E02a, the founder's requirement), and the first profile of what is drawn (E02). It is engineering. **No art finding was worked.** The reef, the corals, the animals, the court, the astrolabe, the water and the light are as you last saw them, and none of D01 to D13 is offered for closing. Please do not read the pictures as an answer to those findings; they are here to show the levels against one another.

The founder asks you four things:

1. **Evaluate the work.** Is E01 answered on the evidence given, for the one machine it was measured on? Is E02a built as you wrote it down: one world, named levels from Extreme down to Low, an Auto that starts a device by rule and then adapts by measured frame time with hysteresis, a visitor's own choice never overridden silently, settings kept on the device with a safe recovery, no fingerprinting and no telemetry? Is Extreme a step up that can be seen, or only a larger number? Is Low right, now that it draws the same reef from lighter files?
2. **What is remaining** of Package A, in your judgement, before it may be called done.
3. **What needs to be fixed**: anything wrong in the design of the levels or of Auto, anything in the records that claims more than the evidence shows, anything missing from the evidence.
4. **What needs to be done next**, in order, and what the next package you are given must hold.

Give no numerical scores. Where you cannot judge something from this material, say so.

**What DIVE is.** A world under the sea that runs in a web browser (WebGPU), part of islam.museum, a free museum of Islam's history and culture on the web. It is an immersive experience and not a game. It is a prototype. One part of it is under review, the Rosette Reef slice: a visitor arrives at the mouth of a groove on a fore-reef, swims under an arch of rock and along the groove, comes out on the reef flat and finds a ruined court in the Nasrid manner with one instrument in it, an astrolabe.

**What you are given.**

- `levels/`: `<level>-<view>.jpg`, five views (the reef from the descent, the passage, the court, coral at arm's length, the court from above) at Extreme, Ultra, High, Balanced and Low, every one from the same place at the same moment of the page's clock, with the writing over the sea switched off. `side-by-side-*.jpg` set the same piece of each side by side at the picture's own pixels. `levels.json` is the tool's report: for each level the seconds to the first picture, what was fetched and in which copies, what stands in the sea counted by what it is, the triangles and draw calls of each view, fifteen seconds of frame times standing before the court, and a sum over every rock and colony within 40 metres of one place, which must be the same at every level. `two-device-pixels/` holds the same from a window whose screen has two device pixels to a CSS pixel, where the levels' own shares of the pixels show.
- `clips/`: `clip-<level>.mp4`, 36 seconds each, uncut, the same written route at each level, with the recorder's report of each (`clip-<level>.json`). They are for the look of each level in motion. They are not frame-time evidence: recording a film costs frames, and each report shows how many.
- `auto/`: the two cases the tool ran as a visitor would have them. `auto-from-extreme`: a device remembered as having held Ultra, so Auto starts it at Extreme, held to sixty frames a second. `auto-held-to-the-screen`: a first visit (Auto starts it at High) with the visitor asking for as many frames as the screen shows, 120 on this machine. Each has the governor's every move and the state second by second for ninety seconds.
- `settings/`: the card, and the checks of "Apply and rebuild" and safe recovery.
- `pacing/`: `recording.json` of each run, with the machine, its load, the route as swum, the frame times of each part, every frame of 50 ms or more with what the page was doing in it, and the cost of each kind of work.
- `documents/graphics-levels.md` is the record of the levels, Auto, the settings, safe recovery and the diagnostics, with the measurements. `documents/review-2026-12-09-chatgpt.md` is the builder's record of your second review; its section 7 is Package A as it stands. Read these two first.

**What was built.**

- **Frame pacing (E01).** Before, each time the diver had gone five metres every square of rock and coral that had come within reach was made inside one frame, the reef's own rock (the crust) was cut a whole square to a frame, and the seabed's squares were shaped on the frame too. Now the crust's squares are cut by Web Workers (up to three) and the seabed's by a worker; a square of coral is grown a slice at a time, at most three milliseconds of a frame; rock is set down one square at a time; what the diver will need is planned fourteen metres before it comes within reach; what the reef will need of the graphics chip is made ready before the first frame; and every frame of 50 ms or more is written down with what the page was doing in it. Tests hold that rock, seabed and coral made off the frame are the same as made on it.
- **Five levels, one sea (E02a).** Extreme, Ultra, High, Balanced, Low: a table of measures of drawing and nothing else (`documents/graphics-levels.md`, section 1). The ground, the seeds, where every rock and colony stands, what a diver cannot swim through, the records and the route are the same at every level; the tool checks it in the running page with a sum over what stands within 40 metres. **Extreme is new**: against Ultra it keeps the finer shapes of rock and coral 1.6 times as far, draws rock to 170 m and living reef to 95 m, casts the sun's shadows into a picture with four times the texels and the waves' light through a grid with twice the cells into a picture with four times the texels, marches the shafts in 64 steps, paints the court's stone and tile into pictures with four times the texels, and reads photographs sharply at twice the obliqueness. **Low is changed**: it used to fetch none of the reef and draw bare sand; it now draws the same reef from the coarser shapes only.
- **Auto.** Where a device starts is a rule: no WebGPU or a touch screen with no mouse, Low; four processor threads or fewer, or 4 GB or less where the browser says, Balanced; otherwise High on a first visit, and one level finer on the next visit after a sitting in which nothing had to be lowered, as far as Extreme; a level that proved too much is remembered and stayed below. After that a governor reads each frame's time and moves three levers that need nothing rebuilt (the share of the pixels drawn, how far finer shapes are kept, how far the reef reaches) down a ladder of eight rungs: a second at a time, two slow seconds to lower, one long frame lowers nothing, a rung given back only on trial with a wait that doubles each time the trial fails, a ladder that gained nothing given back whole. Auto never changes the level itself during a sitting; it says on the page that a level is too much, or that a finer one could be tried, with a button, and the visitor decides.
- **The settings a visitor has.** A "Graphics" button opens a card, worked by keyboard or pointer, in seven languages: the level (Auto, or one by name), the share of pixels, the frame rate to hold (60, 30, or as many as the screen shows), fineness, reach, and shadows, shafts, the light on the seabed, the photographs and the glow each turned down or off. A level chosen by hand stands exactly as its table says. The settings are kept on the device and nowhere else; a change that needs the sea built again is a short reload that keeps the diver's place.
- **Safe recovery.** Two starts in a row that never reached a steady picture: the next begins at Low, says so on the page, and offers a button back to the visitor's own setting. It is the only case in which a level other than the chosen one is drawn.
- **Diagnostics** on the builder's own machine only (`?diag`), never on the museum's address. **No telemetry** was added and nothing is sent anywhere. The page reads of the device only whether WebGPU is there, the count of processor threads, the browser's rounded memory figure and whether the pointer is a finger; it does not read the graphics chip's name and builds no identifier.

**What the numbers are, and what they are not.** Every number was measured on one machine: a MacBook Pro with an M4 Max, a screen that shows 120 frames a second, Chrome, WebGPU over Metal, while other work ran on the machine (its load averages are beside every number; on its sixteen threads they ran from about 4 to about 15). The window was 1920 by 1080 CSS pixels at one device pixel each unless it says otherwise.

**The five levels** (the machine's load 4.4, 5.3, 6.6 before and 4.1, 4.9, 5.8 after; `levels/levels.json`):

| | Extreme | Ultra | High | Balanced | Low |
|---|---|---|---|---|---|
| Seconds to the first picture | 24.5 | 17.9 | 18 | 13.6 | 11.5 |
| Photographs and scans fetched, MB (files) | 77.3 (223) | 77.3 (223) | 77.3 (223) | 67.8 (223) | 27.8 (159) |
| of which photographs at 2,048 pixels; at 1,024, MB | 27.1; 5.8 | 27.1; 5.8 | 27.1; 5.8 | 13.7; 9.6 | 13.7; 9.6 |
| of which shapes: first (finest); second; third; fourth, MB | 33.2; 8.8; 2; 0.4 | 33.2; 8.8; 2; 0.4 | 33.2; 8.8; 2; 0.4 | 33.2; 8.8; 2; 0.4 | 0; 2.1; 2; 0.4 |
| Triangles drawn in the court's view, millions (draw calls) | 40.6 (327) | 20.5 (264) | 19.5 (261) | 13.9 (252) | 9.3 (126) |
| Triangles drawn, the reef from the descent, millions | 51.6 | 26.2 | 25.2 | 17.9 | 10.8 |
| Triangles drawn, coral at arm's length, millions | 45.6 | 22.6 | 21.6 | 15.4 | 10.4 |
| The page's own memory (JavaScript heap), MB | 1,841 | 957 | 958 | 873 | 635 |
| Standing before the court: frames a second | 40.7 | 70.1 | 72.2 | 80.1 | 98.1 |
| median; 95th; 99th percentile; worst frame, ms | 25.2; 27.7; 29.5; 33.5 | 16.6; 17.5; 20.4; 24.8 | 16.6; 17; 20.3; 25.8 | 9.3; 16.8; 17.6; 17.7 | 8.4; 16.7; 17.5; 17.7 |
| frames over 33 ms; over 100 ms | 2; 0 | 0; 0 | 0; 0 | 0; 0 | 0; 0 |
| Rocks; colonies standing within 40 m of one place; the sum over them | 272; 20,926; `791b9a0f` | 272; 20,926; `791b9a0f` | 272; 20,926; `791b9a0f` | 272; 20,926; `791b9a0f` | 272; 20,926; `791b9a0f` |

**At two device pixels to a CSS pixel** (a window of 1440 by 900; load 8.7, 6.8, 8.4 before; `levels/levels-at-two-device-pixels.json`): standing before the court, Extreme 34.6 frames a second, Ultra 44.7, High 59.6, Balanced 80.6, Low 98.0.

**Frame times along a route**, at one device pixel in a window of 1600 by 1024, with nothing governed and no film (`pacing/`):

| Run | Load before | Frames a second | Median, ms | 95th | 99th | Worst | Over 33 ms | Over 50 ms | Over 100 ms |
|---|---|---|---|---|---|---|---|---|---|
| The five-minute review route at High, before the work | 8.9, 15.4, 21.7 | 69.9 | 16.6 | 17.4 | 24.9 | 383.3 | 88 | 40 | 12 |
| The same at High, after | 7.7, 10.4, 11.4 | 67.8 | 16.6 | 18.7 | 25.1 | 34.3 | 4 | 0 | 0 |
| The same at High, after, swum a second time | 9.4, 7.3, 7.6 | 73.0 | 16.6 | 17.0 | 22.2 | 30.0 | 0 | 0 | 0 |
| The same at Balanced, after | 7.2, 7.9, 9.5 | 78.8 | 15.8 | 16.9 | 17.6 | 41.6 | 1 | 0 | 0 |
| A stress route at High, after (towed at 6.5 m a second, turned about, set down three times in places never seen; 175 seconds) | 14.5, 9.8, 10.5 | 64.2 | 16.6 | 25.0 | 25.1 | 34.3 | 5 | 0 | 0 |

**The route repeated.** The two runs at High, half an hour apart, passed the same 64 marks and at no mark differed by more than 0.32 s or 0.03 m. Their frame times differ as the table shows, because the machine's other work differed. "Exactly" is not claimed.

**Auto, twice, ninety seconds each, standing before the court** (`auto/`). From Extreme held to sixty frames a second: the governor went down all eight rungs between the 18th second and the 36th, the mean frame stayed at about 24 ms at every rung, and at the 58th second it put the ladder to the proof, found no gain, gave every lever back and told the visitor the level is too much for this device. From High with the visitor asking for the screen's 120: the same course, about 13.5 ms at the top and 13.2 at the foot. **So on this machine the levers did almost nothing, and the visitor had three quarters of a minute of a changing picture for it.** An earlier form of the rule, which the first traces of the day showed to be wrong, left the picture at half its pixels; it was replaced before these traces.

**What stands in the sea.** Before the court at High, 15.4 million triangles stand ready, and 9.5 million of them (62%) are coral at its coarsest shape, far off. The share is the same at Ultra and Extreme and nearly half at Balanced and Low.

**The draw** takes 11 to 12 ms of the page's thread in every frame at High and at Balanced alike. Whether that is the renderer's own work or the page waiting on the graphics chip was not found out.

**What you asked for that is not in this package.**

- **Frame times by device.** There is one device. No Windows or Linux machine, no integrated graphics chip, no older machine, no tablet and no phone has run DIVE. What Auto does on those is what its rules say and what its tests check against a simulated screen. The builder cannot supply devices; it is the founder's to arrange.
- **A walk-through operated by a person.** Every route here is flown by a written pilot. No person has judged movement, comfort or sound.
- **Reference boards** for the reef, the animals and the court (part of your Package A) are not made.
- **The cost profile is not yet acted on in its largest item** (the far coral, below).
- **A browser without WebGPU.** DIVE drawn through WebGL 2 was looked at on this machine in Chrome with WebGPU set aside (two views, which matched the WebGPU pictures); no browser that truly lacks WebGPU has opened it.

**The builder's own list of what is wrong or unproven in Package A.** Do not take it as complete, and say where you disagree, in either direction.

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

**Every finding, and where it stands on 9 December 2026.**

| Finding | Where it stands | Where to look |
|---|---|---|
| D01 reef as trenches (blocker) | not worked since your second review; Package B | |
| D02 coral forms (blocker) | not worked; Package B | |
| D03 animals (blocker) | not worked; Package C | |
| D04 Nasrid craft (blocker) | not worked; Package D | |
| D05 astrolabe (blocker) | not worked; it waits on the founder's word about fetching the Met's photographs, which is new media | |
| D06 stage-set arrival (blocker) | not worked; Package E | |
| D07 picture and shape disagree | not worked; Package B | |
| D08 court not of the reef | not worked; Package D | |
| D09 grass and sand | not worked; Package B | |
| D10 the waves' light | not worked; Package E. (Extreme casts it through a finer grid into a larger picture; that sharpens it and is not an answer to the finding.) | |
| D11 surface and shafts | not worked; Package E | |
| D12 material and lamp | not worked; Package E | |
| D13 motion | not worked; Package C | |
| E01 frame pacing (blocker) | built; measured on one machine; offered for your judgement | `pacing/`; `documents/review-2026-12-09-chatgpt.md` section 7 |
| E02 cost and range of machines (blocker) | the profile is made and partly acted on (Low fetches lighter files; Auto). Its largest item, the far coral, is not acted on. One machine only. Not offered for closing | `levels/levels.json`; `documents/graphics-levels.md` section 6 |
| E02a levels, Auto, Extreme | built; measured on one machine; offered for your judgement | `levels/`, `clips/`, `auto/`, `settings/`; `documents/graphics-levels.md` |
| E03 species of more than one ocean | not worked; what the reef is said to be is the founder's to choose | |
| E04 what could be read as a find | not worked; Package D | |
| E05 edges, repeats, damage by cause | not worked; Package D | |
| E06 controls, touch, accessibility | not worked, except that the card of graphics settings is worked by keyboard and reads in seven languages. No touch controls. Package F | `settings/` |
| E07 movement, sound and comfort judged by people | not worked; needs people | |
| E08 publication and rights | No agent has deployed, uploaded or published anything. The founder released DIVE to its own address and, on 9 December 2026, asked for the landing page's banner to be switched on; it is on `main` and reaches the live site with his next deploy of the website. On that day DIVE's address answered and its media pack did not, so DIVE opened there without its reef; the banner's note says it is an early preview with unfinished parts. Each report in this pack names its date and time, its level, its window, the machine and its load, and its route; none names the commit of the code or the hash of the media manifest, which this brief gives for the whole pack (section 2) and which the tools should write themselves | `banner/`; `documents/release-and-deploy.md` section 6 |

**Also new, at the founder's word and not from your review.** While DIVE loads it shows a mark: a diver's helmet in gold line under a sliding surface, swaying, its air rising, with one line of text in the visitor's language (`loading/`). It is drawn in the page itself, so it is there before the page's code arrives; it stands still for a visitor who has asked for reduced motion. And when DIVE cannot start at all, a visitor is now told so in one sentence in their own language, with what the page reported beneath in small type; before, they were shown only that report.

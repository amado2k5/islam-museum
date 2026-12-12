# DIVE: the graphics levels, Auto, and the settings a visitor has

Written on 9 December 2026 by the agent that builds DIVE (Claude Code, model `claude-fable-5-2`), for the founder's requirement of that day as the second outside review wrote it down (finding E02a, `review-2026-12-09-chatgpt.md`): keep a flagship level, adapt the picture to each visitor's hardware, and do not hold a capable machine to the limits of a weak one.

**Where it stands.** The levels, Auto, the card of settings and the local diagnostics are built and tested. Every number in this record was measured on one machine, a MacBook Pro with an M4 Max, while other work ran on it (the load is written beside each number). Later the same day the builder found where most of a frame's time on the page's thread was going and put it right; sections 6 and 7 are of the code before that, and section 9 has what changed. **No other device has run DIVE**: not a Windows or Linux machine, not an integrated graphics chip, not a phone or tablet, not a browser other than Chrome. What Auto does on those is what its rules say and what its tests check with a simulated screen; it has not been seen there. Nothing is live, and nothing in this record is the founder's approval.

## 1. One sea, five levels

A level changes how finely the sea is drawn and how far. It changes nothing else: the ground, the seeds, where every rock and colony stands, what a diver cannot swim through, the records and the route are the same at every level, because the tables below hold only measures of drawing and the reef is planted from the world's seed whatever the level (`src/view/quality.ts`). The evidence tool checks it in the running page: it adds up every rock and colony standing within 40 m of one place, with where each stands and its size, at every level, and compares the sums (section 6).

| | Extreme | Ultra | High | Balanced | Low |
|---|---|---|---|---|---|
| Most device pixels to a CSS pixel | 2 | 2 | 1.5 | 1.25 | 1 |
| Samples to a pixel (edges) | 4 | 4 | 4 | 2 | none |
| The sea's surface: rings by spokes | 520 by 640 | 440 by 540 | 360 by 448 | 260 by 320 | 170 by 200 |
| The waves' own picture, texels a side | 512 | 512 | 256 | 256 | 128 |
| The waves' light on the seabed: picture, and the grid it is cast through | 2,048; 896 | 1,024; 640 | 1,024; 448 | 512; 288 | 256; 160 |
| Shafts of light, steps of the march | 64 | 40 | 28 | 18 | none |
| Glow round bright things | yes | yes | yes | yes | no |
| Ground drawn round the diver, metres | 620 | 520 | 420 | 320 | 240 |
| The sun's shadow picture, texels a side | 8,192 | 4,096 | 2,048 | 1,024 | none |
| Specks hanging in the water | 20,000 | 14,000 | 9,000 | 5,000 | 2,000 |
| Photographs fetched, pixels a side | 2,048 | 2,048 | 2,048 | 1,024 | 1,024 |
| Finest shape fetched of the rock; of the coral (first is the finest there is) | first; first | first; first | first; first | first; first | second; third |
| How obliquely a photograph is still read sharply (anisotropy) | 16 | 8 | 8 | 8 | 2 |
| How far a rock or colony keeps a finer shape (1 is the distance its kind was given) | 1.6 | 1 | 1 | 1 | 1 |
| Rock standing round the diver, metres | 170 | 130 | 130 | 128 | 96 |
| Coral and sea grass round the diver, metres | 95 | 70 | 70 | 45 | 45 |
| The reef's own rock cut fine, and coarse, metres | 30; 96 | 22; 76 | 22; 76 | 22; 76 | 22; 76 |
| The court's cut stone and tile, texels a side | 4,096 | 2,048 | 2,048 | 2,048 | 1,024 |

High, Ultra and Balanced draw exactly what they drew before this change (a test holds the tables to the earlier numbers), so every earlier picture and measurement still describes them.

**Low is changed, and is now the same reef.** Before 9 December 2026 Low (then called `mobile`; the old name still works in an address) fetched none of the reef's photographs or scans and drew a sea with its light, the court and the animals on bare sand. That was not one sea at every level, so it now plants and draws the reef as every level does, from coarser copies: the ground's and the rock's photographs at 1,024 pixels, the rock from its second shape, the coral from its third. It fetches none of the finest shapes, which are the greater part of the pack by weight (section 6 has what each level fetched). Two things about it are not as light as they should be, and both need new files in the media pack, which is not changed here: the coral's own photographs exist at 2,048 pixels only and are fetched at that size by every level, and the rock's second shape is fetched even at Low because where coral grows on a rock is read from it. **Low has been seen on this one machine only**; whether a phone holds it is not known.

**Extreme is new, and is more than Ultra in what is seen, not Ultra renamed** (a test holds that too). Against Ultra it draws: finer shapes of rock and coral kept 1.6 times as far, so the passage's walls and the colonies beside the diver do not coarsen a few metres ahead; rock to 170 m and living reef to 95 m, so the reef does not end in bare ground within sight in clear water; a shadow picture with four times the texels, which sharpens the edge of every shadow on the court's floor; the waves' light cast through a grid with twice the cells into a picture with four times the texels; shafts marched in 64 steps; the court's carving and tile painted into pictures with four times the texels; photographs read sharply at twice the obliqueness (the paving seen along its length); more of the sea's surface and ground; more specks in the water.

**What Extreme is not, yet.** It has no ambient occlusion, no local reflections in metal or glaze beyond what every level has, and no photographs finer than 2,048 pixels: finer copies would be new media, which is the founder's to allow. The review's list of controls names "reflections"; DIVE has no separate reflection pass to turn down, so no control is offered for one.

## 2. The settings a visitor has

A button in the bar, "Graphics", opens a card (`src/ui/graphics.ts`). It is worked by keyboard or pointer, reads in the museum's seven languages, and while a list in it has the keyboard the diver does not swim.

| Setting | Choices | Takes effect |
|---|---|---|
| Graphics level | Auto (recommended), Extreme, Ultra, High, Balanced, Low | the sea is built again |
| Share of the pixels drawn | Auto, 50, 60, 75, 85, 100% | at once |
| Frames a second to hold | 60, 30, as many as the screen shows | at once |
| Fineness of rock and coral | Auto, 55, 70, 85, 100% | at once |
| How far the reef is drawn | Auto, 70, 80, 90, 100% | at once |
| Shadows | as the level sets, off | the sea is built again |
| Shafts of light | as the level sets, off | the sea is built again |
| Light on the seabed | as the level sets, coarse | the sea is built again |
| Photographs on surfaces | as the level sets, standard (1,024 pixels) | the sea is built again |
| Glow and specks in the water | as the level sets, off | the sea is built again |

- The share of the pixels is of the sea's picture only. The page's words, buttons and cards are drawn by the browser at the screen's full sharpness whatever the share is.
- "The sea is built again" is a reload of the page that keeps the diver's place and the way they face (kept for that one reload in the tab's own session storage). The card shows an "Apply and rebuild" button only when a change needs it; nothing is rebuilt until it is pressed.
- "Reset to recommended" puts everything back to Auto and sixty frames a second.
- The settings are kept on the device (`localStorage`, key `dive.graphics`) and nowhere else. Anything in them that is missing, unknown or out of range is read as the recommended value.
- A level chosen by hand stands exactly as its table says. Nothing lowers it, and the page says so in the card's first line ("You chose this level."). The one exception is safe recovery (section 4), which is announced on the page with a button that undoes it.
- **A level named in the address** (`?q=high`, as every tool names one) is that level exactly: nothing is governed, nothing is read from or kept on the device, no frame limit is applied, and the "Graphics" button is not offered. A measurement or a picture taken that way is of that level and no other.

## 3. Auto

Auto is two things: where a device starts, and what keeps the picture smooth after that.

### Where a device starts (`recommend` in `src/view/quality.ts`)

- No WebGPU, or only a software stand-in for it: Low. (What DIVE does without WebGPU is in section 7.)
- A touch screen with no mouse or keyboard: Low.
- Four processor threads or fewer, or 4 GB of memory or less where the browser says: Balanced.
- Otherwise High on a first visit. Auto does not start a machine it knows nothing about at Ultra or Extreme, because those take long to start and a machine that cannot hold them would show a visitor its worst first.
- From then on, by what this device did: after a sitting of a minute or more in which nothing had to be lowered, the next visit starts one level finer, as far as Extreme. After a sitting in which a good deal was lowered and stayed lowered, that level is remembered as too much and Auto stays below it.
- Within a sitting Auto never changes the level by itself, because that needs the sea built again. When the device has held a level at full for 45 seconds the page says a finer level can be tried, with a button; when the picture is still slow at the lowest rung for 20 seconds it says the level is too much, with a button to the one below. The visitor decides.

What the page reads of the device is only what it needs for this: whether WebGPU is there and real, the count of processor threads, the memory figure where the browser gives one (browsers round it and stop at a ceiling well under what a large machine has), and whether the pointer is a finger. It does not read the graphics chip's name, and it builds no identifier. What it remembers is two level names and a count of starts that did not finish (`localStorage`, key `dive.graphics.device`). **Nothing is sent anywhere**: there is no telemetry, and none was added.

### What keeps the picture smooth (`src/view/govern.ts`)

The governor reads how long each frame took and moves three levers, none of which needs the sea built again: the share of the pixels drawn, how far rock and coral keep their finer shapes, and how far the reef reaches. They move together down a ladder of eight rungs, from everything the level has to half the pixels, 55% of the fineness and 70% of the reach.

- Frames are judged a second at a time. A second is slow when its mean frame is 15% over what is held to.
- Two slow seconds in a row lower one rung (in the first twelve seconds, while the page is finding the machine's measure, one is enough). When frames are more than twice as long as they should be, two rungs are lowered at once; never more.
- After any move nothing is judged for a second and a half.
- **One long frame lowers nothing.** A frame more than four times as long as what is held to (over 67 ms at sixty frames a second), among ordinary ones, is a stall: it is counted for the diagnostics and left out of the load, because a stall is a fault to be found and not a load to be shed. A second in which three frames or more were that long is not stalling but a sea too heavy for the machine, and counts as load.
- Going back up is a trial. After fifteen seconds with no slow second (and, where the page holds fewer frames than the screen shows, three seconds in a row with room to spare) one rung is given back and watched for eight seconds; at the first slow second the rung is taken away again and the wait before the next trial doubles, to four minutes at the most. So the picture cannot swing between two rungs.
- **A ladder that is still slow at its foot is put to the proof, once.** When the whole ladder has been gone down and the picture has still been slow for twenty seconds at its foot, the page is told that a lower level is needed, and the governor finds out whether the going down did any good: it puts every lever back where the going down began, lets the picture settle, and for four seconds measures the frames there beside the frames it had at the foot. If the foot was not a tenth shorter, what holds the machine back is not what a lever lightens: the picture stays given back, so the visitor is not left with a coarser picture that is no smoother, and the ladder is left alone until the frames have eased of themselves. If the foot was shorter, the ladder is gone down again and stays down. The frames at the top are measured then, side by side with the foot, and not taken from when the going down began, because a page is slower while it is still starting: on the one machine the first form of this rule compared the two ends most of a minute apart, took a slow start for the ladder's gain, and left the picture coarse for nothing (section 6d). A device where this happened is remembered as one the level was too much for, wherever its levers ended.
- A lever the visitor set by hand is not the governor's to move. With all three set by hand it does nothing.
- A tab that was away, or a machine that slept, starts the judging afresh.
- The frame rate held is sixty a second unless the visitor chooses thirty or "as many as the screen shows". On a screen that shows 120 the page draws every other tick, evenly. Sixty is the default because a sea held to 120 frames would be drawn more coarsely than the same machine draws it at sixty, and the level is for the picture first.
- The screen's own interval is listened to while the page is still starting and nothing is drawn, because a page that draws slowly cannot tell a slow screen from a slow sea by its own frames.

The card says what Auto is doing at that moment and names only what Auto itself has lowered.

## 4. Safe recovery

If the page is started twice in a row and never reaches a steady picture (the tab was closed, crashed or was reloaded before 120 frames had been drawn) at a level above Low, the next start is at Low whatever was chosen, and the page says so under the bar: "The last visits did not finish starting, so DIVE began at the lightest level", with a button "Use my setting" that goes back to what the visitor chose and a button to dismiss the line. Where the level had been left to Auto, the level that never started is remembered as too much. This is the only case in which the page draws a level other than the one a visitor chose, and it is never silent.

## 5. Diagnostics, on the builder's machine only

`?diag` in the address, on this machine's own address only (`localhost`, `127.0.0.1`, `[::1]`, a `.localhost` name), writes a panel in a corner twice a second: the level and why, the governor's rung, what it holds to and the last second's mean frame, the screen's interval, the three levers, the pixels drawn, the triangles and draw calls of the last frame, what the reef is still making (squares waiting, the longest slice of a frame spent on them), how many squares arrived late, stalls counted, and the last move with its reason. It is in English, is not offered on the museum's host, and is not for visitors.

The page's test hook gives the same to the tools: `__DV__.graphics()` (level, reason, levers, the governor's state and every move it made), `__DV__.census()` (what stands in the sea to be drawn, counted by what it is), `__DV__.pace()` (frame times and what each long frame was spent on).

## 6. What was measured, on one machine

*The frame times in this section are of the code as Package A was merged. A change made later the same day shortened the page's own work in every frame; section 9 has the frame times after it. What each level fetches, draws and plants is as written here.*

Everything here was measured on 9 December 2026 on one machine: a MacBook Pro with an Apple M4 Max (16 threads, 128 GB of memory, of which the browser tells a page "32"), with a screen that shows 120 frames a second, in Chrome, WebGPU over Metal. The machine was never quiet. Other sessions' work ran on it throughout, and each report carries the machine's load averages at its start and end (for the run of the five levels, 4.4, 5.3, 6.6 before and 4.1, 4.9, 5.8 after, the quietest it was all day); a figure taken beside other work is a figure of that work too, so read differences of a few frames a second as nothing. The page was served by the development server (code not bundled, files from the same machine), so the seconds to the first picture are not a release's and not a visitor's. **No other machine, no other browser and no hand-held device has run any of this.**

The tool is `gaming/games/dive/tools/levels.ts`. It opens each level by name in the address (so the level stands exactly and nothing is governed), photographs five views from the same places at the same moment of the page's clock, stands before the court for fifteen seconds counting frames, and counts what stands in the sea by what it is. Its report is `docs/gaming/evidence/dive/levels/levels.json`.

### 6a. The five levels, in a window of 1920 by 1080 CSS pixels at one device pixel each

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

- **One reef.** The last row is the check of section 1: the same 272 rocks and 20,926 colonies stand within 40 m of the place at every level, and the sum over where each stands and its size is the same.
- **At one device pixel to a CSS pixel every level draws the same count of pixels**, so the frames in this table differ by what is drawn and not by how many pixels. The levels' own shares of the pixels show in 6b.
- **Extreme does not hold sixty frames a second on this machine.** It stands at 40.7 before the court. It draws twice the triangles of Ultra (40.6 million against 20.5 million in the court's view), and most of the difference is coral at its coarsest shape, far off, where it is a few pixels a colony (6c). So a good part of what Extreme costs is not what Extreme shows. What it shows is in the side-by-side sheets: the edges of shadows on the court's floor, the waves' light, shapes that stay fine farther ahead in the passage, reef where the levels below show bare ground. At one device pixel the difference from Ultra in a still is modest.
- **High and Ultra stand together in this table, and in two earlier runs that day High stood below Ultra** (50.4 frames a second against 65, with the machine's load at 11 to 14), taken in the same order, Extreme, Ultra, High, though High draws less of everything. Taken again the other way round, High and then Ultra, with the machine quieter (its load 6.9, 7.0, 7.6 before), High stood at 70.7 frames a second (95th percentile 17.5 ms, 99th 20.9) and Ultra at 69.1 (19.3; 24.9): `order-high-then-ultra.json`. So the order in those runs was the machine's other work and not the levels, and it shows how little a difference of ten frames a second means in any table here.
- **Low is lighter in what it fetches than in what it draws.** It fetches 27.8 MB of photographs and scans against 77.3 MB at High, and none of the finest shapes; it still draws 9.3 million triangles in the court's view, because the pack has no shape of the coral coarser than its fourth, and 13.7 MB of what it fetches are the coral's photographs at 2,048 pixels, which it should not need. Its coral at arm's length is the third shape, a thousand triangles where the levels above have thirty thousand, and looks it (`low-4-coral-at-arms-length.webp`). Before 9 December 2026 Low started in about five seconds on this machine, with no reef; it now takes 11.5 seconds.
- **The start is long at every level** on this machine with the development server: 24.5 seconds at Extreme, 17.9 at Ultra, 18.0 at High, 13.6 at Balanced and 11.5 at Low. It was not profiled.
- **Memory.** The page's own heap is in the table. Along the review route at High the browser's process for the page stood at 1,939 MB and its graphics process at 1,192 MB resident at the end (`pacing/route-high/recording.json`, `memory`). Memory on the graphics chip was not measured.

### 6b. At two device pixels to a CSS pixel (a window of 1440 by 900)

Here Extreme and Ultra draw four device pixels for each CSS pixel, High two and a quarter, Balanced a little over one and a half, Low one (`levels-at-two-device-pixels.json`; fifteen seconds standing was eight here).

| | Extreme | Ultra | High | Balanced | Low |
|---|---|---|---|---|---|
| Device pixels drawn, wide by high | 2,880 by 1,800 | 2,880 by 1,800 | 2,160 by 1,350 | 1,800 by 1,125 | 1,440 by 900 |
| Standing before the court: frames a second | 34.6 | 44.7 | 59.6 | 80.6 | 98 |
| median; 95th; 99th percentile, ms | 29.1; 37.4; 38.1 | 20.8; 29.6; 31.3 | 16.7; 24.9; 25.6 | 9.4; 17.3; 17.6 | 8.4; 16.8; 17.6 |

The machine's load was 8.7, 6.8, 8.4 before and 5.8, 6.4, 7.8 after. On a screen of this kind Ultra does not hold sixty either on this machine, and High does, just.

### 6c. What stands in the sea, by what it is

Standing before the court, counted from the page's own scene (`inTheSeaBeforeTheCourt`): the triangles that stand ready to be drawn, whether or not the view takes them in.

| | Extreme | Ultra | High | Balanced | Low |
|---|---|---|---|---|---|
| All, millions of triangles | 30.8 | 15.5 | 15.4 | 10.2 | 9.9 |
| Coral at its coarsest shape | 19.3 | 9.5 | 9.5 | 4.7 | 4.7 |
| as a share | 62% | 62% | 62% | 46% | 48% |

At High the rest is the court (1.2 million), rock at its second and third shapes (1.1 million each), coral at its third shape (0.5), the seabed (0.4) and the crust (0.4); the animals, the hoard, the sea's surface and the specks are small beside these. **Far coral is the largest single weight at every level.** A colony's fourth and coarsest shape in the pack is about 180 triangles (its third 1,000, its second 6,000, its first 30,000), so by the count this is some tens of thousands of colonies at High and about a hundred thousand at Extreme, each a few pixels on the screen, and nothing in the pack is coarser. It is the first thing owed (section 8), and it is why the governor's levers do so little on this machine (6d): the weight is the count of triangles, and two of the three levers do not touch it.

### 6d. Auto, twice

The tool opens the page as a visitor has it, with no level in the address, and writes down the governor's state second by second for ninety seconds, standing before the court (`levels.json`, `auto`).

**Auto on a device remembered as having held Ultra: started at Extreme, held to sixty frames a second.** Started at Extreme; held to 16.7 ms a frame (the screen's interval was heard as 16.7 ms).

| At, s (the governor's clock) | Rung | Why | The second's mean frame, ms |
|---|---|---|---|
| 17.8 | 0 to 1 | slow | 24.6 |
| 20.8 | 1 to 2 | slow | 24 |
| 23.8 | 2 to 3 | slow | 24.4 |
| 26.9 | 3 to 4 | slow | 24.5 |
| 29.9 | 4 to 5 | slow | 24.1 |
| 32.9 | 5 to 6 | slow | 24.4 |
| 36 | 6 to 7 | slow | 23.8 |
| 58.2 | 7 to 0 | proof | 23.6 |
| 64.3 | 0 to 0 | no gain | 24.5 |

At the end of the ninety seconds: rung 0, every lever at full, 40.7 million triangles drawn, the last twenty seconds' mean frame 24.2 ms; the first five seconds' 32.2, 24.6, 24.1, 24.2, 24. The page said: "This level is too much for this device, even drawn at its lightest." (advice: lower).

**Auto on a first visit (started at High), asked to hold as many frames as the screen shows.** Started at High; held to 8.3 ms a frame (the screen's interval was heard as 8.3 ms).

| At, s (the governor's clock) | Rung | Why | The second's mean frame, ms |
|---|---|---|---|
| 15.5 | 0 to 1 | slow | 14.1 |
| 18.5 | 1 to 2 | slow | 13.5 |
| 21.5 | 2 to 3 | slow | 13.5 |
| 24.6 | 3 to 4 | slow | 13.5 |
| 27.6 | 4 to 5 | slow | 13.5 |
| 30.6 | 5 to 6 | slow | 13.4 |
| 33.6 | 6 to 7 | slow | 13.4 |
| 55.7 | 7 to 0 | proof | 13.1 |
| 61.8 | 0 to 0 | no gain | 15.7 |

At the end of the ninety seconds: rung 0, every lever at full, 19.5 million triangles drawn, the last twenty seconds' mean frame 14.7 ms; the first five seconds' 16, 14.1, 13.6, 13.5, 13.5. The page said: "This level is too much for this device, even drawn at its lightest." (advice: lower).

**What the two traces show.**

- In both, the governor found the frames slow as soon as it began to judge, went down its ladder a rung every three seconds to the foot (half the pixels, 55% of the reach of the fine shapes, 70% of the reef's reach), stayed there twenty seconds, and then put the ladder to the proof.
- **From Extreme**, the second-by-second mean frame was about 24 ms at every rung: 24.6 at the top, 23.6 to 23.8 at the foot, 24.3 with everything given back. The ladder bought nothing. It was given back, and the page said the level is too much for this device, with a button to go one lower.
- **At High, asked for as many frames as this screen shows**, the mean frame was about 13.5 ms at the top, 13.2 at the foot and 14.2 to 15 with everything given back (the machine was a little busier by then). The foot was not a tenth shorter, so the same verdict.
- So **on this machine, at one device pixel, the governor's levers do almost nothing**: halving the pixels and shortening the reach of everything changed the frame by less than a millisecond. That agrees with 6a (the frames follow the triangles, most of which are far coral that the levers barely touch) and with the page's account of the draw taking 11 to 12 ms of its own thread at High and at Balanced alike (`review-2026-12-09-chatgpt.md`, section 7a). Where that time goes was not found out. On a machine held back by its pixels, which 6b suggests a screen of two device pixels would be, the first rungs should do more; that was not traced.
- **What a visitor saw meanwhile** was a picture made coarser by steps from the fifteenth second to the thirty-sixth, held coarse to the fifty-eighth, and then put back: three quarters of a minute of a changing picture for nothing, once. It does not happen again in the sitting, and by the page's code the device is then remembered as one the level was too much for, so the next visit starts a level lower (the trace does not write down what was remembered; a test does).
- **The first form of the rule was wrong, and this is how it was found.** It compared the frames at the foot with the frames when the going down began, most of a minute earlier. On this machine the first seconds of a start are slower than what follows (32 ms in the first second from Extreme, 24 after), so it read 30.9 ms against 24.2 as a gain of a fifth and left the picture at half its pixels for nothing. The proof described in section 3 replaced it the same day; these traces were taken after.

### 6e. The card, a change applied, and safe recovery

- **The card** was opened in English and in Arabic and photographed (`card-en.webp`, `card-ar.webp`), and a change made in it (the share of pixels set to three quarters) and photographed waiting to be applied (`card-en-changed.webp`). The setting was then found kept on the device as chosen, and that lever no longer the governor's: seven rungs were left to it of eight.
- **A change that needs the sea built again keeps the diver's place.** With Auto at High, the level was changed to Balanced in the card and applied. The page loaded again and drew Balanced as chosen, with nothing governed, and the diver stood within 0.2 m of where they had been (`apply-keeps-the-place` in the report; `applied-balanced.webp`).
- **Safe recovery.** With Ultra chosen and two starts marked as never having reached a picture, the page began at Low and said "The last visits did not finish starting, so DIVE began at the lightest level.", with the buttons "Use my setting" and "Not now"; "Use my setting" drew Ultra again (`safe-recovery` in the report; `recovery.webp`). The two unfinished starts were written by the tool. No start was made to fail in earnest.
- **The screen's interval is heard a little short.** The page heard this screen's interval as 7.4 to 8.2 ms in these runs where it is 8.3, because it takes a low mark among the gaps between the screen's ticks so that a busy start does not lengthen it. It makes no difference where sixty or thirty frames a second are held; where "as many as the screen shows" is asked it asks for about a tenth more than the screen can show, which changes nothing the governor does (a second of whole ticks is still not counted slow) and should be put right.

### 6f. Frame times along a route

In `review-2026-12-09-chatgpt.md`, section 7a, with the reports under `docs/gaming/evidence/dive/levels/pacing/`.

## 7. Without WebGPU, and when DIVE cannot start

DIVE is written for WebGPU. In a browser that has none, or only a software stand-in for it, the renderer DIVE is built on draws through WebGL 2 instead, and DIVE begins at Low whatever was chosen; the card of settings says why ("This browser has no WebGPU, so DIVE is drawn at its lightest level.", in seven languages). `?backend=webgl2` in the address draws through WebGL 2 in a browser that does have WebGPU, to see what such a browser is given.

- **What was seen.** On 9 December 2026, on the one machine, in Chrome with WebGPU set aside in that way, from two places (a channel of the reef and before the court). At High, named in the address (a level named there stands as its table says, through either): the same picture as through WebGPU, with the same count of triangles and draw calls from the channel (15,966,997 in 250, through both; `docs/gaming/evidence/dive/levels/high-webgpu-above-webgl2-below.webp`). At Low, which is what a browser without WebGPU is given: the same again, 5,865,164 triangles in 134 draw calls from the channel and 9,147,511 in 128 before the court through both, and pictures that, laid over each other at a quarter of their size, differ by less than one part in 255 a channel on average (`low-webgpu-above-webgl2-below.webp`).
- **What is not known.** No browser that truly lacks WebGPU has opened DIVE, on any machine. No frame times were taken through WebGL 2. Nothing is known of how long the start takes there.
- **A wrong turn, recorded so that it is not taken again.** The first look through WebGL 2 was taken from two old viewpoints of the picture tool that look at open water from under the reef's ground, and the empty blue picture was read as a fault of WebGL 2; a message that stopped the sea and told the visitor that DIVE needs WebGPU was written and then taken out, because the same empty picture came through WebGPU from those viewpoints. The README says which viewpoints to use.
- **When DIVE cannot start at all** (no WebGL 2 either, a graphics driver that fails, the ocean's data not reached), the loading mark gives way to one sentence in the visitor's language: that DIVE could not start, that it is made for a recent desktop browser with WebGPU such as Chrome or Edge, and that reloading may help. What the page itself reported stands beneath in small type, for whoever is asked about it. Before 9 December 2026 a visitor was shown only that report.

## 8. What is owed

In the order the builder would take them:

1. **A coarser far coral.** In every view measured, coral at its coarsest shape is the largest single weight in the sea (section 6), and since the change of section 9 it is suspected, not shown, that the graphics chip and what it is given hold High, Ultra and Extreme on the one machine measured: the chip's own time has not been read, and triangles have not been separated from pixels, passes and shadows (corrected after the fourth outside review). A fifth, far shape is now made in the page from the coarsest scanned one, with no change to the media pack: section 10.
2. **The coral's photographs at 1,024 pixels**, so that Balanced and Low need not fetch them at 2,048. The same pack change.
3. **The graphics chip's own time, and a signal the screen does not round.** Section 9 accounts for the page's thread; what the chip takes for a frame is still known only by what is left over. A page sees only whole ticks of the screen, so a frame's cost is known to the governor only as two ticks, or three. Where the browser gives the graphics chip's own timing it should be read as well, so that Auto can tell a sea that is just too heavy from one far too heavy, and can give a rung back without a trial.
4. **Other machines.** Everything in section 6 is one MacBook Pro. A Windows machine with a separate graphics card, one with a graphics chip in its processor, an older laptop, a tablet and a phone are owed, with the same tool and the same route. The builder has none of them; they are the founder's to arrange.
5. **A browser without WebGPU**, opened for real.
6. **What Extreme does not have** (section 1): ambient occlusion, and whatever finer media the founder allows.
7. **A person at the controls.** The card of settings was worked by a script and photographed. Nobody has yet been watched using it.

## 9. Where the frame's time went, found and put right (later on 9 December 2026)

Section 6 left one thing unanswered: the draw took 11 to 12 ms of the page's thread in every frame, at High and at Balanced alike, and it was not known why. It was found later the same day, after the third review's pack had been made and Package A merged. **Sections 6 and 7, the pack and the frame times in them are of the code before this change.** What each level fetches, draws and plants is not changed by it, and neither is the picture.

**How it was found.** `gaming/games/dive/tools/profile.ts` runs Chrome's own sampling profiler on the page's thread while the page stands in one place with the sea moving, and says how much of the time the thread was idle and where the rest went, by file and by function. Standing before the court at High, the thread was never idle: 16.3 ms of work in every frame, and 9.5 ms of it inside one call of the browser's own, `writeBuffer`, which sends a buffer of numbers to the graphics chip.

**What it was.** The scatter holds every rock and colony within reach. For each fineness of each kind it keeps where each one stands, its tint and two more values, in buffers with room for some thousands. They were marked as changing often (`DynamicDrawUsage`). The renderer DIVE is built on (three.js 0.187, through WebGPU) takes that mark to mean that the whole buffer is sent again on every render, changed or not; its own source says of such buffers that they "must be uploaded once per render". These change only when the finenesses are dealt again: each metre and a half that the diver swims for the colonies, each two and a half for the rock. So the page sent the whole reef's placing to the graphics chip several times in every frame, for nothing. The records' own things on the seabed carried the same mark.

**What was changed.** The mark is taken off (`src/view/reef/scatter.ts`, `src/view/things.ts`). A buffer is now marked for sending when it has been dealt again, with only the part of it in use asked for. (The first upload of a buffer sends it whole. Whether the renderer's other paths honour the part asked for, such as a uniform buffer for a small count or WebGL 2, has not been tested in a real renderer; that test is owed.) A test holds both (`test/reef.gtest.ts`). The animals' buffer keeps the mark, rightly: it does change in every frame.

**The picture is the same.** Fifteen of the pictures of section 6 (the five views at Extreme, High and Low) were taken again from the same places at the same moment of the page's clock and laid over the first: twelve are the same to the pixel, and in each of the other three between 10 and 31 pixels of the 2,073,600 differ, by ten parts in 255 at the most. The sum over what stands near one place is the same (`791b9a0f`, 272 rocks, 20,926 colonies, at all five levels).

**What it did**, on the one machine, which was busier than for section 6 (its load between 10 and 20 on sixteen threads, another session's builds; each report carries it). The reports are in `docs/gaming/evidence/dive/levels/after-buffers/`.

The page's thread, standing before the court for ten seconds under the profiler (`profile-before.json`, `profile-after.json`):

| | High, before | High, after | Balanced, before | Balanced, after | Extreme, after | Low, after |
|---|---|---|---|---|---|---|
| The thread's work in a frame, ms | 16.3 | 6.4 | 13.8 | 5.0 | 7.4 | 2.8 |
| of it, sending buffers to the graphics chip, ms | 9.5 | 0.2 | 8.2 | 0.2 | 0.2 | 0.2 |
| The share of the time the thread was idle | 0% | 60% | 0% | 51% | 67% | 67% |

Along the written routes, with nothing governed and no film (`pacing/`; "before" is section 7a of `review-2026-12-09-chatgpt.md`):

| Run | Load before | Frames a second | Median, ms | 95th | 99th | Worst | Over 33 ms | Over 50 ms |
|---|---|---|---|---|---|---|---|---|
| Review route at High, before (two runs) | 7.7, 10.4, 11.4; 9.4, 7.3, 7.6 | 67.8; 73.0 | 16.6; 16.6 | 18.7; 17.0 | 25.1; 22.2 | 34.3; 30.0 | 4; 0 | 0; 0 |
| Review route at High, after | 10.4, 14.0, 15.7 | 81.9 | 9.1 | 17.5 | 23.3 | 33.4 | 1 | 0 |
| Review route at Balanced, before | 7.2, 7.9, 9.5 | 78.8 | 15.8 | 16.9 | 17.6 | 41.6 | 1 | 0 |
| Review route at Balanced, after | 11.6, 11.8, 14.1 | 112.5 | 8.3 | 16.6 | 16.8 | 33.3 | 0 | 0 |
| Stress route at High, before | 14.5, 9.8, 10.5 | 64.2 | 16.6 | 25.0 | 25.1 | 34.3 | 5 | 0 |
| Stress route at High, after (cut short: it ended at the second of its three jumps, so it is not the same route as the run before; noted after the fourth outside review) | 17.8, 12.9, 13.6 | 83.6 | 8.9 | 17.0 | 17.7 | 41.7 | 2 | 0 |

In the page's own account the draw now takes 3.2 ms of the thread in a frame along the review route at High (worst 6.1), where it took 12.0 (worst 24.9).

The five levels standing before the court, in a window of 1920 by 1080 at one device pixel (`levels.json`; load 20.4, 14.5, 13.0 before and 13.0, 13.2, 12.8 after; "before" is the table of 6a, taken with the load at 4.4, 5.3, 6.6):

| | Extreme | Ultra | High | Balanced | Low |
|---|---|---|---|---|---|
| Frames a second, before | 40.7 | 70.1 | 72.2 | 80.1 | 98.1 |
| Frames a second, after | 47.2 | 65.7 | 68.0 | 106.2 | 120.0 |
| median; 95th; 99th percentile; worst frame, ms, after | 21.9; 25.7; 27.5; 33.9 | 16.6; 20.4; 25.0; 27.0 | 16.6; 17.4; 24.2; 25.5 | 8.3; 16.7; 16.9; 17.7 | 8.3; 9.2; 9.3; 9.4 |

At two device pixels to a CSS pixel (1440 by 900; `levels-at-two-device-pixels.json`; load 9.7, 11.1, 12.7): Extreme 32.6 frames a second, Ultra 39.9, High 53.6, Balanced 98.5, Low 120.0, where 6b had 34.6, 44.7, 59.6, 80.6 and 98.0.

Because the machine's load was not the same from one table to the next, High and Balanced were also taken three times back to back in six minutes, the code with the change, the code without it, and the code with it again (`back-to-back.json`): at High 63.8, 71.1 and 65.8 frames a second; at Balanced 93.9, 78.5 and 104.5.

**What it means.**

- **At Balanced and at Low the page was being held back by its own thread, and no longer is.** Low now draws a frame for every tick of this screen (120 a second, 99th percentile 9.3 ms).
- **At High, Ultra and Extreme, standing before the court, the frames did not shorten**, and the back-to-back runs show no gain at High (64 and 66 with the change, 71 without, which on this loaded machine is no difference to rely on, in either direction). The thread there is now idle six tenths of the time, so what holds those levels is something other than the page's own thread: most likely the graphics chip and what it is given to draw. *Corrected on 9 December 2026 after the fourth outside review (`review-4-2026-12-09-chatgpt.md`):* an earlier wording here said this was "now shown" and that the count of triangles was the limit. It is not shown: the chip's own time was not read, and the triangles were not separated from the pixels, passes and shadows. It is suspected, and the far-coral trial of section 10 is the first controlled test of it. The words "did not shorten" are also too broad: the first comparison above shows Extreme gaining (40.7 to 47.2), and at two device pixels the upper levels came out slower. Short runs on a loaded machine settle neither direction.
- **Along the route, where most views hold less than the court's, High is faster too**: 81.9 frames a second against 67.8 and 73.0, with the median frame at one tick of the screen instead of two.
- **Auto's levers now do something** (below). In section 6d they changed nothing, because the frame was held by work that no lever touched.
- **On a slower processor this should matter more than it does here.** Ten milliseconds of a fast processor's frame is several times that on a modest one. That is an expectation and not a measurement: no other machine has run DIVE.
- **What is left on the page's thread at High** is about 6.4 ms a frame: the renderer's own bookkeeping (2.2 ms), the animals (about 2 ms: their steering, their moving and the looking-up of the ground under them), and small things. The dealing of finenesses is still done whole in one frame when it comes (about 5 ms, up to 12).
- **The chip's own time is still not read.** The profile is of the page's thread. How long the graphics chip takes for a frame is known only by what is left over.

**Auto, traced again** (`levels-with-auto.json`, `auto`; ninety seconds each, standing before the court; the five levels' frames in that report were taken with the load at 25 and are not the table above):

- **From Extreme, held to sixty frames a second**: the governor went down six rungs between the 19th second and the 34th, the second's mean frame fell from about 27 ms to 16.7 ms, and it stayed there for the rest of the ninety seconds at rung 6 (six tenths of the pixels each way, six tenths of the reach of the fine shapes, eight tenths of the reef's reach). The page had no advice to give. So Auto now holds sixty at Extreme on this machine, by drawing a coarser picture; whether Extreme drawn at six tenths of its pixels is better to look at than Ultra drawn whole is a judgement nobody has made.
- **At High, asked for as many frames as this screen shows**: down to the foot of the ladder by the 25th second (half the pixels each way), the mean frame from about 17 ms to between 8.3 and 8.6, where it stayed. One rung was tried back at the 71st second, was slow, and was taken away again.
- In section 6d the same two cases ended with the ladder gone down for nothing and given back. The proof at the foot of the ladder was not reached in either trace this time, because the ladder worked.

## 10. The far coral, the deal, and a start that no longer holds the page (evening of 9 December 2026)

Measured on the same machine (Apple M4 Max, 120 Hz screen), with the machine's load given beside each figure, because
it moved between runs (between about 7 and 18 on sixteen threads). The reports are in
`docs/gaming/evidence/dive/levels/far-shape/` and `docs/gaming/evidence/dive/browser-safety/`.

### 10a. A fifth, coarser shape for far coral

Section 9 found that far coral was the largest share of the sea's triangles: 9.5 million of 15.4 million at High. The
cause was not the scans' coarsest shape (180 to 500 triangles each) but how many small colonies stand far off, each a
few pixels across. Where a level draws four finenesses of coral, a fifth is now made in the page from the coarsest:
its points are gathered on a grid and merged, then stretched back to the scan's own size, so that a colony keeps its
outline (`src/view/reef/far.ts`; 12 to 40 triangles from the real scans). It is used beyond the fourth fineness's
distance. The reef itself does not change: the sum of what is planted within 40 m of the court is 791b9a0f at every
level, as before.

| level | sea's triangles before | after |
| --- | --- | --- |
| Extreme | 30.8 M | 19.4 M |
| Ultra | 15.5 M | 9.45 M |
| High | 15.36 M | 9.29 M |
| Balanced | 10.2 M | 7.77 M |
| Low | 9.93 M | 7.48 M |

Standing before the court (`levels-with-auto.json`, load 6.6 to 9.1): Extreme 58.8 frames a second (median 16.7 ms,
p99 25.8), Ultra 80.7, High 85.9, Balanced 115.6, Low 120. Back to back, with the fifth shape, without it, and with it
again: Extreme 50.3, 47.2, 57.4; High 76.0, 66.0, 82.4; Balanced 107.1, 97.7, 115.6. The gain is real but smaller than
the triangles suggest, and the runs differ among themselves by about as much as the gain at Extreme. At two device
pixels (`levels-at-two-device-pixels.json`): Extreme 37.3, Ultra 47.4, High 65.8, Balanced 113.1, Low 120.

The pictures were compared, with and without, from the same poses: the largest difference was 13,147 pixels of about
two million, more than 8 levels in 255, at High looking down on the court; magnified two times, the crops could not be
told apart by eye.

### 10b. Each fineness worked out once a deal

A deal of finenesses worked out each item's fineness twice. It now keeps it from the first pass. On the review route at
High the deal's mean went from 4.82 ms to 4.74 and its worst from 11.9 to 10.8; at Balanced from 2.47 to 2.05 (worst 5.9
to 5.0). A small gain: the deal is still whole in one frame. Spreading it over frames, as the fourth review asks
(no more than 4 ms in a frame), is owed.

### 10c. The review routes again

| route | load before | frames a second | median | p95 | p99 | worst | over 50 ms |
| --- | --- | --- | --- | --- | --- | --- | --- |
| High, before (ev4) | 10.4 | 81.9 | 9.1 | 17.5 | 23.3 | 33.4 | 0 |
| High, after | 9.4 | 105.1 | 8.3 | 16.7 | 17.5 | 67 | 4 |
| High, after, again | 12.7 | 105.7 | 8.3 | 16.7 | 17.2 | 41.4 | 0 |
| Balanced, before | 11.6 | 112.5 | 8.3 | 16.6 | 16.8 | 33.3 | 0 |
| Balanced, after | 16.5 | 118.1 | 8.3 | 8.9 | 16.6 | 25 | 0 |

The first High run after the change had four frames of 59 to 67 ms, two pairs at 151.9 and 159.0 seconds; the page's own
account of them shows only the usual work (animals about 3 ms, drawing about 4.5 ms), so the time was spent outside
the page's measured work. The same route run again had none. They are not explained. The stress route was again cut
short at its second jump (it ended at 175 seconds, leg 13): the tool still does not fail or label it, and that is owed.

Auto, from Extreme, again ended with its triangle counter at 0, as in section 9. The cause is not yet found; owed.

### 10d. The start holds the page for less long (corrected after the fifth review: a task of about 1.5 s remains)

The browser check of this change (`tools/safety.ts`) found that the start held the page's thread for about 15 seconds
without a break at High, after the files had come: making the animals (5 s), the reef around the diver (5.9 s), the
seabed squares (1.2 s) and compiling the drawing pipelines inside one draw (2.4 s). Nothing on the loading screen could
move, and a browser would offer to close the page. Now:

- the reef, its crust and the seabed are made in slices of 50 ms, with a frame painted between them. The same squares
  are made in the same order: what is planted within 40 m is the same with the slices and without them
  (168 rocks, 23,820 colonies, sum 0b827d3a, the check's own place; `?slices=off` makes them whole as before);
- the animals' skins, the fish species and the court's parts are made one at a time with a pause between;
- the pipelines are prepared with three.js's `compileAsync` before the warming draw.

The longest stretch with no answer from the page while loading went from about 15 seconds to 3.9 (painting the turtle's
skin, one piece of work). The start as a whole took 17.7 seconds before and about 18 after. Painting the turtle's skin
in pieces, or off the page's thread, is owed.

### 10e. The screen's rate, heard more truly (corrected after the fifth review: the estimate still drifted while drawing; fixed in the change after it)

The screen's interval was taken as the tenth of the way up the ticks heard while starting. On this 120 Hz screen that
read 7.4 ms, not 8.33: a browser's ticks come early and late by turns, and the early ones are the short ones. It is
now the middle tick, set to the nearest rate screens are made with when within 4% of one (`snapRefresh`,
`src/view/govern.ts`). A test gives ticks jittered by 1.5 ms at 60, 120, 144 and 165 Hz.

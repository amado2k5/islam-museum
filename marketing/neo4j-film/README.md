# Fourteen centuries in a graph: the Neo4j film

A narrated film of 66 seconds (1920×1080, 30 fps) about the graph service: what Neo4j is and why a graph matters
to people and to AI agents, then the museum's own graph shown from its real pages, the 3D view first. Requested by
the founder on 3 December 2026 in the style of `marketing/build-speed/`, and built the same way, with
[HyperFrames](https://hyperframes.heygen.com). It shares the fonts, the mark and the sound effects with
`marketing/trailer/` through symlinks under `assets/`.

It is a second, faster film beside `marketing/graph-launch/` (67 seconds, captions and music, no voice).

**Recorded from the live site on 4 December 2026**, and the end card says so. The first cut, of 3 December, was
recorded from a local build, because the service and its pages were not live that day
(`api.islam.museum/v1/graph/health` and `islam.museum/en/graph/views/` answered 404). The graph service went live in
production on 4 December 2026 and the Arabic and English pages followed that evening; every page in the film was then
captured again from `https://islam.museum`, reading `https://api.islam.museum/v1/graph`. The live database held the
load of 3 December (graph commit `84d77a90f5b`), so every figure is the one of the first cut: five of the six still
pages came out byte for byte the same as from the local build, and the sixth differs only in how the page happened to
lay out five points. The voice, the music and the timing are unchanged. **After the production database is synced
again, the figures move.** The film is not recorded again for that alone (founder, 6 December 2026: a video need not
always match the live totals, since the museum says publicly that data is loaded continuously). Each count on screen
carries the date it was read, and that date must stay beside it.

**Recorded again from the live site on 6 December 2026**, after the founder's production sync of 5 December 2026
(run 47554820681, graph commit `6de036ee3929`): the database then held 95,118 nodes and 131,759 relationships, so
every page was captured again, every figure on screen was read again from the page that shows it, the line that
says the two counts was spoken again by the same local voice, and the film was re-timed from the voice (66 seconds,
half a second longer). The end card and the scale scene give the date. The paragraph above describes the cut of
4 December, which is kept beside the new file. The steps are in `docs/engineering/107-build-sync-deploy-guide.md`,
section 17.

## Storyboard

The voice is the clock: `scripts/retime.mjs` works out every cut and every word-timed picture from the recorded lines,
so the times below move whenever the voice is recorded again (`script/timeline.json` has the current ones).

| Seconds | Scene | On screen | Said |
|---|---|---|---|
| 0–11 | `open` | A table of rows lets go of its grid and becomes a graph; a road is traced through it | Most databases store rows. Neo4j stores relationships. It's how people think. And it's what AI agents and robots need: facts they can trace. |
| 11–20.2 | `scale` | The view pulls back; the two counts run up | So we put fourteen centuries of Islamic history into one. Ninety-five thousand nodes. A hundred and thirty-one thousand relationships. |
| 20.2–24 | `v3d` | The 3D view on al-Shafi'i: "Turn slowly" is pressed, the camera goes into the cloud as it turns | Turn a scholar's world in three dimensions. |
| 24–29.2 | `whole` | The whole-graph view: "Baghdad" is typed into "Find on the map" and the map flies there | See the best-connected records at once, and fly to any one of them. |
| 29.2–33.5 | `years` | The timeline view on Malik ibn Anas | Lay teachers and students along the Hijri centuries. |
| 33.5–38 | `grid` | The matrix view, then the shape view (chord diagram, then the bars by century) | Read it as a grid. Or see what the whole graph is made of. |
| 38–44.2 | `chain` | The workbench: the question, then the chain of evidence, each step ringed on "step by step" | Ask how two scholars are connected, and get the road, step by step, with its sources. |
| 44.2–49 | `positions` | The workbench on the recorded positions of one matter, then the panel's last line | Where scholars disagreed, see each recorded position. No verdict. |
| 49–51.2 | `arabic` | The workbench in Arabic | In seven languages. |
| 51.2–56 | `agents` | One call to the MCP endpoint and its answer; the six tool names | And AI agents can ask the same graph, through six open tools. |
| 56–66 | `end` | Open data, open code, free to build on; the mark; where and how it was recorded | Open data. Open code. Free to build on. islam.museum |

The first ten seconds are drawn (`compositions/world.html`): an illustration of the sentence being spoken, not a
picture of the museum's data. Everything from 20 s to 51 s is the real page, captured as the page drew it.

## Every claim and where it is from

Read on 3 December 2026, again on 4 December 2026, and again on 6 December 2026, the day the film was last captured
from the live site (after the production sync of 5 December). Read each again after any sync of the production
database.

| In the film | Source (read from the live site and service, 6 December 2026) |
|---|---|
| "Most databases store rows." | A general statement: relational databases, the commonest kind, keep rows in tables |
| "Neo4j stores relationships." "A graph database." | Neo4j's own description of its product: a graph database that stores nodes and the relationships between them |
| "It's how people think. And it's what AI agents and robots need: facts they can trace." | The film's own opinion, not a measurement. It claims nothing about the museum: the museum has no robot integration, and the film shows none. What machines get is the MCP endpoint of scene `agents` |
| "Fourteen centuries of Islamic history" | The museum's scope (`AGENTS.md`) |
| 95,118 nodes, 131,759 relationships | `https://api.islam.museum/v1/graph/health` on 6 December 2026: graph commit `6de036ee3929`, synced 5 December 2026 at 18:42 UTC (run 47554820681). The voice rounds both down. The cut of 4 December said 93,517 and 130,565, the load of 3 December |
| al-Shafi'i, and 64 records around him (65 on the page); 27 works, 20 people, 8 passages, 5 concepts | The 3D page's own status line and legend (`/v1/graph/neighborhood?slug=person/al-shafii&depth=1`) |
| 1,000 records, 3,268 relations; Baghdad, 1,234 connections on record | The whole-graph page's status line and the panel it opens on Baghdad (`/v1/graph/backbone?limit=1000`) |
| Malik ibn Anas, teachers above and students below | The timeline page (`/v1/graph/lineage?scholar=person/malik-ibn-anas&depth=2`) |
| 49 records, 64 relations | The matrix page's status line |
| 91,816 records of 26 kinds, 129,252 relations of 78 types | The shape page's status line (`/v1/graph/shape`) |
| Malik ibn Anas to Ahmad ibn Hanbal in three steps, each with its source | The workbench page as captured: three cards, each printing a source. It is the road the graph holds, not the only one history knows |
| "see each recorded position. No verdict." | The workbench on `concept/adalat-al-sahaba` with the first position on record (the Sunni one) opened; the ringed line is the page's own: "Each position is listed as the record states it, attributed and cited. The museum gives no verdict." |
| "In seven languages" | Said over the workbench, whose interface text is in seven language files (`scripts/workbench.test.ts`). The five views of scenes `v3d` to `grid` are written in Arabic and English only, and the film does not say otherwise |
| The agent's call and answer; "six open tools"; "No key" | One `tools/call` of `find_historical_connection` in chain-of-learning mode against the live service (`https://api.islam.museum/v1/graph/mcp`) on 6 December 2026 (made on 3 and 4 December too), with the same three steps each time; the answer's three steps are written as the chain they are. `tools/list` returns the six names shown. The Worker checks no key (`workers/graph-api/src/index.js`); it limits each caller to 60 requests a minute |
| "Open data. Open code. Free to build on." "Data CC0 · Code MIT · Articles CC BY-SA 4.0" | `LICENSE`, `LICENSE-CONTENT.md` |
| "Kept in git · Neo4j AuraDB · Cloudflare Workers" | ADR 0003, `docs/engineering/93-neo4j-graph-api.md`. It names the tools used and implies no endorsement; no Neo4j logo is used |
| "Records drafted by AI agents from named sources; most are drafts no editor has read." | `python3 scripts/report/claims_audit.py` at `a11e36b4e18` (6 December 2026): 90.2% AI-named, 76.5% draft |

The film does not say "first", "verified", "authenticated" or "hallucination-free" and gives no speed
(`docs/architecture/COMPETITIVE_LANDSCAPE_AND_BREAKTHROUGH_DESIGN.md` section 4). The voice does not say the service
is live; the end card's note of where the film was recorded is its only statement of that.

## How it is made

```bash
# 1. the pages, frame by frame (from the repository root; the repository's own Playwright)
node marketing/neo4j-film/scripts/capture.mjs --site https://islam.museum
```

```bash
# 2. the voice, the timing, the music, the checks and the render (from this folder)
cd marketing/neo4j-film
HYPERFRAMES_PYTHON="$PWD/.venv-voice/bin/python" node scripts/voice.mjs
node scripts/retime.mjs
node scripts/build-beat.mjs
node scripts/build-audio.mjs
npm run check
npm run render -- --quality delivery --video-frame-format png -o renders/islam-museum-neo4j-film-en.mp4
```

- **`scripts/capture.mjs`** opens each page in its dark theme at 1920×1080 and writes `assets/footage/`. The two
  scenes that move (the 3D turn, the flight to Baghdad) are captured under a controlled clock, one photograph per
  film frame, so the motion is even however slow the machine is. The others are one photograph at twice the size.
  Nothing is drawn onto a page. It also writes `boxes.json`: where on each page the drawing, the buttons and the
  lines the film points at are. The framings in `compositions/*.html` are computed from those boxes by hand; if a
  page's layout changes, they must be computed again. Before a moving scene is recorded the script checks that the
  view sits where it was framed, and stops if the page has not settled; it also writes `whole-first.png`, the frame
  the whole-graph scene holds before its recording starts. For a local build, serve the compiled pages and the Worker
  as `marketing/graph-launch/README.md` describes and pass `--site http://localhost:4371`.
- **`scripts/voice.mjs`** speaks each line of `script/en.json` with a local Kokoro voice of the HyperFrames CLI
  (`am_michael`, speed 1.15 for every line), one file per line. A line's `pauses` lengthen its natural pauses and
  `parts` speaks it as separate sentences; both are placed by the sound itself. It writes each line's length and when
  each word starts. It needs `kokoro-onnx` and `soundfile` in a Python environment
  (`python3 -m venv .venv-voice && .venv-voice/bin/pip install kokoro-onnx soundfile`).
- **`scripts/retime.mjs`** times the film from the voice: the breath between the opening lines, the silence between
  shots, the cuts (on the music's eighth notes), every word-timed picture and every sound effect. It writes the times
  into `script/timeline.json`, `script/en.json`, `index.html` and the `/*T*/` block of each composition. Run it
  after any change to the voice; nothing in the compositions is timed by hand.
- **`scripts/build-beat.mjs`** synthesises the music, an electronic beat at 120 a minute, the way
  `marketing/build-speed/` makes its bed: no samples. It is laid out from the timeline: soft from the word "Neo4j",
  a build, the drop on the first product shot, a lift on the workbench, no drums under the end card, one hit on
  "islam.museum". **`scripts/build-audio.mjs`** lowers it under each line and raises it between them. Any other track
  can be tried with `--track <file> --from <seconds>`; the six tracks of the museum's own suite were tried first
  (the founder chose a beat instead).
- The sound effects are HyperFrames' bundled ones (`marketing/trailer/README.md` says how to put them in place).
  Captured pages, voice, music and renders are not in git (`.gitignore`).

## Review notes

- `npm run check` passes with no errors.
- Frames across the project and from the finished file were looked at after every change.
- The finished file: H.264, 1920×1080, 30 frames a second, AAC stereo, 65.5 seconds, about 39 MB; −14.1 LUFS
  integrated, peak −1.0 dBFS.
- **The sound was measured, transcribed and reviewed by a model, not listened to by the agent that built it.** The
  founder listened and chose this voice and asked for a beat instead of the museum's own music. On his instruction
  the audio was given to Gemini (in his browser, 3 December 2026) for its pauses and flow. What it found and what was
  done: lines colliding at 0.2 to 0.5 s (now 0.55 to 0.65 s for the opening lines), dead air of 3.6 s and 2.7 s
  between shots (now 1.0 to 1.7 s), the voice late for the music's drop (now 0.1 s after it), a false pause inside
  "AI agents" and "Neo4j" (respelled for the voice), pauses too short after full stops (lengthened). Its second
  listen confirmed those and found two pauses the first repair had put inside a phrase ("Open | code", "step | by
  step"); both were real and came from placing pauses by a recogniser's word times, which `scripts/voice.mjs` no
  longer does. Its third listen found nothing left to fix. Gemini's own timestamps drifted by up to five seconds
  and were not used; positions were measured. A model's review is not a person's: the founder's ear decides.
- **A fault of the 3 December cut, found on 4 December while comparing the two captures:** for about the first
  second of the whole-graph scene the page sat lower in the frame and then jumped into place. The local capture had
  started while the page was still settling its scroll, and the still the scene opens on was taken from that moment.
  The agent's review of frames on 3 December missed it. The capture from the live site starts settled, the script now
  checks for it, and frames of the finished file at 24.2 and 24.9 seconds were looked at.
- The 4 December file: 65.5 seconds, about 39 MB, −14.1 LUFS integrated, peak −1.0 dBFS, the same sound as before.
- **The 6 December file:** 66 seconds, about 39.5 MB, −14.2 LUFS integrated (peak not measured). The agent looked at
  thirteen frames across the scenes; each figure in the table above was seen on its frame. Not yet done: **the founder
  has not heard the new voice line** ("Ninety-five thousand nodes. A hundred and thirty-one thousand relationships."),
  spoken by the same local voice with the same settings. `npm run check` passes with no error and one warning: the
  shape scene's line "91,816 records of 26 kinds. 129,252 relations of 78 types." is on screen for 2.33 seconds, under
  the reading floor of 2.63 seconds the check uses; the scene's length follows the voice and was left as it is.
- `scripts/retime.mjs` matched the two counts by the words of 3 December ("93…", "130…") and stopped when the voice
  said the new ones; it now matches the counts whatever the day's figure.
  Its picture was checked by the agent from frames; nobody has watched it through yet.
- Not checked: playback on LinkedIn itself, and the film on a phone.
- No vertical cut and no Arabic cut yet.

# Fourteen centuries in a graph: the Neo4j film

A narrated film of 64.5 seconds (1920×1080, 30 fps) about the graph service: what Neo4j is and why a graph matters
to people and to AI agents, then the museum's own graph shown from its real pages, the 3D view first. Requested by
the founder on 3 December 2026 in the style of `marketing/build-speed/`, and built the same way, with
[HyperFrames](https://hyperframes.heygen.com). It shares the fonts, the mark and the sound effects with
`marketing/trailer/` through symlinks under `assets/`.

It is a second, faster film beside `marketing/graph-launch/` (67 seconds, captions and music, no voice).

**Recorded from a local build**, because the service and its pages were not live on 3 December 2026
(`api.islam.museum/v1/graph/health` and `islam.museum/en/graph/views/` answered 404). The end card says so. Capture
it again from the live site before it is posted (below), and change the end card's first note in
`compositions/end.html` to the live site and the day.

## Storyboard

The voice is the clock: each scene starts just before its line, and words on screen land on the word that says them
(`script/en.json` has every line and its start).

| Seconds | Scene | On screen | Said |
|---|---|---|---|
| 0–10.2 | `open` | A table of rows lets go of its grid and becomes a graph; a road is traced through it | Most databases store rows. Neo4j stores relationships. It's how people think. And it's what AI agents and robots need: facts they can trace. |
| 10.2–18 | `scale` | The view pulls back; the two counts run up | So we put fourteen centuries of Islamic history into one. Ninety-three thousand nodes. A hundred and thirty thousand relationships. |
| 18–24 | `v3d` | The 3D view on al-Shafi'i: "Turn slowly" is pressed, the camera goes into the cloud as it turns | Turn a scholar's world in three dimensions. |
| 24–30.2 | `whole` | The whole-graph view: "Baghdad" is typed into "Find on the map" and the map flies there | See the best-connected records at once, and fly to any one of them. |
| 30.2–34 | `years` | The timeline view on Malik ibn Anas | Lay teachers and students along the Hijri centuries. |
| 34–38.4 | `grid` | The matrix view, then the shape view (chord diagram, then the bars by century) | Read it as a grid. Or see what the whole graph is made of. |
| 38.4–44.2 | `chain` | The workbench: the question, then the chain of evidence, each step ringed on "step by step" | Ask how two scholars are connected, and get the road, step by step, with its sources. |
| 44.2–48.6 | `positions` | The workbench on the recorded positions of one matter, then the panel's last line | Where scholars disagreed, see each recorded position. No verdict. |
| 48.6–50.6 | `arabic` | The workbench in Arabic | In seven languages. |
| 50.6–55.6 | `agents` | One call to the MCP endpoint and its answer; the six tool names | And AI agents can ask the same graph, through six open tools. |
| 55.6–64.5 | `end` | Open data, open code, free to build on; the mark; where and how it was recorded | Open data. Open code. Free to build on. islam.museum |

The first ten seconds are drawn (`compositions/world.html`): an illustration of the sentence being spoken, not a
picture of the museum's data. Everything from 18 s to 50.6 s is the real page, captured as the page drew it.

## Every claim and where it is from

Read on 3 December 2026. Read each again on the day the film is captured from the live site.

| In the film | Source on 3 December 2026 |
|---|---|
| "Most databases store rows." | A general statement: relational databases, the commonest kind, keep rows in tables |
| "Neo4j stores relationships." "A graph database." | Neo4j's own description of its product: a graph database that stores nodes and the relationships between them |
| "It's how people think. And it's what AI agents and robots need: facts they can trace." | The film's own opinion, not a measurement. It claims nothing about the museum: the museum has no robot integration, and the film shows none. What machines get is the MCP endpoint of scene `agents` |
| "Fourteen centuries of Islamic history" | The museum's scope (`AGENTS.md`) |
| 93,517 nodes, 130,565 relationships | `/v1/graph/health` of the local service, loaded from commit `84d77a90f5b`; both AuraDB instances were loaded from the same commit that day. The voice rounds both down |
| al-Shafi'i: 63 records; 27 works, 18 people, 8 passages, 5 concepts | The 3D page's own status line and legend (`/v1/graph/neighborhood?slug=person/al-shafii&depth=1`) |
| 1,000 records, 2,780 relations; Baghdad, 1,189 connections on record | The whole-graph page's status line and the panel it opens on Baghdad (`/v1/graph/backbone?limit=1000`) |
| Malik ibn Anas, teachers above and students below | The timeline page (`/v1/graph/lineage?scholar=person/malik-ibn-anas&depth=2`) |
| 49 records, 65 relations | The matrix page's status line |
| 90,224 records of 26 kinds, 128,102 relations of 78 types | The shape page's status line (`/v1/graph/shape`) |
| Malik ibn Anas to Ahmad ibn Hanbal in three steps, each with its source | The workbench page as captured: three cards, each printing a source. It is the road the graph holds, not the only one history knows |
| "see each recorded position. No verdict." | The workbench on `concept/adalat-al-sahaba` with the first position on record (the Sunni one) opened; the ringed line is the page's own: "Each position is listed as the record states it, attributed and cited. The museum gives no verdict." |
| "In seven languages" | Said over the workbench, whose interface text is in seven language files (`scripts/workbench.test.ts`). The five views of scenes `v3d` to `grid` are written in Arabic and English only, and the film does not say otherwise |
| The agent's call and answer; "six open tools"; "No key" | One `tools/call` of `find_historical_connection` in chain-of-learning mode against the local service on 3 December 2026; the answer's three steps are written as the chain they are. `tools/list` returns the six names shown. The Worker checks no key (`workers/graph-api/src/index.js`); it limits each caller to 60 requests a minute |
| "Open data. Open code. Free to build on." "Data CC0 · Code MIT · Articles CC BY-SA 4.0" | `LICENSE`, `LICENSE-CONTENT.md` |
| "Kept in git · Neo4j AuraDB · Cloudflare Workers" | ADR 0003, `docs/engineering/93-neo4j-graph-api.md`. It names the tools used and implies no endorsement; no Neo4j logo is used |
| "Records drafted by AI agents from named sources; most are drafts no editor has read." | `python3 scripts/report/claims_audit.py` at `3811afd65e8`: 91.8% AI-named, 76.0% draft |

The film does not say "first", "verified", "authenticated" or "hallucination-free", gives no speed, and does not
say the service is live (`docs/architecture/COMPETITIVE_LANDSCAPE_AND_BREAKTHROUGH_DESIGN.md` section 4).

## How it is made

```bash
# 1. the pages, frame by frame (from the repository root; the repository's own Playwright)
node marketing/neo4j-film/scripts/capture.mjs --site https://islam.museum
```

```bash
# 2. the voice, the music bed, the checks and the render (from this folder)
cd marketing/neo4j-film
HYPERFRAMES_PYTHON="$PWD/.venv-voice/bin/python" node scripts/voice.mjs
node scripts/build-audio.mjs
npm run check
npm run render -- --quality delivery --video-frame-format png -o renders/islam-museum-neo4j-film-en.mp4
```

- **`scripts/capture.mjs`** opens each page in its dark theme at 1920×1080 and writes `assets/footage/`. The two
  scenes that move (the 3D turn, the flight to Baghdad) are captured under a controlled clock, one photograph per
  film frame, so the motion is even however slow the machine is. The others are one photograph at twice the size.
  Nothing is drawn onto a page. It also writes `boxes.json`: where on each page the drawing, the buttons and the
  lines the film points at are. The framings in `compositions/*.html` are computed from those boxes by hand; if a
  page's layout changes, they must be computed again. For a local build, serve the compiled pages and the Worker as
  `marketing/graph-launch/README.md` describes and pass `--site http://localhost:4371`.
- **`scripts/voice.mjs`** speaks each line of `script/en.json` with the local Kokoro voice of the HyperFrames CLI
  (`af_heart`, speed 1.12), one file per line, and measures it. It needs `kokoro-onnx` and `soundfile` in a Python
  environment (`python3 -m venv .venv-voice && .venv-voice/bin/pip install kokoro-onnx soundfile`). If a line's
  length changes, move the `data-start` values in `index.html` and the `at` values in `script/en.json` together.
- **`scripts/build-audio.mjs`** cuts the museum's own track "Fourteen Centuries" so that its lift falls on the first
  product shot (18 s), lowers it under each line and raises it between them.
- The sound effects are HyperFrames' bundled ones (`marketing/trailer/README.md` says how to put them in place).
  Captured pages, voice, music bed and renders are not in git (`.gitignore`).

## Review notes

- `npm run check` passes with no errors. Warnings kept on purpose: the matrix shot's one supporting line is on screen
  1.2 s, and the recording in `compositions/whole.html` starts 0.9 s into its scene.
- 25 frames across the film were looked at, and the affected ones again after each change.
- The finished file: H.264, 1920×1080, 30 frames a second, AAC stereo, 64.5 seconds, about 40 MB; −14.6 LUFS integrated,
  peak −1.1 dBFS; 22 frames pulled from it were looked at. A smaller copy (CRF 20, about 16 MB) was made for sending.
- **The sound was measured and transcribed, not listened to.** The voice was transcribed back by Whisper and every
  word came back as written, "Neo4j" and "Hijri" included. Whether the voice sounds right for an advertisement is for
  a person to judge. The founder's films are usually narrated with ElevenLabs; a recording or another voice can
  replace the files in `assets/audio/voice/` line for line.
- Not checked: playback on LinkedIn itself, and the film on a phone.
- No vertical cut and no Arabic cut yet.

# The Living Archive: a launch film for the graph service

A film of about 67 seconds, 1920×1080, for LinkedIn, showing the graph service and the pages that use it: the
workbench, a chain of evidence, the Arabic interface, the timeline of generations, the 3D view, the whole graph, the
recorded positions, and an AI agent's call. Requested by the founder on 3 December 2026.

| File (in `renders/`, not in git) | Length |
|---|---|
| `islam-museum-neo4j-launch-en.mp4` | 1:07 |
| `islam-museum-neo4j-launch-en.srt` | the narration as subtitles, for players that take a file |

**The first cut (3 December 2026) was recorded from a local build**, because the service and its pages were not
live: `api.islam.museum/v1/graph/health` and `islam.museum/en/graph/workbench/` answered 404 that day. Its end card
says so ("Recorded from a local build of the site, before it went live, 3 December 2026"). **Record it again from
the live site before it is posted** (the command is below); the end card then says "the live site" and the date.

**No voice yet.** The captions carry the film, and the narration is written (`say` in `script/en.json`, and in the
`.srt` file) for a voice to be added. The founder's films are usually narrated with ElevenLabs; the Place-map film
used a local voice (`marketing/place-walkthrough/README.md`). Music: the museum's own "Fourteen Centuries".

## Storyboard

| # | Scene | On screen | Caption | Seconds |
|---|---|---|---|---|
| 1 | problem | A title card | Fourteen centuries of scholarship are online. Mostly as separate pages. | 6 |
| 2 | archive | The workbench on its first exhibit: the four Sunni imams, their teachers and students, as a tree | The Living Archive: the museum's knowledge graph, opened as a workbench. | 7 |
| 3 | connection | Trace a connection, Malik ibn Anas to Ahmad ibn Hanbal, chain of learning, read as a chain of evidence: three steps, each with its sources | Ask how two scholars are connected. It answers step by step, with its sources. | 9 |
| 4 | arabic | The workbench in Arabic, right to left, on Malik ibn Anas | In Arabic it reads right to left, as it should. Seven interface languages. | 6 |
| 5 | generations | The timeline view: Malik ibn Anas, teachers above, students below, Hijri and Gregorian rulers | A scholar's teachers and students, along the Hijri years of their lives. | 7 |
| 6 | threed | The 3D view of al-Shafi'i's neighbourhood, turning | Turn a neighbourhood in three dimensions. | 6 |
| 7 | whole | The whole-graph view at 2,000 records; "Baghdad" is typed and the map flies there | The best-connected records at once. Type a name and fly to it. | 8 |
| 8 | positions | The workbench on the recorded positions of one contested matter | Where scholars disagreed: each position, who held it, where it is written. No verdict. | 7 |
| 9 | agents | A card with one real call to the MCP endpoint and what it answered | AI agents can ask the same graph, and get the sources back with the answer. | 8 |
| 10 | end | The name, the size of the graph, the licences and the stack, and where and when it was recorded | islam.museum | 7 |

The specification asked for a "Century Time-Machine slider". The film shows the timeline of generations instead: it
makes the same point (the graph read along the centuries) in a picture that needs no pointer movement. The slider
is in the workbench's filters and is in scene 2's frame.

## Every claim and where it is from

Read on 3 December 2026. Read each again before the film is recorded on a later day; the recorder takes the last two
rows from the service itself, and stops if it cannot.

| In the film | Source on 3 December 2026 |
|---|---|
| "Fourteen centuries of scholarship are online. Mostly as separate pages." | A general statement about the field, not a measurement. The brief the film answers also asked for "trapped in hallucination-prone AI"; that is not said |
| The four Sunni imams exhibit: 38 records, 35 links | The page itself (`site/src/data/workbench-presets.json`, exhibit `four-imams`) |
| Malik ibn Anas to Ahmad ibn Hanbal in three steps, each with its sources | `/v1/graph/path?from=person/malik-ibn-anas&to=person/ahmad-ibn-hanbal&mode=scholarly_chain&excludeUnverified=true`: Malik taught Yahya ibn Yahya al-Laythi, who taught Muhammad ibn Waddah, who studied under Ahmad ibn Hanbal; every step carries its own source. It is the road the graph holds, not the only one history knows |
| "It answers step by step, with its sources" | Each card of the chain view prints the sources of its step, or says the step rests on the record's sources |
| "Seven interface languages" | The workbench's strings are in seven language files (`scripts/workbench.test.ts`). The five views of the graph are written in Arabic and English and show English in the other five; the caption sits on the workbench and says "interface" |
| Malik ibn Anas: 20 records, 19 relations on the line of years | `/v1/graph/lineage?scholar=person/malik-ibn-anas&depth=2` |
| 2,000 best-connected records, 6,768 relations; Baghdad | `/v1/graph/backbone?limit=2000`; Baghdad is the record with the most ties (1,184) |
| "each position, who held it, where it is written. No verdict." | `/v1/graph/viewpoints?topicSlug=concept/adalat-al-sahaba`; the page's own line: "The museum gives no verdict" |
| The agent's call and its answer | Made by the recorder at recording time to `/v1/graph/mcp` (`find_historical_connection`, al-Shafi'i to Ahmad ibn Hanbal); the card prints the fields that came back: found, hops, strength, the step, its sources, the commit |
| 93,517 nodes, 130,565 relationships | `/v1/graph/health`, read by the recorder at recording time |
| "Open data (CC0), open code (MIT)" | `LICENSE`, `LICENSE-CONTENT.md`; the articles on record pages are CC BY-SA 4.0, which the card does not claim as CC0 |
| "a graph kept in git, projected into Neo4j AuraDB, served from a Cloudflare Worker" | ADR 0003; `docs/engineering/93-neo4j-graph-api.md`. It names the tools used and implies no endorsement |
| "The records were drafted by AI agents … most are drafts no human editor has read yet" | `python3 scripts/report/claims_audit.py`: 91.8% AI-named, 76.1% draft |

The film does not say "first", "verified", "authenticated" or "hallucination-free", and gives no speed
(`docs/architecture/COMPETITIVE_LANDSCAPE_AND_BREAKTHROUGH_DESIGN.md` section 4).

## How it is made

From the repository root. The recorder uses the repository's own Playwright; the composer needs `ffmpeg`.

```bash
# from the live site, once the service and the pages are deployed
node marketing/graph-launch/scripts/record.mjs --site https://islam.museum --date "<the day>"
node marketing/graph-launch/scripts/compose.mjs
```

```bash
# from a local build (how the first cut was made): the compiled pages on a static server, the Worker with wrangler dev
node marketing/graph-launch/scripts/record.mjs --site http://localhost:4371 --api http://127.0.0.1:8799/v1/graph --source "a local build of the site, before it went live" --date "3 December 2026"
node marketing/graph-launch/scripts/compose.mjs
```

- `scripts/record.mjs` makes one file per scene in `footage/`: a photograph for a card or a still page, a recording
  for a scene that moves. It writes the caption on the page before the picture is taken, frames the drawing, and
  performs the scene's one action (turn the cloud; type a name and fly to it).
- `scripts/compose.mjs` holds each photograph for its seconds with a slow move in, cuts each recording to its
  seconds, joins the scenes with short cross-fades, lays the music under them, and writes the `.srt`.
- `script/en.json` is the film: scenes, seconds, addresses, captions and narration. An Arabic cut needs
  `script/ar.json` with Arabic `show` and `say`, and Arabic page addresses.

**Checked on the first cut:** `ffprobe` reports H.264, 1920×1080, 30 frames a second, AAC stereo, 67.4 seconds,
about 27 MB; one frame from each scene was looked at. **Not checked:** playback on LinkedIn itself, and the film on a
phone.

**Known weaknesses of the first cut:** the two moving scenes were recorded in a headless browser that draws 3D
without a graphics card, so their motion is less smooth than a real screen's; recording from the live site on a
visible browser will be better. The stills are sharp.

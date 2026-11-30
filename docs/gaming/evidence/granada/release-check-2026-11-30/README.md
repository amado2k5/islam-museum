# Granada release check — 30 November 2026 (G5)

Commit checked: `4fceed9d642` (merge of PR #8563 — palace loggia + nobles + LOD1,
hammam bathhouse, cart lantern bodies). Tool: `gaming/tools/granada-release-check.ts`,
visible Chrome, Medium preset, 1920×1080, `fresh=1&seed=7&music=off`, dev-server build
with the full local models folder (`gaming/media/models/`). Stills in `shots/`, metrics
in `shots/results.json`.

## Stills

| file | what it is |
|---|---|
| `mosque-court-day.png` | mosque and court, late morning (clock 10.5) |
| `prayer-rows.png` | the congregation at dhuhr (clock 12.2, `praying: true`) |
| `prayer-rows-close.png` | the front rows, closer (clock 12.2) |
| `market.png` | the market at the square's edge (clock 10.5) |
| `field-workers.png` | harvest in the fields — wheat reapers, vegetable pickers, olive pickers (`atWork: 30`, autumn look) |
| `palace-court.png` | the palace forecourt with the nobles (clock 11) |
| `night-village-2100.png` | the village and the mosque about 21:00 — windows, mosque lamps, cart lanterns lit |
| `night-mosque-0300.png` | the mosque court about 03:00 — the night prayer's lights |
| `valley-wide.png` | the whole valley at late afternoon, for the record |

## Metrics (`shots/results.json`)

- Every model the game asks for loaded: `modelFailures: []` in all eight readings;
  `models` includes `granada/palace`, `palace-lod1`, all three catalogues + LOD1s,
  `port`, `figures`, `trees`, all six animals, `mill` + `mill-lod1`.
- kitFigures 38–68 across the shots (roles + prayer actors + harvest figures);
  `praying: true` only inside the prayer window, as designed.
- Draw calls 255–674 by view; heap 229–288 MB (dev-server build — the release build's
  numbers are the ones the budgets were set against; this run is for the pictures).
- Console: 5 HTTP 404s for optional assets during load; nothing the scene needed —
  every manifest model resolved. (The page probes optional art and falls back quietly.)

## games-media

`games-media-assets.md` lists the 36 `granada/*` manifest assets. The whole draft was
verified against `origin/main`'s manifest today: 0 missing, 0 differing out of 833 files
(DONE note on the board). The founder can deploy the draft as-is.

## FOR CLAUDE

- The stills are for your comparison with ChatGPT's sheets (mosque arcade and minaret
  lattice, dress, awning colours, hammam domes, palace loggia). Post differences as
  FOR DEVIN; they land in one follow-up PR.
- I cannot view images — the checks above are metrics and load-state, not visual review.

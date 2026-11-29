# Granada: the release checks of 29 November 2026

Every check was run by Claude on the developer's Mac (Apple M4 Max, Chrome, WebGPU), against the local host only. Nothing was deployed. Granada's status is still **prototype**: these checks are the evidence for the founder's decision, not the decision itself.

## Results

| Check | Tool | Result |
|---|---|---|
| Whole game, English | `granada-play.ts` | Passed: mouse and keyboard, days, reload, a damaged save set aside, 3D valley, building, trade, Photo Mode (two rounds of 50 visits, the second adding nothing), and a whole first year carried to a win |
| Whole game, Arabic | `granada-play.ts` | Passed, the same |
| Keyboard only, English and Arabic | `granada-keyboard.ts` | Passed: 7 steps, no problems |
| Accessibility (axe, WCAG 2.2 A/AA), English, Arabic and Urdu | `granada-a11y.ts` | 48 states, no rule broken |
| Standing gates: terrain 0.05 m, collisions, selection by real clicks, shadows, z-fighting proxy | `granada-standing-gates.ts` | Passed |
| 60-minute soak at High, 1920×1080, 3D | `granada-soak.ts` | Plateau: heap 201–225 MB, geometries 196–212, textures 86–87, one WebGPU context, listeners rising and falling with no climb, median frame 8.3 ms. 3 errors, all in the first minute, and never more |
| The five game gates | `npm --prefix gaming test` (2,132 tests), `typecheck`, `strings`, `build:release`, workers tests | All passed |

The JSON of each run is in this folder; the screenshots are cut to five small views in `shots/`.

## What was fixed to get here

- **The roads were red bands across the valley.**
  - The road ribbons use the "earth" material, which had been painted with the delivered red-ochre rammed-earth wall tile. Roads now keep their own sandy earth.
  - The road and bank cover on the land is narrower (5.5 m, not 9 m) and less saturated.
  - Before: `shots/before-3d-12-market-road.webp`. After: `shots/3d-12-market-road.webp`.
- **The hillside read as bare grey.** It takes a third of the dry-grass tile's colour now, not only its grain.
- **In the 3D view the season card covered the region card.** The right column is now split (58% and 42%), and each half scrolls. The season panel is reachable by Tab, since it can now scroll.
- **The panel border, divider and season picture were requested where the media were absent.** They are now set only once loaded, so a host without them shows plain panels and makes no request.
- **The play tool was out of date.**
  - It expected six help topics; there are seven, the controller added.
  - Its whole-year campaign played the "mender", who wins about a third of first years since the 24-day goal of 27 November. It now plays as the careful steward.
  - Its Photo Mode leak test now runs two rounds of 50 visits and requires the second to add nothing, since the first round may load the far palace once.

## What these checks do not show

- **No person has played Granada.** Every run here is a script.
- **Nothing has been measured on the founder's two minimum machines.**
- **The history has not been reviewed:** the game says "historical review pending".
- **The look is not the north star's.** ChatGPT's images and Devin's models for it are in progress (see the common board), and the founder has not accepted a proof frame.

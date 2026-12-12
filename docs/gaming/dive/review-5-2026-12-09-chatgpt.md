# DIVE: the fifth outside review (ChatGPT, 9 December 2026), and what is done about it

The founder gave ChatGPT the fifth review pack (made after pull request #10132) late on 9 December 2026 and brought its report back the same evening. The reviewer's own file stays outside the repository, as with the earlier reviews; what follows restates it in the builder's words, with what has been done. The reviewer worked from the pack alone: it did not run DIVE or test another device, and it says so.

## 1. The verdict

- **Accepted, narrowly:** the fifth, coarser far-coral shape as an optimisation candidate (scene geometry down 24 to 40% by the counters); caching the level calculation; the named loading steps; the device-loss notice; the forced WebGL 2 loss and reload at one pose; keeping the earlier buffer fix. None of these shows that DIVE is safe in every browser or ready for production.
- **Not approved to widen the ocean.** Approved to continue Package A and to begin Package B (one living reef stretch inside Rosette Reef) now, with reference preparation for C and D alongside it. No new species, landmark or sector; no runtime AI, telemetry or fingerprinting.
- The bar the reviewer sets: DIVE does not knowingly over-allocate, stays responsive while loading, stops work when away, can release what it owns, fails gracefully, and is tested on representative devices. "Chrome will never crash" is not a claim anyone can make.
- The next package must include lifecycle and memory evidence, the multi-tab fix, an honest loader without multi-second work, corrected Auto and route evidence, and **one unmistakably improved living reef stretch** with a real reference board. Not another package of performance tables alone.

## 2. The findings, and what this change does

| Finding | What the reviewer found | Done in this change |
|---|---|---|
| D5-01 | The loss handler was installed only after the stage and many awaits: a loss while starting went unanswered | Installed by the stage before `renderer.init()` (`StageOptions.onLost`) |
| D5-02 | A loss did not stop the start, which could go on to draw over the notice | One record of the dive's state in `main.ts`; the loading object throws `Stopped` at its next step or pause; the first frame is not drawn after a stop |
| D5-03 | The 950 ms timer that hides the loading screen could hide a loss notice | The timer is kept and cancelled on a stop, and checks the state when it fires |
| D5-04 | Storage refused, or a place that is not a number, still said "kept" | `leave()` returns whether it kept the place; the notice has a second wording when it could not (`device_lost_unkept`) |
| D5-05, D5-06 | A start in a hidden tab raced on, and `breathe()` could hang if the tab was hidden after a frame was asked for | The start waits while hidden and goes on when shown (`whileHidden`); pauses within a step give the thread back without waiting for a frame |
| D5-07 | The kept place was forgotten on return; no `pageshow`; unhandled audio rejection | The place is kept every 5 s while swimming and on hiding, and no longer erased when read; it is tied to the ocean's digest and checked as finite; `pageshow` wakes the sound; the suspension's rejection is caught |
| D5-08 | A second DIVE tab never finished starting while a first ran | One dive per browser through the Web Locks API (`ui/lease.ts`): a second tab is told and offered "Dive here instead"; the first then stops drawing and disposes its renderer. Local only, tells no one anything; `?lease=off` for a tool |
| D5-09 | Failed files were counted as done | Counted apart and shown ("{n} could not be fetched") |
| D5-10, D5-11 | `done()` left the last percentage in the text while the bar said 100; no spoken value | `done()` renders the final line; `aria-valuetext` carries the same words |
| D5-12 | The turtle's skin held the thread about 3.9 s | Painted a row at a time with pauses (`turtleSkinGently`), byte-identical (tested). Measured: the life step's longest task is now under 0.4 s |
| D5-13 | Slices of 50 ms overshoot | Slices of 12 ms; a single piece can still run longer (said in the code) |
| D5-21 | The screen estimate drifted to 6.3 and 7.5 ms while drawing | While drawing, only the median gap may shorten it, never the tenth percentile; tested at 60, 120 and 144 Hz under jitter |
| §1 copy | "Choose Wait" and "close the browser" were wrong advice | Rewritten in all seven languages: wait or close DIVE's tab; loading pauses in the background |

## 3. Measured after the change (one machine, High, warm cache, Chrome with `--enable-unsafe-webgpu --ignore-gpu-blocklist`)

From `tools/safety.ts`, which now reads the browser's Long Tasks API from the first moment:

- Longest task while loading: about **1.46 s**, at the start of the court step (making its textures). Others: 0.57 s at the first picture, about 0.5 s twice while the reef around the diver is made, 0.46 s in the court step. Forty tasks over 50 ms. **The reviewer's target (no task over 50 ms, batches of 8 to 12 ms) is not met**; this is recorded as owed, not claimed.
- Placement around the diver: identical in slices and whole (`0b827d3a`).
- A start hidden part way waited four seconds on the same step and went on to the sea when shown (simulated visibility: Playwright's Chrome never reports a real hidden page).
- A second tab was told a dive was open; "Dive here instead" moved it; the first tab stopped drawing and said why; the second drew.
- WebGL 2 context lost on purpose: the notice and its button showed, the place was kept, and starting again put the diver back.

## 4. Owed, from this review (beyond what is done above)

- **Engineering:** the court's 1.5 s task and the remaining 0.5 s tasks (a worker or baked textures); a deep-suspend state that frees memory after a long absence, an explicit Exit dive, and a lighter or non-3D option; a memory ledger and evidence over 20 hide/show and 10 teardown cycles; the label "estimated" and `Intl.NumberFormat` on the percentage; `start_failed` naming the WebGL 2 fallback; route tools that fail or label a cut-short route; frame observers with written windows; the zero triangle counter on Auto; far-shape normals and bounds under uneven scaling (D5-17, D5-18) and the coral capacity (D5-19); GPU timings; lossless before/after pairs with a diff script; release provenance on a clean revision (D5-24).
- **Art (Package B, begin now):** one 15 to 25 m stretch with a real reference board, broken natural geometry, living tissue on the scanned coral, believable sand and seagrass, at three distances.
- **Devices and people:** normal Chrome without flags, an integrated-graphics laptop, a discrete-graphics desktop, a phone or tablet, a genuine non-WebGPU browser; three to five consenting adults on a local build. These need the founder.

## 5. Founder decisions the reviewer lists

The reviewer recommends yes to each; none blocks the private work above. Replacing the Wait and close-the-browser advice (done here, as asked for in the review); tiered suspension with a quick-return grace and a single heavy session by default (the single session is done here); optimised derivatives of cleared media and reference boards; the Met astrolabe photographs subject to rights; labelling the reef and court as an imagined composite and the hoard as optional fiction; supplying devices and testers; keeping manual Extreme fidelity-first and Auto the default with local-only diagnostics. Public state, media and the banner are the founder's alone; no deployment is implied.

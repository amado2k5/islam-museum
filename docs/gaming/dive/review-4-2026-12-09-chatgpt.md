# DIVE: the fourth outside review (ChatGPT, 9 December 2026), and what is done about it

The founder gave ChatGPT the fourth review pack (made after pull request #10115) on the evening of 9 December 2026 and brought its report back the same evening. The reviewer's own file stays outside the repository, as with the earlier reviews; what follows restates it in the builder's words, with what has been done about each point. The reviewer worked from the pack alone: it did not run DIVE, measure a graphics chip or see the third pack's films, and it says so.

## 1. The verdict

- **The buffer finding of #10115 is accepted** as a credible diagnosis and a good change, to be kept. Integration tests of the renderer's real upload paths are still owed.
- **Engineering on Package A continues; private work on Package B's one stretch of living reef may begin now, and reference work for C and D alongside it.**
- **Not approved to widen.** Not approved to claim readiness for production, phones or devices other than the one measured.
- The next review should show at least one unmistakable gain in the living reef's realism and one controlled experiment on the graphics chip and the coarser shapes, not more tables of frames a second.

## 2. Where the builder's record says too much (to be corrected)

| What the record says | What the reviewer says | Done |
|---|---|---|
| That triangles hold High, Ultra and Extreme is "shown, not inferred" (`graphics-levels.md` 8 and 9, the second review's record 7g) | Rejected. The graphics chip's time was not read; an idle page thread does not show what the chip is doing, and pixels, passes, shadows and the compositor are not separated from triangles. "Suspected; direct timing pending." | Corrected in this change |
| A buffer is sent "only the part in use" | The first upload sends the whole buffer; the page asks for the part in use on each change. Whether the renderer's other paths (a uniform buffer for small counts, WebGL 2) honour it is not proven | Corrected in this change |
| "High, Ultra and Extreme did not gain" | Too broad: one comparison shows Extreme gaining, and at two device pixels the upper levels were slower. Neither direction is settled by short runs on a loaded machine | Corrected in this change |
| The new test is about what is "sent to the graphics chip" | It checks the page's own marking of its buffers, not what reaches the chip | Renamed in this change |
| "No longer halts each time" (release note) | Holds on the routes measured on one machine, not everywhere | Noted; the release-note history is not rewritten, the new entry says it |
| The stress route's after-run | Ended at its second jump of three: an incomplete route, not to be compared as if complete | Corrected in this change; the route tool to fail or label a route cut short is owed |
| Two frame observers in one report | They count over 33 ms differently (one frame) because they measure differently; the predicate and window of each must be written down | Owed |
| Auto's end state reports 0 triangles | An implausible counter, to be fixed before it is read | Owed |
| The screen interval | Heard as 7.4 to 7.6 ms on a screen of 8.33: Auto aims at a refresh the screen does not have | Being fixed |
| Twelve of fifteen pictures identical to the pixel | Plausible, but the pack held JPEG copies only; lossless pairs and the diff script are owed | Owed: the next pack carries PNG pairs |
| Production state | "Nothing is deployed" means this change is not deployed; the public address's state is not known to the reviewer. Code deployed, media deployed and banner shown are to be reported separately | Noted |

## 3. E01, E02 and E02a as the reviewer now holds them

- **E01, the original halts:** passed on the routes of the one machine; open elsewhere. **E01, per-frame re-sending:** accepted, with integration tests owed. **E01, the deal of finenesses:** open (worst 11.9 ms at High, 12.2 on the stress route; a 120 Hz frame is 8.3 ms). **E01, readiness after a jump:** open.
- **E02, the page's thread:** substantially addressed. **E02, the graphics chip:** partial. **E02, resources, start-up and culling:** open. **E02, other devices:** an open blocker.
- **E02a:** every part partial (Extreme, manual choice and recovery, Auto, Low and the fallback, one world at every level).

## 4. The order of work the reviewer sets

1. **Close the buffer change and make the measurements trustworthy.** A real renderer test of both upload paths and WebGL 2, with bytes per buffer and read-back pixels; an audit table of every buffer that changes; a route tool that fails or labels a route cut short; the two observers' rules written down; the zero-triangle counter and the screen interval fixed; raw traces kept beside summaries.
2. **Time the graphics chip and try a coarser far coral.** Timestamp queries where the browser has them; vary one thing at a time (far coral alone, render scale alone, shadows, caustics, shafts, multisampling); a fifth, far shape made from the shapes already held, aiming at half the far-coral triangles with no visible loss; the deal made incremental so that no single frame carries more than 4 ms of it; a memory ledger.
3. **Begin Package B: one stretch of living reef**, 15 to 25 m of the present passage, starting from reference boards: geology, living tissue and polyps, sediment, at three distances. No new sector, species or landmark.
4. **Adaptive start, a device test harness and an honest public state.** A start that suits a weak graphics chip in a machine with many cores; coarse-first loading with honest progress; touch controls early enough to test on devices; an accessible alternative; a missing-media message rather than bare sand.
5. **A reference lane for the hero animals, one Nasrid bay and the one documented astrolabe**, and the first tests with consenting people, which the founder arranges.

The reviewer's full backlog orders everything left across packages A to F and the visual findings D01 to D13. **P0:** the public state and media; the buffer tests; the graphics chip and the far coral; the incremental deal; real devices; Auto's start; the reference boards. **P1:** the rest of B to F. **P2:** acceptance by people and devices.

**Extreme stays the flagship.** No limit on triangles, textures or effects is set across all devices. Detail goes to what the visitor is looking at, not to a few pixels of distant coral; a far shape may be coarsened even at Extreme where nothing visible is lost. A visitor may choose Extreme at 30 frames a second. No telemetry and no fingerprinting.

## 5. Decisions the reviewer asks of the founder

None of these is a prerequisite for private engineering.

1. Authorise preparing better and derived media for the present reef and animals, with each item's rights cleared and nothing uploaded until separately approved (recommended: yes).
2. Confirm the Met's photographs as the route to the astrolabe, with verified inscriptions and no invented marks (recommended: yes).
3. Label the reef and the drowned court as an imagined educational composite (recommended: yes).
4. The hoard: remove it from the judged route, keep it as labelled fiction, or remove it (recommended: out of the judged route).
5. Arrange real hardware and consenting people for local tests: a modest laptop, a desktop with its own graphics card, a phone or tablet (recommended: yes).
6. Keep Extreme fidelity-first with Auto the default, and a choice of 30, 60 or the screen's rate (recommended: yes).
7. Check the public host, banner and media yourself; if the media are absent, show an honest holding message rather than bare sand (recommended: yes; a check, not a deploy).

## 6. What the builder did the same evening

1. The far coral's fifth shape (Work 2): built and measured (`graphics-levels.md`, section 10a). Fewer triangles in the sea by a quarter at Balanced and Low and about two fifths at High, Ultra and Extreme, a smaller gain in frames, the reef and the pictures unchanged.
2. The deal works each item's fineness out once instead of twice (Work 2, first step; section 10b). The incremental deal is still owed.
3. The founder's questions of 9 December 2026 on not crashing the visitor's browser, a hidden tab, and the practices the Chrome team and the WebGL and WebGPU standards recommend: answered in `browser-safety.md`. DIVE now survives a lost graphics device with a notice and a button to start again, is quiet in a hidden tab, keeps the diver's place for a discarded tab, and makes its start in slices, so that the page is never held for more than about four seconds at a time while loading (section 10d).
4. The founder's request of the same evening for a loading screen that says what is happening: steps, a percentage, the count of files, and advice to wait, to stay on the tab and to close it afterwards, in all seven languages.
5. The screen's rate is now heard true (section 10e).
6. Corrections of section 2 above.

Still owed from this review: a real-renderer test of the buffer uploads on both paths, the buffer audit table, the route tool failing or labelling a route cut short (the stress route was cut short again), the zero triangle counter at the end of Auto, lossless picture pairs in the next pack, timing of the graphics chip, the incremental deal, and Work 3's reference boards.

# DIVE in the visitor's browser: not crashing it, and leaving it alone when the tab is away

The founder asked on 9 December 2026 that DIVE never crash the visitor's Chrome, and that the guidance of the Chrome team, Google and the WebGL and WebGPU standards be read and followed. He also asked what DIVE should do when a visitor switches tabs: release memory and load it back on return, and what the best way is for a heavy page in Chrome.

This record gives the rules taken from that guidance, each with its source, and what DIVE does about each. The sources were read on 9 December 2026, most in the founder's Chrome. Some came through a search tool's summary and are marked so. Two could not be read: the Khronos WebGL wiki (a bot check, not bypassed) and the three.js manual's page on disposal. What three.js itself does was read in the version DIVE uses (0.187.0, `gaming/node_modules/three`).

## 1. What makes a heavy page crash or freeze a tab

- **The graphics device can be lost at any moment, through no fault of the page.** Causes include a driver crash, memory the graphics chip cannot provide, a shader that runs too long, a driver update, a switch between two graphics chips, or another page resetting the chip. Every context in the browser goes with it. A page treats this as an ordinary event, not a failure ([Brandon Jones, "WebGPU device loss best practices"](https://toji.dev/webgpu-best-practices/device-loss), updated 23 October 2024; [MDN, `isContextLost`](https://developer.mozilla.org/en-US/docs/Web/API/WebGLRenderingContext/isContextLost)).
- **A long submission to the graphics chip is killed.** Chrome's watchdog ends the graphics process when the driver stalls for about ten seconds (the same article, through a summary). The operating system may reset the chip sooner; Windows' figure of about two seconds was not confirmed in a primary source. So no single frame or upload should carry seconds of work.
- **Chrome refuses 3D to a page that keeps crashing.** One crash is tolerated; a second within two minutes blocks 3D for that page until it is reloaded; more block it for every page for a while (the same article). **So a page must never reload itself in a loop after a loss.**
- **Memory is the page's to budget.** WebGL has no way to ask how much video memory there is. The only errors a well-made page should ever see are running out of memory and losing the context ([MDN, "WebGL best practices"](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices), read in full; modified 31 October 2026).
- **Software rendering of a heavy scene freezes the tab.** WebGL's `failIfMajorPerformanceCaveat` refuses a context that would draw without the graphics chip ([MDN, `getContext`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/getContext)).

## 2. When the device or the context is lost

- **WebGPU:** watch `device.lost` from the start; a reason of `destroyed` is the page's own doing, anything else is a real loss. **WebGL:** handle `webglcontextlost` and call `preventDefault()`. Test with `device.destroy()`, with `WEBGL_lose_context`, and with `about:gpucrash` in another tab for a real crash of the graphics process (toji.dev; [MDN, `WEBGL_lose_context`](https://developer.mozilla.org/en-US/docs/Web/API/WEBGL_lose_context)).
- **Recovery, from least to best:**
  1. a visible message and a reload that the visitor chooses, never a silent immediate one;
  2. a new adapter and device, with everything sent again;
  3. the visitor's place restored from state the page kept (toji.dev).
- **What three.js 0.187 does, read in its source:** both of its backends pass a loss to `renderer.onDeviceLost`. The default handler only writes an error to the console and marks the renderer lost; from then on every render returns at once. **The picture stops, and nothing says why.** The WebGL 2 fallback has no handler for a restored context. Recovery is the page's own work.

**What DIVE does (this change).**
- DIVE replaces the renderer's handler. On a real loss it stops drawing, silences its sound, and keeps where the diver was in the tab's own storage (`sessionStorage`).
- If Auto was choosing the level, it notes that level as too much for this device, so the next start begins one level lighter. A level the visitor chose by hand is left as they chose it.
- It then shows one sentence in the visitor's language, with a button to start again: the page reloads, and the diver is put back where they were.
- It never reloads by itself.

## 3. Memory

- **Dispose of what is no longer used.** Geometry, materials, textures and render targets each have `dispose()`; the garbage collector does not free graphics memory promptly. Repeated build-and-tear-down tests should show the renderer's own counts going back to where they were (MDN best practices; forum reports of leaks after `renderer.dispose()` make the test worth doing).
- **Compressed textures** (KTX2 with Basis) stay compressed in video memory; PNG, JPEG and WebP do not. Use mipmaps for anything seen in depth, and only the levels sampled (MDN best practices; the three.js `KTX2Loader` documentation, through a summary).
- **Ask for limits, never assume them.** Read WebGPU's `adapter.limits` and WebGL's parameters once at start, never in the frame loop. Request only the limits needed, or the device request fails ([MDN, `GPUSupportedLimits`](https://developer.mozilla.org/en-US/docs/Web/API/GPUSupportedLimits)).
- **Depth and stencil cost memory:** ask for a stencil only if it is used. A shadow map of 8192 by 8192 is at least 256 MB as 32-bit depth.
- **Measuring.** Chrome's Task Manager (Shift+Esc) and the DevTools memory tools ([Chrome DevTools, "Fix memory problems"](https://developer.chrome.com/docs/devtools/memory-problems), through a summary). `performance.measureUserAgentSpecificMemory()` needs a cross-origin-isolated page and does not say whether it counts graphics memory ([web.dev](https://web.dev/articles/monitor-total-page-memory-usage)).

**What DIVE does.**
- It disposes the pieces it rebuilds: seabed squares, reef squares, the sea's targets.
- It reads the device once at start.
- Its photographs are WebP, not compressed for the graphics chip, and Extreme's shadow map is the largest single allocation.
- No build-and-tear-down test exists yet, and no memory ledger. Both are owed; the fourth outside review asks for the ledger as well.

## 4. When the visitor switches tabs

What the guidance says:
- **Listen for `visibilitychange`; "hidden" is the last moment a page can count on,** especially on phones. Save the visitor's state then, not on `unload` or `pagehide` ([Chrome, "Page Lifecycle API"](https://developer.chrome.com/docs/web-platform/page-lifecycle-api), updated 16 October 2026; [MDN, Page Visibility](https://developer.mozilla.org/en-US/docs/Web/API/Page_Visibility_API)).
- **A hidden tab's animation frames stop; its timers slow down but do not stop, and neither do its workers** ([Chrome, timer throttling](https://developer.chrome.com/blog/timer-throttling-in-chrome-88)). Work driven by timers or workers is stopped by the page itself.
- **Chrome may discard a hidden tab to free memory (Memory Saver), with no warning to the page.** On return the tab is loaded again, and `document.wasDiscarded` says so. A page that kept its state when hidden puts the visitor back where they were. **A tab that is playing sound is not discarded**, so a page must not keep sound running in a hidden tab ([Chrome Help, Memory Saver](https://support.google.com/chrome/answer/12929150), through a summary; the Page Lifecycle article).
- **Never use `unload`:** it keeps the page out of the back-forward cache ([web.dev, bfcache](https://web.dev/articles/bfcache), updated 16 October 2026).
- **On releasing memory by hand when hidden, no source says a page should.** The guidance is to stop work, keep state, and be able to come back. Chrome frees the memory itself, by discarding the tab, when the machine needs it.

**What DIVE does, and why it does not tear itself down when hidden.**
- **Before this change:** DIVE drew from animation frames, so a hidden tab drew nothing. Its builders are fed from the frame loop, so they stopped too. When hidden it saved only what Auto had learnt, and it kept its sound running.
- **This change:**
  - the sound is suspended when the tab is hidden and resumed when the visitor comes back;
  - where the diver is gets saved, in the tab's own storage;
  - a tab that Chrome discarded, and that the visitor returns to, starts again at that place;
  - the governor already treats a gap of more than a second as "the tab was away", and does not mistake it for a slow frame.
- **Not done, on purpose: throwing away the graphics memory on hide and rebuilding it on return.**
  - Rebuilding DIVE's sea takes 12 to 26 seconds on the one machine measured (sections 6 and 9 of `graphics-levels.md`). The visitor would wait that long each time they looked back at the tab.
  - Chrome already does the same thing better: it discards the tab only when memory is needed, and now that the sound stops it can.
  - A middle way is possible later, measured first: dropping only the largest targets (the shadow map, the caustics) after a minute away and making them again over a few frames on return.

## 5. Keeping the page's own thread free

- **Keep each task under 50 ms;** yield with `scheduler.yield()` where it exists ([web.dev, "Optimize long tasks"](https://web.dev/articles/optimize-long-tasks), updated 19 December 2024).
- **Compile shaders before the first frame,** behind the loading screen (`renderer.compileAsync`). On WebGL, poll `KHR_parallel_shader_compile` instead of waiting.
- **No synchronous reads of the graphics state in the frame loop:** `getError`, `getParameter`, `readPixels` (MDN best practices).
- **Send large data in pieces,** between frames.

**What DIVE does.**
- While the diver swims, reef and seabed are made by workers or a slice at a time (Package A).
- **The start, before this change, held the page's thread for about 15 seconds without a break** after its files had come (found by `tools/safety.ts`; `graphics-levels.md` section 10d). It now makes the reef, its crust and the seabed in slices of 50 ms with a frame painted between, makes the animals and the court a part at a time, and prepares the drawing pipelines with `compileAsync`. The longest stretch without an answer while loading is now about 4 seconds, painting the turtle's skin, which is still one piece of work (owed).
- The deal of finenesses still lands whole in one frame (worst 10.8 ms on the High route after this change). Spreading it is owed.

## 5a. What the visitor reads while DIVE loads

The founder asked on the same evening that the loading screen say what is happening, so that a visitor does not take the browser for crashed, and that it advise waiting, staying on the tab, and closing it afterwards. The loading screen (`src/ui/boot.ts`) now shows, in the visitor's language:

- **the step under way**, one of ten, named as it begins: the map, the device, the photographs of the seabed, the water and light, the records, the scans of rock and coral, the court, the animals, the reef around the diver, and the graphics and the first picture;
- **a bar with a percentage**, read out to screen readers as a progress bar. Each step carries the share of a start it took on the one machine measured. Within a step that fetches files the bar moves with the files, and the count is shown ("12 of 40 files"); within a step that builds, it moves with the time the step usually takes and stops at nine tenths of it. It never goes back, and it is not full before the sea shows;
- **three lines of advice:** that building the sea takes from about ten seconds to a minute, longer on a slower computer or connection, and that the browser may stop answering for a few moments (if Chrome offers to wait or leave, choose Wait); to stay on the tab until the dive begins, for in a tab in the background the browser slows the start down; and to close the tab or the browser when done, for the sea uses a great deal of memory.
  *Rewritten after the fifth outside review (9 December 2026):* the advice now says the browser may pause for a few moments and that a visitor may wait or close DIVE's tab (no longer "choose Wait" or close the browser), and that loading pauses while the tab is in the background, for the start now waits there instead of going on unseen.

The percentage is an estimate and is called one ("about"). The shares were measured with the files already in the browser's cache.

## 6. WebGL 2, for the fallback

MDN's best-practice page is the reference ([MDN, "WebGL best practices"](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices)). In short:
- no errors in production;
- a budget for video memory, and quality settings;
- delete objects eagerly;
- compressed textures, `texStorage`, mipmaps;
- no RGB formats and no `alpha: false` (both costly);
- a stencil only if used;
- vertex array objects and fewer draw calls, with instancing for many copies;
- invalidate framebuffers that will not be read again;
- check every extension, and assume no more than the guaranteed limits;
- draw to a smaller buffer and scale up when slow;
- `preserveDrawingBuffer` left off.

DIVE's fallback goes through three.js's own WebGL 2 backend and so inherits most of this. It has never been run on a browser that truly lacks WebGPU (owed, `graphics-levels.md` section 7).

## 7. WebGPU

Brandon Jones's best practices ([toji.dev](https://toji.dev/webgpu-best-practices/)):
- error scopes around synchronous calls only;
- labels on every resource;
- `destroy()` on buffers and textures no longer needed;
- `writeBuffer` for uploads, `mappedAtCreation` for data written once;
- device loss as in section 2.

The fourth outside review asks for timestamp queries to time the graphics chip; that is owed.

## 8. Checks done, and owed

Done on 9 December 2026, with `tools/safety.ts` (`docs/gaming/evidence/dive/browser-safety/`): the loading screen's steps and percentage sampled every half second; the hidden tab, **simulated in the page** (Chrome as the test starts it counts a page as visible even when its window is minimised), with the place kept (since the fifth review it stays kept on return, and is written every five seconds while swimming); and a lost context through WebGL 2 with `WEBGL_lose_context`, with the notice, the button, the place kept, and the diver put back at the same place after starting again. All passed.

Added after the fifth outside review (9 December 2026, `review-5-2026-12-09-chatgpt.md`): a start hidden part way waits and goes on when shown (simulated); a second tab is told a dive is open, "Dive here instead" moves it and the first tab stops drawing (one dive per browser, `src/ui/lease.ts`, Web Locks); and the browser's Long Tasks API is read while loading (evidence: `docs/gaming/evidence/dive/browser-safety/review-5/`). The longest task while loading was about 1.5 s (making the court), down from about 3.9 s (the turtle's skin): still owed.

Owed:

1. A loss of the WebGPU device as a driver would cause it. three.js passes over a loss the page causes itself with `destroy()`, so only `about:gpucrash`, by hand, tests it.
2. A discard test through `chrome://discards`, by hand: discard the hidden tab, return to it, and the diver is at the same place.
3. A build-and-tear-down test of memory, and a memory ledger by level.
4. The deal spread over frames (no frame carrying more than 4 ms of it), and the longest single submission to the graphics chip measured.
5. Compressed textures (KTX2): a change to the media pack, so it goes with the founder's upload.
6. A run on a browser without WebGPU, and on a machine with less memory.

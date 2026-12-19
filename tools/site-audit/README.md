# Generated-site preservation audit

These Python standard-library tools inventory built output without requesting
production pages. They supplement the existing build, site, weight, accessibility
and browser gates. A static inventory does not prove interactive equivalence.

`site_contracts.py` records every file hash and HTML contract in SQLite: routes,
text, links and navigation groups, anchors, metadata, canonical and alternate
links, JSON-LD, forms, controls, scripts and assets. Finalization resolves local
targets and computes reachability from all seven locale roots. It retains every
issue, including existing baseline defects. `native_contracts.py` supplements
native form/disclosure and ARIA attributes. `sitemap_contracts.py` checks every
XML sitemap against its inventoried bytes, regardless of filename.

Use distinct task-owned baseline and candidate directories. Freeze the baseline
commit, build commands, environment, scanner source hashes and archive hashes
before changing source. Never rewrite that baseline to make a comparison pass.
Archive input needs the existing `zstd` command; directory input needs only
Python 3. Keep databases and large generated output outside Git.

For a complete local build, run from the repository root:

```sh
python3 tools/site-audit/site_contracts.py scan --root /absolute/baseline/dist --db /absolute/audit/before.sqlite --partition all
python3 tools/site-audit/native_contracts.py --root /absolute/baseline/dist --db /absolute/audit/before-native.sqlite --log-json /absolute/audit/before-native.json
python3 tools/site-audit/sitemap_contracts.py --root /absolute/baseline/dist --db /absolute/audit/before.sqlite --report /absolute/audit/before-sitemaps.json
python3 tools/site-audit/site_contracts.py finalize --db /absolute/audit/before.sqlite --native /absolute/audit/before-native.sqlite --aliases /absolute/audit/aliases.json --report /absolute/audit/before.json
```

Repeat with the complete candidate and separate `after` paths, then:

```sh
python3 tools/site-audit/site_contracts.py compare --before /absolute/audit/before.sqlite --after /absolute/audit/after.sqlite --report /absolute/audit/comparison.json
python3 tools/site-audit/site_contracts.py export-differences --db /absolute/audit/after.sqlite --out /absolute/audit/differences.jsonl
python3 -m unittest discover -s tools/site-audit -p 'test_*.py'
```

The alias map comes from the repository's existing `scanAliases()` at the same
data revision. Do not invent aliases to conceal missing routes. Each independent
app needs its own origin and entry routes (`--origin`, repeated `--seed-route`).

For the distributed museum build, scan each exact `dist-*.tar.zst` with `--tar`
and the matching `--partition` into a separate database, then `merge` them. Merge
the emitted sitemap files as their own partition and use the sitemap supplement.
Every expected partition must finish before finalization. Large audits can use
`--check-partition` with separate `--edge-db` files and then `--prechecked` to merge
their results before global reachability. All use the same complete target index.

A comparison intentionally exits nonzero when anything changes. A redesign
changes style/script hashes and adds controls; review the complete differences
and record their exact reason. Never treat a bounded list of examples as the full
result, silently waive an unexplained loss, or label a sample build complete.
Runtime verification must click through several depths, exercise saved state,
and cover all languages, appearances, input methods and browser engines.

The December 2026 baseline used frozen scanner copies. Its final report records
those exact hashes and artifacts; replay that historical comparison with the
frozen copies rather than substituting a later scanner revision.

Comparison writes only the candidate database and commits every 10,000 retained differences to bound WAL growth. The `comparison-complete` marker stays false until all comparisons finish; exporting an interrupted comparison is refused. A completed comparison with changes still exits 1 and requires explicit review. No difference is waived, and the baseline remains read-only. Transaction-boundary equivalence and deliberate interruption are covered by the fixtures.


## Bounded browser regressions

`browser-regressions.mjs` supplements these inventories and the existing axe,
Lighthouse, unit, Worker and browser gates. It never replaces or changes a gate.
Use the existing Playwright dependency and browser installation:

```sh
npx playwright install --with-deps chromium
node tools/site-audit/browser-regressions.mjs --base http://127.0.0.1:4321 --out /absolute/audit/browser
```

Start an existing **built-output** preview at that loopback origin first; this
script does not build, start a server or deploy. Remote origins and detected
Astro development pages and sample-stub placeholders are rejected, including
after real story navigation and Back. Sample builds must include every bounded
landing discovery candidate; the audit never substitutes an easier record.
Use a fresh empty output directory so a
previous run's evidence is never overwritten. The browser's own temporary files
go in a private `mbr-` folder under the system temp folder (under `/tmp` when
that path is long), and the script removes it at the end. It is deliberately not
inside `--out`: on Linux, Chromium opens a socket inside its temp folder, a
socket path holds at most 107 bytes, and the deeper folder stopped the browser
from starting in CI ("Socket path too long"). `--browser firefox` and
`--browser webkit` are optional after installing those Playwright browsers.
WebKit needs the HTTPS preview: the production CSP upgrades every request to
HTTPS, and WebKit applies that to a loopback address too, so over plain HTTP
no script, font or picture loads and every case fails.
Chromium uses the full bundled browser (`channel: 'chromium'`). For a local TLS
certificate only, `--ignore-local-cert true` accepts that certificate. The
preview's CSP is recorded unchanged; use a server applying production headers
when testing those restrictions, and retain the separate Worker/security gates.

The default 98 Chromium cases (97 in Firefox/WebKit) cover seven languages in
Light/Dark/White. At 1280×720, the entrance's search, ten visitor-path doors and
onward cue must fit; the complete document intentionally continues below it.
The nine Viewpoint routes and Browse are checked in their exact order, with their
names, short lines and door artwork. `#viewpoints` and `#vps-t` stay unique, and
all nine wings and 104 explorer cards remain in the ungated lower sequence.
Keep the door contract aligned with `site/src/lib/viewpoints.ts` when an entrance
change is deliberately approved; never infer expected destinations from the
same rendered links being tested.

Each home case enters Discovery with the native onward link before testing
subject state and Previous focus. WebKit on macOS leaves focus where it was when
a pointer clicks a button, so there the Previous step uses the keyboard; the
promise checked is the same, that focus stays on Previous when it becomes
unavailable. The new hash entry must own the same visit
composition. Sampled real-link/Back checks retain that composition. Compact
EN/AR PageTools keyboard focus and all four legacy home fragments with
JavaScript on/off remain covered. The Chromium print case checks the native
Print control, full-sequence/footer text and link preservation across print
events, print media without scene spacing or motion, screen restoration, and
a real PDF. The native Print button must emit `beforeprint`; the complete
`beforeprint`/`afterprint` lifecycle is verified through PDF generation in
headless Chromium. No operating-system print-dialog interaction is claimed.
The three existing DIVE/University/School promotional components retain their
explicit print exclusions, each in its one reviewed place: University and School
in the learning scene, the DIVE banner after the World and Future strips in
their scene. A missing, extra or moved banner fails the case; only the
otherwise-empty learning scene may collapse.
Two `home-back-place-*` cases (English at 1280×720, Arabic at 390×844) follow
the last wing's link and come Back: each wing's featured entry must be the one
shown before, and the link must be within 8 px of where it was. Chromium under
Playwright keeps no page for Back, so this is the rebuilt-page path; whatever
the homepage draws at random must be saved in its history entry
(`museumFeatured` beside `museumDiscovery` and `museumArrivalSubject`).
Two `journey-continue-link-back-*` cases press "Continue exploring", require
one new room with the focus on its heading, follow that room's explorer link
with a press and release that arrive together, and come Back: the same number of
rooms, and the link within 8 px of where it was. The first half is the WebKit
path (a tap that the room swallowed), the second is the rebuilt-page path in
Chromium. Every sample build has the explorer pages.
Three `fragment-late-*` cases hold fonts and pictures back by 700 ms and require
the arrival at `/ar/#wings` (with and without JavaScript) and `/ur/#tour` to land
on its section. The homepage scrolls at once until it has loaded
(`data-museum-settled`, set two frames after the load event) and always without
JavaScript; smooth scrolling returns for links followed later. Only WebKit showed
the failure this guards against, so run that engine after changing homepage
scrolling.
No disclosure needs to be opened to reach or print the content. Bounded EN/AR checks in all three appearances also cover
the five Learn actions, Pagefind and timeline search fields, native positive/no-match/clear
queries, and conservative contrast bounds for computed timeline cover gradients.
Color 4 values are converted by the browser; opaque surfaces and visible field
boundaries are required. The gradient bound covers arbitrary cover colors; it is
not a claim that every image was pixel-audited. Native PDF generation remains explicitly Chromium-only. The total includes
24 cases covering EN/AR at
320px: Ansab, Decisions, Palestine Solidarity Day, Jinn & Devils, Librarians,
Ritha, Seerah, World, Miracles, Messengers, Qurun and Academy Awards. These sample
fixed/nested grids, long URLs, the hidden data table and named keyboard-scroll
regions. Native reveal precedes reflow checks; the Jinn matrix retains its
keyboard activation, existing outline links and Escape focus return. Fragment checks wait for
observed scroll/font settlement in Node, so they also work when page JavaScript
is disabled. No CSS, application listener, content, focus or scroll override is
installed to make the application pass.

Three `intro-arrival-*` cases play a scrolling intro (`/en/?intro=gates`) to its
end with wheel events and then keep scrolling, pause, or turn back. The homepage
must move within three seconds for a reader who keeps scrolling, a reader who
pauses or turns back must be left at the entrance, and letting the page go must
move it by no more than the wheel did. Each engine failed here in its own way
(`docs/engineering/museum-intro.md`, "Letting the homepage go"), so run Firefox
and WebKit after changing the end of the intro.

The `home-*` and `system-theme-*` cases also follow every link to the School and
the University with the click held back. While it is followed the link must end
in `#theme=` and the appearance of the case (`system` in a browser with no saved
choice), and it must be plain again afterwards. Those two sites cannot read the
museum's appearance, so the shell sends it with the link
(`docs/engineering/museum-interface.md`, "Appearance, adaptation and
continuity"). These are checks inside existing cases: the case counts do not
change.

Failures exit nonzero. `report.json`, append-only `cases.ndjson`, screenshots,
served document/script/style hashes, browser version, harness hash and the
Chromium print PDF stay in the output directory. Each case uses a fresh browser
context. External HTTP requests are blocked and recorded; remote media is not
validated by this local audit. Capture/share permission sheets, clipboard
contents, assistive-technology speech, full route/content preservation and the
exhaustive entrance/sequence geometry and preference matrices remain separate checks. Do not describe
this bounded sample as a complete site audit.


## Production-header loopback preview and CI

`serve-built.mjs` serves the emitted bytes unchanged and uses the existing
Worker `parseHeaders` / `headersFor` functions with the build's `_headers`.
It binds only an explicit loopback IP. It does not simulate CDN/R2 deployment,
legacy Worker redirects or the remote API; those retain their separate gates.

```sh
node --test tools/site-audit/serve-built.node-check.mjs
node tools/site-audit/serve-built.mjs --dist dist --port 4321
```

For HTTPS, pass both `--key /absolute/local-key.pem` and
`--cert /absolute/local-cert.pem`. `--port 0` chooses a free port; the server
prints its actual origin, PID, build directory and `_headers` SHA. An optional
`--ready-file /absolute/fresh/preview.json` atomically records the same metadata
only after listening and refuses to overwrite an existing file. The server
rejects write methods and paths or symlinks escaping the build directory.

Validate runs the bounded Chromium audit after the existing axe installation
and audit. It creates a temporary localhost certificate, starts a free-port
HTTPS preview, checks the readiness PID/origin and certificate using curl, then
runs the browser audit with `--ignore-local-cert true`. Startup polling is
bounded and child processes and temporary TLS private material are cleaned on
exit. The audit's failure exit is preserved through its saved console log.
Evidence uploads even on failure; no private certificate key enters that
artifact. All pre-existing job definitions, gates and assertions are unchanged.
The preview node check is named explicitly to avoid Vitest collecting a
`node:test` file; the added CI step runs it directly before browser checks.

The two existing desktop System cases and six compact cases verify native focus exit from Wings, Explore, Accessibility and Language, requiring the exact next header control to retain visible focus. PageTools keeps its separate behavior checks.

The existing compact cases also verify native forward/reverse exit, unobscured Search/brand focus, and one toggle per pointer click without losing header destinations. WebKit uses native Option-Tab for these exits under its host keyboard preference.

Compact keyboard checks include nested Accessibility and Language panels: first Escape returns to the child summary, second Escape returns to Menu, and reopening appearance controls still works. Native select popup dismissal is a separate browser behavior and is not simulated by this check.

The two System-appearance cases use native browser media emulation to verify the
shortcut action name after a system scheme change, its actual click result, and
explicit Light/Dark/White colors staying fixed. This does not mutate OS settings
or replace matchMedia, application listeners or storage.

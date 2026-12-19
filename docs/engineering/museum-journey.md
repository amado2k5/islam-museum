# Continuing homepage discovery

The founder requested an endless, different-on-each-visit journey on 18 December
2026. This extends the main museum page after its original sections. It does not
replace the complete explorer directory, existing nine wings, visitor paths,
footer, entity pages or the independent games/DIVE/education applications. The
Discovery room provides a direct link to `#museum-journey`.

## Owners

| Concern | Owner |
|---|---|
| Existing-record eligibility, stable buckets, complete preview sentences and language metadata | `site/src/lib/museum-journey.ts` |
| Small static localized data projections | `site/src/pages/[lang]/wander/rooms/[bucket].json.ts` |
| Server-rendered first room and controls | `site/src/components/MuseumJourney.astro` |
| Append, input intent, failure/retry and history behavior | `site/src/scripts/museum-journey.ts` |
| Responsive rooms and complete readable cards | `site/src/styles/museum-journey.css` |
| Seven-language interface copy | `site/src/data/museum-journey.json` |

The projection uses the graph's existing real records with Wander's exclusions:
reference apparatus and individual Qur'an verses are not random snippets. It
selects one complete existing opening sentence or an existing educational fact,
never a clipped quotation or an invented synopsis. Records without a suitable
preview remain accessible through their ordinary pages and indexes. Each title
and summary carries its own actual language; a fallback is not relabeled as a
translation. UI prose belongs in the copy dataset; historical prose stays in its
existing content owner.

There are 512 deterministic hash buckets per language. They are static UI data
under the existing language/R2 routing trees, not a new runtime service. The
existing Wander pool, list indexes, entity API and search meanings are unchanged.
Browser cards link directly to the same canonical entity pages. Production builds
must emit every bucket, even when the HTML sample includes only selected records;
sample-only missing entity pages are not proof of a broken production route.

## Interaction contract

The initial room is readable without JavaScript. Additional rooms have native
headings and links, with three record previews and an existing explorer entry.
The visitor's random seed is generated in the browser; the build has no clock or
random dependence. The fetch cache retains at most four buckets and the recent
deduplication list at most 192 destinations. Only one batch is in flight.

Automatic loading requires deliberate forward wheel/touch movement, proximity
to the continuation control, and ordinary effects preferences. It does not fill
a stationary viewport indefinitely. Keyboard navigation pauses this behavior;
the continuation button remains available and moves focus to the newly opened
heading only if the user has not moved focus while waiting. Errors retain a
visible retry control and the direct Browse link.

Footer/directory fragments remain native. Leaving the journey cancels pending
automatic insertion; footer navigation turns automatic loading off. Print pauses
loading and includes opened rooms. No wheel or touch event is prevented, and no
history entry is added for an appended room. A separate `museumJourney` state key
preserves the seed, room count and visible-room offset without replacing the
atmosphere, discovery or arrival-subject keys. Cold Back reconstruction yields
between batches and must not pull the visitor back after new input.

No rule may switch a room between `content-visibility: visible` and `auto` while
a reader is using it. A room that holds the focus is kept rendered by `auto`
itself in Chromium, Firefox and WebKit (measured 19 December 2026: with the
focus in a room scrolled far off screen, that room is rendered and the others
are not). Until that date a `.journey-room:focus-within` rule set the focused
room to `visible`. "Continue exploring" moves the focus to the new room's
heading; the press of a pointer on a link in that room took the focus out of the
room, because WebKit does not focus a link on a press; the room went back to
`auto`, and WebKit left its content out until the next frame. A release that
arrived with the press, as a tap's does, landed on the room and the link did
nothing. Chromium and Firefox focus the link, so the room never changed there.
The rule is gone, and `journey-continue-link-back-*` in
`tools/site-audit/browser-regressions.mjs` follows such a link with a press and
release that arrive together, then comes Back to the same rooms and place.
`.journey-restoring` still sets rooms to `visible` while a Back is rebuilt; no
reader can act on the page during that.

Earlier loaded cards stay in the DOM: they are not recycled out from under focus,
Find or assistive technology. `content-visibility` avoids offscreen layout/paint
where supported; it does **not** bound DOM memory. Do not claim that an arbitrarily
long session consumes constant memory. Resource and long-session measurements
belong in the evidence report. Low-resource and reduced-effects visitors use the
explicit continuation control.

## Motion and preservation

The continuous homepage ground is fixed. A timeline based on total document
scroll progress would jump whenever a new room increased document height.
Entrance/discovery depth instead uses local scene timelines. Discovery card text
is opaque and stationary; no photograph, painting or lettering is cropped or
fabricated for the new rooms.

Acceptance includes native forward scrolling, keyboard continuation, all seven
languages, Light/Dark/White, narrow reflow, failed and slow requests, cancellation
when leaving/printing, exact native Back sequence and position, fresh-visit
variation, and a long-session append/scrollback measurement. Development evidence
must be labeled separately from the final compiled artifact and full URL crawl.

Rollback the component mount, client, stylesheet, data projection and copy
together. Original homepage sections, navigation, graph, API and entity URLs do
not depend on this enhancement. Keep the fixed ground if the document can still
grow dynamically; do not reintroduce a global percentage timeline blindly.

## Owner update: no homepage footer

The homepage has no footer element or terminal footer scene. The complete former footer destinations remain in a collapsed About/resources navigation directory before the continuing Journey; native fragment opening keeps old anchors discoverable. Inner pages retain the full footer. The Journey has no room-count cap. Its explorer rotation visits every existing explorer before repeating, with a per-visit starting offset. Keyboard/reduced-effects/manual continuation safeguards remain. The latest change requires final compiled acceptance; older footer-specific assertions must be revised to assert preserved destinations and inner-page footers rather than a homepage footer.

Automatic continuation needs no checkbox: deliberate forward wheel/touch intent resumes loading by default, including reduced-motion visitors. Reduced effects govern decorative motion. Keyboard/manual continuation and interruption guards remain; there is no automatic idle loading loop.

“End this journey” cancels pending loading, moves the existing resource navigation after the Journey and opens/focuses it. Further scrolling stays paused. Continue exploring moves the same navigation back, collapses it and resumes the journey, preserving unique IDs and destinations.

Per-visit randomness also refreshes the initial post-classic room from a seeded graph projection, preserving its complete SSR fallback on error/interruption. Explorer order is a seeded shuffle with complete coverage before repetition, not a fixed ordered rotation. Cold Back uses the saved seed for the first room before restoring further rooms.

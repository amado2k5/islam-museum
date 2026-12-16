# Accessibility: what has been checked and what has not

Target: WCAG 2.2 level AA, plus the plan's own promises (Section 12 and the access table in
Section 19): every activity works with a keyboard, a touch screen and a screen reader; nothing
depends on colour, sound, drag, a timer or fine movement; every picture has words; nothing moves
unless asked.

**Status today.** Automated checks pass on every page. No person has tested the school with a
screen reader, a switch, voice control, a braille display or magnification, and no disabled
reader has used it. Until that is done and recorded, the school does not claim to conform to
WCAG, and the `accessibility` approval in `reviews/policy.yaml` stays missing. Since the founder's
decision of 16 December 2026 (`decisions.md` D20) that approval no longer holds a release back; it is
still counted as missing in every build, and the claim above does not change.

## What the automated tests check

`npm run e2e` runs these in a real browser, at a desktop size and at a phone size with touch.
They read the list of pages from the build itself, so a new page is tested without anyone
adding it.

| Check | How | WCAG |
|---|---|---|
| axe-core rules tagged WCAG 2.0, 2.1 and 2.2 at A and AA, on every page, as loaded and again with every step, hint, retry and folded section opened | `a11y.spec.mjs` | Names, roles, values, contrast, target size, language, labels, lists, tables |
| Structure rules: one `h1`, no skipped heading level, one `main`, landmarks told apart, nothing outside a landmark, no duplicate ids | `a11y.spec.mjs` | 1.3.1, 2.4.1, 2.4.6 |
| The not-found page | `a11y.spec.mjs` | as above |
| Feedback after an answer is in a live region and the page still passes | `a11y.spec.mjs` | 4.1.3 |
| No sideways scrolling at 320, 768 and 1440 CSS pixels, on every page | `a11y.spec.mjs` | 1.4.10 |
| The school's own largest text size with its wider spacing, on four representative pages: nothing is cut off. Browser zoom to 200% and a reader's own style sheet are not tested automatically | `a11y.spec.mjs` | part of 1.4.4, 1.4.12 |
| The first 45 stops in the tab order of the home page, Lesson 1 and My work each show a focus ring of at least 2 pixels | `a11y.spec.mjs` | 2.4.7 |
| The skip link is the first stop and moves focus into the main part | `a11y.spec.mjs` | 2.4.1 |
| With reduced motion set, no animation or transition runs | `a11y.spec.mjs` | 2.3.3 |
| In forced colours (high contrast), controls and focus rings remain visible | `a11y.spec.mjs` | 1.4.11 |
| Every figure has a text equivalent on the page | `a11y.spec.mjs` | 1.1.1 |
| Arabic inside an English page is marked as Arabic and right to left | `a11y.spec.mjs` | 3.1.2, 1.3.2 |
| A whole lesson done with the keyboard alone: choose, check, give a reason, see feedback, use a hint, retry, move on | `journey.spec.mjs` | 2.1.1, 2.1.2 |
| After "Next", focus moves to the new step's heading | `journey.spec.mjs` | 2.4.3 |
| The lesson can be read to the end with scripts switched off | `journey.spec.mjs` | robustness |
| Arabic and Urdu menus: the page chrome turns right to left, the lesson stays English and left to right, and nothing overflows | `locale.spec.mjs` | 1.3.2, 3.1.1 |

Design decisions that the tests rely on:

- Sorting and ordering use buttons and radio choices. Nothing is dragged (2.5.7).
- Controls are designed to a minimum height of 44 CSS pixels; the automated rule checks the 24 pixels that 2.5.8 asks for.
- Nothing is timed (2.2.1). A lesson says "about 15 minutes"; no clock runs.
- No sound plays by itself. The one player (podcast) is the browser's own, with a full transcript
  on the same page (1.2.1, 1.4.2).
- Help is in the same place on every page (3.2.6). Nothing asks for the same information twice
  (3.3.7). There is no sign-in (3.3.8).
- Colour is never the only signal: right, not yet and unsure each have words and an icon (1.4.1).

## What automated tests cannot show

Automated rules catch a limited class of problems. They cannot hear what a screen reader says or
judge whether it makes sense. A person has to do each of these before the accessibility approval.

### Screen readers

Test at least: NVDA with Firefox and with Chrome on Windows; VoiceOver with Safari on iPhone and
on a Mac; TalkBack with Chrome on Android. JAWS if available.

- [ ] Lesson 1 from start to finish. Is each step announced when it opens? Is the question read
      before its options? After "Check", is the feedback read once, and not the whole page?
- [ ] A sorting task, an ordering task, a branching case, a "look closer" picture and a
      "teach it back" task (Unit 1 has each). Can every one be completed, and is the result
      announced?
- [ ] A Qur'an passage: the Arabic is read by an Arabic voice (or skipped cleanly), then the
      English, then the credit. The honorific sign after a name is read as its words once, not
      spelled out or doubled.
- [ ] A picture: the short description is read, the long description can be found, and the
      "before and after" pictures make sense without sight.
- [ ] The step list, the unit list and the course outline read as lists with a sensible count.
- [ ] Menus in Arabic and in Urdu: the menu is read in that language; the lesson is read in
      English.
- [ ] The panels (Help, Search, Settings): opening moves focus in, Escape closes, focus returns
      to the button that opened the panel, and the page behind cannot be reached while open.
- [ ] Search: the number of results is announced; a result can be opened.
- [ ] My work: the progress words are read with their meaning, and "Clear" confirms what it
      removed.
- [ ] The printable pack and the answers page: headings give a usable outline.
- [ ] The podcast page (when a recording exists): play, pause, speed and "play from here" are
      named, and the transcript can be reached without playing.

### Other ways of using the school

- [ ] Browser zoom to 200% and 400%, and a reader's own text-spacing style sheet (1.4.4, 1.4.10,
      1.4.12), on a lesson, a check and the printable pack.
- [ ] Focus is never hidden behind the sticky header or an open panel (2.4.11), by eye.
- [ ] Switch access and Voice Control (iOS, macOS) or Voice Access (Android): every control has a
      visible name that can be spoken; nothing needs a path or a hold.
- [ ] Screen magnification at 400%: the feedback after "Check" appears where the reader is
      looking, or focus moves to it.
- [ ] Braille display: the Arabic lines and the honorific sign come out sensibly.
- [ ] Windows High Contrast themes (dark and light) by eye, beyond the automated check.
- [ ] A phone in a hand: one-handed use, portrait and landscape, with large system text.
- [ ] Printing: the pack and the answers print cleanly in black and white on A4 and US Letter.

### Understanding and reading

- [ ] Readers of about eleven, including readers with dyslexia, readers learning English and
      readers with attention or memory differences, try Unit 1. Where do they stop? Which words
      needed explaining? Is 15 minutes right?
- [ ] A Deaf or hard-of-hearing reader checks that nothing depends on sound.
- [ ] A reviewer checks the long descriptions of all 15 pictures against the drawings.
- [ ] A parent or teacher tries the paper routes: can the course be done with the printed pack
      and no device?

### Reading level

The checker counts words per lesson. It does not measure difficulty. A teacher's judgement of
reading level for each lesson is part of the teacher approval.

## Recording the result

Write what was tested, with which tools and versions, by whom and when, in
`docs/evidence/accessibility-<date>.md`. List every problem found, its WCAG criterion if any and
what was done. Only then does the accessibility lead add the `accessibility` approval (see
`docs/reviews/how-to-approve.md`). An AI assistant's run of the automated tests is not that
approval and must not be described as one.

## Known limits today

- The companion episode has a script and no recording, so there is nothing to caption. When a
  recording exists, the transcript on the page must match what is said, word for word.
- The six translated menu languages have not been checked by native speakers, including for how
  a screen reader pronounces them.
- Arabic and Urdu menus were checked for direction and overflow by automated tests only.
- No test has been run on a real phone. The phone tests use a desktop browser at a phone's size
  with touch events.

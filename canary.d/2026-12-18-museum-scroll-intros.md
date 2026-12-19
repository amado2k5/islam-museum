### Added
- The homepage now opens with a short illustrated intro that you scroll through before the museum itself appears.
  There are thirty of them, all drawn for the museum in code: a walk through nine gates, a skyline at dusk, a road
  from city to city, a manuscript that draws itself, an astrolabe, a tile panel, nine coloured rooms, an hourglass of
  fourteen centuries, a field of battle, a mosque that rises level by level, a caravan, a library, an observatory, a
  sea voyage, a city being founded, a waterwheel, a loom, a potter's wheel and more. No people are drawn, and no
  lettering is invented: places, buildings, animals and objects tell the story.
- Every arrival shows a different intro: a new tab, a typed address, a link from elsewhere and a refresh each play
  the next one, and the same intro never plays twice running. Coming home from another page of the museum, or
  stepping Back, does not play one.
- "Skip intro" sits at the top and the bottom of every intro, Escape leaves it too, and a "Scroll to continue"
  prompt shows when you pause. Intros that travel sideways mark both edges with the direction of travel.
- When an intro ends the homepage waits at its entrance until you pause and scroll again, so a fast scroll does
  not carry you past the ten gates.
- The intros speak the homepage's language, in all seven languages. At the bare address they wait until the site
  has sent you to the language you chose, or your browser's.
- A "Replay the intro" link sits under the entrance's search field.
- Readers who asked for less motion, more contrast, the television view or reduced effects, readers without
  scripts, print, and search engines get the homepage itself, as before.

### Changed
- The privacy page says, in all seven languages, that the browser remembers which homepage intro it showed last.
  That note stays on your device and is never sent anywhere.

### Fixed
- The build check that makes sure the homepage links to the "Curious about Islam" door from its header, its main
  content and its footer passes again. Since the redesign the homepage's footer is its resource directory, which
  the check did not recognise, so every pull request failed at that step. The check now reads that block; it still
  fails if the link is missing.
- The short description on each "featured" card in the homepage's wings is easier to read. Its grey text on the
  tinted card measured between 4.2 and 4.5 to 1, under the 4.5 to 1 that small text needs; it is now 5.6 to 1 or
  better, in every language.
- In French and Turkish the homepage's first screen no longer runs two pixels past the bottom of a standard desktop
  window: its row of shortcuts is slightly tighter, so the "explore more" cue stays on the same line.

### Tests
- New tests hold every intro to its rules: a script and captions in seven languages for each, the same intro never
  twice running, no network call, nothing stored beyond one small note, and words that stay in step with the
  homepage.

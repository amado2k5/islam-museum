### Fixed
- After the scrolling intro, the homepage now answers a reader who keeps scrolling. It used to stay on the ten doors
  until the reader stopped scrolling or had scrolled six more screens, which took eight to ten seconds. It now rests
  while the intro fades and for about a third of a second more, then moves with the next scroll. A reader who
  pauses or turns back is still left at the doors.
- In Chrome and other Chromium browsers, the homepage no longer rushes past when the intro ends. The page used to
  appear about five screens down and glide back to its top.
- In Firefox, a reader is no longer thrown thousands of pixels down the homepage when the page is let go in the
  middle of a wheel scroll, for example on turning back at the doors.

### Tests
- Three browser cases drive the end of an intro with real wheel events (a reader who keeps scrolling, one who
  pauses, one who turns back). They check when the homepage moves and that letting it go does not move it.

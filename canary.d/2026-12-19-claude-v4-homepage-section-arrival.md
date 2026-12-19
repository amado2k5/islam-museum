### Fixed
- A link to a section of the homepage (for example the Arabic homepage's wings) now lands on that section in
  Safari's engine, WebKit, which the browsers on iPhone and iPad also use. On the Arabic and Urdu homepages that
  engine gave up the animated jump when fonts and pictures arrived a moment late, and left the reader at the top of
  the page (16 of 18 arrivals in a desktop-size test with a 0.7 second delay). The homepage now goes to the section
  at once while it is still loading, and scrolls smoothly for links followed afterwards, as before.

### Tests
- Three new browser cases hold fonts and pictures back and require an arrival at a homepage section to land on it,
  with and without JavaScript. The suite now also runs to the end in Safari's engine, where a pointer click does not
  move focus to a button: that one step uses the keyboard there.

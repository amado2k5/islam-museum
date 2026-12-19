### Fixed
- Going Back to the homepage returns the reader to the place they left. Each wing shows a featured entry drawn at
  random; when the browser had to rebuild the page on Back, the entries were drawn again, and a title of another
  length moved everything below by one to four lines of text (15 to 97 px in the test). The entries now stay with
  the visit: Back shows the same ones, a new visit or a refresh draws new ones.

### Tests
- Two new browser cases follow a link far down the homepage, come Back, and require the same featured entries and
  the same place within 8 px, on a desktop in English and on a phone in Arabic.

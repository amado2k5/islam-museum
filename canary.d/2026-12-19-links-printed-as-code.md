### Fixed
- About 200 pages in seven languages showed raw link code, such as `[[work/…]]`, in place of a link. This happened
  mostly where a book title inside a link was in italics, and in a few places where a link was not closed. The links
  work again and the text reads as before.

### Tests
- The data check now refuses a link that would print as raw code.

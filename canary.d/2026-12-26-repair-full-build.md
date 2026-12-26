### Fixed
- The full build of the website can finish again. Since 9 December its machine ran out of memory while it made the
  search index, so no full build was kept and the check of every internal link, which follows it, did not run. The
  build now makes the index one language at a time under a memory limit, with room to spill over.

### Performance
- The full build checks the content and exports the public data beside the page building, not before it, which takes
  about 50 minutes off its longest job.

### Tests
- Five tests hold that the full build still runs every step of the site's own build, in every language, with the memory it needs.

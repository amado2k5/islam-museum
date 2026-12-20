---
bump: patch
---
### Fixed
- The www homepage no longer answers as a duplicate of islam.museum: the root now runs
  through the site Worker first, so www.islam.museum/ permanent-redirects to the apex
  like every other www address, instead of serving a second copy for search engines.
- The sitemap now lists the indexable graph explorer and time-browser pages (landing,
  guide and subject pages) that its filter used to exclude wholesale; only the truly
  noindex routes — search, embeds, print/poster views, old viewpoint aliases and the
  time-browser stop and QA pages — stay out, matching robots.txt and the pages' own
  indexing signals.

### Tests
- A Worker routing test holds the root in `run_worker_first` for production and UAT.

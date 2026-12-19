### Fixed
- The browser checks that run on every pull request can start their browser again. On the build machines the
  browser's temporary folder sat so deep inside the evidence folder that Chromium refused to open ("Socket path too
  long"), so the step failed before a single page was checked. The temporary folder now has a short path, and it is
  still removed when the checks end.

### Fixed
- Returning from a discovery or a citation preserves the visit background and selected subject, including browsers that recreate the page instead of restoring it from memory. Ordinary links and browser Back and Forward keep their native behavior.
- The World and Future cards keep their natural height when stacked. Their continuation link remains clear and usable on small and short screens.

### Tests
- Regression checks cover preserved and unrelated history state, delayed initialization and unavailable history writes.

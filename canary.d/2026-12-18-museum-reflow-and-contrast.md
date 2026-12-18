### Fixed
- Pair education actions with readable foregrounds in every appearance; keep asynchronously loaded search controls and illustrated timeline cards legible. System appearance changes update the theme shortcut's accessible action name.
- Let narrow card grids and literal source URLs reflow without clipping content. Preserve complete table alternatives and named keyboard-accessible horizontal diagrams.
- Reduce constellation label collisions while retaining every node, edge, title, filter and destination. A selected node exposes its full name and complete linked relationships in readable text.
- Restore the empty search hint after the native Clear action, and use logical spacing beside decorative timeline arrows.
- Reveal keyboard-focused diagram controls through their own scrollports or camera without changing pointer panning or graph data. Surah readouts restore focus to the current section and pause automatic progression during direct interaction.

- Close header disclosures and compact navigation on native focus exit, leaving the newly reached control visible and preserving pointer toggles.

### Tests
- Extend the supplemental compiled-browser checks with control contrast, native search/clear, narrow-screen layout and System-appearance cases. Original cases and browser coverage remain required; no source overlays are used by the repository check.
- Give the unchanged complete School CI workload a measured 300-minute budget. The full corpus, assertions, browser projects, worker count and host checks remain required; the rationale is documented in `docs/site/school-ci-capacity.md`.

### Performance
- Account for measured shared accessibility code in five near-limit HTML-plus-shell budgets, as authorized for this redesign. Keep all86 route checks, every JavaScript ceiling and Lighthouse thresholds; the compiled build still must pass them.

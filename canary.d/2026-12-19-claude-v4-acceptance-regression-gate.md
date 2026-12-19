### Fixed
- Timeline Explorer cover cards are easier to read in the Light appearance. The veil over a card's cover picture
  is a little denser at its thinnest point (84% instead of 80%), so the gold "Start the journey" text keeps a
  contrast of at least 4.5:1 over any picture; the worst case was 4.44:1.

### Tests
- The print check of the homepage now knows where each of the three promotional banners belongs: University and
  School in the learning scene, the Dive banner after the World and Future strips. It fails when one is missing,
  extra, moved, or would appear on paper. The old check still expected the Dive banner in its former place, so it
  failed on every pull request, and the speed check that runs after it had not run since the new homepage arrived.

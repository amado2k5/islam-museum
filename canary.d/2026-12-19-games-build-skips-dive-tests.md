### Fixed
- The games can be built and tested again. Their build was also running the tests of DIVE, which has a build of its
  own, and one of those tests reads a file that only DIVE's build prepares. The games' build now leaves DIVE's tests
  to DIVE's build.

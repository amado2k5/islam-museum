### Fixed
- Deployment compatibility checks retain immutable assets and ten reviewed stable resources so cached pages remain usable through updates and rollbacks. Checksums, conditional writes and readback protect the retained archive before publication; deployment remains manual.

### Tests
- Archive, interrupted transaction, mixed-version and rollback checks protect both the immutable asset union and the explicitly reviewed compatibility resources.

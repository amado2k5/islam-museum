### Fixed
- Quick publishing of the Discord Daily Games pages no longer fails its final check: Cloudflare adds its WebMCP bridge script to every HTML page it serves, so the live pages were never byte-identical to the published files. Verification now allows exactly that one injected script and still rejects any other difference.

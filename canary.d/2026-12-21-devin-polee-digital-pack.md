### Added
- Islam-o-polee now has a machine-readable board geometry and versioned rules pack under `boardgame/digital/`, so the digital edition can use the same board measurements and printed-rule data as the print edition.
- The balance simulator can optionally write one reproducible JSON trace line for each game, recording its seed, configuration, random draws, decisions and state hashes without changing its ordinary report.

### Tests
- Thirteen Python tests cover the geometry exporter, rules-pack builder and simulator trace; the boardgame data check passes for all 216 cards.

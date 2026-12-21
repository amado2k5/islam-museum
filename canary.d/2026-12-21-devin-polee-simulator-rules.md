### Fixed
- The Islam-o-polee balance simulator now follows six printed-rule details exactly: Era I's one-city limit is enforced for every charter, builds and hospitality cannot overdraw a treasury, passed-on charters are offered to any player who can pay the price, Truce tokens and rebuilding a patron's own city are explicit choices, the new Caravan Leader is chosen after Dawn income, and the solo Curator can win when its Legacy is higher. The recorded 10,000-game balance reference is regenerated from the corrected simulator.

### Tests
- The simulator's trace and digital-edition Python tests pass, and the corrected traces replay exactly against the digital edition's C# rules kernel.

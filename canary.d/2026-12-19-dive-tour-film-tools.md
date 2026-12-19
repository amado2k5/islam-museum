### Added

- DIVE has the tools for a filmed tour of its seven places: a list of fifteen camera paths
  (`gaming/games/dive/tools/tour-shots.ts`) from the empty boats on the surface down through the Court of
  Patterns, the Observatory of the Meridian, the Wheel of Waters, the Well of Measure, the Dark Chamber and the
  Mill of the Winds to the Light Tower in the dark, and back up to the boats; and a script
  (`tools/tour-cut.py`) that joins the shots and lays a narration over them, each line set where its shots
  begin, so that an English and an Arabic film show the same thing at the same word. The film recorder takes
  `--shots <file>` to fly a list other than the promotional film's. The films themselves, the narration and
  the shots are media and are not kept in Git. Nothing a visitor sees in DIVE changes.

### Tests

- The tour's shots are checked for names of their own, whole frames, a pace a viewer can follow, and that the
  cut names the same shots in the same order.

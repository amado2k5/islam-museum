### Fixed
- In the homepage's Journey, a tap on a link in the room just opened by "Continue exploring" now follows the link in
  Safari's engine. The first tap did nothing there: the press took the keyboard focus out of the room, a style rule
  then let the browser leave the room's content out for one frame, and the release landed on the empty room. Reproduced
  in WebKit on a desktop with a press and release that arrive together; a slower mouse click was not affected.

### Tests
- Two new browser cases continue the Journey, follow a link in the new room with a tap, and come Back to the same
  rooms and place. The suite had no Journey case before.

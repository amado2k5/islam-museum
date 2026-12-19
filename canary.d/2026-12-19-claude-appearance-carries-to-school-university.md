### Fixed
- Islam Museum School and Islam Museum University now open in the museum's appearance when a reader follows the
  museum's link to them. A reader with the museum in Light on a device set to dark used to find both dark, because
  each is a site of its own and could not see the museum's choice. The same holds for a museum set to Dark on a
  light device, and for the museum's White.

### Changed
- The museum's links to the School and the University carry the museum's appearance (System, Light, Dark or
  White) in the part of the address after `#`, which no server receives, and only while the link is followed.
  The link on the page, and a link that is copied or shared, stay plain.
- The School and the University take it only when they would otherwise open in the opposite of the museum: dark
  for light, or light for dark. The museum's White is always taken. A reader's own White at the School or Sepia
  at the University outlasts a visit from a light museum, and going back to the museum leaves the museum's own
  choice as it was. A reader who opens the School or the University on its own gets what they got before: their
  saved choice, or the device's setting.
- The University saves the appearance it took, as it saves a choice made in its own selector. The School saves it
  only where the learner has already chosen a memory. With no memory chosen the School still stores nothing: the
  appearance lasts for the visit (through its links, a reload and Back) and is gone when the tab closes. A choice
  made in the School's own Settings ends it, and so does "Clear this browser".
- This replaces the rule of 18 December 2026 that the three sites keep their appearances fully apart. Nothing
  else crosses: no language, no progress, nothing from the School or the University to the museum.

### Tests
- 28 browser tests at the School (on a desktop and a phone size) hold each kind of visit: a reader who opens it
  directly, with and without a saved choice, on a light and on a dark device, and a reader who arrives from the
  museum. They also hold that nothing is stored without a memory, that no request names the appearance, and that
  nothing is left on the browser tab for another site to read.
- 106 tests at the University hold every saved choice against every arriving appearance on both kinds of device,
  and that a direct visit changes nothing in the address or in storage.
- One test at the museum runs the new link code against a stand-in page: only the two sites and their test
  copies, only over `https`, never a link that already has a place of its own, and nothing but the fragment.
  The museum's browser suite follows every such link in each language and theme it already visits.

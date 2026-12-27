// The museums of religions: four sister museums, each a site of its own at <slug>.islam.museum, kept, built and deployed in a
// repository of its own. The museum links to them from ONE banner with four equal buttons on the landing page, from the "More"
// menu of the header and from the footer (founder's instruction, 27 December 2026). They stand by the alphabet of their
// English names, in every language, so that none is placed before another. The addresses, the order and the switches are
// written here and nowhere else.
//
// `false` takes a museum's button and links away; with every switch off no page holds anything of them. A change of any line
// rewrites every page at the next deploy. More: docs/engineering/116-religion-museum-doors.md.
export const FAITHS = [
  { slug: "buddhism", live: true },
  { slug: "christianity", live: true },
  { slug: "hinduism", live: true },
  { slug: "judaism", live: true },
];

/** The museums whose switch is on, in the order above. */
export const liveFaiths = () => FAITHS.filter((f) => f.live);
export const faithUrl = (slug: string) => `https://${slug}.islam.museum/`;

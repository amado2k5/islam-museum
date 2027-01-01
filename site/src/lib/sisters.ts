// The country museums: sister museums, each a site of its own at <slug>.islam.museum, kept, built and deployed in a
// repository of its own. The museum links to each of them from a banner of its own on the landing page, from the "Explore"
// menu of the header and from the footer (founder's instruction, 27 December 2026). The addresses, the order and the switches are
// written here and nowhere else.
//
// The switches are on since these museums opened, on 27 December 2026. `false` on a museum's line takes its banner and its
// links off again; with every switch off no page holds anything of them. A change of any line rewrites every page at the next
// deploy, because the header and the footer are on every page. How to add a museum: docs/engineering/115-country-museum-doors.md.
export const SISTERS = [
  { slug: "turkey", live: true },
  { slug: "iraq", live: true },
  { slug: "syria", live: true },
  { slug: "indonesia", live: true },
  { slug: "pakistan", live: true },
  { slug: "yemen", live: true },
  { slug: "sudan", live: true },
  { slug: "algeria", live: true },
  { slug: "morocco", live: true },
  { slug: "lebanon", live: true },
];

/** The museums whose switch is on, in the order above. */
export const liveSisters = () => SISTERS.filter((s) => s.live);
export const sisterUrl = (slug: string) => `https://${slug}.islam.museum/`;

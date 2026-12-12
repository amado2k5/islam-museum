// The views of the graph (/<lang>/graph/views/): which there are, which open-source library draws each, and which
// interface strings the plain script (site/public/shell/graph-views.js) is handed. One list for the hub page, the view
// pages and their test (scripts/graph-views.test.ts).

/** The graph service, as every page names it. In UAT the site Worker rewrites the host. */
export const API = "https://api.islam.museum/v1/graph";
export const REPO = "https://github.com/amado2k5/islam-museum";

/** The record a view opens on when the address asks for nothing. */
export const DEFAULTS = { root: "person/al-shafii", scholar: "person/malik-ibn-anas" };

export interface Library { id: string; name: string; version: string; licence: string; url: string; files: string[]; views: string[] }
/**
 * Every library a drawing page loads, vendored under site/public/vendor/ from the published npm package, unchanged
 * (docs/engineering/93 lists the checksums). `views` says where it is used; "workbench" is /<lang>/graph/workbench/.
 */
export const LIBRARIES: Library[] = [
  { id: "cytoscape", name: "Cytoscape.js", version: "3.35.0", licence: "MIT", url: "https://js.cytoscape.org/", files: ["cytoscape-3.35.0.min.js", "cytoscape-dagre-4.1.0.min.js", "cytoscape-fcose-2.2.0.js", "layout-base-2.0.1.js", "cose-base-2.2.0.js"], views: ["workbench"] },
  { id: "3d-force-graph", name: "3d-force-graph", version: "1.80.3", licence: "MIT", url: "https://github.com/vasturiano/3d-force-graph", files: ["3d-force-graph-1.80.3.min.js"], views: ["3d"] },
  { id: "d3", name: "D3", version: "7.9.2", licence: "ISC", url: "https://d3js.org/", files: ["d3-7.9.2.min.js"], views: ["timeline", "matrix", "shape", "galaxy"] },
  { id: "sigma", name: "Sigma.js", version: "4.0.6", licence: "MIT", url: "https://www.sigmajs.org/", files: ["sigma-4.0.6.min.js"], views: ["galaxy"] },
  { id: "graphology", name: "Graphology", version: "0.26.0", licence: "MIT", url: "https://graphology.github.io/", files: ["graphology-0.26.0.umd.min.js"], views: ["galaxy"] },
];

export interface View { id: string; controls: "record" | "scholar" | "galaxy" | "none"; canvas: boolean; libraries: string[]; endpoint: string }
/** `controls` is the form above the drawing; `canvas` says the drawing is one picture (WebGL), not SVG a reader can step through. */
export const VIEWS: View[] = [
  { id: "3d", controls: "record", canvas: true, libraries: ["3d-force-graph"], endpoint: "neighborhood" },
  { id: "timeline", controls: "scholar", canvas: false, libraries: ["d3"], endpoint: "lineage" },
  { id: "matrix", controls: "record", canvas: false, libraries: ["d3"], endpoint: "neighborhood" },
  { id: "shape", controls: "none", canvas: false, libraries: ["d3"], endpoint: "shape" },
  { id: "galaxy", controls: "galaxy", canvas: true, libraries: ["sigma", "graphology", "d3"], endpoint: "backbone" },
];

/** The i18n key prefix of a view: an id cannot begin a YAML key with a digit, so "3d" is written "v3d". */
export const viewKey = (id: string): string => (id === "3d" ? "v3d" : id);

/** The strings of the `views` block the script reads. The page's own prose stays in the HTML and is not sent twice. */
export const SCRIPT_STRINGS = [
  "ah", "anachronism", "between", "canvas_label", "card_empty", "ce", "century_head", "century_n", "connections", "count", "counts",
  "died_short", "export", "export_csv", "export_graphml", "export_jsonld", "failed", "from", "gephi", "gephi_note", "graph_from",
  "has_source", "kind", "kinds", "laying_out", "legend_life", "loading", "make_centre", "no_source", "no_webgl", "none_dated",
  "not_found", "not_on_map", "open_entry", "open_workbench", "other", "per_century", "record", "records_n", "relation",
  "relation_types", "relations_n", "shape_card", "shape_counts", "spin", "stop", "stubs_n", "table_records", "table_relations",
  "to", "truncated", "undated", "wanted",
] as const;

/**
 * "How to use this view": three worked examples per view (the text is the views_guide block of i18n/<lang>.yaml).
 * `q` is the address that opens the example as described (the script reads root, depth, size, mentions and order from
 * it); `img` is its screenshot, a WebP under site/public/media/graph-views/guide/ (media go to R2, AGENTS.md). One set of
 * pictures serves every language; their alt text is translated.
 */
export const GUIDE: Record<string, { q: string; img: string }[]> = {
  "3d": [
    { q: "?root=person/al-shafii&depth=1", img: "3d-1" },
    { q: "?root=place/baghdad&depth=1", img: "3d-2" },
    { q: "?root=person/al-shafii&depth=2", img: "3d-3" },
  ],
  timeline: [
    { q: "?root=person/malik-ibn-anas&depth=2", img: "timeline-1" },
    { q: "?root=person/al-shafii&depth=3", img: "timeline-2" },
    { q: "?root=person/ahmad-ibn-hanbal&depth=1", img: "timeline-3" },
  ],
  matrix: [
    { q: "?root=person/al-shafii&order=kind", img: "matrix-1" },
    { q: "?root=person/al-shafii&order=degree", img: "matrix-2" },
    { q: "?root=person/al-ghazali&order=century", img: "matrix-3" },
  ],
  shape: [
    { q: "", img: "shape-1" },
    { q: "", img: "shape-2" },
    { q: "", img: "shape-3" },
  ],
  galaxy: [
    { q: "?size=1000", img: "galaxy-1" },
    { q: "?size=1000", img: "galaxy-2" },
    { q: "?size=3000&mentions=1", img: "galaxy-3" },
  ],
};

# G3 — mosque and catalogue buildings matched to ChatGPT's sheets

Campaign step G3 (`devin-next-9-2026-11-30.md`): match `town-mosque` to `mosque/granada/`
and the catalogue buildings to `buildings/granada/`, footprints unchanged.

## town-mosque (granada_culture.py) — 2,588 → 6,416 triangles

Footprint unchanged: 19.0 × 25.0 m plan, 24.0 m high; court centre and gather point untouched.

- **Arcaded court** — blind arcades of piers, round arches (`arch_ring_side`, new helper) and a
  stone wall-top beam along both side walls; piers, arches and beams on the back wall either
  side of the gateway.
- **Orange trees** — four `orange()` trees in the court's corners and along its north edge,
  placed clear of the prayer rows (world x ≤ 151.5, z ≥ 116.6), the fountain and the minaret.
- **Fountain** — the court basin gains a jet: stem, upper bowl, water disc.
- **Lattice minaret** — `lattice_band` (new helper) lays a band of small pierced niches on all
  four faces of each of the three stages (5/4/3 niches), the brick-screen work the mosque
  sheets show. Bands sit clear of the existing arched openings.
- Tiled roofs were already in place and are unchanged.

## Catalogue buildings (granada_culture.py, granada_works.py)

All footprints unchanged (kit.json footprints identical to before).

- **madrasa** (1,804 → 2,396): a portal iwan — round arch, recessed dark door, two flanking
  lights — on each of the four ranges' court faces.
- **library** (784 → 1,312): a rear portal matching the front, stone quoins on all four
  corners, timber eave bands front and back. The sheets' small reading dome was NOT added —
  it would raise the piece above its recorded 8.5 m height; flagged for review.
- **market-hall** (1,000 → 1,176): striped canvas awnings (alternating plaster_red /
  plaster_warm) slope over the four arcade bays, front edge low — the souq's awnings.
- **pottery-kiln** (works kit): the single fire mouth is replaced by three firing arches
  across the curved front, each mouth seated on the cylinder's belly; a dark vent either
  side at mid-height — the potters'-quarter fronts.
- **warehouse** (works kit, the caravanserai/warehouse): a jettied upper storey on a timber
  frame — floor band, posts, six small windows — the funduq's galleried face.

## Not done — FOR CLAUDE

- **maristan** and **qadi-court** sheets exist but the catalogue has no place for either
  building type; per the campaign text they were left out.
- **bathhouse**: the hammam sheets landed after this pass; the bathhouse keeps its domes.
- The reference sheets themselves could not be viewed by this model (images unsupported);
  matching is from the board's CHECKED descriptions and the sheets' filenames.

## Numbers

- catalogue-culture: 16,844 triangles (was 11,720); lod1 8,422.
- catalogue-works: 9,044 triangles (was 8,220); lod1 4,522.
- Media: all 8 files (gltf+bin ×2 kits ×2 lods) uploaded to the games-media draft and
  sha256-verified against `art/manifest.json`.

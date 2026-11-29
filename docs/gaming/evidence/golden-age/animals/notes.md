# Golden Age animals — Task 4d part 1 evidence

Granada's authored animals (`granada/animals/{ox,donkey,camel}.gltf`, drawn to the side-view references) now stand
in The Golden Age's district through `view/animals.ts`:

- **Ox-carts:** `extractOx` takes the body and one leg (joint at its origin, as the file builds it); `fitAnimal`
  grows it to the code-made ox's height and `fitLeg` to the code-made leg's length, so the four swinging legs and
  the cart frame are unchanged. The glTF's leg joints are the cart frame's own coordinates, so the fit is near
  identity.
- **Donkeys and camels at grass:** `extractGrazer` bakes body and four legs standing into one shape;
  `fitAnimal` seats it in the code-made shape's frame. Two camels are new (`grazingCamelMesh` fallback,
  `camelSpots`, CAMEL_CAP=2, tinted like the donkeys).
- Vertex colours carry each material's ratio to the hide, so per-instance tinting works as on the made shapes.
- A file that cannot be fetched is named in `modelFailures` and the code-made shape stays — verified: the
  "before" run (files withheld) names all three and draws the made shapes.

## Measurements (`tools/golden-age-animals-shot.ts`)

| | before | after |
|---|---|---|
| draw calls | 83 / 85 | 83 / 85 (camels add one instanced mesh; count unchanged per pose) |
| triangles | 1,738,058 / 1,738,450 | 1,759,010 / 1,759,402 (+21k, the authored animals' own) |
| modelFailures | 3 named (withheld) | none |

`debug()` now reports each grazing animal and ox-cart's screen position (`animals`), which is how the poses were
verified: at the grazing pose donkey-1 projects on screen and the before→after pixel diff is 829 px (>20) — the
authored donkey is drawn. The bank is beyond the camera's pan clamp (`tz ≤ QUAY+30`), so the animals are always
seen across the river at distance; that is where they were placed to be seen.

## Not verified here

This machine cannot display images: whether the fitted animals read well (proportions, feet on ground, the camel's
silhouette) is unverified visually — flagged for a person's eye below.

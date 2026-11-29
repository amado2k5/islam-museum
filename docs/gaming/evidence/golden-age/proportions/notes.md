# Golden Age building proportions — Task 4d part 2 attempt

The task asks for each of the 17 building types' proportions compared with its reference by measured ratios
(height:width, dome:body), refined where they differ by more than 15%.

## What was tried

`art/measure_ga_references.py` segments each reference's silhouette (pixels differing from the pale corners'
colour, largest-highest blob, ground foot split where rows widen sharply) and reports height/width and a
crown-share proxy. Run on all 18 reference pictures it returns height/width ≈ 0.49–0.80 for every subject —
the ground plane merges with the building into one blob and dominates the box, so the ratios measure the
picture's ground, not the building. Colour clustering was the next step but cannot be validated without eyes.

**Conclusion: automated proportion comparison is not reliable on these references from this machine.** The
building-side bounds are exactly measurable (`buildPlot` chunk vertices), but comparing them against
unreliable reference ratios would produce false >15% flags in both directions. The honest outcome is the task's
own part 3: every building needs a person's eye.

## FOR CLAUDE — buildings needing a person's eye

All 17 types, with the reference each answers (five have authored Blender models; the rest are code-made):

| Type | Reference | Made by |
|---|---|---|
| market | arcaded-market | authored gltf |
| bath | bathhouse-with-small-domes | authored gltf |
| library | library-with-turquoise-dome | authored gltf |
| school | school-courtyard | authored gltf |
| hospital | hospital-round-a-garden | authored gltf |
| house | courtyard-house | code (kit) |
| farm | — (no reference delivered) | code |
| workshop | — (no reference delivered) | code |
| caravanserai | caravanserai | code |
| mill | watermill-on-canal | code |
| fountain | public-fountain-kiosk | code |
| cistern | underground-cistern-entrance | code |
| papermill | paper-mill | code |
| orchard | orchard-rows | code |
| dyehouse | dye-house-with-vats | code |
| granary | granary-vaults | code |
| observatory | observatory-tower-and-quadrant | code |

Screenshots for the eye: `docs/gaming/evidence/golden-age/animals/{grazing,bank,lanes}-{before,after}.png` show
the district edge with the grazing animals; a per-type capture tool does not exist yet — the standing-gates and
surfaces tools' poses cover market/water/overview. A person should compare each type against
`islam-museum-game-art/golden-age/reference/<name>-1672x941.png` and note height:width and dome:body ratios by
eye, then the >15% refinements can be made against `buildPlot`'s measured bounds (a follow-up tool can print
those exactly).

Also for the eye: the three authored animals (ox on carts, donkey and camel at grass) — fitted but not visually
verified.

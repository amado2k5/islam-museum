#!/usr/bin/env python3
"""Writes gaming/art/manifest.json: what each asset was made from and exactly what came out.

The models and textures are media, so they are not in git (gaming/media/ is ignored). This file is: for each asset it
records the source scripts with their checksums and every output file with its size and checksum, so that anyone can
run the scripts and see whether they got the same bytes, and so that a host can be checked against it.

Usage, from gaming/:  python3 art/manifest.py [--check]
"""
import hashlib
import json
import pathlib
import struct
import subprocess
import sys

HERE = pathlib.Path(__file__).resolve().parent
MODELS = HERE.parent / "media" / "models"
ASSETS = [
    {"id": "granada/mill", "game": "granada", "title": "The watermill", "script": "blender/granada_mill.py", "folder": "granada/2", "entry": "mill.gltf"},
    {"id": "granada/town", "game": "granada", "title": "The town's kit: four houses, a wall, a tower, a gate, scaffolding, a stall", "script": "blender/granada_town.py", "folder": "granada/2", "entry": "town.gltf", "kit": "town.kit.json"},
    {"id": "granada/landmarks", "game": "granada", "title": "The larger pieces: a palace for the hill, an estate, a builders' crane", "script": "blender/granada_landmarks.py", "folder": "granada/2", "entry": "landmarks.gltf", "kit": "landmarks.kit.json"},
    # The distance makings (LOD1) of the town set, the landmarks and the mill: the exported glTFs decimated to half
    # their triangles by blender/granada_lods.py, for the far view. "own_sources" because the shared kit is not what
    # makes them; "also" names the script that made the glTF they are decimated from.
    {"id": "granada/town-lod1", "game": "granada", "title": "The town's kit, lighter for the distance", "script": "blender/granada_lods.py", "folder": "granada/2", "entry": "town-lod1.gltf", "own_sources": True, "also": ["blender/granada_town.py"]},
    {"id": "granada/landmarks-lod1", "game": "granada", "title": "The larger pieces, lighter for the distance", "script": "blender/granada_lods.py", "folder": "granada/2", "entry": "landmarks-lod1.gltf", "own_sources": True, "also": ["blender/granada_landmarks.py"]},
    {"id": "granada/mill-lod1", "game": "granada", "title": "The watermill, lighter for the distance", "script": "blender/granada_lods.py", "folder": "granada/2", "entry": "mill-lod1.gltf", "own_sources": True, "also": ["blender/granada_mill.py"]},
    # The castle catalogue: the hill's wall, towers and gate and the buildings within them, in a folder of its own
    # that borrows the first set's textures (the glTFs name them ../2/textures/).
    {"id": "granada/catalogue-castle", "game": "granada", "title": "The castle kit: wall, tower, gate, keep, courtyard, palace wing, barbican, watchtower", "script": "blender/granada_castle.py", "folder": "granada/ns", "entry": "catalogue-castle.gltf", "kit": "catalogue-castle.kit.json"},
    {"id": "granada/catalogue-castle-lod1", "game": "granada", "title": "The castle kit, lighter for the distance", "script": "blender/granada_lods.py", "folder": "granada/ns", "entry": "catalogue-castle-lod1.gltf", "own_sources": True, "also": ["blender/granada_castle.py"]},
    # The works catalogue: the farm and industry buildings about the estate and on the river, same folder and
    # borrowed textures as the castle kit.
    {"id": "granada/catalogue-works", "game": "granada", "title": "The works kit: granary, threshing floor, oil press, noria, watermill, kiln, silk workshop, warehouse, carpenter's yard, beehives", "script": "blender/granada_works.py", "folder": "granada/ns", "entry": "catalogue-works.gltf", "kit": "catalogue-works.kit.json"},
    {"id": "granada/catalogue-works-lod1", "game": "granada", "title": "The works kit, lighter for the distance", "script": "blender/granada_lods.py", "folder": "granada/ns", "entry": "catalogue-works-lod1.gltf", "own_sources": True, "also": ["blender/granada_works.py"]},
    # The culture catalogue: the town mosque, madrasa, bathhouse and library, the market hall and the gardens,
    # same folder and borrowed textures as the castle and works kits.
    {"id": "granada/catalogue-culture", "game": "granada", "title": "The culture kit: town mosque, madrasa, bathhouse, library, market hall, garden with pool, fountain court, orange court, pavilion, terraced garden", "script": "blender/granada_culture.py", "folder": "granada/ns", "entry": "catalogue-culture.gltf", "kit": "catalogue-culture.kit.json"},
    {"id": "granada/catalogue-culture-lod1", "game": "granada", "title": "The culture kit, lighter for the distance", "script": "blender/granada_lods.py", "folder": "granada/ns", "entry": "catalogue-culture-lod1.gltf", "own_sources": True, "also": ["blender/granada_culture.py"]},
    # The palace the game shows: the lighter making of the palace written as its own script, in a folder of its own
    # that borrows the first set's textures (art/derive_palace.py copies it there from the export).
    {"id": "granada/palace", "game": "granada", "title": "The palace on the hill, written as its own script (its lighter making)", "script": "blender/granada_palace_c.py", "folder": "granada/p1", "entry": "palace.gltf", "also": ["blender/author.py", "derive_palace.py"]},
    # Its distance making: the same half-decimation the other LOD1s get, from the glTF the game stands.
    {"id": "granada/palace-lod1", "game": "granada", "title": "The palace on the hill, lighter for the distance", "script": "blender/granada_lods.py", "folder": "granada/p1", "entry": "palace-lod1.gltf", "own_sources": True, "also": ["blender/granada_palace_c.py", "blender/author.py", "derive_palace.py"]},
    # Candidate C, an art set under evaluation and not the game's art: one palace, and two lighter makings of it.
    {"id": "granada/palace-c", "game": "granada", "title": "Candidate C (under evaluation): a palace written as its own script", "script": "blender/granada_palace_c.py", "folder": "granada/c", "entry": "palace.gltf", "evaluation": True, "also": ["blender/author.py"]},
    {"id": "granada/palace-c-lod1", "game": "granada", "title": "Candidate C (under evaluation): the palace, lighter", "script": "blender/granada_palace_c.py", "folder": "granada/c", "entry": "palace-lod1.gltf", "evaluation": True, "also": ["blender/author.py"]},
    {"id": "granada/palace-c-lod2", "game": "granada", "title": "Candidate C (under evaluation): the palace, lightest, by temporary decimation", "script": "blender/granada_palace_c.py", "folder": "granada/c", "entry": "palace-lod2.gltf", "evaluation": True, "also": ["blender/author.py"]},
    {"id": "granada/animals/sheep", "game": "granada", "title": "A sheep, body and four legs at their joints", "script": "blender/granada_animals.py", "folder": "granada/animals", "entry": "sheep.gltf"},
    {"id": "granada/animals/goat", "game": "granada", "title": "A goat, body and four legs at their joints", "script": "blender/granada_animals.py", "folder": "granada/animals", "entry": "goat.gltf"},
    {"id": "granada/animals/horse", "game": "granada", "title": "A horse with a saddle cloth, body and four legs at their joints", "script": "blender/granada_animals.py", "folder": "granada/animals", "entry": "horse.gltf"},
    {"id": "granada/animals/ox", "game": "granada", "title": "An ox in its cart's frame, body and four legs at their joints", "script": "blender/granada_animals.py", "folder": "granada/animals", "entry": "ox.gltf"},
    {"id": "granada/animals/donkey", "game": "granada", "title": "A donkey, body and four legs at their joints", "script": "blender/granada_animals.py", "folder": "granada/animals", "entry": "donkey.gltf"},
    {"id": "granada/animals/camel", "game": "granada", "title": "A camel with its hump, body and four legs at their joints", "script": "blender/granada_animals.py", "folder": "granada/animals", "entry": "camel.gltf"},
    {"id": "golden-age/market", "game": "golden-age", "title": "A row of shops behind an arcade, awnings out", "script": "blender/golden_age_buildings.py", "folder": "golden-age", "entry": "market.gltf"},
    {"id": "golden-age/bath", "game": "golden-age", "title": "The hot room of a bath: a square hall under one broad dome with four small ones", "script": "blender/golden_age_buildings.py", "folder": "golden-age", "entry": "bath.gltf"},
    {"id": "golden-age/library", "game": "golden-age", "title": "A library's great hall: a tiled portal and a turquoise dome", "script": "blender/golden_age_buildings.py", "folder": "golden-age", "entry": "library.gltf"},
    {"id": "golden-age/school", "game": "golden-age", "title": "A school's teaching hall: an arcade of five bays and a plaster dome", "script": "blender/golden_age_buildings.py", "folder": "golden-age", "entry": "school.gltf"},
    {"id": "golden-age/hospital", "game": "golden-age", "title": "A hospital's main ward: two storeys behind an arcade", "script": "blender/golden_age_buildings.py", "folder": "golden-age", "entry": "hospital.gltf"},
    {"id": "golden-age/mosque", "game": "golden-age", "title": "The district's Friday mosque: a walled court, arcades, a dome-hall and a minaret", "script": "blender/golden_age_mosque.py", "folder": "golden-age", "entry": "mosque.gltf"},
    {"id": "golden-age/mosque-lod1", "game": "golden-age", "title": "The Friday mosque, lighter for the distance", "script": "blender/golden_age_mosque.py", "folder": "golden-age", "entry": "mosque-lod1.gltf"},
    {"id": "golden-age/district", "game": "golden-age", "title": "The district kit: the quarter pieces of every building type that was still plain geometry — houses, the farmstead, workshop hall and kilns, granary, caravanserai, mill, fountain, cistern, paper mill, dyehouse and observatory", "script": "blender/golden_age_district.py", "folder": "golden-age", "entry": "district.gltf"},
    {"id": "golden-age/people", "game": "golden-age", "title": "The district's people: the roles of people/golden-age's sheets — farmers, harvester, olive picker, water carrier, mason, merchant, seller, porter, shepherd, children and townspeople, plus the mosque's imam, muezzin and worshippers — skinned and animated", "script": "blender/golden_age_figures.py", "folder": "golden-age", "entry": "people.gltf", "kit": "people.kit.json"},
]
# The painted ground-detail atlas is not a model: one image, made of the AI-painted tiles Codex delivered to the
# museum's brief. It travels the same media path as the models, recorded here file by file like them.
IMAGES = [
    {
        "id": "granada/ground-atlas",
        "game": "granada",
        "title": "The valley's painted ground detail: ploughed earth, green and ripe wheat, stubble, vegetable beds, dry grass, riverbank, dirt road, cobbles, in one atlas",
        "script": "make_ground_atlas.py",
        "files": ["granada/ground-atlas.jpg"],
        "madeBy": "AI image (ChatGPT Codex), painted to the museum's brief; draft, pending the founder's look. The tiles' prompts and checksums: /Users/ahmedabdelaal/Documents/islam-museum-game-art/manifest.jsonl",
    },
    {
        "id": "granada/sierra-strips",
        "game": "granada",
        "title": "The Sierra Nevada's snow range, autumn and winter: wide alpha-cut strips for the valley's eastern backdrop, scaled down to 4096x768 webp from the painted 8192x1536",
        "script": None,
        "files": ["granada/sierra-snow-range-autumn-4096x768.webp", "granada/sierra-snow-range-winter-4096x768.webp"],
        "madeBy": "AI image (ChatGPT Codex), painted to the museum's brief; draft, pending the founder's look. The paintings' prompts and checksums: /Users/ahmedabdelaal/Documents/islam-museum-game-art/manifest.jsonl (granada/terrain/sierra-snow-range-autumn-8192x1536.png, sierra-snow-range-winter-8192x1536.png); the scaling down is this machine's",
    },
    {
        "id": "granada/painted-skies",
        "game": "granada",
        "title": "The valley's painted skies: spring morning, summer midday, autumn afternoon, winter overcast and the golden evening, scaled to 4096x2048 webp from the painted 8192x4096 equirects",
        "script": "make_skies.py",
        "files": [
            "granada/sky-spring-morning-4096x2048.webp",
            "granada/sky-summer-midday-4096x2048.webp",
            "granada/sky-autumn-afternoon-4096x2048.webp",
            "granada/sky-winter-overcast-4096x2048.webp",
            "granada/sky-evening-golden-4096x2048.webp",
        ],
        "madeBy": "AI image (ChatGPT Codex), painted to the museum's brief; draft, pending the founder's look. The paintings' prompts and checksums: /Users/ahmedabdelaal/Documents/islam-museum-game-art/manifest.jsonl (granada/sky/*-equirect-8192x4096.png); the scaling down is this machine's",
    },
    {
        "id": "granada/surface-tiles",
        "game": "granada",
        "title": "The valley's painted surface tiles: lime plaster, rammed earth, rubble stone, clay roof, weathered timber, river water and canal water, scaled to 1536 webp",
        "script": "make_tiles.py",
        "files": [
            "granada/tile-lime-plaster-wall-1536.webp",
            "granada/tile-rammed-earth-wall-1536.webp",
            "granada/tile-rubble-stone-wall-1536.webp",
            "granada/tile-clay-roof-1536.webp",
            "granada/tile-timber-planks-1536.webp",
            "granada/tile-river-water-1536.webp",
            "granada/tile-canal-water-1536.webp",
        ],
        "madeBy": "AI image (ChatGPT Codex), painted to the museum's brief; draft, pending the founder's look. The tiles' prompts and checksums: /Users/ahmedabdelaal/Documents/islam-museum-game-art/manifest.jsonl (granada/textures/*-tile-2048.png); the scaling down and mirroring at the edges are this machine's and the game's",
    },
    {
        "id": "granada/ui-art",
        "game": "granada",
        "title": "The valley's interface art: panel border 9-slice, divider, season icons, loading and title pictures, scaled to webp",
        "script": "granada_ui.py",
        "files": [
            "granada/panel-border.webp",
            "granada/divider.webp",
            "granada/season-icons.webp",
            "granada/loading.webp",
            "granada/title.webp",
        ],
        "madeBy": "AI image (ChatGPT Codex), painted to the museum's brief; draft, pending the founder's look. The images' prompts and checksums: /Users/ahmedabdelaal/Documents/islam-museum-game-art/manifest.jsonl (granada/ui/*, granada/loading/*). The scaling down is this machine's",
    },
    {
        "id": "golden-age/painted-skies",
        "game": "golden-age",
        "title": "The city's painted skies: spring clear, summer hazy, autumn evening and winter grey equirects, kept at 1774x887 webp",
        "script": "make_ga_backdrop.py",
        "files": [
            "golden-age/sky-spring-clear-1774x887.webp",
            "golden-age/sky-summer-hazy-1774x887.webp",
            "golden-age/sky-autumn-evening-1774x887.webp",
            "golden-age/sky-winter-grey-1774x887.webp",
        ],
        "madeBy": "AI image (built-in image_gen), painted to the museum's brief; draft, pending the founder's look. The paintings' prompts and checksums: /Users/ahmedabdelaal/Documents/islam-museum-game-art/manifest.jsonl (golden-age/sky/*-1774x887.png); the conversion to webp is this machine's",
    },
    {
        "id": "golden-age/far-land",
        "game": "golden-age",
        "title": "The city's distant land: a palm groves and irrigated fields strip fading to desert hills, alpha above the horizon, kept at 2172x724 webp",
        "script": "make_ga_backdrop.py",
        "files": ["golden-age/far-land-palms-and-fields-2172x724.webp"],
        "madeBy": "AI image (built-in image_gen), painted to the museum's brief; draft, pending the founder's look. The painting's prompt and checksum: /Users/ahmedabdelaal/Documents/islam-museum-game-art/manifest.jsonl (golden-age/terrain/far-land-palms-and-fields-2172x724.png); the conversion to webp is this machine's",
    },
    {
        "id": "golden-age/surfaces",
        "game": "golden-age",
        "title": "The district's painted surfaces: brick, plaster, ashlar, paving, earth, field, grass, three waters and the two glazes, kept at 1254px webp",
        "script": "make_ga_textures.py",
        "files": [
            "golden-age/surface-brick-1254x1254.webp",
            "golden-age/surface-plaster-1254x1254.webp",
            "golden-age/surface-ashlar-1254x1254.webp",
            "golden-age/surface-paving-1254x1254.webp",
            "golden-age/surface-earth-1254x1254.webp",
            "golden-age/surface-field-1254x1254.webp",
            "golden-age/surface-grass-1254x1254.webp",
            "golden-age/surface-canal-water-1254x1254.webp",
            "golden-age/surface-silted-canal-water-1254x1254.webp",
            "golden-age/surface-river-water-1254x1254.webp",
            "golden-age/surface-turquoise-glaze-1254x1254.webp",
            "golden-age/surface-cobalt-glaze-1254x1254.webp",
        ],
        "madeBy": "AI image (built-in image_gen), painted to the museum's brief; draft, pending the founder's look. The paintings' prompts and checksums: /Users/ahmedabdelaal/Documents/islam-museum-game-art/manifest.jsonl (golden-age/textures/*-1254x1254.png); the conversion to webp is this machine's",
    },
    {
        "id": "granada/ns-ui-gr-a",
        "game": "granada",
        "title": "Granada's interface icons I: resources, the rail, goods, the map and status marks, painted to the north-star's brief",
        "script": None,
        "files": [
        'granada/ns-ui/icons/goods/almonds-1024x1024-128.webp',
        'granada/ns-ui/icons/goods/almonds-1024x1024-256.webp',
        'granada/ns-ui/icons/goods/ceramics-1024x1024-128.webp',
        'granada/ns-ui/icons/goods/ceramics-1024x1024-256.webp',
        'granada/ns-ui/icons/goods/olive-oil-1024x1024-128.webp',
        'granada/ns-ui/icons/goods/olive-oil-1024x1024-256.webp',
        'granada/ns-ui/icons/goods/olives-1024x1024-128.webp',
        'granada/ns-ui/icons/goods/olives-1024x1024-256.webp',
        'granada/ns-ui/icons/goods/oranges-1024x1024-128.webp',
        'granada/ns-ui/icons/goods/oranges-1024x1024-256.webp',
        'granada/ns-ui/icons/goods/salt-fish-1024x1024-128.webp',
        'granada/ns-ui/icons/goods/salt-fish-1024x1024-256.webp',
        'granada/ns-ui/icons/goods/silk-1024x1024-128.webp',
        'granada/ns-ui/icons/goods/silk-1024x1024-256.webp',
        'granada/ns-ui/icons/goods/stone-1024x1024-128.webp',
        'granada/ns-ui/icons/goods/stone-1024x1024-256.webp',
        'granada/ns-ui/icons/goods/sugar-cane-1024x1024-128.webp',
        'granada/ns-ui/icons/goods/sugar-cane-1024x1024-256.webp',
        'granada/ns-ui/icons/goods/timber-1024x1024-128.webp',
        'granada/ns-ui/icons/goods/timber-1024x1024-256.webp',
        'granada/ns-ui/icons/goods/vegetables-1024x1024-128.webp',
        'granada/ns-ui/icons/goods/vegetables-1024x1024-256.webp',
        'granada/ns-ui/icons/goods/wheat-1024x1024-128.webp',
        'granada/ns-ui/icons/goods/wheat-1024x1024-256.webp',
        'granada/ns-ui/icons/goods/wool-1024x1024-128.webp',
        'granada/ns-ui/icons/goods/wool-1024x1024-256.webp',
        'granada/ns-ui/icons/map/capital-1024x1024-128.webp',
        'granada/ns-ui/icons/map/capital-1024x1024-256.webp',
        'granada/ns-ui/icons/map/field-1024x1024-128.webp',
        'granada/ns-ui/icons/map/field-1024x1024-256.webp',
        'granada/ns-ui/icons/map/forest-1024x1024-128.webp',
        'granada/ns-ui/icons/map/forest-1024x1024-256.webp',
        'granada/ns-ui/icons/map/grove-1024x1024-128.webp',
        'granada/ns-ui/icons/map/grove-1024x1024-256.webp',
        'granada/ns-ui/icons/map/mill-1024x1024-128.webp',
        'granada/ns-ui/icons/map/mill-1024x1024-256.webp',
        'granada/ns-ui/icons/map/mine-1024x1024-128.webp',
        'granada/ns-ui/icons/map/mine-1024x1024-256.webp',
        'granada/ns-ui/icons/map/objective-1024x1024-128.webp',
        'granada/ns-ui/icons/map/objective-1024x1024-256.webp',
        'granada/ns-ui/icons/map/orchard-1024x1024-128.webp',
        'granada/ns-ui/icons/map/orchard-1024x1024-256.webp',
        'granada/ns-ui/icons/map/port-1024x1024-128.webp',
        'granada/ns-ui/icons/map/port-1024x1024-256.webp',
        'granada/ns-ui/icons/map/quarry-1024x1024-128.webp',
        'granada/ns-ui/icons/map/quarry-1024x1024-256.webp',
        'granada/ns-ui/icons/map/town-1024x1024-128.webp',
        'granada/ns-ui/icons/map/town-1024x1024-256.webp',
        'granada/ns-ui/icons/map/trade-route-1024x1024-128.webp',
        'granada/ns-ui/icons/map/trade-route-1024x1024-256.webp',
        'granada/ns-ui/icons/map/warning-1024x1024-128.webp',
        'granada/ns-ui/icons/map/warning-1024x1024-256.webp',
        'granada/ns-ui/icons/map/watchtower-1024x1024-128.webp',
        'granada/ns-ui/icons/map/watchtower-1024x1024-256.webp',
        'granada/ns-ui/icons/rail/agriculture-1024x1024-128.webp',
        'granada/ns-ui/icons/rail/agriculture-1024x1024-256.webp',
        'granada/ns-ui/icons/rail/construction-1024x1024-128.webp',
        'granada/ns-ui/icons/rail/construction-1024x1024-256.webp',
        'granada/ns-ui/icons/rail/defence-1024x1024-128.webp',
        'granada/ns-ui/icons/rail/defence-1024x1024-256.webp',
        'granada/ns-ui/icons/rail/diplomacy-1024x1024-128.webp',
        'granada/ns-ui/icons/rail/diplomacy-1024x1024-256.webp',
        'granada/ns-ui/icons/rail/economy-1024x1024-128.webp',
        'granada/ns-ui/icons/rail/economy-1024x1024-256.webp',
        'granada/ns-ui/icons/rail/first-person-1024x1024-128.webp',
        'granada/ns-ui/icons/rail/first-person-1024x1024-256.webp',
        'granada/ns-ui/icons/rail/help-1024x1024-128.webp',
        'granada/ns-ui/icons/rail/help-1024x1024-256.webp',
        'granada/ns-ui/icons/rail/journal-1024x1024-128.webp',
        'granada/ns-ui/icons/rail/journal-1024x1024-256.webp',
        'granada/ns-ui/icons/rail/ledger-1024x1024-128.webp',
        'granada/ns-ui/icons/rail/ledger-1024x1024-256.webp',
        'granada/ns-ui/icons/rail/overview-1024x1024-128.webp',
        'granada/ns-ui/icons/rail/overview-1024x1024-256.webp',
        'granada/ns-ui/icons/rail/photo-mode-1024x1024-128.webp',
        'granada/ns-ui/icons/rail/photo-mode-1024x1024-256.webp',
        'granada/ns-ui/icons/resources/contentment-1024x1024-128.webp',
        'granada/ns-ui/icons/resources/contentment-1024x1024-256.webp',
        'granada/ns-ui/icons/resources/food-1024x1024-128.webp',
        'granada/ns-ui/icons/resources/food-1024x1024-256.webp',
        'granada/ns-ui/icons/resources/population-1024x1024-128.webp',
        'granada/ns-ui/icons/resources/population-1024x1024-256.webp',
        'granada/ns-ui/icons/resources/security-1024x1024-128.webp',
        'granada/ns-ui/icons/resources/security-1024x1024-256.webp',
        'granada/ns-ui/icons/resources/stone-1024x1024-128.webp',
        'granada/ns-ui/icons/resources/stone-1024x1024-256.webp',
        'granada/ns-ui/icons/resources/timber-1024x1024-128.webp',
        'granada/ns-ui/icons/resources/timber-1024x1024-256.webp',
        'granada/ns-ui/icons/resources/trade-income-1024x1024-128.webp',
        'granada/ns-ui/icons/resources/trade-income-1024x1024-256.webp',
        'granada/ns-ui/icons/resources/treasury-1024x1024-128.webp',
        'granada/ns-ui/icons/resources/treasury-1024x1024-256.webp',
        'granada/ns-ui/icons/resources/water-1024x1024-128.webp',
        'granada/ns-ui/icons/resources/water-1024x1024-256.webp',
        'granada/ns-ui/icons/status/info-1024x1024-128.webp',
        'granada/ns-ui/icons/status/info-1024x1024-256.webp',
        'granada/ns-ui/icons/status/locked-1024x1024-128.webp',
        'granada/ns-ui/icons/status/locked-1024x1024-256.webp',
        'granada/ns-ui/icons/status/ok-1024x1024-128.webp',
        'granada/ns-ui/icons/status/ok-1024x1024-256.webp',
        'granada/ns-ui/icons/status/trend-down-1024x1024-128.webp',
        'granada/ns-ui/icons/status/trend-down-1024x1024-256.webp',
        'granada/ns-ui/icons/status/trend-up-1024x1024-128.webp',
        'granada/ns-ui/icons/status/trend-up-1024x1024-256.webp',
        'granada/ns-ui/icons/status/warning-1024x1024-128.webp',
        'granada/ns-ui/icons/status/warning-1024x1024-256.webp',
        'granada/ns-ui/icons/status/water-flow-1024x1024-128.webp',
        'granada/ns-ui/icons/status/water-flow-1024x1024-256.webp',
        'granada/ns-ui/icons/status/working-1024x1024-128.webp',
        'granada/ns-ui/icons/status/working-1024x1024-256.webp',
    ],
        "madeBy": "AI image (ChatGPT Codex), painted to the museum's brief; draft, pending the founder's look. The pictures' prompts and checksums: /Users/ahmedabdelaal/Documents/islam-museum-game-art/manifest.jsonl (granada/icons/*, granada/catalogue/*, granada/ui/*); the webp conversion is the art intake's",
    },
    {
        "id": "granada/ns-ui-gr-b",
        "game": "granada",
        "title": "Granada's catalogue pictures: the buildings and plots the build catalogue offers, painted to the north-star's brief",
        "script": None,
        "files": [
        'granada/ns-ui/catalogue/aqueduct-segment-1024x768.webp',
        'granada/ns-ui/catalogue/barbican-1024x768.webp',
        'granada/ns-ui/catalogue/bathhouse-1024x768.webp',
        'granada/ns-ui/catalogue/beehives-1024x768.webp',
        'granada/ns-ui/catalogue/canal-sluice-1024x768.webp',
        'granada/ns-ui/catalogue/caravanserai-1024x768.webp',
        'granada/ns-ui/catalogue/carpenter-yard-1024x768.webp',
        'granada/ns-ui/catalogue/cistern-1024x768.webp',
        'granada/ns-ui/catalogue/courtyard-1024x768.webp',
        'granada/ns-ui/catalogue/fountain-court-1024x768.webp',
        'granada/ns-ui/catalogue/garden-with-pool-1024x768.webp',
        'granada/ns-ui/catalogue/gate-1024x768.webp',
        'granada/ns-ui/catalogue/granary-1024x768.webp',
        'granada/ns-ui/catalogue/house-courtyard-1024x768.webp',
        'granada/ns-ui/catalogue/house-small-1024x768.webp',
        'granada/ns-ui/catalogue/house-with-arcade-1024x768.webp',
        'granada/ns-ui/catalogue/house-with-balcony-1024x768.webp',
        'granada/ns-ui/catalogue/irrigation-noria-1024x768.webp',
        'granada/ns-ui/catalogue/keep-1024x768.webp',
        'granada/ns-ui/catalogue/library-1024x768.webp',
        'granada/ns-ui/catalogue/madrasa-1024x768.webp',
        'granada/ns-ui/catalogue/market-hall-1024x768.webp',
        'granada/ns-ui/catalogue/mulberry-plot-1024x768.webp',
        'granada/ns-ui/catalogue/oil-press-1024x768.webp',
        'granada/ns-ui/catalogue/olive-terrace-1024x768.webp',
        'granada/ns-ui/catalogue/orange-court-1024x768.webp',
        'granada/ns-ui/catalogue/orchard-plot-1024x768.webp',
        'granada/ns-ui/catalogue/palace-wing-1024x768.webp',
        'granada/ns-ui/catalogue/pavilion-1024x768.webp',
        'granada/ns-ui/catalogue/port-quay-1024x768.webp',
        'granada/ns-ui/catalogue/pottery-kiln-1024x768.webp',
        'granada/ns-ui/catalogue/reservoir-1024x768.webp',
        'granada/ns-ui/catalogue/residence-1024x768.webp',
        'granada/ns-ui/catalogue/road-segment-1024x768.webp',
        'granada/ns-ui/catalogue/silk-workshop-1024x768.webp',
        'granada/ns-ui/catalogue/tannery-vats-1024x768.webp',
        'granada/ns-ui/catalogue/terraced-garden-1024x768.webp',
        'granada/ns-ui/catalogue/three-arch-bridge-1024x768.webp',
        'granada/ns-ui/catalogue/threshing-floor-1024x768.webp',
        'granada/ns-ui/catalogue/tower-1024x768.webp',
        'granada/ns-ui/catalogue/town-mosque-1024x768.webp',
        'granada/ns-ui/catalogue/wall-segment-1024x768.webp',
        'granada/ns-ui/catalogue/warehouse-1024x768.webp',
        'granada/ns-ui/catalogue/watchtower-1024x768.webp',
        'granada/ns-ui/catalogue/watermill-1024x768.webp',
        'granada/ns-ui/catalogue/weaver-1024x768.webp',
    ],
        "madeBy": "AI image (ChatGPT Codex), painted to the museum's brief; draft, pending the founder's look. The pictures' prompts and checksums: /Users/ahmedabdelaal/Documents/islam-museum-game-art/manifest.jsonl (granada/icons/*, granada/catalogue/*, granada/ui/*); the webp conversion is the art intake's",
    },
    {
        "id": "granada/ns-ui-gr-h",
        "game": "granada",
        "title": "Granada's interface icons II and frames: actions, time, catalogue tabs, layers, cursors, the crest, placement marks and the 9-slice panel frames",
        "script": None,
        "files": [
        'granada/ns-ui/icons/actions/accept-contract-1024x1024-128.webp',
        'granada/ns-ui/icons/actions/accept-contract-1024x1024-256.webp',
        'granada/ns-ui/icons/actions/assign-workers-1024x1024-128.webp',
        'granada/ns-ui/icons/actions/assign-workers-1024x1024-256.webp',
        'granada/ns-ui/icons/actions/build-1024x1024-128.webp',
        'granada/ns-ui/icons/actions/build-1024x1024-256.webp',
        'granada/ns-ui/icons/actions/buy-1024x1024-128.webp',
        'granada/ns-ui/icons/actions/buy-1024x1024-256.webp',
        'granada/ns-ui/icons/actions/cancel-1024x1024-128.webp',
        'granada/ns-ui/icons/actions/cancel-1024x1024-256.webp',
        'granada/ns-ui/icons/actions/decline-1024x1024-128.webp',
        'granada/ns-ui/icons/actions/decline-1024x1024-256.webp',
        'granada/ns-ui/icons/actions/demolish-1024x1024-128.webp',
        'granada/ns-ui/icons/actions/demolish-1024x1024-256.webp',
        'granada/ns-ui/icons/actions/details-1024x1024-128.webp',
        'granada/ns-ui/icons/actions/details-1024x1024-256.webp',
        'granada/ns-ui/icons/actions/harvest-1024x1024-128.webp',
        'granada/ns-ui/icons/actions/harvest-1024x1024-256.webp',
        'granada/ns-ui/icons/actions/info-1024x1024-128.webp',
        'granada/ns-ui/icons/actions/info-1024x1024-256.webp',
        'granada/ns-ui/icons/actions/manage-1024x1024-128.webp',
        'granada/ns-ui/icons/actions/manage-1024x1024-256.webp',
        'granada/ns-ui/icons/actions/move-1024x1024-128.webp',
        'granada/ns-ui/icons/actions/move-1024x1024-256.webp',
        'granada/ns-ui/icons/actions/place-confirm-1024x1024-128.webp',
        'granada/ns-ui/icons/actions/place-confirm-1024x1024-256.webp',
        'granada/ns-ui/icons/actions/repair-1024x1024-128.webp',
        'granada/ns-ui/icons/actions/repair-1024x1024-256.webp',
        'granada/ns-ui/icons/actions/rotate-1024x1024-128.webp',
        'granada/ns-ui/icons/actions/rotate-1024x1024-256.webp',
        'granada/ns-ui/icons/actions/select-1024x1024-128.webp',
        'granada/ns-ui/icons/actions/select-1024x1024-256.webp',
        'granada/ns-ui/icons/actions/sell-1024x1024-128.webp',
        'granada/ns-ui/icons/actions/sell-1024x1024-256.webp',
        'granada/ns-ui/icons/actions/upgrade-1024x1024-128.webp',
        'granada/ns-ui/icons/actions/upgrade-1024x1024-256.webp',
        'granada/ns-ui/icons/actions/water-off-1024x1024-128.webp',
        'granada/ns-ui/icons/actions/water-off-1024x1024-256.webp',
        'granada/ns-ui/icons/actions/water-on-1024x1024-128.webp',
        'granada/ns-ui/icons/actions/water-on-1024x1024-256.webp',
        'granada/ns-ui/icons/catalogue-tabs/agriculture-1024x1024-128.webp',
        'granada/ns-ui/icons/catalogue-tabs/agriculture-1024x1024-256.webp',
        'granada/ns-ui/icons/catalogue-tabs/castle-1024x1024-128.webp',
        'granada/ns-ui/icons/catalogue-tabs/castle-1024x1024-256.webp',
        'granada/ns-ui/icons/catalogue-tabs/culture-1024x1024-128.webp',
        'granada/ns-ui/icons/catalogue-tabs/culture-1024x1024-256.webp',
        'granada/ns-ui/icons/catalogue-tabs/gardens-1024x1024-128.webp',
        'granada/ns-ui/icons/catalogue-tabs/gardens-1024x1024-256.webp',
        'granada/ns-ui/icons/catalogue-tabs/housing-1024x1024-128.webp',
        'granada/ns-ui/icons/catalogue-tabs/housing-1024x1024-256.webp',
        'granada/ns-ui/icons/catalogue-tabs/industry-1024x1024-128.webp',
        'granada/ns-ui/icons/catalogue-tabs/industry-1024x1024-256.webp',
        'granada/ns-ui/icons/catalogue-tabs/infrastructure-1024x1024-128.webp',
        'granada/ns-ui/icons/catalogue-tabs/infrastructure-1024x1024-256.webp',
        'granada/ns-ui/icons/cursors/build-128x128-32.png',
        'granada/ns-ui/icons/cursors/demolish-128x128-32.png',
        'granada/ns-ui/icons/cursors/inspect-128x128-32.png',
        'granada/ns-ui/icons/cursors/move-128x128-32.png',
        'granada/ns-ui/icons/cursors/not-allowed-128x128-32.png',
        'granada/ns-ui/icons/cursors/rotate-128x128-32.png',
        'granada/ns-ui/icons/cursors/select-128x128-32.png',
        'granada/ns-ui/icons/layers/agriculture-1024x1024-128.webp',
        'granada/ns-ui/icons/layers/agriculture-1024x1024-256.webp',
        'granada/ns-ui/icons/layers/defence-1024x1024-128.webp',
        'granada/ns-ui/icons/layers/defence-1024x1024-256.webp',
        'granada/ns-ui/icons/layers/diplomacy-1024x1024-128.webp',
        'granada/ns-ui/icons/layers/diplomacy-1024x1024-256.webp',
        'granada/ns-ui/icons/layers/economy-1024x1024-128.webp',
        'granada/ns-ui/icons/layers/economy-1024x1024-256.webp',
        'granada/ns-ui/icons/layers/infrastructure-1024x1024-128.webp',
        'granada/ns-ui/icons/layers/infrastructure-1024x1024-256.webp',
        'granada/ns-ui/icons/time/close-1024x1024-128.webp',
        'granada/ns-ui/icons/time/close-1024x1024-256.webp',
        'granada/ns-ui/icons/time/collapse-1024x1024-128.webp',
        'granada/ns-ui/icons/time/collapse-1024x1024-256.webp',
        'granada/ns-ui/icons/time/expand-1024x1024-128.webp',
        'granada/ns-ui/icons/time/expand-1024x1024-256.webp',
        'granada/ns-ui/icons/time/fast-1024x1024-128.webp',
        'granada/ns-ui/icons/time/fast-1024x1024-256.webp',
        'granada/ns-ui/icons/time/faster-1024x1024-128.webp',
        'granada/ns-ui/icons/time/faster-1024x1024-256.webp',
        'granada/ns-ui/icons/time/fullscreen-1024x1024-128.webp',
        'granada/ns-ui/icons/time/fullscreen-1024x1024-256.webp',
        'granada/ns-ui/icons/time/leave-fullscreen-1024x1024-128.webp',
        'granada/ns-ui/icons/time/leave-fullscreen-1024x1024-256.webp',
        'granada/ns-ui/icons/time/next-1024x1024-128.webp',
        'granada/ns-ui/icons/time/next-1024x1024-256.webp',
        'granada/ns-ui/icons/time/pause-1024x1024-128.webp',
        'granada/ns-ui/icons/time/pause-1024x1024-256.webp',
        'granada/ns-ui/icons/time/play-1024x1024-128.webp',
        'granada/ns-ui/icons/time/play-1024x1024-256.webp',
        'granada/ns-ui/icons/time/previous-1024x1024-128.webp',
        'granada/ns-ui/icons/time/previous-1024x1024-256.webp',
        'granada/ns-ui/icons/time/settings-1024x1024-128.webp',
        'granada/ns-ui/icons/time/settings-1024x1024-256.webp',
        'granada/ns-ui/icons/time/sound-off-1024x1024-128.webp',
        'granada/ns-ui/icons/time/sound-off-1024x1024-256.webp',
        'granada/ns-ui/icons/time/sound-on-1024x1024-128.webp',
        'granada/ns-ui/icons/time/sound-on-1024x1024-256.webp',
        'granada/ns-ui/ui/crest/palace-on-hill-1024x1024-256.webp',
        'granada/ns-ui/ui/frames/button-gold-1254x1254.webp',
        'granada/ns-ui/ui/frames/button-pressed-1254x1254.webp',
        'granada/ns-ui/ui/frames/button-primary-green-1254x1254.webp',
        'granada/ns-ui/ui/frames/card-thumb-frame-1024x768.webp',
        'granada/ns-ui/ui/frames/checkbox-off-256x256.webp',
        'granada/ns-ui/ui/frames/checkbox-on-256x256.webp',
        'granada/ns-ui/ui/frames/panel-header-band-2172x240.webp',
        'granada/ns-ui/ui/frames/progress-bar-fill-gold-2172x120.webp',
        'granada/ns-ui/ui/frames/progress-bar-fill-green-2172x120.webp',
        'granada/ns-ui/ui/frames/progress-bar-frame-2172x120.webp',
        'granada/ns-ui/ui/frames/slider-knob-256x256.webp',
        'granada/ns-ui/ui/frames/slider-track-2172x120.webp',
        'granada/ns-ui/ui/frames/tab-active-1254x627.webp',
        'granada/ns-ui/ui/frames/tab-inactive-1254x627.webp',
        'granada/ns-ui/ui/frames/toast-1254x627.webp',
        'granada/ns-ui/ui/frames/tooltip-1254x627.webp',
        'granada/ns-ui/ui/frames/warning-banner-2172x300.webp',
        'granada/ns-ui/ui/placement/allowed-1024x1024-512.webp',
        'granada/ns-ui/ui/placement/field-outline-glow-1024x1024-512.webp',
        'granada/ns-ui/ui/placement/not-allowed-1024x1024-512.webp',
        'granada/ns-ui/ui/placement/selection-ring-1024x1024-512.webp',
    ],
        "madeBy": "AI image (ChatGPT Codex), painted to the museum's brief; draft, pending the founder's look. The pictures' prompts and checksums: /Users/ahmedabdelaal/Documents/islam-museum-game-art/manifest.jsonl (granada/icons/*, granada/catalogue/*, granada/ui/*); the webp conversion is the art intake's",
    },
]
SOURCES = HERE / "sources.json"


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def describe(asset):
    folder = MODELS / asset["folder"]
    entry = folder / asset["entry"]
    if not entry.exists():
        return None
    gltf = json.loads(entry.read_text())
    # A file may borrow another folder's textures ("../2/textures/…"): its path is written as the host has it.
    files = [entry] + [(folder / b["uri"]).resolve() for b in gltf.get("buffers", [])] + [(folder / i["uri"]).resolve() for i in gltf.get("images", [])]
    triangles = 0
    for mesh in gltf["meshes"]:
        for primitive in mesh["primitives"]:
            triangles += gltf["accessors"][primitive["indices"]]["count"] // 3
    return {
        "id": asset["id"],
        "game": asset["game"],
        "title": asset["title"],
        # An asset under evaluation is not the game's art: the game draws it only when the page's address asks for it,
        # and the budget that holds the game's own buildings is not claimed for it (art/art.gtest.ts).
        **({"evaluation": True} if asset.get("evaluation") else {}),
        "madeBy": "the shapes: this repository's own scripts, run in Blender. The surfaces: photographs given to the public domain by Poly Haven, named in art/sources.json, where this machine had them; painted by the scripts where it did not",
        "licence": "the scripts: MIT, with the code; what they make: CC BY-SA 4.0, with the museum's media of its own; the photographed surfaces stay public domain (CC0)",
        "surfaces": [s["id"] for s in json.loads(SOURCES.read_text())["sources"]] if SOURCES.exists() and any("plaster" in i["uri"] for i in gltf.get("images", [])) else [],
        **({"kit": json.loads((folder / asset["kit"]).read_text())["pieces"]} if asset.get("kit") and (folder / asset["kit"]).exists() else {}),
        "sources": [{"path": f"art/{p}", "sha256": sha(HERE / p)} for p in ([] if asset.get("own_sources") else ["blender/common.py", "blender/kit.py"]) + [*asset.get("also", []), asset["script"]]],
        "objects": [n["name"] for n in gltf["nodes"] if "mesh" in n],
        # Where each part's origin is, in the export's own axes (y up; x along the building).
        "placed": {n["name"]: [round(v, 4) for v in n.get("translation", [0, 0, 0])] for n in gltf["nodes"] if "mesh" in n},
        "materials": [m["name"] for m in gltf["materials"]],
        "triangles": triangles,
        "bytes": sum(f.stat().st_size for f in files),
        "files": [{"path": str(f.resolve().relative_to(MODELS.resolve())), "bytes": f.stat().st_size, "sha256": sha(f)} for f in files],
    }


def describe_image(asset):
    files = [MODELS / f for f in asset["files"]]
    if not all(f.exists() for f in files):
        return None
    return {
        "id": asset["id"],
        "game": asset["game"],
        "title": asset["title"],
        "madeBy": asset["madeBy"],
        "licence": "the museum's media of its own, CC BY-SA 4.0; the making is draft and awaits the founder's acceptance",
        "surfaces": [],
        "sources": [{"path": "art/" + asset["script"], "sha256": sha(HERE / asset["script"])}] if asset.get("script") else [],
        "objects": [],
        "placed": {},
        "materials": [],
        "triangles": 0,
        "bytes": sum(f.stat().st_size for f in files),
        "files": [{"path": str(f.resolve().relative_to(MODELS.resolve())), "bytes": f.stat().st_size, "sha256": sha(f)} for f in files],
    }


def blender_version():
    try:
        return subprocess.run(["blender", "--version"], capture_output=True, text=True, timeout=60).stdout.splitlines()[0]
    except Exception:  # not installed here: the manifest then says what it was last built with
        return None


def main():
    target = HERE / "manifest.json"
    old = json.loads(target.read_text()) if target.exists() else {}
    built = [d for d in (describe(a) for a in ASSETS) if d] + [d for d in (describe_image(a) for a in IMAGES) if d]
    if not built:
        sys.exit("no asset has been built on this machine: run `npm run art:mill` first")
    manifest = {"format": "im.play.art", "version": 1, "tool": blender_version() or old.get("tool"), "where": "gaming/media/models/ on a machine that has run the scripts; not in git", "assets": built}
    text = json.dumps(manifest, indent=1) + "\n"
    if "--check" in sys.argv:
        if not target.exists() or target.read_text() != text:
            sys.exit("the models on this machine are not the ones gaming/art/manifest.json records")
        print("the models on this machine are the ones the manifest records")
        return
    target.write_text(text)
    for a in built:
        print(f"{a['id']}: {a['triangles']} triangles, {len(a['files'])} files, {a['bytes']:,} bytes")


_ = struct  # kept for binary glTF, which the pipeline does not write yet
main()

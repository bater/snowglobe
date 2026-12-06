# Snow-globe model licenses and provenance

Verified and installed: 2026-12-06. Six models from Kenney’s Holiday Kit 2.0. All are **CC0-1.0**; attribution is optional.

The selected style is cute painted/carved wooden Christmas toys: chunky silhouettes, simple faces and one shared solid-color palette. The meshes retain visible low-poly facets; these are not felt/wool-textured models. Choosing one kit keeps the six installed pieces consistent.

## Installed models

Source for every row: [Kenney — Holiday Kit](https://kenney.nl/assets/holiday-kit). Author for every row: **Kenney**. License for every row: [CC0 1.0 Universal](https://creativecommons.org/publicdomain/zero/1.0/).

| Installed file | Original GLB name | Bytes | Triangles | Forward | Style fit |
| --- | --- | ---: | ---: | --- | --- |
| `reindeer.glb` | `reindeer.glb` | 71,800 | 870 | `+z` | Oversized head, button eyes, red nose and stout legs; a carved wooden animal toy. |
| `christmas-tree.glb` | `tree-decorated-snow.glb` | 71,312 | 810 | `+z` | Broad stacked tiers, chunky baubles, a star and snowy edges; a painted wooden ornament. |
| `snowman.glb` | `snowman-hat.glb` | 51,712 | 555 | `+z` | Plump stacked snowballs, button eyes, scarf and an oversized top hat; a small carved figurine. |
| `gift.glb` | `present-b-round.glb` | 31,672 | 238 | `+z` | Round green gift box with a broad tan ribbon and looped bow; softer silhouette than a cube. |
| `train-engine.glb` | `train-locomotive.glb` | 56,516 | 740 | `+x` | Compact red steam engine with a round boiler and big simple wheels; a wooden toy train. |
| `train-car.glb` | `train-wagon-short.glb` | 45,464 | 536 | `+x` | Short red carriage with the same roof, wheels and palette as the locomotive. |

Combined GLB size: **328,476 bytes** (328.476 KB, decimal), **3,749 triangles**. Every file is below 600,000 bytes and 15,000 triangles; total is below 3,000,000 bytes.

## Attribution text

The following optional attribution applies individually to **reindeer, christmas-tree, snowman, gift, train-engine and train-car**:

> Holiday Kit by Kenney (https://kenney.nl/assets/holiday-kit), CC0 1.0 Universal (https://creativecommons.org/publicdomain/zero/1.0/). GLBs optimized; palette textures embedded and resized.

Original creator-supplied license: [kenney-holiday-kit-LICENSE.txt](kenney-holiday-kit-LICENSE.txt). This is a byte-for-byte copy of `License.txt` from the archive, not a rewritten license.

## Source archive

- Primary source: https://kenney.nl/assets/holiday-kit
- Creator’s OpenGameArt publication: https://opengameart.org/content/holiday-kit
- Download: https://opengameart.org/sites/default/files/kenney_holiday-kit.zip
- Pack/version: Holiday Kit 2.0; archive license identifies Kenney and CC0.
- Source models: `Models/GLB format/`; external palette: `Models/GLB format/Textures/colormap.png`.
- Archive SHA-256: `fde4d514d7297388d98058e8933ff614e071886f7ce57f9aea4b00d7698dd769`.

The ZIP was treated as data. Only selected GLBs, their PNG palette and the license were extracted after checking paths, file types and sizes. No code from downloaded model archives was executed. Only final GLBs and the requested manifest were installed in `public/models/`.

## Conversion and verification

Tool: `@gltf-transform/cli` 4.5.1. Each selected source was processed with:

```sh
npx --yes @gltf-transform/cli@4.5.1 optimize INPUT.glb OUTPUT.glb \
  --compress false --simplify false --instance false --palette false \
  --texture-size 512 --texture-compress auto
npx --yes @gltf-transform/cli@4.5.1 inspect OUTPUT.glb
npx --yes @gltf-transform/cli@4.5.1 validate OUTPUT.glb
```

The optimization includes deduplication, welding and pruning. No geometry simplification or Draco/meshopt compression was enabled. The original surface shapes and colors were retained. External palette images were embedded and reduced to 512 × 512 PNG in every GLB. No network access is needed to load a model.

All six `inspect` commands succeeded. All six `validate` commands reported no errors, warnings, infos or hints. Independent GLB parsing checked headers, byte limits, triangle counts, embedded image dimensions, absence of external buffer/image URIs and absence of Draco/meshopt extensions. The only extension used is `KHR_texture_transform`; none is required.

Four geometry-based rendered views (+Z, +X, −Z and −X), plus source previews, were inspected for appearance and axes. The in-app browser connection failed, so a live Three.js/WebGL render was not verified.

## Facing conventions

- **Reindeer `+z`**: eyes, muzzle and red nose face +Z; tail extends toward −Z.
- **Snowman `+z`**: eyes, carrot nose and coat buttons face +Z.
- **Train engine `+x`**: boiler front, chimney and front pilot are at +X; cab is at −X.
- **Train car `+x`**: the carriage is symmetric fore/aft. +X is the travel convention matching the engine, not a unique visible front.
- **Christmas tree `+z`**: no intrinsic travel direction. +Z presents the broad face of the star topper; −Z is also a valid display side.
- **Gift `+z`**: no intrinsic travel direction. +Z presents the broad looped face of the bow; −Z is equivalent.

## Skipped requested item

**`santa.glb` — not installed and not present in the manifest.** None of the inspected candidates matched the selected cute wooden-toy set closely enough:

- [Lyricsz — Santa Claus](https://opengameart.org/content/santa-claus-2), CC0: angular, lankier proportions and a slab-like beard.
- [MiniPoly — Santa](https://poly.pizza/m/DYuGfRWcOM), CC BY 3.0: thin limbs and a T-pose.
- [Polygonal Mind — Santa](https://poly.pizza/m/KtbHdsr07s), CC0: very thin limbs and a T-pose.
- [Embossify — Santa Claus, free standard version](https://www.embossify.com/models/santa-claus), CC0: inspected GLB has a featureless face and insufficient character detail beside the other figures.
- [Mint — Santa Claus Figure](https://mint.gg/free-3d-models/santa-claus-figure), CC0: cute and rounded, but its glossy, textured ceramic appearance clashes with the faceted carved-wood set.

No assets from these Santa candidates were installed. The optional matching train car was installed.

## Installed file checksums

| File | SHA-256 |
| --- | --- |
| `reindeer.glb` | `656f101e8af89fdc609836c571d8aef69222fae8c41af778ec85c5f38f576e69` |
| `christmas-tree.glb` | `3bf736d0de137ac94f5735d80452a348dfc52ff6c4db523477e9ab0077067ea7` |
| `snowman.glb` | `2b465924e87de2c4afa7d21c9a80700674d8aa8f4435c4f534580fc0cea89a54` |
| `gift.glb` | `35512dbe4320245029b4e0414260a712aa69846912c3f85359c396b8be84eeff` |
| `train-engine.glb` | `0fe588347a6ce781261eecf1150f6a1081bfacd2ebac5e0fa7198b2e70aee900` |
| `train-car.glb` | `c8d2904f6bb8e3252c86c9cbe3ff7f188d00e33477e95b4a590143c28705f168` |

# Snow-globe model licenses and provenance

Verified and installed: 2026-12-06. Ten models from Kenney’s Holiday Kit 2.0. All are **CC0-1.0**; attribution is optional.

The selected style is cute painted/carved wooden Christmas toys: chunky silhouettes, simple faces and one shared solid-color palette. The meshes retain visible low-poly facets; these are not felt/wool-textured models. Choosing one kit keeps the ten installed pieces consistent.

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
| `cottage.glb` | assembled cabin modules; see v2 assembly below | 109,184 | 2,484 | `+z` | Two-by-two log cabin, green trim, two bay windows, wreath, pitched snow roof and chimney; original painted-wood palette. |
| `sleigh.glb` | `sled.glb` | 31,976 | 236 | `+z` | Empty wooden sled with curled runners and dark metal tips; matches the carved wooden toys. |
| `lantern.glb` | `lantern.glb` | 29,724 | 172 | `+z` | Faceted dark lantern post with a warm yellow lamp; original kit prop. |
| `candy-cane.glb` | `candy-cane-red.glb` | 23,132 | 84 | `+z` | Chunky red-and-white striped hooked candy cane; original kit prop. |
| `tree-classic.glb` | `tree-decorated.glb` | 61,880 | 670 | `+z` | Broad green tiers, chunky baubles and a star, without snow; original painted wooden-toy palette. +Z shows the broad star face. |
| `tree-pine.glb` | `tree-snow-b.glb` | 43,420 | 374 | `+z` | Layered snowy evergreen with a chunky trunk and low-poly facets; same kit palette. +Z is the display convention; no unique front. |

Combined GLB size: **522,492 bytes** (522.492 KB, decimal), **6,725 triangles** across all ten models. Every file is below 300,000 bytes and 15,000 triangles; total is below 3,000,000 bytes. The four v2 additions contribute **194,016 bytes** and **2,976 triangles**. Triangle counts include each placed mesh instance; the cottage stores 1,440 unique mesh triangles and renders 2,484.

## Attribution text

The following optional attribution applies individually to **reindeer, christmas-tree, snowman, gift, train-engine, train-car, cottage, sleigh, lantern and candy-cane**:

> Holiday Kit by Kenney (https://kenney.nl/assets/holiday-kit), CC0 1.0 Universal (https://creativecommons.org/publicdomain/zero/1.0/). GLBs optimized; palette textures embedded and resized.

Original creator-supplied license: [kenney-holiday-kit-LICENSE.txt](kenney-holiday-kit-LICENSE.txt). This is a byte-for-byte copy of `License.txt` from the archive, not a rewritten license.

## Source archive

- Primary source: https://kenney.nl/assets/holiday-kit
- Creator’s OpenGameArt publication: https://opengameart.org/content/holiday-kit
- Download: https://opengameart.org/sites/default/files/kenney_holiday-kit.zip
- Pack/version: Holiday Kit 2.0; archive license identifies Kenney and CC0.
- Source models: `Models/GLB format/`; external palette: `Models/GLB format/Textures/colormap.png`.
- Archive SHA-256: `fde4d514d7297388d98058e8933ff614e071886f7ce57f9aea4b00d7698dd769`.

For the original six models, the ZIP was treated as data. Only selected GLBs, their PNG palette and the license were extracted after checking paths, file types and sizes. No code from downloaded model archives was executed. Only final GLBs and the requested manifest were installed in `public/models/`.

## Original six models: conversion and verification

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
| `cottage.glb` | `6ae9e2cce0df9544c2feee9c20f095e5d3646aac38a97ec1e54843e622f6483a` |
| `sleigh.glb` | `f794282e6034c92bc8b821e2076879a71212dbf1322dc8dcf3ce29f7ec07b390` |
| `lantern.glb` | `6354cb06038e451080b827e5226bbd94f4c01dbaa22cfe177c784b9ee4c4ad7c` |
| `candy-cane.glb` | `4e06c1721cfa43cc5178659be2010342c1ef66b4b48aafbd703b1ba1def604a5` |
| `tree-classic.glb` | `985ccd5fa9492c425a3a0378bc162bd609d3cd06e216aa9310f8a11c9dc4e2e5` |
| `tree-pine.glb` | `aefd2782eac30e2d12dfa6cb1fa64e3ead2e147508dd62dbe024234d8c716b7b` |

## V2 additions: full kit, assembly and verification

Added and verified: 2026-12-06. All four requested items were available in the same Holiday Kit 2.0; none was skipped. The pack has no complete cabin GLB, so `cottage.glb` is a static assembly of the creator's modular pieces. `sleigh.glb` uses the empty `sled.glb`, not a separate Santa character.

The full ZIP was downloaded from the creator's OpenGameArt archive URL listed above after the Kenney download endpoint returned HTTP 403. Its SHA-256 is the same `fde4d514d7297388d98058e8933ff614e071886f7ce57f9aea4b00d7698dd769` as the original installation. All 518 archive entries (10,600,217 uncompressed bytes) were checked for unsafe paths, symlinks and excessive sizes, then unzipped into `/private/tmp/claude-501/s/708837725746/scratchpad/models-dl/kenney-full/`. Downloaded content was treated as untrusted data; no downloaded scripts or executables were run.

The new scripts are separate from the downloaded data, under `/private/tmp/claude-501/s/708837725746/scratchpad/models-v2-tools/`; temporary exports, inspect/validate logs, checksums and rendered previews are under the sibling `models-v2-work/` directory. `build.mjs` assembles and exports with `@gltf-transform/core`, `@gltf-transform/extensions` and `@gltf-transform/functions` 4.5.1. `cottage-assembly.json` records every piece's transform.

### Cottage assembly

One scene and one root node contain a two-by-two-wall-unit cabin. The floor rests at Y=0. The closed door and front bay window face **+Z**; the second bay window faces **+X**. Original meshes, colors and facets are retained. Components share mesh data within the GLB; no external model references or GPU-instancing extension are required.

| Original kit piece | Instances | Use |
| --- | ---: | --- |
| `floor-wood.glb` | 1 | Floor scaled to 2 × 2 units. |
| `cabin-door-rotate.glb` | 1 | Front doorway and closed door; source animation omitted for a static prop. |
| `cabin-window-large.glb` | 2 | Front and right bay windows. |
| `cabin-wall.glb` | 4 | Rear and side log walls. |
| `cabin-wall-wreath.glb` | 1 | Left wall with original decorative wreath. |
| `cabin-corner-bottom.glb` | 4 | Corner posts with green bases. |
| `cabin-roof-snow.glb` | 3 | Snow-covered pitched roof panels. |
| `cabin-roof-snow-chimney.glb` | 1 | Matching roof panel with integrated chimney. |
| `cabin-wall-roof.glb` | 4 | Two half-gables at each end. |

Roof panels are scaled along their ridge direction from 1.4 to 1.2 units so adjacent panels meet without overlapping coplanar surfaces. The front/rear roof overhang is 0.2 units. No geometry simplification was applied.

**Window material:** the source bay-window panes were part of the shared `colormap` primitive. Their six existing glass triangles per bay window were isolated into a separate primitive with material name exactly **`window`** (12 rendered pane triangles across the two instances). Frame, wood, snow and chimney retain `colormap`. The window material is opaque, uses the original embedded palette, and has zero default emission; the app can set its emissive color/intensity at night. A Three.js night preview confirmed only the pane faces glow. The door's small upper openings have no glass geometry and are not assigned the window material. The other three props have only `colormap`, with no `window` material.

### Facing and validation

- **Cottage `+z`**: the entrance door faces +Z.
- **Sleigh `+z`**: the upward-curled runner noses point +Z.
- **Lantern `+z`**: display convention for a rotationally symmetric standing lantern, with no unique front.
- **Candy cane `+z`**: broad hooked silhouette lies in the XY plane; +Z is the display front, with −Z equivalent.

Each new GLB embeds one 512 × 512 PNG palette, has no external image or buffer URIs, and is below 300,000 bytes. Deduplication, welding, pruning and buffer consolidation were applied; no Draco, meshopt, quantization or simplification was used. The only extension is optional `KHR_texture_transform`.

For each of the four staged outputs, the following commands were run with Node 22 and the installed `@gltf-transform/cli` 4.5.1:

```sh
npx --no-install @gltf-transform/cli inspect MODEL.glb
npx --no-install @gltf-transform/cli validate MODEL.glb
```

All eight commands succeeded. All four validations reported **no errors, warnings, infos or hints**. An independent GLB parser verified binary headers, embedded images and dimensions, size limits, triangle counts including repeated nodes, the `window` material, and absence of external dependencies and forbidden compression. All four assets were loaded and rendered in an isolated Three.js **0.187.0** WebGL viewer from four camera positions; the cottage was also checked with warm emissive windows at night. This viewer is separate from the concurrently edited app.

The six existing GLB SHA-256 checksums and existing manifest entry text remain unchanged. Only the four new GLBs, additive manifest entries and this license/provenance document were installed in the project.

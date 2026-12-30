# Importing PVFX Foundry 1.5

Every effect lives at `effects/<family>/<effect>/<tier>/<layout>/`, where tier
is `lit` or `strict` and layout is `grid` or `packed`. Each holds
`sprite-sheet.png` and `manifest.json`.

Open `CATALOG.html` at the root of the zip in any web browser to visually search
all 553 effects, preview colour variants, toggle Lit/Strict, and copy exact
paths completely offline.

## Drop-in importer scripts (Godot 4, Unity, Phaser 3, GameMaker, Aseprite)

Ready-to-use, zero-dependency CC0 importer scripts live under `importers/`:

- **Godot 4 (`importers/godot4/pvfx_import.gd`):** copy any Foundry effect
  folder (or the whole `effects/` tree) into your project, open `pvfx_import.gd`
  in the Godot Script Editor, set `TARGET_PATH`, and run (`Ctrl+Shift+X` /
  `Cmd+Shift+X`). Generates a `SpriteFrames` `.tres` resource beside each
  `manifest.json` with exact frame durations, loop flag, and trimmed-frame
  margins for packed sheets. Set `AnimatedSprite2D.texture_filter = Nearest`.
- **Unity (`importers/unity/PvfxImporter.cs`):** place inside `Assets/Editor/`,
  select any Foundry `manifest.json` (or parent folder) in the Project window,
  and choose `Assets -> PVFX Foundry -> Import Sprite Sheet & AnimationClip`.
  Configures Point filtering, uncompressed RGBA, exact pivots for both grid and
  packed sheets, and generates a ready-to-play `.anim` clip.
- **Phaser 3 (`importers/phaser3/pvfx_phaser.js` + `pvfx_phaser.d.ts`):** zero-dependency
  ES module with full TypeScript types. Call `registerPvfxEffect(scene, key, image, manifest)`
  to register a pixel-crisp `NEAREST` atlas and exact-duration animation from
  either a `grid` or `packed` manifest, then `spawnPvfx(scene, x, y, handle)`
  to play anchored on the exact Foundry pivot (with automatic cleanup for one-shots).
- **GameMaker (`importers/gamemaker/pvfx_import.gml`):** add as a Script asset
  and place any Foundry effect folder inside Included Files (`datafiles/`).
  Call `pvfx_load_sprite("vfx/<effect>/manifest.json")` to build a native
  GameMaker sprite from either a `grid` or `packed` sheet with exact pivot
  origin and FPS, or call `pvfx_draw_frame(...)` to draw directly from the sheet.
- **Aseprite (`importers/aseprite/pvfx_import.lua`):** copy into Aseprite's
  Scripts folder (`File -> Scripts -> Open Scripts Folder`) and run
  `File -> Scripts -> pvfx_import`. Opens any `grid` or `packed` `manifest.json`
  as an editable multi-frame `.aseprite` sprite with exact canvas bounds,
  restored trim offsets, exact per-frame hold durations, animation tag, and
  pivot slice.

You can also export pre-packaged engine bundles directly from the browser at
`https://pvfx.deimos.studio` (Godot 4, Unity, Phaser, Aseprite, Defold,
GameMaker, GIF, and WebP).

## Grid sheets

Grid sheets need only the effect's size and frame count.

- Cell size: the effect's canvas, `source_size` in the manifest (`size` in
  `pack.json`). Sizes differ between effects.
- Columns: 8.
- Order: row-major, starting at frame 0.
- Filtering: nearest-neighbour. Wrapping: clamp. Background: transparent RGBA.

For zero-based frame `n` and a `w` x `h` canvas:

```text
x = (n % 8) * w
y = floor(n / 8) * h
```

The final row may contain transparent unused cells. Stop at the declared frame
count; do not infer it from the sheet dimensions. The anchor point inside each
cell is `pivot` in the manifest.

## Packed sheets

Packed sheets trim every frame and place it with one pixel of extrusion plus
one pixel of transparent padding. They require the manifest.

For each manifest frame, read `sheet.x`, `sheet.y`, `sheet.width`, and
`sheet.height`. The pivot in sheet pixels is:

```text
[sheet.x, sheet.y] + trimmed_pivot * sheet.scale
```

A trimmed pivot may fall outside the cropped frame; that is valid and keeps the
effect aligned to its gameplay anchor. A frame with nothing visible has
`visible_bounds: null` and a 1x1 transparent placement; show nothing for its
duration.

## Timing and loops

Every frame records its duration as exact rational milliseconds,
`numerator_ms / denominator`. Durations are constant within an effect and
differ between effects; `frame_ms` in `pack.json` gives the value. Read
`loop_mode` from the manifest, `loop` or `none` (`loop` in `pack.json`): loops
are seamless from the last frame back to the first, and one-shots end on an
empty frame.

## Colour variants

72 effects also ship in extra colour palettes (287 variants total) under
`effects/<family>/<effect>/variants/<variant>/<tier>/<layout>/`, for example
`effects/bullets/energy-orb/variants/cyan/lit/grid/`. A variant has the same
frame count, timing, canvas, and pivot as the original, so one import setup
serves every colour. `pack.json` lists each effect's variants.

## Projectiles: flight and impact pairs

Effects named `<name>-flight` (including `fireball`, `lightning-bolt`,
`holy-lance`, `water-bolt`, `thorn-shot`, `ice-shard`, `shadow-bolt`,
`arcane-bolt`, `bone-spear`, `acid-glob`, `arrow`, `shuriken`, and
`scifi/plasma-bolt-flight`) and directional `bullets/*` loops (`needle-dart`,
`kunai-bolt`, `crescent-wave`, `homing-missile-trail`, `rapid-tracer-stream`,
`hyper-beam-sweep`) point right (+x) at the pivot. Move the sprite in your
engine and rotate it to the direction of travel, then play the matching impact
or cancel pop at the hit point.

## Casts, telegraphs, and hit cues

`<element>-cast` effects, one-shot boss `telegraphs/*`, and charge/trap
one-shots record `impact_ms` in `pack.json` (measured from the start of the
clip): spawn the projectile or trigger the hitbox on that exact climax
millisecond.

## Tiling weather, overlays, and ground bands

- **Tileable in both x and y (`repeat` / `wrap` on both axes):**
  `ambient/rain`, `ambient/snowfall`, `ambient/cloud-drift`,
  `ambient/falling-leaves`, `smoke/ash-drift`, `ambient/underwater-caustics`,
  `ambient/cherry-petals`, `ambient/starfield-twinkle`, `ambient/spores-drift`,
  `ambient/cyber-rain` (all 128x128), and `ambient/sandstorm` (160x120).
- **Tileable horizontally along x (`wrap` on x, `clamp` on y):**
  `ambient/fog-bank` (160x56), `ambient/sunbeams` (128x96),
  `ambient/heat-haze` (128x96), `ambient/aurora-shimmer` (128x96),
  `shadow/dark-mist` (128x52), `shadow/crimson-mist` (128x52), and
  `fire/fire-wall` (128x76).

Every other effect should use clamp.

## Legacy effects

- `legacy/0.10.0/`: the complete 0.10.0 release (44 effects, 96x96 cells).
- `legacy/1.0.0/`: the 1.0.0 sheets of the 12 effects reworked in 1.1.
- `legacy/1.2.0/`: the 1.2.0 sheets of the 4 projectile impacts whose frame-0
  contact head was aligned to their reworked flight loops in 1.3.

# PVFX Foundry 1.5

553 pixel-art visual effects for games across 26 families: bullet-hell and
survivors danmaku kits, deckbuilder and roguelike card/relic UI polish,
summons, totems, and elemental weapon enchantments, holy healing and support
buffs, dungeon traps and hazards, action and fighting-game combat juice,
platformer movement, boss telegraphs and AoE indicators, RPG emotes, cozy
crafting and gathering, loot beams and UI feedback, dark fantasy and necromancy,
impacts, slashes, explosions, fire, ice, lightning, holy and shadow magic,
nature, water, wind, smoke, status auras, complete 8-element spell chains,
sci-fi weapons and gadgets, and seamlessly tiling weather and ambient overlays.
Every effect ships in two style tiers and two sheet layouts, with exact frame
metadata.

You do not need Pixel VFX Studio to use this pack. Open `CATALOG.html` in any
browser to visually browse every effect, toggle Lit/Strict and review grounds,
preview shipped colour variants, and copy exact file paths completely offline.

## What is new in 1.5

- **100 new effects** across 3 brand-new families (`bullets`, `cards`,
  `summons`) and 11 expanded families, growing the library from 453 to **553
  effects** across **26 families** (crossing the 500+ Free Pixel-Art VFX
  milestone):
  - **Bullet-Hell, Shmup & Survivors Kit (+36):** 24 new `bullets` effects
    (energy orb, needle dart, diamond shot, ring pellet, crescent wave, kunai
    bolt, spiral star, plasma pellet, emitter ring, bullet cancel pop, graze
    sparks, smart bomb wave, magnet pull wave, orbital blade ring, homing
    missile trail, spread muzzle fan, laser charge core, hyper beam sweep, boss
    phase burst, shield graze ripple, ricochet spark, rapid tracer stream,
    pickup magnet burst, overdrive aura) and 12 new `scifi` effects (afterburner
    flame, ion cannon blast, nanobot swarm, tractor beam, cyber hack ring,
    orbital strike beam, missile lock ping, reactor meltdown, cryo stasis field,
    gravity pulse, turret muzzle dual, data upload stream).
  - **Card / Deckbuilder & Roguelike UI Kit (+28):** 20 new `cards` effects
    (card draw whoosh, card foil sheen, card burn exhaust, card dissolve banish,
    card upgrade forge, card play slam, card hover glow, card lock chains, card
    curse pulse, card pack tear, synergy link arc, relic trigger ping,
    multiplier pop, dice roll sparkle, turn start sweep, shuffle swirl, energy
    orb refill, shield block pop, coin fountain, jackpot burst) and 8 new `ui`
    effects (achievement flare, button confirm glint, slot equip snap,
    notification ping, skill ready flash, danger vignette pulse, rank up crown,
    target lock bracket).
  - **Summons, Totems & Weapon Enchantments (+26):** 20 new `summons` effects
    (familiar poof, spirit wisp orbit, fire/healing/storm totem pulses,
    construct deploy, golem assemble, soul tether beam, minion despawn, rift
    spawn tear, shadow clone poof, elemental core idle, shrine activate, spirit
    wolf dash, fairy companion loop, sentry drone spawn, necrotic rise burst,
    runic anchor ring, pet bond hearts, banner aura wave) plus 6 cohesive
    horizontal elemental weapon imbues (`fire/weapon-imbue-fire`,
    `ice/weapon-imbue-frost`, `lightning/weapon-imbue-volt`,
    `holy/weapon-imbue-radiant`, `nature/weapon-imbue-venom`,
    `shadow/weapon-imbue-void`).
  - **Thin-Family & Seamless Tileable Polish (+10):** `emotes` (+4: sleep zzz,
    dizzy spiral, confetti pop, dread skull), `wind` (+2: autumn breeze, cyclone
    launch), `smoke` (+2: campfire plume, exhaust chug), and 2 new seamlessly
    tileable overlays in `ambient` (`cyber-rain` 128x128 xy-tileable,
    `aurora-shimmer` 128x96 x-tileable).
- **5 drop-in CC0 engine importers:** added zero-dependency **Phaser 3**
  (`importers/phaser3/pvfx_phaser.js` + `.d.ts`), **GameMaker**
  (`importers/gamemaker/pvfx_import.gml`), and **Aseprite**
  (`importers/aseprite/pvfx_import.lua`) alongside **Godot 4** and **Unity**.
- **287 colour variants across 72 effects** (+80 new variants across 20 new 1.5
  effects: bullet-hell colourways, card rarities, weapon imbues, summons, and
  tileable weather).
- **Web Studio v2 & Live Demos (`pvfx.deimos.studio`):** 100% knob coverage
  across all 553 effects, 6 playable miniature game demos at
  `https://pvfx.deimos.studio/demos` (including the new **Survivors & Relic
  Deck** showcase), and updated offline visual `CATALOG.html`.

## Two style tiers

- `lit`: full colour with additive light and translucent volumes. Glows, smoke,
  and heat haze keep soft alpha. Use it for most modern pixel-art games.
- `strict`: a limited palette, banded light, and binary alpha: every pixel is
  either fully opaque or fully transparent. Use it for strict palettes, GIF
  output, or engines without alpha blending.

## What is included

- 553 effects (345 one-shots, 208 seamless loops), 9,261 frames per tier.
- 287 colour variants of 72 of those effects.
- 3,360 transparent PNG sprite sheets: for each effect or variant and each tier,
  one fixed grid sheet and one trimmed packed sheet.
- A JSON manifest beside every sheet with frame order, exact durations, pivots,
  visible and trim bounds, sheet placements, and per-frame pixel hashes.
- `pack.json`, an index of every effect with its name, description, tags, size,
  timing, loop flag, release or hit time, and variants.
- `CATALOG.html`, a zero-CDN offline visual browser at the root of the pack.
- Drop-in CC0 importer scripts under `importers/` for Godot 4, Unity, Phaser 3,
  GameMaker, and Aseprite.
- Earlier sheets for reworked effects under `legacy/1.2.0/` and `legacy/1.0.0/`,
  plus the 0.10.0 release's 44 effects unchanged under `legacy/0.10.0/`.

## Fastest import

Open `CATALOG.html` to pick your effects, then use one of the 5 bundled CC0
importers under `importers/` (Godot 4, Unity, Phaser 3, GameMaker, or Aseprite),
or slice `effects/<family>/<effect>/lit/grid/sprite-sheet.png` into cells of
the effect's `source_size` (8 columns, row-major, nearest-neighbour filtering,
stop at the declared frame count). See `IMPORTING.md` for details and
`FORMAT.md` for the pack contract.

## License

The rendered sprite sheets, bundled metadata, importer scripts, `CATALOG.html`,
and documents are dedicated to the public domain under CC0 1.0 Universal.
Commercial games (including Steam and console releases) are 100% allowed with
no attribution required. If you would like to credit the pack, a suggested line
is:

> VFX from PVFX Foundry by Studio Deimos

The dedication does not cover Pixel VFX Studio software, effect program source,
or product marks, none of which are included. See `LICENSE.txt` for the exact
scope and legal text, and `THIRD_PARTY_NOTICES.txt` for credits.

## Support & Feedback

Tell us on the itch.io page (`https://nerijs.itch.io/pvfx-foundry`) what your
game needs next. If Foundry helps your project, you can support free updates on
Ko-fi (`https://ko-fi.com/nerijs`) or wishlist our cozy voxel workshop game
**Tinkerpatch** on Steam (`https://store.steampowered.com/app/2507320/Tinkerpatch/`).

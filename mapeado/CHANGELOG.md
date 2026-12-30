# Changelog

## 1.5.0 (2026-12-23)

- **100 new effects**, growing the library from 453 to **553 effects** across
  **26 families** (crossing the 500+ Free Pixel-Art VFX milestone): 345
  one-shots and 208 seamless loops, 9,261 frames per tier and layout. Every
  1.4.0 effect is byte-identical to 1.4.0.
  - **Bullet-Hell, Shmup & Survivors Kit (+36):**
    - `bullets` (+24 new family): `energy-orb`, `needle-dart`, `diamond-shot`,
      `ring-pellet`, `crescent-wave`, `kunai-bolt`, `spiral-star`,
      `plasma-pellet`, `emitter-ring`, `bullet-cancel-pop`, `graze-sparks`,
      `smart-bomb-wave`, `magnet-pull-wave`, `orbital-blade-ring`,
      `homing-missile-trail`, `spread-muzzle-fan`, `laser-charge-core`,
      `hyper-beam-sweep`, `boss-phase-burst`, `shield-graze-ripple`,
      `ricochet-spark`, `rapid-tracer-stream`, `pickup-magnet-burst`,
      `overdrive-aura`.
    - `scifi` (+12): `afterburner-flame`, `ion-cannon-blast`, `nanobot-swarm`,
      `tractor-beam`, `cyber-hack-ring`, `orbital-strike-beam`,
      `missile-lock-ping`, `reactor-meltdown`, `cryo-stasis-field`,
      `gravity-pulse`, `turret-muzzle-dual`, `data-upload-stream`.
  - **Card / Deckbuilder & Roguelike UI Kit (+28):**
    - `cards` (+20 new family): `card-draw-whoosh`, `card-foil-sheen`,
      `card-burn-exhaust`, `card-dissolve-banish`, `card-upgrade-forge`,
      `card-play-slam`, `card-hover-glow`, `card-lock-chains`,
      `card-curse-pulse`, `card-pack-tear`, `synergy-link-arc`,
      `relic-trigger-ping`, `multiplier-pop`, `dice-roll-sparkle`,
      `turn-start-sweep`, `shuffle-swirl`, `energy-orb-refill`,
      `shield-block-pop`, `coin-fountain`, `jackpot-burst`.
    - `ui` (+8): `achievement-flare`, `button-confirm-glint`, `slot-equip-snap`,
      `notification-ping`, `skill-ready-flash`, `danger-vignette-pulse`,
      `rank-up-crown`, `target-lock-bracket`.
  - **Summons, Totems & Weapon Enchantments (+26):**
    - `summons` (+20 new family): `familiar-poof`, `spirit-wisp-orbit`,
      `totem-pulse-fire`, `totem-pulse-healing`, `totem-pulse-storm`,
      `construct-deploy`, `golem-assemble`, `soul-tether-beam`,
      `minion-despawn`, `rift-spawn-tear`, `shadow-clone-poof`,
      `elemental-core-idle`, `shrine-activate`, `spirit-wolf-dash`,
      `fairy-companion-loop`, `sentry-drone-spawn`, `necrotic-rise-burst`,
      `runic-anchor-ring`, `pet-bond-hearts`, `banner-aura-wave`.
    - Elemental weapon imbues (+6): `fire/weapon-imbue-fire`,
      `ice/weapon-imbue-frost`, `lightning/weapon-imbue-volt`,
      `holy/weapon-imbue-radiant`, `nature/weapon-imbue-venom`,
      `shadow/weapon-imbue-void`.
  - **Thin-Family & Seamless Tileable Polish (+10):** `emotes/sleep-zzz`,
    `dizzy-spiral`, `confetti-pop`, `dread-skull`; `wind/autumn-breeze`,
    `cyclone-launch`; `smoke/campfire-plume`, `exhaust-chug`;
    `ambient/cyber-rain` (128x128 xy-tileable), `ambient/aurora-shimmer`
    (128x96 x-tileable).
- **5 drop-in CC0 engine importers:** added zero-dependency Phaser 3
  (`importers/phaser3/pvfx_phaser.js` + `.d.ts`), GameMaker
  (`importers/gamemaker/pvfx_import.gml`), and Aseprite
  (`importers/aseprite/pvfx_import.lua`) alongside Godot 4 and Unity.
- **Colour variants expanded:** 287 variants across 72 effects (+80 new
  variants across 20 new 1.5 effects, covering bullet-hell colourways, card
  rarities, weapon imbues, summons, and tileable weather).
- **Web Studio v2 & Offline `CATALOG.html`:** 100% typed knob coverage across
  all 553 effects, 6th playable miniature game demo (**Survivors & Relic Deck**
  at `https://pvfx.deimos.studio/demos/survivors`), and updated offline
  `CATALOG.html` with "New in 1.5" filtering and 5-importer notes.

## 1.4.0 (2026-12-14)

- 100 new effects, growing the library from 353 to 453 effects across 23
  families (+`hazards`, Holy/Healing/Support overhaul, Action/Fighting combat
  juice, 4 tileable overlays), 207 colour variants across 52 effects, offline
  visual `CATALOG.html`, and Sanctuary & Traps live demo.

## 1.3.0 (2026-12-01)

- 100 new effects, growing the library from 253 to 353 effects across 22
  families (+4 new: `movement`, `telegraphs`, `emotes`, `crafting`), 143 colour
  variants across 36 effects, CC0 Godot 4 & Unity importers, 100% knob coverage,
  and 4 contact-frame realignments (previous 1.2 sheets archived in
  `legacy/1.2.0/`).

## 1.2.0 (2026-11-17)

- 100 new effects, for 253 in all across 18 families: 167 one-shots and 86
  seamless loops, 4,838 frames per tier and layout.

## 1.1.0 (2026-11-16)

- 52 new effects, for 153 in all across 18 families: spell sets, `scifi`,
  `ambient`, 81 colour variants of 20 effects, and 12 quality reworks (1.0
  sheets archived in `legacy/1.0.0/`).

## 1.0.0 (2026-11-03)

- Initial deterministic effect-program library: 101 effects across 16 families
  in `lit` and `strict` tiers, with `legacy/0.10.0/` preserved.

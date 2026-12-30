// PVFX Foundry drop-in importer for Phaser 3 (CC0 1.0).
//
// Zero-dependency ES module that converts any PVFX Foundry `manifest.json` +
// `sprite-sheet.png` (grid or packed, lit or strict, including colour variants)
// into a Phaser 3 Texture Atlas and Animation with exact per-frame durations,
// pixel-crisp NEAREST filtering, and pivot-accurate origin placement.
//
// Quick start:
//   // In Scene.preload():
//   this.load.image("fx-fire-img", "effects/fire/fireball-impact/lit/packed/sprite-sheet.png");
//   this.load.json("fx-fire-json", "effects/fire/fireball-impact/lit/packed/manifest.json");
//
//   // In Scene.create():
//   import { registerPvfxEffect, spawnPvfx } from "./importers/phaser3/pvfx_phaser.js";
//   const fx = registerPvfxEffect(
//     this,
//     "fx-fire",
//     this.textures.get("fx-fire-img").getSourceImage(),
//     this.cache.json.get("fx-fire-json"),
//   );
//   spawnPvfx(this, 320, 180, fx);

export const EXPECTED_SCHEMA = "pvfx.fx.export-manifest/1";

/**
 * Validate a PVFX Foundry export manifest and return basic metrics.
 * @param {object} manifest
 */
export function validateManifest(manifest) {
  if (!manifest || typeof manifest !== "object") {
    throw new Error("PVFX: manifest must be a parsed JSON object.");
  }
  if (manifest.schema !== EXPECTED_SCHEMA) {
    throw new Error(`PVFX: expected schema "${EXPECTED_SCHEMA}", got "${String(manifest.schema)}".`);
  }
  if (!Array.isArray(manifest.frames) || manifest.frames.length === 0) {
    throw new Error("PVFX: manifest contains no frames.");
  }
  if (!Array.isArray(manifest.source_size) || manifest.source_size.length !== 2) {
    throw new Error("PVFX: manifest is missing source_size [width, height].");
  }
  return manifest;
}

/**
 * Compute exact frame duration in milliseconds from a manifest frame entry.
 * @param {object} frameEntry
 * @returns {number}
 */
export function frameDurationMs(frameEntry) {
  const dur = frameEntry && frameEntry.duration ? frameEntry.duration : { numerator_ms: 60, denominator: 1 };
  const num = Number(dur.numerator_ms || 60);
  const den = Math.max(1, Number(dur.denominator || 1));
  return num / den;
}

/**
 * Convert a PVFX Foundry manifest into a Phaser 3 Multi-Atlas JSON payload.
 * Works identically for both `grid` and `packed` (trimmed) sheets.
 *
 * @param {object} manifest Parsed `manifest.json` (`pvfx.fx.export-manifest/1`)
 * @param {object} [options]
 * @param {number} [options.sheetWidth] Optional full sheet pixel width
 * @param {number} [options.sheetHeight] Optional full sheet pixel height
 * @param {string} [options.framePrefix] Prefix for generated frame keys (default "f")
 * @returns {object} Phaser 3 atlas JSON suitable for `scene.textures.addAtlas`
 */
export function toPhaserAtlas(manifest, options = {}) {
  validateManifest(manifest);
  const [srcW, srcH] = manifest.source_size;
  const pivot = Array.isArray(manifest.pivot) && manifest.pivot.length === 2
    ? manifest.pivot
    : [srcW * 0.5, srcH * 0.5];
  const prefix = options.framePrefix ?? "f";

  let maxRight = 0;
  let maxBottom = 0;
  const frames = manifest.frames.map((entry, idx) => {
    const s = entry.sheet;
    const scale = Math.max(1, Number(s.scale || 1));
    const sw = Number(s.width);
    const sh = Number(s.height);
    const sx = Number(s.x);
    const sy = Number(s.y);
    maxRight = Math.max(maxRight, sx + sw);
    maxBottom = Math.max(maxBottom, sy + sh);

    const fullW = srcW * scale;
    const fullH = srcH * scale;
    const isEmpty = entry.visible_bounds == null;
    const trim = Array.isArray(entry.trim_bounds) && entry.trim_bounds.length === 4
      ? entry.trim_bounds
      : null;
    const isTrimmed = isEmpty || (trim !== null && (sw < fullW || sh < fullH));

    const offX = isEmpty ? 0 : (isTrimmed && trim ? trim[0] * scale : 0);
    const offY = isEmpty ? 0 : (isTrimmed && trim ? trim[1] * scale : 0);

    return {
      filename: `${prefix}${String(idx).padStart(4, "0")}`,
      rotated: false,
      trimmed: isTrimmed,
      sourceSize: { w: fullW, h: fullH },
      spriteSourceSize: { x: offX, y: offY, w: sw, h: sh },
      frame: { x: sx, y: sy, w: sw, h: sh },
      pivot: { x: pivot[0] / Math.max(1, srcW), y: pivot[1] / Math.max(1, srcH) },
    };
  });

  const imageName = manifest.frames[0].sheet.image || "sprite-sheet.png";
  const sheetW = options.sheetWidth || maxRight;
  const sheetH = options.sheetHeight || maxBottom;

  return {
    textures: [
      {
        image: imageName,
        format: "RGBA8888",
        size: { w: sheetW, h: sheetH },
        scale: 1,
        frames,
      },
    ],
    meta: {
      app: "PVFX Foundry",
      version: "1.5.0",
      program: manifest.program || "",
      tier: manifest.tier || "lit",
    },
  };
}

/**
 * Build a Phaser 3 AnimationConfig preserving exact per-frame hold durations.
 *
 * @param {object} manifest Parsed `manifest.json`
 * @param {string} textureKey Registered Phaser texture key
 * @param {object} [options]
 * @param {string} [options.animKey] Animation key (defaults to textureKey)
 * @param {string} [options.framePrefix] Must match `toPhaserAtlas` prefix (default "f")
 * @param {number} [options.repeat] Override loop repeat count (-1 for infinite, 0 for one-shot)
 */
export function buildPhaserAnimConfig(manifest, textureKey, options = {}) {
  validateManifest(manifest);
  const prefix = options.framePrefix ?? "f";
  const animKey = options.animKey ?? textureKey;
  const loop = manifest.loop_mode === "loop";

  const frames = manifest.frames.map((entry, idx) => ({
    key: textureKey,
    frame: `${prefix}${String(idx).padStart(4, "0")}`,
    duration: frameDurationMs(entry),
  }));

  return {
    key: animKey,
    frames,
    repeat: options.repeat !== undefined ? options.repeat : (loop ? -1 : 0),
  };
}

/**
 * Register a PVFX Foundry effect's texture atlas and animation on a Phaser 3 Scene.
 * Sets NEAREST texture filtering automatically for crisp pixel art.
 *
 * @param {object} scene Active Phaser.Scene instance
 * @param {string} key Unique texture & default animation key
 * @param {HTMLImageElement|HTMLCanvasElement} image Loaded sprite-sheet image
 * @param {object} manifest Parsed `manifest.json`
 * @param {object} [options]
 * @param {string} [options.animKey] Optional separate animation key
 * @param {string} [options.framePrefix] Optional frame key prefix (default "f")
 * @returns {{textureKey: string, animKey: string, originX: number, originY: number, loop: boolean, frameCount: number, totalMs: number, sourceSize: [number, number], pivot: [number, number]}}
 */
export function registerPvfxEffect(scene, key, image, manifest, options = {}) {
  validateManifest(manifest);
  const sheetWidth = image && (image.naturalWidth || image.width) ? (image.naturalWidth || image.width) : undefined;
  const sheetHeight = image && (image.naturalHeight || image.height) ? (image.naturalHeight || image.height) : undefined;
  const atlas = toPhaserAtlas(manifest, { ...options, sheetWidth, sheetHeight });

  if (!scene.textures.exists(key)) {
    const tex = scene.textures.addAtlas(key, image, atlas);
    // FilterMode.NEAREST === 1 in Phaser 3
    if (tex && typeof tex.setFilter === "function") {
      const nearest = (typeof globalThis !== "undefined" && globalThis.Phaser && globalThis.Phaser.Textures && globalThis.Phaser.Textures.FilterMode)
        ? globalThis.Phaser.Textures.FilterMode.NEAREST
        : 1;
      tex.setFilter(nearest);
    }
  }

  const animConfig = buildPhaserAnimConfig(manifest, key, options);
  if (!scene.anims.exists(animConfig.key)) {
    scene.anims.create(animConfig);
  }

  const [srcW, srcH] = manifest.source_size;
  const pivot = Array.isArray(manifest.pivot) && manifest.pivot.length === 2
    ? [manifest.pivot[0], manifest.pivot[1]]
    : [srcW * 0.5, srcH * 0.5];
  const totalMs = manifest.frames.reduce((acc, f) => acc + frameDurationMs(f), 0);

  return {
    textureKey: key,
    animKey: animConfig.key,
    originX: pivot[0] / Math.max(1, srcW),
    originY: pivot[1] / Math.max(1, srcH),
    loop: manifest.loop_mode === "loop",
    frameCount: manifest.frames.length,
    totalMs,
    sourceSize: [srcW, srcH],
    pivot,
  };
}

/**
 * Spawn a registered PVFX effect sprite anchored at `(x, y)` on its Foundry pivot.
 * One-shots automatically destroy themselves when the animation completes unless
 * `options.destroyOnComplete === false`.
 *
 * @param {object} scene Active Phaser.Scene instance
 * @param {number} x World X coordinate for the effect pivot
 * @param {number} y World Y coordinate for the effect pivot
 * @param {object} handle Return value from `registerPvfxEffect`
 * @param {object} [options]
 * @param {number} [options.scale] Integer pixel scale (default 1)
 * @param {number} [options.rotation] Rotation in radians (default 0)
 * @param {boolean} [options.flipX] Mirror horizontally (default false)
 * @param {number} [options.depth] Optional Phaser render depth
 * @param {boolean} [options.destroyOnComplete] Auto-destroy one-shots (default !handle.loop)
 */
export function spawnPvfx(scene, x, y, handle, options = {}) {
  const sprite = scene.add.sprite(x, y, handle.textureKey);
  sprite.setOrigin(handle.originX, handle.originY);
  if (options.scale !== undefined) sprite.setScale(options.scale);
  if (options.rotation !== undefined) sprite.setRotation(options.rotation);
  if (options.flipX) sprite.setFlipX(true);
  if (options.depth !== undefined) sprite.setDepth(options.depth);

  const autoDestroy = options.destroyOnComplete !== undefined ? options.destroyOnComplete : !handle.loop;
  if (autoDestroy && typeof sprite.once === "function") {
    sprite.once("animationcomplete", () => sprite.destroy());
  }
  sprite.play(handle.animKey);
  return sprite;
}

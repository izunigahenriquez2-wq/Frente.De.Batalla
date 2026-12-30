// TypeScript declarations for PVFX Foundry Phaser 3 importer (CC0 1.0).

export const EXPECTED_SCHEMA: "pvfx.fx.export-manifest/1";

export interface PvfxDuration {
  numerator_ms: number;
  denominator: number;
}

export interface PvfxSheetRect {
  image: string;
  x: number;
  y: number;
  width: number;
  height: number;
  scale: number;
}

export interface PvfxManifestFrame {
  frame: number;
  duration: PvfxDuration;
  visible_bounds: [number, number, number, number] | null;
  trim_bounds: [number, number, number, number] | null;
  trimmed_pivot: [number, number];
  pixel_hash: string;
  sheet: PvfxSheetRect;
}

export interface PvfxManifest {
  schema: "pvfx.fx.export-manifest/1";
  profile: string;
  program: string;
  tier: "lit" | "strict";
  loop_mode: "loop" | "none";
  source_size: [number, number];
  pivot: [number, number];
  frames: PvfxManifestFrame[];
}

export interface PvfxPhaserHandle {
  textureKey: string;
  animKey: string;
  originX: number;
  originY: number;
  loop: boolean;
  frameCount: number;
  totalMs: number;
  sourceSize: [number, number];
  pivot: [number, number];
}

export interface PvfxAtlasOptions {
  sheetWidth?: number;
  sheetHeight?: number;
  framePrefix?: string;
}

export interface PvfxAnimOptions {
  animKey?: string;
  framePrefix?: string;
  repeat?: number;
}

export interface PvfxSpawnOptions {
  scale?: number;
  rotation?: number;
  flipX?: boolean;
  depth?: number;
  destroyOnComplete?: boolean;
}

export function validateManifest(manifest: PvfxManifest): PvfxManifest;
export function frameDurationMs(frameEntry: PvfxManifestFrame): number;
export function toPhaserAtlas(manifest: PvfxManifest, options?: PvfxAtlasOptions): Record<string, unknown>;
export function buildPhaserAnimConfig(
  manifest: PvfxManifest,
  textureKey: string,
  options?: PvfxAnimOptions,
): {
  key: string;
  frames: Array<{ key: string; frame: string; duration: number }>;
  repeat: number;
};
export function registerPvfxEffect(
  scene: any,
  key: string,
  image: HTMLImageElement | HTMLCanvasElement,
  manifest: PvfxManifest,
  options?: PvfxAnimOptions,
): PvfxPhaserHandle;
export function spawnPvfx(
  scene: any,
  x: number,
  y: number,
  handle: PvfxPhaserHandle,
  options?: PvfxSpawnOptions,
): any;

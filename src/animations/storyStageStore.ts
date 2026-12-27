export type CartCargoVariant = 'services' | 'performance' | 'reels' | 'build' | 'contact';

export type CharacterStageMode = 'hero' | 'pipeline' | 'performance' | 'reels';

export interface ScrollMotionState {
  velocity: number;
  smoothVelocity: number;
  lastScrollY: number;
}

export interface CartAnchorState {
  id: string;
  domEl: HTMLElement | null;
  variant: CartCargoVariant;
  direction: 'left-to-right' | 'right-to-left';
  /** Physical state updated every scroll frame */
  wheelRad: number;
  pitchRad: number;
  yawRad: number;
  cargoSwayRad: number;
  sparkIntensity: number;
  opacity: number;
  active: boolean;
}

export interface PencilAnchorState {
  id: string;
  /** Exact 1x1 DOM marker anchored at the live ink stroke tip */
  nibEl: HTMLElement | null;
  /** Angle in radians (CSS screen rotation; negative = tilted upward-right) */
  angleRad: number;
  /** Continuous hexagonal barrel spin along its own axis */
  rollRad: number;
  scale: number;
  sparkIntensity: number;
  opacity: number;
  active: boolean;
}

export interface CharacterAnchorState {
  id: string;
  domEl: HTMLElement | null;
  mode: CharacterStageMode;
  /** 0 = character calmly holds crisp 3D media frame; 1 = morphed into full 3D particle/shard/ring effects */
  morphProgress: number;
  /** Normalized cursor look target [-1..1] */
  mouseX: number;
  mouseY: number;
  active: boolean;
}

/**
 * Shared mutable scroll velocity state updated smoothly from Lenis (or native scroll fallback).
 * Read imperatively inside GSAP ticks and Three.js rAF — zero React re-renders.
 */
export const scrollMotionState: ScrollMotionState = {
  velocity: 0,
  smoothVelocity: 0,
  lastScrollY: 0,
};

/** Live registry of active in-body 3D Maello Tow-Carts */
export const cartAnchors = new Map<string, CartAnchorState>();

/** Live registry of active 3D Brushed-Gold Maello Pencils */
export const pencilAnchors = new Map<string, PencilAnchorState>();

/** Live registry of 3D Maello Characters handling media elements & morphing them into 3D effects on scroll */
export const characterAnchors = new Map<string, CharacterAnchorState>();

/**
 * Tracks whether the shared transparent Three.js PBR WebGL overlay is mounted and rendering.
 * While false (during async chunk load or on WebGL-disabled devices), SVG fallbacks stay visible.
 */
let webglStageActive = false;
const webglListeners = new Set<(ready: boolean) => void>();

export function isWebGLStageActive(): boolean {
  return webglStageActive;
}

export function setWebGLStageActive(ready: boolean): void {
  if (webglStageActive === ready) return;
  webglStageActive = ready;
  webglListeners.forEach((cb) => cb(ready));
}

export function subscribeWebGLStage(cb: (ready: boolean) => void): () => void {
  webglListeners.add(cb);
  return () => {
    webglListeners.delete(cb);
  };
}

/** Optional global sound hook triggered by scroll-driven 3D story moments (when user unmutes) */
type FoleyCallbacks = {
  playLockChime: () => void;
  playPencilWhisper: (speed: number) => void;
};

let activeFoley: FoleyCallbacks | null = null;

export function registerStoryFoley(callbacks: FoleyCallbacks | null): void {
  activeFoley = callbacks;
}

export function triggerCartLockFoley(): void {
  activeFoley?.playLockChime();
}

export function triggerPencilWhisperFoley(speed: number): void {
  activeFoley?.playPencilWhisper(speed);
}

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
  nibEl: HTMLElement | null;
  angleRad: number;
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
  morphProgress: number;
  mouseX: number;
  mouseY: number;
  dragYaw: number;
  spinTarget: number;
  celebrateUntil: number;
  active: boolean;
}

/**
 * Continuous flying 3D Maello Character companion bridging Hero (#hero) -> About (#about).
 * Supports click-to-celebrate 360° flip with happy LED eyes and interactive drag-to-spin!
 */
export interface CompanionFlightState {
  heroDockEl: HTMLElement | null;
  aboutDockEl: HTMLElement | null;
  flightProgress: number;
  mouseX: number;
  mouseY: number;
  dragYaw: number;
  spinTarget: number;
  celebrateUntil: number;
  exitOpacity: number;
}

export const scrollMotionState: ScrollMotionState = {
  velocity: 0,
  smoothVelocity: 0,
  lastScrollY: 0,
};

export const companionFlightState: CompanionFlightState = {
  heroDockEl: null,
  aboutDockEl: null,
  flightProgress: 0,
  mouseX: 0,
  mouseY: 0,
  dragYaw: 0,
  spinTarget: 0,
  celebrateUntil: 0,
  exitOpacity: 1,
};

/** Live registry of active in-body 3D Maello Tow-Carts */
export const cartAnchors = new Map<string, CartAnchorState>();

/** Live registry of active 3D Brushed-Gold Maello Pencils */
export const pencilAnchors = new Map<string, PencilAnchorState>();

/** Live registry of standalone 3D Maello Character stages (e.g., Reels & Performance) */
export const characterAnchors = new Map<string, CharacterAnchorState>();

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

type FoleyCallbacks = {
  playInteraction: () => void;
  playLockChime: () => void;
  playPencilWhisper: (speed: number) => void;
};

let activeFoley: FoleyCallbacks | null = null;

export function registerStoryFoley(callbacks: FoleyCallbacks | null): void {
  activeFoley = callbacks;
}

export function triggerInteractionFoley(): void {
  activeFoley?.playInteraction();
}

export function triggerCartLockFoley(): void {
  activeFoley?.playLockChime();
}

export function triggerPencilWhisperFoley(speed: number): void {
  activeFoley?.playPencilWhisper(speed);
}

export function triggerCompanionCelebrate(): void {
  companionFlightState.spinTarget += Math.PI * 2;
  companionFlightState.celebrateUntil = performance.now() + 1250;
  activeFoley?.playInteraction();
}

export function triggerCharacterCelebrate(id: string): void {
  const ch = characterAnchors.get(id);
  if (!ch) return;
  ch.spinTarget += Math.PI * 2;
  ch.celebrateUntil = performance.now() + 1250;
  activeFoley?.playInteraction();
}

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export interface CinemaState {
  /** Master scrubbed scroll progress [0..1]. */
  progress: number;
  /** Scene 01: Hero orbital expansion and ring separation [0..1]. */
  heroExpand: number;
  /** Scene 01 -> 02: Sphere-to-crystal vertex morph target weight [0..1]. */
  sphereMorph: number;
  /** Scene 01 -> 02: Camera pass-through ring spread [0..1]. */
  ringPassThrough: number;
  /** Scene 02: Particle swarm assembly into structured brand constellation [0..1]. */
  introConstellation: number;
  /** Scene 03: Sequential reveal of the 6 service sculptures [0..6]. */
  servicesProgress: number;
  /** Scene 04: Performance Marketing 3D network build & data flow intensity [0..1]. */
  networkBuild: number;
  /** Scene 05: Content & UGC 3D planes cinematic gallery fan-out [0..1]. */
  galleryUnfold: number;
  /** Scene 06: Architectural geometric panels mechanical unfolding [0..1]. */
  archUnfold: number;
  /** Scene 07: Five process stages portal activation [0..5]. */
  processStage: number;
  /** Scene 08: Grand convergence reconstructing the Maello orbital emblem [0..1]. */
  finaleConverge: number;
  /** Dynamic metallic tint blend: 0 = gold, 0.5 = emerald, 1 = dark chrome. */
  materialBlend: number;
  /** Dynamic camera FOV offset driven by scroll depth transitions. */
  fovOffset: number;
  /** Ambient warm gold light intensity. */
  goldLight: number;
  /** Ambient emerald rim light intensity. */
  emeraldLight: number;
}

export const SCENE_CHAPTERS = [
  { id: 'scene-01', num: '01', label: 'Hero', start: 0.0, end: 0.14 },
  { id: 'scene-02', num: '02', label: 'Who We Are', start: 0.14, end: 0.27 },
  { id: 'scene-03', num: '03', label: 'Services', start: 0.27, end: 0.42 },
  { id: 'scene-04', num: '04', label: 'Performance', start: 0.42, end: 0.56 },
  { id: 'scene-05', num: '05', label: 'Content & UGC', start: 0.56, end: 0.7 },
  { id: 'scene-06', num: '06', label: 'Build & Design', start: 0.7, end: 0.82 },
  { id: 'scene-07', num: '07', label: 'How We Work', start: 0.82, end: 0.93 },
  { id: 'scene-08', num: '08', label: 'Contact', start: 0.93, end: 1.0 },
] as const;

export function createInitialCinemaState(): CinemaState {
  return {
    progress: 0,
    heroExpand: 0,
    sphereMorph: 0,
    ringPassThrough: 0,
    introConstellation: 0,
    servicesProgress: 0,
    networkBuild: 0,
    galleryUnfold: 0,
    archUnfold: 0,
    processStage: 0,
    finaleConverge: 0,
    materialBlend: 0,
    fovOffset: 0,
    goldLight: 1.5,
    emeraldLight: 0.9,
  };
}

/**
 * Creates one coordinated GSAP ScrollTrigger master timeline driving all 8 scenes
 * imperatively on `state` with reversible forward/backward scrubbing.
 */
export function createMasterScrollTimeline(
  container: HTMLElement,
  state: CinemaState,
  onSceneChange?: (sceneIndex: number) => void,
  onVelocity?: (velocity: number) => void,
  reducedMotion = false
): gsap.core.Timeline {
  let lastScene = -1;

  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: container,
      start: 'top top',
      end: 'bottom bottom',
      scrub: reducedMotion ? 0.2 : 1.05,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        state.progress = self.progress;
        onVelocity?.(reducedMotion ? 0 : self.getVelocity());

        const idx = SCENE_CHAPTERS.findIndex(
          (ch, i) =>
            self.progress >= ch.start && (self.progress < ch.end || i === SCENE_CHAPTERS.length - 1)
        );
        const resolved = idx === -1 ? 0 : idx;
        if (resolved !== lastScene) {
          lastScene = resolved;
          onSceneChange?.(resolved);
        }
      },
    },
  });

  // Scene 01 (0 -> 14): Hero orbital expansion, vertex morph, camera dive through rings
  tl.to(state, { heroExpand: 1, duration: 12, ease: 'power2.inOut' }, 0)
    .to(state, { sphereMorph: 1, duration: 11, ease: 'sine.inOut' }, 1.5)
    .to(state, { ringPassThrough: 1, duration: 12, ease: 'power2.in' }, 2.5)
    .to(state, { fovOffset: reducedMotion ? 0 : 9, duration: 9, ease: 'power2.inOut' }, 4)
    .to(state, { fovOffset: 0, duration: 6, ease: 'power2.out' }, 13);

  // Scene 02 (14 -> 27): Particle swarm assembles into structured 3D constellation
  tl.to(state, { introConstellation: 1, duration: 11, ease: 'power2.inOut' }, 13).to(
    state,
    { materialBlend: 0.45, emeraldLight: 1.85, duration: 10, ease: 'sine.inOut' },
    15
  );

  // Scene 03 (27 -> 42): 6 service sculptures enter sequentially & shift metallic tones
  tl.to(state, { servicesProgress: 6, duration: 16, ease: 'none' }, 26)
    .to(state, { materialBlend: 0.2, goldLight: 1.9, duration: 7, ease: 'sine.inOut' }, 28)
    .to(state, { materialBlend: 0.65, emeraldLight: 2.1, duration: 7, ease: 'sine.inOut' }, 35);

  // Scene 04 (42 -> 56): Performance Marketing 3D attribution network builds & pulses
  tl.to(state, { networkBuild: 1, duration: 11, ease: 'power2.out' }, 41)
    .to(
      state,
      { fovOffset: reducedMotion ? 0 : -3, emeraldLight: 2.5, goldLight: 1.7, duration: 10 },
      43
    )
    .to(state, { fovOffset: 0, duration: 5 }, 53);

  // Scene 05 (56 -> 70): Content & UGC 3D editorial planes fan out into a depth gallery
  tl.to(state, { galleryUnfold: 1, duration: 11, ease: 'power2.inOut' }, 55).to(
    state,
    { materialBlend: 0.15, goldLight: 2.2, emeraldLight: 1.2, duration: 10 },
    57
  );

  // Scene 06 (70 -> 82): Web, Events & Design architectural geometry mechanically unfolds
  tl.to(state, { archUnfold: 1, duration: 10, ease: 'power3.inOut' }, 69).to(
    state,
    { materialBlend: 0.9, goldLight: 1.5, emeraldLight: 1.6, duration: 9 },
    71
  );

  // Scene 07 (82 -> 93): Camera flies through 5 sequential 3D process portals
  tl.to(state, { processStage: 5, duration: 12, ease: 'none' }, 81)
    .to(
      state,
      { fovOffset: reducedMotion ? 0 : 6, goldLight: 2.0, emeraldLight: 1.9, duration: 7 },
      83
    )
    .to(state, { fovOffset: 0, duration: 5 }, 90);

  // Scene 08 (93 -> 100): Grand convergence reconstructing the Maello orbital emblem
  tl.to(state, { finaleConverge: 1, duration: 8, ease: 'power3.inOut' }, 92).to(
    state,
    { materialBlend: 0, goldLight: 2.4, emeraldLight: 1.4, duration: 7 },
    93
  );

  tl.set(state, {}, 100);

  return tl;
}

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export interface CinemaState {
  /** Master DOM-calibrated scroll progress [0..1] where k/8 lands squarely on chapter k. */
  progress: number;
  /** Scene 01: Hero orbital expansion and ring separation [0..1]. */
  heroExpand: number;
  /** Scene 01 -> 02: Sphere-to-crystal vertex morph target weight [0..1]. */
  sphereMorph: number;
  /** Scene 01 -> 02: Camera pass-through ring spread [0..1]. */
  ringPassThrough: number;
  /** Scene 02: Unified agency ecosystem & constellation assembly [0..1]. */
  introConstellation: number;
  /** Scene 03: Sequential reveal of the 6 service sculptures [0..6]. */
  servicesProgress: number;
  /** Scene 04: Performance Marketing 3D network build & data flow intensity [0..1]. */
  networkBuild: number;
  /** Scene 05: Content & UGC 3D planes cinematic gallery fan-out [0..1]. */
  galleryUnfold: number;
  /** Scene 06: Architectural geometric panels & interactive build showcase unfold [0..1]. */
  archUnfold: number;
  /** Scene 07: Five process stages portal activation [0..5]. */
  processStage: number;
  /** Scene 08: Client Reviews 3D Five-Star trophy sculpture reveal [0..1]. */
  reviewsReveal: number;
  /** Scene 09: Grand convergence reconstructing the Maello orbital emblem [0..1]. */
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
  { id: 'scene-01', num: '01', label: 'Hero' },
  { id: 'scene-02', num: '02', label: 'Who We Are' },
  { id: 'scene-03', num: '03', label: 'Services' },
  { id: 'scene-04', num: '04', label: 'Performance' },
  { id: 'scene-05', num: '05', label: 'Content & UGC' },
  { id: 'scene-06', num: '06', label: 'Build & Design' },
  { id: 'scene-07', num: '07', label: 'How We Work' },
  { id: 'reviews', num: '08', label: 'Reviews' },
  { id: 'scene-08', num: '09', label: 'Contact' },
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
    reviewsReveal: 0,
    finaleConverge: 0,
    materialBlend: 0,
    fovOffset: 0,
    goldLight: 1.5,
    emeraldLight: 0.9,
  };
}

/**
 * Computes exact scrollY anchors for all 9 sections in the live DOM so that
 * whenever any writing section is vertically centered in the viewport,
 * normalized progress hits `k / 8` with zero drift across any viewport size.
 */
function measureSectionAnchors(container: HTMLElement): number[] {
  const vh = window.innerHeight || 1;
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
  const count = SCENE_CHAPTERS.length;
  const anchors: number[] = [];

  for (let i = 0; i < count; i++) {
    if (i === 0) {
      anchors.push(0);
      continue;
    }
    if (i === count - 1) {
      anchors.push(maxScroll);
      continue;
    }

    const sec = container.querySelector<HTMLElement>(`#${SCENE_CHAPTERS[i].id}`);
    if (sec) {
      const rect = sec.getBoundingClientRect();
      const docTop = rect.top + window.scrollY;
      const centeredY = docTop + rect.height * 0.5 - vh * 0.5;
      anchors.push(Math.max(0, Math.min(maxScroll, centeredY)));
    } else {
      anchors.push((i / (count - 1)) * maxScroll);
    }
  }

  // Enforce strict monotonic ordering for clean interpolation
  for (let i = 1; i < anchors.length; i++) {
    if (anchors[i] <= anchors[i - 1]) {
      anchors[i] = anchors[i - 1] + 1;
    }
  }

  return anchors;
}

function mapScrollToCalibratedProgress(scrollY: number, anchors: number[]): number {
  const lastIdx = anchors.length - 1;
  if (lastIdx <= 0) return 0;
  if (scrollY <= anchors[0]) return 0;
  if (scrollY >= anchors[lastIdx]) return 1;

  for (let i = 0; i < lastIdx; i++) {
    const a = anchors[i];
    const b = anchors[i + 1];
    if (scrollY >= a && scrollY <= b) {
      const localT = (scrollY - a) / Math.max(1, b - a);
      return (i + localT) / lastIdx;
    }
  }

  return 1;
}

export interface MasterTimelineHandle {
  timeline: gsap.core.Timeline;
  trigger: ScrollTrigger;
  refresh: () => void;
  cleanup: () => void;
}

/**
 * Creates one coordinated GSAP timeline (0..80, 10 units per chapter) synced
 * to the live DOM section centers via ScrollTrigger so every 3D centerpiece
 * reaches full scale and exact framing the instant its text enters view.
 */
export function createMasterScrollTimeline(
  container: HTMLElement,
  state: CinemaState,
  onSceneChange?: (sceneIndex: number) => void,
  onVelocity?: (velocity: number) => void,
  reducedMotion = false
): MasterTimelineHandle {
  let lastScene = -1;
  let anchors = measureSectionAnchors(container);

  // Master paused GSAP timeline driven imperatively to DOM-calibrated progress [0..1]
  // Timeline total duration = 80: Scene k sits cleanly at time t = k * 10.
  const tl = gsap.timeline({ paused: true, defaults: { ease: 'none' } });

  // Beat 0 -> 1 (t = 0..10): Hero expansion & ring dive, Scene 02 Ecosystem assembles BEFORE t = 10
  tl.to(state, { heroExpand: 1, duration: 8.5, ease: 'power2.inOut' }, 0)
    .to(state, { sphereMorph: 1, duration: 7.5, ease: 'sine.inOut' }, 0.8)
    .to(state, { ringPassThrough: 1, duration: 8.0, ease: 'power2.in' }, 1.2)
    .to(state, { fovOffset: reducedMotion ? 0 : 7, duration: 5.0, ease: 'power2.inOut' }, 2.0)
    .to(state, { fovOffset: 0, duration: 3.0, ease: 'power2.out' }, 7.0)
    .to(state, { introConstellation: 1, duration: 6.0, ease: 'power2.out' }, 3.2)
    .to(state, { materialBlend: 0.45, emeraldLight: 1.9, duration: 6.0, ease: 'sine.inOut' }, 4.0);

  // Beat 1 -> 2 (t = 10..20): All 6 realistic service sculptures fly into formation BEFORE t = 20
  tl.to(state, { servicesProgress: 6, duration: 7.5, ease: 'power1.out' }, 11.8)
    .to(state, { materialBlend: 0.2, goldLight: 2.0, duration: 5.0, ease: 'sine.inOut' }, 14.0)
    .to(state, { emeraldLight: 1.85, duration: 4.0, ease: 'sine.inOut' }, 16.0);

  // Beat 2 -> 3 (t = 20..30): Performance Marketing 3D Attribution Network builds BEFORE t = 30
  tl.to(state, { networkBuild: 1, duration: 6.8, ease: 'power2.out' }, 22.4)
    .to(
      state,
      { fovOffset: reducedMotion ? 0 : -2.5, emeraldLight: 2.45, goldLight: 1.75, duration: 6.0 },
      24.0
    )
    .to(state, { fovOffset: 0, duration: 3.5 }, 31.5);

  // Beat 3 -> 4 (t = 30..40): Content & UGC 3D Creator Media Gallery fans out BEFORE t = 40
  tl.to(state, { galleryUnfold: 1, duration: 6.8, ease: 'power2.inOut' }, 32.5).to(
    state,
    { materialBlend: 0.15, goldLight: 2.2, emeraldLight: 1.35, duration: 6.5 },
    33.5
  );

  // Beat 4 -> 5 (t = 40..50): Build & Create Architectural Pavilion unfolds BEFORE t = 50
  tl.to(state, { archUnfold: 1, duration: 6.8, ease: 'power3.inOut' }, 42.5).to(
    state,
    { materialBlend: 0.85, goldLight: 1.65, emeraldLight: 1.7, duration: 6.5 },
    43.5
  );

  // Beat 5 -> 6 (t = 50..60..64): 5-Stage Process Portals illuminate across Scene 07
  tl.to(state, { processStage: 5, duration: 10.5, ease: 'none' }, 52.5)
    .to(
      state,
      { fovOffset: reducedMotion ? 0 : 4.5, goldLight: 2.05, emeraldLight: 1.95, duration: 6.0 },
      54.5
    )
    .to(state, { fovOffset: 0, duration: 4.0 }, 61.5);

  // Beat 6 -> 7 (t = 60..70): Client Reviews 3D Five-Star Gold Sculpture assembles BEFORE t = 70
  tl.to(state, { reviewsReveal: 1, duration: 6.5, ease: 'power2.out' }, 62.8).to(
    state,
    { materialBlend: 0.1, goldLight: 2.35, emeraldLight: 1.5, duration: 6.0 },
    63.5
  );

  // Beat 7 -> 8 (t = 70..80): Grand Multiverse Convergence reconstructs BEFORE t = 80
  tl.to(state, { finaleConverge: 1, duration: 7.2, ease: 'power3.inOut' }, 72.0).to(
    state,
    { materialBlend: 0, goldLight: 2.45, emeraldLight: 1.45, duration: 6.5 },
    72.8
  );

  tl.set(state, {}, 80);

  const syncFromScroll = (velocity: number) => {
    const calibrated = mapScrollToCalibratedProgress(window.scrollY, anchors);
    state.progress = calibrated;
    tl.progress(calibrated);
    onVelocity?.(reducedMotion ? 0 : velocity);

    const lastIdx = SCENE_CHAPTERS.length - 1;
    const resolved = Math.min(lastIdx, Math.max(0, Math.round(calibrated * lastIdx)));
    if (resolved !== lastScene) {
      lastScene = resolved;
      onSceneChange?.(resolved);
    }
  };

  const trigger = ScrollTrigger.create({
    trigger: container,
    start: 'top top',
    end: 'bottom bottom',
    invalidateOnRefresh: true,
    onRefresh: () => {
      anchors = measureSectionAnchors(container);
      syncFromScroll(0);
    },
    onUpdate: (self) => {
      syncFromScroll(self.getVelocity());
    },
  });

  const refresh = () => {
    anchors = measureSectionAnchors(container);
    ScrollTrigger.refresh();
    syncFromScroll(0);
  };

  const resizeObserver =
    typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver(() => {
          anchors = measureSectionAnchors(container);
          syncFromScroll(0);
        })
      : null;
  resizeObserver?.observe(container);

  // Initial sync at load
  syncFromScroll(0);

  return {
    timeline: tl,
    trigger,
    refresh,
    cleanup: () => {
      resizeObserver?.disconnect();
      trigger.kill();
      tl.kill();
    },
  };
}

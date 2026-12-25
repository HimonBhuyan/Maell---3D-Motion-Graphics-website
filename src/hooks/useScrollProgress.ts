import { useEffect, useState } from 'react';
import type { RefObject } from 'react';
import {
  createInitialCinemaState,
  createMasterScrollTimeline,
} from '../animations/scrollAnimations';
import type { CinemaState } from '../animations/scrollAnimations';

export interface InteractiveScrollStore {
  cinema: CinemaState;
  pointer: { x: number; y: number };
  /** User drag-to-orbit offset in radians (springs smoothly back to 0 on release). */
  dragOrbit: { x: number; y: number };
  isDragging: boolean;
  velocity: number;
  hoveredService: number;
  focusedService: number;
  reducedMotion: boolean;
}

function getInitialReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Shared imperative store read inside R3F useFrame loops (zero per-frame React renders).
 */
export const scrollStore: InteractiveScrollStore = {
  cinema: createInitialCinemaState(),
  pointer: { x: 0, y: 0 },
  dragOrbit: { x: 0, y: 0 },
  isDragging: false,
  velocity: 0,
  hoveredService: -1,
  focusedService: -1,
  reducedMotion: getInitialReducedMotion(),
};

/**
 * Sets the currently hovered service index (-1 when none) for 3D sculpture reactivity.
 */
export function setHoveredService(index: number): void {
  scrollStore.hoveredService = index;
}

/**
 * Syncs the clicked/focused service index (-1 when returning to main scene) for CameraRig & Scene 03.
 */
export function setFocusedServiceStore(index: number): void {
  scrollStore.focusedService = index;
}

/**
 * Wires the master GSAP ScrollTrigger timeline, CSS progress variable, pointer tracking,
 * drag-to-orbit interaction, and reduced-motion listener to `scrollStore`.
 */
export function useScrollProgress(
  containerRef: RefObject<HTMLElement | null>,
  onExitServiceFocusZone?: () => void
): {
  activeScene: number;
  activeProcessStep: number;
  reducedMotion: boolean;
} {
  const [activeScene, setActiveScene] = useState(0);
  const [activeProcessStep, setActiveProcessStep] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(getInitialReducedMotion);

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!mq) return;

    const handleMotionChange = (e: MediaQueryListEvent) => {
      scrollStore.reducedMotion = e.matches;
      setReducedMotion(e.matches);
    };

    scrollStore.reducedMotion = mq.matches;
    mq.addEventListener('change', handleMotionChange);
    return () => mq.removeEventListener('change', handleMotionChange);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    Object.assign(scrollStore.cinema, createInitialCinemaState());
    scrollStore.velocity = 0;
    document.documentElement.style.setProperty('--scroll-progress', '0');

    let lastStep = 0;

    const tl = createMasterScrollTimeline(
      el,
      scrollStore.cinema,
      (sceneIndex) => {
        setActiveScene(sceneIndex);
        if (scrollStore.focusedService !== -1 && (sceneIndex < 1 || sceneIndex > 3)) {
          scrollStore.focusedService = -1;
          onExitServiceFocusZone?.();
        }
      },
      (velocity) => {
        scrollStore.velocity = velocity;
        const p = scrollStore.cinema.progress;
        // Imperatively update CSS progress bar variable without triggering React renders
        document.documentElement.style.setProperty('--scroll-progress', p.toFixed(4));

        // Update discrete active process step (0..4) while inside Scene 07 (0.81..0.93)
        if (p >= 0.8) {
          const step = Math.min(4, Math.max(0, Math.floor(((p - 0.81) / 0.12) * 5)));
          if (step !== lastStep) {
            lastStep = step;
            setActiveProcessStep(step);
          }
        }
      },
      reducedMotion
    );

    let lastClientX = 0;
    let lastClientY = 0;

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || e.button !== 0 || scrollStore.reducedMotion) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest('button, a, input, textarea, select, [role="dialog"]')) return;
      scrollStore.isDragging = true;
      lastClientX = e.clientX;
      lastClientY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      scrollStore.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      scrollStore.pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;

      if (scrollStore.isDragging) {
        const dx = (e.clientX - lastClientX) / window.innerWidth;
        const dy = (e.clientY - lastClientY) / window.innerHeight;
        lastClientX = e.clientX;
        lastClientY = e.clientY;
        scrollStore.dragOrbit.x = Math.max(-1.1, Math.min(1.1, scrollStore.dragOrbit.x + dx * 3.4));
        scrollStore.dragOrbit.y = Math.max(
          -0.65,
          Math.min(0.65, scrollStore.dragOrbit.y + dy * 2.4)
        );
      }
    };

    const onPointerUp = () => {
      scrollStore.isDragging = false;
    };

    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    window.addEventListener('pointercancel', onPointerUp, { passive: true });

    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      tl.scrollTrigger?.kill();
      tl.kill();
    };
  }, [containerRef, reducedMotion, onExitServiceFocusZone]);

  return { activeScene, activeProcessStep, reducedMotion };
}

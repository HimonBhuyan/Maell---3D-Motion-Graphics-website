import { useEffect, useState, useSyncExternalStore } from 'react';
import { isWebGLStageActive, subscribeWebGLStage } from '../animations/storyStageStore';

/**
 * Synchronized sub-second Editorial Opening Curtain:
 * Holds briefly (~600-850ms max) while the lazy Three.js 3D Character & GLSL Hero Velvet
 * shader warm up, then sweeps smoothly upward to unveil the already-rendered Hero in one
 * cinema beat. Automatically bypassed under prefers-reduced-motion.
 */
export function OpeningCurtain({ reducedMotion = false }: { reducedMotion?: boolean }) {
  const webglReady = useSyncExternalStore(subscribeWebGLStage, isWebGLStageActive, () => false);
  const [minPoiseDone, setMinPoiseDone] = useState(reducedMotion);
  const [hardTimeoutDone, setHardTimeoutDone] = useState(reducedMotion);
  const [unmounted, setUnmounted] = useState(reducedMotion);

  const shouldLift = reducedMotion || (minPoiseDone && (webglReady || hardTimeoutDone));

  useEffect(() => {
    if (reducedMotion) return;
    const minTimer = window.setTimeout(() => setMinPoiseDone(true), 520);
    const maxTimer = window.setTimeout(() => setHardTimeoutDone(true), 950);
    return () => {
      window.clearTimeout(minTimer);
      window.clearTimeout(maxTimer);
    };
  }, [reducedMotion]);

  useEffect(() => {
    if (!shouldLift || unmounted) return;
    const doneTimer = window.setTimeout(() => setUnmounted(true), 760);
    return () => window.clearTimeout(doneTimer);
  }, [shouldLift, unmounted]);

  if (unmounted) return null;

  return (
    <div
      aria-hidden={shouldLift}
      className={`fixed inset-0 z-[70] flex flex-col items-center justify-center bg-[#080a08] px-6 transition-transform duration-700 ease-[cubic-bezier(0.76,0,0.24,1)] will-change-transform ${
        shouldLift ? '-translate-y-full pointer-events-none' : 'translate-y-0'
      }`}
    >
      {/* Twin Concentric Brushed-Gold & Emerald Studio Emblem Rings */}
      <div className="relative flex h-24 w-24 items-center justify-center">
        <div className="maello-anim-spin-slow absolute inset-0 rounded-full border border-[#ddb653]/35 border-t-[#f7e29a]" />
        <div className="maello-anim-spin-reverse absolute inset-2.5 rounded-full border border-[#17a967]/30 border-b-[#4be39a]" />
        <span className="font-serif-display text-2xl font-bold tracking-tight text-[#f5f5f0]">
          M
        </span>
      </div>

      <p className="font-serif-display mt-6 text-xl font-bold tracking-wide text-[#f5f5f0]">
        Maello
      </p>
      <p className="mt-1 text-[10px] font-semibold tracking-[0.32em] text-[#ddb653]/85 uppercase">
        Beyond the ordinary
      </p>

      {/* Crisp Sweeping Golden Loading Hairline */}
      <div className="mt-6 h-[2px] w-36 overflow-hidden rounded-full bg-white/10">
        <div
          className={`h-full origin-left bg-gradient-to-r from-[#17a967] via-[#ddb653] to-[#fae49e] transition-transform duration-500 ease-out ${
            shouldLift ? 'scale-x-100' : 'scale-x-75'
          }`}
        />
      </div>
    </div>
  );
}

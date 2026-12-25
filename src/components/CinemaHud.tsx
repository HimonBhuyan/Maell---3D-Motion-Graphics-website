import { useEffect, useRef } from 'react';
import { SCENE_CHAPTERS } from '../animations/scrollAnimations';
import { scrollStore } from '../hooks/useScrollProgress';

interface CinemaHudProps {
  activeScene: number;
}

/**
 * Minimal desktop Cinema Viewfinder HUD anchored at bottom-left, displaying
 * live chapter telemetry, smooth Z-depth readout, and a subtle scroll pulse cue.
 */
export function CinemaHud({ activeScene }: CinemaHudProps) {
  const depthRef = useRef<HTMLSpanElement>(null);
  const current = SCENE_CHAPTERS[activeScene] ?? SCENE_CHAPTERS[0];

  useEffect(() => {
    let rafId = 0;
    const tick = () => {
      if (depthRef.current) {
        const pct = Math.round(scrollStore.cinema.progress * 100);
        depthRef.current.textContent = `${String(pct).padStart(3, '0')}%`;
      }
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed bottom-6 left-6 z-30 hidden items-center gap-4 lg:flex"
    >
      {/* Animated vertical scroll-pulse hairline */}
      <div className="relative h-10 w-[1.5px] overflow-hidden bg-white/15">
        <div className="animate-scroll-pulse absolute inset-x-0 top-0 h-5 bg-gradient-to-b from-transparent via-[#ddb653] to-[#17a967]" />
      </div>

      <div className="flex flex-col gap-0.5">
        <div className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.26em] text-[#ddb653] uppercase">
          <span>{current.num} / 08</span>
          <span className="text-white/30">·</span>
          <span className="text-[#f5f5f0]/85">{current.label}</span>
        </div>
        <div className="flex items-center gap-2 text-[10px] tracking-[0.22em] text-[#8d968d] uppercase">
          <span>Depth</span>
          <span ref={depthRef} className="font-mono text-[#17a967]">
            000%
          </span>
          <span className="text-white/20">|</span>
          <span>{activeScene === 0 ? 'Drag space to orbit' : 'Scroll to navigate'}</span>
        </div>
      </div>
    </div>
  );
}

import { useEffect, useState } from 'react';

interface OpeningCurtainProps {
  ready: boolean;
}

/**
 * Branded obsidian opening curtain with gold Maello emblem, animated concentric rings,
 * and fast reveal once essential WebGL/fonts initialize (with graceful timeout fallback).
 */
export function OpeningCurtain({ ready }: OpeningCurtainProps) {
  const [percent, setPercent] = useState(0);
  const [exiting, setExiting] = useState(false);
  const [dismissed, setDismissed] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  });

  useEffect(() => {
    if (dismissed) return;

    let rafId = 0;
    const start = performance.now();
    const minDuration = 720;

    const tick = (now: number) => {
      const elapsed = now - start;
      const targetCap = ready ? 100 : 88;
      const next = Math.min(targetCap, Math.round((elapsed / minDuration) * 100));
      setPercent(next);

      if (next >= 100 && ready) {
        setExiting(true);
        window.setTimeout(() => setDismissed(true), 680);
        return;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    // Hard fallback so users are never delayed even if WebGL takes longer
    const hardTimeout = window.setTimeout(() => {
      setPercent(100);
      setExiting(true);
      window.setTimeout(() => setDismissed(true), 680);
    }, 1800);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(hardTimeout);
    };
  }, [ready, dismissed]);

  if (dismissed) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading Maello 3D experience"
      className={`fixed inset-0 z-[70] flex flex-col items-center justify-center bg-[#080a08] transition-all duration-700 ease-out ${
        exiting ? 'pointer-events-none -translate-y-full opacity-0' : 'translate-y-0 opacity-100'
      }`}
    >
      <div className="relative flex h-36 w-36 items-center justify-center">
        <svg
          viewBox="0 0 160 160"
          className="absolute inset-0 h-full w-full animate-[spin_9s_linear_infinite]"
          aria-hidden="true"
        >
          <circle
            cx="80"
            cy="80"
            r="70"
            fill="none"
            stroke="#17a967"
            strokeOpacity="0.45"
            strokeWidth="1.2"
            strokeDasharray="110 34"
          />
        </svg>
        <svg
          viewBox="0 0 160 160"
          className="absolute inset-0 h-full w-full animate-[spin_6s_linear_infinite_reverse]"
          aria-hidden="true"
        >
          <circle
            cx="80"
            cy="80"
            r="52"
            fill="none"
            stroke="#ddb653"
            strokeOpacity="0.7"
            strokeWidth="1.4"
            strokeDasharray="88 28"
          />
        </svg>
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[#ddb653] shadow-[0_0_14px_rgba(221,182,83,0.9)]" />
          <span className="font-serif-display text-2xl font-bold tracking-tight text-[#f5f5f0]">
            Maello
          </span>
        </div>
      </div>

      <div className="mt-6 flex flex-col items-center gap-2">
        <div className="h-[2px] w-40 overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full bg-gradient-to-r from-[#17a967] to-[#ddb653] transition-all duration-150"
            style={{ width: `${percent}%` }}
          />
        </div>
        <p className="text-[10px] font-semibold tracking-[0.3em] text-[#ddb653] uppercase">
          Beyond the ordinary · {percent}%
        </p>
      </div>
    </div>
  );
}

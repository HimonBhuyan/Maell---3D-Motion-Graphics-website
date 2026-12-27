import { useEffect, useRef } from 'react';

/**
 * Whisper-thin champagne-gold luxury cursor for desktop fine-pointer devices only.
 * Smooth frame-rate-independent spring lag (60Hz/120Hz/144Hz identical feel), expanding
 * into clean context labels when hovering [data-cursor] elements. Automatically disabled
 * on touch/mobile screens and when prefers-reduced-motion is enabled.
 */
export function LuxuryCursor({ reducedMotion = false }: { reducedMotion?: boolean }) {
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined') return;
    const isDesktopPointer = window.matchMedia?.('(hover: hover) and (pointer: fine)').matches;
    if (!isDesktopPointer) return;

    const ring = ringRef.current;
    const dot = dotRef.current;
    const labelEl = labelRef.current;
    if (!ring || !dot || !labelEl) return;

    let tx = -120;
    let ty = -120;
    let rx = -120;
    let ry = -120;
    let visible = false;
    let activeLabel = '';
    let isInteractive = false;
    let isPressed = false;

    const updateVisual = () => {
      if (!visible) {
        ring.style.opacity = '0';
        dot.style.opacity = '0';
        return;
      }
      ring.style.opacity = '1';
      dot.style.opacity = activeLabel ? '0' : '1';

      if (activeLabel) {
        ring.style.width = '74px';
        ring.style.height = '32px';
        ring.style.borderRadius = '9999px';
        ring.style.backgroundColor = 'rgba(8, 13, 10, 0.88)';
        ring.style.borderColor = 'rgba(221, 182, 83, 0.85)';
        labelEl.textContent = activeLabel;
        labelEl.style.opacity = '1';
      } else if (isInteractive) {
        ring.style.width = isPressed ? '38px' : '46px';
        ring.style.height = isPressed ? '38px' : '46px';
        ring.style.borderRadius = '9999px';
        ring.style.backgroundColor = 'rgba(221, 182, 83, 0.1)';
        ring.style.borderColor = 'rgba(221, 182, 83, 0.8)';
        labelEl.style.opacity = '0';
      } else {
        ring.style.width = isPressed ? '24px' : '32px';
        ring.style.height = isPressed ? '24px' : '32px';
        ring.style.borderRadius = '9999px';
        ring.style.backgroundColor = 'transparent';
        ring.style.borderColor = 'rgba(221, 182, 83, 0.52)';
        labelEl.style.opacity = '0';
      }
    };

    const onMove = (e: MouseEvent) => {
      tx = e.clientX;
      ty = e.clientY;
      if (!visible) {
        visible = true;
        rx = tx;
        ry = ty;
      }

      const target = e.target as HTMLElement | null;
      const cursorEl = target?.closest<HTMLElement>('[data-cursor]');
      const nextLabel = cursorEl?.dataset.cursor ?? '';
      const interactiveEl = target?.closest('a, button, input, select, textarea, [role="button"]');
      const nextInteractive = Boolean(interactiveEl);

      if (nextLabel !== activeLabel || nextInteractive !== isInteractive) {
        activeLabel = nextLabel;
        isInteractive = nextInteractive;
        updateVisual();
      } else {
        ring.style.opacity = '1';
        dot.style.opacity = activeLabel ? '0' : '1';
      }
    };

    const onLeave = () => {
      visible = false;
      updateVisual();
    };

    const onDown = () => {
      isPressed = true;
      updateVisual();
    };

    const onUp = () => {
      isPressed = false;
      updateVisual();
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    window.addEventListener('mousedown', onDown);
    window.addEventListener('mouseup', onUp);

    let rafId = 0;
    let prevTime = performance.now();

    const loop = (now: number) => {
      rafId = window.requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - prevTime) / 1000);
      prevTime = now;

      if (!visible) return;
      // Frame-rate-independent exponential spring damping (identical on 60Hz, 120Hz & 144Hz!)
      const alpha = 1 - Math.exp(-15 * dt);
      rx += (tx - rx) * alpha;
      ry += (ty - ry) * alpha;

      ring.style.transform = `translate3d(${rx.toFixed(1)}px, ${ry.toFixed(1)}px, 0) translate(-50%, -50%)`;
      dot.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) translate(-50%, -50%)`;
    };

    rafId = window.requestAnimationFrame(loop);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('mouseup', onUp);
    };
  }, [reducedMotion]);

  if (reducedMotion) return null;

  return (
    <>
      <div
        ref={ringRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[65] hidden items-center justify-center border backdrop-blur-sm transition-[width,height,background-color,border-color,opacity] duration-200 ease-out will-change-transform md:flex"
        style={{ width: '32px', height: '32px', opacity: 0, borderRadius: '9999px' }}
      >
        <span
          ref={labelRef}
          className="font-mono text-[9px] font-bold tracking-[0.2em] text-[#f7e29a] uppercase transition-opacity duration-150"
          style={{ opacity: 0 }}
        />
      </div>
      <div
        ref={dotRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[65] hidden h-1.5 w-1.5 rounded-full bg-[#ddb653] shadow-[0_0_8px_rgba(221,182,83,0.8)] transition-opacity duration-150 will-change-transform md:block"
        style={{ opacity: 0 }}
      />
    </>
  );
}

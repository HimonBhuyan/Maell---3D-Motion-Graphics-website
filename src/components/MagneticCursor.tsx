import { useEffect, useRef, useState } from 'react';

function shouldEnableCursor(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  return isFinePointer && !reducedMotion;
}

/**
 * Desktop-only luxury thin gold ring cursor with smooth rAF following and
 * context labels (EXPLORE, INSPECT, BOOK). Automatically disabled on touch
 * devices and under prefers-reduced-motion.
 */
export function MagneticCursor() {
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const [enabled] = useState(shouldEnableCursor);

  useEffect(() => {
    if (!enabled) return;

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let ringX = mouseX;
    let ringY = mouseY;
    let visible = false;
    let currentLabel = '';
    let rafId = 0;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      mouseX = e.clientX;
      mouseY = e.clientY;
      visible = true;

      const target = e.target as HTMLElement | null;
      const tagged = target?.closest<HTMLElement>('[data-cursor]');
      const nextLabel = tagged?.dataset.cursor ?? '';

      if (nextLabel !== currentLabel) {
        currentLabel = nextLabel;
        if (labelRef.current) {
          labelRef.current.textContent = nextLabel;
        }
        if (ringRef.current) {
          ringRef.current.dataset.expanded = nextLabel ? 'true' : 'false';
        }
      }
    };

    const onLeave = () => {
      visible = false;
    };

    const animate = () => {
      ringX += (mouseX - ringX) * 0.16;
      ringY += (mouseY - ringY) * 0.16;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;
        dotRef.current.style.opacity = visible ? '1' : '0';
      }

      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;
        ringRef.current.style.opacity = visible ? '1' : '0';
      }

      rafId = window.requestAnimationFrame(animate);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('mouseleave', onLeave);
      window.cancelAnimationFrame(rafId);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[65] hidden lg:block">
      <div
        ref={dotRef}
        style={{ opacity: 0 }}
        className="fixed top-0 left-0 h-1.5 w-1.5 rounded-full bg-[#ddb653] transition-opacity duration-200"
      />
      <div
        ref={ringRef}
        data-expanded="false"
        style={{ opacity: 0 }}
        className="fixed top-0 left-0 flex h-9 w-9 items-center justify-center rounded-full border border-[#ddb653]/75 bg-[#080a08]/10 transition-[width,height,background-color,border-color,opacity] duration-200 data-[expanded=true]:h-16 data-[expanded=true]:w-16 data-[expanded=true]:border-[#ddb653] data-[expanded=true]:bg-[#080a08]/75 data-[expanded=true]:backdrop-blur-sm"
      >
        <span
          ref={labelRef}
          className="text-[9px] font-bold tracking-[0.2em] text-[#ddb653] uppercase"
        />
      </div>
    </div>
  );
}

import { useEffect, useId, useRef, useSyncExternalStore } from 'react';
import type { MouseEvent, ReactNode } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  cartAnchors,
  characterAnchors,
  companionFlightState,
  isWebGLStageActive,
  pencilAnchors,
  scrollMotionState,
  subscribeWebGLStage,
  triggerCartLockFoley,
  triggerCharacterCelebrate,
  triggerCompanionCelebrate,
  triggerPencilWhisperFoley,
} from '../animations/storyStageStore';
import type {
  CartCargoVariant,
  CharacterAnchorState,
  CharacterStageMode,
} from '../animations/storyStageStore';

gsap.registerPlugin(ScrollTrigger);

export type { CartCargoVariant, CharacterStageMode };

function useWebGLReady(reducedMotion: boolean): boolean {
  const active = useSyncExternalStore(subscribeWebGLStage, isWebGLStageActive, () => false);
  return !reducedMotion && active;
}

/**
 * Multi-layer Apple-TV-style 3D perspective card wrapper:
 * - Smooth cursor-tracked ±6° 3D tilt (`preserve-3d`).
 * - Dynamic metallic specular glass glare gliding across the surface.
 * - True Z-depth separation via `.maello-tilt-inner .maello-photo-overlay { transform: translateZ(26px) }`.
 */
export function Tilt3DCard({
  children,
  className = '',
  maxTilt = 6,
}: {
  children: ReactNode;
  className?: string;
  maxTilt?: number;
}) {
  const innerRef = useRef<HTMLDivElement>(null);

  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = innerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const nx = px * 2 - 1;
    const ny = py * 2 - 1;
    el.style.setProperty('--rx', `${(-ny * maxTilt).toFixed(2)}deg`);
    el.style.setProperty('--ry', `${(nx * maxTilt).toFixed(2)}deg`);
    el.style.setProperty('--gx', `${(px * 100).toFixed(1)}%`);
    el.style.setProperty('--gy', `${(py * 100).toFixed(1)}%`);
    el.style.setProperty('--glare-op', '1');
  };

  const onLeave = () => {
    const el = innerRef.current;
    if (!el) return;
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
    el.style.setProperty('--glare-op', '0');
  };

  return (
    <div
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      className={className}
      style={{ perspective: '1100px' }}
    >
      <div
        ref={innerRef}
        className="maello-subtle-tilt maello-tilt-inner relative h-full w-full"
        style={{
          transformStyle: 'preserve-3d',
          transform: 'rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg))',
        }}
      >
        {children}
        {/* Dynamic Cursor-Tracked Specular Glass Glare Overlay */}
        <div
          aria-hidden="true"
          className="maello-tilt-glare pointer-events-none absolute inset-0 z-20 rounded-3xl"
        />
      </div>
    </div>
  );
}

/**
 * Scroll-driven 3D PBR Hexagonal Brushed-Gold Maello Pencil (with instant SVG fallback)
 * that glides left-to-right on scroll down, rolling along its faceted gold barrel while
 * drawing a luminous golden calligraphy stroke and unveiling the copy behind its nib.
 */
export function PencilWriteFlow({
  handwrittenText,
  className = '',
  reducedMotion = false,
}: {
  handwrittenText: string;
  className?: string;
  reducedMotion?: boolean;
}) {
  const uid = useId().replace(/:/g, '');
  const inkGradId = `pencilInkGrad-${uid}`;
  const bodyTopId = `pencilBodyTop-${uid}`;
  const woodGradId = `pencilWood-${uid}`;
  const collarGradId = `pencilCollar-${uid}`;

  const webglReady = useWebGLReady(reducedMotion);
  const containerRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const pencilRef = useRef<HTMLDivElement>(null);
  const nibMarkerRef = useRef<HTMLDivElement>(null);
  const sparkRef = useRef<HTMLDivElement>(null);
  const textClipRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const path = pathRef.current;
    const pencil = pencilRef.current;
    const nibMarker = nibMarkerRef.current;
    const spark = sparkRef.current;
    const textClip = textClipRef.current;
    if (!container || !path || !pencil || !nibMarker || !spark || !textClip) return;

    const length = path.getTotalLength();

    if (reducedMotion) {
      path.style.strokeDasharray = `${length}`;
      path.style.strokeDashoffset = '0';
      textClip.style.clipPath = 'inset(0 0% 0 0)';
      pencil.style.opacity = '0';
      spark.style.opacity = '0';
      return;
    }

    path.style.strokeDasharray = `${length}`;
    path.style.strokeDashoffset = `${length}`;
    textClip.style.clipPath = 'inset(0 100% 0 0)';

    const anchorKey = `pencil-${uid}`;
    const proxy = { p: 0 };
    let prevP = 0;

    const update = () => {
      const p = proxy.p;
      const delta = Math.abs(p - prevP);
      prevP = p;

      path.style.strokeDashoffset = `${length * (1 - p)}`;
      textClip.style.clipPath = `inset(0 ${((1 - p) * 100).toFixed(2)}% 0 0)`;

      const pt = path.getPointAtLength(length * p);
      const xPct = (pt.x / 600) * 100;
      const yPx = (pt.y / 44) * 40;
      const nibWiggle = Math.sin(p * Math.PI * 12) * 5;
      const liftOut = p > 0.93 ? (p - 0.93) / 0.07 : 0;
      const deg = -32 + nibWiggle + liftOut * 14;
      const opacity = Math.min(1, p * 7) * (1 - liftOut * 0.28);
      const scale = 1 - liftOut * 0.08;

      pencil.style.left = `${xPct.toFixed(2)}%`;
      pencil.style.transform = `translate(-2px, ${(yPx - 24 - liftOut * 18).toFixed(1)}px) rotate(${deg.toFixed(1)}deg) scale(${scale.toFixed(2)})`;
      pencil.style.opacity = `${opacity.toFixed(3)}`;

      nibMarker.style.left = `${xPct.toFixed(2)}%`;
      nibMarker.style.top = `${(yPx - liftOut * 16).toFixed(1)}px`;

      spark.style.left = `${xPct.toFixed(2)}%`;
      spark.style.top = `${yPx.toFixed(1)}px`;
      spark.style.opacity = `${(Math.min(1, p * 10) * (1 - liftOut)).toFixed(3)}`;

      const isWriting = p > 0.01 && p < 0.985;
      pencilAnchors.set(anchorKey, {
        id: anchorKey,
        nibEl: nibMarker,
        angleRad: (deg * Math.PI) / 180,
        rollRad: p * Math.PI * 6,
        scale,
        sparkIntensity: isWriting ? Math.min(1, 0.35 + delta * 35) : 0,
        opacity,
        active: p > 0.01 && p < 0.995,
      });

      if (isWriting && delta > 0.002) {
        triggerPencilWhisperFoley(delta);
      }
    };

    update();

    const tween = gsap.to(proxy, {
      p: 1,
      ease: 'none',
      onUpdate: update,
      scrollTrigger: {
        trigger: container,
        start: 'top 86%',
        end: 'top 26%',
        scrub: 0.65,
        invalidateOnRefresh: true,
      },
    });

    return () => {
      pencilAnchors.delete(anchorKey);
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, [reducedMotion, uid]);

  return (
    <div ref={containerRef} className={`relative select-none ${className}`}>
      <div ref={textClipRef} className="pb-2">
        <p className="font-serif-display text-base font-semibold tracking-wide text-[#ddb653] italic sm:text-lg">
          {handwrittenText}
        </p>
      </div>

      <div className="relative h-10 w-full max-w-2xl">
        <svg
          viewBox="0 0 600 44"
          preserveAspectRatio="none"
          className="h-full w-full overflow-visible"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={inkGradId} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#17a967" />
              <stop offset="45%" stopColor="#ddb653" />
              <stop offset="100%" stopColor="#f7e29a" />
            </linearGradient>
          </defs>
          <path
            d="M 4 24 C 95 10, 175 36, 275 21 C 375 6, 470 34, 594 18"
            fill="none"
            stroke="rgba(221,182,83,0.16)"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            ref={pathRef}
            d="M 4 24 C 95 10, 175 36, 275 21 C 375 6, 470 34, 594 18"
            fill="none"
            stroke={`url(#${inkGradId})`}
            strokeWidth="3.2"
            strokeLinecap="round"
          />
        </svg>

        {/* 1×1 Nib Anchor Tracked Live by the 3D WebGL PBR Pencil Renderer */}
        <div
          ref={nibMarkerRef}
          aria-hidden="true"
          className="pointer-events-none absolute h-px w-px"
          style={{ left: '0%', top: '22px' }}
        />

        {/* Golden Contact Spark Glowing Right Beneath the Graphite Nib */}
        <div
          ref={sparkRef}
          aria-hidden="true"
          className="pointer-events-none absolute z-10 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#f8e49e] shadow-[0_0_16px_5px_rgba(221,182,83,0.85)]"
          style={{ opacity: 0 }}
        />

        {/* SVG Fallback Pencil (Smoothly Hidden When Live 3D WebGL PBR Pencil Is Active) */}
        <div
          ref={pencilRef}
          aria-hidden="true"
          className={`pointer-events-none absolute top-0 left-0 z-20 will-change-transform ${
            webglReady ? 'invisible' : ''
          }`}
          style={{ opacity: 0, transformOrigin: '2px 50%' }}
        >
          <svg
            viewBox="0 0 180 48"
            className="h-12 w-44 drop-shadow-[0_14px_18px_rgba(0,0,0,0.68)] sm:w-48"
          >
            <defs>
              <linearGradient id={bodyTopId} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#fff1b8" />
                <stop offset="46%" stopColor="#ddb653" />
                <stop offset="100%" stopColor="#7a5410" />
              </linearGradient>
              <linearGradient id={woodGradId} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#f5dfb9" />
                <stop offset="100%" stopColor="#a77238" />
              </linearGradient>
              <linearGradient id={collarGradId} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#4be39a" />
                <stop offset="55%" stopColor="#17a967" />
                <stop offset="100%" stopColor="#083d25" />
              </linearGradient>
            </defs>
            <polygon points="1,24 16,18 16,30" fill="#18201b" />
            <polygon points="16,18 42,10 42,38 16,30" fill={`url(#${woodGradId})`} />
            <rect x="42" y="10" width="102" height="28" rx="1.5" fill={`url(#${bodyTopId})`} />
            <rect x="42" y="10" width="102" height="8" fill="#fff7d6" fillOpacity="0.48" />
            <rect x="42" y="30" width="102" height="8" fill="#463007" fillOpacity="0.45" />
            <rect x="144" y="9" width="17" height="30" rx="2" fill={`url(#${collarGradId})`} />
            <rect x="161" y="11" width="16" height="26" rx="6" fill="#18201b" />
          </svg>
        </div>
      </div>
    </div>
  );
}

/**
 * 3D Pencil Pop-Up Choreography for "How We Work" (#process):
 * As the visitor scrolls down, the real 3D Brushed-Gold Maello Pencil sweeps across a
 * full-width glowing golden ribbon spanning all 5 process steps, physically flipping each
 * step card upright in 3D (rotateX 54° -> 0°) the exact moment the nib passes over it!
 */
export function ProcessPencilStage({
  steps,
  reducedMotion = false,
  onCardMouseMove,
}: {
  steps: ReadonlyArray<{ num: string; title: string; desc: string }>;
  reducedMotion?: boolean;
  onCardMouseMove: (e: MouseEvent<HTMLElement>) => void;
}) {
  const uid = useId().replace(/:/g, '');
  const ribbonGradId = `processRibbon-${uid}`;
  const webglReady = useWebGLReady(reducedMotion);

  const stageRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const nibMarkerRef = useRef<HTMLDivElement>(null);
  const sparkRef = useRef<HTMLDivElement>(null);
  const svgPencilRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const dotRefs = useRef<Array<HTMLSpanElement | null>>([]);

  useEffect(() => {
    const stage = stageRef.current;
    const path = pathRef.current;
    const nibMarker = nibMarkerRef.current;
    const spark = sparkRef.current;
    const svgPencil = svgPencilRef.current;
    if (!stage || !path || !nibMarker || !spark || !svgPencil) return;

    const length = path.getTotalLength();

    if (reducedMotion) {
      path.style.strokeDasharray = `${length}`;
      path.style.strokeDashoffset = '0';
      spark.style.opacity = '0';
      svgPencil.style.opacity = '0';
      cardRefs.current.forEach((card) => {
        if (!card) return;
        card.style.transform = 'none';
        card.style.opacity = '1';
      });
      return;
    }

    path.style.strokeDasharray = `${length}`;
    path.style.strokeDashoffset = `${length}`;

    const anchorKey = `process-pencil-${uid}`;
    const proxy = { p: 0 };
    let prevP = 0;

    const update = () => {
      const p = proxy.p;
      const delta = Math.abs(p - prevP);
      prevP = p;

      path.style.strokeDashoffset = `${length * (1 - p)}`;

      const pt = path.getPointAtLength(length * p);
      const xPct = (pt.x / 1000) * 100;
      const yPx = (pt.y / 54) * 48;
      const wiggle = Math.sin(p * Math.PI * 16) * 4.5;
      const liftOut = p > 0.94 ? (p - 0.94) / 0.06 : 0;
      const deg = -30 + wiggle + liftOut * 14;
      const opacity = Math.min(1, p * 9) * (1 - liftOut * 0.45);
      const scale = 1.08 - liftOut * 0.1;

      nibMarker.style.left = `${xPct.toFixed(2)}%`;
      nibMarker.style.top = `${(yPx - liftOut * 16).toFixed(1)}px`;

      spark.style.left = `${xPct.toFixed(2)}%`;
      spark.style.top = `${yPx.toFixed(1)}px`;
      spark.style.opacity = `${(Math.min(1, p * 10) * (1 - liftOut)).toFixed(3)}`;

      svgPencil.style.left = `${xPct.toFixed(2)}%`;
      svgPencil.style.transform = `translate(-2px, ${(yPx - 24 - liftOut * 16).toFixed(1)}px) rotate(${deg.toFixed(1)}deg) scale(${scale.toFixed(2)})`;
      svgPencil.style.opacity = `${opacity.toFixed(3)}`;

      // Pop each of the 5 process cards upright in 3D the exact moment the pencil tip passes!
      const count = steps.length;
      for (let i = 0; i < count; i++) {
        const card = cardRefs.current[i];
        const dot = dotRefs.current[i];
        const triggerAt = 0.04 + (i / count) * 0.82;
        const localT = Math.max(0, Math.min(1, (p - triggerAt) / 0.22));
        const eased = 1 - Math.pow(1 - localT, 3);

        if (card) {
          const rx = (1 - eased) * 56;
          const ty = (1 - eased) * 32;
          const sc = 0.9 + eased * 0.1;
          card.style.transform =
            eased >= 0.998
              ? 'none'
              : `perspective(1100px) translate3d(0, ${ty.toFixed(1)}px, 0) rotateX(${rx.toFixed(1)}deg) scale(${sc.toFixed(3)})`;
          card.style.opacity = `${(0.24 + eased * 0.76).toFixed(3)}`;
          card.style.borderColor = localT > 0.15 && localT < 0.95 ? 'rgba(221, 182, 83, 0.78)' : '';
        }
        if (dot) {
          dot.style.transform = `scale(${(0.5 + eased * 0.65).toFixed(2)})`;
          dot.style.opacity = `${(0.25 + eased * 0.75).toFixed(2)}`;
        }
      }

      const isWriting = p > 0.01 && p < 0.985;
      pencilAnchors.set(anchorKey, {
        id: anchorKey,
        nibEl: nibMarker,
        angleRad: (deg * Math.PI) / 180,
        rollRad: p * Math.PI * 10,
        scale,
        sparkIntensity: isWriting ? Math.min(1, 0.4 + delta * 40) : 0,
        opacity,
        active: p > 0.01 && p < 0.995,
      });

      if (isWriting && delta > 0.002) {
        triggerPencilWhisperFoley(delta);
      }
    };

    const mm = gsap.matchMedia();

    // Desktop (>= 1024px): Pencil sweeps full ribbon and flips all 5 cards sequentially in 3D
    mm.add('(min-width: 1024px)', () => {
      update();
      const tween = gsap.to(proxy, {
        p: 1,
        ease: 'none',
        onUpdate: update,
        scrollTrigger: {
          trigger: stage,
          start: 'top 84%',
          end: 'top 24%',
          scrub: 0.7,
          invalidateOnRefresh: true,
        },
      });
      return () => {
        tween.scrollTrigger?.kill();
        tween.kill();
      };
    });

    // Mobile/Tablet (< 1024px): 3D Pencil draws top ribbon AND each stacked card flips upright in 3D as it enters view
    mm.add('(max-width: 1023px)', () => {
      const mobileCleanups: Array<() => void> = [];

      const updateRibbonOnly = () => {
        const p = proxy.p;
        const delta = Math.abs(p - prevP);
        prevP = p;

        path.style.strokeDashoffset = `${length * (1 - p)}`;

        const pt = path.getPointAtLength(length * p);
        const xPct = (pt.x / 1000) * 100;
        const yPx = (pt.y / 54) * 48;
        const wiggle = Math.sin(p * Math.PI * 16) * 4.5;
        const liftOut = p > 0.94 ? (p - 0.94) / 0.06 : 0;
        const deg = -30 + wiggle + liftOut * 14;
        const opacity = Math.min(1, p * 9) * (1 - liftOut * 0.45);
        const scale = 1.0 - liftOut * 0.1;

        nibMarker.style.left = `${xPct.toFixed(2)}%`;
        nibMarker.style.top = `${(yPx - liftOut * 16).toFixed(1)}px`;

        spark.style.left = `${xPct.toFixed(2)}%`;
        spark.style.top = `${yPx.toFixed(1)}px`;
        spark.style.opacity = `${(Math.min(1, p * 10) * (1 - liftOut)).toFixed(3)}`;

        svgPencil.style.left = `${xPct.toFixed(2)}%`;
        svgPencil.style.transform = `translate(-2px, ${(yPx - 24 - liftOut * 16).toFixed(1)}px) rotate(${deg.toFixed(1)}deg) scale(${scale.toFixed(2)})`;
        svgPencil.style.opacity = `${opacity.toFixed(3)}`;

        const isWriting = p > 0.01 && p < 0.985;
        pencilAnchors.set(anchorKey, {
          id: anchorKey,
          nibEl: nibMarker,
          angleRad: (deg * Math.PI) / 180,
          rollRad: p * Math.PI * 10,
          scale,
          sparkIntensity: isWriting ? Math.min(1, 0.4 + delta * 40) : 0,
          opacity,
          active: p > 0.01 && p < 0.995,
        });

        if (isWriting && delta > 0.002) {
          triggerPencilWhisperFoley(delta);
        }
      };

      updateRibbonOnly();
      const ribbonTween = gsap.to(proxy, {
        p: 1,
        ease: 'none',
        onUpdate: updateRibbonOnly,
        scrollTrigger: {
          trigger: stage,
          start: 'top 90%',
          end: 'top 32%',
          scrub: 0.55,
          invalidateOnRefresh: true,
        },
      });
      mobileCleanups.push(() => {
        ribbonTween.scrollTrigger?.kill();
        ribbonTween.kill();
      });

      cardRefs.current.forEach((card, i) => {
        if (!card) return;
        const dot = dotRefs.current[i];
        const cardProxy = { t: 0 };
        const syncCard = () => {
          const eased = 1 - Math.pow(1 - cardProxy.t, 3);
          const rx = (1 - eased) * 44;
          const ty = (1 - eased) * 28;
          const sc = 0.92 + eased * 0.08;
          card.style.transform =
            eased >= 0.998
              ? 'none'
              : `perspective(1000px) translate3d(0, ${ty.toFixed(1)}px, 0) rotateX(${rx.toFixed(1)}deg) scale(${sc.toFixed(3)})`;
          card.style.opacity = `${(0.28 + eased * 0.72).toFixed(3)}`;
          card.style.borderColor =
            cardProxy.t > 0.15 && cardProxy.t < 0.95 ? 'rgba(221, 182, 83, 0.72)' : '';
          if (dot) {
            dot.style.transform = `scale(${(0.55 + eased * 0.6).toFixed(2)})`;
            dot.style.opacity = `${(0.3 + eased * 0.7).toFixed(2)}`;
          }
        };
        syncCard();
        const ct = gsap.to(cardProxy, {
          t: 1,
          ease: 'none',
          onUpdate: syncCard,
          scrollTrigger: {
            trigger: card,
            start: 'top 94%',
            end: 'top 56%',
            scrub: 0.45,
            invalidateOnRefresh: true,
          },
        });
        mobileCleanups.push(() => {
          ct.scrollTrigger?.kill();
          ct.kill();
        });
      });

      return () => {
        mobileCleanups.forEach((fn) => fn());
      };
    });

    return () => {
      pencilAnchors.delete(anchorKey);
      mm.revert();
    };
  }, [reducedMotion, steps.length, uid]);

  return (
    <div ref={stageRef} className="mt-10">
      {/* Full-Width Glowing Process Ribbon Swept by the Real 3D Brushed-Gold Maello Pencil */}
      <div className="relative mx-auto mb-5 h-12 w-full">
        <svg
          viewBox="0 0 1000 54"
          preserveAspectRatio="none"
          className="h-full w-full overflow-visible"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={ribbonGradId} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#17a967" />
              <stop offset="50%" stopColor="#ddb653" />
              <stop offset="100%" stopColor="#fae49e" />
            </linearGradient>
          </defs>
          <path
            d="M 10 30 C 180 10, 310 46, 500 26 C 690 8, 820 44, 990 24"
            fill="none"
            stroke="rgba(221,182,83,0.16)"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            ref={pathRef}
            d="M 10 30 C 180 10, 310 46, 500 26 C 690 8, 820 44, 990 24"
            fill="none"
            stroke={`url(#${ribbonGradId})`}
            strokeWidth="3.6"
            strokeLinecap="round"
          />
        </svg>

        {/* Live 1×1 Nib Anchor for Real 3D WebGL Pencil */}
        <div
          ref={nibMarkerRef}
          aria-hidden="true"
          className="pointer-events-none absolute h-px w-px"
          style={{ left: '1%', top: '26px' }}
        />

        <div
          ref={sparkRef}
          aria-hidden="true"
          className="pointer-events-none absolute z-10 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#fae49e] shadow-[0_0_18px_6px_rgba(221,182,83,0.88)]"
          style={{ opacity: 0 }}
        />

        {/* SVG Fallback Pencil when WebGL is loading or unavailable */}
        <div
          ref={svgPencilRef}
          aria-hidden="true"
          className={`pointer-events-none absolute top-0 left-0 z-20 will-change-transform ${
            webglReady ? 'invisible' : ''
          }`}
          style={{ opacity: 0, transformOrigin: '2px 50%' }}
        >
          <svg
            viewBox="0 0 180 48"
            className="h-12 w-44 drop-shadow-[0_14px_18px_rgba(0,0,0,0.68)]"
          >
            <polygon points="1,24 16,18 16,30" fill="#18201b" />
            <polygon points="16,18 42,10 42,38 16,30" fill="#d8a872" />
            <rect x="42" y="10" width="102" height="28" rx="1.5" fill="#ddb653" />
            <rect x="144" y="9" width="17" height="30" rx="2" fill="#17a967" />
            <rect x="161" y="11" width="16" height="26" rx="6" fill="#18201b" />
          </svg>
        </div>
      </div>

      {/* 5 Process Step Cards Flipping Upright in 3D as the Pencil Nib Passes Each One */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {steps.map((step, idx) => (
          <div
            key={step.num}
            ref={(el) => {
              cardRefs.current[idx] = el;
            }}
            onMouseMove={onCardMouseMove}
            className="maello-glass-panel flex flex-col justify-between rounded-3xl p-6 transition-colors duration-300 will-change-transform"
            style={{ transformOrigin: '50% 100%' }}
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="font-serif-display text-2xl font-bold text-[#ddb653]">
                  {step.num}
                </span>
                <span
                  ref={(el) => {
                    dotRefs.current[idx] = el;
                  }}
                  aria-hidden="true"
                  className="h-2.5 w-2.5 rounded-full bg-[#17a967] shadow-[0_0_12px_#17a967]"
                />
              </div>
              <div className="my-4 h-px w-full bg-gradient-to-r from-[#ddb653]/55 via-[#17a967]/35 to-transparent" />
              <h3 className="text-base font-bold text-[#f5f5f0]">{step.title}</h3>
              <p className="mt-2 text-xs leading-relaxed text-[#b8bfb8]">{step.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Fallback 2D Cart Cargo Illustration (rendered only when WebGL is loading/unavailable).
 */
function FallbackCartSvg({
  goldId,
  emeraldId,
  darkDeckId,
  wheelLRef,
  wheelRRef,
}: {
  goldId: string;
  emeraldId: string;
  darkDeckId: string;
  wheelLRef: React.RefObject<SVGGElement | null>;
  wheelRRef: React.RefObject<SVGGElement | null>;
}) {
  return (
    <svg viewBox="0 0 360 185" className="h-full w-full drop-shadow-[0_22px_28px_rgba(0,0,0,0.75)]">
      <defs>
        <linearGradient id={goldId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fff2be" />
          <stop offset="48%" stopColor="#ddb653" />
          <stop offset="100%" stopColor="#896012" />
        </linearGradient>
        <linearGradient id={emeraldId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#2de08b" />
          <stop offset="100%" stopColor="#093c24" />
        </linearGradient>
        <linearGradient id={darkDeckId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#1d2822" />
          <stop offset="100%" stopColor="#0a0e0c" />
        </linearGradient>
      </defs>
      <ellipse cx="182" cy="176" rx="126" ry="7" fill="#000000" fillOpacity="0.48" />
      <rect
        x="88"
        y="24"
        width="160"
        height="84"
        rx="10"
        fill={`url(#${darkDeckId})`}
        stroke={`url(#${goldId})`}
        strokeWidth="2.5"
      />
      <path
        d="M 24 44 L 46 44 L 62 122 L 288 122 L 308 66 L 52 66"
        fill="rgba(17, 59, 41, 0.28)"
        stroke={`url(#${goldId})`}
        strokeWidth="5.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M 42 114 L 304 114 L 312 132 L 298 144 L 50 144 L 36 130 Z"
        fill={`url(#${darkDeckId})`}
        stroke={`url(#${goldId})`}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <rect x="86" y="136" width="184" height="4" rx="2" fill="#17a967" />
      <circle
        cx="22"
        cy="128"
        r="8.5"
        fill="#0d120f"
        stroke={`url(#${goldId})`}
        strokeWidth="3.5"
      />
      <g ref={wheelLRef} style={{ transformOrigin: '96px 146px' }}>
        <circle
          cx="96"
          cy="146"
          r="29"
          fill="#111613"
          stroke="#29332d"
          strokeWidth="6"
          strokeDasharray="9 5"
        />
        <circle
          cx="96"
          cy="146"
          r="22"
          fill="#0a0e0c"
          stroke={`url(#${goldId})`}
          strokeWidth="4.5"
        />
        <line x1="96" y1="125" x2="96" y2="167" stroke="#ddb653" strokeWidth="3" />
        <line x1="75" y1="146" x2="117" y2="146" stroke="#ddb653" strokeWidth="3" />
        <circle cx="96" cy="146" r="7.5" fill={`url(#${emeraldId})`} />
      </g>
      <g ref={wheelRRef} style={{ transformOrigin: '258px 146px' }}>
        <circle
          cx="258"
          cy="146"
          r="29"
          fill="#111613"
          stroke="#29332d"
          strokeWidth="6"
          strokeDasharray="9 5"
        />
        <circle
          cx="258"
          cy="146"
          r="22"
          fill="#0a0e0c"
          stroke={`url(#${goldId})`}
          strokeWidth="4.5"
        />
        <line x1="258" y1="125" x2="258" y2="167" stroke="#ddb653" strokeWidth="3" />
        <line x1="237" y1="146" x2="279" y2="146" stroke="#ddb653" strokeWidth="3" />
        <circle cx="258" cy="146" r="7.5" fill={`url(#${emeraldId})`} />
      </g>
    </svg>
  );
}

/**
 * Full-Combo In-Body 3D PBR Scroll-Down Cart Pull:
 * - Zero top header track: the REAL 3D PBR Maello Tow-Cart drives directly across the
 *   section body on the exact same horizontal level as the content.
 * - Starts 100% EMPTY (both cart & content sit completely off-screen).
 * - Feeds live Lenis scroll velocity into cart pitch, 3D cargo sway, rear-tire 3D golden
 *   sparks, dynamic perspective yaw, and staggered "train-car" momentum across `[data-cart-stagger]`
 *   children before locking cleanly at 0px and triggering a subtle brass lock chime (if unmuted).
 * - Optional `stickyShowcase`: adds a silky desktop CSS sticky runway so signature sections
 *   hold calmly in view while the 3D cart completes its full cross-screen haul.
 */
export function CartPullTrack({
  label,
  direction = 'right-to-left',
  variant = 'services',
  maxWidth = '7xl',
  scrollEnd = 'top 14%',
  stickyShowcase = false,
  reducedMotion = false,
  children,
}: {
  label: string;
  direction?: 'left-to-right' | 'right-to-left';
  variant?: CartCargoVariant;
  maxWidth?: '7xl' | '5xl';
  scrollEnd?: string;
  stickyShowcase?: boolean;
  reducedMotion?: boolean;
  children: ReactNode;
}) {
  const uid = useId().replace(/:/g, '');
  const cartGoldId = `cartGold-${uid}`;
  const cartEmeraldId = `cartEmerald-${uid}`;
  const cartDeckId = `cartDeck-${uid}`;
  const cableGradId = `cartCable-${uid}`;

  const webglReady = useWebGLReady(reducedMotion);
  const runwayRef = useRef<HTMLDivElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const bodyRailRef = useRef<HTMLDivElement>(null);
  const towTrailRef = useRef<HTMLDivElement>(null);
  const cartRef = useRef<HTMLDivElement>(null);
  const wheelLRef = useRef<SVGGElement>(null);
  const wheelRRef = useRef<SVGGElement>(null);
  const emptyHintRef = useRef<HTMLDivElement>(null);
  const cableSvgRef = useRef<SVGSVGElement>(null);
  const cableGlowRef = useRef<SVGPathElement>(null);
  const cablePathRef = useRef<SVGPathElement>(null);
  const cableBraidRef = useRef<SVGPathElement>(null);
  const cartHitchDotRef = useRef<SVGCircleElement>(null);
  const cargoHitchDotRef = useRef<SVGCircleElement>(null);
  const sideClampRef = useRef<HTMLDivElement>(null);
  const cargoRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const runway = runwayRef.current;
    const wrap = wrapRef.current;
    const bodyRail = bodyRailRef.current;
    const towTrail = towTrailRef.current;
    const cart = cartRef.current;
    const cargo = cargoRef.current;
    const sideClamp = sideClampRef.current;
    if (!runway || !wrap || !bodyRail || !towTrail || !cart || !cargo || !sideClamp) return;

    if (reducedMotion) {
      cargo.style.transform = 'none';
      cargo.style.opacity = '1';
      return;
    }

    const isLTR = direction === 'left-to-right';
    const maxWpx = maxWidth === '5xl' ? 1024 : 1280;
    const anchorKey = `cart-${uid}`;
    const staggerEls = Array.from(cargo.querySelectorAll<HTMLElement>('[data-cart-stagger]'));
    const proxy = { p: 0 };
    let wasLocked = false;

    const update = () => {
      const p = proxy.p;
      const W = Math.max(320, wrap.clientWidth);
      const wrapH = Math.max(280, wrap.clientHeight);
      const isNarrow = W < 640;

      const cartW = cart.offsetWidth || (isNarrow ? 200 : 342);
      const cartH = cart.offsetHeight || cartW * 0.515;
      const rearOffset = 0.438 * cartW;
      const towBarLen = isNarrow ? 34 : 74;

      const contentW = Math.max(240, Math.min(W, maxWpx) - (isNarrow ? 40 : 48));
      const padX = Math.max(16, (W - contentW) * 0.5);

      const railY = Math.round(Math.min(wrapH * 0.48, isNarrow ? 210 : 275));
      const cartTopY = railY - cartH;
      const hitchY = railY - 0.305 * cartH;

      bodyRail.style.top = `${railY}px`;
      towTrail.style.top = `${railY}px`;

      // Live smoothed scroll velocity adds authentic inertia, pitch, cargo sway & sparks
      const velNorm = Math.max(-1, Math.min(1, scrollMotionState.smoothVelocity / 28));
      const velAbs = Math.abs(velNorm);

      // Phase 1 (0.00 -> 0.88): In-body train pulls section from 100% OFF-SCREEN -> centered (0px)
      // Phase 2 (0.88 -> 1.00): Section locks centered; cart smoothly unhitches & glides off exit
      const pullT = Math.min(1, p / 0.88);
      const eased = 1 - Math.pow(1 - pullT, 1.72);
      const exitT = p > 0.88 ? Math.min(1, (p - 0.88) / 0.12) : 0;

      // Subtle mechanical brass lock chime once upon arrival (only when user unmuted sound)
      if (pullT >= 0.995 && !wasLocked) {
        wasLocked = true;
        triggerCartLockFoley();
      } else if (pullT < 0.72) {
        wasLocked = false;
      }

      const cartStartX = isLTR ? -(cartW * 0.5 + 24) : W + cartW * 0.5 + 24;
      const pullDist = isLTR
        ? W - padX - (cartStartX - rearOffset - towBarLen)
        : cartStartX + rearOffset + towBarLen - padX;

      const cargoX = (isLTR ? -1 : 1) * pullDist * (1 - eased);
      const velLean = (isLTR ? 1 : -1) * velNorm * 3.8 * (1 - eased);
      const cargoRotY = (isLTR ? 1 : -1) * 6.5 * (1 - eased) + velLean;

      if (pullT >= 0.999) {
        cargo.style.transform = 'none';
      } else {
        cargo.style.transform = `perspective(1600px) translate3d(${cargoX.toFixed(1)}px, 0px, 0px) rotateY(${cargoRotY.toFixed(2)}deg)`;
      }
      cargo.style.opacity = '1';

      // Staggered "Train-Car" Momentum on cards inside the pulled section!
      if (staggerEls.length > 0) {
        const lagFactor = 1 - eased;
        const lagStep = isNarrow ? 14 : 28;
        for (let i = 0; i < staggerEls.length; i++) {
          const el = staggerEls[i];
          if (pullT >= 0.999) {
            el.style.transform = '';
          } else {
            const lagX = (isLTR ? -1 : 1) * (i * lagStep) * lagFactor * (1 + velAbs * 0.45);
            const lagRotY = (isLTR ? 1 : -1) * Math.min(8, i * 1.4) * lagFactor;
            el.style.transform = `translate3d(${lagX.toFixed(1)}px, 0px, 0px) rotateY(${lagRotY.toFixed(2)}deg)`;
          }
        }
      }

      const cargoSideX = isLTR ? W - padX + cargoX : padX + cargoX;

      const exitPush = exitT * (cartW * 0.88 + 96);
      const cartHitchBaseX = isLTR ? cargoSideX + towBarLen : cargoSideX - towBarLen;
      const cartCenterX = isLTR
        ? cartHitchBaseX + rearOffset + exitPush
        : cartHitchBaseX - rearOffset - exitPush;
      const cartHitchX = isLTR ? cartCenterX - rearOffset : cartCenterX + rearOffset;

      const bounceY = Math.sin(pullT * Math.PI * 18) * (2.6 + velAbs * 1.8) * (1 - exitT);
      const pitchRad =
        (isLTR ? 1 : -1) *
        (0.045 * (1 - pullT) * Math.sin(pullT * Math.PI) + velNorm * 0.085) *
        (1 - exitT);

      cart.style.top = `${(cartTopY + bounceY).toFixed(1)}px`;
      cart.style.left = `${cartCenterX.toFixed(1)}px`;
      cart.style.transform = `translateX(-50%) scaleX(${isLTR ? 1 : -1})`;

      const distTravelled = Math.abs(cartCenterX - cartStartX);
      const wheelRad = distTravelled / 54;
      const wheelDeg = (isLTR ? 1 : -1) * (distTravelled / 0.85);
      if (wheelLRef.current) {
        wheelLRef.current.style.transform = `rotate(${wheelDeg.toFixed(1)}deg)`;
      }
      if (wheelRRef.current) {
        wheelRRef.current.style.transform = `rotate(${wheelDeg.toFixed(1)}deg)`;
      }

      // Dynamic 3D perspective yaw angle as cart sweeps across the viewport (shows true 3D depth!)
      const screenNormX = Math.max(-1, Math.min(1, (cartCenterX / W) * 2 - 1));
      const yawRad = -screenNormX * 0.28;
      const cargoSwayRad = -velNorm * 0.14 * (1 - exitT);
      const sparkIntensity =
        pullT > 0.02 && pullT < 0.97 ? Math.min(1, (0.35 + velAbs * 0.85) * (1 - exitT)) : 0;

      // Sync live state to the shared 3D PBR WebGL Overlay
      cartAnchors.set(anchorKey, {
        id: anchorKey,
        domEl: cart,
        variant,
        direction,
        wheelRad,
        pitchRad,
        yawRad,
        cargoSwayRad,
        sparkIntensity,
        opacity: 1 - exitT * 0.85,
        active: p > 0.004 && p < 0.996,
      });

      const railFade = 1 - exitT;
      bodyRail.style.opacity = `${(0.75 * railFade).toFixed(2)}`;

      const trailStart = Math.max(0, Math.min(W, Math.min(cartStartX, cartCenterX)));
      const trailEnd = Math.max(0, Math.min(W, Math.max(cartStartX, cartCenterX)));
      towTrail.style.left = `${trailStart.toFixed(1)}px`;
      towTrail.style.width = `${Math.max(0, trailEnd - trailStart).toFixed(1)}px`;
      towTrail.style.opacity = `${railFade.toFixed(2)}`;

      if (emptyHintRef.current) {
        emptyHintRef.current.style.top = `${Math.max(24, railY - 46)}px`;
        const hintOpacity = Math.max(0, 1 - pullT * 4.2);
        emptyHintRef.current.style.opacity = hintOpacity.toFixed(2);
      }

      sideClamp.style.top = `${hitchY.toFixed(1)}px`;
      sideClamp.style.left = `${(isLTR ? W - padX : padX).toFixed(1)}px`;
      sideClamp.style.opacity = `${(pullT > 0.01 ? 1 - exitT : 0).toFixed(2)}`;

      // Horizontal taut braided tow-cable tightens visually under fast scroll velocity!
      const y1 = hitchY + bounceY;
      const y2 = hitchY;
      const midX = (cartHitchX + cargoSideX) * 0.5;
      const sag = Math.max(1, 4.5 - velAbs * 3.5 + Math.sin(pullT * Math.PI * 10) * 1.2);
      const pathD = `M ${cartHitchX.toFixed(1)} ${y1.toFixed(1)} Q ${midX.toFixed(1)} ${((y1 + y2) * 0.5 + sag).toFixed(1)} ${cargoSideX.toFixed(1)} ${y2.toFixed(1)}`;
      const cableAlpha = pullT > 0.01 ? Math.max(0, 1 - exitT * 1.45) : 0;

      if (cableSvgRef.current) {
        cableSvgRef.current.setAttribute('viewBox', `0 0 ${W} ${wrapH}`);
      }
      if (cableGlowRef.current) {
        cableGlowRef.current.setAttribute('d', pathD);
        cableGlowRef.current.style.opacity = `${((0.75 + velAbs * 0.25) * cableAlpha).toFixed(2)}`;
      }
      if (cablePathRef.current) {
        cablePathRef.current.setAttribute('d', pathD);
        cablePathRef.current.style.opacity = `${cableAlpha.toFixed(2)}`;
      }
      if (cableBraidRef.current) {
        cableBraidRef.current.setAttribute('d', pathD);
        cableBraidRef.current.style.strokeDashoffset = `${(-distTravelled * 0.4).toFixed(1)}`;
        cableBraidRef.current.style.opacity = `${(0.88 * cableAlpha).toFixed(2)}`;
      }
      if (cartHitchDotRef.current) {
        cartHitchDotRef.current.setAttribute('cx', cartHitchX.toFixed(1));
        cartHitchDotRef.current.setAttribute('cy', y1.toFixed(1));
        cartHitchDotRef.current.style.opacity = `${cableAlpha.toFixed(2)}`;
      }
      if (cargoHitchDotRef.current) {
        cargoHitchDotRef.current.setAttribute('cx', cargoSideX.toFixed(1));
        cargoHitchDotRef.current.setAttribute('cy', y2.toFixed(1));
        cargoHitchDotRef.current.style.opacity = `${cableAlpha.toFixed(2)}`;
      }
    };

    update();

    const isNarrowViewport = () => window.innerWidth < 640;

    const tween = gsap.to(proxy, {
      p: 1,
      ease: 'none',
      onUpdate: update,
      scrollTrigger: {
        trigger: runway,
        start: 'top 95%',
        end: () => {
          if (stickyShowcase) return 'bottom 95%';
          if (isNarrowViewport() && scrollEnd !== 'bottom 96%') return 'top 18%';
          return scrollEnd;
        },
        scrub: 0.45,
        invalidateOnRefresh: true,
      },
    });

    const onResize = () => {
      update();
      ScrollTrigger.refresh();
    };
    window.addEventListener('resize', onResize);

    return () => {
      cartAnchors.delete(anchorKey);
      window.removeEventListener('resize', onResize);
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, [direction, maxWidth, reducedMotion, scrollEnd, stickyShowcase, uid, variant]);

  const innerMaxClass = maxWidth === '5xl' ? 'max-w-5xl' : 'max-w-7xl';

  return (
    <div ref={runwayRef} className={stickyShowcase && !reducedMotion ? 'lg:min-h-[125vh]' : ''}>
      <div
        ref={wrapRef}
        className={`relative w-full overflow-x-clip ${
          stickyShowcase && !reducedMotion ? 'lg:sticky lg:top-24' : ''
        }`}
      >
        {/* IN-BODY HORIZONTAL STUDIO FLOOR RAIL */}
        {!reducedMotion && (
          <>
            <div
              ref={bodyRailRef}
              aria-hidden="true"
              className="maello-cart-rail pointer-events-none absolute inset-x-0 z-10 h-[3px] bg-gradient-to-r from-transparent via-white/18 to-transparent"
              style={{ top: '220px' }}
            />
            <div
              ref={towTrailRef}
              aria-hidden="true"
              className="pointer-events-none absolute z-10 h-[3px] rounded-full bg-gradient-to-r from-[#17a967] via-[#ddb653] to-[#f8e49e] shadow-[0_0_16px_rgba(221,182,83,0.72)]"
              style={{ top: '220px', left: '0px', width: '0px' }}
            />
          </>
        )}

        {/* MINIMAL STUDIO EYELET — ZERO BUSY HUD TEXT */}
        <div
          ref={emptyHintRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 z-10 hidden"
          style={{ top: '170px' }}
        >
          <span>{label}</span>
        </div>

        {/* LIVE HORIZONTAL BRAIDED TOW-CABLE SVG RIGHT INSIDE THE SECTION BODY */}
        {!reducedMotion && (
          <svg
            ref={cableSvgRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-30 h-full w-full overflow-visible"
          >
            <defs>
              <linearGradient id={cableGradId} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#17a967" />
                <stop offset="50%" stopColor="#ddb653" />
                <stop offset="100%" stopColor="#f8e49e" />
              </linearGradient>
            </defs>
            <path
              ref={cableGlowRef}
              fill="none"
              stroke="rgba(221,182,83,0.48)"
              strokeWidth="12"
              strokeLinecap="round"
            />
            <path
              ref={cablePathRef}
              fill="none"
              stroke={`url(#${cableGradId})`}
              strokeWidth="5"
              strokeLinecap="round"
            />
            <path
              ref={cableBraidRef}
              fill="none"
              stroke="#1b1507"
              strokeWidth="2.4"
              strokeDasharray="6 8"
              strokeLinecap="round"
            />
            <circle
              ref={cartHitchDotRef}
              r="6.5"
              fill="#f7e29a"
              stroke="#111613"
              strokeWidth="2.2"
            />
            <circle
              ref={cargoHitchDotRef}
              r="6.5"
              fill="#17a967"
              stroke="#f7e29a"
              strokeWidth="2.2"
            />
          </svg>
        )}

        {/* CART ANCHOR BOX (Tracked Live by Real 3D WebGL PBR Cart; Shows SVG Fallback Before WebGL Ready) */}
        {!reducedMotion && (
          <div
            ref={cartRef}
            aria-hidden="true"
            className="pointer-events-none absolute z-30 h-[116px] w-[220px] will-change-transform sm:h-[154px] sm:w-[296px] md:h-[176px] md:w-[342px]"
            style={{
              top: '80px',
              left: direction === 'left-to-right' ? '-220px' : 'calc(100% + 220px)',
            }}
          >
            <div className={`h-full w-full ${webglReady ? 'invisible' : ''}`}>
              <FallbackCartSvg
                goldId={cartGoldId}
                emeraldId={cartEmeraldId}
                darkDeckId={cartDeckId}
                wheelLRef={wheelLRef}
                wheelRRef={wheelRRef}
              />
            </div>
          </div>
        )}

        {/* FULL-WIDTH SLIDING SECTION BODY (Starts 100% Off-Screen -> Pulled Horizontally to 0px!) */}
        <div ref={cargoRef} className="relative z-20 w-full will-change-transform">
          {!reducedMotion && (
            <div
              ref={sideClampRef}
              aria-hidden="true"
              className="pointer-events-none absolute z-30 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#f7e29a] bg-[#0b1510] shadow-[0_0_14px_rgba(221,182,83,0.75)]"
              style={{ top: '165px', left: direction === 'left-to-right' ? '92%' : '8%' }}
            />
          )}

          <div className={`relative mx-auto w-full ${innerMaxClass} px-5 sm:px-6`}>{children}</div>
        </div>
      </div>
    </div>
  );
}

/**
 * 3D Character Media-to-Effects Transform Stage:
 * Places the articulated 3D PBR Maello Character directly inside a visual slot holding a
 * glossy 3D media frame. Tracks mouse cursor subtly, and on scroll down morphs the held
 * frame into orbiting 3D glass/gold shards, gyroscopic energy rings, 72 swirling particles,
 * and mode-specific 3D agency sculptures (reversible on scroll up).
 */
export function CharacterMediaStage({
  mode,
  fromTop = false,
  reducedMotion = false,
  fallback,
  stageClassName = 'inset-0',
}: {
  mode: CharacterStageMode;
  /** True for above-the-fold Hero visuals so morph starts at 0% at scrollY=0 and triggers as you scroll down */
  fromTop?: boolean;
  reducedMotion?: boolean;
  fallback?: ReactNode;
  /** Keeps 3D character neatly framed clear of bottom/top card captions */
  stageClassName?: string;
}) {
  const uid = useId().replace(/:/g, '');
  const webglReady = useWebGLReady(reducedMotion);
  const rootRef = useRef<HTMLDivElement>(null);
  const stageBoxRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const badgeTextRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const stageBox = stageBoxRef.current;
    if (!root || !stageBox || reducedMotion) return;

    const key = `char-${mode}-${uid}`;
    const proxy = { p: 0 };
    const anchor: CharacterAnchorState = {
      id: key,
      domEl: stageBox,
      mode,
      morphProgress: 0,
      mouseX: 0,
      mouseY: 0,
      dragYaw: 0,
      spinTarget: 0,
      celebrateUntil: 0,
      active: true,
    };
    characterAnchors.set(key, anchor);

    const sync = () => {
      const p = proxy.p;
      anchor.morphProgress = p;

      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${Math.max(0.06, p).toFixed(3)})`;
      }
      if (badgeTextRef.current) {
        badgeTextRef.current.textContent =
          p < 0.18
            ? '3D Frame · Scroll to Morph'
            : p < 0.85
              ? 'Transforming → 3D FX'
              : '3D FX Active';
      }
    };

    sync();

    let dragging = false;
    let activePointerId: number | null = null;
    let lastX = 0;
    let lastY = 0;
    let movedDist = 0;

    const onMouseMove = (e: globalThis.MouseEvent) => {
      const rect = root.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      anchor.mouseX = Math.max(-1, Math.min(1, nx));
      anchor.mouseY = Math.max(-1, Math.min(1, ny));
    };

    const onMouseLeave = () => {
      anchor.mouseX = 0;
      anchor.mouseY = 0;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      dragging = true;
      activePointerId = e.pointerId;
      lastX = e.clientX;
      lastY = e.clientY;
      movedDist = 0;
    };

    const onWindowPointerMove = (e: PointerEvent) => {
      if (!dragging || e.pointerId !== activePointerId) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      movedDist += Math.hypot(dx, dy);
      anchor.dragYaw += dx * 0.014;
    };

    const onWindowPointerUp = (e: PointerEvent) => {
      if (!dragging || e.pointerId !== activePointerId) return;
      dragging = false;
      activePointerId = null;
      if (movedDist < 10) {
        triggerCharacterCelebrate(key);
      }
    };

    const onWindowPointerCancel = (e: PointerEvent) => {
      if (!dragging || e.pointerId !== activePointerId) return;
      dragging = false;
      activePointerId = null;
    };

    root.addEventListener('mousemove', onMouseMove);
    root.addEventListener('mouseleave', onMouseLeave);
    root.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onWindowPointerMove, { passive: true });
    window.addEventListener('pointerup', onWindowPointerUp);
    window.addEventListener('pointercancel', onWindowPointerCancel);

    const mm = gsap.matchMedia();

    // Desktop (>= 1024px): above-the-fold Hero card morphs immediately from top scroll
    mm.add('(min-width: 1024px)', () => {
      const tween = gsap.to(proxy, {
        p: 1,
        ease: 'none',
        onUpdate: sync,
        scrollTrigger: {
          trigger: fromTop ? document.documentElement : root,
          start: fromTop ? 'top top' : 'top 84%',
          end: fromTop ? '+=440' : 'top 22%',
          scrub: 0.5,
          invalidateOnRefresh: true,
        },
      });
      return () => {
        tween.scrollTrigger?.kill();
        tween.kill();
      };
    });

    // Mobile/Tablet (< 1024px): Hero cards sit below text, so ALWAYS trigger directly on the card itself!
    mm.add('(max-width: 1023px)', () => {
      const tween = gsap.to(proxy, {
        p: 1,
        ease: 'none',
        onUpdate: sync,
        scrollTrigger: {
          trigger: root,
          start: 'top 90%',
          end: 'top 14%',
          scrub: 0.45,
          invalidateOnRefresh: true,
        },
      });
      return () => {
        tween.scrollTrigger?.kill();
        tween.kill();
      };
    });

    return () => {
      root.removeEventListener('mousemove', onMouseMove);
      root.removeEventListener('mouseleave', onMouseLeave);
      root.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onWindowPointerMove);
      window.removeEventListener('pointerup', onWindowPointerUp);
      window.removeEventListener('pointercancel', onWindowPointerCancel);
      characterAnchors.delete(key);
      mm.revert();
    };
  }, [fromTop, mode, reducedMotion, uid]);

  return (
    <div
      ref={rootRef}
      data-cursor="DRAG"
      title="Click to flip · Drag to rotate"
      className="relative h-full w-full cursor-grab overflow-hidden bg-[#070d0a] select-none active:cursor-grabbing"
      style={{ touchAction: 'pan-y' }}
    >
      {/* Subtle Studio Architectural Glow Backdrop Beneath the 3D Character */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 68% 58% at 50% 42%, rgba(23,169,103,0.22), transparent 68%), radial-gradient(ellipse 55% 45% at 50% 62%, rgba(221,182,83,0.16), transparent 72%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'linear-gradient(rgba(221,182,83,0.18) 1px, transparent 1px), linear-gradient(90deg, rgba(221,182,83,0.18) 1px, transparent 1px)',
          backgroundSize: '36px 36px',
        }}
      />

      {/* Fallback animated SVG shown until WebGL initializes or under prefers-reduced-motion */}
      {(!webglReady || reducedMotion) && fallback && (
        <div className="absolute inset-0">{fallback}</div>
      )}

      {/* Exact Scissor Box Tracked Live by the Single Shared Three.js PBR WebGL Stage */}
      <div
        ref={stageBoxRef}
        aria-hidden="true"
        className={`pointer-events-none absolute ${stageClassName}`}
      />

      {/* Clean Studio Framing — Zero Busy HUD Pills Over the 3D Character */}
      <div ref={barRef} className="hidden" aria-hidden="true" />
      <span ref={badgeTextRef} className="hidden" aria-hidden="true" />
    </div>
  );
}

/**
 * Tactile Magnetic CTA Wrapper:
 * Gently pulls primary luxury buttons up to ±7px toward the desktop cursor with
 * smooth elastic spring settle on mouse leave (auto-disabled on touch/reduced-motion).
 */
export function MagneticButton({
  children,
  className = '',
  strength = 7,
}: {
  children: ReactNode;
  className?: string;
  strength?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    if (window.matchMedia?.('(pointer: coarse), (prefers-reduced-motion: reduce)').matches) return;
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    el.style.transform = `translate3d(${(nx * strength).toFixed(1)}px, ${(ny * strength).toFixed(1)}px, 0)`;
  };

  const onLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.transform = 'translate3d(0px, 0px, 0px)';
  };

  return (
    <div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      className={`inline-block transition-transform duration-300 ease-out will-change-transform ${className}`}
    >
      {children}
    </div>
  );
}

/**
 * Continuous 3D Companion Character Dock (Hero -> About seamless 3D flight):
 * Registers either the `hero` or `about` studio stage so the single sculpted 3D PBR
 * Maello Character glides out of the Hero card across the open viewport and lands inside
 * the About Studio stage as you scroll down (clean studio framing, zero busy HUD labels).
 */
export function CompanionCharacterDock({
  slot,
  reducedMotion = false,
  fallback,
  stageClassName = 'inset-0',
}: {
  slot: 'hero' | 'about';
  reducedMotion?: boolean;
  fallback?: ReactNode;
  stageClassName?: string;
}) {
  const webglReady = useWebGLReady(reducedMotion);
  const rootRef = useRef<HTMLDivElement>(null);
  const dockRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const dock = dockRef.current;
    if (!root || !dock || reducedMotion) return;

    if (slot === 'hero') {
      companionFlightState.heroDockEl = dock;
      companionFlightState.flightProgress = 0;
      companionFlightState.exitOpacity = 1;
    } else {
      companionFlightState.aboutDockEl = dock;
    }

    const onMouse = (e: globalThis.MouseEvent) => {
      const vw = Math.max(1, window.innerWidth);
      const vh = Math.max(1, window.innerHeight);
      companionFlightState.mouseX = Math.max(-1, Math.min(1, (e.clientX / vw) * 2 - 1));
      companionFlightState.mouseY = Math.max(-1, Math.min(1, (e.clientY / vh) * 2 - 1));
    };

    let dragging = false;
    let activePointerId: number | null = null;
    let lastX = 0;
    let lastY = 0;
    let movedDist = 0;

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      dragging = true;
      activePointerId = e.pointerId;
      lastX = e.clientX;
      lastY = e.clientY;
      movedDist = 0;
    };

    const onWindowPointerMove = (e: PointerEvent) => {
      if (!dragging || e.pointerId !== activePointerId) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      movedDist += Math.hypot(dx, dy);
      companionFlightState.dragYaw += dx * 0.014;
    };

    const onWindowPointerUp = (e: PointerEvent) => {
      if (!dragging || e.pointerId !== activePointerId) return;
      dragging = false;
      activePointerId = null;
      if (movedDist < 10) {
        triggerCompanionCelebrate();
      }
    };

    const onWindowPointerCancel = (e: PointerEvent) => {
      if (!dragging || e.pointerId !== activePointerId) return;
      dragging = false;
      activePointerId = null;
    };

    root.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onWindowPointerMove, { passive: true });
    window.addEventListener('pointerup', onWindowPointerUp);
    window.addEventListener('pointercancel', onWindowPointerCancel);

    if (slot === 'hero') {
      window.addEventListener('mousemove', onMouse, { passive: true });
    }

    let flightTween: gsap.core.Tween | null = null;
    let exitTween: gsap.core.Tween | null = null;

    if (slot === 'about') {
      const proxy = { f: 0, ex: 1 };
      flightTween = gsap.to(proxy, {
        f: 1,
        ease: 'none',
        onUpdate: () => {
          companionFlightState.flightProgress = proxy.f;
        },
        scrollTrigger: {
          trigger: '#about',
          start: 'top 98%',
          end: 'top 24%',
          scrub: 0.4,
          invalidateOnRefresh: true,
        },
      });

      exitTween = gsap.to(proxy, {
        ex: 0,
        ease: 'none',
        onUpdate: () => {
          companionFlightState.exitOpacity = proxy.ex;
        },
        scrollTrigger: {
          trigger: '#about',
          start: 'bottom 45%',
          end: 'bottom 5%',
          scrub: 0.35,
          invalidateOnRefresh: true,
        },
      });
    }

    return () => {
      root.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onWindowPointerMove);
      window.removeEventListener('pointerup', onWindowPointerUp);
      window.removeEventListener('pointercancel', onWindowPointerCancel);
      if (slot === 'hero') {
        window.removeEventListener('mousemove', onMouse);
        if (companionFlightState.heroDockEl === dock) {
          companionFlightState.heroDockEl = null;
        }
      } else if (companionFlightState.aboutDockEl === dock) {
        companionFlightState.aboutDockEl = null;
      }
      flightTween?.scrollTrigger?.kill();
      flightTween?.kill();
      exitTween?.scrollTrigger?.kill();
      exitTween?.kill();
    };
  }, [reducedMotion, slot]);

  return (
    <div
      ref={rootRef}
      data-cursor="DRAG"
      title="Click to flip · Drag to rotate"
      className="relative h-full w-full cursor-grab overflow-hidden bg-[#070d0a] select-none active:cursor-grabbing"
      style={{ touchAction: 'pan-y' }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 68% 58% at 50% 42%, rgba(23,169,103,0.22), transparent 68%), radial-gradient(ellipse 55% 45% at 50% 62%, rgba(221,182,83,0.16), transparent 72%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-15"
        style={{
          backgroundImage:
            'linear-gradient(rgba(221,182,83,0.2) 1px, transparent 1px), linear-gradient(90deg, rgba(221,182,83,0.2) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />

      {(!webglReady || reducedMotion) && fallback && (
        <div className="absolute inset-0">{fallback}</div>
      )}

      <div
        ref={dockRef}
        aria-hidden="true"
        className={`pointer-events-none absolute ${stageClassName}`}
      />
    </div>
  );
}

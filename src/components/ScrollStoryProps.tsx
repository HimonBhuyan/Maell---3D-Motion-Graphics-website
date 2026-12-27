import { useEffect, useId, useRef } from 'react';
import type { MouseEvent, ReactNode } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Tasteful, restrained 3D perspective tilt wrapper (±6° max) for editorial
 * photography cards — adds depth without overwhelming the social media agency look.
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
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    el.style.setProperty('--rx', `${(-ny * maxTilt).toFixed(2)}deg`);
    el.style.setProperty('--ry', `${(nx * maxTilt).toFixed(2)}deg`);
  };

  const onLeave = () => {
    const el = innerRef.current;
    if (!el) return;
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
  };

  return (
    <div
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      className={className}
      style={{ perspective: '1050px' }}
    >
      <div
        ref={innerRef}
        className="maello-subtle-tilt h-full w-full"
        style={{
          transformStyle: 'preserve-3d',
          transform: 'rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg))',
        }}
      >
        {children}
      </div>
    </div>
  );
}

/**
 * Scroll-driven 3D Brushed-Gold Maello Pencil that physically glides left-to-right
 * as you scroll down, drawing a glowing golden calligraphy ink path and unveiling
 * the written editorial note right behind its graphite nib (reversible on scroll up).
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
  const containerRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const pencilRef = useRef<HTMLDivElement>(null);
  const textClipRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const path = pathRef.current;
    const pencil = pencilRef.current;
    const textClip = textClipRef.current;
    if (!container || !path || !pencil || !textClip) return;

    const length = path.getTotalLength();

    if (reducedMotion) {
      path.style.strokeDasharray = `${length}`;
      path.style.strokeDashoffset = '0';
      textClip.style.clipPath = 'inset(0 0% 0 0)';
      pencil.style.opacity = '0';
      return;
    }

    path.style.strokeDasharray = `${length}`;
    path.style.strokeDashoffset = `${length}`;
    textClip.style.clipPath = 'inset(0 100% 0 0)';

    const proxy = { p: 0 };

    const update = () => {
      const p = proxy.p;
      path.style.strokeDashoffset = `${length * (1 - p)}`;
      textClip.style.clipPath = `inset(0 ${((1 - p) * 100).toFixed(2)}% 0 0)`;

      const pt = path.getPointAtLength(length * p);
      const xPct = (pt.x / 600) * 100;
      const yPx = (pt.y / 40) * 32;
      const nibWiggle = Math.sin(p * Math.PI * 10) * 4.5;
      const liftOut = p > 0.94 ? (p - 0.94) / 0.06 : 0;

      pencil.style.left = `${xPct.toFixed(2)}%`;
      pencil.style.transform = `translate(-2px, ${(yPx - 16 - liftOut * 14).toFixed(1)}px) rotate(${(-32 + nibWiggle + liftOut * 14).toFixed(1)}deg) scale(${(1 - liftOut * 0.1).toFixed(2)})`;
      pencil.style.opacity = `${Math.min(1, p * 8) * (1 - liftOut * 0.35)}`;
    };

    update();

    const tween = gsap.to(proxy, {
      p: 1,
      ease: 'none',
      onUpdate: update,
      scrollTrigger: {
        trigger: container,
        start: 'top 88%',
        end: 'top 38%',
        scrub: 0.7,
        invalidateOnRefresh: true,
      },
    });

    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, [reducedMotion]);

  return (
    <div ref={containerRef} className={`relative select-none ${className}`}>
      {/* Written Editorial Line Unveiled Synchronously Behind the Moving Pencil Nib */}
      <div ref={textClipRef} className="pb-1.5">
        <p className="font-serif-display text-sm font-semibold tracking-wide text-[#ddb653] italic sm:text-base">
          {handwrittenText}
        </p>
      </div>

      {/* Live-Drawing Golden Calligraphy Ink Path */}
      <div className="relative h-8 w-full max-w-xl">
        <svg
          viewBox="0 0 600 40"
          preserveAspectRatio="none"
          className="h-full w-full overflow-visible"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={inkGradId} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#17a967" />
              <stop offset="45%" stopColor="#ddb653" />
              <stop offset="100%" stopColor="#f5de92" />
            </linearGradient>
          </defs>
          <path
            d="M 4 22 C 90 12, 165 32, 265 20 C 365 8, 465 30, 594 18"
            fill="none"
            stroke="rgba(221,182,83,0.14)"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            ref={pathRef}
            d="M 4 22 C 90 12, 165 32, 265 20 C 365 8, 465 30, 594 18"
            fill="none"
            stroke={`url(#${inkGradId})`}
            strokeWidth="2.6"
            strokeLinecap="round"
          />
        </svg>

        {/* 3D-Shaded Brushed-Gold & Obsidian Maello Creative Pencil */}
        <div
          ref={pencilRef}
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 z-20 will-change-transform"
          style={{ opacity: 0, transformOrigin: '2px 50%' }}
        >
          <svg viewBox="0 0 116 32" className="h-8 w-28 drop-shadow-[0_10px_14px_rgba(0,0,0,0.65)]">
            <defs>
              <linearGradient id={bodyTopId} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#f8e39a" />
                <stop offset="48%" stopColor="#ddb653" />
                <stop offset="100%" stopColor="#8f671a" />
              </linearGradient>
              <linearGradient id={woodGradId} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#f3d8ae" />
                <stop offset="100%" stopColor="#b5834a" />
              </linearGradient>
              <linearGradient id={collarGradId} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#41d690" />
                <stop offset="55%" stopColor="#17a967" />
                <stop offset="100%" stopColor="#0a4a2d" />
              </linearGradient>
            </defs>
            {/* Graphite Nib Tip (left origin x=2, y=16 so nib touches the ink stroke) */}
            <polygon points="1,16 10,12.5 10,19.5" fill="#1b221e" />
            {/* Tapered Cedar Wood Cone */}
            <polygon points="10,12.5 26,7 26,25 10,19.5" fill={`url(#${woodGradId})`} />
            {/* 3D Faceted Hexagonal Brushed-Gold Barrel */}
            <rect x="26" y="7" width="66" height="18" rx="1" fill={`url(#${bodyTopId})`} />
            <rect x="26" y="7" width="66" height="5" fill="#fff3c6" fillOpacity="0.45" />
            <rect x="26" y="20" width="66" height="5" fill="#4e370a" fillOpacity="0.45" />
            {/* Emerald Metallic Ferrule Collar */}
            <rect x="92" y="6.5" width="11" height="19" rx="1.5" fill={`url(#${collarGradId})`} />
            <line x1="95.5" y1="7" x2="95.5" y2="25" stroke="#082417" strokeWidth="1" />
            <line x1="99" y1="7" x2="99" y2="25" stroke="#082417" strokeWidth="1" />
            {/* Matte Obsidian End Cap */}
            <rect x="103" y="7.5" width="10" height="17" rx="4" fill="#18201b" />
          </svg>
        </div>
      </div>
    </div>
  );
}

/**
 * Scroll-driven 3D-Shaded Maello Studio Cart that rolls smoothly across the
 * section track with rotating wheels, physically towing the attached content
 * cards smoothly into alignment as the visitor scrolls down (reversible).
 */
export function CartPullTrack({
  label,
  direction = 'left-to-right',
  reducedMotion = false,
  children,
}: {
  label: string;
  direction?: 'left-to-right' | 'right-to-left';
  reducedMotion?: boolean;
  children: ReactNode;
}) {
  const uid = useId().replace(/:/g, '');
  const cartGoldId = `cartGold-${uid}`;
  const cartEmeraldId = `cartEmerald-${uid}`;
  const wrapRef = useRef<HTMLDivElement>(null);
  const cartRef = useRef<HTMLDivElement>(null);
  const wheelLRef = useRef<SVGGElement>(null);
  const wheelRRef = useRef<SVGGElement>(null);
  const towLineRef = useRef<HTMLDivElement>(null);
  const cargoRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const cart = cartRef.current;
    const cargo = cargoRef.current;
    const towLine = towLineRef.current;
    if (!wrap || !cart || !cargo || !towLine) return;

    if (reducedMotion) {
      cargo.style.transform = 'none';
      cargo.style.opacity = '1';
      return;
    }

    const isLTR = direction === 'left-to-right';
    const isNarrow = window.innerWidth < 640;
    const startOffset = isNarrow ? 38 : 115;

    const proxy = { p: 0 };

    const update = () => {
      const p = proxy.p;
      // Smooth ease-out curve for cargo settling cleanly at 0px
      const eased = 1 - Math.pow(1 - p, 2.2);

      // Cart rolls along the top rail (6% -> 92% or 92% -> 6%)
      const cartLeftPct = isLTR ? 6 + eased * 86 : 92 - eased * 86;
      const bounceY = Math.sin(p * Math.PI * 10) * 1.8 * (1 - p * 0.6);
      cart.style.left = `${cartLeftPct.toFixed(2)}%`;
      cart.style.transform = `translate(-50%, ${bounceY.toFixed(1)}px) scaleX(${isLTR ? 1 : -1})`;

      // Rotate both cart wheels proportionally to distance travelled
      const wheelDeg = (isLTR ? 1 : -1) * eased * 780;
      if (wheelLRef.current) {
        wheelLRef.current.style.transform = `rotate(${wheelDeg.toFixed(1)}deg)`;
      }
      if (wheelRRef.current) {
        wheelRRef.current.style.transform = `rotate(${wheelDeg.toFixed(1)}deg)`;
      }

      // Tow trail glowing cleanly behind the rolling cart
      towLine.style.width = `${Math.max(2, eased * 86).toFixed(2)}%`;
      towLine.style.left = isLTR ? '6%' : `${cartLeftPct.toFixed(2)}%`;

      // Attached content physically pulled smoothly from the side with subtle 3D inertia
      const cargoX = (isLTR ? -1 : 1) * startOffset * (1 - eased);
      const cargoRotY = (isLTR ? 1 : -1) * 7 * (1 - eased);
      cargo.style.transform = `perspective(1200px) translate3d(${cargoX.toFixed(1)}px, ${(18 * (1 - eased)).toFixed(1)}px, 0) rotateY(${cargoRotY.toFixed(2)}deg)`;
      cargo.style.opacity = `${(0.45 + eased * 0.55).toFixed(3)}`;
    };

    update();

    const tween = gsap.to(proxy, {
      p: 1,
      ease: 'none',
      onUpdate: update,
      scrollTrigger: {
        trigger: wrap,
        start: 'top 92%',
        end: 'top 30%',
        scrub: 0.85,
        invalidateOnRefresh: true,
      },
    });

    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, [direction, reducedMotion]);

  return (
    <div ref={wrapRef} className="relative overflow-x-clip">
      {/* Studio Rail + Rolling 3D-Shaded Gold & Emerald Delivery Cart */}
      <div className="relative mb-6 h-14 w-full" aria-hidden="true">
        {/* Subtle horizontal studio rail */}
        <div className="absolute inset-x-0 bottom-2 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />
        {/* Luminous golden tow-track swept by the rolling cart */}
        <div
          ref={towLineRef}
          className="absolute bottom-2 h-[2px] rounded-full bg-gradient-to-r from-[#17a967] via-[#ddb653] to-[#f4dc8c] shadow-[0_0_12px_rgba(221,182,83,0.55)]"
          style={{ width: '8%', left: '2%' }}
        />

        {/* Subtle label sitting on opposite rail end */}
        <span
          className={`absolute bottom-4 text-[10px] font-semibold tracking-[0.22em] text-[#ddb653]/80 uppercase ${
            direction === 'left-to-right' ? 'left-0' : 'right-0'
          }`}
        >
          {label}
        </span>

        {/* 3D-Shaded Miniature Maello Studio Cart */}
        <div
          ref={cartRef}
          className="pointer-events-none absolute bottom-1 z-20 will-change-transform"
          style={{ left: direction === 'left-to-right' ? '6%' : '92%' }}
        >
          <svg viewBox="0 0 92 58" className="h-12 w-20 drop-shadow-[0_10px_14px_rgba(0,0,0,0.65)]">
            <defs>
              <linearGradient id={cartGoldId} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#f7e29a" />
                <stop offset="55%" stopColor="#ddb653" />
                <stop offset="100%" stopColor="#946a18" />
              </linearGradient>
              <linearGradient id={cartEmeraldId} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#2ad485" />
                <stop offset="100%" stopColor="#0f5c39" />
              </linearGradient>
            </defs>

            {/* Miniature Stacked Social Media Creative Cards Inside Cart */}
            <rect
              x="25"
              y="7"
              width="20"
              height="22"
              rx="3"
              transform="rotate(-8 35 18)"
              fill={`url(#${cartEmeraldId})`}
              stroke="#ddb653"
              strokeWidth="1.2"
            />
            <rect
              x="44"
              y="10"
              width="22"
              height="19"
              rx="3"
              transform="rotate(5 55 19)"
              fill="#141e19"
              stroke="#ddb653"
              strokeWidth="1.3"
            />
            <polygon points="52,15 59,19.5 52,24" fill="#ddb653" />

            {/* 3D Bevelled Cart Basket Frame & Push Handle */}
            <path
              d="M 6 12 L 16 12 L 24 38 L 74 38 L 83 18 L 20 18"
              fill="rgba(17, 59, 41, 0.45)"
              stroke={`url(#${cartGoldId})`}
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Cross-grid metallic rails */}
            <line
              x1="22"
              y1="28"
              x2="78"
              y2="28"
              stroke="#ddb653"
              strokeOpacity="0.65"
              strokeWidth="1.4"
            />
            <line
              x1="41"
              y1="18"
              x2="43"
              y2="38"
              stroke="#ddb653"
              strokeOpacity="0.55"
              strokeWidth="1.4"
            />
            <line
              x1="60"
              y1="18"
              x2="58"
              y2="38"
              stroke="#ddb653"
              strokeOpacity="0.55"
              strokeWidth="1.4"
            />
            {/* Tow Hitch Ring at Front */}
            <circle cx="86" cy="36" r="3" fill="none" stroke="#f5dc93" strokeWidth="1.8" />

            {/* Rotating Left Wheel */}
            <g ref={wheelLRef} style={{ transformOrigin: '30px 47px' }}>
              <circle
                cx="30"
                cy="47"
                r="7"
                fill="#0d120f"
                stroke={`url(#${cartGoldId})`}
                strokeWidth="2.4"
              />
              <line x1="30" y1="41" x2="30" y2="53" stroke="#ddb653" strokeWidth="1.3" />
              <line x1="24" y1="47" x2="36" y2="47" stroke="#ddb653" strokeWidth="1.3" />
              <circle cx="30" cy="47" r="2" fill="#17a967" />
            </g>

            {/* Rotating Right Wheel */}
            <g ref={wheelRRef} style={{ transformOrigin: '68px 47px' }}>
              <circle
                cx="68"
                cy="47"
                r="7"
                fill="#0d120f"
                stroke={`url(#${cartGoldId})`}
                strokeWidth="2.4"
              />
              <line x1="68" y1="41" x2="68" y2="53" stroke="#ddb653" strokeWidth="1.3" />
              <line x1="62" y1="47" x2="74" y2="47" stroke="#ddb653" strokeWidth="1.3" />
              <circle cx="68" cy="47" r="2" fill="#17a967" />
            </g>
          </svg>
        </div>
      </div>

      {/* Cargo Content Pulled Smoothly Into Alignment Behind the Studio Cart */}
      <div ref={cargoRef} className="will-change-transform">
        {children}
      </div>
    </div>
  );
}

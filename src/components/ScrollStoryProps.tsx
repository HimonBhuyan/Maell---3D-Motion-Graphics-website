import { useEffect, useId, useRef } from 'react';
import type { MouseEvent, ReactNode } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export type CartCargoVariant = 'services' | 'performance' | 'reels' | 'build' | 'contact';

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
 * Scroll-driven LARGE 3D Brushed-Gold Maello Pencil that physically glides
 * left-to-right as you scroll down, drawing a luminous golden calligraphy stroke
 * with a glowing nib spark and unveiling the written copy behind its tip (reversible).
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
  const sparkRef = useRef<HTMLDivElement>(null);
  const textClipRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const path = pathRef.current;
    const pencil = pencilRef.current;
    const spark = sparkRef.current;
    const textClip = textClipRef.current;
    if (!container || !path || !pencil || !spark || !textClip) return;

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

    const proxy = { p: 0 };

    const update = () => {
      const p = proxy.p;
      path.style.strokeDashoffset = `${length * (1 - p)}`;
      textClip.style.clipPath = `inset(0 ${((1 - p) * 100).toFixed(2)}% 0 0)`;

      const pt = path.getPointAtLength(length * p);
      const xPct = (pt.x / 600) * 100;
      const yPx = (pt.y / 44) * 40;
      const nibWiggle = Math.sin(p * Math.PI * 12) * 5;
      const liftOut = p > 0.93 ? (p - 0.93) / 0.07 : 0;

      pencil.style.left = `${xPct.toFixed(2)}%`;
      pencil.style.transform = `translate(-2px, ${(yPx - 24 - liftOut * 18).toFixed(1)}px) rotate(${(-32 + nibWiggle + liftOut * 14).toFixed(1)}deg) scale(${(1 - liftOut * 0.08).toFixed(2)})`;
      pencil.style.opacity = `${Math.min(1, p * 7) * (1 - liftOut * 0.28)}`;

      spark.style.left = `${xPct.toFixed(2)}%`;
      spark.style.top = `${yPx.toFixed(1)}px`;
      spark.style.opacity = `${Math.min(1, p * 10) * (1 - liftOut)}`;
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
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, [reducedMotion]);

  return (
    <div ref={containerRef} className={`relative select-none ${className}`}>
      {/* Written Editorial Line Unveiled Synchronously Behind the Moving Pencil Nib */}
      <div ref={textClipRef} className="pb-2">
        <p className="font-serif-display text-base font-semibold tracking-wide text-[#ddb653] italic sm:text-lg">
          {handwrittenText}
        </p>
      </div>

      {/* Live-Drawing Golden Calligraphy Ink Path */}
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

        {/* Golden Contact Spark Glowing Right Beneath the Graphite Nib */}
        <div
          ref={sparkRef}
          aria-hidden="true"
          className="pointer-events-none absolute z-10 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#f8e49e] shadow-[0_0_16px_5px_rgba(221,182,83,0.85)]"
          style={{ opacity: 0 }}
        />

        {/* LARGE 3D-Shaded Brushed-Gold & Emerald Maello Creative Pencil */}
        <div
          ref={pencilRef}
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 z-20 will-change-transform"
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
            <text
              x="92"
              y="27"
              textAnchor="middle"
              fill="#241a05"
              fillOpacity="0.65"
              fontSize="9"
              fontWeight="800"
              letterSpacing="2.4"
            >
              MAELLO
            </text>
            <rect x="144" y="9" width="17" height="30" rx="2" fill={`url(#${collarGradId})`} />
            <line x1="149" y1="10" x2="149" y2="38" stroke="#082417" strokeWidth="1.4" />
            <line x1="155" y1="10" x2="155" y2="38" stroke="#082417" strokeWidth="1.4" />
            <rect x="161" y="11" width="16" height="26" rx="6" fill="#18201b" />
            <rect x="163" y="13" width="10" height="5" rx="2.5" fill="#ffffff" fillOpacity="0.16" />
          </svg>
        </div>
      </div>
    </div>
  );
}

/**
 * Renders rich 3D-shaded social media agency props stacked inside the Large Maello Cart,
 * tailored to each section (Services, Performance, Reels, Build, Contact).
 */
function CartCargoIllustration({
  variant,
  goldId,
  emeraldId,
  darkDeckId,
}: {
  variant: CartCargoVariant;
  goldId: string;
  emeraldId: string;
  darkDeckId: string;
}) {
  if (variant === 'performance') {
    return (
      <g>
        <rect
          x="74"
          y="48"
          width="24"
          height="52"
          rx="4"
          fill={`url(#${emeraldId})`}
          stroke="#ddb653"
          strokeWidth="1.8"
        />
        <rect
          x="104"
          y="30"
          width="26"
          height="70"
          rx="4"
          fill={`url(#${goldId})`}
          stroke="#fff2c2"
          strokeWidth="1.6"
        />
        <rect
          x="136"
          y="16"
          width="28"
          height="84"
          rx="4"
          fill={`url(#${emeraldId})`}
          stroke="#ddb653"
          strokeWidth="1.8"
        />
        <rect
          x="174"
          y="26"
          width="66"
          height="72"
          rx="8"
          transform="rotate(5 207 62)"
          fill={`url(#${darkDeckId})`}
          stroke={`url(#${goldId})`}
          strokeWidth="2.2"
        />
        <circle cx="207" cy="60" r="18" fill="none" stroke="#ddb653" strokeWidth="2.4" />
        <circle cx="207" cy="60" r="10" fill="none" stroke="#17a967" strokeWidth="2.4" />
        <circle cx="207" cy="60" r="4" fill="#f7e29a" />
      </g>
    );
  }

  if (variant === 'reels') {
    return (
      <g>
        <rect
          x="78"
          y="12"
          width="54"
          height="88"
          rx="9"
          transform="rotate(-6 105 56)"
          fill={`url(#${darkDeckId})`}
          stroke={`url(#${goldId})`}
          strokeWidth="2.4"
        />
        <polygon points="99,42 118,54 99,66" fill="#ddb653" />
        <rect x="88" y="76" width="32" height="4" rx="2" fill="#17a967" />

        <g transform="translate(142 22) rotate(5)">
          <rect
            x="0"
            y="18"
            width="82"
            height="58"
            rx="6"
            fill="#141e19"
            stroke={`url(#${goldId})`}
            strokeWidth="2.2"
          />
          <rect
            x="0"
            y="6"
            width="82"
            height="14"
            rx="3"
            transform="rotate(-9 0 18)"
            fill={`url(#${goldId})`}
          />
          <line x1="18" y1="7" x2="10" y2="18" stroke="#111714" strokeWidth="5" />
          <line x1="40" y1="4" x2="32" y2="15" stroke="#111714" strokeWidth="5" />
          <line x1="62" y1="1" x2="54" y2="12" stroke="#111714" strokeWidth="5" />
          <circle cx="41" cy="48" r="13" fill="none" stroke="#17a967" strokeWidth="2.2" />
          <polygon points="37,42 48,48 37,54" fill="#f7e29a" />
        </g>
      </g>
    );
  }

  if (variant === 'build') {
    return (
      <g>
        <g transform="translate(76 20) rotate(-4)">
          <rect
            x="0"
            y="0"
            width="104"
            height="76"
            rx="8"
            fill={`url(#${darkDeckId})`}
            stroke={`url(#${goldId})`}
            strokeWidth="2.2"
          />
          <rect x="0" y="0" width="104" height="16" rx="8" fill="#173b2b" />
          <circle cx="12" cy="8" r="2.8" fill="#ddb653" />
          <circle cx="22" cy="8" r="2.8" fill="#17a967" />
          <circle cx="32" cy="8" r="2.8" fill="#f5f5f0" fillOpacity="0.45" />
          <rect x="12" y="26" width="44" height="22" rx="4" fill={`url(#${emeraldId})`} />
          <rect x="62" y="26" width="30" height="8" rx="3" fill="#ddb653" />
          <rect x="62" y="39" width="24" height="6" rx="3" fill="#f5f5f0" fillOpacity="0.35" />
          <rect x="12" y="54" width="80" height="10" rx="4" fill="#ddb653" fillOpacity="0.28" />
        </g>
        <rect
          x="184"
          y="26"
          width="46"
          height="68"
          rx="6"
          transform="rotate(9 207 60)"
          fill={`url(#${goldId})`}
          stroke="#fff2c6"
          strokeWidth="1.6"
        />
        <rect
          x="192"
          y="36"
          width="30"
          height="18"
          rx="3"
          transform="rotate(9 207 60)"
          fill="#113b29"
        />
      </g>
    );
  }

  if (variant === 'contact') {
    return (
      <g>
        <g transform="translate(88 22) rotate(-3)">
          <rect
            x="0"
            y="10"
            width="136"
            height="74"
            rx="10"
            fill={`url(#${goldId})`}
            stroke="#fff3c8"
            strokeWidth="2"
          />
          <path
            d="M 4 14 L 68 54 L 132 14"
            fill="none"
            stroke="#5c3e09"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <circle
            cx="68"
            cy="52"
            r="15"
            fill={`url(#${emeraldId})`}
            stroke="#fff2c2"
            strokeWidth="2"
          />
          <text
            x="68"
            y="57"
            textAnchor="middle"
            fill="#f7e29a"
            fontSize="13"
            fontWeight="800"
            fontFamily="Georgia, serif"
          >
            M
          </text>
        </g>
      </g>
    );
  }

  return (
    <g>
      <rect
        x="76"
        y="20"
        width="64"
        height="78"
        rx="8"
        transform="rotate(-7 108 59)"
        fill={`url(#${emeraldId})`}
        stroke={`url(#${goldId})`}
        strokeWidth="2.2"
      />
      <circle cx="102" cy="46" r="12" fill="#0d1c15" stroke="#ddb653" strokeWidth="1.8" />
      <polygon points="99,41 108,46 99,51" fill="#ddb653" />
      <rect x="88" y="66" width="36" height="5" rx="2.5" fill="#f5f5f0" fillOpacity="0.85" />
      <rect x="88" y="75" width="24" height="4" rx="2" fill="#f7e29a" fillOpacity="0.7" />

      <rect
        x="128"
        y="14"
        width="74"
        height="86"
        rx="9"
        transform="rotate(2 165 57)"
        fill={`url(#${darkDeckId})`}
        stroke={`url(#${goldId})`}
        strokeWidth="2.4"
      />
      <rect
        x="142"
        y="28"
        width="46"
        height="28"
        rx="5"
        fill="#17a967"
        fillOpacity="0.3"
        stroke="#17a967"
        strokeWidth="1.4"
      />
      <path
        d="M 148 48 L 158 38 L 167 43 L 181 31"
        fill="none"
        stroke="#f7e29a"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="142" y="66" width="46" height="6" rx="3" fill="#ddb653" />
      <rect x="142" y="77" width="32" height="5" rx="2.5" fill="#f5f5f0" fillOpacity="0.45" />

      <rect
        x="194"
        y="30"
        width="44"
        height="66"
        rx="7"
        transform="rotate(10 216 63)"
        fill={`url(#${goldId})`}
        stroke="#fff3c8"
        strokeWidth="1.6"
      />
      <path
        d="M 216 48 L 220 58 L 230 61 L 220 64 L 216 74 L 212 64 L 202 61 L 212 58 Z"
        fill="#0d1611"
      />
    </g>
  );
}

/**
 * In-Body Full-Viewport Scroll-Down Cart Pull:
 * - Zero top header rail! The LARGE 3D Maello Tow-Cart drives directly through the
 *   SECTION BODY on the exact same horizontal level as the content.
 * - Initially the section body is 100% EMPTY (both cart and content sit off-screen).
 * - As you scroll down, the large 3D cart rolls right into the body from Right → Left
 *   (or Left → Right), tethered horizontally by a taut braided golden tow-cable bolted
 *   directly to the leading SIDE wall of the section content — pulling all writing,
 *   headings, buttons, and photo cards straight across the empty body into center,
 *   then smoothly unhitching and rolling off the opposite exit edge (fully reversible).
 */
export function CartPullTrack({
  label,
  direction = 'right-to-left',
  variant = 'services',
  maxWidth = '7xl',
  scrollEnd = 'top 14%',
  reducedMotion = false,
  children,
}: {
  label: string;
  direction?: 'left-to-right' | 'right-to-left';
  variant?: CartCargoVariant;
  maxWidth?: '7xl' | '5xl';
  scrollEnd?: string;
  reducedMotion?: boolean;
  children: ReactNode;
}) {
  const uid = useId().replace(/:/g, '');
  const cartGoldId = `cartGold-${uid}`;
  const cartGoldDarkId = `cartGoldDark-${uid}`;
  const cartEmeraldId = `cartEmerald-${uid}`;
  const cartDeckId = `cartDeck-${uid}`;
  const beamId = `cartBeam-${uid}`;
  const cableGradId = `cartCable-${uid}`;

  const wrapRef = useRef<HTMLDivElement>(null);
  const bodyRailRef = useRef<HTMLDivElement>(null);
  const towTrailRef = useRef<HTMLDivElement>(null);
  const cartRef = useRef<HTMLDivElement>(null);
  const wheelLRef = useRef<SVGGElement>(null);
  const wheelRRef = useRef<SVGGElement>(null);
  const wheelSparksRef = useRef<SVGGElement>(null);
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
    const wrap = wrapRef.current;
    const bodyRail = bodyRailRef.current;
    const towTrail = towTrailRef.current;
    const cart = cartRef.current;
    const cargo = cargoRef.current;
    const sideClamp = sideClampRef.current;
    if (!wrap || !bodyRail || !towTrail || !cart || !cargo || !sideClamp) return;

    if (reducedMotion) {
      cargo.style.transform = 'none';
      cargo.style.opacity = '1';
      return;
    }

    const isLTR = direction === 'left-to-right';
    const maxWpx = maxWidth === '5xl' ? 1024 : 1280;
    const proxy = { p: 0 };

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

      // Vertical body lane: sits right in the middle of short sections and upper-middle of tall sections
      const railY = Math.round(Math.min(wrapH * 0.48, isNarrow ? 210 : 275));
      const cartTopY = railY - cartH;
      const hitchY = railY - 0.305 * cartH;

      bodyRail.style.top = `${railY}px`;
      towTrail.style.top = `${railY}px`;

      // Phase 1 (0.00 -> 0.88): Rigid in-body train hauls entire section from 100% OFF-SCREEN -> centered (0px)
      // Phase 2 (0.88 -> 1.00): Content locks centered; cart smoothly unhitches and exits off the far side
      const pullT = Math.min(1, p / 0.88);
      const eased = 1 - Math.pow(1 - pullT, 1.7);
      const exitT = p > 0.88 ? Math.min(1, (p - 0.88) / 0.12) : 0;

      // Exact rigid train start distance so BOTH cart and content begin 100% off-screen (EMPTY body!)
      const cartStartX = isLTR ? -(cartW * 0.5 + 24) : W + cartW * 0.5 + 24;
      const pullDist = isLTR
        ? W - padX - (cartStartX - rearOffset - towBarLen)
        : cartStartX + rearOffset + towBarLen - padX;

      // Entire section body (writing, headlines, cards & photos) glides horizontally from off-screen -> 0px
      const cargoX = (isLTR ? -1 : 1) * pullDist * (1 - eased);
      const cargoRotY = (isLTR ? 1 : -1) * 6.5 * (1 - eased);

      if (pullT >= 0.999) {
        cargo.style.transform = 'none';
      } else {
        cargo.style.transform = `perspective(1600px) translate3d(${cargoX.toFixed(1)}px, 0px, 0px) rotateY(${cargoRotY.toFixed(2)}deg)`;
      }
      cargo.style.opacity = '1';

      // Leading vertical side edge of the sliding section body where the horizontal tow-cable bolts on!
      const cargoSideX = isLTR ? W - padX + cargoX : padX + cargoX;

      // Cart leads straight ahead of the content's leading side edge, then glides cleanly off exit
      const exitPush = exitT * (cartW * 0.85 + 90);
      const cartHitchBaseX = isLTR ? cargoSideX + towBarLen : cargoSideX - towBarLen;
      const cartCenterX = isLTR
        ? cartHitchBaseX + rearOffset + exitPush
        : cartHitchBaseX - rearOffset - exitPush;
      const cartHitchX = isLTR ? cartCenterX - rearOffset : cartCenterX + rearOffset;

      const bounceY = Math.sin(pullT * Math.PI * 18) * 2.8 * (1 - exitT);
      const tiltPitch = (isLTR ? -1 : 1) * 2.2 * (1 - pullT) * Math.sin(pullT * Math.PI);

      cart.style.top = `${(cartTopY + bounceY).toFixed(1)}px`;
      cart.style.left = `${cartCenterX.toFixed(1)}px`;
      cart.style.transform = `translateX(-50%) rotate(${tiltPitch.toFixed(2)}deg) scaleX(${isLTR ? 1 : -1})`;
      cart.style.opacity = `${(1 - exitT * 0.92).toFixed(2)}`;

      // Chunky spoked tires rotate in direct lockstep with horizontal distance travelled
      const distTravelled = Math.abs(cartCenterX - cartStartX);
      const wheelDeg = (isLTR ? 1 : -1) * (distTravelled / 0.85);
      if (wheelLRef.current) {
        wheelLRef.current.style.transform = `rotate(${wheelDeg.toFixed(1)}deg)`;
      }
      if (wheelRRef.current) {
        wheelRRef.current.style.transform = `rotate(${wheelDeg.toFixed(1)}deg)`;
      }

      if (wheelSparksRef.current) {
        const sparkOpacity = pullT > 0.02 && pullT < 0.96 ? 0.92 * (1 - exitT) : 0;
        wheelSparksRef.current.style.opacity = sparkOpacity.toFixed(2);
      }

      // Studio body floor line + golden tire trail fade away once cart finishes delivering
      const railFade = 1 - exitT;
      bodyRail.style.opacity = `${(0.75 * railFade).toFixed(2)}`;

      const trailStart = Math.max(0, Math.min(W, Math.min(cartStartX, cartCenterX)));
      const trailEnd = Math.max(0, Math.min(W, Math.max(cartStartX, cartCenterX)));
      towTrail.style.left = `${trailStart.toFixed(1)}px`;
      towTrail.style.width = `${Math.max(0, trailEnd - trailStart).toFixed(1)}px`;
      towTrail.style.opacity = `${railFade.toFixed(2)}`;

      // Empty-body prompt visible ONLY while body is empty, fades out swiftly as cart pulls content in
      if (emptyHintRef.current) {
        emptyHintRef.current.style.top = `${Math.max(24, railY - 46)}px`;
        const hintOpacity = Math.max(0, 1 - pullT * 4.2);
        emptyHintRef.current.style.opacity = hintOpacity.toFixed(2);
      }

      // Side Tow-Hitch Clamp bolted vertically onto the leading edge of the sliding content
      sideClamp.style.top = `${hitchY.toFixed(1)}px`;
      sideClamp.style.left = `${(isLTR ? W - padX : padX).toFixed(1)}px`;
      sideClamp.style.opacity = `${(pullT > 0.01 ? 1 - exitT : 0).toFixed(2)}`;

      // Straight HORIZONTAL taut braided golden tow-cable connecting Cart Rear Bumper -> Content Side Clamp
      const y1 = hitchY + bounceY;
      const y2 = hitchY;
      const midX = (cartHitchX + cargoSideX) * 0.5;
      const sag = 3 + Math.sin(pullT * Math.PI * 10) * 1.5;
      const pathD = `M ${cartHitchX.toFixed(1)} ${y1.toFixed(1)} Q ${midX.toFixed(1)} ${((y1 + y2) * 0.5 + sag).toFixed(1)} ${cargoSideX.toFixed(1)} ${y2.toFixed(1)}`;
      const cableAlpha = pullT > 0.01 ? Math.max(0, 1 - exitT * 1.45) : 0;

      if (cableSvgRef.current) {
        cableSvgRef.current.setAttribute('viewBox', `0 0 ${W} ${wrapH}`);
      }
      if (cableGlowRef.current) {
        cableGlowRef.current.setAttribute('d', pathD);
        cableGlowRef.current.style.opacity = `${(0.85 * cableAlpha).toFixed(2)}`;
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

    const tween = gsap.to(proxy, {
      p: 1,
      ease: 'none',
      onUpdate: update,
      scrollTrigger: {
        trigger: wrap,
        start: 'top 92%',
        end: scrollEnd,
        scrub: 0.72,
        invalidateOnRefresh: true,
      },
    });

    const onResize = () => {
      update();
      ScrollTrigger.refresh();
    };
    window.addEventListener('resize', onResize);

    return () => {
      window.removeEventListener('resize', onResize);
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, [direction, maxWidth, reducedMotion, scrollEnd]);

  const innerMaxClass = maxWidth === '5xl' ? 'max-w-5xl' : 'max-w-7xl';

  return (
    <div ref={wrapRef} className="relative w-full overflow-x-clip">
      {/* IN-BODY HORIZONTAL STUDIO FLOOR RAIL (Fades Out Once Content Arrives) */}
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

      {/* EMPTY-BODY SCROLL CUE — Visible Only While Section Body Starts Empty */}
      {!reducedMotion && (
        <div
          ref={emptyHintRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 z-10 flex flex-col items-center gap-2 px-6 text-center"
          style={{ top: '170px' }}
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-[#ddb653]/30 bg-[#0b120e]/75 px-4 py-1.5 text-[10px] font-bold tracking-[0.22em] text-[#ddb653] uppercase backdrop-blur-md">
            <span className="h-2 w-2 rounded-full bg-[#17a967] shadow-[0_0_8px_#17a967]" />
            {label}
          </span>
        </div>
      )}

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
          <circle ref={cartHitchDotRef} r="6.5" fill="#f7e29a" stroke="#111613" strokeWidth="2.2" />
          <circle
            ref={cargoHitchDotRef}
            r="6.5"
            fill="#17a967"
            stroke="#f7e29a"
            strokeWidth="2.2"
          />
        </svg>
      )}

      {/* LARGE 3D-SHADED MAELLO STUDIO TOW-CART DRIVING DIRECTLY THROUGH THE SECTION BODY */}
      {!reducedMotion && (
        <div
          ref={cartRef}
          aria-hidden="true"
          className="pointer-events-none absolute z-30 will-change-transform"
          style={{
            top: '80px',
            left: direction === 'left-to-right' ? '-220px' : 'calc(100% + 220px)',
          }}
        >
          <svg
            viewBox="0 0 360 185"
            className="h-[104px] w-[200px] drop-shadow-[0_22px_28px_rgba(0,0,0,0.75)] sm:h-[154px] sm:w-[296px] md:h-[176px] md:w-[342px]"
          >
            <defs>
              <linearGradient id={cartGoldId} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#fff2be" />
                <stop offset="48%" stopColor="#ddb653" />
                <stop offset="100%" stopColor="#896012" />
              </linearGradient>
              <linearGradient id={cartGoldDarkId} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#cfa43f" />
                <stop offset="100%" stopColor="#5e400a" />
              </linearGradient>
              <linearGradient id={cartEmeraldId} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#2de08b" />
                <stop offset="60%" stopColor="#148f56" />
                <stop offset="100%" stopColor="#093c24" />
              </linearGradient>
              <linearGradient id={cartDeckId} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#1d2822" />
                <stop offset="100%" stopColor="#0a0e0c" />
              </linearGradient>
              <linearGradient id={beamId} x1="0%" y1="50%" x2="100%" y2="50%">
                <stop offset="0%" stopColor="#f8e49e" stopOpacity="0.56" />
                <stop offset="100%" stopColor="#f8e49e" stopOpacity="0" />
              </linearGradient>
            </defs>

            <ellipse cx="182" cy="176" rx="126" ry="7" fill="#000000" fillOpacity="0.52" />
            <polygon points="304,104 358,76 358,158 304,126" fill={`url(#${beamId})`} />

            <g ref={wheelSparksRef} style={{ opacity: 0 }}>
              <line
                x1="12"
                y1="158"
                x2="58"
                y2="158"
                stroke="#ddb653"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeOpacity="0.8"
              />
              <line
                x1="28"
                y1="168"
                x2="66"
                y2="168"
                stroke="#17a967"
                strokeWidth="2"
                strokeLinecap="round"
                strokeOpacity="0.82"
              />
              <circle cx="38" cy="148" r="2.6" fill="#f7e29a" />
              <circle cx="22" cy="162" r="2" fill="#2de08b" />
            </g>

            <polygon
              points="56,64 268,64 256,118 68,118"
              fill="#0b1510"
              fillOpacity="0.78"
              stroke={`url(#${cartGoldDarkId})`}
              strokeWidth="2.2"
            />

            <CartCargoIllustration
              variant={variant}
              goldId={cartGoldId}
              emeraldId={cartEmeraldId}
              darkDeckId={cartDeckId}
            />

            <path
              d="M 24 44 L 46 44 L 62 122 L 288 122 L 308 66 L 52 66"
              fill="rgba(17, 59, 41, 0.28)"
              stroke={`url(#${cartGoldId})`}
              strokeWidth="5.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <rect x="18" y="38" width="22" height="11" rx="5.5" fill={`url(#${cartEmeraldId})`} />

            <line
              x1="56"
              y1="88"
              x2="298"
              y2="88"
              stroke={`url(#${cartGoldId})`}
              strokeWidth="3"
              strokeOpacity="0.85"
            />
            <line
              x1="122"
              y1="66"
              x2="128"
              y2="120"
              stroke="#ddb653"
              strokeOpacity="0.58"
              strokeWidth="2.4"
            />
            <line
              x1="184"
              y1="66"
              x2="184"
              y2="120"
              stroke="#ddb653"
              strokeOpacity="0.58"
              strokeWidth="2.4"
            />
            <line
              x1="246"
              y1="66"
              x2="240"
              y2="120"
              stroke="#ddb653"
              strokeOpacity="0.58"
              strokeWidth="2.4"
            />

            <path
              d="M 42 114 L 304 114 L 312 132 L 298 144 L 50 144 L 36 130 Z"
              fill={`url(#${cartDeckId})`}
              stroke={`url(#${cartGoldId})`}
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <rect x="86" y="136" width="184" height="4" rx="2" fill="#17a967" />

            <rect x="126" y="119" width="104" height="16" rx="4" fill={`url(#${cartGoldId})`} />
            <text
              x="178"
              y="130.5"
              textAnchor="middle"
              fill="#0b100d"
              fontSize="10"
              fontWeight="900"
              letterSpacing="2.8"
            >
              MAELLO
            </text>

            <rect
              x="298"
              y="108"
              width="12"
              height="18"
              rx="4"
              fill="#fff3c6"
              stroke="#ddb653"
              strokeWidth="2"
            />

            <rect x="26" y="122" width="16" height="12" rx="3" fill={`url(#${cartGoldId})`} />
            <circle
              cx="22"
              cy="128"
              r="8.5"
              fill="#0d120f"
              stroke={`url(#${cartGoldId})`}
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
                stroke={`url(#${cartGoldId})`}
                strokeWidth="4.5"
              />
              <line x1="96" y1="125" x2="96" y2="167" stroke="#ddb653" strokeWidth="3" />
              <line x1="75" y1="146" x2="117" y2="146" stroke="#ddb653" strokeWidth="3" />
              <line x1="81" y1="131" x2="111" y2="161" stroke="#ddb653" strokeWidth="2.4" />
              <line x1="111" y1="131" x2="81" y2="161" stroke="#ddb653" strokeWidth="2.4" />
              <circle
                cx="96"
                cy="146"
                r="7.5"
                fill={`url(#${cartEmeraldId})`}
                stroke="#f7e29a"
                strokeWidth="2"
              />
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
                stroke={`url(#${cartGoldId})`}
                strokeWidth="4.5"
              />
              <line x1="258" y1="125" x2="258" y2="167" stroke="#ddb653" strokeWidth="3" />
              <line x1="237" y1="146" x2="279" y2="146" stroke="#ddb653" strokeWidth="3" />
              <line x1="243" y1="131" x2="273" y2="161" stroke="#ddb653" strokeWidth="2.4" />
              <line x1="273" y1="131" x2="243" y2="161" stroke="#ddb653" strokeWidth="2.4" />
              <circle
                cx="258"
                cy="146"
                r="7.5"
                fill={`url(#${cartEmeraldId})`}
                stroke="#f7e29a"
                strokeWidth="2"
              />
            </g>
          </svg>
        </div>
      )}

      {/* FULL-WIDTH SLIDING SECTION BODY (Starts 100% Off-Screen -> Pulled Horizontally to 0px!) */}
      <div ref={cargoRef} className="relative z-20 w-full will-change-transform">
        {/* Metallic Side Tow-Clamp Bolted Directly to the Leading Side Edge of the Section Body */}
        {!reducedMotion && (
          <div
            ref={sideClampRef}
            aria-hidden="true"
            className="maello-hitch-clamp pointer-events-none absolute z-30 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1 rounded-full border border-[#ddb653]/75 bg-[#0c1410]/95 px-2 py-3 shadow-[0_8px_22px_rgba(0,0,0,0.55)]"
            style={{ top: '165px', left: direction === 'left-to-right' ? '92%' : '8%' }}
          >
            <span className="h-2.5 w-2.5 rounded-full bg-[#17a967] shadow-[0_0_10px_#17a967]" />
            <span className="h-8 w-[2px] rounded-full bg-gradient-to-b from-[#ddb653] via-[#f7e29a] to-[#17a967]" />
            <span className="h-2 w-2 rounded-full bg-[#ddb653]" />
          </div>
        )}

        {/* Centered Editorial Section Body Pulled Cleanly Into View */}
        <div className={`relative mx-auto w-full ${innerMaxClass} px-5 sm:px-6`}>{children}</div>
      </div>
    </div>
  );
}

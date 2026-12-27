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
        start: 'top 90%',
        end: 'top 30%',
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
            {/* Graphite Nib Tip (left origin x=2, y=24 so nib contacts ink stroke) */}
            <polygon points="1,24 16,18 16,30" fill="#18201b" />
            {/* Tapered Cedar Wood Cone */}
            <polygon points="16,18 42,10 42,38 16,30" fill={`url(#${woodGradId})`} />
            {/* 3D Faceted Hexagonal Brushed-Gold Barrel */}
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
            {/* Emerald Metallic Crimped Ferrule */}
            <rect x="144" y="9" width="17" height="30" rx="2" fill={`url(#${collarGradId})`} />
            <line x1="149" y1="10" x2="149" y2="38" stroke="#082417" strokeWidth="1.4" />
            <line x1="155" y1="10" x2="155" y2="38" stroke="#082417" strokeWidth="1.4" />
            {/* Matte Obsidian End Cap */}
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
        {/* Glowing 3D Ascending Growth Bar Pillars */}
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
        {/* Rising Target Ring Card */}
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
        {/* 9:16 Glowing Vertical Reel Frame */}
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

        {/* Cinema Clapperboard */}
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
        {/* Sleek 3D Angled Website Browser Window */}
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
        {/* Luxury Brand Swatch Fan */}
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
        {/* Golden Sealed Maello Campaign Brief Envelope */}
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
          {/* Emerald Wax Seal */}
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

  // Default: 'services' — Full-Stack Social Media Strategy Boards & Creative Reels Stack
  return (
    <g>
      {/* Emerald Social Media Post Board */}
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

      {/* Center Dark Editorial Campaign Deck */}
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

      {/* Right Golden Spark / Megaphone Creative Card */}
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
 * Scroll-driven LARGE 3D-Shaded Maello Studio Tow-Cart that drives boldly across
 * the screen on scroll down with chunky rotating spoked tires, headlight beam,
 * and a LIVE taut braided golden tow-cable bolted directly to the entire section's
 * content (headings, writing, cards & photos) — physically pulling everything into
 * centered view (and cleanly reversing on scroll up).
 */
export function CartPullTrack({
  label,
  direction = 'left-to-right',
  variant = 'services',
  reducedMotion = false,
  children,
}: {
  label: string;
  direction?: 'left-to-right' | 'right-to-left';
  variant?: CartCargoVariant;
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
  const stageRef = useRef<HTMLDivElement>(null);
  const cartRef = useRef<HTMLDivElement>(null);
  const wheelLRef = useRef<SVGGElement>(null);
  const wheelRRef = useRef<SVGGElement>(null);
  const wheelSparksRef = useRef<SVGGElement>(null);
  const towLineRef = useRef<HTMLDivElement>(null);
  const cableSvgRef = useRef<SVGSVGElement>(null);
  const cableGlowRef = useRef<SVGPathElement>(null);
  const cablePathRef = useRef<SVGPathElement>(null);
  const cableBraidRef = useRef<SVGPathElement>(null);
  const cartHitchDotRef = useRef<SVGCircleElement>(null);
  const cargoHitchDotRef = useRef<SVGCircleElement>(null);
  const bracketRef = useRef<HTMLDivElement>(null);
  const cargoRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const stage = stageRef.current;
    const cart = cartRef.current;
    const cargo = cargoRef.current;
    const towLine = towLineRef.current;
    const bracket = bracketRef.current;
    if (!wrap || !stage || !cart || !cargo || !towLine || !bracket) return;

    if (reducedMotion) {
      cargo.style.transform = 'none';
      cargo.style.opacity = '1';
      return;
    }

    const isLTR = direction === 'left-to-right';
    const proxy = { p: 0 };

    const update = () => {
      const p = proxy.p;
      const W = Math.max(320, stage.clientWidth);
      const stageH = stage.clientHeight || 168;
      const cartW = cart.offsetWidth || (W < 640 ? 192 : 336);
      const cartH = cart.offsetHeight || cartW * 0.52;
      const isNarrow = W < 640;

      // Phase 1 (0 -> 0.84): Heavy cart actively hauling writing + cards into center
      // Phase 2 (0.84 -> 1.0): Cargo locks crisply centered while cable relaxes
      const pullT = Math.min(1, p / 0.84);
      const eased = 1 - Math.pow(1 - pullT, 2.25);
      const slackT = p > 0.84 ? Math.min(1, (p - 0.84) / 0.16) : 0;

      const pullDist = isNarrow ? Math.min(W * 0.4, 148) : Math.min(W * 0.54, 620);
      const anchorRatio = isNarrow ? 0.44 : 0.62;
      const cartStartPct = isNarrow ? 48 : 30;
      const cartEndPct = isNarrow ? 79 : 86;

      // Cart travels boldly across the studio track
      const cartPct = isLTR
        ? cartStartPct + eased * (cartEndPct - cartStartPct)
        : 100 - cartStartPct - eased * (cartEndPct - cartStartPct);

      const bounceY = Math.sin(pullT * Math.PI * 14) * 2.6 * (1 - pullT * 0.65);
      const tiltPitch = (isLTR ? -1 : 1) * 2.2 * (1 - pullT) * Math.sin(pullT * Math.PI);

      cart.style.left = `${cartPct.toFixed(2)}%`;
      cart.style.transform = `translate(-50%, ${bounceY.toFixed(1)}px) rotate(${tiltPitch.toFixed(2)}deg) scaleX(${isLTR ? 1 : -1})`;

      // Chunky spoked tires rotate smoothly in sync with travel distance
      const wheelDeg = (isLTR ? 1 : -1) * eased * 1080;
      if (wheelLRef.current) {
        wheelLRef.current.style.transform = `rotate(${wheelDeg.toFixed(1)}deg)`;
      }
      if (wheelRRef.current) {
        wheelRRef.current.style.transform = `rotate(${wheelDeg.toFixed(1)}deg)`;
      }

      // Subtle golden motion sparks behind tires while actively pulling
      if (wheelSparksRef.current) {
        const sparkOpacity = pullT > 0.03 && pullT < 0.96 ? 0.85 * (1 - slackT) : 0;
        wheelSparksRef.current.style.opacity = sparkOpacity.toFixed(2);
      }

      // Luminous golden tire track illuminated behind the rolling cart
      const trackStart = isLTR ? cartStartPct : cartPct;
      const trackWidth = Math.max(
        3,
        Math.abs(cartPct - (isLTR ? cartStartPct : 100 - cartStartPct))
      );
      towLine.style.left = `${trackStart.toFixed(2)}%`;
      towLine.style.width = `${trackWidth.toFixed(2)}%`;

      // ENTIRE section (writing, headlines, paragraphs, cards & photos) physically pulled in!
      const cargoX = (isLTR ? -1 : 1) * pullDist * (1 - eased);
      const cargoLiftY = 24 * (1 - eased);
      const cargoRotY = (isLTR ? 1 : -1) * 8.5 * (1 - eased);
      const cargoScale = 0.95 + 0.05 * eased;

      if (pullT >= 0.999) {
        cargo.style.transform = 'none';
      } else {
        cargo.style.transform = `perspective(1350px) translate3d(${cargoX.toFixed(1)}px, ${cargoLiftY.toFixed(1)}px, 0) rotateY(${cargoRotY.toFixed(2)}deg) scale(${cargoScale.toFixed(4)})`;
      }
      cargo.style.opacity = `${Math.min(1, 0.32 + eased * 0.88).toFixed(3)}`;

      // Position visible metallic hitch clamp right on top of the pulled content
      const bracketLeftPct = isLTR ? anchorRatio * 100 : (1 - anchorRatio) * 100;
      bracket.style.left = `${bracketLeftPct.toFixed(1)}%`;

      // Compute LIVE pixel-exact SVG Tow-Cable between Cart Rear Shackle & Cargo Clamp!
      const cartCenterX = (cartPct / 100) * W;
      const cartHitchX = isLTR ? cartCenterX - 0.435 * cartW : cartCenterX + 0.435 * cartW;
      const cartHitchY = stageH - 12 - 0.305 * cartH + bounceY;

      const cargoHitchX = (isLTR ? anchorRatio * W : (1 - anchorRatio) * W) + cargoX;
      const cargoHitchY = stageH + 20 + cargoLiftY;

      // Cable pulls razor-taut under load, then relaxes into a natural catenary once delivered
      const midX = (cartHitchX + cargoHitchX) * 0.5;
      const sag = 8 + slackT * 34;
      const midY = (cartHitchY + cargoHitchY) * 0.5 + sag;
      const pathD = `M ${cartHitchX.toFixed(1)} ${cartHitchY.toFixed(1)} Q ${midX.toFixed(1)} ${midY.toFixed(1)} ${cargoHitchX.toFixed(1)} ${cargoHitchY.toFixed(1)}`;

      if (cableSvgRef.current) {
        cableSvgRef.current.setAttribute('viewBox', `0 0 ${W} ${stageH + 56}`);
      }
      if (cableGlowRef.current) {
        cableGlowRef.current.setAttribute('d', pathD);
        cableGlowRef.current.style.opacity = `${(0.75 - slackT * 0.45).toFixed(2)}`;
      }
      if (cablePathRef.current) {
        cablePathRef.current.setAttribute('d', pathD);
        cablePathRef.current.style.opacity = `${(1 - slackT * 0.45).toFixed(2)}`;
      }
      if (cableBraidRef.current) {
        cableBraidRef.current.setAttribute('d', pathD);
        cableBraidRef.current.style.strokeDashoffset = `${(-eased * 180).toFixed(1)}`;
        cableBraidRef.current.style.opacity = `${(0.85 - slackT * 0.5).toFixed(2)}`;
      }
      if (cartHitchDotRef.current) {
        cartHitchDotRef.current.setAttribute('cx', cartHitchX.toFixed(1));
        cartHitchDotRef.current.setAttribute('cy', cartHitchY.toFixed(1));
      }
      if (cargoHitchDotRef.current) {
        cargoHitchDotRef.current.setAttribute('cx', cargoHitchX.toFixed(1));
        cargoHitchDotRef.current.setAttribute('cy', cargoHitchY.toFixed(1));
      }
    };

    update();

    const tween = gsap.to(proxy, {
      p: 1,
      ease: 'none',
      onUpdate: update,
      scrollTrigger: {
        trigger: wrap,
        start: 'top 94%',
        end: 'top 14%',
        scrub: 0.75,
        invalidateOnRefresh: true,
      },
    });

    const onResize = () => update();
    window.addEventListener('resize', onResize);

    return () => {
      window.removeEventListener('resize', onResize);
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, [direction, reducedMotion]);

  return (
    <div ref={wrapRef} className="relative overflow-x-clip pt-2">
      {/* Studio Rail + LARGE 3D-Shaded Gold & Emerald Maello Tow-Cart */}
      <div ref={stageRef} className="relative mb-5 h-32 w-full sm:h-44 md:h-48" aria-hidden="true">
        {/* Subtle 3D Studio Floor Roadway & Metallic Rail */}
        <div className="maello-cart-rail absolute inset-x-0 bottom-3 h-[3px] rounded-full bg-gradient-to-r from-transparent via-white/18 to-transparent" />
        <div className="absolute inset-x-6 bottom-1 h-px bg-gradient-to-r from-transparent via-[#ddb653]/25 to-transparent" />

        {/* Luminous Golden Tire Trail Swept by the Rolling Cart */}
        <div
          ref={towLineRef}
          className="absolute bottom-3 h-[3px] rounded-full bg-gradient-to-r from-[#17a967] via-[#ddb653] to-[#f8e49e] shadow-[0_0_16px_rgba(221,182,83,0.65)]"
          style={{ width: '8%', left: direction === 'left-to-right' ? '30%' : '62%' }}
        />

        {/* Editorial Rail Caption Sitting Opposite the Cart Arrival Side */}
        <div
          className={`absolute bottom-7 flex items-center gap-2 ${
            direction === 'left-to-right' ? 'left-0' : 'right-0'
          }`}
        >
          <span className="h-2 w-2 rounded-full bg-[#17a967] shadow-[0_0_10px_#17a967]" />
          <span className="text-[10px] font-bold tracking-[0.24em] text-[#ddb653]/90 uppercase sm:text-[11px]">
            {label}
          </span>
        </div>

        {/* LIVE Dynamic Braided Tow-Cable SVG Stretching From Cart Hitch -> Cargo Clamp */}
        {!reducedMotion && (
          <svg
            ref={cableSvgRef}
            className="pointer-events-none absolute top-0 left-0 z-30 h-[calc(100%+56px)] w-full overflow-visible"
          >
            <defs>
              <linearGradient id={cableGradId} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#17a967" />
                <stop offset="50%" stopColor="#ddb653" />
                <stop offset="100%" stopColor="#f8e49e" />
              </linearGradient>
            </defs>
            {/* Outer Golden Tension Glow */}
            <path
              ref={cableGlowRef}
              fill="none"
              stroke="rgba(221,182,83,0.38)"
              strokeWidth="9"
              strokeLinecap="round"
            />
            {/* Core Braided Steel-Gold Tow Cable */}
            <path
              ref={cablePathRef}
              fill="none"
              stroke={`url(#${cableGradId})`}
              strokeWidth="4"
              strokeLinecap="round"
            />
            {/* Animated Metallic Rope Links Along the Cable */}
            <path
              ref={cableBraidRef}
              fill="none"
              stroke="#1b1507"
              strokeWidth="2"
              strokeDasharray="6 8"
              strokeLinecap="round"
            />
            {/* Tow-Ring Couplers at Both Ends */}
            <circle ref={cartHitchDotRef} r="5.5" fill="#f7e29a" stroke="#111613" strokeWidth="2" />
            <circle
              ref={cargoHitchDotRef}
              r="5.5"
              fill="#17a967"
              stroke="#f7e29a"
              strokeWidth="2"
            />
          </svg>
        )}

        {/* LARGE 3D-SHADED MAELLO STUDIO TOW-CART */}
        <div
          ref={cartRef}
          className="pointer-events-none absolute bottom-3 z-20 will-change-transform"
          style={{ left: direction === 'left-to-right' ? '30%' : '70%' }}
        >
          <svg
            viewBox="0 0 360 185"
            className="h-[104px] w-[200px] drop-shadow-[0_18px_24px_rgba(0,0,0,0.68)] sm:h-[154px] sm:w-[296px] md:h-[176px] md:w-[342px]"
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
                <stop offset="0%" stopColor="#f8e49e" stopOpacity="0.48" />
                <stop offset="100%" stopColor="#f8e49e" stopOpacity="0" />
              </linearGradient>
            </defs>

            {/* Contact Ground Shadow Directly Beneath Tires */}
            <ellipse cx="182" cy="176" rx="126" ry="7" fill="#000000" fillOpacity="0.48" />

            {/* Forward Golden Headlight Beam Cone */}
            <polygon points="304,104 358,76 358,158 304,126" fill={`url(#${beamId})`} />

            {/* Trailing Motion Dust & Golden Sparks Behind Wheels */}
            <g ref={wheelSparksRef} style={{ opacity: 0 }}>
              <line
                x1="12"
                y1="158"
                x2="58"
                y2="158"
                stroke="#ddb653"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeOpacity="0.7"
              />
              <line
                x1="28"
                y1="168"
                x2="66"
                y2="168"
                stroke="#17a967"
                strokeWidth="2"
                strokeLinecap="round"
                strokeOpacity="0.75"
              />
              <circle cx="38" cy="148" r="2.6" fill="#f7e29a" />
              <circle cx="22" cy="162" r="2" fill="#2de08b" />
            </g>

            {/* Back Wall of 3D Studio Crate (Depth Plane) */}
            <polygon
              points="56,64 268,64 256,118 68,118"
              fill="#0b1510"
              fillOpacity="0.75"
              stroke={`url(#${cartGoldDarkId})`}
              strokeWidth="2.2"
            />

            {/* Tailored 3D Social Media Agency Cargo Stacked Inside Cart */}
            <CartCargoIllustration
              variant={variant}
              goldId={cartGoldId}
              emeraldId={cartEmeraldId}
              darkDeckId={cartDeckId}
            />

            {/* Heavy 3D Brushed-Gold Roll-Cage & Rear Push Handle */}
            <path
              d="M 24 44 L 46 44 L 62 122 L 288 122 L 308 66 L 52 66"
              fill="rgba(17, 59, 41, 0.28)"
              stroke={`url(#${cartGoldId})`}
              strokeWidth="5.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Ergonomic Emerald Grip Handle */}
            <rect x="18" y="38" width="22" height="11" rx="5.5" fill={`url(#${cartEmeraldId})`} />

            {/* Front Cage Cross-Rails Giving True 3D Depth */}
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

            {/* Armored Matte-Obsidian 3D Lower Chassis Deck */}
            <path
              d="M 42 114 L 304 114 L 312 132 L 298 144 L 50 144 L 36 130 Z"
              fill={`url(#${cartDeckId})`}
              stroke={`url(#${cartGoldId})`}
              strokeWidth="3"
              strokeLinejoin="round"
            />
            {/* Glowing Emerald Underglow Strip */}
            <rect x="86" y="136" width="184" height="4" rx="2" fill="#17a967" />

            {/* Embossed Gold MAELLO Side Nameplate */}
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

            {/* Front LED Headlamp Housing */}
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

            {/* Heavy Rear Tow-Hitch Bracket & Shackle Ring (Cable Attaches Here at x=22, y=128) */}
            <rect x="26" y="122" width="16" height="12" rx="3" fill={`url(#${cartGoldId})`} />
            <circle
              cx="22"
              cy="128"
              r="8.5"
              fill="#0d120f"
              stroke={`url(#${cartGoldId})`}
              strokeWidth="3.5"
            />

            {/* CHUNKY 3D ROTATING REAR WHEEL */}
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

            {/* CHUNKY 3D ROTATING FRONT WHEEL */}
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
      </div>

      {/* Cargo Content (ALL Writing, Headings, Cards & Photos) Pulled Smoothly Into Frame */}
      <div ref={cargoRef} className="relative pt-4 will-change-transform">
        {/* Subtle Metallic Harness Rail + Golden Tow-Clamp Physically Anchored to Pulled Section */}
        {!reducedMotion && (
          <>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#ddb653]/45 to-transparent"
            />
            <div
              ref={bracketRef}
              aria-hidden="true"
              className="maello-hitch-clamp pointer-events-none absolute -top-3 z-20 flex -translate-x-1/2 items-center gap-1.5 rounded-full border border-[#ddb653]/65 bg-[#0c1410]/95 px-3 py-1 shadow-[0_6px_18px_rgba(0,0,0,0.45)]"
              style={{ left: direction === 'left-to-right' ? '62%' : '38%' }}
            >
              <span className="h-2 w-2 rounded-full bg-[#17a967] shadow-[0_0_8px_#17a967]" />
              <span className="font-mono text-[9px] font-bold tracking-[0.2em] text-[#ddb653] uppercase">
                Tow Hitch
              </span>
            </div>
          </>
        )}
        {children}
      </div>
    </div>
  );
}

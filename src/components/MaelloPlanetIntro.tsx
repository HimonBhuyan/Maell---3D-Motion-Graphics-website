import { useCallback, useEffect, useRef, useState } from 'react';

interface MaelloPlanetIntroProps {
  onEntered: () => void;
  onStartEntering?: () => void;
}

const BOKEH_ORBS = [
  { x: 14, y: 24, size: 78, delay: 0, warm: true },
  { x: 25, y: 31, size: 42, delay: 1.2, warm: true },
  { x: 84, y: 20, size: 64, delay: 0.7, warm: true },
  { x: 80, y: 76, size: 54, delay: 2.1, warm: false },
  { x: 18, y: 72, size: 46, delay: 1.6, warm: false },
] as const;

const STARS = Array.from({ length: 48 }, (_, i) => ({
  x: ((i * 37 + 11) % 96) + 2,
  y: ((i * 53 + 7) % 94) + 3,
  size: i % 5 === 0 ? 3 : i % 2 === 0 ? 2 : 1.5,
  opacity: 0.35 + ((i * 19) % 60) / 100,
  delay: ((i * 7) % 40) / 10,
}));

/**
 * Pure 2D illustrated Maello Planet Intro Portal animated with true CSS 3D
 * perspective (rotateX, rotateY, translateZ layers) — zero WebGL overhead.
 */
export function MaelloPlanetIntro({ onEntered, onStartEntering }: MaelloPlanetIntroProps) {
  const [entering, setEntering] = useState(false);
  const [reducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false)
      : false
  );

  const stageRef = useRef<HTMLDivElement>(null);
  const targetTilt = useRef({ x: 0, y: 0 });
  const currentTilt = useRef({ x: 0, y: 0 });

  const handleEnter = useCallback(() => {
    if (entering) return;
    setEntering(true);
    onStartEntering?.();
    const duration = reducedMotion ? 220 : 950;
    window.setTimeout(() => {
      onEntered();
    }, duration);
  }, [entering, onEntered, onStartEntering, reducedMotion]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleEnter();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleEnter]);

  // Smooth RAF-damped 3D perspective tilt driven by pointer movement
  useEffect(() => {
    if (reducedMotion) return;

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      targetTilt.current.x = -ny * 11;
      targetTilt.current.y = nx * 13;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });

    let rafId = 0;
    const tick = () => {
      currentTilt.current.x += (targetTilt.current.x - currentTilt.current.x) * 0.08;
      currentTilt.current.y += (targetTilt.current.y - currentTilt.current.y) * 0.08;

      if (stageRef.current) {
        stageRef.current.style.setProperty('--tilt-x', `${currentTilt.current.x.toFixed(2)}deg`);
        stageRef.current.style.setProperty('--tilt-y', `${currentTilt.current.y.toFixed(2)}deg`);
      }
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.cancelAnimationFrame(rafId);
    };
  }, [reducedMotion]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Welcome to Maello Digital Marketing Agency"
      className={`fixed inset-0 z-[80] overflow-hidden bg-[#060705] transition-opacity duration-700 ease-out ${
        entering ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
      style={{
        perspective: '1300px',
        transitionDelay: entering ? '340ms' : '0ms',
      }}
    >
      {/* Deep cosmic backdrop radial vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_46%,rgba(221,182,83,0.14)_0%,rgba(17,59,41,0.12)_34%,rgba(6,7,5,1)_72%)]"
      />

      {/* Twinkling 2D Cosmic Starfield */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {STARS.map((st, idx) => (
          <span
            key={idx}
            className="maello-twinkle absolute rounded-full bg-[#f8e7b5]"
            style={{
              left: `${st.x}%`,
              top: `${st.y}%`,
              width: `${st.size}px`,
              height: `${st.size}px`,
              opacity: st.opacity,
              animationDelay: `${st.delay}s`,
            }}
          />
        ))}

        {/* Warm Amber Bokeh Firefly Orbs */}
        {BOKEH_ORBS.map((orb, idx) => (
          <span
            key={idx}
            className="maello-float-slow absolute rounded-full blur-2xl"
            style={{
              left: `${orb.x}%`,
              top: `${orb.y}%`,
              width: `${orb.size}px`,
              height: `${orb.size}px`,
              animationDelay: `${orb.delay}s`,
              background: orb.warm
                ? 'radial-gradient(circle, rgba(255,194,76,0.68) 0%, rgba(224,116,28,0.28) 55%, transparent 76%)'
                : 'radial-gradient(circle, rgba(23,169,103,0.45) 0%, rgba(17,59,41,0.18) 58%, transparent 78%)',
            }}
          />
        ))}
      </div>

      {/* True CSS 3D Perspective Stage */}
      <div
        ref={stageRef}
        className="relative flex h-full w-full items-center justify-center"
        style={{
          transformStyle: 'preserve-3d',
          transform: entering
            ? 'translateZ(380px) scale(2.25) rotateX(6deg)'
            : 'rotateX(var(--tilt-x, 0deg)) rotateY(var(--tilt-y, 0deg))',
          transition: entering ? 'transform 950ms cubic-bezier(0.22, 1, 0.36, 1)' : 'none',
        }}
      >
        {/* Outer Golden Atmospheric Snow-Globe Dome (translateZ -20px) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute h-[min(92vw,760px)] w-[min(92vw,760px)] rounded-full"
          style={{
            transform: 'translateZ(-20px)',
            background:
              'radial-gradient(circle at 50% 42%, rgba(221,182,83,0.03) 44%, rgba(221,182,83,0.13) 64%, rgba(242,206,118,0.34) 69%, rgba(17,59,41,0.08) 73%, transparent 78%)',
            boxShadow:
              'inset 0 0 70px rgba(235, 198, 102, 0.24), 0 0 90px rgba(221, 182, 83, 0.12)',
            border: '1px solid rgba(235, 200, 112, 0.24)',
          }}
        />

        {/* Illustrated 2D Miniature Living Maello Planet (translateZ +24px) */}
        <div
          aria-hidden="true"
          className="pointer-events-none relative h-[min(76vw,470px)] w-[min(76vw,470px)] -translate-y-4 rounded-full"
          style={{
            transform: 'translateZ(24px)',
            boxShadow:
              '0 30px 90px rgba(0, 0, 0, 0.85), inset -22px -34px 70px rgba(5, 9, 6, 0.85), inset 10px 18px 42px rgba(221, 182, 83, 0.22)',
          }}
        >
          <svg
            viewBox="0 0 460 460"
            className="h-full w-full overflow-visible rounded-full"
            aria-hidden="true"
          >
            <defs>
              <radialGradient id="planetMoss" cx="44%" cy="28%" r="72%">
                <stop offset="0%" stopColor="#606f2b" />
                <stop offset="38%" stopColor="#3e4d1f" />
                <stop offset="72%" stopColor="#202e16" />
                <stop offset="100%" stopColor="#0d140c" />
              </radialGradient>
              <radialGradient id="emeraldLagoon" cx="45%" cy="40%" r="60%">
                <stop offset="0%" stopColor="#23ba95" />
                <stop offset="68%" stopColor="#106b57" />
                <stop offset="100%" stopColor="#0b3d33" />
              </radialGradient>
              <radialGradient id="windowGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#fff2c4" />
                <stop offset="100%" stopColor="#ddb653" stopOpacity="0" />
              </radialGradient>
              <clipPath id="planetClip">
                <circle cx="230" cy="230" r="212" />
              </clipPath>
            </defs>

            {/* Base Planet Sphere */}
            <circle cx="230" cy="230" r="212" fill="url(#planetMoss)" />

            <g clipPath="url(#planetClip)">
              {/* Dappled Olive & Forest Highlands */}
              <ellipse cx="145" cy="140" rx="115" ry="72" fill="#708035" fillOpacity="0.22" />
              <ellipse cx="320" cy="120" rx="95" ry="60" fill="#17a967" fillOpacity="0.12" />
              <ellipse cx="220" cy="340" rx="185" ry="110" fill="#080c08" fillOpacity="0.52" />

              {/* Shimmering Turquoise-Emerald Sanctuary Lagoon */}
              <g transform="translate(318 185) rotate(-18)">
                <ellipse
                  cx="0"
                  cy="0"
                  rx="62"
                  ry="40"
                  fill="url(#emeraldLagoon)"
                  stroke="#d9b45b"
                  strokeOpacity="0.45"
                  strokeWidth="2.5"
                />
                <ellipse cx="-14" cy="-10" rx="18" ry="6" fill="#6bf0cf" fillOpacity="0.22" />
              </g>

              {/* Curving Golden Stepping-Stone Pathway */}
              <path
                d="M 88 128 Q 185 88 265 112 T 378 158"
                fill="none"
                stroke="#ddb653"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeDasharray="1 13"
                strokeOpacity="0.72"
              />
            </g>

            {/* Illuminated Miniature Maello Creative Studios & Cypress Trees Along the Crown */}
            <g className="maello-planet-crown">
              {/* Studio Cabin Left */}
              <g transform="translate(115 62) rotate(-26)">
                <circle cx="0" cy="4" r="18" fill="url(#windowGlow)" opacity="0.45" />
                <rect x="-11" y="-4" width="22" height="16" rx="2" fill="#161410" />
                <polygon points="-14,-4 0,-15 14,-4" fill="#3a2d18" />
                <rect x="-5" y="1" width="10" height="7" rx="1" fill="#ffdf8a" />
              </g>

              {/* Central Agency Tower & Beacon */}
              <g transform="translate(226 30)">
                <circle cx="0" cy="0" r="24" fill="url(#windowGlow)" opacity="0.5" />
                <rect x="-9" y="-8" width="18" height="26" rx="2" fill="#141a16" />
                <circle cx="0" cy="-14" r="5" fill="none" stroke="#ddb653" strokeWidth="1.8" />
                <circle cx="0" cy="-14" r="2" fill="#17a967" />
                <rect x="-4" y="-2" width="8" height="12" rx="1" fill="#ffd978" />
              </g>

              {/* Studio Cabin Right */}
              <g transform="translate(318 56) rotate(22)">
                <circle cx="0" cy="4" r="18" fill="url(#windowGlow)" opacity="0.45" />
                <rect x="-12" y="-4" width="24" height="16" rx="2" fill="#171511" />
                <polygon points="-15,-4 0,-16 15,-4" fill="#3a2d18" />
                <rect x="-6" y="1" width="12" height="7" rx="1" fill="#ffe194" />
              </g>

              {/* Stylized Miniature Forest Trees */}
              {[
                { x: 158, y: 44, r: -14, c: '#1b6d47' },
                { x: 184, y: 36, r: -7, c: '#29572f' },
                { x: 266, y: 35, r: 9, c: '#1b6d47' },
                { x: 286, y: 44, r: 15, c: '#2e5c31' },
                { x: 354, y: 82, r: 34, c: '#17a967' },
                { x: 84, y: 92, r: -36, c: '#2d5c32' },
              ].map((tree, ti) => (
                <g key={ti} transform={`translate(${tree.x} ${tree.y}) rotate(${tree.r})`}>
                  <rect x="-1.5" y="4" width="3" height="8" fill="#3b2815" />
                  <polygon points="-7,5 0,-10 7,5" fill={tree.c} />
                </g>
              ))}

              {/* Warm Glowing Village Lantern Dots */}
              {[
                [142, 68],
                [202, 54],
                [252, 56],
                [298, 70],
                [340, 104],
                [102, 108],
              ].map(([lx, ly], li) => (
                <g key={li}>
                  <circle cx={lx} cy={ly} r="7" fill="url(#windowGlow)" opacity="0.7" />
                  <circle cx={lx} cy={ly} r="2.2" fill="#fff0bc" />
                </g>
              ))}
            </g>

            {/* Atmospheric Rim Crescent Shadow */}
            <circle
              cx="230"
              cy="230"
              r="211"
              fill="none"
              stroke="#ddb653"
              strokeOpacity="0.28"
              strokeWidth="1.5"
            />
          </svg>
        </div>

        {/* Orbiting Foreground Ringed Golden Moon (translateZ +90px) */}
        <div
          aria-hidden="true"
          className="maello-float-slow pointer-events-none absolute bottom-[12%] left-[calc(50%-130px)] sm:left-[calc(50%-165px)]"
          style={{ transform: 'translateZ(90px)' }}
        >
          <svg viewBox="0 0 88 88" className="h-14 w-14 sm:h-16 sm:w-16" aria-hidden="true">
            <defs>
              <radialGradient id="goldenMoon" cx="42%" cy="38%" r="58%">
                <stop offset="0%" stopColor="#fff9df" />
                <stop offset="65%" stopColor="#ebd07a" />
                <stop offset="100%" stopColor="#c59633" />
              </radialGradient>
            </defs>
            <circle cx="44" cy="44" r="34" fill="#ddb653" fillOpacity="0.18" />
            <circle cx="44" cy="44" r="18" fill="url(#goldenMoon)" />
            <ellipse
              cx="44"
              cy="44"
              rx="32"
              ry="10"
              transform="rotate(-24 44 44)"
              fill="none"
              stroke="#fff4cc"
              strokeWidth="2.2"
              strokeOpacity="0.92"
            />
          </svg>
        </div>

        {/* Centered Editorial Cinema Title & ENTER Pill (translateZ +70px) */}
        <div
          className={`pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center px-6 text-center transition-all duration-700 ease-out ${
            entering ? 'scale-110 opacity-0 blur-[6px]' : 'scale-100 opacity-100 blur-0'
          }`}
          style={{ transform: 'translateZ(70px)' }}
        >
          {/* Minimalist Golden Orbital Emblem Mark */}
          <svg
            aria-hidden="true"
            viewBox="0 0 64 40"
            className="mb-5 h-9 w-14 text-[#e5c46a] drop-shadow-[0_0_14px_rgba(221,182,83,0.45)]"
          >
            <ellipse
              cx="32"
              cy="22"
              rx="24"
              ry="8"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.25"
              strokeOpacity="0.85"
            />
            <circle cx="32" cy="20" r="9" fill="none" stroke="currentColor" strokeWidth="1.35" />
            <circle cx="32" cy="20" r="2.6" fill="currentColor" />
            <circle cx="51" cy="18" r="1.8" fill="#17a967" />
          </svg>

          {/* Razor-thin Horizontal Gold Horizon Line Behind Display Wordmark */}
          <div className="relative flex w-full max-w-4xl items-center justify-center">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-8 top-1/2 h-px -translate-y-1/2 bg-gradient-to-r from-transparent via-[#ddb653]/40 to-transparent"
            />
            <div className="font-serif-display relative text-4xl font-medium tracking-[0.34em] text-[#f8f6ef] uppercase drop-shadow-[0_6px_30px_rgba(0,0,0,0.85)] sm:text-6xl md:text-7xl">
              M A E L L O
            </div>
          </div>

          <p className="mt-5 text-[10px] font-medium tracking-[0.34em] text-[#e7e2d3]/92 uppercase drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)] sm:text-xs">
            Digital Marketing Agency &nbsp;·&nbsp; Beyond the Ordinary
          </p>

          {/* Iconic Hairline Gold ENTER Button */}
          <button
            type="button"
            onClick={handleEnter}
            data-cursor="EXPLORE"
            className="maello-cta-shimmer pointer-events-auto mt-10 inline-flex min-h-[52px] cursor-pointer items-center justify-center rounded-full border border-[#ddb653]/75 bg-[#0b0c09]/68 px-14 py-3.5 text-xs font-semibold tracking-[0.42em] text-[#f8f6ef] uppercase shadow-[0_0_40px_rgba(221,182,83,0.18)] backdrop-blur-md transition-all duration-300 hover:scale-105 hover:border-[#f4d986] hover:bg-[#ddb653]/20 hover:text-[#fff8e3] hover:shadow-[0_0_52px_rgba(221,182,83,0.36)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ddb653]"
          >
            Enter
          </button>
        </div>
      </div>

      {/* Whisper-quiet bottom interaction hint */}
      <div
        className={`pointer-events-none absolute inset-x-0 bottom-6 z-10 flex items-center justify-center gap-4 text-[10px] font-medium tracking-[0.26em] text-[#c7c0ac]/65 uppercase transition-opacity duration-500 ${
          entering ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <span>Move Cursor to Tilt in 3D</span>
        <span aria-hidden="true">·</span>
        <span>Press Enter</span>
      </div>
    </div>
  );
}

export default MaelloPlanetIntro;

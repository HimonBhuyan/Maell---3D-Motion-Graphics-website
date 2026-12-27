import { useId } from 'react';

/**
 * Bespoke, zero-stock-photo animated motion graphics scenes crafted in Maello's
 * Obsidian, Forest Emerald & Brushed Champagne-Gold visual language.
 * Pure vector SVG + GPU-accelerated CSS keyframes — instant load, 60fps, Retina crisp,
 * and fully paused when prefers-reduced-motion is enabled.
 */

/** 01 · HERO PRIMARY STUDIO MOTION — Live 9:16 Production Viewfinder, Cascading Reels & Waveform */
export function HeroProductionMotion() {
  const uid = useId().replace(/:/g, '');
  return (
    <div className="relative h-full w-full overflow-hidden bg-[#070d0a]">
      <svg
        viewBox="0 0 400 500"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={`hpGlow1-${uid}`} cx="72%" cy="28%" r="55%">
            <stop offset="0%" stopColor="#17a967" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#070d0a" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`hpGlow2-${uid}`} cx="25%" cy="72%" r="52%">
            <stop offset="0%" stopColor="#ddb653" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#070d0a" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`hpGold-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fff2c2" />
            <stop offset="50%" stopColor="#ddb653" />
            <stop offset="100%" stopColor="#946a18" />
          </linearGradient>
          <linearGradient id={`hpBeam-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#ddb653" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#17a967" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Ambient Living Studio Gradients */}
        <rect width="400" height="500" fill="#070d0a" />
        <rect
          width="400"
          height="500"
          fill={`url(#hpGlow1-${uid})`}
          className="maello-anim-breathe"
        />
        <rect
          width="400"
          height="500"
          fill={`url(#hpGlow2-${uid})`}
          className="maello-anim-breathe-slow"
        />

        {/* Subtle Architectural Grid */}
        <g stroke="#ddb653" strokeOpacity="0.08" strokeWidth="1">
          {[80, 160, 240, 320].map((x) => (
            <line key={x} x1={x} y1="0" x2={x} y2="500" />
          ))}
          {[100, 200, 300, 400].map((y) => (
            <line key={y} x1="0" y1={y} x2="400" y2={y} />
          ))}
        </g>

        {/* Rotating Orbital Studio Focus Ring */}
        <g transform="translate(200 225)">
          <circle
            r="138"
            fill="none"
            stroke="#ddb653"
            strokeOpacity="0.16"
            strokeWidth="1"
            strokeDasharray="6 10"
            className="maello-anim-spin-slow"
          />
          <circle
            r="102"
            fill="none"
            stroke="#17a967"
            strokeOpacity="0.24"
            strokeWidth="1.2"
            strokeDasharray="24 14"
            className="maello-anim-spin-reverse"
          />
        </g>

        {/* Sweeping Golden Studio Spotlight */}
        <polygon
          points="200,45 95,410 305,410"
          fill={`url(#hpBeam-${uid})`}
          className="maello-anim-sway"
          style={{ transformOrigin: '200px 45px' }}
        />

        {/* Floating Central 9:16 Social Reel Frame */}
        <g className="maello-anim-float">
          {/* Outer Tilted Ghost Reel Frame */}
          <rect
            x="132"
            y="108"
            width="156"
            height="244"
            rx="22"
            transform="rotate(6 210 230)"
            fill="#0d1c14"
            fillOpacity="0.65"
            stroke="#17a967"
            strokeOpacity="0.45"
            strokeWidth="1.4"
          />
          {/* Main Active 9:16 Reel Canvas */}
          <rect
            x="114"
            y="96"
            width="164"
            height="258"
            rx="22"
            fill="#0c1310"
            stroke={`url(#hpGold-${uid})`}
            strokeWidth="2"
          />
          {/* Animated Top Story Progress Sweep */}
          <rect x="132" y="112" width="128" height="3.5" rx="2" fill="rgba(255,255,255,0.12)" />
          <rect
            x="132"
            y="112"
            width="128"
            height="3.5"
            rx="2"
            fill={`url(#hpGold-${uid})`}
            className="maello-anim-progress"
            style={{ transformOrigin: '132px 114px' }}
          />

          {/* Dynamic Rising Kinetic Content Layers Inside Reel */}
          <rect
            x="132"
            y="130"
            width="128"
            height="122"
            rx="14"
            fill="#112b1f"
            stroke="#17a967"
            strokeOpacity="0.4"
            strokeWidth="1"
          />
          {/* Glowing Play Core Inside Reel */}
          <circle
            cx="196"
            cy="191"
            r="26"
            fill="#080f0c"
            stroke={`url(#hpGold-${uid})`}
            strokeWidth="2"
            className="maello-anim-pulse-ring"
            style={{ transformOrigin: '196px 191px' }}
          />
          <polygon points="190,180 209,191 190,202" fill="#f7e29a" />

          {/* Live Equalizer Waveform Bars */}
          <g transform="translate(136 270)">
            {[16, 28, 12, 34, 22, 38, 18, 30, 14, 26, 20, 32].map((h, i) => (
              <rect
                key={i}
                x={i * 10.2}
                y={38 - h}
                width="5.5"
                height={h}
                rx="3"
                fill={i % 3 === 0 ? '#17a967' : '#ddb653'}
                className="maello-anim-eq"
                style={{
                  transformOrigin: `${i * 10.2 + 2.75}px 38px`,
                  animationDelay: `${i * 0.11}s`,
                }}
              />
            ))}
          </g>

          {/* Animated Caption Skeleton Lines */}
          <rect x="136" y="322" width="90" height="5" rx="2.5" fill="#f5f5f0" fillOpacity="0.65" />
          <rect x="136" y="333" width="60" height="4" rx="2" fill="#ddb653" fillOpacity="0.7" />
        </g>

        {/* Camera Focus Reticle Corner Brackets */}
        <g
          stroke="#ddb653"
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
          className="maello-anim-breathe"
        >
          <path d="M 62 110 L 62 84 L 88 84" />
          <path d="M 338 110 L 338 84 L 312 84" />
          <path d="M 62 340 L 62 366 L 88 366" />
          <path d="M 338 340 L 338 366 L 312 366" />
        </g>

        {/* Rising Floating Gold & Emerald Studio Light Particles */}
        {[
          { cx: 76, cy: 310, r: 3.5, fill: '#ddb653', delay: '0s' },
          { cx: 324, cy: 270, r: 4, fill: '#17a967', delay: '0.8s' },
          { cx: 92, cy: 190, r: 2.8, fill: '#f7e29a', delay: '1.5s' },
          { cx: 312, cy: 155, r: 3.2, fill: '#ddb653', delay: '2.2s' },
          { cx: 288, cy: 340, r: 3, fill: '#4be39a', delay: '1.1s' },
        ].map((dot, idx) => (
          <circle
            key={idx}
            cx={dot.cx}
            cy={dot.cy}
            r={dot.r}
            fill={dot.fill}
            className="maello-anim-drift"
            style={{ animationDelay: dot.delay }}
          />
        ))}
      </svg>
    </div>
  );
}

/** 02 · HERO TOP-RIGHT — Live Aesthetic Reels & Kinetic Soundwave Motion */
export function HeroReelMotion() {
  const uid = useId().replace(/:/g, '');
  return (
    <div className="relative h-full w-full overflow-hidden bg-[#0a130e]">
      <svg
        viewBox="0 0 320 260"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={`hrGlow-${uid}`} cx="50%" cy="44%" r="58%">
            <stop offset="0%" stopColor="#ddb653" stopOpacity="0.34" />
            <stop offset="55%" stopColor="#113b29" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#080d0a" stopOpacity="1" />
          </radialGradient>
        </defs>
        <rect width="320" height="260" fill={`url(#hrGlow-${uid})`} />

        {/* Cascading Filmstrip Columns */}
        <g opacity="0.22">
          <g className="maello-anim-scroll-up">
            {[0, 68, 136, 204, 272].map((y) => (
              <rect
                key={y}
                x="22"
                y={y}
                width="54"
                height="54"
                rx="10"
                fill="none"
                stroke="#ddb653"
                strokeWidth="1.2"
              />
            ))}
          </g>
          <g className="maello-anim-scroll-down">
            {[-40, 28, 96, 164, 232].map((y) => (
              <rect
                key={y}
                x="244"
                y={y}
                width="54"
                height="54"
                rx="10"
                fill="none"
                stroke="#17a967"
                strokeWidth="1.2"
              />
            ))}
          </g>
        </g>

        {/* Radiating Sonic Reel Pulse Rings */}
        <g transform="translate(160 112)">
          {[32, 54, 78].map((r, i) => (
            <circle
              key={r}
              r={r}
              fill="none"
              stroke={i === 1 ? '#17a967' : '#ddb653'}
              strokeWidth="1.4"
              strokeOpacity="0.55"
              className="maello-anim-ripple"
              style={{ animationDelay: `${i * 0.7}s` }}
            />
          ))}
          <rect
            x="-32"
            y="-48"
            width="64"
            height="96"
            rx="14"
            fill="#0b120e"
            stroke="#ddb653"
            strokeWidth="2"
            className="maello-anim-float-gentle"
          />
          <polygon points="-8,-12 14,0 -8,12" fill="#f7e29a" />
          <rect x="-18" y="24" width="36" height="4" rx="2" fill="#17a967" />
        </g>
      </svg>
    </div>
  );
}

/** 03 · HERO BOTTOM-RIGHT & PERFORMANCE TELEMETRY — Live Multi-Channel Paid Growth Motion */
export function PerformanceTelemetryMotion() {
  const uid = useId().replace(/:/g, '');
  return (
    <div className="relative h-full w-full overflow-hidden bg-[#07150e]">
      <svg
        viewBox="0 0 420 240"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`ptCurve-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#17a967" />
            <stop offset="55%" stopColor="#ddb653" />
            <stop offset="100%" stopColor="#fff2be" />
          </linearGradient>
          <linearGradient id={`ptArea-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#17a967" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#07150e" stopOpacity="0" />
          </linearGradient>
        </defs>

        <rect width="420" height="240" fill="#07150e" />

        {/* Subtle Telemetry Matrix Grid */}
        <g stroke="#17a967" strokeOpacity="0.12" strokeWidth="1">
          {[50, 100, 150, 200].map((y) => (
            <line key={y} x1="0" y1={y} x2="420" y2={y} />
          ))}
          {[70, 140, 210, 280, 350].map((x) => (
            <line key={x} x1={x} y1="0" x2={x} y2="240" />
          ))}
        </g>

        {/* Breathing Ascending Pillar Bars */}
        {[
          { x: 46, h: 48 },
          { x: 96, h: 66 },
          { x: 146, h: 58 },
          { x: 196, h: 92 },
          { x: 246, h: 112 },
          { x: 296, h: 136 },
          { x: 346, h: 162 },
        ].map((bar, i) => (
          <rect
            key={bar.x}
            x={bar.x}
            y={215 - bar.h}
            width="24"
            height={bar.h}
            rx="5"
            fill={i % 2 === 0 ? '#17a967' : '#ddb653'}
            fillOpacity="0.22"
            stroke={i % 2 === 0 ? '#17a967' : '#ddb653'}
            strokeOpacity="0.55"
            strokeWidth="1.2"
            className="maello-anim-bar"
            style={{
              transformOrigin: `${bar.x + 12}px 215px`,
              animationDelay: `${i * 0.18}s`,
            }}
          />
        ))}

        {/* Area Fill Under Curve */}
        <path
          d="M 20 184 C 85 170, 130 142, 195 128 C 255 114, 305 72, 398 34 L 398 220 L 20 220 Z"
          fill={`url(#ptArea-${uid})`}
        />

        {/* Continuously Drawing Luminous Growth Signal Line */}
        <path
          d="M 20 184 C 85 170, 130 142, 195 128 C 255 114, 305 72, 398 34"
          fill="none"
          stroke={`url(#ptCurve-${uid})`}
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeDasharray="460"
          className="maello-anim-draw-loop"
        />

        {/* Pulsing Platform Attribution Nodes */}
        {[
          { cx: 118, cy: 152, color: '#17a967', delay: '0s' },
          { cx: 218, cy: 120, color: '#ddb653', delay: '0.6s' },
          { cx: 318, cy: 70, color: '#4be39a', delay: '1.2s' },
          { cx: 392, cy: 36, color: '#fff2be', delay: '1.8s' },
        ].map((n, i) => (
          <g key={i}>
            <circle
              cx={n.cx}
              cy={n.cy}
              r="11"
              fill={n.color}
              fillOpacity="0.22"
              className="maello-anim-pulse-ring"
              style={{ transformOrigin: `${n.cx}px ${n.cy}px`, animationDelay: n.delay }}
            />
            <circle cx={n.cx} cy={n.cy} r="4.5" fill={n.color} />
          </g>
        ))}
      </svg>
    </div>
  );
}

/** 04 · ABOUT SECTION STUDIO BANNER — Unified Agency Pipeline (Strategy ↔ Creative ↔ Growth) */
export function AgencyPipelineMotion() {
  const uid = useId().replace(/:/g, '');
  return (
    <div className="relative h-full w-full overflow-hidden bg-[#08100c]">
      <svg
        viewBox="0 0 640 320"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={`apCenter-${uid}`} cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="#17a967" stopOpacity="0.26" />
            <stop offset="60%" stopColor="#ddb653" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#08100c" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`apLine-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#17a967" />
            <stop offset="50%" stopColor="#ddb653" />
            <stop offset="100%" stopColor="#4be39a" />
          </linearGradient>
        </defs>

        <rect width="640" height="320" fill="#08100c" />
        <rect width="640" height="320" fill={`url(#apCenter-${uid})`} />

        {/* Flowing Data Connector Arcs Between All 3 Agency Hubs */}
        <path
          d="M 118 150 C 195 72, 250 72, 320 150 C 390 228, 445 228, 522 150"
          fill="none"
          stroke={`url(#apLine-${uid})`}
          strokeOpacity="0.32"
          strokeWidth="2"
        />
        <path
          d="M 118 150 C 195 228, 250 228, 320 150 C 390 72, 445 72, 522 150"
          fill="none"
          stroke={`url(#apLine-${uid})`}
          strokeWidth="2.5"
          strokeDasharray="16 24"
          className="maello-anim-dash-flow"
        />

        {/* Hub 1: STRATEGY */}
        <g transform="translate(118 150)">
          <circle
            r="56"
            fill="#0d1812"
            stroke="#ddb653"
            strokeOpacity="0.45"
            strokeWidth="1.5"
            strokeDasharray="8 8"
            className="maello-anim-spin-slow"
          />
          <circle r="38" fill="#10251a" stroke="#ddb653" strokeWidth="1.5" />
          <text
            y="4"
            textAnchor="middle"
            fill="#f4da8b"
            fontSize="10"
            fontWeight="800"
            letterSpacing="2"
          >
            STRATEGY
          </text>
        </g>

        {/* Center Hub: MAELLO UNIFIED ENGINE */}
        <g transform="translate(320 150)">
          <circle
            r="74"
            fill="none"
            stroke="#17a967"
            strokeOpacity="0.35"
            strokeWidth="1.5"
            strokeDasharray="18 12"
            className="maello-anim-spin-reverse"
          />
          <circle
            r="54"
            fill="#0f281b"
            stroke="#ddb653"
            strokeWidth="2"
            className="maello-anim-breathe"
          />
          <text
            y="-4"
            textAnchor="middle"
            fill="#fff2c2"
            fontSize="15"
            fontWeight="700"
            fontFamily="Georgia, serif"
          >
            Maello
          </text>
          <text
            y="14"
            textAnchor="middle"
            fill="#4be39a"
            fontSize="8.5"
            fontWeight="700"
            letterSpacing="2.2"
          >
            ONE TEAM
          </text>
        </g>

        {/* Hub 3: GROWTH */}
        <g transform="translate(522 150)">
          <circle
            r="56"
            fill="#0d1812"
            stroke="#17a967"
            strokeOpacity="0.5"
            strokeWidth="1.5"
            strokeDasharray="8 8"
            className="maello-anim-spin-slow"
          />
          <circle r="38" fill="#10251a" stroke="#17a967" strokeWidth="1.5" />
          <text
            y="4"
            textAnchor="middle"
            fill="#4be39a"
            fontSize="10"
            fontWeight="800"
            letterSpacing="2"
          >
            GROWTH
          </text>
        </g>
      </svg>
    </div>
  );
}

/**
 * Six bespoke animated motion scenes matching each of Maello's 6 Services (indices 0..5).
 */
export function ServiceMotionScene({ index }: { index: number }) {
  const uid = useId().replace(/:/g, '');

  // 0 · Performance Marketing
  if (index === 0) {
    return <PerformanceTelemetryMotion />;
  }

  // 1 · Social Media Management — Scrolling Editorial Feed Columns & Active Highlight Frame
  if (index === 1) {
    return (
      <div className="relative h-full w-full overflow-hidden bg-[#08110c]">
        <svg
          viewBox="0 0 400 250"
          preserveAspectRatio="xMidYMid slice"
          className="h-full w-full"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id={`smGlow-${uid}`} cx="50%" cy="50%" r="60%">
              <stop offset="0%" stopColor="#17a967" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#08110c" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="400" height="250" fill="#08110c" />
          <rect width="400" height="250" fill={`url(#smGlow-${uid})`} />

          {/* Column 1 Scrolling Up */}
          <g className="maello-anim-scroll-up">
            {[16, 102, 188, 274].map((y, i) => (
              <g key={y} transform={`translate(34 ${y})`}>
                <rect
                  width="98"
                  height="72"
                  rx="12"
                  fill="#0e1b14"
                  stroke="#ddb653"
                  strokeOpacity="0.35"
                  strokeWidth="1.3"
                />
                <rect
                  x="12"
                  y="12"
                  width="42"
                  height="26"
                  rx="6"
                  fill={i % 2 === 0 ? '#17a967' : '#ddb653'}
                  fillOpacity="0.35"
                />
                <rect
                  x="12"
                  y="48"
                  width="72"
                  height="5"
                  rx="2.5"
                  fill="#f5f5f0"
                  fillOpacity="0.45"
                />
                <rect
                  x="12"
                  y="58"
                  width="46"
                  height="4"
                  rx="2"
                  fill="#ddb653"
                  fillOpacity="0.45"
                />
              </g>
            ))}
          </g>

          {/* Center Hero Feed Column Scrolling Down */}
          <g className="maello-anim-scroll-down">
            {[-42, 68, 178, 288].map((y) => (
              <g key={y} transform={`translate(148 ${y})`}>
                <rect
                  width="104"
                  height="96"
                  rx="14"
                  fill="#10251a"
                  stroke="#ddb653"
                  strokeWidth="1.8"
                />
                <circle cx="52" cy="40" r="18" fill="#08120d" stroke="#f7e29a" strokeWidth="1.5" />
                <polygon points="48,33 60,40 48,47" fill="#f7e29a" />
                <rect
                  x="16"
                  y="70"
                  width="72"
                  height="5"
                  rx="2.5"
                  fill="#f5f5f0"
                  fillOpacity="0.7"
                />
                <rect x="28" y="80" width="48" height="4" rx="2" fill="#4be39a" fillOpacity="0.7" />
              </g>
            ))}
          </g>

          {/* Column 3 Scrolling Up */}
          <g className="maello-anim-scroll-up">
            {[36, 122, 208, 294].map((y, i) => (
              <g key={y} transform={`translate(268 ${y})`}>
                <rect
                  width="98"
                  height="72"
                  rx="12"
                  fill="#0e1b14"
                  stroke="#17a967"
                  strokeOpacity="0.4"
                  strokeWidth="1.3"
                />
                <circle
                  cx="28"
                  cy="28"
                  r="12"
                  fill={i % 2 === 0 ? '#ddb653' : '#17a967'}
                  fillOpacity="0.35"
                />
                <rect
                  x="48"
                  y="20"
                  width="38"
                  height="5"
                  rx="2.5"
                  fill="#f5f5f0"
                  fillOpacity="0.5"
                />
                <rect
                  x="48"
                  y="31"
                  width="26"
                  height="4"
                  rx="2"
                  fill="#ddb653"
                  fillOpacity="0.55"
                />
                <rect
                  x="14"
                  y="52"
                  width="70"
                  height="5"
                  rx="2.5"
                  fill="#17a967"
                  fillOpacity="0.4"
                />
              </g>
            ))}
          </g>
        </svg>
      </div>
    );
  }

  // 2 · UGC Videos — Pulsing Studio Ring-Light, Hinged Cinema Clapperboard & Voiceover Waveform
  if (index === 2) {
    return (
      <div className="relative h-full w-full overflow-hidden bg-[#0a0f0c]">
        <svg
          viewBox="0 0 400 250"
          preserveAspectRatio="xMidYMid slice"
          className="h-full w-full"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id={`ugcHalo-${uid}`} cx="50%" cy="46%" r="50%">
              <stop offset="0%" stopColor="#ddb653" stopOpacity="0.34" />
              <stop offset="60%" stopColor="#113b29" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#0a0f0c" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="400" height="250" fill="#0a0f0c" />
          <rect width="400" height="250" fill={`url(#ugcHalo-${uid})`} />

          {/* Glowing Creator Ring Light */}
          <circle
            cx="200"
            cy="115"
            r="74"
            fill="none"
            stroke="#f7e29a"
            strokeWidth="5"
            strokeOpacity="0.72"
            className="maello-anim-breathe"
          />
          <circle
            cx="200"
            cy="115"
            r="88"
            fill="none"
            stroke="#17a967"
            strokeOpacity="0.3"
            strokeWidth="1.4"
            strokeDasharray="10 12"
            className="maello-anim-spin-slow"
            style={{ transformOrigin: '200px 115px' }}
          />

          {/* Animated Hinged Cinema Clapperboard */}
          <g transform="translate(136 74)">
            <rect
              x="0"
              y="24"
              width="128"
              height="78"
              rx="10"
              fill="#0e1612"
              stroke="#ddb653"
              strokeWidth="2"
            />
            <g className="maello-anim-clap" style={{ transformOrigin: '0px 24px' }}>
              <rect x="0" y="4" width="128" height="20" rx="4" fill="#ddb653" />
              <line x1="26" y1="4" x2="14" y2="24" stroke="#0d1410" strokeWidth="8" />
              <line x1="58" y1="4" x2="46" y2="24" stroke="#0d1410" strokeWidth="8" />
              <line x1="90" y1="4" x2="78" y2="24" stroke="#0d1410" strokeWidth="8" />
            </g>
            {/* Play Icon & Waveform inside Clapper */}
            <polygon points="56,48 78,61 56,74" fill="#4be39a" />
          </g>

          {/* Sweeping Editing Timeline Playhead at Bottom */}
          <rect
            x="52"
            y="198"
            width="296"
            height="16"
            rx="6"
            fill="#0f1c15"
            stroke="#ddb653"
            strokeOpacity="0.35"
            strokeWidth="1"
          />
          <rect x="64" y="202" width="76" height="8" rx="3" fill="#17a967" fillOpacity="0.55" />
          <rect x="148" y="202" width="96" height="8" rx="3" fill="#ddb653" fillOpacity="0.55" />
          <rect x="252" y="202" width="84" height="8" rx="3" fill="#4be39a" fillOpacity="0.45" />
          <rect
            x="60"
            y="192"
            width="3"
            height="28"
            rx="1.5"
            fill="#fff2be"
            className="maello-anim-playhead"
          />
        </svg>
      </div>
    );
  }

  // 3 · Website Development — Responsive Desktop & Mobile UI Architecture with Gliding Cursor
  if (index === 3) {
    return (
      <div className="relative h-full w-full overflow-hidden bg-[#080f0c]">
        <svg
          viewBox="0 0 400 250"
          preserveAspectRatio="xMidYMid slice"
          className="h-full w-full"
          aria-hidden="true"
        >
          <rect width="400" height="250" fill="#080f0c" />
          <g stroke="#17a967" strokeOpacity="0.09" strokeWidth="1">
            {[40, 80, 120, 160, 200].map((y) => (
              <line key={y} x1="0" y1={y} x2="400" y2={y} />
            ))}
          </g>

          {/* Main Browser Frame */}
          <g transform="translate(36 28)" className="maello-anim-float-gentle">
            <rect
              width="268"
              height="176"
              rx="14"
              fill="#0d1612"
              stroke="#ddb653"
              strokeOpacity="0.65"
              strokeWidth="1.8"
            />
            <rect width="268" height="26" rx="14" fill="#12271c" />
            <circle cx="16" cy="13" r="3.5" fill="#ddb653" />
            <circle cx="28" cy="13" r="3.5" fill="#17a967" />
            <circle cx="40" cy="13" r="3.5" fill="#f5f5f0" fillOpacity="0.35" />

            {/* Live Hero Block Inside Browser */}
            <rect x="18" y="42" width="132" height="12" rx="4" fill="#f5f5f0" fillOpacity="0.82" />
            <rect x="18" y="62" width="96" height="8" rx="4" fill="#ddb653" fillOpacity="0.7" />
            <rect
              x="18"
              y="82"
              width="68"
              height="22"
              rx="11"
              fill="#17a967"
              className="maello-anim-breathe"
            />
            <rect
              x="166"
              y="40"
              width="84"
              height="64"
              rx="10"
              fill="#113323"
              stroke="#17a967"
              strokeWidth="1.2"
            />

            {/* Lower Animated Feature Cards */}
            {[18, 100, 182].map((x, idx) => (
              <rect
                key={x}
                x={x}
                y="120"
                width="68"
                height="40"
                rx="8"
                fill="#111d17"
                stroke="#ddb653"
                strokeOpacity="0.35"
                strokeWidth="1"
                className="maello-anim-breathe"
                style={{ animationDelay: `${idx * 0.4}s` }}
              />
            ))}
          </g>

          {/* Floating Mobile Companion Frame */}
          <g transform="translate(284 74)" className="maello-anim-float">
            <rect
              width="78"
              height="142"
              rx="14"
              fill="#0c1510"
              stroke="#4be39a"
              strokeWidth="1.8"
            />
            <rect x="26" y="8" width="26" height="3.5" rx="2" fill="#ddb653" fillOpacity="0.6" />
            <rect x="10" y="22" width="58" height="44" rx="8" fill="#133424" />
            <rect x="10" y="76" width="58" height="8" rx="4" fill="#ddb653" fillOpacity="0.75" />
            <rect x="10" y="92" width="42" height="6" rx="3" fill="#f5f5f0" fillOpacity="0.45" />
            <rect x="10" y="108" width="58" height="20" rx="10" fill="#ddb653" />
          </g>

          {/* Gliding Interactive Golden Pointer */}
          <polygon
            points="0,0 14,10 8,12 11,19 7,20 4,13 0,17"
            fill="#fff2be"
            stroke="#080d0a"
            strokeWidth="1.2"
            className="maello-anim-cursor-glide"
          />
        </svg>
      </div>
    );
  }

  // 4 · Brand Events — Sweeping Champagne Spotlights, Illuminated Gold Arches & Floating Motes
  if (index === 4) {
    return (
      <div className="relative h-full w-full overflow-hidden bg-[#090c0a]">
        <svg
          viewBox="0 0 400 250"
          preserveAspectRatio="xMidYMid slice"
          className="h-full w-full"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={`evBeamL-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#f7e29a" stopOpacity="0.42" />
              <stop offset="100%" stopColor="#ddb653" stopOpacity="0" />
            </linearGradient>
            <linearGradient id={`evBeamR-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#4be39a" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#17a967" stopOpacity="0" />
            </linearGradient>
          </defs>
          <rect width="400" height="250" fill="#090c0a" />

          {/* Sweeping Volumetric Stage Spotlights */}
          <polygon
            points="90,0 15,250 185,250"
            fill={`url(#evBeamL-${uid})`}
            className="maello-anim-sway"
            style={{ transformOrigin: '90px 0px' }}
          />
          <polygon
            points="310,0 215,250 385,250"
            fill={`url(#evBeamR-${uid})`}
            className="maello-anim-sway-reverse"
            style={{ transformOrigin: '310px 0px' }}
          />

          {/* Architectural Brushed-Gold Launch Arches */}
          <path
            d="M 110 220 L 110 116 A 90 90 0 0 1 290 116 L 290 220"
            fill="none"
            stroke="#ddb653"
            strokeOpacity="0.35"
            strokeWidth="2.4"
          />
          <path
            d="M 142 220 L 142 126 A 58 58 0 0 1 258 126 L 258 220"
            fill="rgba(17,59,41,0.38)"
            stroke="#f7e29a"
            strokeWidth="2.2"
          />

          {/* Illuminated Center Brand Plinth & Glowing Diamond */}
          <rect
            x="172"
            y="176"
            width="56"
            height="44"
            rx="4"
            fill="#101814"
            stroke="#ddb653"
            strokeWidth="1.6"
          />
          <polygon
            points="200,112 218,136 200,160 182,136"
            fill="#ddb653"
            stroke="#fff2c2"
            strokeWidth="1.4"
            className="maello-anim-float-gentle"
          />

          {/* Floating Champagne Event Light Motes */}
          {[74, 130, 200, 272, 326].map((x, i) => (
            <circle
              key={x}
              cx={x}
              cy={180 - (i % 3) * 32}
              r={2.5 + (i % 2)}
              fill={i % 2 === 0 ? '#f7e29a' : '#4be39a'}
              className="maello-anim-drift"
              style={{ animationDelay: `${i * 0.5}s` }}
            />
          ))}
        </svg>
      </div>
    );
  }

  // 5 · Graphic Designing — Fanning Luxury Brand Swatches & Bezier Geometry
  return (
    <div className="relative h-full w-full overflow-hidden bg-[#090e0b]">
      <svg
        viewBox="0 0 400 250"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full"
        aria-hidden="true"
      >
        <rect width="400" height="250" fill="#090e0b" />

        {/* Rotating Golden Ratio Design Grid Behind Swatches */}
        <g transform="translate(200 128)" opacity="0.26">
          <circle
            r="86"
            fill="none"
            stroke="#ddb653"
            strokeWidth="1.2"
            strokeDasharray="5 7"
            className="maello-anim-spin-slow"
          />
          <rect
            x="-58"
            y="-58"
            width="116"
            height="116"
            fill="none"
            stroke="#17a967"
            strokeWidth="1.2"
            className="maello-anim-spin-reverse"
          />
        </g>

        {/* Animated Fanning Brand Palette Swatches */}
        <g transform="translate(152 194)">
          <g className="maello-anim-fan-left" style={{ transformOrigin: '24px 0px' }}>
            <rect
              x="0"
              y="-128"
              width="64"
              height="132"
              rx="10"
              fill="#113b29"
              stroke="#4be39a"
              strokeWidth="1.6"
            />
            <rect x="12" y="-114" width="40" height="58" rx="6" fill="#17a967" />
          </g>
          <g className="maello-anim-fan-right" style={{ transformOrigin: '24px 0px' }}>
            <rect
              x="26"
              y="-124"
              width="64"
              height="132"
              rx="10"
              fill="#f5f0e2"
              stroke="#ddb653"
              strokeWidth="1.6"
            />
            <rect x="38" y="-110" width="40" height="58" rx="6" fill="#ddb653" />
          </g>
          {/* Center Front Obsidian & Gold Swatch */}
          <rect
            x="14"
            y="-136"
            width="68"
            height="140"
            rx="12"
            fill="#0d1310"
            stroke="#f7e29a"
            strokeWidth="2.2"
          />
          <text
            x="48"
            y="-70"
            textAnchor="middle"
            fill="#f7e29a"
            fontSize="34"
            fontWeight="700"
            fontFamily="Georgia, serif"
          >
            Aa
          </text>
          <rect x="28" y="-42" width="40" height="5" rx="2.5" fill="#ddb653" />
          <rect x="34" y="-31" width="28" height="4" rx="2" fill="#17a967" />
        </g>

        {/* Floating Vector Pen Bezier Handle */}
        <g stroke="#f7e29a" strokeWidth="1.4" className="maello-anim-float-gentle">
          <path
            d="M 62 178 Q 198 18 338 172"
            fill="none"
            strokeDasharray="5 5"
            strokeOpacity="0.6"
          />
          <circle cx="62" cy="178" r="4.5" fill="#17a967" />
          <circle cx="338" cy="172" r="4.5" fill="#ddb653" />
        </g>
      </svg>
    </div>
  );
}

/**
 * Eight bespoke vertical (3:4) animated motion scenes for the Content & Reels Lookbook
 * AND expanded MediaPreviewModal — zero static stock images!
 */
export function GalleryMotionScene({ id }: { id: string }) {
  const uid = useId().replace(/:/g, '');

  switch (id) {
    case 'ugc-hooks':
      return <HeroProductionMotion />;
    case 'brand-reels':
      return <HeroReelMotion />;
    case 'product-demos':
      return (
        <div className="relative h-full w-full overflow-hidden bg-[#080d0a]">
          <svg
            viewBox="0 0 300 400"
            preserveAspectRatio="xMidYMid slice"
            className="h-full w-full"
            aria-hidden="true"
          >
            <defs>
              <radialGradient id={`pdGlow-${uid}`} cx="50%" cy="46%" r="55%">
                <stop offset="0%" stopColor="#ddb653" stopOpacity="0.38" />
                <stop offset="60%" stopColor="#113b29" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#080d0a" stopOpacity="0" />
              </radialGradient>
              <linearGradient id={`pdBottle-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#f8e49e" />
                <stop offset="48%" stopColor="#ddb653" />
                <stop offset="100%" stopColor="#7a5410" />
              </linearGradient>
            </defs>
            <rect width="300" height="400" fill="#080d0a" />
            <rect width="300" height="400" fill={`url(#pdGlow-${uid})`} />

            {/* Rotating Studio Lighting Halo */}
            <circle
              cx="150"
              cy="182"
              r="96"
              fill="none"
              stroke="#ddb653"
              strokeOpacity="0.32"
              strokeWidth="1.5"
              strokeDasharray="14 10"
              className="maello-anim-spin-slow"
              style={{ transformOrigin: '150px 182px' }}
            />

            {/* Sculpted Minimalist Luxury Product Monolith Floating Gently */}
            <g className="maello-anim-float">
              <rect
                x="128"
                y="106"
                width="44"
                height="24"
                rx="5"
                fill="#141e19"
                stroke="#ddb653"
                strokeWidth="1.6"
              />
              <rect
                x="108"
                y="130"
                width="84"
                height="132"
                rx="18"
                fill="#0e2218"
                stroke={`url(#pdBottle-${uid})`}
                strokeWidth="2.4"
              />
              <rect
                x="122"
                y="158"
                width="56"
                height="58"
                rx="8"
                fill="#09110d"
                stroke="#ddb653"
                strokeOpacity="0.5"
                strokeWidth="1.2"
              />
              <text
                x="150"
                y="192"
                textAnchor="middle"
                fill="#f7e29a"
                fontSize="14"
                fontWeight="700"
                fontFamily="Georgia, serif"
              >
                M
              </text>
              {/* Sweeping Specular Light Scanner Across Product */}
              <rect
                x="110"
                y="140"
                width="80"
                height="14"
                rx="7"
                fill="#fff2be"
                fillOpacity="0.35"
                className="maello-anim-scan-y"
              />
            </g>

            {/* Reflection Pedestal */}
            <ellipse
              cx="150"
              cy="284"
              rx="74"
              ry="12"
              fill="#17a967"
              fillOpacity="0.22"
              stroke="#ddb653"
              strokeOpacity="0.4"
              strokeWidth="1.2"
            />
          </svg>
        </div>
      );
    case 'editorial-carousels':
      return (
        <div className="relative h-full w-full overflow-hidden bg-[#080f0c]">
          <svg
            viewBox="0 0 300 400"
            preserveAspectRatio="xMidYMid slice"
            className="h-full w-full"
            aria-hidden="true"
          >
            <rect width="300" height="400" fill="#080f0c" />
            {/* Auto-Swiping 4:5 Editorial Carousel Track */}
            <g className="maello-anim-carousel">
              {[0, 1, 2].map((slide) => (
                <g key={slide} transform={`translate(${44 + slide * 224} 78)`}>
                  <rect
                    width="204"
                    height="214"
                    rx="18"
                    fill={slide === 1 ? '#10281c' : '#0f1813'}
                    stroke="#ddb653"
                    strokeWidth="1.8"
                  />
                  <text
                    x="20"
                    y="34"
                    fill="#ddb653"
                    fontSize="10"
                    fontWeight="800"
                    letterSpacing="2"
                  >
                    SLIDE 0{slide + 1}
                  </text>
                  <rect
                    x="20"
                    y="52"
                    width="164"
                    height="84"
                    rx="12"
                    fill={slide % 2 === 0 ? '#143726' : '#1b170c'}
                    stroke="#17a967"
                    strokeOpacity="0.45"
                    strokeWidth="1"
                  />
                  <rect
                    x="20"
                    y="154"
                    width="136"
                    height="8"
                    rx="4"
                    fill="#f5f5f0"
                    fillOpacity="0.78"
                  />
                  <rect
                    x="20"
                    y="172"
                    width="96"
                    height="6"
                    rx="3"
                    fill="#ddb653"
                    fillOpacity="0.65"
                  />
                </g>
              ))}
            </g>
            {/* Carousel Pagination Dots */}
            <g transform="translate(122 316)">
              <rect x="0" y="0" width="22" height="6" rx="3" fill="#ddb653" />
              <circle cx="34" cy="3" r="3" fill="#17a967" fillOpacity="0.6" />
              <circle cx="48" cy="3" r="3" fill="#ffffff" fillOpacity="0.3" />
            </g>
          </svg>
        </div>
      );
    case 'ad-variations':
      return <ServiceMotionScene index={2} />;
    case 'brand-collateral':
      return <ServiceMotionScene index={5} />;
    case 'web-campaigns':
      return <ServiceMotionScene index={3} />;
    case 'event-highlights':
    default:
      return <ServiceMotionScene index={4} />;
  }
}

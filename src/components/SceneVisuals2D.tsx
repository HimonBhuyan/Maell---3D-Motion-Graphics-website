import { useRef } from 'react';
import type { MouseEvent, ReactNode } from 'react';
import {
  BarChart3,
  Film,
  Globe,
  Heart,
  Layers,
  Palette,
  Play,
  Share2,
  Sparkles,
  Ticket,
} from 'lucide-react';
import { GALLERY_ITEMS } from '../data/galleryData';
import type { GalleryMediaItem } from '../data/galleryData';
import { SERVICES } from '../data/maelloData';

/**
 * Reusable interactive 3D-perspective stage (`preserve-3d`) that tilts smoothly
 * toward the pointer on desktop while preserving silky 120 FPS CSS compositing.
 */
export function Tilt3DStage({
  children,
  className = '',
  maxTilt = 11,
}: {
  children: ReactNode;
  className?: string;
  maxTilt?: number;
}) {
  const stageRef = useRef<HTMLDivElement>(null);

  const handleMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    el.style.setProperty('--rx', `${(-ny * maxTilt).toFixed(2)}deg`);
    el.style.setProperty('--ry', `${(nx * maxTilt).toFixed(2)}deg`);
  };

  const handleLeave = () => {
    const el = stageRef.current;
    if (!el) return;
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
  };

  return (
    <div
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={`relative ${className}`}
      style={{ perspective: '1150px' }}
    >
      <div
        ref={stageRef}
        className="maello-3d-tilt-stage h-full w-full"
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

/* ============================================================================
 * SCENE 01 — HERO ORBITAL MULTIVERSE EMBLEM (Pure 2D Layered CSS 3D)
 * ============================================================================ */
export function HeroOrbitalStage2D() {
  return (
    <Tilt3DStage
      maxTilt={14}
      className="pointer-events-auto mx-auto flex h-[340px] w-full max-w-[460px] items-center justify-center sm:h-[450px] lg:h-[520px] lg:max-w-[540px]"
    >
      <div
        data-hero-orbit
        className="relative flex h-full w-full items-center justify-center"
        style={{ transformStyle: 'preserve-3d' }}
      >
        {/* Soft Cosmic Nebula Glow Behind Emblem */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute h-[86%] w-[86%] rounded-full blur-3xl"
          style={{
            transform: 'translateZ(-50px)',
            background:
              'radial-gradient(circle, rgba(221,182,83,0.22) 0%, rgba(23,169,103,0.16) 44%, transparent 72%)',
          }}
        />

        {/* Ring 1 — Outer Champagne Gold Orbital Ring (3D Tilted & Spinning) */}
        <div
          data-orbit-ring="1"
          aria-hidden="true"
          className="pointer-events-none absolute h-[320px] w-[320px] rounded-full sm:h-[410px] sm:w-[410px]"
          style={{
            transformStyle: 'preserve-3d',
            transform: 'rotateX(68deg) rotateY(14deg) translateZ(10px)',
          }}
        >
          <div className="maello-spin-slow relative h-full w-full rounded-full border border-[#ddb653]/55 shadow-[0_0_24px_rgba(221,182,83,0.2)]">
            <span className="absolute -top-2 left-1/2 h-4 w-4 -translate-x-1/2 rounded-full bg-[#f5dc93] shadow-[0_0_18px_rgba(221,182,83,0.95)]" />
            <span className="absolute right-6 bottom-6 h-2.5 w-2.5 rounded-full bg-[#17a967] shadow-[0_0_14px_rgba(23,169,103,0.95)]" />
          </div>
        </div>

        {/* Ring 2 — Signature Emerald Orbital Ring (Counter-Rotating) */}
        <div
          data-orbit-ring="2"
          aria-hidden="true"
          className="pointer-events-none absolute h-[265px] w-[265px] rounded-full sm:h-[340px] sm:w-[340px]"
          style={{
            transformStyle: 'preserve-3d',
            transform: 'rotateX(58deg) rotateY(-42deg) translateZ(24px)',
          }}
        >
          <div className="maello-spin-reverse relative h-full w-full rounded-full border-[1.5px] border-[#17a967]/65 shadow-[0_0_24px_rgba(23,169,103,0.24)]">
            <span className="absolute top-1/2 -right-2 h-3.5 w-3.5 -translate-y-1/2 rounded-full bg-[#3de093] shadow-[0_0_16px_rgba(23,169,103,0.95)]" />
          </div>
        </div>

        {/* Ring 3 — Steep Meridian Gold Astrolabe Ring */}
        <div
          data-orbit-ring="3"
          aria-hidden="true"
          className="pointer-events-none absolute h-[230px] w-[230px] rounded-full sm:h-[296px] sm:w-[296px]"
          style={{
            transformStyle: 'preserve-3d',
            transform: 'rotateX(-54deg) rotateY(46deg) translateZ(34px)',
          }}
        >
          <div className="maello-spin-slower relative h-full w-full rounded-full border border-dashed border-[#ddb653]/45">
            <span className="absolute -bottom-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full bg-[#ddb653] shadow-[0_0_14px_rgba(221,182,83,0.9)]" />
          </div>
        </div>

        {/* Relativistic Accretion Glow Disk */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute h-[250px] w-[250px] rounded-full sm:h-[310px] sm:w-[310px]"
          style={{
            transform: 'rotateX(75deg) rotateZ(-14deg) translateZ(18px)',
            background:
              'conic-gradient(from 0deg, rgba(221,182,83,0.06), rgba(246,216,120,0.65), rgba(23,169,103,0.42), rgba(221,182,83,0.14), rgba(255,235,170,0.75), rgba(221,182,83,0.06))',
            maskImage: 'radial-gradient(circle, transparent 42%, black 56%, transparent 74%)',
            WebkitMaskImage: 'radial-gradient(circle, transparent 42%, black 56%, transparent 74%)',
          }}
        />

        {/* Central Gargantua Obsidian & Molten-Gold Singularity Sphere */}
        <div
          className="relative flex h-36 w-36 items-center justify-center rounded-full sm:h-44 sm:w-44"
          style={{
            transform: 'translateZ(46px)',
            background:
              'radial-gradient(circle at 38% 34%, #1a241d 0%, #090d0a 48%, #040605 78%, #163b29 100%)',
            boxShadow:
              'inset 0 0 28px rgba(221,182,83,0.42), inset -12px -14px 30px rgba(23,169,103,0.34), 0 0 42px rgba(221,182,83,0.38), 0 0 84px rgba(23,169,103,0.2)',
            border: '1.5px solid rgba(245, 217, 138, 0.72)',
          }}
        >
          <div className="flex flex-col items-center text-center">
            <span className="h-2 w-2 rounded-full bg-[#ddb653] shadow-[0_0_12px_rgba(221,182,83,0.95)]" />
            <span className="font-serif-display mt-2 text-lg font-bold tracking-tight text-[#f5f5f0] sm:text-xl">
              Maello
            </span>
            <span className="mt-0.5 text-[8px] font-semibold tracking-[0.28em] text-[#ddb653] uppercase">
              Full-Stack
            </span>
          </div>
        </div>

        {/* Floating Depth Satellite Pills */}
        <div
          className="maello-float-slow pointer-events-none absolute top-[12%] right-[6%] rounded-full border border-[#ddb653]/40 bg-[#080d0a]/85 px-3 py-1 text-[10px] font-semibold tracking-[0.18em] text-[#ddb653] uppercase shadow-xl backdrop-blur-md"
          style={{ transform: 'translateZ(72px)' }}
        >
          Performance
        </div>
        <div
          className="maello-float-slow pointer-events-none absolute bottom-[12%] left-[4%] rounded-full border border-[#17a967]/45 bg-[#08150f]/85 px-3 py-1 text-[10px] font-semibold tracking-[0.18em] text-[#5ce8a2] uppercase shadow-xl backdrop-blur-md"
          style={{ transform: 'translateZ(68px)', animationDelay: '1.4s' }}
        >
          Content & Brand
        </div>
      </div>
    </Tilt3DStage>
  );
}

/* ============================================================================
 * SCENE 02 — WHO WE ARE: UNIFIED 6-IN-1 FULL-STACK AGENCY ORBIT (Left Half)
 * ============================================================================ */
const ECOSYSTEM_NODES = [
  { num: '01', label: 'Performance', icon: BarChart3, angle: -90 },
  { num: '02', label: 'Social Media', icon: Share2, angle: -30 },
  { num: '03', label: 'UGC Videos', icon: Film, angle: 30 },
  { num: '04', label: 'Websites', icon: Globe, angle: 90 },
  { num: '05', label: 'Brand Events', icon: Ticket, angle: 150 },
  { num: '06', label: 'Design', icon: Palette, angle: 210 },
] as const;

export function AgencyEcosystemStage2D({
  hoveredIndex,
  onHover,
  onSelect,
}: {
  hoveredIndex: number;
  onHover: (idx: number) => void;
  onSelect: (idx: number) => void;
}) {
  return (
    <Tilt3DStage
      maxTilt={11}
      className="pointer-events-auto mx-auto flex h-[360px] w-full max-w-[460px] items-center justify-center sm:h-[430px]"
    >
      <div
        data-3d-reveal
        className="relative flex h-full w-full items-center justify-center"
        style={{ transformStyle: 'preserve-3d' }}
      >
        {/* Concentric Perspective Orbital Track SVG */}
        <svg
          viewBox="0 0 420 420"
          className="pointer-events-none absolute inset-0 h-full w-full"
          aria-hidden="true"
          style={{ transform: 'translateZ(-10px)' }}
        >
          <circle
            cx="210"
            cy="210"
            r="156"
            fill="none"
            stroke="#ddb653"
            strokeOpacity="0.28"
            strokeWidth="1.2"
            strokeDasharray="6 6"
          />
          <circle
            cx="210"
            cy="210"
            r="102"
            fill="none"
            stroke="#17a967"
            strokeOpacity="0.28"
            strokeWidth="1"
          />
          {ECOSYSTEM_NODES.map((node, idx) => {
            const rad = (node.angle * Math.PI) / 180;
            const x2 = 210 + Math.cos(rad) * 156;
            const y2 = 210 + Math.sin(rad) * 156;
            const active = hoveredIndex === idx;
            return (
              <line
                key={node.num}
                x1="210"
                y1="210"
                x2={x2}
                y2={y2}
                stroke={active ? '#ddb653' : '#17a967'}
                strokeOpacity={active ? 0.9 : 0.28}
                strokeWidth={active ? 2 : 1}
              />
            );
          })}
        </svg>

        {/* Central Unified Maello Core Hub */}
        <div
          className="relative z-10 flex h-28 w-28 flex-col items-center justify-center rounded-full border border-[#ddb653]/65 bg-gradient-to-br from-[#13261d] to-[#080c09] text-center shadow-[0_0_45px_rgba(221,182,83,0.24)] sm:h-32 sm:w-32"
          style={{ transform: 'translateZ(42px)' }}
        >
          <span className="h-2 w-2 rounded-full bg-[#ddb653] shadow-[0_0_10px_rgba(221,182,83,0.9)]" />
          <span className="font-serif-display mt-1.5 text-lg font-bold text-[#f5f5f0]">Maello</span>
          <span className="text-[9px] font-semibold tracking-[0.22em] text-[#ddb653] uppercase">
            One Team
          </span>
        </div>

        {/* Six Orbiting 2D Glass Agency Discipline Satellites */}
        {ECOSYSTEM_NODES.map((node, idx) => {
          const Icon = node.icon;
          const rad = (node.angle * Math.PI) / 180;
          const xPct = 50 + Math.cos(rad) * 37;
          const yPct = 50 + Math.sin(rad) * 37;
          const isActive = hoveredIndex === idx;

          return (
            <button
              key={node.num}
              type="button"
              onClick={() => onSelect(idx)}
              onMouseEnter={() => onHover(idx)}
              onMouseLeave={() => onHover(-1)}
              data-cursor="INSPECT"
              className={`maello-ecosystem-node absolute flex -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center gap-2 rounded-2xl border px-3 py-2 text-left backdrop-blur-xl transition-all duration-300 ${
                isActive
                  ? 'z-30 border-[#ddb653] bg-[#142a1f]/95 shadow-[0_14px_34px_rgba(221,182,83,0.3)]'
                  : 'z-20 border-white/15 bg-[#0c120f]/90 hover:border-[#ddb653]/70'
              }`}
              style={{
                left: `${xPct}%`,
                top: `${yPct}%`,
                transform: isActive
                  ? 'translate(-50%, -50%) translateZ(78px) scale(1.12)'
                  : 'translate(-50%, -50%) translateZ(26px)',
              }}
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-[#17a967]/18 text-[#ddb653]">
                <Icon className="h-3.5 w-3.5" />
              </span>
              <div className="hidden sm:block">
                <p className="font-mono text-[9px] font-bold text-[#ddb653]">{node.num}</p>
                <p className="text-[11px] font-semibold whitespace-nowrap text-[#f5f5f0]">
                  {node.label}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </Tilt3DStage>
  );
}

/* ============================================================================
 * BESPOKE 2D STUDIO ARTWORK WITH MULTI-LAYER 3D POP-OUT DEPTH (Services 01-06)
 * Used in Scene 03 Deck, Scene 06 Flip Atelier, and ServiceDetailDrawer!
 * ============================================================================ */
export function ServiceArtwork2D({ index, compact = false }: { index: number; compact?: boolean }) {
  if (index === 0) {
    // 01 · Performance Marketing: Ads Studio Display + Pop-Out 3D Bars & Trend Curve
    return (
      <div
        className={`relative flex w-full flex-col justify-between rounded-2xl border border-[#17a967]/35 bg-gradient-to-br from-[#0c1d15] via-[#09110d] to-[#070a08] ${
          compact ? 'h-36 p-3' : 'h-60 p-5 sm:h-64'
        }`}
        style={{ transformStyle: 'preserve-3d' }}
      >
        <div
          className="flex items-center justify-between gap-2"
          style={{ transform: 'translateZ(18px)' }}
        >
          <span className="flex items-center gap-1.5 text-[9px] font-bold tracking-[0.18em] text-[#ddb653] uppercase">
            <span className="h-1.5 w-1.5 rounded-full bg-[#ddb653]" />
            Ads Studio
          </span>
          <div className="flex gap-1">
            {['META', 'GOOGLE', 'YT'].map((p) => (
              <span
                key={p}
                className="rounded-full border border-[#17a967]/35 bg-[#17a967]/15 px-1.5 py-0.5 text-[8px] font-bold text-[#61eba6]"
              >
                {p}
              </span>
            ))}
          </div>
        </div>

        {/* Rising Growth Columns Popping Out Along Z */}
        <div
          className="relative flex flex-1 items-end justify-between gap-2 pt-4 pb-1"
          style={{ transform: 'translateZ(34px)' }}
        >
          {[28, 42, 58, 74, 96].map((h, i) => (
            <div key={i} className="flex flex-1 flex-col items-center">
              <div
                className={`w-full rounded-t-md shadow-lg transition-all duration-500 ${
                  i === 4
                    ? 'bg-gradient-to-t from-[#b88924] to-[#f4d77e] shadow-[0_0_18px_rgba(221,182,83,0.45)]'
                    : 'bg-gradient-to-t from-[#0d4d31] to-[#17a967]'
                }`}
                style={{ height: `${compact ? h * 0.65 : h * 1.15}px` }}
              />
            </div>
          ))}
          <svg
            viewBox="0 0 200 80"
            className="pointer-events-none absolute inset-0 h-full w-full"
            aria-hidden="true"
          >
            <path
              d="M 10 68 C 55 60, 95 44, 132 28 C 156 18, 174 12, 192 6"
              fill="none"
              stroke="#f5dc8f"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <circle cx="192" cy="6" r="4" fill="#f5dc8f" />
          </svg>
        </div>

        <div
          className="flex items-center justify-between text-[8px] font-semibold tracking-[0.18em] text-[#9cb0a3] uppercase"
          style={{ transform: 'translateZ(20px)' }}
        >
          <span>ROAS</span>
          <span>CPA</span>
          <span>CTR</span>
          <span className="text-[#ddb653]">SCALE →</span>
        </div>
      </div>
    );
  }

  if (index === 1) {
    // 02 · Social Media Management: Flagship Mobile Feed + Floating 3D Engagement Badges
    return (
      <div
        className={`relative flex w-full items-center justify-center rounded-2xl border border-[#ddb653]/35 bg-gradient-to-br from-[#121c17] to-[#080b09] ${
          compact ? 'h-36 p-3' : 'h-60 p-5 sm:h-64'
        }`}
        style={{ transformStyle: 'preserve-3d' }}
      >
        {/* Tilted 2D Smartphone Frame */}
        <div
          className={`relative flex flex-col rounded-2xl border border-[#ddb653]/55 bg-[#080c0a] shadow-2xl ${
            compact ? 'h-28 w-20 p-1.5' : 'h-52 w-36 p-2.5'
          }`}
          style={{ transform: 'translateZ(22px) rotateY(-8deg)' }}
        >
          <div className="mx-auto mb-1.5 h-1.5 w-8 rounded-full bg-white/15" />
          <div className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-[#ddb653]" />
            <span className="truncate text-[8px] font-bold text-[#f5f5f0]">maello_growth</span>
          </div>
          <div className="mt-1.5 flex gap-1">
            {[0, 1, 2, 3].map((s) => (
              <span
                key={s}
                className={`rounded-full border ${compact ? 'h-3 w-3' : 'h-5 w-5'} ${
                  s % 2 === 0 ? 'border-[#ddb653] bg-[#113b29]' : 'border-[#17a967] bg-[#151c18]'
                }`}
              />
            ))}
          </div>
          <div className="mt-2 flex flex-1 flex-col justify-end rounded-lg bg-gradient-to-br from-[#123d2a] to-[#0a0f0c] p-1.5">
            <span className="font-serif-display text-[9px] leading-tight font-bold text-[#f5f5f0]">
              Beyond <span className="text-[#ddb653] italic">ordinary.</span>
            </span>
          </div>
        </div>

        {/* Floating 3D Emerald Heart Badge */}
        <div
          className="maello-float-slow absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-xl border border-[#17a967]/60 bg-[#113b29]/90 text-[#4ee69f] shadow-[0_10px_25px_rgba(23,169,103,0.35)]"
          style={{ transform: 'translateZ(48px)' }}
        >
          <Heart className="h-4 w-4 fill-current" />
        </div>

        {/* Floating 3D Content Calendar Pill */}
        <div
          className="absolute bottom-3 left-3 rounded-full border border-[#ddb653]/45 bg-[#0a0f0c]/92 px-2.5 py-1 text-[8px] font-bold tracking-[0.14em] text-[#ddb653] uppercase shadow-xl"
          style={{ transform: 'translateZ(44px)' }}
        >
          Reels · Posts
        </div>
      </div>
    );
  }

  if (index === 2) {
    // 03 · UGC Videos: 9:16 Creator Reel Viewfinder + Glowing Ring Light + Waveform
    return (
      <div
        className={`relative flex w-full items-center justify-center rounded-2xl border border-[#ddb653]/35 bg-gradient-to-br from-[#102219] to-[#080a08] ${
          compact ? 'h-36 p-3' : 'h-60 p-5 sm:h-64'
        }`}
        style={{ transformStyle: 'preserve-3d' }}
      >
        {/* Glowing Studio LED Ring-Light Halo */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute rounded-full border-[3px] border-[#f4d888]/75 shadow-[0_0_28px_rgba(221,182,83,0.45)] ${
            compact ? 'h-24 w-24' : 'h-44 w-44'
          }`}
          style={{ transform: 'translateZ(12px)' }}
        />

        {/* Vertical 9:16 Creator Reel Frame */}
        <div
          className={`relative flex flex-col justify-between rounded-xl border border-white/20 bg-[#080d0a]/92 shadow-2xl ${
            compact ? 'h-28 w-20 p-2' : 'h-48 w-32 p-3'
          }`}
          style={{ transform: 'translateZ(36px)' }}
        >
          <div className="flex items-center gap-1 text-[8px] font-bold text-[#f5f5f0]">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-red-500" />
            REC 9:16
          </div>

          <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-full border border-[#ddb653]/70 bg-[#17a967]/20 text-[#ddb653]">
            <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />
          </div>

          {/* Audio Waveform */}
          <div className="flex items-end justify-center gap-0.5">
            {[4, 10, 7, 14, 9, 12, 6, 11, 5].map((bh, bi) => (
              <span
                key={bi}
                className="w-1 rounded-full"
                style={{
                  height: `${bh}px`,
                  backgroundColor: bi % 2 === 0 ? '#17a967' : '#ddb653',
                }}
              />
            ))}
          </div>
        </div>

        {/* Floating Striped Clapper Slate Chip */}
        <div
          className="absolute right-3 bottom-3 overflow-hidden rounded-lg border border-[#ddb653]/45 bg-[#0c100e] px-2 py-1 text-[8px] font-bold tracking-[0.14em] text-[#ddb653] uppercase shadow-xl"
          style={{ transform: 'translateZ(50px) rotate(-6deg)' }}
        >
          TAKE 01 · UGC
        </div>
      </div>
    );
  }

  if (index === 3) {
    // 04 · Website Development: Sleek 2D MacBook Browser + Companion Mobile Card
    return (
      <div
        className={`relative flex w-full items-center justify-center rounded-2xl border border-[#17a967]/35 bg-gradient-to-br from-[#0e1b15] to-[#080b09] ${
          compact ? 'h-36 p-3' : 'h-60 p-5 sm:h-64'
        }`}
        style={{ transformStyle: 'preserve-3d' }}
      >
        {/* Desktop Browser Window */}
        <div
          className={`flex flex-col overflow-hidden rounded-xl border border-white/15 bg-[#0a0f0c] shadow-2xl ${
            compact ? 'h-24 w-36' : 'h-44 w-64'
          }`}
          style={{ transform: 'translateZ(20px) rotateY(6deg)' }}
        >
          <div className="flex items-center gap-1 border-b border-white/10 bg-[#121915] px-2.5 py-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-[#ddb653]" />
            <span className="h-1.5 w-1.5 rounded-full bg-[#17a967]" />
            <span className="h-1.5 w-1.5 rounded-full bg-white/25" />
            <span className="ml-2 h-2 flex-1 rounded-full bg-white/10" />
          </div>
          <div className="grid flex-1 grid-cols-12 gap-2 p-2.5">
            <div className="col-span-7 flex flex-col justify-center">
              <span className="text-[7px] font-bold tracking-[0.18em] text-[#ddb653] uppercase">
                Mobile-First
              </span>
              <span className="font-serif-display mt-0.5 text-xs font-bold text-[#f5f5f0] sm:text-sm">
                Maello Web
              </span>
              <span className="mt-1.5 inline-block w-fit rounded-full bg-[#17a967] px-2 py-0.5 text-[7px] font-bold text-[#080a08]">
                CONVERT →
              </span>
            </div>
            <div className="col-span-5 flex items-center justify-center rounded-lg bg-gradient-to-br from-[#113b29] to-[#080d0a]">
              <span className="h-7 w-7 rounded-full border border-[#ddb653]/70 bg-[#ddb653]/20" />
            </div>
          </div>
        </div>

        {/* Companion Mobile Card Floating Forward in 3D */}
        <div
          className={`maello-float-slow absolute right-3 bottom-3 flex flex-col justify-between rounded-xl border border-[#ddb653]/55 bg-[#090e0b] p-2 shadow-2xl ${
            compact ? 'h-16 w-10' : 'h-28 w-16'
          }`}
          style={{ transform: 'translateZ(50px) rotateY(-12deg)' }}
        >
          <span className="mx-auto h-1 w-4 rounded-full bg-white/20" />
          <div className="space-y-1">
            <span className="block h-1.5 w-full rounded bg-[#17a967]/80" />
            <span className="block h-1 w-3/4 rounded bg-white/30" />
          </div>
          <span className="block h-2 w-full rounded-full bg-[#ddb653]/85" />
        </div>
      </div>
    );
  }

  if (index === 4) {
    // 05 · Brand Events: Illuminated MAELLO LIVE Stage + Spotlights + Floating Gold VIP Pass
    return (
      <div
        className={`relative flex w-full items-center justify-center overflow-hidden rounded-2xl border border-[#ddb653]/35 bg-gradient-to-b from-[#0d2219] to-[#080a08] ${
          compact ? 'h-36 p-3' : 'h-60 p-5 sm:h-64'
        }`}
        style={{ transformStyle: 'preserve-3d' }}
      >
        {/* Sweeping Stage Spotlight Cones */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-6 left-6 h-44 w-24 origin-top -rotate-12 opacity-30 blur-md"
          style={{
            background: 'linear-gradient(180deg, rgba(221,182,83,0.9), transparent)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-6 right-6 h-44 w-24 origin-top rotate-12 opacity-25 blur-md"
          style={{
            background: 'linear-gradient(180deg, rgba(23,169,103,0.9), transparent)',
          }}
        />

        {/* Panoramic LED Stage Wall */}
        <div
          className={`relative flex flex-col items-center justify-center rounded-xl border border-[#ddb653]/45 bg-[#080f0c]/90 text-center shadow-2xl ${
            compact ? 'h-20 w-40 px-2' : 'h-32 w-60 px-4'
          }`}
          style={{ transform: 'translateZ(22px)' }}
        >
          <span className="text-[8px] font-bold tracking-[0.22em] text-[#ddb653] uppercase">
            Brand Activation
          </span>
          <span className="font-serif-display mt-1 text-base font-bold text-[#f5f5f0] sm:text-xl">
            MAELLO LIVE
          </span>
          <span className="mt-1 h-0.5 w-16 rounded-full bg-gradient-to-r from-[#17a967] via-[#ddb653] to-[#17a967]" />
        </div>

        {/* Floating Brushed-Gold VIP Pass */}
        <div
          className="maello-float-slow absolute right-3 bottom-3 flex flex-col items-center rounded-xl bg-gradient-to-br from-[#f2d885] via-[#ddb653] to-[#ba8d2c] px-2.5 py-2 text-[#080a08] shadow-[0_12px_28px_rgba(221,182,83,0.35)]"
          style={{ transform: 'translateZ(52px) rotate(7deg)' }}
        >
          <span className="text-[7px] font-bold tracking-[0.18em] uppercase">ALL ACCESS</span>
          <span className="font-serif-display text-sm leading-none font-bold">VIP</span>
        </div>
      </div>
    );
  }

  // 06 · Graphic Designing: Fanned Pantone Brand Swatches + Gold Vector Bezier Pen
  return (
    <div
      className={`relative flex w-full items-center justify-center rounded-2xl border border-[#ddb653]/35 bg-gradient-to-br from-[#121915] to-[#080a08] ${
        compact ? 'h-36 p-3' : 'h-60 p-5 sm:h-64'
      }`}
      style={{ transformStyle: 'preserve-3d' }}
    >
      {/* Fanned Pantone Swatch Deck */}
      <div
        className="relative flex items-center justify-center"
        style={{ transform: 'translateZ(26px)' }}
      >
        {[
          { hex: '#0B0C0B', rot: -26 },
          { hex: '#113B29', rot: -13 },
          { hex: '#17A967', rot: 0 },
          { hex: '#DDB653', rot: 13 },
          { hex: '#F5F5F0', rot: 26 },
        ].map((sw, si) => (
          <div
            key={sw.hex}
            className={`absolute origin-bottom rounded-lg border border-white/20 bg-[#f5f5f0] p-1 shadow-xl ${
              compact ? 'h-20 w-9' : 'h-36 w-14'
            }`}
            style={{
              transform: `rotate(${sw.rot}deg) translateZ(${si * 4}px)`,
            }}
          >
            <div className="h-[72%] w-full rounded-sm" style={{ backgroundColor: sw.hex }} />
            <div className="mt-1 h-1 w-2/3 rounded bg-[#141916]/60" />
          </div>
        ))}
      </div>

      {/* Floating Vector Curve Overlay */}
      <svg
        viewBox="0 0 220 90"
        className="pointer-events-none absolute inset-x-4 bottom-2 h-14 w-[calc(100%-2rem)]"
        aria-hidden="true"
        style={{ transform: 'translateZ(48px)' }}
      >
        <path
          d="M 16 70 C 64 12, 146 82, 204 20"
          fill="none"
          stroke="#17a967"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <rect x="11" y="65" width="9" height="9" rx="2" fill="#ddb653" />
        <rect x="199" y="15" width="9" height="9" rx="2" fill="#ddb653" />
      </svg>
    </div>
  );
}

/* ============================================================================
 * SCENE 03 — SIX DISCIPLINES IN MOTION: 2×3 INTERACTIVE 3D STUDIO DECK (Right Half)
 * ============================================================================ */
export function ServicesDeck2D({
  hoveredIndex,
  focusedIndex,
  onHover,
  onSelect,
}: {
  hoveredIndex: number;
  focusedIndex: number;
  onHover: (idx: number) => void;
  onSelect: (idx: number) => void;
}) {
  return (
    <Tilt3DStage maxTilt={8} className="pointer-events-auto w-full">
      <div
        data-3d-reveal
        className="grid grid-cols-2 gap-3.5 sm:gap-4"
        style={{ transformStyle: 'preserve-3d' }}
      >
        {SERVICES.map((service, idx) => {
          const isActive = hoveredIndex === idx || focusedIndex === idx;
          return (
            <button
              key={service.number}
              type="button"
              onClick={() => onSelect(idx)}
              onMouseEnter={() => onHover(idx)}
              onMouseLeave={() => onHover(-1)}
              data-cursor="INSPECT"
              className={`group relative cursor-pointer rounded-2xl border p-2 text-left transition-all duration-300 ${
                isActive
                  ? 'border-[#ddb653] bg-[#122019]/90 shadow-[0_22px_50px_rgba(221,182,83,0.22)]'
                  : 'border-white/10 bg-[#0b100d]/85 hover:border-[#ddb653]/65'
              }`}
              style={{
                transformStyle: 'preserve-3d',
                transform: isActive ? 'translateZ(38px) scale(1.03)' : 'translateZ(8px)',
              }}
            >
              <ServiceArtwork2D index={idx} compact />
              <div className="mt-2 flex items-center justify-between px-1">
                <span className="truncate text-[11px] font-bold text-[#f5f5f0]">
                  <span className="mr-1.5 font-mono text-[#ddb653]">{service.number}</span>
                  {service.title}
                </span>
                <Sparkles className="h-3 w-3 shrink-0 text-[#ddb653] opacity-70 transition-opacity group-hover:opacity-100" />
              </div>
            </button>
          );
        })}
      </div>
    </Tilt3DStage>
  );
}

/* ============================================================================
 * SCENE 04 — PERFORMANCE MARKETING: 2D ATTRIBUTION NETWORK IN 3D SPACE (Left Half)
 * ============================================================================ */
const NETWORK_CALLOUTS = [
  { label: 'ROAS', kind: 'Metric', x: 22, y: 20, z: 54 },
  { label: 'CPA', kind: 'Metric', x: 76, y: 22, z: 46 },
  { label: 'CTR', kind: 'Metric', x: 18, y: 66, z: 42 },
  { label: 'Meta', kind: 'Platform', x: 50, y: 12, z: 62 },
  { label: 'Google', kind: 'Platform', x: 82, y: 60, z: 56 },
  { label: 'YouTube', kind: 'Platform', x: 50, y: 78, z: 48 },
] as const;

export function PerformanceNetworkStage2D() {
  return (
    <Tilt3DStage
      maxTilt={12}
      className="pointer-events-auto mx-auto flex h-[380px] w-full max-w-[490px] items-center justify-center sm:h-[440px]"
    >
      <div
        data-3d-reveal
        className="maello-glass-panel relative flex h-full w-full flex-col justify-between rounded-3xl p-6"
        style={{ transformStyle: 'preserve-3d' }}
      >
        <div
          className="flex items-center justify-between"
          style={{ transform: 'translateZ(20px)' }}
        >
          <span className="text-[10px] font-bold tracking-[0.22em] text-[#ddb653] uppercase">
            Live Attribution Architecture
          </span>
          <span className="flex items-center gap-1.5 text-[10px] font-semibold text-[#4ee69f]">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#17a967]" />
            Active Funnel
          </span>
        </div>

        {/* Neural Attribution Constellation SVG + Floating 3D Glass Callouts */}
        <div className="relative my-2 flex-1" style={{ transformStyle: 'preserve-3d' }}>
          <svg
            viewBox="0 0 400 260"
            className="h-full w-full"
            aria-hidden="true"
            style={{ transform: 'translateZ(10px)' }}
          >
            <defs>
              <linearGradient id="netBeam" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#17a967" stopOpacity="0.2" />
                <stop offset="50%" stopColor="#ddb653" stopOpacity="0.85" />
                <stop offset="100%" stopColor="#17a967" stopOpacity="0.2" />
              </linearGradient>
            </defs>
            {[
              'M 88 52 L 200 124',
              'M 304 58 L 200 124',
              'M 72 172 L 200 124',
              'M 200 32 L 200 124',
              'M 328 156 L 200 124',
              'M 200 204 L 200 124',
              'M 88 52 Q 200 10 304 58',
              'M 72 172 Q 200 228 328 156',
            ].map((d, i) => (
              <path
                key={i}
                d={d}
                fill="none"
                stroke="url(#netBeam)"
                strokeWidth="1.8"
                strokeDasharray="6 6"
                className="maello-dash-flow"
              />
            ))}
            <circle
              cx="200"
              cy="124"
              r="28"
              fill="#113b29"
              fillOpacity="0.65"
              stroke="#ddb653"
              strokeWidth="1.5"
            />
            <circle cx="200" cy="124" r="10" fill="#ddb653" />
          </svg>

          {NETWORK_CALLOUTS.map((node) => (
            <div
              key={node.label}
              className="maello-float-slow absolute flex -translate-x-1/2 -translate-y-1/2 items-center gap-1.5 rounded-full border border-[#ddb653]/45 bg-[#08150f]/92 px-3 py-1 shadow-[0_10px_28px_rgba(0,0,0,0.55)] backdrop-blur-md"
              style={{
                left: `${node.x}%`,
                top: `${node.y}%`,
                transform: `translate(-50%, -50%) translateZ(${node.z}px)`,
              }}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  node.kind === 'Metric' ? 'bg-[#ddb653]' : 'bg-[#17a967]'
                }`}
              />
              <span className="text-[10px] font-bold tracking-[0.16em] text-[#f5f5f0] uppercase">
                {node.label}
              </span>
            </div>
          ))}
        </div>

        {/* Rising Growth Pillars */}
        <div
          className="grid grid-cols-5 items-end gap-2.5 border-t border-white/10 pt-4"
          style={{ transform: 'translateZ(30px)' }}
        >
          {[22, 34, 46, 58, 72].map((h, i) => (
            <div
              key={i}
              className={`rounded-t-lg ${
                i === 4
                  ? 'bg-gradient-to-t from-[#b88924] to-[#f4d77e]'
                  : 'bg-gradient-to-t from-[#0d4d31] to-[#17a967]'
              }`}
              style={{ height: `${h}px` }}
            />
          ))}
        </div>
      </div>
    </Tilt3DStage>
  );
}

/* ============================================================================
 * SCENE 05 — CONTENT & CREATORS: 3D-TILTED 2D MEDIA COVERFLOW GALLERY (Right Half)
 * ============================================================================ */
export function ContentGalleryStage2D({
  onSelectMedia,
}: {
  onSelectMedia: (item: GalleryMediaItem) => void;
}) {
  return (
    <Tilt3DStage maxTilt={9} className="pointer-events-auto w-full">
      <div
        data-3d-reveal
        className="grid grid-cols-2 gap-3.5 sm:grid-cols-3"
        style={{ transformStyle: 'preserve-3d' }}
      >
        {GALLERY_ITEMS.slice(0, 6).map((item, idx) => {
          const colTilt = idx % 3 === 0 ? 10 : idx % 3 === 2 ? -10 : 0;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectMedia(item)}
              data-cursor="INSPECT"
              className="group relative flex h-44 cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border border-[#ddb653]/35 bg-gradient-to-br from-[#10261c] via-[#0c110e] to-[#080a08] p-3.5 text-left shadow-[0_18px_42px_rgba(0,0,0,0.55)] transition-all duration-300 hover:border-[#ddb653] hover:shadow-[0_24px_54px_rgba(221,182,83,0.25)] sm:h-48"
              style={{
                transform: `rotateY(${colTilt}deg) translateZ(${idx % 3 === 1 ? 26 : 12}px)`,
              }}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[9px] font-bold text-[#ddb653]">
                  0{item.index + 1}
                </span>
                <span className="flex h-6 w-6 items-center justify-center rounded-full border border-[#17a967]/45 bg-[#17a967]/15 text-[#4ee69f] transition-transform group-hover:scale-110">
                  <Film className="h-3 w-3" />
                </span>
              </div>

              <div className="my-auto flex items-center justify-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#ddb653]/40 bg-[#ddb653]/10 text-[#ddb653] transition-transform duration-300 group-hover:scale-110">
                  <Play className="ml-0.5 h-4 w-4" />
                </div>
              </div>

              <div>
                <p className="font-serif-display text-sm font-bold text-[#f5f5f0]">{item.label}</p>
                <p className="mt-0.5 truncate text-[10px] text-[#9eb0a4]">{item.sub}</p>
              </div>
            </button>
          );
        })}
      </div>
    </Tilt3DStage>
  );
}

/* ============================================================================
 * SCENE 06 — BUILD & CREATE: INTERACTIVE 3D-FLIPPING ATELIER (Left Half)
 * ============================================================================ */
export function BuildAtelierStage2D({ activeTab }: { activeTab: 0 | 1 | 2 }) {
  const serviceIndex = activeTab + 3; // 3 = Web, 4 = Events, 5 = Design
  const labels = ['Website Architecture', 'Brand Launch Stage', 'Visual Brand System'] as const;

  return (
    <Tilt3DStage
      maxTilt={12}
      className="pointer-events-auto mx-auto flex w-full max-w-[490px] items-center justify-center"
    >
      <div
        data-3d-reveal
        className="maello-glass-panel relative w-full rounded-3xl p-6 sm:p-8"
        style={{ transformStyle: 'preserve-3d' }}
      >
        {/* Architectural Etched Corner Brackets */}
        <span className="pointer-events-none absolute top-3 left-3 h-5 w-5 border-t-2 border-l-2 border-[#ddb653]/70" />
        <span className="pointer-events-none absolute top-3 right-3 h-5 w-5 border-t-2 border-r-2 border-[#ddb653]/70" />
        <span className="pointer-events-none absolute bottom-3 left-3 h-5 w-5 border-b-2 border-l-2 border-[#17a967]/70" />
        <span className="pointer-events-none absolute right-3 bottom-3 h-5 w-5 border-r-2 border-b-2 border-[#17a967]/70" />

        <div
          className="mb-4 flex items-center justify-between"
          style={{ transform: 'translateZ(20px)' }}
        >
          <span className="flex items-center gap-2 text-[10px] font-bold tracking-[0.22em] text-[#ddb653] uppercase">
            <Layers className="h-3.5 w-3.5 text-[#17a967]" />
            {labels[activeTab]}
          </span>
          <span className="font-mono text-[10px] text-[#9ca39c]">0{serviceIndex + 1} / 06</span>
        </div>

        {/* 3D Flip Transition Container Keyed by Active Tab */}
        <div
          key={activeTab}
          className="maello-3d-flip-in"
          style={{ transformStyle: 'preserve-3d', transform: 'translateZ(34px)' }}
        >
          <ServiceArtwork2D index={serviceIndex} />
        </div>

        <p
          className="mt-4 text-center text-[10px] font-semibold tracking-[0.22em] text-[#9ca39c] uppercase"
          style={{ transform: 'translateZ(18px)' }}
        >
          Switch tabs on the right to preview each build discipline
        </p>
      </div>
    </Tilt3DStage>
  );
}

/* ============================================================================
 * SCENE 07 — HOW WE WORK: 5 CONCENTRIC CSS 3D DEPTH PORTAL RINGS (Background)
 * ============================================================================ */
export function ProcessTunnelRings2D({ activeStep }: { activeStep: number }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
      style={{ perspective: '900px' }}
    >
      {[0, 1, 2, 3, 4].map((idx) => {
        const isGold = idx % 2 === 0;
        const isCurrent = activeStep === idx;
        const size = 280 + idx * 145;
        return (
          <div
            key={idx}
            className="absolute rounded-full transition-all duration-700 ease-out"
            style={{
              width: `${size}px`,
              height: `${size}px`,
              border: `${isCurrent ? 2 : 1}px solid ${
                isGold ? 'rgba(221, 182, 83, 0.34)' : 'rgba(23, 169, 103, 0.34)'
              }`,
              boxShadow: isCurrent
                ? `0 0 42px ${isGold ? 'rgba(221,182,83,0.24)' : 'rgba(23,169,103,0.24)'}`
                : 'none',
              transform: `rotateX(22deg) rotateZ(${idx * 18 + activeStep * 12}deg) scale(${
                isCurrent ? 1.06 : 0.98
              })`,
              opacity: isCurrent ? 0.95 : 0.38,
            }}
          />
        );
      })}
    </div>
  );
}

/* ============================================================================
 * SCENE 08 — GRAND CONVERGENCE: RECONSTRUCTED 2D-IN-3D ORBITAL CROWN
 * ============================================================================ */
export function FinaleConvergenceEmblem2D() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none mx-auto mb-8 flex h-36 w-36 items-center justify-center sm:h-44 sm:w-44"
      style={{ perspective: '900px' }}
    >
      <div
        className="relative flex h-full w-full items-center justify-center"
        style={{ transformStyle: 'preserve-3d' }}
      >
        <div
          className="maello-spin-slow absolute inset-0 rounded-full border border-[#ddb653]/60 shadow-[0_0_24px_rgba(221,182,83,0.22)]"
          style={{ transform: 'rotateX(64deg) rotateY(18deg)' }}
        />
        <div
          className="maello-spin-reverse absolute inset-3 rounded-full border border-[#17a967]/65"
          style={{ transform: 'rotateX(58deg) rotateY(-40deg)' }}
        />
        <div
          className="flex h-16 w-16 items-center justify-center rounded-full border border-[#ddb653]/75 bg-gradient-to-br from-[#13291e] to-[#080a08] shadow-[0_0_32px_rgba(221,182,83,0.35)]"
          style={{ transform: 'translateZ(26px)' }}
        >
          <span className="h-3 w-3 rounded-full bg-[#ddb653] shadow-[0_0_14px_rgba(221,182,83,0.95)]" />
        </div>
      </div>
    </div>
  );
}

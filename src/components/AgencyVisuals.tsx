import {
  ArrowUpRight,
  CheckCircle2,
  Film,
  Heart,
  Layers,
  MessageCircle,
  Play,
  Share2,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import {
  AgencyPipelineMotion,
  HeroProductionMotion,
  HeroReelMotion,
  PerformanceTelemetryMotion,
  ServiceMotionScene,
} from './AnimatedAgencyScenes';
import { CharacterMediaStage, CompanionCharacterDock, Tilt3DCard } from './ScrollStoryProps';

const SERVICE_BADGES: ReadonlyArray<string> = [
  'Meta · Google · YouTube',
  'Feed · Reels · Community',
  '9:16 Creator Video',
  'Fast · Mobile-First',
  'Launches · Pop-Ups',
  'Identity · Packaging',
];

/**
 * Animated Social Media Agency 3D Character Lookbook for the Hero right column.
 * The 3D PBR Maello Character handles the visual frames and morphs them into live 3D
 * effects as the visitor scrolls down.
 */
export function HeroAgencyBoard({ reducedMotion = false }: { reducedMotion?: boolean }) {
  return (
    <div className="grid gap-4 sm:grid-cols-12">
      {/* Primary Editorial 3D Character Media-to-Effects Card */}
      <Tilt3DCard maxTilt={5.5} className="sm:col-span-7">
        <div
          style={{ transformStyle: 'preserve-3d' }}
          className="maello-photo-card group relative h-full rounded-3xl border border-white/12 bg-[#0b0f0c] shadow-[0_28px_70px_rgba(0,0,0,0.5)]"
        >
          <div className="relative aspect-[4/5] w-full" style={{ transformStyle: 'preserve-3d' }}>
            <div className="absolute inset-0 overflow-hidden rounded-3xl">
              <CompanionCharacterDock
                slot="hero"
                reducedMotion={reducedMotion}
                stageClassName="inset-x-0 top-12 bottom-28"
                fallback={<HeroProductionMotion />}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070a08]/95 via-transparent to-[#070a08]/35"
              />
            </div>

            {/* Top Instagram Handle Bar */}
            <div className="maello-photo-overlay absolute inset-x-4 top-4 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 rounded-full border border-white/15 bg-[#080a08]/72 px-3 py-1.5 backdrop-blur-md">
                <span className="h-2 w-2 rounded-full bg-[#ddb653]" />
                <span className="text-[11px] font-bold text-[#f5f5f0]">@maello_growth</span>
              </div>
              <span className="rounded-full border border-[#17a967]/50 bg-[#08150f]/80 px-2.5 py-1 text-[10px] font-semibold tracking-wider text-[#5ce8a2] uppercase backdrop-blur-md">
                3D Director
              </span>
            </div>

            {/* Bottom Editorial Caption & Engagement Strip */}
            <div className="maello-photo-overlay absolute inset-x-5 bottom-5">
              <p className="text-[10px] font-bold tracking-[0.22em] text-[#ddb653] uppercase">
                Creative Studio · Social &amp; Reels
              </p>
              <p className="font-serif-display mt-1.5 text-2xl leading-tight font-bold text-[#f5f5f0]">
                Content crafted to <span className="text-[#ddb653] italic">stop the scroll.</span>
              </p>
              <div className="mt-3.5 flex items-center justify-between border-t border-white/15 pt-3 text-[11px] text-[#d4dcd5]">
                <div className="flex items-center gap-3.5">
                  <span className="flex items-center gap-1 text-[#4ee69f]">
                    <Heart className="h-3.5 w-3.5 fill-current" />
                    Engage
                  </span>
                  <span className="flex items-center gap-1 text-[#ddb653]">
                    <MessageCircle className="h-3.5 w-3.5" />
                    Community
                  </span>
                  <span className="flex items-center gap-1">
                    <Share2 className="h-3.5 w-3.5" />
                    Reach
                  </span>
                </div>
                <span className="font-mono text-[10px] text-[#ddb653]">9:16 · 4:5</span>
              </div>
            </div>
          </div>
        </div>
      </Tilt3DCard>

      {/* Right Column Stack: 3D Character Reels Stage + Live Paid Growth Signal Card */}
      <div className="flex flex-col gap-4 sm:col-span-5">
        <Tilt3DCard maxTilt={6} className="flex-1">
          <div className="maello-photo-card group relative h-full overflow-hidden rounded-3xl border border-white/12 bg-[#0b0f0c] shadow-[0_22px_54px_rgba(0,0,0,0.45)]">
            <div className="relative h-full min-h-[290px] w-full overflow-hidden sm:min-h-[220px]">
              <CharacterMediaStage
                mode="reels"
                fromTop
                reducedMotion={reducedMotion}
                stageClassName="inset-x-0 top-2 bottom-16"
                fallback={<HeroReelMotion />}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070a08]/92 via-[#070a08]/15 to-transparent"
              />
              <div className="maello-photo-overlay absolute top-3.5 right-3.5 flex h-9 w-9 items-center justify-center rounded-full border border-[#ddb653]/55 bg-[#080a08]/70 text-[#ddb653] backdrop-blur-md">
                <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />
              </div>
              <div className="maello-photo-overlay absolute inset-x-4 bottom-4">
                <span className="inline-flex items-center gap-1.5 text-[9px] font-bold tracking-[0.2em] text-[#ddb653] uppercase">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#17a967]" />
                  UGC &amp; Aesthetic Reels
                </span>
                <p className="font-serif-display mt-1 text-base font-bold text-[#f5f5f0]">
                  Feed-Native Art Direction
                </p>
              </div>
            </div>
          </div>
        </Tilt3DCard>

        <Tilt3DCard maxTilt={5}>
          <div className="maello-photo-card group relative overflow-hidden rounded-3xl border border-[#17a967]/30 bg-[#08150f] shadow-[0_22px_54px_rgba(0,0,0,0.45)]">
            <div className="relative h-44 w-full overflow-hidden">
              <PerformanceTelemetryMotion />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#07120c]/96 via-[#07120c]/35 to-transparent"
              />
              <div className="maello-photo-overlay absolute inset-x-4 bottom-4">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold tracking-[0.2em] text-[#ddb653] uppercase">
                    Performance Ads
                  </span>
                  <TrendingUp className="h-3.5 w-3.5 text-[#4ee69f]" />
                </div>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {['Meta', 'Google', 'YouTube', 'ROAS', 'CPA', 'CTR'].map((tag, idx) => (
                    <span
                      key={tag}
                      className={`rounded-full border px-2 py-0.5 text-[9px] font-bold tracking-wider uppercase backdrop-blur-sm ${
                        idx < 3
                          ? 'border-[#17a967]/50 bg-[#0b2419]/80 text-[#61eba6]'
                          : 'border-[#ddb653]/45 bg-[#1a150a]/80 text-[#f3d47d]'
                      }`}
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </Tilt3DCard>
      </div>
    </div>
  );
}

/**
 * Bespoke animated motion banner for each of Maello's 6 services (zero static photos).
 */
export function ServicePreview2D({ index, tall = false }: { index: number; tall?: boolean }) {
  const badge = SERVICE_BADGES[index] ?? SERVICE_BADGES[0];
  return (
    <div
      className={`maello-photo-card relative w-full overflow-hidden rounded-2xl border border-white/10 bg-[#080d0a] ${
        tall ? 'aspect-[16/9]' : 'aspect-[16/10]'
      }`}
    >
      <div className="h-full w-full transition-transform duration-700 ease-out group-hover:scale-[1.03]">
        <ServiceMotionScene index={index} />
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080a08]/70 via-transparent to-transparent"
      />
      <span className="maello-photo-overlay absolute bottom-3 left-3 rounded-full border border-[#ddb653]/40 bg-[#080a08]/78 px-3 py-1 text-[10px] font-semibold tracking-[0.16em] text-[#f4da8b] uppercase backdrop-blur-md">
        {badge}
      </span>
    </div>
  );
}

/**
 * Performance Marketing Channels & Attribution Card paired with live animated
 * telemetry motion graphics (strictly verified channels & metrics — zero fake numbers).
 */
export function PerformanceBoard2D({ reducedMotion = false }: { reducedMotion?: boolean }) {
  const channels = [
    { name: 'Meta Ads', detail: 'Instagram & Facebook conversion campaigns' },
    { name: 'Google Ads', detail: 'High-intent Search & Shopping capture' },
    { name: 'YouTube Ads', detail: 'Story-led video discovery & remarketing' },
  ];

  const metrics = [
    { code: 'ROAS', label: 'Return on Ad Spend' },
    { code: 'CPA', label: 'Cost Per Acquisition' },
    { code: 'CTR', label: 'Click-Through Rate' },
  ];

  return (
    <div className="maello-glass-panel flex flex-col justify-between overflow-hidden rounded-3xl">
      <div className="relative aspect-[4/3] w-full overflow-hidden sm:aspect-[16/10]">
        <CharacterMediaStage
          mode="performance"
          reducedMotion={reducedMotion}
          stageClassName="inset-x-0 top-4 bottom-14"
          fallback={<PerformanceTelemetryMotion />}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0b100d] via-[#0b100d]/25 to-transparent"
        />
        <div className="maello-photo-overlay absolute inset-x-6 bottom-4 flex items-end justify-between">
          <div>
            <p className="text-[10px] font-bold tracking-[0.22em] text-[#ddb653] uppercase">
              Campaign Architecture
            </p>
            <h3 className="font-serif-display mt-0.5 text-2xl font-bold text-[#f5f5f0]">
              Channels &amp; Attribution
            </h3>
          </div>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#17a967]/50 bg-[#091c13]/80 text-[#4ee69f] backdrop-blur-md">
            <Layers className="h-4 w-4" />
          </span>
        </div>
      </div>

      <div className="space-y-5 p-6 sm:p-7">
        <div className="space-y-2.5">
          <p className="text-[10px] font-semibold tracking-[0.2em] text-[#9ca39c] uppercase">
            Primary Ad Platforms
          </p>
          {channels.map((ch) => (
            <div
              key={ch.name}
              className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#0c120f]/80 px-4 py-3"
            >
              <div className="flex items-center gap-3">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#17a967]" />
                <div>
                  <p className="text-xs font-bold text-[#f5f5f0]">{ch.name}</p>
                  <p className="text-[11px] text-[#9ca39c]">{ch.detail}</p>
                </div>
              </div>
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#ddb653]" />
            </div>
          ))}
        </div>

        <div>
          <p className="mb-2.5 text-[10px] font-semibold tracking-[0.2em] text-[#9ca39c] uppercase">
            Core Metrics Monitored
          </p>
          <div className="grid grid-cols-3 gap-2.5">
            {metrics.map((m) => (
              <div
                key={m.code}
                className="rounded-2xl border border-[#ddb653]/30 bg-[#113b29]/35 p-3 text-center"
              >
                <p className="font-serif-display text-lg font-bold text-[#ddb653]">{m.code}</p>
                <p className="mt-1 text-[10px] leading-snug text-[#cfd6cf]">{m.label}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-[#0b100d]/75 px-4 py-3 text-xs text-[#cfd6cf]">
          <span className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#ddb653]" />
            Creative testing + landing page alignment
          </span>
          <span className="font-mono text-[10px] font-bold text-[#17a967]">FULL-FUNNEL</span>
        </div>
      </div>
    </div>
  );
}

/**
 * Animated Unified Agency Pipeline Banner + 2×2 Agency Value Pillars Grid for Section 02 (Who We Are).
 */
export function AgencyPillarsGrid({ reducedMotion = false }: { reducedMotion?: boolean }) {
  const pillars = [
    {
      num: '01',
      title: 'One Unified Team',
      desc: 'Strategy, creative production, media buying and reporting handled end to end under one roof.',
      icon: Layers,
    },
    {
      num: '02',
      title: 'Built for Attention',
      desc: 'Scroll-stopping Reels, UGC hooks and brand visuals crafted natively for social feeds.',
      icon: Film,
    },
    {
      num: '03',
      title: 'Performance-Driven',
      desc: 'Every rupee tracked across Meta, Google and YouTube with clear attribution and optimisation.',
      icon: TrendingUp,
    },
    {
      num: '04',
      title: 'Honest Reporting',
      desc: 'Straightforward metrics, transparent weekly updates and decisions backed by real numbers.',
      icon: CheckCircle2,
    },
  ];

  return (
    <div className="space-y-4">
      <div className="maello-photo-card group relative overflow-hidden rounded-3xl border border-white/12 bg-[#08100c]">
        <div className="relative aspect-[4/3] w-full overflow-hidden sm:aspect-[16/9]">
          <CompanionCharacterDock
            slot="about"
            reducedMotion={reducedMotion}
            stageClassName="inset-x-0 top-3 bottom-12"
            fallback={<AgencyPipelineMotion />}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080a08]/75 via-transparent to-transparent"
          />
          <div className="maello-photo-overlay absolute inset-x-5 bottom-4 flex flex-wrap items-center justify-between gap-2">
            <span className="text-[10px] font-bold tracking-[0.24em] text-[#f4da8b] uppercase">
              Creative Direction · Strategy · Production
            </span>
            <span className="rounded-full border border-white/20 bg-[#080a08]/65 px-3 py-1 text-[10px] font-semibold text-[#f5f5f0] backdrop-blur-md">
              End-to-End Agency
            </span>
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {pillars.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.num}
              data-cart-stagger
              className="maello-glass-panel rounded-3xl p-5 transition-transform duration-300 will-change-transform hover:-translate-y-1"
            >
              <div className="flex items-center justify-between">
                <span className="flex h-9 w-9 items-center justify-center rounded-2xl border border-[#ddb653]/35 bg-[#113b29]/55 text-[#ddb653]">
                  <Icon className="h-4 w-4" />
                </span>
                <span className="font-serif-display text-base font-bold text-[#ddb653]/80">
                  {item.num}
                </span>
              </div>
              <h3 className="mt-3.5 text-sm font-bold text-[#f5f5f0]">{item.title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#b8c0b8]">{item.desc}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

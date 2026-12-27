import {
  ArrowUpRight,
  BarChart3,
  Camera,
  CheckCircle2,
  Film,
  Globe,
  Heart,
  Layers,
  MessageCircle,
  Palette,
  Play,
  Share2,
  Sparkles,
  Ticket,
  TrendingUp,
} from 'lucide-react';

/**
 * Hero right-column pure-2D Social Media & Performance Agency Studio Bento Board.
 * Clean, modern flat/glass agency UI showcase — zero 3D, zero invented numbers.
 */
export function HeroAgencyBoard() {
  return (
    <div className="grid gap-4 sm:grid-cols-12">
      {/* Main Instagram / Social Feed Mockup Card */}
      <div className="maello-glass-panel flex flex-col justify-between rounded-3xl p-5 sm:col-span-7">
        <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3.5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[#ddb653]/60 bg-[#113b29] text-xs font-bold text-[#ddb653]">
              M
            </span>
            <div>
              <p className="text-xs font-bold text-[#f5f5f0]">maello_growth</p>
              <p className="text-[10px] text-[#9ca39c]">Social Media & Content</p>
            </div>
          </div>
          <span className="rounded-full border border-[#17a967]/45 bg-[#17a967]/15 px-2.5 py-0.5 text-[10px] font-semibold text-[#4ee69f]">
            Monthly Content
          </span>
        </div>

        {/* Story Highlight Circles */}
        <div className="my-4 flex items-center justify-between gap-2">
          {['Reels', 'UGC', 'Ads', 'Events', 'Brand'].map((label, idx) => (
            <div key={label} className="flex flex-col items-center gap-1">
              <span
                className={`flex h-10 w-10 items-center justify-center rounded-full border-2 p-0.5 ${
                  idx % 2 === 0 ? 'border-[#ddb653]' : 'border-[#17a967]'
                }`}
              >
                <span className="flex h-full w-full items-center justify-center rounded-full bg-[#113b29]/80 text-[10px] font-bold text-[#f5f5f0]">
                  0{idx + 1}
                </span>
              </span>
              <span className="text-[9px] font-medium text-[#9ca39c]">{label}</span>
            </div>
          ))}
        </div>

        {/* Featured Editorial Social Post Card */}
        <div className="relative overflow-hidden rounded-2xl border border-[#ddb653]/30 bg-gradient-to-br from-[#123d2a] via-[#0c1a13] to-[#090c0a] p-5">
          <div className="flex items-center justify-between">
            <span className="rounded-full bg-[#ddb653] px-2.5 py-0.5 text-[9px] font-bold tracking-[0.16em] text-[#080a08] uppercase">
              Campaign Creative
            </span>
            <Play className="h-4 w-4 text-[#ddb653]" />
          </div>
          <p className="font-serif-display mt-6 text-2xl leading-tight font-bold text-[#f5f5f0]">
            Scroll-stopping content. <span className="text-[#ddb653] italic">Measurable ROI.</span>
          </p>
          <p className="mt-2 text-xs text-[#b8c4bc]">
            Reels, carousels, creator shoots & paid social engineered as one system.
          </p>
        </div>

        <div className="mt-4 flex items-center justify-between text-xs text-[#9ca39c]">
          <div className="flex items-center gap-3.5">
            <span className="flex items-center gap-1 text-[#17a967]">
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
          <span className="font-mono text-[10px] text-[#ddb653]">9:16 · 4:5 · 1:1</span>
        </div>
      </div>

      {/* Right Stack: Paid Ads Studio + UGC Production Card */}
      <div className="flex flex-col gap-4 sm:col-span-5">
        {/* Paid Acquisition Card */}
        <div className="maello-glass-emerald flex flex-1 flex-col justify-between rounded-3xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold tracking-[0.2em] text-[#ddb653] uppercase">
              Performance Ads
            </span>
            <TrendingUp className="h-4 w-4 text-[#17a967]" />
          </div>

          <div className="my-4 flex items-end gap-2">
            {[34, 48, 62, 76, 94].map((h, i) => (
              <div
                key={i}
                className={`flex-1 rounded-t-md ${
                  i === 4
                    ? 'bg-gradient-to-t from-[#c2942f] to-[#f2d682]'
                    : 'bg-gradient-to-t from-[#0e4e32] to-[#17a967]'
                }`}
                style={{ height: `${h * 0.72}px` }}
              />
            ))}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {['Meta', 'Google', 'YouTube', 'ROAS', 'CPA', 'CTR'].map((tag, idx) => (
              <span
                key={tag}
                className={`rounded-full border px-2 py-0.5 text-[9px] font-bold tracking-wider uppercase ${
                  idx < 3
                    ? 'border-[#17a967]/45 bg-[#17a967]/15 text-[#61eba6]'
                    : 'border-[#ddb653]/40 bg-[#ddb653]/12 text-[#ddb653]'
                }`}
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        {/* UGC Creator Production Card */}
        <div className="maello-glass-panel flex flex-col justify-between rounded-3xl p-5">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-bold tracking-[0.18em] text-[#f5f5f0] uppercase">
              <span className="h-2 w-2 animate-pulse rounded-full bg-red-500" />
              UGC Studio · 9:16
            </span>
            <Camera className="h-4 w-4 text-[#ddb653]" />
          </div>

          <p className="mt-3 text-xs leading-relaxed text-[#cfd6cf]">
            Authentic product demos, creator hooks & ad-ready edits sized for Meta and Reels.
          </p>

          <div className="mt-4 flex items-center justify-between gap-2 border-t border-white/10 pt-3">
            <div className="flex items-end gap-1">
              {[8, 16, 11, 20, 13, 18, 9, 15, 10, 17].map((h, i) => (
                <span
                  key={i}
                  className="w-1 rounded-full"
                  style={{
                    height: `${h}px`,
                    backgroundColor: i % 2 === 0 ? '#17a967' : '#ddb653',
                  }}
                />
              ))}
            </div>
            <span className="text-[10px] font-semibold text-[#ddb653]">Hook Variations</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Clean 2D editorial visual preview banner for each of Maello's 6 services.
 * Used across the Services grid, Build & Create showcase, and ServiceDetailDrawer.
 */
export function ServicePreview2D({ index, tall = false }: { index: number; tall?: boolean }) {
  const heightClass = tall ? 'h-52 sm:h-56 p-5' : 'h-36 p-4';

  if (index === 0) {
    // 01 · Performance Marketing
    return (
      <div
        className={`relative flex w-full flex-col justify-between overflow-hidden rounded-2xl border border-[#17a967]/30 bg-gradient-to-br from-[#0e261b] via-[#0a130e] to-[#080a08] ${heightClass}`}
      >
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-[10px] font-bold tracking-[0.18em] text-[#ddb653] uppercase">
            <BarChart3 className="h-3.5 w-3.5" />
            Paid Media
          </span>
          <div className="flex gap-1">
            {['Meta', 'Google', 'YT'].map((ch) => (
              <span
                key={ch}
                className="rounded-full bg-[#17a967]/20 px-2 py-0.5 text-[9px] font-semibold text-[#5de9a4]"
              >
                {ch}
              </span>
            ))}
          </div>
        </div>
        <div className="flex items-end gap-2 pt-3">
          {[32, 46, 60, 74, 96].map((h, i) => (
            <div
              key={i}
              className={`flex-1 rounded-t-md ${
                i === 4
                  ? 'bg-gradient-to-t from-[#c2942f] to-[#f4d986]'
                  : 'bg-gradient-to-t from-[#0d4d31] to-[#17a967]'
              }`}
              style={{ height: `${tall ? h * 1.05 : h * 0.62}px` }}
            />
          ))}
        </div>
      </div>
    );
  }

  if (index === 1) {
    // 02 · Social Media Management
    return (
      <div
        className={`relative flex w-full items-center justify-between gap-3 overflow-hidden rounded-2xl border border-[#ddb653]/30 bg-gradient-to-br from-[#121f19] to-[#080b09] ${heightClass}`}
      >
        <div className="flex flex-col justify-between self-stretch">
          <span className="inline-flex items-center gap-1.5 text-[10px] font-bold tracking-[0.18em] text-[#ddb653] uppercase">
            <Share2 className="h-3.5 w-3.5" />
            Social Presence
          </span>
          <div>
            <p className="font-serif-display text-base font-bold text-[#f5f5f0]">
              Feed · Reels · Stories
            </p>
            <p className="mt-0.5 text-[11px] text-[#9eb0a4]">Monthly calendar & community</p>
          </div>
        </div>
        <div className="flex h-full w-24 shrink-0 flex-col justify-between rounded-xl border border-[#ddb653]/45 bg-[#090d0b] p-2">
          <div className="flex gap-1">
            {[0, 1, 2].map((d) => (
              <span
                key={d}
                className={`h-3.5 w-3.5 rounded-full border ${
                  d === 1 ? 'border-[#17a967]' : 'border-[#ddb653]'
                } bg-[#113b29]`}
              />
            ))}
          </div>
          <div className="rounded-lg bg-gradient-to-br from-[#13422e] to-[#0a0f0c] p-1.5">
            <span className="block h-1.5 w-10 rounded bg-[#ddb653]" />
            <span className="mt-1 block h-1 w-7 rounded bg-white/30" />
          </div>
          <div className="flex items-center justify-between text-[#17a967]">
            <Heart className="h-3 w-3 fill-current" />
            <span className="text-[8px] font-bold text-[#ddb653]">@maello</span>
          </div>
        </div>
      </div>
    );
  }

  if (index === 2) {
    // 03 · UGC Videos
    return (
      <div
        className={`relative flex w-full items-center justify-between gap-3 overflow-hidden rounded-2xl border border-[#ddb653]/30 bg-gradient-to-br from-[#11241a] to-[#080a08] ${heightClass}`}
      >
        <div className="flex flex-col justify-between self-stretch">
          <span className="inline-flex items-center gap-1.5 text-[10px] font-bold tracking-[0.18em] text-[#f5f5f0] uppercase">
            <span className="h-2 w-2 rounded-full bg-red-500" />
            UGC Reels
          </span>
          <div>
            <p className="font-serif-display text-base font-bold text-[#f5f5f0]">
              Creator-Led Video
            </p>
            <p className="mt-0.5 text-[11px] text-[#9eb0a4]">Scroll-stopping 9:16 hooks</p>
          </div>
        </div>
        <div className="flex h-full w-20 shrink-0 flex-col items-center justify-between rounded-xl border border-white/15 bg-[#080d0a] p-2">
          <span className="text-[8px] font-bold text-[#ddb653]">9:16</span>
          <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[#ddb653]/65 bg-[#17a967]/20 text-[#ddb653]">
            <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />
          </span>
          <div className="flex items-end gap-0.5">
            {[5, 10, 7, 12, 8, 11].map((h, i) => (
              <span
                key={i}
                className="w-1 rounded-full"
                style={{ height: `${h}px`, backgroundColor: i % 2 === 0 ? '#17a967' : '#ddb653' }}
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (index === 3) {
    // 04 · Website Development
    return (
      <div
        className={`relative flex w-full flex-col justify-between overflow-hidden rounded-2xl border border-[#17a967]/30 bg-gradient-to-br from-[#0e1c16] to-[#080a08] ${heightClass}`}
      >
        <div className="flex items-center justify-between border-b border-white/10 pb-2">
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#ddb653]" />
            <span className="h-2 w-2 rounded-full bg-[#17a967]" />
            <span className="h-2 w-2 rounded-full bg-white/25" />
          </div>
          <span className="inline-flex items-center gap-1 text-[9px] font-semibold tracking-wider text-[#9eb0a4] uppercase">
            <Globe className="h-3 w-3 text-[#17a967]" />
            Mobile-First
          </span>
        </div>
        <div className="mt-3 grid flex-1 grid-cols-12 gap-2.5">
          <div className="col-span-7 flex flex-col justify-center">
            <span className="font-serif-display text-sm font-bold text-[#f5f5f0]">
              High-Converting UI
            </span>
            <span className="mt-1.5 inline-block w-fit rounded-full bg-[#17a967] px-2.5 py-0.5 text-[8px] font-bold text-[#080a08]">
              LAUNCH →
            </span>
          </div>
          <div className="col-span-5 rounded-xl border border-[#ddb653]/30 bg-[#113b29]/45 p-2">
            <span className="block h-1.5 w-10 rounded bg-[#ddb653]" />
            <span className="mt-1.5 block h-1.5 w-full rounded bg-white/20" />
            <span className="mt-1 block h-1.5 w-2/3 rounded bg-white/15" />
          </div>
        </div>
      </div>
    );
  }

  if (index === 4) {
    // 05 · Brand Events
    return (
      <div
        className={`relative flex w-full items-center justify-between gap-3 overflow-hidden rounded-2xl border border-[#ddb653]/30 bg-gradient-to-br from-[#0f241b] to-[#080a08] ${heightClass}`}
      >
        <div className="flex flex-col justify-between self-stretch">
          <span className="inline-flex items-center gap-1.5 text-[10px] font-bold tracking-[0.18em] text-[#ddb653] uppercase">
            <Ticket className="h-3.5 w-3.5" />
            Live Experiences
          </span>
          <div>
            <p className="font-serif-display text-base font-bold text-[#f5f5f0]">
              Launches & Pop-Ups
            </p>
            <p className="mt-0.5 text-[11px] text-[#9eb0a4]">Concept, production & coverage</p>
          </div>
        </div>
        <div className="flex shrink-0 flex-col items-center rounded-xl bg-gradient-to-br from-[#f2d885] via-[#ddb653] to-[#be8f2e] px-3.5 py-2.5 text-[#080a08] shadow-lg">
          <span className="text-[8px] font-bold tracking-[0.16em] uppercase">ALL ACCESS</span>
          <span className="font-serif-display text-lg leading-tight font-bold">VIP</span>
          <span className="text-[8px] font-semibold">MAELLO LIVE</span>
        </div>
      </div>
    );
  }

  // 06 · Graphic Designing
  return (
    <div
      className={`relative flex w-full items-center justify-between gap-3 overflow-hidden rounded-2xl border border-[#ddb653]/30 bg-gradient-to-br from-[#121915] to-[#080a08] ${heightClass}`}
    >
      <div className="flex flex-col justify-between self-stretch">
        <span className="inline-flex items-center gap-1.5 text-[10px] font-bold tracking-[0.18em] text-[#ddb653] uppercase">
          <Palette className="h-3.5 w-3.5" />
          Brand Identity
        </span>
        <div>
          <p className="font-serif-display text-base font-bold text-[#f5f5f0]">
            Identity & Collateral
          </p>
          <p className="mt-0.5 text-[11px] text-[#9eb0a4]">Logos, packaging & ad kits</p>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-1">
        {['#0B0C0B', '#113B29', '#17A967', '#DDB653', '#F5F5F0'].map((hex) => (
          <span
            key={hex}
            className="h-16 w-4 rounded-md border border-white/20 shadow-sm"
            style={{ backgroundColor: hex }}
            title={hex}
          />
        ))}
      </div>
    </div>
  );
}

/**
 * Clean 2D Performance Marketing Funnel & Attribution Overview Card (Scene 04).
 * Uses strictly verified brochure channels and metric categories — zero fake results.
 */
export function PerformanceBoard2D() {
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
    <div className="maello-glass-panel flex flex-col justify-between gap-6 rounded-3xl p-7 sm:p-9">
      <div className="flex items-center justify-between border-b border-white/10 pb-4">
        <div>
          <p className="text-[10px] font-bold tracking-[0.22em] text-[#ddb653] uppercase">
            Campaign Architecture
          </p>
          <h3 className="font-serif-display mt-1 text-2xl font-bold text-[#f5f5f0]">
            Channels & Attribution
          </h3>
        </div>
        <span className="flex h-10 w-10 items-center justify-center rounded-2xl border border-[#17a967]/40 bg-[#17a967]/15 text-[#4ee69f]">
          <Layers className="h-5 w-5" />
        </span>
      </div>

      {/* Paid Channels */}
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

      {/* Tracked Metric Categories */}
      <div>
        <p className="mb-2.5 text-[10px] font-semibold tracking-[0.2em] text-[#9ca39c] uppercase">
          Core Metrics Monitored
        </p>
        <div className="grid grid-cols-3 gap-2.5">
          {metrics.map((m) => (
            <div
              key={m.code}
              className="rounded-2xl border border-[#ddb653]/30 bg-[#113b29]/35 p-3.5 text-center"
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
  );
}

/**
 * Clean 2D Agency Value Pillars Grid for Section 02 (Who We Are).
 */
export function AgencyPillarsGrid() {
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
    <div className="grid gap-4 sm:grid-cols-2">
      {pillars.map((item) => {
        const Icon = item.icon;
        return (
          <div
            key={item.num}
            className="maello-glass-panel rounded-3xl p-6 transition-transform duration-300 hover:-translate-y-1"
          >
            <div className="flex items-center justify-between">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl border border-[#ddb653]/35 bg-[#113b29]/55 text-[#ddb653]">
                <Icon className="h-4 w-4" />
              </span>
              <span className="font-serif-display text-lg font-bold text-[#ddb653]/80">
                {item.num}
              </span>
            </div>
            <h3 className="mt-4 text-base font-bold text-[#f5f5f0]">{item.title}</h3>
            <p className="mt-2 text-xs leading-relaxed text-[#b8c0b8]">{item.desc}</p>
          </div>
        );
      })}
    </div>
  );
}

import { useMemo, useState } from 'react';
import { ArrowUpRight, Check, Layers, MessageCircle, Sparkles } from 'lucide-react';
import { SERVICES } from '../data/maelloData';
import { MagneticButton } from './ScrollStoryProps';

const ENGAGEMENT_MODES = [
  {
    id: 'retainer',
    label: 'Monthly Growth Retainer',
    note: 'Ongoing campaigns, content & weekly reporting',
  },
  {
    id: 'launch',
    label: 'Full-Stack Brand Launch',
    note: 'End-to-end digital presence, content & launch ads',
  },
  {
    id: 'sprint',
    label: 'Focused Campaign Sprint',
    note: 'Targeted creative or paid acquisition push',
  },
] as const;

const MAELLO_WHATSAPP_NUMBER = '918755939122';

interface MaelloStackBuilderProps {
  onLaunchBrief: (services: string[], modeLabel: string) => void;
  onInteract?: () => void;
}

/**
 * Interactive "Build Your Maello Stack" scope configurator:
 * Lets prospective clients combine any of the 6 verified Maello service categories
 * and preview their unified deliverables checklist before launching a pre-filled Brief
 * or WhatsApp draft (zero fabricated ROI metrics or guarantees).
 */
export function MaelloStackBuilder({ onLaunchBrief, onInteract }: MaelloStackBuilderProps) {
  const [selected, setSelected] = useState<string[]>([SERVICES[0].title, SERVICES[1].title]);
  const [modeId, setModeId] = useState<(typeof ENGAGEMENT_MODES)[number]['id']>('retainer');

  const toggleService = (title: string) => {
    onInteract?.();
    setSelected((prev) => {
      if (prev.includes(title)) {
        return prev.length === 1 ? prev : prev.filter((item) => item !== title);
      }
      return [...prev, title];
    });
  };

  const activeMode = ENGAGEMENT_MODES.find((m) => m.id === modeId) ?? ENGAGEMENT_MODES[0];

  const selectedObjects = useMemo(
    () => SERVICES.filter((s) => selected.includes(s.title)),
    [selected]
  );

  const combinedDeliverables = useMemo(() => {
    const list: string[] = [];
    selectedObjects.forEach((s) => {
      s.deliverables.slice(0, 2).forEach((d) => {
        if (!list.includes(d)) list.push(d);
      });
    });
    return list;
  }, [selectedObjects]);

  const whatsappUrl = useMemo(() => {
    const msg = [
      'Hello Maello team,',
      '',
      `I configured a custom Maello scope (${activeMode.label}):`,
      `• Services: ${selected.join(', ')}`,
      '',
      'Would love to discuss timeline, deliverables, and next steps.',
    ].join('\n');
    return `https://wa.me/${MAELLO_WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
  }, [activeMode.label, selected]);

  return (
    <section id="stack-builder" className="border-t border-white/10 px-5 py-16 sm:px-6 lg:py-24">
      <div className="mx-auto max-w-7xl">
        <div data-fade-up className="max-w-2xl">
          <p className="maello-eyebrow-rule text-[11px] font-semibold tracking-[0.28em] text-[#ddb653] uppercase">
            Configure Your Team
          </p>
          <h2 className="font-serif-display mt-3 text-3xl leading-[1.06] font-bold tracking-[-0.02em] text-[#f5f5f0] sm:text-5xl">
            Build your <span className="text-[#ddb653] italic">Maello stack.</span>
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#a8b2a8] sm:text-base">
            Pick the disciplines your brand needs right now to preview your unified deliverables
            checklist and jump straight into a pre-filled brief.
          </p>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-12">
          {/* Left Column: Service Toggles & Engagement Mode */}
          <div className="space-y-6 lg:col-span-7">
            <div>
              <p className="text-[11px] font-bold tracking-[0.2em] text-[#ddb653] uppercase">
                1 · Select Disciplines ({selected.length} chosen)
              </p>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {SERVICES.map((service) => {
                  const active = selected.includes(service.title);
                  return (
                    <button
                      key={service.number}
                      type="button"
                      onClick={() => toggleService(service.title)}
                      data-cursor="EXPLORE"
                      className={`flex min-h-[60px] cursor-pointer items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left transition-all ${
                        active
                          ? 'border-[#ddb653]/80 bg-[#113b29]/55 text-[#f5f5f0] shadow-[0_10px_28px_rgba(23,169,103,0.16)]'
                          : 'maello-glass-panel text-[#b8bfb8] hover:border-[#ddb653]/40 hover:text-[#f5f5f0]'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-[10px] font-bold tracking-[0.18em] text-[#ddb653]">
                          {service.number}
                        </p>
                        <p className="mt-0.5 truncate text-sm font-bold">{service.title}</p>
                      </div>
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors ${
                          active
                            ? 'border-[#ddb653] bg-[#ddb653] text-[#080a08]'
                            : 'border-white/20 bg-transparent text-transparent'
                        }`}
                      >
                        <Check className="h-3.5 w-3.5" />
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="text-[11px] font-bold tracking-[0.2em] text-[#ddb653] uppercase">
                2 · Engagement Cadence
              </p>
              <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
                {ENGAGEMENT_MODES.map((m) => {
                  const active = modeId === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        onInteract?.();
                        setModeId(m.id);
                      }}
                      className={`min-h-[64px] cursor-pointer rounded-2xl border p-3.5 text-left transition-all ${
                        active
                          ? 'border-[#17a967] bg-[#0e2d1e]/85 text-[#f5f5f0]'
                          : 'border-white/12 bg-white/[0.02] text-[#a8b2a8] hover:border-white/25'
                      }`}
                    >
                      <p className="text-xs font-bold text-[#f5f5f0]">{m.label}</p>
                      <p className="mt-1 text-[11px] leading-snug text-[#9ca39c]">{m.note}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column: Live Assembled Unified Scope Preview */}
          <div className="lg:col-span-5">
            <div className="maello-glass-emerald flex h-full flex-col justify-between rounded-3xl p-6 sm:p-7">
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ddb653]/45 bg-[#080d0a]/65 px-3 py-1 text-[10px] font-bold tracking-[0.18em] text-[#ddb653] uppercase">
                    <Layers className="h-3 w-3" />
                    Unified Maello Pod
                  </span>
                  <span className="font-mono text-[10px] font-bold text-[#4be39a]">
                    {selected.length} {selected.length === 1 ? 'DISCIPLINE' : 'DISCIPLINES'}
                  </span>
                </div>

                <h3 className="font-serif-display mt-4 text-2xl font-bold text-[#f5f5f0]">
                  {activeMode.label}
                </h3>
                <p className="mt-1.5 text-xs text-[#cfd6cf]">{activeMode.note}</p>

                <div className="mt-5 flex flex-wrap gap-1.5">
                  {selectedObjects.map((s) => (
                    <span
                      key={s.number}
                      className="rounded-full border border-[#ddb653]/35 bg-[#080d0a]/60 px-2.5 py-1 text-[10px] font-semibold text-[#f4da8b]"
                    >
                      {s.number} · {s.title}
                    </span>
                  ))}
                </div>

                <div className="mt-5 border-t border-white/12 pt-4">
                  <p className="text-[10px] font-bold tracking-[0.2em] text-[#4be39a] uppercase">
                    Included Focus Deliverables
                  </p>
                  <ul className="mt-3 space-y-2 text-xs text-[#f5f5f0]/90">
                    {combinedDeliverables.slice(0, 6).map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <Sparkles className="mt-0.5 h-3 w-3 shrink-0 text-[#ddb653]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-6 space-y-2.5 border-t border-white/12 pt-5">
                <MagneticButton className="w-full" strength={5}>
                  <button
                    type="button"
                    data-cursor="BRIEF"
                    onClick={() => onLaunchBrief(selected, activeMode.label)}
                    className="maello-cta-shimmer flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#ebd07a] to-[#d8ac42] px-5 py-3 text-xs font-bold text-[#080a08] shadow-lg transition-transform hover:scale-[1.01]"
                  >
                    Open Pre-Filled Brief
                    <ArrowUpRight className="h-4 w-4" />
                  </button>
                </MagneticButton>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="BOOK"
                  className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-[#17a967]/60 bg-[#08150f]/80 px-5 py-2.5 text-xs font-semibold text-[#f5f5f0] transition-colors hover:border-[#ddb653] hover:text-[#ddb653]"
                >
                  <MessageCircle className="h-4 w-4 text-[#17a967]" />
                  Preview Draft in WhatsApp (8755939122)
                </a>
                <p className="text-center text-[10px] text-[#9ca39c]">
                  Draft opens in WhatsApp — nothing is sent until you tap Send.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

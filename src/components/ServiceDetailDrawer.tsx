import { useEffect } from 'react';
import { ArrowLeft, ArrowUpRight, ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { ServiceItem } from '../data/maelloData';
import { ServicePreview2D } from './AgencyVisuals';

interface ServiceDetailDrawerProps {
  service: ServiceItem | null;
  index: number;
  total: number;
  onNavigate?: (delta: -1 | 1) => void;
  onClose: () => void;
  onStartBrief: (serviceTitle: string) => void;
}

/**
 * Clean 2D interactive service detail modal opened when clicking any service card.
 * Displays strictly verified Maello brochure copy and deliverables.
 */
export function ServiceDetailDrawer({
  service,
  index,
  total,
  onNavigate,
  onClose,
  onStartBrief,
}: ServiceDetailDrawerProps) {
  useEffect(() => {
    if (!service) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onNavigate?.(1);
      if (e.key === 'ArrowLeft') onNavigate?.(-1);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [service, onClose, onNavigate]);

  if (!service) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${service.title} details`}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        data-lenis-prevent
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#ddb653]/45 bg-[#080d0a]/96 p-6 text-[#f5f5f0] shadow-[0_28px_90px_rgba(0,0,0,0.85)] sm:p-8"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-[#ddb653]/35 bg-[#ddb653]/12 px-3 py-1 text-[10px] font-bold tracking-[0.22em] text-[#ddb653] uppercase">
              Service {service.number} / 0{total}
            </span>
            <h3 className="font-serif-display mt-2.5 text-2xl font-bold text-[#f5f5f0] sm:text-3xl">
              {service.title}
            </h3>
          </div>

          <div className="flex items-center gap-2">
            {onNavigate && (
              <div className="flex items-center gap-1 rounded-full border border-white/15 bg-[#0e1511] p-1">
                <button
                  type="button"
                  onClick={() => onNavigate(-1)}
                  aria-label="Previous service"
                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[#cfd6cf] transition-colors hover:bg-white/10 hover:text-[#ddb653]"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="px-1.5 font-mono text-[10px] text-[#ddb653]">
                  0{index + 1}/0{total}
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate(1)}
                  aria-label="Next service"
                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[#cfd6cf] transition-colors hover:bg-white/10 hover:text-[#ddb653]"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close service details"
              className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/15 text-[#9ca39c] transition-colors hover:border-[#ddb653] hover:text-[#ddb653]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="mt-5">
          <ServicePreview2D index={index} tall />
        </div>

        <p className="mt-5 text-sm leading-relaxed text-[#c6ccc6]">{service.longDesc}</p>

        <div className="mt-5 border-t border-white/10 pt-4">
          <p className="text-[11px] font-semibold tracking-[0.22em] text-[#ddb653] uppercase">
            Included Deliverables
          </p>
          <ul className="mt-3 grid gap-2 text-xs text-[#f5f5f0]/90 sm:grid-cols-2">
            {service.deliverables.map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <span className="text-[#17a967]">◆</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {service.idealFor && (
          <div className="mt-5 rounded-xl border border-[#ddb653]/25 bg-[#113b29]/45 px-4 py-3 text-xs leading-relaxed text-[#f5f5f0]/90">
            <span className="font-semibold text-[#ddb653]">Ideal Audience: </span>
            {service.idealFor}
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onStartBrief(service.title)}
            className="maello-cta-shimmer inline-flex min-h-[44px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#ebd07a] to-[#d8ac42] px-5 py-2.5 text-xs font-bold tracking-wide text-[#0b0c0b] transition-transform hover:scale-[1.02]"
          >
            Start a Brief for {service.title}
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-full border border-white/20 px-5 py-2.5 text-xs font-medium text-[#f5f5f0] transition-colors hover:border-[#ddb653] hover:text-[#ddb653]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

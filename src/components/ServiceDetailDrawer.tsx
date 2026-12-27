import { useEffect } from 'react';
import { ArrowLeft, ArrowUpRight, ChevronLeft, ChevronRight, Move3d, X } from 'lucide-react';
import type { ServiceItem } from '../data/maelloData';

interface ServiceDetailDrawerProps {
  service: ServiceItem | null;
  index: number;
  total: number;
  onNavigate?: (delta: -1 | 1) => void;
  onClose: () => void;
  onStartBrief: (serviceTitle: string) => void;
}

/**
 * Interactive focus drawer revealed when a user clicks any of the six 3D service sculptures
 * or cards in Scene 03. Supports seamless Prev/Next & Arrow-key 3D showroom touring.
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
      aria-modal="false"
      aria-label={`${service.title} details`}
      className="pointer-events-auto fixed bottom-5 left-5 z-40 w-[calc(100vw-2.5rem)] max-w-md rounded-3xl border border-[#ddb653]/45 bg-[#080d0a]/92 p-6 text-[#f5f5f0] shadow-[0_24px_80px_rgba(0,0,0,0.78)] backdrop-blur-xl sm:top-20 sm:bottom-auto sm:p-7"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-[#ddb653]/35 bg-[#ddb653]/12 px-3 py-1 text-[10px] font-bold tracking-[0.22em] text-[#ddb653] uppercase">
            Service {service.number} / 0{total} · 3D Showroom
          </span>
          <h3 className="font-serif-display mt-3 text-2xl font-bold text-[#f5f5f0] sm:text-3xl">
            {service.title}
          </h3>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Return to main scene"
          data-cursor="EXPLORE"
          className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/15 text-[#9ca39c] transition-colors hover:border-[#ddb653] hover:text-[#ddb653]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Tactile 3D showroom controls: Drag hint + Prev/Next sculpture switcher */}
      <div className="mt-4 flex items-center justify-between gap-2 rounded-2xl border border-white/10 bg-[#0d1410]/85 px-3.5 py-2">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#b8c4bc]">
          <Move3d className="h-3.5 w-3.5 text-[#17a967]" />
          Drag 3D model to rotate 360°
        </span>
        {onNavigate && (
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onNavigate(-1)}
              aria-label="Previous 3D service model"
              data-cursor="EXPLORE"
              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-white/15 text-[#cfd6cf] transition-colors hover:border-[#ddb653] hover:text-[#ddb653]"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <span className="px-1 font-mono text-[10px] text-[#ddb653]">
              0{index + 1}/0{total}
            </span>
            <button
              type="button"
              onClick={() => onNavigate(1)}
              aria-label="Next 3D service model"
              data-cursor="EXPLORE"
              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-white/15 text-[#cfd6cf] transition-colors hover:border-[#ddb653] hover:text-[#ddb653]"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>

      <p className="mt-3.5 text-sm leading-relaxed text-[#c6ccc6]">{service.longDesc}</p>

      <div className="mt-4 border-t border-white/10 pt-4">
        <p className="text-[11px] font-semibold tracking-[0.22em] text-[#ddb653] uppercase">
          Included Deliverables
        </p>
        <ul className="mt-2.5 space-y-2 text-xs text-[#f5f5f0]/90">
          {service.deliverables.map((item) => (
            <li key={item} className="flex items-start gap-2.5">
              <span className="text-[#17a967]">◆</span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>

      {service.idealFor && (
        <div className="mt-4 rounded-xl border border-[#ddb653]/25 bg-[#113b29]/45 px-4 py-3 text-xs leading-relaxed text-[#f5f5f0]/90">
          <span className="font-semibold text-[#ddb653]">Ideal Audience: </span>
          {service.idealFor}
        </div>
      )}

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => onStartBrief(service.title)}
          data-cursor="BOOK"
          className="maello-cta-shimmer inline-flex min-h-[42px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#ebd07a] to-[#d8ac42] px-4 py-2.5 text-xs font-bold tracking-wide text-[#0b0c0b] transition-transform hover:scale-[1.02]"
        >
          Start a Brief
          <ArrowUpRight className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={onClose}
          data-cursor="EXPLORE"
          className="inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-1.5 rounded-full border border-white/20 px-4 py-2.5 text-xs font-medium text-[#f5f5f0] transition-colors hover:border-[#ddb653] hover:text-[#ddb653]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Return
        </button>
      </div>
    </div>
  );
}

import { useEffect } from 'react';
import { Film, X } from 'lucide-react';
import type { GalleryMediaItem } from '../data/galleryData';

interface MediaPreviewModalProps {
  item: GalleryMediaItem | null;
  onClose: () => void;
}

/**
 * Click-to-expand media modal for Scene 05's video-ready 3D gallery.
 * Supports real ImageTexture, muted looping VideoTexture, GLTF slot previews,
 * and honest studio format placeholders.
 */
export function MediaPreviewModal({ item, onClose }: MediaPreviewModalProps) {
  useEffect(() => {
    if (!item) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [item, onClose]);

  if (!item) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${item.label} media preview`}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl overflow-hidden rounded-3xl border border-[#ddb653]/35 bg-[#0b0e0c] text-[#f5f5f0] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
          <div>
            <p className="text-[10px] font-bold tracking-[0.22em] text-[#ddb653] uppercase">
              {item.category}
            </p>
            <h3 className="font-serif-display text-xl font-bold text-[#f5f5f0]">{item.label}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close media preview"
            data-cursor="EXPLORE"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/15 text-[#9ca39c] transition-colors hover:border-[#ddb653] hover:text-[#ddb653]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6">
          {item.mediaType === 'video' && item.src ? (
            <video
              src={item.src}
              poster={item.poster}
              muted
              loop
              playsInline
              autoPlay
              controls
              className="aspect-[4/5] max-h-[56vh] w-full rounded-2xl bg-black object-cover"
            />
          ) : item.mediaType === 'image' && item.src ? (
            <img
              src={item.src}
              alt={`${item.label} — ${item.sub}`}
              className="aspect-[4/5] max-h-[56vh] w-full rounded-2xl bg-black object-cover"
            />
          ) : (
            <div className="relative flex aspect-[16/10] flex-col items-center justify-center overflow-hidden rounded-2xl border border-[#ddb653]/30 bg-gradient-to-br from-[#113b29]/55 via-[#0b0e0c] to-[#080a08] p-8 text-center">
              <div className="pointer-events-none absolute -top-16 -right-16 h-56 w-56 rounded-full border border-[#ddb653]/25" />
              <div className="pointer-events-none absolute -top-8 -right-8 h-36 w-36 rounded-full border border-[#17a967]/30" />
              <Film className="h-9 w-9 text-[#ddb653]" />
              <p className="mt-4 font-serif-display text-2xl font-bold text-[#f5f5f0]">
                {item.label}
              </p>
              <p className="mt-1 text-xs font-semibold tracking-[0.2em] text-[#ddb653] uppercase">
                {item.sub} · Studio Placeholder
              </p>
              <p className="mt-3 max-w-sm text-xs leading-relaxed text-[#b8bfb8]">
                {item.description}
              </p>
            </div>
          )}

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-xs text-[#9ca39c]">
            <span className="rounded-full border border-white/10 bg-[#131714] px-3 py-1.5 text-[#ddb653]">
              {item.formatSpec}
            </span>
            <span className="uppercase tracking-[0.16em]">
              Asset Type:{' '}
              {item.mediaType === 'placeholder' ? 'Ready for Client Media' : item.mediaType}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

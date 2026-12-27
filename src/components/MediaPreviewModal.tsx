import { useEffect } from 'react';
import { X } from 'lucide-react';
import type { GalleryMediaItem } from '../data/galleryData';
import { GalleryMotionScene } from './AnimatedAgencyScenes';

interface MediaPreviewModalProps {
  item: GalleryMediaItem | null;
  onClose: () => void;
}

/**
 * Editorial lookbook modal for expanding live animated Social Media & UGC content
 * format concepts (and seamlessly supports real client images or looping videos).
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
      aria-label={`${item.label} preview`}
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
            <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#080a08]">
              <img src={item.src} alt={item.alt} className="max-h-[52vh] w-full object-cover" />
            </div>
          ) : (
            <div
              role="img"
              aria-label={item.alt}
              className="aspect-[4/3] max-h-[50vh] w-full overflow-hidden rounded-2xl border border-white/10 bg-[#080d0a]"
            >
              <GalleryMotionScene id={item.id} />
            </div>
          )}

          <p className="mt-4 text-xs leading-relaxed text-[#c6ccc6]">{item.description}</p>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4 text-xs text-[#9ca39c]">
            <span className="rounded-full border border-white/10 bg-[#131714] px-3 py-1.5 text-[#ddb653]">
              {item.formatSpec}
            </span>
            <span className="text-[10px] font-semibold tracking-[0.16em] uppercase">
              Live Studio Motion Concept
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

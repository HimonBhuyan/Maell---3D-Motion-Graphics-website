import { useEffect, useRef, useState } from 'react';
import type { MouseEvent, ReactNode } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, Film, Play } from 'lucide-react';
import { scrollMotionState } from '../animations/storyStageStore';
import type { GalleryMediaItem } from '../data/galleryData';
import type { ServiceItem } from '../data/maelloData';
import { ServicePreview2D } from './AgencyVisuals';
import { GalleryMotionScene } from './AnimatedAgencyScenes';
import { Tilt3DCard } from './ScrollStoryProps';

gsap.registerPlugin(ScrollTrigger);

/**
 * Awwwards-Style Sticky Horizontal 3D Scroll Deck for Section 03 (Our Services):
 * - On desktop (lg+): scrolling down glides all 6 oversized discipline cards horizontally
 *   across the viewport with live Lenis scroll-velocity 3D banking (rotateY) + minimal gold progress rail.
 * - On mobile/tablet (< 1024px): clean responsive grid with zero scroll trapping.
 */
export function HorizontalServicesDeck({
  services,
  reducedMotion = false,
  onSelectService,
  onCardMouseMove,
  header,
}: {
  services: ReadonlyArray<ServiceItem>;
  reducedMotion?: boolean;
  onSelectService: (idx: number) => void;
  onCardMouseMove: (e: MouseEvent<HTMLElement>) => void;
  header: ReactNode;
}) {
  const runwayRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const mobileCardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    const runway = runwayRef.current;
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!runway || !viewport || !track || reducedMotion) return;

    const mm = gsap.matchMedia();

    // Mobile/Tablet (< 1024px): True 3D perspective lift & bank per service card as you scroll!
    mm.add('(max-width: 1023px)', () => {
      const cleanups: Array<() => void> = [];
      mobileCardRefs.current.forEach((el, idx) => {
        if (!el) return;
        const tween = gsap.fromTo(
          el,
          {
            y: 34,
            rotateX: 16,
            rotateY: idx % 2 === 0 ? -7 : 7,
            scale: 0.94,
            opacity: 0.35,
            transformPerspective: 1050,
          },
          {
            y: 0,
            rotateX: 0,
            rotateY: 0,
            scale: 1,
            opacity: 1,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 94%',
              end: 'top 52%',
              scrub: 0.45,
              invalidateOnRefresh: true,
            },
          }
        );
        cleanups.push(() => {
          tween.scrollTrigger?.kill();
          tween.kill();
          el.style.transform = '';
          el.style.opacity = '';
        });
      });
      return () => cleanups.forEach((fn) => fn());
    });

    mm.add('(min-width: 1024px)', () => {
      const proxy = { p: 0 };

      const update = () => {
        const p = proxy.p;
        const maxShift = Math.max(0, track.scrollWidth - viewport.clientWidth);
        const shiftX = -p * maxShift;
        track.style.transform = `translate3d(${shiftX.toFixed(1)}px, 0, 0)`;

        if (progressBarRef.current) {
          progressBarRef.current.style.transform = `scaleX(${Math.max(0.06, p).toFixed(3)})`;
        }

        const idxNow = Math.min(services.length - 1, Math.round(p * (services.length - 1)));
        setActiveIdx((prev) => (prev === idxNow ? prev : idxNow));

        // Live scroll-velocity 3D banking across each horizontal card
        const velBank = Math.max(-10, Math.min(10, -scrollMotionState.smoothVelocity * 0.28));
        for (let i = 0; i < cardRefs.current.length; i++) {
          const el = cardRefs.current[i];
          if (!el) continue;
          el.style.transform =
            Math.abs(velBank) < 0.08
              ? 'none'
              : `perspective(1200px) rotateY(${velBank.toFixed(2)}deg)`;
        }
      };

      update();

      const tween = gsap.to(proxy, {
        p: 1,
        ease: 'none',
        onUpdate: update,
        scrollTrigger: {
          trigger: runway,
          start: 'top 14%',
          end: 'bottom bottom',
          scrub: 0.65,
          invalidateOnRefresh: true,
        },
      });

      const onResize = () => update();
      window.addEventListener('resize', onResize);

      return () => {
        window.removeEventListener('resize', onResize);
        tween.scrollTrigger?.kill();
        tween.kill();
        track.style.transform = '';
        cardRefs.current.forEach((el) => {
          if (el) el.style.transform = '';
        });
      };
    });

    return () => mm.revert();
  }, [reducedMotion, services.length]);

  const renderCard = (service: ServiceItem, idx: number, isDesktop: boolean) => (
    <div
      key={service.number}
      ref={(el) => {
        if (isDesktop) {
          cardRefs.current[idx] = el;
        } else {
          mobileCardRefs.current[idx] = el;
        }
      }}
      className={
        isDesktop
          ? 'h-full w-[380px] shrink-0 will-change-transform xl:w-[410px]'
          : 'h-full will-change-transform'
      }
    >
      <Tilt3DCard maxTilt={4.5} className="h-full">
        <article
          data-cursor="VIEW"
          onMouseMove={onCardMouseMove}
          onClick={() => onSelectService(idx)}
          className="maello-glass-panel maello-interactive-card group flex h-full cursor-pointer flex-col justify-between rounded-3xl p-5"
        >
          <div>
            <ServicePreview2D index={idx} />
            <div className="mt-5 flex items-baseline justify-between gap-2">
              <div className="flex items-baseline gap-2.5">
                <span className="font-serif-display text-lg font-bold text-[#ddb653]">
                  {service.number}
                </span>
                <h3 className="font-serif-display text-xl font-bold text-[#f5f5f0]">
                  {service.title}
                </h3>
              </div>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-[#ddb653] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#b8bfb8]">{service.longDesc}</p>
          </div>

          <div className="mt-5 border-t border-white/10 pt-4">
            <ul className="space-y-1.5 text-xs text-[#cfd6cf]">
              {service.deliverables.slice(0, 3).map((del) => (
                <li key={del} className="flex items-start gap-2">
                  <span className="text-[#17a967]">◆</span>
                  <span>{del}</span>
                </li>
              ))}
            </ul>
            <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#ddb653]">
              View all deliverables
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </span>
          </div>
        </article>
      </Tilt3DCard>
    </div>
  );

  return (
    <div ref={runwayRef} className={!reducedMotion ? 'lg:min-h-[225vh]' : ''}>
      {/* Desktop Sticky Horizontal 3D Showcase */}
      <div className={`hidden lg:block ${!reducedMotion ? 'lg:sticky lg:top-20' : ''}`}>
        <div className="mx-auto max-w-7xl px-6">
          {header}

          <div ref={viewportRef} className="mt-10 overflow-hidden py-2">
            <div ref={trackRef} className="flex gap-6 will-change-transform">
              {services.map((service, idx) => renderCard(service, idx, true))}
            </div>
          </div>

          {/* Ultra-Minimal Luxury Gold Horizontal Progress Hairline */}
          <div className="mt-7 flex items-center justify-between gap-6">
            <div className="h-[2px] flex-1 overflow-hidden rounded-full bg-white/10">
              <div
                ref={progressBarRef}
                className="h-full origin-left bg-gradient-to-r from-[#17a967] via-[#ddb653] to-[#fae49e]"
                style={{ transform: 'scaleX(0.08)' }}
              />
            </div>
            <span className="font-mono text-[11px] font-semibold tracking-[0.22em] text-[#ddb653]">
              0{activeIdx + 1} / 0{services.length}
            </span>
          </div>
        </div>
      </div>

      {/* Mobile / Tablet Clean Responsive Grid */}
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:hidden">
        {header}
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {services.map((service, idx) => renderCard(service, idx, false))}
        </div>
      </div>
    </div>
  );
}

/**
 * Awwwards-Style 3D Curved Coverflow Reels Arc for Section 05 (Content & Reels Lookbook):
 * - On desktop (lg+): Sticky showcase sweeps all 8 vertical 3:4 animated motion scenes
 *   along a true 3D cylindrical depth arc (translateX, translateZ, rotateY, scale, opacity),
 *   paired with crisp Prev/Next buttons and click-to-expand modal.
 * - On mobile/tablet (< 1024px): clean responsive 2-column grid.
 */
export function CurvedReelsCarousel({
  items,
  reducedMotion = false,
  onSelectMedia,
}: {
  items: ReadonlyArray<GalleryMediaItem>;
  reducedMotion?: boolean;
  onSelectMedia: (item: GalleryMediaItem) => void;
}) {
  const runwayRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [mobileIndex, setMobileIndex] = useState(0);
  const touchStartXRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);
  const manualOffsetRef = useRef(0);
  const scrollFloatRef = useRef(0);

  const applyArcLayout = (centerFloat: number) => {
    const count = items.length;
    const clamped = Math.max(0, Math.min(count - 1, centerFloat));
    const rounded = Math.round(clamped);
    setActiveIndex((prev) => (prev === rounded ? prev : rounded));

    for (let i = 0; i < count; i++) {
      const el = cardRefs.current[i];
      if (!el) continue;
      const d = i - clamped;
      const absD = Math.abs(d);
      const tx = d * 245;
      const tz = -absD * 145;
      const ry = Math.max(-52, Math.min(52, -d * 23));
      const sc = Math.max(0.7, 1.04 - absD * 0.11);
      const op = Math.max(0, 1 - absD * 0.34);

      el.style.transform = `translate3d(${tx.toFixed(1)}px, 0px, ${tz.toFixed(1)}px) rotateY(${ry.toFixed(1)}deg) scale(${sc.toFixed(3)})`;
      el.style.opacity = op.toFixed(3);
      el.style.zIndex = `${Math.max(1, 20 - Math.round(absD * 4))}`;
      el.style.pointerEvents = absD > 2.4 ? 'none' : 'auto';
    }
  };

  useEffect(() => {
    const runway = runwayRef.current;
    if (!runway || reducedMotion) return;

    const mm = gsap.matchMedia();

    mm.add('(min-width: 1024px)', () => {
      const proxy = { p: 0 };

      const sync = () => {
        scrollFloatRef.current = proxy.p * (items.length - 1);
        applyArcLayout(scrollFloatRef.current + manualOffsetRef.current);
      };

      sync();

      const tween = gsap.to(proxy, {
        p: 1,
        ease: 'none',
        onUpdate: sync,
        scrollTrigger: {
          trigger: runway,
          start: 'top 22%',
          end: 'bottom bottom',
          scrub: 0.7,
          invalidateOnRefresh: true,
        },
      });

      return () => {
        tween.scrollTrigger?.kill();
        tween.kill();
      };
    });

    return () => mm.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items.length, reducedMotion]);

  const stepManual = (delta: -1 | 1) => {
    const target = Math.max(
      0,
      Math.min(
        items.length - 1,
        Math.round(scrollFloatRef.current + manualOffsetRef.current) + delta
      )
    );
    manualOffsetRef.current = target - scrollFloatRef.current;
    applyArcLayout(target);
  };

  return (
    <div ref={runwayRef} className={!reducedMotion ? 'lg:min-h-[175vh]' : ''}>
      {/* Desktop Sticky 3D Curved Cylindrical Reels Showcase */}
      <div className={`hidden lg:block ${!reducedMotion ? 'lg:sticky lg:top-24' : ''}`}>
        <div className="mx-auto max-w-7xl px-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="maello-eyebrow-rule text-[11px] font-semibold tracking-[0.24em] text-[#ddb653] uppercase">
                Editorial Social &amp; Reel Formats · Click to Inspect
              </p>
              <p className="mt-1.5 text-xs text-[#9ca39c]">9:16 Reels · 4:5 Carousels · Ad Cuts</p>
            </div>

            <div className="flex items-center gap-2.5">
              <span className="mr-2 font-mono text-[11px] font-semibold tracking-[0.2em] text-[#ddb653]">
                0{activeIndex + 1} / 0{items.length}
              </span>
              <button
                type="button"
                onClick={() => stepManual(-1)}
                aria-label="Previous format"
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/[0.03] text-[#f5f5f0] transition-colors hover:border-[#ddb653] hover:text-[#ddb653]"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => stepManual(1)}
                aria-label="Next format"
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/[0.03] text-[#f5f5f0] transition-colors hover:border-[#ddb653] hover:text-[#ddb653]"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* True 3D Perspective Cylindrical Stage */}
          <div
            className="relative mt-8 flex h-[430px] w-full items-center justify-center overflow-hidden"
            style={{ perspective: '1350px', transformStyle: 'preserve-3d' }}
          >
            {items.map((media, idx) => (
              <button
                key={media.id}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                type="button"
                data-cursor="PLAY"
                onClick={() => onSelectMedia(media)}
                className="maello-photo-card group absolute aspect-[3/4] w-[285px] cursor-pointer overflow-hidden rounded-3xl border border-white/15 bg-[#0b0f0c] text-left shadow-[0_28px_68px_rgba(0,0,0,0.58)] transition-[border-color] duration-300 will-change-transform hover:border-[#ddb653]/70"
              >
                <div className="absolute inset-0 overflow-hidden rounded-3xl">
                  <GalleryMotionScene id={media.id} />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070a08]/95 via-[#070a08]/18 to-[#070a08]/28"
                  />
                </div>

                <div className="maello-photo-overlay absolute inset-x-4 top-4 flex items-center justify-between">
                  <span className="rounded-full border border-white/15 bg-[#080a08]/72 px-2.5 py-1 font-mono text-[10px] font-bold text-[#f4da8b] backdrop-blur-md">
                    0{media.index + 1}
                  </span>
                  <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[#ddb653]/50 bg-[#080a08]/72 text-[#ddb653] backdrop-blur-md transition-transform group-hover:scale-110">
                    {media.index % 2 === 0 ? (
                      <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />
                    ) : (
                      <Film className="h-3.5 w-3.5" />
                    )}
                  </span>
                </div>

                <div className="maello-photo-overlay absolute inset-x-5 bottom-5">
                  <p className="text-[10px] font-semibold tracking-[0.18em] text-[#f4da8b] uppercase">
                    {media.sub}
                  </p>
                  <p className="font-serif-display mt-1 text-xl font-bold text-[#f5f5f0]">
                    {media.label}
                  </p>
                  <p className="mt-1.5 text-[10px] font-medium text-[#cfd6cf]">
                    {media.formatSpec}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Mobile / Tablet Interactive Touch-Swipeable 3D Curved Coverflow Reels Stage */}
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:hidden">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="maello-eyebrow-rule text-[11px] font-semibold tracking-[0.22em] text-[#ddb653] uppercase">
              Editorial Social &amp; Reel Formats
            </p>
            <p className="mt-1 text-xs text-[#9ca39c]">Swipe or tap to explore · 9:16 Reels</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-[11px] font-semibold tracking-[0.18em] text-[#ddb653]">
              0{mobileIndex + 1} / 0{items.length}
            </span>
            <button
              type="button"
              onClick={() => setMobileIndex((prev) => (prev - 1 + items.length) % items.length)}
              aria-label="Previous format"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-[#f5f5f0] active:border-[#ddb653] active:text-[#ddb653]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setMobileIndex((prev) => (prev + 1) % items.length)}
              aria-label="Next format"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-[#f5f5f0] active:border-[#ddb653] active:text-[#ddb653]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* True 3D Perspective Cylindrical Stage on Mobile with Native Touch Swipe */}
        <div
          className="relative mt-6 flex h-[360px] w-full items-center justify-center overflow-hidden select-none"
          style={{ perspective: '1050px', transformStyle: 'preserve-3d', touchAction: 'pan-y' }}
          onTouchStart={(e) => {
            touchStartXRef.current = e.touches[0]?.clientX ?? null;
            touchStartYRef.current = e.touches[0]?.clientY ?? null;
          }}
          onTouchEnd={(e) => {
            const startX = touchStartXRef.current;
            const startY = touchStartYRef.current;
            touchStartXRef.current = null;
            touchStartYRef.current = null;
            if (startX === null || startY === null) return;
            const endX = e.changedTouches[0]?.clientX ?? startX;
            const endY = e.changedTouches[0]?.clientY ?? startY;
            const dx = endX - startX;
            const dy = endY - startY;
            if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy)) {
              setMobileIndex((prev) =>
                dx < 0 ? (prev + 1) % items.length : (prev - 1 + items.length) % items.length
              );
            }
          }}
        >
          {items.map((media, idx) => {
            let d = idx - mobileIndex;
            if (d > items.length / 2) d -= items.length;
            if (d < -items.length / 2) d += items.length;
            const absD = Math.abs(d);
            const isHidden = absD > 2;
            const tx = d * 162;
            const tz = -absD * 105;
            const ry = Math.max(-46, Math.min(46, -d * 26));
            const sc = Math.max(0.74, 1 - absD * 0.12);
            const op = isHidden ? 0 : Math.max(0.28, 1 - absD * 0.36);

            return (
              <button
                key={media.id}
                type="button"
                onClick={() => {
                  if (idx === mobileIndex) {
                    onSelectMedia(media);
                  } else {
                    setMobileIndex(idx);
                  }
                }}
                className="maello-photo-card group absolute aspect-[3/4] w-[228px] cursor-pointer overflow-hidden rounded-3xl border border-white/15 bg-[#0b0f0c] text-left shadow-[0_24px_56px_rgba(0,0,0,0.58)] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
                style={{
                  transform: `translate3d(${tx}px, 0px, ${tz}px) rotateY(${ry}deg) scale(${sc})`,
                  opacity: op,
                  zIndex: Math.max(1, 20 - absD * 5),
                  pointerEvents: isHidden ? 'none' : 'auto',
                  borderColor: idx === mobileIndex ? 'rgba(221,182,83,0.62)' : undefined,
                }}
              >
                <div className="absolute inset-0 overflow-hidden rounded-3xl">
                  <GalleryMotionScene id={media.id} />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070a08]/95 via-[#070a08]/20 to-[#070a08]/30"
                  />
                </div>
                <div className="maello-photo-overlay absolute inset-x-3.5 top-3.5 flex items-center justify-between">
                  <span className="rounded-full border border-white/15 bg-[#080a08]/75 px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#f4da8b] backdrop-blur-md">
                    0{media.index + 1}
                  </span>
                  <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#ddb653]/50 bg-[#080a08]/75 text-[#ddb653] backdrop-blur-md">
                    {media.index % 2 === 0 ? (
                      <Play className="ml-0.5 h-3 w-3 fill-current" />
                    ) : (
                      <Film className="h-3 w-3" />
                    )}
                  </span>
                </div>
                <div className="maello-photo-overlay absolute inset-x-4 bottom-4">
                  <p className="text-[9px] font-semibold tracking-[0.18em] text-[#f4da8b] uppercase">
                    {media.sub}
                  </p>
                  <p className="font-serif-display mt-1 text-lg font-bold text-[#f5f5f0]">
                    {media.label}
                  </p>
                  <p className="mt-1 text-[10px] font-medium text-[#cfd6cf]">{media.formatSpec}</p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Dot Navigation Indicator */}
        <div className="mt-3 flex items-center justify-center gap-1.5">
          {items.map((media, idx) => (
            <button
              key={media.id}
              type="button"
              aria-label={`View ${media.label}`}
              onClick={() => setMobileIndex(idx)}
              className={`h-1.5 cursor-pointer rounded-full transition-all ${
                idx === mobileIndex ? 'w-6 bg-[#ddb653]' : 'w-1.5 bg-white/25'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

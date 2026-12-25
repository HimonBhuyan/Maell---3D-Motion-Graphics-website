import { Suspense, lazy, useCallback, useRef, useState } from 'react';
import { ArrowDown, ArrowUpRight, AtSign, Film, Mail, MessageCircle, Phone } from 'lucide-react';
import { SCENE_CHAPTERS } from '../animations/scrollAnimations';
import { BriefDrawer } from '../components/BriefDrawer';
import { KineticHeading } from '../components/KineticHeading';
import { MagneticCursor } from '../components/MagneticCursor';
import { MediaPreviewModal } from '../components/MediaPreviewModal';
import { Navbar } from '../components/Navbar';
import { OpeningCurtain } from '../components/OpeningCurtain';
import { ServiceDetailDrawer } from '../components/ServiceDetailDrawer';
import { GALLERY_ITEMS } from '../data/galleryData';
import type { GalleryMediaItem } from '../data/galleryData';
import { PERFORMANCE_METRICS, PERFORMANCE_STEPS, SERVICES, WORK_PROCESS } from '../data/maelloData';
import { smoothScrollTo, useLenis } from '../hooks/useLenis';
import {
  setFocusedServiceStore,
  setHoveredService,
  useScrollProgress,
} from '../hooks/useScrollProgress';
import { useSoundscape } from '../hooks/useSoundscape';

// Dynamically code-split and lazy-load the WebGL stage for fast initial paint
const ScrollScene = lazy(() => import('../scenes/ScrollScene'));

/**
 * Continuous 8-scene scroll-driven 3D motion graphics film for Maello.
 */
export function HomePage() {
  useLenis();
  const soundscape = useSoundscape();
  const storyRef = useRef<HTMLDivElement>(null);

  const [canvasReady, setCanvasReady] = useState(false);
  const [focusedServiceIdx, setFocusedServiceIdx] = useState<number>(-1);
  const [selectedMedia, setSelectedMedia] = useState<GalleryMediaItem | null>(null);
  const [briefOpen, setBriefOpen] = useState(false);
  const [briefPreselectedService, setBriefPreselectedService] = useState<string | null>(null);

  const handleReleaseServiceFocus = useCallback(() => {
    setFocusedServiceStore(-1);
    setFocusedServiceIdx(-1);
  }, []);

  const handleSelectService = useCallback(
    (index: number) => {
      soundscape.playInteraction();
      setFocusedServiceStore(index);
      setFocusedServiceIdx(index);
    },
    [soundscape]
  );

  const handleOpenBrief = useCallback((serviceTitle?: string) => {
    setBriefPreselectedService(serviceTitle ?? null);
    setBriefOpen(true);
  }, []);

  const { activeScene } = useScrollProgress(storyRef, handleReleaseServiceFocus);

  const coreService = SERVICES[0];
  const contentServices = SERVICES.slice(1, 3);
  const buildServices = SERVICES.slice(3, 6);
  const focusedService = focusedServiceIdx >= 0 ? SERVICES[focusedServiceIdx] : null;

  return (
    <div id="top" className="relative overflow-x-clip bg-[#080a08] text-[#f5f5f0]">
      <OpeningCurtain ready={canvasReady} />
      <MagneticCursor />

      <Suspense fallback={null}>
        <ScrollScene
          onSelectService={handleSelectService}
          onSelectMedia={setSelectedMedia}
          onCanvasReady={() => setCanvasReady(true)}
        />
      </Suspense>

      <Navbar
        activeScene={activeScene}
        soundscape={soundscape}
        onOpenBrief={() => handleOpenBrief()}
      />

      <ServiceDetailDrawer
        service={focusedService}
        onClose={handleReleaseServiceFocus}
        onStartBrief={(title) => {
          handleReleaseServiceFocus();
          handleOpenBrief(title);
        }}
      />

      <MediaPreviewModal item={selectedMedia} onClose={() => setSelectedMedia(null)} />

      <BriefDrawer
        open={briefOpen}
        preselectedService={briefPreselectedService}
        onClose={() => setBriefOpen(false)}
      />

      {/* Persistent Mobile Quick-Action Bar (WhatsApp + Start a Brief) */}
      {!briefOpen && !focusedService && !selectedMedia && (
        <div className="fixed inset-x-4 bottom-4 z-30 flex items-center gap-2 rounded-full border border-[#ddb653]/35 bg-[#080a08]/90 p-1.5 shadow-[0_12px_36px_rgba(0,0,0,0.75)] backdrop-blur-lg md:hidden">
          <button
            type="button"
            onClick={() => handleOpenBrief()}
            className="flex min-h-[42px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#ddb653] px-4 text-xs font-bold text-[#080a08]"
          >
            Start a Brief
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
          <a
            href="https://wa.me/918755939122"
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-full border border-[#17a967]/60 bg-[#113b29]/80 px-4 text-xs font-semibold text-[#f5f5f0]"
          >
            <MessageCircle className="h-3.5 w-3.5 text-[#17a967]" />
            WhatsApp
          </a>
        </div>
      )}

      {/* Right-edge Cinematic Chapter Rail */}
      <aside
        aria-label="Scene navigation"
        className="fixed top-1/2 right-5 z-30 hidden -translate-y-1/2 flex-col items-end gap-3 lg:flex"
      >
        {SCENE_CHAPTERS.map((chapter, idx) => {
          const isCurrent = activeScene === idx;
          return (
            <button
              key={chapter.id}
              type="button"
              onClick={() => {
                soundscape.playInteraction();
                handleReleaseServiceFocus();
                smoothScrollTo(`#${chapter.id}`);
              }}
              data-cursor="EXPLORE"
              className="group flex cursor-pointer items-center gap-2.5 py-0.5"
            >
              <span
                className={`text-[10px] font-semibold tracking-[0.22em] uppercase transition-all ${
                  isCurrent
                    ? 'translate-x-0 text-[#ddb653] opacity-100'
                    : 'translate-x-2 text-[#9ca39c] opacity-0 group-hover:translate-x-0 group-hover:opacity-100'
                }`}
              >
                {chapter.num} · {chapter.label}
              </span>
              <span
                className={`block rounded-full transition-all ${
                  isCurrent
                    ? 'h-3 w-3 bg-[#ddb653] shadow-[0_0_12px_rgba(221,182,83,0.85)]'
                    : 'h-2 w-2 bg-white/30 group-hover:bg-[#17a967]'
                }`}
              />
            </button>
          );
        })}
      </aside>

      {/* Scrollable 8-Scene Narrative Container */}
      <main ref={storyRef} className="pointer-events-none relative z-10">
        {/* SCENE 01 — HERO (Scroll dives through liquid-gold orbital emblem) */}
        <section
          id="scene-01"
          className="flex min-h-[145vh] flex-col justify-start px-5 pt-24 sm:px-6 sm:pt-36"
        >
          <div className="pointer-events-auto mx-auto w-full max-w-7xl">
            <div className="max-w-xl rounded-3xl bg-[#080a08]/45 p-4 backdrop-blur-[2px] sm:bg-transparent sm:p-0 sm:backdrop-blur-none">
              <p className="text-xs font-semibold tracking-[0.28em] text-[#ddb653] uppercase">
                01 · Digital Marketing Agency
              </p>
              <KineticHeading
                as="h1"
                immediate
                className="mt-4 text-5xl leading-[1.03] font-bold tracking-tight text-[#f5f5f0] sm:mt-5 sm:text-7xl"
                lines={[{ text: 'Beyond' }, { text: 'the', accentText: 'ordinary.' }]}
              />
              <p className="mt-5 max-w-md text-base leading-relaxed text-[#c6ccc6] sm:mt-6 sm:text-lg">
                Performance marketing, content and brand experiences, built to grow your business.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3 sm:mt-8 sm:gap-4">
                <button
                  type="button"
                  onClick={() => smoothScrollTo('#scene-02')}
                  data-cursor="EXPLORE"
                  className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full bg-[#17a967] px-6 py-3 text-sm font-semibold text-[#0b0c0b] transition-transform hover:scale-105"
                >
                  Begin 3D Journey
                  <ArrowDown className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleOpenBrief()}
                  data-cursor="BOOK"
                  className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border border-[#ddb653]/45 bg-[#080a08]/60 px-6 py-3 text-sm font-medium text-[#ddb653] backdrop-blur-md transition-colors hover:bg-[#ddb653]/15"
                >
                  Start a Brief
                  <ArrowUpRight className="h-4 w-4" />
                </button>
              </div>

              <p className="mt-8 text-[11px] tracking-[0.2em] text-[#9ca39c] uppercase sm:mt-10 sm:text-xs">
                Scroll to fly through the multiverse · Drag space to orbit
              </p>
            </div>
          </div>
        </section>

        {/* SCENE 02 — INTRODUCTION (Particles assemble into 3D constellation on left) */}
        <section id="scene-02" className="flex min-h-[145vh] items-center px-5 py-24 sm:px-6">
          <div className="mx-auto grid w-full max-w-7xl lg:grid-cols-12">
            <div className="pointer-events-auto rounded-3xl border border-white/10 bg-[#0b0c0b]/74 p-7 backdrop-blur-md sm:p-10 lg:col-span-6 lg:col-start-7">
              <p className="text-xs font-semibold tracking-[0.26em] text-[#ddb653] uppercase">
                02 · Who We Are
              </p>
              <KineticHeading
                className="mt-4 text-3xl leading-tight font-bold text-[#f5f5f0] sm:text-5xl"
                lines={[
                  { text: 'One agency.' },
                  { text: '', accentText: 'Everything' },
                  { text: 'your brand needs.' },
                ]}
              />
              <p className="mt-5 text-sm leading-relaxed text-[#c6ccc6] sm:text-base">
                Maello is a full-stack digital marketing agency. We plan, create and run your
                marketing end to end, so you work with one team instead of five freelancers. Clear
                process, honest reporting, work that looks and performs beyond the ordinary.
              </p>
              <div className="mt-7 flex flex-wrap gap-2 text-xs font-medium text-[#ddb653]">
                {SERVICES.map((s) => (
                  <span
                    key={s.number}
                    className="rounded-full border border-[#ddb653]/30 bg-[#113b29]/45 px-3 py-1"
                  >
                    {s.number} · {s.title}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* SCENE 03 — SERVICES (6 clickable 3D sculptures enter on right & focus on click) */}
        <section id="scene-03" className="flex min-h-[155vh] items-center px-5 py-24 sm:px-6">
          <div className="mx-auto w-full max-w-7xl">
            <div
              className={`pointer-events-auto max-w-xl rounded-3xl border border-white/10 bg-[#0b0c0b]/74 p-6 backdrop-blur-md transition-opacity duration-300 sm:p-9 ${
                focusedService ? 'opacity-25 lg:pointer-events-none' : 'opacity-100'
              }`}
            >
              <p className="text-xs font-semibold tracking-[0.26em] text-[#ddb653] uppercase">
                03 · Six Disciplines in Motion
              </p>
              <KineticHeading
                className="mt-3 text-3xl font-bold text-[#f5f5f0] sm:text-5xl"
                lines={[{ text: 'Full-stack craft,', accentText: 'built to convert.' }]}
              />
              <p className="mt-3 text-xs text-[#9ca39c] sm:text-sm">
                Click any discipline or floating 3D sculpture to inspect its deliverables up close.
              </p>

              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {SERVICES.map((service, idx) => {
                  const accentBorder =
                    service.variant === 'emerald'
                      ? 'border-[#17a967]/70 bg-[#17a967]/15'
                      : service.variant === 'forest'
                        ? 'border-[#17a967]/40 bg-[#113b29]/45'
                        : 'border-white/10 bg-[#131513]/75';

                  return (
                    <button
                      key={service.number}
                      type="button"
                      onClick={() => handleSelectService(idx)}
                      onMouseEnter={() => setHoveredService(idx)}
                      onMouseLeave={() => setHoveredService(-1)}
                      onTouchStart={() => setHoveredService(idx)}
                      data-cursor="INSPECT"
                      className={`cursor-pointer rounded-2xl border p-4 text-left transition-all hover:-translate-y-0.5 hover:border-[#ddb653] ${accentBorder}`}
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <div className="flex items-baseline gap-2">
                          <span className="font-serif-display text-lg font-bold text-[#ddb653]">
                            {service.number}
                          </span>
                          <h3 className="text-sm font-bold text-[#f5f5f0]">{service.title}</h3>
                        </div>
                        <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#ddb653]" />
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#b8bfb8]">
                        {service.shortDesc}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* SCENE 04 — PERFORMANCE MARKETING (3D Attribution Network + Glass Metric Labels) */}
        <section id="scene-04" className="flex min-h-[150vh] items-center px-5 py-24 sm:px-6">
          <div className="mx-auto grid w-full max-w-7xl lg:grid-cols-12">
            <div className="pointer-events-auto rounded-3xl border border-[#17a967]/35 bg-[#0b1f16]/80 p-7 backdrop-blur-md sm:p-10 lg:col-span-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="rounded-full bg-[#ddb653] px-3.5 py-1 text-xs font-bold tracking-[0.18em] text-[#0b0c0b] uppercase">
                  Core Service 01
                </span>
                <span className="text-xs font-semibold tracking-[0.24em] text-[#ddb653] uppercase">
                  04 · Attribution Network
                </span>
              </div>

              <KineticHeading
                className="mt-5 text-3xl leading-tight font-bold text-[#f5f5f0] sm:text-5xl"
                lines={[{ text: 'Performance', accentText: 'Marketing' }]}
              />
              <p className="mt-3 text-sm leading-relaxed text-[#d7e2db]">{coreService.longDesc}</p>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-white/10 bg-[#080a08]/75 p-5">
                  <h3 className="text-[11px] font-semibold tracking-[0.22em] text-[#ddb653] uppercase">
                    What We Do
                  </h3>
                  <ul className="mt-4 space-y-2 text-xs text-[#f5f5f0]/90">
                    {coreService.deliverables.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <span className="text-[#17a967]">◆</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-2xl border border-white/10 bg-[#080a08]/75 p-5">
                  <h3 className="text-[11px] font-semibold tracking-[0.22em] text-[#ddb653] uppercase">
                    What We Track
                  </h3>
                  <ul className="mt-4 space-y-2 text-xs text-[#f5f5f0]/90">
                    {PERFORMANCE_METRICS.map((metric) => (
                      <li key={metric} className="flex items-start gap-2.5">
                        <span className="text-[#ddb653]">◆</span>
                        <span>{metric}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {PERFORMANCE_STEPS.map((step) => (
                  <div key={step.num} className="border-t border-[#ddb653]/70 pt-3">
                    <span className="font-serif-display text-lg font-bold text-[#ddb653]">
                      {step.num}
                    </span>
                    <p className="mt-1 text-xs font-medium text-[#f5f5f0]">{step.label}</p>
                  </div>
                ))}
              </div>

              <p className="mt-6 rounded-xl bg-[#ddb653] px-4 py-3 text-xs font-semibold text-[#0b0c0b]">
                {coreService.idealFor}
              </p>
            </div>
          </div>
        </section>

        {/* SCENE 05 — CONTENT & UGC (Video-Ready 3D Media Gallery on left) */}
        <section id="scene-05" className="flex min-h-[150vh] items-center px-5 py-24 sm:px-6">
          <div className="mx-auto grid w-full max-w-7xl lg:grid-cols-12">
            <div className="pointer-events-auto rounded-3xl border border-white/10 bg-[#0b0c0b]/76 p-7 backdrop-blur-md sm:p-10 lg:col-span-6 lg:col-start-7">
              <p className="text-xs font-semibold tracking-[0.26em] text-[#ddb653] uppercase">
                05 · Content and Creators
              </p>
              <KineticHeading
                className="mt-3 text-3xl font-bold text-[#f5f5f0] sm:text-5xl"
                lines={[{ text: 'Content that gets', accentText: 'noticed.' }]}
              />

              <div className="mt-6 space-y-5">
                {contentServices.map((item) => (
                  <div
                    key={item.number}
                    className="rounded-2xl border border-white/10 bg-[#131513]/80 p-5"
                  >
                    <div className="flex items-baseline gap-2.5">
                      <span className="font-serif-display text-xl font-bold text-[#ddb653]">
                        {item.number}
                      </span>
                      <h3 className="font-serif-display text-xl font-bold text-[#f5f5f0]">
                        {item.title}
                      </h3>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-[#b8bfb8]">{item.longDesc}</p>
                    <div className="mt-4 grid gap-2 sm:grid-cols-2">
                      {item.deliverables.map((del) => (
                        <div key={del} className="flex items-start gap-2 text-xs text-[#f5f5f0]/90">
                          <span className="text-[#17a967]">◆</span>
                          <span>{del}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-5 border-t border-white/10 pt-4">
                <p className="mb-2.5 text-[11px] font-semibold tracking-[0.2em] text-[#ddb653] uppercase">
                  Inspect 3D Gallery Formats (Click any plane or chip)
                </p>
                <div className="flex flex-wrap gap-2">
                  {GALLERY_ITEMS.slice(0, 4).map((media) => (
                    <button
                      key={media.id}
                      type="button"
                      onClick={() => setSelectedMedia(media)}
                      data-cursor="INSPECT"
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-[#131513] px-3 py-1.5 text-xs text-[#c6ccc6] transition-colors hover:border-[#ddb653] hover:text-[#ddb653]"
                    >
                      <Film className="h-3 w-3 text-[#17a967]" />
                      {media.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SCENE 06 — WEB, EVENTS & DESIGN (Unfolding Architectural Pavilion on right) */}
        <section id="scene-06" className="flex min-h-[145vh] items-center px-5 py-24 sm:px-6">
          <div className="mx-auto grid w-full max-w-7xl lg:grid-cols-12">
            <div className="pointer-events-auto rounded-3xl border border-white/10 bg-[#0b0c0b]/76 p-7 backdrop-blur-md sm:p-10 lg:col-span-6">
              <p className="text-xs font-semibold tracking-[0.26em] text-[#ddb653] uppercase">
                06 · Build and Create
              </p>
              <KineticHeading
                className="mt-3 text-3xl font-bold text-[#f5f5f0] sm:text-5xl"
                lines={[{ text: 'Built to look', accentText: 'unforgettable.' }]}
              />

              <div className="mt-6 space-y-4">
                {buildServices.map((item) => (
                  <div
                    key={item.number}
                    className="rounded-2xl border border-white/10 bg-[#131513]/80 p-5"
                  >
                    <div className="flex items-baseline gap-2.5">
                      <span className="font-serif-display text-xl font-bold text-[#ddb653]">
                        {item.number}
                      </span>
                      <h3 className="font-serif-display text-xl font-bold text-[#f5f5f0]">
                        {item.title}
                      </h3>
                    </div>
                    <p className="mt-1.5 text-xs text-[#b8bfb8]">{item.longDesc}</p>
                    <div className="mt-3 grid gap-1.5 sm:grid-cols-2">
                      {item.deliverables.map((del) => (
                        <div key={del} className="flex items-start gap-2 text-xs text-[#f5f5f0]/90">
                          <span className="text-[#17a967]">◆</span>
                          <span>{del}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* SCENE 07 — HOW WE WORK (5 Sequential 3D Process Portals) */}
        <section id="scene-07" className="flex min-h-[150vh] items-center px-5 py-24 sm:px-6">
          <div className="mx-auto w-full max-w-3xl">
            <div className="pointer-events-auto rounded-3xl border border-white/10 bg-[#0b0c0b]/74 p-7 backdrop-blur-md sm:p-10">
              <p className="text-xs font-semibold tracking-[0.26em] text-[#ddb653] uppercase">
                07 · How We Work
              </p>
              <KineticHeading
                className="mt-3 text-3xl font-bold text-[#f5f5f0] sm:text-5xl"
                lines={[{ text: 'Simple process.', accentText: 'Clear results.' }]}
              />

              <div className="mt-8 divide-y divide-white/10 border-y border-white/10">
                {WORK_PROCESS.map((step) => (
                  <div key={step.num} className="grid items-center gap-2 py-4 sm:grid-cols-12">
                    <span className="font-serif-display text-xl font-bold text-[#ddb653] sm:col-span-2">
                      {step.num}
                    </span>
                    <h3 className="text-base font-bold text-[#f5f5f0] sm:col-span-3">
                      {step.title}
                    </h3>
                    <p className="text-xs leading-relaxed text-[#b8bfb8] sm:col-span-7">
                      {step.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* SCENE 08 — CONTACT (Reconstructed Liquid Gold Maello Emblem framed above CTA) */}
        <section
          id="scene-08"
          className="flex min-h-[125vh] items-end px-5 pb-24 pt-40 sm:px-6 md:pb-14"
        >
          <div className="pointer-events-auto mx-auto w-full max-w-5xl rounded-3xl bg-[#ddb653]/95 p-7 text-[#0b0c0b] shadow-2xl backdrop-blur-md sm:p-11">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold tracking-[0.25em] text-[#0b0c0b]/70 uppercase">
                  08 · Grand Convergence
                </p>
                <h2 className="font-serif-display mt-2 max-w-2xl text-3xl leading-tight font-bold sm:text-5xl">
                  Let&apos;s build something beyond the ordinary.
                </h2>
              </div>

              <button
                type="button"
                onClick={() => handleOpenBrief()}
                data-cursor="BOOK"
                className="inline-flex min-h-[46px] cursor-pointer items-center gap-2 rounded-full bg-[#0b0c0b] px-6 py-3 text-sm font-bold text-[#ddb653] transition-transform hover:scale-105"
              >
                <MessageCircle className="h-4 w-4 text-[#17a967]" />
                Start a Brief
              </button>
            </div>

            <div className="mt-7 grid gap-4 text-sm font-semibold sm:grid-cols-2 lg:grid-cols-3">
              <a
                href="tel:8755939122"
                data-cursor="BOOK"
                className="flex min-h-[40px] items-center gap-2.5 transition-opacity hover:opacity-75"
              >
                <Phone className="h-4 w-4 shrink-0" />
                <span>Phone: 8755939122</span>
              </a>
              <a
                href="mailto:maello.growth@gmail.com"
                data-cursor="BOOK"
                className="flex min-h-[40px] items-center gap-2.5 transition-opacity hover:opacity-75"
              >
                <Mail className="h-4 w-4 shrink-0" />
                <span>Email: maello.growth@gmail.com</span>
              </a>
              <a
                href="https://instagram.com/maello_growth"
                target="_blank"
                rel="noreferrer"
                data-cursor="EXPLORE"
                className="flex min-h-[40px] items-center gap-2.5 transition-opacity hover:opacity-75"
              >
                <AtSign className="h-4 w-4 shrink-0" />
                <span>Instagram: @maello_growth</span>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
              </a>
            </div>

            <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-[#0b0c0b]/20 pt-5 text-xs font-semibold tracking-wide text-[#0b0c0b]/80">
              <span>Lavi Jurel · Founder, Maello · Full stack marketer</span>
              <button
                type="button"
                onClick={() => smoothScrollTo(0)}
                data-cursor="EXPLORE"
                className="min-h-[36px] cursor-pointer underline decoration-[#0b0c0b]/40 underline-offset-4 hover:text-[#0b0c0b]"
              >
                Replay 3D Journey ↑
              </button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

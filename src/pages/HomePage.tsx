import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import type { MouseEvent } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  AtSign,
  Film,
  Mail,
  MessageCircle,
  Phone,
  Play,
} from 'lucide-react';
import {
  AgencyPillarsGrid,
  HeroAgencyBoard,
  PerformanceBoard2D,
  ServicePreview2D,
} from '../components/AgencyVisuals';
import { GalleryMotionScene } from '../components/AnimatedAgencyScenes';
import { BriefDrawer } from '../components/BriefDrawer';
import { KineticHeading } from '../components/KineticHeading';
import { MediaPreviewModal } from '../components/MediaPreviewModal';
import { Navbar } from '../components/Navbar';
import { ReviewsSection } from '../components/ReviewsSection';
import {
  CartPullTrack,
  PencilWriteFlow,
  ProcessPencilStage,
  Tilt3DCard,
} from '../components/ScrollStoryProps';
import { ServiceDetailDrawer } from '../components/ServiceDetailDrawer';

const StoryStage3DOverlay = lazy(() =>
  import('../components/StoryStage3DOverlay').then((m) => ({ default: m.StoryStage3DOverlay }))
);
import { GALLERY_ITEMS } from '../data/galleryData';
import type { GalleryMediaItem } from '../data/galleryData';
import { PERFORMANCE_METRICS, PERFORMANCE_STEPS, SERVICES, WORK_PROCESS } from '../data/maelloData';
import { smoothScrollTo, useLenis } from '../hooks/useLenis';
import { useScrollProgress } from '../hooks/useScrollProgress';
import { useSoundscape } from '../hooks/useSoundscape';
import { useTheme } from '../hooks/useTheme';

gsap.registerPlugin(ScrollTrigger);

function updateCardSheen(e: MouseEvent<HTMLElement>): void {
  const rect = e.currentTarget.getBoundingClientRect();
  const x = ((e.clientX - rect.left) / rect.width) * 100;
  const y = ((e.clientY - rect.top) / rect.height) * 100;
  e.currentTarget.style.setProperty('--mx', `${x.toFixed(1)}%`);
  e.currentTarget.style.setProperty('--my', `${y.toFixed(1)}%`);
}

const CAPABILITY_MARQUEE = [
  'Performance Marketing',
  'Social Media Management',
  'UGC Videos & Reels',
  'Website Development',
  'Brand Events',
  'Graphic Designing',
];

/**
 * Clean, modern 2D Social Media & Full-Stack Digital Marketing Agency website for Maello.
 * Zero 3D/WebGL overhead, crisp editorial layout, smooth 2D GSAP scroll motion,
 * 4-theme selector, client reviews, and WhatsApp/Email enquiry workflow.
 */
export function HomePage() {
  useLenis();
  const soundscape = useSoundscape();
  const themeController = useTheme();
  const mainRef = useRef<HTMLDivElement>(null);

  const [focusedServiceIdx, setFocusedServiceIdx] = useState<number>(-1);
  const [selectedMedia, setSelectedMedia] = useState<GalleryMediaItem | null>(null);
  const [briefOpen, setBriefOpen] = useState(false);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [briefPreselectedService, setBriefPreselectedService] = useState<string | null>(null);

  const { activeSection, reducedMotion } = useScrollProgress(mainRef);

  const handleSelectService = useCallback(
    (index: number) => {
      soundscape.playInteraction();
      setFocusedServiceIdx(index);
    },
    [soundscape]
  );

  const handleNavigateService = useCallback(
    (delta: -1 | 1) => {
      soundscape.playInteraction();
      setFocusedServiceIdx((prev) => (prev + delta + SERVICES.length) % SERVICES.length);
    },
    [soundscape]
  );

  const handleOpenBrief = useCallback((serviceTitle?: string) => {
    setBriefPreselectedService(serviceTitle ?? null);
    setBriefOpen(true);
  }, []);

  // Subtle 3D perspective scroll entrances paired with the Pencil & Cart storytelling flows
  useEffect(() => {
    const root = mainRef.current;
    if (!root || reducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('[data-fade-up]').forEach((el) => {
        gsap.fromTo(
          el,
          { y: 28, rotateX: 8, opacity: 0, transformPerspective: 1050 },
          {
            y: 0,
            rotateX: 0,
            opacity: 1,
            duration: 0.78,
            ease: 'power3.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: el,
              start: 'top 90%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      });

      gsap.utils.toArray<HTMLElement>('[data-3d-fold]').forEach((el, idx) => {
        gsap.fromTo(
          el,
          {
            y: 26,
            rotateY: idx % 2 === 0 ? -9 : 9,
            rotateX: 6,
            scale: 0.96,
            opacity: 0.25,
            transformPerspective: 1100,
          },
          {
            y: 0,
            rotateY: 0,
            rotateX: 0,
            scale: 1,
            opacity: 1,
            duration: 0.85,
            ease: 'power3.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: el,
              start: 'top 90%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      });
    }, root);

    return () => ctx.revert();
  }, [reducedMotion]);

  const coreService = SERVICES[0];
  const contentServices = SERVICES.slice(1, 3);
  const buildServices = SERVICES.slice(3, 6);
  const focusedService = focusedServiceIdx >= 0 ? SERVICES[focusedServiceIdx] : null;

  return (
    <div id="top" className="maello-page-root relative min-h-screen bg-[#080a08] text-[#f5f5f0]">
      {/* Lazy-Loaded Single-Context Transparent 3D WebGL PBR Cart & Pencil Stage */}
      {!reducedMotion && (
        <Suspense fallback={null}>
          <StoryStage3DOverlay reducedMotion={reducedMotion} />
        </Suspense>
      )}

      {/* Subtle Clean Editorial Radial Glow (pure 2D flat background accent) */}
      <div
        aria-hidden="true"
        className="maello-ambient-glow pointer-events-none fixed inset-0 z-0"
      />

      <Navbar
        activeSection={activeSection}
        soundscape={soundscape}
        themeController={themeController}
        onOpenBrief={() => handleOpenBrief()}
      />

      <ServiceDetailDrawer
        service={focusedService}
        index={focusedServiceIdx}
        total={SERVICES.length}
        onNavigate={handleNavigateService}
        onClose={() => setFocusedServiceIdx(-1)}
        onStartBrief={(title) => {
          setFocusedServiceIdx(-1);
          handleOpenBrief(title);
        }}
      />

      <MediaPreviewModal item={selectedMedia} onClose={() => setSelectedMedia(null)} />

      <BriefDrawer
        open={briefOpen}
        preselectedService={briefPreselectedService}
        onClose={() => setBriefOpen(false)}
      />

      {/* Persistent Mobile Quick-Action Bar */}
      {!briefOpen && !focusedService && !selectedMedia && !reviewModalOpen && (
        <div className="fixed inset-x-4 bottom-4 z-30 flex items-center gap-2 rounded-full border border-[#ddb653]/35 bg-[#080a08]/95 p-1.5 shadow-[0_14px_40px_rgba(0,0,0,0.75)] backdrop-blur-xl md:hidden">
          <button
            type="button"
            onClick={() => handleOpenBrief()}
            className="flex min-h-[42px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#ebd07a] to-[#d8ac42] px-4 text-xs font-bold text-[#080a08]"
          >
            Start a Brief
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
          <a
            href="https://wa.me/918755939122"
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-full border border-[#17a967]/60 bg-[#113b29]/85 px-4 text-xs font-semibold text-[#f5f5f0]"
          >
            <MessageCircle className="h-3.5 w-3.5 text-[#17a967]" />
            WhatsApp
          </a>
        </div>
      )}

      <main ref={mainRef} className="relative z-10">
        {/* 01 · HERO — SOCIAL MEDIA & FULL-STACK DIGITAL MARKETING AGENCY */}
        <section id="hero" className="px-5 pt-28 pb-16 sm:px-6 lg:pt-36 lg:pb-24">
          <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="maello-eyebrow-rule text-[11px] font-semibold tracking-[0.28em] text-[#ddb653] uppercase">
                Social Media & Digital Marketing Agency
              </p>

              <KineticHeading
                as="h1"
                immediate
                className="mt-5 text-5xl leading-[1.02] font-bold tracking-[-0.025em] text-[#f5f5f0] sm:text-6xl lg:text-[4.8rem]"
                lines={[{ text: 'Beyond' }, { text: 'the', accentText: 'ordinary.' }]}
              />

              <p className="mt-6 max-w-lg text-base leading-relaxed text-[#cfd6cf] sm:text-lg">
                Performance marketing, content and brand experiences, built to grow your business.
                One dedicated agency team for paid ads, social media, UGC reels, websites, events
                and design.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => handleOpenBrief()}
                  className="maello-cta-shimmer inline-flex min-h-[48px] cursor-pointer items-center gap-2 rounded-full bg-gradient-to-r from-[#ebd07a] to-[#d8ac42] px-7 py-3 text-sm font-bold text-[#080a08] shadow-[0_10px_30px_rgba(221,182,83,0.22)] transition-transform hover:scale-[1.03]"
                >
                  Start a Brief
                  <ArrowUpRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => smoothScrollTo('#services')}
                  className="inline-flex min-h-[48px] cursor-pointer items-center gap-2 rounded-full border border-white/15 bg-white/[0.03] px-7 py-3 text-sm font-semibold text-[#f5f5f0] transition-colors hover:border-[#ddb653] hover:text-[#ddb653]"
                >
                  Explore Services
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>

              {/* Clean Verified Service Capability Bar */}
              <div className="mt-10 grid grid-cols-2 gap-4 border-t border-white/10 pt-6 sm:grid-cols-3">
                <div>
                  <p className="text-xs font-bold text-[#ddb653]">Paid Growth</p>
                  <p className="mt-0.5 text-xs text-[#9ca39c]">Meta, Google & YouTube</p>
                </div>
                <div>
                  <p className="text-xs font-bold text-[#17a967]">Social & UGC</p>
                  <p className="mt-0.5 text-xs text-[#9ca39c]">Reels, Feeds & Creators</p>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <p className="text-xs font-bold text-[#ddb653]">Brand & Build</p>
                  <p className="mt-0.5 text-xs text-[#9ca39c]">Websites, Events & Design</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <HeroAgencyBoard reducedMotion={reducedMotion} />
            </div>
          </div>

          {/* Interactive Scroll-Down Cue introducing the Cart-Pull & Pencil-Write story */}
          <div className="mx-auto mt-10 flex max-w-7xl justify-center lg:mt-14">
            <button
              type="button"
              onClick={() => smoothScrollTo('#about')}
              className="group inline-flex cursor-pointer items-center gap-2.5 rounded-full border border-[#ddb653]/30 bg-white/[0.03] px-5 py-2 text-[11px] font-semibold tracking-[0.2em] text-[#ddb653] uppercase transition-colors hover:border-[#ddb653]/70 hover:bg-[#ddb653]/10"
            >
              <span>Scroll down · Watch Maello roll out &amp; write the story</span>
              <ArrowDown className="h-3.5 w-3.5 transition-transform group-hover:translate-y-0.5" />
            </button>
          </div>
        </section>

        {/* CAPABILITY MARQUEE DIVIDER */}
        <div
          aria-hidden="true"
          className="overflow-hidden border-y border-white/10 bg-[#113b29]/20 py-4"
        >
          <div className="maello-marquee flex w-max items-center gap-10 whitespace-nowrap">
            {[...CAPABILITY_MARQUEE, ...CAPABILITY_MARQUEE, ...CAPABILITY_MARQUEE].map(
              (label, idx) => (
                <span
                  key={idx}
                  className="flex items-center gap-10 text-xs font-semibold tracking-[0.26em] text-[#ddb653] uppercase"
                >
                  <span>{label}</span>
                  <span className="text-[#17a967]">◆</span>
                </span>
              )
            )}
          </div>
        </div>

        {/* 02 · ABOUT / WHO WE ARE — Starts Empty; Sticky Desktop Hold; 3D Cart Pulls Right → Left */}
        <section id="about" className="py-16 lg:py-24">
          <CartPullTrack
            label="Maello Cart 01 · Pulling Brand Story From Right ←"
            direction="right-to-left"
            variant="services"
            stickyShowcase
            reducedMotion={reducedMotion}
          >
            <div className="grid items-center gap-12 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <p className="maello-eyebrow-rule text-[11px] font-semibold tracking-[0.28em] text-[#ddb653] uppercase">
                  Who We Are
                </p>
                <KineticHeading
                  noScrollHide
                  className="mt-4 text-3xl leading-[1.08] font-bold tracking-[-0.02em] text-[#f5f5f0] sm:text-5xl"
                  lines={[
                    { text: 'One agency.' },
                    { text: '', accentText: 'Everything' },
                    { text: 'your brand needs.' },
                  ]}
                />

                <PencilWriteFlow
                  handwrittenText="One dedicated creative & growth team — zero freelancer chaos."
                  reducedMotion={reducedMotion}
                  className="mt-4"
                />

                <p className="mt-3 text-sm leading-relaxed text-[#cfd6cf] sm:text-base">
                  Maello is a full-stack digital marketing agency. We plan, create and run your
                  marketing end to end, so you work with one team instead of five freelancers. Clear
                  process, honest reporting, work that looks and performs beyond the ordinary.
                </p>

                <div className="mt-7 flex items-center gap-3.5 rounded-2xl border border-white/10 bg-white/[0.02] p-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#ddb653]/50 bg-[#113b29]/70 font-serif-display text-base font-bold text-[#ddb653]">
                    LJ
                  </span>
                  <div>
                    <p className="text-sm font-bold text-[#f5f5f0]">Lavi Jurel</p>
                    <p className="text-xs text-[#9ca39c]">Founder, Maello · Full stack marketer</p>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7">
                <AgencyPillarsGrid reducedMotion={reducedMotion} />
              </div>
            </div>
          </CartPullTrack>
        </section>

        {/* 03 · ALL SIX SERVICES — Starts Empty; Cart Pulls Left → Right on Scroll Down */}
        <section id="services" className="border-t border-white/10 py-16 lg:py-24">
          <CartPullTrack
            label="Maello Cart 02 · Pulling All Six Disciplines From Left →"
            direction="left-to-right"
            variant="services"
            reducedMotion={reducedMotion}
          >
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div>
                <p className="maello-eyebrow-rule text-[11px] font-semibold tracking-[0.28em] text-[#ddb653] uppercase">
                  Our Services
                </p>
                <KineticHeading
                  noScrollHide
                  className="mt-3 text-3xl leading-[1.06] font-bold tracking-[-0.02em] text-[#f5f5f0] sm:text-5xl"
                  lines={[{ text: 'Full-stack craft,', accentText: 'built to convert.' }]}
                />
                <PencilWriteFlow
                  handwrittenText="Six social, creative & performance disciplines under one roof."
                  reducedMotion={reducedMotion}
                  className="mt-4"
                />
              </div>
              <p className="max-w-md text-sm leading-relaxed text-[#a8b2a8]">
                Click any discipline to inspect its full deliverables and ideal audience, or start a
                custom brief directly.
              </p>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {SERVICES.map((service, idx) => (
                <div
                  key={service.number}
                  data-cart-stagger
                  className="h-full will-change-transform"
                >
                  <Tilt3DCard maxTilt={4.5} className="h-full">
                    <article
                      onMouseMove={updateCardSheen}
                      onClick={() => handleSelectService(idx)}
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
                        <p className="mt-2 text-xs leading-relaxed text-[#b8bfb8]">
                          {service.longDesc}
                        </p>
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
              ))}
            </div>
          </CartPullTrack>
        </section>

        {/* 04 · PERFORMANCE MARKETING — Starts Empty; Cart Pulls Right → Left on Scroll Down */}
        <section id="performance" className="border-t border-white/10 py-16 lg:py-24">
          <CartPullTrack
            label="Maello Cart 03 · Pulling Paid Growth From Right ←"
            direction="right-to-left"
            variant="performance"
            reducedMotion={reducedMotion}
          >
            <div className="grid items-center gap-10 lg:grid-cols-12">
              <div
                onMouseMove={updateCardSheen}
                className="maello-glass-emerald rounded-3xl p-7 sm:p-10 lg:col-span-7"
              >
                <div className="flex flex-wrap items-center gap-3">
                  <span className="rounded-full bg-[#ddb653] px-3 py-1 text-[10px] font-bold tracking-[0.2em] text-[#0b0c0b] uppercase">
                    Core Service 01
                  </span>
                  <span className="text-[11px] font-semibold tracking-[0.22em] text-[#ddb653] uppercase">
                    Paid Acquisition & Scale
                  </span>
                </div>

                <KineticHeading
                  noScrollHide
                  className="mt-4 text-3xl leading-[1.06] font-bold tracking-[-0.02em] text-[#f5f5f0] sm:text-5xl"
                  lines={[{ text: 'Performance', accentText: 'Marketing' }]}
                />
                <p className="mt-3 text-sm leading-relaxed text-[#d7e2db] sm:text-base">
                  {coreService.longDesc}
                </p>

                <div className="mt-7 grid gap-5 sm:grid-cols-2">
                  <div className="rounded-2xl border border-white/10 bg-[#080b09]/65 p-5">
                    <p className="text-[11px] font-bold tracking-[0.2em] text-[#17a967] uppercase">
                      What We Do
                    </p>
                    <ul className="mt-3 space-y-2 text-xs text-[#f5f5f0]/90">
                      {coreService.deliverables.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <span className="text-[#17a967]">◆</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-2xl border border-white/10 bg-[#080b09]/65 p-5">
                    <p className="text-[11px] font-bold tracking-[0.2em] text-[#ddb653] uppercase">
                      What We Track
                    </p>
                    <ul className="mt-3 space-y-2 text-xs text-[#f5f5f0]/90">
                      {PERFORMANCE_METRICS.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <span className="text-[#ddb653]">◆</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
                  {PERFORMANCE_STEPS.map((step) => (
                    <div key={step.num} className="border-t border-[#ddb653]/60 pt-3">
                      <span className="font-serif-display text-lg font-bold text-[#ddb653]">
                        {step.num}
                      </span>
                      <p className="mt-0.5 text-xs font-semibold text-[#f5f5f0]">{step.label}</p>
                    </div>
                  ))}
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-gradient-to-r from-[#ebd07a] to-[#d6aa3e] px-5 py-3.5 text-[#0b0c0b]">
                  <p className="text-xs font-bold">{coreService.idealFor}</p>
                  <button
                    type="button"
                    onClick={() => handleOpenBrief(coreService.title)}
                    className="shrink-0 cursor-pointer rounded-full bg-[#0b0c0b] px-4 py-1.5 text-[11px] font-bold text-[#ddb653] transition-transform hover:scale-105"
                  >
                    Request Audit →
                  </button>
                </div>
              </div>

              <div className="lg:col-span-5">
                <Tilt3DCard maxTilt={4}>
                  <PerformanceBoard2D reducedMotion={reducedMotion} />
                </Tilt3DCard>
              </div>
            </div>
          </CartPullTrack>
        </section>

        {/* 05 · SOCIAL MEDIA MANAGEMENT & UGC CREATOR STUDIO — Left → Right + Reels Right → Left */}
        <section id="content" className="border-t border-white/10 py-16 lg:py-24">
          <CartPullTrack
            label="Maello Cart 04 · Pulling Social & UGC Studio From Left →"
            direction="left-to-right"
            variant="reels"
            reducedMotion={reducedMotion}
          >
            <div className="max-w-2xl">
              <p className="maello-eyebrow-rule text-[11px] font-semibold tracking-[0.28em] text-[#ddb653] uppercase">
                Content & Creators
              </p>
              <KineticHeading
                noScrollHide
                className="mt-3 text-3xl leading-[1.06] font-bold tracking-[-0.02em] text-[#f5f5f0] sm:text-5xl"
                lines={[{ text: 'Content that gets', accentText: 'noticed.' }]}
              />
              <PencilWriteFlow
                handwrittenText="Scroll-stopping Reels, creator UGC & feeds engineered for retention."
                reducedMotion={reducedMotion}
                className="mt-4"
              />
            </div>

            <div className="mt-10 grid gap-6 lg:grid-cols-2">
              {contentServices.map((item, idx) => (
                <div
                  key={item.number}
                  data-cart-stagger
                  onMouseMove={updateCardSheen}
                  className="maello-glass-panel group flex flex-col justify-between rounded-3xl p-6 will-change-transform sm:p-7"
                >
                  <div>
                    <ServicePreview2D index={idx + 1} />
                    <div className="mt-5 flex items-center justify-between gap-2">
                      <span className="rounded-full border border-[#ddb653]/35 bg-[#ddb653]/12 px-3 py-1 text-[10px] font-bold tracking-[0.2em] text-[#ddb653] uppercase">
                        Service {item.number}
                      </span>
                      <span className="text-xs font-medium text-[#17a967]">
                        {idx === 0 ? 'Instagram · Facebook · LinkedIn' : 'Reels · Paid Ad Hooks'}
                      </span>
                    </div>
                    <h3 className="font-serif-display mt-3.5 text-2xl font-bold text-[#f5f5f0] sm:text-3xl">
                      {item.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#c6ccc6]">{item.longDesc}</p>
                    <ul className="mt-5 grid gap-2.5 border-t border-white/10 pt-5 text-xs text-[#f5f5f0]/90 sm:grid-cols-2">
                      {item.deliverables.map((del) => (
                        <li key={del} className="flex items-start gap-2">
                          <span className="text-[#17a967]">◆</span>
                          <span>{del}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {item.idealFor && (
                    <p className="mt-6 rounded-xl border border-white/10 bg-[#113b29]/35 px-4 py-3 text-xs font-medium text-[#ddb653]">
                      {item.idealFor}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </CartPullTrack>

          {/* Editorial Portrait Reels Lookbook — Sticky Desktop Showcase Hold; 3D Cart Pulls Right → Left */}
          <div className="mt-16">
            <CartPullTrack
              label="Maello Cart 05 · Pulling Reels Lookbook From Right ←"
              direction="right-to-left"
              variant="reels"
              stickyShowcase
              reducedMotion={reducedMotion}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="maello-eyebrow-rule text-[11px] font-semibold tracking-[0.24em] text-[#ddb653] uppercase">
                  Editorial Social & Reel Formats · Click to Inspect
                </p>
                <span className="text-xs text-[#9ca39c]">9:16 Reels · 4:5 Carousels · Ad Cuts</span>
              </div>

              <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {GALLERY_ITEMS.map((media) => (
                  <div key={media.id} data-cart-stagger className="will-change-transform">
                    <Tilt3DCard maxTilt={6.5}>
                      <button
                        type="button"
                        onClick={() => setSelectedMedia(media)}
                        style={{ transformStyle: 'preserve-3d' }}
                        className="maello-photo-card maello-interactive-card group relative aspect-[3/4] w-full cursor-pointer rounded-3xl border border-white/12 bg-[#0b0f0c] text-left shadow-[0_20px_48px_rgba(0,0,0,0.42)]"
                      >
                        <div className="absolute inset-0 overflow-hidden rounded-3xl">
                          {media.mediaType === 'video' && media.src ? (
                            <video
                              src={media.src}
                              poster={media.poster}
                              muted
                              loop
                              playsInline
                              autoPlay
                              className="h-full w-full object-cover"
                            />
                          ) : media.mediaType === 'image' && media.src ? (
                            <img
                              src={media.src}
                              alt={media.alt}
                              loading="lazy"
                              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                            />
                          ) : (
                            <div className="h-full w-full transition-transform duration-700 ease-out group-hover:scale-[1.03]">
                              <GalleryMotionScene id={media.id} />
                            </div>
                          )}
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070a08]/95 via-[#070a08]/20 to-[#070a08]/30"
                          />
                        </div>

                        <div className="maello-photo-overlay absolute inset-x-4 top-4 flex items-center justify-between">
                          <span className="rounded-full border border-white/15 bg-[#080a08]/70 px-2.5 py-1 font-mono text-[10px] font-bold text-[#f4da8b] backdrop-blur-md">
                            0{media.index + 1}
                          </span>
                          <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[#ddb653]/50 bg-[#080a08]/70 text-[#ddb653] backdrop-blur-md transition-transform group-hover:scale-110">
                            {media.index % 2 === 0 ? (
                              <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />
                            ) : (
                              <Film className="h-3.5 w-3.5" />
                            )}
                          </span>
                        </div>

                        <div className="maello-photo-overlay absolute inset-x-4 bottom-4">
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
                    </Tilt3DCard>
                  </div>
                ))}
              </div>
            </CartPullTrack>
          </div>
        </section>

        {/* 06 · BUILD & CREATE — Starts Empty; Cart Pulls Left → Right on Scroll Down */}
        <section id="build" className="border-t border-white/10 py-16 lg:py-24">
          <CartPullTrack
            label="Maello Cart 06 · Pulling Websites, Events & Design From Left →"
            direction="left-to-right"
            variant="build"
            reducedMotion={reducedMotion}
          >
            <div className="max-w-2xl">
              <p className="maello-eyebrow-rule text-[11px] font-semibold tracking-[0.28em] text-[#ddb653] uppercase">
                Build & Create
              </p>
              <KineticHeading
                noScrollHide
                className="mt-3 text-3xl leading-[1.06] font-bold tracking-[-0.02em] text-[#f5f5f0] sm:text-5xl"
                lines={[{ text: 'Built to look', accentText: 'unforgettable.' }]}
              />
            </div>

            <div className="mt-10 grid gap-6 lg:grid-cols-3">
              {buildServices.map((service, idx) => (
                <div
                  key={service.number}
                  data-cart-stagger
                  className="h-full will-change-transform"
                >
                  <Tilt3DCard maxTilt={4.5} className="h-full">
                    <article
                      onMouseMove={updateCardSheen}
                      className="maello-glass-panel maello-interactive-card group flex h-full flex-col justify-between rounded-3xl p-6"
                    >
                      <div>
                        <ServicePreview2D index={idx + 3} />
                        <div className="mt-5 flex items-baseline gap-2.5">
                          <span className="font-serif-display text-lg font-bold text-[#ddb653]">
                            {service.number}
                          </span>
                          <h3 className="font-serif-display text-xl font-bold text-[#f5f5f0]">
                            {service.title}
                          </h3>
                        </div>
                        <p className="mt-2 text-xs leading-relaxed text-[#b8bfb8]">
                          {service.longDesc}
                        </p>
                        <ul className="mt-4 space-y-2 border-t border-white/10 pt-4 text-xs text-[#f5f5f0]/90">
                          {service.deliverables.map((del) => (
                            <li key={del} className="flex items-start gap-2">
                              <span className="text-[#17a967]">◆</span>
                              <span>{del}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleOpenBrief(service.title)}
                        className="mt-6 inline-flex min-h-[42px] w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-[#ddb653]/40 bg-[#ddb653]/10 px-4 py-2 text-xs font-bold text-[#ddb653] transition-colors hover:bg-[#ddb653] hover:text-[#080a08]"
                      >
                        Enquire About {service.title}
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    </article>
                  </Tilt3DCard>
                </div>
              ))}
            </div>
          </CartPullTrack>
        </section>

        {/* 07 · HOW WE WORK — 3D Gold Pencil Sweeps Ribbon & Flips Each Process Card Upright in 3D */}
        <section id="process" className="border-t border-white/10 py-16 lg:py-24">
          <div className="mx-auto max-w-7xl px-5 sm:px-6">
            <div className="mx-auto max-w-2xl text-center">
              <p className="maello-eyebrow-rule text-[11px] font-semibold tracking-[0.28em] text-[#ddb653] uppercase">
                How We Work
              </p>
              <KineticHeading
                className="mt-3 text-3xl leading-[1.06] font-bold tracking-[-0.02em] text-[#f5f5f0] sm:text-5xl"
                lines={[{ text: 'Simple process.', accentText: 'Clear results.' }]}
              />
              <p className="mt-3 text-sm text-[#a8b2a8]">
                Scroll down to watch the 3D Maello pencil draw our five-step journey and lift each
                stage into view.
              </p>
            </div>

            <ProcessPencilStage
              steps={WORK_PROCESS}
              reducedMotion={reducedMotion}
              onCardMouseMove={updateCardSheen}
            />
          </div>
        </section>

        {/* 08 · CLIENT REVIEWS & CONTACT CTA — Cart Pulls Final Gold-Foil Card Left → Right */}
        <section id="contact" className="border-t border-white/10 pt-20 pb-28 md:pb-20">
          <div className="px-5 sm:px-6">
            <ReviewsSection onModalStateChange={setReviewModalOpen} />
          </div>

          <CartPullTrack
            label="Maello Cart 07 · Pulling Your Campaign Brief From Left →"
            direction="left-to-right"
            variant="contact"
            maxWidth="5xl"
            scrollEnd="bottom 96%"
            reducedMotion={reducedMotion}
          >
            <div className="maello-gold-foil relative w-full overflow-hidden rounded-3xl p-7 text-[#0b0c0b] sm:p-12">
              <div className="relative flex flex-wrap items-start justify-between gap-5">
                <div>
                  <p className="text-[11px] font-bold tracking-[0.28em] text-[#0b0c0b]/70 uppercase">
                    Work With Maello
                  </p>
                  <h2 className="font-serif-display mt-2.5 max-w-2xl text-3xl leading-[1.06] font-bold tracking-[-0.02em] sm:text-5xl">
                    Let&apos;s build something beyond the ordinary.
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => handleOpenBrief()}
                  className="maello-cta-shimmer inline-flex min-h-[48px] cursor-pointer items-center gap-2.5 rounded-full bg-[#0b0c0b] px-7 py-3 text-sm font-bold text-[#ddb653] shadow-xl transition-all hover:scale-105 hover:bg-[#141814]"
                >
                  <MessageCircle className="h-4 w-4 text-[#17a967]" />
                  Start a Brief
                </button>
              </div>

              <div className="relative mt-8 grid gap-3 text-sm font-semibold sm:grid-cols-2 lg:grid-cols-3">
                <a
                  href="tel:8755939122"
                  className="flex min-h-[44px] items-center gap-2.5 rounded-xl bg-[#0b0c0b]/[0.08] px-4 py-2.5 transition-colors hover:bg-[#0b0c0b]/15"
                >
                  <Phone className="h-4 w-4 shrink-0" />
                  <span>8755939122</span>
                </a>
                <a
                  href="mailto:maello.growth@gmail.com"
                  className="flex min-h-[44px] items-center gap-2.5 rounded-xl bg-[#0b0c0b]/[0.08] px-4 py-2.5 transition-colors hover:bg-[#0b0c0b]/15"
                >
                  <Mail className="h-4 w-4 shrink-0" />
                  <span className="truncate">maello.growth@gmail.com</span>
                </a>
                <a
                  href="https://instagram.com/maello_growth"
                  target="_blank"
                  rel="noreferrer"
                  className="flex min-h-[44px] items-center gap-2.5 rounded-xl bg-[#0b0c0b]/[0.08] px-4 py-2.5 transition-colors hover:bg-[#0b0c0b]/15"
                >
                  <AtSign className="h-4 w-4 shrink-0" />
                  <span>@maello_growth</span>
                  <ArrowUpRight className="ml-auto h-3.5 w-3.5 shrink-0" />
                </a>
              </div>

              <div className="relative mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#0b0c0b]/20 pt-5 text-xs font-semibold tracking-wide text-[#0b0c0b]/80">
                <span>Lavi Jurel · Founder, Maello · Full stack marketer</span>
                <button
                  type="button"
                  onClick={() => smoothScrollTo(0)}
                  className="min-h-[36px] cursor-pointer underline decoration-[#0b0c0b]/40 underline-offset-4 hover:text-[#0b0c0b]"
                >
                  Back to top ↑
                </button>
              </div>
            </div>
          </CartPullTrack>
        </section>
      </main>
    </div>
  );
}

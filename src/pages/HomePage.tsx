import { useCallback, useEffect, useRef, useState } from 'react';
import type { MouseEvent } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown, ArrowUpRight, AtSign, Film, Mail, MessageCircle, Phone } from 'lucide-react';
import { SCENE_CHAPTERS } from '../animations/scrollAnimations';
import { AmbientMotionBackdrop } from '../components/AmbientMotionBackdrop';
import { BriefDrawer } from '../components/BriefDrawer';
import { KineticHeading } from '../components/KineticHeading';
import { MaelloPlanetIntro } from '../components/MaelloPlanetIntro';
import { MagneticCursor } from '../components/MagneticCursor';
import { MediaPreviewModal } from '../components/MediaPreviewModal';
import { Navbar } from '../components/Navbar';
import { ReviewsSection } from '../components/ReviewsSection';
import {
  AgencyEcosystemStage2D,
  BuildAtelierStage2D,
  ContentGalleryStage2D,
  FinaleConvergenceEmblem2D,
  HeroOrbitalStage2D,
  PerformanceNetworkStage2D,
  ProcessTunnelRings2D,
  ServicesDeck2D,
} from '../components/SceneVisuals2D';
import { ServiceDetailDrawer } from '../components/ServiceDetailDrawer';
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

/**
 * Pure 2D luxury editorial experience powered by CSS 3D perspective transforms,
 * GSAP ScrollTrigger 3D motion choreography, and Lenis smooth scrolling — zero WebGL.
 */
export function HomePage() {
  useLenis();
  const soundscape = useSoundscape();
  const themeController = useTheme();
  const storyRef = useRef<HTMLDivElement>(null);

  const [introOpen, setIntroOpen] = useState(true);
  const [hoveredServiceIdx, setHoveredServiceIdx] = useState<number>(-1);
  const [focusedServiceIdx, setFocusedServiceIdx] = useState<number>(-1);
  const [selectedMedia, setSelectedMedia] = useState<GalleryMediaItem | null>(null);
  const [briefOpen, setBriefOpen] = useState(false);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [briefPreselectedService, setBriefPreselectedService] = useState<string | null>(null);

  // Interactive tabs for Scenes 04, 05, 06
  const [perfTab, setPerfTab] = useState<'do' | 'track'>('do');
  const [contentTab, setContentTab] = useState<0 | 1>(0);
  const [buildTab, setBuildTab] = useState<0 | 1 | 2>(0);

  const handleReleaseServiceFocus = useCallback(() => {
    setFocusedServiceIdx(-1);
  }, []);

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

  const handleJumpToService = useCallback(
    (index: number) => {
      soundscape.playInteraction();
      smoothScrollTo('#scene-03');
      window.setTimeout(() => {
        setFocusedServiceIdx(index);
      }, 850);
    },
    [soundscape]
  );

  const handleOpenBrief = useCallback((serviceTitle?: string) => {
    setBriefPreselectedService(serviceTitle ?? null);
    setBriefOpen(true);
  }, []);

  const { activeScene, activeProcessStep, reducedMotion } = useScrollProgress(
    storyRef,
    handleReleaseServiceFocus
  );

  // Lock background scroll while the 2D+3D Maello Planet Intro Portal is active
  useEffect(() => {
    if (!introOpen) return;
    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = prevOverflow;
    };
  }, [introOpen]);

  const handleStartEnteringIntro = useCallback(() => {
    soundscape.playInteraction();
  }, [soundscape]);

  const handleFinishIntro = useCallback(() => {
    setIntroOpen(false);
    window.scrollTo(0, 0);
    window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
  }, []);

  const handleReplayIntro = useCallback(() => {
    soundscape.playInteraction();
    window.scrollTo(0, 0);
    setIntroOpen(true);
  }, [soundscape]);

  // Reversible GSAP ScrollTrigger 3D transforms on Hero Orbital Sculpture & 2D Visual Stages
  useEffect(() => {
    const root = storyRef.current;
    if (!root || reducedMotion) return;

    const ctx = gsap.context(() => {
      // Scrubbed 3D depth expansion on Hero orbital emblem as user scrolls out of Scene 01
      const heroOrbit = root.querySelector<HTMLElement>('[data-hero-orbit]');
      const heroSection = root.querySelector<HTMLElement>('#scene-01');
      if (heroOrbit && heroSection) {
        gsap.to(heroOrbit, {
          rotateX: 18,
          rotateY: -22,
          scale: 1.24,
          y: -48,
          ease: 'none',
          scrollTrigger: {
            trigger: heroSection,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.9,
          },
        });
      }

      // Reversible 3D perspective reveals on every editorial glass panel
      gsap.utils.toArray<HTMLElement>('[data-panel-reveal]').forEach((panel) => {
        gsap.fromTo(
          panel,
          { y: 26, rotateX: 6, opacity: 0.45, transformPerspective: 1000 },
          {
            y: 0,
            rotateX: 0,
            opacity: 1,
            duration: 0.75,
            ease: 'power3.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: panel,
              start: 'top 92%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      });

      // Reversible 3D swing-in reveals on every companion 2D visual stage
      gsap.utils.toArray<HTMLElement>('[data-3d-reveal]').forEach((stage) => {
        gsap.fromTo(
          stage,
          { y: 36, rotateY: -12, rotateX: 8, scale: 0.92, opacity: 0.35 },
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
              trigger: stage,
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
  const activeContentService = contentServices[contentTab];
  const activeBuildService = buildServices[buildTab];
  const focusedService = focusedServiceIdx >= 0 ? SERVICES[focusedServiceIdx] : null;

  return (
    <div id="top" className="maello-page-root relative overflow-x-clip bg-[#080a08] text-[#f5f5f0]">
      {introOpen && (
        <MaelloPlanetIntro
          onStartEntering={handleStartEnteringIntro}
          onEntered={handleFinishIntro}
        />
      )}
      <MagneticCursor />

      <AmbientMotionBackdrop activeScene={activeScene} theme={themeController.theme} />

      <Navbar
        activeScene={activeScene}
        soundscape={soundscape}
        themeController={themeController}
        onOpenBrief={() => handleOpenBrief()}
      />

      <ServiceDetailDrawer
        service={focusedService}
        index={focusedServiceIdx}
        total={SERVICES.length}
        onNavigate={handleNavigateService}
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

      {/* Persistent Mobile Quick-Action Bar */}
      {!introOpen && !briefOpen && !focusedService && !selectedMedia && !reviewModalOpen && (
        <div className="fixed inset-x-4 bottom-4 z-30 flex items-center gap-2 rounded-full border border-[#ddb653]/35 bg-[#080a08]/92 p-1.5 shadow-[0_14px_40px_rgba(0,0,0,0.78)] backdrop-blur-xl md:hidden">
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
            className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-full border border-[#17a967]/60 bg-[#113b29]/80 px-4 text-xs font-semibold text-[#f5f5f0]"
          >
            <MessageCircle className="h-3.5 w-3.5 text-[#17a967]" />
            WhatsApp
          </a>
        </div>
      )}

      {/* Minimal Bottom-Left Cinema Telemetry HUD (Desktop) */}
      <div
        aria-live="polite"
        className="maello-hud-pill pointer-events-none fixed bottom-5 left-6 z-30 hidden items-center gap-3 rounded-full border border-white/[0.08] bg-[#080a08]/70 px-4 py-2 text-[10px] font-semibold tracking-[0.22em] text-[#b4bdb4] uppercase backdrop-blur-xl lg:flex"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-[#17a967] shadow-[0_0_10px_rgba(23,169,103,0.9)]" />
        <span className="text-[#ddb653]">
          {(SCENE_CHAPTERS[activeScene] ?? SCENE_CHAPTERS[0]).num} / 0{SCENE_CHAPTERS.length}
        </span>
        <span className="text-[#f5f5f0]">
          {(SCENE_CHAPTERS[activeScene] ?? SCENE_CHAPTERS[0]).label}
        </span>
        <span className="h-3 w-px bg-white/15" aria-hidden="true" />
        <span className="text-[#8e988e]">
          {focusedService ? 'Hover to Tilt · ← → Switch · Esc Exit' : 'Scroll & Hover for 3D Depth'}
        </span>
      </div>

      {/* Minimal Right-edge Chapter Dots */}
      <aside
        aria-label="Scene navigation"
        className="fixed top-1/2 right-5 z-30 hidden -translate-y-1/2 flex-col items-end gap-3.5 lg:flex"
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
              className="group flex cursor-pointer items-center gap-3 py-0.5 focus:outline-none"
            >
              <span
                className={`text-[10px] font-semibold tracking-[0.24em] uppercase transition-all duration-300 ${
                  isCurrent
                    ? 'translate-x-0 text-[#ddb653] opacity-100'
                    : 'translate-x-2 text-[#9ca39c] opacity-0 group-hover:translate-x-0 group-hover:opacity-100'
                }`}
              >
                {chapter.num} · {chapter.label}
              </span>
              <span
                className={`block rounded-full transition-all duration-300 ${
                  isCurrent
                    ? 'h-2.5 w-2.5 bg-[#ddb653] shadow-[0_0_12px_rgba(221,182,83,0.85)]'
                    : 'h-1.5 w-1.5 bg-white/25 group-hover:scale-125 group-hover:bg-[#17a967]'
                }`}
              />
            </button>
          );
        })}
      </aside>

      {/* Scrollable 8-Scene Narrative Container */}
      <main ref={storyRef} className="relative z-10">
        {/* SCENE 01 — HERO (Left Editorial Copy, Right 2D-in-3D Orbital Multiverse) */}
        <section
          id="scene-01"
          className="relative flex min-h-[96vh] flex-col justify-center px-5 pt-24 pb-10 sm:px-6"
        >
          <div
            aria-hidden="true"
            className="maello-hero-scrim pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_18%_34%,rgba(8,10,8,0.82)_0%,rgba(8,10,8,0.32)_44%,transparent_72%)]"
          />

          <div className="relative mx-auto grid w-full max-w-7xl items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="maello-eyebrow-rule text-[11px] font-semibold tracking-[0.3em] text-[#ddb653] uppercase">
                Digital Marketing Agency
              </p>
              <KineticHeading
                as="h1"
                immediate
                className="mt-5 text-5xl leading-[0.98] font-bold tracking-[-0.025em] text-[#f5f5f0] drop-shadow-[0_6px_28px_rgba(0,0,0,0.5)] sm:text-7xl lg:text-[5.2rem]"
                lines={[{ text: 'Beyond' }, { text: 'the', accentText: 'ordinary.' }]}
              />
              <p className="mt-6 max-w-md text-base leading-relaxed text-[#d2d8d2] sm:text-lg">
                Performance marketing, content and brand experiences, built to grow your business.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5 sm:gap-4">
                <button
                  type="button"
                  onClick={() => smoothScrollTo('#scene-02')}
                  data-cursor="EXPLORE"
                  className="maello-cta-shimmer inline-flex min-h-[46px] cursor-pointer items-center gap-2.5 rounded-full bg-[#17a967] px-7 py-3 text-sm font-bold text-[#080a08] shadow-[0_0_28px_rgba(23,169,103,0.28)] transition-all hover:scale-105 hover:bg-[#1ec478]"
                >
                  Begin Journey
                  <ArrowDown className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleOpenBrief()}
                  data-cursor="BOOK"
                  className="maello-cta-shimmer inline-flex min-h-[46px] cursor-pointer items-center gap-2 rounded-full border border-[#ddb653]/50 bg-[#080a08]/65 px-7 py-3 text-sm font-semibold text-[#ddb653] backdrop-blur-md transition-all hover:border-[#ddb653] hover:bg-[#ddb653]/14"
                >
                  Start a Brief
                  <ArrowUpRight className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-8 border-t border-white/10 pt-4 sm:mt-10">
                <p className="maello-eyebrow-rule text-[10px] font-semibold tracking-[0.28em] text-[#ddb653]/90 uppercase">
                  Service Brochure · Click to Inspect
                </p>
                <div className="mt-3.5 grid grid-cols-2 gap-x-5 gap-y-2 sm:grid-cols-3">
                  {SERVICES.map((s, idx) => (
                    <button
                      key={s.number}
                      type="button"
                      onClick={() => handleJumpToService(idx)}
                      data-cursor="INSPECT"
                      className="group flex cursor-pointer items-baseline gap-1.5 text-left text-xs text-[#b8c0b8] transition-colors hover:text-[#f5f5f0]"
                    >
                      <span className="font-mono text-[11px] font-semibold text-[#ddb653]">
                        {s.number}
                      </span>
                      <span className="truncate underline-offset-4 group-hover:underline">
                        {s.title}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <HeroOrbitalStage2D />
            </div>
          </div>
        </section>

        {/* SCENE 02 — INTRODUCTION (Left 2D-in-3D Agency Ecosystem, Right Editorial Card) */}
        <section id="scene-02" className="flex min-h-[96vh] items-center px-5 py-12 sm:px-6">
          <div className="mx-auto grid w-full max-w-7xl items-center gap-10 lg:grid-cols-12">
            <div className="order-2 lg:order-1 lg:col-span-6">
              <AgencyEcosystemStage2D
                hoveredIndex={hoveredServiceIdx}
                onHover={setHoveredServiceIdx}
                onSelect={handleJumpToService}
              />
            </div>

            <div
              data-panel-reveal
              onMouseMove={updateCardSheen}
              className="maello-glass-panel order-1 rounded-3xl p-7 sm:p-10 lg:order-2 lg:col-span-5 lg:col-start-8"
            >
              <p className="maello-eyebrow-rule text-[11px] font-semibold tracking-[0.28em] text-[#ddb653] uppercase">
                02 · Who We Are
              </p>
              <KineticHeading
                className="mt-4 text-3xl leading-[1.06] font-bold tracking-[-0.02em] text-[#f5f5f0] sm:text-5xl"
                lines={[
                  { text: 'One agency.' },
                  { text: '', accentText: 'Everything' },
                  { text: 'your brand needs.' },
                ]}
              />
              <p className="mt-5 text-sm leading-relaxed text-[#cfd6cf]">
                Maello is a full-stack digital marketing agency. We plan, create and run your
                marketing end to end, so you work with one team instead of five freelancers. Clear
                process, honest reporting, work that looks and performs beyond the ordinary.
              </p>
              <div className="mt-6 flex flex-wrap gap-2 text-xs font-medium text-[#ddb653]">
                {SERVICES.map((s, idx) => (
                  <button
                    key={s.number}
                    type="button"
                    onClick={() => handleJumpToService(idx)}
                    onMouseEnter={() => setHoveredServiceIdx(idx)}
                    onMouseLeave={() => setHoveredServiceIdx(-1)}
                    data-cursor="INSPECT"
                    className="cursor-pointer rounded-full border border-[#ddb653]/30 bg-[#113b29]/45 px-3 py-1 transition-all hover:scale-105 hover:border-[#ddb653] hover:bg-[#113b29]/85"
                  >
                    {s.number} · {s.title}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* SCENE 03 — SERVICES (Left Cards, Right 2×3 Interactive 3D-Tilt Studio Deck) */}
        <section id="scene-03" className="flex min-h-[100vh] items-center px-5 py-12 sm:px-6">
          <div className="mx-auto grid w-full max-w-7xl items-center gap-10 lg:grid-cols-12">
            <div
              data-panel-reveal
              onMouseMove={updateCardSheen}
              className="maello-glass-panel rounded-3xl p-6 sm:p-8 lg:col-span-5"
            >
              <p className="maello-eyebrow-rule text-[11px] font-semibold tracking-[0.28em] text-[#ddb653] uppercase">
                03 · Six Disciplines in Motion
              </p>
              <KineticHeading
                className="mt-4 text-3xl leading-[1.06] font-bold tracking-[-0.02em] text-[#f5f5f0] sm:text-4xl"
                lines={[{ text: 'Full-stack craft,', accentText: 'built to convert.' }]}
              />
              <p className="mt-2.5 text-xs leading-relaxed text-[#a8b2a8]">
                Click any discipline or studio card to open its interactive 3D-depth showcase.
              </p>

              <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
                {SERVICES.map((service, idx) => {
                  const accentBorder =
                    service.variant === 'emerald'
                      ? 'border-[#17a967]/65 bg-[#17a967]/14'
                      : service.variant === 'forest'
                        ? 'border-[#17a967]/35 bg-[#113b29]/45'
                        : 'border-white/10 bg-[#111512]/80';

                  return (
                    <button
                      key={service.number}
                      type="button"
                      onClick={() => handleSelectService(idx)}
                      onMouseMove={updateCardSheen}
                      onMouseEnter={() => setHoveredServiceIdx(idx)}
                      onMouseLeave={() => setHoveredServiceIdx(-1)}
                      data-cursor="INSPECT"
                      className={`maello-interactive-card cursor-pointer rounded-2xl border p-3.5 text-left hover:border-[#ddb653] ${accentBorder}`}
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <div className="flex items-baseline gap-2">
                          <span className="font-serif-display text-base font-bold text-[#ddb653]">
                            {service.number}
                          </span>
                          <h3 className="text-xs font-bold text-[#f5f5f0] sm:text-sm">
                            {service.title}
                          </h3>
                        </div>
                        <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#ddb653]" />
                      </div>
                      <p className="mt-1 text-[11px] leading-relaxed text-[#b8bfb8]">
                        {service.shortDesc}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-7">
              <ServicesDeck2D
                hoveredIndex={hoveredServiceIdx}
                focusedIndex={focusedServiceIdx}
                onHover={setHoveredServiceIdx}
                onSelect={handleSelectService}
              />
            </div>
          </div>
        </section>

        {/* SCENE 04 — PERFORMANCE MARKETING (Left 2D-in-3D Attribution Network, Right Card) */}
        <section id="scene-04" className="flex min-h-[100vh] items-center px-5 py-12 sm:px-6">
          <div className="mx-auto grid w-full max-w-7xl items-center gap-10 lg:grid-cols-12">
            <div className="order-2 lg:order-1 lg:col-span-6">
              <PerformanceNetworkStage2D />
            </div>

            <div
              data-panel-reveal
              onMouseMove={updateCardSheen}
              className="maello-glass-emerald order-1 rounded-3xl p-7 sm:p-9 lg:order-2 lg:col-span-5 lg:col-start-8"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="rounded-full bg-[#ddb653] px-3 py-1 text-[10px] font-bold tracking-[0.2em] text-[#0b0c0b] uppercase">
                  Core Service 01
                </span>
                <span className="text-[11px] font-semibold tracking-[0.22em] text-[#ddb653] uppercase">
                  04 · Attribution Network
                </span>
              </div>

              <KineticHeading
                className="mt-4 text-3xl leading-[1.06] font-bold tracking-[-0.02em] text-[#f5f5f0] sm:text-5xl"
                lines={[{ text: 'Performance', accentText: 'Marketing' }]}
              />
              <p className="mt-3 text-sm leading-relaxed text-[#d7e2db]">{coreService.longDesc}</p>

              <div className="mt-6 inline-flex rounded-full border border-white/15 bg-[#080b09]/80 p-1">
                <button
                  type="button"
                  onClick={() => setPerfTab('do')}
                  className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                    perfTab === 'do'
                      ? 'bg-[#ddb653] text-[#080a08]'
                      : 'text-[#a8b2a8] hover:text-[#f5f5f0]'
                  }`}
                >
                  What We Do
                </button>
                <button
                  type="button"
                  onClick={() => setPerfTab('track')}
                  className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                    perfTab === 'track'
                      ? 'bg-[#ddb653] text-[#080a08]'
                      : 'text-[#a8b2a8] hover:text-[#f5f5f0]'
                  }`}
                >
                  What We Track
                </button>
              </div>

              <ul className="mt-5 space-y-2.5 rounded-2xl border border-white/10 bg-[#080b09]/70 p-5 text-xs text-[#f5f5f0]/90">
                {(perfTab === 'do' ? coreService.deliverables : PERFORMANCE_METRICS).map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span className={perfTab === 'do' ? 'text-[#17a967]' : 'text-[#ddb653]'}>
                      ◆
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {PERFORMANCE_STEPS.map((step) => (
                  <div key={step.num} className="border-t border-[#ddb653]/60 pt-2.5">
                    <span className="font-serif-display text-base font-bold text-[#ddb653]">
                      {step.num}
                    </span>
                    <p className="mt-0.5 text-[11px] font-medium text-[#f5f5f0]">{step.label}</p>
                  </div>
                ))}
              </div>

              <p className="mt-5 rounded-xl bg-gradient-to-r from-[#ebd07a] to-[#d6aa3e] px-4 py-2.5 text-xs font-bold text-[#0b0c0b]">
                {coreService.idealFor}
              </p>
            </div>
          </div>
        </section>

        {/* SCENE 05 — CONTENT & UGC (Left Card, Right 3D-Tilted 2D Media Gallery) */}
        <section id="scene-05" className="flex min-h-[100vh] items-center px-5 py-12 sm:px-6">
          <div className="mx-auto grid w-full max-w-7xl items-center gap-10 lg:grid-cols-12">
            <div
              data-panel-reveal
              onMouseMove={updateCardSheen}
              className="maello-glass-panel rounded-3xl p-7 sm:p-9 lg:col-span-5"
            >
              <p className="maello-eyebrow-rule text-[11px] font-semibold tracking-[0.28em] text-[#ddb653] uppercase">
                05 · Content and Creators
              </p>
              <KineticHeading
                className="mt-4 text-3xl leading-[1.06] font-bold tracking-[-0.02em] text-[#f5f5f0] sm:text-5xl"
                lines={[{ text: 'Content that gets', accentText: 'noticed.' }]}
              />

              <div className="mt-6 inline-flex rounded-full border border-white/15 bg-[#0c100d] p-1">
                {contentServices.map((item, idx) => (
                  <button
                    key={item.number}
                    type="button"
                    onClick={() => setContentTab(idx as 0 | 1)}
                    className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                      contentTab === idx
                        ? 'bg-[#ddb653] text-[#080a08]'
                        : 'text-[#a8b2a8] hover:text-[#f5f5f0]'
                    }`}
                  >
                    {item.number} · {idx === 0 ? 'Social Media' : 'UGC Videos'}
                  </button>
                ))}
              </div>

              <div className="mt-5 rounded-2xl border border-white/10 bg-[#0d110e]/80 p-5">
                <h3 className="font-serif-display text-xl font-bold text-[#f5f5f0]">
                  {activeContentService.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#b8bfb8]">
                  {activeContentService.longDesc}
                </p>
                <div className="mt-4 grid gap-2 sm:grid-cols-2">
                  {activeContentService.deliverables.map((del) => (
                    <div key={del} className="flex items-start gap-2 text-xs text-[#f5f5f0]/90">
                      <span className="text-[#17a967]">◆</span>
                      <span>{del}</span>
                    </div>
                  ))}
                </div>
                {activeContentService.idealFor && (
                  <p className="mt-4 border-t border-white/10 pt-3 text-[11px] font-medium text-[#ddb653]">
                    {activeContentService.idealFor}
                  </p>
                )}
              </div>

              <div className="mt-5 border-t border-white/10 pt-4">
                <p className="mb-2 text-[10px] font-semibold tracking-[0.22em] text-[#ddb653] uppercase">
                  Expand Gallery Formats
                </p>
                <div className="flex flex-wrap gap-2">
                  {GALLERY_ITEMS.slice(0, 4).map((media) => (
                    <button
                      key={media.id}
                      type="button"
                      onClick={() => setSelectedMedia(media)}
                      data-cursor="INSPECT"
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-[#121714] px-3 py-1 text-xs text-[#cfd6cf] transition-colors hover:border-[#ddb653] hover:text-[#ddb653]"
                    >
                      <Film className="h-3 w-3 text-[#17a967]" />
                      {media.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <ContentGalleryStage2D onSelectMedia={setSelectedMedia} />
            </div>
          </div>
        </section>

        {/* SCENE 06 — WEB, EVENTS & DESIGN (Left 3D-Flipping Atelier, Right Card) */}
        <section id="scene-06" className="flex min-h-[96vh] items-center px-5 py-12 sm:px-6">
          <div className="mx-auto grid w-full max-w-7xl items-center gap-10 lg:grid-cols-12">
            <div className="order-2 lg:order-1 lg:col-span-6">
              <BuildAtelierStage2D activeTab={buildTab} />
            </div>

            <div
              data-panel-reveal
              onMouseMove={updateCardSheen}
              className="maello-glass-panel order-1 rounded-3xl p-7 sm:p-9 lg:order-2 lg:col-span-5 lg:col-start-8"
            >
              <p className="maello-eyebrow-rule text-[11px] font-semibold tracking-[0.28em] text-[#ddb653] uppercase">
                06 · Build and Create
              </p>
              <KineticHeading
                className="mt-4 text-3xl leading-[1.06] font-bold tracking-[-0.02em] text-[#f5f5f0] sm:text-5xl"
                lines={[{ text: 'Built to look', accentText: 'unforgettable.' }]}
              />

              <div className="mt-6 flex flex-wrap gap-1.5 rounded-2xl border border-white/15 bg-[#0c100d] p-1.5">
                {buildServices.map((item, idx) => (
                  <button
                    key={item.number}
                    type="button"
                    onClick={() => setBuildTab(idx as 0 | 1 | 2)}
                    className={`flex-1 cursor-pointer rounded-xl px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                      buildTab === idx
                        ? 'bg-[#ddb653] text-[#080a08]'
                        : 'text-[#a8b2a8] hover:text-[#f5f5f0]'
                    }`}
                  >
                    {item.number} · {idx === 0 ? 'Web' : idx === 1 ? 'Events' : 'Design'}
                  </button>
                ))}
              </div>

              <div className="mt-5 rounded-2xl border border-white/10 bg-[#0d110e]/80 p-5">
                <div className="flex items-baseline gap-2.5">
                  <span className="font-serif-display text-xl font-bold text-[#ddb653]">
                    {activeBuildService.number}
                  </span>
                  <h3 className="font-serif-display text-xl font-bold text-[#f5f5f0]">
                    {activeBuildService.title}
                  </h3>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#b8bfb8]">
                  {activeBuildService.longDesc}
                </p>
                <div className="mt-4 space-y-2.5">
                  {activeBuildService.deliverables.map((del) => (
                    <div key={del} className="flex items-start gap-2 text-xs text-[#f5f5f0]/90">
                      <span className="text-[#17a967]">◆</span>
                      <span>{del}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SCENE 07 — HOW WE WORK (Centered Panel Backed by 3D Perspective Portal Rings) */}
        <section
          id="scene-07"
          className="relative flex min-h-[98vh] items-center px-5 py-12 sm:px-6"
        >
          <ProcessTunnelRings2D activeStep={activeProcessStep} />

          <div className="relative mx-auto w-full max-w-3xl">
            <div
              data-panel-reveal
              onMouseMove={updateCardSheen}
              className="maello-glass-panel rounded-3xl p-7 sm:p-10"
            >
              <p className="maello-eyebrow-rule text-[11px] font-semibold tracking-[0.28em] text-[#ddb653] uppercase">
                07 · How We Work
              </p>
              <KineticHeading
                className="mt-4 text-3xl leading-[1.06] font-bold tracking-[-0.02em] text-[#f5f5f0] sm:text-5xl"
                lines={[{ text: 'Simple process.', accentText: 'Clear results.' }]}
              />

              <div className="mt-7 divide-y divide-white/10 border-y border-white/10">
                {WORK_PROCESS.map((step, idx) => {
                  const isActiveStage = activeScene === 6 && activeProcessStep === idx;
                  return (
                    <div
                      key={step.num}
                      className={`grid items-center gap-2 border-l-2 py-4 pl-4 transition-all duration-300 sm:grid-cols-12 ${
                        isActiveStage
                          ? 'border-[#ddb653] bg-[#ddb653]/[0.07]'
                          : 'border-transparent'
                      }`}
                    >
                      <span
                        className={`font-serif-display text-xl font-bold transition-colors sm:col-span-2 ${
                          isActiveStage ? 'text-[#f6de8d]' : 'text-[#ddb653]/75'
                        }`}
                      >
                        {step.num}
                      </span>
                      <h3
                        className={`text-base font-bold transition-colors sm:col-span-3 ${
                          isActiveStage ? 'text-white' : 'text-[#f5f5f0]/85'
                        }`}
                      >
                        {step.title}
                      </h3>
                      <p
                        className={`text-xs leading-relaxed transition-colors sm:col-span-7 ${
                          isActiveStage ? 'text-[#e3e9e3]' : 'text-[#a3aca3]'
                        }`}
                      >
                        {step.desc}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* SCENE 08 — CLIENT REVIEWS & CONTACT FINALE */}
        <section
          id="scene-08"
          className="flex min-h-[96vh] flex-col justify-center px-5 pt-12 pb-24 sm:px-6 md:pb-14"
        >
          <FinaleConvergenceEmblem2D />

          <ReviewsSection onModalStateChange={setReviewModalOpen} />

          <div
            data-panel-reveal
            className="maello-gold-foil relative mx-auto w-full max-w-5xl overflow-hidden rounded-3xl p-7 text-[#0b0c0b] sm:p-12"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 320 320"
              className="pointer-events-none absolute -top-20 -right-20 h-72 w-72 opacity-20"
            >
              <circle cx="160" cy="160" r="145" fill="none" stroke="#0b0c0b" strokeWidth="1.5" />
              <circle cx="160" cy="160" r="102" fill="none" stroke="#113b29" strokeWidth="2" />
              <circle cx="160" cy="160" r="56" fill="#113b29" fillOpacity="0.28" />
            </svg>

            <div className="relative flex flex-wrap items-start justify-between gap-5">
              <div>
                <p className="text-[11px] font-bold tracking-[0.28em] text-[#0b0c0b]/70 uppercase">
                  08 · Grand Convergence
                </p>
                <h2 className="font-serif-display mt-2.5 max-w-2xl text-3xl leading-[1.06] font-bold tracking-[-0.02em] sm:text-5xl">
                  Let&apos;s build something beyond the ordinary.
                </h2>
              </div>

              <button
                type="button"
                onClick={() => handleOpenBrief()}
                data-cursor="BOOK"
                className="maello-cta-shimmer inline-flex min-h-[48px] cursor-pointer items-center gap-2.5 rounded-full bg-[#0b0c0b] px-7 py-3 text-sm font-bold text-[#ddb653] shadow-xl transition-all hover:scale-105 hover:bg-[#141814]"
              >
                <MessageCircle className="h-4 w-4 text-[#17a967]" />
                Start a Brief
              </button>
            </div>

            <div className="relative mt-8 grid gap-3 text-sm font-semibold sm:grid-cols-2 lg:grid-cols-3">
              <a
                href="tel:8755939122"
                data-cursor="BOOK"
                className="flex min-h-[44px] items-center gap-2.5 rounded-xl bg-[#0b0c0b]/[0.08] px-4 py-2.5 transition-colors hover:bg-[#0b0c0b]/15"
              >
                <Phone className="h-4 w-4 shrink-0" />
                <span>8755939122</span>
              </a>
              <a
                href="mailto:maello.growth@gmail.com"
                data-cursor="BOOK"
                className="flex min-h-[44px] items-center gap-2.5 rounded-xl bg-[#0b0c0b]/[0.08] px-4 py-2.5 transition-colors hover:bg-[#0b0c0b]/15"
              >
                <Mail className="h-4 w-4 shrink-0" />
                <span className="truncate">maello.growth@gmail.com</span>
              </a>
              <a
                href="https://instagram.com/maello_growth"
                target="_blank"
                rel="noreferrer"
                data-cursor="EXPLORE"
                className="flex min-h-[44px] items-center gap-2.5 rounded-xl bg-[#0b0c0b]/[0.08] px-4 py-2.5 transition-colors hover:bg-[#0b0c0b]/15"
              >
                <AtSign className="h-4 w-4 shrink-0" />
                <span>@maello_growth</span>
                <ArrowUpRight className="ml-auto h-3.5 w-3.5 shrink-0" />
              </a>
            </div>

            <div className="relative mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#0b0c0b]/20 pt-5 text-xs font-semibold tracking-wide text-[#0b0c0b]/80">
              <span>Lavi Jurel · Founder, Maello · Full stack marketer</span>
              <div className="flex items-center gap-5">
                <button
                  type="button"
                  onClick={handleReplayIntro}
                  data-cursor="EXPLORE"
                  className="min-h-[36px] cursor-pointer underline decoration-[#0b0c0b]/40 underline-offset-4 hover:text-[#0b0c0b]"
                >
                  Planet Intro
                </button>
                <button
                  type="button"
                  onClick={() => smoothScrollTo(0)}
                  data-cursor="EXPLORE"
                  className="min-h-[36px] cursor-pointer underline decoration-[#0b0c0b]/40 underline-offset-4 hover:text-[#0b0c0b]"
                >
                  Replay Journey ↑
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

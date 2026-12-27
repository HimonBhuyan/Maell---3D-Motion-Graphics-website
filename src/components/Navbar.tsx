import { ArrowUpRight, Volume2, VolumeX } from 'lucide-react';
import { smoothScrollTo } from '../hooks/useLenis';
import type { SoundscapeController } from '../hooks/useSoundscape';
import type { ThemeController } from '../hooks/useTheme';
import { ThemeSelector } from './ThemeSelector';

interface NavbarProps {
  activeSection: string;
  soundscape: SoundscapeController;
  themeController: ThemeController;
  onOpenBrief: () => void;
}

const NAV_ITEMS = [
  { label: 'About', target: '#about', id: 'about' },
  { label: 'Services', target: '#services', id: 'services' },
  { label: 'Performance', target: '#performance', id: 'performance' },
  { label: 'Content & UGC', target: '#content', id: 'content' },
  { label: 'Process', target: '#process', id: 'process' },
  { label: 'Reviews', target: '#reviews', id: 'reviews' },
] as const;

/**
 * Clean sticky social media agency navigation bar with live gold scroll-progress hairline,
 * active section indicator, theme selector, and Start a Brief CTA.
 */
export function Navbar({ activeSection, soundscape, themeController, onOpenBrief }: NavbarProps) {
  return (
    <header className="maello-navbar fixed inset-x-0 top-0 z-40 border-b border-white/[0.08] bg-[#080a08]/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <button
          type="button"
          onClick={() => smoothScrollTo(0)}
          className="flex min-h-[40px] cursor-pointer items-center gap-2.5 rounded-lg px-1 text-left focus:outline-none focus-visible:ring-1 focus-visible:ring-[#ddb653]"
        >
          <span
            className="h-2.5 w-2.5 rounded-full bg-[#ddb653] shadow-[0_0_12px_rgba(221,182,83,0.75)]"
            aria-hidden="true"
          />
          <span className="font-serif-display text-xl font-bold tracking-tight text-[#f5f5f0]">
            Maello
          </span>
        </button>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-7 text-[11px] font-medium tracking-[0.18em] uppercase lg:flex"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.target}
                type="button"
                onClick={() => {
                  soundscape.playInteraction();
                  smoothScrollTo(item.target);
                }}
                className={`relative cursor-pointer py-2 transition-colors focus:outline-none focus-visible:text-[#ddb653] ${
                  isActive ? 'text-[#ddb653]' : 'text-[#9ca39c] hover:text-[#f5f5f0]'
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute bottom-0 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-[#ddb653] transition-all duration-300 ${
                    isActive ? 'scale-100 opacity-100' : 'scale-0 opacity-0'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2.5">
          {soundscape.hasAudioAssets && (
            <button
              type="button"
              onClick={soundscape.toggle}
              aria-label={
                soundscape.enabled ? 'Mute studio sound effects' : 'Enable studio sound effects'
              }
              title={soundscape.enabled ? 'Studio Foley: On' : 'Studio Foley: Muted'}
              className={`maello-theme-trigger inline-flex h-[38px] w-[38px] shrink-0 cursor-pointer items-center justify-center rounded-full border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ddb653] ${
                soundscape.enabled
                  ? 'border-[#ddb653]/65 bg-[#ddb653]/15 text-[#ddb653]'
                  : 'border-white/15 bg-white/[0.04] text-[#9ca39c] hover:border-[#ddb653]/45 hover:text-[#ddb653]'
              }`}
            >
              {soundscape.enabled ? (
                <Volume2 className="h-4 w-4" />
              ) : (
                <VolumeX className="h-4 w-4" />
              )}
            </button>
          )}

          <ThemeSelector
            controller={themeController}
            onSelect={() => soundscape.playInteraction()}
          />

          <button
            type="button"
            data-cursor="BRIEF"
            onClick={() => {
              soundscape.playInteraction();
              onOpenBrief();
            }}
            className="maello-cta-shimmer inline-flex min-h-[38px] shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-gradient-to-r from-[#ebd07a] to-[#d8ac42] px-3 py-2 text-[11px] font-bold tracking-wide text-[#0b0c0b] shadow-[0_0_24px_rgba(221,182,83,0.22)] transition-all hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ddb653] sm:px-4 sm:text-xs"
          >
            <span className="hidden sm:inline">Start a Brief</span>
            <span className="sm:hidden">Brief</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Live continuous golden scroll-progress hairline */}
      <div aria-hidden="true" className="h-[1.5px] w-full bg-white/[0.04]">
        <div
          className="h-full origin-left bg-gradient-to-r from-[#17a967] via-[#ddb653] to-[#f4df9b] transition-transform duration-75"
          style={{ transform: 'scaleX(var(--scroll-progress, 0))' }}
        />
      </div>
    </header>
  );
}

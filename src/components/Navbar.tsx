import { ArrowUpRight, Volume2, VolumeX } from 'lucide-react';
import { SCENE_CHAPTERS } from '../animations/scrollAnimations';
import { smoothScrollTo } from '../hooks/useLenis';
import type { SoundscapeController } from '../hooks/useSoundscape';
import type { ThemeController } from '../hooks/useTheme';
import { ThemeSelector } from './ThemeSelector';

interface NavbarProps {
  activeScene: number;
  soundscape: SoundscapeController;
  themeController: ThemeController;
  onOpenBrief: () => void;
}

const NAV_ITEMS = [
  { label: 'Who We Are', target: '#scene-02', index: 1 },
  { label: 'Services', target: '#scene-03', index: 2 },
  { label: 'Performance', target: '#scene-04', index: 3 },
  { label: 'Content', target: '#scene-05', index: 4 },
  { label: 'Process', target: '#scene-07', index: 6 },
  { label: 'Reviews', target: '#reviews', index: 7 },
];

/**
 * Sticky editorial navigation bar with live gold scroll-progress hairline,
 * active chapter dot indicator, optional soundscape toggle, and Start a Brief CTA.
 */
export function Navbar({ activeScene, soundscape, themeController, onOpenBrief }: NavbarProps) {
  const current = SCENE_CHAPTERS[activeScene] ?? SCENE_CHAPTERS[0];

  return (
    <header className="maello-navbar fixed inset-x-0 top-0 z-40 border-b border-white/[0.08] bg-[#080a08]/72 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <button
          type="button"
          onClick={() => smoothScrollTo(0)}
          data-cursor="EXPLORE"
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

        {/* Compact mobile chapter badge */}
        <span className="text-[11px] font-semibold tracking-[0.18em] text-[#ddb653] uppercase md:hidden">
          {current.num} / 08 · {current.label}
        </span>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-7 text-[11px] font-medium tracking-[0.2em] uppercase md:flex"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeScene === item.index;
            return (
              <button
                key={item.target}
                type="button"
                onClick={() => {
                  soundscape.playInteraction();
                  smoothScrollTo(item.target);
                }}
                data-cursor="EXPLORE"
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

        <div className="flex items-center gap-2 sm:gap-2.5">
          <ThemeSelector
            controller={themeController}
            onSelect={() => soundscape.playInteraction()}
          />

          <button
            type="button"
            onClick={soundscape.toggle}
            disabled={!soundscape.hasAudioAssets}
            title={
              soundscape.hasAudioAssets
                ? soundscape.enabled
                  ? 'Mute ambient soundscape'
                  : 'Enable ambient soundscape'
                : 'Ambient soundscape disabled (ready for licensed audio asset)'
            }
            aria-label={
              soundscape.hasAudioAssets
                ? soundscape.enabled
                  ? 'Mute ambient soundscape'
                  : 'Enable ambient soundscape'
                : 'Ambient soundscape standby'
            }
            className={`hidden h-9 w-9 items-center justify-center rounded-full border transition-colors sm:inline-flex ${
              soundscape.hasAudioAssets
                ? soundscape.enabled
                  ? 'cursor-pointer border-[#ddb653] bg-[#ddb653]/15 text-[#ddb653]'
                  : 'cursor-pointer border-white/15 text-[#9ca39c] hover:border-[#ddb653] hover:text-[#ddb653]'
                : 'cursor-not-allowed border-white/10 text-[#5d665d]'
            }`}
          >
            {soundscape.enabled ? (
              <Volume2 className="h-3.5 w-3.5" />
            ) : (
              <VolumeX className="h-3.5 w-3.5" />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              soundscape.playInteraction();
              onOpenBrief();
            }}
            data-cursor="BOOK"
            className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full bg-gradient-to-r from-[#ebd07a] to-[#d8ac42] px-4 py-2 text-xs font-bold tracking-wide text-[#0b0c0b] shadow-[0_0_24px_rgba(221,182,83,0.28)] transition-all hover:scale-105 hover:shadow-[0_0_32px_rgba(221,182,83,0.45)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ddb653]"
          >
            Start a Brief
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Live continuous golden scroll-progress hairline driven via CSS custom property */}
      <div aria-hidden="true" className="h-[1.5px] w-full bg-white/[0.04]">
        <div
          className="h-full origin-left bg-gradient-to-r from-[#17a967] via-[#ddb653] to-[#f4df9b] transition-transform duration-75"
          style={{ transform: 'scaleX(var(--scroll-progress, 0))' }}
        />
      </div>
    </header>
  );
}

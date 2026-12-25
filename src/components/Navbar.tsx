import { ArrowUpRight, Volume2, VolumeX } from 'lucide-react';
import { SCENE_CHAPTERS } from '../animations/scrollAnimations';
import { smoothScrollTo } from '../hooks/useLenis';
import type { SoundscapeController } from '../hooks/useSoundscape';

interface NavbarProps {
  activeScene: number;
  soundscape: SoundscapeController;
  onOpenBrief: () => void;
}

const NAV_ITEMS = [
  { label: 'Who We Are', target: '#scene-02', index: 1 },
  { label: 'Services', target: '#scene-03', index: 2 },
  { label: 'Performance', target: '#scene-04', index: 3 },
  { label: 'Content', target: '#scene-05', index: 4 },
  { label: 'Process', target: '#scene-07', index: 6 },
];

/**
 * Sticky editorial navigation bar synced to Lenis smooth scrolling, active 3D scene,
 * optional soundscape toggle, and the Start a Brief conversion drawer.
 */
export function Navbar({ activeScene, soundscape, onOpenBrief }: NavbarProps) {
  const current = SCENE_CHAPTERS[activeScene] ?? SCENE_CHAPTERS[0];

  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-white/10 bg-[#080a08]/70 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <button
          type="button"
          onClick={() => smoothScrollTo(0)}
          data-cursor="EXPLORE"
          className="flex min-h-[40px] cursor-pointer items-center gap-2.5 rounded-lg px-1 text-left focus:outline-none focus-visible:ring-1 focus-visible:ring-[#ddb653]"
        >
          <span className="h-2.5 w-2.5 rounded-full bg-[#ddb653]" aria-hidden="true" />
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
          className="hidden items-center gap-7 text-xs font-medium tracking-[0.18em] uppercase md:flex"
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
                className={`cursor-pointer py-2 transition-colors ${
                  isActive ? 'text-[#ddb653]' : 'text-[#9ca39c] hover:text-[#f5f5f0]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5">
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
            className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full bg-[#ddb653] px-4 py-2 text-xs font-semibold tracking-wide text-[#0b0c0b] transition-transform hover:scale-105"
          >
            Start a Brief
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </header>
  );
}

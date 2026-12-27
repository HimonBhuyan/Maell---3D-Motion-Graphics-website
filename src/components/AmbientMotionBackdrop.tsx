import { THEME_PRESETS } from '../hooks/useTheme';
import type { ThemeId } from '../hooks/useTheme';

interface AmbientMotionBackdropProps {
  activeScene: number;
  theme: ThemeId;
}

const AMBIENT_STARS = Array.from({ length: 42 }, (_, i) => ({
  x: ((i * 29 + 13) % 96) + 2,
  y: ((i * 47 + 5) % 94) + 3,
  size: i % 6 === 0 ? 2.5 : 1.5,
  delay: ((i * 11) % 50) / 10,
}));

/**
 * Pure 2D + CSS 3D atmospheric cosmic backdrop synced to active scroll chapter
 * and selected theme — replaces heavy WebGL with silky 120 FPS composited layers.
 */
export function AmbientMotionBackdrop({ activeScene, theme }: AmbientMotionBackdropProps) {
  const preset = THEME_PRESETS[theme] ?? THEME_PRESETS.obsidian;
  const stopHex = preset.atmosphereStops[Math.min(7, Math.max(0, activeScene))] ?? preset.swatchBg;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden transition-colors duration-1000 ease-out"
      style={{ backgroundColor: stopHex }}
    >
      {/* Dynamic Dual-Orb Atmospheric Aurora */}
      <div
        className="absolute -top-32 right-[-8%] h-[620px] w-[620px] rounded-full opacity-35 blur-[130px] transition-all duration-1000 ease-out"
        style={{
          background: `radial-gradient(circle, ${preset.swatchPrimary} 0%, transparent 70%)`,
          transform: `translate3d(${activeScene % 2 === 0 ? '0px' : '-48vw'}, ${(activeScene * 18) % 90}px, 0)`,
        }}
      />
      <div
        className="absolute -bottom-40 left-[-10%] h-[580px] w-[580px] rounded-full opacity-30 blur-[140px] transition-all duration-1000 ease-out"
        style={{
          background: `radial-gradient(circle, ${preset.swatchSecondary} 0%, transparent 70%)`,
          transform: `translate3d(${activeScene % 2 === 0 ? '0px' : '46vw'}, ${-((activeScene * 16) % 80)}px, 0)`,
        }}
      />

      {/* Subtle Perspective Architectural Horizon Grid */}
      <div
        className="absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage: `linear-gradient(${preset.swatchPrimary} 1px, transparent 1px), linear-gradient(90deg, ${preset.swatchPrimary} 1px, transparent 1px)`,
          backgroundSize: '84px 84px',
          maskImage: 'radial-gradient(ellipse at 50% 45%, black 22%, transparent 78%)',
          WebkitMaskImage: 'radial-gradient(ellipse at 50% 45%, black 22%, transparent 78%)',
        }}
      />

      {/* Fine Twinkling Star Dust Layer */}
      {!preset.isLight && (
        <div className="absolute inset-0">
          {AMBIENT_STARS.map((st, idx) => (
            <span
              key={idx}
              className="maello-twinkle absolute rounded-full"
              style={{
                left: `${st.x}%`,
                top: `${st.y}%`,
                width: `${st.size}px`,
                height: `${st.size}px`,
                backgroundColor: idx % 3 === 0 ? preset.swatchPrimary : '#f5f5f0',
                animationDelay: `${st.delay}s`,
              }}
            />
          ))}
        </div>
      )}

      {/* Subtle Editorial Vignette (softened in Ivory daylight mode) */}
      <div
        className="absolute inset-0"
        style={{
          background: preset.isLight
            ? 'radial-gradient(circle at 50% 45%, transparent 55%, rgba(17,22,19,0.08) 100%)'
            : 'radial-gradient(circle at 50% 45%, transparent 45%, rgba(4,6,4,0.68) 100%)',
        }}
      />
    </div>
  );
}

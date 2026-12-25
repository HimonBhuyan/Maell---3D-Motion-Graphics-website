import { useProgress } from '@react-three/drei';

/**
 * Branded Maello loading overlay while 3D environment assets initialize.
 */
export function Loader() {
  const { active, progress } = useProgress();

  if (!active) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0b0c0b]/95 backdrop-blur-md"
    >
      <div className="flex items-center gap-2.5">
        <span className="h-3 w-3 animate-pulse rounded-full bg-[#ddb653]" />
        <span className="font-serif-display text-2xl font-bold text-[#f5f5f0]">Maello</span>
      </div>
      <p className="mt-4 text-xs font-medium tracking-[0.25em] text-[#ddb653] uppercase">
        Loading Experience {Math.round(progress)}%
      </p>
    </div>
  );
}

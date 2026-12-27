import { useEffect, useState } from 'react';
import type { RefObject } from 'react';

export const AGENCY_SECTIONS = [
  { id: 'hero', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'services', label: 'Services' },
  { id: 'performance', label: 'Performance' },
  { id: 'content', label: 'Content & UGC' },
  { id: 'build', label: 'Build & Design' },
  { id: 'process', label: 'Process' },
  { id: 'reviews', label: 'Reviews' },
  { id: 'contact', label: 'Contact' },
] as const;

function getInitialReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Tracks page scroll progress (`--scroll-progress` CSS variable for the navbar hairline),
 * the active visible agency section for nav highlighting, and `prefers-reduced-motion`.
 */
export function useScrollProgress(containerRef: RefObject<HTMLElement | null>): {
  activeSection: string;
  reducedMotion: boolean;
} {
  const [activeSection, setActiveSection] = useState<string>('hero');
  const [reducedMotion, setReducedMotion] = useState<boolean>(getInitialReducedMotion);

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!mq) return;

    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    const updateProgress = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      document.documentElement.style.setProperty('--scroll-progress', progress.toFixed(4));

      const focusLine = window.scrollY + window.innerHeight * 0.36;
      let current: string = AGENCY_SECTIONS[0].id;
      for (const sec of AGENCY_SECTIONS) {
        const el = document.getElementById(sec.id);
        if (el && el.offsetTop <= focusLine) {
          current = sec.id;
        }
      }
      setActiveSection(current);
    };

    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress, { passive: true });

    return () => {
      window.removeEventListener('scroll', updateProgress);
      window.removeEventListener('resize', updateProgress);
    };
  }, [containerRef]);

  return { activeSection, reducedMotion };
}

import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

let activeLenis: Lenis | null = null;

/**
 * Smoothly scrolls to a CSS selector or normalized document progress [0..1] via Lenis,
 * falling back to immediate/native scrolling when prefers-reduced-motion is enabled.
 */
export function smoothScrollTo(target: string | number): void {
  const reduceMotion =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  if (!activeLenis || reduceMotion) {
    const behavior: ScrollBehavior = reduceMotion ? 'auto' : 'smooth';
    if (typeof target === 'string') {
      document.querySelector(target)?.scrollIntoView({ behavior });
    } else {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      window.scrollTo({ top: target * Math.max(0, maxScroll), behavior });
    }
    return;
  }

  if (typeof target === 'number') {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    activeLenis.scrollTo(target * Math.max(0, maxScroll), { duration: 1.5 });
  } else {
    activeLenis.scrollTo(target, { duration: 1.35 });
  }
}

/**
 * Initializes Lenis smooth scrolling synchronized with GSAP's ticker and ScrollTrigger.
 * Automatically disables smooth-scroll hijacking when reduced-motion is preferred.
 */
export function useLenis(): void {
  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (mq?.matches) {
      const onNativeScroll = () => ScrollTrigger.update();
      window.addEventListener('scroll', onNativeScroll, { passive: true });
      return () => window.removeEventListener('scroll', onNativeScroll);
    }

    const lenis = new Lenis({
      duration: 1.25,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      syncTouch: false,
    });

    activeLenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);

    const update = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(update);
      lenis.destroy();
      if (activeLenis === lenis) {
        activeLenis = null;
      }
    };
  }, []);
}

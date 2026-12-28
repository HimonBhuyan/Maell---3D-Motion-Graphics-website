import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { scrollMotionState } from '../animations/storyStageStore';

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
 * Initializes Lenis smooth scrolling synchronized with GSAP's ticker and ScrollTrigger,
 * streaming live smoothed scroll velocity into scrollMotionState for 3D physics inertia.
 */
export function useLenis(): void {
  useEffect(() => {
    scrollMotionState.lastScrollY = window.scrollY;
    ScrollTrigger.config({ ignoreMobileResize: true });

    const onNativeScroll = () => {
      ScrollTrigger.update();
    };
    const onOrientation = () => {
      window.setTimeout(() => ScrollTrigger.refresh(), 220);
    };

    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (mq?.matches) {
      const onReducedScroll = () => {
        scrollMotionState.velocity = 0;
        scrollMotionState.smoothVelocity = 0;
        ScrollTrigger.update();
      };
      window.addEventListener('scroll', onReducedScroll, { passive: true });
      return () => window.removeEventListener('scroll', onReducedScroll);
    }

    const lenis = new Lenis({
      duration: 1.25,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      syncTouch: false,
    });

    activeLenis = lenis;
    lenis.on('scroll', (instance) => {
      scrollMotionState.velocity = instance.velocity;
      ScrollTrigger.update();
    });

    // Ensure native touch scrolling (when syncTouch is false) always drives GSAP ScrollTrigger live
    window.addEventListener('scroll', onNativeScroll, { passive: true });
    window.addEventListener('orientationchange', onOrientation);

    if (document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        ScrollTrigger.refresh();
      });
    }

    const update = (time: number) => {
      lenis.raf(time * 1000);

      // Capture native touch scroll velocity when syncTouch is false
      const curY = window.scrollY;
      const deltaY = curY - scrollMotionState.lastScrollY;
      scrollMotionState.lastScrollY = curY;

      const rawVel =
        Math.abs(lenis.velocity) > 0.05 ? lenis.velocity : Math.max(-45, Math.min(45, deltaY));
      scrollMotionState.velocity = rawVel;
      scrollMotionState.smoothVelocity += (rawVel - scrollMotionState.smoothVelocity) * 0.14;
      if (Math.abs(scrollMotionState.smoothVelocity) < 0.01) {
        scrollMotionState.smoothVelocity = 0;
      }
    };

    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(update);
      window.removeEventListener('scroll', onNativeScroll);
      window.removeEventListener('orientationchange', onOrientation);
      lenis.destroy();
      if (activeLenis === lenis) {
        activeLenis = null;
      }
    };
  }, []);
}

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export interface KineticLine {
  text: string;
  accentText?: string;
}

interface KineticHeadingProps {
  as?: 'h1' | 'h2';
  lines: KineticLine[];
  className?: string;
  immediate?: boolean;
  noScrollHide?: boolean;
}

/**
 * Editorial masked split-line typography synchronized with camera arrival via ScrollTrigger.
 * Preserves Playfair Display & italic gold accents while respecting prefers-reduced-motion.
 */
export function KineticHeading({
  as = 'h2',
  lines,
  className = '',
  immediate = false,
  noScrollHide = false,
}: KineticHeadingProps) {
  const containerRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || noScrollHide) return;

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    const ctx = gsap.context(() => {
      const targets = el.querySelectorAll('[data-kinetic-line]');
      if (immediate) {
        gsap.fromTo(
          targets,
          { yPercent: 108, opacity: 0, scale: 0.98 },
          {
            yPercent: 0,
            opacity: 1,
            scale: 1,
            duration: 1.0,
            stagger: 0.14,
            delay: 0.35,
            ease: 'power3.out',
            clearProps: 'transform',
          }
        );
      } else {
        gsap.fromTo(
          targets,
          { yPercent: 108, opacity: 0, scale: 0.97 },
          {
            yPercent: 0,
            opacity: 1,
            scale: 1,
            duration: 0.95,
            stagger: 0.12,
            ease: 'power3.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: el,
              start: 'top 94%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      }
    }, el);

    return () => ctx.revert();
  }, [immediate, noScrollHide]);

  const Tag = as;

  return (
    <Tag ref={containerRef} className={`font-serif-display ${className}`}>
      {lines.map((line, idx) => (
        <span key={idx} className="block overflow-hidden pb-1">
          <span data-kinetic-line className="inline-block will-change-transform">
            {line.text}
            {line.accentText && (
              <>
                {line.text ? ' ' : ''}
                <span className="text-[#ddb653] italic">{line.accentText}</span>
              </>
            )}
          </span>
        </span>
      ))}
    </Tag>
  );
}

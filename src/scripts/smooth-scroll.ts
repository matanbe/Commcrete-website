import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

/** Lenis smooth scroll, synced with GSAP ScrollTrigger (same settings as the Webflow embed). */
export function initSmoothScroll() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return null;

  const lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 0.7 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);

  // Same data attributes as the original embed
  document.querySelectorAll('[data-lenis-start]').forEach((el) => el.addEventListener('click', () => lenis.start()));
  document.querySelectorAll('[data-lenis-stop]').forEach((el) => el.addEventListener('click', () => lenis.stop()));

  // Smooth anchor links (#Contact etc.)
  document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]:not([href="#"])').forEach((a) =>
    a.addEventListener('click', (e) => {
      const target = document.querySelector(a.hash);
      if (target) { e.preventDefault(); lenis.scrollTo(target as HTMLElement); }
    })
  );
  return lenis;
}

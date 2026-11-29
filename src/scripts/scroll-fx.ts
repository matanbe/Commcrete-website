import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Scroll-linked effects that were Webflow IX2 "while scrolling in view" interactions.
 * Uses data attributes so any new page can opt in without JS changes.
 */
export function initScrollFx() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // a-48 "Intro-scroll 3": image grows 0.85 → 1, orange strip draws in
  document.querySelectorAll<HTMLElement>('[data-fx="grow"]').forEach((el) => {
    const strip = el.querySelector('.orange-strip');
    const tl = gsap.timeline({
      scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: 0.5 },
    });
    tl.fromTo(el, { scale: 0.85 }, { scale: 1, ease: 'none', duration: 0.42 }, 0.09);
    if (strip) {
      gsap.set(strip, { transformOrigin: 'left center' });
      tl.fromTo(strip, { scaleX: 0 }, { scaleX: 1, ease: 'none', duration: 0.1 }, 0.41);
    }
    tl.set({}, {}, 1); // pad timeline to 100% of the scroll range
  });

  // a-54 "map": rotate 0 → 360° while in view
  document.querySelectorAll<HTMLElement>('[data-fx="rotate"]').forEach((el) => {
    gsap.fromTo(el, { rotate: 0 }, {
      rotate: 360, ease: 'none',
      scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: 0.5 },
    });
  });
}

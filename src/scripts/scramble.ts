import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin';

gsap.registerPlugin(ScrollTrigger, SplitText, ScrambleTextPlugin);

/**
 * Port of the "scramble" custom code embed.
 * Same API: data-scramble="load" | "scroll", data-scramble-alt,
 * data-scramble-hover="link" + data-scramble-hover="target".
 */
export function initScramble() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  document.querySelectorAll<HTMLElement>('[data-scramble="load"]').forEach((el) => {
    const split = new SplitText(el, { type: 'words', wordsClass: 'word' });
    gsap.to(split.words, {
      duration: 1.5,
      stagger: 0.01,
      scrambleText: { text: '{original}', chars: 'upperCase', speed: 0.5 },
      onComplete: () => split.revert(),
    });
  });

  document.querySelectorAll<HTMLElement>('[data-scramble="scroll"]').forEach((el) => {
    const split = new SplitText(el, { type: 'words', wordsClass: 'word' });
    gsap.to(split.words, {
      duration: 1,
      stagger: 0.015,
      scrambleText: {
        text: '{original}',
        chars: el.hasAttribute('data-scramble-alt') ? '▯|' : 'upperCase',
        speed: 0.5,
      },
      scrollTrigger: { trigger: el, start: 'top bottom', once: true },
      onComplete: () => split.revert(),
    });
  });

  document.querySelectorAll<HTMLElement>('[data-scramble-hover="link"]').forEach((link) => {
    const el = link.querySelector<HTMLElement>('[data-scramble-hover="target"]');
    if (!el) return;
    const original = el.textContent ?? '';
    const hoverText = el.dataset.scrambleText ?? original;
    link.addEventListener('mouseenter', () =>
      gsap.to(el, { duration: 1, scrambleText: { text: hoverText, chars: '◊▯∆|' } })
    );
    link.addEventListener('mouseleave', () =>
      gsap.to(el, { duration: 0.6, scrambleText: { text: original, speed: 2, chars: '◊▯∆' } })
    );
  });
}

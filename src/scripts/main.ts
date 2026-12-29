import { initSmoothScroll } from './smooth-scroll';
import { initScramble } from './scramble';
import { initScrollFx } from './scroll-fx';
import { initRive } from './rive';
import { initLottie } from './lottie';

initSmoothScroll();
initScramble();
initScrollFx();
initRive();
initLottie();

// links that leave the site open in a new tab (mailto/tel and same-site links stay as they are)
document.querySelectorAll<HTMLAnchorElement>('a[href^="http"]').forEach((a) => {
  if (a.host === location.host || a.target) return;
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
});

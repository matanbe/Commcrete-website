/** Lazy-loads lottie-web only when a [data-lottie] element approaches the viewport. */
export function initLottie() {
  const els = document.querySelectorAll<HTMLElement>('[data-lottie]');
  if (!els.length) return;

  const io = new IntersectionObserver(async (entries) => {
    const visible = entries.filter((e) => e.isIntersecting);
    if (!visible.length) return;
    const lottie = (await import('lottie-web/build/player/lottie_light')).default;
    visible.forEach(({ target }) => {
      io.unobserve(target);
      const el = target as HTMLElement;
      const hover = el.dataset.lottieTrigger === 'hover';
      const anim = lottie.loadAnimation({
        container: el,
        renderer: 'svg',
        path: el.dataset.lottie!,
        loop: el.hasAttribute('data-lottie-loop'),
        autoplay: !hover,
        rendererSettings: { preserveAspectRatio: el.dataset.lottieAlign ?? 'xMidYMid meet' },
      });
      if (el.dataset.lottieSpeed) anim.setSpeed(+el.dataset.lottieSpeed);
      // swap the static poster for the live SVG once its first frame is drawn
      const poster = el.querySelector('.lottie-poster');
      if (poster) anim.addEventListener('DOMLoaded', () => requestAnimationFrame(() => poster.remove()));
      if (hover) {
        // IX2 a-25/a-26 & a-27/a-28: play on hover, rewind on leave
        const host = el.closest<HTMLElement>('[data-lottie-hover]') ?? el;
        host.addEventListener('mouseenter', () => { anim.setDirection(1); anim.play(); });
        host.addEventListener('mouseleave', () => { anim.setDirection(-1); anim.play(); });
      }
    });
  }, { rootMargin: '200px' });

  els.forEach((el) => io.observe(el));
}

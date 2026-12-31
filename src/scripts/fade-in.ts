// [data-fi] elements (resource lists: news, blog, FAQ) fade in one after another, top to bottom, as they come into view.
// Hidden by CSS under html.trim-on (set inline in <head>, skipped for reduced motion).
export function initFadeIn() {
  if (!document.documentElement.classList.contains('trim-on')) return;
  const els = [...document.querySelectorAll<HTMLElement>('[data-fi]')];
  if (!els.length) return;
  let first = true;
  const io = new IntersectionObserver((entries) => {
    const shown = entries.filter((e) => e.isIntersecting).map((e) => e.target as HTMLElement)
      .sort((a, b) => els.indexOf(a) - els.indexOf(b));
    const lead = first ? 0.45 : 0; // first batch waits for the page title
    first = false;
    shown.forEach((el, i) => {
      io.unobserve(el);
      el.style.transitionDelay = `${lead + i * 0.08}s`;
      el.classList.add('fi-on');
    });
  }, { rootMargin: '0px 0px -5% 0px' });
  els.forEach((el) => io.observe(el));
}

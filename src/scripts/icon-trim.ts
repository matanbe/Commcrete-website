// Line icons (svg[data-trim]) draw themselves in with a trim path when they scroll into view:
// stroke by stroke at an even speed, white lines first, then the orange part.
// html.trim-on is set inline in <head> (skipped for reduced motion); until drawn, the paths are hidden by CSS.
const BASE = 1.7; // seconds for the white lines
const ACC = 0.8; // seconds for the orange part
const OVERLAP = 0.2; // orange starts this much before the white ends

function draw(svg: SVGSVGElement, delay: number) {
  const paths = [...svg.querySelectorAll<SVGPathElement>('path')];
  const groups = [paths.filter((p) => !p.classList.contains('acc')), paths.filter((p) => p.classList.contains('acc'))];
  let start = delay;
  groups.forEach((group, gi) => {
    if (!group.length) return;
    const total = gi ? ACC : BASE;
    const lens = group.map((p) => Math.max(p.getTotalLength(), 0.05));
    const sum = lens.reduce((a, b) => a + b, 0);
    let t = start;
    group.forEach((p, i) => {
      const L = lens[i], dur = (L / sum) * total;
      p.style.strokeDasharray = `${L} ${L + 2}`;
      p.animate(
        [{ strokeDashoffset: L + 0.01, opacity: 0 }, { strokeDashoffset: L, opacity: 1, offset: 0.001 }, { strokeDashoffset: 0, opacity: 1 }],
        { duration: Math.max(dur, 0.02) * 1000, delay: t * 1000, fill: 'both', easing: 'linear' },
      );
      t += dur;
    });
    start = t - OVERLAP;
  });
  svg.classList.add('is-drawn');
  setTimeout(() => {
    paths.forEach((p) => { p.getAnimations().forEach((a) => a.cancel()); p.style.strokeDasharray = ''; });
    svg.classList.add('is-done');
  }, (start + OVERLAP + 0.1) * 1000);
}

export function initIconTrim() {
  (window as any).__trim = 1;
  if (!document.documentElement.classList.contains('trim-on')) return;
  const io = new IntersectionObserver((entries) => {
    entries.filter((e) => e.isIntersecting).forEach((e, i) => {
      io.unobserve(e.target);
      draw(e.target as SVGSVGElement, i * 0.15);
    });
  }, { threshold: 0.6, rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('svg[data-trim]').forEach((el) => io.observe(el));
}

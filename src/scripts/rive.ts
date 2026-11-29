/** Lazy-loads Rive only when a [data-rive] element approaches the viewport. */
export function initRive() {
  const els = document.querySelectorAll<HTMLElement>('[data-rive]');
  if (!els.length) return;

  const io = new IntersectionObserver(async (entries) => {
    const visible = entries.filter((e) => e.isIntersecting);
    if (!visible.length) return;
    const [{ Rive, Layout, Fit, Alignment, RuntimeLoader }, { default: wasmUrl }] = await Promise.all([
      import('@rive-app/canvas'),
      // Self-host the runtime instead of fetching it from unpkg
      import('@rive-app/canvas/rive.wasm?url'),
    ]);
    RuntimeLoader.setWasmUrl(wasmUrl);
    visible.forEach(({ target }) => {
      io.unobserve(target);
      const el = target as HTMLElement;
      const canvas = el.querySelector('canvas')!;
      const r = new Rive({
        src: el.dataset.rive!,
        canvas,
        artboard: el.dataset.riveArtboard,
        stateMachines: el.dataset.riveStateMachine,
        autoplay: true,
        layout: new Layout({ fit: Fit.Contain, alignment: Alignment.Center }),
        onLoad: () => r.resizeDrawingSurfaceToCanvas(),
      });
      addEventListener('resize', () => r.resizeDrawingSurfaceToCanvas());
    });
  }, { rootMargin: '200px' });

  els.forEach((el) => io.observe(el));
}

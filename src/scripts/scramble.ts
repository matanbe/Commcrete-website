import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin';

gsap.registerPlugin(ScrollTrigger, SplitText, ScrambleTextPlugin);

/**
 * Text reveal, "by line" (lab/text version E):
 * every line resolves at the same time, each a beat after the one above; letters scramble in orange
 * (same case as the real letter, fixed width, so nothing jumps) and settle into the text colour, left to right.
 *
 * Headings only; body text uses lineReveal below. Runs on every text block in main + footer (headings, paragraphs, list items…) as it enters the screen;
 * blocks entering together play one after another. Opt out with data-no-scramble.
 * data-scramble-hover="link" + data-scramble-hover="target": hover swap, unchanged.
 */
const LOWER = 'abcdefghijklmnopqrstuvwxyz', UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', DIGITS = '0123456789';
const pick = (s: string) => s[(Math.random() * s.length) | 0];
const noise = (ch: string) => (/[A-Z]/.test(ch) ? pick(UPPER) : /\d/.test(ch) ? pick(DIGITS) : pick(LOWER));

const LEAD = 0.35;   // a letter scrambles this long before it settles
const LINE_GAP = 0.12;

export function reveal(el: HTMLElement, { stagger, delay = 0 }: { stagger: number; delay?: number }) {
  const split = new SplitText(el, { type: 'lines,words,chars', linesClass: 'sx-l', wordsClass: 'sx-w', charsClass: 'sx-c' });
  const chars = split.chars as HTMLElement[];
  const lines = split.lines as HTMLElement[];
  const orig = chars.map((c) => c.textContent ?? '');
  chars.forEach((c) => { c.style.width = `${c.getBoundingClientRect().width}px`; });
  el.style.visibility = 'hidden'; // letters switch themselves back on as they start

  const lineOf = chars.map((c) => lines.findIndex((l) => l.contains(c)));
  const firstInLine = lines.map((_, li) => lineOf.indexOf(li));
  const settleAt = chars.map((_, i) => delay + lineOf[i] * LINE_GAP + (i - firstInLine[lineOf[i]]) * stagger);
  const startAt = settleAt.map((t) => Math.max(delay, t - LEAD));
  const state = chars.map(() => 0); // 0 hidden · 1 scrambling · 2 settled

  {
    const t0 = performance.now() / 1000;
    let last = -1;
    const tick = () => {
      const t = performance.now() / 1000 - t0;
      const swap = t - last > 0.05; if (swap) last = t;
      let done = true;
      for (let i = 0; i < chars.length; i++) {
        if (state[i] === 2) continue;
        const c = chars[i];
        if (t >= settleAt[i] || /\s/.test(orig[i])) {
          c.textContent = orig[i]; c.classList.remove('sx-on'); c.style.visibility = 'visible'; state[i] = 2;
        } else if (t >= startAt[i]) {
          done = false;
          if (state[i] === 0) { c.style.visibility = 'visible'; c.classList.add('sx-on'); state[i] = 1; }
          if (swap) c.textContent = noise(orig[i]);
        } else done = false;
      }
      if (done) cancel();
    };
    const cancel = () => { gsap.ticker.remove(tick); split.revert(); el.style.visibility = ''; };
    gsap.ticker.add(tick);
    return cancel; // stops it and puts the plain text back
  }
}

/**
 * Body text reveal (lab/text version L1): each line slides up from behind a mask and is wiped in from the left,
 * the text orange at the front of the wipe and cooling to its own colour behind it. A beat between lines.
 */
export function lineReveal(el: HTMLElement, delay = 0) {
  const cs = getComputedStyle(el);
  const color = cs.color;
  const align = cs.textAlign;
  const split = new SplitText(el, { type: 'lines', mask: 'lines', linesClass: 'lx-l' });
  const lines = split.lines as HTMLElement[];
  lines.forEach((l) => {
    l.style.width = 'fit-content'; // the wipe runs over the text, not the empty end of the line
    if (align === 'center') l.style.marginInline = 'auto';
    else if (align === 'right' || align === 'end') l.style.marginLeft = 'auto';
    l.style.backgroundImage = `linear-gradient(90deg, ${color} calc(var(--g) - 35%), var(--orange) var(--g))`;
  });
  gsap.set(lines, { yPercent: 60, clipPath: 'inset(0 100% 0 0)', '--g': '0%' });
  const tl = gsap.timeline({ delay, onComplete: () => split.revert() });
  lines.forEach((l, i) => {
    tl.to(l, { yPercent: 0, clipPath: 'inset(0 0% 0 0)', duration: 1.1, ease: 'power3.out' }, i * 0.12)
      .to(l, { '--g': '130%', duration: 1.5, ease: 'power2.out' }, i * 0.12);
  });
  return () => { tl.kill(); split.revert(); }; // stops it and puts the plain text back
}

export function initScramble() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { document.documentElement.classList.remove('sx-wait'); return; }

  // every text block in the page: headings, paragraphs, list items… (nav, buttons, forms excluded).
  // A block holding media (icon, image) isn't scrambled itself; the text blocks inside it are.
  const SEL = ':is(h1,h2,h3,h4,h5,h6,p,li,blockquote,dt,dd,figcaption,td,th,[data-scramble],[data-sx])';
  const SKIP = 'nav, header, button, .button, form, label, select, [role="tab"], [data-no-scramble], .menu-wrap, .marquee';
  const MEDIA = 'img, svg, video, canvas, input, button, picture, iframe, [data-lottie], [data-rive], [data-model3d], [data-device3d], [data-sw3d], [data-spin3d], [data-model]'; // slots that scripts fill in later count as media too
  const visible = (el: HTMLElement) => el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
  document.documentElement.classList.remove('sx-wait'); // head script hid page text until now; targets are re-hidden below in the same frame
  const cands = new Set([...document.querySelectorAll<HTMLElement>(`main ${SEL}, footer ${SEL}`)].filter((el) =>
    !el.closest(SKIP) && !el.querySelector(MEDIA) && (el.textContent ?? '').trim().length > 0 && visible(el)
  ));
  const targets = [...cands].filter((el) => { // only the outermost block (no li inside li, p inside blockquote…)
    for (let a = el.parentElement; a; a = a.parentElement) if (cands.has(a)) return false;
    return true;
  });
  targets.forEach((el) => (el.style.visibility = 'hidden')); // hidden right away so the final text never flashes first

  const big = (el: HTMLElement) => el.matches('h1,h2,h3,[data-scramble]');
  // headings: orange scramble (E) · body text: line rise + orange-front wipe (L1)
  const play = (el: HTMLElement, delay: number) => {
    el.style.visibility = '';
    if (big(el)) reveal(el, { stagger: 0.03, delay }); else lineReveal(el, delay);
  };

  // [data-stagger] lists: items rise in one after another, the text in each scrambles as it lands.
  // Icons stay put (they draw themselves in with a trim path, scripts/icon-trim.ts).
  const groups = [...document.querySelectorAll<HTMLElement>('main [data-stagger]')];
  const inGroup = new Set<HTMLElement>();
  const plans = groups.map((g) => {
    const items = [...g.children] as HTMLElement[];
    const parts = items.map((it) => [...it.children].filter((c) => !c.matches('.icon-wrap, .ico, [data-trim]')) as HTMLElement[]);
    const texts = items.map((it) => targets.filter((t) => it.contains(t)));
    texts.flat().forEach((t) => inGroup.add(t));
    gsap.set(parts.flat(), { autoAlpha: 0, y: 40 });
    return { g, items, parts, texts };
  });

  document.fonts.ready.then(() => {
    plans.forEach(({ g, items, parts, texts }) => {
      ScrollTrigger.create({
        trigger: g, start: 'top 85%', once: true,
        onEnter: () => items.forEach((it, i) => {
          const d = i * 0.15;
          gsap.to(parts[i], { autoAlpha: 1, y: 0, duration: 0.9, delay: d, ease: 'power3.out' });
          texts[i].forEach((t, k) => play(t, d + 0.2 + k * 0.1));
        }),
      });
    });

    // other blocks that enter the screen together go one after the other
    let batch = 0, frame = -1;
    targets.filter((el) => !inGroup.has(el)).forEach((el) => {
      ScrollTrigger.create({
        trigger: el, start: 'top 92%', once: true,
        onEnter: () => {
          const f = gsap.ticker.frame; if (f !== frame) { frame = f; batch = 0; }
          play(el, Math.min(batch++ * 0.08, 0.6));
        },
      });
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

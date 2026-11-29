# Commcrete — Astro rebuild (homepage test)

Rebuild of https://www.commcrete.com homepage from the live Webflow site into Astro.

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # static output in /dist
```

Pages: `/` (homepage), `/demo` (new page assembled from existing components), `/resources/blog` + post template (CMS pattern).

## Structure

```
src/
  data/          site.ts (nav, footer, CDN helper) · home.ts (all homepage copy & media)
  layouts/       BaseLayout.astro — head, Nav, Footer, global scripts
  components/
    ui/          Button · BgVideo · Rive · Lottie
    home/        one component per homepage section
    Nav.astro / Footer.astro
  scripts/       smooth-scroll (Lenis) · scramble (GSAP SplitText+ScrambleText) · scroll-fx · rive · lottie
  styles/        global.css — tokens + base only; section styles live in their components
  content/       blog / news / faq collections (schemas + placeholders)
```

**Add a page:** create `src/pages/<name>.astro`, wrap in `BaseLayout`, drop in components. See `src/pages/demo.astro`.

**Animations via attributes** (no JS edits needed on new pages):
- `data-scramble="load" | "scroll"` — scramble text reveal
- `data-fx="grow"` — scale-in + orange strip on scroll
- `data-fx="rotate"` — rotate while in view
- `<Rive>` / `<Lottie>` components lazy-load their runtime only when on screen

## What was removed vs. Webflow

| Webflow | Astro |
|---|---|
| webflow.css + normalize + Client-First starter: 143 KB CSS, 1,443 rules | ~30 KB CSS total (≈6 KB gzipped), only rules in use |
| 31 Client-First variables (incl. `<deleted|variable-…>` leftovers) | 8 brand tokens |
| jQuery 3.5 + 6 webflow.js chunks | none |
| GSAP loaded **twice** (Webflow 3.15 + jsDelivr 3.12.7) | one GSAP from npm |
| SplitText/ScrambleText as `.txt` uploads + split-type from unpkg | official GSAP plugins (npm) |
| 25 IX2 interactions | hovers → CSS; 2 scroll effects → ScrollTrigger |
| w-dropdown / w-tabs / w-lightbox / w-background-video | small accessible vanilla components |
| Hidden "Products" mega-dropdown, hidden past-events & app-image blocks | dropped (were `display:none`) |
| Lottie logo rendered with 2 × 1.1 MB base64 PNGs inside SVG | same Lottie, loaded lazily |
| 33 script requests on homepage | 1 bundle (+ Rive/Lottie on demand) |

## Still TODO before going live

- **Media hosting:** images, videos, `.riv`, `.json`, PDF still load from Webflow's CDN (`CDN` in `src/data/site.ts`). Download them into `public/media/` and change `CDN` to `/media`.
- **Third-party:** GTM, HubSpot (forms/chat/cookie banner), Intellimize, Finsweet cookie consent were not ported. Add in `BaseLayout.astro` `<head>`.
- **Other pages:** only the homepage was rebuilt. Products, About, Contact (HubSpot form), Satlink Master, News/Blog/FAQ lists, legal pages remain.
- **CMS:** collections have schemas + placeholder entries. For Storyblok, swap the `glob` loaders in `src/content.config.ts`.
- **Visual QA:** layout was checked in a headless browser without the CDN assets; do a side-by-side pass with real media.

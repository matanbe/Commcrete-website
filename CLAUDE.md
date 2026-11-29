# Commcrete — Astro rebuild

Migration of the client's Webflow site (https://www.commcrete.com) to Astro.
Later stack: Storyblok (CMS) · GitHub · Vercel. Owner: Matan (Streetlight studio, designer).

## Working with Matan
- Reply in Hebrew, short, bullets. No narration of reasoning — give results.
- Any terminal command he must run → exact command in a copy-ready code block.
- He iterates visually: make the change, run/verify, report in 1–3 lines.

## Commands
```bash
npm install
npm run dev      # http://localhost:4321
npm run build
```
Verify visual work in the browser (Playwright screenshot or dev server) before reporting done.

## Structure
- `src/data/` — all content is data-driven
  - `site.ts` — mainNav (Products / Solutions dropdowns), mobileNav groups, footer, `media()` CDN helper
  - `home.ts` — homepage copy & media
  - `products.ts` — product pages (stardust-bittel [combined, per Matan], flipper, hornet)
  - `verticals.ts` — solution pages (defense, public-safety, unmanned), built from a `Block` union
- `src/pages/` — `index`, `products/[slug]`, `solutions/[slug]`, `demo`, `resources/blog`
- `src/components/home/*` — one component per homepage section
- `src/components/product/*` — product template sections
- `src/components/blocks/*` — vertical page blocks (Banner, Cards, Compare, Flow, Proof, Steps, Tags, Timeline, VerticalHero) rendered by `Blocks.astro`
- `src/components/ui/*` — Button, BgVideo, Rive, Lottie, Icon, SectionHead
- `src/scripts/` — smooth-scroll (Lenis), scramble (GSAP SplitText+ScrambleText), scroll-fx, rive, lottie
- `src/styles/global.css` — tokens + base only; section styles live in their components (scoped)
- `public/media/` — locally hosted assets (logo-full.json = nav logo, logo-big.json = footer logo)
- `_source/` — reference material from the Webflow site

## Conventions
- Design tokens in `:root` (global.css): --black #181a20, --tan #e2dcd4, --orange #ef7946, Space Grotesk, fluid root font-size from Webflow.
- Animations by attributes: `data-scramble="load|scroll"`, `data-fx="grow|rotate"`. `<Lottie src trigger="hover">` / `<Rive>` lazy-load on view.
- GSAP from npm (incl. SplitText/ScrambleText). Respect prefers-reduced-motion.
- Watch scoped-class collisions between components (e.g. `.banner` bit us before).
- New pages: data entry in `src/data/*` first, then reuse components — avoid one-off markup.

## Assets
- Many media still load from the Webflow CDN via `media()` in site.ts. Goal: move everything to `/public/media` and switch `media()` to `/media`.
- Matan drops new assets into `_incoming/` (SVG exports, Lottie, Webflow export). Move them to `public/media/` with clean names.

## Current task — refine homepage to match the live site
Live homepage animations to recreate. Matan's decision: rebuild them as **code SVG animations (GSAP)** instead of Rive/Lottie, except the two logos (Lottie, done).
1. Hero devices — Flipper, Bittel, Stardust (live: Rive `commcrete-new.riv`, artboards Flippert-artboard / bittle-big / "Stardust - Artboard"). Signal waves/pulses, scroll-linked.
2. Benefit icons — map, jam, wifi, cloud, battery (live: Rive `commcrete_-_icons.riv`). Animate on hover / enter view.
3. World map section (live: Lottie map.json) — connection lines + points drawing in on scroll. Component: `home/WorldMap.astro`.
4. Contact CTA background (live: Lottie "contact us black-bg.json") — subtle moving signal/grid. Component: `home/ContactCta.astro`.
Compare each section side-by-side with https://www.commcrete.com (spacing, type, copy, order) and fix gaps.

## Open with client (do not invent)
- Approval for NATO mention and the "10× competitors" claim.
- Placeholder content on product/vertical pages is marked — keep marking, don't present as final.

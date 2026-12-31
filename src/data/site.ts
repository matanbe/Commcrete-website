// Site-wide content. Everything a content editor might touch lives in /src/data
// so it can later be swapped for Storyblok (or Astro content collections) without
// touching the components.

/** Hidden for now (Matan): the Unmanned Systems page is not part of the current site — nav links removed, page not built. */
export const HIDDEN_VERTICALS = ['unmanned'];
/** Former Webflow CDN assets, now hosted in /public/media/wf. Takes the original CDN file name
 *  (hash prefix, %-encoding and all) and returns the local, cleaned-up path. */
export const media = (file: string) =>
  '/media/wf/' + decodeURIComponent(file.replace(/^[0-9a-f]{24}_/, '').replace(/^[0-9a-f]{32}_/, ''))
    .toLowerCase().replace(/[^a-z0-9._-]+/g, '-').replace(/-+/g, '-').replace(/-\./g, '.').replace(/^[-_]+/, '');

export const site = {
  name: 'Commcrete',
  slogan: 'Connect Beyond Borders',
  description:
    'Resilient voice and data satellite connectivity solutions for on-the-move teams that can’t stop or wait.',
  linkedin: 'https://www.linkedin.com/company/commcrete/',
};

export type NavLink = { label: string; href: string; note?: string; image?: string; render?: boolean; soon?: boolean }; // soon: shown greyed out with a 'Coming soon' tag, not a link

export const mainNav: (NavLink | { label: string; children: NavLink[] })[] = [
  {
    label: 'Products',
    children: [
      { label: 'Stardust & Bittel', href: '/products/stardust-bittel', note: 'All-in-one SATCOM C4I', image: '/media/stardust-bittel-hero.webp', render: true },
      { label: 'Flipper', href: '/products/flipper', note: 'Any radio to BLOS SATCOM', image: '/media/flipper-hero.png', render: true },
    ],
  },
  {
    label: 'Solutions',
    children: [
      { label: 'Defense', href: '/solutions/defense', note: 'Tactical SATCOM for every echelon', image: '/media/defense-hero-ai.webp' },
      { label: 'Public Safety', href: '/solutions/public-safety', note: 'Responders connected when towers go down', image: '/media/public-safety-hero-ai.webp' },
      { label: 'Unmanned Platforms C2', href: '/solutions/unmanned', note: 'Resilient C2 for UAVs, UGVs and USVs', image: media('697b745fc4394f9c89da99d5_edbc9b2ae1ed91de54d9eeabe52c4cc6_05%20Periodic%20Tracking.jpg'), soon: true },
    ],
  },
  { label: 'About', href: '/about' },
  {
    label: 'Resources',
    children: [
      { label: 'Satlink Master', href: '/satlink-master' },
      { label: 'News', href: '/resources/news' },
      { label: 'Blog', href: '/resources/blog' },
      { label: 'FAQ', href: '/resources/faq' },
    ],
  },
];

export const mobileNav: { title?: string; links: NavLink[] }[] = [
  { links: [{ label: 'Home', href: '/' }, { label: 'About', href: '/about' }] },
  { title: 'Products', links: [
    { label: 'Stardust & Bittel', href: '/products/stardust-bittel' },
    { label: 'Flipper', href: '/products/flipper' },
  ] },
  { title: 'Solutions', links: [
    { label: 'Defense', href: '/solutions/defense' },
    { label: 'Public Safety', href: '/solutions/public-safety' },
  ] },
  { title: 'Resources', links: [
    { label: 'Satlink Master', href: '/satlink-master' },
    { label: 'News', href: '/resources/news' },
    { label: 'Blog', href: '/resources/blog' },
    { label: 'FAQ', href: '/resources/faq' },
  ] },
];

// Footer: row 1 = Products, Solutions, Company, Resources (links from mainNav so they never drift); row 2 = Contact, Legal.
// Links come from mainNav so the two never drift apart.
const navGroup = (label: string) =>
  (mainNav.find((n) => n.label === label && 'children' in n) as { children: NavLink[] }).children.filter((c) => !c.soon).map(({ label, href }) => ({ label, href }));

export const footer = {
  columns: [
    { title: 'PRODUCTS', groups: [{ links: navGroup('Products') }] },
    { title: 'SOLUTIONS', groups: [{ links: navGroup('Solutions') }] },
    {
      title: 'COMPANY',
      groups: [{
        links: [
          { label: 'About', href: '/about' },
          { label: 'Careers', href: '/careers' },
          { label: 'Contact', href: '/contact' },
        ],
      }],
    },
    { title: 'RESOURCES', groups: [{ links: navGroup('Resources') }] },
    {
      title: 'LEGAL',
      groups: [
        {
          links: [
            { label: 'Privacy policy', href: '/privacy-policy' },
            { label: 'Terms &amp; conditions', href: '/terms-and-conditions' },
            { label: 'Accessibility statement', href: '/accessibility-statement' },
            { label: 'Cookie Preferences', href: '#cookie-preferences' },
            { label: 'Commcrete Inc.<br>EIN: 36-5130156.', href: '/accessibility-statement' },
          ],
        },
      ],
    },
    {
      title: 'CONTACT',
      groups: [
        {
          links: [
            { label: 'Linkedin', href: 'https://www.linkedin.com/company/commcrete/', external: true },
            { label: '+972-8-6686244', href: 'tel:+972-8-6686244' },
            { label: 'info@commcrete.com', href: 'mailto:info@commcrete.co.il?subject=Hey%20Commcrete' },
            { label: 'support@commcrete.com', href: 'mailto:support@commcrete.com?subject=Hey%20Commcrete' },
          ],
        },
      ],
    },
    {
      title: 'US OFFICE',
      groups: [
        {
          links: [
            {
              label: '⚲ Commcrete Inc. 6903 Rockledge Drive.<br>Suite 660 | Bethesda, MD 20817',
              href: 'https://www.google.com/maps/place/6903+Rockledge+Dr+%23660,+Bethesda,+MD+20817,+USA',
              external: true,
            },
          ],
        },
      ],
    },
    {
      title: 'ISRAEL OFFICE',
      groups: [
        {
          links: [
            {
              label: '⚲ Commcrete Ltd. 11 Shaked St,<br>Hevel Modi’im, Israel 7319900',
              href: "https://www.google.com/maps/search/11+Shaked+St,+Hevel+Modi'im,+Israel",
              external: true,
            },
          ],
        },
      ],
    },
  ],
  copyright: `Copyright Commcrete ${new Date().getFullYear()}.`,
  credit: { label: 'Site by Streetlight', href: 'https://www.studiostreetlight.com/' },
};

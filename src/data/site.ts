// Site-wide content. Everything a content editor might touch lives in /src/data
// so it can later be swapped for Storyblok (or Astro content collections) without
// touching the components.

/** Webflow CDN base — replace with '/media' once assets are moved into /public/media */
export const CDN = 'https://cdn.prod.website-files.com/67459fee93c5418c12c1be0d';
export const media = (file: string) => `${CDN}/${file}`;

export const site = {
  name: 'Commcrete',
  slogan: 'Connect Beyond Borders',
  description:
    'Resilient voice and data satellite connectivity solutions for on-the-move teams that can’t stop or wait.',
  linkedin: 'https://www.linkedin.com/company/commcrete/',
};

export type NavLink = { label: string; href: string; note?: string };

export const mainNav: (NavLink | { label: string; children: NavLink[] })[] = [
  {
    label: 'Products',
    children: [
      { label: 'Stardust & Bittel', href: '/products/stardust-bittel', note: 'All-in-one SATCOM C4I' },
      { label: 'Flipper', href: '/products/flipper', note: 'Any radio to BLOS SATCOM' },
      { label: 'Hornet', href: '/products/hornet', note: 'SATCOM for any platform' },
    ],
  },
  {
    label: 'Solutions',
    children: [
      { label: 'Defense', href: '/solutions/defense', note: 'Tactical SATCOM for every echelon' },
      { label: 'Public Safety', href: '/solutions/public-safety', note: 'Responders connected when towers go down' },
      { label: 'Unmanned Systems', href: '/solutions/unmanned', note: 'Resilient C2 for UAVs, UGVs and USVs' },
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
    { label: 'Hornet', href: '/products/hornet' },
  ] },
  { title: 'Solutions', links: [
    { label: 'Defense', href: '/solutions/defense' },
    { label: 'Public Safety', href: '/solutions/public-safety' },
    { label: 'Unmanned Systems', href: '/solutions/unmanned' },
  ] },
  { title: 'Resources', links: [
    { label: 'Satlink Master', href: '/satlink-master' },
    { label: 'News', href: '/resources/news' },
    { label: 'Blog', href: '/resources/blog' },
    { label: 'FAQ', href: '/resources/faq' },
  ] },
];

export const footer = {
  columns: [
    {
      title: 'GENERAL',
      groups: [
        {
          links: [
            { label: 'About', href: '/about' },
            { label: 'Stardust & Bittel', href: '/products/stardust-bittel' },
            { label: 'Flipper', href: '/products/flipper' },
            { label: 'Hornet', href: '/products/hornet' },
            { label: 'Careers', href: '/careers' },
            { label: 'News', href: '/resources/news' },
            { label: 'Blog', href: '/resources/blog' },
          ],
        },
        {
          title: 'Solutions',
          links: [
            { label: 'Defense', href: '/solutions/defense' },
            { label: 'Public Safety', href: '/solutions/public-safety' },
            { label: 'Unmanned Systems', href: '/solutions/unmanned' },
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
          ],
        },
        {
          title: 'Email',
          links: [
            { label: 'info@commcrete.com', href: 'mailto:info@commcrete.co.il?subject=Hey%20Commcrete' },
            { label: 'support@commcrete.com', href: 'mailto:support@commcrete.com?subject=Hey%20Commcrete' },
          ],
        },
        {
          title: 'US Office',
          links: [
            {
              label: '⚲ Commcrete Inc. 6903 Rockledge Drive.<br>Suite 660 | Bethesda, MD 20817',
              href: 'https://www.google.com/maps/place/6903+Rockledge+Dr+%23660,+Bethesda,+MD+20817,+USA',
              external: true,
            },
          ],
        },
        {
          title: 'Israel Office',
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
  ],
  copyright: `Copyright Commcrete ${new Date().getFullYear()}.`,
  credit: { label: 'Site by Streetlight', href: 'https://www.studiostreetlight.com/' },
};

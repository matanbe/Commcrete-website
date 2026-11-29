import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://www.commcrete.com',
  // Webflow-hosted media (images, .riv, .json, fonts) is still loaded from its CDN.
  // Move files into /public or src/assets when you leave Webflow hosting.
  image: { domains: ['cdn.prod.website-files.com'] },
});

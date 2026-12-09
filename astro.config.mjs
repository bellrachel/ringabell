import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://byrachelbell.com',
  trailingSlash: 'always',
  integrations: [
    // /thanks/ and /pics/ are reachable only by link, so they stay out of search.
    sitemap({ filter: (page) => !page.includes('/thanks/') && !page.includes('/pics/') }),
  ],
});

import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://byrachelbell.com',
  trailingSlash: 'always',
  integrations: [
    sitemap({ filter: (page) => !page.includes('/thanks/') }),
  ],
});

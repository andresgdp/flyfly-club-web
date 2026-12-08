import { defineConfig } from 'astro/config';

// SITE / BASE_PATH are set by the GitHub Pages workflow (demo at <user>.github.io/<repo>/).
export default defineConfig({
  site: process.env.SITE ?? 'https://flyflycolombia.com',
  base: process.env.BASE_PATH ?? '/',
  devToolbar: { enabled: false },
});

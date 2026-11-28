import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://hrk.my.id',
  output: 'static',
  markdown: {
    shikiConfig: {
      themes: {
        light: 'github-light',
        dark: 'github-dark-dimmed',
      },
    },
  },
});

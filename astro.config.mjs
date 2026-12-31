import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://prempatil.com',
  build: { inlineStylesheets: 'always' }, // One request less before the first picture
});

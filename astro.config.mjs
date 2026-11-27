// @ts-check
import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  site: 'https://sidon.dev',
  // URLs sem barra final (/blog/post). O build gera post.html, e a Cloudflare
  // serve esse arquivo em /blog/post sem redirecionar.
  trailingSlash: 'never',
  build: { format: 'file' },
});

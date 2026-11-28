// @ts-check
import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  site: 'https://sidon.dev',
  // URLs sem barra final (/blog/post). O build gera post.html, e a Cloudflare
  // serve esse arquivo em /blog/post sem redirecionar.
  trailingSlash: 'never',
  build: { format: 'file' },
  // Baixa a página do link quando o mouse passa por cima (ou o foco chega nele),
  // para que o clique já encontre o HTML pronto.
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
});

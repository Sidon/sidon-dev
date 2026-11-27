import { defineConfig } from 'vitest/config';

// Os testes do core rodam sem o Astro: o core é TypeScript puro.
export default defineConfig({
  test: {
    include: ['tests/**/*.test.ts'],
  },
});

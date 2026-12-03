import path from 'path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    alias: { '@': path.resolve(__dirname) },
  },
  test: {
    include: ['tests/**/*.test.ts'],
    // Playwright specs live in tests/e2e and run with `npm run test:e2e`.
    exclude: ['tests/e2e/**', 'node_modules/**'],
    environment: 'node',
  },
});

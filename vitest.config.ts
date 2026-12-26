import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // Browser tests in tests/e2e belong to Playwright, not to Vitest.
    include: ['src/**/*.test.ts', 'tests/unit/**/*.test.ts'],
  },
});

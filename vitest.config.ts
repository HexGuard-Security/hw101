import { defineConfig } from 'vitest/config';

// The tests build the site once (test/build.ts) and then read the files in dist.
export default defineConfig({
  test: {
    include: ['test/**/*.test.ts'],
    globalSetup: ['test/build.ts'],
    testTimeout: 30_000,
  },
});

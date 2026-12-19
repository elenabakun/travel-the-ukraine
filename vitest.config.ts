import { defineConfig } from 'vitest/config';

// Unit tests cover the framework-free core only (docs/architecture-map.md §Conventions, Tests).
export default defineConfig({
  test: {
    include: ['src/**/*.test.ts'],
    environment: 'node',
  },
});

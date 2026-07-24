import { defineConfig } from 'vitest/config'

/**
 * Vitest configuration for the monorepo.
 * Phase 1 focuses on tooling and smoke tests only.
 */
export default defineConfig({
  test: {
    environment: 'happy-dom',
    include: ['packages/**/tests/**/*.test.js', 'adapters/**/tests/**/*.test.js'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'json-summary'],
      include: ['packages/core/src/**/*.js'],
      exclude: ['**/node_modules/**', '**/*.test.js'],
      // Phase 1: enforce high coverage on the tiny scaffolding surface.
      // Later phases keep the same 90% gate for core source.
      thresholds: {
        lines: 90,
        functions: 90,
        branches: 90,
        statements: 90,
      },
    },
  },
})

# Manual Testing Guide — Phase 1

Phase 1 has no browser benchmark UI. Manual checks focus on tooling.

## Prerequisites

- Node.js 20+
- npm 10+

## Checklist

1. Install dependencies

   ```bash
   npm install
   ```

2. Run the full quality gate

   ```bash
   npm run check
   npm run typecheck:jsdoc
   ```

   Expect: Prettier check, ESLint, Vitest coverage, and JSDoc typecheck all pass.

3. Run the metadata example

   ```bash
   node packages/core/examples/phase1-metadata.mjs
   ```

   Expect output similar to:

   ```text
   browser-performance-benchmark@0.1.0
   Phase 1: Phase 1 complete: ...
   ```

4. Confirm reserved folders exist

   - `packages/core/src/collectors`
   - `packages/core/src/analyzers`
   - `packages/core/src/engine`
   - `adapters/bookmarklet` (and siblings)

5. Confirm docs are readable

   - `README.md`
   - `docs/architecture/overview.md`
   - `docs/PHASE_0_ARCHITECTURE_AND_ENGINEERING_DESIGN.md`

## Out of scope for Phase 1

- Starting/stopping benchmarks in a browser
- Collecting Performance entries
- Generating Markdown/JSON performance reports

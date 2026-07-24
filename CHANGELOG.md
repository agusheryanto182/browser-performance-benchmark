# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Phase 10 MV3 browser extension (`adapters/extension`) with popup Start/Stop/download.
- Minimal permissions: `activeTab` + `scripting`; MAIN-world core injection; no secrets stored.
- `npm run build:extension` / combined `npm run build` (bookmarklet + extension).
- Extension usage guide and unit tests for bridge/commands.

### Added (earlier unreleased)

- Phase 9 bookmarklet adapter: floating panel + page singleton wrapping core.
- `npm run build` / `build:bookmarklet` via esbuild → single-file IIFE.
- Authenticated demo page (`demo/authenticated-demo.html`).
- Bookmarklet usage + CSP limitations guide.
- Phase 8 comparison engine: `compare(before, after, options?)` with stable metric keys and thresholds.
- `formatComparisonMarkdown` comparison reports; facade `compare` / `generateComparisonMarkdown`.
- Errors: `InvalidResultError`, `SchemaMismatchError`.
- `COMPARISON_SCHEMA_VERSION` (`1.0.0`).
- Golden-file + regression tests for compare.
- Example `phase8-compare.mjs`.
- Phase 7 report generators and download helpers.
- Phases 2–6 core engine, analyzers, SPA navigation, cache/compression.

### Notes

- CLI / Playwright / GitHub Action are not included yet (Phase 11).
- Extension targets Chrome/Edge first; Firefox packaging deferred.
## [0.1.0] - 2026-07-23

### Added

- Phase 1 project initialization and Phase 0 design baseline.

# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Phase 9 bookmarklet adapter: floating panel + page singleton wrapping core.
- `npm run build` / `build:bookmarklet` via esbuild → single-file IIFE.
- Authenticated demo page (`demo/authenticated-demo.html`).
- Bookmarklet usage + CSP limitations guide.

### Added (earlier unreleased)

- Phase 8 comparison engine: `compare(before, after, options?)` with stable metric keys and thresholds.
- `formatComparisonMarkdown` comparison reports; facade `compare` / `generateComparisonMarkdown`.
- Errors: `InvalidResultError`, `SchemaMismatchError`.
- `COMPARISON_SCHEMA_VERSION` (`1.0.0`).
- Golden-file + regression tests for compare.
- Example `phase8-compare.mjs`.
- Phase 7 report generators: `generateMarkdown`, `generateNotion`, `generateHTML`, `generateJSON`.
- Instance helpers: `downloadMarkdown`, `downloadNotion`, `downloadHTML`.
- Shared `downloadTextFile` browser I/O helper.
- Golden-file snapshots for Markdown / Notion / HTML stability.
- Example `phase7-reports.mjs`.
- Phase 6 cache & compression analyzers (`result.cache`, `result.compression`).
- Helpers: `analyzeCache`, `classifyCacheDisposition`, `analyzeCompression`, `classifyCompression`, markdown snippets.
- Optional resource fields: `deliveryType`, `contentEncoding`.
- Schema bumped to `1.4.0` (additive).
- Example `phase6-cache-compression.mjs`.
- Phase 5 SPA navigation: `startNavigation()` / `stopNavigation()`, resource window attribution, `result.navigations`.
- Errors: `NavigationAlreadyStartedError`, `NavigationNotStartedError`.
- Helpers: `attributeResourcesInWindow`, `buildNavigationSegment`.
- Resource collector `snapshot()` for in-session reads.
- Schema `1.3.0` (additive).
- Example `phase5-spa-navigation.mjs`.
- Phase 4 network analyzer (`result.network`, schema `1.2.0`).
- Phase 3 bundle analyzer (`result.bundles`, schema `1.1.0`).
- Phase 2 core engine (`createBenchmark`, collectors, schema `1.0.0`).

### Notes

- Extension / CLI adapters are not included yet (Phases 10–11).
- Strict CSP may block bookmarklets; see `docs/guides/bookmarklet.md`.
## [0.1.0] - 2026-07-23

### Added

- Phase 1 project initialization and Phase 0 design baseline.

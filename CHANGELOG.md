# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Phase 4 network analyzer: `analyzeNetwork()`, `classifyNetworkKind()`, `formatNetworkMarkdownSnippet()`.
- `BenchmarkResult.network` with fetch/XHR/other counts, slowest API, largest response, status counts.
- Optional `responseStatus` on normalized resources when Resource Timing exposes it.
- Schema bumped to `1.2.0` (additive).
- Example `phase4-network.mjs`.

### Added (earlier unreleased)

- Phase 3 bundle analyzer: `analyzeBundles()`, `classifyBundleKind()`, `formatBundlesMarkdownSnippet()`.
- `BenchmarkResult.bundles` with JS/CSS counts, transfer/encoded/decoded totals, largest bundle, and `unknownSizeCount`.
- Schema `1.1.0` (additive).
- Example `phase3-bundles.mjs`.
- Phase 2 core benchmark engine: `createBenchmark()`, `start()` / `stop()`, Navigation/Paint/Resource Timing, schema `1.0.0`, `toJSON()` / `downloadJSON()`.
- Typed errors; Vitest mocks; `npm run check` includes `typecheck:jsdoc`.

### Notes

- Cache/compression, SPA navigation, compare, and full Markdown/Notion reporters are not included yet (Phases 5–8).

## [0.1.0] - 2026-07-23

### Added

- Phase 1 project initialization and Phase 0 design baseline.

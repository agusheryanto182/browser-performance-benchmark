# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Phase 6 cache & compression analyzers (`result.cache`, `result.compression`).
- Helpers: `analyzeCache`, `classifyCacheDisposition`, `analyzeCompression`, `classifyCompression`, markdown snippets.
- Optional resource fields: `deliveryType`, `contentEncoding`.
- Schema bumped to `1.4.0` (additive).
- Example `phase6-cache-compression.mjs`.

### Added (earlier unreleased)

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

- Full Markdown / Notion / compare reporters are not included yet (Phases 7–8).
- Cache/compression classifications are best-effort; see public API docs for heuristics.
## [0.1.0] - 2026-07-23

### Added

- Phase 1 project initialization and Phase 0 design baseline.

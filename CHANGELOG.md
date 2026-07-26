# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Schema `1.5.0` (additive): `httpErrors` analysis, `network.unknownSizeCount`, and optional
  `meta.recording` window. `compare()` still accepts 1.4.0 against 1.5.0 (MAJOR unchanged).
- `HTTP Errors` section in the Markdown, Notion, and HTML reports — surfaces failed responses
  (status >= 400) for **all** resources, including static assets the network analysis skips.
- SPA navigation commands in the MV3 extension (`startNavigation` / `stopNavigation`) with a route
  label field in the popup, plus the matching methods on the Playwright page runner. SPA segments
  were previously unreachable outside the library API.
- New analyzer exports: `analyzeHttpErrors`, `classifyHttpStatus`,
  `formatHttpErrorsMarkdownSnippet`, `HTTP_ERROR_MIN_STATUS`, `analyzeWindowCoverage`.
- Phase 11 CLI (`bpb run` / `bpb compare`), Playwright helper, and composite GitHub Action.
- Page-runner IIFE for headless in-page collection (`npm run build`).
- Authenticated CI guide using Playwright `storageState`.
- CI workflow builds adapters after tests.

### Fixed

- `network.largest` no longer reports an arbitrary request whose size is unknown. All
  cross-origin API responses without `Timing-Allow-Origin` report `0` bytes, so the first one
  won the comparison and reports claimed a "largest response (transfer 0)".
- Markdown and HTML reports render an unmeasurable `Total transfer` as `unknown` rather than `0`.
- Unknown-data warnings fire at a majority ratio instead of only at 100%, so a result with
  85% unclassifiable rows is no longer reported without any caveat.
- `paintCollector` and `resourceCollector` no longer throw `ReferenceError` when the
  `performance` global is absent — `typeof performance?.x` still evaluates the bare identifier.

### Added (earlier unreleased)

- Phase 10 MV3 browser extension with minimal permissions.
- Phase 9 bookmarklet adapter and authenticated demo page.
- Phase 8 comparison engine and Markdown comparison reports.
- Phases 2–7 core engine, analyzers, SPA navigation, cache/compression, reporters.

### Notes

- Roadmap Phases 0–11 for the v1 toolkit are implemented.
- Treat `storageState` / auth JSON as secrets; never commit credentials.
- The commit labeled "Phase 12 … user authentication … security features and
  tests" (`7658084`) was a **documentation-only** change: it updated the README
  and lockfile and added no authentication, no security features, and no tests.
  There is no Phase 12 feature — the implementation remains at Phase 11
  (`PHASE = 11`). This note exists so the misleading commit message is not
  mistaken for shipped functionality.
## [0.1.0] - 2026-07-23

### Added

- Phase 1 project initialization and Phase 0 design baseline.

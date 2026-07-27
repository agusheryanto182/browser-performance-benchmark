# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Comparison schema `1.1.0` (additive): `navigation.responseStart` joins `COMPARE_METRICS` as
  **TTFB**, and both the Markdown and HTML reports gained `TTFB (responseStart)` and
  `Response end` rows. The value was already collected but never surfaced, so the one metric
  that moves when server-side work changes could not be compared.
- `bpb run` flags `--resource-buffer-size`, `--expect-url`, and `--allow-redirect`.
- Playwright adapter exports `assertExpectedUrl`, `isSameTarget`, `normalizeTarget`, and
  `DEFAULT_RESOURCE_TIMING_BUFFER_SIZE`.
- `rebuildNavigationSegments` in `navigation/` — pure re-attribution of closed SPA segments.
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

- SPA navigation segments dropped the request that finished last — usually the slowest one.
  A `PerformanceResourceTiming` entry only reaches the timeline once its response is fully
  received, so the synchronous snapshot in `stopNavigation()` missed anything completing in
  the final milliseconds. Measured in Chrome: a segment of 6 requests reported 5, with the
  400 ms request absent from the segment *and* from the whole session, while
  `network.slowest` named a 12 ms request. `stop()` now re-attributes stored segments
  against the final resource list. The object returned live by `stopNavigation()` is
  provisional; `result.navigations` is authoritative.
- `bpb run` measured whatever page the browser landed on. An expired `--storage-state`
  redirects to a login or 404 page, and the run still produced a healthy-looking report
  (`warnings: []`, `httpErrors.count: 0`) that reads as a large improvement against a
  baseline of the real page. The landed URL is now checked, and an HTTP status >= 400 on the
  main document aborts the run.
- `bpb run` lost every resource past Chrome's default 250-entry Resource Timing buffer.
  Measured: a page with 300 assets reported 250 resources and 126,250 bytes instead of
  300 / 151,500 — a 17% undercount with no warning. The buffer is now raised through an init
  script before the document loads, and an overflow during collection adds a `meta.warnings`
  entry instead of passing silently.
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

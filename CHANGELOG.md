# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Phase 11 CLI (`bpb run` / `bpb compare`), Playwright helper, and composite GitHub Action.
- Page-runner IIFE for headless in-page collection (`npm run build`).
- Authenticated CI guide using Playwright `storageState`.
- CI workflow builds adapters after tests.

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

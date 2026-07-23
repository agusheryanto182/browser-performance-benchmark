# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Phase 2 core benchmark engine: `createBenchmark()`, `start()` / `stop()`, Navigation Timing, Paint Timing, Resource Timing collectors, schema `1.0.0`, `toJSON()` / `downloadJSON()`.
- Typed errors: `AlreadyStartedError`, `NotStartedError`, `UnsupportedEnvironmentError`.
- Unit + integration tests with Performance API mocks; example `phase2-start-stop.mjs`.
- `npm run check` now includes `typecheck:jsdoc`.

### Notes

- SPA navigation, analyzers, compare, and Markdown/Notion reporters are not included yet (Phases 3–8).

## [0.1.0] - 2026-07-23

### Added

- Phase 1 project initialization: monorepo workspace, `packages/core` scaffolding, ESLint, Prettier, Vitest + happy-dom, coverage thresholds, OSS docs and GitHub templates.
- Core package metadata exports: `VERSION`, `PACKAGE_NAME`, `PHASE`, `PHASE_STATUS`.
- Utility helper: `normalizeLabel`.
- Initial repository license and Phase 0 design document baseline.

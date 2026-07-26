---
name: bpb-testing
description: >-
  Testing conventions for the browser-performance-benchmark toolkit — Vitest +
  happy-dom, the installPerformanceMock helper, unit/integration/regression layout,
  Markdown/HTML snapshot fixtures, and the 90% coverage gate on packages/core/src.
  Use when writing or fixing tests, mocking Performance / PerformanceObserver APIs,
  chasing a coverage gap, adding a regression test for a bug, or debugging a failing
  vitest run in this repo.
---

# BPB — Testing

Runner: Vitest (`vitest.config.js`), environment `happy-dom`, no real network anywhere in the suite.

Test globs: `packages/**/tests/**/*.test.js` and `adapters/**/tests/**/*.test.js`.

## Layout

```text
packages/core/tests/
  unit/            one file per module — bundleAnalyzer.test.js, reporters.test.js, …
  unit/__snapshots__/  committed fixture outputs (.md, .html, .notion.md)
  integration/     wiring across modules — startStopJson, bundles, network,
                   cacheCompression, spaNavigation
  regression/      one file per fixed bug — e.g. compareSchemaMismatch.test.js
  helpers/         performanceMock.js, fixtureResult.js
adapters/<name>/tests/unit/<name>.test.js
```

## Commands

```bash
npm test                        # vitest run (whole suite)
npm run test:watch
npm run test:coverage           # enforces the 90% gate
npx vitest run packages/core
npx vitest run packages/core/tests/unit/bundleAnalyzer.test.js
npx vitest run adapters
```

Coverage (from `vitest.config.js`) counts **only** `packages/core/src/**/*.js` — v8 provider, thresholds 90% for lines, functions, branches, statements. Adapter code is tested but not part of the gate.

## Mocking the Performance APIs

Never touch real timing APIs. Use `packages/core/tests/helpers/performanceMock.js`:

```js
import {
  installPerformanceMock,
  sampleNavigationEntry,
  samplePaintEntries,
  sampleResourceEntry,
} from '../helpers/performanceMock.js'

let mock
beforeEach(() => {
  mock = installPerformanceMock({
    navigation: [sampleNavigationEntry()],
    paint: samplePaintEntries(),
    resource: [sampleResourceEntry({ name: 'https://example.test/vendor.js' })],
  })
})
afterEach(() => mock.restore())
```

- `mock.addResource(entry)` pushes a resource mid-test to simulate late loads.
- `installPerformanceMock({ disableObserver: true })` deletes `PerformanceObserver` — use it to cover the degraded path that records a `meta.warnings` entry instead of throwing.
- `supportedEntryTypes: [...]` narrows support to test partial-capability browsers.
- **Always `restore()` in `afterEach`** — the helper swaps globals.

Fixture results for pure functions (analyzers, compare, reporters) come from `tests/helpers/fixtureResult.js` — prefer it over hand-building a `BenchmarkResult`.

## What to test

- **Analyzers / compare / reporters:** pure-function tests with fixtures. Cover the honesty paths too — zero/missing sizes, cross-origin `0`-byte resources, `unknownSizeCount`, empty input arrays.
- **Engine / api:** state machine transitions and every typed error (`AlreadyStartedError`, `NotStartedError`, `NavigationNotStartedError`, …). Assert the error class, not the message text.
- **Degraded environments:** missing `performance`, missing `PerformanceObserver`, unsupported entry type → `meta.warnings` populated and the section omitted, never a throw.
- **Report output:** snapshot the Markdown/Notion/HTML against `tests/unit/__snapshots__/fixture-*.md|html`. These files are committed and reviewed — when output changes intentionally, update the snapshot in the same commit and mention it in `CHANGELOG.md`. An unexplained snapshot diff is a bug, not noise.
- **Adapters:** test the pure seams — `parseArgs`/`flagString`/`flagBool`, `COMMANDS`/`isExtensionCommand`, panel rendering under happy-dom. Do not launch a real browser in the suite; Playwright is exercised manually per `docs/guides/manual-testing.md`.
- **Every bug fix gets a regression test** under `tests/regression/`, named for the defect.

## Coverage gaps

`tests/unit/coverageGaps.test.js` exists to cover leftover branches deliberately. When coverage drops, prefer a meaningful test in the right file first; only extend `coverageGaps.test.js` for genuinely trivial fallbacks. Never lower a threshold in `vitest.config.js` to make the gate pass — that is an architecture change requiring approval.

# Phase 8 Completion Record

**Status:** Verification Gate PASSED — awaiting maintainer approval before Phase 9  
**Date:** 2026-07-24  
**Last verified:** 2026-07-24

## Goal

Before/after regression analysis for two `BenchmarkResult` documents.

## Deliverables

| Deliverable       | Location                                                |
| ----------------- | ------------------------------------------------------- |
| `compare()`       | `packages/core/src/compare/compare.js`                  |
| Metric catalog    | `metricsCatalog.js` (stable keys)                       |
| Resource diff     | `diffResources.js` (URL-matched)                        |
| Markdown report   | `formatComparisonMarkdown.js`                           |
| Errors            | `InvalidResultError`, `SchemaMismatchError`             |
| Tests             | unit + `tests/regression/compareSchemaMismatch.test.js` |
| Example           | `phase8-compare.mjs`                                    |
| Comparison schema | `1.0.0`                                                 |

## Acceptance criteria

- [x] Stable diff keys
- [x] Schema mismatch errors (major version)
- [x] Threshold options
- [x] Comparison Markdown reports
- [x] Regression tests
- [x] Docs / CHANGELOG / manual guide updated
- [x] Verification Gate executed

## Verification Report (2026-07-24)

| Step                    | Result                                     |
| ----------------------- | ------------------------------------------ |
| Format (`format:check`) | pass                                       |
| Lint                    | pass                                       |
| JSDoc typecheck         | pass                                       |
| Coverage                | pass — ~98.9% L / ~91.4% B / ~98.0% F      |
| Tests                   | pass — 135                                 |
| Build                   | skipped (N/A — no build script)            |
| Smoke                   | `phase8-compare.mjs` + prior examples pass |

**Gate:** PASSED

## How to test

```bash
npm run check
npm run typecheck:jsdoc
node packages/core/examples/phase8-compare.mjs
```

```js
import { compare, formatComparisonMarkdown } from 'browser-performance-benchmark'

const diff = compare(before, after, { percentThreshold: 5 })
console.log(diff.summary.hasRegressions)
console.log(formatComparisonMarkdown(diff))
```

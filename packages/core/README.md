# browser-performance-benchmark (core)

## Phase status

**Phase 8 — Comparison Engine**

```js
import {
  createBenchmark,
  compare,
  formatComparisonMarkdown,
} from 'browser-performance-benchmark'

const before = /* BenchmarkResult from a previous run */
const after = /* BenchmarkResult from stop() */

const diff = compare(before, after, { percentThreshold: 5 })
console.log(diff.summary.hasRegressions, diff.regressions)

console.log(formatComparisonMarkdown(diff, { title: 'PR performance diff' }))
```

## Key exports

| Export                                 | Description                                |
| -------------------------------------- | ------------------------------------------ |
| `createBenchmark`                      | Factory with lifecycle + reports + compare |
| `compare` / `formatComparisonMarkdown` | Pure Node-safe comparison                  |
| `SCHEMA_VERSION`                       | `1.4.0` (BenchmarkResult)                  |
| `COMPARISON_SCHEMA_VERSION`            | `1.0.0`                                    |
| `PHASE`                                | `8`                                        |

## Coming next

- Phase 9: Bookmarklet adapter

See repository `docs/api/public-api.md`.

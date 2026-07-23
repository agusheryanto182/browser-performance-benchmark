# browser-performance-benchmark (core)

## Phase status

**Phase 5 — SPA Navigation Benchmark**

```js
import { createBenchmark } from 'browser-performance-benchmark'

const bench = createBenchmark()
bench.start()
bench.startNavigation('checkout')
// ... SPA route change ...
const segment = bench.stopNavigation()
const result = bench.stop()
console.log(result.navigations)
```

## Key exports

| Export                              | Description                                                          |
| ----------------------------------- | -------------------------------------------------------------------- |
| `createBenchmark`                   | Factory with `start` / `stop` / `startNavigation` / `stopNavigation` |
| `analyzeBundles` / `analyzeNetwork` | Pure analyzers                                                       |
| `SCHEMA_VERSION`                    | `1.3.0`                                                              |

## Coming next

- Phase 6: Cache & compression

See repository `docs/api/public-api.md`.

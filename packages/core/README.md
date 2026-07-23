# browser-performance-benchmark (core)

Core library for browser-native performance benchmarking.

## Phase status

**Phase 2 — Core Benchmark Engine**

```js
import { createBenchmark } from 'browser-performance-benchmark'

const bench = createBenchmark()
bench.start()
// ... page activity ...
const result = bench.stop()
console.log(bench.toJSON(result))
// In a browser:
// bench.downloadJSON('result.json', result)
```

## Public exports (Phase 2)

| Export                      | Description                                 |
| --------------------------- | ------------------------------------------- |
| `createBenchmark(options?)` | Factory for an isolated instance            |
| `PerformanceBenchmark`      | Instance class                              |
| `SCHEMA_VERSION`            | Result schema version (`1.0.0`)             |
| `VERSION` / `PHASE` / …     | Package metadata                            |
| Typed errors                | `AlreadyStartedError`, `NotStartedError`, … |

### Instance methods

- `start(options?)` / `stop()` → `BenchmarkResult`
- `getState()` / `getLastResult()` / `reset()`
- `toJSON(result?, pretty?)` / `downloadJSON(filename?, result?)`

## Coming next

- Phase 3: Bundle analyzer
- Phase 4: Network analyzer
- Phase 5: SPA `startNavigation` / `stopNavigation`

See the repository `docs/` for architecture and schema details.

# browser-performance-benchmark (core)

Core library for browser-native performance benchmarking.

## Phase status

**Phase 1 — project initialization only.**

This package currently exports metadata helpers. Benchmark collection APIs are not implemented yet.

```js
import { VERSION, PACKAGE_NAME, PHASE, PHASE_STATUS } from 'browser-performance-benchmark'

console.log(VERSION, PHASE, PHASE_STATUS)
```

## Coming next

- Phase 2: `createBenchmark()`, `start()`, `stop()`, Navigation/Paint/Resource timing, JSON export

See the repository root README and `docs/` for architecture and roadmap.

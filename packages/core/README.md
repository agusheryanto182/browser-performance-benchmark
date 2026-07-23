# browser-performance-benchmark (core)

Core library for browser-native performance benchmarking.

## Phase status

**Phase 4 — Network Analyzer**

```js
import { createBenchmark, formatNetworkMarkdownSnippet } from 'browser-performance-benchmark'

const bench = createBenchmark()
bench.start()
const result = bench.stop()
console.log(result.network)
console.log(formatNetworkMarkdownSnippet(result.network))
```

## Public exports

| Export                                            | Description |
| ------------------------------------------------- | ----------- |
| `createBenchmark(options?)`                       | Factory     |
| `analyzeBundles` / `formatBundlesMarkdownSnippet` | Phase 3     |
| `analyzeNetwork` / `formatNetworkMarkdownSnippet` | Phase 4     |
| `SCHEMA_VERSION`                                  | `1.2.0`     |

## Coming next

- Phase 5: SPA `startNavigation` / `stopNavigation`
- Phase 6: Cache & compression

See repository `docs/` for full API details.

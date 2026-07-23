# browser-performance-benchmark (core)

Core library for browser-native performance benchmarking.

## Phase status

**Phase 3 — Bundle Analyzer**

```js
import { createBenchmark, formatBundlesMarkdownSnippet } from 'browser-performance-benchmark'

const bench = createBenchmark()
bench.start()
const result = bench.stop()
console.log(result.bundles)
console.log(formatBundlesMarkdownSnippet(result.bundles))
```

## Public exports

| Export                                  | Description                                 |
| --------------------------------------- | ------------------------------------------- |
| `createBenchmark(options?)`             | Factory for an isolated instance            |
| `PerformanceBenchmark`                  | Instance class                              |
| `analyzeBundles(resources)`             | Pure JS/CSS size analysis                   |
| `formatBundlesMarkdownSnippet(bundles)` | Markdown table hook                         |
| `SCHEMA_VERSION`                        | Result schema version (`1.1.0`)             |
| `VERSION` / `PHASE` / …                 | Package metadata                            |
| Typed errors                            | `AlreadyStartedError`, `NotStartedError`, … |

## Coming next

- Phase 4: Network analyzer
- Phase 5: SPA `startNavigation` / `stopNavigation`

See the repository `docs/` for architecture and schema details.

# browser-performance-benchmark (core)

## Phase status

**Phase 6 — Cache & Compression**

```js
import {
  createBenchmark,
  formatCacheMarkdownSnippet,
  formatCompressionMarkdownSnippet,
} from 'browser-performance-benchmark'

const bench = createBenchmark()
bench.start()
const result = bench.stop()
console.log(result.cache, result.compression)
console.log(formatCacheMarkdownSnippet(result.cache))
console.log(formatCompressionMarkdownSnippet(result.compression))
```

## Key exports

| Export                                | Description                              |
| ------------------------------------- | ---------------------------------------- |
| `createBenchmark`                     | Factory with start/stop + SPA navigation |
| `analyzeCache` / `analyzeCompression` | Pure best-effort analyzers               |
| `SCHEMA_VERSION`                      | `1.4.0`                                  |

## Coming next

- Phase 7: Report generator (Markdown / Notion / HTML)

See repository `docs/api/public-api.md`.

# Public API

Phase 7 adds human-readable report generators on top of Phases 2–6.

## Package metadata

| Export           | Type     | Description |
| ---------------- | -------- | ----------- |
| `PHASE`          | `number` | `7`         |
| `SCHEMA_VERSION` | `string` | `1.4.0`     |

## Report generators (Phase 7)

Pure / Node-safe helpers (also available on `PerformanceBenchmark` instances):

| Export                               | Description                                  |
| ------------------------------------ | -------------------------------------------- |
| `generateMarkdown(result, options?)` | PR-friendly Markdown report                  |
| `generateNotion(result, options?)`   | Notion-paste-friendly Markdown               |
| `generateHTML(result, options?)`     | Standalone HTML document (optional exporter) |
| `generateJSON(result, pretty?)`      | JSON string helper                           |
| `normalizeReportOptions(options?)`   | Normalize report options                     |
| `escapeHtml(value)`                  | HTML escape utility                          |

### Instance methods

| Method                                                 | Description                                     |
| ------------------------------------------------------ | ----------------------------------------------- |
| `bench.generateMarkdown(result?, options?)`            | Uses last `stop()` result when `result` omitted |
| `bench.generateNotion(result?, options?)`              | Same                                            |
| `bench.generateHTML(result?, options?)`                | Same                                            |
| `bench.downloadMarkdown(filename?, result?, options?)` | Browser Blob download                           |
| `bench.downloadNotion(filename?, result?, options?)`   | Browser Blob download                           |
| `bench.downloadHTML(filename?, result?, options?)`     | Browser Blob download                           |
| `bench.toJSON` / `bench.downloadJSON`                  | JSON serialize / download (Phase 2)             |

### ReportOptions

| Option               | Default | Description                            |
| -------------------- | ------- | -------------------------------------- |
| `title`              | derived | Report heading override                |
| `includeResources`   | `false` | Include a truncated resource table     |
| `includeNavigations` | `true`  | Include SPA navigation segment summary |
| `maxResources`       | `50`    | Cap when `includeResources` is true    |

Reports reuse analyzer Markdown snippets for bundles, network, cache, and compression.

## Cache & compression (Phase 6)

Attached automatically on `stop()` (and on each SPA navigation segment):

| Field                | Description                                               |
| -------------------- | --------------------------------------------------------- |
| `result.cache`       | Disposition counts: memory / disk / network / unknown     |
| `result.compression` | Encoding counts: gzip / brotli / deflate / none / unknown |

### Limitations (documented heuristics)

**Cache**

1. Prefer `deliveryType === 'cache'` when Chrome exposes it; duration ≤ 5ms → `memory`, else `disk`.
2. Else `transferSize > 0` → `network`.
3. Else body size > 0 with `transferSize === 0` → `memory` / `disk` by the same duration rule.
4. Otherwise → explicit `unknown` (common for cross-origin without Timing-Allow-Origin).

**Compression**

1. Prefer `contentEncoding` when present on the resource entry (`gzip` / `br` / `deflate` / `identity`).
2. Else compare `encodedBodySize` vs `decodedBodySize`: equal-or-larger encoded → `none`; smaller encoded → `unknown` (cannot tell gzip vs brotli from sizes alone).
3. Missing sizes → `unknown`.

## SPA navigation

Requires an active `start()` session (ADR-0001). Segments include `cache` and `compression` for attributed resources.

## Not in Phase 7

- Compare engine (Phase 8)
- Adapters (Phases 9–11)

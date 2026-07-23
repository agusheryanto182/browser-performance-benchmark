# Public API

Phase 6 adds best-effort cache and compression analysis on top of Phases 2–5.

## Package metadata

| Export           | Type     | Description |
| ---------------- | -------- | ----------- |
| `PHASE`          | `number` | `6`         |
| `SCHEMA_VERSION` | `string` | `1.4.0`     |

## Cache & compression (Phase 6)

Attached automatically on `stop()` (and on each SPA navigation segment):

| Field                | Description                                               |
| -------------------- | --------------------------------------------------------- |
| `result.cache`       | Disposition counts: memory / disk / network / unknown     |
| `result.compression` | Encoding counts: gzip / brotli / deflate / none / unknown |

### Pure helpers

| Export                                  | Description                    |
| --------------------------------------- | ------------------------------ |
| `analyzeCache(resources)`               | Aggregate cache dispositions   |
| `classifyCacheDisposition(entry)`       | Classify one resource          |
| `formatCacheMarkdownSnippet(...)`       | Markdown table for cache       |
| `analyzeCompression(resources)`         | Aggregate compression kinds    |
| `classifyCompression(entry)`            | Classify one resource          |
| `formatCompressionMarkdownSnippet(...)` | Markdown table for compression |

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

Resource Timing does **not** reliably expose Content-Encoding in browsers; treat classifications as best-effort.

## SPA navigation

Requires an active `start()` session (ADR-0001). Segments include `cache` and `compression` for attributed resources.

## Not in Phase 6

- Full Markdown / Notion / HTML reporters (Phase 7)
- Compare engine (Phase 8)
- Adapters (Phases 9–11)

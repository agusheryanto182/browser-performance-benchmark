# Public API

Phase 4 adds pure network/API analysis on top of Phase 2–3 collection and bundle analysis.

## Package metadata

| Export                 | Type     | Description                                |
| ---------------------- | -------- | ------------------------------------------ |
| `VERSION`              | `string` | Package SemVer                             |
| `PACKAGE_NAME`         | `string` | Package name                               |
| `PHASE`                | `number` | Current implementation phase (`4`)         |
| `PHASE_STATUS`         | `string` | Human-readable phase status                |
| `SCHEMA_VERSION`       | `string` | `BenchmarkResult` schema version (`1.2.0`) |
| `DEFAULT_RESOURCE_CAP` | `number` | Default resource entry cap (`1000`)        |

## Factory / instance methods

Unchanged from Phase 2: `createBenchmark`, `start`, `stop`, `toJSON`, `downloadJSON`, `getState`, `getLastResult`, `reset`.

`stop()` now includes both `bundles` and `network`.

## Pure analyzers

| Export                                  | Phase | Description                                 |
| --------------------------------------- | ----- | ------------------------------------------- |
| `analyzeBundles(resources)`             | 3     | JS/CSS size analysis                        |
| `formatBundlesMarkdownSnippet(bundles)` | 3     | Markdown table hook                         |
| `analyzeNetwork(resources)`             | 4     | API-like request analysis                   |
| `classifyNetworkKind(resource)`         | 4     | `'fetch'` \| `'xhr'` \| `'other'` \| `null` |
| `formatNetworkMarkdownSnippet(network)` | 4     | Markdown summary hook                       |

### Network classification rules

1. `initiatorType === 'xmlhttprequest'` → `xhr`
2. `initiatorType === 'fetch'` → `fetch`
3. Else if path matches `/api`, `/graphql`, `/rest/`, or `/vN/` **and** is not a static asset → `other`
4. Otherwise → not an API

Static asset extensions (`.js`, `.css`, images, fonts, …) are never classified as APIs.

HTTP `responseStatus` is collected when Resource Timing exposes it (not available in all browsers).

## BenchmarkResult (schema `1.2.0`)

Adds:

```ts
network: {
  count, fetchCount, xhrCount, otherCount,
  totals: { duration, transferSize, encodedBodySize, decodedBodySize },
  slowest: NetworkApiSummary | null,
  largest: NetworkApiSummary | null,
  statusCounts: Record<string, number>,
  unknownStatusCount: number,
}
```

`resources[]` may include optional `responseStatus`.

## Not in Phase 4

- SPA `startNavigation` / `stopNavigation` (Phase 5)
- Cache / compression analyzers (Phase 6)
- Full Markdown / Notion / compare reporters (Phases 7–8)

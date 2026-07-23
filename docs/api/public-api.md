# Public API

Phase 3 adds pure bundle analysis on top of the Phase 2 lifecycle and JSON export.

## Package metadata

| Export                 | Type     | Description                                |
| ---------------------- | -------- | ------------------------------------------ |
| `VERSION`              | `string` | Package SemVer                             |
| `PACKAGE_NAME`         | `string` | Package name                               |
| `PHASE`                | `number` | Current implementation phase (`3`)         |
| `PHASE_STATUS`         | `string` | Human-readable phase status                |
| `SCHEMA_VERSION`       | `string` | `BenchmarkResult` schema version (`1.1.0`) |
| `DEFAULT_RESOURCE_CAP` | `number` | Default resource entry cap (`1000`)        |

## Factory

```js
import { createBenchmark } from 'browser-performance-benchmark'

const bench = createBenchmark({
  collectNavigation: true,
  collectPaint: true,
  collectResources: true,
  resourceBufferSize: 1000,
  redactQueryParams: false,
})
```

## Instance methods

| Method                             | Description                                                           |
| ---------------------------------- | --------------------------------------------------------------------- |
| `start(options?)`                  | Begin collection. Throws `AlreadyStartedError` if already collecting. |
| `stop()`                           | Stop and return a frozen `BenchmarkResult` (includes `bundles`).      |
| `getState()`                       | `'idle'` \| `'collecting'`                                            |
| `getLastResult()`                  | Last `stop()` result or `null`                                        |
| `reset()`                          | Abort in-progress collection without a result                         |
| `toJSON(result?, pretty?)`         | Serialize result (defaults to last result)                            |
| `downloadJSON(filename?, result?)` | Browser-only Blob download                                            |

## Pure analyzers (Phase 3)

| Export                                  | Description                                  |
| --------------------------------------- | -------------------------------------------- |
| `analyzeBundles(resources)`             | Derive JS/CSS counts, sizes, largest, totals |
| `classifyBundleKind(resource)`          | `'js'` \| `'css'` \| `null`                  |
| `formatBundlesMarkdownSnippet(bundles)` | Markdown table hook for future reporters     |

## Errors

| Class                         | Code                      |
| ----------------------------- | ------------------------- |
| `AlreadyStartedError`         | `ALREADY_STARTED`         |
| `NotStartedError`             | `NOT_STARTED`             |
| `UnsupportedEnvironmentError` | `UNSUPPORTED_ENVIRONMENT` |
| `BenchmarkError`              | base class                |

## BenchmarkResult (schema `1.1.0`)

```ts
{
  schemaVersion: '1.1.0',
  meta: {
    createdAt: string,
    durationMs: number,
    warnings: string[],
    userAgent?: string,
    url?: string,
    title?: string,
  },
  navigation?: NavigationTimingSummary,
  paint?: { firstPaint: number|null, firstContentfulPaint: number|null },
  resources: ResourceEntryNormalized[],
  bundles: {
    js: { count, transferSize, encodedBodySize, decodedBodySize },
    css: { count, transferSize, encodedBodySize, decodedBodySize },
    totals: { count, transferSize, encodedBodySize, decodedBodySize },
    largest: { name, kind: 'js'|'css', transferSize, encodedBodySize, decodedBodySize } | null,
    unknownSizeCount: number,
  },
}
```

Size fields of `0` are common for cross-origin resources without `Timing-Allow-Origin`. Those resources still count toward `count` / `unknownSizeCount`.

## Not in Phase 3

- `startNavigation` / `stopNavigation` (Phase 5)
- Network / cache analyzers (Phases 4, 6)
- Full Markdown / Notion / compare reporters (Phases 7–8)

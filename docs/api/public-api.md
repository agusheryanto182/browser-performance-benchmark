# Public API

Phase 2 ships the core lifecycle and JSON export. Later phases add SPA navigation, analyzers, compare, and Markdown/Notion reporters.

## Package metadata

| Export                 | Type     | Description                                |
| ---------------------- | -------- | ------------------------------------------ |
| `VERSION`              | `string` | Package SemVer                             |
| `PACKAGE_NAME`         | `string` | Package name                               |
| `PHASE`                | `number` | Current implementation phase (`2`)         |
| `PHASE_STATUS`         | `string` | Human-readable phase status                |
| `SCHEMA_VERSION`       | `string` | `BenchmarkResult` schema version (`1.0.0`) |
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

| Method                             | Description                                                                   |
| ---------------------------------- | ----------------------------------------------------------------------------- |
| `start(options?)`                  | Begin collection. Throws `AlreadyStartedError` if already collecting.         |
| `stop()`                           | Stop and return a frozen `BenchmarkResult`. Throws `NotStartedError` if idle. |
| `getState()`                       | `'idle'` \| `'collecting'`                                                    |
| `getLastResult()`                  | Last `stop()` result or `null`                                                |
| `reset()`                          | Abort in-progress collection without a result                                 |
| `toJSON(result?, pretty?)`         | Serialize result (defaults to last result)                                    |
| `downloadJSON(filename?, result?)` | Browser-only Blob download                                                    |

## Errors

| Class                         | Code                      |
| ----------------------------- | ------------------------- |
| `AlreadyStartedError`         | `ALREADY_STARTED`         |
| `NotStartedError`             | `NOT_STARTED`             |
| `UnsupportedEnvironmentError` | `UNSUPPORTED_ENVIRONMENT` |
| `BenchmarkError`              | base class                |

## BenchmarkResult (schema `1.0.0`)

```ts
{
  schemaVersion: '1.0.0',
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
}
```

Missing browser APIs produce `meta.warnings` and omit the related section (or empty `resources`).

## Not in Phase 2

- `startNavigation` / `stopNavigation` (Phase 5)
- Bundle / network / cache analyzers (Phases 3–6)
- `compare`, Markdown / Notion reporters (Phases 7–8)

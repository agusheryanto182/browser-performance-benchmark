# Public API

Phase 5 adds SPA navigation segment measurement on top of Phases 2–4.

## Package metadata

| Export           | Type     | Description |
| ---------------- | -------- | ----------- |
| `PHASE`          | `number` | `5`         |
| `SCHEMA_VERSION` | `string` | `1.3.0`     |

## SPA navigation

Requires an active `start()` session (ADR-0001).

```js
const bench = createBenchmark()
bench.start()
bench.startNavigation('dashboard')
// ... client-side route change / data loads ...
const segment = bench.stopNavigation()
const result = bench.stop()
console.log(result.navigations)
```

| Method                    | Description                                                                                                             |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `startNavigation(label?)` | Open a segment. Throws `NotStartedError` if idle; `NavigationAlreadyStartedError` if nested.                            |
| `stopNavigation()`        | Close segment, attribute resources with `startTime` in `[start, end]`. Throws `NavigationNotStartedError` if none open. |
| `getState()`              | `'idle'` \| `'collecting'` \| `'navigationCollecting'`                                                                  |

If `stop()` is called while a segment is open, the engine auto-closes it and adds a warning.

### NavigationSegmentResult

```ts
{
  label: string,
  startTime: number,
  endTime: number,
  durationMs: number,
  resources: ResourceEntryNormalized[],
  bundles: BundleAnalysis,
  network: NetworkAnalysis,
  warnings: string[],
}
```

`BenchmarkResult.navigations` is always an array (possibly empty).

## Pure helpers

| Export                                              | Description                |
| --------------------------------------------------- | -------------------------- |
| `attributeResourcesInWindow(resources, start, end)` | Filter by startTime window |
| `buildNavigationSegment(...)`                       | Build a segment object     |

## Errors (Phase 5)

| Class                           | Code                         |
| ------------------------------- | ---------------------------- |
| `NavigationAlreadyStartedError` | `NAVIGATION_ALREADY_STARTED` |
| `NavigationNotStartedError`     | `NAVIGATION_NOT_STARTED`     |

## Not in Phase 5

- Cache / compression (Phase 6)
- Full Markdown / Notion / compare reporters (Phases 7–8)

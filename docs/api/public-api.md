# Public API

Phase 8 adds before/after comparison on top of Phases 2–7.

## Package metadata

| Export                      | Type     | Description               |
| --------------------------- | -------- | ------------------------- |
| `PHASE`                     | `number` | `8`                       |
| `SCHEMA_VERSION`            | `string` | `1.4.0` (BenchmarkResult) |
| `COMPARISON_SCHEMA_VERSION` | `string` | `1.0.0`                   |

## Comparison (Phase 8)

Pure / Node-safe:

| Export                                           | Description                          |
| ------------------------------------------------ | ------------------------------------ |
| `compare(before, after, options?)`               | Diff two `BenchmarkResult` documents |
| `formatComparisonMarkdown(comparison, options?)` | Markdown report for a comparison     |
| `normalizeCompareOptions(options?)`              | Normalize thresholds                 |
| `COMPARE_METRICS`                                | Stable metric key catalog            |

Instance methods: `bench.compare(...)`, `bench.generateComparisonMarkdown(...)`.

### CompareOptions

| Option              | Default   | Description                                       |
| ------------------- | --------- | ------------------------------------------------- |
| `absoluteThreshold` | `0`       | Min absolute increase to count as regression      |
| `percentThreshold`  | `5`       | Min percent increase to count as regression       |
| `comparedAt`        | now (ISO) | Override timestamp (tests / reproducible reports) |

Regression rule (higher-is-worse metrics):  
`delta > absoluteThreshold` **and** (`percent` is null **or** `percent >= percentThreshold`).

### Stable metric keys

Examples: `navigation.duration`, `paint.firstContentfulPaint`, `bundles.totals.transferSize`, `network.totals.duration`, `cache.counts.network`, `resources.count`.

Resources are matched by exact URL (`name`); order is ignored. Output includes `added` / `removed` / `changed`.

### Errors

| Error                 | When                                             |
| --------------------- | ------------------------------------------------ |
| `InvalidResultError`  | Malformed input (`path` property set)            |
| `SchemaMismatchError` | Schema **major** versions differ (or unparsable) |

Minor/patch schema differences are allowed with a warning.

## Report generators (Phase 7)

| Export                                                 | Description            |
| ------------------------------------------------------ | ---------------------- |
| `generateMarkdown` / `generateNotion` / `generateHTML` | Human-readable exports |
| `downloadMarkdown` / `downloadNotion` / `downloadHTML` | Browser Blob downloads |

## Not in Phase 8

- Bookmarklet / extension / CLI adapters (Phases 9–11)

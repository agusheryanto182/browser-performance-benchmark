# Public API

Phase 9 adds a bookmarklet adapter. Core APIs from Phases 2–8 remain unchanged.

## Package metadata

| Export                      | Type     | Description               |
| --------------------------- | -------- | ------------------------- |
| `PHASE`                     | `number` | `9`                       |
| `SCHEMA_VERSION`            | `string` | `1.4.0` (BenchmarkResult) |
| `COMPARISON_SCHEMA_VERSION` | `string` | `1.0.0`                   |

## Bookmarklet (Phase 9)

Built artifact (not an npm named export):

| Path                                                | Description                     |
| --------------------------------------------------- | ------------------------------- |
| `adapters/bookmarklet/dist/bpb-bookmarklet.iife.js` | Minified IIFE (`npm run build`) |
| `window.__BPB_BOOKMARKLET__`                        | Runtime controller after load   |

See [bookmarklet guide](../guides/bookmarklet.md).

## Comparison (Phase 8)

| Export                                           | Description                          |
| ------------------------------------------------ | ------------------------------------ |
| `compare(before, after, options?)`               | Diff two `BenchmarkResult` documents |
| `formatComparisonMarkdown(comparison, options?)` | Markdown report for a comparison     |

### CompareOptions

| Option              | Default   | Description                                  |
| ------------------- | --------- | -------------------------------------------- |
| `absoluteThreshold` | `0`       | Min absolute increase to count as regression |
| `percentThreshold`  | `5`       | Min percent increase to count as regression  |
| `comparedAt`        | now (ISO) | Override timestamp                           |

### Errors

| Error                 | When                                  |
| --------------------- | ------------------------------------- |
| `InvalidResultError`  | Malformed input (`path` property set) |
| `SchemaMismatchError` | Schema **major** versions differ      |

## Report generators (Phase 7)

| Export                                                 | Description            |
| ------------------------------------------------------ | ---------------------- |
| `generateMarkdown` / `generateNotion` / `generateHTML` | Human-readable exports |
| `downloadMarkdown` / `downloadNotion` / `downloadHTML` | Browser Blob downloads |

## Not in Phase 9

- Browser extension (Phase 10)
- CLI / Playwright / GitHub Action (Phase 11)

# Public API

Phase 11 adds CLI / Playwright / GitHub Action adapters. Core APIs remain unchanged.

## Package metadata

| Export                      | Type     | Description |
| --------------------------- | -------- | ----------- |
| `PHASE`                     | `number` | `11`        |
| `SCHEMA_VERSION`            | `string` | `1.5.0`     |
| `COMPARISON_SCHEMA_VERSION` | `string` | `1.1.0`     |

## CLI (Phase 11)

```bash
npm run bpb -- help
npm run bpb -- run --url <url> --out after.json [--storage-state auth.json]
npm run bpb -- compare --before before.json --after after.json --out diff.md
```

`run` flags beyond `--url` / `--out`:

| Flag                         | Default       | Purpose                                          |
| ---------------------------- | ------------- | ------------------------------------------------ |
| `--storage-state <file>`     | —             | Playwright `storageState` with auth cookies      |
| `--wait-until <state>`       | `networkidle` | Playwright navigation wait                       |
| `--settle-ms <n>`            | `500`         | Wait between `start()` and `stop()`              |
| `--headed`                   | off           | Show the browser                                 |
| `--resource-buffer-size <n>` | `5000`        | Resource Timing entries the browser keeps        |
| `--expect-url <url>`         | requested URL | Expected landing URL when a redirect is intended |
| `--allow-redirect`           | off           | Do not fail when the page lands elsewhere        |

`run` aborts when the page lands on a different URL than requested, or when the main document
returns HTTP >= 400. Both are almost always an expired session, and measuring the login or 404
page would silently corrupt a before/after comparison.

## Playwright helper

```js
import {
  runBenchmarkForUrl,
  collectBenchmarkOnPage,
  assertExpectedUrl,
  isSameTarget,
  normalizeTarget,
  DEFAULT_RESOURCE_TIMING_BUFFER_SIZE,
} from '../adapters/playwright/src/index.js'
```

Requires `npm run build` (page-runner IIFE) and `npx playwright install chromium`.

## SPA segments: provisional vs final

`stopNavigation()` returns a **provisional** segment. A resource entry only reaches the
timeline once its response is fully received, so a request finishing in the last few
milliseconds of a segment is not yet visible — in practice that is the slowest request.
`stop()` re-attributes every stored segment against the final resource list, so
`result.navigations` is the authoritative view.

## GitHub Action

```yaml
- uses: ./adapters/github-action
  with:
    before: before.json
    after: after.json
```

## Extension / Bookmarklet

See [extension.md](../guides/extension.md) and [bookmarklet.md](../guides/bookmarklet.md).

## Compare / reports

`compare`, `formatComparisonMarkdown`, `generateMarkdown` / `Notion` / `HTML`.

## Schema 1.5.0 — measurement honesty (additive, MAJOR unchanged)

`compare()` only requires a matching MAJOR, so 1.4.0 and 1.5.0 results still compare.

| Addition                   | Shape                        | Why                                                                                                                                                                                                                                                                                                |
| -------------------------- | ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `network.unknownSizeCount` | `number`                     | API responses whose sizes are all `0`. Such a response can never win `network.largest`, which is now `null` when nothing is measurable — a `0`-byte tie-break was reported as the largest response.                                                                                                |
| `httpErrors`               | `HttpErrorAnalysis`          | Failed responses (status >= 400) across **all** resources. `network.statusCounts` only covers API-like requests, so a broken image, stylesheet, or font was invisible in every report.                                                                                                             |
| `meta.recording`           | `RecordingWindow` (optional) | `startTime` / `endTime` in the document time origin plus resource counts before, inside, and after the window. `start()` seeds from the existing Resource Timing buffer, so `meta.durationMs` never described the same span as the resource list. Omitted when `performance.now()` is unavailable. |

New analyzer exports: `analyzeHttpErrors`, `classifyHttpStatus`, `formatHttpErrorsMarkdownSnippet`,
`HTTP_ERROR_MIN_STATUS`, `analyzeWindowCoverage`.

Warnings in `meta.warnings` now fire once unknown rows reach `UNKNOWN_WARNING_RATIO` (50%) of a data
set and name the ratio (`Cache analysis: 14/21 resource(s) …`). The previous all-or-nothing check
stayed silent at 85% unknown.

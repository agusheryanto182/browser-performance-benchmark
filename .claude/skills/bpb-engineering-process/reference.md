# Phase roadmap & current state

Source: `docs/PHASE_0_ARCHITECTURE_AND_ENGINEERING_DESIGN.md`
Defaults: `docs/decisions/ADR-0001-phase-1-defaults.md`

## Current repo state

- Phases 0–11 implemented for the v1 toolkit; Phase 12 (authenticated-app hardening/demo) is the most recent work on `master`.
- Core library + bookmarklet + MV3 extension + CLI / Playwright / GitHub Action adapters all exist.
- `npm run build` produces three IIFEs: bookmarklet, extension page script, page-runner.
- Always re-read `README.md`'s status table and `docs/architecture/overview.md` for the live phase status — this file is a map, not the source of truth.

## Phases

| Phase | Goal                      | Key deliverables                                                    |
| ----- | ------------------------- | ------------------------------------------------------------------- |
| 0     | Planning                  | Design doc only                                                     |
| 1     | Project init              | Folders, lint/format/test, docs — **no benchmark logic**            |
| 2     | Core engine               | `createBenchmark`, `start`, `stop`, Navigation/Paint/Resource, JSON |
| 3     | Bundle analyzer           | JS/CSS sizes, largest, totals                                       |
| 4     | Network analyzer          | fetch/XHR heuristics, slowest/largest                               |
| 5     | SPA navigation            | `startNavigation` / `stopNavigation` (requires active `start()`)    |
| 6     | Cache & compression       | memory/disk/network; gzip/brotli best-effort                        |
| 7     | Reports                   | Markdown, Notion Markdown, optional HTML                            |
| 8     | Compare                   | `compare(before, after)` + comparison reports                       |
| 9     | Bookmarklet               | Single-file IIFE + floating panel + first real `build`              |
| 10    | Extension                 | MV3, least privilege (`activeTab` + `scripting` only)               |
| 11    | CLI / Playwright / Action | CI automation, authenticated `storageState`                         |
| 12    | Authenticated apps        | Auth guidance, demo page, security hardening                        |

## Public API surface (`packages/core/src/index.js`)

```text
createBenchmark(options?) → PerformanceBenchmark
  start(options?) / stop() → BenchmarkResult
  startNavigation(label?) / stopNavigation() → NavigationSegmentResult
  getState() / getLastResult() / reset()
  toJSON(result?, pretty?) / downloadJSON(filename?, result?)
  generateMarkdown|generateNotion|generateHTML(result?, options?)
  downloadMarkdown|downloadNotion|downloadHTML(filename?, result?, options?)
  compare(before, after, options?) / generateComparisonMarkdown(before, after, options?)

Pure, Node-safe helpers: compare, formatComparisonMarkdown, normalizeCompareOptions,
generateJSON/Markdown/Notion/HTML, escapeHtml, normalizeReportOptions,
analyzeBundles/Network/Cache/Compression (+ classify* + format*MarkdownSnippet),
attributeResourcesInWindow, buildNavigationSegment

Constants: VERSION, PACKAGE_NAME, PHASE, PHASE_STATUS, SCHEMA_VERSION,
DEFAULT_RESOURCE_CAP (1000), COMPARE_METRICS, COMPARISON_SCHEMA_VERSION

Typed errors: BenchmarkError, AlreadyStartedError, NotStartedError,
UnsupportedEnvironmentError, NavigationAlreadyStartedError,
NavigationNotStartedError, InvalidResultError, SchemaMismatchError
```

## ADR-0001 defaults (accepted)

- `packages/core` under npm workspaces; published name `browser-performance-benchmark`
- Throw typed errors; navigation requires an active `start()`
- Web Vitals optional after core timings; HTML report optional in Phase 7
- Factory only (no singleton) until Phase 9; URL redaction off by default; resource cap 1000
- Vanilla JS + JSDoc (no TypeScript for v1 core); auth story is in-page first

## Result shape (conceptual)

`BenchmarkResult`: `schemaVersion`, `meta` (incl. `warnings`), `navigation`, `paint`, `resources`, `bundles`, `network`, `cache`, `compression`, `navigations?`.

`SCHEMA_VERSION` lives in `packages/core/src/schema/constants.js`; `COMPARISON_SCHEMA_VERSION` in `packages/core/src/compare/metricsCatalog.js` — they version independently.

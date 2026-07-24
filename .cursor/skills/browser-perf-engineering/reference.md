# Phase roadmap & API reference

Source: `docs/PHASE_0_ARCHITECTURE_AND_ENGINEERING_DESIGN.md`  
Defaults: `docs/decisions/ADR-0001-phase-1-defaults.md`  
Verification Gate: see section in `SKILL.md`

## Current repo state

- Phases 0–9 approved/complete; Phase 10 MV3 extension implemented (awaiting Verification Gate + approval)
- Core exports lifecycle, analyzers, reporters, `compare`, schema `1.4.0` / comparison `1.0.0`
- `npm run build` → bookmarklet IIFE + extension package (esbuild)
- Quality via root scripts; CI: format, lint, typecheck, coverage, build

## Phases

| Phase | Goal                      | Key deliverables                                                    |
| ----- | ------------------------- | ------------------------------------------------------------------- |
| 0     | Planning                  | Design doc only                                                     |
| 1     | Project init              | Folders, lint/format/test, docs — **no benchmark logic**            |
| 2     | Core engine               | `createBenchmark`, `start`, `stop`, Navigation/Paint/Resource, JSON |
| 3     | Bundle analyzer           | JS/CSS sizes, largest, totals                                       |
| 4     | Network analyzer          | fetch/XHR heuristics, slowest/largest                               |
| 5     | Navigation                | `startNavigation` / `stopNavigation` (requires active `start()`)    |
| 6     | Cache & compression       | memory/disk/network; gzip/brotli best-effort                        |
| 7     | Reports                   | Markdown, Notion Markdown, optional HTML                            |
| 8     | Compare                   | `compare(before, after)` + comparison reports                       |
| 9     | Bookmarklet               | Single-file IIFE (+ first real `build` likely)                      |
| 10    | Extension                 | MV3, least privilege                                                |
| 11    | CLI / Playwright / Action | CI automation, authenticated `storageState`                         |

## Planned public API (do not ship early)

```text
createBenchmark(options?) → PerformanceBenchmark

start(options?)
stop() → BenchmarkResult
startNavigation(label?)
stopNavigation() → NavigationSegmentResult
compare(before, after, options?) → ComparisonResult
toJSON(result?, pretty?)
downloadJSON(filename?, result?)
generateMarkdown(result?, options?)
generateNotion(result?, options?)
generateHTML?(result?, options?)
getState() / getLastResult() / reset()
```

Pure helpers (Node-safe from Phase 8): `compare`, `generateMarkdown`, `generateNotion`, `generateHTML`.

## ADR-0001 defaults (accepted)

- `packages/core` workspaces; package name `browser-performance-benchmark`
- Throw typed errors; navigation requires active `start()`
- Web Vitals optional after core timings; HTML optional in Phase 7
- Factory only until Phase 9; redaction off; resource cap 1000
- JS + JSDoc; auth in-page first

## Result shape (conceptual)

`BenchmarkResult`: `schemaVersion`, `meta` (incl. `warnings`), `navigation`, `paint`, `resources`, `bundles`, `network`, `cache`, `compression`, `navigations?`.

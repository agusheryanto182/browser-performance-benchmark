---
name: bpb-core-architecture
description: >-
  Module boundaries, dependency rules, and coding conventions for packages/core in
  the browser-performance-benchmark toolkit — vanilla ESM + JSDoc, pure analyzers,
  feature detection, frozen results, schema versioning. Use when adding or editing
  anything under packages/core/src (collectors, analyzers, navigation, reporters,
  compare, schema, errors, api, engine), changing the result shape or public
  exports, or adding a compare metric or report section.
---

# BPB — Core Architecture & Conventions

Living architecture: `docs/architecture/overview.md` · Full design: `docs/PHASE_0_ARCHITECTURE_AND_ENGINEERING_DESIGN.md`

## Dependency direction (enforced by review)

```text
adapters/* → packages/core

adapters → api → engine → collectors
                   ↘ analyzers / navigation
api → reporters / compare
```

Forbidden: `core → adapters`, `collectors → reporters`, `collectors → analyzers`. Collectors emit raw signals only; anything derived belongs in `analyzers/`.

## Module responsibilities

| Area                 | Responsibility                                                       |
| -------------------- | -------------------------------------------------------------------- |
| `api/`               | Public facade only (`createBenchmark`, `PerformanceBenchmark`)       |
| `engine/`            | Lifecycle / state machine (`BenchmarkEngine`), owns collectors       |
| `collectors/`        | Raw Performance signals; no business summaries                       |
| `analyzers/`         | Pure derived metrics (bundles, network, cache, compression)          |
| `navigation/`        | SPA segments: `buildNavigationSegment`, `attributeResourcesInWindow` |
| `compare/`           | Pure before/after diffs — must stay Node-safe                        |
| `reporters/`         | JSON / Markdown / Notion / HTML output                               |
| `browserIo/`         | Blob downloads only (`downloadJson`, `downloadText`)                 |
| `schema/`, `errors/` | Result shape, constants, typedefs, typed error classes               |
| `utils/`             | Feature detection, freeze, option normalization, redaction, label    |

Keep modules small and single-purpose — prefer under 200 lines. Analyzers, compare, and reporters must be **pure functions** (no `performance`, no DOM, no I/O) so they run in Node and in tests.

## Stack (locked for v1)

| Choice       | Rule                                                                                                   |
| ------------ | ------------------------------------------------------------------------------------------------------ |
| Language     | Vanilla JS ESM + JSDoc with `checkJs` (`jsconfig.json`, `strict: true`) — not TypeScript for v1 core   |
| Browser APIs | Performance, PerformanceObserver, Navigation/Paint/Resource Timing, Blob, `URL.createObjectURL`        |
| Runtime deps | None. `packages/core` has zero `dependencies` and `sideEffects: false`                                 |
| API style    | `createBenchmark()` factory; throw typed errors; no singleton in core (bookmarklet owns the singleton) |
| Schema       | Every result carries `schemaVersion`                                                                   |

## Conventions to match

- **ESM only**, no file extensions omitted — always `import { x } from './x.js'`.
- **JSDoc on every exported function**, with typedef imports rather than inline shapes:
  `@param {import('../schema/types.js').ResourceEntryNormalized[]} resources`.
  `eslint-plugin-jsdoc` runs with `publicOnly: true`; tests and `schema/types.js` are exempt.
- **Feature-detect, never UA-sniff.** Use `utils/featureDetect.js` (`hasPerformance`, `hasPerformanceObserver`, `supportsEntryType`). A missing API adds a string to `meta.warnings` and omits that section — it must never throw.
- **Defensive input handling** in pure functions: `Array.isArray(x) ? x : []`, size readers that coerce missing/invalid values to `0`, `try/catch` around `new URL(...)`.
- **Track honesty signals** rather than guessing — e.g. `unknownSizeCount` for cross-origin resources that report `0` bytes.
- **Results are frozen** via `utils/freeze.js` before being returned; treat `BenchmarkResult` as immutable.
- **Typed errors only** — extend `BenchmarkError` in `errors/`, never throw bare `Error` from public paths.
- Prettier owns formatting (no semicolons, single quotes, 100 cols per `.prettierrc.json`); ESLint owns correctness. Run `npm run format` rather than hand-aligning.

## Adding to core — the usual paths

**New analyzer:** add `analyzers/<name>Analyzer.js` (pure: `analyze<Name>(resources)` + `classify<Name>(resource)`) and a matching `formatNameMarkdown.js` snippet formatter; export both from `analyzers/index.js`; wire the section into `engine/BenchmarkEngine.js` result assembly and `reporters/sections.js`; extend `schema/types.js` and bump `SCHEMA_VERSION` if the result shape changes.

**New collector:** add `collectors/<name>Collector.js` returning raw normalized entries; export from `collectors/index.js`; the engine (not the collector) decides when to start/stop it and cleans up in `_cleanupCollectors()`.

**New compare metric:** append to `COMPARE_METRICS` in `compare/metricsCatalog.js` with `{ key, label, higherIsWorse }`. Keys are dotted paths into `BenchmarkResult` and are a **stable contract** — never rename one without bumping `COMPARISON_SCHEMA_VERSION`.

**New report section:** build it in `reporters/sections.js` by reusing the analyzer snippet formatters so Markdown, Notion, and HTML stay consistent; escape all interpolated text through `reporters/htmlEscape.js` for HTML.

**New public export:** add it to `packages/core/src/index.js`, document it in `docs/api/public-api.md`, and treat it as a public API change requiring approval (see `bpb-engineering-process`).

## Schema versioning

- `SCHEMA_VERSION` (`schema/constants.js`) — bump MAJOR only for incompatible shape changes; additive sections bump MINOR.
- `COMPARISON_SCHEMA_VERSION` (`compare/metricsCatalog.js`) versions comparison documents independently.
- `compare()` throws `SchemaMismatchError` across incompatible inputs — there is a regression test for this (`tests/regression/compareSchemaMismatch.test.js`).
- Update `docs/api/public-api.md` whenever `PHASE` or either schema version changes.

## Security & privacy

- Never capture credentials, passwords, or auth tokens; never read cookie or storage values into results.
- The auth story is an already-authenticated in-page session — see `docs/guides/authenticated-apps.md`.
- URL redaction (`utils/redactUrl.js`) is **off by default** (ADR-0001); reports may contain internal URLs, so document that in output aimed at users.
- Resource capture is capped at `DEFAULT_RESOURCE_CAP` (1000) to bound memory.

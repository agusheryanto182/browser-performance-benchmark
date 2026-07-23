# Phase 0 — Software Architecture & Engineering Design Document

**Project:** Browser Performance Benchmark Toolkit  
**Document type:** Architecture & Engineering Design (Phase 0)  
**Status:** APPROVED — Phase 1 implementation started under Appendix A defaults (see ADR-0001)  
**Date:** 2026-07-23  
**License:** MIT  
**Language:** Vanilla JavaScript (ES Modules)  
**Implementation status:** Phase 0 approved. Phase 1 scaffolding complete — awaiting approval before Phase 2.

---

## Document Control


| Field          | Value                                          |
| -------------- | ---------------------------------------------- |
| Version        | 0.1.0-draft                                    |
| Audience       | Maintainers, contributors, reviewers           |
| Related phases | Phase 1–11 (implementation after approval)     |
| Change policy  | Architecture changes require explicit approval |


---



## 1. Project Summary



### 1.1 Problem Statement

Web application teams need reliable, repeatable browser performance measurements for authenticated applications. Existing tools often:

- Focus on public / unauthenticated pages
- Are heavyweight (full Lighthouse / Puppeteer stacks) for simple in-page capture
- Are hard to embed as a library, bookmarklet, or extension from one shared core
- Produce reports that are difficult to compare across deploys or PRs
- Do not cleanly separate collection, analysis, comparison, and reporting

Teams building Laravel, React, Vue, Next.js, Nuxt, Angular, and other SPA/MPA apps need a **single, modular core** that can:

1. Collect browser-native performance signals
2. Analyze bundles, network, cache, and navigation
3. Export downloadable reports
4. Compare before/after results
5. Evolve into bookmarklet, extension, Playwright CLI, npm package, and CI integrations **without rewriting collection logic**



### 1.2 Project Goals

1. Ship a **production-quality**, maintainable, testable open-source toolkit.
2. Prefer **browser-native APIs** (Performance, PerformanceObserver, Resource Timing, Navigation Timing, Paint Timing, Blob, `URL.createObjectURL`).
3. Provide a **stable public API** for start/stop collection, SPA navigation measurement, comparison, and report generation.
4. Support **authenticated applications** by running in the user’s browser session (cookies, storage, auth headers already present).
5. Design a **shared core** that can be packaged later as:
  - Browser script / bookmarklet
  - Browser extension
  - NPM package
  - Playwright / CLI runner
  - GitHub Action / CI job
6. Enforce **high test coverage**, documentation, and open-source hygiene from day one.



### 1.3 Target Users


| Persona                         | Need                                                             |
| ------------------------------- | ---------------------------------------------------------------- |
| Frontend / full-stack engineers | Measure page and SPA navigation performance in real apps         |
| Performance engineers           | Collect Resource/Navigation/Paint timing and analyze regressions |
| QA / SDET                       | Repeatable benchmarks and regression checks                      |
| Platform / DevOps               | CI-friendly comparison of before/after artifacts                 |
| Open-source contributors        | Clear modules, tests, and contribution path                      |
| Maintainers                     | Predictable versioning, API stability, release process           |




### 1.4 Scope (Phase 0 → planned product)

**In scope (product vision):**

- Core library (ESM) for collection, analysis, comparison, reporting
- Metrics from browser Performance APIs
- Bundle / network / cache / compression analysis
- SPA navigation benchmarking
- JSON / Markdown / Notion-oriented Markdown reports (HTML optional)
- Before/after comparison
- Future distribution: bookmarklet, extension, CLI, Playwright, GitHub Action

**In scope (Phase 0 only):**

- This design document
- Open questions requiring product decisions before Phase 1



### 1.5 Non-Goals

The following are **out of scope** for the core product (unless later approved):

- Replacing Lighthouse / WebPageTest as a full audit suite
- Server-side APM / RUM backend (Datadog, New Relic, etc.)
- Synthetic multi-location lab infrastructure
- Automatic performance “scoring” as a single magic number (optional later; not core)
- Capturing or storing credentials, passwords, or auth tokens
- Non-browser environments as the primary runtime (Node only as a test/host/CLI wrapper later)
- Framework-specific plugins for every UI framework in v1
- Real User Monitoring (RUM) at scale / telemetry pipelines
- Visual regression or accessibility auditing
- TypeScript rewrite as a blocker for v1 (see Engineering Decisions)

---



## 2. Functional Requirements



### 2.1 Must Have (MVP core — Phases 1–8)


| ID     | Requirement                                                                                                   |
| ------ | ------------------------------------------------------------------------------------------------------------- |
| FR-M1  | Initialize project with lint, format, test, docs, and folder structure                                        |
| FR-M2  | `start()` begins performance observation and session state                                                    |
| FR-M3  | `stop()` ends observation and returns a structured result object                                              |
| FR-M4  | Collect Navigation Timing metrics                                                                             |
| FR-M5  | Collect Paint Timing metrics (FP, FCP where available)                                                        |
| FR-M6  | Collect Resource Timing entries                                                                               |
| FR-M7  | Export results as JSON (in-memory object + downloadable Blob)                                                 |
| FR-M8  | Bundle analysis: JS/CSS counts, transfer/encoded/decoded sizes, largest bundle, totals                        |
| FR-M9  | Network analysis: fetch/XHR classification, durations, status (when available), slowest API, largest response |
| FR-M10 | SPA navigation: `startNavigation()` / `stopNavigation()`                                                      |
| FR-M11 | Cache detection: memory cache / disk cache / network (best-effort from Resource Timing)                       |
| FR-M12 | Compression detection: gzip / brotli / none (best-effort from headers / encoding fields)                      |
| FR-M13 | Report generators: JSON, Markdown, Notion-flavored Markdown                                                   |
| FR-M14 | Comparison engine: compare two result JSON documents                                                          |
| FR-M15 | Unit + integration tests with Vitest; ≥90% line/branch/function coverage on core                              |
| FR-M16 | Public API documented with JSDoc                                                                              |
| FR-M17 | Works in authenticated pages by executing in-page (user session context)                                      |




### 2.2 Should Have


| ID    | Requirement                                                                           |
| ----- | ------------------------------------------------------------------------------------- |
| FR-S1 | Optional HTML report                                                                  |
| FR-S2 | Configurable collectors (enable/disable modules)                                      |
| FR-S3 | Configurable thresholds for “slow” resources/APIs                                     |
| FR-S4 | Largest Contentful Paint (LCP) via PerformanceObserver when supported                 |
| FR-S5 | Cumulative Layout Shift (CLS) / Interaction to Next Paint (INP) as optional observers |
| FR-S6 | Safe no-op / clear errors when APIs are missing                                       |
| FR-S7 | Example pages / demos for manual verification                                         |
| FR-S8 | CHANGELOG and SemVer from first release                                               |




### 2.3 Nice To Have


| ID    | Requirement                                                 |
| ----- | ----------------------------------------------------------- |
| FR-N1 | Custom metric hooks / plugin registration API               |
| FR-N2 | Filtering resources by URL pattern / initiator type         |
| FR-N3 | Sampling / max entry caps to limit memory on long sessions  |
| FR-N4 | Redaction helpers for sensitive URL query params in reports |
| FR-N5 | Multi-navigation session timeline in one report             |
| FR-N6 | Dark/light printable HTML report theme                      |




### 2.4 Future Features (Phases 9–11+)


| ID    | Requirement                                                        |
| ----- | ------------------------------------------------------------------ |
| FR-F1 | Bookmarklet build (IIFE / single-file minified)                    |
| FR-F2 | Browser extension (MV3) wrapping the core                          |
| FR-F3 | NPM package publish with dual ESM (+ optional CJS later if needed) |
| FR-F4 | Playwright helper / CLI to drive pages and collect results         |
| FR-F5 | GitHub Action for CI comparison of artifacts                       |
| FR-F6 | Authenticated Playwright flows via storageState / project fixtures |
| FR-F7 | Diff annotations for PR comments                                   |
| FR-F8 | Optional TypeScript types (`.d.ts`) without rewriting core to TS   |


---



## 3. Non-Functional Requirements



### 3.1 Maintainability

- Modules ≤ ~200 lines where practical; single responsibility
- No duplicated collection/report logic across distributions
- Clear dependency direction: distributions → core; never core → distributions
- Architecture docs updated every phase
- Public API changes require changelog + migration notes



### 3.2 Performance

- Collection overhead must remain low (observers + buffered reads; avoid busy loops)
- Avoid retaining unbounded PerformanceEntry arrays without caps (configurable)
- Report generation must be offline/pure relative to collected snapshots
- Library must not block main thread with large synchronous work on huge resource lists without chunking strategy (document if deferred)



### 3.3 Testability

- Pure analysis/report/compare functions take plain data in / data out
- Browser APIs mocked in unit tests (happy-dom or custom mocks)
- Integration tests cover module wiring
- Regression tests for every bugfix
- Coverage gates: **≥90%** line, branch, and function coverage for `packages/core` (or `src/` core)



### 3.4 Developer Experience

- `npm test`, `npm run lint`, `npm run format`, `npm run docs` (or equivalent) documented
- Examples for copy-paste usage
- Predictable error messages
- Zero required runtime dependencies for browser core



### 3.5 Extensibility

- Collector interface for adding metrics without rewriting engine
- Reporter interface for new formats
- Distribution adapters share one core API
- Feature flags / options object for enabling collectors



### 3.6 Browser Compatibility

**Primary targets (modern evergreen):**

- Chromium (Chrome, Edge)
- Firefox
- Safari (latest two major versions where APIs exist)

**Policy:**

- Feature-detect; degrade gracefully
- Document per-metric support matrix
- Do not polyfill Performance APIs aggressively; prefer “unsupported → omitted + warning”



### 3.7 Documentation

Per phase updates required for:

- README
- CHANGELOG
- Architecture docs
- Public API docs
- Examples
- Migration notes when APIs change
- Manual testing guide



### 3.8 Backward Compatibility

- SemVer for public API
- No silent public API renames
- Deprecation window for breaking changes (document in release strategy)
- Result JSON schema versioned (`schemaVersion` field)

---



## 4. Architecture Proposal



### 4.1 High-Level Architecture

```text
┌──────────────────────────────────────────────────────────────────────┐
│                         Distribution Adapters                        │
│  Bookmarklet │ Extension │ Playwright/CLI │ GitHub Action │ NPM App  │
└────────────────---------------┬──────────────────────────────────────┘
                                │ uses
┌───────────────────────────────▼──────────────────────────────────────┐
│                         Public API Facade                            │
│              createBenchmark() / performanceBenchmark                │
└───────────────────────────────┬──────────────────────────────────────┘
                                │ orchestrates
┌───────────────────────────────▼──────────────────────────────────────┐
│                         Benchmark Engine                             │
│         lifecycle: idle → collecting → stopped → reported            │
└───┬───────────┬───────────┬────────────┬────────────┬────────────────┘
    │           │           │            │            │
    ▼           ▼           ▼            ▼            ▼
 Collectors  Analyzers  Navigations  Comparators  Reporters
    │           │           │            │            │
    └───────────┴───────────┴─────┬──────┴────────────┘
                                  ▼
                           Result Snapshot
                        (versioned plain object)
```



### 4.2 Module Catalog



#### 4.2.1 `api` — Public Facade

**Responsibilities**

- Expose stable methods: `start`, `stop`, `startNavigation`, `stopNavigation`, `compare`, `generateMarkdown`, `generateNotion`, `downloadJson`, etc.
- Validate options and state transitions
- Return/throw consistent errors

**Dependencies**

- Engine, reporters, compare

**Does not**

- Contain metric math or DOM scraping details



#### 4.2.2 `engine` — Lifecycle Orchestrator

**Responsibilities**

- Manage session state machine
- Register/start/stop collectors
- Assemble final `BenchmarkResult`
- Coordinate SPA navigation sessions

**Dependencies**

- Collectors, analyzers, clock/time utils, id/uuid helper (local)

**State**

```text
idle → collecting → stopping → idle
                 ↘ navigationCollecting (nested or parallel mode — see Questions)
```



#### 4.2.3 `collectors/*` — Raw Signal Acquisition


| Module                          | Responsibility                                                                  |
| ------------------------------- | ------------------------------------------------------------------------------- |
| `navigationCollector`           | Navigation Timing / `performance.getEntriesByType('navigation')`                |
| `paintCollector`                | Paint Timing / paint observer                                                   |
| `resourceCollector`             | Resource Timing buffer + observer                                               |
| `webVitalsCollector` (optional) | LCP/CLS/INP observers                                                           |
| `networkProbe` (optional later) | fetch/XHR patching only if Resource Timing insufficient — **requires approval** |


**Dependencies**

- Browser Performance APIs, feature detection utils

**Rule:** Collectors emit raw normalized entries; they do not compute “largest bundle” business summaries.

#### 4.2.4 `analyzers/*` — Derived Metrics


| Module                | Responsibility                                          |
| --------------------- | ------------------------------------------------------- |
| `bundleAnalyzer`      | JS/CSS aggregation, sizes, largest, totals              |
| `networkAnalyzer`     | API-like resources, slowest, largest, status if present |
| `cacheAnalyzer`       | cache disposition from timing fields                    |
| `compressionAnalyzer` | encoding inference                                      |
| `summaryAnalyzer`     | top-level rollups                                       |


**Dependencies**

- Pure functions over collected entries + options



#### 4.2.5 `navigation` — SPA Navigation Benchmark

**Responsibilities**

- Mark start/stop boundaries (`performance.mark` / `measure` or internal timestamps)
- Attribute resources whose `startTime` falls within navigation window
- Produce navigation segment objects in the result

**Dependencies**

- Engine session, resource collector buffer, mark utils



#### 4.2.6 `compare` — Comparison Engine

**Responsibilities**

- Diff two versioned results
- Compute deltas, percent changes, added/removed resources
- Flag regressions by thresholds

**Dependencies**

- Pure data; no browser APIs required



#### 4.2.7 `reporters/*` — Output Formats


| Module                    | Output                         |
| ------------------------- | ------------------------------ |
| `jsonReporter`            | Structured JSON                |
| `markdownReporter`        | Generic Markdown               |
| `notionReporter`          | Notion-paste-friendly Markdown |
| `htmlReporter` (optional) | Standalone HTML                |


**Dependencies**

- Result snapshot only; Blob/download helpers for browser environments



#### 4.2.8 `download` / `browserIo`

**Responsibilities**

- `Blob` + `URL.createObjectURL` download triggers
- Revoke object URLs after download



#### 4.2.9 `errors` / `result`

**Responsibilities**

- Typed error codes (`NOT_STARTED`, `ALREADY_STARTED`, `UNSUPPORTED_API`, …)
- Result schema builders and validators (lightweight)



#### 4.2.10 Future adapters (not in early phases)

- `adapters/bookmarklet`
- `adapters/extension`
- `adapters/playwright`
- `adapters/cli`
- `adapters/github-action`



### 4.3 Dependencies (direction)

```text
adapters → api → engine → collectors
                      ↘ analyzers
                      ↘ navigation
api → reporters
api → compare
analyzers → (pure utils only)
reporters → (pure utils + optional browserIo)
```

**Forbidden:** collectors importing reporters; adapters imported by core.

### 4.4 Interactions & Data Flow

1. User calls `start(options)`
2. Engine validates state → `idle` only
3. Engine clears/marks session, starts collectors/observers
4. Page activity generates PerformanceEntry records
5. User calls `stop()`
6. Engine stops observers, snapshots entries
7. Analyzers produce derived sections
8. Engine returns `BenchmarkResult` (`schemaVersion`, `meta`, `navigation`, `paint`, `resources`, `bundles`, `network`, `cache`, `compression`, `warnings`)
9. User calls reporters or downloads JSON
10. Optionally `compare(before, after)` → `ComparisonResult` → report



### 4.5 State Management

- Single session object owned by engine instance
- Immutable snapshots on `stop()` (freeze or deep-copy plain object)
- No global mutable singleton required; factory `createBenchmark()` preferred for testability
- Convenience default export instance allowed **only if** documented as shared singleton for bookmarklet UX

**Recommendation:** Primary API is `createBenchmark(options) → instance`. A default singleton may be provided for bookmarklet convenience in Phase 9.

### 4.6 Error Handling


| Case                    | Behavior                                                             |
| ----------------------- | -------------------------------------------------------------------- |
| `start()` twice         | Throw `AlreadyStartedError` (or return Result/Error — see Questions) |
| `stop()` without start  | Throw `NotStartedError`                                              |
| Missing Performance API | Warning in `result.warnings`; omit section                           |
| Observer unsupported    | Skip with warning                                                    |
| Corrupt compare inputs  | Throw `InvalidResultError` with path                                 |
| Download blocked        | Throw / warn; still return string content                            |


All public methods document throw behavior in JSDoc.

---



## 5. Folder Structure

Proposed monorepo-friendly layout (even if only core exists initially):

```text
browser-performance-benchmark/
├── docs/
│   ├── PHASE_0_ARCHITECTURE_AND_ENGINEERING_DESIGN.md  # this document
│   ├── architecture/
│   │   └── overview.md           # living architecture summary
│   ├── api/
│   │   └── public-api.md         # method reference
│   ├── guides/
│   │   ├── manual-testing.md
│   │   └── authenticated-apps.md
│   └── decisions/
│       └── ADR-*.md              # architecture decision records
├── packages/
│   └── core/                     # Phase 1+ main library
│       ├── src/
│       │   ├── index.js          # public exports
│       │   ├── api/
│       │   │   └── createBenchmark.js
│       │   ├── engine/
│       │   │   └── BenchmarkEngine.js
│       │   ├── collectors/
│       │   ├── analyzers/
│       │   ├── navigation/
│       │   ├── compare/
│       │   ├── reporters/
│       │   ├── browserIo/
│       │   ├── errors/
│       │   ├── schema/
│       │   └── utils/
│       ├── tests/
│       │   ├── unit/
│       │   ├── integration/
│       │   └── regression/
│       ├── examples/
│       ├── package.json
│       └── README.md
├── adapters/                     # Phases 9–11 (empty until needed)
│   ├── bookmarklet/
│   ├── extension/
│   ├── playwright/
│   ├── cli/
│   └── github-action/
├── scripts/                      # repo tooling scripts
├── .github/
│   ├── ISSUE_TEMPLATE/
│   ├── PULL_REQUEST_TEMPLATE.md
│   └── workflows/                # CI later
├── package.json                  # workspace root
├── vitest.config.js
├── eslint.config.js
├── .prettier*
├── CHANGELOG.md
├── CONTRIBUTING.md
├── CODE_OF_CONDUCT.md
├── SECURITY.md
├── LICENSE
└── README.md
```



### Why each folder exists


| Path             | Why                                                            |
| ---------------- | -------------------------------------------------------------- |
| `docs/`          | Durable design, ADRs, guides; not buried in code comments only |
| `packages/core`  | Isolates publishable library; prepares npm package path        |
| `src/api`        | Stable facade; protects internals from accidental export       |
| `src/engine`     | Lifecycle orchestration only                                   |
| `src/collectors` | Browser I/O boundary; easiest to mock                          |
| `src/analyzers`  | Pure transforms; highest test density                          |
| `src/navigation` | SPA-specific lifecycle, separate from full-page load           |
| `src/compare`    | Pure diff engine; reusable in CI without browser               |
| `src/reporters`  | Output formats; swap without touching collectors               |
| `src/browserIo`  | Download/Blob helpers isolated from Node/CI usage              |
| `src/schema`     | Versioned result shape; compatibility anchor                   |
| `src/utils`      | Shared pure helpers (format bytes, feature detect)             |
| `tests/*`        | Unit / integration / regression separation                     |
| `examples/`      | Manual and copy-paste verification                             |
| `adapters/`      | Future distributions without polluting core                    |
| `.github/`       | OSS process templates and CI                                   |
| `scripts/`       | Non-library automation                                         |


**Alternative (simpler Phase 1):** single package at `src/` without `packages/core`. Acceptable if we document a migration to packages before npm publish. **Preference:** start with `packages/core` to avoid later move pain — **pending approval (see Questions).**

---



## 6. Public API Design

> No implementation. Signatures and contracts only.



### 6.1 Factory (recommended primary API)

```js
/**
 * @typedef {Object} BenchmarkOptions
 * @property {boolean} [collectNavigation=true]
 * @property {boolean} [collectPaint=true]
 * @property {boolean} [collectResources=true]
 * @property {boolean} [collectWebVitals=false]
 * @property {number} [resourceBufferSize]
 * @property {number} [slowResourceThresholdMs]
 * @property {RegExp[]|string[]} [includeUrlPatterns]
 * @property {RegExp[]|string[]} [excludeUrlPatterns]
 * @property {boolean} [redactQueryParams=false]
 */

/**
 * @returns {PerformanceBenchmark}
 */
function createBenchmark(options?: BenchmarkOptions): PerformanceBenchmark
```



### 6.2 Instance interface

```js
interface PerformanceBenchmark {
  /** Begin collecting. Throws if already collecting. */
  start(options?: BenchmarkOptions): void

  /**
   * Stop collecting and return immutable snapshot.
   * @returns {BenchmarkResult}
   */
  stop(): BenchmarkResult

  /**
   * Mark start of an SPA navigation segment while collecting
   * OR as a focused navigation session (final decision in Questions).
   */
  startNavigation(label?: string): void

  /**
   * End SPA navigation segment.
   * @returns {NavigationSegmentResult}
   */
  stopNavigation(): NavigationSegmentResult

  /**
   * Compare two results.
   * Also available as module-level function.
   */
  compare(before: BenchmarkResult, after: BenchmarkResult, options?: CompareOptions): ComparisonResult

  /** Serialize last result or provided result to JSON string. */
  toJSON(result?: BenchmarkResult, pretty?: boolean): string

  /** Trigger browser download of JSON. */
  downloadJSON(filename?: string, result?: BenchmarkResult): void

  generateMarkdown(result?: BenchmarkResult, options?: ReportOptions): string
  generateNotion(result?: BenchmarkResult, options?: ReportOptions): string
  generateHTML?(result?: BenchmarkResult, options?: ReportOptions): string

  downloadMarkdown(filename?: string, result?: BenchmarkResult): void
  downloadNotion(filename?: string, result?: BenchmarkResult): void

  /** Current lifecycle state */
  getState(): 'idle' | 'collecting' | 'navigationCollecting'

  /** Last successful result, if any */
  getLastResult(): BenchmarkResult | null

  /** Clear observers/session without producing a report */
  reset(): void
}
```



### 6.3 Module-level helpers (pure / portable)

```js
function compare(before: BenchmarkResult, after: BenchmarkResult, options?: CompareOptions): ComparisonResult
function generateMarkdown(result: BenchmarkResult, options?: ReportOptions): string
function generateNotion(result: BenchmarkResult, options?: ReportOptions): string
function generateHTML(result: BenchmarkResult, options?: ReportOptions): string
```

These pure helpers must work in Node (CI) without `window`.

### 6.4 Result schema (conceptual)

```js
interface BenchmarkResult {
  schemaVersion: string           // e.g. "1.0.0"
  meta: {
    createdAt: string             // ISO
    userAgent?: string
    url?: string
    title?: string
    durationMs: number
    warnings: string[]
  }
  navigation?: NavigationTimingSummary
  paint?: PaintTimingSummary
  webVitals?: WebVitalsSummary
  resources: ResourceEntryNormalized[]
  bundles: BundleAnalysis
  network: NetworkAnalysis
  cache: CacheAnalysis
  compression: CompressionAnalysis
  navigations?: NavigationSegmentResult[]
}
```



### 6.5 Method explanations


| Method                                 | Purpose                                              |
| -------------------------------------- | ---------------------------------------------------- |
| `createBenchmark`                      | Construct isolated instance (tests + multi-session)  |
| `start`                                | Begin observers / buffered collection                |
| `stop`                                 | Snapshot + analyze + return result                   |
| `startNavigation`                      | Mark SPA transition start                            |
| `stopNavigation`                       | Mark SPA transition end; attribute in-window metrics |
| `compare`                              | Diff two snapshots for regression detection          |
| `toJSON` / `downloadJSON`              | Persist / export machine-readable artifact           |
| `generateMarkdown`                     | Human PR-friendly report                             |
| `generateNotion`                       | Paste into Notion with compatible formatting         |
| `generateHTML`                         | Optional shareable standalone report                 |
| `getState` / `getLastResult` / `reset` | Introspection and cleanup                            |




### 6.6 Example usage (illustrative only — not implementation)

```js
import { createBenchmark, compare, generateMarkdown } from '@scope/browser-performance-benchmark'

const bench = createBenchmark()
bench.start()
// ... user interacts / page loads ...
const result = bench.stop()
bench.downloadJSON('before.json', result)

// later
const after = /* load after.json */
const diff = compare(result, after)
console.log(generateMarkdown(after))
```

---



## 7. Development Roadmap



### Phase 1 — Project Initialization


| Field                   | Content                                                                                                                                                                                |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Goal**                | Establish production repo foundation with zero benchmark logic                                                                                                                         |
| **Deliverables**        | Folder structure, ESM package config, ESLint, Prettier, Vitest + happy-dom, CI stub optional, README/CONTRIBUTING/SECURITY/CODE_OF_CONDUCT skeletons, docs wiring, example placeholder |
| **Dependencies**        | Approved Phase 0                                                                                                                                                                       |
| **Acceptance criteria** | `lint`, `format:check`, `test` scripts succeed; coverage tooling configured; no collectors implemented; docs describe how to run tooling                                               |
| **Complexity**          | Low                                                                                                                                                                                    |
| **Risks**               | Over-scaffolding; workspace vs single-package decision churn                                                                                                                           |




### Phase 2 — Core Benchmark Engine


| Field                   | Content                                                                                                      |
| ----------------------- | ------------------------------------------------------------------------------------------------------------ |
| **Goal**                | Lifecycle + Navigation/Paint/Resource collection + JSON export                                               |
| **Deliverables**        | `createBenchmark`, `start`, `stop`, collectors, schema v1, JSON download helper, unit/integration tests      |
| **Dependencies**        | Phase 1                                                                                                      |
| **Acceptance criteria** | Public start/stop tested; JSON schema documented; warnings for missing APIs; coverage gates met for new code |
| **Complexity**          | Medium                                                                                                       |
| **Risks**               | Cross-browser timing field differences; Resource Timing buffer limits                                        |




### Phase 3 — Bundle Analyzer


| Field                   | Content                                                                                    |
| ----------------------- | ------------------------------------------------------------------------------------------ |
| **Goal**                | Derive JS/CSS size insights from resources                                                 |
| **Deliverables**        | `bundleAnalyzer`, result section, Markdown snippet hooks, tests                            |
| **Dependencies**        | Phase 2                                                                                    |
| **Acceptance criteria** | Totals + largest bundle correct on fixtures; encoded/decoded/transfer handled when missing |
| **Complexity**          | Medium                                                                                     |
| **Risks**               | Cross-origin size fields unavailable (`transferSize` 0)                                    |




### Phase 4 — Network Analyzer


| Field                   | Content                                                                      |
| ----------------------- | ---------------------------------------------------------------------------- |
| **Goal**                | API-oriented network summaries                                               |
| **Deliverables**        | fetch/XHR classification heuristics, slowest/largest, tests                  |
| **Dependencies**        | Phase 2                                                                      |
| **Acceptance criteria** | Deterministic classification rules documented; fixtures cover edge cases     |
| **Complexity**          | Medium                                                                       |
| **Risks**               | Misclassifying static assets as APIs; missing HTTP status in Resource Timing |




### Phase 5 — Navigation Benchmark


| Field                   | Content                                                          |
| ----------------------- | ---------------------------------------------------------------- |
| **Goal**                | SPA navigation measurement API                                   |
| **Deliverables**        | `startNavigation` / `stopNavigation`, segment results, tests     |
| **Dependencies**        | Phase 2 (resources)                                              |
| **Acceptance criteria** | Resources attributed within window; nested/illegal calls handled |
| **Complexity**          | Medium–High                                                      |
| **Risks**               | Soft navigations without clear marks; concurrent navigations     |




### Phase 6 — Cache & Compression


| Field                   | Content                                                |
| ----------------------- | ------------------------------------------------------ |
| **Goal**                | Best-effort cache/encoding detection                   |
| **Deliverables**        | analyzers + docs of limitations + tests                |
| **Dependencies**        | Phase 2                                                |
| **Acceptance criteria** | Heuristics documented; unknown → explicit `unknown`    |
| **Complexity**          | Medium                                                 |
| **Risks**               | Browser-specific timing zero patterns; false positives |




### Phase 7 — Report Generator


| Field                   | Content                                                              |
| ----------------------- | -------------------------------------------------------------------- |
| **Goal**                | Human-readable exports                                               |
| **Deliverables**        | Markdown, Notion Markdown, optional HTML; download helpers; examples |
| **Dependencies**        | Phases 2–6 (consume full result)                                     |
| **Acceptance criteria** | Golden-file tests for report output stability                        |
| **Complexity**          | Medium                                                               |
| **Risks**               | Brittle string snapshots; Notion format drift                        |




### Phase 8 — Comparison Engine


| Field                   | Content                                                    |
| ----------------------- | ---------------------------------------------------------- |
| **Goal**                | Before/after regression analysis                           |
| **Deliverables**        | `compare`, comparison reports, threshold options, tests    |
| **Dependencies**        | Phase 2 schema + Phase 7 for report rendering              |
| **Acceptance criteria** | Stable diff keys; schema mismatch errors; regression tests |
| **Complexity**          | Medium–High                                                |
| **Risks**               | Non-deterministic resource ordering; URL volatility        |




### Phase 9 — Bookmarklet


| Field                   | Content                                                           |
| ----------------------- | ----------------------------------------------------------------- |
| **Goal**                | One-click in-page runner for authenticated apps                   |
| **Deliverables**        | Build pipeline to single-file IIFE, usage docs, manual test guide |
| **Dependencies**        | Phases 2–8 core API stability                                     |
| **Acceptance criteria** | Works on sample authenticated demo; CSP limitations documented    |
| **Complexity**          | Medium                                                            |
| **Risks**               | CSP blocks; minification breakage                                 |




### Phase 10 — Browser Extension


| Field                   | Content                                                |
| ----------------------- | ------------------------------------------------------ |
| **Goal**                | MV3 extension UI around core                           |
| **Deliverables**        | Extension package, permissions minimalism, docs        |
| **Dependencies**        | Core API; bookmarklet lessons                          |
| **Acceptance criteria** | Start/stop/download from popup/panel; store no secrets |
| **Complexity**          | High                                                   |
| **Risks**               | Permission review; content-script isolation            |




### Phase 11 — CLI / Playwright / GitHub Action / CI


| Field                   | Content                                                          |
| ----------------------- | ---------------------------------------------------------------- |
| **Goal**                | Automation & CI integration                                      |
| **Deliverables**        | Playwright helper, CLI, Action, authenticated storageState guide |
| **Dependencies**        | Core + compare + reporters                                       |
| **Acceptance criteria** | Headless run produces JSON; Action comments/artifacts optional   |
| **Complexity**          | High                                                             |
| **Risks**               | Auth complexity; flake; browser binary management                |


**Workflow rule (all phases):** PLAN → APPROVAL → IMPLEMENT → TESTS → RUN → REVIEW → REFACTOR → DOCS → APPROVAL → NEXT.

---



## 8. Testing Strategy



### 8.1 Framework


| Tool                     | Role                                                   |
| ------------------------ | ------------------------------------------------------ |
| **Vitest**               | Unit, integration, regression runner                   |
| **happy-dom** (or jsdom) | Lightweight DOM / browser globals                      |
| Custom mocks             | `performance`, `PerformanceObserver`, Resource entries |
| Golden files             | Reporter output stability                              |




### 8.2 Coverage Goals

- **≥90%** line coverage
- **≥90%** branch coverage
- **≥90%** function coverage
- Enforced in CI for `packages/core` once Phase 2 begins



### 8.3 Mock Strategy

- Fixture factories for Navigation/Paint/Resource entries
- Observer mock that can emit entries synchronously
- Feature-detection toggles (simulate Safari gaps)
- No real network in unit tests



### 8.4 Browser API Testing

- Unit: mocked Performance APIs
- Integration: engine + collectors with mocks
- Manual: guide for Chrome/Firefox/Safari smoke tests
- Future E2E: Playwright against local example app



### 8.5 Integration Testing

- Full `start → activity fixtures → stop → result shape`
- `startNavigation → stopNavigation` window attribution
- `compare(before, after)` wiring with reporters



### 8.6 Regression Testing

- Every bug → `tests/regression/<issue-id>.test.js`
- Lock report/compare quirks with fixtures



### 8.7 End-to-End (Future)

- Playwright project loading example app
- Authenticated flow via `storageState`
- Artifact upload in GitHub Action

---



## 9. Risk Analysis



### 9.1 Browser Limitations

- Cross-origin resources often hide sizes (`transferSize`/`encodedBodySize` = 0) without Timing-Allow-Origin
- Safari gaps on some timing/web vital observers
- Background tabs throttle timers/observers
- bfcache restores change navigation entry semantics



### 9.2 PerformanceObserver Limitations

- Buffered flag support differs
- Entry types may throw if unsupported
- Need try/catch + warnings, not hard failure
- Observer callbacks async relative to user `stop()` — must flush carefully



### 9.3 Cross-Browser Compatibility

- Maintain support matrix in docs
- Prefer feature detection over UA sniffing
- CI cannot fully replace manual Safari checks



### 9.4 Security

- Must not capture passwords or storage secrets
- URL redaction option for tokens in query strings
- Extension permissions: least privilege
- Bookmarklet: user-executed; CSP may block
- Reports may contain internal API URLs — document sensitivity



### 9.5 Maintainability Risks

- God-object engine if collectors not isolated
- Premature adapter work before core API stability
- Snapshot tests becoming noisy
- Schema changes without versioning



### 9.6 Future Scalability

- Long sessions → unbounded entries → need caps
- Monorepo tooling overhead
- Multiple distributions diverging from core (mitigate via adapters-only rule)

---



## 10. Engineering Decisions



### 10.1 Why ES Modules?

- Native in modern browsers and Node
- Tree-shakeable for future bundling (bookmarklet/extension)
- Clear static dependency graph for maintainability
- Aligns with “vanilla JS, browser-first” mandate

**Tradeoff:** Older script-tag users need a bundled IIFE build later (Phase 9), not raw ESM.

### 10.2 Why Vanilla JS?

- Zero runtime dependency surface for in-page use
- Direct mapping to browser APIs we benchmark with
- Easier bookmarklet/extension embedding
- Avoids framework lock-in

**Tradeoff:** Less compile-time safety than TypeScript; mitigated with JSDoc + tests.

### 10.3 Why not TypeScript (for v1 core)?

**Decision (proposed): JS + JSDoc types for v1; publish** `.d.ts` **later if needed.**

Reasons:

- Requirement explicitly prefers Vanilla JS ESM
- Faster contributor onboarding for small browser utilities
- Avoid build complexity in early phases

**Tradeoff:** Weaker compile-time guarantees.  
**Revisit triggers:** public API surface grows; external consumers demand types; recurring type-related bugs.

Alternative: TS from Phase 1 — only if approved as an explicit requirement change.

### 10.4 Why not dependencies?

- Benchmark tools must not skew page performance with heavy libs
- Security/supply-chain simplicity for OSS
- Bookmarklet size constraints

**Allowed exceptions (dev/tooling only):** Vitest, happy-dom, ESLint, Prettier, (later) Playwright, bundler for bookmarklet.

**Runtime dependency exception policy:** Require ADR + approval.

### 10.5 Why this architecture?

- Separates **collect → analyze → report → compare → distribute**
- Maximizes pure functions (testability)
- Enables CI comparison without a browser
- Prevents rewrite when adding extension/CLI

**Tradeoff:** More folders/files than a single script; justified by product multi-surface vision.

### 10.6 Why factory `createBenchmark()` over only singleton?

- Test isolation
- Multiple sessions
- Predictable state

Singleton may be added later for bookmarklet DX.

### 10.7 Why versioned `schemaVersion`?

- Enables migration and compare compatibility checks
- Critical for CI artifacts across releases

---



## 11. Open Source Strategy



### 11.1 Versioning

- **Semantic Versioning (SemVer)**
  - MAJOR: breaking public API or incompatible schema without migration
  - MINOR: new features, backward-compatible schema additions
  - PATCH: bug fixes, docs, non-breaking internals



### 11.2 Release Strategy

- Phase 1–7: `0.x` prerelease line until API harden
- First stable `1.0.0` after Phase 8 (compare + reports) and documented API freeze candidate
- GitHub Releases + CHANGELOG entries mandatory
- Tags: `vMAJOR.MINOR.PATCH`
- npm publish starts when package layout approved (Phase 1 decision)



### 11.3 Contribution Guidelines

`CONTRIBUTING.md` will require:

- Discuss large proposals via issue/ADR first
- One phase concern per PR when possible
- Tests + docs for every behavioral change
- No public API changes without changelog/migration notes
- Lint/test must pass



### 11.4 Issue Templates

- Bug report (repro, browser, expected/actual)
- Feature request (problem, proposal, alternatives)
- Performance discrepancy report (fixtures/JSON attached)



### 11.5 Pull Request Guidelines

- Summary, test plan, checklist (tests, docs, coverage, breaking?)
- Link related issue
- Screenshots for HTML/extension UI later



### 11.6 Documentation Strategy

- Docs-as-code in `docs/`
- README = quick start + links
- API reference generated from JSDoc or maintained Markdown (decision in Phase 1)
- Manual testing guides per phase
- SECURITY.md for vulnerability reporting
- CODE_OF_CONDUCT.md (Contributor Covenant recommended)



### 11.7 License

- MIT (already present)

---



## 12. Questions (blocking assumptions)

**Implementation must not begin until these are answered (or explicitly deferred with defaults).**

### Product / API

1. **Package layout:** Prefer `packages/core` monorepo now, or single `src/` until npm publish?
2. **Package name / scope:** What npm name? (`browser-performance-benchmark`, `@aheryant/…`, other?)
3. **Error style:** Prefer throw-on-illegal-state, or Result-style `{ ok, error, data }`?
4. **SPA navigation mode:** Must global collection be active before `startNavigation()`, or can navigation run standalone?
5. **Web Vitals in MVP:** Include LCL/CLS/INP as optional Phase 2, Phase 7, or defer entirely?
6. **HTML report:** Should Have for Phase 7, or explicitly defer?
7. **Default export singleton:** Provide in core for bookmarklet, or only factory until Phase 9?



### Metrics / Privacy

1. **URL redaction defaults:** Off by default, or redact common token query keys by default?
2. **Resource retention cap default:** What max entries before dropping oldest? (e.g. 1000?)
3. **API classification rules:** Path heuristics only (`/api`, `/graphql`) or also `initiatorType` + content-type when available?



### Auth / Distributions

1. **Authenticated app priority:** Is in-page/bookmarklet the primary auth story for v1, with Playwright auth deferred to Phase 11?
2. **Extension browser targets:** Chrome/Edge first only, or Firefox in Phase 10?



### Engineering

1. **TypeScript:** Confirm JS + JSDoc for v1 (recommended), or mandate TypeScript?
2. **Coverage gate:** Enforce 90% from Phase 2 in CI, even if it slows early iteration?
3. **Node support for pure modules:** Must `compare` / reporters run in Node without polyfills from Phase 8?
4. **CI provider:** GitHub Actions only?



### Branding / Docs

1. **Project display name:** Keep `browser-performance-benchmark` or choose a shorter product name?
2. **Docs site:** Markdown in repo only for now, or GitHub Pages later?

---



## Approval Gate

**Phase 0 deliverable:** this document only.

**Next step after approval:** Phase 1 plan (detailed scaffolding checklist), then Phase 1 implementation — still no benchmark logic.

**Do not write application source code until explicit approval of this design (and answers to blocking questions, or written acceptance of stated defaults).**

---



## Appendix A — Suggested Defaults (if approver wants speed)

These are **proposals only**, not assumptions in force:


| Topic             | Proposed default                                    |
| ----------------- | --------------------------------------------------- |
| Layout            | `packages/core` from Phase 1                        |
| Errors            | Throw typed errors                                  |
| Navigation        | Requires active `start()` collection                |
| Web Vitals        | Optional flag; implement after Phase 2 core timings |
| HTML report       | Include in Phase 7 as optional exporter             |
| Singleton         | Factory only until Phase 9                          |
| Redaction         | Off by default; helper available                    |
| Resource cap      | 1000 entries                                        |
| Types             | JS + JSDoc                                          |
| Node pure modules | Yes from Phase 8                                    |
| Auth story        | In-page first                                       |


---



## Appendix B — Definition of Done (reminder)

A phase is complete only when:

- Code implemented (for that phase’s scope)
- Architecture preserved
- Tests pass
- Coverage target achieved
- Lint passes
- Documentation updated
- Example usage added
- Manual testing guide written
- No duplicated logic
- JSDoc completed

---

**End of Phase 0 Design Document — awaiting review and approval.**
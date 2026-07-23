# Manual Testing Guide

## Prerequisites

- Node.js 20+
- npm 10+
- Modern browser (Chrome/Edge/Firefox/Safari) for in-page checks

## Automated gate

```bash
npm install
npm run check
```

Expect: Prettier, ESLint, JSDoc typecheck, and Vitest coverage (≥90%) all pass.

## Phase 2 — Node examples

```bash
node packages/core/examples/phase1-metadata.mjs
node packages/core/examples/phase2-start-stop.mjs
```

`phase2-start-stop.mjs` exercises `start()` / `stop()` / `toJSON()`. In Node you may see warnings and empty timings — that is expected without a real page timeline.

## Phase 2 — Browser smoke

1. Open an authenticated app page (or any page you can instrument).
2. Load the core module (temporary: copy/`import` from your bundler, or paste via a local ESM server).
3. Run:

```js
import { createBenchmark } from 'browser-performance-benchmark'

const bench = createBenchmark()
bench.start()
// reload resources / wait a moment
const result = bench.stop()
console.table(result.resources.slice(0, 10))
console.log(result.navigation, result.paint, result.meta.warnings)
bench.downloadJSON('benchmark-result.json', result)
```

### Expected

| Check                    | Expected                                    |
| ------------------------ | ------------------------------------------- |
| `getState()` after start | `'collecting'`                              |
| `stop()` result          | `schemaVersion === '1.0.0'`                 |
| `navigation`             | Present on full page loads when API exists  |
| `paint`                  | FP/FCP when paint entries exist             |
| `resources`              | One or more entries after network activity  |
| Missing API              | Warning string in `meta.warnings`, no throw |
| Double `start()`         | Throws `AlreadyStartedError`                |

### Actual

Record your browser/OS and outcomes when validating a release.

## Out of scope (later phases)

- SPA `startNavigation` / `stopNavigation`
- Bundle / network / cache analyzers
- Markdown / Notion / compare reports
- Bookmarklet / extension packaging

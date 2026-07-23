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

## Node examples

```bash
node packages/core/examples/phase1-metadata.mjs
node packages/core/examples/phase2-start-stop.mjs
node packages/core/examples/phase3-bundles.mjs
```

In Node you may see empty timings / zero-size bundles — that is expected without a real page timeline.

## Browser smoke (Phase 2–3)

1. Open an authenticated app page (or any page you can instrument).
2. Load the core module (temporary: copy/`import` from your bundler, or paste via a local ESM server).
3. Run:

```js
import { createBenchmark, formatBundlesMarkdownSnippet } from 'browser-performance-benchmark'

const bench = createBenchmark()
bench.start()
// wait for scripts/styles to load
const result = bench.stop()
console.log(result.schemaVersion, result.bundles)
console.log(formatBundlesMarkdownSnippet(result.bundles))
bench.downloadJSON('benchmark-result.json', result)
```

### Expected

| Check                    | Expected                                           |
| ------------------------ | -------------------------------------------------- |
| `getState()` after start | `'collecting'`                                     |
| `stop()` result          | `schemaVersion === '1.1.0'`                        |
| `bundles.totals.count`   | ≥ 0; rises when JS/CSS resources exist             |
| `bundles.largest`        | Set when at least one sized JS/CSS resource exists |
| Cross-origin scripts     | May show `unknownSizeCount` / warning              |
| Missing API              | Warning string in `meta.warnings`, no throw        |
| Double `start()`         | Throws `AlreadyStartedError`                       |

### Actual

Record your browser/OS and outcomes when validating a release.

## Out of scope (later phases)

- SPA `startNavigation` / `stopNavigation`
- Network / cache analyzers
- Full Markdown / Notion / compare reports
- Bookmarklet / extension packaging

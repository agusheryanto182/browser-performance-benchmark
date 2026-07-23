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
node packages/core/examples/phase4-network.mjs
```

In Node you may see empty timings / empty network — expected without a real page timeline.

## Browser smoke (Phases 2–4)

```js
import {
  createBenchmark,
  formatBundlesMarkdownSnippet,
  formatNetworkMarkdownSnippet,
} from 'browser-performance-benchmark'

const bench = createBenchmark()
bench.start()
// trigger XHR/fetch + wait for scripts/styles
const result = bench.stop()
console.log(result.schemaVersion, result.bundles, result.network)
console.log(formatBundlesMarkdownSnippet(result.bundles))
console.log(formatNetworkMarkdownSnippet(result.network))
bench.downloadJSON('benchmark-result.json', result)
```

### Expected

| Check                         | Expected                                          |
| ----------------------------- | ------------------------------------------------- |
| `schemaVersion`               | `'1.2.0'`                                         |
| `bundles.totals.count`        | Rises when JS/CSS resources exist                 |
| `network.count`               | Rises for fetch/XHR or `/api`-like paths          |
| `network.slowest` / `largest` | Set when API-like requests exist                  |
| HTTP status                   | May be `unknown` — Resource Timing often omits it |
| Double `start()`              | Throws `AlreadyStartedError`                      |

### Actual

Record your browser/OS and outcomes when validating a release.

## Out of scope (later phases)

- SPA `startNavigation` / `stopNavigation`
- Cache / compression analyzers
- Full Markdown / Notion / compare reports
- Bookmarklet / extension packaging

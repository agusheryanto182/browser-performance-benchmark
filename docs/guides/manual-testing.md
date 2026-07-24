# Manual Testing Guide

## Prerequisites

- Node.js 20+
- npm 10+
- Modern browser for download helpers

## Automated gate

```bash
npm install
npm run check
npm run typecheck:jsdoc
```

## Node examples

```bash
node packages/core/examples/phase1-metadata.mjs
node packages/core/examples/phase2-start-stop.mjs
node packages/core/examples/phase3-bundles.mjs
node packages/core/examples/phase4-network.mjs
node packages/core/examples/phase5-spa-navigation.mjs
node packages/core/examples/phase6-cache-compression.mjs
node packages/core/examples/phase7-reports.mjs
```

## Browser smoke (reports — Phase 7)

```js
import { createBenchmark, generateMarkdown } from 'browser-performance-benchmark'

const bench = createBenchmark()
bench.start()
// interact / let the page load, then:
const result = bench.stop()
console.log(generateMarkdown(result, { title: 'Local smoke' }))
bench.downloadMarkdown('benchmark-report.md', result)
bench.downloadHTML('benchmark-report.html', result)
```

### Expected

| Check           | Expected                                       |
| --------------- | ---------------------------------------------- |
| `PHASE`         | `7`                                            |
| `schemaVersion` | `'1.4.0'`                                      |
| Markdown        | Starts with `#` title; includes Meta / Bundles |
| Notion          | Includes paste callout                         |
| HTML            | Starts with `<!DOCTYPE html>`                  |
| Downloads       | Trigger `.md` / `.html` file saves in browser  |

### Actual

Record browser/OS outcomes when validating a release.

## Out of scope (later phases)

- Compare engine (Phase 8)
- Bookmarklet / extension packaging

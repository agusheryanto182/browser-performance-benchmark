# Manual Testing Guide

## Prerequisites

- Node.js 20+
- npm 10+
- Modern browser for SPA checks

## Automated gate

```bash
npm install
npm run check
```

## Node examples

```bash
node packages/core/examples/phase1-metadata.mjs
node packages/core/examples/phase2-start-stop.mjs
node packages/core/examples/phase3-bundles.mjs
node packages/core/examples/phase4-network.mjs
node packages/core/examples/phase5-spa-navigation.mjs
node packages/core/examples/phase6-cache-compression.mjs
```

## Browser smoke (cache / compression — Phase 6)

```js
import { createBenchmark, formatCacheMarkdownSnippet } from 'browser-performance-benchmark'

const bench = createBenchmark()
bench.start()
// load same-origin assets (cached + network) then:
const result = bench.stop()
console.log(result.cache, result.compression)
console.log(formatCacheMarkdownSnippet(result.cache))
```

### Expected

| Check           | Expected                                      |
| --------------- | --------------------------------------------- |
| `schemaVersion` | `'1.4.0'`                                     |
| `result.cache`  | Counts for memory/disk/network/unknown        |
| Cross-origin    | Often `unknown` (no Timing-Allow-Origin)      |
| Compression     | Prefer `contentEncoding`; else size heuristic |

### Actual

Record browser/OS outcomes when validating a release.

## Out of scope (later phases)

- Full Markdown / Notion / compare reporters
- Bookmarklet / extension packaging

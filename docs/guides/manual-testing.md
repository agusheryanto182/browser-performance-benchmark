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
node packages/core/examples/phase8-compare.mjs
```

## Browser / CI smoke (compare — Phase 8)

```js
import { compare, formatComparisonMarkdown } from 'browser-performance-benchmark'

// Load two saved JSON results (before/after deploy), then:
const diff = compare(before, after, { percentThreshold: 5 })
console.log(diff.summary)
console.log(formatComparisonMarkdown(diff))
```

### Expected

| Check                 | Expected                               |
| --------------------- | -------------------------------------- |
| `PHASE`               | `8`                                    |
| `diff.schemaVersion`  | `'1.0.0'`                              |
| Major schema mismatch | throws `SchemaMismatchError`           |
| Resource order        | ignored (matched by URL)               |
| Markdown              | includes Summary / Metrics / Resources |

### Actual

Record outcomes when validating a release.

## Out of scope (later phases)

- Bookmarklet / extension / CLI packaging

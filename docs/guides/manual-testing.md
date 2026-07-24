# Manual Testing Guide

## Prerequisites

- Node.js 20+
- npm 10+
- Modern browser for bookmarklet / downloads

## Automated gate

```bash
npm install
npm run check
npm run typecheck:jsdoc
npm run build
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

## Bookmarklet smoke (Phase 9)

```bash
npm run build
npx --yes serve -l 4173 .
# open http://localhost:4173/demo/authenticated-demo.html
```

| Check                | Expected                              |
| -------------------- | ------------------------------------- |
| Panel                | Floating controls bottom-right        |
| Login                | Demo session in localStorage + cookie |
| Start → fetch → Stop | Status shows resource count           |
| JSON / Markdown      | Browser downloads fire                |

Full CSP notes: [bookmarklet.md](./bookmarklet.md).

## Compare smoke (Phase 8)

```js
import { compare, formatComparisonMarkdown } from 'browser-performance-benchmark'

const diff = compare(before, after, { percentThreshold: 5 })
console.log(diff.summary)
console.log(formatComparisonMarkdown(diff))
```

## Out of scope (later phases)

- Browser extension packaging
- CLI / Playwright / GitHub Action

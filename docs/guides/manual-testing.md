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
```

## Browser smoke (SPA — Phase 5)

```js
import { createBenchmark } from 'browser-performance-benchmark'

const bench = createBenchmark()
bench.start()

// before client-side navigation
bench.startNavigation('settings')
// await router.push('/settings') and network settle
const segment = bench.stopNavigation()
console.log(segment.durationMs, segment.resources.length, segment.network)

const result = bench.stop()
console.log(result.schemaVersion, result.navigations)
```

### Expected

| Check                             | Expected                                    |
| --------------------------------- | ------------------------------------------- |
| `schemaVersion`                   | `'1.3.0'`                                   |
| `startNavigation` without `start` | Throws `NotStartedError`                    |
| Nested `startNavigation`          | Throws `NavigationAlreadyStartedError`      |
| `stopNavigation` without start    | Throws `NavigationNotStartedError`          |
| Segment resources                 | Only entries with `startTime` in the window |
| Open nav at `stop()`              | Auto-closed + warning                       |

### Actual

Record browser/OS outcomes when validating a release.

## Out of scope (later phases)

- Cache / compression
- Full Markdown / Notion / compare reporters
- Bookmarklet / extension packaging

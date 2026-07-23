# Browser Performance Benchmark

Open-source browser performance benchmarking toolkit for authenticated web applications.

Built with vanilla JavaScript (ES Modules) and browser-native Performance APIs.

## Status

| Phase | Name                              | Status                           |
| ----- | --------------------------------- | -------------------------------- |
| 0     | Architecture & engineering design | Approved                         |
| 1     | Project initialization            | Approved                         |
| 2     | Core Benchmark Engine             | Approved                         |
| 3     | Bundle Analyzer                   | Approved                         |
| 4     | Network Analyzer                  | Approved                         |
| 5     | SPA Navigation Benchmark          | Approved                         |
| 6     | Cache & Compression               | **Complete — awaiting approval** |
| 7+    | Reports, compare, adapters        | Not started                      |

Phase 6 adds best-effort `result.cache` and `result.compression` summaries from Resource Timing.

## Requirements

- Node.js 20+
- npm 10+

## Quick start (development)

```bash
npm install
npm run check
```

Useful scripts:

| Script                    | Purpose                              |
| ------------------------- | ------------------------------------ |
| `npm test`                | Run unit tests once                  |
| `npm run test:watch`      | Watch mode                           |
| `npm run test:coverage`   | Tests + coverage (90% gates)         |
| `npm run lint`            | ESLint                               |
| `npm run format`          | Prettier write                       |
| `npm run format:check`    | Prettier check                       |
| `npm run typecheck:jsdoc` | JSDoc type check via `tsc`           |
| `npm run check`           | format + lint + typecheck + coverage |

## Usage (browser)

```js
import { createBenchmark } from 'browser-performance-benchmark'

const bench = createBenchmark()
bench.start()
// ... interact with the page ...
const result = bench.stop()
console.log(result.meta, result.bundles, result.network)
bench.downloadJSON('benchmark-result.json', result)
```

## Examples

```bash
node packages/core/examples/phase1-metadata.mjs
node packages/core/examples/phase2-start-stop.mjs
node packages/core/examples/phase3-bundles.mjs
node packages/core/examples/phase4-network.mjs
node packages/core/examples/phase5-spa-navigation.mjs
```

## Workspace layout

```text
packages/core/     Publishable core library (ESM)
adapters/          Future bookmarklet, extension, CLI, Playwright, Action
docs/              Architecture, API, guides, ADRs
scripts/           Repo automation
```

## Documentation

- [Phase 0 — Architecture & Engineering Design](docs/PHASE_0_ARCHITECTURE_AND_ENGINEERING_DESIGN.md)
- [Architecture overview](docs/architecture/overview.md)
- [Public API](docs/api/public-api.md)
- [Manual testing guide](docs/guides/manual-testing.md)
- [Decisions](docs/decisions/)
- [Contributing](CONTRIBUTING.md)
- [Changelog](CHANGELOG.md)
- [Security](SECURITY.md)

## License

[MIT](LICENSE) © 2026 Agus Heryanto

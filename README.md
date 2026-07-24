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
| 6     | Cache & Compression               | Approved                         |
| 7     | Report Generator                  | Approved                         |
| 8     | Comparison Engine                 | Approved                         |
| 9     | Bookmarklet                       | Approved                         |
| 10    | Browser Extension (MV3)           | Approved                         |
| 11    | CLI / Playwright / Action         | **Complete — awaiting approval** |

Phase 11 adds `bpb` CLI, Playwright helper, and a GitHub Action for JSON compare.

## Requirements

- Node.js 20+
- npm 10+

## Quick start (development)

```bash
npm install
npm run check
```

Useful scripts:

| Script                    | Purpose                                      |
| ------------------------- | -------------------------------------------- |
| `npm test`                | Run unit tests once                          |
| `npm run test:watch`      | Watch mode                                   |
| `npm run test:coverage`   | Tests + coverage (90% gates)                 |
| `npm run lint`            | ESLint                                       |
| `npm run format`          | Prettier write                               |
| `npm run format:check`    | Prettier check                               |
| `npm run typecheck:jsdoc` | JSDoc type check via `tsc`                   |
| `npm run build`           | Bundle bookmarklet + extension + page-runner |
| `npm run bpb`             | CLI (`run` / `compare`)                      |
| `npm run check`           | format + lint + typecheck + coverage         |

## Usage (browser)

```js
import {
  createBenchmark,
  generateMarkdown,
  compare,
  formatComparisonMarkdown,
} from 'browser-performance-benchmark'

const bench = createBenchmark()
bench.start()
// ... interact with the page ...
const after = bench.stop()
console.log(generateMarkdown(after))

// Compare against a previously saved JSON result:
// const diff = compare(before, after)
// console.log(formatComparisonMarkdown(diff))
```

## Examples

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
- [Bookmarklet guide](docs/guides/bookmarklet.md)
- [Extension guide](docs/guides/extension.md)
- [CI / authenticated Playwright](docs/guides/ci-authenticated.md)
- [Decisions](docs/decisions/)
- [Contributing](CONTRIBUTING.md)
- [Changelog](CHANGELOG.md)
- [Security](SECURITY.md)

## License

[MIT](LICENSE) © 2026 Agus Heryanto

# Browser Performance Benchmark

Open-source browser performance benchmarking toolkit for authenticated web applications.

Built with vanilla JavaScript (ES Modules) and browser-native Performance APIs.

## Status

| Phase | Name                              | Status                           |
| ----- | --------------------------------- | -------------------------------- |
| 0     | Architecture & engineering design | Approved                         |
| 1     | Project initialization            | **Complete — awaiting approval** |
| 2+    | Core engine and features          | Not started                      |

Phase 1 ships **tooling and folder structure only**. There is no benchmark collection logic yet.

## Requirements

- Node.js 20+
- npm 10+

## Quick start (development)

```bash
npm install
npm run check
```

Useful scripts:

| Script                  | Purpose                      |
| ----------------------- | ---------------------------- |
| `npm test`              | Run unit tests once          |
| `npm run test:watch`    | Watch mode                   |
| `npm run test:coverage` | Tests + coverage (90% gates) |
| `npm run lint`          | ESLint                       |
| `npm run format`        | Prettier write               |
| `npm run format:check`  | Prettier check               |
| `npm run check`         | format + lint + coverage     |

## Workspace layout

```text
packages/core/     Publishable core library (ESM)
adapters/          Future bookmarklet, extension, CLI, Playwright, Action
docs/              Architecture, API, guides, ADRs
scripts/           Repo automation
```

## Example (Phase 1)

```bash
node packages/core/examples/phase1-metadata.mjs
```

```js
import { VERSION, PHASE, PHASE_STATUS } from 'browser-performance-benchmark'
```

## Documentation

- [Phase 0 — Architecture & Engineering Design](docs/PHASE_0_ARCHITECTURE_AND_ENGINEERING_DESIGN.md)
- [Architecture overview](docs/architecture/overview.md)
- [Public API (planned)](docs/api/public-api.md)
- [Manual testing guide (Phase 1)](docs/guides/manual-testing.md)
- [Decisions](docs/decisions/)
- [Contributing](CONTRIBUTING.md)
- [Changelog](CHANGELOG.md)
- [Security](SECURITY.md)

## License

[MIT](LICENSE) © 2026 Agus Heryanto

# browser-performance-benchmark (core)

## Phase status

**Phase 11 — CLI / Playwright / GitHub Action** (core APIs stable)

```js
import { createBenchmark, compare, generateMarkdown } from 'browser-performance-benchmark'
```

```bash
npm run build
npm run bpb -- compare --before before.json --after after.json --out diff.md
```

## Key exports

| Export                | Description                                |
| --------------------- | ------------------------------------------ |
| `createBenchmark`     | Factory with lifecycle + reports + compare |
| `compare` / reporters | Pure Node-safe helpers                     |
| `SCHEMA_VERSION`      | `1.5.0`                                    |
| `PHASE`               | `11`                                       |

See `docs/guides/ci-authenticated.md` for Playwright `storageState` auth.

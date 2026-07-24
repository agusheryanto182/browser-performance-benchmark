# browser-performance-benchmark (core)

## Phase status

**Phase 10 — Browser Extension** (core APIs stable; adapters in `adapters/`)

```js
import { createBenchmark, compare, generateMarkdown } from 'browser-performance-benchmark'

const bench = createBenchmark()
bench.start()
const result = bench.stop()
console.log(generateMarkdown(result))
```

Build adapters (repo root):

```bash
npm run build
# bookmarklet → adapters/bookmarklet/dist
# extension  → adapters/extension/dist  (load unpacked)
```

## Key exports

| Export                | Description                                |
| --------------------- | ------------------------------------------ |
| `createBenchmark`     | Factory with lifecycle + reports + compare |
| `compare` / reporters | Pure Node-safe helpers                     |
| `SCHEMA_VERSION`      | `1.4.0`                                    |
| `PHASE`               | `10`                                       |

## Coming next

- Phase 11: CLI / Playwright / GitHub Action

See `docs/guides/extension.md` and `docs/guides/bookmarklet.md`.

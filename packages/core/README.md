# browser-performance-benchmark (core)

## Phase status

**Phase 9 — Bookmarklet** (core APIs stable; adapter in `adapters/bookmarklet`)

```js
import { createBenchmark, compare, generateMarkdown } from 'browser-performance-benchmark'

const bench = createBenchmark()
bench.start()
const result = bench.stop()
console.log(generateMarkdown(result))
```

Bookmarklet build (repo root):

```bash
npm run build
```

## Key exports

| Export                                 | Description                                |
| -------------------------------------- | ------------------------------------------ |
| `createBenchmark`                      | Factory with lifecycle + reports + compare |
| `compare` / `formatComparisonMarkdown` | Pure Node-safe comparison                  |
| `SCHEMA_VERSION`                       | `1.4.0`                                    |
| `PHASE`                                | `9`                                        |

## Coming next

- Phase 10: Browser extension (MV3)

See repository `docs/api/public-api.md` and `docs/guides/bookmarklet.md`.

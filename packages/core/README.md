# browser-performance-benchmark (core)

## Phase status

**Phase 7 — Report Generator**

```js
import {
  createBenchmark,
  generateMarkdown,
  generateNotion,
  generateHTML,
} from 'browser-performance-benchmark'

const bench = createBenchmark()
bench.start()
const result = bench.stop()

console.log(generateMarkdown(result, { title: 'My report' }))
console.log(generateNotion(result))
// Optional standalone HTML:
console.log(generateHTML(result))

// Browser downloads:
bench.downloadMarkdown('report.md', result)
bench.downloadHTML('report.html', result)
```

## Key exports

| Export                                                 | Description                             |
| ------------------------------------------------------ | --------------------------------------- |
| `createBenchmark`                                      | Factory with start/stop + SPA + reports |
| `generateMarkdown` / `generateNotion` / `generateHTML` | Pure Node-safe reporters                |
| `SCHEMA_VERSION`                                       | `1.4.0`                                 |
| `PHASE`                                                | `7`                                     |

## Coming next

- Phase 8: Comparison engine (`compare(before, after)`)

See repository `docs/api/public-api.md`.

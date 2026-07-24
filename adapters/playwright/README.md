# Playwright adapter

Headless automation helper. Injects a page-runner IIFE and returns a full `BenchmarkResult`.

## Build

```bash
npm run build
# → adapters/playwright/dist/bpb-page-runner.iife.js
```

## Programmatic usage

```js
import { runBenchmarkForUrl } from '../playwright/src/index.js'

const result = await runBenchmarkForUrl({
  url: 'http://localhost:4173/demo/authenticated-demo.html',
  storageState: 'auth.json', // optional Playwright storageState
  settleMs: 500,
})
```

Or with an existing Playwright `page`:

```js
import { collectBenchmarkOnPage } from '../playwright/src/index.js'
await page.goto(url)
const result = await collectBenchmarkOnPage(page, { settleMs: 500 })
```

## Browsers

```bash
npx playwright install chromium
```

See [CI authenticated guide](../../docs/guides/ci-authenticated.md).

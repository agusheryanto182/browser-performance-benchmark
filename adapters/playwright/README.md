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
  resourceTimingBufferSize: 5000, // raised before the document loads
  expectUrl: undefined, // set when a redirect is intended
  allowRedirect: false, // true skips the landed-URL check
})
```

`runBenchmarkForUrl` throws instead of returning a result when the page lands on a URL other
than the requested one, or when the document responds HTTP >= 400 — an expired `storageState`
otherwise yields a healthy-looking benchmark of the login page.

It also raises the Resource Timing buffer through an init script: Chrome keeps 250 entries by
default and drops the rest before any in-page code runs, silently understating heavy pages.
`collectBenchmarkOnPage` on a `page` you navigated yourself does **not** do this — add
`await context.addInitScript(() => performance.setResourceTimingBufferSize(5000))` before
`goto()` if the page loads more than 250 resources.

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

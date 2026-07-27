# CI & authenticated Playwright (`storageState`)

Phase 11 automates capture with Playwright and compares JSON artifacts in CI.

## Auth model

Do **not** put passwords in the repo or Action inputs.

1. Locally (or in a secure CI job), log in once with Playwright.
2. Save cookies/localStorage via Playwright **`storageState`**.
3. Reuse that file for headless runs — the page already looks authenticated.

```js
// scripts/save-storage-state.mjs (example — not committed secrets)
import { chromium } from 'playwright'

const browser = await chromium.launch({ headless: false })
const context = await browser.newContext()
const page = await context.newPage()
await page.goto('https://your-app.example/login')
// ... complete login manually or with env-provided one-time credentials ...
await context.storageState({ path: 'auth.json' })
await browser.close()
```

Treat `auth.json` as a **secret** (gitignore it; store in CI secrets / OIDC-secured storage).

### When the session expires

`auth.json` goes stale, and an app does not answer that with an error — it redirects to a
login or 404 page. A benchmark of that page looks perfectly healthy (no warnings, no HTTP
errors, few resources) and, compared against a baseline that measured the real page, reads
as a large improvement. That is the most expensive way this tool can be wrong.

`run` therefore aborts when the landed URL differs from the requested one:

```text
bpb error: Benchmark aborted: requested http://admin.example/users but the page landed on
http://admin.example/404. This usually means the session expired (stale --storage-state) ...
```

When a redirect _is_ the expected behaviour, name the destination instead of disabling the
check:

```bash
node adapters/cli/bin/bpb.mjs run --url https://app.example/ \
  --expect-url https://app.example/dashboard --out after.json
```

`--allow-redirect` skips the check entirely — use it only when the landing URL is not stable.

## Headless capture

```bash
npm run build
npx playwright install chromium

node adapters/cli/bin/bpb.mjs run \
  --url https://your-app.example/dashboard \
  --storage-state auth.json \
  --out after.json
```

The browser keeps 5000 Resource Timing entries by default (Chrome's own default is 250 and it
discards the rest before any in-page code can read them). Raise it with
`--resource-buffer-size <n>` for pages heavier than that.

### Comparing timing metrics honestly

Byte metrics are stable — measured across five cold loads of the same page, bundle transfer
size varied by 0%. Timing metrics did not: `loadEventEnd` spread 13%, TTFB 33%. A single run
cannot prove a timing improvement smaller than that, and `compare --fail-on-regression` with
the default `--percent-threshold 5` will flag noise as a regression. Run a page several times
and take the median before drawing a conclusion about timing, or gate CI on byte metrics only.

## Compare in GitHub Actions

```yaml
- uses: ./adapters/github-action
  with:
    before: before.json
    after: after.json
    fail-on-regression: 'true'
```

Or call the CLI directly after uploading/downloading artifacts.

## Local demo without auth file

```bash
npm run build
npx --yes serve -l 4173 .
node adapters/cli/bin/bpb.mjs run \
  --url http://localhost:4173/demo/authenticated-demo.html \
  --out /tmp/demo-result.json \
  --wait-until domcontentloaded \
  --settle-ms 300
```

The demo page can still “Simulate login” in a headed flow when saving `storageState`.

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

## Headless capture

```bash
npm run build
npx playwright install chromium

node adapters/cli/bin/bpb.mjs run \
  --url https://your-app.example/dashboard \
  --storage-state auth.json \
  --out after.json
```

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

# Manual Testing Guide

## Prerequisites

- Node.js 20+
- npm 10+
- Chrome/Edge for extension; Playwright Chromium for CLI `run`

## Automated gate

```bash
PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 npm install
npm run check
npm run typecheck:jsdoc
npm run build
```

## CLI compare smoke (no browser)

```bash
# Produce two fixtures then (compare exits 0 by default — omit --fail-on-regression):
npm run bpb -- compare --before before.json --after after.json --out /tmp/diff.md
```

## CLI run smoke (needs Chromium)

```bash
npm run build
npx playwright install chromium
npx --yes serve -l 4173 .
npm run bpb -- run --url http://127.0.0.1:4173/demo/authenticated-demo.html --out /tmp/demo.json --wait-until domcontentloaded --settle-ms 300
```

## Extension / bookmarklet

See [extension.md](./extension.md) and [bookmarklet.md](./bookmarklet.md).

## Authenticated CI

See [ci-authenticated.md](./ci-authenticated.md).

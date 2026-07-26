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

## Reporting honesty checks (schema 1.5.0)

Run any collection against a page whose APIs live on a different origin, then confirm the report
does not present missing data as measured data:

| Check              | Expected                                                                    |
| ------------------ | --------------------------------------------------------------------------- |
| `Total transfer`   | `_unknown_` when every API response reports 0 bytes — never `0`             |
| `Largest response` | Absent (with an explicit line) unless some response has a measurable size   |
| `## HTTP Errors`   | Lists failures across all resources, including non-API ones (broken images) |
| `Recording window` | Meta shows the window and how many resources predate it                     |
| `meta.warnings`    | Names ratios (`14/21 resource(s) …`), not only fully-unknown data sets      |

For a real SPA, follow the route-segment steps in [extension.md](./extension.md) and confirm each
marked route appears under **SPA Navigations**.

## Authenticated CI

See [ci-authenticated.md](./ci-authenticated.md).

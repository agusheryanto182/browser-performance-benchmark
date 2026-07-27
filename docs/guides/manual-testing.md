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

## Fidelity checks against a known page

These three failure modes are silent — the report looks healthy while the numbers are wrong.
Each needs a page whose real content you already know.

| Scenario                                            | Expected                                                                                                                    |
| --------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Page with **more than 250** JS/CSS assets           | `resources` matches the real count and byte totals match the server's. Chrome keeps 250 by default; `run` raises it first.  |
| SPA segment whose **last request is the slowest**   | `navigations[0].network.slowest` names that request. The live return of `stopNavigation()` may not — the final result must. |
| `--url` a protected page with **no / expired** auth | `run` aborts naming both URLs. It must never write a result for the login or 404 page.                                      |

Cross-check bytes against the origin rather than the report:

```bash
curl -s -o /dev/null -w '%{size_download} %{content_type}\n' <asset-url>
```

Compression labels are exact for same-origin assets (`contentEncoding` is exposed) and fall back
to `unknown` cross-origin, where the browser hides the header — a gzipped Google Fonts response
is reported `unknown`, not `none`. Read `unknown` as "not measurable here", never as "uncompressed".

## Authenticated CI

See [ci-authenticated.md](./ci-authenticated.md).

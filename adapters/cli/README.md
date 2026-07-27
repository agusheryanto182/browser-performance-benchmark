# CLI (`bpb`)

```bash
node adapters/cli/bin/bpb.mjs help
```

## Commands

### `run` (needs Playwright + built page-runner)

```bash
npm run build
npx playwright install chromium

node adapters/cli/bin/bpb.mjs run \
  --url http://localhost:4173/demo/authenticated-demo.html \
  --out after.json \
  --storage-state auth.json \
  --settle-ms 500
```

| Flag                         | Default       | Purpose                                          |
| ---------------------------- | ------------- | ------------------------------------------------ |
| `--wait-until <state>`       | `networkidle` | Playwright navigation wait                       |
| `--settle-ms <n>`            | `500`         | Wait between `start()` and `stop()`              |
| `--headed`                   | off           | Show the browser                                 |
| `--resource-buffer-size <n>` | `5000`        | Resource Timing entries the browser keeps        |
| `--expect-url <url>`         | requested URL | Expected landing URL when a redirect is intended |
| `--allow-redirect`           | off           | Do not fail when the page lands elsewhere        |

`run` exits `1` without writing a result when the page lands on a different URL than
requested, or when the main document returns HTTP >= 400. Both usually mean the session
expired — benchmarking the login or 404 page instead would silently corrupt a comparison.

### `compare` (Node-only, no browser)

```bash
node adapters/cli/bin/bpb.mjs compare \
  --before before.json \
  --after after.json \
  --out diff.md \
  --out-json diff.json \
  --fail-on-regression
```

`--fail-on-regression` is opt-in: without it, `compare` writes the report and exits `0`.
Pass it (as above) to make the CLI exit `1` when regressions exist — useful in CI.

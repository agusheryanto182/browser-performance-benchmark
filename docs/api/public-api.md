# Public API

Phase 11 adds CLI / Playwright / GitHub Action adapters. Core APIs remain unchanged.

## Package metadata

| Export                      | Type     | Description |
| --------------------------- | -------- | ----------- |
| `PHASE`                     | `number` | `11`        |
| `SCHEMA_VERSION`            | `string` | `1.4.0`     |
| `COMPARISON_SCHEMA_VERSION` | `string` | `1.0.0`     |

## CLI (Phase 11)

```bash
npm run bpb -- help
npm run bpb -- run --url <url> --out after.json [--storage-state auth.json]
npm run bpb -- compare --before before.json --after after.json --out diff.md
```

## Playwright helper

```js
import { runBenchmarkForUrl, collectBenchmarkOnPage } from '../adapters/playwright/src/index.js'
```

Requires `npm run build` (page-runner IIFE) and `npx playwright install chromium`.

## GitHub Action

```yaml
- uses: ./adapters/github-action
  with:
    before: before.json
    after: after.json
```

## Extension / Bookmarklet

See [extension.md](../guides/extension.md) and [bookmarklet.md](../guides/bookmarklet.md).

## Compare / reports

`compare`, `formatComparisonMarkdown`, `generateMarkdown` / `Notion` / `HTML`.

# Public API

Phase 10 adds a Chrome/Edge MV3 extension adapter. Core APIs from Phases 2–8 remain unchanged.

## Package metadata

| Export                      | Type     | Description |
| --------------------------- | -------- | ----------- |
| `PHASE`                     | `number` | `10`        |
| `SCHEMA_VERSION`            | `string` | `1.4.0`     |
| `COMPARISON_SCHEMA_VERSION` | `string` | `1.0.0`     |

## Extension (Phase 10)

Load unpacked from `adapters/extension/dist` after `npm run build`.

| Surface                    | Description                             |
| -------------------------- | --------------------------------------- |
| Popup                      | Start / stop / download JSON & Markdown |
| `window.__BPB_EXTENSION__` | MAIN-world controller after inject      |
| Permissions                | `activeTab`, `scripting` only           |

See [extension guide](../guides/extension.md).

## Bookmarklet (Phase 9)

| Path                                                | Description        |
| --------------------------------------------------- | ------------------ |
| `adapters/bookmarklet/dist/bpb-bookmarklet.iife.js` | Minified IIFE      |
| `window.__BPB_BOOKMARKLET__`                        | Runtime controller |

## Comparison / reports

`compare`, `formatComparisonMarkdown`, `generateMarkdown` / `Notion` / `HTML` — see earlier phase sections in git history or guides.

## Not in Phase 10

- CLI / Playwright / GitHub Action (Phase 11)
- Firefox-first packaging

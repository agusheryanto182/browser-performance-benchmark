# Browser extension (MV3)

Phase 10 adapter: Chrome/Edge Manifest V3 popup that injects core into the page **MAIN world** (same Performance timeline as the app).

## Permissions (minimal)

| Permission  | Why                                                |
| ----------- | -------------------------------------------------- |
| `activeTab` | Access only the tab the user invoked the action on |
| `scripting` | Inject the page IIFE + run commands                |

No `storage`, no host permissions, no cookies/passwords APIs. **Stores no secrets.**

## Build

```bash
npm run build
# → adapters/extension/dist/  (load this folder unpacked)
```

## Load unpacked (Chrome / Edge)

1. `npm run build`
2. Open `chrome://extensions` (or `edge://extensions`)
3. Enable **Developer mode**
4. **Load unpacked** → select `adapters/extension/dist`
5. Open an http(s) page (e.g. the authenticated demo), click the extension icon
6. Start → interact → Stop → download JSON/Markdown

## How it works

1. Popup calls `chrome.scripting.executeScript` with `world: 'MAIN'`
2. Injects `page/bpb-extension-page.iife.js` (bundled core)
3. Runs `window.__BPB_EXTENSION__.runCommand(...)`
4. Downloads use the page’s Blob APIs (same as bookmarklet)

Content-script isolation is avoided on purpose — MAIN world matches bookmarklet lessons for Resource Timing.

## Restricted pages

Cannot inject into `chrome://`, `edge://`, `chrome-extension://`, `about:`, etc.

## Docs

See [docs/guides/extension.md](../../docs/guides/extension.md).

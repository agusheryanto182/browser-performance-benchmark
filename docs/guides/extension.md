# Browser extension guide (MV3)

Phase 10 wraps the core library as a Chrome/Edge extension with a popup UI.

## Goals

- Start / stop / download from the popup
- Mark SPA route changes as named navigation segments
- Run collection **in the page session** (authenticated cookies already present)
- **Store no secrets** (no `chrome.storage` for credentials; no password capture)
- Minimal permissions: `activeTab` + `scripting` only

## Build & load

```bash
npm run build
```

Then in Chrome/Edge:

1. `chrome://extensions` → Developer mode → **Load unpacked**
2. Select `adapters/extension/dist`
3. Pin the action and open a normal http(s) tab

## Manual test with the demo

```bash
npm run build
npx --yes serve -l 4173 .
# open http://localhost:4173/demo/authenticated-demo.html
```

1. Simulate login on the demo page
2. Open the extension popup → **Start**
3. Click **Fetch same-origin asset** on the page
4. Popup → **Stop** → **JSON** / **Markdown**

### Expected

| Check             | Expected                                 |
| ----------------- | ---------------------------------------- |
| Permissions       | Only `activeTab`, `scripting`            |
| Status after Stop | Shows resource count + schema            |
| Downloads         | Browser save dialogs for `.json` / `.md` |
| Restricted URLs   | Clear error on `chrome://` pages         |

## Measuring a single SPA route

A benchmark started once and stopped once reports the whole session. To attribute work to an
individual client-side route, wrap the route change in a navigation segment:

1. **Start** the session as above
2. Type a label in the route field (e.g. `/admin/users`)
3. **Mark route start** → click the in-app link that changes the route
4. Wait for the view to settle → **Mark route end**
5. Repeat for each route, then **Stop**

Each segment appears under `navigations` in the JSON and in the **SPA Navigations** report section
with its own duration, resources, bundles, network, cache, compression, and HTTP errors.

| Check                      | Expected                                                   |
| -------------------------- | ---------------------------------------------------------- |
| Before **Start**           | Both route buttons disabled                                |
| After **Mark route start** | Status shows `route open`; only **Mark route end** enabled |
| After **Mark route end**   | Status shows the captured label and duration               |
| Two starts in a row        | Rejected — one segment may be open at a time               |

Segments are marked manually on purpose: the collector never patches `history.pushState`, so it
cannot silently break an application's router.

## Content-script isolation

MV3 content scripts run in an isolated world. This extension **does not** put the collector there.

Instead it injects into the **MAIN world** (same approach as the bookmarklet) so Performance Timeline entries match the page. Tradeoff: page CSP that blocks extension script injection can still interfere; prefer allowlisting or use the extension on pages without a blocking `script-src`.

## Privacy

- Reports may include page/resource URLs — treat downloads as sensitive when URLs are sensitive
- The extension never reads password fields or auth tokens from storage APIs

## Firefox

Phase 10 targets **Chrome/Edge first**. Firefox packaging can follow later if needed.

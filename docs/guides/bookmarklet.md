# Bookmarklet guide

Phase 9 packages the core library as a single-file IIFE for one-click use on authenticated pages.

## Why a bookmarklet helps auth

The script runs **in the page** you already have open. Cookies, localStorage, and session headers for that origin are already present. The toolkit never asks for or stores credentials.

## Build

```bash
npm run build
```

Outputs:

| File                                                | Purpose                       |
| --------------------------------------------------- | ----------------------------- |
| `adapters/bookmarklet/dist/bpb-bookmarklet.iife.js` | Minified IIFE                 |
| `adapters/bookmarklet/dist/bookmarklet-snippet.txt` | `javascript:` loader template |

## Install (hosted script)

1. Host `bpb-bookmarklet.iife.js` on HTTPS (static CDN, GitHub Pages, etc.).
2. Open `bookmarklet-snippet.txt` and replace `REPLACE_WITH_HOSTED_IIFE_URL` with that URL.
3. Create a browser bookmark whose URL is the resulting `javascript:(function(){...})();` string.

Re-clicking the bookmark toggles the floating panel when the script is already loaded.

## Local manual test

```bash
npm run build
npx --yes serve -l 4173 .
```

Open [http://localhost:4173/demo/authenticated-demo.html](http://localhost:4173/demo/authenticated-demo.html):

1. Click **Simulate login** (sets localStorage + cookie).
2. Use the floating panel: **Start** → **Fetch same-origin asset** → **Stop**.
3. Download **JSON** / **Markdown**.

### Expected

| Check                        | Expected                       |
| ---------------------------- | ------------------------------ |
| Panel                        | Appears bottom-right           |
| `window.__BPB_BOOKMARKLET__` | Object with `mount` / `toggle` |
| After Stop                   | Status shows resource count    |
| Downloads                    | Browser saves `.json` / `.md`  |

## Content-Security-Policy (CSP) limitations

Bookmarklets are often blocked or degraded by strict CSP:

| CSP directive                          | Impact                                         |
| -------------------------------------- | ---------------------------------------------- |
| `script-src` without `'unsafe-inline'` | Inline `javascript:` bookmarklets may fail     |
| `script-src` without your host         | External IIFE `<script src>` injection blocked |
| `script-src-elem` restrictions         | Same as `script-src` for classic scripts       |
| Trusted Types                          | Dynamic script injection may throw             |

**Mitigations**

1. Prefer the browser **extension** (Phase 10) on CSP-strict apps.
2. Or ask the app team to allowlist the hosted IIFE origin in `script-src`.
3. For local demos, serve without CSP (as `demo/authenticated-demo.html` does).

The library does not bypass CSP. Document failures as environment limits, not core bugs.

## Security / privacy

- Do not paste secrets into the panel.
- Reports may include page URLs and resource URLs — treat downloads as sensitive if the app URLs are sensitive.
- URL query redaction remains off by default (ADR-0001); enable via `createBenchmark({ redactQueryParams: true })` in custom builds if needed.

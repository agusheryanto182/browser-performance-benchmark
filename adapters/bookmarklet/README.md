# Bookmarklet adapter

Phase 9 distribution wrapper around `packages/core`.

## Build

```bash
npm run build
# → adapters/bookmarklet/dist/bpb-bookmarklet.iife.js
# → adapters/bookmarklet/dist/bookmarklet-snippet.txt
```

## Local demo

```bash
npm run build
# Serve the repo root over HTTP (file:// may restrict cookies / modules differently):
npx --yes serve -l 4173 .
# Open http://localhost:4173/demo/authenticated-demo.html
```

## Global API

After the IIFE loads:

| Global                       | Purpose                                                            |
| ---------------------------- | ------------------------------------------------------------------ |
| `window.__BPB_BOOKMARKLET__` | Controller (`mount`, `unmount`, `toggle`, `getBenchmark`, `reset`) |

## Important

- No collection logic lives here — only UI + singleton wiring.
- Strict CSP may block bookmarklets; see [docs/guides/bookmarklet.md](../../docs/guides/bookmarklet.md).

# Manual Testing Guide

## Prerequisites

- Node.js 20+
- npm 10+
- Chrome or Edge for the extension

## Automated gate

```bash
npm install
npm run check
npm run typecheck:jsdoc
npm run build
```

## Node examples

```bash
node packages/core/examples/phase1-metadata.mjs
node packages/core/examples/phase8-compare.mjs
```

## Extension smoke (Phase 10)

```bash
npm run build
# Load unpacked: adapters/extension/dist
npx --yes serve -l 4173 .
# open http://localhost:4173/demo/authenticated-demo.html
```

| Check            | Expected                       |
| ---------------- | ------------------------------ |
| Permissions      | `activeTab` + `scripting` only |
| Popup Start/Stop | Status updates; downloads work |
| `chrome://` tab  | Clear unsupported-page message |

Details: [extension.md](./extension.md).

## Bookmarklet smoke (Phase 9)

```bash
npm run build
npx --yes serve -l 4173 .
# open demo page — floating panel from bookmarklet script tag
```

Details: [bookmarklet.md](./bookmarklet.md).

## Out of scope (later)

- CLI / Playwright / GitHub Action (Phase 11)

---
name: bpb-adapters
description: >-
  Adapter and build conventions for the browser-performance-benchmark toolkit —
  bookmarklet IIFE, MV3 extension (popup ↔ MAIN-world bridge), bpb CLI, Playwright
  page-runner, and the composite GitHub Action, plus the esbuild scripts and the
  authenticated storageState flow. Use when editing anything under adapters/ or
  scripts/, running or debugging npm run build, changing CLI flags or extension
  permissions, or wiring benchmarks into CI.
---

# BPB — Adapters & Builds

Adapters are **thin wrappers** over `packages/core`. They may format, transport, and present; they must never re-implement collection, analysis, comparison, or report logic. If an adapter needs new behavior, add it to core and export it.

Guides: `docs/guides/bookmarklet.md`, `extension.md`, `ci-authenticated.md`, `authenticated-apps.md`, `manual-testing.md`.

## Build scripts (esbuild, dev dependency only)

```bash
npm run build              # all three artifacts
npm run build:bookmarklet  # adapters/bookmarklet/dist/bpb-bookmarklet.iife.js + snippet .txt
npm run build:extension    # adapters/extension/dist/ (page IIFE, popup, manifest, icons)
npm run build:page-runner  # adapters/playwright/dist/bpb-page-runner.iife.js
```

`scripts/build-all.mjs` just spawns the three scripts and propagates exit codes. Shared conventions in every build:

- `format: 'iife'`, named `globalName`, `target: ['es2020']`, `platform: 'browser'`, `legalComments: 'none'`, `metafile: true`
- Bookmarklet and page-runner are minified; the extension popup bundle is **not** minified (reviewability under MV3)
- Each script logs the output path, byte size, and input count — keep that reporting when editing
- `dist/` is gitignored; anything a user needs must be reproducible from `npm run build`
- `scripts/build-extension.mjs` generates PNG icons from scratch (no image deps) — leave the zlib/CRC helpers alone unless changing icon output

## Bookmarklet (Phase 9)

- Entry `adapters/bookmarklet/src/index.js`; `singleton.js` holds the one instance and `panel.js` renders the floating UI.
- Re-invocation must **toggle**, not duplicate: `window.__BPB_BOOKMARKLET__.toggle()` — the generated `bookmarklet-snippet.txt` relies on that global.
- The snippet template ships with `REPLACE_WITH_HOSTED_IIFE_URL`; it is a loader for a hosted copy, not the payload itself.
- Panel DOM must be self-contained and namespaced so it cannot collide with or restyle the host page.

## Extension (Phase 10, MV3)

- Permissions are `activeTab` + `scripting` only — **least privilege**. Adding a permission (or a host permission, or a background service worker) is an architecture change needing approval.
- Popup (`popup/popup.js` + `bridge.js`) talks to the page via `chrome.scripting` injection into the **MAIN world**; the injected entry is `page/page-entry.js`.
- Command names live in `shared/commands.js` (`COMMANDS`, `isExtensionCommand`) and are the popup ↔ page contract. Keep that module free of `chrome.*` so it stays unit-testable in Node.
- No secrets, no storage of results outside the page session; downloads go through core's `browserIo`.
- Load for manual testing: `npm run build`, then load `adapters/extension/dist` unpacked at `chrome://extensions`.

## CLI (`bpb`, Phase 11)

```bash
npm run bpb -- help
npm run bpb -- run --url <url> --out after.json [--storage-state auth.json]
                   [--wait-until networkidle|load|domcontentloaded] [--settle-ms 500] [--headed]
npm run bpb -- compare --before before.json --after after.json --out diff.md
                   [--out-json diff.json] [--percent-threshold 5] [--absolute-threshold 0]
                   [--title "..."] [--compared-at <iso>] [--fail-on-regression true|false]
```

- Zero runtime deps: `adapters/cli/src/parseArgs.js` is a hand-rolled parser supporting `--flag value` and `--flag=value`. Read flags only through `flagString` / `flagBool` so defaults stay in one place.
- `bpb run` needs `npm run build` (page-runner IIFE) and `npx playwright install chromium`.
- `compare` is opt-in on failure: `--fail-on-regression` defaults to `false`, so a plain `compare` writes the report and exits `0`. Pass the flag (as the GitHub Action does) to make a regression exit non-zero. Preserve non-zero exits on usage errors regardless.

## Playwright helper (Phase 11)

- Exports from `adapters/playwright/src/index.js`: `runBenchmarkForUrl` (full launch → navigate → collect), `collectBenchmarkOnPage` / `injectRunner` / `assertRunnerBuilt` (use an existing page), and `PAGE_RUNNER_IIFE` / `REPO_ROOT` from `paths.js`.
- `assertRunnerBuilt()` fails loudly when `dist/bpb-page-runner.iife.js` is missing — keep that precondition instead of silently running an unbuilt bundle.
- The helper injects the page-runner IIFE into a real page, drives start/stop, and returns a plain `BenchmarkResult` — all analysis still happens in core.
- Auth uses Playwright **`storageState`**: capture `auth.json` once in an interactive session, reuse it headless. Treat `auth.json` as a secret — gitignored, CI secret store only. Never accept passwords as CLI flags or Action inputs.

## GitHub Action (Phase 11)

`adapters/github-action/action.yml` is a **composite** action wrapping `bpb compare`:

- Inputs: `before`, `after` (required); `out-md` (`performance-diff.md`), `out-json` (`performance-diff.json`), `fail-on-regression` (`true`), `percent-threshold` (`5`), `absolute-threshold` (`0`)
- Outputs: `has-regressions`, `regression-count`
- Keep inputs/outputs and their defaults in sync with the CLI flags and with `docs/api/public-api.md`

## Verification for adapter changes

Run the full gate (`npm run check:all`) plus the manual path for what you touched, per `docs/guides/manual-testing.md`. The local no-auth smoke:

```bash
npm run build
npx --yes serve -l 4173 .
node adapters/cli/bin/bpb.mjs run --url http://localhost:4173/demo/authenticated-demo.html \
  --out /tmp/demo-result.json --wait-until domcontentloaded
```

See `bpb-engineering-process` for the Verification Gate and Report format.

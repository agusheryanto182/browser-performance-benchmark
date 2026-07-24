# Phase 9 Completion Record

**Status:** Verification Gate PASSED — awaiting maintainer approval before Phase 10  
**Date:** 2026-07-24  
**Last verified:** 2026-07-24

## Goal

One-click in-page runner for authenticated apps (bookmarklet IIFE).

## Deliverables

| Deliverable        | Location                                                     |
| ------------------ | ------------------------------------------------------------ |
| Bookmarklet source | `adapters/bookmarklet/src/`                                  |
| Build script       | `scripts/build-bookmarklet.mjs` (`npm run build`)            |
| Dist artifact      | `adapters/bookmarklet/dist/bpb-bookmarklet.iife.js` (~42 KB) |
| Demo page          | `demo/authenticated-demo.html`                               |
| CSP / usage docs   | `docs/guides/bookmarklet.md`                                 |
| Unit tests         | `adapters/bookmarklet/tests/unit/panel.test.js`              |

## Acceptance criteria

- [x] Single-file IIFE build pipeline
- [x] In-page panel wrapping core (no duplicated collection)
- [x] Authenticated demo + CSP limitations documented
- [x] Manual testing guide updated
- [x] Verification Gate executed

## Verification Report (2026-07-24)

| Step                    | Result                                              |
| ----------------------- | --------------------------------------------------- |
| Format (`format:check`) | pass                                                |
| Lint                    | pass                                                |
| JSDoc typecheck         | pass                                                |
| Coverage                | pass — ~98.9% L / ~91.4% B / ~98.0% F (core)        |
| Tests                   | pass — 139                                          |
| Build                   | pass — `npm run build` (~42 KB IIFE)                |
| Smoke                   | phase1 metadata + phase8 compare; IIFE file present |

**Gate:** PASSED

## How to test

```bash
npm run build
npx --yes serve -l 4173 .
# open http://localhost:4173/demo/authenticated-demo.html
```

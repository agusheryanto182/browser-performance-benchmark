# Architecture Overview

Living summary. Detailed design: [PHASE_0_ARCHITECTURE_AND_ENGINEERING_DESIGN.md](../PHASE_0_ARCHITECTURE_AND_ENGINEERING_DESIGN.md).

## Current phase

**Phase 9 — Bookmarklet**

Implemented:

- Phases 2–8 core library (collect → analyze → report → compare)
- `adapters/bookmarklet` floating panel + page singleton
- `npm run build` → single-file minified IIFE (`esbuild`)
- Authenticated demo page + CSP limitations guide

Not yet: browser extension, CLI / Playwright / GitHub Action.

## Dependency direction

```text
adapters/bookmarklet → packages/core (api)
adapters → api → engine → collectors
                ↘ analyzers / navigation
api → reporters / compare
```

Core never imports adapters.

## Result schema

`schemaVersion: "1.4.0"` — see [public-api.md](../api/public-api.md).  
Comparison documents use `COMPARISON_SCHEMA_VERSION: "1.0.0"`.

## Related ADRs

- [ADR-0001: Phase 1 defaults](../decisions/ADR-0001-phase-1-defaults.md)

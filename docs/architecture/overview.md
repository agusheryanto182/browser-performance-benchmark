# Architecture Overview

Living summary. Detailed design: [PHASE_0_ARCHITECTURE_AND_ENGINEERING_DESIGN.md](../PHASE_0_ARCHITECTURE_AND_ENGINEERING_DESIGN.md).

## Current phase

**Phase 10 — Browser Extension (MV3)**

Implemented:

- Phases 2–9 core + bookmarklet
- `adapters/extension` Chrome/Edge MV3 popup (`activeTab` + `scripting`)
- MAIN-world page IIFE injection (no secrets stored)
- `npm run build` produces bookmarklet + extension packages

Not yet: CLI / Playwright / GitHub Action.

## Dependency direction

```text
adapters/bookmarklet → packages/core
adapters/extension   → packages/core
adapters → api → engine → collectors
                ↘ analyzers / navigation
api → reporters / compare
```

Core never imports adapters.

## Result schema

`schemaVersion: "1.4.0"` — see [public-api.md](../api/public-api.md).

## Related ADRs

- [ADR-0001: Phase 1 defaults](../decisions/ADR-0001-phase-1-defaults.md)

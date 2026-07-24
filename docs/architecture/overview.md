# Architecture Overview

Living summary. Detailed design: [PHASE_0_ARCHITECTURE_AND_ENGINEERING_DESIGN.md](../PHASE_0_ARCHITECTURE_AND_ENGINEERING_DESIGN.md).

## Current phase

**Phase 7 — Report Generator**

Implemented:

- Phases 2–6 engine, collectors, analyzers, SPA navigation, cache/compression
- Pure reporters: `generateMarkdown`, `generateNotion`, `generateHTML`, `generateJSON`
- Browser download helpers for Markdown / Notion / HTML / JSON
- Schema remains `1.4.0` (reports consume results; no shape change)

Not yet: compare engine, adapters.

## Dependency direction

```text
adapters → api → engine → collectors
                ↘ analyzers
                ↘ navigation (SPA segments)
api → reporters
reporters → (pure utils + optional browserIo for downloads)
```

## Result schema

`schemaVersion: "1.4.0"` — see [public-api.md](../api/public-api.md).

## Related ADRs

- [ADR-0001: Phase 1 defaults](../decisions/ADR-0001-phase-1-defaults.md)

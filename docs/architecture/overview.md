# Architecture Overview

Living summary. Detailed design: [PHASE_0_ARCHITECTURE_AND_ENGINEERING_DESIGN.md](../PHASE_0_ARCHITECTURE_AND_ENGINEERING_DESIGN.md).

## Current phase

**Phase 8 — Comparison Engine**

Implemented:

- Phases 2–7 engine, collectors, analyzers, SPA navigation, cache/compression, reporters
- Pure `compare(before, after, options?)` with stable metric keys and thresholds
- `formatComparisonMarkdown` comparison reports
- Typed errors: `InvalidResultError`, `SchemaMismatchError`
- BenchmarkResult schema remains `1.4.0`; comparison schema `1.0.0`

Not yet: adapters (bookmarklet, extension, CLI / Action).

## Dependency direction

```text
adapters → api → engine → collectors
                ↘ analyzers
                ↘ navigation (SPA segments)
api → reporters
api → compare
```

## Result schema

`schemaVersion: "1.4.0"` — see [public-api.md](../api/public-api.md).  
Comparison documents use `COMPARISON_SCHEMA_VERSION: "1.0.0"`.

## Related ADRs

- [ADR-0001: Phase 1 defaults](../decisions/ADR-0001-phase-1-defaults.md)

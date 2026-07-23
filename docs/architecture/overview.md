# Architecture Overview

Living summary. Detailed design: [PHASE_0_ARCHITECTURE_AND_ENGINEERING_DESIGN.md](../PHASE_0_ARCHITECTURE_AND_ENGINEERING_DESIGN.md).

## Current phase

**Phase 6 — Cache & Compression**

Implemented:

- Phases 2–5 engine, collectors, analyzers, SPA navigation
- `analyzeCache` / `analyzeCompression` (pure, Resource Timing heuristics)
- `BenchmarkResult.cache` + `BenchmarkResult.compression` (schema `1.4.0`)
- Same summaries embedded on SPA `navigations[]` segments

Not yet: full reporters, compare, adapters.

## Dependency direction

```text
adapters → api → engine → collectors
                ↘ analyzers
                ↘ navigation (SPA segments)
```

## Result schema

`schemaVersion: "1.4.0"` — see [public-api.md](../api/public-api.md).

## Related ADRs

- [ADR-0001: Phase 1 defaults](../decisions/ADR-0001-phase-1-defaults.md)

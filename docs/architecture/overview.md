# Architecture Overview

Living summary. Detailed design: [PHASE_0_ARCHITECTURE_AND_ENGINEERING_DESIGN.md](../PHASE_0_ARCHITECTURE_AND_ENGINEERING_DESIGN.md).

## Current phase

**Phase 5 — SPA Navigation Benchmark**

Implemented:

- Phases 2–4 engine, collectors, analyzers
- `navigation/` segment builder + resource window attribution
- `startNavigation` / `stopNavigation` on the public facade
- `BenchmarkResult.navigations` (schema `1.3.0`)

Not yet: cache/compression, full reporters, adapters.

## Dependency direction

```text
adapters → api → engine → collectors
                ↘ analyzers
                ↘ navigation (SPA segments)
```

SPA navigation **requires** an active `start()` collection session.

## Result schema

`schemaVersion: "1.3.0"` — see [public-api.md](../api/public-api.md).

## Related ADRs

- [ADR-0001: Phase 1 defaults](../decisions/ADR-0001-phase-1-defaults.md)

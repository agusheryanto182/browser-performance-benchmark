# Architecture Overview

Living summary. Detailed design: [PHASE_0_ARCHITECTURE_AND_ENGINEERING_DESIGN.md](../PHASE_0_ARCHITECTURE_AND_ENGINEERING_DESIGN.md).

## Current phase

**Phase 2 — Core Benchmark Engine**

Implemented:

- `createBenchmark()` / `PerformanceBenchmark` facade (`src/api`)
- `BenchmarkEngine` lifecycle (`src/engine`)
- Collectors: navigation, paint, resource (`src/collectors`)
- Schema `1.0.0` builder (`src/schema`)
- Typed errors (`src/errors`)
- JSON download helper (`src/browserIo`)

Not yet: SPA navigation API, analyzers, compare, Markdown/Notion reporters, adapters.

## Dependency direction

```text
adapters → packages/core public API → engine → collectors
                                      ↘ (future analyzers / navigation)
                         api → browserIo (download)
                         api → schema / errors / utils
```

Rules:

1. Core never imports adapters.
2. Collectors emit normalized raw data only (no bundle/network summaries yet).
3. `stop()` returns a deep-frozen snapshot.

## Result schema

`schemaVersion: "1.0.0"` — see [public-api.md](../api/public-api.md).

## Related ADRs

- [ADR-0001: Phase 1 defaults](../decisions/ADR-0001-phase-1-defaults.md)

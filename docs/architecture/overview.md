# Architecture Overview

Living summary. Detailed design: [PHASE_0_ARCHITECTURE_AND_ENGINEERING_DESIGN.md](../PHASE_0_ARCHITECTURE_AND_ENGINEERING_DESIGN.md).

## Current phase

**Phase 11 — CLI / Playwright / GitHub Action**

Implemented:

- Phases 2–10 core + bookmarklet + MV3 extension
- Playwright helper + page-runner IIFE
- CLI `bpb run` / `bpb compare`
- Composite GitHub Action for artifact compare
- Authenticated `storageState` guide

Roadmap phases 0–11 are implemented for the v1 toolkit.

## Dependency direction

```text
adapters/* → packages/core
adapters → api → engine → collectors
                ↘ analyzers / navigation
api → reporters / compare
```

Core never imports adapters.

## Result schema

`schemaVersion: "1.5.0"` — see [public-api.md](../api/public-api.md).

### Measurement honesty

Analyzers never present an unmeasurable value as a real one. Where Resource Timing withholds data
(cross-origin without `Timing-Allow-Origin`), the count of unknown rows is tracked next to the
totals — `bundles.unknownSizeCount`, `network.unknownSizeCount`, `network.unknownStatusCount`,
`httpErrors.opaqueCount` — and reporters print `unknown` instead of `0`. A candidate with no
measurable size can never be selected as a "largest" entry.

`meta.recording` states the window `start()`/`stop()` actually measured. Because `start()` seeds
from the pre-existing Resource Timing buffer, a result normally also contains page-load resources
that predate the window; those are counted separately rather than folded into `meta.durationMs`.

## Related ADRs

- [ADR-0001: Phase 1 defaults](../decisions/ADR-0001-phase-1-defaults.md)

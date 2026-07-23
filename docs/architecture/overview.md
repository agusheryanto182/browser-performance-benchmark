# Architecture Overview

Living summary. Detailed design: [PHASE_0_ARCHITECTURE_AND_ENGINEERING_DESIGN.md](../PHASE_0_ARCHITECTURE_AND_ENGINEERING_DESIGN.md).

## Current phase

**Phase 4 — Network Analyzer**

Implemented:

- Phase 2 engine + collectors
- Phase 3 `analyzeBundles`
- Phase 4 `analyzeNetwork` / `formatNetworkMarkdownSnippet`
- `BenchmarkResult.network` (schema `1.2.0`)

Not yet: SPA navigation API, cache/compression, full reporters, adapters.

## Dependency direction

```text
adapters → packages/core public API → engine → collectors
                                      ↘ analyzers (bundles, network)
                         api → browserIo / schema / errors / utils
```

Analyzers remain pure functions over normalized resources.

## Result schema

`schemaVersion: "1.2.0"` — see [public-api.md](../api/public-api.md).

## Related ADRs

- [ADR-0001: Phase 1 defaults](../decisions/ADR-0001-phase-1-defaults.md)

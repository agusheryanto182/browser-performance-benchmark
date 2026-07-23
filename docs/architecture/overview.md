# Architecture Overview

Living summary. Detailed design: [PHASE_0_ARCHITECTURE_AND_ENGINEERING_DESIGN.md](../PHASE_0_ARCHITECTURE_AND_ENGINEERING_DESIGN.md).

## Current phase

**Phase 3 — Bundle Analyzer**

Implemented:

- Phase 2 engine + collectors
- Pure `analyzeBundles` / `formatBundlesMarkdownSnippet` (`src/analyzers`)
- `BenchmarkResult.bundles` (schema `1.1.0`)

Not yet: network/cache analyzers, SPA navigation API, compare, full reporters, adapters.

## Dependency direction

```text
adapters → packages/core public API → engine → collectors
                                      ↘ analyzers
                         api → browserIo (download)
                         api → schema / errors / utils
```

Rules:

1. Core never imports adapters.
2. Collectors emit normalized raw data only.
3. Analyzers are pure functions over collected data.
4. `stop()` returns a deep-frozen snapshot including `bundles`.

## Result schema

`schemaVersion: "1.1.0"` — see [public-api.md](../api/public-api.md).

## Related ADRs

- [ADR-0001: Phase 1 defaults](../decisions/ADR-0001-phase-1-defaults.md)

# Architecture Overview

Living summary of the system architecture. Detailed Phase 0 design lives in
[PHASE_0_ARCHITECTURE_AND_ENGINEERING_DESIGN.md](../PHASE_0_ARCHITECTURE_AND_ENGINEERING_DESIGN.md).

## Current phase

**Phase 1 — Project initialization**

Scaffolding only:

- Monorepo root with npm workspaces
- `packages/core` ESM package shell
- Module folders reserved for collectors, analyzers, navigation, compare, reporters
- Vitest + happy-dom, ESLint, Prettier, JSDoc/tsc check
- Docs and OSS templates

No benchmark collection logic is implemented yet.

## Dependency direction

```text
adapters → packages/core public API → engine → collectors
                                      ↘ analyzers
                                      ↘ navigation
                         api → reporters / compare
```

Rules:

1. Core never imports adapters.
2. Analyzers and reporters stay pure where possible.
3. Browser I/O (Blob downloads) stays isolated under `browserIo`.

## Package map

| Path                                             | Role                                   |
| ------------------------------------------------ | -------------------------------------- |
| `packages/core/src/index.js`                     | Public exports                         |
| `packages/core/src/utils/`                       | Shared pure helpers + package metadata |
| `packages/core/src/{api,engine,collectors,...}/` | Reserved for Phase 2+                  |
| `adapters/`                                      | Future distributions (Phases 9–11)     |
| `docs/`                                          | Design, API, guides, ADRs              |

## Result schema

Not shipped in Phase 1. Will be introduced with `schemaVersion` in Phase 2.

## Related ADRs

- [ADR-0001: Phase 1 defaults](../decisions/ADR-0001-phase-1-defaults.md)

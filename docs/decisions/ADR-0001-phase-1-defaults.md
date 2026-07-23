# ADR-0001: Phase 1 Engineering Defaults

- Status: Accepted
- Date: 2026-07-23
- Deciders: Maintainer (Agus Heryanto) via Phase 1 go-ahead

## Context

Phase 0 left several product questions open. Phase 1 implementation needed concrete defaults to avoid blocking scaffolding.

## Decision

Adopt Phase 0 Appendix A defaults for Phase 1+:

| Topic                   | Decision                                               |
| ----------------------- | ------------------------------------------------------ |
| Layout                  | npm workspaces with `packages/core`                    |
| Language                | Vanilla JS ESM + JSDoc (`checkJs` via `jsconfig.json`) |
| Errors (future)         | Throw typed errors                                     |
| Navigation API (future) | Requires active `start()` collection                   |
| Web Vitals              | Optional; after core timings                           |
| HTML report             | Optional in Phase 7                                    |
| Singleton               | Factory only until bookmarklet phase                   |
| Redaction               | Off by default                                         |
| Resource cap (future)   | 1000 entries default                                   |
| Node pure modules       | Required for compare/reporters from Phase 8            |
| Package name            | `browser-performance-benchmark` for core               |

Also:

- Runtime dependencies are forbidden without a new ADR
- Dev/tooling dependencies (Vitest, ESLint, Prettier, happy-dom, TypeScript for JSDoc checking) are allowed

## Consequences

- Contributors have a stable folder map and tooling from day one
- Moving to packages later is avoided
- TypeScript remains optional; JSDoc provides editor/type hints
- Unanswered Phase 0 questions remain open for later phases if product needs change
